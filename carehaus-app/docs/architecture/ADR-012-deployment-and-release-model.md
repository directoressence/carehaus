# ADR-012: Deployment and release model

- **Status:** Proposed; pending owner and operational approval
- **Date:** 2026-07-30

## Context and problem

The current verified preview was deployed directly and Netlify is not Git-linked.
Future staging must be reproducible without allowing feature previews to access
sensitive services or allowing a push to promote production implicitly.

## Decision

Use reviewed pull requests and immutable artifacts. PRs run tests and may create
non-sensitive previews. A protected `staging` branch or explicit promotion
workflow deploys the approved artifact to isolated staging after an approval
gate. Production promotion reuses the same artifact and requires a separate
named approval after all production gates. Database migrations use expand/
contract compatibility. No production auto-deploy from ordinary pushes.

## Alternatives considered

- **`main` auto-deploys production:** rejected until formal launch governance.
- **Build independently per environment:** rejected because artifacts can
  differ.
- **Manual CLI deploys:** rejected as the source of truth.
- **Every branch receives integrations:** rejected due to secrets, data, and
  cost exposure.

## Implications

- **Security/privacy:** untrusted PR code cannot read staging/production secrets.
- **Clinical safety:** gated rollback and migrations reduce partial release
  states.
- **Operations:** artifact retention, approvals, rollback owner, and status
  communication are required.
- **Cost:** fewer full previews and immutable promotion control build spend.
- **Vendor dependencies:** GitHub CI, registry, runtime, optional frontend host.
- **Migration:** current direct preview stays review-only until approved model.
- **Rollback/replacement:** redeploy prior image; forward-fix DB migrations;
  pause workers when integration compatibility is uncertain.

## Approval and evidence

Owner must name deployment approvers and branch policy. Evidence: protected
environment rules, provenance/SBOM, dry-run promotion, migration compatibility,
rollback exercise, and proof no PR can obtain protected credentials.
