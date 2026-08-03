# Client Workflow Reconciliation

Prepared before workflow implementation. Risk: L/M/H. “Integration” includes Cerbo or another approved vendor.

| Requirement | Current coverage | Status | Safe now? | Integration / approvals / decision | Phase / dependencies | Risk |
|---|---|---|---|---|---|---|
| Browse services | `/care`, `services.ts` | Existing but needs revision | Yes | Prices/availability need owner + operational approval | Foundation; claims register | M |
| Guided needs assessment | `/start` | Existing but needs revision | Yes | Branches need clinical approval; no new triage | Typed assessment | H |
| Multiple recommendations | `/start` | Missing but safe to prototype | Yes | Catalogue only | Assessment model | M |
| Telehealth/in-person selection | `/book` | Existing but needs revision | Yes | Location/licensure approval | Service pathways + locations | H |
| Asynchronous care | Not distinct | Missing but safe to prototype | UI/state only | Cerbo/payment/clinical policy | Pathway model | H |
| Synchronous telehealth | `/book`, `/visit`, `/telehealth` | Existing as simulation only | Yes | Approved video + Cerbo calendar | Unify demo | H |
| In-person care | `/book` | Existing as simulation only | Yes | Location/hours/availability | Location model | H |
| Progressive intake | Booking/profile fields | Existing but needs revision | Yes | Service forms need clinical approval | Typed schema/tasks | H |
| Cart/checkout | Invoice demo | Missing but safe to prototype | State only | Processor/commercial/refund decisions | Payment adapter | H |
| Identity/portal | `/login`, `/account` | Existing as simulation only | Yes | Cerbo auth/vendor decision | Transitional demo identity | H |
| Scheduling | Browser calendar | Existing as simulation only | Yes | Cerbo calendar | Adapter state | H |
| Referral journey | `/refer`, staff referrals | Existing as simulation only | Yes | Secure invite/auth + Cerbo | Referral pathway | H |
| Communications | Canned browser messages | Existing as simulation only | Models only | Cerbo/Twilio/email + consent | Event matrix | H |
| Clinical encounter in EMR | Staff/video demo | Contradictory | Boundary/docs only | Cerbo owns clinical record | Architecture | H |
| Follow-up/care plan | Portal has fragments | Existing but needs revision | Yes with seeded demo | Cerbo status/documents | Portal follow-up | M |
| Home testing | None | Blocked by external integration | Typed states only | Lab partner, clinical/legal/commercial | Research boundary | H |
| Multi-location | Hardcoded LA references | Existing but needs revision | Yes | Owner location facts | Location model | M |
| Acquisition attribution | Staff marketing aggregates | Existing as simulation only | Privacy-safe model only | Analytics consent/vendor | Separate attribution | H |

No row authorizes real payment, EMR writes, communications, lab ordering, prescribing, fulfilment, or medical advice.
