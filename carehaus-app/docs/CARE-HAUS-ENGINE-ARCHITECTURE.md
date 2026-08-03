# Care Haus Engine Architecture

## Purpose

The engine lets public booking, the patient portal, and staff workspaces demonstrate one connected care journey without a backend. It is a behavioral prototype, not a medical record system.

## Interface map

```text
Public booking ─┐
Patient portal ─┼─> db.ts / emr.ts ─> browser localStorage
Staff system ───┘          │
                           ├─> fhir.ts append/version/task model
                           ├─> ai.ts + triage.ts deterministic mocks
                           └─> cerbo.ts future server-only adapter
```

## Current layers

- `services.ts`: canonical treatment catalogue and mode/price data.
- `db.ts`: browser-local users, appointments, prescriptions, messages, referrals, documents, invoices, notes, and audit entries.
- `staff.ts`: seeded demo identities and browser-session role selection.
- `emr.ts`: UI-facing medical-record translation facade.
- `fhir.ts`: FHIR-shaped, append-only resource versions, encounters, timelines, and task hand-offs.
- `ai.ts` and `triage.ts`: deterministic demonstrations. They call no model and make no diagnosis.
- `cerbo.ts`: future server-side Cerbo REST adapter. It is not connected.
- `integrations.ts`: capability status only; no production integration is active.

## Functional versus simulated

State transitions, shared views, version history, queue routing, role-specific navigation, and deterministic AI transformations genuinely execute. Persistence, identity, authorization, audit immutability, payments, messaging, referrals, prescribing, dispensing, documents, and clinical records are simulated locally.

## Future ownership

Cerbo is expected to own authoritative patient charts, encounters, prescribing workflow, and supported clinical operations. Care Haus should own the branded experience, orchestration, product-specific workflow, presentation, and only the minimum derived state needed outside Cerbo. Exact ownership requires a Cerbo sandbox and contract review.

A production backend replaces:

- browser identity with server sessions and MFA;
- localStorage with approved databases/storage;
- presentation-only roles with server/record-level policy;
- editable audit arrays with immutable access/action logging;
- direct client adapters with server-only API mediation;
- local tasks with durable queues/events;
- simulated payment/video/message/AI calls with approved vendors and failure handling.

## Browser prohibitions for production

Never place Cerbo credentials, privileged EMR tokens, payment secrets, signing keys, PHI audit logic, prescribing authority, or clinical authorization in client code. `NEXT_PUBLIC_*` is public by definition.

## Stable interfaces

Preserve typed service records, appointment/prescription/note shapes, `emr` facade methods, FHIR resource/version semantics, role identifiers, audit-event inputs, and deterministic AI result contracts. Backend work should replace adapters behind these interfaces, not force every screen to learn vendor shapes.
