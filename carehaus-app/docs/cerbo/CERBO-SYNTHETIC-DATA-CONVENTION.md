# Cerbo Synthetic Data Convention

## Purpose

Make sandbox records unmistakably synthetic and prevent communication or
operational crossover. Cerbo must approve this convention before use.

## Proposed markers

- Family name prefix: `ZZZ-CAREHAUS-TEST-`
- Given names: scenario roles such as `PATIENT-LINK-AMBIGUOUS`
- External test case ID: `CH-STG-<case>-<random>`
- Email: reserved non-deliverable domain controlled/approved for testing, never
  a plausible real address
- Phone: vendor-approved non-dialable test values
- Address: explicit `SYNTHETIC TEST RECORD — NOT A REAL PATIENT`
- Environment marker: `carehaus-staging`
- Notes/banner where supported: `SYNTHETIC — NO CLINICAL USE`

Do not encode real staff, patient, medical, or credential data. Do not rely on
name prefix as the only safety control.

## Required controls

1. Sandbox tenant only; tenant ID is validated at startup and each worker.
2. Outbound SMS, email, fax, pharmacy, lab, and payment effects are disabled or
   routed to approved sinks.
3. Fixture factory rejects non-reserved contact data.
4. Test jobs require environment marker and approved fixture ID.
5. Unknown production-like identifiers quarantine the event and alert security.
6. Seed manifest records expected IDs and cleanup ownership.
7. Reset requires confirmation of sandbox tenant ID, never a broad wildcard.
8. Synthetic records are retained only for the approved test period.

## Scenarios

Include unique patient, duplicate email, ambiguous name/DOB, archived patient,
changed contact, referral invite, appointment collision, missing provider link,
webhook duplicate/out-of-order/loss, Cerbo timeout, and failed write.

## Approval

Cerbo, security, clinical operations, and the owner must approve contact
values, banners, cleanup, and outbound suppression before seeding.
