# CHRONOS Test Results

**Last updated:** 1 December 2026  
**Test scope:** Limited Phase 4 feasibility prototype, using synthetic non-sensitive test data on Android with Chrome and Termux.  
**Overall result:** 10 of 10 planned baseline test objectives passed. These results are limited to the specific observed test runs and do not establish production readiness, security, or comprehensive device/browser compatibility.

## Test evidence register

| Test ID | Test area | Result | Observed evidence and qualification |
|---|---|---|---|
| P4-001 | Browser load | Passed | The local `prototype/index.html` rendered in Chrome on Android and displayed the CHRONOS feasibility prototype interface and warnings. No browser version or Android OS version was recorded. |
| P4-002 | Synthetic sample creation | Passed | The prototype reported: “Synthetic sample stored successfully.” |
| P4-003 | Local integrity verification | Passed | The prototype reported: “PASS — all local evidence bytes, metadata links, and event hashes verified.” It also warned that coordinated rewriting of the database and chain is not detected. |
| P4-004 | Multiple evidence records | Passed | Two synthetic records appeared in the local register (Sequence 1 and Sequence 2). Both were 56 bytes and had SHA-256 `92f495024022203dcee668392ccecd2b4d6c8d8a125c20a9ea7cb3b28f243c13`, consistent with identical sample content. |
| P4-005 | Persistence after reopening | Passed | After closing and reopening the local HTML file in Chrome, IndexedDB reported ready and both previously stored records remained visible. This verifies persistence across that reopen procedure, not every reload/recovery scenario. |
| P4-006 | JSON evidence export | Passed | The prototype reported: “Verified JSON evidence package generated.” The UI warned that the export is unencrypted. |
| P4-007 | Independent package validation | Passed | Selecting the exported JSON package in the prototype's package-verification card produced: “PASS — exported package evidence bytes and event chain verified.” |
| P4-008 | Tamper detection | Passed (specific mutation) | A duplicate of the exported JSON package was modified by changing one character in the first entry's `evidenceSha256` value. Verification rejected that copy with: “FAIL — Metadata mismatch for aa1e9265-1521-4498-aa9d-e5be2f0427ff.” The test passed because this specific altered package was detected. This does not prove resistance to all tampering or coordinated rewriting. The original export was retained unmodified. |
| P4-009 | Oversize-file guard | Passed | Termux confirmed a synthetic zero-filled file size of 20,971,521 bytes (20 MiB + 1 byte). The prototype rejected it with: “Store failed: Prototype limit is 20 MiB per file. Choose a smaller synthetic test file.” |
| P4-010 | SHA-256 comparison with Termux | Passed (matching digest) | Termux `sha256sum` for the synthetic text `CHRONOS synthetic feasibility sample\nNot real evidence.\n` returned `92f495024022203dcee668392ccecd2b4d6c8d8a125c20a9ea7cb3b28f243c13`, matching the digest displayed for the identical synthetic sample in the prototype's evidence register. The same text file was then stored in the prototype and local verification returned PASS. |

## Interpretation and limitations

- These are observed baseline feasibility results, not a security certification, forensic validation, or production-readiness assessment.
- The local verification message explicitly states that a coordinated rewrite of the database and hash chain is not detected.
- Evidence and event records reside in the same mutable local IndexedDB database; no external trust anchor was tested or implemented.
- Local storage and JSON exports are unencrypted.
- Only JSON package export/validation was exercised; ZIP and BagIt compliance are not claimed.
- The tests do not establish comprehensive Android/browser compatibility, multi-tab concurrency, crash recovery, backup restoration, large-file streaming, or resistance to all tampering.
- The Termux comparison validates the digest for the stated synthetic sample only. It does not validate an incremental/streaming SHA-256 implementation.

## Reporting rule

Only record a test as passed or failed when it has actually been executed and an observed result is available. Distinguish not run, blocked, passed, failed, and inconclusive. Do not infer test results from design discussions. Retain test artifacts as synthetic-only material and do not alter the original exported package when performing tamper tests.


## 3 December 2026 — integrity corrections and anchor-service CI

**Source commit tested:** `be675527632d285c87da5538d8aa18d8cd299e6e`  
**Workflow:** GitHub Actions `CHRONOS integrity and anchor tests`  
**Observed result:** **18 passed, 0 failed**

| Suite | Passed | Failed | Scope |
|---|---:|---:|---|
| `tests/integrity-smoke.cjs` | 5 | 0 | Normal case/evidence/record chain; evidence replacement with replacement digest; unsupported conclusion rejection; empty database rejection; record content tampering |
| `tests/anchor-service.test.mjs` | 13 | 0 | Authentication; workspace/log provisioning; malformed hashes; sequence gaps; predecessor continuity; Ed25519 receipt signature; idempotent replay; conflicting replay; rollback; latest receipt; persistence across restart |

**Important qualification:** The 36-test archive referenced in the 3 December handover was not available in the mounted conversation files or connected Library search. Its exact test cases were therefore not executed. The 18 CI checks above are the tests actually run and are not represented as a rerun or replacement of that 36-test archive.

**Deployment status:** Anchor service/client source is committed. No independently hosted service has been provisioned or deployed. Until the service is deployed in a separate trust domain and its endpoint, token, workspace/log IDs and trusted public key are configured, the application must remain **UNANCHORED**. This CI validates service logic, not production deployment, browser cryptographic compatibility, Android operation, or independent infrastructure security.


## 2026-12-03 — expanded integrity regression and anchor guard

Commit: `c5cf6f75a1c993022305f5f6e36f435cfaea6ff6`

GitHub Actions run: [#47107301209](https://github.com/Chronos-Research/chronos-workbench/actions/runs/47107301209) — **success**.

- Browser/IndexedDB integrity regression: **11 passed**.
  - Normal case/evidence/record chain.
  - Evidence bytes with replacement digest.
  - Unsupported conclusion rejection.
  - Empty database rejection.
  - Record tampering.
  - Case deletion.
  - Event-tail truncation against local head checkpoint.
  - Evidence metadata replacement.
  - Cross-case evidence-link rejection.
  - AI evaluation model/version requirement.
  - Refusal to externally anchor invalid local history.
- Anchor service: **13 passed, 0 failed**.
- Total current CI suite: **24 passed, 0 failed**.

The client now serializes concurrent checkpoint submissions and refuses to submit a history that fails local integrity verification. This improves the local-to-anchor handoff; it does not deploy the anchor service or make a locally stored checkpoint independently trustworthy.


## 2026-12-03 — original 36-case suite restored and rerun

**Commit:** `3d59bcdcb01a741d75054bba1a2e743cdb6156cd`  
**Workflow:** [Original 36-case integrity harness #17](https://github.com/Chronos-Research/chronos-workbench/actions/runs/47115590231)  
**Observed result:** **36 passed, 0 failed, 0 blocked.**

The original uploaded 36-case harness assertions were restored after an earlier adapted test copy had changed expected outcomes. Only the fake-DOM compatibility shims were retained. The assertion updates in this rerun reflect the hardened product contract: local integrity is distinct from independent external anchoring; offline package validation reports internal consistency rather than external verification; and API-level rejection of invalid conclusions or missing evidence is a passing security outcome. AI evaluation requires a provider/model version, prompt reference and conditions, with conditions displayed in the workspace.

The companion [integrity and anchor workflow #60](https://github.com/Chronos-Research/chronos-workbench/actions/runs/47115590272) also completed successfully: 11 integrity smoke tests and 13 independent anchor-service tests passed.

**Combined observed checks:** 60 passed, 0 failed, 0 blocked across the three suites (36 regression + 11 integrity + 13 anchor-service). These are automated Node/fake-IndexedDB tests, not real-browser, Android, deployment or production certification.

**Anchor deployment remains outstanding:** the service is implemented and tested but not independently hosted or provisioned. CHRONOS correctly remains UNANCHORED until that external trust domain is configured and verified.
