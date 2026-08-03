# Care Haus Cost and Operations Model

**Evidence date:** 2026-07-30
**Currency:** USD/month unless stated
**Confidence:** planning ranges only; obtain quotes and calculator exports

## Assumptions

- One US staging and one US production environment.
- Staging uses synthetic data; early production under 5,000 monthly patients
  and 50 staff; moderate growth 25,000–100,000 monthly patients.
- Next.js/BFF plus worker, managed PostgreSQL, durable queue, encrypted secrets,
  backups, WAF, redacted telemetry, and an identity provider.
- Early production uses redundancy; no multi-region active/active.
- No large document archive, video media, bulk messaging, payment, lab, or
  pharmacy volume included.
- No discounts, tax, credits, reserved commitments, or Cerbo price included.
- Identity/healthcare plans and BAAs may have contract minimums far exceeding
  metered usage.

## Cloud infrastructure ranges

| Cost area | Staging | Early production | Moderate growth | Notes |
|---|---:|---:|---:|---|
| Runtime/load balancing/WAF/network | $90–$350 | $300–$1,200 | $1,000–$5,000 | NAT/public IPv4, redundancy and WAF can dominate small compute |
| PostgreSQL | $60–$250 | $250–$1,000 | $800–$4,000 | topology, storage, IOPS, PITR and replicas |
| Queue/scheduler | $0–$30 | $10–$100 | $50–$500 | SQS includes 1M requests/month free at current published terms; payload size matters |
| Logs/monitoring/audit storage | $30–$250 | $150–$800 | $500–$4,000 | avoid payload logging; audit retention is not ordinary debug retention |
| Backups/restore copies | $10–$100 | $75–$400 | $250–$1,500 | retention and cross-account copies |
| Secrets/KMS | $5–$40 | $15–$100 | $50–$300 | AWS currently lists $0.40/secret/month plus calls |
| Frontend hosting | $0–$100 | $20–$500 | $100–$2,000 | healthcare add-on/enterprise contract excluded |
| **Infrastructure subtotal** | **$195–$1,120** | **$820–$4,100** | **$2,750–$17,300** | before support and contracted SaaS |

Option A planning envelope is simplified to **$250–$900 staging** and
**$900–$3,500 early production** for a disciplined initial footprint, with the
wider table showing how logging, network, and redundancy can exceed it.

## Software vendors and clinical systems

| Category | Planning treatment |
|---|---|
| Patient identity | Cognito may remain usage-based; Auth0/Clerk healthcare BAA generally requires qualifying enterprise terms; budget **quote required**, potentially $1,000–$10,000+/month depending contract/features |
| Workforce identity | Existing owner IdP may reduce cost; Okta and enterprise lifecycle tools require quote; published Okta Customer Identity entry point is not a workforce quote |
| Managed-platform alternative | Supabase Team currently starts at $599/month; HIPAA is a paid add-on and BAA required; use **$750–$2,500 staging** until quoted |
| Netlify/Vercel | Public low-volume hosting may be low cost; PHI/BAA/add-on, support, logs and WAF require contract review |
| Cerbo | **Unknown; do not estimate.** Request sandbox/API/support/commercial quote |
| Security/monitoring SaaS | $100–$2,000 early, $500–$10,000 growth depending ingest and BAA |
| Messaging/video/payments/labs | Out of first milestone; quote later; usage and healthcare contracts required |

## Compliance, security, and human operations

| Area | Initial/annual planning range | Notes |
|---|---:|---|
| External security architecture/privacy review | $10,000–$40,000 | scope and artifacts determine cost |
| Penetration test | $15,000–$60,000 per material assessment | patient, staff, API, integration, cloud scope |
| Healthcare/privacy legal review | $15,000–$75,000+ | entities, states, consents, contracts, claims |
| Vendor/BAA review | $5,000–$30,000+ | increases with vendor count |
| Incident-response/tabletop support | $5,000–$25,000+ | retainers excluded |
| Ongoing senior engineering/platform | 0.5–2.0 FTE initially | largest recurring cost; local market/contract rates vary |
| Security/privacy ownership | 0.2–1.0 FTE or retained service | cannot be replaced by tooling |
| Clinical/operational governance | owner-determined | eligibility, workflows, reconciliation, support |
| 24/7 support/on-call | quote/staffing required | not included in cloud figures |

## Scenario totals

- **Architecture/staging milestone:** roughly **$500–$3,500/month** in
  infrastructure and SaaS after healthcare identity/platform contracts, plus
  engineering/security/legal labor. A consolidated platform could have a higher
  contract floor but lower engineering burden.
- **Early production:** roughly **$2,000–$12,000/month** infrastructure/SaaS
  before Cerbo and human operations; contract choices can exceed this.
- **Moderate growth:** roughly **$8,000–$40,000+/month** infrastructure/SaaS,
  excluding clinical systems and staffing.

These are budgeting envelopes, not quotes.

## Operational model

Named owners are required for cloud/platform, identity/access, Cerbo
reconciliation, database/restore, security incidents, privacy requests,
clinical conflicts, releases, vendor management, and patient support. Minimum
cadence: daily integration queue review during staging tests, weekly
dependency/drift review, monthly access/cost/vendor review, quarterly access and
restore exercises, and incident/retention exercises on an approved schedule.

## Cost controls

Budgets/alerts; tags; right-sizing; bounded autoscaling; log allowlists and
retention; no raw PHI telemetry; scheduled nonessential staging scale-down;
reviewed WAF/egress; reserved commitments only after measured production use;
monthly vendor invoice/reconciliation; and annual exit-cost review.

## Pricing evidence

[AWS Fargate](https://aws.amazon.com/fargate/pricing/),
[RDS PostgreSQL](https://aws.amazon.com/rds/postgresql/pricing/),
[SQS](https://aws.amazon.com/sqs/pricing/),
[Secrets Manager](https://aws.amazon.com/secrets-manager/pricing/),
[Cognito](https://aws.amazon.com/cognito/pricing/),
[Supabase](https://supabase.com/pricing),
[Auth0](https://auth0.com/pricing),
[Okta](https://www.okta.com/pricing/),
[Clerk](https://clerk.com/pricing),
[Vercel HIPAA](https://vercel.com/kb/guide/is-vercel-hipaa-compliant),
[Netlify](https://www.netlify.com/pricing/). Recheck at procurement.
