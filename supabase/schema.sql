-- Run this in the Supabase SQL editor (Project > SQL Editor > New query)

-- Entries
create table if not exists public.entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text,
  body text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists entries_user_created_idx
  on public.entries (user_id, created_at desc);

alter table public.entries enable row level security;

drop policy if exists "own entries read"    on public.entries;
drop policy if exists "own entries write"   on public.entries;
drop policy if exists "own entries update"  on public.entries;
drop policy if exists "own entries delete"  on public.entries;

create policy "own entries read"   on public.entries for select using (auth.uid() = user_id);
create policy "own entries write"  on public.entries for insert with check (auth.uid() = user_id);
create policy "own entries update" on public.entries for update using (auth.uid() = user_id);
create policy "own entries delete" on public.entries for delete using (auth.uid() = user_id);

-- Entry images (metadata; actual files live in Storage)
create table if not exists public.entry_images (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.entries (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  path text not null,
  created_at timestamptz not null default now()
);

create index if not exists entry_images_entry_idx on public.entry_images (entry_id);

alter table public.entry_images enable row level security;

drop policy if exists "own images read"   on public.entry_images;
drop policy if exists "own images write"  on public.entry_images;
drop policy if exists "own images delete" on public.entry_images;

create policy "own images read"   on public.entry_images for select using (auth.uid() = user_id);
create policy "own images write"  on public.entry_images for insert with check (auth.uid() = user_id);
create policy "own images delete" on public.entry_images for delete using (auth.uid() = user_id);

-- Storage bucket (private) — create via UI OR with this:
insert into storage.buckets (id, name, public)
values ('entry-images', 'entry-images', false)
on conflict (id) do nothing;

-- Storage policies: a user can only touch files under their own user-id folder
drop policy if exists "own files read"   on storage.objects;
drop policy if exists "own files write"  on storage.objects;
drop policy if exists "own files delete" on storage.objects;

create policy "own files read"
  on storage.objects for select
  using (
    bucket_id = 'entry-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "own files write"
  on storage.objects for insert
  with check (
    bucket_id = 'entry-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "own files delete"
  on storage.objects for delete
  using (
    bucket_id = 'entry-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
