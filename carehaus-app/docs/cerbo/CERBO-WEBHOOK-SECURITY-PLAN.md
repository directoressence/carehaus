# Cerbo Webhook Security Plan

Cerbo publicly states that webhooks contain PHI, may use configured
authorization headers, do not carry a Cerbo-generated unique sending hash, are
not retransmitted after a non-200 response, and may contain abbreviated data.
This plan therefore treats delivery as untrusted notification, not clinical
truth.

## Controls

- Dedicated environment-specific HTTPS FQDN and route.
- TLS 1.2+; no query-string secret.
- High-entropy authorization header stored in the secret manager.
- Source-IP allowlist only after Cerbo confirms stable addresses.
- WAF/rate limit, body-size/content-type limits, short read timeout.
- Exact route/method allowlist and strict envelope schema.
- Header/body values excluded from access and application logs.
- Durable inbox receipt before immediate 200 acknowledgement.
- SHA-256 fingerprint over normalized safe event characteristics plus retained
  digest; the digest deduplicates but does not authenticate.
- Queue publication, worker authorization, authoritative follow-up GET.
- Delta reconciliation for missing events.
- Secret rotation with overlapping short validation window and explicit Cerbo
  coordination.

## Failure policy

- Bad auth, wrong environment, invalid content type, or oversized body: reject,
  increment safe metric, do not store body.
- Unknown but authenticated event: quarantine minimal encrypted payload under
  short retention; alert integration owner.
- Downstream outage after durable receipt: return 200 and retry worker.
- Inbox unavailable: return non-200, then recover through delta because Cerbo
  may not retry.
- Production-like identifier in staging: quarantine and stop consumer; do not
  call Cerbo until tenant and identifier are verified.

## Evidence required

Cerbo source IPs, header support, event list, timeout, representative payloads,
payload limits, and delta recovery. Security tests cover spoofing, replay,
duplicate, out-of-order, invalid schema, size abuse, secret rotation, log
leakage, worker outage, and downtime recovery.
