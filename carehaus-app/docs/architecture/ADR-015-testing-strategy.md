# ADR-015: Production testing strategy

- **Status:** Proposed; pending security, clinical, and operational approval
- **Date:** 2026-07-30

## Context and problem

The current 17 tests and browser audits validate valuable demonstration
contracts but do not prove server authorization, identity linking, Cerbo
behavior, recovery, privacy, or production safety.

## Decision

Adopt layered tests: existing domain tests; schema and migration tests;
authorization/negative-role tests; property tests for identity and idempotency;
Cerbo contract and sandbox tests; webhook/reconciliation/failure tests; browser
and accessibility checks; secret/SAST/dependency scans; DAST; restore drills;
and independent penetration testing before production. CI gate depth increases
from PR to staging to production.

## Alternatives considered

- **Browser tests only:** rejected because UI success can hide authorization or
  synchronization failure.
- **Sandbox tests only:** rejected because they are slower, stateful, and
  unsuitable for every PR.
- **Mocks only:** rejected because repository Cerbo assumptions are unverified.
- **Large framework replacement:** rejected; extend Vitest and existing browser
  harnesses unless a specific gap requires another tool.

## Implications

- **Security/privacy:** tests use synthetic fixtures and sanitized artifacts.
- **Clinical safety:** clinical rules require clinician-owned fixtures and
  approval, not engineer-invented expectations.
- **Operations:** flaky tests and sandbox cleanup need ownership.
- **Cost:** CI, security tooling, sandbox use, and penetration testing are
  material budget items.
- **Vendor dependencies:** Cerbo sandbox and selected security tools.
- **Migration:** preserve existing test contracts and add server adapters behind
  them.
- **Rollback/replacement:** contract fixtures are versioned; test tools may be
  replaced without changing acceptance criteria.

## Approval and evidence

Security approves blocking security gates; clinical owners approve safety-rule
fixtures; operations approve resilience exercises. Final evidence is the
versioned strategy in `../testing/CARE-HAUS-PRODUCTION-TEST-STRATEGY.md`,
green CI, sandbox transcripts without PHI, restore proof, and an independent
test report before launch.
