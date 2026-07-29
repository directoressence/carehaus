# Care Haus ↔ Cerbo EHR integration

How the Care Haus app wires into Cerbo's REST API. Cerbo stays the system of record
(charts, prescribing, compliance); Care Haus is the experience layer (portal, telehealth,
messaging, staff workflow) that reads and writes through Cerbo's API.

The adapter lives in `src/lib/cerbo.ts` (server-side only). Until a sandbox key exists it
makes no calls — it's the wiring waiting for credentials + a backend.

## Setup (when the sandbox arrives)

1. Get API access + sandbox credentials from Cerbo (gated; requires a Cerbo contract).
2. Stand up a small backend (Next API route, serverless fn, or a tiny Node service) —
   Cerbo uses Basic auth and is **server-side only**, so credentials never reach the browser.
3. Set env vars on that backend:
   - `CERBO_TENANT` (your subdomain, e.g. `care-haus` → `https://care-haus.md-hq.com`)
   - `CERBO_API_USER`, `CERBO_API_PASS`
4. Wire the app's data calls through the backend → `cerbo.ts`. Move PHI traffic to a
   HIPAA-eligible host with a signed BAA before any real patient data flows.

## Feature → endpoint map

| Care Haus feature | `cerbo.ts` call | Cerbo endpoint |
|---|---|---|
| Patient sign-up / profile | `patients.create` / `patients.update` | `POST` / `PATCH /patients` |
| Patient lookup by email | `patients.searchByEmail` | `GET /patients/search` |
| Patient login | `patients.validatePortalLogin` | `POST /patients/portal/validate_credentials` |
| Portal invite | `patients.inviteToPortal` | `POST /patients/{id}/portal/invite` |
| Staff login / directory | `users.validateLogin` / `users.list` | `POST /users/validate_credentials`, `GET /users` |
| Booking | `appointments.create` | `POST /appointments` (`telemedicine` flag) |
| Reschedule (+ 24h rule) | `appointments.reschedule` / `appointments.availability` | `PATCH /appointments/{id}`, `GET /appointments/availability` |
| Check-in / cancel | `appointments.checkIn` / `appointments.cancel` | `PATCH /appointments/{id}` status |
| SMS / email reminders | `appointments.sendSmsReminder` / `sendEmailReminder` | `POST /appointments/{id}/reminders/sms`\|`email` |
| Nurse vitals | `vitals.addBp` / `addWeight` / `addHeight` | `POST /patients/{id}/vitals/*` |
| Clinician SOAP note (AI scribe) | `encounters.create` | `POST /encounters` |
| Drug search (formulary) | `rx.searchDrugs` / `rx.frequencies` | `GET /drugs/search/{term}` |
| Prescribe / refill / discontinue | `rx.queue` / `rx.refill` / `rx.discontinue` | `POST /rxs`, `POST /rxs/refill`, `PATCH /rxs/{id}/discontinue` |
| Smart queue / auto-routing | `tasks.create` (`dr_id`, `priority`) / `tasks.complete` | `POST /tasks`, `PATCH /tasks/{id}` |
| Secure messaging | `messages.list` / `messages.send` | `GET`/`POST /patients/{id}/portal/secure_messages` |
| Document vault | `documents.list` / `documents.upload` | `GET`/`POST /patients/{id}/documents` |
| Finance / invoices | `billing.invoices` / `charges` / `estimates` | `GET /patients/{id}/invoices`, `/charges`, `/estimates` |
| Pharmacy inventory | `inventory.list` / `update` | `GET`/`PATCH /inventory` |
| Labs | `labs.results` / `labs.questOrders` | `/patients/{id}/lab_results`, `/partners/quest/orders` |
| Real-time updates | Cerbo **webhooks** (Admin > Integrations) + `delta()` | webhooks / `GET /delta/{resource}` |
| Membership / subscriptions | `billing.subscriptions` | `/patients/{id}/subscriptions` (needs merchant integration) |

## Notes / constraints

- **REST, not FHIR.** Cerbo uses its own shapes (`pt_id`, `rxs`, `encounters`). `cerbo.ts`
  includes mappers (`mapPatientToUser`, `mapAppointmentStatus`) to convert to Care Haus types.
- **e-Prescribing transmission** to the pharmacy network (Surescripts) happens inside Cerbo.
  The API queues / refills / reads / discontinues; the certified send stays in the EHR.
  Drug data is Wolters Kluwer licensed with usage restrictions.
- **Prescriptions & documents** are submitted via Cerbo's portal queue for staff review
  (matches the human-in-the-loop we built).
- **Cerbo sends its own SMS/email reminders**, which reduces what Twilio is needed for.
- **Telehealth video** is the one piece Care Haus substitutes: replace the appointment's
  `telemedicine_url` with a Care Haus room; everything around it still flows through Cerbo.
- Some actions are read-only or unsupported via API (e.g. creating a patient's pharmacy link
  returns 501). Plan those few inside Cerbo's own UI.
