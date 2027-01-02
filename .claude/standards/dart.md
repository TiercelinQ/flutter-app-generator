# Dart language usage and API design - official standards

> Entries taken from the official Dart, Effective Dart documentation. Cited by plan sub-tasks (`@references/rules/plan.md` § 4) as `standards/dart.md` § `<ID>`; read the cited entry only, never the whole file. The rules win: when an entry says `Rule:`, apply the rule section, the entry only gives its official origin. Version and check date: `standards/INDEX.md`.

### DART-01 - Fields `final` by default

Make a field or a top-level variable `final` when it can be: state that does not change is easier to follow. Use `late final` when the value depends on `this`.

- Source: https://dart.dev/effective-dart/design#prefer-making-fields-and-top-level-variables-final
- [vérif 2027-01-02]
- Rule: `@references/rules/architecture.md` § Responsibilities

### DART-02 - No `late` to test an initialization

Dart gives no way to know whether a `late` variable has been assigned: use a nullable type when the code has to check.

- Source: https://dart.dev/effective-dart/usage#avoid-late-variables-if-you-need-to-check-whether-they-are-initialized
- [vérif 2027-01-02]

### DART-03 - Collection literals and `isEmpty`

Create a collection with a literal; test it with `isEmpty` or `isNotEmpty`, since `.length` can be slow.

- Source: https://dart.dev/effective-dart/usage#dont-use-length-to-see-if-a-collection-is-empty
- [vérif 2027-01-02]

### DART-04 - Loop with `for`

A `for` loop is the idiomatic way to iterate; avoid `Iterable.forEach()` with a function literal.

- Source: https://dart.dev/effective-dart/usage#avoid-using-iterable-foreach-with-a-function-literal
- [vérif 2027-01-02]

### DART-05 - `on` in each `catch`

A `catch` with no `on` clause catches anything the block throws: name the expected type.

- Source: https://dart.dev/effective-dart/usage#avoid-catches-without-on-clauses
- [vérif 2027-01-02]
- Rule: `@references/rules/errors.md` § Data

### DART-06 - No error discarded in silence

A `catch` with no `on` clause logs the error, shows it or rethrows it, and never drops it.

- Source: https://dart.dev/effective-dart/usage#dont-discard-errors-from-catches-without-on-clauses
- [vérif 2027-01-02]
- Rule: `@references/rules/errors.md` § Anti-patterns

### DART-07 - `Error` is a bug, `Exception` an expected failure

Throw an object that implements `Error` only for a programming mistake, and do not catch it: catching it hides the bug.

- Source: https://dart.dev/effective-dart/usage#dont-explicitly-catch-error-or-types-that-implement-it
- [vérif 2027-01-02]
- Rule: `@references/rules/errors.md` § Anti-patterns

### DART-08 - `rethrow` in a `catch`

Use `rethrow` instead of `throw e` to pass on a caught exception.

- Source: https://dart.dev/effective-dart/usage#do-use-rethrow-to-rethrow-a-caught-exception
- [vérif 2027-01-02]

### DART-09 - `async` / `await` rather than raw futures

Prefer `await` to chains of `then`; drop `async` when the function behaves the same without it; do not use `Completer` outside low-level code.

- Source: https://dart.dev/effective-dart/usage#prefer-asyncawait-over-using-raw-futures
- [vérif 2027-01-02]

### DART-10 - `Future<void>` for an operation without a value

Return `Future<void>` from an asynchronous member that produces nothing, so that the caller can await it.

- Source: https://dart.dev/effective-dart/design#do-use-futurevoid-as-the-return-type-of-asynchronous-members-that-do-not-produce-values
- [vérif 2027-01-02]

### DART-11 - No nullable collection or `Future`

Return an empty collection rather than `null`; keep `null` for a meaning that differs from empty.

- Source: https://dart.dev/effective-dart/design
- [vérif 2027-01-02]

### DART-12 - `Object?` rather than `dynamic`

`dynamic` allows every operation at compile time and fails at run time: use `Object?` and a type test for a value of unknown type.

- Source: https://dart.dev/effective-dart/design#avoid-using-dynamic-unless-you-want-to-disable-static-checking
- [vérif 2027-01-02]
- Rule: `@references/rules/config.md` § `analysis_options.yaml`

### DART-13 - Named boolean parameters

A positional boolean is unreadable at the call site: use a named parameter.

- Source: https://dart.dev/effective-dart/design#avoid-positional-boolean-parameters
- [vérif 2027-01-02]

### DART-14 - `==` and `hashCode` together

Override `hashCode` with `==`, otherwise maps and sets do not recognize equal objects; define no custom equality on a mutable class.

- Source: https://dart.dev/effective-dart/design#do-override-hashcode-if-you-override
- [vérif 2027-01-02]
- Rule: `@references/rules/architecture.md` § Responsibilities

### DART-15 - `BuildContext` after an `await`

Check `mounted` in a `State`, `context.mounted` elsewhere, before using a `BuildContext` after an asynchronous gap.

- Source: https://dart.dev/tools/linter-rules/use_build_context_synchronously
- [vérif 2027-01-02]
