# Canonical Patient Journey

## Architecture

Anonymous arrival → browse or assessment → recommendation → service/pathway selection → minimum acquisition details → demo checkout/booking → identity link → progressive intake → scheduling/review → Cerbo-owned encounter → Care Haus follow-up view.

The website owns discovery and orchestration. Cerbo is expected to become the clinical system of record at identity matching, medical intake submission, appointment creation, encounter documentation, prescribing, and results. Exact hand-off depends on vendor confirmation.

| Stage | Goal / required data | Optional / actions | State and output | Failure/return | Mobile/a11y/demo | Future destination |
|---|---|---|---|---|---|---|
| Arrival | Understand offer; acquisition channel only | Browse/assessment/referral | Anonymous session + non-clinical attribution | Preserve landing context | Fast, zoomable, landmarks; “demo” | Analytics without symptoms |
| Browse | Compare approved catalogue | Filter and choose format | Service slug | Unavailable state | Cards become list; keyboard links | Care Haus catalogue |
| Assessment | Navigate, not diagnose | Back/restart | Answer IDs, recommendation slugs | Contact/unable state | ≤6 questions, native controls | No raw answers to marketing |
| Recommendation | Understand why shown | Compare/browse | Selected service/pathway | Return preserves answers | Non-exploitative language | Care Haus journey draft |
| Conversion | Give name/contact only when needed | Save/continue | Demo identity candidate | Email conflict/link flow | One-hand form, labels | Identity provider/Cerbo match |
| Checkout/booking | Reserve intended pathway | Edit/remove | Payment/slot demo state | Failure/expiry/cancel | Explicit simulation | Processor + Cerbo appointment |
| Basic intake | Reuse meds/allergies/conditions/pharmacy | Additional note | Versioned profile draft | Save/resume | Explain sensitive asks | Cerbo patient chart |
| Service intake | Answer only approved service schema | Review/amend | Versioned intake task | Missing/clinician-requested | Progress/errors | Cerbo questionnaire/form |
| Clinical review | Know what is pending | Contact team | Provider task/status | Unsuitable/declined | No response-time claim | Cerbo task/encounter |
| Encounter | Join/attend | Device fallback | Status only in Care Haus | Cancel/provider issue | Permission guidance | Cerbo + approved video |
| Follow-up | Know happened/next/due/waiting | Message/rebook | Care-plan/status projection | Missing plan/escalation | Task-first layout | Cerbo source; minimal mirror |
| Repeat care | Reuse verified profile | New assessment | New journey linked to patient | Stale data confirmation | Avoid duplicate questions | Cerbo + Care Haus orchestration |

Abandonment uses browser-local draft only in the demo. Production save/resume requires authenticated server storage and retention/consent policy.
