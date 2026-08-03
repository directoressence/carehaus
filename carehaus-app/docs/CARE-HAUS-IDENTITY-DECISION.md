# Identity Decision

| Model | Strength | Risk |
|---|---|---|
| Care Haus auth linked to Cerbo | Best branded continuity and orchestration | Duplicate/linking/security complexity |
| Cerbo owns auth | One clinical identity/system | UX and embedding/vendor constraints |
| Transitional demo identity → Cerbo migration | Safe for current fictional demo | Must never be mistaken for migration-ready auth |
| Separate marketing and clinical accounts | Simple organizationally | Confusing and duplicate-patient prone |

Recommendation: **Care Haus-owned authentication linked to one Cerbo patient identity**, subject to Cerbo capability, BAA, security, and owner confirmation. Use server-side identity matching, verified email/phone, invite/link tokens, duplicate-resolution tooling, and staff-assisted recovery.

Current demo remains browser-local and visibly separate. Anonymous browsing/assessment is allowed; identity is created at booking/checkout or accepted referral; existing patients sign in; referral invites prefill only authorized non-clinical context. No permanent second portal is created.
