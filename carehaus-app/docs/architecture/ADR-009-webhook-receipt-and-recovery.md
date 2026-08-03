# ADR-009: Webhook receipt and recovery

- **Status:** Pending Cerbo validation and security review
- **Date:** 2026-07-30

## Context and problem

Cerbo documents that webhooks may contain PHI, do not include a Cerbo-generated
unique signature, are not retransmitted after non-200 responses, and may contain
abbreviated data. The receiver must distrust, durably capture, and reconcile
events without logging their contents.

## Decision

Expose a dedicated HTTPS receiver protected by a high-entropy authorization
header, IP allowlist where Cerbo supports stable addresses, WAF/rate and size
limits, strict schemas, and environment-specific routes. Durably record a
redacted event envelope before returning 200, fingerprint/deduplicate, enqueue,
then fetch the authoritative Cerbo object. Run delta recovery for gaps.

## Alternatives considered

- **Treat authorization header as a signature:** rejected; it authenticates a
  shared secret but does not prove payload integrity or uniqueness.
- **Process inline before response:** rejected because slow dependencies cause
  lost events.
- **Store raw payload indefinitely:** rejected due to unnecessary PHI and
  retention risk.
- **Return error for every downstream failure:** rejected because Cerbo does
  not retransmit; receipt and processing must be separate.

## Implications

- **Security/privacy:** rotate secret, redact payloads, deny previews, and never
  log headers or bodies.
- **Clinical safety:** event notification never alone changes clinical truth;
  authoritative GET and patient-link validation are required.
- **Operations:** alert on receipt gaps, queue age, DLQ, and reconciliation lag.
- **Cost:** receiver/queue cost is low; secure monitoring and operator response
  are recurring costs.
- **Vendor dependencies:** Cerbo IPs, event list, payloads, delta behavior.
- **Migration:** no receiver is activated until sandbox-only configuration.
- **Rollback/replacement:** disable Cerbo webhook, preserve inbox metadata, run
  delta reconciliation, then change receiver.

## Approval and evidence

Security must approve controls and retention. Cerbo must provide representative
payloads, header/IP options, and delta details. Evidence: spoof, replay,
duplicate, oversized body, invalid schema, worker outage, downtime gap, and
credential-rotation tests.
