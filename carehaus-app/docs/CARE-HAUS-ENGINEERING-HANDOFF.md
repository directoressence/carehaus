# Care Haus Engineering Handoff

## 1. Product overview

Care Haus is a connected women’s-healthcare product demonstration and
production foundation. It currently includes:

- an editorial public website and patient-acquisition experience;
- a guided, non-diagnostic care-navigation assessment;
- service recommendation and comparison;
- asynchronous, scheduled telehealth, in-person, referral, clinician-review,
  and future-testing pathway models;
- progressive intake and simulated booking/scheduling;
- a patient portal and post-visit next-steps area;
- a role-aware staff operating system;
- a shared browser-local, medical-data-shaped demonstration engine; and
- typed adapter boundaries for future clinical and commercial services.

State transitions, responsive interfaces, role presentation, queue routing, and
the versioned record model genuinely execute. This is a tested demonstration and
production foundation—not live clinical software or a certified medical record.

## 2. Canonical source of truth

- Repository URL: `https://github.com/directoressence/carehaus`
- Canonical application root: `carehaus-app/`
- Release branch: `feat/care-haus-foundation-strengthening`
- Product release-candidate SHA before the local Architecture Gate:
  `d7dfc6eca5b46bbd0b053f8ad2c39fea3a8bfad0`
- Inspected non-production preview:
  `https://6a6bef7f9e80fd3380080778--carehaus-live-25346.netlify.app`
- Netlify site: `carehaus-live-25346`
- Netlify site ID: `cb4b7fee-8283-4133-8da2-af869429f936`
- Production: unchanged and not promoted from this branch
- Custom domain: none attached

Root-level HTML, CSS, JavaScript, and loose image files are historical prototype
or owner material. They are not the application. Netlify, CI, and developers
must build `carehaus-app/`, never the root prototype.

## 3. Local setup

Supported toolchain: Node 24 and npm. From any checkout:

```bash
git clone https://github.com/directoressence/carehaus.git
cd carehaus
git checkout feat/care-haus-foundation-strengthening
cd carehaus-app
npm ci
npm run dev
```

Open `http://localhost:3000`. Reproduce the release gates:

```bash
npm run build
npm run typecheck
npm run lint
npm test
netlify build
```

Browser audit harnesses live in repository-level `audit-evidence/` and expect a
local Chrome DevTools endpoint on port 9222 plus the app at
`http://127.0.0.1:3000`. They are evidence tools, not application runtime
dependencies:

```bash
node ../audit-evidence/site-design-feedback-audit.mjs
node ../audit-evidence/logo-integration-audit.mjs
node ../audit-evidence/brand-presence-audit.mjs
```

Run them from `carehaus-app/` only after reviewing their output paths; current
scripts write evidence under the repository-level `audit-evidence/` directory.

## 4. Technology stack

- Next.js 16.2.12 App Router, configured for static export.
- React and React DOM 19.2.4.
- TypeScript 5.9.x.
- Tailwind CSS 4 with shared CSS variables in `src/app/globals.css`.
- Vitest 4.1.x for unit and contract tests.
- Netlify static hosting with repository and app-level configuration.
- Browser `localStorage`/`sessionStorage` demonstration persistence.
- FullCalendar 6 for schedule presentation.
- Chart.js and React Chart.js 2 for operational visualizations.
- Medplum and Supabase client packages as dormant adapter/prototype boundaries.
- AOS, Swiper, and Notyf remain installed; verify actual reachability before
  retaining them in a production bundle.
- Web manifest and raster application icons in `src/app/manifest.ts`,
  `src/app/icon.png`, and `src/app/apple-icon.png`.

## 5. Application architecture

### Routes and shells

- Public shell: `src/app/layout.tsx`, `src/components/Nav.tsx`,
  `src/components/Footer.tsx`; routes `/`, `/care`, `/care/[category]`,
  `/start`, `/pathway`, `/book`, `/how-it-works`, `/why-care-haus`, `/refer`,
  `/login`, `/legal`, `/remote`, `/telehealth`, and `/visit`.
- Patient shell: `src/app/account/page.tsx`, with overview, appointments,
  prescriptions, invoices, messages, documents, profile, medical profile, and
  next-step states.
- Staff shell: `src/app/staff/page.tsx`; one role-aware operating surface for
  clinician, practitioner/nurse, front desk, finance, marketing, pharmacy, and
  practice administration.

### Shared product and brand

- Design tokens and responsive foundations: `src/app/globals.css`.
- Shared UI primitives: `src/components/ui.tsx`.
- Approved brand component: `src/components/Logo.tsx`.
- Primary raster derivative:
  `public/brand/care-haus-logo-primary.png`.
- Canonical service and pathway configuration: `src/lib/services.ts`.
- Guided assessment decision model: `src/lib/assessment.ts`.
- Workflow/integration state types: `src/lib/workflow.ts`.
- Progressive intake orchestration: `src/app/pathway/page.tsx`.
- Scheduling presentation: `src/components/ScheduleCalendar.tsx` and
  `src/components/WeekSchedule.tsx`.
- Location-ready model: `src/lib/locations.ts`.

### Shared engine and boundaries

- `src/lib/db.ts`: UI-facing browser-local users, sessions, appointments,
  prescriptions, notes, messages, referrals, documents, invoices, and audits.
- `src/lib/fhir.ts`: FHIR-shaped, append-only resource versions, encounter
  timeline, and role-routed Tasks.
- `src/lib/emr.ts`: translation facade between UI models and future record
  services.
- `src/lib/staff.ts`: seeded demo identities and session-level role state.
- `src/lib/roles.ts`: navigation access, PHI presentation, prescribing, and
  write-authority demonstration rules.
- `src/lib/ai.ts` and `src/lib/triage.ts`: deterministic demonstration output;
  no model call and no diagnosis.
- `src/lib/cerbo.ts`: unconnected, server-oriented Cerbo adapter placeholder.
- `src/lib/integrations.ts`: capability status, not a production integration.
- `src/lib/demo.ts` and `src/components/DemoNotice.tsx`: centralized demo
  governance and context-specific safety language.

The stable seam for production work is the typed service/pathway model and
UI-facing engine interfaces. Replace persistence and vendor adapters behind
those seams; do not make every screen speak vendor-specific payloads.

## 6. What is genuinely implemented

- Static public routes and responsive navigation.
- Five service-category destinations derived from one catalogue.
- Assessment branching with single, multiple, and unable-to-recommend states.
- Recommendation cards and service/pathway continuation.
- Distinct pathway configuration for scheduled, asynchronous, in-person,
  referral, clinician-review, and future-testing concepts.
- Schema-driven intake, browser-local save/resume, and review states.
- Simulated appointment creation, rescheduling, cancellation, payment state,
  message state, documents, prescriptions, and follow-up presentation.
- Patient portal and mobile navigation.
- Seven staff roles, role-specific tabs and metrics, access/write-authority
  matrices, queue hand-offs, and attributed action presentation.
- Append-only FHIR-shaped versions, encounter transitions, resource references,
  timelines, and Tasks.
- Approved Care Haus branding across public, patient, staff, loading, error, and
  404 surfaces.
- Static export, Netlify headers, metadata, manifest, responsive behavior, and
  automated tests/audits.

## 7. What is simulated

Unless a future integration is independently validated, all of the following
are demonstration-only:

- patient and staff identity;
- server-side sessions, authorization, and record-level policy;
- medical records and clinical submissions;
- payments, refunds, and invoices;
- prescribing, pharmacy transmission, and dispensing;
- SMS, email, and secure messaging delivery;
- laboratory orders, results, and home-kit fulfilment;
- AI content and clinical-assist output;
- real provider schedules and appointment availability;
- Cerbo reads/writes and patient-portal linkage;
- telehealth room infrastructure, recording, and clinical documentation; and
- immutable production audit enforcement.

Browser actions update only the local demonstration. No apparent confirmation
means an outside service was contacted.

## 8. Production safety boundary

**No real patient data may be entered into or processed through this
browser-local demonstration.**

Production healthcare use requires, at minimum, an approved secure server-side
backend; production identity and MFA; server-enforced role and record access;
encrypted transport and persistence; tamper-resistant audit controls; signed
vendor contracts and BAAs where applicable; privacy, security, clinical, and
legal review; incident response; retention/deletion rules; monitoring;
backups; tested recovery; and environment separation.

Client code must never contain Cerbo credentials, privileged tokens, payment
secrets, signing keys, prescribing authority, clinical authorization, or PHI
audit enforcement. `NEXT_PUBLIC_*` is public by definition.

## 9. Brand system

- Approved source: repository-root `Logo final 1.png`.
- Faithful production derivative:
  `carehaus-app/public/brand/care-haus-logo-primary.png`.
- Shared component: `src/components/Logo.tsx`; used for header, centered hero,
  footer, patient, staff, loading, and error placements.
- Social derivative:
  `public/brand/care-haus-social-preview.png`.
- Current app and Apple icons are interim raster derivatives and require
  designer-approved square masters.
- Temporary hero image:
  `public/img/care-haus-clinician-consultation.jpg`, Pexels photo 4266930 by
  Cedric Fauntleroy, pending client visual approval.
- Fonts: Inter for UI/body and Fraunces for editorial display. Avenir Next is
  not supplied or licensed for web use.
- Positioning: comprehensive, premium, inclusive women’s healthcare across life
  stages; licensed-clinician language; transparent cash-pay pricing.

Remaining designer deliverables include a true SVG master, high-resolution
transparent master, approved light/dark and compact treatments, formal clear
space, favicon source, square application icon, Apple touch icon source, and
social artwork. See `CARE-HAUS-BRAND-SYSTEM.md` and
`CARE-HAUS-PHOTOGRAPHY-DIRECTION.md`.

## 10. Current deployment model

- Site: `carehaus-live-25346`
- Site ID: `cb4b7fee-8283-4133-8da2-af869429f936`
- Inspected preview:
  `https://6a6bef7f9e80fd3380080778--carehaus-live-25346.netlify.app`
- Production branch intended: `main`
- Base directory: `carehaus-app`
- Build command: `npm run build`
- Resolved publish directory: `out`
- Node: 24
- Repository entry configuration: root `netlify.toml`
- App-local compatibility configuration: `carehaus-app/netlify.toml`
- Redirects: static-export routes; no application-specific redirect rules.
- Headers: HSTS, MIME sniffing prevention, same-origin framing, strict
  referrer policy, restricted permissions policy, and immutable Next static
  asset caching.

The inspected preview was created through the existing direct Netlify workflow.
The release branch now tracks its GitHub remote, but Netlify remains intentionally
unlinked from GitHub. Formalize deployment permissions, branch previews, and
production protection only after the Architecture Gate is approved. Production
should not be promoted because identity, data, vendor, clinical, legal, and
operational boundaries remain unresolved.

## 11. Quality state

The release-candidate baseline before handoff recorded:

- production build: pass, 27 static pages;
- TypeScript: pass;
- ESLint: pass;
- Vitest: 17 tests across two files;
- Netlify local build: pass;
- responsive browser audit: 27 cases at 390, 430, 834, 1280, and 1440 px;
- approved-logo audit: pass across 25 public/patient/staff cases;
- horizontal overflow: none in audited routes;
- hydration warnings: none;
- unexpected browser console/network errors: none;
- static internal links: 22 HTML documents checked, zero missing targets.

The final handoff rerun is recorded in `CARE-HAUS-HANDOFF-VERIFICATION.md`.
Dependency audit has zero critical findings. Three unresolved high-severity
roots remain: lint-only `brace-expansion`, and Next-bundled `postcss` and
`sharp`. The static demonstration materially limits reachability but does not
erase supply-chain risk. See `CARE-HAUS-DEPENDENCY-SECURITY-REVIEW.md`.

## 12. Open decisions

Owner/vendor decisions remain for hero photography, in-person availability,
public location, prices, response-time wording, medication shipping, local
pharmacy fulfilment, payment processor/capture/refunds, cancellation/no-show
policy, Cerbo authentication and system ownership, video and communications
providers, laboratory fulfilment, and service availability.

Clinical review remains for service eligibility, assessment/triage rules,
intake fields, pathways, prescribing boundaries, review times, follow-up, and
lab/fulfilment rules. Legal/compliance review remains for public claims,
consents, privacy notices, cash-pay terms, cancellation/refund text,
communications, accessibility assertions, and vendor contracts.

Authoritative registers:

- `docs/CARE-HAUS-CLIENT-DECISION-REGISTER.md`
- `docs/CARE-HAUS-CLAIMS-REGISTER.md`
- `docs/CARE-HAUS-PAYMENT-DECISIONS.md`
- `docs/CARE-HAUS-CANCELLATION-POLICY-DECISION.md`

## 13. Incoming engineer’s first milestone

**Milestone:** establish a reproducible staging environment with
production-grade identity, a secure server-side data boundary, and a validated
Cerbo sandbox connection using test patients only. This is not a production
launch.

Acceptance criteria:

1. A protected staging branch/environment builds from a known commit.
2. Staging and production secrets are isolated in an approved secret manager.
3. Individual test identities use MFA and server-enforced role authorization.
4. Browser code receives no privileged credential.
5. A minimal server API mediates all Cerbo access and records correlation IDs,
   actor, purpose, result, and safe error metadata.
6. Cerbo sandbox capabilities and limitations are proven with vendor-provided
   documentation and synthetic patients.
7. At least one read and one reversible/test-safe write synchronize
   idempotently, with retry and reconciliation tests.
8. No real patient data, live payment, production message, or prescribing
   operation is used.
9. Threat model, data-flow diagram, rollback plan, and owner/vendor decisions
   are reviewed before expanding scope.
10. Existing public, patient, staff, and pathway contracts continue to pass.

## 14. Recommended engineering phases

### Phase A — Repository, GitHub, and Netlify source of truth

- Objective: one protected repository and deterministic deploy path.
- Dependencies: owner repository and Netlify administration.
- Deliverables: confirmed remote, protected `main`, reviewed PR workflow,
  branch previews, code ownership, required checks.
- Acceptance: a known commit produces one reproducible preview and an
  authorized promotion path.
- Exclusions: application redesign and production promotion.

### Phase B — Staging and secret management

- Objective: isolated non-production infrastructure.
- Dependencies: vendor sandboxes and approved secret manager.
- Deliverables: staging URLs, environment inventory, rotation/runbook.
- Acceptance: no production credential or data is present; secrets are
  server-only and access-audited.
- Exclusions: live patient traffic and custom production domain.

### Phase C — Production identity and server authorization

- Objective: individual, recoverable, MFA-capable identities with least
  privilege.
- Dependencies: identity decision and role policy approval.
- Deliverables: patient/staff sign-in, sessions, role/record checks, lifecycle.
- Acceptance: authorization tests prove staff boundaries and session controls.
- Exclusions: self-selected roles and client-only authorization.

### Phase D — Secure backend and persistence

- Objective: replace browser-local clinical persistence with approved services.
- Dependencies: data classification, retention, hosting, and contract decisions.
- Deliverables: server API, encrypted database, migrations, audit/event store,
  backup/recovery.
- Acceptance: synthetic-data integration tests, restore drill, access logging.
- Exclusions: copying localStorage payloads into production unchanged.

### Phase E — Cerbo sandbox integration

- Objective: validate Cerbo as clinical system of record.
- Dependencies: sandbox, vendor docs, identity mapping, ownership decisions.
- Deliverables: server adapter, patient matching, supported resource flows,
  webhook/reconciliation plan.
- Acceptance: idempotent synthetic-patient read/write and failure tests.
- Exclusions: production Cerbo credentials and unsupported endpoint assumptions.

### Phase F — Scheduling and intake synchronization

- Objective: synchronize approved availability, appointments, and intake.
- Dependencies: Cerbo capability, service rules, locations, policies.
- Deliverables: reservations, expiry, reschedule/cancel, intake mapping.
- Acceptance: time-zone, collision, retry, and reconciliation tests pass.
- Exclusions: fake real-time claims or unapproved cancellation rules.

### Phase G — Payments sandbox

- Objective: validate care-safe payment orchestration.
- Dependencies: processor and capture/refund decisions, legal terms.
- Deliverables: server adapter, webhook verification, ledger/reconciliation.
- Acceptance: authorization, failure, refund-review, and idempotency tests.
- Exclusions: live capture and guaranteed treatment language.

### Phase H — Secure messaging and communications

- Objective: governed portal, email, and SMS notifications.
- Dependencies: consent, templates, vendor contracts, content classification.
- Deliverables: event outbox, preference/opt-out handling, retries, secure links.
- Acceptance: no PHI in ordinary channels; consent and delivery failures tested.
- Exclusions: clinical detail in SMS/email and ad hoc client sends.

### Phase I — Telehealth provider integration

- Objective: secure, supported visit access.
- Dependencies: canonical vendor, contracts, device/recording policies.
- Deliverables: signed rooms, device checks, role entry, failure/fallback paths.
- Acceptance: unauthorized entry, expiry, permissions, and audit tests pass.
- Exclusions: custom clinical video backend and unapproved recording.

### Phase J — Monitoring, logging, and incident readiness

- Objective: observable operation without leaking PHI.
- Dependencies: data classification and operations ownership.
- Deliverables: safe telemetry, alerts, runbooks, audit review, status dashboards.
- Acceptance: incident exercise and alert routing succeed.
- Exclusions: request-body/clinical-payload logging.

### Phase K — Security, privacy, legal, and clinical acceptance

- Objective: documented launch authorization.
- Dependencies: completed data flows and vendor inventory.
- Deliverables: threat model, security testing, privacy/clinical/legal sign-offs,
  accessibility review, incident/retention policies.
- Acceptance: no open launch-blocking findings; residual risk accepted by named
  owners.
- Exclusions: claiming HIPAA or WCAG compliance without substantiation.

### Phase L — Domain and controlled launch

- Objective: reversible, monitored production introduction.
- Dependencies: all prior acceptance gates and owner approval.
- Deliverables: DNS/domain, launch checklist, rollback, support coverage.
- Acceptance: controlled synthetic and approved pilot checks, monitoring,
  backups, and rollback verified.
- Exclusions: unreviewed broad launch or migration of demo data.

## 15. Architecture Gate

The production proposal has been converted into a local, reviewable
documentation package. No architecture decision is accepted merely because it
is documented. Begin with:

- `docs/CARE-HAUS-PLATFORM-OPTIONS.md`
- `docs/CARE-HAUS-IDENTITY-VENDOR-REVIEW.md`
- `docs/CARE-HAUS-OWNER-ARCHITECTURE-DECISIONS.md`
- `docs/architecture/ADR-001-runtime-and-hosting.md` through
  `ADR-015-testing-strategy.md`
- `docs/architecture/CARE-HAUS-DATA-FLOWS.md`
- `docs/security/CARE-HAUS-THREAT-MODEL.md`
- `docs/cerbo/CERBO-SANDBOX-ACCESS-REQUEST.md`

The gate contains recommendations, cost assumptions, vendor questions, and
required evidence. It authorizes no cloud account, runtime change, identity
configuration, Cerbo connection, Netlify change, domain, or real patient data.

## 16. Handoff acceptance checklist

The incoming engineer should be able to:

- [ ] clone the confirmed repository and check out the release branch;
- [ ] identify `carehaus-app/` as the only canonical deployable root;
- [ ] install, run, test, lint, typecheck, and reproduce the static build;
- [ ] explain why all browser-local state is demonstration-only;
- [ ] locate the service/pathway engine and integration adapters;
- [ ] explain public, patient, and staff shells;
- [ ] explain role/access presentation, queue, audit, and append-only models;
- [ ] explain Netlify base/build/publish/header configuration;
- [ ] identify unresolved decisions through the registers;
- [ ] propose production architecture that replaces unsafe boundaries without
  discarding the existing product; and
- [ ] complete the first milestone without real patients or production launch.
