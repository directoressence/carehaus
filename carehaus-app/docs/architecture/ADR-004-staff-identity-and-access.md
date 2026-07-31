# ADR-004: Staff identity and access

- **Status:** Proposed; pending workforce-vendor and clinical-governance decisions
- **Date:** 2026-07-30

## Context and problem

Seeded staff accounts and client-side role checks demonstrate UX only. Clinical,
nursing, front-desk, pharmacy, finance, marketing, and administrator boundaries
must be enforced by the server and tied to attributable people.

## Decision

Use workforce OIDC/SAML with mandatory phishing-resistant MFA where feasible.
Map immutable workforce subjects to Care Haus roles and, where required, Cerbo
provider IDs. Enforce RBAC plus resource/context checks at every server
operation. Role changes revoke sessions. Break-glass access is absent unless
clinical governance approves a time-limited, reason-coded, alerted workflow.

## Alternatives considered

- **Share the patient identity tenant:** possible with strict realm separation,
  but increases administrative and policy coupling.
- **Cerbo staff passwords through Care Haus:** rejected absent supported
  federation; Care Haus must not proxy passwords.
- **Application-managed passwords:** rejected due to MFA, lifecycle, and
  incident burden.
- **Client role claims alone:** rejected because tokens and UI are not final
  authorization authorities.

## Implications

- **Security/privacy:** least privilege, joiner/mover/leaver automation,
  periodic access review, short staff sessions, and negative role tests.
- **Clinical safety:** prescribing and clinical writes require approved roles
  and relevant patient context.
- **Operations:** HR/clinic operations must own provisioning and deactivation.
- **Cost:** workforce SSO/SCIM commonly requires higher vendor tiers.
- **Vendor dependencies:** workforce IdP and Cerbo provider-directory mapping.
- **Migration:** seeded demo roles remain demo-only; no passwords migrate.
- **Rollback/replacement:** stable internal workforce subject and role mapping
  allow IdP replacement.

## Approval and evidence

Owner must name the workforce system and access owner. Clinical governance must
approve role/write matrices and any break-glass need. Acceptance requires
provision/deactivate tests, role-change revocation, IDOR tests, quarterly access
review design, and proof that marketing/finance/front desk cannot read
unauthorized clinical content.
