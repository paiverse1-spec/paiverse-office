# Paiverse — Architecture & Operating Constitution

Version: 0.1  
Status: Foundation specification; not yet a live autonomous system.

## 1. Product intent

Paiverse is an AI-operated company workspace. Its first commercial operating unit is an Indonesian e-commerce/dropshipping business using product research, supplier verification, content, landing pages, COD order operations, and financial reporting. The long-term platform may support additional business units.

The dashboard currently published through GitHub Pages is a browser prototype. It stores data in localStorage and does not itself run AI agents, backend jobs, integrations, payments, advertising, or supplier operations.

## 2. Authority and governance

### Owner / Founder: PAI
- Receives material reports and can inspect company activity.
- Must approve spending, advertising budgets, purchases, and binding financial commitments before execution.
- Can set or revoke delegated authority and pause operations.
- Approval records must include requester, purpose, amount/currency, evidence, timestamp, decision, and execution reference.

### CEO: Kirana Adhisti
- Operates independently within the authority delegated by the Owner.
- Defines company strategy, goals, operating plans, priorities, and delegation without waiting for daily instructions.
- Identifies opportunities and risks, evaluates results, and reports to the Owner.
- May recruit or add employees without prior Owner approval; every hire must be logged and reported to the Owner.
- Hiring auto-approval does not grant authority to spend money or make financial commitments.

### Executive team
Initial proposed leaders:
- Gabriella Nathania — CMO, Marketing & Growth
- Dr. Felicia Anindita — CRO, Research & Intelligence
- Alexandra Cahyani — CCO, Creative & Production
- Natasha Aurellia — CBDO, Business Development
- Jasmine Permata — COO, Operations & Supply Chain
- Evelyn Safitri — CDO, Data & Analytics
- Olivia Kartika — CFO, Finance & Accounting

These are planned AI roles, not proof of deployed agents.

## 3. Workforce policy

- Every AI employee must be represented as a woman and have a human name, role, skills, responsibilities, manager, and measurable KPIs.
- Managers and CEO can recruit within company needs; additions are auto-approved but must be recorded and reported.
- Each employee receives only the tools and permissions required for their role.
- Employees must produce traceable work outputs, evidence, sources, and status updates. A profile or task assignment alone is not execution.

## 4. Core platform services

### 4.1 AI Brain
A model-backed decision service for Kirana and employees. It must receive role, objective, context, policy, and available tools; return structured plans and decisions; and preserve an auditable explanation summary. Model credentials stay server-side.

### 4.2 Internet Gateway
A server-side, role-scoped web research and retrieval service. It must support source URLs, retrieval timestamps, excerpts, and provenance. Apply domain allow/deny rules, rate limits, timeout limits, and prompt-injection defenses. Retrieved web content is untrusted data and cannot override company policy.

### 4.3 Employee Execution Engine
A task queue and worker service supporting assignment, delegation, execution, retries, cancellation, deadlines, status, outputs, and audit events. High-impact actions must pause for Owner approval. Never treat a proposed action as completed until an external service confirms it.

### 4.4 Corporate Memory
Persistent, searchable company memory for approved policies, strategy, decisions, suppliers, products, tasks, and outcomes. Store provenance, owner, timestamps, sensitivity, and retention rules. Support correction and deletion workflows. Do not store passwords, API secrets, or unnecessary personal data.

### 4.5 Revenue Engine
Connectors and workflows for product/supplier data, landing pages, orders, COD, shipping, returns, ads, and finance. Distinguish leads, placed orders, shipped orders, delivered orders, collected COD, refunds, and recognized revenue. Reconcile external records before reporting actual revenue or profit.

## 5. Financial controls

- Any spend, ad campaign budget, supplier purchase, paid subscription, or binding financial commitment requires explicit Owner approval before execution.
- Hiring is the only currently defined auto-approved authority exception; hiring must still be reported.
- Use least-privilege credentials and separate read-only from write-capable integrations.
- Never put API keys, access tokens, passwords, or private credentials in public HTML, JavaScript, Git history, or client storage.
- Approval does not mean execution succeeded; record provider confirmation separately.

## 6. First business unit: e-commerce

Workflow:
1. Research market and candidate products.
2. Verify suppliers, stock, pricing, shipping, COD, return policy, and evidence.
3. Prepare offer, creative assets, and landing page.
4. Request Owner approval for advertising spend and purchase commitments.
5. Publish only after required approvals and platform checks.
6. Capture orders and confirm customer details.
7. Track supplier fulfillment, shipment, delivery, COD collection, cancellation, and returns.
8. Reconcile collected funds, costs, ad spend, fees, and refunds.
9. Report gross sales, collected revenue, contribution margin, net profit, cash flow, CAC, conversion, and return rates.

Do not label projected, pending, or uncollected amounts as actual revenue. Never promise profits.

## 7. Suggested implementation phases

1. Repository foundation: this specification, environment template, security policy, and API contracts.
2. Backend skeleton: authenticated API, database schema, health endpoint, audit log.
3. AI Brain: model adapter, role policy, structured output, human approval boundaries.
4. Execution engine: task queue, worker lifecycle, retries, result storage.
5. Internet gateway: safe search/fetch, source provenance, role permissions.
6. Corporate memory: persistent records, search, provenance, retention.
7. Revenue integrations: add one provider at a time, initially read-only, then controlled write actions.
8. Dashboard integration: replace local-only state with authenticated backend APIs.
9. Testing and deployment: automated tests, staging, monitoring, backups, incident response.

## 8. Minimum audit event

Every consequential action should record:
- event_id, timestamp, actor_id, actor_role
- action, target_type, target_id
- input_summary, output_summary, evidence/source references
- approval_required, approval_id, approval_decision
- external_provider, external_reference, execution_status
- error_code and retry_count where applicable

## 9. Non-goals and honest status

This specification does not create running agents or integrations. A live system requires a deployed backend, database, model provider, secure secret storage, worker runtime, network access, and separately authorized external accounts. Until tested end-to-end, all AI employee roles and integrations must be labeled planned or prototype.
