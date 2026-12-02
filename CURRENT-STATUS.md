# CHRONOS Current Status

**Last updated:** 2 December 2026

## Phase position

| Phase | Description | Status |
|---|---|---|
| 1 | Research and feasibility assessment | Complete |
| 2 | Technical Specification v0.2 | Approved |
| 3 | Separate repository and documentation foundation | In progress; exact approved Technical Specification v0.2 source still needs to be added and verified |
| 4 | Limited technical feasibility prototype | Initial prototype implemented; 10/10 baseline tests passed in the observed run; technical limitations review and correction architecture v0.1 completed; implementation remains unauthorised and awaits a separately approved scope |
| 5 | Application foundation | Not started |
| 6 | Evidence integrity and storage | Not started |
| 7 | Fact extraction and analytical workflows | Not started |
| 8 | Reporting and backup | Not started |
| 9 | Security, privacy, and recovery testing | Not started |
| 10 | Release review and approval | Not started |

## Verified repository facts

- `Chronos-Research/chronos-workbench` exists and remains the separate CHRONOS work repository.
- Repository visibility is private.
- Default branch is `main`.
- The isolated Phase 4 prototype is on `phase-4-feasibility-prototype`.
- The original `DiasporaBridge-Global/CHRONOS` repository remains outside this work and must remain untouched.

## Approved direction

- Separate GitHub organisation/repository; keep `DiasporaBridge-Global/CHRONOS` untouched.
- Android-first and zero spending.
- Unencrypted local storage/exports are accepted for the feasibility prototype only with prominent warnings; do not describe them as secure.
- Limited Phase 4 prototype implementation was explicitly authorised by the Project Director.
- Investigation across individual interactions, evidence cases, and longitudinal intelligence.
- Synthetic, non-sensitive material only for prototype tests.

## Phase 4 observed validation

The Android/Chrome and Termux baseline test run is recorded in `TEST-RESULTS.md`: P4-001 through P4-010 passed in the specific observed runs. This includes browser rendering, synthetic sample creation, local verification, multiple records, persistence after reopening, JSON export and validation, detection of a one-character alteration to the first entry's `evidenceSha256` value in a duplicate exported JSON package, rejection of a 20 MiB + 1 byte file, and a matching Termux SHA-256 digest for the synthetic sample.

These results do not establish production readiness, comprehensive compatibility, security, resistance to coordinated database/chain rewriting, encrypted storage, streaming hashing, or formal ZIP/BagIt implementation.

## Phase 4 technical limitations review

The static source review is recorded in `PROTOTYPE-LIMITATIONS-REVIEW.md`. Priority findings include:
- No independently preserved trust anchor; coordinated rewriting of the same database and chain is not detected.
- Sequence allocation is vulnerable to overlapping append operations because sequence selection occurs before the write transaction.
- Whole-buffer hashing and JSON/base64 export can create high memory use; only a per-file limit exists, not an aggregate package limit.
- Package header/manifest fields are not all bound into an authenticated package-level digest, and validation is not a strict schema implementation.
- Event canonicalisation is provisional and not a cross-platform standard.
- No backup/restore, staged recovery, encryption, or storage-loss protection exists.
- Provenance fields are limited and do not establish source identity or trusted capture time.

The review was static analysis plus recorded test evidence, not a formal security audit. No prototype source code was changed during the review.

## Technical questions and limitations still open

- Independent trust-anchor design, key custody, and checkpoint verification.
- Strict package schema and authenticated package manifest/header.
- Formal, versioned canonicalisation and cross-implementation test vectors.
- Atomic append, concurrency control, and transaction-abort handling.
- Aggregate package limits and streaming/memory strategy.
- Backup, restore, staged recovery, quota and storage-eviction handling.
- Provenance, trusted time, and chain-of-custody requirements.
- Broader Android/browser compatibility and threat-model-based security testing.
- OPFS remains experimental and was not tested.
- ZIP/BagIt compliance is not implemented or claimed.

## Not yet done

- Exact approved Technical Specification v0.2 source has not yet been added and verified.
- No full application foundation, fact-extraction workflow, analytical workflow, reporting system, or release candidate exists.
- No production security, privacy, recovery, or comprehensive compatibility review has been completed.
- No deployment, public release, or publication is authorised.

## Phase 4 correction architecture

`PROTOTYPE-CORRECTION-ARCHITECTURE-v0.1.md` has been prepared and committed on `main` as a design proposal. It maps the limitations review into trust-anchor/checkpoint design, atomic append, canonicalisation, strict package manifests, bounded Android resource use, storage recovery, provenance, and test work packages. It includes acceptance criteria and open Director decisions. The document is design-only: no prototype source code was changed and no correction implementation or Phase 5 work is authorised.

## Immediate next step

Director review of the architecture's open decisions and, only if desired, a separate explicit implementation-scope decision. Until then keep the prototype private and synthetic-only. Do not begin Phase 5, deploy, publish, spend money, or use confidential evidence.
