# Care Haus Data Flows

**Status:** Proposed architecture; no components provisioned
**Rule:** no production flow stores clinical data or credentials in browser
storage. `CHDB` stores minimal orchestration state; Cerbo owns confirmed
clinical records. `Audit/Obs` receives redacted metadata, never ordinary
payload bodies.

## Trust boundaries

```mermaid
flowchart LR
  subgraph U["Untrusted user device"]
    B[Browser]
  end
  subgraph E["Presentation boundary"]
    N[Next.js application]
  end
  subgraph S["Care Haus protected server boundary"]
    A[BFF / API]
    D[(Care Haus PostgreSQL)]
    Q[[Durable queue]]
    W[Worker]
    O[(Audit / monitoring)]
  end
  subgraph I["External identity boundary"]
    ID[Identity provider]
  end
  subgraph C["Cerbo sandbox / clinical boundary"]
    CB[Cerbo API / webhook]
  end
  B --> N --> A
  A <--> ID
  A <--> D
  A --> Q --> W
  W <--> CB
  A --> O
  W --> O
```

Sensitive data crosses only TLS connections into approved, authenticated
boundaries. Idempotency is enforced at BFF/outbox and worker/external-write
points. Audit occurs on authentication, authorization, linking, write intent,
external outcome, and manual resolution.

## 1. Anonymous visitor and assessment

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js
  participant A as BFF/API
  participant I as IdP
  participant D as CHDB
  participant Q as Queue
  participant W as Worker
  participant C as Cerbo
  participant O as Audit/Obs
  B->>N: Load public service/assessment UI
  N-->>B: Static catalogue + non-diagnostic rules
  B->>A: Optional save using opaque continuation ID
  A->>D: Store minimal workflow state, no account/clinical chart
  A->>O: Redacted assessment lifecycle metric
  Note over I,C: No identity, queue, worker, or Cerbo call
```

Failure returns an anonymous restart/resume choice. Marketing attribution must
not contain symptom answers.

## 2. New patient account creation

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js
  participant A as BFF/API
  participant I as IdP
  participant D as CHDB
  participant Q as Queue
  participant W as Worker
  participant C as Cerbo
  participant O as Audit/Obs
  B->>N: Choose account creation
  N->>A: Start state-bound OIDC flow
  A->>I: Authorization + PKCE
  I-->>A: Verified identity callback
  A->>D: Create subject + external identity link
  A->>O: Identity creation audit
  A-->>B: HttpOnly session
  Note over Q,C: Cerbo creation is a separate approved/idempotent workflow
```

## 3. Existing patient account linking

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js
  participant A as BFF/API
  participant I as IdP
  participant D as CHDB
  participant Q as Queue
  participant W as Worker
  participant C as Cerbo
  participant O as Audit/Obs
  B->>N: Authenticate and request link
  N->>A: Verified session + approved matching inputs
  A->>D: Create pending link operation/idempotency key
  A->>Q: Enqueue match
  Q->>W: Claim once
  W->>C: Scoped patient search
  C-->>W: zero/one/multiple candidates
  W->>D: Link one or mark needs_review
  W->>O: Link decision audit
  A->>I: Step-up when policy requires
  Note over B,O: Ambiguous matches disclose no candidate data and stop
```

## 4. Referral-originated patient

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js
  participant A as BFF/API
  participant I as IdP
  participant D as CHDB
  participant Q as Queue
  participant W as Worker
  participant C as Cerbo
  participant O as Audit/Obs
  C-->>A: Referral event/approved lookup signal
  A->>D: Durable inbox + pending referral
  A->>Q: Normalize referral
  Q->>W: Resolve synthetic patient/referral
  W->>D: Store minimal referral workflow reference
  W->>O: Attribution and mapping audit
  B->>N: Open single-use invite
  N->>A: Redeem, verify, authenticate
  A->>I: Account creation/link
  A->>D: Bind invite to subject once
```

## 5. Appointment booking

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js
  participant A as BFF/API
  participant I as IdP
  participant D as CHDB
  participant Q as Queue
  participant W as Worker
  participant C as Cerbo
  participant O as Audit/Obs
  B->>N: Select service/format/time
  N->>A: Authenticated booking intent
  A->>I: Validate session/step-up if needed
  A->>D: Commit workflow + outbox + idempotency key
  A->>Q: Publish operation
  Q->>W: Claim with lease
  W->>C: Recheck availability and create appointment
  C-->>W: Result or ambiguous timeout
  W->>C: Follow-up GET when needed
  W->>D: Confirm or needs_review
  W->>O: Safe outcome and latency
```

## 6. Progressive intake

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js
  participant A as BFF/API
  participant I as IdP
  participant D as CHDB
  participant Q as Queue
  participant W as Worker
  participant C as Cerbo
  participant O as Audit/Obs
  B->>N: Complete versioned intake step
  N->>A: Authenticated schema/version submission
  A->>I: Validate session
  A->>D: Minimal draft/task status; encrypt approved sensitive fields
  A->>O: Intake lifecycle audit without answers
  A->>Q: Approved final submission operation
  Q->>W: Claim once
  W->>C: Submit to confirmed questionnaire/document endpoint
  W->>D: Record Cerbo reference/status; purge transient duplicate per policy
```

## 7. Cerbo patient synchronization

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js
  participant A as BFF/API
  participant I as IdP
  participant D as CHDB
  participant Q as Queue
  participant W as Worker
  participant C as Cerbo
  participant O as Audit/Obs
  B->>N: Approved demographic update
  N->>A: Session + input
  A->>I: Authorize subject
  A->>D: Outbox operation
  A->>Q: Publish
  Q->>W: Claim/idempotency check
  W->>C: Search/update synthetic patient
  C-->>W: Response
  W->>C: Authoritative GET
  W->>D: Update link/sync metadata
  W->>O: Actor, purpose, result
```

## 8. Cerbo appointment synchronization

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js
  participant A as BFF/API
  participant I as IdP
  participant D as CHDB
  participant Q as Queue
  participant W as Worker
  participant C as Cerbo
  participant O as Audit/Obs
  C-->>A: Appointment webhook notification
  A->>D: Durable inbox/fingerprint
  A-->>C: 200 after receipt
  A->>Q: Publish event
  Q->>W: Claim
  W->>C: GET authoritative appointment
  W->>D: Update sync record/workflow state
  W->>O: Drift/status audit
  B->>N: View status
  N->>A: Authorized read
  A->>I: Validate session
  A-->>B: Minimal projection
```

## 9. Webhook receipt

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js
  participant A as BFF/API
  participant I as IdP
  participant D as CHDB
  participant Q as Queue
  participant W as Worker
  participant C as Cerbo
  participant O as Audit/Obs
  C->>A: HTTPS event + secret header
  A->>A: IP/header/size/schema/environment checks
  A->>D: Encrypted inbox envelope + fingerprint
  A-->>C: Immediate 200 after durable receipt
  A->>Q: Publish normalized reference
  Q->>W: Worker claim
  W->>C: Follow-up GET
  W->>D: Apply idempotently
  A->>O: Safe accept/reject metric
  Note over B,I: Browser, Next.js, and IdP never receive webhook payload
```

## 10. Delta reconciliation

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js
  participant A as BFF/API
  participant I as IdP
  participant D as CHDB
  participant Q as Queue
  participant W as Worker
  participant C as Cerbo
  participant O as Audit/Obs
  A->>Q: Scheduled environment/resource job
  Q->>W: Claim checkpoint
  W->>D: Read cursor/lease
  W->>C: Delta request with cursor/window
  C-->>W: Page of changed references
  W->>C: Authoritative GETs
  W->>D: Idempotent updates + next checkpoint
  W->>O: Lag/drift/failure metrics
  Note over B,I: No user-facing or identity call; operator UI is separately authorized
```

## 11. Staff login and authorization

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js
  participant A as BFF/API
  participant I as IdP
  participant D as CHDB
  participant Q as Queue
  participant W as Worker
  participant C as Cerbo
  participant O as Audit/Obs
  B->>N: Staff sign-in
  N->>A: OIDC state/PKCE start
  A->>I: Workforce auth + MFA
  I-->>A: Verified subject/groups
  A->>D: Resolve active workforce role/provider link
  A->>O: Login/authorization audit
  A-->>B: Short HttpOnly session
  B->>N: Request workspace action
  N->>A: Action
  A->>D: Server RBAC/record/purpose decision
  Note over Q,C: External work occurs only after allowed action creates outbox
```

## 12. Clinician task workflow

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js
  participant A as BFF/API
  participant I as IdP
  participant D as CHDB
  participant Q as Queue
  participant W as Worker
  participant C as Cerbo
  participant O as Audit/Obs
  B->>N: Clinician opens/acts on task
  N->>A: Session + task/action
  A->>I: Validate active session/MFA state
  A->>D: RBAC, patient/provider link, outbox
  A->>Q: Approved task operation
  Q->>W: Claim
  W->>C: Confirmed task endpoint
  C-->>W: Result
  W->>D: Store reference/status
  W->>O: Clinician attribution/outcome
```

## 13. Patient portal read

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js
  participant A as BFF/API
  participant I as IdP
  participant D as CHDB
  participant Q as Queue
  participant W as Worker
  participant C as Cerbo
  participant O as Audit/Obs
  B->>N: Request portal resource
  N->>A: Authenticated read
  A->>I: Validate/step-up
  A->>D: Resolve exactly one patient link + authorization
  A->>C: Server-side scoped GET or approved projection read
  C-->>A: Authoritative resource
  A->>O: PHI access audit without payload
  A-->>B: Minimized no-store response
  Note over Q,W: Queue/worker unused unless refresh is asynchronous
```

## 14. Audit-event flow

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js
  participant A as BFF/API
  participant I as IdP
  participant D as CHDB
  participant Q as Queue
  participant W as Worker
  participant C as Cerbo
  participant O as Audit/Obs
  B->>N: User action
  N->>A: Request
  A->>I: Authenticate
  A->>D: Authorize + transact
  A->>O: Append actor/action/purpose/result/correlation
  A->>Q: Optional external operation
  Q->>W: Claim
  W->>C: External call
  W->>O: Append external outcome
  O->>O: Restricted retention/immutable export
```

## 15. Failed external write and recovery

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js
  participant A as BFF/API
  participant I as IdP
  participant D as CHDB
  participant Q as Queue
  participant W as Worker
  participant C as Cerbo
  participant O as Audit/Obs
  B->>N: Submit approved action
  N->>A: Session/action
  A->>I: Validate
  A->>D: Commit pending workflow + outbox
  A->>Q: Publish
  Q->>W: Claim
  W-xC: Timeout/5xx/unknown result
  W->>D: Mark unknown; do not blind retry
  W->>C: Lookup/delta reconciliation
  alt effect found
    W->>D: Confirm once
  else safely absent
    W->>Q: Retry with same idempotency key
  else ambiguous
    W->>D: needs_review
    W->>O: Alert operator
  end
```

## 16. Staging reset and reseed

```mermaid
sequenceDiagram
  participant B as Authorized operator browser
  participant N as Next.js admin surface
  participant A as BFF/API
  participant I as IdP
  participant D as CHDB
  participant Q as Queue
  participant W as Worker
  participant C as Cerbo sandbox
  participant O as Audit/Obs
  B->>N: Request reset with explicit staging ID
  N->>A: Step-up + two-person approval reference
  A->>I: Verify authorized staging operator
  A->>D: Assert environment; pause jobs; inventory fixtures
  A->>Q: Drain/quarantine pending work
  Q->>W: Cleanup only fixture manifest IDs
  W->>C: Cerbo-approved sandbox cleanup/reset
  W->>D: Recreate versioned synthetic fixtures
  A->>O: Reset/reseed audit and counts
  Note over A,C: Abort on unknown or production-like identifier
```
