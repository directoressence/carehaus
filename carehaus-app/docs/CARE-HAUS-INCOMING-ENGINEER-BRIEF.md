# Care Haus Incoming Engineer Brief

You are receiving a tested Care Haus release candidate, not a greenfield
redesign. Preserve the existing public website, guided assessment, service
recommendations, pathway/intake/booking experience, patient portal, staff
operating system, approved Care Haus identity, and shared engine wherever
possible.

The canonical application is `carehaus-app/`. Do not build or deploy the
root-level prototype.

The current engine is a deliberate behavioral model, but its identity,
persistence, authorization, audit, payments, communications, clinical records,
Cerbo, video, and lab behavior are browser-local or adapter placeholders.
Validate assumptions against current vendor documentation and sandbox evidence;
do not blindly trust placeholder shapes.

Start with:

1. a reproducible staging environment;
2. production-grade identity and server-enforced authorization;
3. a secure server-side data and integration boundary; and
4. a Cerbo sandbox using synthetic test patients only.

Before implementation, review the local Architecture Gate under
`docs/architecture/`, `docs/security/`, and `docs/cerbo/`, plus
`CARE-HAUS-OWNER-ARCHITECTURE-DECISIONS.md`. All ADRs remain proposed or
pending until their named evidence and approvals exist.

Return an architecture proposal before major production implementation. Replace
unsafe boundaries behind stable product interfaces instead of replacing the
product with disconnected forms or vendor screens.

Do not enter real patient data until the production boundaries, contracts, and
reviews are complete. Do not independently decide clinical, legal, privacy,
commercial, payment, cancellation, prescribing, location, service, or
fulfilment policy. Use `CARE-HAUS-CLIENT-DECISION-REGISTER.md` and
`CARE-HAUS-CLAIMS-REGISTER.md`; surface gaps to the named owner.

Do not promote production or attach a domain without explicit owner approval.

## Expected first response

Provide:

1. understanding of the current system and canonical root;
2. discrepancies found between code, documentation, preview, and vendor facts;
3. proposed production architecture and trust boundaries;
4. Cerbo assumptions requiring documentation or sandbox proof;
5. patient and staff identity proposal;
6. authoritative and orchestration data-model proposal;
7. security dependencies and threat-model priorities;
8. compliance, privacy, legal, clinical, and operational dependencies;
9. staged implementation plan with rollback and testing;
10. access required now versus later;
11. decisions required, with owners and deadlines;
12. estimated technical and operational risks; and
13. definition and acceptance criteria for the first staging milestone.
