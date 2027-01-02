# Config, dependencies, i18n, icon, logging, packaging rules

## `lib/core/config.dart` structure

Mandatory minimum structure in every project:

```dart
// Application
const String appName = 'AppName';
const String appVersion = '1.0.0';

// Database (if applicable)
const String dbFilename = 'app_name.db';
const int dbVersion = 1;

// Internationalization (if enabled)
const String defaultLocale = 'fr';
const List<String> supportedLocales = ['fr', 'en'];
```

- Any constant reused in more than one file goes into `core/config.dart`.
- Database path: resolved at runtime (`getDatabasesPath()`) in `app_database.dart` — never hardcoded.
- Zero color or dimension in `config.dart` — all visuals live in `tokens.dart` (@references/rules/theme.md).

## `pubspec.yaml` — reference dependencies

Caret versions (`^`), pinned to the minor version validated in Phase 1. `pubspec.lock` committed.

```yaml
environment:
  sdk: ^3.8.0                  # Riverpod 3 / flutter_lints 6 floor — raise to ^3.12.0 if flutter_quill enabled

dependencies:
  flutter: { sdk: flutter }
  flutter_riverpod: ^3.1.0     # flutter_riverpod, riverpod_annotation and riverpod_generator pin each other: keep the three carets, pub picks a matching set
  riverpod_annotation: ^4.0.0
  sqflite: ^2.4.0              # if SQLite DB
  path: ^1.9.0                 # if SQLite DB
  shared_preferences: ^2.5.0   # if preferences
  lucide_icons_flutter: ^3.1.15    # framework design system only (Lucide icon set — verified 2026-07-16, re-confirm at generation); in native mode, drop this dep and use Material Icons (`Icons.*`, in SDK)
  flutter_quill: ^11.5.0       # if rich editing enabled in Phase 1 — requires sdk ^3.12.0 / Flutter ≥ 3.44
  flutter_localizations: { sdk: flutter }   # if i18n
  intl: any                                  # if i18n — `any` imposed by flutter_localizations (the only tolerated exception to the caret rule above)

dev_dependencies:
  flutter_lints: ^6.0.0
  build_runner: ^2.15.0
  riverpod_generator: ^4.0.0
  # riverpod_lint is NOT listed here: it is an analyzer plugin, declared in analysis_options.yaml
  flutter_launcher_icons: ^0.14.4   # launcher icon — validated by default
  mocktail: ^1.0.0                  # tests only (Phase 1 tests = Yes) — see @references/rules/tests.md
  # sqflite_common_ffi: ^2.3.0      # tests only, if DB — in-memory SQLite

flutter:
  uses-material-design: true
  generate: true              # gen-l10n — required as soon as i18n is enabled (otherwise remove)
```

> `flutter_quill` + `flutter_localizations` combination: historical friction on the `intl` constraint. Check resolution (`flutter pub get`) as soon as both are enabled; `flutter_quill` ships its own localization (`FlutterQuillLocalizations`) to declare in `MaterialApp`.

> **Version maintenance**: this table reflects the versions validated at the time of writing. Before pinning in a new project, confirm the current minor versions (`flutter pub outdated` / pub.dev) and the SDK floor — these versions age. The caret rule and the structure stay; the numbers are refreshed per project in Phase 1.

## `analysis_options.yaml`

```yaml
include: package:flutter_lints/flutter.yaml
analyzer:
  language:
    strict-casts: true
    strict-inference: true
    strict-raw-types: true
plugins:
  riverpod_lint: 3.1.4         # exact version, no caret: see below
```

`riverpod_lint` is an analyzer plugin (Dart 3.10 / Flutter 3.38 and later), declared in this file only. `custom_lint` is not used: it has run no Riverpod lint since `riverpod_lint` 3.1.0. An app delivered with `custom_lint` has no active Riverpod lint until it is moved to this setup.

- **Command**: `dart analyze --fatal-infos`, included in the install instructions of the README. `flutter analyze` loads the plugin too, but it can end before the plugin has answered and miss findings, and it prints "No issues found" when the plugin does not start.
- **Exact version, never a caret**: the version follows the Flutter SDK, not the Riverpod version of the app. 3.1.4 works on Flutter 3.44.6 / Dart 3.12.2 (verified 2027-01-02). On that SDK, 3.1.8 (the version `^3.1.0` picks) runs no rule and `dart analyze` never ends. 3.1.9 and later need Dart 3.13.
- **Proof that the plugin runs**: at the end of plan task T2, and after each change of this version or of the Flutter SDK. Create `lib/application/lint_probe.dart` with the code below, run `dart analyze --fatal-infos`, check that it reports `avoid_public_notifier_properties`, then delete the file.

```dart
import 'package:flutter_riverpod/flutter_riverpod.dart';

class LintProbe extends Notifier<int> {
  @override
  int build() => 0;

  int get probe => 0;
}
```

- **The plugin does not start**: this is not an error of the app code. Exit code 4 with "An error occurred while executing an analyzer plugin": the message says whether the network is missing (the command resolves the plugin on pub.dev at each run) or the version cannot be resolved with this SDK. No end after 5 minutes: stop the command, the version does not match the SDK. For a version problem, take the latest version of `riverpod_lint` whose Dart constraint accepts the SDK, then the previous ones, until the proof passes.
- **Justified exception**: `// ignore: riverpod_lint/<rule>`, with the prefix, above the doc comment of the member. Without the prefix it has no effect.

`dynamic` forbidden unless justified with a comment. DartDoc (`///`) on exported classes and public methods.

## Android — `gradle.properties`

- `minSdk = 24` set in `android/app/build.gradle.kts` (do not leave `flutter.minSdkVersion`).
- `android:allowBackup="false"` on the `<application>` of `android/app/src/main/AndroidManifest.xml`: `flutter create` leaves it out, and Android then copies the app data to the user's Google Drive (`@references/rules/security.md` § 5).
- **Cross-drive Kotlin incremental build (Windows)**: if the project and the Pub cache are on **different drives** (e.g. the project on `D:` while the Pub cache stays under its default `C:\Users\…\AppData\Local\Pub\Cache`), Kotlin incremental compilation of Android plugins (e.g. `share_plus`, `quill_native_bridge_android`) throws `IllegalArgumentException: this and base files have different roots` (`RelocatableFileToPathConverter.toPath`) → `Daemon compilation failed` / `assembleDebug failed`. **Always add** to `android/gradle.properties`:

```
# Project and Pub cache are on different drives (Windows); incremental Kotlin
# relativizes plugin sources across drives and crashes. Disable it.
kotlin.incremental=false
```

  Then `flutter clean` + `flutter pub get` + `dart run build_runner build` before rebuilding. Alternative (heavier, not used): keep project and Pub cache on the same drive (move the project, or set `PUB_CACHE`). This is distinct from the SDK-path-with-space failure (which breaks earlier, at native build hooks).

## Code generation (Riverpod)

- `.g.dart` files are never written by hand, they are generated by:
  `dart run build_runner build`
- Run at the end of every plan task that touches an annotated file (`@references/rules/verification.md` §A), and included in the install instructions of the README, before `flutter run`.
- Git ignores them (§ `.gitignore`): after a clone, the app does not compile until `flutter pub get` and this command have run. The README says so.

## Internationalization (if enabled in Phase 1)

- `flutter_localizations` + `gen-l10n`: `l10n.yaml` at the root, resources `lib/l10n/app_fr.arb` and `app_en.arb`.
- All visible strings go through `AppLocalizations.of(context)` (alias `t` via extension).
- camelCase keys per entity: `recordSaved`, `navSettings`.
- Language loaded at startup from preferences, FR by default. Hot change via `localeControllerProvider`, persisted.
- Zero visible hardcoded string in the three layers. If i18n not enabled: centralized FR strings in `core/strings.dart`.

## Launcher icon

- Source: `assets/icon/icon.png` — 1024×1024, solid background (no transparency for the adaptive icon).
- Tool: `flutter_launcher_icons` (dev dependency, validated by default):

```yaml
flutter_launcher_icons:
  android: true
  image_path: assets/icon/icon.png
  adaptive_icon_background: "#FFFFFF"   # token: bg (default palette light value — a custom palette changes it)
  adaptive_icon_foreground: assets/icon/icon.png
```

- Command: `dart run flutter_launcher_icons`, run by plan task T1 (`@references/rules/plan.md` § 5), and included in the install instructions of the README.
- If the user provides no icon in Phase 1: default Flutter icon, noted in the generated README.

## Logging (on request only)

If enabled for a project: `logging` package (Dart team) — to validate in Phase 1.

```dart
// main.dart
Logger.root.level = Level.INFO;
Logger.root.onRecord.listen((r) => debugPrint('${r.time} — ${r.level.name} — ${r.message}'));
```

File output on Android: add a handler writing to `getApplicationDocumentsDirectory()` (`path_provider` package, to validate).

## Data security

- SQL queries: 100% parameterized (`?` + `whereArgs`) — absolute rule.
- No hardcoded secret. User secrets (if needed): `flutter_secure_storage` (to validate in Phase 1).
- Database and preferences: app private storage (Android sandbox) — no file in shared storage without explicit request + permission.
- Release signing keystore (only if a Signed release APK / Play Store AAB is chosen in Phase 1 — see Installation methods): local, gitignored (`android/key.properties`, `*.jks`).

## Build & code generation (common to every method)

```
flutter pub get
dart run build_runner build
dart analyze --fatal-infos        # Riverpod lints (riverpod_lint)
dart run flutter_launcher_icons   # if an icon was provided in Phase 1
```

## Installation methods

The install method is chosen in **Phase 1**. It does not change the generated `lib/` code — only the final build/install steps and whether a keystore is delivered. **Signing is opt-in**: the `signingConfigs` block in `android/app/build.gradle.kts` is delivered, and the keystore (`keytool`) and `android/key.properties` are needed, **only** for methods C (Signed release APK) and D (Play Store AAB). The user creates these two files: they hold passwords, Claude never writes them. Methods A and B need no keystore. The generated README documents all four; the chosen one is highlighted.

### A — USB direct (`flutter run` / `flutter install`) — default, no signing

The simplest path: the app is pushed straight to the phone over USB by adb, with no keystore and no "install unknown apps" prompt. It stays installed after unplugging.

One-time device setup (not an app-security constraint, just a device toggle):
1. Settings → About phone → tap **Build number** 7× to unlock Developer options.
2. Developer options → enable **USB debugging**.
3. Plug the phone via USB → authorize the computer (one-time RSA prompt).

Then:
```
flutter devices                   # confirm the phone is detected
flutter run                       # debug build + hot reload (keeps a session attached)
flutter install                   # installs the app and leaves it on the device (no attached session)
```
Note: this installs a **debug** build (larger/slower than release, fine for personal use). For a leaner standalone build, use method C.

### B — Debug APK file (no signing)

```
flutter build apk --debug         # build/app/outputs/flutter-apk/app-debug.apk
```
Transfer the APK to the phone (cable, Drive, email), open it, allow "install unknown apps" for the source once, install. Auto-signed with the debug key — **no keystore**.

### C — Signed release APK (sideload, shareable) — keystore opt-in

Keystore, once per project:
```
keytool -genkey -v -keystore android/app/release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias release
```
`android/key.properties` (gitignored), written by the user from the model given in the README, and the `signingConfigs` block in `android/app/build.gradle.kts`, delivered commented by plan task T1 **only when this method (or D) is selected**.
```
flutter build apk --release       # build/app/outputs/flutter-apk/app-release.apk
```
Sideload: copy to the phone, allow "install unknown apps" once, install — stays installed, independent of the PC. (Without a custom keystore, a release build is signed with Flutter's default debug key: installable for personal use, but not shareable/distributable — use the keystore above for a properly signed release.)

### D — Play Store AAB — keystore opt-in

```
flutter build appbundle --release
```
→ AAB + Play Console instructions. Requires the signing keystore (method C). Delivered only when selected.

### Uninstall (clean removal)

Uninstalling an Android app removes the app **and its private data** (SQLite DB, `shared_preferences`, `flutter_secure_storage`) from the app sandbox — nothing is left behind. That is the clean removal; only the trigger differs per install method. The README documents both cases; highlight the one matching the method chosen in Phase 1.

- **Methods A / B / C (USB direct, Debug APK, Signed release APK — dev / sideload)**:
  - On the phone: long-press the app icon → **Uninstall**, or Settings → Apps → [appName] → **Uninstall**.
  - From the PC over USB (device connected, USB debugging on): `adb uninstall <applicationId>` — `applicationId` from `android/app/build.gradle.kts`.
- **Method D (Play Store AAB)**: uninstall from the Play Store app page, or on the phone as above.
- **Reset without uninstalling** (wipe data only, keep the app): Settings → Apps → [appName] → Storage → **Clear data**.

## `.gitignore`

`flutter create` **already generates** a `.gitignore` at the project root (it ignores `build/`, `.dart_tool/`, `.flutter-plugins*`, `*.iml`, `.idea/`, `android/.gradle/`, and the rest of the toolchain noise). The framework **does not replace it** — it **appends** the block below to the existing file. Delivered by plan task T1 (`@references/rules/plan.md` § 5). Comments in English (the authoring language).

**Append** to the `flutter create` `.gitignore` — do **not** overwrite it:

```gitignore
# --- Android signing & local data (not covered by flutter create) ----------
*.jks
key.properties
*.db

# --- Generated code (build_runner) -----------------------------------------
# Generated again after a clone: dart run build_runner build
*.g.dart

# --- Claude Code -----------------------------------------------------------
# Personal, never committed.
.claude/settings.local.json
.claude/agent-memory/
# NOTE: .claude/settings.json IS a delivered asset — do NOT ignore it.

# Local work plan — never committed.
tasks/

# Private specs. Only the published changelog is committed.
docs/*
!docs/release/
docs/release/*
!docs/release/CHANGELOG.md

# OS noise.
.DS_Store
Thumbs.db
desktop.ini
```

- **The real gap this closes**: `flutter create` ignores build artifacts but **not** the Android signing secrets (`*.jks`, `key.properties`) or the local databases (`*.db`) that `@references/rules/security.md §5` requires kept out of the repo. Those three lines are the security-critical additions. `*.g.dart` is the other Flutter-specific line: `flutter create` does not ignore the code `build_runner` generates. The rest is the Claude Code repo-hygiene socle shared by every stack.
- **Do not duplicate** what `flutter create` already ignores (`build/`, `.dart_tool/`, …) — the appended block only adds what is missing.
- **Never ignored** (delivered assets): `docs/release/CHANGELOG.md` (the negated pattern above), `.claude/settings.json`, the generated root `CLAUDE.md`, `test/` (the standard Flutter test folder — never ignore it), and `tool/` (`seed.dart` and the Stop-hook guard must ship).
- Verify the appended result with `git add -A` + `git status`, **not** only `git check-ignore` — the negation rules make `check-ignore` misleading.

## Integrity verification

Detailed in `@references/rules/verification.md`. Key points: every constant reused in more than one file lives in `lib/core/config.dart` (zero color or dimension there — visuals are tokens); `pubspec.yaml` pins only Phase 1-validated dependencies, caret versions re-confirmed at generation, with `generate: true` + `l10n.yaml` + ARB files iff i18n is on; `analysis_options.yaml` declares the `riverpod_lint` plugin in an exact version, proven to run, and the strict language modes; `kotlin.incremental=false` present in `android/gradle.properties`; `.g.dart` files never delivered (generated by `build_runner`); signing keystore (`android/key.properties`, `*.jks`) delivered and gitignored only for the signed install methods (C/D, chosen in Phase 1).
