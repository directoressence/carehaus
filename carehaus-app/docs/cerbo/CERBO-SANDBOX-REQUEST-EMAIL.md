# Cerbo Sandbox Request Email

**Do not send without owner review.**

**Subject:** Care Haus technical discovery and dedicated API sandbox request

Hello Cerbo team,

Care Haus is preparing an isolated staging environment for a branded patient and
clinic workflow application that is intended to integrate with Cerbo as the
clinical system of record. We are currently in architecture review and will use
synthetic test patients only. We are not requesting production access or
planning to import real patient data at this stage.

Could we schedule a technical discovery call and obtain the following?

- A dedicated sandbox tenant isolated from production.
- Current API documentation and the tenant-compatible OpenAPI specification.
- Supported authentication method, scoped test credentials, minimum
  permissions, rotation/revocation procedure, and IP restriction options.
- Tenant-specific endpoint availability and commercial/API prerequisites.
- Test provider, location, appointment-type, service, and synthetic-patient
  fixtures or approved conventions.
- Patient-search, matching, duplicate-prevention, create/update, merge/archive,
  and external-identifier guidance.
- Appointment availability, reservation/concurrency, create, reschedule,
  cancellation, time-zone, status, and notification behavior.
- Intake/questionnaire, task/provider assignment, document, prescription/refill,
  invoice, secure-message, laboratory, and audit capabilities and limitations.
- Patient portal invitation, authentication, MFA/federation, recovery, session,
  and revocation options. We do not intend to proxy Cerbo patient passwords
  without an explicitly supported and approved mechanism.
- Webhook setup support, event list, representative payloads, source-IP and
  authorization-header options, timeout, ordering, duplication, retry, and PHI
  handling behavior.
- Delta endpoint documentation, supported resources, cursor/pagination
  semantics, retention window, and recommended outage recovery process.
- Endpoint rate limits, concurrency recommendations, idempotency/external
  reference support, pagination, error formats, and escalation procedures.
- Sandbox reset/reseed process and confirmation that email, SMS, pharmacy, lab,
  payment, and other real outbound effects can be disabled or safely sinked.
- A technical escalation contact and expected sandbox support availability.
- Commercial requirements for API/sandbox access and information about the
  applicable BAA, security documentation, subprocessors, and healthcare-data
  handling terms.

We can provide a structured capability matrix and proposed synthetic test plan
before the call. Please do not send credentials through ordinary email; an
approved password-manager or secure-secret invitation is preferred.

Thank you,

Care Haus
Owner/contact: ____________________
Technical contact: ____________________
