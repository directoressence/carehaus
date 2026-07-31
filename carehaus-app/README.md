# Care Haus canonical application

This directory is the only deployable Care Haus application. It contains the
public site, guided assessment, pathway and intake flows, patient portal, staff
operating system, shared demo engine, tests, and production-boundary adapters.

This is a browser-local demonstration. Do not enter real patient data or connect
production services.

```bash
npm ci
npm run dev
npm run build
npm run typecheck
npm run lint
npm test
```

Node 24 and npm are the supported toolchain. Static export is written to `out/`.
The repository-level `netlify.toml` sets this directory as the Netlify base.

Incoming engineers should begin with
[`docs/CARE-HAUS-ENGINEERING-HANDOFF.md`](docs/CARE-HAUS-ENGINEERING-HANDOFF.md)
and [`docs/CARE-HAUS-DEMO-REVIEW-GUIDE.md`](docs/CARE-HAUS-DEMO-REVIEW-GUIDE.md).
