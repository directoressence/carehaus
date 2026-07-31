# Cerbo Capability Questionnaire

Answer each item as **supported**, **partially supported**, **unsupported**, or
**requires tenant configuration**, and cite current documentation.

## Patients and identity

1. Which fields may search patients, and are exact versus fuzzy semantics
   documented?
2. Does create support a client external identifier or idempotency key?
3. What duplicate detection runs before or during create?
4. How are ambiguous matches, merges, archived patients, and changed email/phone
   represented?
5. Which patient fields can be updated, and is amendment history available?
6. Are portal invite, login, MFA, federation, recovery, session revocation, and
   device/session visibility supported?
7. Is passing portal credentials through a third-party application approved?
   If not, what federation/delegation mechanism is supported?

## Appointments

8. How is availability queried by location, provider/type, service, time zone,
   and duration?
9. Is a slot atomically reserved? What prevents concurrent double booking?
10. What external/idempotency reference can Care Haus supply?
11. What are create, reschedule, cancel, provider-cancel, and no-show semantics?
12. Which appointment changes trigger native notifications?
13. What status and timestamp is authoritative after a timeout?

## Intake, tasks, and documents

14. How are intake/questionnaire definitions versioned and responses stored?
15. Can Care Haus submit patient answers without duplicating chart data?
16. Which task operations exist, and how are provider assignment, completion,
    reassignment, priority, and attribution represented?
17. What document types, size limits, malware controls, visibility, portal queue,
    amendment, retention, and download authorization exist?

## Clinical and financial capabilities

18. Which prescription reads/writes are API-supported, and which must occur in
    Cerbo UI/certified prescribing workflow?
19. How are refill requests, decline, discontinue, and clinician attribution
    represented?
20. Are invoices read-only or writable? How do external payments reconcile?
21. Which secure-message operations exist, and how are threads, attachments,
    read state, notifications, and staff attribution handled?
22. Which laboratory orders/results are exposed? Which partners and test
    environments are supported?

## Webhooks, delta, and reliability

23. Which events are available per resource?
24. Are source IPs stable and can a secret authorization header be configured?
25. What is the timeout, ordering, duplication, retry, and payload-size behavior?
26. Which webhook payloads include PHI and which omit full object state?
27. Which resources support delta, what is its retention window, and how are
    cursor, ordering, deletion, and pagination represented?
28. What endpoint-specific limits, concurrency rules, and backoff headers exist?
29. Does any write support idempotency? If not, what external-reference lookup
    is recommended before retry?
30. What audit export shows API actor, action, patient, time, and result?

## Isolation and operations

31. Is sandbox physically/logically isolated from production?
32. Can sandbox send real email, SMS, fax, pharmacy, lab, or portal messages?
33. How are all outbound effects disabled or sinked?
34. How are credentials rotated and immediately revoked?
35. How is sandbox reset, and what data persists across reset?
36. What changes require Cerbo support, and what is the escalation SLA?
