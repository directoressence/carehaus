# Care Haus Handoff Verification

Verified locally on 2026-07-30 from:

- repository root: `/Users/directoressence/Downloads/care-haus-site` (local
  verification path only; not required by setup);
- canonical app root: `carehaus-app/`;
- branch: `feat/care-haus-foundation-strengthening`;
- starting SHA: `bd422a98f09e2336e7b1792d77c53b842872ea3a`;
- Node: `v26.0.0` locally; Node 24 is the supported/Netlify build expectation;
- npm: `11.12.1`.

No Netlify deploy, preview, production promotion, domain action, GitHub push, or
external healthcare connection occurred.

## Deterministic gates

| Check | Exact command | Result |
|---|---|---|
| Lockfile/install plan | `npm ci --dry-run --ignore-scripts --no-audit --no-fund` | Pass, exit 0; no lock or dependency change |
| Production build | `npm run build` | Pass; Next 16.2.12; 27 static pages generated |
| TypeScript | `npm run typecheck` | Pass, no output |
| ESLint | `npm run lint` | Pass, no findings |
| Unit/workflow tests | `npm test` | Pass; 2 files, 17 tests |
| Netlify local build | `netlify build` | Pass; app-local config, Next Runtime 5.15.13, `out/` export |
| SEO/metadata structure | `node seo-audit.mjs` | SEO 100/100; AEO 56/100 with intentionally unresolved NAP, offer schema, and approved-fact gaps |
| Internal links | static-export Node scan over `out/**/*.html` | 22 HTML documents/routes, zero missing internal targets |
| Dependency audit | `npm audit --json` | 0 critical; 12 high affected nodes representing 3 unresolved roots |

The three dependency roots remain: `brace-expansion` through lint tooling and
Next-bundled `postcss` and `sharp`. No force fix or dependency change was made.
See `CARE-HAUS-DEPENDENCY-SECURITY-REVIEW.md`.

## Browser, route, responsive, and accessibility-oriented checks

A fresh local Next development server and a dedicated headless Chrome profile
were started only for these checks, then stopped. No process remains listening
on ports 3000 or 9222.

Commands:

```bash
CARE_HAUS_AUDIT_OUTPUT=handoff-browser-verification.json \
CARE_HAUS_AUDIT_PREFIX=handoff \
node audit-evidence/site-design-feedback-audit.mjs

CARE_HAUS_BRAND_PHASE=handoff \
node audit-evidence/brand-presence-audit.mjs
```

Results:

- 27/27 route/viewport cases passed.
- Viewports: 390, 430, 834, 1280, and 1440 px.
- No horizontal overflow.
- No unexpected page console or network errors.
- No hydration warnings.
- Header dropdown, mobile menu, public categories, assessment, booking entry,
  patient smoke path, staff smoke path, 404, and principal public routes passed.
- Required copy and category checks passed.
- Seven focused homepage/header brand cases passed.
- Approved header and hero logos present.
- Zero active legacy logo cases.
- No missing logo or browser-problem cases.

The handoff audit outputs were reviewed locally and summarized above. Their
duplicate screenshots/DOM captures were not retained in this documentation-only
commit. The committed release evidence remains in
`audit-evidence/site-design-feedback-verification.json`,
`audit-evidence/brand-presence-after.json`,
`audit-evidence/logo-integration-verification.json`, and their corresponding
committed screenshot/DOM directories.

The harness checks programmatic labels/focusable controls, responsive behavior,
rendered assets, console/hydration signals, routes, and required content. It is
not a formal claim of full WCAG conformance.

## Netlify read-only verification

Read-only command:

```bash
netlify api getSite --data '{"site_id":"cb4b7fee-8283-4133-8da2-af869429f936"}'
```

Confirmed:

- site name: `carehaus-live-25346`;
- site ID: `cb4b7fee-8283-4133-8da2-af869429f936`;
- lifecycle: active;
- custom domain: `null`;
- aliases: none;
- Git build settings/repository linkage: absent;
- default Node version: 24;
- currently published production deploy:
  `6a335e14fa16a32c91e3cfb8`, created 2026-06-18, CLI source, no commit ref;
- published production URL: `https://carehaus-live-25346.netlify.app`;
- inspected release-candidate preview (not promoted):
  `https://6a6bef7f9e80fd3380080778--carehaus-live-25346.netlify.app`.

The read-only query did not create a build. `netlify build` was local and did
not consume a remote deploy.

## Handoff conclusion

The committed product behavior remains unchanged. The canonical app is
reproducible, documented, and locally green. It remains prohibited for real
patient data or production healthcare operation. The next engineering action is
the staging/identity/server-boundary/Cerbo-sandbox milestone described in
`CARE-HAUS-ENGINEERING-HANDOFF.md`.

## 2026-08-03 source-control handover audit

The final source-control audit began on
`feat/care-haus-foundation-strengthening` at
`3bf05eaba6ada6ff4130778e9d98562868f099b4`. The local verifier used Node
`v26.0.0` and npm `11.12.1`; Node 24 remains the supported and Netlify-pinned
runtime.

| Check | Command | Result |
|---|---|---|
| Deterministic install | `npm ci` | Pass; lockfile unchanged; peer-resolution warnings only |
| TypeScript | `npm run typecheck` | Pass |
| ESLint | `npm run lint` | Pass |
| Tests | `npm test` | Pass; 2 files, 17 tests |
| Production build | `npm run build` | Pass; Next 16.2.12, 27 static pages |
| Netlify local build | `netlify build` | Pass; no remote build or deploy |
| Internal links | read-only scan of `out/**/*.html` | Pass; 22 HTML outputs, zero missing local targets |
| Dependency audit | `npm audit --json` | 0 critical; 4 high entries representing 3 underlying roots |
| Secret review | tracked files and reachable history | Pass; no high-confidence key/token/private-key signature found |

The dependency roots are documented in
`CARE-HAUS-DEPENDENCY-SECURITY-REVIEW.md`. No dependency update or automatic
audit fix was applied.

Read-only comparison against the reviewed preview confirmed that the deployed
approved logo and hero photograph are byte-identical to the clean local build,
and the deployed homepage contains the approved hero copy. The preview HTML
itself is not byte-identical because the clean build emitted a different hashed
CSS chunk name. Netlify reports the preview as a manual CLI deploy with no Git
`commit_ref` and no available source archive; perfect commit provenance remains
unverifiable.

No browser audit was rerun because application code is unchanged from the
previously committed 27/27 browser verification. No remote Netlify deployment,
production change, domain action, or external integration occurred.
