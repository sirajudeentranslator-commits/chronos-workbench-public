# Phase 4 Feasibility Test Plan — Slice 1

## Test environment record

The baseline run was performed on an Android device using Chrome and Termux on 1 December 2026. Device model, Android version, Chrome version, and exact file-opening context were not recorded. Do not infer these details.

## Test cases and observed status

| ID | Test | Observed result | Status |
|---|---|---|---|
| P4-001 | Browser load | Local `index.html` rendered in Chrome and showed the prototype interface and warnings. | Passed |
| P4-002 | Synthetic evidence | UI reported “Synthetic sample stored successfully.” | Passed |
| P4-003 | Local integrity | UI reported PASS for local evidence bytes, metadata links, and event hashes, with coordinated-rewrite caveat. | Passed |
| P4-004 | Multiple records | Two 56-byte synthetic records appeared with sequential event numbers. | Passed |
| P4-005 | Persistence | Both records remained after closing and reopening the local HTML file in Chrome. | Passed |
| P4-006 | JSON export | UI reported “Verified JSON evidence package generated.” | Passed |
| P4-007 | Package verification | Untouched exported JSON produced PASS in the package verifier. | Passed |
| P4-008 | Tamper detection | A duplicate export with one changed `evidenceSha256` character was rejected for metadata mismatch; original retained. | Passed (specific mutation only) |
| P4-009 | Oversize guard | A 20,971,521-byte (20 MiB + 1 byte) synthetic file was rejected by the 20 MiB per-file guard. | Passed |
| P4-010 | SHA-256 cross-check | Termux `sha256sum` matched the prototype digest for the exact same synthetic sample bytes; local verification after storage also returned PASS. | Passed |

## Reporting requirements

Detailed observed messages, values, and qualifications are recorded in the repository-root `TEST-RESULTS.md`. These results apply only to the observed run. Do not claim comprehensive Android/browser compatibility or production readiness. Do not mark unexecuted tests as passed.

## Additional tests not covered by this baseline

- Concurrent append from multiple tabs or overlapping store actions.
- Strict package schema, altered header fields, malformed/truncated package, duplicate IDs/sequences, missing/extra fields.
- Aggregate package size, many-record memory use, and interrupted export.
- Quota exhaustion, storage eviction, private/incognito context, browser profile reset.
- Backup/restore, staged recovery, and independent trust-anchor verification.
- Cross-language canonicalisation test vectors.
- Broader device/browser compatibility and security threat-model testing.

See `PROTOTYPE-LIMITATIONS-REVIEW.md` for the technical findings and proposed next order of work. These additional tests and fixes require a separately defined scope and explicit Director approval.
