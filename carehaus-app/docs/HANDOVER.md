# Care Haus Engineering Handover

## Repository and release state

- Repository: `https://github.com/directoressence/carehaus`
- Canonical application: `carehaus-app/`
- Handover branch: `feat/care-haus-foundation-strengthening`
- Audit starting commit: `3bf05eaba6ada6ff4130778e9d98562868f099b4`
- Draft pull request: `https://github.com/directoressence/carehaus/pull/1`
- Pull-request base: `main` at the historical baseline `c6602fe10af67d49d7dde8237dabd39a04a8e46d`

Run `git rev-parse HEAD` after checkout to identify the latest handover commit.
Root-level HTML, CSS, JavaScript, and loose images are historical prototypes or
preserved owner work. They are not build inputs and must not be deployed.

## Product and architecture

Care Haus is a Next.js 16.2.12 and React 19.2.4 demonstration comprising a
public women’s-healthcare and patient-acquisition site, non-diagnostic guided
assessment, service recommendations and pathway orchestration, progressive
intake, simulated booking, a patient portal, and a role-aware staff operating
system. TypeScript, Tailwind CSS 4, Vitest, FullCalendar, and Chart.js support
the application. Next.js produces a static export in `out/`.

Important directories:

- `src/app/`: public, patient, staff, booking, pathway, legal, and error routes.
- `src/components/`: shared shells, brand, navigation, forms, calendars, and UI.
- `src/lib/`: catalogue, assessment, workflow, role, FHIR-shaped, demo database,
  translation, queue, and dormant integration boundaries.
- `public/`: approved logo derivatives, imagery, icons, and manifest assets.
- `src/__tests__/`: 17 deterministic domain and contract tests.
- `docs/`: product, deployment, safety, Architecture Gate, decision, and vendor
  handover material.
- `../audit-evidence/`: committed release-verification scripts and evidence.

Start detailed architecture review with
`docs/CARE-HAUS-ENGINEERING-HANDOFF.md`. The Architecture Gate under
`docs/architecture/`, `docs/security/`, `docs/testing/`, and `docs/cerbo/` is a
proposed decision package, not implemented infrastructure.

## Principal journeys

The public journey moves from service categories or guided assessment to
recommendations, pathway selection, progressive intake, and simulated booking.
The patient surface demonstrates overview, appointments, prescriptions,
invoices, messages, documents, medical profile, visit entry, and next steps.
The staff surface demonstrates clinician, practitioner/nurse, front-desk,
finance, marketing, pharmacy, and practice-admin views, including role-aware
navigation, a smart queue, referral continuity, audit attribution, and
append-only FHIR-shaped record concepts.

These journeys execute in the browser, but persistence and identity are demo
implementations. The stable product seams are the service/pathway models and
UI-facing engine interfaces; future production work should replace persistence
and vendor adapters behind those seams rather than rebuilding the product.

## Identity and external-service boundaries

This is not production clinical software. **Never enter real patient, health,
payment, staff credential, or other sensitive data.** Patient and staff
identity, authorization, sessions, records, clinical submissions, payments,
prescribing, communications, laboratories, telehealth, schedules, AI output,
and production audit enforcement are simulated or unconnected.

Browser-local role checks are presentational and must not become production
authorization. Cerbo credentials and every privileged provider credential must
remain server-side. Care Haus should store only identity-linking and workflow-
orchestration data in production; Cerbo is expected to remain the clinical
system of record, subject to sandbox and contract validation.

## Local setup and verification

Required software: Git, Node 24, and npm. Netlify CLI is optional for local
configuration verification.

```bash
git clone https://github.com/directoressence/carehaus.git
cd carehaus
git checkout feat/care-haus-foundation-strengthening
cd carehaus-app
npm ci
npm run dev
```

Open `http://localhost:3000`. Run release checks from `carehaus-app/`:

```bash
npm run typecheck
npm run lint
npm test
npm run build
netlify build
```

The lockfile is `package-lock.json`; do not substitute another package manager.
Build output, dependencies, Netlify state, browser profiles, caches, and local
environment files are intentionally ignored.

## Environment-variable names

The authoritative names-only template is `.env.example`. Current demo builds
do not require live provider credentials. Proposed/public names include
`APP_ENV`, `NEXT_PUBLIC_APP_URL`, `DEMO_MODE`,
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
`NEXT_PUBLIC_MEDPLUM_BASE_URL`, `NEXT_PUBLIC_MEDPLUM_CLIENT_ID`, and
`NEXT_PUBLIC_EMR_BASE_URL`. Future server-only groups cover authentication,
database encryption, Cerbo, payments, email, SMS, video, analytics, monitoring,
logging, laboratories, and feature flags.

Never place a secret in a `NEXT_PUBLIC_*` variable. Do not copy `.env` files or
values into Git, documentation, chat, or ordinary email.

## Netlify deployment

- Site: `carehaus-live-25346`
- Site ID: `cb4b7fee-8283-4133-8da2-af869429f936`
- Reviewed non-production preview:
  `https://6a6bef7f9e80fd3380080778--carehaus-live-25346.netlify.app`
- Repository base: `carehaus-app`
- Build command: `npm run build`
- Publish directory: `carehaus-app/out` from repository root, `out` after base
  resolution
- Node: 24
- Functions/edge functions: none configured
- Git connection: none
- Deployment mechanism: manual Netlify CLI
- Custom domain: none

Root `netlify.toml` is the repository entry configuration; the app-level file
mirrors resolved settings for app-directory CLI use. The reviewed preview’s
Netlify metadata names application commit `725d817`, and later commits through
the handover audit change only evidence/documentation. However, the manual
deploy has no `commit_ref` or downloadable source archive, so a byte-perfect
source-to-deploy provenance claim is not possible. Production is an older,
unchanged manual deploy and must not be promoted or treated as the release
candidate.

Deployment instructions for an incoming engineer are intentionally gated:
first reproduce all checks locally, review `docs/CARE-HAUS-DEPLOYMENT.md` and
the Architecture Gate, establish staging and environment isolation, then obtain
owner approval before configuring Git-linked previews. Do not deploy the root
prototype, production credentials, or real data.

## Current decisions and limitations

Decisions already made include preserving the current product and approved
Care Haus identity; treating `carehaus-app/` as canonical; keeping demo
governance explicit; preserving typed service/pathway seams; avoiding a parallel
EMR; and requiring server-side identity, authorization, persistence, audit, and
vendor access for production.

Outstanding work includes owner approval of the Architecture Gate, a platform
and identity decision, staging isolation, secret management, secure backend and
database boundaries, Cerbo sandbox capability validation, production-grade
authorization and auditing, vendor contracts/BAAs where applicable, clinical
and legal review, monitoring, incident response, backup/recovery, and controlled
deployment policy. Product decisions and claims remain in
`docs/CARE-HAUS-CLIENT-DECISION-REGISTER.md` and
`docs/CARE-HAUS-CLAIMS-REGISTER.md`.

Known risks include browser-local sensitive-data exposure if the demo is
misused, non-enforced roles, dormant/prototype integration code, manual deploy
provenance, unvalidated Cerbo assumptions, and unresolved commercial, clinical,
security, privacy, and operational policy.

## Local-only and unverifiable material

The modified root `index.html` and 28 untracked root prototype/assets are local
owner work. They are preserved, excluded from this handover, not referenced by
the canonical application, and require owner review before archive or removal.
See `docs/CARE-HAUS-REPOSITORY-STATE.md` for the exact inventory.

Netlify does not expose a source archive or Git SHA for the manual preview, and
the remote site environment was not enumerated because doing so could disclose
secret values. The application’s required and proposed environment names are
therefore derived from source, configuration, and `.env.example` only.

## Incoming engineer priorities

1. Reproduce `npm ci`, typecheck, lint, tests, build, and Netlify local build.
2. Read the engineering handoff, production boundaries, security handoff,
   integration matrix, Architecture Gate ADRs, threat model, and decision pack.
3. Verify the approved logo and public, patient, and staff smoke paths.
4. Review dormant Supabase, Medplum, and EMR adapter code without treating it as
   accepted production architecture.
5. Return a staging architecture and access plan before implementation.

The first engineering milestone is a reproducible staging environment with
production-grade identity, a secure server-side data boundary, and a validated
Cerbo sandbox connection using synthetic patients only. It excludes production
launch, real patient data, live payments, messaging, prescribing, laboratory
services, and domain attachment.
