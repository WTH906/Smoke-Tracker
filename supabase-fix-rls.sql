-- Run this in Supabase SQL Editor to fix the 401 errors

-- Drop any existing policies
drop policy if exists "Allow all access" on smoking_logs;
drop policy if exists "Allow anon select" on smoking_logs;
drop policy if exists "Allow anon insert" on smoking_logs;
drop policy if exists "Allow anon update" on smoking_logs;
drop policy if exists "Allow anon delete" on smoking_logs;

-- Make sure RLS is enabled
alter table smoking_logs enable row level security;

-- Grant usage to anon role (this is what was likely missing)
grant usage on schema public to anon;
grant all on smoking_logs to anon;

-- Create permissive policies for all operations
create policy "anon_select" on smoking_logs for select to anon using (true);
create policy "anon_insert" on smoking_logs for insert to anon with check (true);
create policy "anon_update" on smoking_logs for update to anon using (true) with check (true);
create policy "anon_delete" on smoking_logs for delete to anon using (true);
