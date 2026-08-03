# Care Haus ↔ Cerbo Integration Boundary

**Status:** Unconnected adapter hypothesis; pending Cerbo sandbox validation

Cerbo is expected to remain the clinical system of record while Care Haus owns
the branded acquisition and workflow-orchestration experience. The current
`src/lib/cerbo.ts` is a server-oriented placeholder. It makes no calls without
credentials and must not be treated as proof of an endpoint, payload, tenant
feature, idempotency behavior, or commercial entitlement.

## Non-negotiable boundary

- Cerbo credentials are server-only and never use `NEXT_PUBLIC_*`.
- The browser never calls Cerbo directly.
- Care Haus does not become a parallel EMR.
- No browser-local demo record is migrated.
- No production or real patient record is used for validation.
- Unsupported clinical work remains inside Cerbo rather than being imitated.

## Evidence status

Cerbo's public documentation describes proprietary REST resources including
patients, appointments, patient portal operations, prescriptions, invoices,
tasks, laboratory definitions/records, webhooks, and delta retrieval. Public
documentation is not tenant validation. Repository method and endpoint names
may be wrong, unavailable, read-only, feature-gated, or commercially restricted.

The authoritative Architecture Gate artifacts are:

- `cerbo/CERBO-ENDPOINT-VALIDATION-MATRIX.md`
- `cerbo/CERBO-CAPABILITY-QUESTIONNAIRE.md`
- `cerbo/CERBO-SANDBOX-ACCESS-REQUEST.md`
- `cerbo/CERBO-INTEGRATION-TEST-PLAN.md`
- `architecture/ADR-007-cerbo-system-of-record-boundary.md`
- `architecture/ADR-008-cerbo-sync-and-reconciliation.md`
- `architecture/CARE-HAUS-WEBHOOK-AND-RECONCILIATION-DESIGN.md`

## Capability summary

| Area | Current status |
|---|---|
| Patient search/create/update | Publicly documented in some form; exact match, duplicate, merge, field, and idempotency semantics unverified |
| Portal invitation/credential validation | Publicly documented; federation and security suitability unverified |
| Appointment CRUD/availability | Publicly documented; reservation, collision, notification, and unknown-outcome behavior unverified |
| Questionnaires/tasks/documents | Partially documented; tenant permissions and workflow semantics unverified |
| Prescriptions/refills | Partially documented; prescribing authority and supported writes require Cerbo and clinical confirmation |
| Invoices | Read capabilities documented; payment/ledger ownership unresolved |
| Secure messaging | Required Care Haus behavior unverified |
| Laboratory | Some capabilities documented; partner/order/result ownership unverified |
| Webhooks/delta | Publicly documented with known delivery limitations; tenant events, payloads, and retention unverified |
| Staff/provider identity | Required directory and federation behavior unverified |
| Audit export | Required detail/retention unverified |
| Native idempotency | Not established from current public evidence |

## Webhook constraint

Cerbo publicly states that webhook payloads can contain PHI, may use configured
authorization headers, do not include a Cerbo-generated unique sending hash,
are not retransmitted after non-200 responses, and may be abbreviated. The
proposed design therefore uses durable receipt, immediate acknowledgement,
deduplication, authoritative follow-up GET, and scheduled delta reconciliation.

## Next authorized step

After owner/security approval of the Architecture Gate, send the reviewed
sandbox request, obtain secure sandbox access, validate read-only capabilities
first, and then perform one specifically approved reversible/test-safe write
with synthetic records. Do not implement from this document alone.
