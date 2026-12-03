# CHRONOS Continuity Handover

**Updated:** 3 December 2026  
**Authority:** Human Project Director  
**Repository:** private `Chronos-Research/chronos-workbench`  
**Default branch:** `main`

## Resume here

CHRONOS has an initial local-first application source committed on branch `product-mvp-main`:

- File: `app/index.html`
- Blob SHA: `31c10da54f8035435a4ce8b9033185f72f958263`
- Draft PR: https://github.com/Chronos-Research/chronos-workbench/pull/1
- Source was fetched back from GitHub and verified.
- PR #1 is open and draft, not merged. Keep it draft until Android runtime and functional tests are performed.

## What the application source currently includes

Case creation; local IndexedDB storage of original evidence bytes; SHA-256 digests; structured observation, source-claim, conclusion, hypothesis and AI-evaluation records; evidence links; hash-linked event history; local integrity verification; JSON package export; and independent package validation.

## Do not overclaim

This is an untested development build. It is unencrypted, single-tab, limited to 25 MiB per file and aggregate export, has no external trust anchor, no source-authorship authentication, no cloud sync, no restore/import workflow, and no large-file streaming. Synthetic, non-sensitive data only. No forensic/legal admissibility claim.

## Immediate next action

Test the application in the Director's Android browser. Use synthetic data. Test:
1. Open application and create a case.
2. Add a small evidence file and record its displayed SHA-256.
3. Add observations/claims/conclusions and link them to the evidence.
4. Run local integrity verification.
5. Export the package.
6. Validate the exported package independently in the application.
7. Record exact results and any reproducible defects in GitHub.

Do not start another research cycle, create new planning workstreams, or expand scope without a demonstrated blocker and the Director's authorisation. Fix confirmed application defects first.

## Existing project foundation

- The recovered v0.3 architecture is a reconstruction, not verified byte-for-byte against the original 857-line file; its status is proposed.
- B1–B5 and seven work packages remain recorded in `docs/CONTINUITY-2026-12-03.md`.
- Historical prototype and its historical manual test records remain separate from testing of this new application.
- Do not create v0.4.
- Claude's review output was explicitly not to be preserved; it is not stored here.
- The original Technical Specification v0.2, original 857-line v0.3, full CHR-001–025 register, full AC-001–017 register and supplied research package index have not been recovered in accessible sources. Do not fabricate them. Ask the Director to re-supply originals only if they are required for the next task.

## Governance and continuity

The Director makes all final decisions. Keep this repository private and keep `DiasporaBridge-Global/CHRONOS` untouched. Maintain Android-first, zero-spend constraints. Do not share confidential files externally, deploy, spend, use paid services or expand scope without explicit authorisation.

Record meaningful work and actual deliverable files in this repository. Preserve originals; use traceable additive updates; verify writes. No background autosave occurs while the connected session is inactive. Before a handover, update current status and this file with verified facts.

See `CURRENT-STATUS.md`, `CHANGELOG.md` and `docs/CONTINUITY-2026-12-03.md`.
