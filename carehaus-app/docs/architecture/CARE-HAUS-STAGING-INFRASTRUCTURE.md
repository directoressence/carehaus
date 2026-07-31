# Care Haus Staging Infrastructure Specification

**Status:** Proposed design only; nothing provisioned

## Environment

- Dedicated non-production cloud account/project owned by Care Haus.
- Separate billing budget, IAM administrators, identity tenant, database,
  queues, KMS keys, secrets, logs, backups, and Cerbo sandbox.
- One approved US region after privacy/vendor review.
- Organization-level deny policies prevent production secret, account, DNS,
  messaging, payment, and Cerbo access.
- Every resource tagged `application=care-haus`, `environment=staging`,
  `data=synthetic-only`, `owner`, `cost-center`, and `expiry-review`.

## Proposed AWS shape

```mermaid
flowchart TB
  U[Test users] --> CF[CloudFront + WAF + TLS]
  CF --> ALB[Application Load Balancer]
  subgraph VPC["Staging VPC"]
    ALB --> APP[ECS Fargate Next.js/BFF]
    APP --> DB[(RDS PostgreSQL)]
    APP --> Q[SQS + DLQ]
    Q --> WK[ECS worker]
    WK --> DB
    APP --> SM[Secrets Manager/KMS]
    WK --> SM
  end
  WK --> CS[Cerbo sandbox]
  APP --> OBS[CloudWatch/CloudTrail/audit export]
  WK --> OBS
  ID[Staging identity tenant] <--> APP
```

Two availability zones are preferred for networking. Staging may use a
Single-AZ database only if the owner accepts lower availability and restore
objectives; production is expected to require Multi-AZ. Database is private.
Workloads have no inbound public IP. Egress is restricted to approved identity,
Cerbo, telemetry, and package/update endpoints. Fixed Cerbo allowlisting
requirements may affect NAT design and cost.

## Components and controls

| Area | Specification |
|---|---|
| Runtime | Immutable OCI image; non-root; read-only filesystem where practical; health/readiness; bounded autoscaling |
| Worker | Separate task definition/role; SQS lease, DLQ, idempotent consumer, circuit breaker |
| Database | Supported PostgreSQL, TLS, encryption, automated backups/PITR, restricted SG/IAM, migration role separate |
| Queue | Encrypted SQS and DLQ; payloads are IDs/references, not clinical bodies |
| Secrets | Secrets Manager/KMS; per-workload IAM; runtime retrieval; rotation/revocation runbook |
| Identity | Staging-only patient/workforce tenant; MFA; synthetic users; no production federation |
| Cerbo | Dedicated sandbox, scoped credentials, outbound effects disabled |
| Logs/audit | Redacted structured telemetry; restricted app audit; retention/budget; no bodies/headers |
| Monitoring | Availability, 5xx, auth denial spikes, queue age/DLQ, sync lag, DB health, secret/credential failure |
| Alerting | Named engineering/security routes; synthetic-only content; severity/runbook links |
| Backups | Encrypted automated backups; separate access; scheduled restore drill |
| TLS/DNS | Provider-generated staging hostname initially; no production/custom Care Haus domain in this milestone |
| Banner | Persistent `STAGING — SYNTHETIC DATA ONLY` UI and response metadata |

## Deployment and approvals

Feature PRs receive tests and non-sensitive previews without integration
credentials. A protected `staging` environment deploys only a reviewed immutable
artifact with owner/engineering approval. Infrastructure plan and application
promotion are separate approvals. Rollback redeploys the prior image and pauses
workers; database changes use expand/contract migrations.

## Reset and reseed

1. Step-up authorized operator and explicit environment confirmation.
2. Pause workers/schedulers.
3. Verify cloud account, database marker, identity tenant, and Cerbo sandbox ID.
4. Inventory only versioned fixture-manifest resources.
5. Abort on unknown/production-like identifier.
6. Clear Care Haus synthetic orchestration state through bounded scripts.
7. Use Cerbo-approved cleanup/reset.
8. Seed versioned synthetic accounts/patients/providers/appointments.
9. Run integrity and outbound-suppression tests.
10. Resume workers and append reset audit.

Destruction requires a reviewed plan, final evidence export, backup-retention
decision, deletion protection override by named approver, and confirmation that
no production resource is targeted.

## Crossover prevention

- No production account trust or credentials.
- SCP/policy denial on production secret and key ARNs.
- Separate identity issuer allowlist.
- Hardcoded-at-deploy Cerbo sandbox tenant allowlist plus runtime assertion.
- Reserved/non-deliverable contacts and outbound vendor sinks.
- No payment, SMS, email, lab, pharmacy, or production video credentials.
- No production DNS zone permissions.
- Import and upload reject unmarked datasets.
- Unknown production-like identifier stops workers and pages security.

## Cost and controls

Planning range: **$250–$900/month** before identity enterprise contract,
security tooling, support, and Cerbo. Main drivers are RDS topology, NAT/public
IPv4, always-on runtime, logs, backups, WAF, and support.

Controls: monthly budget and alerts at 50/75/90/100%, service-level anomaly
alerts, short log retention where legally acceptable, no verbose payload logs,
small right-sized staging tasks, scheduled nonessential task scale-down, no
unbounded autoscaling, tags, and monthly owner review. Do not use expiring free
credits as the approved steady-state estimate.

## Access

- Owner: billing and emergency account recovery; no daily administration.
- Engineers: federated role, no long-lived access keys, scoped staging changes.
- Security: read/audit and incident role; controlled break-glass.
- CI: OIDC role with plan/deploy-specific permissions.
- Database: no shared admin; migration and application roles separated.

Production remains a separately approved future environment. This specification
does not authorize account creation, domain attachment, or deployment.
