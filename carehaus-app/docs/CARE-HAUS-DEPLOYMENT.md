# Care Haus Deployment

## Canonical model

- Source: GitHub `directoressence/carehaus`.
- Application base: `carehaus-app`.
- Production branch: `main`.
- Feature branches: Netlify Deploy Previews.
- Build: `npm run build`.
- Publish: `out`.
- Runtime expectation: Node 24.
- Current output: static Next.js export.
- Repository configuration: root `netlify.toml`; Netlify resolves the
  `carehaus-app` base, runs the application build, and publishes `out`.
- `carehaus-app/netlify.toml` mirrors the resolved app-level settings so
  app-directory CLI inspection is deterministic. Root configuration remains the
  repository entry point; changes must keep both representations aligned until
  Netlify Git linkage is restored and the redundant compatibility file can be
  removed in a clean commit.
- Security headers are defined centrally. Camera and microphone are permitted
  only to the same origin for the device-check demonstration.

The former root `.netlify` site link is stale. The probable live site, `carehaus-live-25346`, was deployed manually by CLI and has no Git commit reference. It must not be treated as a reproducible release.

## Required environment names

No values belong in documentation:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_MEDPLUM_BASE_URL`
- `NEXT_PUBLIC_MEDPLUM_CLIENT_ID`
- `NEXT_PUBLIC_EMR_BASE_URL` (future; public endpoints only)
- `CERBO_TENANT`
- `CERBO_API_USER`
- `CERBO_API_PASS`

Cerbo credentials and other secrets are server-only. `NEXT_PUBLIC_EMR_AUTH_HINT` is deprecated and must never contain a credential.

## Release gate

Before preview: build, typecheck, lint, tests, route smoke, responsive/browser inspection, generated-output scan, and secret scan. Inspect preview against local.

Before production: explicit owner approval, known commit, reviewed preview, no new P0/P1 regressions, verified headers/routes, no real data, and no custom-domain action.

Do not use ad hoc manual production deploys.
