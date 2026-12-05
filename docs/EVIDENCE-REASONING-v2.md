# CHRONOS Evidence Reasoning v2 and Document Extraction

**Status:** Implemented on `feat/chronos-intelligence-engine-v1` for review. Not merged or released.

## Evidence reasoning

`app/chronos-reasoning.js` is a deterministic, dependency-free reasoning layer that accepts candidate claims extracted from preserved evidence.

- Builds provenance-linked claim nodes, retaining source IDs, character offsets and document locations.
- Creates typed cross-source relationship edges, separating possible conflicts from related statements.
- Identifies shared entity strings, lexical overlap and differing extracted numeric values or negation polarity.
- Extracts explicit ISO dates and English month-name dates with validated calendar values.
- Produces a chronologically sorted event list with source ID, claim ID and character-span references.
- Provides an immutable human-review decision record for accepted, rejected or amended candidate claims.

## PDF and DOCX extraction

`app/chronos-document-extract.js` adds local, dependency-free extraction adapters:

- DOCX: reads the ZIP central directory, extracts `word/document.xml`, and maps extracted text to Word paragraph numbers and character offsets. Supports stored and DEFLATE ZIP entries.
- PDF: reads page objects and referenced content streams, supports uncompressed streams and FlateDecode streams, and extracts common PDF literal/hex text-showing operands. Page text is mapped to parsed PDF page objects.
- UTF-8 text formats continue through the same extraction interface.
- Original evidence bytes remain unchanged in local storage and retain their original SHA-256 digest. Extracted text is a derived analysis view, not a replacement for the evidence.

## Human review and audit

The case workspace now exposes Accept, Reject and Amend controls for extracted candidate claims. A reviewer identity is required. Each decision is stored as a separate observation record with the source evidence ID, claim ID, original wording, reviewed wording, decision and timestamp. The existing event hash chain records each decision. The original evidence and original candidate claim are not overwritten; later review decisions append new records.

## Important extraction limits

- PDF extraction is best-effort, not a full PDF renderer. Scanned/image-only PDFs, OCR, compressed object streams, complex font ToUnicode maps, unusual encodings, annotations and reliable table reconstruction are not supported. A file may contain text that this adapter cannot decode. Verify extracted text against the preserved original.
- DOCX paragraph text is supported, but tables, headers, footers, comments, footnotes, tracked-change semantics, embedded objects and printed-page layout are not yet extracted.
- Encrypted PDFs/DOCX archives are rejected. Per-file size is limited to 25 MiB and extracted output is bounded.
- Extraction does not establish authenticity, completeness or legal/forensic admissibility.

## Reasoning boundaries

This is not semantic AI, causal inference, source authentication or proof of corroboration. Entity matching, lexical overlap and polarity are heuristics. Relative dates, ambiguous locale dates and unit conversion are not normalized. All graph edges, timeline entries and candidate claims require human review.

## Validation

CI runs document extraction tests, v1 engine tests, v2 graph/timeline tests, integrity smoke tests, the 36-case legacy regression harness and anchor-service tests. The extraction tests cover DOCX paragraph provenance, a basic PDF page, encrypted/unsupported PDFs and invalid inputs.
