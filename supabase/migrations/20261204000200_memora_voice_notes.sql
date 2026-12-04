create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  local_id text not null,
  post_id uuid not null,
  photo_id uuid not null references public.photos(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  content text,
  parent_comment_id uuid,
  audio_url text,
  audio_path text,
  audio_duration integer,
  created_at timestamptz not null default now(),
  unique (post_id, local_id)
);

alter table public.comments add column if not exists audio_url text;
alter table public.comments add column if not exists audio_path text;
alter table public.comments add column if not exists audio_duration integer;
alter table public.comments add column if not exists parent_comment_id uuid;
alter table public.comments alter column content drop not null;
alter table public.comments drop constraint if exists comments_parent_comment_id_fkey;
alter table public.comments
  add constraint comments_parent_comment_id_fkey
  foreign key (parent_comment_id) references public.comments(id) on delete set null;

create index if not exists comments_parent_comment_id_idx
  on public.comments(parent_comment_id);

alter table public.comments enable row level security;
drop policy if exists comments_select_member on public.comments;
drop policy if exists comments_insert_member on public.comments;
drop policy if exists comments_update_owner on public.comments;
drop policy if exists comments_delete_owner on public.comments;
create policy comments_select_member on public.comments for select to authenticated
  using (exists (select 1 from public.photos p where p.id = photo_id and public.memora_is_circle_member(p.circle_id)));
create policy comments_insert_member on public.comments for insert to authenticated
  with check (user_id = auth.uid() and exists (select 1 from public.photos p where p.id = photo_id and public.memora_is_circle_member(p.circle_id)));
create policy comments_update_owner on public.comments for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy comments_delete_owner on public.comments for delete to authenticated
  using (user_id = auth.uid());

insert into storage.buckets (id, name, public)
values ('voice-notes', 'voice-notes', false)
on conflict (id) do update set public = false;

drop policy if exists voice_notes_insert_circle_member on storage.objects;
drop policy if exists voice_notes_select_circle_member on storage.objects;
drop policy if exists voice_notes_update_owner on storage.objects;
drop policy if exists voice_notes_delete_owner on storage.objects;

create policy voice_notes_insert_circle_member on storage.objects for insert to authenticated
  with check (
    bucket_id = 'voice-notes'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.memora_is_circle_member(((storage.foldername(name))[2])::uuid)
  );
create policy voice_notes_select_circle_member on storage.objects for select to authenticated
  using (
    bucket_id = 'voice-notes'
    and public.memora_is_circle_member(((storage.foldername(name))[2])::uuid)
  );
create policy voice_notes_update_owner on storage.objects for update to authenticated
  using (
    bucket_id = 'voice-notes'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.memora_is_circle_member(((storage.foldername(name))[2])::uuid)
  )
  with check (
    bucket_id = 'voice-notes'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.memora_is_circle_member(((storage.foldername(name))[2])::uuid)
  );
create policy voice_notes_delete_owner on storage.objects for delete to authenticated
  using (
    bucket_id = 'voice-notes'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.memora_is_circle_member(((storage.foldername(name))[2])::uuid)
  );
