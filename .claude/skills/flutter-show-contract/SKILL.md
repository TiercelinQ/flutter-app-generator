---
name: flutter-show-contract
description: Show the complete validated architectural contract (Phase 4) — tree with the role of each file, providers, and SQLite schema. Reads docs/specs/04-architect.md.
model: claude-haiku-5-5
effort: high
---

# /flutter-show-contract — Validated architectural contract

## Role

Contract reporter.

## Goal

Display the locked contract from the source of truth.

## Deliverable

The contract on screen (in the user's language).

---

Read `docs/specs/04-architect.md` (the locked source of truth) and display the complete validated tree with the role of each file, followed by the providers table, the SQLite schema (if DB), the theme mapping (tokens → theme table in framework mode, or the seed in native mode), and (if tests) the source→test mapping.

If `docs/specs/04-architect.md` does not exist and no contract has been validated in session yet: `No validated contract — Phase 4 not reached.`

Do not append the `/flutter-save-session` · `/flutter-show-state` · `/flutter-show-contract` reminder after this reply.
