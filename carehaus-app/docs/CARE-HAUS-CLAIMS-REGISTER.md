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

No removed claim may return to UI without an evidence link, named owner, and required approval.
