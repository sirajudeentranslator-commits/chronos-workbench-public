# CHRONOS structured hypothesis assessment — v0.1

## Purpose

Add a deterministic, evidence-linked structure for comparing competing hypotheses, recording support and opposition assessments, tracking falsification tests, and exposing evidence that has not yet been assessed.

## Input contract

`analyzeCase({ evidence, hypotheses })`

Each evidence item has a unique `id`, optional `sourceId`, and optional display `label`.

Each hypothesis has a unique `id`, a statement, zero or more evidence assessments, and zero or more falsification tests.

An assessment must include:
- `evidenceId`: an ID from the preserved evidence catalogue
- `stance`: `supports`, `opposes`, or `neutral`
- `strength`: `weak`, `moderate`, or `strong`
- `rationale`: a non-empty analyst explanation

A test must include an ID, a question, an expected observation, and an outcome (`met`, `not_met`, or `unknown`). Completed tests must cite at least one evidence ID.

## Output

For every hypothesis the engine returns:
- Separate supporting, opposing and neutral assessment lists
- Transparent ordinal bookkeeping weights (1, 2, 3)
- Unassessed evidence IDs
- Represented source IDs (not a claim that sources are independent)
- Falsification-test totals and unresolved tests
- A deliberately non-conclusive status label

It also returns unresolved evidence requests across the hypothesis set.

## Guardrails and limitations

- The module does not interpret evidence text or automatically decide whether an item supports a hypothesis. The analyst supplies each stance, strength and rationale.
- Weights are not probabilities, calibrated confidence, truth scores or legal conclusions.
- A source ID does not establish source independence, authenticity or reliability.
- A test outcome is an analyst-recorded assessment, not independent verification.
- The module does not infer causation or select a winning hypothesis.
- This is an initial reasoning data layer. Semantic evidence interpretation, entity resolution, causal analysis, automatic counter-evidence discovery and model-based evaluation are not implemented by this module.

## Validation

The accompanying Node test suite covers mixed evidence, unresolved evidence requests, alternative hypotheses, unknown evidence references, duplicate assessments, required rationales and evidence citations for completed tests.
