# Care Haus Brand and Product Scope

**Audit date:** 29 July 2026
**Audit phase:** Scope only; no product, brand, copy, configuration, authentication, or deployment changes
**Repository:** `/Users/directoressence/Downloads/care-haus-site`
**Reviewer posture:** Brand strategy, product design, UX architecture, healthcare-platform risk review, and frontend engineering. Medical and legal observations are review flags, not medical or legal advice.

---

## 1. Executive summary

Care Haus currently exists in three different states:

1. The committed repository at `c6602fe` is a static, quiet-luxury “rooms” experience governed by a brief that positions Care Haus as a private, referral-led practice.
2. The working tree contains a much larger, untracked Next.js 16 demonstration: a direct-pay consumer clinic, patient portal, staff operating system, FHIR-shaped browser engine, Cerbo adapter, AI mocks, and two telehealth demonstrations.
3. The most plausible live Netlify deployment is an older manual CLI deployment. It is not Git-linked, has no commit reference, and does not match the current local application. For example, the live `/care` returns 404 while the local route works.

The local demonstration is ambitious and unusually broad. It proves that one browser-local record can feed booking, patient, clinical, pharmacy, finance, marketing, referral, and administration views. Its most valuable work is the workflow model: role-specific workspaces, append-only FHIR-like versioning, audit attribution, referral intake, and human-in-the-loop AI concepts.

It is not a production healthcare platform. Authentication and authorization are client-side; staff demo credentials and a “remote” password are shipped in JavaScript; patient information, clinical notes, messages, prescriptions, audit entries, and staff data are stored in `localStorage`/`sessionStorage`; public `meet.jit.si` is used; no real server enforces permissions; no live payment, prescribing, lab, Cerbo, Supabase, Medplum, or notification connection exists. These are acceptable only while the project remains an explicit zero-real-data demonstration.

The brand is also unresolved. The committed brief describes an invitation-only private practice using Jost, Cormorant Garamond, sage, hairlines, and coded treatment language. The untracked application is a friendly cash-pay telehealth brand using Inter, Fraunces, clay, rounded cards, direct treatment names, prices, ratings, “Get treated,” and stock beauty imagery. The result is coherent enough at the component level but strategically contradictory: premium private practice, direct-to-consumer telehealth, wellness/beauty, pharmacy, and generic SaaS conventions coexist.

The newly added `Logo Final 1.png` appears to be the final approved direction because it is the newest explicitly named logo file. It shows a widely tracked `CARE HAUS` wordmark without the underscore used throughout the app. However, it is a 1536×1024, 2.05 MB rendered/mockup raster with a gray environmental background and extensive whitespace—not a clean export suitable for product use. An approved vector or transparent master, monochrome variants, clear-space rules, compact mark, favicon, app icon, and social lockup are still required.

There are no P0 findings while the environment remains a demonstrator with no real patient data. The same architecture would immediately create P0 privacy/security risks if real patient or staff use were allowed. The recommended next phase is not a visual redesign. It is a “truth and boundary” phase: choose the business/brand model, consolidate the repository and deployment source of truth, preserve the strongest workflow prototypes, harden demo boundaries, establish a brand asset package, and write a production architecture and compliance gate before backend implementation.

---

## 2. Current product state

| Surface | Current local state | Live state | Classification |
|---|---|---|---|
| Public site | Next.js static routes for home, treatments/pricing, quiz, booking, referrals, legal, login | Older partial build; `/care` 404 | Local: working demo; live: stale/incomplete |
| Patient portal | Overview, appointments, prescriptions/refills, invoices, messages, AI guidance, documents, profile | Not verified as current | Simulated, browser-local |
| Patient “remote” | Separate password-gated phone-shell prototype | Not established as canonical | Visual/partially wired prototype |
| Staff OS | Seven roles, operational tabs, charts, records, scheduling, referrals, inventory, finance, marketing, access, audit | Older staff interface responds | Simulated, browser-local |
| Shared medical engine | Local database plus FHIR-shaped append-only state transitions | No server system of record | Behavioural model |
| Cerbo | Adapter and mapping document | No credentials or backend | Scaffold only |
| AI | Deterministic local triage, SOAP sorting, summaries, safety prompts | No model API | Simulated |
| Video | `/visit` embeds public Jitsi; `/telehealth` uses local device preview and simulated scribe | Not production-safe | Partially working demo |
| Payments/eRx/labs/shipping | UI states only | No live service | Visual/simulated |

The project should be described externally as a **working product demonstration using simulated browser-local data**, not as a connected clinic platform.

---

## 3. Repository and deployment state

### Repository facts

- Working directory and Git root: `/Users/directoressence/Downloads/care-haus-site`
- Branch: `main`
- Commit: `c6602fe10af67d49d7dde8237dabd39a04a8e46d`
- Commit subject: `feat: Care Haus 'rooms' marketing experience`
- Remote: `origin https://github.com/directoressence/carehaus.git`
- Worktree was dirty before this audit:
  - Modified: `index.html`, `netlify.toml`
  - Untracked: `.netlify/`, final logo, static prototypes, image assets, `carehaus-app/`, and other files
- This audit added only `CARE-HAUS-BRAND-AND-PRODUCT-SCOPE.md` and `audit-evidence/`.
- No reset, stash, discard, commit, push, deploy, domain change, dependency upgrade, or service connection was performed.

### Framework and package management

- Active application: Next.js `16.2.9`, React `19.2.4`, TypeScript `5.9.3`, Tailwind CSS 4.
- Package manager: npm, selected by `carehaus-app/package-lock.json`.
- Audit runtime: Node `v26.0.0`, npm `11.12.1`.
- There is no `.nvmrc`, `.node-version`, `engines` field, or `.tool-versions`; local and Netlify Node parity is therefore undefined. Netlify’s account default shown by the API is Node 24.
- Scripts: `dev`, `build`, `start`, `lint`. There is no `test` or `typecheck` script.
- `npm ls --depth=0` shows required direct packages plus several extraneous transitive packages in the existing `node_modules`.
- `npm ci --dry-run --ignore-scripts` reports the lockfile install as up to date.

### Instructions found

- Root `CLAUDE.md`: legacy source-of-truth brief for a private, referral-only practice.
- Root `README.md`: stale; says the marketing site is static and portals are not built.
- `carehaus-app/AGENTS.md` and `carehaus-app/CLAUDE.md`: warn that this Next.js version has changed and local framework docs should be consulted before code changes.
- `carehaus-app/README.md`: default create-next-app text; stale.
- `carehaus-app/docs/ARCHITECTURE.md`: production/compliance blueprint.
- `carehaus-app/docs/CERBO-INTEGRATION.md`: intended Cerbo endpoint mapping.
- `carehaus-app/seo-audit.mjs`: audit helper.

### Validation results

| Check | Result |
|---|---|
| Dependency tree | Resolves; extraneous packages present |
| Lockfile dry run | Pass |
| Development server | Pass on `127.0.0.1:3000`; sandboxed first attempt on `0.0.0.0` was denied |
| Production build | Pass; all 16 application/metadata routes statically generated |
| TypeScript (`npx tsc --noEmit`) | Pass |
| Lint | Fail: 2,919 findings (60 errors, 2,859 warnings) |
| Tests | No test script or test suite found |

Lint is inflated because `.netlify/**` is not ignored, but it also contains genuine source errors: components declared during render in `/remote`, state-setting-in-effect findings in `/staff`, `/telehealth`, `/visit`, `Nav`, and `ConnectButton`, plus other source warnings. This is not a clean lint state.

---

## 4. Brand inventory

### Likely logo assets

| Asset | Format / dimensions | Size | Transparency | Treatment | Assessment |
|---|---:|---:|---|---|---|
| `Logo Final 1.png` | PNG RGBA, 1536×1024 | 2,053,496 B | Alpha channel reported; visible image includes gray rendered background | Black `CARE HAUS`, wide tracking, no underscore | Newest and explicitly named final logo; presentation/mockup, not a clean production master |
| `carehaus-app/public/brand/wordmark-ink.png` | PNG RGBA, 671×127 | 6,866 B | Transparent | Dark wordmark plus centered underscore | Current light-surface app wordmark |
| `carehaus-app/public/brand/wordmark-cream.png` | PNG RGBA, 671×127 | 6,975 B | Transparent | Cream wordmark plus centered underscore | Current dark-surface app wordmark |
| `carehaus-app/src/app/icon.svg` | SVG, 32×32 viewBox | 403 B | Vector | Dark rounded square, “CH,” clay underline | Current app/social-style icon; unrelated to final wordmark geometry |
| `carehaus-app/src/app/favicon.ico` | ICO, 16/32/48/256 resources (file identifies multiple icons) | 25,931 B | Alpha | Current icon family | Usable technically, not derived from approved final system |
| Root inline favicon in `index.html` | Data SVG | Inline | Vector | Clay rounded square, lowercase “ch” | A third mark |

No final-logo SVG, EPS, PDF, WebP, dedicated social card, or approved favicon/app-icon package was found. Generated `.next`, `out`, and `.netlify/static` copies are build derivatives, not masters.

### Other brand imagery

- Clinic/interior: `care-haus_clinic.png` (about 1.89 MB in the Next public folder).
- People/treatment photography: aesthetic, intimate, longevity, physicians, practice, restorative.
- Product photography: apothecary, bottles, facial, lotion.
- Additional root stock imagery and portraits.
- Iconography: custom thin-line React SVG components plus Unicode symbols and emoji in several clinical/status contexts.

Photography is visually inconsistent: polished beauty stock, practice imagery, lifestyle wellness, product still life, and staff/clinic imagery do not yet share a clear art direction or evidentiary provenance.

---

## 5. Final-logo assessment

`Logo Final 1.png` is the likely newly added final logo based on filename and 29 July modification time. Its typographic character is cleaner and more architectural than the current app logo. The open triangular “A,” monoline geometry, and wide tracking can support a discreet premium identity.

It is not suitable as-delivered for:

- Navigation: excessive canvas whitespace and gray background would make sizing unpredictable.
- Footer/dark surfaces: no approved reversed/light version.
- Mobile: no compact lockup; the full wordmark may become too small.
- Favicon: detail cannot be reduced into a recognizable 16–32 px mark.
- App icon: no standalone monogram/container version.
- Social sharing: wrong aspect ratio and includes no controlled background/composition.
- Print/signage production: raster only; no vector paths or typography specification.

Required brand asset package:

1. Clean vector master (`SVG` plus print vector).
2. Transparent black/ink and white/cream exports.
3. Exact clear-space and minimum-size rule.
4. Approved compact monogram or symbol.
5. Favicon set and maskable app icon.
6. Horizontal social/OG lockup.
7. Dark-background and photographic-background rules.
8. Confirmation of whether the underscore is retired.

### Current-render differences

- Final: no underscore. Current wordmarks and icons: underscore/underline.
- Final: black on gray environmental render. Current: ink/cream transparent variants.
- Final: letters appear taller and more geometric. Current wordmark is a separate custom raster treatment.
- Root static prototypes sometimes render text as a logo, creating another spacing/weight variant.
- Current app uses the wordmark in `Nav`, `Footer`, `/login`, `/remote`, `/visit`, `/telehealth`, and `/staff`; `/remote` also types “CARE HAUS” directly in a phone status area.
- Favicons use lowercase `ch` or uppercase `CH`, rounded containers, clay accents, and do not map visibly to the final wordmark.

Do not replace anything until a clean approved master and underscore decision are supplied.

---

## 6. Existing design-system map

### Local Next.js system

| Area | Current implementation |
|---|---|
| Palette | Cream `#F4F0E8`, surface `#FBF9F4`, white cards, ink `#2A2520`, body `#5C544B`, muted `#8C8478`, clay `#B26A4B`, olive `#7E8466`, sand/line neutrals |
| Typography | Inter body, Fraunces headings, Jost logo |
| Buttons | Clay filled, 12 px radius, medium/bold; ghost variant |
| Inputs | White, 1.5 px line, 10 px radius, label above |
| Cards | White, 1 px line, 18 px radius |
| Navigation | Sticky cream header; desktop middle nav hidden below `md`; no mobile menu |
| Tabs | Horizontal, nowrap, scrollable in some staff areas but not safely contained in patient portal |
| Tables | Conventional SaaS tables with horizontal scrolling wrappers in some areas |
| Alerts | Custom cream/yellow demo warning; ad hoc red/blue/yellow states |
| Badges | Rounded pills, bold small type; colors often hardcoded |
| Icons | Thin-line SVG set mixed with stars, checkmarks, emoji, snowflake, warning symbols |
| Charts | Chart.js bar/doughnut; clay/olive/tan palette |
| Radii/shadows | Moderate-to-large radii; soft promotional shadows |
| Motion | AOS scroll reveals, 200 ms hover transitions; global smooth scrolling |
| Empty/error/loading | Text-only or simple cards; limited systemization |
| Dark treatment | Ink backgrounds with cream copy and peach/clay highlights |

The base tokens and four primitives (`.btn`, `.tag`, `.field`, `.card`) create reasonable visual consistency. The rest is assembled page by page using long Tailwind class strings and many hardcoded hex values. There is no documented component API, spacing scale, semantic status system, focus ring standard, data-visualization standard, or patient/staff density model. It is a partial design language, not yet a genuine design system.

### Legacy committed system

The root brief defines `#EAE5D3`, `#DDD7C2`, `#1F1F1F`, sage `#95A487/#6F7E62`, Jost, and Cormorant Garamond with hairlines, very wide tracking, minimal radii, no shadows, and editorial restraint. The current app intentionally replaces almost every one of those signals.

### Category diagnosis

The local public site feels primarily like a **consumer telehealth/wellness startup**, with a secondary beauty brand influence. The staff product feels like a **generic SaaS dashboard** skinned in the public palette. Pharmacy and clinical screens add hospital/pharmacy cues. The total is an inconsistent combination, not a premium private-healthcare brand.

---

## 7. Public-site review

### Strengths

- Clear immediate proposition: virtual/in-person, cash-pay, no insurance.
- Treatment and price visibility reduces uncertainty.
- Guided quiz gives uncertain users a path.
- Booking visibly separates treatment, mode, date/time, details, telehealth consent, and optional SMS consent.
- Referrer intake and tracking demonstrate B2B thinking.
- Legal templates are plainly labeled pending review.
- Demo disclaimers are present in footer and sensitive flows.

### Weaknesses

- Homepage leads with a highly retouched beauty image while claiming broad clinical care. It cues med-spa/beauty rather than trusted medicine.
- “4.9 · 12,000+ patients,” testimonials, “board-certified,” “same-day reviews,” “free discreet shipping,” and availability/clinical claims require substantiation and owner/clinical/legal review.
- The content strategy directly contradicts the root brief’s “never use clinical terms publicly,” “members-only,” “do not advertise,” and “no prices.”
- Header has no mobile information architecture beyond login and booking; treatment, price, and process links disappear.
- “Get treated” overpromises a completed clinical outcome at the start of an assessment/booking flow.
- Footer exposes implementation language (“Built on Next.js · Tailwind · Supabase-ready”) to patients.
- Floating contact control dominates small screens and can obscure content/actions.
- Live navigation points into a deployment where key routes are absent.

---

## 8. Patient-portal review

The portal has useful scope: overview, appointments, join visit, reschedule/cancel, prescriptions/refill, invoices/demo payment, messages, Ask Care Haus, documents, and profile/medical information.

Positive patterns:

- One place for care tasks.
- Explicit AI boundary and escalation language.
- Refill requests route to a provider rather than claiming automated prescribing.
- Demo payment and document storage limitations are stated.
- Appointment, prescription, invoice, and message views share local records.

Problems:

- At 390 px the account document measures 921 px wide. Tabs and content extend beyond the viewport; evidence: `audit-evidence/screenshots/local-account-mobile.png`.
- Eight top-level tabs are too many for a mobile-only horizontal strip with weak orientation and no “More” structure.
- “Profile” combines general and medical data but the requested “Medical profile” is not a distinct, safety-conscious flow.
- Account creation is ordinary self-signup, contradicting the invitation/acceptance model.
- Browser-only auth and storage can be edited by any user through DevTools.
- Messages are not secure messaging; they are local arrays with automatic canned replies.
- “Pay” changes a local ID list; it is not payment.
- Document upload records only a filename/type and uploads no file.
- The separate `/remote` prototype duplicates portal features and introduces a shared hardcoded password, creating product ambiguity.
- Dates seeded in examples can become stale, making “provider is ready” states operationally implausible.

---

## 9. Staff-system review

The strongest product thinking is in the staff workflow model:

- Individual seeded accounts bind a person to a role.
- Seven roles have distinct tab access.
- The UI includes a role matrix and write-authority matrix.
- Clinical notes are modeled as amend/version rather than destructive delete.
- FHIR-like tasks demonstrate queue handoffs.
- Marketing and finance are described as PHI-limited.
- Admin covers operations, staff access, audit, finance, referrals, inventory, and marketing.
- Clinician AI features explicitly require review/edit/accept or rejection.

However:

- All controls are enforced in browser code. Changing `sessionStorage` can impersonate any staff account and expose every role.
- Seeded account emails and password `demo` are embedded in shipped JavaScript and shown on the login screen.
- “PHI false” is a presentation rule, not a data boundary; all records remain in the same browser storage.
- Pharmacy is marked `phi: false` while dispensing is inherently patient-linked; the conceptual permission model needs operational review.
- Receptionist is marked PHI-enabled and can access broad workflows; minimum necessary has not been mapped.
- Audit logging records writes the UI chooses to log, not every read/access, and users can edit/delete browser storage.
- The single 950+ line staff page concentrates identity, permissions, charts, forms, operations, and analytics into one client component.
- Charts and high-level counts make the demo impressive, but no reconciliation, exception workflow, approval state, irreversible-action protection, or backend conflict handling exists.
- Tablet/mobile staff navigation is a long horizontal ribbon; it works better than the patient ribbon but remains hard to scan and hides features.

Role screens were rendered for clinician, practitioner/nurse, front desk, finance, pharmacy, marketing, and practice admin. Screens for patient charts, schedule, pipeline, referrals, operations, staff access, audit, access authority, AI assist, and video were also inspected through code and role-tab content.

---

## 10. Brand-positioning review

| Audience | Likely trust response |
|---|---|
| New patient | Understands price/access quickly; beauty stock and unsupported social proof may reduce clinical trust |
| Returning patient | Portal breadth is attractive; mobile overflow and demo mechanics reduce confidence |
| Referring doctor | Dedicated referral flow helps; insecure local intake and consumer tone are not referral-grade |
| Clinician | Workflow concepts are thoughtful; “FHIR” labels overstate the implementation and permissions are not real |
| Clinic operator | Sees end-to-end ambition; operational exceptions, reconciliation, staffing governance, and integrations remain shallow |
| Investor | Strong demonstrator breadth; repository/live drift and conflicting positioning signal lack of product governance |
| Medical partner | Human-review language helps; public claims, public Jitsi, and non-server controls are material blockers |
| Compliance adviser | Will appreciate disclaimers and intended controls, but will classify the current system as a non-PHI prototype only |

The experience supports direct pricing, real-clinician intent, virtual/in-person access, a connected portal, warmth, and operational ambition. It only partially supports discretion, privacy, calmness, and medical credibility. The primary contradiction is warm consumer marketing leading into conventional software dashboards. A second contradiction is premium/private language in project guidance versus mass-market conversion language and social proof in the product.

---

## 11. Copy and content review

The public voice is clear, short, friendly, and conversion-oriented. Portal copy is supportive and direct. Staff copy is technical and explanatory. Legal copy is formal. Architecture/developer explanations leak into patient/staff surfaces. It reads as four systems written by different authors.

Recurring concerns:

- Overuse of “real”: real provider, real clinicians, real care, real results.
- “Get treated” appears before clinical evaluation.
- “Affordable” and “prices low” are subjective without a defined comparison.
- “Discreet” is asserted while the technical demo is explicitly not secure.
- Technical implementation promises (“proprietary SFU,” “zero-retention scribe,” “Care Haus’s own Pion/Go SFU”) describe future architecture as if decided.
- Staff-facing implementation annotations such as raw FHIR requests are useful for demos but should not be part of the operational UI.
- The “remote” says PHI is shown because it is authenticated, although authentication is only a shared password.

Professional review flags:

- All treatment claims, eligibility, pricing, licensed-state availability, medication abortion, contraception, STI, PCOS, and prescribing language: clinical and legal review.
- 4.9/12,000+ patient claim, testimonials, board certification, same-day review, shipping, and privacy claims: owner evidence plus legal review.
- NPP, telehealth consent, TCPA, terms, reproductive-health and Part 2 language: healthcare counsel.
- AI crisis/escalation keywords and emergency messaging: clinical safety, legal, and operational review.
- Cancellation/rescheduling, refunds, payment authorization, prescription/refill expectations, pharmacy delivery, and cold-chain copy: operations and legal.

---

## 12. UX and journey review

### Current architecture

`Public home → treatment catalogue or guided quiz → booking → login/signup/session → account → appointment/video/prescription/message/payment/document/profile`

`Referrer → referral submission/tracking → staff referral queue → patient pipeline`

`Front desk booking/check-in → FHIR-like encounter/task → nurse/clinician chart → prescription → pharmacy/dispense → finance/invoice → close`

### Broken or weak journeys

- Live public home links to absent routes; `/care` is confirmed 404.
- No single canonical onboarding model: public self-signup, booking-created local records, invitation-only legacy brief, and remote shared password coexist.
- Booking confirmation/account transition needs stronger state, receipt, next steps, and production-vs-demo distinction.
- Video has two implementations (`/visit` Jitsi and `/telehealth` simulated native/scribe console) with different architecture stories.
- Referrer “tracking” is browser-local to one device, so it cannot function as a real portal.
- Refill, invoice, message, document, and clinical workflow actions appear complete but have no external effect.
- Separate `/remote` and `/account` duplicate patient navigation.
- Naming varies: services/treatments/care; remote/portal/account; practitioner/nurse; front desk/receptionist; clinician/provider/doctor.
- Dense staff functionality is hidden behind horizontal tabs and explanatory text.
- Confirmations are often inline and ephemeral; destructive-looking actions need clear consequence and recovery rules.

Features worth preserving: guided concern-to-service mapping, one shared record feeding all roles, role-specific landing metrics, explicit demo banner, human-in-the-loop AI accept/reject, referral-to-operations continuity, and append-only encounter concepts.

---

## 13. Responsive review

Audited viewports include 390×844, 834×1112, 1440×900/1000/1200, plus source inspection for responsive utilities.

- **P1:** `/account` overflows horizontally on 390 px (921 px document width). The top tabs are clipped and the next content is off-canvas.
- **P2:** Public mobile navigation removes the three discovery links with no menu replacement.
- **P2:** Staff mobile tabs require horizontal discovery; a partial next tab is the only affordance.
- **P2:** Large data tables depend on horizontal scrolling and are not converted into task-oriented mobile cards.
- **P2:** Floating contact can cover bottom-right content.
- **P2:** Telehealth two-column workspaces are desktop-first and need tablet/laptop stress testing with real device permission states.
- **P3:** Long legal pages are readable but lack a compact table of contents/sticky section navigation.

No global overflow was observed on the sampled public routes. The patient portal is the confirmed exception.

---

## 14. Accessibility review

Positive:

- Root language is `en`.
- Major sampled routes generally have one H1 and logical H2/H3 structure.
- Logo image has an alt; linked logo has a home aria-label.
- Floating contact has a descriptive aria-label.
- Form fields commonly use visible labels.
- Buttons use native button elements.

Issues:

- **P1/P2:** Mobile overflow prevents reliable zoom and content access.
- **P2:** Global `scroll-behavior: smooth` does not honor `prefers-reduced-motion`; AOS also needs reduced-motion handling.
- **P2:** Focus is mostly browser default; buttons/links have hover styling but no consistent high-visibility `:focus-visible` system.
- **P2:** Status is often color-dependent and updated inline without live-region semantics.
- **P2:** Horizontal tabs lack explicit tablist/tab/tabpanel semantics and keyboard behavior.
- **P2:** Chart content needs accessible textual equivalents.
- **P2:** Low-contrast muted text (`#8C8478`) on cream/white and 10–11 px disclosure text require measured WCAG validation.
- **P2:** Icon-only/emoji controls and Unicode status marks need consistent accessible names.
- **P2:** Modal/chart/telehealth focus trapping and restoration are not established.
- **P3:** Footer section titles are `h5`, skipping hierarchy on pages.

This was a structured/manual audit, not a full assistive-technology certification. A keyboard-only and screen-reader pass with automated axe rules is required before implementation approval.

---

## 15. Technical architecture review

### Routes and layout

One root App Router layout loads fonts, AOS, global CSS, and a floating contact button. There are no route groups or dedicated public/patient/staff layouts. All routes are static exports:

`/`, `/care`, `/start`, `/book`, `/refer`, `/legal`, `/login`, `/account`, `/remote`, `/staff`, `/visit`, `/telehealth`, plus metadata routes.

### Components

Shared: `Nav`, `Footer`, `Logo`, `Disclaimer`, schedules, testimonials, AOS, contact, and icons. Public pages reuse shared chrome. Patient and especially staff pages remain monolithic. There is no reusable table, tabs, badge, alert, modal, empty-state, form-control, or page-shell library.

### State and medical-shaped engine

- `db.ts`: localStorage CRUD for users, appointments, prescriptions, notes, invoices, messages, referrals, documents, and audit.
- `staff.ts`: seeded directory, role mapping, sessionStorage staff session, localStorage overrides.
- `emr.ts`: FHIR-shaped mapping facade; still calls local `db`.
- `fhir.ts`: append-only local versions and state transitions for Patient, Encounter, Observation, Procedure, Appointment, Task, and MedicationDispense.
- `cerbo.ts`: server-oriented REST wrapper/mappers, not invoked by the UI.
- `integrations.ts`: optional Medplum/Supabase flags; not a production connection.
- `ai.ts`/`triage.ts`: deterministic local text processing, not AI model calls.

The FHIR engine is a thoughtful simulation but not a conformant FHIR server. Its append-only behaviour is a useful domain model; browser persistence is not an immutable record. The Cerbo documentation itself correctly notes Cerbo uses proprietary REST shapes rather than FHIR, while comments elsewhere inaccurately imply “cer.bo speaks FHIR.” This must be reconciled.

### Client/server boundaries

Most of the application is `"use client"`. Static export means there is no application server, API route, middleware authentication, server-side secret boundary, webhook handler, or database enforcement. `cerbo.ts` reads server secrets correctly in principle, but importing it into client code in the future would be dangerous; enforce a server-only boundary.

---

## 16. Netlify and deployment review

- Root `.netlify/state.json` site ID: `c1d6b8e8-59d2-4c08-af37-3b9841a9dbca`.
- That site ID returns 404; the link is stale.
- Authenticated Netlify account contains:
  - `carehaus-app-26656`: no published deploy.
  - `carehaus-live-25346`: ready manual CLI production deploy, published 18 June 2026, framework “next,” no Git commit/branch, no custom domain.
  - `care-haus-rooms-19385`: older ready manual CLI deploy, framework unknown.
- Probable current URL: `https://carehaus-live-25346.netlify.app`.
- No permanent/custom domain is attached.
- The probable site has no Git build settings, deployment branch, build command, or publish directory recorded at site level. Deploy source is CLI, not Git.
- Local `carehaus-app/netlify.toml`: `npm run build`, publish `out`, security headers.
- Root `netlify.toml` currently only publishes `dist`; its build command has been removed in the working tree.
- No functions or edge functions are defined in the app config.
- Preview deploy behavior is not established because the probable site is not Git-linked.
- Environment names found locally: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_MEDPLUM_BASE_URL`, `NEXT_PUBLIC_MEDPLUM_CLIENT_ID`, `NEXT_PUBLIC_EMR_BASE_URL`, `NEXT_PUBLIC_EMR_AUTH_HINT`, `CERBO_TENANT`, `CERBO_API_USER`, `CERBO_API_PASS`. No secret values were printed or copied into this report.
- Local commit cannot match live: the live deploy has no commit reference and visibly differs; `/care` is 404 live and present locally.
- Live response has HSTS but the sampled live headers did not include the configured `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, or `Permissions-Policy`, confirming configuration drift.

---

## 17. Performance review

- Current local public assets total about 2.3 MB; the clinic PNG alone is ~1.89 MB.
- The sampled live homepage transferred roughly 2.38 MB in browser resource entries.
- Static export avoids server latency but ships client JavaScript for interactive routes.
- Existing largest generated chunks include ~272 KB, ~228 KB, and ~150 KB files before transfer compression; Chart.js, FullCalendar, Medplum, Swiper, AOS, and other dependencies should be route-scoped and measured.
- The source uses ordinary `<img>` with unoptimized static export rather than responsive image generation.
- The final-logo source is 2.05 MB and must not be shipped as a nav asset.
- Fonts are self-hosted by `next/font` after build; the first sandboxed build stalled at font acquisition, while the network-enabled build succeeded.
- Global AOS and smooth scrolling add motion/JS even where not essential.
- No observed local production build failure, but there are no performance budgets, Web Vitals collection, bundle analysis, or regression tests.
- The browser/dev-server audit produced a real hydration mismatch on `/book`: server copy said an account would be created while the hydrated client found the seeded local session and replaced it with “Logged in as…”. This indicates browser storage is read during initial render without a stable server snapshot.
- Live and local title/content differ, so performance comparisons between them are not release comparisons.

---

## 18. Security and privacy observations

No real patient data may enter this build.

- Client-side roles are not authorization.
- Browser-local password hashes are unsalted, weak non-cryptographic hashes.
- Shared/hardcoded staff and remote credentials ship to every browser.
- All “PHI” and audit records are readable/editable/deletable in local storage.
- Audit does not automatically capture every read and is not tamper-resistant.
- Public Jitsi is not an approved Care Haus HIPAA video environment.
- No MFA, session expiry, CSRF strategy, server authorization, rate limiting, account recovery, lockout, device management, or breach monitoring exists.
- No CSP is configured; the comment explicitly leaves it permissive.
- `NEXT_PUBLIC_EMR_AUTH_HINT` implies an auth hint could be exposed to clients; no credential or token should ever use a `NEXT_PUBLIC_` variable.
- Robots exclusion is not access control. AI-bot rules explicitly allow `/`, which can override the intent to keep portal/staff routes out depending on crawler interpretation; sensitive routes need real authentication and explicit noindex metadata.
- Static HTML for sensitive-looking routes is publicly fetchable even if client UI redirects.
- Legal pages and metadata are indexable on a temporary Netlify URL.

These are P1 demo-boundary findings today and become P0 immediately if real data, real staff accounts, or real clinical use is introduced.

---

## 19. Production-readiness boundaries

Before real use, Care Haus needs:

1. An approved clinical/legal operating model and jurisdictions.
2. BAA-covered hosting and vendors for every PHI path.
3. Server-side identity, MFA, RBAC/ABAC, session management, and minimum-necessary policies.
4. A real system of record, immutable audit design, encryption/key management, backups, retention, and disaster recovery.
5. Verified Cerbo contract/API behavior and a server-only adapter.
6. Licensed-state booking enforcement, controlled-substance rules, PDMP/eRx workflows, pharmacy/503A/503B policy, and cold-chain operations.
7. Production video under an approved BAA.
8. Payment, refund, reconciliation, and webhook design.
9. Clinical AI governance, evaluation, incident handling, model/vendor contract, and human authority.
10. Accessibility, security, privacy, performance, and penetration testing.

The current static-export architecture is suitable for a public marketing site and a zero-data demonstration, not a PHI portal.

---

## 20. Real, simulated, visual-only, or incomplete

| Capability | State |
|---|---|
| Next.js rendering, responsive public pages, static export | Real working |
| Local signup/login/session | Working simulation |
| Booking, reschedule, cancel, check-in state | Working simulation |
| Patient/staff shared local records | Working simulation |
| Role-specific tabs and UI restrictions | Working simulation; not security |
| FHIR-like append/version/task transitions | Working behavioural simulation |
| Charts and schedules | Real UI over simulated data |
| Camera/microphone device preview | Partially real |
| Jitsi room embed | Real third-party demo connection; not production-approved |
| AI assistant/scribe/safety review | Deterministic mock |
| Payment, refill, prescribing, dispense, referral tracking | Simulated |
| Document upload | Visual/local metadata only |
| Cerbo, Supabase, Medplum | Scaffold/incomplete |
| Legal documents | Draft templates |
| Live Netlify release pipeline | Incomplete/stale/manual |
| HIPAA compliance | Not present |

---

## 21. Critical issues and finding register

Every finding below includes location, behavior, impact, evidence, direction, and input type.

| ID | Sev | Route/file | What / why / evidence | Recommended direction | Input |
|---|---|---|---|---|---|
| F01 | P1 | Repo + Netlify | Three conflicting product states; live has no commit ref and `/care` 404. Release truth cannot be established. | Choose canonical app, clean repository plan, Git-linked preview/production workflow. | Code, operational, owner |
| F02 | P1 | Root `CLAUDE.md` vs `carehaus-app/**` | Invitation-only quiet luxury conflicts with mass-market cash-pay treatment site. Brand decisions cannot be made consistently. | Owner approves positioning, audience, acquisition, public treatment language, and access model. | Brand, copy, owner, legal |
| F03 | P1→P0 | `db.ts`, `staff.ts`, `/staff`, `/account` | Auth, PHI-like data, roles, and audit are browser-local and user-editable. Acceptable only for zero-data demo. | Prominent environment gating; real backend/RBAC/audit before any live data. | Code, security, compliance |
| F04 | P1 | `/account` mobile | 921 px document in 390 px viewport; tabs/content clipped. | Redesign portal IA for mobile; responsive containers and mobile nav. | Code, design |
| F05 | P1 | `Logo Final 1.png`, `Logo.tsx` | Approved direction has no underscore; current system does. New raster is a mockup, not a usable master. | Obtain vector/reversed/compact assets and formal brand rule before replacement. | Brand, design, owner |
| F06 | P1 | Live headers, `netlify.toml` | Live sampled headers omit configured protections; configuration drift. | Canonicalize one Netlify config and verify response headers in CI/preview. | Code, security, operational |
| F07 | P1 | `/`, `/care`, testimonials | 4.9/12,000+, testimonials, board-certified, same-day, results, shipping and pricing claims need proof/review. | Claims register with evidence owner, expiration, legal/clinical approval. | Copy, legal, clinical, owner |
| F08 | P1→P0 | `/visit`, `/telehealth` | Public `meet.jit.si` plus contradictory future SFU story; not approved for PHI. | Select BAA-covered video architecture and one canonical console. | Code, security, legal, operations |
| F09 | P1 | `/login`, `/remote`, `/staff` | Self-signup, shared remote password, and seeded staff password create three incompatible identity models. | Define invitation, patient onboarding, referrer auth, staff SSO/MFA, demo access. | Product, code, owner |
| F10 | P1 | `/legal` | Draft legal templates are publicly presented and indexable. | Counsel review, versioning, effective dates, entity/contact details, consent records. | Legal, compliance |
| F11 | P2 | `globals.css`, page classes | Tokens cover basics, but statuses, spacing, focus, tabs, tables, modals and hardcoded colors are fragmented. | Create semantic tokens and documented primitives after positioning decision. | Design, code |
| F12 | P2 | `package.json`, ESLint | Lint fails with 60 errors/2,859 warnings; `.netlify` is scanned; no tests/typecheck script. | Correct ignores, fix source errors, add CI scripts and targeted tests. | Code |
| F13 | P2 | Public header mobile | Discovery nav disappears below `md` with no replacement. | Add compact accessible mobile navigation. | Design, code |
| F14 | P2 | Public imagery | Beauty stock dominates and over-indexes on aesthetics. | Define art direction representing discreet, credible, inclusive care. | Brand, design, clinical |
| F15 | P2 | `/staff` | 950+ line client page couples roles/workflows; browser UI restrictions masquerade as authorization. | Split by bounded workflow and enforce permissions server-side. | Architecture, code |
| F16 | P2 | `fhir.ts`, `emr.ts`, Cerbo docs | Useful FHIR-shaped model, but comments conflict on Cerbo/FHIR and suggest an easy swap. | Validate Cerbo API, mapping, error/retry/idempotency, and system-of-record ownership. | Architecture, operations |
| F17 | P2 | `robots.ts`, metadata | Temporary URL is canonical/indexable; AI bots broadly allowed; sensitive routes lack route-level noindex. | Define launch SEO policy; noindex demos and authenticated shells. | SEO, privacy, owner |
| F18 | P2 | A11y across components | No reduced motion, tab semantics, consistent focus, chart alternatives, or validated contrast. | Accessibility acceptance criteria and automated/manual regression suite. | Design, code |
| F19 | P2 | Images/build | 1.89 MB hero image; large JS dependencies; no budgets. | Responsive assets, route-level loading, bundle analysis, performance budgets. | Code, design |
| F20 | P2 | Copy across surfaces | Brand, clinical, legal, and developer voices collide; implementation details leak to users. | Content system by audience with glossary and approved safety patterns. | Copy, clinical, legal |
| F21 | P2 | `/remote` and `/account` | Duplicate patient products create unclear canonical experience. | Preserve best remote patterns, retire or merge after IA decision. | Product, design, code |
| F22 | P2 | `/staff` permissions | Pharmacy marked no-PHI; receptionist/admin breadth not yet minimum-necessary. | Conduct task/data-level access workshop and formal matrix. | Compliance, clinical, operations |
| F23 | P2 | `/account` documents/messages/payments | UI implies secure operational services that only mutate local arrays. | Persistent “demo action” treatment and explicit non-transmission confirmations. | Product, copy, code |
| F24 | P3 | Footer | Developer-stack statement and tiny disclaimer reduce patient-facing polish. | Move build details to docs; retain concise environment banner. | Copy, design |
| F25 | P1 | `/book`, browser console | Auth-dependent server/client copy mismatches during hydration; React regenerates the tree. This can cause flicker, lost state, and unreliable booking UI. | Gate browser-session reads until mounted or move identity to a server-backed session with a stable initial snapshot; add hydration regression coverage. | Code, architecture |

No P0 is assigned because the owner states there is no real patient data or production clinical use. F03 and F08 are pre-declared P0 launch blockers.

---

## 22. High-impact improvements

1. Decide the brand/business model before redesign.
2. Make the Next.js application the explicit canonical candidate or archive it as a prototype.
3. Re-link Netlify to the correct repository/base directory with previews; do not deploy until approved.
4. Establish an unmistakable demo environment shell and block real-data entry.
5. Obtain production logo masters and decide the underscore.
6. Repair patient mobile IA and overflow.
7. Create an evidence-backed claims/legal review register.
8. Consolidate `/account` and `/remote`; consolidate `/visit` and `/telehealth`.
9. Decompose staff workflows and formalize task/data permissions.
10. Add quality gates: lint, typecheck, tests, accessibility, headers, broken-link checks, bundle budgets.

---

## 23. Lower-priority polish

- Refine card radius and shadow hierarchy.
- Standardize badge sizes and semantic colors.
- Replace emoji with the approved icon set.
- Improve legal-page wayfinding.
- Standardize empty/loading/error states.
- Add patient-friendly date/time formatting and time zones.
- Create consistent success confirmations and undo where appropriate.
- Reduce implementation jargon in UI.
- Add print-friendly legal/receipt layouts.

---

## 24. Features or screens that should not be changed yet

- Do not replace the current wordmark until final masters/rules exist.
- Preserve the FHIR-like append/version experiment.
- Preserve the role and write-authority matrices as design requirements.
- Preserve human review/edit/reject controls for AI.
- Preserve separate optional SMS consent.
- Preserve visible demo-only warnings.
- Preserve explicit direct pricing until the positioning decision says otherwise.
- Preserve referral-to-staff workflow continuity.
- Preserve the one-record/multi-surface concept.
- Do not connect Cerbo, payments, prescribing, labs, video, or real auth until architecture/compliance gates are approved.

---

## 25. Recommended design principles

1. **Clinical truth before conversion.**
2. **One task, one obvious next action.**
3. **Calm density:** warm public surfaces, efficient staff surfaces, shared identity.
4. **Discretion is behavior, not beige styling.**
5. **Show operational status honestly.**
6. **Human clinical authority is visible.**
7. **Mobile is a primary patient context.**
8. **Minimum necessary by role and task.**
9. **Every irreversible action has context, confirmation, attribution, and recovery rules.**
10. **Design the exception path, not only the happy path.**

---

## 26. Recommended brand rules

- One approved wordmark master; no recreation in live text.
- Decide and document underscore use.
- Minimum sizes, clear space, backgrounds, and contrast.
- One body family, one editorial/display family, one UI density strategy.
- Semantic palette separated from brand palette.
- Photography must show credible, inclusive, discreet care; beauty imagery cannot represent the whole clinic.
- Claims require an evidence owner and review date.
- Public voice: calm and clear; patient voice: supportive and actionable; staff voice: concise and operational; legal text: versioned and counsel-approved.
- Do not expose implementation/vendor language to patients unless it affects consent.
- “Private,” “secure,” “HIPAA-compliant,” “real,” “certified,” and outcome language are controlled terms.

---

## 27. Recommended implementation phases

### Phase A — Truth, governance, and demo safety

Approve positioning; inventory/retain prototypes; choose canonical repository/app; noindex or access-limit demos; claims/legal register; explicit zero-data controls; logo master request.

### Phase B — Design-system and IA consolidation

Create brand tokens/primitives; patient mobile IA; merge duplicate patient/video concepts; public route/content architecture; staff workflow decomposition; accessibility baseline.

### Phase C — Engineering quality and release discipline

Git-linked Netlify preview workflow; Node version; CI for lint/typecheck/tests/build/links/headers/a11y; bundle budgets; observability plan. Marketing-only production can remain static.

### Phase D — Production healthcare foundation

BAA hosting, server identity/MFA, policy enforcement, audit, system of record, Cerbo sandbox validation, data migration/retention, security and privacy threat model.

### Phase E — Controlled integrations

Payments, messaging/notifications, video, prescribing, pharmacy/shipping, labs, AI—one at a time with contracts, test environments, reconciliation, failure handling, and clinical/operational acceptance.

### Phase F — Launch qualification

Counsel/clinical approvals, accessibility certification, penetration test, incident/DR exercises, staff training, support runbooks, go-live checklist, rollback, and monitored pilot.

---

## 28. Risks and dependencies

- Owner positioning decision blocks brand and copy work.
- Logo master/vendor dependency blocks final identity rollout.
- Entity, jurisdictions, clinician licenses, services, pharmacy partners, and operating model block legal/clinical flows.
- Cerbo contract and sandbox determine integration feasibility.
- BAA availability and hosting plan determine PHI architecture.
- Payment, video, messaging, AI, and analytics vendors require data-flow review.
- Lack of test fixtures and workflow acceptance criteria raises regression risk.
- Existing dirty/untracked work requires careful preservation and an explicit version-control plan.

---

## 29. Questions requiring decisions

### Owner

- Is Care Haus invitation-only private practice, open direct-pay clinic, or a tiered hybrid?
- Is the underscore retired?
- Which treatments, prices, cities, hours, patient count, testimonials, and credentials are substantiated?
- Is `/account` or `/remote` the intended patient product?

### Clinician

- Exact service eligibility, exclusions, escalation, follow-up, prescribing, refill, and emergency protocols?
- Which role can see/write each data element?
- What must AI never do, and how are outputs evaluated?
- What states make a patient/provider “ready” for video?

### Legal/compliance

- Entity/contact details and applicable states?
- Final NPP, telehealth consent, TCPA, terms, reproductive-health/Part 2 treatment?
- Required BAAs, retention, access logging, breach response, minor/guardian handling?
- Claims and testimonial substantiation?

### Operations

- Source of truth: Cerbo or another record system?
- Booking, cancellation, refund, no-show, payment, referral, pharmacy, lab, cold-chain, and exception workflows?
- Staffing roles, escalation, shift/on-call model, and support SLAs?

---

## 30. Proposed definition of “Care Haus is ready”

Care Haus is ready when:

- The owner has approved one positioning and one brand system.
- Every public claim is substantiated and reviewed.
- Public pages, patient tasks, and staff workflows pass defined usability and accessibility criteria at mobile through large desktop.
- The live release is reproducibly built from a known commit with preview, rollback, headers, monitoring, and no broken routes.
- No real data can reach an unapproved environment.
- Identity, authorization, audit, storage, vendors, and hosting are contractually and technically approved for the data they handle.
- Clinical/legal/operational policies are encoded, tested, trained, and owned.
- Integrations reconcile failures rather than merely show success states.
- Security testing, disaster recovery, incident response, and support readiness are complete.
- A monitored pilot demonstrates safe end-to-end operation before broad launch.

---

## Appendix A — Browser routes and evidence

Local routes rendered/inspected:

- Public: `/`, `/care`, `/start`, `/book`, `/refer`, `/legal`, `/login`
- Patient: `/account` desktop/mobile with seeded local demo data; `/remote`; `/visit`
- Staff: `/staff` as admin, clinician, nurse/practitioner, front desk, pharmacy, finance, and marketing
- Clinical/video: `/telehealth`
- Source-inspected tab states: all account tabs; staff overview, patients, schedule, front desk, pipeline, referrals, pharmacy, inventory, finance, marketing, operations, roster/access, audit, authority, AI assist/chart.

Live routes rendered/inspected:

- `/` (older content)
- `/care` (404)
- `/staff` (older app responds)

Evidence:

- `audit-evidence/browser-audit.json`
- `audit-evidence/dom/*.txt`
- `audit-evidence/screenshots/*.png`
- `audit-evidence/browser-audit.mjs` (temporary reproducible Chrome DevTools audit harness)

## Appendix B — Commands run

Read-only/state commands included:

- `pwd`, `git rev-parse`, `git branch`, `git status`, `git remote`, `git log`, `git diff`
- `rg`, `find`, `file`, `stat`, `sips`, `du`
- `node --version`, `npm --version`, `npm ls --depth=0`
- `npm ci --dry-run --ignore-scripts`
- `npm run dev -- --hostname 127.0.0.1`
- `npm run lint`
- `npx tsc --noEmit`
- `npm run build` (sandbox attempt interrupted during font acquisition; network-enabled rerun passed)
- Netlify CLI version/status, site list, and site API lookup
- `curl -sSIL` for local/live headers
- Headless Chrome screenshots and DevTools protocol audit script

No deployment, commit, push, domain operation, dependency upgrade, credential output in this report, or external service write was performed.

## Appendix C — Ten most important findings

1. Repository, local app, and live deployment are three different product states.
2. Brand strategy is unresolved between private members practice and open cash-pay telehealth.
3. Browser-local auth/data/permissions are demonstration-only and a launch blocker.
4. Patient portal is broken by horizontal overflow at 390 px.
5. Final logo differs fundamentally from the current underscore wordmark and lacks production masters.
6. Live `/care` is 404 and live headers/config do not match local Netlify configuration.
7. Public clinical/social-proof claims require substantiation and professional review.
8. Video/AI/system-of-record architecture is multiple conflicting prototypes, not one approved plan.
9. Booking produces a confirmed hydration mismatch; lint fails and no test suite exists despite substantial clinical workflow complexity.
10. The FHIR-like workflow, role matrices, referral continuity, and human-reviewed AI concepts are valuable and should be preserved.
