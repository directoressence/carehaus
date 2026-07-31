# Care Haus Site Design Feedback Implementation

## Source and baseline

- Authoritative client file: `/Users/directoressence/Downloads/Site design.pdf`
- Reviewed visually and by extracted text: all four pages, including the
  annotated homepage on page 3 and continuation notes on page 4.
- Starting branch: `feat/care-haus-foundation-strengthening`
- Starting SHA: `f127025798950a51e68c24996ad5deebad2b364b`
- Canonical application: `carehaus-app/`
- Baseline screenshots:
  - `audit-evidence/site-design-before-home-desktop.png`
  - `audit-evidence/site-design-before-home-mobile.png`

The existing patient, staff, assessment, pathway, demo-governance, and
browser-local clinical-data-shaped engine remain in scope for regression
protection, not redesign.

## Requirement mapping

Status values used before implementation: `specified`, `specified with claim
qualification`, or `open decision`.

| Client requirement | Current route/component/copy | Required implementation | Specification status | Approval or dependency |
|---|---|---|---|---|
| Reposition as comprehensive modern women’s healthcare across the lifespan | `/`, `page.tsx`; current hero and imagery lean aesthetic/treatment-first | Rebuild public hierarchy around breadth, life stages, clinical listening and inclusive care | Specified | None for positioning |
| Retain warmth, whitespace and restrained palette | Global tokens and public cards already use cream, ink, clay and olive | Preserve palette while reducing beauty-store cues | Specified | None |
| Replace beauty-forward hero image | `/`, `page.tsx`, `care-people_aesthetic.jpg` | Use a local, licensed, non-AI stock image of collaborative patient-clinician conversation; responsive crop and source record | Specified | Client image approval remains open |
| Use licensed clinicians/providers | Public copy, `llms.txt`; some legacy doctor claims | Replace generic physician-only language while retaining legitimate staff/referral roles | Specified | Licensure/operating model still requires clinical/legal verification |
| Replace transactional CTAs | `/`, `/care`, cards and footer use treatment/start language | Prefer Explore services, Find your care and Get care; retain Book Now by instruction | Specified | None |
| Use transparent cash-pay pricing | Public hero, care and legal copy | Make transparent cash-pay pricing the trust message; do not lead with insurance exclusion | Specified with claim qualification | Owner approval of fee schedule |
| Primary navigation order | `Nav.tsx`: Treatments, Pricing, How it works, For physicians | Services, How it works, Why Care Haus, Log in, Book Now | Specified | None |
| Accessible Services dropdown | No category dropdown | Keyboard/touch/click dropdown with five category destinations, Escape handling and mobile equivalent | Specified | None |
| Five service categories | `services.ts`: four legacy categories | Add typed public-category model and map only existing services | Specified | Category names finality remains open |
| Category pages with treatments and pricing | `/care` only | Add five functioning category destinations derived from catalogue; honest empty/pending states | Specified with claim qualification | Separate treatments/pricing document not supplied; pricing approval open |
| Hero eyebrow | Current “Virtual & in person · Direct-pay model” | “Welcome to Care Haus” | Specified | None |
| Hero headline | “Care for what actually matters.” | “Care for every phase, stage, and change” | Specified | None |
| Hero supporting statement | Current direct-pay treatment statement | Use exact client licensed-clinician statement | Specified | Licensed-clinician claim requires operational verification |
| Hero CTA destinations | Plan a visit / See what we treat | Explore services → service categories; How it works → dedicated destination | Specified | None |
| Assessment link | Existing `/start` link | Preserve with exact client direction and existing assessment | Specified | None |
| Three trust points | Clear pricing; pathway and clinician variants | Personalized private clinical care; transparent cash-pay pricing; virtual/in-person options available | Specified with claim qualification | In-person availability requires operational approval |
| Homepage section order | Current product, pricing, reviews/clinician and FAQ mix | Hero → Services → assessment → How It Works → Why → Foundations → health-topics band → restrained trust/clinician → FAQ → final CTA → footer | Specified | None |
| How It Works destination | Homepage `#how` only | Add `/how-it-works` plus concise homepage section | Specified with claim qualification | Same-day, in-person, shipping and pharmacy claims remain open |
| Three care steps | Current generic browse/book/visit | Choose your care; Clinician Review; Treatment, with pathway-aware provisional wording | Specified with claim qualification | Clinical/operational approval for exact promises |
| Why Care Haus destination | No dedicated page | Add `/why-care-haus` and homepage narrative preserving supplied meaning | Specified | “Evidence-based” governance claim requires clinical review |
| Four Foundations of Care | Not present | Implement four accessible disclosure cards; no invented fifth | Specified | None |
| Empty fifth foundation | PDF has blank item 5 | Do not render; add client question | Open decision | Client |
| Full-width health-topics band | Not present | Add direct topics and non-judgmental statement after foundations | Specified | Copy should receive clinical/legal review but is not a treatment claim |
| Keep Log in | `/login`, browser-local demo account | Retain and clarify returning-patient/demo boundary | Specified | Future Cerbo authentication decision |
| Keep Book Now | `/book` currently service/calendar oriented | Route to catalogue/pathway entry rather than universal calendar; preserve service context | Specified | Per-service pathway policy |
| Search bar question | No public search | Do not add non-functional search; recommend category navigation plus assessment at current content volume | Open decision | Client |
| Avenir Next | Not supplied; Inter and Fraunces active | Do not acquire commercial font; retain licensed current system and document requirement for supplied web license/files | Open decision | Client/designer font license |
| Line drawings and trust markers | Custom `icons.tsx`, generic checks in hero | Preserve coherent line style; replace checks with restrained branded markers | Specified | None |
| Life-stage and age diversity | Existing images skew young/aesthetic | Use fewer intentional images; create photography direction and future shot list | Specified | Final image approvals |
| No beauty-first public hierarchy | Beauty imagery and product photography prominent on `/` | Remove active beauty hero/product merchandising hierarchy; retain beauty as one service category | Specified | None |
| Preserve product engine | Shared services, assessment, pathways, booking, patient/staff systems | Extend typed catalogue without duplicating service data; add regression tests | Specified | None |
| No live integrations or production claims | Demo notices and adapters exist | Preserve all boundaries and avoid real Cerbo/payment/auth/messaging/lab work | Specified | None |

## Current homepage section disposition

| Current section | Decision | Direction |
|---|---|---|
| Header | Rewrite | Client navigation and category dropdown |
| Hero | Rewrite | Exact client hierarchy and licensed editorial image |
| Service/category grid | Rewrite and move up | Five client categories before individual treatments |
| Guided assessment prompt | Keep and strengthen | Place immediately after categories |
| How it works | Rewrite | Client three-step model with truthful qualifiers |
| Direct-pay pricing block | Consolidate | Pricing belongs in service/category context, not retail merchandising |
| Clinician narrative | Rewrite and retain later | Licensed clinicians and operating-model qualification |
| Product/apothecary merchandising | Remove from homepage | Conflicts with comprehensive practice positioning |
| Testimonials/social proof | Remove from active homepage | Unverified and not needed for client hierarchy |
| FAQ | Rewrite/retain | Support breadth, pathways, demo and pricing clarity |
| Final CTA | Rewrite | Explore services / find the right care |
| Footer | Rewrite | Five categories and new destinations |

## Claims requiring provisional visible wording

- “Usually the same day” is not approved and will not appear as a guarantee.
- In-person care is represented only through configured service/pathway states;
  current availability remains provisional.
- Medication shipping and local-pharmacy pickup are pathway possibilities, not
  universal promises.
- Published prices remain demonstration catalogue values pending owner approval.
- “Licensed clinicians” describes the intended operating model pending verified
  roster, licenses and jurisdiction coverage.
- “Evidence-based care” remains a positioning statement requiring clinical
  governance and claims review before production.

## Open client questions

1. Is a fifth Foundation of Care intended, and if so what is its approved copy?
2. Are Avenir Next webfont files and appropriate web-delivery rights available?
3. Is public search required after category navigation and assessment are tested?
4. Which temporary stock hero image receives final client approval?
5. Is “usually the same day” approved and operationally supported?
6. Is in-person care currently available or only planned?
7. Which services support medication shipping?
8. Which services support local-pharmacy pickup?
9. Are the five category names final?
10. Has the separate treatment and pricing document been supplied?
11. Which catalogue prices are approved for public display?
12. Which locations may be publicly referenced?

## Search recommendation

Do not add search in this pass. With five categories and a twelve-service
catalogue, an accessible Services menu plus guided assessment provides clearer
and safer discovery. A service-only search becomes useful when the catalogue,
locations, synonyms and content volume grow. Public search must never include
portal, staff or clinical content.

## Implementation outcome

All specified, non-integration requirements above are implemented in the
canonical application. The five category routes, homepage hierarchy, exact hero
copy, accessible service navigation, four foundations, health-topics band,
licensed-clinician language, How It Works and Why Care Haus destinations all
derive from or preserve the existing product engine.

The active hero photograph is Pexels photograph 4266930, “A woman talking to
her doctor,” by Cedric Fauntleroy:

- Source page:
  `https://www.pexels.com/photo/a-woman-talking-to-her-doctor-4266930/`
- Pexels status: free to use under the Pexels license.
- Local master derivative:
  `public/img/care-haus-clinician-consultation.jpg` (1200 × 1800).
- Responsive derivatives:
  `care-haus-clinician-consultation-1200.jpg` (800 × 1200) and
  `care-haus-clinician-consultation-800.jpg` (533 × 800).
- Approval state: licensed temporary placeholder; client visual approval or
  commissioned Care Haus photography remains open.

The first downloaded stock candidate was not shipped: local rendering revealed
visible aesthetic-treatment equipment, so it was rejected as inconsistent with
the client’s repositioning.

## Verification

- Machine-readable evidence:
  `audit-evidence/site-design-feedback-verification.json`.
- Local screenshots:
  `audit-evidence/site-design-screenshots/`.
- Rendered DOM text evidence:
  `audit-evidence/site-design-dom/`.
- Before screenshots:
  `audit-evidence/site-design-before-home-desktop.png` and
  `audit-evidence/site-design-before-home-mobile.png`.
- After screenshots:
  `audit-evidence/site-design-after-home-desktop.png`,
  `audit-evidence/site-design-after-home-mobile.png`, and the viewport-accurate
  Chrome DevTools Protocol captures in the screenshot directory.

The verification audit covers 390, 430, 834, 1280, and 1440 pixel layouts,
dropdown and mobile navigation states, all five category destinations, public
content routes, 404, patient smoke, and staff smoke. Final counts and preview
evidence are recorded after the release-candidate gate.

## Netlify release-candidate evidence

One direct, non-production Netlify draft was created after all local gates:

`https://6a6be94710552dce7356c5bd--carehaus-live-25346.netlify.app`

The same 27-case Chrome audit passed against that draft with zero overflow,
browser-problem, approved-logo, or requirement failures. Preview evidence is in
`audit-evidence/site-design-feedback-preview-verification.json` and the
`preview-*` screenshot/DOM files. No GitHub push, production promotion, or
custom-domain change occurred.
