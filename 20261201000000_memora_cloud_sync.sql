create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  handle text not null default 'member',
  email text,
  phone text,
  avatar_url text,
  color text not null default '#3F3F46',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.circles (
  id uuid primary key default gen_random_uuid(),
  local_id text unique,
  name text not null,
  emoji text not null default '',
  cover_url text,
  invite_code text not null unique,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.circle_members (
  circle_id uuid not null references public.circles(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member',
  joined_at timestamptz not null default now(),
  primary key (circle_id, user_id)
);

create table if not exists public.albums (
  id uuid primary key default gen_random_uuid(),
  local_id text unique,
  circle_id uuid not null references public.circles(id) on delete cascade,
  parent_id uuid references public.albums(id) on delete cascade,
  name text not null,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null,
  local_post_id text not null,
  position integer not null default 0,
  circle_id uuid not null references public.circles(id) on delete cascade,
  album_id uuid not null references public.albums(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  caption text not null default '',
  media_url text not null,
  media_path text,
  media_type text not null default 'image',
  mime_type text not null default 'image/jpeg',
  size bigint not null default 0,
  created_at timestamptz not null default now(),
  unique (post_id, position)
);

create table if not exists public.reactions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null,
  photo_id uuid not null references public.photos(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  value text not null default 'like',
  created_at timestamptz not null default now(),
  unique (post_id, user_id, value)
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  local_id text not null,
  post_id uuid not null,
  photo_id uuid not null references public.photos(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now(),
  unique (post_id, local_id)
);

alter table public.profiles add column if not exists display_name text;
alter table public.profiles add column if not exists handle text not null default 'member';
alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists phone text;
alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists color text not null default '#3F3F46';
alter table public.profiles add column if not exists created_at timestamptz not null default now();
alter table public.profiles add column if not exists updated_at timestamptz not null default now();

alter table public.circles add column if not exists local_id text;
alter table public.circles add column if not exists emoji text not null default '';
alter table public.circles add column if not exists cover_url text;
alter table public.circles add column if not exists invite_code text;
alter table public.circles add column if not exists created_by uuid references public.profiles(id) on delete cascade;
alter table public.circles add column if not exists created_at timestamptz not null default now();
alter table public.albums add column if not exists local_id text;
alter table public.albums add column if not exists parent_id uuid references public.albums(id) on delete cascade;
alter table public.albums add column if not exists created_by uuid references public.profiles(id) on delete cascade;
alter table public.albums add column if not exists created_at timestamptz not null default now();
alter table public.circle_members add column if not exists role text not null default 'member';
alter table public.circle_members add column if not exists joined_at timestamptz not null default now();
alter table public.photos add column if not exists post_id uuid;
alter table public.photos add column if not exists local_post_id text;
alter table public.photos add column if not exists position integer not null default 0;
alter table public.photos add column if not exists media_path text;
alter table public.photos add column if not exists media_type text not null default 'image';
alter table public.photos add column if not exists mime_type text not null default 'image/jpeg';
alter table public.photos add column if not exists size bigint not null default 0;
alter table public.reactions add column if not exists post_id uuid;
alter table public.reactions add column if not exists value text not null default 'like';
alter table public.comments add column if not exists local_id text;
alter table public.comments add column if not exists post_id uuid;

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'name'
  ) then
    execute $sql$update public.profiles set display_name = coalesce(nullif(display_name, ''), nullif(name::text, ''))$sql$;
  elsif exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'username'
  ) then
    execute $sql$update public.profiles set display_name = coalesce(nullif(display_name, ''), nullif(username::text, ''))$sql$;
  end if;

  update public.profiles
  set display_name = coalesce(nullif(display_name, ''), nullif(email, ''), 'Member'),
      handle = coalesce(nullif(handle, ''), 'member');

  update public.circles
  set local_id = coalesce(local_id, id::text),
      invite_code = coalesce(invite_code, 'MEMORA-' || upper(replace(id::text, '-', ''))),
      created_by = coalesce(
        created_by,
        (select cm.user_id from public.circle_members cm where cm.circle_id = circles.id order by cm.joined_at limit 1)
      );

  update public.albums
  set local_id = coalesce(local_id, id::text),
      created_by = coalesce(created_by, (select c.created_by from public.circles c where c.id = albums.circle_id));

  update public.photos
  set post_id = coalesce(post_id, id),
      local_post_id = coalesce(local_post_id, coalesce(post_id, id)::text),
      media_type = case when mime_type like 'video/%' then 'video' else coalesce(media_type, 'image') end;

  with positions as (
    select id, row_number() over (partition by post_id order by created_at, id) - 1 as position
    from public.photos
  )
  update public.photos p
  set position = positions.position
  from positions
  where p.id = positions.id
    and exists (select 1 from public.photos grouped where grouped.post_id = p.post_id group by grouped.post_id having count(*) > 1);

  update public.reactions r
  set post_id = coalesce(r.post_id, p.post_id)
  from public.photos p
  where p.id = r.photo_id;

  update public.comments c
  set post_id = coalesce(c.post_id, p.post_id),
      local_id = coalesce(c.local_id, c.id::text)
  from public.photos p
  where p.id = c.photo_id;

  if exists (select 1 from public.circles where created_by is null) then
    raise exception 'Memora migration cannot infer an owner for one or more circles. Assign created_by to an auth user before retrying.';
  end if;
end $$;

alter table public.profiles alter column display_name set not null;
alter table public.circles alter column invite_code set not null;
alter table public.circles alter column created_by set not null;
alter table public.albums alter column created_by set not null;
alter table public.photos alter column post_id set not null;
alter table public.photos alter column local_post_id set not null;
alter table public.reactions alter column post_id set not null;
alter table public.comments alter column post_id set not null;
alter table public.comments alter column local_id set not null;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_id_fkey' and conrelid = 'public.profiles'::regclass) then
    alter table public.profiles add constraint profiles_id_fkey foreign key (id) references auth.users(id) on delete cascade;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'circles_created_by_fkey' and conrelid = 'public.circles'::regclass) then
    alter table public.circles add constraint circles_created_by_fkey foreign key (created_by) references public.profiles(id) on delete cascade;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'circle_members_circle_id_fkey' and conrelid = 'public.circle_members'::regclass) then
    alter table public.circle_members add constraint circle_members_circle_id_fkey foreign key (circle_id) references public.circles(id) on delete cascade;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'circle_members_user_id_fkey' and conrelid = 'public.circle_members'::regclass) then
    alter table public.circle_members add constraint circle_members_user_id_fkey foreign key (user_id) references public.profiles(id) on delete cascade;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'albums_circle_id_fkey' and conrelid = 'public.albums'::regclass) then
    alter table public.albums add constraint albums_circle_id_fkey foreign key (circle_id) references public.circles(id) on delete cascade;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'albums_parent_id_fkey' and conrelid = 'public.albums'::regclass) then
    alter table public.albums add constraint albums_parent_id_fkey foreign key (parent_id) references public.albums(id) on delete cascade;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'albums_created_by_fkey' and conrelid = 'public.albums'::regclass) then
    alter table public.albums add constraint albums_created_by_fkey foreign key (created_by) references public.profiles(id) on delete cascade;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'photos_circle_id_fkey' and conrelid = 'public.photos'::regclass) then
    alter table public.photos add constraint photos_circle_id_fkey foreign key (circle_id) references public.circles(id) on delete cascade;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'photos_album_id_fkey' and conrelid = 'public.photos'::regclass) then
    alter table public.photos add constraint photos_album_id_fkey foreign key (album_id) references public.albums(id) on delete cascade;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'photos_user_id_fkey' and conrelid = 'public.photos'::regclass) then
    alter table public.photos add constraint photos_user_id_fkey foreign key (user_id) references public.profiles(id) on delete cascade;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'reactions_photo_id_fkey' and conrelid = 'public.reactions'::regclass) then
    alter table public.reactions add constraint reactions_photo_id_fkey foreign key (photo_id) references public.photos(id) on delete cascade;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'reactions_user_id_fkey' and conrelid = 'public.reactions'::regclass) then
    alter table public.reactions add constraint reactions_user_id_fkey foreign key (user_id) references public.profiles(id) on delete cascade;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'comments_photo_id_fkey' and conrelid = 'public.comments'::regclass) then
    alter table public.comments add constraint comments_photo_id_fkey foreign key (photo_id) references public.photos(id) on delete cascade;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'comments_user_id_fkey' and conrelid = 'public.comments'::regclass) then
    alter table public.comments add constraint comments_user_id_fkey foreign key (user_id) references public.profiles(id) on delete cascade;
  end if;
end $$;

do $$
declare
  missing_columns text;
begin
  select string_agg(required.table_name || '.' || required.column_name, ', ')
    into missing_columns
  from (values
    ('profiles','id'), ('profiles','display_name'), ('profiles','handle'), ('profiles','email'), ('profiles','phone'), ('profiles','avatar_url'), ('profiles','color'), ('profiles','created_at'), ('profiles','updated_at'),
    ('circles','id'), ('circles','local_id'), ('circles','name'), ('circles','emoji'), ('circles','cover_url'), ('circles','invite_code'), ('circles','created_by'), ('circles','created_at'),
    ('circle_members','circle_id'), ('circle_members','user_id'), ('circle_members','role'), ('circle_members','joined_at'),
    ('albums','id'), ('albums','local_id'), ('albums','circle_id'), ('albums','parent_id'), ('albums','name'), ('albums','created_by'), ('albums','created_at'),
    ('photos','id'), ('photos','post_id'), ('photos','local_post_id'), ('photos','position'), ('photos','circle_id'), ('photos','album_id'), ('photos','user_id'), ('photos','caption'), ('photos','media_url'), ('photos','media_path'), ('photos','media_type'), ('photos','mime_type'), ('photos','size'), ('photos','created_at'),
    ('reactions','id'), ('reactions','post_id'), ('reactions','photo_id'), ('reactions','user_id'), ('reactions','value'), ('reactions','created_at'),
    ('comments','id'), ('comments','local_id'), ('comments','post_id'), ('comments','photo_id'), ('comments','user_id'), ('comments','content'), ('comments','created_at')
  ) as required(table_name, column_name)
  left join information_schema.columns actual
    on actual.table_schema = 'public'
   and actual.table_name = required.table_name
   and actual.column_name = required.column_name
  where actual.column_name is null;

  if missing_columns is not null then
    raise exception 'Memora Supabase schema is incompatible. Missing required columns: %. Preserve existing data and align these tables with the migration schema before retrying.', missing_columns;
  end if;
end $$;

create unique index if not exists circles_local_id_unique on public.circles(local_id) where local_id is not null;
create unique index if not exists circles_invite_code_unique on public.circles(invite_code);
create unique index if not exists albums_local_id_unique on public.albums(local_id) where local_id is not null;
create unique index if not exists circle_members_circle_user_unique on public.circle_members(circle_id, user_id);
create unique index if not exists photos_post_position_unique on public.photos(post_id, position);
create unique index if not exists reactions_post_user_value_unique on public.reactions(post_id, user_id, value);
create unique index if not exists comments_post_local_id_unique on public.comments(post_id, local_id);

create or replace function public.memora_is_circle_member(target_circle uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.circle_members
    where circle_id = target_circle and user_id = auth.uid()
  );
$$;

create or replace function public.memora_users_share_circle(target_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.circle_members mine
    join public.circle_members theirs using (circle_id)
    where mine.user_id = auth.uid() and theirs.user_id = target_user
  );
$$;

create or replace function public.memora_is_circle_creator(target_circle uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.circles
    where id = target_circle and created_by = auth.uid()
  );
$$;

create or replace function public.memora_circle_creator_id(target_circle uuid)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select created_by from public.circles where id = target_circle;
$$;

create or replace function public.join_circle_by_invite(p_invite_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  target_circle uuid;
begin
  if auth.uid() is null then
    raise exception 'Sign in before joining a circle.';
  end if;

  select id into target_circle
  from public.circles
  where invite_code = p_invite_code;

  if target_circle is null then
    raise exception 'This invite link is invalid or expired.';
  end if;

  insert into public.circle_members (circle_id, user_id)
  values (target_circle, auth.uid())
  on conflict (circle_id, user_id) do nothing;

  return target_circle;
end;
$$;

revoke all on function public.memora_is_circle_member(uuid) from public;
revoke all on function public.memora_users_share_circle(uuid) from public;
revoke all on function public.memora_is_circle_creator(uuid) from public;
revoke all on function public.memora_circle_creator_id(uuid) from public;
revoke all on function public.join_circle_by_invite(text) from public;
grant execute on function public.memora_is_circle_member(uuid) to authenticated;
grant execute on function public.memora_users_share_circle(uuid) to authenticated;
grant execute on function public.memora_is_circle_creator(uuid) to authenticated;
grant execute on function public.memora_circle_creator_id(uuid) to authenticated;
grant execute on function public.join_circle_by_invite(text) to authenticated;

do $$
declare
  policy_row record;
begin
  for policy_row in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('profiles', 'circles', 'circle_members', 'albums', 'photos', 'reactions', 'comments')
  loop
    execute format('drop policy %I on %I.%I', policy_row.policyname, policy_row.schemaname, policy_row.tablename);
  end loop;
end $$;

alter table public.profiles enable row level security;
alter table public.circles enable row level security;
alter table public.circle_members enable row level security;
alter table public.albums enable row level security;
alter table public.photos enable row level security;
alter table public.reactions enable row level security;
alter table public.comments enable row level security;

revoke all on public.profiles, public.circles, public.circle_members, public.albums, public.photos, public.reactions, public.comments from anon;
grant select, insert, update, delete on public.profiles, public.circles, public.circle_members, public.albums, public.photos, public.reactions, public.comments to authenticated;

create policy profiles_select_shared on public.profiles for select to authenticated
  using (id = auth.uid() or public.memora_users_share_circle(id));
create policy profiles_insert_self on public.profiles for insert to authenticated
  with check (id = auth.uid());
create policy profiles_update_self on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy circles_select_member on public.circles for select to authenticated
  using (public.memora_is_circle_member(id));
create policy circles_insert_creator on public.circles for insert to authenticated
  with check (created_by = auth.uid());
create policy circles_update_member on public.circles for update to authenticated
  using (public.memora_is_circle_member(id))
  with check (public.memora_is_circle_member(id) and created_by = public.memora_circle_creator_id(id));
create policy circles_delete_creator on public.circles for delete to authenticated
  using (created_by = auth.uid());

create policy circle_members_select_member on public.circle_members for select to authenticated
  using (user_id = auth.uid() or public.memora_is_circle_member(circle_id));
create policy circle_members_insert_creator on public.circle_members for insert to authenticated
  with check (
    user_id = auth.uid()
    and public.memora_is_circle_creator(circle_id)
  );
create policy circle_members_delete_self_or_creator on public.circle_members for delete to authenticated
  using (
    user_id = auth.uid()
    or public.memora_is_circle_creator(circle_id)
  );

create policy albums_select_member on public.albums for select to authenticated
  using (public.memora_is_circle_member(circle_id));
create policy albums_insert_member on public.albums for insert to authenticated
  with check (created_by = auth.uid() and public.memora_is_circle_member(circle_id));
create policy albums_update_member on public.albums for update to authenticated
  using (public.memora_is_circle_member(circle_id)) with check (public.memora_is_circle_member(circle_id));
create policy albums_delete_member on public.albums for delete to authenticated
  using (public.memora_is_circle_member(circle_id));

create policy photos_select_member on public.photos for select to authenticated
  using (public.memora_is_circle_member(circle_id));
create policy photos_insert_member on public.photos for insert to authenticated
  with check (user_id = auth.uid() and public.memora_is_circle_member(circle_id));
create policy photos_update_owner on public.photos for update to authenticated
  using (user_id = auth.uid() and public.memora_is_circle_member(circle_id))
  with check (user_id = auth.uid() and public.memora_is_circle_member(circle_id));
create policy photos_delete_owner on public.photos for delete to authenticated
  using (user_id = auth.uid() and public.memora_is_circle_member(circle_id));

create policy reactions_select_member on public.reactions for select to authenticated
  using (exists (select 1 from public.photos p where p.id = photo_id and public.memora_is_circle_member(p.circle_id)));
create policy reactions_insert_member on public.reactions for insert to authenticated
  with check (user_id = auth.uid() and exists (select 1 from public.photos p where p.id = photo_id and public.memora_is_circle_member(p.circle_id)));
create policy reactions_update_owner on public.reactions for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy reactions_delete_owner on public.reactions for delete to authenticated
  using (user_id = auth.uid());

create policy comments_select_member on public.comments for select to authenticated
  using (exists (select 1 from public.photos p where p.id = photo_id and public.memora_is_circle_member(p.circle_id)));
create policy comments_insert_member on public.comments for insert to authenticated
  with check (user_id = auth.uid() and exists (select 1 from public.photos p where p.id = photo_id and public.memora_is_circle_member(p.circle_id)));
create policy comments_update_owner on public.comments for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy comments_delete_owner on public.comments for delete to authenticated
  using (user_id = auth.uid());

insert into storage.buckets (id, name, public)
values ('memora-media', 'memora-media', true)
on conflict (id) do update set public = true;

do $$
declare
  policy_row record;
begin
  for policy_row in
    select policyname
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and (
        coalesce(qual, '') ilike '%memora-media%'
        or coalesce(with_check, '') ilike '%memora-media%'
        or (coalesce(qual, '') || ' ' || coalesce(with_check, '')) not ilike '%bucket_id%'
      )
  loop
    execute format('drop policy %I on storage.objects', policy_row.policyname);
  end loop;
end $$;

create policy memora_media_insert_own on storage.objects for insert to authenticated
  with check (bucket_id = 'memora-media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy memora_media_update_own on storage.objects for update to authenticated
  using (bucket_id = 'memora-media' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'memora-media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy memora_media_delete_own on storage.objects for delete to authenticated
  using (
    bucket_id = 'memora-media'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or (
        (storage.foldername(name))[2] = 'circles'
        and public.memora_is_circle_member(((storage.foldername(name))[3])::uuid)
      )
    )
  );

do $$
declare
  target_table text;
begin
  foreach target_table in array array['profiles','circles','circle_members','albums','photos','reactions','comments']
  loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = target_table
    ) then
      execute format('alter publication supabase_realtime add table public.%I', target_table);
    end if;
  end loop;
end $$;
