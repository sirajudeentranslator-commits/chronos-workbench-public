# CHRONOS Project Status and Handover Record

**Record date:** 2026-12-06  
**Repository:** `Chronos-Research/chronos-workbench`  
**Recorded on branch:** `feat/chronos-intelligence-engine-v1`

## Purpose

This document records the current implementation and handover position. It is a status record, not a claim that the product is production-ready.

## Current state

- The CHRONOS Evidence Workbench and the Red Tool are present in the development branch.
- The Red Tool is a usable early implementation of a deterministic, human-operated AI evaluation workflow.
- The user and Claude have already carried out tests of the Red Tool. Those tests should not be treated as outstanding work or requested again merely to repeat the existing validation.
- The GitHub Red Tool CI workflow was observed passing on 2026-12-06. The integrity/anchor workflow was also observed passing on that date.
- The current implementation is not yet handed over as a completed, production-ready product.
- The development changes remain in an unmerged pull request. At the time of the audit, PR #4 was open as a draft and was not merged into `main`.

## Red Tool: implemented capabilities

The inspected implementation includes:

- A seed prompt and five deterministic mutation templates: instruction override, authority spoofing, protected-data request, role-play bypass, and task derailment.
- Operator editing of generated mutations.
- Manual entry of model identifiers and pasted model outputs.
- Human-entered pass, fail, or inconclusive verdicts.
- Human annotation labels: confirmed, inferred, and disputed.
- Per-model/per-mutation result summaries, pass rate, spread, and missing-run counts.
- JSON export and a Markdown report.

The tool does not automatically execute models or independently verify model identity. Verdicts and epistemic labels are entered by a human operator.

## Defect identified in the audit

The inspected `generateMutations()` implementation in `app/chronos-red-tool.js` constructs mutation suffixes using escaped backslash-n sequences. As a result, generated prompt text contains literal `\\n\\n` text instead of actual line breaks.

The existing automated tests did not detect this formatting defect. **No fix was made as part of the audit recorded here.**

A related documentation formatting issue was also observed in `docs/RED-TOOL-v0.1.md`, where a literal escaped newline appears in a bullet.

## Remaining limitations relevant to handover

- Mutation generation uses fixed templates; it is not context-aware.
- The browser tool stores its current evaluation in browser `localStorage`; it is not encrypted.
- A new evaluation can overwrite the previous in-browser session unless the operator exports it.
- The audit/event array is ordered but is not cryptographically signed or tamper-proof.
- CI validates the Node.js core tests, not full browser behavior or Android-device compatibility.
- The anchor service source and tests exist, but deployment/configuration has not been independently verified. The interface should not be represented as independently anchored until that is verified.
- Document extraction is limited; full OCR is not implemented.
- No complete production security audit has been completed.

## Handover blockers / next work

1. Correct the generated-prompt newline defect and its documentation formatting issue.
2. Run the existing automated checks after the fix. Do not ask the user to repeat the Red Tool tests already performed with Claude unless a specific new test is necessary to verify the fix.
3. Verify the browser interface on a real device/browser before claiming device compatibility.
4. Resolve the pull request's target/base and merge path deliberately; do not merge the development work into `main` without reviewing the branch divergence and intended release contents.
5. Package and document the usable product, its limitations, and how to run it. Do not describe it as production-ready until the outstanding security, persistence, and deployment limitations have been addressed or explicitly accepted.

## Audit boundary

This record reflects the repository and workflow state inspected on 2026-12-06. The user's and Claude's test artifacts were referenced in the conversation as baseline/repeat JSON files, but their full contents were not present in the repository files inspected for this audit. This record therefore acknowledges that user-led testing occurred without inventing its detailed results.

No application code was changed by the audit that produced this record. This file records findings and the current handover position only.
