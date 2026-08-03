# ADR-010: Audit and observability

- **Status:** Pending security, privacy, clinical, and operational approval
- **Date:** 2026-07-30

## Context and problem

The demo audit trail illustrates attribution but is mutable browser data.
Production needs security/clinical audit evidence and operational telemetry
without leaking PHI into broad-access logs.

## Decision

Separate three streams: security audit, clinical/business action audit, and
operational telemetry. Write structured, append-oriented audit events with
actor, subject reference, action, purpose, decision, correlation ID, source,
result, and safe metadata—never routine payload bodies. Restrict audit access,
export immutable copies to retention-controlled storage, and instrument services
with OpenTelemetry plus redaction-by-default.

## Alternatives considered

- **Application logs as audit:** rejected because logs are mutable, noisy, and
  lack a stable event contract.
- **Full request/response capture:** rejected due to PHI and secret leakage.
- **Cerbo audit alone:** insufficient for Care Haus identity, access decisions,
  acquisition workflows, and failed integration attempts.
- **Third-party monitoring by default:** conditional; contract, BAA, SDK and
  data-capture scope require review.

## Implications

- **Security/privacy:** least-privilege audit access, tamper evidence, retention,
  and payload redaction are mandatory.
- **Clinical safety:** clinically material writes preserve before/after
  references and Cerbo outcome, not silently mutable history.
- **Operations:** alert ownership and runbooks are required.
- **Cost:** log ingestion/retention can exceed compute; budgets and sampling
  apply only to telemetry, not required audit.
- **Vendor dependencies:** cloud logging and any external APM/SIEM.
- **Migration:** current local audit fixtures do not migrate.
- **Rollback/replacement:** export to an open event format and immutable object
  storage to avoid monitoring-vendor lock-in.

## Approval and evidence

Legal/privacy approve retention and access; clinical governance approves
material-event scope; security approves redaction and immutability. Evidence:
log canary tests, audit completeness tests, unauthorized access tests, alert
drills, integrity checks, and retrieval exercises.
