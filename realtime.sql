-- Run once in Supabase: SQL Editor > New query > paste > Run
-- Turns on Realtime for site_data. Does NOT change or delete any data.
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='site_data') then
    alter publication supabase_realtime add table public.site_data;
  end if;
end $$;
