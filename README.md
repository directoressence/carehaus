# Care Haus

Care Haus is a working product demonstration for a connected, direct-pay healthcare experience:

- an editorial public website;
- a responsive patient portal;
- role-aware staff operations;
- a shared browser-local, medical-data-shaped workflow engine.

The canonical application is [`carehaus-app`](carehaus-app). Root-level static HTML files and image explorations are preserved historical prototypes; they are not the deployment source.

## Safety

This repository is a demonstration. It is not a certified medical system, is not approved for real patient care, and must not receive real patient or health information. Authentication, records, messages, payments, prescribing, referrals, AI, and audit behavior are simulated in the browser.

Do not connect real healthcare services or place secret credentials in `NEXT_PUBLIC_*` variables.

## Local setup

Requirements: Node 24 and npm.

```bash
cd carehaus-app
npm ci
npm run dev
```

Open `http://127.0.0.1:3000`.

Quality checks:

```bash
npm run build
npm run typecheck
npm run lint
npm test
```

## Branch and deployment workflow

- GitHub `directoressence/carehaus` is the intended source of truth.
- Production branch: `main`.
- Implementation branches use Netlify Deploy Previews.
- Netlify build base: `carehaus-app`.
- Build command: `npm run build`.
- Publish directory: `carehaus-app/out`.
- No custom production domain is attached.
- Production promotion requires explicit owner approval after preview inspection.

See:

- [`carehaus-app/docs/CARE-HAUS-DEPLOYMENT.md`](carehaus-app/docs/CARE-HAUS-DEPLOYMENT.md)
- [`carehaus-app/docs/CARE-HAUS-DEMO-SAFETY.md`](carehaus-app/docs/CARE-HAUS-DEMO-SAFETY.md)
- [`carehaus-app/docs/CARE-HAUS-PRODUCTION-BOUNDARIES.md`](carehaus-app/docs/CARE-HAUS-PRODUCTION-BOUNDARIES.md)
