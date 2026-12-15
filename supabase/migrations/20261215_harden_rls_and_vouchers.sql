-- Complete & Hardened Row Level Security + Server-Side Voucher RPC for UjianASN
-- Aman dijalankan langsung di Supabase Dashboard -> SQL Editor (standalone & idempoten).

-- 1. Helper: cek apakah JWT memiliki role 'admin' pada app_metadata
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin';
$$;

-- 2. Helper: pastikan hanya pengguna terautentikasi yang dapat mengakses/mengubah baris miliknya
create or replace function public.owns_device_row(row_device_id text)
returns boolean
language sql
stable
as $$
  select
    auth.uid() is not null
    and row_device_id = ('user:' || auth.uid()::text);
$$;

-- 3. packages (publik baca, tulis khusus admin)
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

-- 4. questions (publik hanya baca paket gratis aktif; paket berbayar butuh unlock atau admin)
alter table if exists public.questions enable row level security;

drop policy if exists "questions_select_all" on public.questions;
drop policy if exists "questions_select_accessible" on public.questions;
create policy "questions_select_accessible"
  on public.questions for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.packages p
      where p.id = questions.package_id
        and p.enabled = true
        and p.is_paid = false
    )
    or (
      auth.uid() is not null
      and exists (
        select 1 from public.user_profiles up
        where up.device_id = ('user:' || auth.uid()::text)
          and questions.package_id = any(coalesce(up.unlocked_package_ids, '{}'::text[]))
      )
    )
  );

drop policy if exists "questions_write_admin" on public.questions;
create policy "questions_write_admin"
  on public.questions for all
  using (public.is_admin())
  with check (public.is_admin());

-- 5. topic_videos (publik baca, tulis khusus admin)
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

-- 6. vouchers (baca & tulis khusus admin; user menukar via RPC redeem_voucher_code)
alter table if exists public.vouchers enable row level security;

drop policy if exists "vouchers_select_all" on public.vouchers;
drop policy if exists "vouchers_select_admin" on public.vouchers;
create policy "vouchers_select_admin"
  on public.vouchers for select
  using (public.is_admin());

drop policy if exists "vouchers_write_admin" on public.vouchers;
create policy "vouchers_write_admin"
  on public.vouchers for all
  using (public.is_admin())
  with check (public.is_admin());

-- 7. exam_sessions (terisolasi per user terautentikasi)
alter table if exists public.exam_sessions enable row level security;

drop policy if exists "exam_sessions_read_write_all" on public.exam_sessions;
drop policy if exists "exam_sessions_owner_all" on public.exam_sessions;
create policy "exam_sessions_owner_all"
  on public.exam_sessions for all
  using (public.owns_device_row(device_id) or public.is_admin())
  with check (public.owns_device_row(device_id) or public.is_admin());

-- 8. user_bookmarks (terisolasi per user terautentikasi)
alter table if exists public.user_bookmarks enable row level security;

drop policy if exists "user_bookmarks_read_write_all" on public.user_bookmarks;
drop policy if exists "user_bookmarks_owner_all" on public.user_bookmarks;
create policy "user_bookmarks_owner_all"
  on public.user_bookmarks for all
  using (public.owns_device_row(device_id) or public.is_admin())
  with check (public.owns_device_row(device_id) or public.is_admin());

-- 9. user_profiles (terisolasi per user terautentikasi + trigger anti-eskalasi unlock)
alter table if exists public.user_profiles enable row level security;

drop policy if exists "user_profiles_read_write_all" on public.user_profiles;
drop policy if exists "user_profiles_owner_all" on public.user_profiles;
create policy "user_profiles_owner_all"
  on public.user_profiles for all
  using (public.owns_device_row(device_id) or public.is_admin())
  with check (public.owns_device_row(device_id) or public.is_admin());

create or replace function public.prevent_client_unlock_escalation()
returns trigger
language plpgsql
security definer
as $$
begin
  if not public.is_admin() and current_setting('ujianasn.allow_unlock_write', true) is distinct from 'true' then
    if tg_op = 'INSERT' then
      new.unlocked_package_ids := '{}'::text[];
    elsif new.unlocked_package_ids is distinct from old.unlocked_package_ids then
      new.unlocked_package_ids := old.unlocked_package_ids;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_client_unlock_escalation on public.user_profiles;
create trigger trg_prevent_client_unlock_escalation
  before insert or update on public.user_profiles
  for each row
  execute function public.prevent_client_unlock_escalation();

-- 10. RPC server-side untuk menukar kode voucher secara aman & atomik
create or replace function public.redeem_voucher_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_voucher public.vouchers%rowtype;
  v_device_id text;
  v_existing text[];
  v_added text[];
  v_next text[];
begin
  if auth.uid() is null then
    return jsonb_build_object('ok', false, 'error', 'Silakan masuk terlebih dahulu untuk menukar kode akses.');
  end if;

  select * into v_voucher
  from public.vouchers
  where upper(trim(code)) = upper(trim(p_code))
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Kode akses tidak valid atau tidak ditemukan.');
  end if;

  v_device_id := 'user:' || auth.uid()::text;
  select coalesce(unlocked_package_ids, '{}'::text[]) into v_existing
  from public.user_profiles
  where device_id = v_device_id;

  if coalesce(array_length(v_voucher.package_ids, 1), 0) = 0 then
    select coalesce(array_agg(id), '{}'::text[]) into v_added
    from public.packages
    where is_paid = true;
  else
    v_added := v_voucher.package_ids;
  end if;

  select coalesce(array_agg(distinct x), '{}'::text[]) into v_next
  from unnest(coalesce(v_existing, '{}'::text[]) || coalesce(v_added, '{}'::text[])) as t(x);

  perform set_config('ujianasn.allow_unlock_write', 'true', true);
  insert into public.user_profiles (device_id, unlocked_package_ids, updated_at)
  values (v_device_id, v_next, now())
  on conflict (device_id)
  do update set unlocked_package_ids = v_next, updated_at = now();

  return jsonb_build_object(
    'ok', true,
    'label', v_voucher.label,
    'unlocked_package_ids', to_jsonb(v_next)
  );
end;
$$;

revoke all on function public.redeem_voucher_code(text) from public;
grant execute on function public.redeem_voucher_code(text) to authenticated;
