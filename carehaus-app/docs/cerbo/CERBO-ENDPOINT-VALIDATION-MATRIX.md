# Cerbo Endpoint Validation Matrix

**Status legend:** `public-doc` means seen in public Cerbo documentation, not
validated for the Care Haus tenant. `unverified` means repository assumption
only. No row is production-approved.

| Care Haus feature | Expected capability | Status | Data direction | Trigger | Reconciliation / failure |
|---|---|---|---|---|---|
| Patient search | Search by approved identifiers | Public-doc; exact matching unverified | Cerbo → Care Haus | Link/create flow | Ambiguous result stops; manual review |
| Patient create | Create synthetic patient | Public-doc; duplicate/idempotency unverified | Care Haus → Cerbo | Approved onboarding | Preflight search; unknown result reconciled before retry |
| Patient update | Patch approved demographics | Public-doc; field history unverified | Care Haus → Cerbo | Verified patient change | Follow-up GET; conflict to review |
| Portal invitation | Send Cerbo invitation | Public-doc | Care Haus → Cerbo/outbound | Explicit approved action | Never use real recipient in sandbox |
| Portal authentication | Validate credentials | Public-doc endpoint; federation suitability unverified | Browser → Care Haus? → Cerbo | Sign-in | Not to be implemented without security approval |
| Availability | Query appointment availability | Public-doc | Cerbo → Care Haus | Scheduling | Cache briefly; never claim reservation |
| Appointment create/update/cancel | Appointment CRUD | Public-doc; concurrency/idempotency unverified | Bidirectional | Patient/staff action | External reference, GET-after-write, delta |
| Intake/questionnaires | Definitions/responses/portal queue | Partially public-doc | Bidirectional | Intake completion | Version and status comparison |
| Tasks | List/create/get/update | Public-doc | Bidirectional | Queue hand-off | Provider mapping; GET-after-write |
| Documents/images | List/upload/stream | Partially public-doc | Bidirectional | Approved document flow | Size/type/security/visibility validation |
| Prescriptions/refills | Patient prescriptions and portal queue | Partially public-doc | Primarily Cerbo → Care Haus | Clinician/patient workflow | Clinical action stays in Cerbo unless explicitly supported |
| Invoices | Patient invoice reads | Public-doc | Cerbo → Care Haus | Portal/finance view | Finance source and payment ownership unresolved |
| Secure messages | Thread/message APIs | Unverified | Bidirectional | Patient/staff message | Do not implement until endpoint and notification rules confirmed |
| Laboratory | Lab definitions and some records/orders | Partially public-doc | Bidirectional | Clinician/lab flow | Partner-specific; no automated order assumption |
| Provider/staff mapping | Stable provider directory/IDs | Unverified | Cerbo → Care Haus | Provisioning/task assignment | Missing mapping blocks clinical task |
| Webhooks | Event notifications | Public-doc with known limitations | Cerbo → Care Haus | Cerbo event | Durable inbox + follow-up GET + delta |
| Delta | Recover resource changes | Public-doc; coverage/retention unverified | Cerbo → Care Haus | Schedule/outage recovery | Cursor/checkpoint and operator review |
| Audit export | API/user action history | Unverified | Cerbo → Care Haus/security | Review/incident | Care Haus audit cannot substitute for Cerbo clinical audit |
| Idempotency | Native write deduplication | Not found in public docs | Care Haus ↔ Cerbo | Retry | Care Haus operation key and pre/post read |

Validation evidence must include endpoint/spec version, tenant, synthetic fixture,
request correlation ID, sanitized request/response schema, result, timestamp,
tester, and Cerbo confirmation where behavior is ambiguous. Credentials and
payload values never enter this document.
