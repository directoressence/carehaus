# Care Haus Webhook and Reconciliation Design

**Status:** Proposed; pending Cerbo sandbox and security validation

## Cerbo evidence boundary

Cerbo's public documentation states that webhook payloads contain PHI, can use
configured authorization headers, do not include a Cerbo-generated unique
sending hash, are not retransmitted after non-200 responses, and are often less
complete than API responses. Cerbo recommends a follow-up API read and documents
a delta endpoint. Exact Care Haus tenant behavior remains unconfirmed.

## Receiver contract

1. Dedicated `POST` HTTPS endpoint for one environment and Cerbo tenant.
2. TLS, exact host/path/method/content-type, and explicit body-size limit.
3. Constant-time comparison of a high-entropy secret header.
4. Cerbo source-IP allowlist only after stable ranges are confirmed.
5. WAF and endpoint rate limiting; no public CORS.
6. Validate environment and minimally parse a versioned envelope.
7. Compute fingerprint from tenant, event type, stable resource reference,
   vendor timestamp/ID if present, and body digest.
8. Persist an encrypted, minimal inbox envelope before acknowledgement.
9. Return 200 immediately after durable receipt—even if downstream processing is
   unavailable.
10. Publish inbox ID, not raw body, to a durable queue.
11. Worker validates the patient/provider link and fetches authoritative Cerbo
    state.
12. Apply version-aware/idempotent state and append audit outcome.

Raw bodies are not logged. If raw encrypted quarantine is necessary for an
unknown event, it has restricted access and a short approved deletion timer.

```mermaid
sequenceDiagram
  participant C as Cerbo
  participant R as HTTPS receiver
  participant D as Inbox DB
  participant Q as Queue
  participant W as Worker
  participant A as Audit/monitoring
  C->>R: Event + configured secret header
  R->>R: TLS/IP/header/rate/size/schema checks
  R->>D: Insert fingerprint + minimal encrypted envelope
  D-->>R: Durable commit
  R-->>C: 200
  R->>Q: Publish inbox ID
  Q->>W: At-least-once delivery
  W->>C: GET authoritative object
  W->>D: Idempotent sync state/result
  W->>A: Safe outcome/latency/lag
```

## Deduplication and ordering

- Database uniqueness rejects the same fingerprint.
- Duplicate receipt updates a safe duplicate count; it does not reapply state.
- If Cerbo supplies a stable event ID/version, use it after sandbox proof.
- If events arrive out of order, compare authoritative current state/version;
  never regress solely from event timestamp.
- A webhook is a notification, not proof of successful clinical action.

## Outbound write and recovery

```mermaid
sequenceDiagram
  participant B as BFF
  participant D as CHDB/outbox
  participant Q as Queue
  participant W as Worker
  participant C as Cerbo
  participant O as Operator/alerts
  B->>D: Transaction: workflow state + operation key + outbox
  D->>Q: Publish outbox ID
  Q->>W: Claim with lease
  W->>C: Preflight/read then write
  alt definite success
    C-->>W: Resource/result
    W->>D: Confirm + external ID/digest
  else timeout/unknown
    W->>D: Mark unknown, not failed
    W->>C: Lookup/delta follow-up
    alt exactly one matching effect
      W->>D: Confirm
    else safely absent
      W->>Q: Retry same operation key
    else ambiguous
      W->>D: needs_review
      W->>O: Alert with safe references
    end
  end
```

Care Haus maintains idempotency because no public Cerbo idempotency guarantee
was found. Prefer a vendor-supported external reference; otherwise serialize
per semantic resource, preflight search, persist unknown outcomes, and never
blindly recreate patients or appointments after a timeout.

## Delta reconciliation

- Maintain separate checkpoint per tenant/resource.
- Run on a vendor-approved interval and after receiver/worker/credential
  outages.
- Never advance checkpoint until the page and all durable child work commit.
- Follow pagination and rate limits; use jitter and bounded concurrency.
- Fetch full objects where delta is abbreviated.
- Compare external current state with Care Haus sync records.
- Missing link, multiple link, unsupported deletion, or clinically meaningful
  conflict becomes `needs_review`.
- Alert on checkpoint age, window approaching retention, repeated page failure,
  drift volume, and missing expected event.

```mermaid
sequenceDiagram
  participant S as Scheduler
  participant D as Checkpoint DB
  participant Q as Queue
  participant W as Reconciler
  participant C as Cerbo delta/API
  participant O as Operator
  S->>Q: Resource + tenant reconciliation job
  Q->>W: Claim
  W->>D: Lease/read checkpoint
  W->>C: Delta page
  C-->>W: Changed references + next cursor
  W->>C: Authoritative GETs
  W->>D: Apply idempotently + commit next cursor
  alt conflict/gap/window risk
    W->>O: Alert/manual review
  end
```

## Required scenario behavior

| Scenario | Required behavior |
|---|---|
| Same webhook twice | Second insert deduplicates; no second external/local effect |
| Out-of-order events | Fetch current object; do not regress state |
| No webhook | Scheduled delta detects change within approved recovery objective |
| Worker fails | Message visibility expires; new worker resumes idempotently |
| Cerbo unavailable | Retry with jitter; circuit-break; preserve queue; alert on age |
| Follow-up GET differs | Treat GET as authoritative; record drift and event digest |
| Missing patient link | Quarantine event; no broad patient search/display |
| Ambiguous patient link | Stop automation; restricted manual resolution |
| Production-like ID in staging | Stop consumer, quarantine, alert security, verify tenant before any GET |
| Credential failure | Pause calls, alert, rotate/revoke, delta-reconcile after recovery |

## Observability and runbooks

Metrics: accepted/rejected events, duplicates, queue age, attempts, DLQ count,
checkpoint lag, unknown outcomes, ambiguity, authorization failure, and
reconciliation drift. Logs contain correlation and internal IDs only. Runbooks
are required for receiver outage, Cerbo outage, credential rotation/failure,
retention-window risk, DLQ replay, ambiguous link, production-like staging ID,
and manual reconciliation.

## Acceptance evidence

Cerbo-confirmed event/delta documentation, spoof/replay/order/loss tests,
durable-ack proof, no-PHI-log canary, outage recovery, credential rotation,
idempotency tests, operator drill, and clinical review of conflicting-state
behavior.
