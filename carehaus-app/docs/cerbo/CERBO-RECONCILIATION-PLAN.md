# Cerbo Reconciliation Plan

## Objectives

Detect and resolve missing, duplicated, delayed, out-of-order, ambiguous, and
unknown external operations without asserting a false clinical outcome.

## Model

- **Outbox:** Care Haus-intended writes, committed with local workflow change.
- **Inbox:** durably received Cerbo event envelopes.
- **Idempotency record:** one Care Haus operation key per semantic action.
- **Sync record:** external ID, last observed version/time, digest, and state.
- **Checkpoint:** delta cursor/window per resource and tenant.
- **Failure record:** safe reason, retry count, next attempt, and owner.

## Processing

1. Worker claims an operation with a lease.
2. Validate environment, actor, authorization, subject link, and preconditions.
3. Look up prior external outcome where possible.
4. Call Cerbo with correlation/external reference if supported.
5. On success, fetch authoritative object and mark confirmed.
6. On definite validation failure, mark terminal/review.
7. On timeout/unknown result, do not blindly retry; query by external reference
   or resource state, then retry only if duplication is ruled out.
8. Run delta on schedule and after outages.
9. Compare authoritative state; record drift and route conflicts to a human.

## Recovery and ownership

- Exponential backoff with jitter for retryable failures.
- Dead-letter after configured attempts; no silent drop.
- Alerts on queue age, checkpoint lag, repeated auth failure, ambiguity, and
  unresolved clinically material state.
- Integration operations owns technical reconciliation.
- Clinical operations owns interpretation of clinically meaningful conflicts.
- Security owns production-like staging identifiers and credential events.

Cerbo must confirm delta resources, retention, cursor semantics, rate limits,
deletions, and external-reference/idempotency support before implementation.
