# ADR-013: Netlify role

- **Status:** Pending owner decision and Netlify contract confirmation
- **Date:** 2026-07-30

## Context and problem

Netlify successfully hosts the static demonstration. The authenticated staging
architecture requires contractually approved PHI handling, secure server
runtime, sessions, background work, logging, and integration egress.

## Decision

Recommend Netlify remain the public, non-sensitive static frontend and preview
host initially. Do not place authenticated PHI routes or Cerbo credentials on
Netlify until Netlify confirms the exact plan, BAA/add-on scope, logs, functions,
support, retention, and security controls. Integrated staging should be
same-origin on the selected secure runtime, or use a carefully reviewed
controlled-origin design.

## Alternatives considered

- **Netlify hosts everything:** potentially viable on an eligible contract, but
  background queues, static/runtime split, PHI logs, egress, and economics need
  proof.
- **Vercel hosts Next.js plus separate worker:** viable; Vercel publicly offers
  HIPAA/BAA paths, but shared responsibility and worker/database vendors remain.
- **Move public site immediately:** rejected because no blocker exists and it
  creates unnecessary brand/product risk.

## Implications

- **Security/privacy:** public hosting must receive no clinical payload,
  privileged cookie, or integration secret.
- **Clinical safety:** public availability does not imply clinical workflow
  availability.
- **Operations:** two hosts may require routing and incident coordination.
- **Cost:** current public footprint is low; qualifying healthcare tiers may
  carry significant add-on/enterprise costs.
- **Vendor dependencies:** Netlify contract and DNS strategy.
- **Migration:** preserve current static build; separate only at an approved
  boundary.
- **Rollback/replacement:** static output is portable to other CDNs.

## Approval and evidence

Owner decides frontend host after a Netlify quote. Security/legal must review
BAA and data flow. Evidence: written plan eligibility, contract scope, log and
preview behavior, session/caching tests, and confirmation no new build is
triggered by this architecture gate.
