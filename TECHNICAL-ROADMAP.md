# CHRONOS Technical Roadmap

This roadmap records the approved phase sequence and current technical direction. It is not implementation authorisation.

## Phase sequence

1. Research and feasibility assessment — complete.
2. Technical Specification v0.2 — approved.
3. Separate repository/documentation foundation — in progress.
4. Limited technical feasibility prototype — approved in principle; implementation not authorised.
5. Application foundation — not started.
6. Evidence integrity and storage — not started.
7. Fact extraction and analytical workflows — not started.
8. Reporting and backup — not started.
9. Security, privacy, and recovery testing — not started.
10. Release review and approval — not started.

## Design direction

### Investigation model
Support analysis at three levels: individual interaction, evidence case (central unit), and longitudinal intelligence across cases.

### Local storage
IndexedDB is the preferred initial baseline for feasibility evaluation. OPFS is experimental and should not be assumed available or suitable without device/browser testing.

### Evidence integrity
Evaluate:
- SHA-256 for evidence-file integrity.
- SHA-256 hash chaining for recorded sequences.
- Preservation of original evidence bytes.
- Independent verification during export and restoration.
- Recording algorithm identifiers and verification outcomes.
- External trust anchors to detect coordinated rewriting of both data and an internally stored chain.

A hash chain stored only in the same mutable database does not independently prove that the database has not been rewritten.

### Export and recovery
Validate ZIP and any proposed BagIt-style packaging independently before claiming standards compliance. Evaluate staged IndexedDB recovery. Preserve historical identifiers and record recovery activity.

### Device validation
Measure actual behaviour on the target Android/browser environment; do not assume compatibility based on desktop results.

## Preconditions

No prototype code or tests may begin until the Project Director separately authorises implementation. No spending, paid services, external hosting, or paid APIs.
