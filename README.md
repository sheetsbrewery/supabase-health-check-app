# Supabase Health Check

Small React + Vite app that reads and writes to a Supabase table (`health_check`). The UI shows the latest status and lets you update it in real time. RLS is configured to allow public read/write for this table only.

## Stack
- React + Vite + TypeScript
- Supabase (Postgres + PostgREST)
- Deployment: Vercel

## Local setup
1) Install dependencies:
```bash
npm install
```
2) Copy `.env.example` to `.env` and keep the provided values (or your own Supabase project):
```bash
cp .env.example .env
```
Required variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

3) Run the dev server:
```bash
npm run dev
```

## Scripts
- `npm run dev` – start local dev server
- `npm run build` – production build
- `npm run lint` – lint all files

## Database schema (Supabase)
Table: `public.health_check`
```
id uuid primary key default uuid_generate_v4()
status text
updated_at timestamptz
```

Seed row:
```
status = 'OK', updated_at = now()
```

RLS: enabled on `health_check` with policies:
- `SELECT`: `using (true)`
- `INSERT`: `with check (true)`
- `UPDATE`: `using (true) with check (true)`

## Deployment
Set the same env vars on Vercel (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) and deploy. The production URL should read and write directly to Supabase using the anon key with the RLS rules above.
