# CHRONOS Intelligence Engine v1

**Status:** Implemented on feat/chronos-intelligence-engine-v1 for review. Not merged or released.

## Purpose

The first intelligence engine milestone turns preserved, UTF-8 text evidence into traceable analytical leads. It is deterministic and intentionally conservative. It does not use an LLM, claim to establish truth, or replace human investigation.

## Current workflow

1. Preserve source files in a case. The application records original bytes and SHA-256 digests.
2. Select one or more preserved text sources in the Intelligence Engine panel.
3. The application decodes supported UTF-8 text files and passes source IDs, filenames and text to app/chronos-engine.js.
4. The engine extracts sentence-level candidate claims, named-entity-like strings, date mentions and numeric mentions.
5. It compares claims across different sources and flags possible polarity or numeric differences, plus lexical corroboration candidates.
6. The full result, engine version and evidence IDs are stored as an analysis record in the existing case record/event chain.

## Supported text inputs

UTF-8 text files with common text MIME types and extensions: .txt, .md, .csv, .json, .xml, .html, .htm. Each selected source is limited to 2 MiB for this initial UI path; total analysis input is limited to 500,000 characters and 30 sources.

PDF, image, audio and video OCR/transcription are not implemented in this milestone. Such files are skipped with an explicit reason rather than silently interpreted.

## Analytical outputs

- Candidate claims: sentence excerpts with source ID, source label, detected entities, dates and numbers.
- Possible contradictions: cross-source similar statements with different polarity or extracted numeric values.
- Corroboration candidates: similar cross-source statements with matching polarity and no detected numeric difference.
- Entity index: detected entity-like strings linked back to candidate claims and evidence IDs.

## Critical interpretation limits

- A candidate claim is an extracted statement, not a verified fact.
- A contradiction is a review lead, not proof that either source is false.
- Similar wording is not independent corroboration unless source independence and provenance are separately established.
- Similarity values are lexical overlap scores, not calibrated probabilities or confidence in truth.
- Simple negation detection can miss scope, sarcasm, modality, temporal qualifiers, paraphrases, and domain-specific meaning.
- Entity extraction uses capitalization heuristics and is not named-entity recognition.
- Date and number extraction is pattern-based and does not normalize locale, units, currencies or time zones.
- The engine does not infer causality, determine source credibility, authenticate authorship, or issue legal/forensic conclusions.
- Automated results must be reviewed by a human before they are promoted to claims, hypotheses or conclusions.

## Security and data handling

The engine runs locally in the browser and has no network calls or external model dependency. Analysis records are stored in the same IndexedDB-backed case record store and included in existing integrity verification and export mechanisms. This does not add encryption at rest. Continue using synthetic, non-sensitive data until the product security work is complete.

## Test coverage

tests/intelligence-engine.test.cjs covers source provenance, extraction, polarity differences, numeric differences, corroboration candidates, same-source exclusion, duplicate IDs, empty input and size limits. CI runs this suite alongside the existing integrity and legacy regression suites.

## Next engine milestones

1. Robust text extraction adapters for PDF and office documents, with page/paragraph provenance.
2. Human-review workflow to accept, reject or amend candidate claims without altering source text.
3. Claim normalization and semantic comparison with explicit model/version/prompt traceability if an LLM is later approved.
4. Evidence graph with typed edges and provenance for every inferred relationship.
5. Temporal normalization, timeline reconstruction and unit-aware numeric comparison.
6. Evaluation corpus with precision/recall measurements and false-positive/false-negative review.
7. Independent evaluator and adversarial test suite.
