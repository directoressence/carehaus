# Care Haus Infrastructure-as-Code Plan

**Status:** Specification only; no executable infrastructure included

## Recommendation

Prefer **OpenTofu** for an open-source, declarative workflow compatible with
Terraform-style providers and modules. Terraform remains an acceptable owner
choice if the team prefers HashiCorp support/ecosystem and accepts its licensing
and workflow terms. The deciding factors should be team capability, support,
approved registry/provider provenance, and state operations—not syntax.

## Proposed modules

| Module | Responsibility |
|---|---|
| `bootstrap` | account metadata, state bucket/table/key, CI OIDC trust, budgets |
| `environment` | markers, tags, guardrails, shared configuration |
| `network` | VPC, subnets, routes, endpoints, egress, security groups |
| `runtime` | registry, ECS/App Runner, load balancer, TLS/WAF, autoscaling |
| `database` | RDS PostgreSQL, parameter group, backups, alarms, access |
| `queue` | SQS, DLQ, policies, encryption, age/depth alarms |
| `worker` | task, role, scaling, scheduler integration |
| `secrets` | secret metadata, KMS keys/policies, rotation hooks—not values |
| `logging` | log groups, redaction destinations, retention, audit export |
| `monitoring` | dashboards, health/SLO metrics |
| `alerts` | severity routes and budget alarms |
| `identity-integration` | issuer/client metadata and IAM trust; no user secrets |
| `dns-later` | intentionally disabled until domain approval |
| `netlify-later` | intentionally disabled until Git/deployment decision |

## State and isolation

- Bootstrap state separately from application infrastructure.
- Encrypted remote state with versioning, access logs, public access blocked,
  and state locking.
- Separate account, state bucket/key, IAM, and pipeline environment per stage.
- State may contain sensitive metadata: access is narrower than source access.
- State backups and recovery are tested.
- No secret values, patient data, generated credentials, or API payloads in
  variables, outputs, plans, logs, or state when avoidable.

## Review workflow

1. Format, validate, provider/module checksums, lint and static security policy.
2. Generate plan with pinned dependency lock.
3. Scan plan for public exposure, broad IAM, destructive changes, secrets,
   missing encryption/backup/tags, and cross-environment identifiers.
4. Produce cost estimate with assumptions.
5. Human review and protected environment approval.
6. Apply exactly the reviewed plan using CI OIDC.
7. Save sanitized result/provenance; run post-deploy assertions.

Applies and destroys are never run from an unreviewed laptop credential.
Production requires distinct approvers. Destructive database/key/state changes
have deletion protection and a second approval.

## Versions, policy, and drift

- Pin OpenTofu/Terraform minimum/maximum compatible version.
- Commit dependency lock; pin provider major/minor under a documented update
  policy.
- Pin modules by immutable version/commit.
- Weekly or scheduled drift plan; alert on material drift.
- Policy checks deny public DBs, wildcard data-plane IAM, unencrypted storage,
  production IDs in staging, missing backup/retention, and unrestricted egress.
- Dependabot/Renovate-style proposals require plan and security review.

## Rollback limitations

IaC rollback is not equivalent to application or data rollback. Reapplying an
old plan may destroy new resources or data. Prefer forward correction,
immutable application rollback, expand/contract schema changes, database PITR,
and explicit incident runbooks. Never use state manipulation to conceal drift.

## Acceptance evidence before executable IaC

Approved platform ADR, account model, threat/data-flow review, module interfaces,
state owner/recovery design, policies, budget, provider versions, CI identity,
apply/destroy approvers, and a tabletop showing that staging cannot target
production.
