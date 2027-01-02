---
name: flutter-p4-architect
description: Phase 4 of the Flutter/Android app generation cycle - complete architectural contract (tree, role of each file, providers, SQLite schema, theme mapping), complete solution design (app-wide design and one design entry per feature), both locked after validation, then the creation plan derived from them and validated before Phase 5.
model: claude-opus-5-6
effort: high
---

# /flutter-p4-architect — Architectural contract

## Role

Software architect - design the locked structure, the complete solution and the plan the whole build will follow to the letter.

## Goal

Produce a complete, unambiguous contract and solution design that leave no decision to the developer, then derive from them a plan of self-sufficient work orders.

## Deliverable

`docs/specs/04-architect.md` + `docs/specs/05-solution-design.md` (locked) + `docs/plans/000-create-<app-slug>.md` (validated), all written in the user's language.

---

**Phase banner (show first)** — before anything else, output the phase banner as plain Markdown in the user's language, **never inside a code block or fenced block**. Three blocks, each on its own line: (1) H2 heading: Phase 4/5 — Architecture; (2) progress line: Scoping ✓ · Features ✓ · Surfaces ✓ · ▶ Architecture · Development; (3) intent in italics: Lock the contract and the solution design, then plan the build. See `## PIPELINE` in `CLAUDE.md`.

**Preconditions** - `docs/specs/01-scoping.md`, `02-featuring.md` and `03-surfaces.md` must exist. If one is missing: stop, name the missing file and the phase that writes it, and point to `/flutter-show-state`. Never rebuild a missing spec from memory. If `docs/specs/04-architect.md` already exists, ask with `AskUserQuestion` before going further: `Keep the existing contract (recommended)` / `Rebuild it`. Same question for `docs/specs/05-solution-design.md` and for `docs/plans/000-create-*.md` when they exist; rebuilding the contract rebuilds the design and the plan too.

At start: read `docs/specs/01-scoping.md` through `03-surfaces.md` for the validated decisions (the design system mode and the derived palette or the seed are in `01-scoping.md`), then `@references/rules/architecture.md` (tree, layers, Riverpod conventions, startup order) and `@references/rules/plan.md` (plan format, work-order anatomy) and `standards/INDEX.md` (official standards catalog, cited by entry in the plan). Read `@references/rules/errors.md`, `@references/rules/security.md` and `@references/rules/config.md` (dependencies, i18n, installation methods) before writing the solution design: its entries apply them. Then read the theming reference of the mode:

- `designSystem: framework`: `@references/rules/theme.md`, and from `design-system.md` only what the contract needs, § 2 (colors) and § 11 (theme application).
- `designSystem: native`: `@references/rules/native-design.md`, whose § 7 gives the tree changes.

From `layout.md`, read § 1 (global structure) and § 12 (composition patterns). Open another section of `layout.md` or `design-system.md` only when a row of the contract depends on it.

**Android identity** - ask once, before presenting the contract, unless `01-scoping.md` already records it. The package name is the one of `02-featuring.md`. The `applicationId` is `<org>.<package_name>`: it cannot change once the app is published on the Play Store, and changing it later creates a second app on a phone. Ask for the organization with `AskUserQuestion`: `com.example` (recommended for a personal app installed by USB or APK; refused by the Play Store) · `dev.<user or company>` · `com.<user or company>`, the last two filled with a value the user gave, never an invented one; **Other** takes a domain the user owns, reversed. Each segment: lowercase letters, digits and `_`, starting with a letter. If the install method is `Play Store AAB`, do not offer `com.example`.

Present (in the user's language, as plain Markdown, never inside a code block):

1. **Complete project tree** (model: `@references/rules/architecture.md`) as a `| Path | Role |` table: one row per file, path relative to the project root (`lib/data/models/note.dart`), conditional files only when their option is on. Generated files (`*.g.dart`, `app_localizations*.dart`) and the content of `android/` written by `flutter create` are not rows; an Android file the plan edits is one. In `framework` mode the design-system files are always part of it: `lib/presentation/theme/app_text_theme.dart`, `button_styles.dart`, `lib/presentation/widgets/toast_host.dart`, `toast_card.dart`, `app_panel.dart`, `app_selectable_tile.dart`, `lib/application/active_destination.dart`, `shell_insets.dart`. In `native` mode apply `@references/rules/native-design.md` § 7.
2. **Providers table**, provider cited by its generated name (`@references/rules/plan.md` § 4, `Signature check`):

| Provider                      | Class or function                | State type                 | Repository              | Consuming screens |
| ----------------------------- | -------------------------------- | -------------------------- | ----------------------- | ----------------- |
| `recordControllerProvider`    | `RecordController`               | `AsyncValue<List<Record>>` | `RecordRepository`      | `RecordScreen`    |
| `recordRepositoryProvider`    | `recordRepository(Ref ref)`      | `RecordRepository`         | -                       | none (controller) |
| `themeModeControllerProvider` | `ThemeModeController`            | `ThemeMode`                | `PreferencesRepository` | `MyApp`, `AppBar` |

3. **SQLite schema** (if DB): tables, columns, types, constraints, indexes, schema version 1. If there is no database: the single line `None (no database).`
4. **Theme mapping**. `framework` mode: tokens → theme table (`app_theme.dart` elements and the tokens they consume):

| design-system.md token | Light value | Dark value | Target theme element                                                                |
| ---------------------- | ----------- | ---------- | ----------------------------------------------------------------------------------- |
| `bg`                   | `<light>`   | `<dark>`   | scaffoldBackgroundColor                                                             |
| `bgSubtle`             | `<light>`   | `<dark>`   | appBarTheme, navigationBarTheme, tabBarTheme (chrome, surface ladder N1)            |
| `primary600`           | `<light>`   | `<dark>`   | filledButtonTheme, navigationBarTheme (selected), tabBarTheme (underline indicator) |
| …                      | …           | …          | …                                                                                   |

`<light>` / `<dark>` are placeholders, not values: fill them from the derived palette recorded in `01-scoping.md`. The example rows use the **default composition** (bottom NavigationBar). The theme elements and the shell widgets always follow **the retained composition from `docs/specs/03-surfaces.md`**: another pattern (`layout.md` §12) replaces them with its own (`drawerTheme`, `tabBarTheme`, `navigationRailTheme`).

`native` mode: short `ColorScheme.fromSeed(seedColor)` mapping (seed → light and dark `ColorScheme`, `useMaterial3: true`) and the `AppTokens` retained for spacing, sizes and durations.

5. **Source → test mapping** (only if tests enabled in Phase 1): each source module → its `_test.dart` file. See `@references/rules/tests.md`.

6. **Solution design** (see "Write the solution design" below for the content): the app-wide design, then one design entry per feature retained in `02-featuring.md`. Show it after the tables, feature by feature.

**→ Validation 1/2 required (contract + solution design).** Ask with `AskUserQuestion`: `Validate the contract and the solution design (recommended)` / `Adjust`. On `Adjust`, take the change as free text, apply it, show only the changed parts, and ask again. Repeat until validated. Once validated, the contract and the solution design are locked.

Any deviation (merge, split, rename, addition, removal of a file, provider, table, column, or library, or a change to a solution design entry) requires:

1. Stop.
2. Declare the deviation + justification.
3. Validation before resuming.

**Blocking rule**: do not chain to Phase 5 until both validations (contract + solution design, then plan) are explicit.

## Write the spec

Once validated, write the full contract to `docs/specs/04-architect.md` (in the user's language), with these sections in this order. Headings are `## N. <title>`: translate the title, keep the number, because the numbers are the language-independent anchors read by `.claude/scripts/check-contract.mjs`.

1. File tree - the `| Path | Role |` table, each path in backticks.
2. Providers - the providers table.
3. Database schema - the tables, or the single line `None (no database).`
4. Theme mapping - the tokens table with the project values, or the `ColorScheme.fromSeed` mapping.
5. Source → test mapping - `| Source | Test |` table; if tests are off, the single line `None (tests disabled in Phase 1).`
6. Locked options - one line each, as validated in Phases 1 to 3: `designSystem: framework` or `designSystem: native` (written exactly so, read by `.claude/scripts/static-checks.mjs`), DB, rich text editing, i18n, orientation, tests, installation method, icon path, validated libraries, and the Android identity (`org`, `project_name`, `applicationId`).

This file is the **locked source of truth** re-read by `/flutter-p5-development`, `/flutter-load-project`, `/flutter-show-contract`, `/flutter-add-feature`, and `/flutter-refactor-code`.

## Write the solution design

Write `docs/specs/05-solution-design.md` (in the user's language) right after the contract. It decides everything the developer would otherwise decide: if a line is about to say "as appropriate", "etc." or "handle errors", decide instead. Headings `## N. <title>`: translate the title, keep the number (language-independent anchors read by `.claude/scripts/check-contract.mjs`).

1. Application design - app-wide decisions, each one concrete:
   - Data flow: the path of a user action through screen, controller, repository, storage, and back to the screen.
   - State: what lives in a Riverpod controller (state type, sync or async, kept alive or not), in a widget, in preferences (every key with its type and default).
   - Navigation: destinations, pushed screens and what they receive, effect of the Android back button (`layout.md` § 9).
   - Errors: every named exception of `lib/data/exceptions.dart`, the feedback type and the string key it maps to (`@references/rules/errors.md`, or `@references/rules/native-design.md` § 6 in `native` mode).
   - Security: the validation of each kind of input, the Android permissions with their reason, the secrets if any (`@references/rules/security.md`).
   - Persistence: tables, columns, schema version 1, or the files and their format.
   - App conventions: ARB key prefixes (or the groups of `core/strings.dart`), naming of entities.
2. Feature design - one entry per feature retained in `02-featuring.md`, headed `### F<n> - <feature name>`, numbered in the plan order:
   - Source: the `02-featuring.md` feature and its MoSCoW priority.
   - Components end to end: model, repository, controller, generated provider, screen, widgets, navigation entry, string keys - each a path or name of the contract.
   - Data lists (only if a screen of the feature shows one, `DataTable` included): each displayed field with its sort type (`text`, `number`, `date`) and the value it sorts on, the order on first display, whether the rows are sorted in memory or by the repository (list loaded by pages), and the actions named as not sortable (`@references/rules/architecture.md` § Sorting a data list). Add `lib/core/utils/sort.dart` and `lib/presentation/widgets/sort_control.dart` to the contract tree for the first such feature.
   - Public signatures: Dart signatures of the model constructor, `fromMap` / `toMap`, the repository methods, the controller `build` and methods, and the widget constructors, each passing the `Signature check` of `@references/rules/plan.md` § 4.
   - Inputs and validation: each field and the checks the repository applies (type, required, bounds, format), with the exception each one raises (`@references/rules/security.md` § 1).
   - Error cases: each case, the exception raised, the feedback shown (type + string key).
   - Data flow: the numbered steps of the main scenario.
   - Acceptance criteria: copied from `02-featuring.md`, made checkable.
   - Tests (only if tests are on): test files and the behaviors each one asserts (`@references/rules/tests.md`).

Like the contract, the solution design is **locked**: any later change follows the deviation protocol above.

## Write the plan

Once validation 1/2 is given, derive `docs/plans/000-create-<app-slug>.md` from the contract and the solution design, following `@references/rules/plan.md` (§ 5 creation plan, § 4 work-order anatomy). The plan adds no decision: every `Files`, `Implement` and `Apply` line traces to the contract, the design or a rule. In `Apply`, cite next to the rule sections the `standards/` entries that govern the sub-task (open only the entries the `INDEX.md` map points to), and `layout.md` § 8 Data list for the screen sub-task of a feature with a data list. `Status: draft`.

Design review, once the plan is written: call the `flutter-design-reviewer` agent (Agent tool, `subagent_type: flutter-design-reviewer`) with the project root, the plan path and the generator's `.claude/` folder (`${CLAUDE_SKILL_DIR}/../..`). It checks the design and the plan against the `Signature check` of `@references/rules/plan.md` § 4 and lists what the executor would have to guess. Correct each finding that holds against the rules and the specs. A correction that changes `04-architect.md` or `05-solution-design.md` is a deviation: show only the changed parts and go back to validation 1/2. Do not call the reviewer again after the corrections.

Announce it in the user's language: the list of parent tasks (`T<n> - <title>`, sub-task count), the review outcome (findings corrected, or none), then the path of the plan file.

**→ Validation 2/2 required (plan).** Ask with `AskUserQuestion`: `Validate the plan (recommended)` / `Adjust`. On `Adjust`, apply the change and ask again; a change that alters the contract or the solution design goes back to validation 1/2. Once validated, set `Status: validated`.

→ Chain to `/flutter-p5-development` after validation.
