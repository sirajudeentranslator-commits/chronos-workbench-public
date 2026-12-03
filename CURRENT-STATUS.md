# CHRONOS Current Status

**Last updated:** 3 December 2026

## Current position

<badge>First application build committed; runtime testing pending</badge>

CHRONOS has moved from planning into an initial local-first product build. The immediate objective is to run and test the application, fix confirmed defects, and keep the scope focused.

## Product source — verified in GitHub

- Repository: private `Chronos-Research/chronos-workbench`.
- Product branch: `product-mvp-main`.
- Application: `app/index.html`.
- Application blob SHA: `31c10da54f8035435a4ce8b9033185f72f958263`.
- Source was fetched back from GitHub and its contents verified.
- Draft pull request: [PR #1](https://github.com/Chronos-Research/chronos-workbench/pull/1).
- PR is open and draft; it is not merged.
- `main` remains the default branch. Do not treat the product branch as merged into main.

## Implemented in the committed application source

- Local evidence case creation and selection.
- Original evidence bytes stored in browser IndexedDB.
- SHA-256 digest calculation for evidence files.
- Separate records for observations, source claims, conclusions, hypotheses and AI evaluations.
- Links from analysis records to evidence items.
- Hash-linked local event history for case, evidence and record creation.
- Local integrity verification.
- JSON package export and package validation without importing it.
- Self-contained HTML; no network calls, analytics, external libraries, paid APIs or hosting.

These are source-level capabilities, not yet runtime-verified product claims.

## Explicit build limitations

- Development build; synthetic, non-sensitive data only.
- Local IndexedDB and exported packages are unencrypted.
- Single-tab only; multi-tab coordination is not implemented.
- No external trust anchor or source-authorship authentication.
- No cloud sync or package restore/import workflow.
- Large-file streaming is not implemented.
- Per-file and aggregate export limit: 25 MiB.
- No forensic/legal admissibility claim.

## Validation status

- GitHub commit and source retrieval: verified.
- Android browser execution: not yet performed.
- Functional regression testing of this application: pending.
- Do not describe the application as tested, production-ready or complete.

## Project source and record inventory

The repository contains the existing project records and historical prototype on `main`; the new application source is on `product-mvp-main`. The current application file is `app/index.html` on that branch.

The following source materials have **not** been located in the accessible workbench repository or the latest Library search: the original Technical Specification v0.2, the original 857-line v0.3, the full CHR-001–025 register, the full AC-001–017 register, and the supplied research package index. The repository contains a recovered v0.3 architecture copy in project records, but it is not byte-for-byte verified as the original. Do not fabricate replacements or label scaffolds as recovered originals. Preserve any originals if the Director supplies them.

Claude's review output is intentionally not stored in this repository, in accordance with the Director's instruction.

## Immediate next action

Run the committed application in the Director's Android browser using synthetic, non-sensitive test data. Exercise case creation, evidence preservation, record/evidence linking, local verification, export and independent package validation. Record actual observed results, fix only confirmed defects, and keep PR #1 in draft until validation is complete.

## Governance

- Human Project Director retains final authority.
- Keep this repository private.
- Keep `DiasporaBridge-Global/CHRONOS` untouched.
- Android-first, zero-spend baseline.
- No external sharing, deployment, spending, paid services or scope expansion without applicable explicit authorisation.
- Preserve originals and use traceable additive changes.
- Record meaningful project progress and actual project files in GitHub; verify every write.
- No background autosave is possible while the connected session is inactive. Updates occur when a connected session performs and verifies them.
