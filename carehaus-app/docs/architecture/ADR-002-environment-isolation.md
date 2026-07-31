# ADR-002: Environment isolation

- **Status:** Proposed; pending security and owner approval
- **Date:** 2026-07-30

## Context and problem

The current demonstration is browser-local and must never be connected directly
to production services. Staging must not share identities, databases,
credentials, messaging, DNS, or Cerbo records with production.

## Decision

Use hard environment isolation: separate cloud accounts/projects, identity
tenants, databases, queues, keys, secret namespaces, logs, Cerbo tenants and
credentials. Staging accepts synthetic data only. Environment identity is
asserted in deployment metadata and every stored record. Production credentials
are denied to staging principals. Feature previews receive no Cerbo or PHI
credentials.

## Alternatives considered

- **One account with naming conventions:** rejected because labels are not a
  trust boundary and increase cross-environment blast radius.
- **One database with schemas:** rejected because permission and restore errors
  can cross environments.
- **One identity tenant with groups:** rejected because recovery, exports, and
  operator mistakes can mix users.

## Implications

- **Security/privacy:** limits credential and data crossover; access and logs
  are independently reviewable.
- **Clinical safety:** synthetic identifiers and banners reduce test/real
  patient confusion.
- **Operations:** duplicated configuration and higher administration burden.
- **Cost:** staging has a non-zero fixed floor; cost controls may scale services
  down but cannot remove required separation.
- **Vendor dependencies:** vendors must provide distinct sandboxes or written
  isolation guarantees.
- **Migration:** no browser-local demo data is migrated.
- **Rollback/replacement:** staging can be destroyed and recreated from
  approved IaC and seed definitions without affecting production.

## Approval and evidence

Owner approval is required for account ownership, access administrators, and
staging budget. Security must approve the isolation map. Evidence includes IAM
policy simulation, secret-access tests, network denial tests, environment-marker
tests, reset/reseed rehearsal, and proof that staging cannot address production
messaging, payments, DNS, or Cerbo.
