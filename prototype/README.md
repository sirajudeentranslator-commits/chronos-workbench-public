# CHRONOS Phase 4 Feasibility Prototype

**Status:** Initial feasibility implementation slice; baseline tests P4-001–P4-010 passed in the observed Android/Chrome and Termux run.  
**Branch:** `phase-4-feasibility-prototype`  
**Execution:** Local browser only; no server or external dependency.

## Scope of this slice

- Store synthetic evidence files in browser IndexedDB.
- Calculate evidence-file SHA-256 using the browser Web Crypto API.
- Append a SHA-256 hash-linked event for each stored item.
- Re-verify stored bytes and the complete event chain.
- Export a portable JSON evidence package containing original bytes.
- Independently validate a previously exported JSON package in the browser.

## Test record

See the repository-root `TEST-RESULTS.md` for the observed results and qualifications for P4-001–P4-010. The test results apply to the specific observed run; device model, Android version, and browser version were not recorded.

## Technical review

See the repository-root `PROTOTYPE-LIMITATIONS-REVIEW.md` for priority-ranked findings, including the missing independent trust anchor, append concurrency race, whole-buffer memory use, package-envelope validation gaps, provisional canonicalisation, and storage lifecycle limitations. The review did not change prototype source code and does not authorise further implementation.

## Important limits

- This is experimental feasibility code, not a production evidence system.
- Browser storage and exports are **unencrypted**. Use synthetic, non-sensitive test files only.
- The hash chain is stored in the same mutable browser database as the evidence. It does not provide an external trust anchor and cannot by itself detect a coordinated rewrite of both.
- The first slice uses Web Crypto SHA-256 over complete in-memory buffers. It does not implement incremental/streaming SHA-256.
- Event canonicalisation is a provisional fixed-field JSON representation for this prototype only; it is not an approved cross-platform canonicalisation standard.
- JSON packaging is implemented here; ZIP/BagIt compliance is not claimed.
- Concurrency, aggregate export limits, crash recovery, backup/restore, quota/eviction behaviour, and broad device compatibility are not established by the baseline tests.
- Passing baseline tests do not establish security, forensic-grade preservation, or production readiness.

## Run

Open `index.html` in a modern browser. Browser security/origin policies differ for local files; if IndexedDB is unavailable from a file URL, use a local-only static server on the device. Do not publish or deploy this prototype.

## Basic test sequence

1. Create the built-in synthetic sample.
2. Add a second synthetic sample.
3. Run **Verify local evidence**.
4. Export the evidence package.
5. Select the exported JSON under **Verify exported package**.
6. Make a copy of the JSON, alter one digest field in the copy, and verify the altered copy.
7. Reopen the page and verify persistence.
8. For the 20 MiB guard, select a synthetic file of 20 MiB + 1 byte.
9. Compare the digest of the exact synthetic sample with Termux `sha256sum`.
10. Record actual outcome, exact messages, and limitations in `TEST-RESULTS.md`.

## Not included

No real case-management workflow, AI analysis, network calls, accounts, encryption, cloud sync, deletion workflow, production recovery, ZIP/BagIt packaging, or deployment.
