# CHRONOS Current Status

**Last updated:** 1 December 2026

## Phase position

| Phase | Description | Status |
|---|---|---|
| 1 | Research and feasibility assessment | Complete |
| 2 | Technical Specification v0.2 | Approved |
| 3 | Separate repository and documentation foundation | In progress |
| 4 | Limited technical feasibility prototype | Implementation authorised; initial source committed on prototype branch; runtime validation pending |
| 5 | Application foundation | Not started |
| 6 | Evidence integrity and storage | Not started |
| 7 | Fact extraction and analytical workflows | Not started |
| 8 | Reporting and backup | Not started |
| 9 | Security, privacy, and recovery testing | Not started |
| 10 | Release review and approval | Not started |

## Verified repository facts

- `Chronos-Research/chronos-workbench` exists.
- Repository visibility is private.
- Default branch is `main`.
- GitHub connector access has been verified.
- The repository was empty at the time access was verified, before this documentation foundation was added.

## Approved direction

- Separate GitHub organisation/repository; keep `DiasporaBridge-Global/CHRONOS` untouched.
- Android-first and zero spending.
- Accept unencrypted local storage/exports for the MVP with prominent warnings.
- Limited Phase 4 prototype implementation explicitly authorised; initial source is isolated on `phase-4-feasibility-prototype`.
- Investigation across individual interactions, evidence cases, and longitudinal intelligence.

## Technical questions to validate

- IndexedDB is the preferred initial local-storage baseline.
- OPFS remains experimental.
- BagIt/ZIP exports must be independently validated before claiming compliance.
- Test incremental SHA-256 against Web Crypto and Termux `sha256sum`.
- Metadata canonicalisation remains unresolved.
- IndexedDB restoration should use staged recovery.
- Recovery should preserve historical IDs and record recovery activity.
- Android/Redmi behaviour must be measured, not assumed.
- Independent verification should use an evidence package, a separately preserved trust anchor, and a documented guide.

## Not yet done

An initial Phase 4 prototype source slice has been committed on `phase-4-feasibility-prototype`. JavaScript syntax parsing passed. Browser/device runtime tests have not yet been performed. No full application foundation, extraction workflow, reporting system, or release candidate exists.

## Documentation review

The initial repository foundation is present and verified: eight core Markdown documents and seven directory placeholder files (15 files total). The documentation baseline review found the governing decisions and implementation boundaries consistent across the core documents. Phase 3 remains in progress because the exact approved Technical Specification v0.2 source has not yet been added and verified. Do not reconstruct it from summaries.

## Immediate next step

Continue Phase 4 by running the documented synthetic-data browser tests and recording actual results. Incremental SHA-256 and Termux cross-check remain outstanding. Separately, when the Director chooses to provide the exact source, add Technical Specification v0.2 to `docs/specifications/` and verify it against the Director's copy.
