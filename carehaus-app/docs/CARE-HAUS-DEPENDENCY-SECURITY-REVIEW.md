# Care Haus Dependency Security Review

Reviewed again 2026-07-30 with `npm audit`, dependency-tree inspection, and local
build/test verification. No force upgrade was used.

Rechecked 2026-08-03 against the current npm advisory database. npm now reports
four high-severity affected package entries and zero critical findings. Those
entries still resolve to three underlying roots: `brace-expansion`,
Next-bundled `postcss`, and Next-bundled `sharp`; the fourth entry is the direct
`next` package because it is affected through the latter two dependencies.

## Findings and actions

| Package / installed state | Chain and exposure | Patched version | Action and remaining risk |
|---|---|---|---|
| `@tailwindcss/postcss` 4.1.x (direct dev/build dependency) | PostCSS build plugin; not shipped as browser runtime code | 4.3.3 | Updated exactly to 4.3.3. Direct advisory resolved. |
| `next` 16.2.9 (direct runtime/build dependency) | Application framework. Middleware, Server Action, rewrite, cache, SSRF, and image-optimizer advisories were listed | 16.2.11+; current 16.2.12 | Updated exactly to 16.2.12. The direct Next advisories were resolved. This project is also a static export with no middleware, Server Actions, custom server, or image optimizer, reducing reachability. |
| `js-yaml` 4.2.0 (transitive development tooling) | ESLint/tooling YAML parsing; no patient-controlled YAML and no browser runtime exposure | 4.3.0 | Non-force `npm audit fix` updated to 4.3.0. Resolved. |
| `brace-expansion` 1.x / 5.0.x (transitive lint/tooling) | ESLint/minimatch/type-analysis glob expansion; build workstation/CI availability risk, not browser runtime | 1.1.18+ and 5.0.9+ | Current lockfile remains affected through supported tooling. Keep glob inputs repository-controlled and reassess through a reviewed dependency update; no force fix was used. |
| `postcss` bundled beneath Next, at or below 8.5.22 | Next build dependency; advisories concern malicious CSS/source-map input and CSS stringification | Above 8.5.22 | Still inherited by Next 16.2.12. Static source CSS is repository-controlled and compiled at build time; no user CSS or source maps are accepted. npm currently recommends Next 16.3.0. Review that framework update separately rather than overriding Next internals. |
| `sharp` 0.34.5 inherited through Next | Native build/image dependency affected by libvips advisories | 0.35.0+ | Remains inherited. `images.unoptimized: true` and static export mean the application does not expose Next’s image optimizer or process user images at runtime. npm currently recommends Next 16.3.0; review it in a dedicated dependency change. |
| `eslint-config-next` 16.2.9 | Direct development-only lint configuration | 16.2.12 is the matching framework release | Aligned exactly to 16.2.12. The remaining `minimatch`/`brace-expansion` advisory is still inherited by the supported lint stack; npm proposes incompatible versions and was not forced. |

## Current audit interpretation

The initial report contained six high-severity package entries. Direct Next and
Tailwind findings plus `js-yaml` were patched without a major upgrade. The
remaining audit output expands dependency effects and may report more than
three affected nodes, but the unresolved roots are:

1. `brace-expansion` through lint tooling.
2. Next-bundled `postcss`.
3. Next-bundled `sharp`.

None is reachable from patient input in the deployed static demonstration.
They remain supply-chain/build-environment risks and must not be treated as
resolved for a future server-rendered or upload-capable production platform.

The 2026-08-03 audit reports four high-severity affected package entries and
zero critical findings. It does not represent four independent remotely
reachable application flaws: `next` is an effect of the `postcss` and `sharp`
roots. Reachability is reduced by static export and repository-controlled build
inputs, but supply-chain/build risk remains and must not be described as fixed.

Recommended next action: keep Next and ESLint on supported releases, rerun the
audit during every release candidate, and adopt upstream patched transitive
versions once available without overrides or force downgrades.

No dependency or lockfile was changed during the 2026-08-03 handover audit.
`npm ci`, build, TypeScript, ESLint, and 17 tests still pass. The recommended
Next 16.3.0 and transitive tooling updates require a separate reviewed change
with the complete quality gate; no automatic or force fix was applied.
