# ADR-014: Infrastructure as code

- **Status:** Proposed; pending owner/platform decision
- **Date:** 2026-07-30

## Context and problem

Staging must be reproducible, reviewable, isolated, cost-controlled, and
destroyable without console-only mystery configuration.

## Decision

Prefer OpenTofu with version-pinned providers and reusable environment modules.
Use remote encrypted state, locking, separate state per account/environment,
plan review, policy checks, cost estimation, drift detection, and protected
apply/destroy approvals. This ADR specifies the approach only; no executable IaC
is created in the architecture gate.

## Alternatives considered

- **Terraform:** equally viable technically; licensing/governance and existing
  team familiarity may justify choosing it instead.
- **AWS CDK:** strong TypeScript fit but increases AWS coupling and generated
  state complexity.
- **Pulumi:** expressive but adds a SaaS/control-plane decision unless
  self-managed.
- **Console provisioning:** rejected due to drift and poor reproducibility.

## Implications

- **Security/privacy:** policies prevent public databases, broad IAM, plaintext
  secrets, and cross-environment access.
- **Clinical safety:** environment and synthetic-only controls become testable.
- **Operations:** provider upgrades and state recovery need ownership.
- **Cost:** tool can be open source; CI, state, scanning, and engineering time
  remain.
- **Vendor dependencies:** cloud providers and optional state/CI services.
- **Migration:** imports are allowed only for approved pre-existing resources.
- **Rollback/replacement:** infrastructure rollback is not application rollback;
  prefer forward correction and explicit data preservation.

## Approval and evidence

Owner approves Terraform versus OpenTofu and state ownership. Security approves
policies. Evidence: architecture plan review, state recovery drill, no-secret
scan, static checks, cost estimate, and protected destructive actions.
