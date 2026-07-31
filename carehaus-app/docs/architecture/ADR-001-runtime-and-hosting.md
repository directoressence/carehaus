# ADR-001: Runtime and hosting

- **Status:** Pending owner decision and security review
- **Date:** 2026-07-30

## Context and problem

The verified Care Haus product is a Next.js 16 static export. That is appropriate
for the current demonstration, but it cannot enforce sessions, authorization,
secret custody, durable writes, or Cerbo access. The product must be preserved
while staging gains a protected server boundary.

## Decision

Preserve the existing Next.js routes, components, design system, and typed
engine seams. For integrated staging, run Next.js in its supported Node runtime
behind a same-origin server-side BFF, with a separately scalable background
worker. The leading option is containerized Next.js and worker services on AWS
ECS Fargate behind CloudFront/WAF. This is a recommendation, not an approved
vendor selection. The public static surface may remain independently deployable.

## Alternatives considered

- **AWS App Runner:** less cluster administration, but less control over
  networking, fixed egress, worker topology, and deployment policy.
- **Vercel or Netlify runtime:** strongest Next.js/developer experience, but
  contract scope, BAA, logs, background work, egress controls, and total price
  require written confirmation.
- **Supabase plus edge/server functions:** consolidated operations, but the
  HIPAA add-on, BAA, supported runtime features, and queue guarantees require a
  vendor quote and security review.
- **Separate API rewrite:** rejected for the first milestone because it creates
  a second product boundary before the existing engine interfaces are proven.
- **Continue static-only:** rejected for authenticated healthcare workflows
  because browser code cannot hold privileged trust.

## Implications

- **Security:** credentials and authorization move server-side; WAF is
  supplementary, not an authorization control.
- **Privacy:** PHI must not enter static HTML, browser storage, preview logs, or
  client telemetry.
- **Clinical safety:** clinical state remains authoritative in Cerbo; the
  runtime orchestrates rather than replacing the EMR.
- **Operations:** container patching, deployment health, scaling, and on-call
  ownership become explicit.
- **Cost:** planning range is documented in
  `../CARE-HAUS-PLATFORM-OPTIONS.md`; contracts may dominate compute cost.
- **Vendor dependencies:** hosting provider, container registry, DNS/TLS, and
  observability agreements.
- **Migration:** introduce server adapters behind existing interfaces and
  migrate one synthetic vertical slice at a time.
- **Rollback/replacement:** immutable image rollback; provider portability is
  maintained through containers, PostgreSQL, OpenTelemetry, and externalized
  configuration.

## Approval and evidence

Owner approval is required for platform, budget, operating owner, and whether
the public site remains separately hosted. Final acceptance requires vendor
contract/BAA evidence, a priced calculator estimate, threat-model review,
runtime proof with synthetic data, rollback proof, and confirmation that the
selected platform supports every service placed in the PHI path.
