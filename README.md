# CHRONOS Workbench

**CHRONOS Evidence Intelligence & AI Evaluation Workbench**

CHRONOS is an evidence-first workbench intended to preserve AI interaction evidence, extract verifiable facts, investigate patterns and contradictions, and produce traceable analytical findings.

## Governing principle

Conclusions must be traceable to preserved evidence. Hypotheses must be labelled as hypotheses, not presented as facts.

## Investigation workflow

**Observe → Understand → Investigate → Challenge → Conclude**

The planned analytical scope covers:
1. Individual interactions
2. Evidence cases (the central unit of investigation)
3. Longitudinal intelligence across cases

## Project status

Research and feasibility assessment (Phase 1) and Technical Specification v0.2 (Phase 2) are complete and approved. The separate GitHub repository foundation (Phase 3) has been established. Limited Phase 4 feasibility prototype implementation has been authorised. Initial source is isolated on `phase-4-feasibility-prototype`; browser/device validation remains pending.

See [CURRENT-STATUS.md](CURRENT-STATUS.md), [PROJECT-MASTER.md](PROJECT-MASTER.md), and [TECHNICAL-ROADMAP.md](TECHNICAL-ROADMAP.md).

## Authority and operating constraints

The human Project Director retains final decision-making authority. Android-first; zero spending; no paid APIs, subscriptions, hosting, or unexpected billing. No deployment, publication, or spending without separate explicit authorisation. Phase 4 prototype coding is authorised only within the scope recorded in `DECISION-LOG.md`.

The original `DiasporaBridge-Global/CHRONOS` repository is separate and must remain untouched by work in this repository.

## Specification

Technical Specification v0.2 is approved and retained by the Project Director. Its exact source text has not been copied into this repository; do not reconstruct or silently alter it. Any future design amendments must be recorded separately and approved.

## Integrity direction under evaluation

Planned validation includes SHA-256 evidence-file integrity, SHA-256 hash chaining for recorded sequences, preservation of original bytes, independent export/restore verification, and recording algorithm identifiers and verification results. A hash chain stored only alongside the data it protects is not, by itself, sufficient to detect coordinated rewriting; external trust anchors require separate design and validation.

## Repository map

- `PROJECT-MASTER.md` — project charter and governing constraints
- `CURRENT-STATUS.md` — verified project position
- `DECISION-LOG.md` — approved decisions and boundaries
- `TECHNICAL-ROADMAP.md` — phases and technical direction
- `HANDOVER.md` — continuity notes
- `TEST-RESULTS.md` — test evidence (currently no prototype tests performed)
- `CHANGELOG.md` — repository changes
- `docs/` — specifications, architecture, research, security, verification
- `prototype/` — reserved for an authorised feasibility prototype
- `tests/` — reserved for authorised tests
