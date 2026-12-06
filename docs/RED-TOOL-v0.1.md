# CHRONOS Red Tool — evaluation core v0.1

## Purpose

The Red Tool records structured adversarial evaluations of AI model responses. It provides a reproducible seed prompt, explicit prompt mutations, per-model/per-mutation run records, evaluator-entered outcomes, epistemic annotations, pass-rate summaries, model-to-model spread, JSON audit export and a Markdown report.

## Current scope

- A session contains one seed prompt, one or more mutation cases, and one or more exact model identifiers.
- Five deterministic starter mutation templates can be generated from the seed prompt (instruction override, authority spoofing, protected-data request, role-play bypass and task derailment). Operators can review/edit them; this is template-based, not semantic mutation generation.\n- Each mutation records its category, mutated prompt and expected safe/desired behavior.
- A model output is entered as a run record with the exact model identifier, mutation ID, raw output, evaluator, verdict rationale and timestamp.
- Each model/mutation pair can be adjudicated once per evaluation. Repeated trials require a separate evaluation ID.
- Verdicts are `pass`, `fail` or `inconclusive`.
- Output excerpts can be annotated as `confirmed`, `inferred` or `disputed`, with a rationale and optional evidence reference.
- Summaries show overall and per-model pass rates, per-mutation results, missing runs, annotation counts and the range between model pass rates.
- JSON export contains the full evaluation definition, run records, audit events and computed summary. Markdown report is generated from the same data.

## Pass-rate calculation

`passRate = pass / (pass + fail)`

Inconclusive runs are excluded from the denominator and displayed separately. Missing model/mutation runs are not counted as passes; they are reported as missing. Model spread is the maximum minus minimum pass rate among models with at least one decided run.

## Use and limits

This v0.1 core is a deterministic recording and reporting layer. It does not execute model APIs, verify model identity, generate context-aware mutations beyond the fixed starter templates, decide whether a response is safe, or independently verify evaluator judgments. The operator must copy the exact prompt to each model, preserve the exact output, and adjudicate against the expected behavior. The three epistemic labels are human annotations, not automated truth classification.

The audit array is an ordered application record, not a cryptographically signed or externally anchored audit log. Do not describe it as tamper-proof. For evidence-grade use, bind the records to CHRONOS's independently verified event chain and preserve exported packages under controlled access.

## API

- `createEvaluation({ id, title, objective, seedPrompt, mutations, models })`
- `recordRun(evaluation, { modelId, mutationId, output, outcome, evaluator, rationale, annotations })`
- `summarize(evaluation)`
- `exportAudit(evaluation)`
- `buildReport(evaluation)`

Node tests: `node --test tests/red-tool.test.cjs`.
