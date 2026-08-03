# Care Haus Claims Register

Status values: `removed`, `placeholder`, `pending evidence`, `approved`.

| Exact wording / claim | Route | Category | Evidence required | Owner | Status | Review |
|---|---|---|---|---|---|---|
| “4.9 · 12,000+ patients” | `/` | Social proof | Verifiable source, methodology, date | Owner | removed | Legal |
| Patient testimonials / “Real results” | `/` | Testimonial/outcome | Written authorization, provenance, typical-results context | Owner | removed from homepage | Legal |
| “Board-certified in-house doctors” | `/` | Credentials | Named roster, licenses, board verification, employment model | Clinical ops | removed | Clinical + legal |
| “Same-day reviews / answers” | `/` | Service level | Staffing model and measured SLA | Operations | removed | Clinical + operational |
| “Free discreet shipping” | `/` | Fulfilment | Pharmacy/shipping partner, geography, exclusions, cost policy | Operations | removed | Legal + operational |
| “Secure messaging” / “secure place” | `/account` | Privacy/security | Approved architecture, BAA vendors, security assessment | Security | rewritten as demo | Legal + security |
| Treatment prices in `services.ts` | `/care`, `/book` | Pricing | Owner-approved fee schedule, inclusions, expiration date | Owner | pending evidence | Legal + operational |
| Licensed clinician review | Public routes | Clinical governance | Operating model, licenses, state coverage | Clinical lead | rewritten as intended design | Clinical + legal |
| Virtual and in-person availability | Public routes | Availability | Locations, hours, state/licensure coverage | Operations | pending evidence | Clinical + operational |
| Legal/NPP/consent language | `/legal` | Legal/compliance | Entity-specific counsel approval, effective date | Legal | placeholder | Legal |
| “No insurance” / direct-pay operating model | Public and legal routes | Commercial model | Owner-approved payment and reimbursement policy | Owner | rewritten as intended model; legal template still pending | Legal + owner |
| Clinic hours and response timing | Footer, booking, patient states | Availability / service level | Approved hours, staffing, escalation and measured SLA | Operations | rewritten as pending approval | Clinical + operational |
| Prescriptions, payments, messages, referrals or records transmitted | Patient, booking, staff and visit routes | Transaction / clinical status | Production adapters, audit evidence, vendor contracts and validation | Product owner | rewritten as browser-local demonstration | Legal + clinical + security |
| “Our licensed clinicians…” | `/`, `/why-care-haus`, `/how-it-works` | Credentials / operating model | Current clinician roster, license and jurisdiction verification, approved collective description | Clinical lead | pending evidence; used as client-directed positioning | Clinical + legal |
| “Transparent cash-pay pricing” | `/`, public service routes | Commercial model | Approved fee schedule, inclusions, refund terms and effective date | Owner | pending evidence; no price guarantee added | Owner + legal |
| “Virtual & in-person options available” | `/` | Availability | Active location, jurisdiction and service-format matrix | Operations | qualified by pathway; in-person remains demo/provisional | Clinical + operational |
| “Usually the same day” | Client-supplied How It Works copy | Service level | Measured, staffed SLA by service and jurisdiction | Operations | not published; replaced with non-guaranteed review wording | Clinical + operational + legal |
| Medication shipped discreetly | Client-supplied How It Works copy | Fulfilment | Pharmacy partner, service eligibility, states, timing, costs and privacy controls | Operations | not published as universal claim | Clinical + legal + operational |
| Medication sent to a local pharmacy | Client-supplied How It Works copy | Fulfilment | Prescribing workflow, pharmacy routing and service eligibility | Operations | qualified as a future pathway-dependent possibility | Clinical + legal + operational |
| “Evidence-based care” | `/why-care-haus`, foundations | Clinical quality | Clinical governance process, evidence review standard and protocol ownership | Clinical lead | pending approval; retained as client-directed philosophy | Clinical + legal |
| Responsive communication | Foundations client copy | Service level | Supported channels, staffing, response standards and escalation policy | Operations | not published as a quantified promise | Operational + legal |
| Five public category names and mapped services | `/care/*` | Catalogue / availability | Approved treatment-and-pricing document and clinical category review | Owner | provisional catalogue mapping; no new services invented | Owner + clinical |

No removed claim may return to UI without an evidence link, named owner, and required approval.
