# Changelog

All notable changes to this generator are documented in this file.
The format is based on Keep a Changelog, and this project adheres to Semantic Versioning.
(This is the changelog of the **generator** itself, distinct from the `docs/release/CHANGELOG.md` of each generated app.)

## [3.0.1] - 2027-01-02
### Changed
- `references/rules/architecture.md` states the limit of portrait only: Android 16 and later ignore the lock on a display at least 600 dp wide, so every screen stays usable in landscape. `flutter-p1-scoping` says it in the option.
- `references/rules/architecture.md` states why repositories are concrete classes and navigation goes by index, against the Flutter guide.
- The two agents carry `effort: high`, like `flutter-p5-development`; until now they followed the setting of the session.

## [3.0.0] - 2027-01-02
### Added
- `.claude/references/rules/plan.md`: single source of every plan of a generated app. Plans live in `docs/plans/` as `NNN-<type>-<slug>.md` (`create`, `feature`, `fix`, `refactor`; `000` reserved for the creation plan), each sub-task a self-sufficient work order, with ticking, stop conditions and resume. Its "Signature check" lists the signatures the tooling would refuse.
- `.claude/agents/flutter-executor.md`: Sonnet sub-agent that executes one parent task of a validated plan to the letter and stops on a missing decision. `.claude/agents/flutter-design-reviewer.md`: read-only Sonnet agent called once before a plan is validated (Phase 4, `flutter-add-feature`, `flutter-fix-issue`, `flutter-refactor-code`).
- `flutter-p4-architect` writes `docs/specs/05-solution-design.md` (app-wide design and one entry per feature) and the creation plan, with two blocking validations: contract and solution design, then plan.
- `.claude/scripts/`: `read-section.mjs` (only the requested sections of a Markdown file), `outline.mjs` (public outline of the code, without bodies), `check-contract.mjs` (files of the contract present, sections of the specs) and `write-delivery-files.mjs` (delivered `.claude/` files, from `.claude/templates/delivery/`).
- `.claude/standards/`: catalog of official standards, `INDEX.md` plus `dart.md`, `flutter.md`, `riverpod.md` and `android.md` (15 entries each). Each entry quotes its official source page and a check date; the rules win. Plan sub-tasks may cite an entry in `Apply`.
- One sort implementation for every data list and `DataTable`, in both design system modes (`lib/core/utils/sort.dart`, `sort_control.dart`, `references/rules/architecture.md`); `flutter-p4-architect` records the sort type of each field and `verification.md` §B.6 checks it.

### Changed
- **BREAKING:** batches and calibration are removed (`## CALIBRATION`, the batch tables of `rules/architecture.md`, the tests batch, `Batch N/[total]`). The creation plan runs T1 foundations (`flutter create`, `pubspec.yaml`, `analysis_options.yaml`, Android files, `flutter pub get`), T2 core, then option tasks and one task per feature end to end, each with its tests.
- **BREAKING:** the rules move from `.claude/rules/` to `.claude/references/rules/`. Claude Code loads `.claude/rules/` at session start; they are now read on demand.
- `flutter-p5-development` runs the creation plan through the executor, one call per parent task, without pause. Session S0 is living: created at the start of Phase 5, rewritten at each new element and each stop, frozen at delivery.
- `flutter-add-feature` (now on Opus) designs only, then the executor writes the code; `flutter-fix-issue` and `flutter-refactor-code` write a plan and delegate. `flutter-load-project`, `flutter-show-state`, `flutter-save-session` and `flutter-app` read `docs/plans/`.
- `verification.md` classifies the commands as quick (`flutter analyze` and `dart analyze --fatal-infos`) or full, with their cadence inside a plan.
- The existing scripts are called by the commands they replace (`flutter-run-tests`, `flutter-release`, `flutter-p5-development`, `flutter-add-feature`, `flutter-fix-issue`), with the manual procedure as a fallback when Node is absent.
- Phases 1 to 5: an existing spec is never overwritten without a confirmation, a missing spec stops the phase, and the questions are grouped with the recommended option first.
- Skills and agents run on `claude-opus-5-6` and `claude-sonnet-5-6`. Each Sonnet skill gets a "Questions and replies" section (ask only what the skill calls for, choose a sensible option for the rest and say so; short confirmations are a default, not a limit), and `flutter-load-project`, `flutter-generate-readme` and the two agents may write full sentences where one line is not enough. `flutter-p1-scoping` moves to Sonnet, `flutter-p3-surfaces` and `flutter-trace-feature` to Opus.
- A provider that fails is no longer run again automatically (`ProviderScope(retry: noRetry)`): the error and its retry button show at once.

### Fixed
- The Riverpod lints run again: `riverpod_lint` 3.1.4 is declared as an analyzer plugin in `analysis_options.yaml` and checked by `dart analyze --fatal-infos`. `custom_lint` no longer ran any Riverpod rule and is removed.
- The delivered `.gitignore` ignores `*.g.dart`; `static-checks.mjs` reports the missing entry and no longer reports imports the layer rules allow.
- `--delete-conflicting-outputs`, removed from `build_runner` 2.15, is no longer passed.
- Delivered `Stop` hook guard (`stop_analyze.dart`): the check runs when the only change is a new folder, or a file whose path has a space or an accent.
- `bump-release.mjs` lists (and writes) a file only when its version line really changed, and names the files where no version line was found.
- `flutter-run-tests`: the suite is described as delivered by the tests sub-task of each task, not only of the feature tasks.

### Security
- `android:allowBackup="false"` in the delivered manifest: Android no longer copies the database and the preferences to the user's Google Drive.

Not run: an app generated end to end with this version.

## [2.0.1] - 2026-12-28
### Changed
- Delivered `.claude/settings.json` (`flutter-p5-development`): `Bash(flutter:*)`, `Bash(dart:*)` and `Bash(keytool:*)` are replaced by the verification chain: `flutter analyze`, `flutter test`, `flutter pub get`, `flutter build apk --debug`, `dart run build_runner build` and `dart run custom_lint`. In a delivered app, `flutter run`, `flutter install`, `flutter pub add`, the release builds, `keytool` and any other `dart` command now ask for confirmation.

### Fixed
- `rules/verification.md` §A, `flutter-run-tests`, `flutter-migrate-design` and `GUIDE.md`: the debug compile smoke is written `flutter build apk --debug`, as `run-verification.mjs` runs it. Without an option, the command builds a release APK.

### Security
- Delivered `.claude/settings.json`: reading and writing `key.properties` and `*.jks` is denied. `android/key.properties` holds the keystore passwords in clear text and no rule covered it.

## [2.0.0] - 2026-11-22
### Added
- `.claude/scripts/` with three dependency-free Node scripts: `bump-release.mjs` (`+N` build number incremented), `run-verification.mjs` and `static-checks.mjs` (design system mode read from the specs). Tested on fixtures only, not on a generated project. The commands that could call them are unchanged.

### Changed
- **Major version.** Every skill now carries an `effort` field and a rebalanced `model` (`opus` for `p1-scoping`, `p2-featuring`, `p4-architect`, `fix-issue` and `refactor-code`, `haiku` for `release` and `run-tests`), which changes the cost profile of every command. Values come from the 2026-11-22 cost and quality audit and the Claude Code skill frontmatter documentation.
- `flutter-show-state` names its sources (the latest `docs/sessions/SESSION_*_S*.md`, then `docs/release/CHANGELOG.md`) instead of risking an invented state.
- `flutter-p5-development` loads `@rules/readme.md` and writes the delivered `README.md` in English; it reads the design system files only before the batch that produces UI, and only the sections that batch needs.
- `flutter-p3-surfaces` detail questions are written as distinct options with the recommended one first.
- `flutter-migrate-design` loads `@rules/architecture.md` for the cleanup protocol; `flutter-fix-issue` no longer cites the nonexistent `/phase5`.
- `flutter-save-memory` asks the memory category with `AskUserQuestion` instead of a typed A-D choice.
- `flutter-app` maintenance menu routes `/flutter-migrate-design` and `/flutter-generate-readme`.
- `rules/verification.md` lists the skills that load it (all 8 of them, not 4).

## [1.6.0] - 2026-10-26
### Added
- Theme and shell files in the generated tree (framework mode): `app_text_theme.dart`, `button_styles.dart`, `toast_host.dart`, `toast_card.dart`, `app_panel.dart`, `app_selectable_tile.dart`, `application/active_destination.dart`, `application/shell_insets.dart`.
- `design-system.md` section 14 lists what was not run on a device; `layout.md` section 13 is the device validation list.
- `flutter-p1-scoping` announces the AA darkening of the accent and derives `bgPanel` and `dangerFill`; the contrast check includes the focus ring on filled buttons.

### Changed
- Design system v2.1 and layout v3.2 replace v2.0 and v3.1 (framework mode): one `AppColors` `ThemeExtension` with `AppColors.light` and `AppColors.dark` replaces `LightColors` and `DarkColors`; surface ladder with recomputed neutrals; `primary600` darkened until white text, text on `bg` and text on `primary50` reach 4.5:1 (default `#4682B4` becomes `#3D729E`); control edge and pointer hover on `borderStrong`; 2-wide `primary` leading selection bar; focus ring drawn inside the control (`text` on filled buttons); `WidgetStateProperty`, `*ThemeData` types and `Color.withValues(alpha:)`.
- Every swipe action has a visible alternative (`flutter-p3-surfaces`); the danger toast is a `Semantics` live region; dialogs open with focus on Cancel.
- `rules/theme.md` rewritten; `rules/architecture.md`, `rules/config.md` (adaptive icon background `#FFFFFF`), `rules/native-design.md` (wording only), `rules/verification.md`, `rules/versioning.md` aligned. Native mode is otherwise unchanged.
- `flutter-p4-architect`, `flutter-migrate-design` (target v2.1) updated; `flutter-load-project` recognizes v2.1, v2.0 and v1.x.
- An app generated on v2.0 is maintained in its own v2.0 conventions: no v2.0 to v2.1 migration path is provided.

## [1.5.0] - 2026-08-01
### Added
- Phase 5 offers `/flutter-save-session` between batches when the session is running long or the context is heavily loaded (safety net before saturation; automatic chaining stays the default).
- Phase 2 Step 1 constrains the application name: space-free candidates, a free-typed name is normalized into the technical identifier (`appName`); the display name (launcher label, README) may keep spaces and both are recorded when they differ.
- `/flutter-release` now updates the README title line (`# [APP_NAME] — v[NEW]`, `x.y.z` form) as a targeted edit of that single line; the version-bump trigger is documented in `rules/readme.md`.
- The app-template `.claude/settings.json` deny anchoring is documented as deliberate in Phase 5 ("Deny anchoring" note — no deny may match `docs/release/CHANGELOG.md`).

### Changed
- The seed script `tool/seed.dart` ships inside the last code batch — no dedicated seed batch; the announced batch total now always matches the frozen calibration.
- The business exception example is renamed `AppDatabaseException` (avoids the analyzer-ambiguous import with sqflite's own `DatabaseException`).
- Downstream Phase 1 question numbers removed: conditions now read "in Phase 1"; the numbers stay in `p1-scoping` only.
- The CALIBRATION closing paragraph is harmonized across the 5 generators (rejoined into one paragraph; "rich text editing and i18n push the size up").

### Fixed
- The Phase 5 batch-split line says "frozen in Phase 2" (was "Phase 1"), matching the canonical calibration freeze.

## [1.4.0] - 2026-07-26
### Added
- Phase 5 now writes the delivery baseline session file `docs/sessions/SESSION_<App>_S0.md` automatically at the end of the last batch (`/flutter-save-session` template, `N = 0`, overwritten if Phase 5 is replayed). Manual `/flutter-save-session` saves keep numbering from `S1`. The delivery summary links it.

## [1.3.0] - 2026-07-25
### Added
- Generated apps now ship a `.gitignore` **appended** to the one `flutter create` generates (never overwritten): the Android signing/data secrets it leaves out (`*.jks`, `key.properties`, `*.db`) plus the Claude Code repo-hygiene socle (`.claude/settings.local.json` + `.claude/agent-memory/`, `tasks/`, private `docs/specs/`), while keeping `docs/release/CHANGELOG.md`, `.claude/settings.json`, `CLAUDE.md`, `test/`, and `tool/` tracked (`rules/config.md §.gitignore`, batch tables, `rules/verification.md` §16).

### Changed
- The generated `README.md` is now always written in English (public-facing document), regardless of the user's interface language; specs under `docs/specs/` stay in the user's language (`rules/readme.md`, `flutter-generate-readme`, `rules/versioning.md`).

## [1.2.0] - 2026-07-18
### Added
- Data lists gain a sort control (sort field + ascending/descending toggle); `DataColumn.onSort` when a Material `DataTable` is used.
- Post-delivery reminder: the Phase 5 delivery summary and the generated app `CLAUDE.md` now list the maintenance commands and `/flutter-release`.

### Changed
- Navigation Drawer (M2) and NavigationRail (M4) destination labels word-wrap within the rail width instead of truncating.

## [1.1.0] - 2026-07-17
### Added
- App changelog + SemVer versioning system (`/flutter-release`, `rules/versioning.md`, `docs/release/CHANGELOG.md`). Generated apps keep a Keep a Changelog file; maintenance skills accumulate `[Unreleased]` entries; `/flutter-release` stamps a dated version block, bumps `pubspec.yaml` `version` and the Android `+N` build number, and syncs `lib/core/config.dart` `appVersion`.

## [1.0.0]
### Added
- Unified edition baseline.
