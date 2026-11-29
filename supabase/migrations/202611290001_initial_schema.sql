-- Paiverse initial schema — aligned with the existing Supabase project.
-- Safe baseline: CREATE TABLE IF NOT EXISTS preserves existing tables and rows.
-- RLS is enabled, but no client policies are created here. Do not expose service-role
-- credentials in the browser. Add narrowly scoped policies only after backend auth design.

create extension if not exists pgcrypto;

create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  department text,
  gender text not null default 'female' check (gender = 'female'),
  reports_to uuid references public.employees(id) on delete set null,
  status text not null default 'planned',
  responsibilities text,
  created_at timestamptz not null default now()
);

create table if not exists public.employee_tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  assigned_to uuid references public.employees(id) on delete set null,
  status text not null default 'pending',
  priority text not null default 'medium',
  result jsonb,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists public.company_memory (
  id uuid primary key default gen_random_uuid(),
  owner_employee_id uuid references public.employees(id) on delete set null,
  category text not null,
  content text not null,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.owner_approvals (
  id uuid primary key default gen_random_uuid(),
  requested_by uuid,
  title text not null,
  description text,
  amount numeric,
  status text not null default 'pending',
  decided_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid references public.employees(id) on delete set null,
  action text not null,
  details jsonb,
  created_at timestamptz not null default now()
);

create index if not exists employee_tasks_status_created_idx
  on public.employee_tasks(status, created_at desc);
create index if not exists employee_tasks_assigned_to_idx
  on public.employee_tasks(assigned_to);
create index if not exists owner_approvals_status_created_idx
  on public.owner_approvals(status, created_at desc);
create index if not exists activity_logs_created_idx
  on public.activity_logs(created_at desc);
create index if not exists company_memory_category_created_idx
  on public.company_memory(category, created_at desc);
create index if not exists employees_reports_to_idx
  on public.employees(reports_to);

alter table public.employees enable row level security;
alter table public.employee_tasks enable row level security;
alter table public.company_memory enable row level security;
alter table public.owner_approvals enable row level security;
alter table public.activity_logs enable row level security;

-- No broad anon/authenticated policies are intentionally created.
-- The backend must authenticate the Owner and enforce role permissions server-side.
-- Audit writes and privileged operations must use a trusted server, never browser secrets.
