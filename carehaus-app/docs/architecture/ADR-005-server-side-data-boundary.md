# ADR-005: Server-side data boundary

- **Status:** Proposed; pending security and privacy review
- **Date:** 2026-07-30

## Context and problem

The demonstration stores identities and medical-shaped resources in browser
storage. Production must prevent credentials, PHI persistence, privileged
decisions, and clinical writes from reaching untrusted client code.

## Decision

All sensitive reads and writes pass through an authenticated same-origin BFF.
The BFF validates session, authorization, purpose, record scope, input schema,
idempotency, and audit context before accessing Care Haus storage or Cerbo.
Browser storage is limited to non-sensitive preferences and opaque,
short-lived continuation identifiers. Responses are data-minimized and marked
`Cache-Control: no-store`.

## Alternatives considered

- **Direct browser-to-Cerbo:** rejected because it exposes credentials and
  bypasses server authorization/audit.
- **RLS-only browser database access:** rejected as the sole boundary; RLS can
  be defense-in-depth but integration credentials and workflow policy remain
  server responsibilities.
- **Replicate all Cerbo records locally:** rejected as a parallel EMR with
  conflict and retention risk.

## Implications

- **Security:** CSRF, IDOR, XSS, injection, rate limiting, and schema validation
  become explicit test targets.
- **Privacy:** data minimization and safe logging are enforceable.
- **Clinical safety:** the BFF cannot independently authorize prescribing or
  invent clinical truth.
- **Operations:** API versioning, incident ownership, and availability matter.
- **Cost:** adds server runtime and monitoring.
- **Vendor dependencies:** runtime, database, identity, Cerbo.
- **Migration:** replace local adapters one bounded interface at a time.
- **Rollback/replacement:** adapter feature flags may return staging to isolated
  simulation; they must never route production data back to local storage.

## Approval and evidence

Security/privacy approval is required for endpoint classification and data
minimization. Evidence: route inventory, authorization matrix, browser-storage
scan, bundle secret scan, cache tests, log inspection, IDOR/CSRF tests, and a
synthetic vertical slice.
