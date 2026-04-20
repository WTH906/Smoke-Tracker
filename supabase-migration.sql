-- Run this in your Supabase SQL Editor (Dashboard > SQL Editor > New Query)

-- 1. Create the table
create table if not exists smoking_logs (
  id uuid default gen_random_uuid() primary key,
  date date not null unique,
  cigarettes int not null default 0,
  spliffs int not null default 0,
  created_at timestamptz default now()
);

-- 2. Index for fast date-range queries
create index if not exists idx_smoking_logs_date on smoking_logs (date desc);

-- 3. Row-level security (open for now — tighten later if you add auth)
alter table smoking_logs enable row level security;

create policy "Allow all access" on smoking_logs
  for all
  using (true)
  with check (true);
