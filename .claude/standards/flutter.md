# Flutter architecture, errors, performance and accessibility - official standards

> Entries taken from the official Flutter documentation. Cited by plan sub-tasks (`@references/rules/plan.md` § 4) as `standards/flutter.md` § `<ID>`; read the cited entry only, never the whole file. The rules win: when an entry says `Rule:`, apply the rule section, the entry only gives its official origin. Version and check date: `standards/INDEX.md`.

### FLT-01 - Data layer and UI layer

Separate the data layer, which exposes the data and holds the business logic, from the UI layer, which shows them and receives the user events.

- Source: https://docs.flutter.dev/app-architecture/recommendations#separation-of-concerns
- [vérif 2027-01-02]
- Rule: `@references/rules/architecture.md` § Responsibilities

### FLT-02 - Repositories isolate data access

A repository hides the storage (database, files, API) from the rest of the app.

- Source: https://docs.flutter.dev/app-architecture/recommendations#separation-of-concerns
- [vérif 2027-01-02]
- Rule: `@references/rules/architecture.md` § Responsibilities

### FLT-03 - No logic in a widget

A widget keeps only simple conditions of display, animation, layout and simple routing.

- Source: https://docs.flutter.dev/app-architecture/recommendations#separation-of-concerns
- [vérif 2027-01-02]
- Rule: `@references/rules/architecture.md` § Anti-patterns

### FLT-04 - Data flows one way

Updates go from the data layer to the UI; user actions go from the UI to the data layer.

- Source: https://docs.flutter.dev/app-architecture/recommendations#handling-data
- [vérif 2027-01-02]
- Rule: `@references/rules/architecture.md` § Unidirectional imports

### FLT-05 - Immutable models

Create a new instance to reflect a change: an immutable model prevents an accidental update in the UI layer.

- Source: https://docs.flutter.dev/app-architecture/recommendations#handling-data
- [vérif 2027-01-02]
- Rule: `@references/rules/architecture.md` § Responsibilities

### FLT-06 - `FlutterError.onError`: framework callbacks

It receives the errors raised during build, layout and paint. By default it prints them: call `FlutterError.presentError` from a custom handler to keep the console output.

- Source: https://docs.flutter.dev/testing/errors
- [vérif 2027-01-02]
- Rule: `@references/rules/errors.md` § Rules

### FLT-07 - `PlatformDispatcher.instance.onError`: the rest

An error with no Flutter callback on the call stack, such as a failed plugin call in an `onPressed`, reaches this handler and not `FlutterError.onError`.

- Source: https://docs.flutter.dev/testing/errors
- [vérif 2027-01-02]
- Rule: `@references/rules/errors.md` § Rules

### FLT-08 - Widget that fails to build

`ErrorWidget.builder` builds the replacement of a widget that fails to build: red message in debug mode, gray background in release mode by default.

- Source: https://docs.flutter.dev/testing/errors
- [vérif 2027-01-02]

### FLT-09 - Small cost of `build()`

`build()` runs often: no repeated or expensive work in it, and `setState()` as low as possible in the tree.

- Source: https://docs.flutter.dev/perf/best-practices#control-build-cost
- [vérif 2027-01-02]

### FLT-10 - A widget class, not a function

For a reusable piece of UI, prefer a `StatelessWidget` to a function that returns a widget.

- Source: https://docs.flutter.dev/perf/best-practices#control-build-cost
- [vérif 2027-01-02]

### FLT-11 - Lazy lists and grids

Build a long list or grid with a builder (`ListView.builder`), so that only the visible part is built.

- Source: https://docs.flutter.dev/perf/best-practices#be-lazy
- [vérif 2027-01-02]

### FLT-12 - `Opacity` and clipping, sparingly

Draw with a semitransparent color, use `borderRadius` instead of a clip, and `AnimatedOpacity` instead of `Opacity` in an animation.

- Source: https://docs.flutter.dev/perf/best-practices#minimize-use-of-opacity-and-clipping
- [vérif 2027-01-02]

### FLT-13 - Touch target of 48

Every interactive element measures at least 48x48 dp on Android.

- Source: https://docs.flutter.dev/ui/accessibility/ui-design-and-styling#tap-target-size
- [vérif 2027-01-02]

### FLT-14 - Contrast

At least 4.5:1 for small text, 3:1 for large text (18 point, or 14 point bold).

- Source: https://docs.flutter.dev/ui/accessibility/ui-design-and-styling#sufficient-contrast
- [vérif 2027-01-02]

### FLT-15 - Large fonts

Text follows the font size of the system: leave room for it, and test on a small screen with the largest setting.

- Source: https://docs.flutter.dev/ui/accessibility/ui-design-and-styling#large-fonts
- [vérif 2027-01-02]
- Rule: `@references/rules/theme.md` § Anti-patterns
