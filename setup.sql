-- Run once in Supabase: SQL Editor > New query > paste > Run
create table if not exists site_data (id int primary key, data jsonb not null default '{}');
grant usage on schema public to anon, authenticated;
grant select on public.site_data to anon;
grant select, insert, update on public.site_data to authenticated;
alter table site_data enable row level security;
drop policy if exists "public read" on site_data;
drop policy if exists "admin insert" on site_data;
drop policy if exists "admin update" on site_data;
create policy "public read" on site_data for select using (true);
create policy "admin insert" on site_data for insert to authenticated with check (true);
create policy "admin update" on site_data for update to authenticated using (true) with check (true);
insert into site_data (id,data) values (1,'{}') on conflict do nothing;
