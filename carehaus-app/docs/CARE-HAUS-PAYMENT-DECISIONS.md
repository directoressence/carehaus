# Payment Decisions

Current boundary: simulated adapter; no card, authorization, capture, fee, tax, refund, or processor call.

| Decision | Options | Recommendation | Required review |
|---|---|---|---|
| Processor | Cerbo-supported, National Merchant, other healthcare-capable processor | Prefer the system Cerbo can reconcile reliably; confirm contracts | Owner, finance, legal |
| Timing | Before review, authorization then capture, after approval, at visit | Authorization then capture after suitability where supported | Clinical, legal, finance |
| Declined clinical care | Void authorization, refund, credit/manual review | Automatic void where possible plus auditable exception queue | Legal, operations |
| Fees/taxes | Absorb, disclose, service-specific | Decide with counsel and processor; never hide | Legal, finance |
| Multi-service cart | Single service, approved packages, general cart | Start single-pathway; packages only after clinical/commercial approval | Clinical, owner |
| Cancellation/no-show | No fee, window, service/location policy | Configurable policy; provisional no-charge demo | Owner, legal |
