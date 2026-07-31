# Care Haus Platform Options

**Status:** Decision package; no platform selected
**Evidence date:** 2026-07-30
**Scope:** staging and early production architecture, not procurement

## Shared assumptions

Ranges are directional USD monthly planning estimates, excluding Cerbo,
payments, communications, legal, clinical labor, implementation labor, tax, and
discounts. They assume one US region, fewer than 5,000 monthly patients, two
small always-on application processes where required, 20–100 GB PostgreSQL,
modest queue traffic, moderate logs, daily backups, no large file archive, and
no 24/7 premium support. Production estimates add redundancy and longer
retention. Vendor quotes and calculator exports are required before approval.

Current evidence:

- AWS charges Fargate by requested vCPU, memory, storage, OS/architecture, and
  runtime; RDS costs vary by instance, topology, storage, backup, and transfer.
  AWS PHI use requires an AWS BAA and only eligible/configured services.
- Supabase starts Team at $599/month and makes HIPAA available as a paid add-on;
  its HIPAA documentation requires a signed BAA, High Compliance project, PITR,
  SSL enforcement, network restrictions, and connection logging.
- Vercel publicly offers a BAA path for Pro and Enterprise, subject to shared
  responsibility and the exact service configuration.
- Netlify lists HIPAA as an add-on/enterprise capability; exact coverage and
  price require a quote.

Sources: [AWS Fargate pricing](https://aws.amazon.com/fargate/pricing/),
[AWS RDS PostgreSQL pricing](https://aws.amazon.com/rds/postgresql/pricing/),
[AWS HIPAA services](https://aws.amazon.com/compliance/hipaa-eligible-services-reference/),
[Supabase pricing](https://supabase.com/pricing),
[Supabase HIPAA projects](https://supabase.com/docs/guides/platform/hipaa-projects),
[Vercel HIPAA](https://vercel.com/kb/guide/is-vercel-hipaa-compliant),
[Netlify pricing](https://www.netlify.com/pricing/).

## Comparison

| Dimension | A. AWS-managed | B. Consolidated managed | C. Next.js host + secure API |
|---|---|---|---|
| Shape | ECS Fargate/App Runner, RDS, SQS, EventBridge, Secrets Manager, KMS, CloudWatch/WAF | Supabase Team/Enterprise or comparable managed PostgreSQL/auth/functions, plus approved identity where needed | Netlify/Vercel frontend; separate container/server API, PostgreSQL, queue, IdP |
| Staging estimate | $250–$900/month | $750–$2,500/month plus identity quote | $350–$1,500/month plus identity quote |
| Early production estimate | $900–$3,500/month | $1,500–$6,000/month plus support/identity | $1,200–$5,000/month plus support/identity |
| Engineering complexity | High | Medium | Medium-high |
| Operations staffing | Cloud/IAM/network/database competence; on-call | Smaller team, but strong vendor/configuration governance | Multi-vendor incident and routing competence |
| Healthcare contract | AWS BAA and eligible-service configuration required | BAA/high-compliance add-on must be confirmed | BAA required for every frontend/API/data vendor in PHI path |
| Vendor lock-in | Moderate; containers/Postgres reduce it | High around auth/functions/RLS/platform APIs | Moderate-high across multiple control planes |
| Secrets | Strong native IAM/KMS/Secrets Manager | Strong if selected plan exposes adequate audit/rotation | Quality varies; central server-side manager still required |
| Queue/background work | Mature SQS/EventBridge/DLQ | Must verify durable queue, scheduling, replay, DLQ | Use API provider/cloud queue; not frontend-host cron alone |
| Audit | CloudTrail/CloudWatch plus app audit | Platform logs plus app audit; retention/exports plan-dependent | Fragmented; requires centralized audit design |
| Database/recovery | RDS PITR, Multi-AZ, snapshots, restore control | Managed PostgreSQL; HIPAA configuration and plan limits | Managed PostgreSQL selected independently |
| Deployment | More IaC and CI work | Fastest consolidated setup | Frontend simple; API/worker coordination harder |
| Developer experience | Strong but infrastructure-heavy | Strongest for a small team | Strong frontend DX, more integration seams |
| Netlify compatibility | Keep public static site | Keep public static site | Native public/possibly app frontend |
| Cerbo suitability | Strong egress, queue, worker, reconciliation control | Suitable only if outbound/network/worker behavior is proven | Suitable through separate API; frontend never calls Cerbo |
| Scaling | Broadest service/tooling path | Platform limits and plan transitions | Components scale independently |
| Exit | Export Postgres, containers, OTel, IaC | Export Postgres/users; rewrite platform functions/auth hooks | Move static frontend and container/API separately |

## Option A — AWS-managed architecture

Use Fargate rather than App Runner when fixed outbound networking, worker
services, security groups, deployment controls, and queue consumers are needed.
Use RDS PostgreSQL, SQS with DLQ, EventBridge schedules, Secrets Manager/KMS,
CloudWatch, CloudTrail, WAF, and an OCI registry.

**Advantages:** clearest environment/account boundary, durable messaging,
fine-grained IAM, broad recovery options, portable containers/PostgreSQL.

**Disadvantages:** highest engineering and operational burden; network devices,
NAT/public IPv4, logs, support, and database redundancy can exceed compute
costs. A BAA does not configure the architecture safely.

## Option B — healthcare-contract-capable managed platform

The representative option is Supabase Team/Enterprise with HIPAA add-on and
signed BAA, separate projects, High Compliance mode, managed PostgreSQL, and a
separately approved identity provider if Supabase Auth does not satisfy patient
and workforce requirements.

**Advantages:** fastest database/API/auth iteration; fewer control planes;
managed backups and developer tooling.

**Disadvantages:** HIPAA is not on the $25 Pro plan; Team currently starts at
$599/month before add-ons. Durable queue, worker, egress, log retention,
fine-grained operator access, regional constraints, and incident responsibilities
must be proven. RLS remains shared responsibility.

## Option C — Next.js hosting plus separate secure API

Keep public and possibly authenticated Next.js rendering on Netlify or Vercel,
but place sessions, authorization, Cerbo, database, queue, and worker operations
in a separately contracted backend. Prefer same-origin routing; if origins are
separate, explicitly test cookie, CORS, CSRF, cache, and failure behavior.

**Advantages:** preserves the current frontend workflow and strong preview
experience; backend can use portable containers.

**Disadvantages:** most vendor contracts and failure boundaries; PHI may still
touch the frontend host through server rendering, request logs, or middleware.
“Frontend-only” is a data-flow claim, not a marketing label.

## Recommendation

**Recommended:** Option A, conditional on owner budget, AWS operating ownership,
and signed security/BAA review. It provides the clearest isolation and the
durable worker/reconciliation controls Cerbo requires.

**Leaner alternative:** Option B if the owner accepts a consolidated-vendor
dependency and Supabase supplies a satisfactory quote, BAA, shared-responsibility
review, queue/worker evidence, and recovery controls. It may reduce engineering
time despite a higher platform floor.

Choose Option C when keeping a specialist Next.js host is strategically
important and the owner accepts multi-vendor incident response. Netlify should
remain public-static-only until its exact healthcare add-on/BAA scope is
contractually established.

## Decisions before selection

1. Staging and early-production budgets.
2. Named cloud/on-call owner and competency.
3. Expected patient, staff, request, storage, and retention scale.
4. Required recovery objectives and support hours.
5. Vendor BAA and subcontractor acceptance.
6. Whether Netlify remains public-only.
7. Whether consolidated speed outweighs vendor lock-in.
8. Identity vendor and whether identity data is considered in PHI scope.
9. Quote-backed estimates for the selected design.
