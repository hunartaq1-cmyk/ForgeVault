-- ===========================================================================
-- Sentforge — database schema
-- Run this in the Supabase SQL editor (Dashboard → SQL → New query).
-- It is idempotent-ish and safe to run on a fresh project.
-- ===========================================================================

-- Enum for request status -----------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'request_status') then
    create type public.request_status as enum (
      'new', 'reviewing', 'scoping', 'in_progress', 'completed', 'declined'
    );
  end if;
end$$;

-- Service requests ------------------------------------------------------------
create table if not exists public.service_requests (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  service      text not null check (service in (
                 'web-development', 'business-automation', 'penetration-testing')),
  budget       text not null check (budget in (
                 'under-2k', '2k-5k', '5k-15k', '15k-plus', 'not-sure')),
  timeline     text not null check (timeline in (
                 'asap', '1-3-months', '3-6-months', 'flexible')),
  company      text,
  project_name text not null check (char_length(project_name) between 2 and 120),
  details      text not null check (char_length(details) between 20 and 4000),
  status       public.request_status not null default 'new',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- Index for the dashboard query (filter by user, sort by date) ----------------
create index if not exists service_requests_user_created_idx
  on public.service_requests (user_id, created_at desc);

-- keep updated_at fresh -------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end$$;

drop trigger if exists set_service_requests_updated_at on public.service_requests;
create trigger set_service_requests_updated_at
  before update on public.service_requests
  for each row execute function public.set_updated_at();

-- Row-Level Security ----------------------------------------------------------
-- This is what prevents IDOR / broken access control (security.md): a user can
-- only ever see or create their OWN rows, enforced by the database itself.
alter table public.service_requests enable row level security;

drop policy if exists "select own requests" on public.service_requests;
create policy "select own requests"
  on public.service_requests for select
  using (auth.uid() = user_id);

drop policy if exists "insert own requests" on public.service_requests;
create policy "insert own requests"
  on public.service_requests for insert
  with check (auth.uid() = user_id);

-- Note: no UPDATE/DELETE policy for clients on purpose — status is managed by
-- your team via the service-role key / admin tooling, not by end users.
