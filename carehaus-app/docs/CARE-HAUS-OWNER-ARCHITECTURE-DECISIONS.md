# Care Haus Owner Architecture Decisions

**Status:** Owner decision pack. Blank response fields are intentional.

## Decision briefs

### Why each decision matters

| # | Why it matters |
|---|---|
| 1 | Establishes the primary trust, recovery, cost, and operating boundary. |
| 2 | Determines patient recovery, MFA, session, contract, and account-linking capabilities. |
| 3 | Determines whether Care Haus can provide one coherent identity without proxying Cerbo credentials. |
| 4 | Controls joiner/mover/leaver, MFA, staff attribution, and emergency deactivation. |
| 5 | Determines which host can observe authenticated requests, logs, cookies, or PHI. |
| 6 | Sets the viable isolation, backup, logging, identity, and support baseline. |
| 7 | Drives sizing, contracts, availability, support staffing, and recovery objectives. |
| 8 | Determines whether Cerbo API access and data processing are legally and commercially available. |
| 9 | Is required to validate actual behavior without touching production patients. |
| 10 | Assigns responsibility for architecture, releases, failures, and technical debt. |
| 11 | Assigns authority for threat controls and residual-risk decisions. |
| 12 | Ensures patient/staff problems and failed integrations have accountable resolution. |
| 13 | Prevents an ordinary code push from becoming an unreviewed sensitive deployment. |
| 14 | Establishes who coordinates containment, patient safety, privacy, legal, and recovery. |
| 15 | Separates untrusted preview code from protected staging and production credentials. |
| 16 | Determines how failures are detected without leaking sensitive payloads. |
| 17 | Determines credential custody, rotation, revocation, and auditability. |
| 18 | Determines infrastructure reproducibility, drift control, and state ownership. |
| 19 | Prevents premature public trust, DNS coupling, and accidental launch. |
| 20 | Provides independent review of the proposed healthcare trust boundary. |
| 21 | Tests the implemented system against realistic patient/staff/API attacks. |
| 22 | Determines whether each vendor may lawfully and contractually receive PHI. |

| # | Question | Recommended answer | Alternative | Cost / timeline impact | Security / operational impact | Blocked until decided |
|---|---|---|---|---|---|---|
| 1 | Cloud platform? | AWS-managed, conditional on operating owner and quote | Supabase managed; split frontend/API | AWS higher engineering; managed higher contract floor | Determines trust boundaries/on-call | IaC and staging |
| 2 | Patient identity provider? | Auth0 CIAM if BAA/quote accepted | Cognito; Clerk Enterprise | Enterprise contract vs more engineering | Recovery, sessions, linking | Auth implementation |
| 3 | Who owns patient authentication? | Care Haus OIDC linked to Cerbo | Cerbo federation if explicitly supported | Linking work vs vendor constraint | Duplicate/takeover model | Account architecture |
| 4 | Staff authentication owner? | Existing workforce IdP, otherwise evaluated workforce platform | Separate Auth0/Cognito application realm | SSO/SCIM modules can be material | Provision/deactivate/access review | Staff staging access |
| 5 | Netlify role? | Public static and non-sensitive previews only initially | Contract-approved broader hosting | Two-host ops vs healthcare add-on | PHI/log/session boundary | Deployment design |
| 6 | Staging monthly budget? | Approve $500–$3,500 envelope plus labor | Lean managed quote | Constrains HA/log/identity | Insufficient budget weakens controls | Procurement |
| 7 | Expected launch scale? | Supply patients/staff/traffic/storage/support forecast | Conservative design envelope | Affects contracts and sizing | Capacity/on-call | Priced architecture |
| 8 | Cerbo contractual status? | Confirm API/sandbox/support/BAA in writing | Pause integration | Unknown quote/timeline | No safe assumption | Cerbo validation |
| 9 | Cerbo sandbox status? | Dedicated isolated sandbox | Vendor demo only is insufficient | May require contract | Synthetic isolation/recovery | Integration tests |
| 10 | Engineering owner? | Name senior platform/product owner | Managed service partner | Staffing is largest cost | Deployment/reconciliation accountability | Implementation |
| 11 | Security owner? | Named adviser/lead with approval authority | Qualified retained provider | External review budget | Threat/residual-risk decisions | Security gates |
| 12 | Support owner? | Named patient/staff/integration support paths | Vendor-only support is insufficient | Staffing/support contract | Recovery and impersonation | Operational readiness |
| 13 | Deployment approver? | Owner plus engineering; security for boundary changes | Single approver not recommended | Small process cost | Prevents accidental promotion | Staging release |
| 14 | Incident-response owner? | Named incident commander/privacy/legal escalation | Retained service plus internal owner | Retainer/tabletop cost | Breach and safety response | Real data |
| 15 | Branch strategy? | PR previews without secrets; protected staging promotion; explicit production gate | Main auto-production rejected now | Modest CI work | Artifact provenance/isolation | CI design |
| 16 | Monitoring platform? | Cloud-native/Otel first, external APM only after BAA/data review | Approved external APM | Log cost vs contract | PHI leakage/alert ownership | Observability |
| 17 | Secrets manager? | Native platform manager; AWS Secrets Manager if AWS | Approved equivalent | Low service cost | Rotation/audit/least privilege | Credentials |
| 18 | IaC tool? | OpenTofu | Terraform if support/team preference | Similar implementation | State/provenance/governance | Infrastructure code |
| 19 | Production-domain timing? | After staging/security/launch acceptance | Early attachment rejected | Avoids rework | Prevents accidental public trust | Domain/DNS |
| 20 | Fund external security review? | Yes, before real data | Internal-only is not recommended | $10k–$40k+ planning | Independent boundary review | Production gate |
| 21 | Penetration test before launch? | Yes | Deferral requires named risk acceptance and is not recommended | $15k–$60k+ | Validates patient/staff/API surface | Production gate |
| 22 | BAAs required from which vendors? | Legal/privacy decides for every vendor handling PHI/ePHI | Do not infer from vendor marketing | Contract minimums | Determines permitted data flow | Vendor enablement |

## Additional decisions

- Recovery objectives, backup retention, audit retention, support hours.
- Patient and staff MFA/session/recovery policies.
- Identity-link matching and manual-resolution policy.
- Cerbo/Care Haus field and action ownership.
- Clinical escalation and break-glass need.
- Public claims, locations, pricing, service eligibility, and consent.
- Whether any PHI is permitted in external analytics/APM (recommended default:
  no).

## Final approval table

| Decision | Recommended option | Owner response | Approver | Date | Status |
|---|---|---|---|---|---|
| Cloud platform | AWS-managed, conditional |  |  |  | Pending |
| Patient identity | Auth0 conditional; Cognito lean alternative |  |  |  | Pending |
| Workforce identity | Existing approved IdP or evaluated workforce provider |  |  |  | Pending |
| Patient auth ownership | Care Haus OIDC linked to Cerbo |  |  |  | Pending |
| Netlify role | Public/static only initially |  |  |  | Pending |
| Staging budget | $500–$3,500/month plus labor |  |  |  | Pending |
| Scale/support assumptions | Owner supplies forecast and hours |  |  |  | Pending |
| Cerbo contract/sandbox | Obtain written access/capability response |  |  |  | Pending |
| Engineering/security/support/incident owners | Name accountable people |  |  |  | Pending |
| Branch/deployment model | Protected staging and explicit production gate |  |  |  | Pending |
| Monitoring/secrets | Cloud-native/Otel; native secret manager |  |  |  | Pending |
| IaC | OpenTofu |  |  |  | Pending |
| Domain timing | After production acceptance |  |  |  | Pending |
| External security review | Fund before real data |  |  |  | Pending |
| Penetration test | Required before launch |  |  |  | Pending |
| Vendor BAAs | Legal/privacy determination per data flow |  |  |  | Pending |

No blank response is approval. Architecture implementation begins only after
the relevant rows have named approvers and recorded decisions.
