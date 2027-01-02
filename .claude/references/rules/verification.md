# Verification rules — single source of truth

> Centralized, reusable verification for the whole framework. Referenced by `/flutter-p5-development`, `/flutter-add-feature`, `/flutter-fix-issue`, `/flutter-refactor-code`, `/flutter-migrate-design`, `/flutter-release`, `/flutter-load-project`, and `/flutter-run-tests`, and by the `flutter-executor` agent - never duplicated in those skills.
> Two parts: **executable verification** (run real commands) and **static integrity** (read the code). Run silently; report only on a discrepancy.

---

## A. Executable verification (run the commands)

When the environment allows it (Flutter SDK available), these commands are **mandatory** and a failure is **blocking** — do not mark work as done while any of them fails. Run them in order:

```
flutter pub get                                       # dependencies resolve
dart run build_runner build                           # .g.dart generated
flutter analyze                                       # MUST report "No issues found"
dart analyze --fatal-infos                            # Riverpod lints clean (flutter analyze can miss some of them)
flutter test                                          # ONLY if tests enabled in Phase 1 / test/ exists — otherwise skip
flutter build apk --debug                             # compile smoke (debug); --release / `appbundle` only if a Signed release APK / Play Store AAB was selected (Phase 1)
```

### Quick and full verification

| Level | Commands | When |
| ----- | -------- | ---- |
| Quick | `dart run build_runner build` if the task touched a file with a `part '*.g.dart'` line, `flutter gen-l10n` if it touched an ARB file, then `flutter analyze` + `dart analyze --fatal-infos` | End of every parent task of a plan, from T2 of the creation plan on (`@references/rules/plan.md`). Blocking. |
| Full | `flutter pub get`, `build_runner`, `flutter analyze`, `dart analyze --fatal-infos`, `flutter test` (if tests), `flutter build apk --debug` (or the release build of the chosen method) | End of a plan, and right after a parent task that touches the dependencies or the Android build (`pubspec.yaml`, `android/`). T1 of the creation plan runs `flutter pub get` only. |

Cadence inside a plan: the static read-through of §B after every sub-task (items 1 to 9 and the matching per-domain checks), the quick verification at the end of every parent task, the full verification as above. Outside a plan (`/flutter-run-tests`, release), run the full verification.

Rules:
- A non-zero exit or any reported issue is a failure → fix the root cause, do not silence the rule. Re-run until clean.
- **`dart analyze --fatal-infos`**: exit code 4 or no end after 5 minutes means that the Riverpod plugin did not start, not that the code is wrong (`@references/rules/config.md` § `analysis_options.yaml`). Report it, never count it as clean.
- **`flutter test`**: run only if tests were enabled in Phase 1 / `test/` contains tests. **Do not create tests if the project has none** — only run what exists.
- If the Flutter SDK is **not** available in the environment, say so explicitly, fall back to the static checks below (read-through), and tell the user which commands they must run themselves before considering the work verified. Never claim a clean analyzer you could not run.
- Quote the relevant command output as proof when reporting completion.
- The generated app ships a `.claude/settings.json` (deny guards on secrets/artifacts + a `Stop` hook running `flutter analyze`). These enforce the rules automatically in later maintenance sessions but **do not replace** this checklist.

---

## B. Static integrity (read the code)

Points 4, 7, 15, 16 and the mechanical part of points 2, 3, 6 and 8 are first passed through the generator's `scripts/static-checks.mjs`, and the file part of point 12 through `scripts/check-contract.mjs`, when Node is available (`/flutter-p5-development`, `/flutter-add-feature`, `/flutter-fix-issue`; `/flutter-refactor-code` for point 12). Their findings are read like any other; the tolerated cases stay judged by reading.

### Every sub-task / every change
1. Valid Dart, analyzer-clean (mentally, then confirmed by §A when the SDK is available).
2. Imports: all used, none missing, unidirectional direction respected (`presentation → application → data`; `core` importable by all).
3. Layer responsibilities respected (zero UI in data/application, zero data access in presentation). See `@references/rules/architecture.md` anti-patterns.
4. Zero `// TODO`, zero unjustified empty implementation, zero unjustified `dynamic`.
5. Dart 3 · stable Flutter API · zero deprecated API.
6. Design-system compliance — depends on the mode (`docs/specs/01-scoping.md` / `04-architect.md`). `framework`: `design-system.md` + the composition validated in `docs/specs/03-surfaces.md`/`04-architect.md` + the retained `layout.md` specs (toasts, dialogs), zero hardcoded visual value (tokens / `context.colors`), depth by stroke (radius via `AppTokens.radius` only, `elevation: 0`, no `BoxShadow`), chrome on `bgSubtle` and floating layers on `bgElevated` + `borderStrong`, states through `WidgetStateProperty` and `withValues(alpha:)`, focus ring drawn inside the control (`text` on filled buttons), no selected or status state carried by color alone, every swipe action with a visible alternative. `native`: `@references/rules/native-design.md` — colors from `Theme.of(context).colorScheme` (no raw hex except `seedColor`), spacing/sizes from `AppTokens`, Material components; the stroke-based skin checks do not apply. Both modes, data-list sort (`layout.md` § 8 Data list, `@references/rules/architecture.md` § Sorting a data list): every displayed field is in the sort control, every data `DataColumn` has `onSort` (only the actions column is exempt), the sort reads a typed value, and a list loaded by pages sorts in the repository. See `@references/rules/theme.md` / `@references/rules/native-design.md`.
7. SQL: 100% parameterized (`?` + `whereArgs`).
8. Errors: business exceptions caught in `application`, surfaced via the mode's feedback sink. `framework`: custom toasts only, no `SnackBar`/raw `AlertDialog`. `native`: `SnackBar`/`MaterialBanner`/`AlertDialog` are the expected surfaces (via `presentation/messenger.dart`). See `@references/rules/errors.md` / `@references/rules/native-design.md §6`.
9. Security: no hardcoded secret; SQL parameterized; secrets via `flutter_secure_storage`; minimal Android permissions; no cleartext traffic; `android:allowBackup="false"` in the main `AndroidManifest.xml`. See `@references/rules/security.md`.

### End of plan only - cross-file
10. Every referenced provider exists; `@riverpod` annotations consistent with usages (`.g.dart` files generated by `build_runner`, never written by hand). The `ProviderScope` of `main.dart` carries `retry: noRetry` (`@references/rules/architecture.md` § Riverpod).
11. SQLite schema ↔ `fromMap`/`toMap` ↔ repositories aligned; schema version and migrations consistent.
12. Architectural contract (`docs/specs/04-architect.md`) respected — every file, provider, table, column matches the locked contract, or a declared+validated discrepancy exists. Same for the solution design (`docs/specs/05-solution-design.md`): every signature, provider, state type, error case and feedback message matches it.
13. i18n keys: all used, none missing (if enabled).
14. `docs/specs/` present and consistent with the delivered code (the contract describes what was built).
15. `docs/release/CHANGELOG.md` present, Keep a Changelog-shaped (English), and its top released version (`x.y.z`, no `+N`) equals the `x.y.z` part of `pubspec.yaml` `version` **and** `lib/core/config.dart` `appVersion` (all three agree). See `@references/rules/versioning.md`.
16. `.gitignore` present at the project root and correct (`@references/rules/config.md §.gitignore`): the framework block was **appended** to the one `flutter create` generated (not overwritten). The appended block ignores the Android signing/data secrets `flutter create` omits (`*.jks`, `key.properties`, `*.db`), the generated code (`*.g.dart`), `tasks/`, `.claude/settings.local.json` + `.claude/agent-memory/`, and `docs/specs/`; it **never** ignores `docs/release/CHANGELOG.md`, `.claude/settings.json`, the generated `CLAUDE.md`, `test/`, or `tool/`, and does not duplicate what `flutter create` already ignores (`build/`, `.dart_tool/`, …). Verify with `git add -A` + `git status`, not only `git check-ignore` (the negation rules mislead it).
17. The plan being executed (`docs/plans/`, `@references/rules/plan.md`) has every box ticked, an empty `Blocked` section and `Status: done`; every delivered file traces to a ticked sub-task.

### Per-domain (conditional — see the matching rule for detail)
- **tests** (`@references/rules/tests.md`): if enabled, each source module has a matching `_test.dart` (Phase 4 mapping); `flutter test` exit 0; `mocktail` in `dev_dependencies`.
- **versioning** (`@references/rules/versioning.md`): `docs/release/CHANGELOG.md` present and English; top released version (`x.y.z`, no `+N`) == the `x.y.z` part of `pubspec.yaml` `version` == `lib/core/config.dart` `appVersion`; maintenance changes recorded under `[Unreleased]` in the right category; after `/flutter-release`, `[Unreleased]` reset empty, the cut block carries the right version + date, and the `pubspec.yaml` `+N` build number was incremented.

---

## C. Reporting

- All clean → one short confirmation line in the user's language (no full recap of the checklist).
- Any discrepancy → name the file, the failing check (§A command output or §B item number), and the fix applied or proposed.
- Verification that could not be run (no SDK) → state it plainly and list the commands the user must run.
