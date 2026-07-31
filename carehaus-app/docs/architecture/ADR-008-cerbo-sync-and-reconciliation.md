# ADR-008: Cerbo synchronization and reconciliation

- **Status:** Pending Cerbo validation and operational approval
- **Date:** 2026-07-30

## Context and problem

Cerbo and Care Haus will change state independently. API calls can time out,
events can be lost, retries can duplicate writes, and payloads may not contain
the full current object.

## Decision

Use a transactional outbox for Care Haus-originated operations, an inbox for
Cerbo events, durable queue workers, Care Haus idempotency keys, follow-up reads,
and scheduled delta reconciliation. Synchronization is an observable state
machine (`pending`, `in_flight`, `confirmed`, `retryable`, `needs_review`,
`failed_terminal`), not a boolean. Ambiguous patient links stop automatic work.

## Alternatives considered

- **Webhook-only:** rejected because Cerbo says failed deliveries are not
  retransmitted.
- **Polling-only:** possible but slower and potentially rate-limit intensive.
- **Synchronous request equals success:** rejected because timeout does not
  prove external failure or success.
- **Blind retries:** rejected due to duplicate clinical operations.

## Implications

- **Security/privacy:** queue messages use identifiers and references, not
  unnecessary payloads; logs are redacted.
- **Clinical safety:** unknown outcomes enter reconciliation rather than being
  shown as confirmed.
- **Operations:** a named team owns queues, dead letters, and manual resolution.
- **Cost:** low message cost, higher engineering/on-call cost.
- **Vendor dependencies:** Cerbo delta semantics, rate limits, and external IDs.
- **Migration:** adapters gain operation envelopes without changing product
  pathways.
- **Rollback/replacement:** pause workers, retain outbox/inbox evidence, and
  reconcile before switching adapter versions.

## Approval and evidence

Cerbo must confirm delta retention, pagination, rate limits, and write
idempotency support. Operations must accept reconciliation ownership and SLA.
Evidence includes duplicate, missing, out-of-order, timeout, replay, and
credential-failure tests with synthetic records.
