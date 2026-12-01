# CHRONOS Continuity Handover

**Handover date:** 1 December 2026

## Project
CHRONOS Evidence Intelligence & AI Evaluation Workbench.

## Authority
The human Project Director is the final decision-maker. Follow the project constraints in PROJECT-MASTER.md.

## Current position
- Phase 1 research/feasibility: complete.
- Phase 2 Technical Specification v0.2: approved; exact source retained separately by the Director.
- Phase 3 repository/documentation foundation: in progress.
- Phase 4 limited feasibility prototype: approved in principle; implementation not authorised.
- Phases 5–10: not started.

## Repositories
- Active private repository: https://github.com/Chronos-Research/chronos-workbench
- Original repository to leave untouched: https://github.com/DiasporaBridge-Global/CHRONOS

## Key decisions
Separate ownership; accept unencrypted local MVP storage/exports with prominent warnings; prototype approved in principle but not implementation; Android-first; zero spending; no paid APIs/subscriptions/hosting; Director retains final authority.

## Design direction
Three investigation levels: individual interaction, evidence case (central unit), and longitudinal intelligence across cases.

## Technical validation direction
IndexedDB preferred as initial baseline; OPFS experimental; validate incremental SHA-256 against Web Crypto and Termux sha256sum; metadata canonicalisation unresolved; staged IndexedDB recovery; preserve historical IDs and record recovery activity; independently validate exports; use external trust anchors for stronger tamper-evidence.

## Safety and confidentiality
Do not expose unpublished specimens, SPEC-005 (the public specimen archive is closed at SPEC-004), private correspondence, confidential notes, credentials, tokens, or private research to external AI systems. Do not place secrets or sensitive source evidence in the repository.

## Documentation foundation review
The initial repository foundation is now present and verified: eight core Markdown documents and seven directory placeholder files (15 files total). The core documents were reviewed for consistency. Governing decisions, confidentiality boundaries, phase status, and the prohibition on unauthorised implementation are aligned. Reserved directories remain intentionally empty.

Phase 3 remains in progress only in the sense that the exact approved Technical Specification v0.2 source has not yet been added and verified. The source must be supplied from the Director's retained copy; it must not be reconstructed from summaries.

## Immediate next steps
1. When the Director chooses to provide the exact Technical Specification v0.2 source, add it under `docs/specifications/` and verify it against the retained original.
2. Obtain separate explicit authorisation before any prototype coding or tests.
3. Update status and decision records as work is completed; never mark planned work complete without evidence.
