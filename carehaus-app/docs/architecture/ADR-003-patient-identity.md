# ADR-003: Patient identity

- **Status:** Pending owner decision, vendor confirmation, and security review
- **Date:** 2026-07-30

## Context and problem

Browser-local demo accounts cannot establish patient identity. Care Haus needs a
branded account experience without creating duplicate Cerbo patients or
handling Cerbo passwords through an unsupported mechanism.

## Decision

Prefer Care Haus-owned OIDC customer identity in separate staging and
production tenants, linked server-side to exactly one Cerbo patient through a
verified matching and exception workflow. Anonymous assessment remains
anonymous. Account creation occurs at an approved conversion point. Sensitive
actions use step-up authentication. Ambiguous links stop for staff resolution.
Do not pass Cerbo portal passwords through Care Haus unless Cerbo supplies and
approves a supported federation protocol.

## Alternatives considered

- **Cerbo-owned login:** potentially one clinical credential, but federation,
  branding, session control, recovery, and API suitability are unconfirmed.
- **Separate marketing and portal accounts:** rejected as the permanent model
  because it increases confusion and duplicate identity risk.
- **Email-only matching:** rejected because email is mutable and not unique
  enough for clinical identity linking.
- **Build authentication:** rejected because credential security is not a Care
  Haus differentiator and creates unacceptable operational burden.

## Implications

- **Security:** verified contact, MFA/step-up, secure recovery, session
  revocation, rate limiting, and server-side authorization are required.
- **Privacy:** identity claims are minimized; clinical facts do not belong in
  identity profiles or tokens.
- **Clinical safety:** ambiguous matches never auto-link.
- **Operations:** staff-assisted duplicate resolution and support verification
  need approved runbooks.
- **Cost:** healthcare contract/BAA may require enterprise identity pricing.
- **Vendor dependencies:** OIDC provider and Cerbo linking capabilities.
- **Migration:** demo users are discarded; synthetic staging users are created
  fresh.
- **Rollback/replacement:** retain internal `subject_id` independent of vendor
  identifiers so identities can be re-linked to a replacement provider.

## Approval and evidence

Owner must approve patient-auth ownership, vendor, recovery experience, and
conversion point. Security and privacy must approve claims, sessions, and
support verification. Cerbo must answer the identity questionnaire. Acceptance
requires duplicate-linking tests, takeover tests, recovery and revocation tests,
and written vendor BAA/contract scope.
