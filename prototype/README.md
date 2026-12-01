# CHRONOS Phase 4 Feasibility Prototype

**Status:** Initial implementation slice  
**Branch:** `phase-4-feasibility-prototype`  
**Execution:** Local browser only; no server or external dependency.

## Scope of this slice

- Store synthetic evidence files in browser IndexedDB.
- Calculate evidence-file SHA-256 using the browser Web Crypto API.
- Append a SHA-256 hash-linked event for each stored item.
- Re-verify stored bytes and the complete event chain.
- Export a portable JSON evidence package containing original bytes.
- Independently validate a previously exported JSON package in the browser.

## Important limits

- This is experimental feasibility code, not a production evidence system.
- Browser storage and exports are **unencrypted**. Use synthetic, non-sensitive test files only.
- The hash chain is stored in the same mutable browser database as the evidence. It does not provide an external trust anchor and cannot by itself detect a coordinated rewrite of both.
- The first slice uses Web Crypto SHA-256 over complete in-memory buffers. It does not yet implement incremental/streaming SHA-256.
- The event canonicalisation is a provisional fixed-field JSON representation for this prototype only; it is not an approved cross-platform canonicalisation standard.
- JSON packaging is implemented here; ZIP/BagIt compliance is not claimed.
- Browser/device persistence, crash recovery, multi-tab concurrency, large-file behaviour, and independent Termux comparison remain to be tested.
- No tests are marked passed until reproducible results are actually recorded.

## Run

Open `index.html` in a modern browser. Browser security/origin policies differ for local files; if IndexedDB is unavailable from a file URL, use a local-only static server on the device. Do not publish or deploy this prototype.

## Basic test sequence

1. Create the built-in synthetic sample.
2. Add a second synthetic sample.
3. Run **Verify local evidence**; expect a successful result if the database is intact.
4. Export the evidence package.
5. Select the exported JSON under **Verify exported package**.
6. Make a copy of the JSON, alter one character in an encoded evidence payload or event hash, and verify the altered copy; expect validation to fail.
7. Reload the page and verify again to assess persistence.
8. Record device, browser version, steps, expected result, actual result, and any errors in the project test register.

## Not included

No real case-management workflow, AI analysis, network calls, accounts, encryption, cloud sync, deletion workflow, production recovery, ZIP/BagIt packaging, or deployment.
