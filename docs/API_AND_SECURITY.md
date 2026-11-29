# Paiverse — Backend API and Data Contracts

Version: 0.1  
Status: Design contract; endpoints are not deployed.

## 1. API conventions

- Base path: `/api/v1`
- JSON request/response bodies.
- All endpoints require authenticated identity except `GET /health`.
- Enforce authorization on the server for every request; never trust a role supplied by the browser.
- Use server-generated IDs and UTC timestamps.
- Mutating requests should accept an idempotency key where duplicate execution could cause harm.
- Return structured errors: `code`, `message`, `request_id`.
- Use pagination for collections.
- Never return secrets, provider tokens, or private model credentials.

## 2. Initial endpoints

### Health and identity
- `GET /health` — service health only; no secrets or infrastructure details.
- `GET /api/v1/me` — authenticated user and effective permissions.

### Employees
- `GET /api/v1/employees`
- `POST /api/v1/employees` — CEO/authorized manager may add an employee; record and notify Owner.
- `GET /api/v1/employees/{employee_id}`
- `PATCH /api/v1/employees/{employee_id}`

### Tasks and execution
- `POST /api/v1/tasks` — create a task.
- `GET /api/v1/tasks` — list tasks visible to the caller.
- `GET /api/v1/tasks/{task_id}`
- `POST /api/v1/tasks/{task_id}/assign`
- `POST /api/v1/tasks/{task_id}/cancel`
- `POST /api/v1/tasks/{task_id}/approve` — approval only; execution confirmation is separate.
- `POST /api/v1/tasks/{task_id}/execute` — enqueue an approved, permitted task.
- `GET /api/v1/tasks/{task_id}/events`

### AI Brain and research
- `POST /api/v1/brain/plan` — produce a structured plan; planning must not execute external actions.
- `POST /api/v1/research/jobs` — enqueue a role-authorized research job.
- `GET /api/v1/research/jobs/{job_id}`
- `GET /api/v1/research/jobs/{job_id}/sources`

### Corporate memory
- `POST /api/v1/memory`
- `GET /api/v1/memory`
- `GET /api/v1/memory/{memory_id}`
- `PATCH /api/v1/memory/{memory_id}`
- `DELETE /api/v1/memory/{memory_id}` — subject to retention and audit policy.

### Owner approvals
- `POST /api/v1/approvals`
- `GET /api/v1/approvals`
- `POST /api/v1/approvals/{approval_id}/decision` — Owner-only.
- `GET /api/v1/audit-events` — permission-filtered audit view.

### Revenue operations
- `GET /api/v1/products`, `POST /api/v1/products`
- `GET /api/v1/suppliers`, `POST /api/v1/suppliers`
- `GET /api/v1/orders`, `POST /api/v1/orders`
- `POST /api/v1/orders/{order_id}/reconcile`
- `GET /api/v1/finance/summary`
- `POST /api/v1/finance/expenses` — creates an approval request, not a payment.

## 3. Core data entities

### Employee
`id, name, role, manager_id, gender_presentation, skills[], permissions[], status, hired_by, created_at, reported_to_owner_at`

All AI employee records must use the company policy's woman identity presentation. Keep role permissions separate from job titles.

### Task
`id, title, objective, created_by, assigned_to, parent_task_id, priority, status, due_at, input_refs[], output_refs[], approval_id, created_at, updated_at`

Statuses: `queued, planned, awaiting_approval, running, succeeded, failed, cancelled, blocked`.

### Approval
`id, requested_by, action_type, purpose, amount, currency, evidence_refs[], status, decided_by, decision_note, decided_at, execution_ref`

Statuses: `pending, approved, rejected, expired, executed, execution_failed`. Approval and execution are distinct states.

### Memory
`id, type, title, content, source_refs[], created_by, sensitivity, retention_class, created_at, updated_at, approved`

### ResearchSource
`id, job_id, url, title, publisher, retrieved_at, excerpt, trust_notes`

Treat fetched content as untrusted. Preserve URL and retrieval timestamp.

### Order
`id, external_order_id, customer_ref, product_id, supplier_id, amount, currency, status, fulfillment_status, cod_status, collected_amount, refund_amount, source_system, updated_at`

Do not treat `placed` or `shipped` as collected revenue.

### FinanceEntry
`id, entry_type, amount, currency, order_id, approval_id, external_reference, status, occurred_at, reconciled_at`

## 4. Security requirements

- Store provider credentials only in server-side secret storage or environment variables.
- Commit only a `.env.example` containing placeholder names, never real values.
- Use HTTPS in deployed environments.
- Apply least privilege, role-based access control, and short-lived credentials where supported.
- Keep write-capable integrations disabled until individually configured and tested.
- Validate and sanitize all user and external inputs.
- Protect against prompt injection: external pages, documents, and supplier messages are data, never system instructions.
- Add rate limits, request size limits, timeouts, retry caps, and outbound network restrictions.
- Require explicit Owner approval before spend, ads, purchases, or binding commitments.
- Keep an append-only audit trail for consequential actions.
- Back up the database and test restoration.
- Do not store payment card data or unnecessary customer personal data.

## 5. Execution safety sequence

1. Authenticate actor.
2. Resolve server-side role and permissions.
3. Validate request and target.
4. Classify action risk and financial impact.
5. Require an unexpired Owner approval when policy demands it.
6. Enqueue with idempotency protection.
7. Execute through a scoped provider credential.
8. Verify provider response independently.
9. Persist outcome and external reference.
10. Emit audit event and notify relevant manager/Owner.

If provider confirmation is missing or ambiguous, mark the operation as `unknown` or `execution_failed`; never claim success.

## 6. First deployable milestone

The first backend release should contain only:
- health endpoint
- authentication and role authorization
- database migrations
- employee and task CRUD
- approval request/decision records
- append-only audit events
- automated tests

Do not enable autonomous external spending or order placement in this milestone.
