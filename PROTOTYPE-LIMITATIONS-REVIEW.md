# Phase 4 Prototype — Technical Limitations Review

**Review date:** 1 December 2026  
**Scope:** Static review of `prototype/index.html`, prototype documentation, and the observed P4-001–P4-010 Android/Chrome and Termux baseline test record.  
**Review status:** Completed as a findings and recommendations document. No prototype source code was changed by this review.  
**Authority boundary:** This review does not authorise Phase 5, production implementation, deployment, publication, spending, or use of confidential evidence.

## 1. Executive assessment

The first prototype slice demonstrates a useful narrow feasibility result: synthetic files can be stored in browser IndexedDB, hashed with Web Crypto SHA-256, linked to sequential hash events, checked locally, exported as JSON, and validated in the browser. The observed P4-001–P4-010 baseline tests passed in the specific recorded run.

The prototype is not yet a dependable evidence-preservation system. Its most important limitation is architectural: evidence and its event chain are stored in the same mutable IndexedDB database, without an independently preserved trust anchor. The verifier itself warns that coordinated rewriting of the database and chain is not detected.

**Recommendation:** Keep the prototype as a private, synthetic-only feasibility demonstrator. Do not use it for real evidence or make claims of tamper-proof, secure, forensic-grade, or production-ready preservation.

## 2. Findings by priority

### Critical — no independent trust anchor

**Observation:** Evidence records and hash-chain events are stored in the same mutable IndexedDB database. The chain starts from a public all-zero hash. A party able to rewrite the database can potentially rewrite evidence metadata and the chain together.

**Impact:** A successful local verification only shows internal consistency of the data currently presented to the verifier. It does not establish that the database has not been rewritten since capture.

**Recommendation:** Before any real-evidence use is considered, design an independently preserved checkpoint/trust-anchor mechanism. Consider a separately controlled export/checkpoint, trusted signing key, or other independently retained record. Define key custody, checkpoint frequency, verification procedure, loss/revocation handling, and threat model before implementation. A second file stored beside the database on the same device is not automatically an independent trust anchor.

### High — concurrent append and sequence allocation

**Observation:** `addEvidence()` reads all events, chooses the next sequence number, computes the previous hash, and only afterwards opens a read-write transaction to add evidence and event records. Two overlapping operations or tabs can both observe the same last event and select the same next sequence/hash predecessor.

**Impact:** Concurrent operations can race, causing an event-key collision, transaction abort, or inconsistent append behaviour. The current tests exercised sequential user actions only.

**Recommendation:** Design an atomic append protocol that serialises sequence allocation and chain-head updates within an appropriate transaction strategy. Explicitly handle multi-tab coordination, transaction aborts, retries, and duplicate submissions. Add concurrent two-tab and rapid double-action tests before claiming concurrency support.

### High — whole-buffer memory and unbounded aggregate package size

**Observation:** Each selected file is fully loaded with `file.arrayBuffer()`. Web Crypto hashes the complete buffer. Export then base64-encodes all stored evidence and builds a complete JSON object/string in memory. The 20 MiB guard is per file; there is no aggregate evidence-count or package-size limit.

**Impact:** Many individually permitted files can produce very large memory use during hashing/export/validation, causing slowdowns, tab termination, or failure on memory-constrained Android devices.

**Recommendation:** Keep the current limit clearly labelled as a per-file prototype guard. Define aggregate limits and expected workloads. Evaluate streaming/chunked hashing and a streaming or bounded export design separately; Web Crypto `subtle.digest` in this implementation is whole-buffer, not incremental. Add realistic memory and failure tests on target devices before raising limits.

### High — package envelope and format metadata are not fully authenticated

**Observation:** Package verification checks the package format string, version, and presence of entry/event arrays, then verifies evidence bytes and event records. The package-level `hashAlgorithm`, `canonicalisation`, and `generatedAt` fields are not themselves cryptographically bound to a package manifest or external checkpoint. The verifier does not enforce all expected field values or a strict schema before processing.

**Impact:** The current PASS means the evidence bytes and event chain are internally consistent under the prototype's assumptions. It does not authenticate every package header field or establish who created/exported the package.

**Recommendation:** Define a versioned, strict package schema and validation rules. Bind the manifest/header and all relevant metadata into a signed or independently anchored package-level digest. Reject unknown/unsupported algorithms and canonicalisation identifiers explicitly. Add malformed, truncated, duplicate, missing-field, unexpected-field, and altered-header test cases.

### High — provisional event serialisation

**Observation:** Event hashing uses `JSON.stringify([fixed ordered fields...])`. The code labels this as provisional; it is not a cross-language canonical JSON standard.

**Impact:** Independent implementations may not reproduce the exact bytes if field order, types, Unicode handling, number representation, or schema evolution differs.

**Recommendation:** Select and document a formal, versioned canonicalisation strategy before multi-implementation verification. Publish test vectors covering Unicode, empty values, numeric boundaries, and schema versions. Do not call the current representation a standard or approved canonical format.

### High — local storage is not protected against loss or access

**Observation:** IndexedDB data is unencrypted, browser-profile-specific, and may be removed by user action, browser cleanup, storage pressure, or profile reset. No backup/restore, staged recovery, access control, or encryption is implemented.

**Impact:** Evidence can be exposed to other users with access to the device/profile or lost without a recovery path. The app's warning is necessary but does not mitigate these risks.

**Recommendation:** Maintain synthetic-only use. Any future design must specify threat model, encryption/key management, backup/restore, recovery validation, device-loss response, and storage-retention policy. Do not describe the current storage as secure or durable.

### Medium — provenance and capture context are limited

**Observation:** The event records filename, MIME type, byte size, app-generated timestamp, digest, sequence, and previous hash. Filename and MIME type are user/file supplied; the timestamp is generated by the browser. There is no verified source identity, acquisition method, operator identity, device attestation, trusted time, or external corroboration.

**Impact:** The prototype records a digest and app-side event context, not independently verified provenance or a complete chain of custody.

**Recommendation:** Define a minimum provenance schema and distinguish observed metadata from asserted metadata. Preserve original bytes and avoid presenting file timestamps, names, or MIME types as proof of source or capture time.

### Medium — storage lifecycle and operational error coverage

**Observation:** There is no user-facing backup, restore, delete, quota monitoring, storage-persistence request, or recovery workflow. Database version-change/blocked-upgrade and multi-tab lifecycle handling are not addressed. Storage errors are surfaced as generic messages.

**Impact:** Users have limited ability to understand quota exhaustion, recover from browser changes, or manage stored test material safely.

**Recommendation:** Add a lifecycle design and explicit error taxonomy before broadening the prototype. Test quota exhaustion, transaction abort, interrupted export, browser restart, storage clearing, and recovery from a separately preserved package.

## 3. Positive findings

- The file-size check occurs before reading the selected file into memory.
- The app uses Web Crypto SHA-256 and does not implement its own cryptographic primitive.
- Evidence bytes are retained rather than replaced by hashes alone.
- The register inserts filenames and metadata with DOM text nodes/textContent rather than interpreting them as HTML.
- Export is blocked when the local evidence/event records fail the prototype's verification.
- The UI clearly warns that storage is unencrypted and the prototype is not tamper-proof.
- The observed Termux digest matched the prototype's digest for the same synthetic sample.
- No external libraries, analytics, or intentional network calls are present in the reviewed HTML source.

These positive findings are limited to the inspected source and observed tests; they are not a security audit.

## 4. Test coverage gaps

The P4-001–P4-010 results are recorded in `TEST-RESULTS.md`. The following remain untested or out of scope:

1. Concurrent append from two tabs and overlapping store actions.
2. Strict package schema validation and altered package-header fields.
3. Duplicate IDs, duplicate sequence numbers, missing events, extra fields, malformed Base64, and truncated JSON.
4. Aggregate export size, many-record behaviour, memory pressure, and interrupted export.
5. Browser quota exhaustion, storage eviction, private/incognito context, and browser profile reset.
6. Backup, restore, staged recovery, and independent trust-anchor verification.
7. Unicode and cross-implementation canonicalisation test vectors.
8. Device/browser compatibility beyond the one observed Android/Chrome run.
9. Security review of a defined attacker model.
10. Reliable time, operator identity, source provenance, and chain-of-custody claims.

## 5. Recommended order of work — proposals only

1. **Requirements and threat model:** Define what the prototype is and is not intended to prove; identify attacker capabilities and trust boundaries.
2. **Trust-anchor design:** Specify independent checkpoints and verification/key-custody lifecycle.
3. **Data format design:** Specify strict versioned schemas, canonicalisation, manifest binding, and test vectors.
4. **Atomic append design:** Resolve concurrency and transaction consistency before adding multi-tab support.
5. **Storage lifecycle design:** Specify backup, restore, recovery, quota and loss handling.
6. **Scale strategy:** Define aggregate limits and assess incremental hashing/streamed packaging on Android.
7. **Targeted tests:** Add negative, concurrency, malformed-package, recovery, and memory tests using synthetic data only.

These are recommendations for Director review. They are not implementation authorisation.

## 6. Decision boundary

No prototype code changes were made as part of this review. The existing Phase 4 prototype remains a limited feasibility demonstrator. Any implementation of the recommendations above requires a separately defined scope and the Director's explicit approval. Phase 5, deployment, publication, paid services, and confidential evidence use remain unauthorised.
