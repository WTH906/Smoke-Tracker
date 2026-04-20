-- Run this in Supabase SQL Editor (AFTER the initial migration)

-- 1. Settings table (single row for this user)
create table if not exists user_settings (
  id int primary key default 1 check (id = 1),
  daily_target int default 10,
  price_per_cig numeric(6,3) default 0.50,
  price_per_spliff numeric(6,3) default 1.00,
  baseline_daily int default 20,
  currency text default '€',
  updated_at timestamptz default now()
);

-- Seed default row
insert into user_settings (id) values (1) on conflict do nothing;

-- RLS for settings
alter table user_settings enable row level security;
grant all on user_settings to anon;
create policy "anon_select_settings" on user_settings for select to anon using (true);
create policy "anon_update_settings" on user_settings for update to anon using (true) with check (true);
create policy "anon_insert_settings" on user_settings for insert to anon with check (true);

-- 2. Smoke events table (individual timestamps)
create table if not exists smoke_events (
  id uuid default gen_random_uuid() primary key,
  type text not null check (type in ('cigarette', 'spliff')),
  smoked_at timestamptz not null default now(),
  date date not null default current_date,
  created_at timestamptz default now()
);

create index if not exists idx_smoke_events_date on smoke_events (date desc);
create index if not exists idx_smoke_events_smoked_at on smoke_events (smoked_at desc);

-- RLS for events
alter table smoke_events enable row level security;
grant all on smoke_events to anon;
create policy "anon_select_events" on smoke_events for select to anon using (true);
create policy "anon_insert_events" on smoke_events for insert to anon with check (true);
create policy "anon_delete_events" on smoke_events for delete to anon using (true);
