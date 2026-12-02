# CHRONOS Technical Roadmap

This roadmap records the approved phase sequence, current status, and technical direction. Recommendations in the limitations review and correction architecture are proposals, not implementation authorisation.

## Phase sequence

1. Research and feasibility assessment — complete.
2. Technical Specification v0.2 — approved; exact source document could not be located in the accessible Project conversation files, Project Library, or current repository as of 2 December 2026. It has not been reconstructed or substituted. Add and verify the Director-approved source when it is supplied.
3. Separate repository/documentation foundation — in progress.
4. Limited technical feasibility prototype — initial slice implemented; P4-001–P4-010 baseline tests passed in the observed Android/Chrome and Termux run; technical limitations review completed. Further corrections or tests require a separately defined scope and approval.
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
IndexedDB is the preferred initial local-storage baseline for feasibility evaluation. OPFS is experimental and should not be assumed available or suitable without device/browser testing. The current prototype's IndexedDB data is unencrypted and can be lost through browser/profile cleanup or storage eviction.

### Evidence integrity
Evaluate:
- SHA-256 for evidence-file integrity.
- SHA-256 hash chaining for recorded sequences.
- Preservation of original evidence bytes.
- Independent verification during export and restoration.
- Recording algorithm identifiers and verification outcomes.
- External trust anchors to detect coordinated rewriting of both data and an internally stored chain.
- Strict package schema and manifest/header binding.
- Formal, versioned canonicalisation with cross-implementation test vectors.
- Atomic append semantics and concurrency control.

A hash chain stored only in the same mutable database does not independently prove that the database has not been rewritten.

### Export and recovery
The current prototype exports JSON only. Validate ZIP and any proposed BagIt-style packaging independently before claiming standards compliance. Evaluate aggregate package limits, memory behaviour, staged IndexedDB recovery, backup/restore, and interrupted export handling. Preserve historical identifiers and record recovery activity.

### Device validation
Measure actual behaviour on target Android/browser environments; do not assume compatibility based on a single run. Test memory pressure, quota limits, storage eviction, and recovery.

## Phase 4 review reference

See `PROTOTYPE-LIMITATIONS-REVIEW.md` for the static source review, priority-ranked findings, and test gaps. `PROTOTYPE-CORRECTION-ARCHITECTURE-v0.1.md` translates those findings into proposed work packages, protocol clarifications, acceptance criteria, and open Director decisions. Both are analysis/design documents only; neither authorises implementation. No prototype source code was changed while preparing the architecture.

## Preconditions and governance

- Phase 4 limited feasibility implementation was explicitly authorised by the Director and the initial slice has been tested.
- Any additional prototype correction or test programme must have a defined scope and explicit Director approval.
- No Phase 5 work, deployment, publication, spending, paid services, external hosting, or confidential evidence use without separate explicit authorisation.
- Keep the original `DiasporaBridge-Global/CHRONOS` repository untouched.
- Synthetic, non-sensitive test material only for the current prototype.


## Phase 4 correction architecture — 2 December 2026

- Design proposal v0.1 documented and committed on `main`.
- Proposed order: threat model and trust custody; canonicalisation/schema; checkpoint verification; atomic append; bounded export/resource strategy; staged recovery; provenance; consolidated regression test plan; independent review of the revised design and test plan.
- The independent review is a mandatory precondition before any implementation of the correction architecture begins.
- All implementation stages remain subject to separate explicit Director approval. Phase 5 remains not started.
