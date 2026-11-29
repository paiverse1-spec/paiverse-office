# Supabase backend setup

This folder contains the first database foundation for Paiverse. It is not deployed yet.

## Create the project
1. Create a Supabase project at https://supabase.com using an account controlled by the Owner.
2. Keep the database password and API secrets private.
3. Open the project's SQL Editor.
4. Run the migration in `migrations/202611290001_initial_schema.sql`.

## Provision the Owner profile safely
1. Register/sign in through Supabase Auth.
2. In the Supabase dashboard, find the verified user's UUID in Authentication → Users.
3. In SQL Editor, insert the profile using that exact UUID:

```sql
insert into public.profiles (id, display_name, role)
values ('YOUR_AUTH_USER_UUID', 'PAI', 'owner');
```

Replace the placeholder with the verified UUID. Do not use user-editable metadata to grant the owner role.

## Current scope
The migration creates profiles, employee records, tasks, approvals, and audit events with Row Level Security. Audit event writes are intentionally reserved for trusted server-side code.

## Important limitations
- This migration has not been applied to a live database.
- No Supabase project URL or keys are stored in this repository.
- No autonomous AI agents or external business integrations are active.
- Before public launch, review policies, add automated tests, backups, monitoring, and server-side audit writers.
