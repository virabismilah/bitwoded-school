-- Run in Supabase: SQL Editor > New query > paste ALL > Run.
-- Safe to run on a new project or on the one you already set up. It keeps your data.

create table if not exists registrations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  kind text not null check (kind in ('kg','primary')),
  child_name text not null,
  birth_date date,
  gender text,
  grade text,
  section text,
  guardian text not null,
  relation text,
  phone text not null,
  phone2 text,
  address text,
  prev_school text,
  exam_ref text,
  health text,
  pickup text,
  notes text,
  child_photo text,
  parent_photo text,
  status text not null default 'pending',
  created_by uuid default auth.uid()
);
alter table registrations add column if not exists created_by uuid default auth.uid();

create table if not exists announcements (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  title text not null,
  body text
);

-- Staff accounts: role is 'admin' (everything) or 'registrar' (registers students only)
create table if not exists staff (
  user_id uuid primary key references auth.users on delete cascade,
  role text not null check (role in ('admin','registrar')),
  full_name text
);

-- Keep earlier administrators (from the old "admins" table, if you had it)
do $$ begin
  if to_regclass('public.admins') is not null then
    insert into staff (user_id, role) select user_id, 'admin' from public.admins on conflict do nothing;
  end if;
end $$;

create or replace function is_admin() returns boolean
language sql security definer stable set search_path = public as
$$ select exists (select 1 from staff where user_id = auth.uid() and role = 'admin') $$;

create or replace function is_staff() returns boolean
language sql security definer stable set search_path = public as
$$ select exists (select 1 from staff where user_id = auth.uid()) $$;

drop table if exists admins;

alter table registrations enable row level security;
alter table announcements enable row level security;
alter table staff enable row level security;

drop policy if exists "guests register" on registrations;
drop policy if exists "staff register" on registrations;
drop policy if exists "admin read regs" on registrations;
drop policy if exists "read regs" on registrations;
drop policy if exists "admin update regs" on registrations;
drop policy if exists "admin delete regs" on registrations;
drop policy if exists "everyone reads news" on announcements;
drop policy if exists "admin add news" on announcements;
drop policy if exists "admin delete news" on announcements;
drop policy if exists "staff see own row" on staff;

-- Registrations: only signed-in staff can add. Registrars see their own entries; admins see everything.
create policy "staff register" on registrations for insert to authenticated
  with check (is_staff() and status = 'pending' and section is null);
create policy "read regs" on registrations for select to authenticated
  using (is_admin() or created_by = auth.uid());
create policy "admin update regs" on registrations for update to authenticated using (is_admin());
create policy "admin delete regs" on registrations for delete to authenticated using (is_admin());

-- Announcements: everyone reads, admins write
create policy "everyone reads news" on announcements for select to anon, authenticated using (true);
create policy "admin add news" on announcements for insert to authenticated with check (is_admin());
create policy "admin delete news" on announcements for delete to authenticated using (is_admin());

-- Staff list: you see your own row, admins see all
create policy "staff see own row" on staff for select to authenticated
  using (user_id = auth.uid() or is_admin());

-- Permissions (guests can no longer touch registrations at all)
grant usage on schema public to anon, authenticated;
revoke all on registrations from anon;
grant select, insert, update, delete on registrations to authenticated;
grant select on announcements to anon, authenticated;
grant insert, delete on announcements to authenticated;
grant select on staff to authenticated;
grant execute on function is_admin(), is_staff() to authenticated;

-- Private photo storage (JPEG only, max 1 MB each)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 1048576, array['image/jpeg'])
on conflict (id) do nothing;

drop policy if exists "guests upload photos" on storage.objects;
drop policy if exists "staff upload photos" on storage.objects;
drop policy if exists "admin view photos" on storage.objects;
drop policy if exists "admin delete photos" on storage.objects;
create policy "staff upload photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and public.is_staff());
create policy "admin view photos" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and public.is_admin());
create policy "admin delete photos" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and public.is_admin());

-- ===== ADD PEOPLE (run one line per person, after creating them in Authentication > Users) =====
-- Administrator (you or the director):
-- insert into staff (user_id, role, full_name) select id, 'admin', 'Director name' from auth.users where email = 'director@example.com';
-- Registration staff:
-- insert into staff (user_id, role, full_name) select id, 'registrar', 'Clerk name' from auth.users where email = 'clerk@example.com';
-- Remove someone's access:
-- delete from staff where user_id = (select id from auth.users where email = 'clerk@example.com');
