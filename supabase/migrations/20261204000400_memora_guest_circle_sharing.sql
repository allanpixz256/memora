alter table public.circles
  add column if not exists is_link_shared boolean not null default false,
  add column if not exists invite_token text;
alter table public.albums
  add column if not exists is_link_shared boolean not null default false,
  add column if not exists invite_token text;

create unique index if not exists circles_invite_token_unique
  on public.circles(invite_token) where invite_token is not null;
create unique index if not exists albums_invite_token_unique
  on public.albums(invite_token) where invite_token is not null;
Simplify Memora share flow and reduce QR/invite overhead
create or replace function public.memora_request_share_token()
returns text
language sql
stable
security definer
set search_path = public
set row_security = off
as $$
  select nullif(current_setting('request.headers', true)::jsonb ->> 'x-memora-invite-token', '');
$$;

create or replace function public.memora_guest_circle_link(target_circle uuid)
returns boolean
language sql
stable
security definer
set search_path = public
set row_security = off
as $$
  select exists (
    select 1 from public.circles c
    where c.id = target_circle
      and c.is_link_shared
      and c.invite_token = public.memora_request_share_token()
  );
$$;

create or replace function public.memora_guest_can_view_circle(target_circle uuid)
returns boolean
language sql
stable
security definer
set search_path = public
set row_security = off
as $$
  select public.memora_guest_circle_link(target_circle)
    or exists (
      select 1 from public.albums a
      where a.circle_id = target_circle
        and a.is_link_shared
        and a.invite_token = public.memora_request_share_token()
    );
$$;

create or replace function public.memora_guest_can_view_album(target_album uuid)
returns boolean
language sql
stable
security definer
set search_path = public
set row_security = off
as $$
  with recursive shared_albums(id, circle_id) as (
    select a.id, a.circle_id
    from public.albums a
    where a.is_link_shared
      and a.invite_token = public.memora_request_share_token()
    union
    select child.id, child.circle_id
    from public.albums child
    join shared_albums parent on child.parent_id = parent.id
  )
  select exists (
    select 1 from public.albums a
    where a.id = target_album
      and (
        public.memora_guest_circle_link(a.circle_id)
        or exists (select 1 from shared_albums s where s.id = a.id and s.circle_id = a.circle_id)
      )
  );
$$;

create or replace function public.memora_guest_circle_member_count(target_circle uuid)
returns integer
language sql
stable
security definer
set search_path = public
set row_security = off
as $$
  select case
    when public.memora_guest_can_view_circle(target_circle) then (
      select count(*)::integer from public.circle_members m where m.circle_id = target_circle
    )
    else 0
  end;
$$;

create or replace function public.join_circle_by_share_token(p_invite_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
set row_security = off
as $$
declare
  target_circle uuid;
  target_album uuid;
begin
  if auth.uid() is null then
    raise exception 'Sign in before joining a shared circle.';
  end if;

  select c.id into target_circle
  from public.circles c
  where c.is_link_shared and c.invite_token = p_invite_token;

  if target_circle is null then
    select a.circle_id, a.id into target_circle, target_album
    from public.albums a
    where a.is_link_shared and a.invite_token = p_invite_token;
  end if;

  if target_circle is null then
    raise exception 'This share link is invalid or has been disabled.';
  end if;

  insert into public.circle_members (circle_id, user_id)
  values (target_circle, auth.uid())
  on conflict (circle_id, user_id) do nothing;

  return jsonb_build_object('circle_id', target_circle, 'album_id', target_album);
end;
$$;

revoke all on function public.memora_request_share_token() from public;
revoke all on function public.memora_guest_circle_link(uuid) from public;
revoke all on function public.memora_guest_can_view_circle(uuid) from public;
revoke all on function public.memora_guest_can_view_album(uuid) from public;
revoke all on function public.memora_guest_circle_member_count(uuid) from public;
revoke all on function public.join_circle_by_share_token(text) from public;
grant execute on function public.memora_request_share_token() to anon, authenticated;
grant execute on function public.memora_guest_circle_link(uuid) to anon, authenticated;
grant execute on function public.memora_guest_can_view_circle(uuid) to anon, authenticated;
grant execute on function public.memora_guest_can_view_album(uuid) to anon, authenticated;
grant execute on function public.memora_guest_circle_member_count(uuid) to anon;
grant execute on function public.join_circle_by_share_token(text) to authenticated;

revoke all on public.circles, public.albums, public.photos, public.comments, public.photo_reactions from anon;
grant select (id, local_id, name, emoji, cover_url, created_by, created_at) on public.circles to anon;
grant select (id, local_id, circle_id, parent_id, name, created_at) on public.albums to anon;
grant select (
  id, post_id, local_post_id, position, circle_id, album_id, user_id, caption,
  media_url, media_path, media_type, thumbnail_url, thumbnail_path, mime_type,
  size, created_at
) on public.photos to anon;
grant select (
  id, local_id, post_id, photo_id, parent_comment_id, user_id, content,
  audio_url, audio_path, audio_duration, created_at
) on public.comments to anon;
grant select (photo_id, user_id, emoji) on public.photo_reactions to anon;

drop policy if exists circles_select_guest_share on public.circles;
drop policy if exists albums_select_guest_share on public.albums;
drop policy if exists photos_select_guest_share on public.photos;
drop policy if exists comments_select_guest_share on public.comments;
drop policy if exists photo_reactions_select_guest_share on public.photo_reactions;

create policy circles_select_guest_share on public.circles for select to anon
  using (public.memora_guest_can_view_circle(id));
create policy albums_select_guest_share on public.albums for select to anon
  using (public.memora_guest_can_view_album(id));
create policy photos_select_guest_share on public.photos for select to anon
  using (public.memora_guest_can_view_album(album_id));
create policy comments_select_guest_share on public.comments for select to anon
  using (
    exists (
      select 1 from public.photos p
      where p.id = photo_id and public.memora_guest_can_view_album(p.album_id)
    )
  );
create policy photo_reactions_select_guest_share on public.photo_reactions for select to anon
  using (
    exists (
      select 1 from public.photos p
      where p.id = photo_id and public.memora_guest_can_view_album(p.album_id)
    )
  );

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'circles'
  ) then
    alter publication supabase_realtime add table public.circles;
  end if;
end $$;
