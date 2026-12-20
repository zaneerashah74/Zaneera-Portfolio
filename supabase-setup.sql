-- Run this entire script in Supabase Dashboard → SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  email text not null check (char_length(email) between 3 and 254),
  subject text not null check (char_length(subject) between 1 and 120),
  message text not null check (char_length(message) between 10 and 5000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.contact_messages enable row level security;

-- Only an explicitly allow-listed admin can read or change admin records.
create policy "Admins can read their admin allowlist row" on public.admin_users
for select to authenticated using (user_id = auth.uid());

create policy "Public can submit contact messages" on public.contact_messages
for insert to anon, authenticated with check (true);

create policy "Admins can read contact messages" on public.contact_messages
for select to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

create policy "Admins can update contact messages" on public.contact_messages
for update to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

create policy "Admins can delete contact messages" on public.contact_messages
for delete to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

-- IMPORTANT: create your admin login in Supabase Authentication first.
-- Then copy that user's UUID from Authentication → Users and run:
-- insert into public.admin_users (user_id) values ('PASTE-YOUR-ADMIN-USER-UUID-HERE');
-- Do not enable public sign-ups. Never place the service_role key in config.js.
const SUPABASE_URL = "YOUR_PROJECT_URL";
const SUPABASE_ANON_KEY = "YOUR_PUBLISHABLE_KEY";