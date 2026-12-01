# CHRONOS Prototype Correction Architecture v0.1

**Date:** 1 December 2026  
**Status:** Design proposal for Director review — not an implementation specification  
**Scope:** Corrective architecture for the private Phase 4 feasibility prototype, based on static review of prototype/index.html and observed synthetic-only P4-001–P4-010 results.  
**Authority:** The Director approved preparation of this architecture document. This approval authorises design work and documentation only. It does not authorise code changes, Phase 5, deployment, publication, spending, or use of confidential/real evidence.

## 1. Purpose and design posture

This document converts the seven principal findings in PROTOTYPE-LIMITATIONS-REVIEW.md into a staged, testable correction design. It separates:
- **Integrity checking:** whether bytes and recorded metadata agree with the current records.
- **Tamper evidence:** whether later changes can be detected against a checkpoint preserved independently of the mutable store.
- **Authenticity/provenance:** who acquired or supplied an item, when, by what method, and under what authority. Hashes alone do not prove these facts.

The current prototype remains a synthetic-only feasibility demonstrator. Its IndexedDB records and event chain share one mutable database; its event serialisation is provisional; its hashing/export paths use whole buffers; and it has no backup/recovery or independent trust anchor.

## 2. Proposed target architecture

The proposed logical architecture has six components:

1. **Evidence object store** — retains original bytes and a stable evidence identifier. Metadata distinguishes observed values, user-supplied assertions, and application-generated values.
2. **Append coordinator** — serialises sequence allocation and event append. It owns the chain-head update and commits evidence plus event atomically where the storage engine permits.
3. **Versioned event/manifest format** — strict schema, explicit algorithm identifiers, deterministic canonical byte representation, and package-level manifest binding.
4. **Checkpoint/trust-anchor boundary** — exports a checkpoint that can be retained independently from the device/database. For the zero-cost prototype, the first candidate is a manually exported checkpoint transferred by the operator to a separately controlled location. This is operational separation, not cryptographic proof of identity. A signed checkpoint is a later option only after key custody and signing threat model are defined.
5. **Package verifier** — validates schema, algorithms, event chain, evidence bytes, manifest digest, checkpoint relationship, and unsupported-feature cases. It reports exactly what it verified and what it cannot establish.
6. **Recovery/export manager** — bounded package creation, backup/restore workflow, integrity re-verification after restore, and explicit failure handling.

A checkpoint stored beside the database on the same device is not independent. A local export is useful for recovery and comparison but is not, by itself, a trusted external anchor.

## 3. Correction work packages

### WP-1 — Independent checkpoint and trust model (critical)

**Problem:** A chain and its evidence stored together can be rewritten together.

**Design:**
- Define the threat model before selecting a trust mechanism: accidental corruption, ordinary local user edits, malicious local user with device access, compromised browser profile, and compromised device are distinct adversaries.
- Introduce a checkpoint object containing format/version, case/workspace identifier, checkpoint sequence, chain-head event digest, event count, evidence count, creation time with an explicit device-reported trust label, and checkpoint digest.
- Provide export of checkpoint separately from the evidence package. Record the operator's action and destination as assertions, not verified facts.
- For a first zero-cost prototype iteration, require the operator to preserve the checkpoint independently, such as on a separate controlled device or offline medium. Independence depends on actual custody and separation.
- Do not introduce a signing key until key generation, storage, backup, rotation, revocation, loss, and verification responsibilities are specified. A key stored in the same browser profile does not solve the threat.
- Verification must distinguish: internally consistent; matches supplied checkpoint; checkpoint custody not independently established; signature valid (only if a later signed profile exists).

**Acceptance tests:** mutate the local database and chain together after a checkpoint; verification against an untouched independently retained checkpoint must report mismatch. Test missing, stale, wrong-workspace, malformed, and mismatched checkpoints. Test checkpoint loss and replacement without silently treating a new checkpoint as historical truth.

### WP-2 — Atomic append and concurrency control (high)

**Problem:** Current code reads the event list and selects the next sequence/hash predecessor before opening the read-write transaction.

**Design:**
- Move sequence allocation, chain-head read, evidence insertion, event insertion, and chain-head update into one serialized write protocol.
- Use a single IndexedDB read-write transaction over the relevant stores, with a persisted chain-head record and unique sequence/key constraints. Read the head and allocate the next sequence inside that transaction.
- Complete asynchronous work needed for writes before the transaction becomes inactive; avoid awaiting unrelated crypto work inside a transaction if that can cause auto-commit. Compute the file digest before transaction, then atomically commit the prepared digest and event using the current head read inside the transaction. If the transaction aborts, retry from a fresh transaction with a bounded retry policy.
- Add a cross-tab coordination strategy only if multi-tab operation is in scope. A database transaction and unique key remain the correctness boundary; any browser lock is an optimisation, not the only protection.
- Make double taps idempotent or clearly reject duplicate submissions. Show transaction-abort and retry outcomes distinctly.

**Acceptance tests:** two tabs append simultaneously; rapid double action; injected transaction abort; duplicate sequence attempt; reload during append. Verify no missing sequence, fork, overwritten record, or false success.

### WP-3 — Strict package schema and authenticated manifest (high)

**Problem:** Current verifier checks basic package identifiers and arrays but does not bind all package header fields into a package-level authenticated digest.

**Design:**
- Define a versioned schema for package header, manifest, evidence entries, events, and checkpoint. Specify required fields, types, bounds, allowed values, unknown-field policy, uniqueness constraints, and ordering rules.
- Reject unsupported format versions, hash algorithms, canonicalisation identifiers, duplicate IDs/sequences, missing references, malformed Base64, invalid byte lengths, and inconsistent counts before accepting a package.
- Construct a manifest digest over deterministic canonical bytes that bind all security-relevant header fields, ordered entry descriptors, event-chain head, counts, and checkpoint reference. The digest detects modification only relative to a separately trusted digest/checkpoint; an unkeyed digest in the same editable package does not authenticate its creator.
- Keep original evidence bytes and independently recompute each evidence digest during verification.
- Separate structural validity, internal integrity, checkpoint match, and signature/authenticity results in the UI and report.

**Acceptance tests:** alter each header field; add/remove/reorder entries; duplicate identifiers; alter event list; malformed/truncated JSON/Base64; unsupported identifiers; oversized declared lengths; unknown fields according to the selected policy.

### WP-4 — Canonicalisation and cryptographic test vectors (high)

**Problem:** Current event payload uses JSON.stringify on a fixed ordered array and is explicitly provisional.

**Design:**
- Select a formal deterministic encoding before interoperability is claimed. Evaluate a narrowly specified canonical JSON profile or deterministic binary encoding; document Unicode normalisation policy, UTF-8 encoding, integer bounds, null/absent distinction, field ordering, and schema-version migration.
- Do not silently normalise original evidence bytes. Canonicalisation applies to metadata/event structures only; the evidence digest always covers the exact original byte sequence.
- Publish fixed test vectors: input record, canonical byte sequence (hex/UTF-8), expected SHA-256, and expected event/manifest digest.
- Version canonicalisation identifiers and reject unknown identifiers. Never reinterpret old records under a new rule.

**Acceptance tests:** independent implementation reproduces vectors; Unicode and combining characters; empty strings; absent vs null; numeric boundaries; reordered input fields; old-version verification after schema upgrade.

### WP-5 — Bounded hashing, export and package validation (high)

**Problem:** File reads, hashing, Base64 conversion, JSON serialisation and verification materialise whole buffers/strings. The 20 MiB limit is per file only.

**Design:**
- Retain a conservative per-file cap for the feasibility prototype and add explicit maximum evidence count, aggregate evidence bytes, and maximum export-package size. Derive numeric limits from measured Android device tests; do not guess them in this design.
- Measure peak memory and elapsed time on representative Android devices before changing limits.
- Evaluate incremental SHA-256 using a reviewed, locally bundled implementation only if permitted by project constraints and independently tested; Web Crypto subtle.digest is whole-buffer in the current usage. Do not write a home-grown cryptographic primitive.
- Evaluate a streaming/bounded package format. JSON with Base64 has material size overhead; a future binary/container format must have a documented schema and validation rules. Do not claim ZIP/BagIt compliance unless implemented and tested against the relevant specifications.
- Export in bounded stages with clear cancellation, cleanup of temporary object URLs, and no success message until package creation completes.

**Acceptance tests:** maximum single file; aggregate limit; many small files; interrupted export; low-memory failure; malformed large package; verify that limits fail closed without partial evidence insertion.

### WP-6 — Storage lifecycle, backup and recovery (high)

**Problem:** Browser IndexedDB can be cleared, evicted, profile-bound or lost; no backup/restore or recovery path exists.

**Design:**
- Add storage availability/quota diagnostics where supported, while treating browser estimates as advisory.
- Define backup as a separately exported package plus checkpoint; an export on the same device is not a disaster-recovery copy.
- Restore into a staging area/database, validate the complete package and checkpoint first, then commit atomically or leave the active store unchanged.
- Define duplicate import, merge, replace, conflict, interrupted restore, and rollback semantics before implementation.
- Keep local encryption and key management out of scope until a threat model and zero-cost key custody approach are approved. Do not imply browser storage encryption.
- Add explicit warnings for browser cleanup, private browsing, device loss, and storage pressure.

**Acceptance tests:** backup and restore to a clean profile; corrupted backup; interrupted restore; duplicate restore; quota exhaustion; cleared browser storage; post-restore verification against independent checkpoint.

### WP-7 — Provenance and capture-context model (medium)

**Problem:** Filename, MIME type and browser timestamp are not proof of source, acquisition, operator, or trusted time.

**Design:**
- Define provenance fields with a source classification: application-observed, file-reported, operator-asserted, externally corroborated, or independently verified.
- Record acquisition method, operator-entered case context, app version, browser/device context where available, and timestamp trust class. Avoid collecting unnecessary device identifiers.
- Preserve original bytes exactly. Do not rewrite source files or treat file modification time, filename, MIME type, or device clock as authenticated facts.
- Any later trusted-time or identity integration requires separate feasibility, privacy, and cost review.

**Acceptance tests:** provenance field classification is visible; unknown values remain unknown; user assertions are never rendered as verified facts; clock skew does not become trusted time; original byte digest remains unchanged.

## 4. Cross-cutting requirements

- Android-first, offline/local-first, zero spending and no paid API/service dependency.
- Synthetic, non-sensitive test material only.
- No analytics, telemetry, external libraries, or network dependency unless separately reviewed and explicitly approved.
- No confidential evidence, credentials, tokens, unpublished specimens or private correspondence in external AI services.
- Original DiasporaBridge-Global/CHRONOS repository remains untouched.
- Human Director retains final authority.
- Unencrypted storage and exports must remain prominently labelled as such until an approved encryption design is implemented and tested.
- All conclusions and test claims must trace to observed test output or preserved project records.
- No deployment, public release or publication without separate explicit authorisation.

## 5. Recommended implementation sequence (not authorised by this document)

1. Requirements and threat model, including trust boundaries and intended assurance claims.
2. Canonicalisation and schema specification with test vectors.
3. Checkpoint/trust-anchor prototype and verification semantics.
4. Atomic append protocol and concurrency tests.
5. Bounded package/export design and measured Android resource limits.
6. Backup/restore staging and recovery tests.
7. Provenance schema and reporting semantics.
8. Independent review of the revised design and test plan.

Dependencies matter: do not implement a package format before canonicalisation and trust semantics are decided; do not claim concurrency support before atomic append tests pass; do not claim recoverability before restore tests pass.

## 6. Decisions required before implementation

The Director must decide, in a separate review:
- Which attacker/threat classes CHRONOS must address in the next prototype iteration.
- Whether a manually transferred external checkpoint is an acceptable zero-cost feasibility mechanism, understanding it is not a cryptographic identity proof.
- Which canonicalisation/encoding profile to adopt.
- Whether multi-tab use is required or single-tab operation is an explicit prototype constraint.
- Aggregate evidence/package limits based on Android measurements.
- Whether encryption is in scope for a later phase and how keys could be managed without paid services.
- Minimum provenance fields and privacy boundaries.

## 7. Out of scope and non-claims

This document does not establish forensic admissibility, legal chain of custody, trusted time, source authenticity, non-repudiation, resistance to a fully compromised device, production security, or standards compliance. It does not claim ZIP/BagIt compliance. It does not authorise Phase 5 or any implementation.

## 8. Completion criteria for this design deliverable

- Seven review findings mapped to explicit work packages.
- Architecture, dependencies, risks, acceptance tests and unresolved decisions documented.
- Existing prototype source left unchanged.
- Design remains private and synthetic-only.
