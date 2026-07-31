# ADR-007: Cerbo system-of-record boundary

- **Status:** Pending Cerbo validation, clinical review, and owner approval
- **Date:** 2026-07-30

## Context and problem

Care Haus owns the branded acquisition and orchestration experience. Cerbo is
expected to own regulated clinical records and clinical actions, but repository
endpoint assumptions have not been validated against the actual tenant.

## Decision

Treat Cerbo as authoritative for patient chart identity, encounters, clinical
notes, prescriptions, laboratory results, clinical documents, and clinician
task outcomes when its supported capabilities are confirmed. Care Haus stores
only identity mappings and orchestration metadata needed to deliver its
experience. Unsupported clinical actions link to or remain inside Cerbo rather
than being re-created casually.

## Alternatives considered

- **Care Haus as a parallel EMR:** rejected due to safety, certification,
  reconciliation, retention, and operational burden.
- **Cerbo owns every workflow:** rejected because Care Haus legitimately owns
  acquisition, assessment navigation, branded pathway state, and integration
  reliability.
- **Mirror all Cerbo data:** rejected; only explicitly approved, minimal,
  time-bounded projections may be cached.

## Implications

- **Security/privacy:** Cerbo access is server-only and least privilege.
- **Clinical safety:** clinical edits occur through Cerbo-supported semantics;
  Care Haus never fabricates successful transmission.
- **Operations:** ownership must be defined per field and operation.
- **Cost:** Cerbo API/contract costs are unknown and require quotation.
- **Vendor dependencies:** Cerbo tenant, API, contract, support, and BAA.
- **Migration:** existing FHIR-shaped demo resources remain test fixtures, not
  records to migrate.
- **Rollback/replacement:** a typed anti-corruption layer prevents vendor
  payloads from spreading through UI code.

## Approval and evidence

Cerbo must confirm the capability matrix. Clinical leadership approves action
ownership. Owner/legal approve the commercial and BAA scope. Acceptance requires
one read and one reversible/test-safe synthetic write, field ownership table,
error behavior, audit proof, and documented unsupported operations.
