-- 2026-12-24 battery 프로젝트에 적용함.
-- 배터리 제보 받기 설정. Supabase SQL Editor에 통째로 붙여 넣고 Run.
-- 방문자(anon)는 넣기만 할 수 있고 읽기·고치기·지우기는 못 함.

create table if not exists public.battery_reports (
  id uuid primary key,
  created_at timestamptz not null default now(),
  model text not null check (char_length(model) <= 20),
  delivered text not null check (delivered ~ '^20[12][0-9]-(0[1-9]|1[0-2])$'),
  trim_name text not null check (char_length(trim_name) between 1 and 40),
  wheel smallint check (wheel between 15 and 23),
  new_full_km numeric check (new_full_km between 150 and 900),
  now_full_km numeric check (now_full_km between 100 and 900),
  odometer_km numeric check (odometer_km between 0 and 1000000),
  test_kind text check (test_kind in ('tesla','encar','other')),
  test_pct numeric check (test_pct between 50 and 110),
  photo_paths text[] not null default '{}' check (cardinality(photo_paths) <= 2),
  check (new_full_km is not null or now_full_km is not null)
);

alter table public.battery_reports enable row level security;
revoke all on public.battery_reports from anon, authenticated;
grant insert (id, model, delivered, trim_name, wheel, new_full_km, now_full_km, odometer_km, test_kind, test_pct, photo_paths) on public.battery_reports to anon;

drop policy if exists "anon insert" on public.battery_reports;
create policy "anon insert" on public.battery_reports
  for insert to anon with check (created_at > now() - interval '1 minute');

-- 사진 보관함: 비공개, 3MB, JPEG만
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('report-photos', 'report-photos', false, 3145728, array['image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = 3145728, allowed_mime_types = array['image/jpeg'];

drop policy if exists "anon upload report photos" on storage.objects;
create policy "anon upload report photos" on storage.objects
  for insert to anon
  with check (bucket_id = 'report-photos' and name ~ '^[0-9a-f-]{36}/[12]\.jpg$');
