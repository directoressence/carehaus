# Assessment Rules

All rules are navigation-only and pending clinical approval unless marked existing-approved. No new emergency triage logic is introduced.

| Question | Options / branch | Recommendation | Safety behavior | Rationale required | Approval |
|---|---|---|---|---|---|
| What would you like help with? | Vaginal/urinary → detail; testing → STI/herpes; contraception/options → contraception catalogue; hormonal → PCOS/hair; other → contact | One or several existing services | Other cannot recommend | Clinician validates category mapping | Pending |
| Which description is closest? | Discharge/odor → BV; itching → yeast; urinary burning/urgency → UTI; unsure → all three | Existing catalogue only | Explicitly non-diagnostic | Clinician validates symptom wording/mapping | Pending |

The repository’s existing deterministic `triage.ts` emergency wording is not used to invent assessment routing. Any future urgent answer/rule requires a separately reviewed clinical rule, rationale, owner, version, and effective date.
