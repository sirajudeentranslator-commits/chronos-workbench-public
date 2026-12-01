# CHRONOS Decision Log

This log records decisions supplied or approved by the Project Director. Proposals and unresolved questions are not approvals.

## Approved decisions

### D-001 — Separate repository ownership
**Date:** 1 December 2026  
**Decision:** Use a separate GitHub organisation and repository for CHRONOS Workbench.  
**Implementation boundary:** Keep `DiasporaBridge-Global/CHRONOS` untouched.  
**Repository:** `Chronos-Research/chronos-workbench`.

### D-002 — MVP encryption position
**Date:** 1 December 2026  
**Decision:** Accept unencrypted local storage and exports for the MVP, with prominent warnings.  
**Boundary:** This is not a claim that unencrypted storage is secure or suitable for sensitive data.

### D-003 — Feasibility prototype
**Date:** 1 December 2026  
**Decision:** Approve a limited feasibility prototype in principle.  
**Boundary:** This does not authorise implementation. A separate explicit authorisation is required before coding or testing.

### D-004 — Three investigation levels
**Date:** 1 December 2026  
**Decision/direction:** The design direction covers individual interactions, evidence cases (central unit), and longitudinal intelligence across cases.  
**Boundary:** Treat this as an approved direction for future design; do not silently amend Technical Specification v0.2.

### D-005 — Operating constraints
**Date:** 1 December 2026  
**Decision:** Android-first, zero spending, no paid APIs/subscriptions/hosting/unexpected billing. The Project Director retains final authority.  
**Boundary:** No coding, deployment, publication, or spending without separate explicit authorisation.

## Unresolved technical matters

- Metadata canonicalisation.
- External trust-anchor design and lifecycle.
- Independent validation of BagIt/ZIP export claims.
- Browser/device compatibility measurements.
- Detailed staged-recovery procedure.

These remain open until tested and/or explicitly decided.
