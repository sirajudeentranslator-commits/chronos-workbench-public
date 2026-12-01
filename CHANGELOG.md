# Changelog

All notable repository changes are recorded here.

## 2026-12-01 — Initial documentation foundation

- Added project overview and governing constraints.
- Added project master, current status, decision log, technical roadmap, and continuity handover.
- Added test-results register, explicitly recording that no prototype tests have been performed.
- Did not add or reconstruct Technical Specification v0.2.
- No application code or prototype implementation added.

## 2026-12-01 — Phase 4 prototype authorised and initial slice committed

- Recorded the Project Director's explicit Phase 4 limited feasibility prototype implementation authorisation in `DECISION-LOG.md`.
- Created the isolated `phase-4-feasibility-prototype` branch.
- Added a local browser prototype for IndexedDB evidence storage, Web Crypto SHA-256, provisional hash-linked events, local verification, and JSON package export/validation.
- Added prototype scope, implementation log, and reproducible test plan.
- Initial JavaScript syntax parsing passed.

## 2026-12-01 — Android/Chrome and Termux baseline validation

- Recorded observed PASS results for P4-001 through P4-010 in `TEST-RESULTS.md`.
- Verified browser rendering, synthetic evidence creation, local integrity verification, multiple records, persistence after reopening, JSON export, and in-browser package validation.
- Confirmed detection of one deliberately altered metadata digest in a duplicate export; the original export remained unmodified.
- Confirmed rejection of a 20 MiB + 1 byte synthetic file by the prototype's 20 MiB per-file guard.
- Cross-checked the stated synthetic sample SHA-256 digest with Termux `sha256sum`; the digest matched the prototype's displayed digest.
- Updated current status and implementation log to distinguish observed baseline results from untested capabilities and remaining limitations.
- No deployment, public release, spending, paid services, or confidential evidence use.
