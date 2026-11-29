-- Paiverse initial backend schema
-- Apply through Supabase SQL Editor after creating a Supabase project.
-- IMPORTANT: assign the first owner role manually to the verified auth user.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  role text not null default 'staff'
    check (role in ('owner','ceo','chief','manager','supervisor','specialist','staff')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role_title text not null,
  manager_id uuid references public.employees(id) on delete set null,
  gender_presentation text not null default 'woman'
    check (gender_presentation = 'woman'),
  skills text[] not null default '{}',
  responsibilities text[] not null default '{}',
  status text not null default 'planned'
    check (status in ('planned','active','paused','retired')),
  hired_by uuid references public.profiles(id),
  reported_to_owner_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  objective text not null,
  created_by uuid not null references public.profiles(id),
  assigned_employee_id uuid references public.employees(id) on delete set null,
  parent_task_id uuid references public.tasks(id) on delete set null,
  priority text not null default 'medium'
    check (priority in ('low','medium','high','urgent')),
  status text not null default 'queued'
    check (status in ('queued','planned','awaiting_approval','running','succeeded','failed','cancelled','blocked')),
  due_at timestamptz,
  input_refs jsonb not null default '[]'::jsonb,
  output_refs jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.approvals (
  id uuid primary key default gen_random_uuid(),
  requested_by uuid not null references public.profiles(id),
  action_type text not null,
  purpose text not null,
  amount numeric(14,2),
  currency char(3),
  evidence_refs jsonb not null default '[]'::jsonb,
  status text not null default 'pending'
    check (status in ('pending','approved','rejected','expired','executed','execution_failed')),
  decided_by uuid references public.profiles(id),
  decision_note text,
  decided_at timestamptz,
  execution_ref text,
  created_at timestamptz not null default now(),
  constraint amount_currency_pair check ((amount is null and currency is null) or (amount >= 0 and currency is not null))
);

create table if not exists public.audit_events (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id),
  actor_role text,
  action text not null,
  target_type text,
  target_id text,
  input_summary jsonb not null default '{}'::jsonb,
  output_summary jsonb not null default '{}'::jsonb,
  approval_id uuid references public.approvals(id),
  execution_status text,
  created_at timestamptz not null default now()
);

create index if not exists tasks_status_created_idx on public.tasks(status, created_at desc);
create index if not exists approvals_status_created_idx on public.approvals(status, created_at desc);
create index if not exists audit_events_created_idx on public.audit_events(created_at desc);
create index if not exists employees_manager_idx on public.employees(manager_id);

alter table public.profiles enable row level security;
alter table public.employees enable row level security;
alter table public.tasks enable row level security;
alter table public.approvals enable row level security;
alter table public.audit_events enable row level security;

-- SECURITY DEFINER helper avoids recursive profile-table RLS evaluation.
create or replace function public.current_paiverse_role()
returns text
language sql
stable
security definer
set search_path = public
as $
  select role from public.profiles where id = auth.uid()
$;


-- Authenticated users may read their own profile. Owner/lead access is granted
-- only from the server-managed profiles.role value, never user-editable metadata.
create policy "profiles_read_self_or_lead" on public.profiles
for select to authenticated
using (
  id = auth.uid()
  or public.current_paiverse_role() in ('owner','ceo','chief','manager')
);

create policy "employees_read_authenticated" on public.employees
for select to authenticated using (true);

create policy "employees_manage_leads" on public.employees
for all to authenticated
using (public.current_paiverse_role() in ('owner','ceo','chief','manager'))
with check (public.current_paiverse_role() in ('owner','ceo','chief','manager'));

create policy "tasks_read_authenticated" on public.tasks
for select to authenticated using (true);

create policy "tasks_create_authenticated" on public.tasks
for insert to authenticated with check (created_by = auth.uid());

create policy "tasks_update_owner_or_lead" on public.tasks
for update to authenticated
using (exists (select 1 from public.profiles me where me.id = auth.uid() and me.role in ('owner','ceo','chief','manager')))
with check (exists (select 1 from public.profiles me where me.id = auth.uid() and me.role in ('owner','ceo','chief','manager')));

create policy "approvals_read_owner_or_requester" on public.approvals
for select to authenticated
using (
  requested_by = auth.uid()
  or public.current_paiverse_role() = 'owner'
);

create policy "approvals_create_authenticated" on public.approvals
for insert to authenticated with check (requested_by = auth.uid());

create policy "approvals_decide_owner_only" on public.approvals
for update to authenticated
using (exists (select 1 from public.profiles me where me.id = auth.uid() and me.role = 'owner'))
with check (exists (select 1 from public.profiles me where me.id = auth.uid() and me.role = 'owner'));

create policy "audit_read_owner_or_lead" on public.audit_events
for select to authenticated
using (exists (select 1 from public.profiles me where me.id = auth.uid() and me.role in ('owner','ceo','chief','manager')));

-- No client insert/update/delete policy for audit_events: write audit records
-- through trusted server-side functions using a service-role secret.
