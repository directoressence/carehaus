# Care Haus Dependency Security Review

Reviewed again 2026-07-30 with `npm audit`, dependency-tree inspection, and local
build/test verification. No force upgrade was used.

## Findings and actions

| Package / installed state | Chain and exposure | Patched version | Action and remaining risk |
|---|---|---|---|
| `@tailwindcss/postcss` 4.1.x (direct dev/build dependency) | PostCSS build plugin; not shipped as browser runtime code | 4.3.3 | Updated exactly to 4.3.3. Direct advisory resolved. |
| `next` 16.2.9 (direct runtime/build dependency) | Application framework. Middleware, Server Action, rewrite, cache, SSRF, and image-optimizer advisories were listed | 16.2.11+; current 16.2.12 | Updated exactly to 16.2.12. The direct Next advisories were resolved. This project is also a static export with no middleware, Server Actions, custom server, or image optimizer, reducing reachability. |
| `js-yaml` 4.2.0 (transitive development tooling) | ESLint/tooling YAML parsing; no patient-controlled YAML and no browser runtime exposure | 4.3.0 | Non-force `npm audit fix` updated to 4.3.0. Resolved. |
| `brace-expansion` 1.x / 5.0.6 (transitive lint/tooling) | ESLint/minimatch/type-analysis glob expansion; build workstation/CI availability risk, not browser runtime | 5.0.8; no non-breaking fix for all 1.x consumers | Non-force fix updated eligible nodes. A remaining advisory is inherited through current ESLint/minimatch ranges; npm proposes a breaking ESLint 10 change. Not forced. Keep glob inputs repository-controlled and reassess when the supported lint stack updates. |
| `postcss` bundled beneath Next, below 8.5.18 | Next build dependency; advisory concerns malicious CSS/source-map input and CSS stringification | 8.5.18+ | Still inherited by Next 16.2.12. Static source CSS is repository-controlled and compiled at build time; no user CSS or source maps are accepted. npm incorrectly proposes a breaking Next 9 downgrade. Track upstream rather than override Next internals. |
| `sharp` 0.34.5 inherited through Next | Native build/image dependency affected by libvips advisories | 0.35.0+ | Remains inherited. `images.unoptimized: true` and static export mean the application does not expose Next’s image optimizer or process user images at runtime. Do not override Next’s native dependency without upstream compatibility. Track the next supported Next release. |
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

The final audit reports 12 high-severity affected package nodes and zero
critical findings. This count is larger than the original six because npm
expands the three unresolved roots through each affected ESLint/Next package;
it does not represent 12 independent remotely reachable application flaws.

Recommended next action: keep Next and ESLint on supported releases, rerun the
audit during every release candidate, and adopt upstream patched transitive
versions once available without overrides or force downgrades.

The 2026-07-30 release-candidate rerun produced the same three unresolved
roots: 12 high-severity affected package nodes in the full development tree and
3 high-severity affected nodes with development dependencies omitted. There are
zero critical findings. npm still proposes incompatible forced changes,
including a Next 9 downgrade and ESLint 10; neither was applied. No dependency
or lockfile changed during the site-design feedback pass.
