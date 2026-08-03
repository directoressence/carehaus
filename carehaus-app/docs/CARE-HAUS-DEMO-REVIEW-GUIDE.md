# Care Haus Demo Review Guide

## Safety and starting state

Start at `/`. Use fictional information only. No action creates a real account,
appointment, payment, message, prescription, referral, medical record, lab
order, or clinician task outside this browser.

Demo state is stored on the current origin. A different port, browser profile,
or Netlify deploy has different data.

### Storage keys

Local storage:

- `ch_users`, `ch_session`
- `ch_appts`, `ch_rx`, `ch_notes`, `ch_paid`
- `ch_msgs`, `ch_referrals`, `ch_docs`, `ch_audit`
- `ch_fhir_store`
- `ch_staff_lastlogin`, `ch_staff_custom`, `ch_staff_active`
- `carehaus_demo_pathway_<service-slug>` for pathway/intake resume state

Session storage:

- `ch_staff_user`

To reset the complete demonstration for the current origin, open DevTools,
Application → Storage, select the origin, and choose **Clear site data**. Or run
this in the DevTools console:

```js
localStorage.clear();
sessionStorage.clear();
location.assign("/");
```

This deletes only that browser origin’s simulated state. It does not contact a
server.

## Seeded staff accounts

The `/staff` sign-in screen lists fictional accounts. All use password `demo`.
Representative accounts:

- Clinician: `a.okafor@carehaus.co`
- Nurse/practitioner: `j.lin@carehaus.co`
- Front desk: `m.santos@carehaus.co`
- Pharmacy: `r.daniels@carehaus.co`
- Finance: `d.cole@carehaus.co`
- Marketing: `t.morales@carehaus.co`
- Practice Admin: `admin@carehaus.co`

Signing out and choosing another listed account switches role. These restrictions
are presentation and behavior demonstrations, not production authorization.

## Guided reviews

### Public journey

1. Open `/`; inspect the approved branding, five service categories, assessment,
   How It Works, Why Care Haus, foundations, and direct health-topics band.
2. Open Services with mouse and keyboard; visit a category under `/care/...`.
3. Choose a seeded service or start `/start`.
4. Complete the non-diagnostic assessment and continue through `/pathway`.
5. Use fictional answers; save progress, navigate away, and return to verify
   browser-local resume.
6. Continue to `/book`; confirm every completion is labelled simulated.

### Patient journey

1. Open `/login` and create a demo-only account with fictional details and a
   disposable demo password.
2. Complete a simulated booking if the overview is empty.
3. Review `/account`: appointments, invoices, prescriptions, messages,
   documents, profile, medical profile, and Next steps.
4. Exercise reschedule/cancel/payment/message states and observe that no external
   transmission is claimed.
5. Open `/telehealth` for device-check behavior and `/visit` for the encounter
   demonstration.

### Clinician journey

1. Open `/staff`; sign in as `a.okafor@carehaus.co` / `demo`.
2. Review clinician metrics, patient charts, schedule, pharmacy workflow, and
   role description.
3. Use a fictional appointment to check in, create the FHIR-shaped encounter,
   add deterministic demo observations/notes, complete a task, and inspect
   version/audit history.
4. Confirm AI output remains a draft requiring human review and prescribing
   remains explicitly simulated.

### Front-desk journey

1. Sign out and use `m.santos@carehaus.co` / `demo`.
2. Review access, schedule, patient pipeline, referrals, and queue hand-offs.
3. Create or update only fictional appointment/referral state.
4. Confirm clinical notes and prescribing controls are not presented as
   front-desk capabilities.

### Pharmacy journey

1. Use `r.daniels@carehaus.co` / `demo`.
2. Review pharmacy and inventory views and minimum-necessary patient context.
3. Exercise a simulated dispense/stock state.
4. Confirm no pharmacy transmission or real medication action occurs.

### Practice Admin journey

1. Use `admin@carehaus.co` / `demo`.
2. Review operations, staff/access, finance, marketing, inventory, audit, and
   access/write-authority matrices.
3. Provision or deactivate only a fictional demo account.
4. Confirm marketing is aggregate-only and administration does not imply
   unrestricted clinical authorship.

## Reproducibility note

The most coherent end-to-end queue demonstration begins with a fresh browser
origin, a fictional patient account, and a simulated booking. Then sign into
staff roles in the same browser origin so all surfaces see the same local state.
