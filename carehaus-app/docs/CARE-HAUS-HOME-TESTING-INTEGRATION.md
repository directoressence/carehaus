# Home Testing Integration Boundary

Typed future states: purchase created → clinician approval pending → clinician approved → lab order generated → fulfilment requested → kit shipped → delivered → sample registered → returned → lab processing → result received → clinician reviewed → patient notified.

No state currently calls a laboratory or fulfils a kit.

Unresolved: automation level; mandatory clinician approval; partner/API/BAA; identity matching; ordering authority; shipping regions; consent; specimen validity; result ownership/delivery; abnormal-result escalation; cancellation/refund; lost/damaged kit; retention; support.

Recommended boundary: Cerbo owns order and clinical result; approved lab owns kit/specimen/processing; Care Haus mirrors minimal status and provides branded navigation.
