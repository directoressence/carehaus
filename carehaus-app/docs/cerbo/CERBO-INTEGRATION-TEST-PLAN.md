# Cerbo Integration Test Plan

## Preconditions

- Dedicated Cerbo sandbox and approved synthetic convention.
- Scoped credentials in staging secret manager.
- Outbound real communication disabled.
- Tenant/spec version captured.
- Reset/reseed and escalation contacts confirmed.

## Test groups

| Group | Required cases | Evidence |
|---|---|---|
| Authentication | valid, revoked, rotated, insufficient scope, wrong tenant | safe status/correlation only |
| Patients | exact search, no match, duplicate, ambiguous, archived, create, update, timeout | synthetic IDs and schema diff |
| Linking | one-to-one, reused external ID, email change, unlink/relink, staff review | audit and constraint result |
| Appointments | availability, time zone, create collision, reschedule, cancel, timeout | authoritative post-read |
| Intake/tasks/docs | supported fields, versions, assignment, visibility, limits, invalid input | approved fixture result |
| Prescriptions/messages/labs | read/write boundary and unsupported operations | Cerbo confirmation; no real transmission |
| Webhooks | auth, duplicate, out-of-order, invalid, loss, worker outage | inbox/queue/delta evidence |
| Delta | pagination, checkpoint, retention boundary, deletion, replay | repeatable reconciliation result |
| Idempotency | duplicate submit, timeout, worker replay, concurrent request | one external effect |
| Rate/error | 400/401/403/404/409/429/5xx, backoff, malformed response | sanitized error taxonomy |
| Audit/privacy | attribution, no body/header logging, restricted evidence | security review |
| Reset | reseed, cleanup, no production crossover | signed reset checklist |

## Gates

- Read-only capabilities are validated before writes.
- One reversible/test-safe write is approved before broader mutation tests.
- Clinical operations approves prescription/lab/task scenarios.
- Any undocumented behavior is marked unconfirmed, not normalized into code.
- Test artifacts contain no credentials or real data.

## Exit criteria

The matrix records confirmed/unsupported capabilities, all critical ambiguity
has a vendor answer, duplicate and timeout behavior is understood, recovery
passes, no real outbound effect occurred, and owner/security/Cerbo reviewers
approve the synthetic vertical slice.
