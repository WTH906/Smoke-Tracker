# Fade Out — Smoking Tracker

Track cigarettes and spliffs daily. See your weekly and monthly trends. Quit progressively.

## Setup

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** → **New Query** and paste the contents of `supabase-migration.sql`
3. Run the query
4. Go to **Settings** → **API** and copy your **Project URL** and **anon public** key

### 2. Local dev

```bash
cp .env.example .env
# Fill in your Supabase URL and anon key in .env

npm install
npm run dev
```

### 3. Deploy to Vercel

```bash
npm i -g vercel
vercel
```

When prompted (or in Vercel dashboard → Settings → Environment Variables), add:

- `VITE_SUPABASE_URL` → your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` → your Supabase anon key

### 4. Use as mobile app

On your phone, open the deployed URL in Safari (iOS) or Chrome (Android):

- **iOS**: Share → Add to Home Screen
- **Android**: Menu → Add to Home Screen / Install App

---

## Stack

- Vite + React
- Supabase (Postgres + REST API)
- Recharts (stacked bar charts)
- date-fns (date math)
- lucide-react (icons)
