-- Run this in Supabase SQL Editor (AFTER migration v2)

-- 1. Add username to smoking_logs
alter table smoking_logs add column if not exists username text;

-- Drop the old unique constraint on date alone, replace with (username, date)
alter table smoking_logs drop constraint if exists smoking_logs_date_key;
create unique index if not exists idx_smoking_logs_user_date on smoking_logs (username, date);

-- 2. Add username to smoke_events
alter table smoke_events add column if not exists username text;
create index if not exists idx_smoke_events_user_date on smoke_events (username, date desc);

-- 3. Rework user_settings to be keyed by username instead of id=1
alter table user_settings add column if not exists username text;
alter table user_settings drop constraint if exists user_settings_pkey;
alter table user_settings drop constraint if exists user_settings_id_check;

-- Drop old row and recreate table cleanly
drop table if exists user_settings;
create table user_settings (
  username text primary key,
  daily_target int default 10,
  price_per_cig numeric(6,3) default 0.50,
  price_per_spliff numeric(6,3) default 1.00,
  baseline_daily int default 20,
  currency text default '€',
  updated_at timestamptz default now()
);

-- RLS for settings
alter table user_settings enable row level security;
grant all on user_settings to anon;
create policy "anon_all_settings" on user_settings for all to anon using (true) with check (true);
