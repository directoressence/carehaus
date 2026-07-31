# Care Haus Production Boundaries

The Architecture Gate preserves these boundaries. Its recommended minimum
orchestration schema is documented in
`architecture/CARE-HAUS-ORCHESTRATION-DATA-MODEL.md`; no architecture
recommendation authorizes Care Haus to become a parallel EMR.

The current app is suitable for marketing and controlled fictional-data demonstrations only.

Production patient/staff use requires:

- approved entity, services, jurisdictions, and clinical policies;
- BAA-covered hosting and vendors;
- server identity, MFA, session controls, and minimum-necessary authorization;
- authoritative record system and server-only Cerbo mediation;
- immutable access/action audit;
- encryption, key management, retention, backup, and disaster recovery;
- approved payments, messaging, video, prescribing, pharmacy, lab, and AI contracts/workflows;
- clinical/legal copy approval;
- accessibility, security, privacy, penetration, and operational testing;
- incident response, support, training, reconciliation, and rollback.

Never infer production readiness from a successful static build or polished screen. No real healthcare service is connected in this phase.
