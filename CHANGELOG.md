# Changelog

All notable repository changes are recorded here.

## 2026-12-03 — First local-first product application build

- Verified the application source `app/index.html` on branch `product-mvp-main` (blob SHA `31c10da54f8035435a4ce8b9033185f72f958263`) by fetching the committed file back from GitHub.
- Recorded the open draft PR #1; it is not merged.
- Application source includes case management, local evidence-byte preservation, SHA-256, structured analysis and AI-evaluation records, evidence links, hash-linked events, local integrity verification, JSON export and package validation.
- Explicitly recorded that Android runtime execution and functional regression tests are pending; no production-readiness claim.
- Updated current status and handover to make Android execution and core workflow testing the immediate next action.
- Recorded unencrypted storage/export, single-tab operation, 25 MiB limits, absent external trust anchor, absent source-authorship authentication, and absent restore/import and large-file streaming.
- No application source was changed in this continuity update; no merge, deployment or publication was performed.

## 2026-12-03 — Continuity snapshot and AI review milestone

- Added `docs/CONTINUITY-2026-12-03.md` as an additive, dated continuity snapshot.
- Updated `CURRENT-STATUS.md` and `HANDOVER.md` to record the current product direction, comprehensive four-AI review milestone, reviewer safeguards, Work-session recovery status, and next actions.
- Recorded that the review assignment was prepared in ChatGPT but has not been submitted to Claude, Perplexity, Copilot or Grok by ChatGPT.
- Recorded the Director's screenshot of the existing Work session and explicitly marked its detailed output as unrecovered, preventing duplicate-work assumptions.
- No prototype source code, architecture specification or original project record was changed.

## 2026-12-02 — Phase 4 correction architecture v0.1

- Added `PROTOTYPE-CORRECTION-ARCHITECTURE-v0.1.md` as a design proposal based on the documented limitations review.
- Mapped trust anchoring, atomic append/concurrency, package schema and manifest integrity, canonicalisation, Android resource bounds, storage recovery, and provenance into proposed work packages.
- Added protocol clarifications, acceptance matrix, and an open architecture decision register for Director review.
- Updated current status and technical roadmap to reflect design completion and the implementation boundary.
- No prototype source code changed. No implementation, Phase 5, deployment, publication, spending, or confidential evidence use was authorised.

## 2026-12-01 — Phase 4 technical limitations review

- Added `PROTOTYPE-LIMITATIONS-REVIEW.md` with source-based findings and priority-ranked recommendations.
- Identified the missing independent trust anchor, append concurrency race, whole-buffer memory and aggregate-export risks, incomplete package-envelope validation, provisional canonicalisation, and storage lifecycle gaps.
- Updated the roadmap, decision log, prototype README, and test plan to reflect observed results and current limitations.
- No prototype source code was changed by the review.
- No Phase 5 work, deployment, publication, spending, paid services, or confidential evidence use was authorised.

## 2026-12-01 — Android/Chrome and Termux baseline validation

- Recorded observed PASS results for P4-001 through P4-010 in `TEST-RESULTS.md`.
- Verified browser rendering, synthetic evidence creation, local integrity verification, multiple records, persistence after reopening, JSON export, and in-browser package validation.
- Confirmed detection after one character was changed in the first entry's `evidenceSha256` value in a duplicate exported JSON package; verification reported a metadata mismatch. The original export remained unmodified.
- Confirmed rejection of a 20 MiB + 1 byte synthetic file by the prototype's 20 MiB per-file guard.
- Cross-checked the stated synthetic sample SHA-256 digest with Termux `sha256sum`; the digest matched the prototype's displayed digest.

## 2026-12-01 — Phase 4 prototype authorised and initial slice committed

- Recorded the Project Director's explicit Phase 4 limited feasibility prototype implementation authorisation in `DECISION-LOG.md`.
- Created the isolated `phase-4-feasibility-prototype` branch.
- Added a local browser prototype for IndexedDB evidence storage, Web Crypto SHA-256, provisional hash-linked events, local verification, and JSON package export/validation.
- Added prototype scope, implementation log, and reproducible test plan.
- Initial JavaScript syntax parsing passed.

## 2026-12-01 — Initial documentation foundation

- Added project overview and governing constraints.
- Added project master, current status, decision log, technical roadmap, and continuity handover.
- Added test-results register, explicitly recording that no prototype tests have been performed.
- Did not add or reconstruct Technical Specification v0.2.
- No application code or prototype implementation added.
