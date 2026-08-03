# Care Haus Threat Model

**Method:** STRIDE-informed register
**Status:** Architecture threat model; controls are proposed, not implemented
**Scale:** Likelihood `L/M/H`; severity `P0` safety/privacy critical, `P1`
major, `P2` important. Residual risk must be reassessed after testing.

Trust boundaries and data flows are defined in
`../architecture/CARE-HAUS-DATA-FLOWS.md`. Documentation alone mitigates
nothing; every control needs implementation evidence and an accountable owner.

| Threat / STRIDE | Asset; actor; entry point | Impact | L / severity | Preventive control | Detective / recovery control | Required test | Owner / residual risk |
|---|---|---|---|---|---|---|---|
| Patient account takeover (S/E) | Patient identity/portal; attacker; login/recovery | PHI exposure, unsafe action | M/P0 | MFA/step-up, breached-password/rate controls, safe recovery, HttpOnly sessions | Login risk alerts, session/device audit; revoke sessions and relink review | Credential stuffing, recovery takeover, MFA bypass | Identity + Security / M |
| Staff compromise (S/E) | Workforce identity; phisher/malware; IdP/session | Broad PHI/action access | M/P0 | Phishing-resistant MFA, managed devices where approved, short sessions, least privilege | Anomaly alerts, rapid deactivation; incident containment | Stolen token, deactivation, impossible travel policy | Security + Operations / M |
| Wrong Cerbo patient link (T/E) | Identity map; user/operator/bug; linking API | Another patient’s data/action | M/P0 | Multi-factor match, uniqueness constraints, ambiguity stop, step-up/manual review | Link audit, mismatch/reconciliation alert; unlink/quarantine | Similar name/DOB/email, changed email, race | Product + Clinical Ops / M |
| Duplicate patient creation (T) | Cerbo chart identity; retry/race; create worker | Split chart/clinical risk | M/P0 | Preflight search, operation key, unique mapping, serialized create | Duplicate dashboard; merge/escalation runbook | Concurrent create, timeout then retry | Integration + Cerbo Ops / M |
| Role escalation (E) | RBAC; user/token; API | Unauthorized actions | M/P0 | Server RBAC/ABAC, deny-by-default, immutable role source, session revoke | Authorization-denial audit; access review | Claim tamper, stale token, role transition | Security + Access Owner / L-M |
| Front desk sees clinical data (I/E) | Clinical record; front desk; IDOR/API/UI | Privacy breach | M/P0 | Field/action policy and minimized DTOs | Access audit/alert; revoke and investigate | Negative route/field tests | Access Owner / L |
| Marketing sees patient/symptom data (I) | Acquisition/clinical data; marketer/analytics; export | Privacy/marketing misuse | M/P0 | Separate analytics domain, aggregate attribution, no symptom payload | Query/export audit; delete leaked dataset | Analytics payload and role-negative tests | Privacy + Marketing Ops / L |
| Finance sees clinical records (I) | Clinical content; finance user; portal/API | Privacy breach | M/P0 | Billing-only projections and policies | Access audit; containment | Field-level negative tests | Access Owner / L |
| IDOR (E/I) | Any patient resource; authenticated attacker; object ID | Cross-patient PHI/action | H/P0 | Subject-to-record authorization every request, opaque IDs not relied on | Denial/access anomaly audit | Swap IDs across every endpoint | Engineering + Security / L |
| Session theft (S) | Session; XSS/network/device attacker; cookie | Account takeover | M/P0 | Secure HttpOnly SameSite cookie, rotation, short staff TTL, TLS | Concurrent/device event alerts; revoke | Replay, fixation, expired/revoked refresh | Identity + Security / M |
| CSRF (T) | State-changing API; hostile site; browser | Unauthorized action | M/P1 | SameSite, anti-CSRF token/origin checks, no GET writes | Rejected-origin metrics; revoke operation if possible | Cross-origin form/fetch tests | Engineering / L |
| XSS (T/I/E) | Browser/session/PHI; attacker content/dependency | Session/action/data theft | M/P0 | Escaping, CSP, sanitization, no unsafe HTML, dependency controls | CSP reports, client error signal; revoke sessions | Stored/reflected/DOM payload suite | Engineering + Security / M |
| SSRF (S/I) | Server network/credentials; user URL/webhook field | Metadata/internal access | M/P0 | No arbitrary fetch, egress allowlist/proxy, URL parser, metadata controls | Egress/DNS alerts; credential rotation | Redirect, DNS rebinding, metadata targets | Platform + Security / L-M |
| Webhook spoofing (S/T) | Inbox/workflow; attacker; public endpoint | False state/tasks | H/P0 | Secret header, IP allowlist, TLS, schema/environment checks, authoritative GET | Reject metrics and correlation; rotate secret | Missing/wrong header, spoof IP assumptions | Integration + Security / M |
| Webhook replay/out-of-order (T) | Sync state; attacker/vendor; receiver | Duplicate/regressed state | H/P1 | Fingerprint, inbox uniqueness, version/time comparison, idempotent consumer | Duplicate/drift metrics; reconcile | Duplicate and order permutations | Integration / L-M |
| Lost webhook (R/A) | Sync completeness; outage/Cerbo behavior | Stale patient/appointment state | H/P1 | Durable receipt and scheduled delta | Checkpoint-lag alert; delta/manual reconciliation | Receiver outage and retention-boundary test | Integration Ops / M |
| Cerbo API misuse (E/T) | Clinical API; compromised service/bug | Unsafe clinical operation | M/P0 | Scoped credentials, operation allowlist, clinical authorization, egress controls | API actor audit and unusual-operation alerts; revoke credential | Attempt unsupported/forbidden operations | Integration + Clinical / M |
| API credential exposure (I/S) | Cerbo/cloud secrets; code/log/operator | Tenant compromise | M/P0 | Secret manager, workload identity, no browser/CI secret, rotation | Secret scan/access alerts; immediate revoke/rotate | Bundle/history/log scan, denied IAM | Security + Platform / L-M |
| PHI in logs (I/R) | PHI; developer/vendor; logger/APM | Broad durable disclosure | H/P0 | Schema allowlist/redaction, no bodies/headers, restricted telemetry | Canary/DLP scan; purge under incident plan | Synthetic canary through errors/traces | Security + Privacy / M |
| Analytics leakage (I) | Symptoms/identity; analytics vendor/marketer; SDK/query | Secondary use/privacy breach | M/P0 | Public aggregate events only, consent, vendor allowlist, no portal SDK by default | Payload inventory/network audits; disable/delete | Browser network and role/export tests | Privacy + Product / L-M |
| Malicious file upload (T/E) | Storage/staff device; patient/attacker; upload | Malware/data exfiltration | M/P0 | Type/size allowlist, AV/CDR, isolated storage, random keys, no execute | Scan alerts/quarantine; revoke/delete | Polyglot, macro, zip bomb, EICAR process | Security + Operations / M |
| Unsafe document render (T/I) | Browser/session; crafted PDF/HTML; viewer | XSS/exploit/data leak | M/P0 | Download isolation, sandboxed viewer, content disposition, patched renderer | Client/security telemetry; block artifact | Active content, external resource, malformed file | Engineering + Security / M |
| Queue replay/duplicate write (T) | External operation; worker/operator; queue | Duplicate appointment/patient/task | H/P0 | Operation idempotency, leases, unique constraints, pre/post reads | Duplicate metrics/reconciliation; quarantine | Redelivery, timeout, concurrent worker | Integration / L-M |
| Staging-production crossover (T/I/E) | Production data/services; config/operator | Real patient impact | M/P0 | Separate accounts/tenants/keys/DNS, policy deny, environment assertions | Production-like ID alerts; stop workers/revoke | Wrong secret/tenant/URL and import tests | Platform + Security / L |
| Synthetic patient confusion (R/T) | Clinical chart; staff/tester; Cerbo UI | Test action treated as care | M/P0 | Visible synthetic prefix/banner, sandbox-only, outbound sinks | Fixture inventory/audit; quarantine/delete | Unknown/nonconforming fixture test | Clinical Ops + QA / L-M |
| Backup exposure (I) | DB/audit backups; insider/attacker; snapshot/export | Bulk data breach | M/P0 | Encryption, separate backup roles/account, no public sharing, retention | Snapshot access/config alerts; revoke and incident response | Restore authorization and public-share checks | Platform + Security / L |
| Support impersonation (S/E) | Recovery/linking; attacker/support; ticket/channel | Account takeover/wrong link | M/P0 | Approved verification, no raw secret exchange, dual control for link overrides | Support action recording/audit; reverse link/revoke | Social-engineering tabletop and override test | Support + Security / M |
| Break-glass misuse (E/R) | Broad clinical access; insider; emergency path | Privacy breach/unsafe change | M/P0 | Do not implement unless approved; time-bound reason/step-up/two-person policy | Immediate alert/review; revoke/investigate | Misuse, expiry, missing reason | Clinical + Security / M |
| Dependency compromise (T/E) | Build/runtime; supply-chain attacker; npm/CI | Code/secret/data compromise | M/P0 | Lockfile, provenance, minimal deps, SCA, protected CI, SBOM | Dependabot/SCA alerts; revoke/rebuild | Malicious package simulation/tabletop | Engineering + Security / M |
| Misconfigured Netlify preview (I/E) | Secrets/PHI/admin routes; PR author; preview config | Data/credential exposure | M/P0 | No protected secrets in previews, public-only build profile, deployment protection | Deploy inventory/config audit; revoke preview/token | Fork/PR environment and cache/header tests | Release + Security / L |
| Backup/restore corruption (T/A) | Workflow/audit data; failure/operator; restore | Lost or inconsistent state | L/P0 | PITR, checksums, tested migrations, protected backups | Restore verification/reconciliation; fail over | Scheduled restore and Cerbo reconciliation | Platform + Operations / L-M |
| Availability/queue exhaustion (D) | Portal/integration; attacker/vendor outage | Delayed access/workflows | M/P1 | Rate limits, bounded queues, backpressure, autoscaling, circuit breaker | SLO/queue-age alerts; degrade safely/manual Cerbo route | Load, failure injection, Cerbo outage | Operations + Integration / M |

## Review gates

- Security owns methodology and residual-risk acceptance process.
- Clinical leadership owns risks affecting patient matching, clinical action,
  triage, prescribing, task handling, and break-glass.
- Privacy/legal owns permitted use, logs, analytics, retention, communications,
  and vendor agreements.
- Operations owns recovery, staffing, support verification, and incident
  execution.
- No P0 residual risk may be accepted implicitly or by engineering alone.
