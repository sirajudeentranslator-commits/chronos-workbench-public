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
**Boundary at approval:** This was an approval in principle only. Implementation authorisation was subsequently granted under D-006.

### D-004 — Three investigation levels
**Date:** 1 December 2026  
**Decision/direction:** The design direction covers individual interactions, evidence cases (central unit), and longitudinal intelligence across cases.  
**Boundary:** Treat this as an approved direction for future design; do not silently amend Technical Specification v0.2.

### D-005 — Operating constraints
**Date:** 1 December 2026  
**Decision:** Android-first, zero spending, no paid APIs/subscriptions/hosting/unexpected billing. The Project Director retains final authority.  
**Boundary:** No coding beyond the explicitly authorised limited Phase 4 work, deployment, publication, or spending without separate explicit authorisation.

### D-006 — Phase 4 implementation authorisation
**Date:** 1 December 2026  
**Decision:** The Project Director explicitly authorised limited Phase 4 feasibility prototype implementation under the existing CHRONOS constraints.  
**Scope:** Local, Android-first feasibility work; no spending, paid APIs, external hosting, deployment, or confidential evidence exposure.  
**Current execution:** Initial prototype source is isolated on `phase-4-feasibility-prototype`. P4-001–P4-010 baseline tests passed in the observed Android/Chrome and Termux run. A static technical limitations review has been completed and documented in `PROTOTYPE-LIMITATIONS-REVIEW.md`.  
**Boundary:** The limitations review is analysis/documentation only; it does not authorise implementing its recommendations, full application development, production use, public release, or deployment.

## Unresolved technical matters

The following remain open and are documented in `PROTOTYPE-LIMITATIONS-REVIEW.md`:

- Independent trust-anchor design and lifecycle.
- Strict package schema and package-manifest/header integrity.
- Formal, versioned cross-platform canonicalisation.
- Atomic append and concurrency handling.
- Aggregate package limits and streaming/memory strategy.
- Backup, restore, staged recovery, and storage-loss handling.
- Provenance, trusted time, and chain-of-custody requirements.
- Browser/device compatibility and security testing.

These remain proposals or unresolved questions until tested and/or explicitly decided by the Director.
