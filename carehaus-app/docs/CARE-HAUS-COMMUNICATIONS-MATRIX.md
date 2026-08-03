# Communications Matrix

No real communication is sent. Ordinary SMS/email must never contain symptom, diagnosis, medication, result, or other sensitive clinical content.

| Event | Trigger | Portal | Email/SMS eligibility | Consent | Failure/retry | Future adapter |
|---|---|---|---|---|---|---|
| Invite | Referral/account invite | Yes | Generic link only | Transactional rules | Expire/reissue | Cerbo/IdP |
| Booking confirmation | Appointment created | Yes | Date/time/location only if approved | SMS opt-in where required | Queue/retry/fallback | Cerbo + provider |
| Appointment/intake reminder | Configured deadline | Yes | Generic “action due” | Channel consent | Retry then portal flag | Cerbo/Twilio/email |
| Reschedule/cancel | Status change | Yes | Non-clinical summary | Channel consent | Retry/manual queue | Cerbo |
| Payment | Processor status | Yes | Receipt link, no care detail | Transactional | Reconcile/fail state | Processor |
| Clinical review/care plan/lab/follow-up | Cerbo status | Yes | “New secure update” only | Channel consent | Retry + staff task | Cerbo |
| Secure message | New portal message | Yes | Generic notification only | Channel consent | Retry | Cerbo/portal |
