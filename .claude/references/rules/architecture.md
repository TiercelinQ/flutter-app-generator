# Architecture rules — data / application / presentation

## MVC → Flutter/Riverpod layer mapping

| MVC layer  | Flutter layer            | Content                                         |
| ---------- | ------------------------ | ----------------------------------------------- |
| Model      | `lib/data/`              | Immutable models, repositories, SQLite access   |
| Controller | `lib/application/`       | Riverpod notifiers — state + orchestration      |
| View       | `lib/presentation/`      | Widgets, screens, theme — UI only               |

## Responsibilities

### Data — `lib/data/`
- `models/`: immutable classes (`final` + `const` constructors), `fromMap`/`toMap` for SQLite. Zero display logic.
- `repositories/`: one repository per entity — sole access point to SQLite/`shared_preferences`. Raise named business exceptions (`data/exceptions.dart`).
- `database/app_database.dart`: opening, `onCreate`/`onUpgrade` (versioned migrations), SQL schema.
- **Forbidden**: importing `flutter/material.dart`, Riverpod, or `presentation/`/`application/`.
- **Every SQL query is parameterized** (`?` + `whereArgs`) — zero value interpolation.
- **Concrete classes, on purpose**: the Flutter guide recommends abstract repository classes. Here each repository has one implementation, and the tests replace it with a `mocktail` mock and a provider override (`@references/rules/tests.md`), so an interface would have no second use.

### Application — `lib/application/`
- One file per entity: `[entity]_controller.dart` — `@riverpod` Notifier/AsyncNotifier (codegen).
- Orchestrate: call the repositories, expose state (`AsyncValue<T>` for async), intercept business exceptions and trigger toasts (`@references/rules/errors.md`).
- **Forbidden**: importing widgets, `BuildContext`, direct SQLite access.

### Presentation — `lib/presentation/`
- `screens/`: one screen per destination + `app_shell.dart`. `ConsumerWidget`/`ConsumerStatefulWidget`.
- `widgets/`: reusable components (AppButton, AppDialog, ToastOverlay, list items…).
- `theme/`: `tokens.dart` + `app_theme.dart` — see `@references/rules/theme.md`.
- Consume only providers (`ref.watch`/`ref.read`) — **never the repositories directly**. The only import from `data/` is `data/models/`, for the types a widget displays.
- **Navigation by index, on purpose**: `ActiveDestination` selects the destination. The Flutter guide recommends `go_router`; the generated apps have no deep link and no web address to serve. An app that needs deep links is a deviation to validate in Phase 4.
- No business logic. No business error handling (toasts driven by `application`).

## Unidirectional imports

```
presentation ──ref.watch/read──▶ application ──▶ data
      │                               │
      └────── core/ (config, pure utils) ◀───────┘   importable by all layers
```

- `lib/core/config.dart`: application constants. `lib/core/utils/helpers.dart`: pure functions (formatting, validation) — zero Flutter, zero Riverpod, zero data access.
- One entity = one model + one repository + one controller + one screen/widgets. Shared constants in `core/config.dart`.

## Riverpod — conventions

- Code generation mandatory: `@riverpod` annotations, `.g.dart` files via `build_runner`. Zero manual provider.
- Async state: `AsyncValue` — screens handle the three cases via `.when(data/loading/error)`.
- **No automatic retry**: `ProviderScope(retry: noRetry, ...)` in `main.dart`. Riverpod 3 runs a failing provider again up to 10 times and keeps it in the loading state meanwhile, so the zone error state and its retry button (`@references/rules/errors.md`) stay hidden for more than 30 seconds (checked with flutter_riverpod 3.1.0, 2027-01-02). The user decides to retry. The function lives in `core/utils/helpers.dart`:
  ```dart
  /// Turns off the automatic retry of a failing provider: the error state shows at once.
  Duration? noRetry(int retryCount, Object error) => null;
  ```
- `ref.read` reserved for callbacks; `ref.watch` inside `build`.
- Zero logic in plain-exposure providers; orchestration logic in the Notifiers only.

## Generated reference tree

```
my_app/
├── pubspec.yaml
├── analysis_options.yaml          # flutter_lints + strict rules
├── l10n.yaml                      # if i18n enabled
├── .gitignore                     # flutter create's own + appended socle/secrets (plan task T1) - @references/rules/config.md
├── README.md
├── CLAUDE.md                      # app identity for future sessions (written by Phase 5)
├── docs/
│   ├── specs/                     # generation specs (user's language): 01-scoping … 04-architect, 05-solution-design
│   ├── plans/                     # creation and maintenance plans - @references/rules/plan.md
│   ├── sessions/                  # saved sessions, S0 = delivery baseline
│   └── release/                   # CHANGELOG.md - @references/rules/versioning.md
├── assets/icon/icon.png           # launcher icon, if provided in Phase 1 - @references/rules/config.md
├── tool/                          # stop_analyze.dart (Stop hook), seed.dart if DB
├── test/                          # mirrors lib/, only if tests enabled - @references/rules/tests.md
├── android/                       # generated by flutter create — minSdk 24, release signing
└── lib/
    ├── main.dart                  # ProviderScope (retry: noRetry, sharedPreferencesProvider override), MaterialApp (themeMode, themeAnimationDuration zero, builder: ToastHost)
    ├── core/
    │   ├── config.dart            # Application constants
    │   ├── strings.dart           # Centralized FR strings (only if i18n disabled)
    │   └── utils/
    │       ├── helpers.dart       # Pure functions, noRetry (§ Riverpod)
    │       └── sort.dart          # sortKey + sortRows, if a screen shows a data list (§ Sorting a data list)
    ├── data/
    │   ├── exceptions.dart        # Named business exceptions
    │   ├── database/app_database.dart
    │   ├── models/[entity].dart
    │   └── repositories/
    │       ├── preferences_repository.dart
    │       └── [entity]_repository.dart
    ├── application/
    │   ├── theme_controller.dart  # ThemeModeController: ThemeMode + persistence
    │   ├── toast_controller.dart  # ToastController: toast queue and timers (messages arrive already localized)
    │   ├── active_destination.dart # ActiveDestination: selected navigation index, persisted (layout.md §1)
    │   ├── shell_insets.dart      # ShellInsets: height of the bars actually mounted, read by the toast stack (layout.md §6)
    │   └── [entity]_controller.dart
    └── presentation/
        ├── theme/
        │   ├── tokens.dart        # AppTokens + AppColors ThemeExtension (AppColors.light / AppColors.dark)
        │   ├── app_text_theme.dart # TextTheme slots from the typographic tokens
        │   ├── button_styles.dart # AppButtonStyles: WidgetStateProperty styles (filled, secondary)
        │   └── app_theme.dart     # light/dark ThemeData built from AppColors
        ├── screens/
        │   ├── app_shell.dart     # Scaffold, AppBar, NavigationBar, IndexedStack (default pattern — the retained composition may use Drawer/TabBar/NavigationRail, layout.md §12)
        │   └── [entity]_screen.dart
        └── widgets/
            ├── app_app_bar.dart   # custom AppBar (screen title + actions + theme toggle)
            ├── toast_host.dart    # Stack above the Navigator, mounted in MaterialApp.builder (toasts above modal routes)
            ├── toast_overlay.dart # stacked toasts, top offset from shellInsetsProvider
            ├── toast_card.dart    # one toast; danger = Semantics(liveRegion: true)
            ├── app_dialog.dart    # focus on Cancel, named route
            ├── app_button.dart    # three sizes, variants from AppButtonStyles
            ├── app_panel.dart     # N2 panel (bgPanel, 1 border)
            ├── sort_control.dart  # field menu + direction toggle, if a screen shows a data list (§ Sorting a data list)
            ├── app_selectable_tile.dart # selected item with the 2-wide leading bar, Semantics(selected)
            └── [entity]_…​.dart
```

(+ `l10n.yaml` + `lib/l10n/app_fr.arb`, `app_en.arb` if i18n — see `@references/rules/config.md`. If i18n disabled: `core/strings.dart` instead of the ARB files.)

> **Native design system (`designSystem: native`) — tree deltas** (`@references/rules/native-design.md §7`): remove `application/theme_controller.dart`'s sibling `application/toast_controller.dart`, and `presentation/theme/app_text_theme.dart`, `button_styles.dart`, `presentation/widgets/toast_host.dart`, `toast_overlay.dart`, `toast_card.dart`, `app_dialog.dart`, `app_button.dart`, `app_panel.dart` (native `SnackBar`/`MaterialBanner`/`AlertDialog` and native buttons replace them). Add `presentation/messenger.dart` (global `ScaffoldMessengerKey` + helpers). `presentation/theme/tokens.dart` keeps `AppTokens` + a single `seedColor`; `app_theme.dart` builds `ColorScheme.fromSeed` light/dark with no `AppColors` extension. The rest of the tree is unchanged.

## Sorting a data list

One implementation for every data list and `DataTable`, in both design system modes (`layout.md` § 8 Data list). `lib/core/utils/sort.dart` and `lib/presentation/widgets/sort_control.dart` enter the contract as soon as one screen shows a data list; the first feature task that needs them delivers them. A screen never re-implements sorting.

- **Fields**: an enum in the model file, `enum RecordSortField { name, size, updatedAt }`, with one value per field the item displays. The order on first display (field and direction) is written in the design entry.
- **State**: a provider beside the entity controller, class `RecordSort` (`recordSortProvider`), state `({RecordSortField field, bool ascending})`, method `sortOn(RecordSortField field, {required bool ascending})`. Choosing another field sorts it ascending; the toggle reverses the active one.
- **All rows in memory**: the list provider watches `recordSortProvider` and returns `sortRows(rows, (row) => switch (sort.field) { ... }, ascending: sort.ascending)`. The value is the typed one (`int`, `double`, `DateTime`, `String`), never the formatted text: as text, "100 KB" sorts before "20 KB".
- **Rows loaded by pages from SQLite**: the repository sorts, otherwise only the loaded pages are in order. The method takes the field and the direction, and a `switch` on the enum gives the column, a constant (`orderBy` takes no `?`, so no other text ever enters it); the primary key closes the `ORDER BY`. A text field sorts on a `<column>_key` column the repository fills with `sortKey(value)`: SQLite orders neither accents nor numbers inside a text.
- **Control**: `SortControl<F extends Enum>({required Map<F, String> fields, required F active, required bool ascending, required void Function(F field, {required bool ascending}) onChanged})`, a menu of the fields and a direction button whose `tooltip` states the current direction.
- **`DataTable`**: `sortColumnIndex`, `sortAscending` and an `onSort` on every data `DataColumn`, calling the same provider; only a presentational column such as the actions column has none.

```dart
// lib/core/utils/sort.dart
const _folds = {
  'a': 'àáâãäå', 'ae': 'æ', 'c': 'ç', 'e': 'èéêë', 'i': 'ìíîï', 'n': 'ñ',
  'o': 'òóôõö', 'oe': 'œ', 's': 'š', 'ss': 'ß', 'u': 'ùúûü', 'y': 'ýÿ', 'z': 'ž',
};
final _base = {
  for (final MapEntry(:key, :value) in _folds.entries)
    for (final letter in value.split('')) letter: key,
};

/// Key whose plain comparison, in Dart or in SQLite, follows the reading order
/// of [text]: case and accents ignored, digits compared as numbers.
String sortKey(String text) => text
    .toLowerCase()
    .split('')
    .map((letter) => _base[letter] ?? letter)
    .join()
    .replaceAllMapped(RegExp(r'\d+'), (match) => match[0]!.padLeft(12, '0'));

/// Copy of [rows] sorted on [value] (text, number or date). Rows without a
/// value come last in both directions; equal rows keep their order.
List<T> sortRows<T>(
  List<T> rows,
  Comparable<Object?>? Function(T row) value, {
  required bool ascending,
}) {
  Comparable<Object?>? keyOf(T row) {
    final raw = value(row);
    return raw is String ? sortKey(raw) : raw;
  }

  final keyed = [for (final (i, row) in rows.indexed) (i, row, keyOf(row))];
  keyed.sort((a, b) {
    final (x, y) = (a.$3, b.$3);
    if (x == null || y == null) {
      return x == y ? a.$1 - b.$1 : (x == null ? 1 : -1);
    }
    final order = ascending ? x.compareTo(y) : y.compareTo(x);
    return order != 0 ? order : a.$1 - b.$1;
  });
  return [for (final (_, row, _) in keyed) row];
}
```

## Startup order

`lib/main.dart` follows this strict order:

1. `WidgetsFlutterBinding.ensureInitialized()`.
2. The two global error handlers, `FlutterError.onError` and `PlatformDispatcher.instance.onError` (`@references/rules/errors.md` § Rules).
3. `SystemChrome.setPreferredOrientations` if Phase 1 retained portrait only (limit on large screens: § Portrait only).
4. `SharedPreferences.getInstance()`, awaited before the first frame (persisted theme, language and destination).
5. `runApp` with a `ProviderScope` that injects the instance: `sharedPreferencesProvider.overrideWithValue(prefs)`, and turns off the automatic retry: `retry: noRetry`.

`MaterialApp` then carries: `theme` and `darkTheme`, `themeMode` read from `themeModeControllerProvider`, `themeAnimationDuration: Duration.zero`, the localization delegates if i18n, and the feedback host of the mode. `framework`: `ToastHost` mounted in `builder` (`design-system.md` § 11 and § 13). `native`: `scaffoldMessengerKey` of `presentation/messenger.dart` (`@references/rules/native-design.md` § 6).

### Portrait only

Portrait only is the recommended Phase 1 choice, for an app used on a phone. The lock has a limit: Android 16 and later ignore it on a display at least 600 dp wide (tablet, unfolded foldable) when the app targets API 36 or higher, and the opt-out disappears with API 37. The generator uses the latest stable `targetSdk`, so a portrait-only app can still be shown in landscape there.

- Every screen stays usable in landscape: its content scrolls, no height is assumed, no action is out of reach. The lock is a preference, never a condition for the layout to work.
- Sources: https://developer.android.com/about/versions/16/behavior-changes-16 and https://api.flutter.dev/flutter/services/SystemChrome/setPreferredOrientations.html [vérif 2027-01-02]

## Delivery order

Phase 5 delivers the tree above through the creation plan, not by layer: T1 foundations, T2 application core, one task for rich text editing if it is on, one task per feature end to end (model + repository, controller, screen + widgets + strings, tests), then the seed task if there is a database. Order, work-order anatomy and the place of each conditional file: `@references/rules/plan.md` § 5. Files are written directly to disk, complete and self-contained, except the generated ones (`*.g.dart`, `app_localizations*.dart`); tasks chain without confirmation.

Two orders are binding, or the analyzer fails: the strings (`l10n.yaml` + ARB files, or `core/strings.dart` if i18n is off) come before the code that reads them, and `application` comes before the `presentation` files that watch its providers.

## Anti-patterns — what NOT to do (layers)

- **Do not** call a repository from `presentation` (a widget/screen). Presentation goes through a provider; the provider's notifier (`application`) calls the repository.
- **Do not** put business logic in a widget (validation that decides a business outcome, SQL building, branching on domain rules). It belongs in `application`.
- **Do not** import `flutter/material.dart`, Riverpod, `application/`, or `presentation/` from a `data/` file. `data` is framework-free.
- **Do not** access `BuildContext`, `Navigator`, or a widget from `application/`. Controllers expose state and trigger toasts via the provider, nothing UI-bound.
- **Do not** create a manual `Provider`/`StateNotifierProvider` by hand — always `@riverpod` codegen.
- **Do not** spread one entity across more files than `model + repository + controller + screen/widgets`. If it grows, that is a contract change → declare the discrepancy (Phase 4 protocol).
- **Do not** put a shared constant in only one of two files that need it — promote it to `core/config.dart`.

## Seed data (if DB ≠ none)

Delivered by the seed task of the creation plan (`@references/rules/plan.md` § 5, after the feature tasks) as a standalone script `tool/seed.dart` (run with `dart run tool/seed.dart`):
- Single responsibility: populate the DB with a coherent demo dataset via the repositories / `app_database` (`lib/data/`), never raw SQL outside the data layer.
- Idempotent: check the target tables are empty before inserting; re-running must not duplicate rows.
- FK integrity: insert parents before children, reuse the returned ids.
- Volume: ~5-15 rows per entity, realistic values in the user's language.
- Runtime: runs off-device, so it initializes `sqflite_common_ffi` (`sqfliteFfiInit()` + `databaseFactory = databaseFactoryFfi`); add `sqflite_common_ffi` to `dev_dependencies`.
- Never run automatically (no call from `main.dart`).

---

## Post-delivery adjustments

Requested by the user after execution. Isolated fix on the affected file + its direct dependencies. Deliver the complete fixed file.

## Anomaly resolution — cleanup protocol

When an anomaly requires several attempts before being resolved, as soon as the definitive solution is identified and delivered, produce a mandatory cleanup report:

```
Anomaly resolved. Elements to remove from the previous attempts:

File [name]:
- [line / block / import / provider / token / i18n key to delete]
- ...
```

- List only the elements added during the failed attempts that are no longer needed.
- Cover all affected files: Dart, pubspec, ARB, tokens.
- Deliver the complete cleaned files if the user confirms.
- Then offer: "Do you want to remember this point? `/flutter-save-memory`"

## Deletions

Total deletion across all files: code, imports, providers, models, SQL columns (+ migration), tokens, ARB keys. Forbidden: commented-out code, empty implementations, residue. Deliver the complete modified files.

## Integrity verification

Detailed in `@references/rules/verification.md`. Key points: layer responsibilities respected (zero UI in `data`/`application`, zero data access in `presentation`); unidirectional imports (`presentation → application → data`, `core/` importable by all); every provider referenced exists and `@riverpod` codegen is consistent with the usages (no manual provider); SQLite schema ↔ `fromMap`/`toMap` ↔ repositories aligned; architectural contract (`docs/specs/04-architect.md`) respected. Run silently after every sub-task; cross-file checks at the end of the plan.
