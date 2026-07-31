# ADR-011: Secret management

- **Status:** Proposed; pending platform selection and security review
- **Date:** 2026-07-30

## Context and problem

Cerbo, database, identity, webhook, and future vendor credentials must never be
committed, copied into `.env` handoffs, exposed as `NEXT_PUBLIC_*`, or shared
between environments.

## Decision

Use the selected platform's audited secret manager; for AWS, use Secrets Manager
with KMS and workload identity. Grant retrieval per workload and environment,
prefer short-lived credentials, rotate on schedule and incident, and inject only
at runtime. CI uses OIDC federation rather than stored cloud keys. Keep secret
names/configuration in IaC, never secret values.

## Alternatives considered

- **Repository/CI environment values as primary store:** rejected due to broad
  access and weak lifecycle visibility.
- **Encrypted `.env` files:** rejected as the operating model; distribution and
  revocation remain fragile.
- **HashiCorp Vault:** strong but excessive operational burden for the first
  milestone unless an existing managed Vault capability exists.
- **Supabase/Vercel/Netlify secret stores:** viable only for workloads covered
  by approved contracts and access/audit requirements.

## Implications

- **Security/privacy:** least privilege, rotation, access logging, and no secret
  values in logs/errors.
- **Clinical safety:** credential failure must fail closed and queue operations,
  not bypass controls.
- **Operations:** named rotation owner and emergency-revocation runbook.
- **Cost:** AWS lists Secrets Manager at $0.40/secret/month plus API calls;
  vendor pricing must be rechecked at selection.
- **Vendor dependencies:** chosen cloud/secret platform and KMS.
- **Migration:** local placeholders remain names only.
- **Rollback/replacement:** dual-read rotation windows and documented export of
  names/owners—not values—support provider migration.

## Approval and evidence

Security approves hierarchy, IAM, rotation, and break-glass. Evidence includes
repository/history secret scans, browser bundle scans, failed-access tests,
rotation rehearsal, CI OIDC proof, and revocation drill.
