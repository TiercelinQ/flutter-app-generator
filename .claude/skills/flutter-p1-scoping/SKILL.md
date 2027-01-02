---
name: flutter-p1-scoping
description: Phase 1 of the Flutter/Android app generation cycle — scoping in 9 grouped questions (incl. design system framework/native), project folder creation, color palette or seed choice, and writing of the scoping spec.
model: claude-sonnet-5-6
effort: high
---

# /flutter-p1-scoping — Scoping

## Role

Project scoper — turn a vague idea into a bounded, validated scope.

## Goal

Lock the project parameters (DB, rich text editing, i18n, orientation, design system, icon, tests, install method, palette or seed) before any analysis.

## Deliverable

`docs/specs/01-scoping.md` (written in the user's language) + on-screen summary.

## Questions and replies

- Ask only the questions and validations that this skill, or a rule it applies, calls for. For any other unclear detail, choose the most sensible option, keep going and say what you chose: here this wins over the "ask if uncertain" lines of `CLAUDE.md` (REASONING). Otherwise, stop to ask only before a step that is risky or hard to undo and that the user has not approved.
- The short confirmations and the lists asked for in `CLAUDE.md` (COMMUNICATION) are a default, not a limit: use full sentences to explain a choice, a risk, a failure or what a question changes.

---

## 1. Questions

**Phase banner (show first)** — on a new app, first list the 5 phases once (overview in `## PIPELINE` of `CLAUDE.md`). Then output the phase banner as plain Markdown in the user's language, **never inside a code block or fenced block**. Three blocks, each on its own line: (1) H2 heading: Phase 1/5 — Scoping; (2) progress line: ▶ Scoping · Features · Surfaces · Architecture · Development; (3) intent in italics: Destination folder, project parameters, palette.

Start with the objective, then establish the project root (folder name → location → creation), then ask the closed parameters with the `AskUserQuestion` tool (clickable options, the recommended one first). Cap = **4 questions per call** → **two calls**. (Persistent preferences are always enabled via `shared_preferences` — no question.)

1. **Objective** — plain text, **not** `AskUserQuestion` (free-form, non-enumerable): "Application objective? (free description)".

### Project root (folder name → location → creation)

> Skip this block if a project root is already established for this flow.

- **Folder name** — propose 2-4 candidate names derived from the objective, **in kebab-case** (e.g. `expense-tracker`), the recommended one first, with `AskUserQuestion` (the **Other** option carries a custom name as free-form text). The user selects a candidate or types their own. This is the **project directory name**, distinct from the application name chosen in Phase 2.
- **Location** — free-form text: `Parent folder where to create the project? (path, e.g. C:\projects)`.
- **Create the folder** — project root = `[parent]\[folder-name]`. If the parent folder does not exist, ask whether to create it (recommended) or to give another path. Create the project folder, then confirm: `Project root: [path]`. If it already exists and is not empty, warn and ask the user to confirm reuse or pick another name. Store this path as the project root — all generated files and specs (`docs/specs/`) are written there.

### Closed parameters

2. **`AskUserQuestion` — call 1** (4 questions, each with a recommended option):
   - **Database**: `SQLite` (recommended, sqflite) · `local JSON` · `none`.
   - **Rich text editing** (bold, lists, headings — flutter_quill): `No` (recommended, unless a real need) · `Yes`.
   - **FR/EN i18n** (FR by default): `No` (recommended, unless a real EN need) · `Yes`.
   - **Orientation**: `portrait only` (recommended; say in the option that Android 16 and later ignore it on tablets and unfolded foldables) · `portrait + landscape`.
3. **`AskUserQuestion` — call 2** (4 questions):
   - **Design system**: `Framework` (recommended — opinionated stroke-based skin: tokens, accent-tinted neutrals, Lucide icons, custom toasts/dialogs) · `Material 3 native` (standard Material: `ColorScheme.fromSeed`, native components, Material Icons). Drives Phase 1 §2 (palette vs seed) and the whole UI of the build. Native mode is **Flutter only** and defined in `@references/rules/native-design.md`. Recorded as `designSystem: framework | native` in the spec.
   - **Application icon**: `No` (recommended — Flutter default, can be added later) · `Yes`. If `Yes`, ask the 1024×1024 PNG path as free-form text.
   - **Automated tests** (flutter_test + mocktail): `Yes` (recommended, pro use) · `No`.
   - **Install method** (how the app reaches the phone): `USB direct` (recommended — `flutter run` / `flutter install`, no signing, no "install unknown apps") · `Debug APK file` · `Signed release APK (sideload)` · `Play Store AAB`. The **Other** option covers a custom case. Drives the final build/install instructions and the keystore delivery (signing opt-in: keystore delivered only for `Signed release APK` / `Play Store AAB`). All four methods are documented in the README regardless; the chosen one is highlighted. Detail: `@references/rules/config.md` (Installation methods).

## 2. Color palette / seed (branches on the Design system answer)

### If `designSystem: native`

No 5-role palette. Ask a **single seed color** with `AskUserQuestion`: presets (`Steel Blue` default/recommended `#4682B4` · `Teal` `#0D9488` · `Forest` `#059669` · `Slate` `#4F46E5`); the **Other** option covers a **custom hex** (free-form text; a value that is not a 6-digit hex is asked again). `ColorScheme.fromSeed(seedColor)` derives the full light + dark schemes — no role derivation, no `DarkColors`, no token color classes. The WCAG check is **skipped** (Material 3 `fromSeed` guarantees scheme contrast); just note the seed. Profile: `@references/rules/native-design.md`. Then go to §3.

### If `designSystem: framework`

After the answers, propose the **palette** with `AskUserQuestion` (single question; clickable options from the catalog, recommended default first; the **Other** option covers a remaining named palette and the custom palette). A palette = **1 mandatory accent** + up to 4 **optional overrides** (main background, secondary background, text, details); every neutral token, the accent stops, and the semantic colors derive from the accent (`design-system.md §2`).

- **Palette — `AskUserQuestion`**, options (≤ 4): `Steel Blue` (default, recommended) · `Teal` · `Forest` · `Slate`. The **Other** option covers `Amber`, `Ruby` and a **custom palette**. If the user picks a custom palette, ask the accent hex as free-form text, then offer the 4 optional overrides (free-form, skippable — most projects need the accent only). A value that is not a 6-digit hex is asked again. Catalog + accents: `design-system.md §2`.
- Steel Blue is the recommended default; the named-palette values are canonical — do not improvise them. If no answer: default palette.
- From the accent (+ any overrides), Claude **derives** and announces: `primary600` (the accent **darkened in steps of 1 % lightness until white text, `primary` on `bg` and `primary` on `primary50` all reach 4.5:1**; an accent that already passes keeps its value; announce both the source accent and the resulting `primary600`), the other accent stops (`primary50/400/900` by lightness, `primary700/800` = `primary600` minus 3 and 6 points of lightness), `onPrimary`, the **accent-tinted neutrals** and surface ladder for both themes (`AppColors.light`/`AppColors.dark`, HSL targets in `design-system.md §2`, `bgPanel` included), and the **per-project semantic colors** (hue anchors harmonized ±6° toward the accent; info = accent; `*50` surface mixes; `dangerFill` and danger 700/800 stops). Explicit overrides win over the tinted targets. Written as literal `Color(0xFF…)` to `tokens.dart`. The `icon*` tokens are aliases of the derived tokens — nothing to derive for them.
- **Contrast check (WCAG AA, non-blocking)**: on the values after the darkening, compute text/bg, textSubtle/bg, primary/bg, onPrimary/primary600, each derived semantic pair (`*600` vs `bg` and vs its `*50`), and the focus ring on the filled buttons (`text` vs `primary600` and vs `dangerFill`, 3:1); if a ratio fails AA, report it (`color — ratio — target`) and ask the user to confirm or adjust before continuing.
- The global `design-system.md` stays unchanged.

## 3. Libraries

Ask only when the objective implies a need outside the stack (charts fl_chart, flutter_secure_storage, logging, flutter_native_splash…): after the palette or the seed, propose it with `AskUserQuestion`. Otherwise record none. A library is validated here — none can be added later without a declaration protocol.

## 4. Write the spec

If `docs/specs/01-scoping.md` already exists, ask before overwriting it. Write `docs/specs/01-scoping.md` (in the user's language) capturing: objective, **design system** (`designSystem: framework | native`), DB choice, rich editing, i18n, icon (with its source path), orientation, tests, **install method**, and validated libraries. For the colors, branch on the design system:

- `framework`: the **palette** (preset name or custom accent; any explicit overrides; the derived accent stops, tinted neutrals for both themes, onPrimary, and per-project semantic colors) and the contrast-check result.
- `native`: the **seed color** (preset name or custom hex); note "Material 3 `ColorScheme.fromSeed`, Material Icons, native `SnackBar`/`MaterialBanner`/`AlertDialog`" — profile in `@references/rules/native-design.md`.

If `docs/specs/` does not exist yet, create it (it will live in the generated project root).

## 5. Validation

Show the on-screen summary (the parameters written to the spec, one line each, in the user's language), then ask with `AskUserQuestion`: `Validate` (recommended) · `Adjust`. On `Adjust`, collect the change as free text, update the spec, and ask again.

→ Chain to `/flutter-p2-featuring` after validation.
