# Paiverse — Backend API and Data Contracts

Version: 0.2
Status: Design contract; backend endpoints are not deployed.

## 1. API conventions

- Base path: `/api/v1`.
- JSON request/response bodies.
- All endpoints require authenticated identity except `GET /health`.
- Authorization is enforced on the server. Never trust a role supplied by the browser.
- Use server-generated IDs and UTC timestamps.
- Use pagination and structured errors: `code`, `message`, `request_id`.
- Never return secrets, provider tokens, or private model credentials.

## 2. Current database baseline

The existing Supabase project uses these five tables. The initial migration is aligned to these names and columns with `CREATE TABLE IF NOT EXISTS`; it does not rename or delete existing data.

### employees
`id, name, role, department, gender, reports_to, status, responsibilities, created_at`

### employee_tasks
`id, title, description, assigned_to, status, priority, result, created_at, completed_at`

### company_memory
`id, owner_employee_id, category, content, metadata, created_at`

### owner_approvals
`id, requested_by, title, description, amount, status, decided_at, created_at`

### activity_logs
`id, employee_id, action, details, created_at`

The current schema is a foundation, not the full target data model. In particular, employee permissions/skills, task parentage/deadlines, approval currency/evidence/decision actor, external research sources, products, suppliers, orders, and finance ledger entities are not yet represented as dedicated columns/tables. Add these through reviewed additive migrations when needed; do not silently assume they exist.

## 3. Initial API scope

### Health and identity
- `GET /health` — service health only.
- `GET /api/v1/me` — authenticated Owner identity and effective permissions.

### Employees
- `GET /api/v1/employees`
- `POST /api/v1/employees` — CEO/authorized manager may add an employee; log and report every hire to Owner.
- `GET /api/v1/employees/{employee_id}`
- `PATCH /api/v1/employees/{employee_id}`

### Tasks
- `GET /api/v1/tasks`
- `POST /api/v1/tasks`
- `GET /api/v1/tasks/{task_id}`
- `PATCH /api/v1/tasks/{task_id}`
- `POST /api/v1/tasks/{task_id}/assign`
- `POST /api/v1/tasks/{task_id}/cancel`

### Corporate memory
- `GET /api/v1/memory`
- `POST /api/v1/memory`
- `GET /api/v1/memory/{memory_id}`

### Owner approvals and audit
- `GET /api/v1/approvals`
- `POST /api/v1/approvals`
- `POST /api/v1/approvals/{approval_id}/decision` — Owner-only.
- `GET /api/v1/audit-events` — permission-filtered view of `activity_logs`.

AI planning, web research, execution workers, and revenue-provider endpoints are future phases. Their presence in the product plan does not mean they are deployed.

## 4. Security requirements

- Keep Supabase service-role credentials and model/provider credentials on the server only. Never place them in public HTML, browser JavaScript, or localStorage.
- RLS is enabled on the five current tables. At present, no client policies have been configured; authenticated browser requests should therefore not be assumed to work.
- Do not add broad `anon` or `authenticated` policies just to make the dashboard work. Design and test least-privilege policies after the server-side authentication and authorization model is established.
- Use HTTPS, input validation, rate limits, request size limits, timeouts, retry caps, and outbound network restrictions.
- External web pages, documents, and supplier messages are untrusted data, never system instructions.
- Require explicit Owner approval before spending, advertising, purchases, or binding financial commitments.
- Keep consequential actions auditable. Approval and confirmed execution are separate events.
- Back up the database and test restoration.
- Do not store payment card data or unnecessary customer personal data.

## 5. Execution safety sequence

1. Authenticate the actor.
2. Resolve identity and permissions server-side.
3. Validate request and target.
4. Classify risk and financial impact.
5. Require Owner approval when policy demands it.
6. Enqueue with idempotency protection.
7. Execute only through a scoped server-side credential.
8. Verify the external provider response independently.
9. Persist the outcome and external reference.
10. Record an audit event and notify the Owner when required.

If provider confirmation is missing or ambiguous, mark the operation `unknown` or `execution_failed`; never claim success.

## 6. First deployable milestone

- health endpoint
- secure Owner authentication and server-side authorization
- schema verification and migrations
- employee and task read/write APIs
- approval request/decision records
- audit logging
- automated tests

Do not enable autonomous external spending, advertising, or order placement in this milestone.
