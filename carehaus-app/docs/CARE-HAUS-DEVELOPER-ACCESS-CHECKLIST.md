# Care Haus Developer Access Checklist

**Never send raw passwords, API keys, tokens, or `.env` files through email,
chat, or ordinary messaging.** Grant access by provider invitation and place
secrets through the approved environment configuration or password/secrets
manager.

| Access | When | Account owner | Minimum permission | Withhold production initially? | Safe transfer |
|---|---|---|---|---|---|
| GitHub repository | Now | Care Haus owner | Read/write feature branches; PR access | Protect `main` admin | Repository invitation |
| Netlify site | Now | Care Haus owner | Developer deploy-preview/log access | Yes: no production/domain admin | Site/team invitation |
| Domain registrar/DNS | Phase L | Care Haus owner | Scoped DNS editor during launch | Yes | Provider invitation |
| Cerbo sandbox | First milestone | Care Haus/vendor | Sandbox API/docs/test-patient access | N/A; synthetic only | Vendor invitation + secret manager |
| Cerbo production | After acceptance | Care Haus/vendor | Least-privilege service account | Yes | Vendor provisioning |
| Identity provider | Phase C | Care Haus security owner | Staging application developer | Yes | Tenant invitation |
| Database provider | Phase D | Care Haus technical owner | Staging DB/migration role | Yes | Project invitation + secret manager |
| Payment sandbox | Phase G | Finance/owner | Sandbox developer/webhook access | Yes | Merchant invitation |
| Payment production | Controlled launch | Finance/owner | Scoped deployment/operations role | Yes | Merchant invitation |
| SMS provider | Phase H | Operations/privacy owner | Sandbox/template developer | Yes | Provider invitation |
| Email provider | Phase H | Operations/privacy owner | Sandbox/template developer | Yes | Provider invitation |
| Video provider | Phase I | Clinical/technical owner | Sandbox developer | Yes | Provider invitation |
| Analytics | After privacy design | Marketing/privacy owner | Schema/dashboard developer | Yes | Workspace invitation |
| Error monitoring | Phase J | Technical owner | Project developer | Production data restricted | Workspace invitation |
| Secrets manager | Phase B | Security/technical owner | Named least-privilege access | Production vault withheld | Identity-based invitation |
| Design asset storage | Now | Brand owner/designer | Read access; upload by designated owner | N/A | Shared-drive/design invitation |
| Legal/compliance documents | Before vendor implementation | Legal/privacy owner | Need-to-know read access | Sensitive drafts restricted | Approved document workspace |
| Clinical service matrix | Now | Clinical owner | Read/comment | N/A | Approved document workspace |
| Pricing approval | Before publication/integration | Commercial owner | Read approved version | N/A | Approved document workspace |
| Location approval | Before public availability | Operations owner | Read approved version | N/A | Approved document workspace |

Before granting production access, require named purpose, least privilege,
MFA, expiry/review date, logging, and an offboarding owner.
