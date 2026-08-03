# Care Haus Demo Safety

`src/lib/demo.ts` is the single source of truth for demo mode and contextual warning copy. `DemoNotice` is the only standard status treatment.

Rules:

1. Use fictional details only.
2. Never paste real patient, referral, clinician, payment, prescription, or document data.
3. Every transmission-looking action must say it stays in the browser.
4. Staff role controls demonstrate intended policy; they do not enforce authorization.
5. AI is deterministic and cannot diagnose, prescribe, or save autonomously.
6. Payment never collects a card.
7. Messaging/referrals are never transmitted.
8. Prescriptions/refills are never sent.
9. Browser data can be edited or cleared and is not a medical record.
10. Production mode must not be enabled merely by changing a client flag; production requires an approved backend and launch gate.

Context notices exist for auth, booking, messaging, video, payment, prescription, clinical records, staff permissions, referrals, and documents.
