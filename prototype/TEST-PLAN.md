# Phase 4 Feasibility Test Plan — Slice 1

## Test environment record

Record before testing:
- Device model:
- Android version:
- Browser and version:
- How the page was opened (local file or local-only server):
- Date/time:
- Available storage (if known):

## Test cases

| ID | Test | Procedure | Expected result | Status |
|---|---|---|---|---|
| P4-001 | Browser load | Open `index.html` | Page loads; IndexedDB readiness shown | Not run |
| P4-002 | Synthetic evidence | Tap Create synthetic sample | One sample appears in register | Not run |
| P4-003 | Local integrity | Tap Verify local evidence | PASS for untouched sample | Not run |
| P4-004 | Multiple records | Add two or more synthetic samples | Each has a unique sequential event | Not run |
| P4-005 | Persistence | Reload page; verify again | Records remain and verify | Not run |
| P4-006 | JSON export | Tap Export evidence package | JSON download is produced | Not run |
| P4-007 | Package verification | Select exported JSON and verify | PASS for untouched package | Not run |
| P4-008 | Tamper detection | Alter one payload character or event hash in a copy | Package validation fails | Not run |
| P4-009 | Oversize guard | Select a file larger than 20 MiB | File is rejected with clear message | Not run |
| P4-010 | SHA-256 cross-check | Compare sample/file digest with Termux `sha256sum` | Exact digest match | Not run |

## Reporting requirements

For every test, record actual outcome, error text, evidence, and status (Not run, Blocked, Passed, Failed, or Inconclusive). Do not mark a test passed based only on expected behaviour.

## Scope notes

This test plan covers the initial browser prototype only. Incremental SHA-256, ZIP/BagIt, staged recovery, external trust anchors, and cross-device compatibility require separate test cases and implementation.
