# Supabase backend setup

This folder documents the database foundation for Paiverse. The Supabase project already contains five manually created tables, so preserve that project and its rows.

## Existing database

The current baseline is:
- `employees`
- `employee_tasks`
- `company_memory`
- `owner_approvals`
- `activity_logs`

The migration at `migrations/202611290001_initial_schema.sql` now uses these table names and columns with `CREATE TABLE IF NOT EXISTS`. It is intended as a reproducible baseline for a new project; it does not alter columns in tables that already exist.

## Important: current project

- Do not rerun old SQL instructions that create `profiles`, `tasks`, `approvals`, or `audit_events`.
- Do not drop, rename, or truncate the five existing tables.
- RLS is enabled on the five current tables. No client policies have been added yet. Keep access closed until the backend authentication and authorization design is implemented.
- Never put the Supabase service-role key in the public website or browser JavaScript.
- Keep project URL and keys private; use server-side secret storage when a backend is deployed.

## Current scope and limitations

- The database is a foundation only; it does not run AI employees.
- No backend API, worker queue, AI Brain, Internet Gateway, or revenue integration is deployed.
- No real orders, advertising, supplier purchases, or payments are executed by this repository.
- Before public launch, implement secure Owner authentication, server-side authorization, narrowly scoped RLS policies, audit writers, automated tests, backups, and monitoring.
