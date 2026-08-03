# Cerbo Sandbox Access Request

**Purpose:** validate Care Haus integration assumptions with synthetic data only.
This is not a request for production credentials.

## Tenant and contract

Please provide or confirm:

- a dedicated sandbox tenant isolated from production;
- the current contract status and whether API/sandbox access is included;
- applicable BAA and healthcare-data handling terms;
- sandbox acceptable-use, retention, backup, and deletion rules;
- a named technical escalation contact and support hours;
- sandbox reset/reseed procedure and expected service-level limitations.

## Authentication and API

- scoped API credentials created only for Care Haus staging;
- supported credential type, rotation, expiry, revocation, and IP restrictions;
- current tenant-compatible OpenAPI specification and version/change policy;
- tenant-specific endpoint availability and feature flags;
- minimum permissions for patient, appointment, questionnaire, task, document,
  portal, prescription, invoice, message, laboratory, webhook, delta, and audit
  operations;
- rate limits by endpoint, concurrency guidance, pagination, timeout guidance,
  and standard error formats;
- idempotency support or explicit confirmation that it is absent.

## Synthetic fixtures

- approved synthetic-patient naming and identifier convention;
- test patient records and duplicate-match cases;
- test providers and their IDs/roles;
- test locations, appointment types, services, schedules, and time zones;
- rules preventing sandbox notifications from reaching real recipients;
- ability to use non-deliverable/reserved email and phone values;
- reset ownership and test-data cleanup expectations.

## Webhook and delta support

- sandbox webhook administration/support;
- complete event list and representative payloads;
- authorization-header and source-IP options;
- acknowledgement timeout and delivery behavior;
- confirmation of retry/non-retry behavior;
- delta endpoint documentation, resource coverage, cursor semantics, retention
  window, pagination, rate limits, and recovery guidance.

## Identity, matching, and audit

- supported patient search fields and duplicate-prevention guidance;
- stable patient/provider identifiers and merge behavior;
- patient portal invitation, authentication, MFA/federation, recovery, session,
  and revocation capabilities;
- audit history/export capabilities and attribution for API actors;
- rules for task/provider assignment and portal queue review.

Access should be delivered through an approved password manager or secret
manager invitation. Do not send credentials in ordinary email or chat.
