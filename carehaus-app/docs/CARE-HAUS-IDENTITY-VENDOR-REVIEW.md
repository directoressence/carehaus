# Care Haus Identity Vendor Review

**Status:** Pending owner, security, legal, and vendor decisions
**Evidence date:** 2026-07-30

## Required model

Care Haus needs distinct policy domains for patients and workforce users,
server-side authorization, MFA, revocation, safe recovery, immutable internal
subject IDs, and Cerbo links that stop on ambiguity. Clinical facts must not be
stored in identity profiles or tokens.

## Vendor comparison

| Approach | Patient UX | Workforce | Security/lifecycle | Healthcare contract | Cost/operations | Cerbo link and exit |
|---|---|---|---|---|---|---|
| AWS Cognito | Serviceable managed/passkey UI; deeper customization takes work | SAML/OIDC federation; SCIM/workforce governance usually external | MFA, refresh rotation, Plus risk controls; admin tooling less polished | Covered only under executed AWS BAA and eligible/configured service scope | Usage-based; low MAU floor, but SMS/email and engineering add cost | Internal subject decouples Cerbo; standard OIDC/export APIs, moderate AWS lock-in |
| Auth0 | Strong branded CIAM and recovery | Strong enterprise federation/organizations; can support separate tenants | MFA, actions, account linking, session/log features vary by plan | Auth0 says BAA is available on request; pricing lists HIPAA/BAA as an add-on on qualifying plans | Healthcare/enterprise quote required; lower engineering burden, high contract floor risk | Good OIDC seams; account linking must not become automatic clinical matching |
| Okta Customer Identity + Workforce | Mature but heavier customer UX | Strongest workforce provisioning, SSO, lifecycle and access administration | Mature MFA, deactivation, federation, workflows | Okta requires a BAA and its regulated cell before PHI | Customer Identity published entry point is high; workforce modules add cost/admin | Strong federation; highest commercial/operational lock-in |
| Clerk Enterprise | Excellent Next.js patient UX, sessions, devices, MFA | Usable for application staff, weaker as enterprise workforce lifecycle system | Strong app primitives; verify admin, export, event, and incident needs | Clerk lists BAA only on Enterprise; US hosting/no regional selection must be accepted | Custom annual enterprise quote; fast implementation | Good internal subject mapping; vendor session APIs create moderate lock-in |
| Cerbo-owned patient auth | One clinical credential if fully supported | Does not solve Care Haus workforce identity | Invitation/credential endpoints are documented; federation, MFA, revocation and device controls unconfirmed | Within Cerbo contract, but integration method needs written approval | Could reduce vendor count; may constrain experience/support | Lowest duplicate risk if true federation exists; dangerous if Care Haus proxies passwords |
| Federated/transitional hybrid | Branded Care Haus OIDC with verified Cerbo link | Separate workforce IdP | Best policy separation; most linking/reconciliation work | BAAs required for every identity vendor in scope | Moderate-high initial design, controllable long-term | Stable Care Haus subject plus external links offers cleanest migration |

Sources: [Cognito pricing and features](https://aws.amazon.com/cognito/pricing/),
[Auth0 pricing](https://auth0.com/pricing),
[Auth0 privacy/compliance](https://auth0.com/docs/secure/data-privacy-and-compliance),
[Okta HIPAA support](https://www.okta.com/resources/datasheet-okta-support-for-hipaa-compliance/),
[Okta pricing](https://www.okta.com/pricing/),
[Clerk pricing](https://clerk.com/pricing),
[Cerbo API documentation](https://docs.cer.bo/). Pricing and BAA eligibility
must be reconfirmed in executed contracts.

## Capability notes

- **MFA and step-up:** require TOTP/WebAuthn/passkeys where supported; SMS is a
  recovery/secondary option only after risk and consent review.
- **Session security:** staff sessions need short idle/absolute lifetimes,
  revocation after role/deactivation, and device/event visibility. Patient
  lifetimes require owner/security approval.
- **Recovery:** must not reveal account existence or permit a support agent to
  link a Cerbo patient based on one weak attribute.
- **Provisioning:** workforce joiner/mover/leaver must have one accountable
  source. Patient self-service and referral invitation are different flows.
- **Role claims:** IdP claims establish identity and coarse groups; Care Haus
  server policy remains authoritative for application action and record scope.
- **Enterprise federation:** valuable for staff, not a substitute for patient
  account linking.

## Recommendation

### Patient identity

Prefer **Auth0 CIAM in separate staging/production tenants**, conditional on an
acceptable enterprise/healthcare quote, BAA, breach terms, log retention,
regional/data handling, and session-control review. It best balances branded
patient experience, account recovery, federation options, and standards-based
exit. Use Care Haus internal subject IDs and never place clinical attributes in
Auth0 profiles.

**Lean patient alternative:** Cognito Essentials/Plus if the owner prioritizes
lower vendor count/cost and accepts more engineering for polished recovery,
support, and administration.

Clerk remains a candidate only after Enterprise BAA, data-location, export,
incident, and workforce limitations are accepted. Do not use Cerbo credential
validation as federation without written Cerbo security approval.

### Workforce identity

Prefer the owner’s existing workforce IdP if it provides SAML/OIDC, enforced
MFA, provisioning/deactivation, and acceptable contractual coverage. If none
exists, evaluate **Okta Workforce** against **Auth0 workforce connections** and
AWS IAM Identity Center. Do not select until staff count and enterprise
directory needs are known.

Patient and workforce identity should share a vendor only if they remain
separate tenants/connections, administrators, policies, and recovery paths.
Vendor consolidation must not collapse the trust boundary.

## Migration from demo

1. Do not import demo credentials, sessions, or browser records.
2. Create synthetic staging accounts in the chosen staging tenant.
3. Create immutable Care Haus `subjects`.
4. Link an external identity only after verified authentication.
5. Link to synthetic Cerbo patients through a reviewable matching transaction.
6. Exercise ambiguity, email-in-use, deactivation, recovery, and unlinking.
7. Retire local role selection only in integrated staging; preserve the
   explicitly isolated demo mode for product review.

## Decisions and evidence required

- Patient and workforce vendor quotes and BAAs.
- Identity data classification and minimum profile.
- MFA/recovery policy.
- Staff source of truth and access owner.
- Cerbo-supported federation/linking response.
- Duplicate-patient resolution policy.
- Session durations and break-glass decision.
- Export, deletion, incident, SLA, support, and subprocessor evidence.
