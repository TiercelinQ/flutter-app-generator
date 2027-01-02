# Official standards - Flutter app (INDEX)

> Catalog of official standards for the generated Flutter app, each entry taken from the official documentation of its technology. Cited by plan sub-tasks next to the rules (`@references/rules/plan.md` § 4) and read **by entry, never whole**: read this file first, then only the entry a plan cites.
> The rules win. The rules are the generator's decisions; an entry gives the official origin of a practice. When an entry says `Rule:`, apply that rule section. A recommendation that contradicts a rule is not in this catalog.
> Checked on 2027-01-02 against: dart.dev Effective Dart and linter rules · docs.flutter.dev (stable) · riverpod.dev (Riverpod 3) · developer.android.com. Material 3 is not covered: it depends on backlog item FLU-008. Version and freshness live here only; re-check after 3 months (`[vérif]` convention).

## Entry format

Each entry is a `### <ID> - <title>` heading, the standard in 1 to 3 sentences, then:

- `Source:` the official page (with its section anchor when there is one);
- `[vérif AAAA-MM-JJ]` the date the entry was checked on that page;
- `Rule:` (optional) the rule section that already covers it and wins.

IDs are stable and never reused. A plan cites an entry as `standards/<file>.md` § `<ID>`.

## Topic → file map

| You need… | File | IDs | Source |
|---|---|---|---|
| `final`, null, collections, exceptions, `async` / `await`, types, equality, `BuildContext` after an `await` | `dart.md` | `DART-01` to `DART-15` | dart.dev (Effective Dart usage and design, linter rules) |
| Layers, global error handlers, `build()` cost, long lists, touch targets, contrast, text size | `flutter.md` | `FLT-01` to `FLT-15` | docs.flutter.dev (architecture recommendations, error handling, performance and accessibility pages) |
| `ref.watch` / `read` / `listen`, notifiers, disposal, automatic retry, tests | `riverpod.md` | `RVP-01` to `RVP-15` | riverpod.dev (refs, providers, automatic disposal, retry, testing, DO/DON'T) |
| Runtime permissions, storage, backup, HTTPS, WebView, Keystore | `android.md` | `AND-01` to `AND-15` | developer.android.com (permissions, data storage, Auto Backup, network security configuration, security best practices) |
