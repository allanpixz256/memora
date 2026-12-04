create table if not exists public.photo_reactions (
  id uuid primary key default gen_random_uuid(),
  photo_id uuid not null references public.photos(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  emoji text not null check (emoji in ('😂', '💖', '😘')),
  created_at timestamptz not null default now(),
  constraint photo_reactions_photo_user_emoji_key unique (photo_id, user_id, emoji)
);

alter table public.photo_reactions enable row level security;
revoke all on public.photo_reactions from anon;
grant select, insert, delete on public.photo_reactions to authenticated;

drop policy if exists photo_reactions_select_member on public.photo_reactions;
drop policy if exists photo_reactions_insert_member on public.photo_reactions;
drop policy if exists photo_reactions_delete_owner on public.photo_reactions;

create policy photo_reactions_select_member on public.photo_reactions for select to authenticated
  using (
    exists (
      select 1 from public.photos p
      where p.id = photo_id and public.memora_is_circle_member(p.circle_id)
    )
  );
create policy photo_reactions_insert_member on public.photo_reactions for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.photos p
      where p.id = photo_id and public.memora_is_circle_member(p.circle_id)
    )
  );
create policy photo_reactions_delete_owner on public.photo_reactions for delete to authenticated
  using (
    user_id = auth.uid()
    and exists (
      select 1 from public.photos p
      where p.id = photo_id and public.memora_is_circle_member(p.circle_id)
    )
  );

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'photo_reactions'
  ) then
    alter publication supabase_realtime add table public.photo_reactions;
  end if;
end $$;
