# Plan rules - Flutter/Dart

> Single source of truth for every plan of a generated app: naming, format, work-order anatomy, ticking, stop conditions and resume. Referenced by `/flutter-p4-architect`, `/flutter-p5-development`, the `flutter-executor` agent, `/flutter-add-feature`, `/flutter-fix-issue`, `/flutter-refactor-code`, `/flutter-load-project`, `/flutter-show-state`, `/flutter-save-session` and `/flutter-app` - never duplicated in them.
> Principle: the architect decides everything, the executor decides nothing. A plan carries no decision of its own: every line traces to the contract (`docs/specs/04-architect.md`), the solution design (`docs/specs/05-solution-design.md`) or a rule.

---

## 1. Location and naming

- Every plan lives in `docs/plans/` at the project root, one file per plan, named `NNN-<type>-<slug>.md`.
- `NNN`: global sequence on 3 digits, all types together. Next number = highest `NNN` found in `docs/plans/*.md` + 1. The file order is the history of the app.
- `<type>`: fixed English token, never translated - `create`, `feature`, `fix`, `refactor`.
- `<slug>`: kebab-case ASCII, no accents, from the plan title (e.g. `export-csv`).
- `000` is reserved for the creation plan, unique per app: `000-create-<app-slug>.md`, `<app-slug>` = the app name in kebab-case. It is frozen once every box is ticked; only an explicit user request starts a new creation cycle.
- The status lives in the plan header, never in the file name: S0, the changelog and the solution design link to plans by name.
- `docs/plans/` is covered by the `docs/*` rule of `.gitignore` (`@references/rules/config.md` § `.gitignore`), like the specs. Do not add a negation for it.

## 2. Roles

- **Architect** (Opus) writes the plan: `/flutter-p4-architect` for `000-create`, `/flutter-add-feature`, `/flutter-fix-issue` and `/flutter-refactor-code` for maintenance plans. The user validates the plan (`AskUserQuestion`) before any execution.
- **Executor**: the `flutter-executor` agent (`.claude/agents/flutter-executor.md`, Sonnet) runs **one parent task per call**, in a fresh context. It never talks to the user.
- **Caller**: the skill that owns the plan (p5 for `000-create`, the maintenance skill otherwise). Before each call it announces `Task N/[total] - [title]` (in the user's language), then calls the executor with the project root, the plan path, the task ID and the generator's `.claude/` folder (`${CLAUDE_SKILL_DIR}/../..`, where the rules live), reads the report, and chains to the next task without pause. On a stop it asks the user, applies the answer (section 8) and calls the executor again.

## 3. Plan format

The body is written in the user's language. Header keys, status values, section anchors `T<n>` and the `Blocked` heading stay in English: they are read by the skills whatever the language.

```markdown
# Plan NNN - <title>

Type: create | feature | fix | refactor
Status: draft | validated | in-progress | blocked | done
Sources: docs/specs/04-architect.md · docs/specs/05-solution-design.md [§2 F<n> for a feature plan]
Current task: T<n>.<m>
Updated: YYYY-MM-DD

## T1 - <title>

- [ ] T1.1 <sub-task title>
  - Files: `<path>`, `<path>`
  - Implement: <what, with the signatures copied from the design>
  - Apply: `@references/rules/<file>.md` § <heading>, ...
  - Done when: `verification.md` §B items <n>, <n>; <specific check if any>

## Blocked

(empty while nothing blocks; otherwise: sub-task, command output quoted, cause, attempts made, question for the user)
```

Status changes: `draft` → `validated` (user validation) → `in-progress` (first tick) → `done` (last box ticked and the verification of the plan passed). `blocked` is set by the executor on a stop and reset to `in-progress` by the caller once the user has answered.

## 4. Work-order anatomy (sub-task)

Each sub-task is a self-sufficient work order. The executor reads it, the design entry it points to and the rule sections it cites, and nothing else is needed.

- **Files**: exact paths, each present in the contract tree (`04-architect.md` § 1). A file absent from the contract is a contract deviation, decided by the architect before the plan is validated, never by the executor.
- **Implement**: what to write, precise enough to leave no choice: public signatures, generated provider names, state types, tables and columns, inputs and their validation, error cases and the message each one raises (toast, or `SnackBar` and `MaterialBanner` in `native` mode), string keys, copied or referenced from `05-solution-design.md` (§ 1 for app-wide design, § 2 `F<n>` for a feature). Forbidden wording: "as needed", "etc.", "handle errors" without naming them, "choose a suitable...".
- **Apply**: the rule sections that govern this change, cited by file and heading (e.g. `@references/rules/errors.md` § Toast contract, `@references/rules/security.md` § 1. Input validation). When an official standard governs the change, `Apply` also cites its entry, `standards/<file>.md` § `<ID>` (catalog: `standards/INDEX.md`); the rule wins over the entry. A UI change also cites the `layout.md` sections it follows (e.g. `layout.md` § Data list for a screen with a list) and the reference of the design system mode, `design-system.md` and `@references/rules/theme.md` or `@references/rules/native-design.md`. The executor loads only these sections and entries, by heading with `scripts/read-section.mjs`, plus the always-on reminders of section 5.
- **Done when**: the `verification.md` §B items to read through for this sub-task, plus any specific check (e.g. "every ARB key used exists in `app_fr.arb` and `app_en.arb`").
- Size: one coherent change, usually 1 to 3 files. A sub-task never spans two features.
- **Signature check**: the executor may not change a signature, so one the tooling refuses stops the task. Before the plan is validated, every signature in `05-solution-design.md` and in the `Implement` lines passes these checks:
  - no `dynamic`, explicit or implied: every generic type carries its arguments (`Map<String, Object?>` for a SQLite row, `List<Record>`, `Future<void>`) and every parameter its type (`@references/rules/config.md` § `analysis_options.yaml`, strict modes);
  - every parameter and field carries its nullability, and an optional named parameter is nullable, `required`, or has a constant default (`DateTime.now()` and a non-`const` list are refused);
  - no Dart reserved word as a name (`class`, `default`, `enum`, `in`, `is`, `new`, `switch`, `with`), and no type named like one the layer already imports: `Action`, `Badge`, `Card`, `Feedback`, `Form`, `Notification`, `Page`, `Route`, `Step`, `Tab`, `Table`, `Theme`, `View` (Material), `Batch`, `Database`, `DatabaseException`, `Transaction` (sqflite);
  - every class the plan creates has its constructor written out (`const` when every field is `final`), the application core of T2 included: the executor never defines one;
  - no controller method named like a member it inherits (`build`, `future`, `listenSelf`, `ref`, `state`, `update`): write `updateRecord`, not `update`; and no public property on a controller other than its state;
  - a provider is cited by its generated name, the same in the contract table, the widgets and the tests: class `RecordController` gives `recordControllerProvider`, function `recordRepository(Ref ref)` gives `recordRepositoryProvider`, and a class whose name ends in `Notifier` loses that suffix (`FilterNotifier` gives `filterProvider`);
  - every public signature typed (parameters and return), and a repository method names the business exceptions it raises (`@references/rules/errors.md` § Rules).

## 5. Creation plan (`000-create-<app-slug>.md`)

Derived by `/flutter-p4-architect` from the validated contract and solution design. Task order:

1. **T1 - Foundations**: the project skeleton if `android/` is absent (the sub-task gives the exact command, run at the project root: `flutter create --platforms android --org <org> --project-name <project_name> .`, with the Android identity of the last section of `04-architect.md`; then the two sample files `lib/main.dart` and `test/widget_test.dart` are deleted), `pubspec.yaml` with every dependency of the contract (`@references/rules/config.md` § `pubspec.yaml`), `analysis_options.yaml` (`@references/rules/config.md` § `analysis_options.yaml`), `l10n.yaml` and the ARB files with the strings of the shell if i18n (`@references/rules/config.md` § Internationalization; `flutter pub get` fails when `l10n.yaml` has no ARB file to read), the Android files (`minSdk` in `android/app/build.gradle.kts`, `android/gradle.properties`, label, permissions, cleartext flag and `android:allowBackup="false"` in `android/app/src/main/AndroidManifest.xml`, `@references/rules/config.md` § Android, `@references/rules/security.md` § 4 and § 5), the commented signing block if a signed install method was chosen (`@references/rules/config.md` § Installation methods), the framework block appended to `.gitignore` (`@references/rules/config.md` § `.gitignore`), the launcher icon copied to `assets/icon/icon.png` if an icon path is recorded in `01-scoping.md` (shell copy `Copy-Item -LiteralPath <path> -Destination assets/icon/icon.png`, never `Write`: binary file; not found = default Flutter icon, noted for the README), then `flutter pub get`, and `dart run flutter_launcher_icons` if an icon was copied. No source file yet: T1 is done when `flutter pub get` exits 0.
2. **T2 - Application core**: `lib/core/` (`config.dart`, `utils/helpers.dart`, `strings.dart` if i18n is off), `lib/data/exceptions.dart`, `lib/data/database/app_database.dart` if SQLite, `lib/data/repositories/preferences_repository.dart`, the shared controllers of `lib/application/` (`theme_controller.dart`, `active_destination.dart`, `shell_insets.dart`, the locale controller if i18n; `framework` mode: `toast_controller.dart`), `lib/presentation/theme/`, the shared widgets of `lib/presentation/widgets/` (`framework` mode) or `lib/presentation/messenger.dart` (`native` mode, `@references/rules/native-design.md` § 7), `lib/presentation/screens/app_shell.dart` for the composition shell retained in `03-surfaces.md`, `lib/main.dart` with the strict order of `@references/rules/architecture.md` § Startup order, then the tests of these files if tests are on. Last sub-task: the proof that the Riverpod lints run (`@references/rules/config.md` § `analysis_options.yaml`), with its temporary file deleted. After T2 the app starts with an empty shell.
3. **Option task**, its own parent task when on: rich text editing (the shared editor widget and the Delta JSON conversion of the contract, `FlutterQuillLocalizations` in `MaterialApp`, `layout.md` § Rich editor).
4. **One task per feature** of `05-solution-design.md` § 2, end to end, in dependency order, Must before Should before Could. Sub-tasks follow the layers: model + business exceptions + repository (with its tables and migration if SQLite), then controller (`@riverpod`), then screen + widgets + ARB keys (or `core/strings.dart`) + navigation entry, then tests of the feature if tests are on (`@references/rules/tests.md`, mapping of `04-architect.md` § 5). A feature task adds to the shared files (`core/config.dart`, `exceptions.dart`, `app_database.dart`, the ARB files, `app_shell.dart`) without rewriting what an earlier task delivered.
5. **Seed task** if DB ≠ none: `tool/seed.dart` (`@references/rules/architecture.md` § Seed data).

Each parent task from T2 on leaves the project clean: the code is generated, then `flutter analyze` and `dart analyze --fatal-infos` pass at its end (quick verification, `@references/rules/verification.md` §A). Generated files (`*.g.dart`, `app_localizations*.dart`) are never written by hand nor listed in `Files`. The delivery files (README, generated `CLAUDE.md`, `docs/release/CHANGELOG.md`, `.claude/settings.json`, S0) are written by `/flutter-p5-development` after the last task, outside the plan.

Always-on reminders the executor applies to every sub-task, without citation: clean analyzer, no `dynamic` without justification, DartDoc on classes and public API, no `// TODO` or placeholder, no hardcoded visual value or string in a widget, no generated file written by hand, no library outside the contract.

## 6. Maintenance plans (`feature`, `fix`, `refactor`)

Written by the maintenance skill after its design step, validated by the user, executed by the same executor. Skeleton:

```markdown
# Plan NNN - <title>

Type: feature | fix | refactor
Status: draft
Sources: docs/specs/04-architect.md · docs/specs/05-solution-design.md [§2 F<n>]
Current task: T1.1
Updated: YYYY-MM-DD

## Request and assumptions
## Scope
## T1 - <title>
## Verification
## Changelog line
## Blocked
```

- **Scope**: `feature` = the validated contract diff and the new design entry `05-solution-design.md` § 2 `F<n>`; `fix` = symptom and root cause; `refactor` = findings and the promise that behavior does not change.
- **Changelog line**: the `[Unreleased]` category and the line the caller adds to `docs/release/CHANGELOG.md` (`@references/rules/versioning.md`).
- **Reduced skeleton** for a very small fix (one file, no contract or design change): header, then four lines `Symptom`, `Cause`, `Fix`, `Verification`, one sub-task `T1.1`, and `## Blocked`.

## 7. Ticking

- The executor ticks a sub-task (`- [ ]` → `- [x]`) right after its work is written and its `Done when` checks pass, then updates `Current task` and `Updated`.
- A parent task is done when all its sub-tasks are ticked and the quick verification passes (from T2 on for the creation plan).
- Never untick a box and never rewrite an `Implement` line. A plan change goes back to the architect: the caller proposes it, the user validates it, and it is written as new sub-tasks.
- No copy of the boxes anywhere else (S0, sessions): they point to the plan.

## 8. Stop conditions and resume

The caller chains tasks without pause. The executor stops, writes the `Blocked` section, sets `Status: blocked` and returns, only on:

1. a persistent failure after 2 attempts at fixing the root cause on the same sub-task (command output quoted);
2. a needed deviation from the contract or the solution design;
3. a business assumption the plan, the design and the specs do not answer - missing information is never filled by a guess;
4. a missing environment (Flutter SDK, network for `flutter pub get` and for the Riverpod plugin of `dart analyze`).

The caller asks the user with `AskUserQuestion`, applies the answer (a contract or design change follows the deviation protocol of `/flutter-p4-architect`, then the architect amends the plan), resets `Status: in-progress`, clears `Blocked`, and calls the executor again.

Resume: a plan with status `in-progress` or `blocked` restarts at its first unticked sub-task. The caller announces `Resuming at T<n>.<m> - <title>` and never redoes a ticked sub-task.

## Integrity verification

Detailed in `@references/rules/verification.md`. Key points: the plan exists in `docs/plans/` under the naming of section 1, its status is `done` at delivery, and every delivered file traces to a ticked sub-task.
