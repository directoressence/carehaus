# Care Haus Production Integration Matrix

Nothing in this matrix is connected in production. Candidate vendors and Cerbo
capabilities are hypotheses until contracts, current vendor documentation, and
sandbox tests confirm them.

The Architecture Gate refines these hypotheses in
`architecture/CARE-HAUS-ORCHESTRATION-DATA-MODEL.md`,
`architecture/CARE-HAUS-WEBHOOK-AND-RECONCILIATION-DESIGN.md`,
`cerbo/CERBO-ENDPOINT-VALIDATION-MATRIX.md`, and
`CARE-HAUS-PLATFORM-OPTIONS.md`. Where an older row conflicts with those
documents, the stricter unverified status and smaller data boundary apply.

| Capability | Current demonstration | Proposed owner / candidate | Credentials and server boundary | Data and sensitivity | Webhook, retries, idempotency, monitoring | Decision / implementation |
|---|---|---|---|---|---|---|
| Cerbo patient records | Browser-local user and FHIR-shaped Patient | Cerbo as clinical system of record; Care Haus orchestration | Cerbo tenant/API credentials, server-only | Identity, demographics, PHI; high | Confirm webhook support; matching/reconciliation, idempotent upsert, audited failures | Owner/vendor decision; adapter placeholder only |
| Cerbo appointments | Local appointment array and schedule UI | Cerbo calendar if supported | Server-only Cerbo credentials | Patient, service, provider, time; high | Reservation expiry, retry, dedupe, sync-status monitoring | Sandbox validation required |
| Cerbo intake | Local schema answers/save-resume | Cerbo clinical record; Care Haus may orchestrate | Server mediator; no privileged browser token | Symptoms, medications, allergies; high | Version/mapping reconciliation and partial-failure alerts | Field ownership and API support unconfirmed |
| Cerbo tasks | Local FHIR-shaped Task queue | Cerbo tasks if supported; Care Haus durable queue otherwise | Server-only | Patient workflow metadata; high | Event IDs, retries, dead-letter handling, queue-age alerts | Capability assumption; validate |
| Cerbo documents | Local labels only; no file upload | Cerbo document store or approved storage | Server-only signed upload/download | Documents/PHI; very high | Malware scan, checksums, retry, access audit | Vendor/security decision required |
| Cerbo prescriptions | Local status demonstration | Cerbo/approved e-prescribing workflow | Never from browser; licensed actor required | Medication and clinical decision; very high | Vendor status reconciliation and exception alerts | Clinical/vendor approval; absent |
| Cerbo messaging | Local two-message simulation | Cerbo secure portal messaging if supported | Server-only session/authorization | Secure clinical content; very high | Delivery/read state, retries, safe notifications | Vendor capability unconfirmed |
| Cerbo invoices | Local paid-ID state | Cerbo billing or payment ledger, decision pending | Server-only | Identity, balances; high | Reconciliation, duplicate prevention, financial alerts | Commercial decision required |
| Authentication | Local hashes/session; seeded staff | Approved OIDC identity provider or Cerbo delegation | Client ID may be public; secret/signing keys server-only | Credentials, identity, roles; critical | Security events, recovery, MFA, lifecycle monitoring | Architecture decision required |
| Database | Browser localStorage | Managed encrypted relational DB; vendor TBD | Server-only connection and encryption keys | Workflow state and potentially PHI; critical | Backups, migrations, outbox, restore monitoring | Hosting/BAA decision required |
| Payment processing | Simulated “paid” flag | Processor TBD (Cerbo-supported or approved merchant) | Secret and webhook verification server-only | Payment identifiers; PCI-sensitive | Signed webhooks, idempotency keys, ledger reconciliation | Processor/capture/refund decisions open |
| SMS | No outbound message | Twilio or approved healthcare-capable provider | Server-only account/token | Contact/consent; no clinical content | Consent, opt-out, retries, delivery receipt, alerting | Provider/content/legal approval open |
| Transactional email | No outbound email | Approved transactional provider | Server-only API and webhook secrets | Contact and non-sensitive event metadata | Bounce/complaint handling, retry, template versioning | Provider/templates open |
| Telehealth/video | Local device check and encounter shell | Vendor TBD | Server creates short-lived signed room grants | Identity and encounter metadata; high | Room lifecycle, denial, outage/fallback monitoring | Canonical provider/recording policy open |
| Laboratory ordering | Typed future states only | Cerbo plus selected lab, ownership TBD | Server-only vendor credentials | Orders/specimens/results; very high | Order IDs, custody/status reconciliation, failure escalation | Partner/API/clinical approval open |
| Home testing fulfilment | Typed state model only | Lab or fulfilment partner TBD | Server-only | Patient identity, address, order; very high | Shipment/status webhooks, dedupe, lost-kit workflow | Commercial/clinical/legal decisions open |
| Analytics | Aggregate demo presentation | Privacy-governed product analytics vendor TBD | Public project ID only; privileged token server-only | Acquisition events; must exclude symptoms/PHI | Consent, schema validation, sampling/outage monitoring | Privacy review required |
| Error monitoring | None connected | Sentry or approved equivalent | Public DSN may be exposed; auth token server-only | Technical telemetry; redact identity/PHI | Scrubbing tests, alert ownership, retention controls | Vendor/privacy decision required |
| Audit logging | Mutable browser-local array | Append-only server audit service/store | Server-only writes; independently controlled | Actor, purpose, record access; high | Tamper detection, retention, export and review alerts | Architecture/compliance approval required |

## Cross-cutting requirements

Every write integration needs an owned system of record, stable external and
internal identifiers, idempotency, signed webhook verification where offered,
retry with bounded backoff, reconciliation, safe observability, and a manual
exception path. Sensitive payloads must not enter browser logs, analytics,
ordinary email/SMS, or unapproved support tools. BAAs or equivalent contractual
review may be required wherever PHI is handled.
