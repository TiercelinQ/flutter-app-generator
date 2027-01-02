# Riverpod 3 providers - official standards

> Entries taken from the official Riverpod documentation. Cited by plan sub-tasks (`@references/rules/plan.md` § 4) as `standards/riverpod.md` § `<ID>`; read the cited entry only, never the whole file. The rules win: when an entry says `Rule:`, apply the rule section, the entry only gives its official origin. Version and check date: `standards/INDEX.md`.

### RVP-01 - `ref.watch` while building

`ref.watch` is the default way to listen to a provider, in the `build` of a widget or of a provider; never in a callback that runs later.

- Source: https://riverpod.dev/docs/concepts2/refs#refwatch
- [vérif 2027-01-02]
- Rule: `@references/rules/architecture.md` § Riverpod

### RVP-02 - `ref.read` in a callback

Use `ref.read` in a user action, not to avoid rebuilds: the UI would no longer follow the state.

- Source: https://riverpod.dev/docs/concepts2/refs#interacting-with-the-providers-state-inside-user-interactions
- [vérif 2027-01-02]
- Rule: `@references/rules/architecture.md` § Riverpod

### RVP-03 - `ref.listen` for a side effect

Show a message, navigate or log on a state change with `ref.listen`; it is safe in the `build` of a widget. Elsewhere, use `listenManual`.

- Source: https://riverpod.dev/docs/concepts2/refs#reflisten
- [vérif 2027-01-02]

### RVP-04 - `invalidate` and `refresh`

`ref.invalidate` discards the state, computed again at the next read; `ref.refresh` invalidates and reads at once.

- Source: https://riverpod.dev/docs/concepts2/refs#resetting-a-providers-state
- [vérif 2027-01-02]

### RVP-05 - No side effect while a provider initializes

A provider is a read operation: a write, such as submitting a form, goes in a method of a notifier.

- Source: https://riverpod.dev/docs/root/do_dont#dont-perform-side-effects-during-the-initialization-of-a-provider
- [vérif 2027-01-02]
- Rule: `@references/rules/architecture.md` § Riverpod

### RVP-06 - A provider initializes itself

Do not initialize a provider from a widget: it can cause race conditions.

- Source: https://riverpod.dev/docs/root/do_dont#avoid-initializing-providers-in-a-widget
- [vérif 2027-01-02]
- Rule: `@references/rules/architecture.md` § Riverpod

### RVP-07 - No provider for the local state of a widget

Providers hold shared business state; an ephemeral state kept in a provider can break the back button.

- Source: https://riverpod.dev/docs/root/do_dont#avoid-using-providers-for-ephemeral-state
- [vérif 2027-01-02]

### RVP-08 - No logic in the constructor of a notifier

`ref` is not available there: put the initialization in `build`.

- Source: https://riverpod.dev/docs/concepts2/providers#creating-a-provider
- [vérif 2027-01-02]
- Rule: `@references/rules/architecture.md` § Riverpod

### RVP-09 - Disposal is automatic with code generation

A `@riverpod` provider is disposed when it has no listener left; `@Riverpod(keepAlive: true)` opts out. Keep the automatic disposal for a provider with parameters, or each combination stays in memory.

- Source: https://riverpod.dev/docs/concepts2/auto_dispose#enablingdisabling-automatic-disposal
- [vérif 2027-01-02]

### RVP-10 - `ref.onDispose` frees a resource

Close a controller or a subscription in `ref.onDispose`, with no side effect on another provider. It also runs when the provider is computed again.

- Source: https://riverpod.dev/docs/concepts2/auto_dispose#reacting-to-state-disposal
- [vérif 2027-01-02]

### RVP-11 - `ref.mounted` after an `await`

In a notifier, check `ref.mounted` after an asynchronous gap to know whether the provider is still alive.

- Source: https://riverpod.dev/docs/whats_new#refmounted
- [vérif 2027-01-02]

### RVP-12 - A failing provider is retried

Since 3.0, a provider that throws while it computes is retried up to 10 times, from 200 ms to 6.4 s apart; an `Error` is not. The `retry` parameter of `ProviderScope` or of the provider changes it.

- Source: https://riverpod.dev/docs/concepts2/retry#about-the-default-retry-logic
- [vérif 2027-01-02]
- Rule: `@references/rules/architecture.md` § Riverpod

### RVP-13 - `select` only when it pays

`ref.watch(provider.select(...))` rebuilds only when the selected value changes. The value must be immutable; measure before optimizing.

- Source: https://riverpod.dev/docs/how_to/select
- [vérif 2027-01-02]

### RVP-14 - One container per test

Never share a `ProviderContainer` between tests; replace the dependencies through `overrides`.

- Source: https://riverpod.dev/docs/how_to/testing#unit-tests
- [vérif 2027-01-02]
- Rule: `@references/rules/tests.md` § Controller test pattern (mandatory)

### RVP-15 - Replace the repository, not the notifier

Mocking a notifier is discouraged: replace what it depends on, such as its repository.

- Source: https://riverpod.dev/docs/how_to/testing#mocking-notifiers
- [vérif 2027-01-02]
- Rule: `@references/rules/tests.md` § Controller test pattern (mandatory)
