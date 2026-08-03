# Care Haus Repository State

Recorded for handoff on 2026-08-03.

## Canonical and historical boundaries

- `carehaus-app/`: canonical deployable Next.js application.
- Root `netlify.toml`: canonical repository entry configuration; base is
  `carehaus-app`.
- `audit-evidence/`: intentional committed audit scripts, DOM captures,
  verification JSON, and screenshots. These prove release-candidate review but
  are not runtime assets.
- `CARE-HAUS-BRAND-AND-PRODUCT-SCOPE.md`: committed audit scope.
- `Logo final 1.png`: preserved approved source logo; production derivative is
  under `carehaus-app/public/brand/`.
- Root static HTML/CSS/JS and loose images: historical prototype or uncommitted
  owner work. They must not be deployed as Care Haus.

## Committed implementation classification

The implementation and handoff commits after `c6602fe` through the local
Architecture Gate at `3bf05ea` contain:

- brand system and approved logo integration;
- public-site repositioning and five service categories;
- guided assessment, recommendation, pathway, intake, and booking flows;
- patient and staff surfaces;
- browser-local DB, FHIR-shaped versioning, queue, roles, audit, and adapters;
- centralized demo governance;
- tests and quality/security configuration;
- Netlify base/build/publish/header configuration;
- architecture, decisions, claims, safety, deployment, and audit evidence.
- a proposed, documentation-only Architecture Gate with ADRs, threat model,
  platform/identity comparisons, Cerbo validation pack, and staging plan.

The implementation is intentionally concentrated in `carehaus-app/`. The audit
evidence set is large and partially duplicative across local/preview phases, but
each committed group records a distinct verification state. No build output,
`node_modules`, browser profile, `.env` value file, or Netlify credential is
committed.

## Preserved owner work

The following pre-existing root items remain modified/untracked and were not
edited, staged, deleted, or classified as deployable application files:

- modified: `index.html`;
- untracked HTML/CSS/JS: `app.css`, `book.html`, `care-haus_rooms.html`,
  `compare.html`, `db.js`, `login.html`, `staff.html`, `style-b.html`,
  `style-c.html`, `style-d.html`;
- untracked images: `1715233929432.jpeg`, `care-haus_clinic.png`,
  `care-people_aesthetic.jpg`, `care-people_intimate.jpg`,
  `care-people_longevity.jpg`, `care-people_physicians.jpg`,
  `care-people_practice.webp`, `care-people_restorative.webp`,
  `care-prod_apothecary.jpg`, `care-prod_bottles.jpg`,
  `care-prod_facial.jpg`, `care-prod_lotion.jpg`,
  `cheerful-supportive-empathetic-doctor-man-600nw-2566357683.webp`,
  `feeling-relaxed-rejuvenated-portrait-handsome-young-man-relaxing-home-263302518.webp`,
  `how-to-rejuvenate-aging-skin.jpg`, `istockphoto-1592210966-612x612.jpg`,
  `istockphoto-1861987830-612x612.jpg`, and `receptionist.png`.

The owner must decide whether to archive, commit separately, or remove these.
They are excluded from this handoff commit and require owner review before any
cleanup.

Hash and reference review found that the loose `care-people_*` and
`care-prod_*` files duplicate assets already retained under the canonical
application. The remaining loose images and prototype files are referenced only
by the root prototype. None is referenced by `carehaus-app/` or included by the
repository Netlify build configuration.

## Generated and excluded

Ignored/generated paths include `.netlify/`, `.next/`, `out/`, `coverage/`,
`node_modules/`, logs, OS/editor files, browser profiles, and local environment
files. They should remain excluded. Authentication material under the user’s
Netlify configuration directory is outside the repository and must never be
copied in.

## Files to retain

- Commit source code, tests, package lock, intentional public assets, final
  documentation, and final verification evidence.
- Retain the source logo and historical brand assets in their documented
  locations.
- Keep root and app Netlify configurations aligned until Git linkage is
  formalized and the compatibility-file decision is made deliberately.

## Files requiring later review

- Large audit screenshots may eventually move to durable release artifacts, but
  should not be removed from this release history without an evidence-retention
  decision.
- Dormant starter assets (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`,
  `window.svg`) and installed but potentially unused libraries should be
  reachability-reviewed in a separate maintenance change.
- `supabase/schema.sql` and public Supabase/Medplum prototype configuration are
  not approved production architecture; retain as historical adapter material
  until the incoming engineer’s architecture proposal is accepted.
