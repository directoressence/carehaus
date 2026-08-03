# Care Haus

Care Haus is a tested product demonstration and production foundation for a
connected women’s healthcare experience: a premium public and patient-
acquisition website, guided care navigation, a patient portal, a role-aware
staff operating system, and one shared medical-data-shaped workflow engine.

> **Canonical application:** [`carehaus-app/`](carehaus-app/)
> Root-level HTML, CSS, JavaScript, and image explorations are preserved
> prototypes or owner assets. They are not the application and must not be
> deployed.

## Current status and safety

The engineering handover branch is
`feat/care-haus-foundation-strengthening`. The source-control audit began at
`3bf05eaba6ada6ff4130778e9d98562868f099b4`; use `git rev-parse HEAD` for the
latest reviewed handover commit.

This is not live clinical software. Identity, authorization, medical records,
messages, payments, prescribing, referrals, appointment availability, AI,
video, and audit enforcement are simulated in the browser. **Never enter real
patient, health, payment, or credential data.** No Cerbo, payment, SMS, email,
laboratory, prescribing, or production authentication service is connected.

## Run and verify

Requirements: Node 24 and npm.

```bash
git checkout feat/care-haus-foundation-strengthening
cd carehaus-app
npm ci
npm run dev
```

Open `http://localhost:3000`. Run all deterministic quality gates with:

```bash
npm run build
npm run typecheck
npm run lint
npm test
netlify build
```

The deterministic test suite currently contains 17 tests. `npm run build`
produces the static site in `carehaus-app/out/`; that generated directory is
ignored and must not be committed.

## Handoff and deployment

Start with
[`CARE-HAUS-ENGINEERING-HANDOFF.md`](carehaus-app/docs/CARE-HAUS-ENGINEERING-HANDOFF.md).
It explains the architecture, production boundaries, setup, integrations,
quality state, and staged engineering roadmap.

The concise source-control and deployment handover is
[`docs/HANDOVER.md`](carehaus-app/docs/HANDOVER.md). The Architecture Gate is
documentation only and remains proposed pending owner, security, and Cerbo
review.

The canonical Netlify site is `carehaus-live-25346`
(`cb4b7fee-8283-4133-8da2-af869429f936`). The inspected, non-production release
candidate is
`https://6a6bef7f9e80fd3380080778--carehaus-live-25346.netlify.app`.
Production remains unchanged and no custom domain is attached. Netlify is not
Git-connected: the reviewed preview was created by the CLI and exposes no Git
commit reference. Git-linked deployment still needs to be formalized; do not
use the root prototype or promote a deploy without owner approval.

Additional starting points:

- [`CARE-HAUS-DEMO-REVIEW-GUIDE.md`](carehaus-app/docs/CARE-HAUS-DEMO-REVIEW-GUIDE.md)
- [`CARE-HAUS-ENGINE-ARCHITECTURE.md`](carehaus-app/docs/CARE-HAUS-ENGINE-ARCHITECTURE.md)
- [`CARE-HAUS-PRODUCTION-BOUNDARIES.md`](carehaus-app/docs/CARE-HAUS-PRODUCTION-BOUNDARIES.md)
- [`CARE-HAUS-DEVELOPER-ACCESS-CHECKLIST.md`](carehaus-app/docs/CARE-HAUS-DEVELOPER-ACCESS-CHECKLIST.md)
