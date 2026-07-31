# Care Haus Security and Privacy Handoff

The formal Architecture Gate threat register is
`security/CARE-HAUS-THREAT-MODEL.md`; proposed trust boundaries and sensitive
flows are in `architecture/CARE-HAUS-DATA-FLOWS.md`. Those documents describe
controls to implement and test. They are not evidence that controls exist.

This document lists requirements to assess and implement before production
healthcare use. It does not claim HIPAA compliance or legal sufficiency.

## Current risk

The demonstration stores identity, passwords hashed with a non-cryptographic
browser function, appointments, messages, simulated prescriptions, notes,
referrals, documents labels, payment state, audit events, FHIR-shaped resources,
and pathway answers in localStorage/sessionStorage. Any script running on the
origin or person using the browser can inspect or change them. Authorization,
audit immutability, retention, backups, recovery, and multi-device consistency
are not enforced. Real patient data is prohibited.

## Required trust boundaries

- Browsers are untrusted presentation clients.
- Authentication, authorization, vendor credentials, clinical policy,
  prescribing authority, payments, and PHI persistence are server-side.
- Cerbo or another approved clinical system owns authoritative clinical data.
- Care Haus stores only the minimum justified orchestration state.
- Marketing analytics remains separated from product events and clinical data.
- Staging and production have separate identities, secrets, data, vendors, and
  access policies. Synthetic patients only in staging.

## Identity, sessions, and authorization

- Use individual patient/staff identities, verified recovery, MFA for staff and
  sensitive patient actions, session rotation, expiry, revocation, and device/
  risk controls.
- Enforce least privilege and record-level access on every server request.
- Never trust role, owner, patient ID, or clinical authority supplied by the
  browser.
- Preserve explicit marketing, finance, front-desk, pharmacy, nurse, clinician,
  and administrator boundaries; test deny paths.
- Provisioning, deactivation, privilege changes, emergency access, and
  termination need audited operational workflows.

## Data, encryption, secrets, and audit

- TLS in transit and approved encryption at rest are minimum controls; define
  key ownership, rotation, and recovery.
- Secrets belong in an approved manager and server environment. Never commit,
  expose through `NEXT_PUBLIC_*`, or share `.env` files.
- Audit authentication, access, export, changes, clinical attribution,
  integrations, and administrative action in a tamper-resistant store.
- Audit logs must be useful without duplicating unnecessary clinical content.
- Define data classification, purpose, minimum necessary use, retention,
  deletion/legal hold, patient request handling, and secure disposal.
- Backups require encryption, access control, geographic/contract review,
  restore tests, recovery objectives, and deletion alignment.

## Logging and third parties

- Prohibit request bodies, tokens, passwords, clinical text, files, and full
  identifiers from ordinary application logs.
- Apply allow-list telemetry and automated redaction; test it.
- Inventory every script, SDK, cookie, pixel, font, image host, and subprocessor.
- Do not send assessment answers, intake, route/query identifiers that imply a
  condition, or patient identity to marketing analytics.
- Review BAAs/contracts, breach duties, retention, subprocessors, residency,
  deletion, audit rights, sandbox isolation, and exit plans.

## Communications, uploads, video, and integrations

- Ordinary SMS/email may carry neutral notifications and secure links only,
  subject to consent and legal review—not diagnoses, symptoms, medications,
  results, or detailed care plans.
- File uploads require type/size validation, malware scanning, isolated object
  storage, short-lived access, authorization, audit, and safe rendering.
- Video requires short-lived signed rooms, waiting-room and participant checks,
  clear recording policy, consent, device permission handling, and outage
  fallback. Do not record by default.
- Verify webhook signatures and replay protection; use idempotency, durable
  queues, reconciliation, bounded retries, and safe dead-letter review.

## Security operations

- Establish threat models and data-flow diagrams before backend implementation.
- Use dependency/SBOM scanning, secret scanning, static/dynamic testing,
  infrastructure review, and independent penetration testing before launch.
- Define security owners, alerting, on-call coverage, incident severity,
  containment, evidence preservation, notification decision-making, tabletop
  exercises, and post-incident review.
- Monitor authentication abuse, authorization denials, export volume,
  integration failures, queue age, data reconciliation, privilege changes, and
  anomalous access without logging PHI.

## Accessibility and privacy

Privacy disclosures, consent, timeout warnings, error recovery, authentication,
and security controls must remain accessible to keyboard and assistive-
technology users. Do not trade away zoom, labels, focus visibility, or recovery
paths in the name of security. Avoid exposing sensitive content in page titles,
notifications, screen-reader live regions, URLs, or shared-device persistence.

## Before production healthcare use

Required evidence includes approved architecture/data flows; vendor and BAA
review; identity/access tests; encryption and secret controls; audited Cerbo
sandbox behavior; retention/deletion and backup/restore procedures; incident
readiness; privacy, legal, clinical, and accessibility reviews; penetration test
remediation; environment separation; and named acceptance of residual risks.
