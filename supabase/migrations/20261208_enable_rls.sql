-- SIAPCPNS Row Level Security (RLS) Migration
-- Jalankan di Supabase Dashboard -> SQL Editor sebelum publikasi produksi.

-- Helper: cek apakah JWT memiliki role 'admin' pada app_metadata
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$x
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin';
$$;

-- Helper: cek kepemilikan baris berbasis device_id ('user:<auth.uid()>' atau device anonim)
create or replace function public.owns_device_row(row_device_id text)
returns boolean
language sql
stable
as $$
  select
    case
      when row_device_id like 'user:%' then
        auth.uid() is not null
        and row_device_id = ('user:' || auth.uid()::text)
      else
        row_device_id is not null and length(trim(row_device_id)) >= 8
    end;
$$;

-- 1. packages (publik hanya baca, tulis khusus admin)
alter table if exists public.packages enable row level security;

drop policy if exists "packages_select_all" on public.packages;
create policy "packages_select_all"
  on public.packages for select
  using (true);

drop policy if exists "packages_write_admin" on public.packages;
create policy "packages_write_admin"
  on public.packages for all
  using (public.is_admin())
  with check (public.is_admin());

-- 2. questions (publik hanya baca, tulis khusus admin)
alter table if exists public.questions enable row level security;

drop policy if exists "questions_select_all" on public.questions;
create policy "questions_select_all"
  on public.questions for select
  using (true);

drop policy if exists "questions_write_admin" on public.questions;
create policy "questions_write_admin"
  on public.questions for all
  using (public.is_admin())
  with check (public.is_admin());

-- 3. topic_videos (publik hanya baca, tulis khusus admin)
alter table if exists public.topic_videos enable row level security;

drop policy if exists "topic_videos_select_all" on public.topic_videos;
create policy "topic_videos_select_all"
  on public.topic_videos for select
  using (true);

drop policy if exists "topic_videos_write_admin" on public.topic_videos;
create policy "topic_videos_write_admin"
  on public.topic_videos for all
  using (public.is_admin())
  with check (public.is_admin());

-- 4. vouchers (baca untuk validasi kode, tulis khusus admin)
alter table if exists public.vouchers enable row level security;

drop policy if exists "vouchers_select_all" on public.vouchers;
create policy "vouchers_select_all"
  on public.vouchers for select
  using (true);

drop policy if exists "vouchers_write_admin" on public.vouchers;
create policy "vouchers_write_admin"
  on public.vouchers for all
  using (public.is_admin())
  with check (public.is_admin());

-- 5. exam_sessions (terisolasi per user/device)
alter table if exists public.exam_sessions enable row level security;

drop policy if exists "exam_sessions_owner_all" on public.exam_sessions;
create policy "exam_sessions_owner_all"
  on public.exam_sessions for all
  using (public.owns_device_row(device_id) or public.is_admin())
  with check (public.owns_device_row(device_id) or public.is_admin());

-- 6. user_bookmarks (terisolasi per user/device)
alter table if exists public.user_bookmarks enable row level security;

drop policy if exists "user_bookmarks_owner_all" on public.user_bookmarks;
create policy "user_bookmarks_owner_all"
  on public.user_bookmarks for all
  using (public.owns_device_row(device_id) or public.is_admin())
  with check (public.owns_device_row(device_id) or public.is_admin());

-- 7. user_profiles (terisolasi per user/device)
alter table if exists public.user_profiles enable row level security;

drop policy if exists "user_profiles_owner_all" on public.user_profiles;
create policy "user_profiles_owner_all"
  on public.user_profiles for all
  using (public.owns_device_row(device_id) or public.is_admin())
  with check (public.owns_device_row(device_id) or public.is_admin());
