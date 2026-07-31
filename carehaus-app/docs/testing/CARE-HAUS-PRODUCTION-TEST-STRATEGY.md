# Care Haus Production Test Strategy

**Status:** Proposed; the current 17 tests are a valuable baseline, not a
production assurance suite.

## Layers

| Layer | Scope | Runs / blocking gate |
|---|---|---|
| Existing unit/domain | Service catalogue, assessment, pathways, append-only behavior, queue rules | Every PR; blocks PR |
| Type/lint/build | TypeScript, ESLint, static/runtime build profiles | Every PR; blocks PR |
| Schema/migration | Constraints, expand/contract, forward/rollback compatibility, data classification | Every DB change; blocks PR/staging |
| Authorization | Every role/action/resource, IDOR, stale role, deactivation, break-glass if approved | Every PR; negative failures block |
| Identity linking | zero/one/multiple match, changed contact, duplicate, recovery, unlink/relink | PR with mocks; staging with IdP/Cerbo |
| Property/concurrency | Idempotency keys, state transitions, simultaneous patient/appointment operations | PR; blocks |
| Contract | Generated/validated Cerbo schemas and error taxonomy against versioned fixtures | PR; blocks adapter changes |
| Cerbo sandbox | Authentication, patients, appointments, tasks, webhook/delta and approved reversible writes | Staging; blocks milestone/promotion |
| Webhook | spoof, replay, duplicate, order, body abuse, durable ack, no log leakage | PR + staging; blocks |
| Reconciliation | event loss, cursor pages, timeout/unknown result, drift, DLQ replay | PR + staging; blocks |
| Outbox/queue | transaction atomicity, at-least-once delivery, lease expiry, poison message | PR; blocks |
| Browser | Public, patient, staff, responsive, session expiry, errors | PR smoke; staging full; blocks |
| Accessibility | Automated plus keyboard/screen-reader/manual critical flows | PR automated; staging manual; launch blocker |
| Security static | Secret scan, SAST, dependency/license scan, SBOM/provenance, IaC scan | Every PR; critical/high policy blocks |
| DAST | Authenticated/anonymous API and browser attack surface | Staging; blocks production gate |
| File security | type/size/polyglot/malware/quarantine/rendering | Staging before uploads enabled |
| Backup/restore | PITR restore, integrity, identity/Cerbo reconciliation | Scheduled staging; production gate |
| Failure injection | Cerbo/DB/queue/IdP outage, latency, credential revoke, disk/limit pressure | Staging; blocks milestone resilience |
| Reset/reseed | exact environment, fixture bounds, outbound suppression, repeatability | Every staging release involving fixtures |
| Penetration test | Independent authenticated patient/staff/API/integration review | Before production and after material boundary change |

## Data and artifact rules

- Synthetic fixtures only; no copied production payloads.
- Test screenshots, traces, videos, HTTP archives, and failure output are
  treated as potentially sensitive and redacted/retained narrowly.
- Secrets are injected only into protected staging jobs and masked; fork/PR jobs
  receive none.
- Clinical rules and expected safety outcomes are supplied/approved by clinical
  governance, not invented by engineers.
- Cerbo recordings preserve schema and safe IDs, never credentials or patient
  details.

## Gate definitions

### Pull request

Build/type/lint/unit, migration, authorization negatives, contract fixtures,
idempotency/outbox, secret/SAST/dependency/IaC scans, browser smoke,
accessibility automation, and generated-output checks. No protected sandbox
secret on untrusted PR code.

### Staging deployment

All PR gates plus identity tenant, Cerbo sandbox, webhook, delta,
reconciliation, failure injection, reset/reseed, DAST, manual accessibility,
safe-log canary, alert, rollback, and restore tests.

### Production deployment

Same immutable artifact approved in staging; no open P0/P1; independent
penetration findings resolved/accepted by named owner; privacy/security/legal/
clinical/operations sign-offs; backup/restore and incident exercise current;
vendor contracts/BAAs in force; production configuration diff reviewed. This
strategy does not authorize production.

## Critical acceptance cases

1. No role can access another role’s forbidden fields/actions.
2. No patient can substitute another resource ID.
3. Ambiguous identity never auto-links.
4. Duplicate or timed-out create yields at most one Cerbo effect.
5. Lost webhook is recovered within approved objective.
6. Staging cannot load production credentials or contact real recipients.
7. No secrets/PHI appear in browser storage, build output, logs, traces, or
   analytics.
8. Worker/DB/Cerbo outage preserves truthful pending state.
9. Restore produces a consistent orchestration state and reconciles with Cerbo.
10. Existing public, patient, staff, brand, assessment, and pathway contracts
    remain green.

## Ownership

Engineering owns unit/contract/integration automation. Security owns security
gates and penetration scope. Clinical governance owns clinical fixtures and
safety acceptance. Privacy/legal owns data/artifact handling. Operations owns
restore, incident, alert, reset, and on-call exercises. The product owner accepts
residual risk; engineers do not self-approve launch.
