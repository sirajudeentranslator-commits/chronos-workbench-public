# CHRONOS Evidence Reasoning v2

**Status:** Implemented on `feat/chronos-intelligence-engine-v1` for review. Not merged or released.

## Added in this milestone

`app/chronos-reasoning.js` is a deterministic, dependency-free reasoning layer that accepts candidate claims already extracted from preserved evidence.

- Builds provenance-linked claim nodes, retaining source IDs and optional character offsets.
- Creates typed cross-source relationship edges, separating possible conflicts from related statements.
- Identifies shared entity strings, lexical overlap and differing extracted numeric values or negation polarity.
- Extracts explicit ISO dates and English month-name dates with validated calendar values.
- Produces a chronologically sorted event list with source ID, claim ID and character-span references.
- Provides an immutable human-review decision record for accepted, rejected or amended candidate claims. The original source text remains unchanged.

## Important boundaries

This is not semantic AI, causal inference, source authentication or proof of corroboration. Entity matching, lexical overlap and polarity are heuristics. Relative dates, ambiguous locale dates, unit conversion and date-only claims without a year are not normalized. All edges and timeline entries require human review.

## Integration contract

The module consumes claim objects from the existing v1 extraction layer and is now invoked by the case-workspace analysis flow. The UI displays cross-source relationship edges and an explicit-date timeline alongside v1 findings. The combined v1 extraction result and v2 reasoning result are saved together in the provenance-linked analysis record. Reviewer decisions are currently exposed as an immutable API record; durable reviewer-decision persistence and a dedicated accept/reject/amend interface remain outstanding.

## Document extraction status

PDF and Office extraction are not silently approximated. Reliable extraction needs format-aware parsers and page/paragraph location mapping. This repository milestone does not yet claim PDF/DOCX extraction. Until those adapters are implemented and tested, unsupported binary files remain unsupported by the v1 analysis UI.

## Validation

CI now runs `tests/reasoning-engine.test.cjs` alongside the existing integrity, v1 engine, legacy regression and anchor-service suites. The tests cover graph provenance, cross-source conflict candidates, unrelated-claim filtering, same-source exclusion, timeline normalization, review immutability and input limits.