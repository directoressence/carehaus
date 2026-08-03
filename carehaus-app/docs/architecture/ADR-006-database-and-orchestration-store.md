# ADR-006: Database and orchestration store

- **Status:** Proposed; pending platform selection and retention approval
- **Date:** 2026-07-30

## Context and problem

Care Haus needs durable identity linking, workflow state, idempotency,
reconciliation, consent references, and audit metadata without becoming a
second clinical system of record.

## Decision

Use managed PostgreSQL for minimal orchestration data. Apply migrations,
constraints, encrypted storage, TLS, point-in-time recovery, least-privilege
service roles, and explicit retention. Do not store complete notes,
prescriptions, lab results, or medical histories. Schema detail is in
`CARE-HAUS-ORCHESTRATION-DATA-MODEL.md`.

## Alternatives considered

- **DynamoDB/document store:** useful for scale but less natural for unique
  linking constraints, reconciliation joins, and transactional outbox.
- **Cerbo only:** rejected because Care Haus still owns identity links,
  acquisition/workflow state, idempotency, and integration operations.
- **Supabase PostgreSQL:** viable managed-platform option, conditional on
  plan/BAA and security configuration.
- **Browser storage:** rejected for any real patient or staff data.

## Implications

- **Security/privacy:** encrypted backups, restricted administration, query
  audit, and sensitive-field inventory are required.
- **Clinical safety:** source-of-truth fields explicitly point to Cerbo.
- **Operations:** migrations, backup, restore, vacuum, upgrades, and retention
  require ownership.
- **Cost:** staging database is likely the largest fixed cloud cost.
- **Vendor dependencies:** selected managed PostgreSQL provider.
- **Migration:** no localStorage import; create fresh synthetic staging rows.
- **Rollback/replacement:** standard PostgreSQL dumps and migration history
  support export; destructive schema rollback is avoided.

## Approval and evidence

Owner must approve provider and budget; privacy/legal must approve retention and
deletion; security must approve access and encryption. Acceptance requires
constraint tests, migration tests, restore drill, tenant/environment isolation,
and a field-level data inventory.
