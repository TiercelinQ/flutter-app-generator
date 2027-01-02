# Guide d'utilisation - Flutter App Generator (unifié)

> Version unifiée : pipeline de génération + skills de maintenance, rôle explicite par skill, specs persistées, vérification exécutable, mémoire native.

---

## Structure du framework

```
claude-flutter-framework/
├── CLAUDE.md                 # Instructions core (EN) · persona · communication FR · index commandes
├── GUIDE.md                  # Ce fichier
├── README.md                 # Présentation du repo GitHub (EN)
├── CHANGELOG.md              # Changelog du générateur (distinct de celui des apps générées)
├── LICENSE
└── .claude/
    ├── design-system.md      # Référence visuelle contraignante (tokens Dart) - mode framework
    ├── layout.md             # Cadre layout d'accompagnement - catalogue de patterns + composition par défaut + spec toasts
    ├── standards/            # Catalogue de standards officiels (INDEX + un fichier par sujet, URL et date par entrée), cité par entrée dans les plans ; les rules gagnent
    ├── agents/
    │   ├── flutter-executor.md  # Sous-agent Sonnet : exécute à la lettre une tâche d'un plan
    │   └── flutter-design-reviewer.md  # Sous-agent Sonnet en lecture seule : relit un plan et son design avant validation (Phase 4, maintenance)
    ├── references/rules/
    │   ├── plan.md           # Plans docs/plans/ : nommage, format, ordre de travail, cochage, arrêts, reprise
    │   ├── architecture.md   # Couches data / application / presentation, ordre de démarrage, ordre de livraison, tri des listes
    │   ├── theme.md          # tokens.dart + app_theme.dart, ThemeExtension, mode sombre (mode framework)
    │   ├── native-design.md  # Profil Material 3 natif (si design system natif choisi en phase 1)
    │   ├── errors.md         # Exceptions métier, toasts overlay, AsyncValue
    │   ├── config.md         # pubspec, dépendances, i18n gen-l10n, build APK
    │   ├── security.md       # Validation entrées, SQL paramétré, flutter_secure_storage, permissions
    │   ├── tests.md          # flutter_test + mocktail, couverture par couche
    │   ├── verification.md   # Vérification EXÉCUTABLE centralisée + intégrité statique
    │   └── readme.md         # Synchro README post-livraison (régénération auto)
    ├── scripts/              # Scripts appelés par les skills et les agents, repli manuel s'ils ne tournent pas
    │   ├── read-section.mjs  # Lecture d'une section de plan, spec, rule (executor, relecteur)
    │   ├── outline.mjs       # Résumé public du code Dart existant, sans corps (executor, relecteur)
    │   ├── check-contract.mjs      # Arbre du contrat comparé au disque
    │   ├── static-checks.mjs       # Points de §B cherchés par motif
    │   ├── run-verification.mjs    # Échelle de vérification exécutable (run-tests)
    │   ├── write-delivery-files.mjs # settings.json livré (Phase 5)
    │   └── bump-release.mjs        # Bump de version (release)
    ├── templates/delivery/   # Modèles du settings.json livré et du script de hook Stop optionnel
    ├── skills/
    │   ├── flutter-app/             # Menu démarrage / reprise / maintenance (4 options)
    │   ├── flutter-p1-scoping/      # Scoping - 9 questions (dont design system) + couleur → docs/specs/01-scoping.md
    │   ├── flutter-p2-featuring/    # Fiche besoins → docs/specs/02-featuring.md
    │   ├── flutter-p3-surfaces/    # Proposition layout → docs/specs/03-surfaces.md
    │   ├── flutter-p4-architect/    # Contrat + solution design verrouillés, plan de création → docs/specs/04, 05, docs/plans/000
    │   ├── flutter-p5-development/  # Exécution du plan par l'executor, puis livraison
    │   ├── flutter-add-feature/     # Ajouter une feature à une app livrée (diff de contrat validé avant écriture)
    │   ├── flutter-trace-feature/   # Tracer une fonctionnalité presentation→application→data
    │   ├── flutter-fix-issue/       # Corriger un bug - arbre de décision, cause racine
    │   ├── flutter-refactor-code/   # Restructurer sous validation explicite uniquement
    │   ├── flutter-migrate-design/  # Convertir une app v1.x vers le design system v2.1 (mode framework)
    │   ├── flutter-release/         # Figer une version SemVer depuis le changelog cumulé
    │   ├── flutter-run-tests/       # Vérification exécutable (analyze, lints Riverpod, tests)
    │   ├── flutter-load-project/    # Chargement d'un projet existant
    │   ├── flutter-generate-readme/ # Génération README.md projet existant
    │   ├── flutter-save-session/    # Sauvegarde de session
    │   ├── flutter-show-state/      # État courant du projet
    │   ├── flutter-show-contract/   # Arborescence du contrat validé
    │   └── flutter-save-memory/     # Persiste dans la mémoire native Claude Code
    ├── settings.json         # Permissions d'exécution (flutter, dart, keytool) + garde-fous deny (.env, .g.dart, build)
    └── settings.local.json   # Overrides locaux (non versionné)
```

> Source de vérité **unique** : un seul `design-system.md` et un seul `layout.md`, sous `.claude/` (lus à la demande par les skills UI, non auto-importés). `design-system.md` vaut pour le mode framework ; en mode natif, la référence visuelle contraignante est `references/rules/native-design.md`. Les défauts structurels de `layout.md` valent pour les deux modes ; la composition est un défaut modifiable, co-défini en Phase 3.

> Dossiers locaux **non versionnés** (gitignorés) : `tasks/` (plan de travail - `todo.md`, `lessons.md`) et `incidents-reports/`, dossier **optionnel** pour tes propres notes d'incidents/anomalies pendant la maintenance. Rien ne l'alimente automatiquement (aucun skill n'y écrit) ; c'est un espace de notes personnel. Supprime l'entrée du `.gitignore` si tu ne t'en sers pas.

---

## Spécificités de ce framework

| Apport                         | Détail                                                                                                                                                                                                   |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Rôle par skill**             | Chaque skill ouvre sur un persona ciblé (Role / Goal / Deliverable).                                                                                                                                     |
| **Specs persistées**           | Phases 1→4 écrivent `docs/specs/01-scoping.md` … `05-solution-design.md` (dans la langue de l'utilisateur), puis le plan `docs/plans/000-create-<app>.md`.                                                                                                    |
| **Contrat = source de vérité** | `docs/specs/04-architect.md` relu par `/flutter-load-project`, `/flutter-show-contract`, `/flutter-add-feature`, `/flutter-refactor-code`.                                                               |
| **Skills de maintenance**      | `flutter-trace-feature`, `flutter-add-feature`, `flutter-fix-issue`, `flutter-refactor-code`, `flutter-migrate-design`, `flutter-release`, `flutter-run-tests` avec arbres de décision et anti-patterns. |
| **Vérification exécutable**    | `references/rules/verification.md` : analyze, lints Riverpod, build_runner, tests - échec bloquant.                                                                                                                 |
| **Mémoire native**             | `/flutter-save-memory` écrit dans la mémoire native Claude Code + `MEMORY.md`.                                                                                                                           |

---

## Installation

```bash
# Démarrer Claude Code depuis le dossier du framework (ou copier dans le projet cible).
claude
```

### Prérequis

```bash
claude --version      # Claude Code CLI installé et connecté
flutter --version     # Flutter stable · Dart 3 (pour générer/exécuter les apps)
node --version        # Node.js, facultatif : lance les scripts du générateur (repli manuel sans lui)
```

### Activer la mémoire (une seule fois, par machine)

```
/config → Memory → Enable auto memory → On
```

---

## Démarrer une nouvelle application

```
/flutter-app → 1
```

### Phase 1 - Scoping

9 questions : objectif · base de données (SQLite sqflite / JSON local / aucune) · édition de texte riche (flutter_quill) · i18n FR/EN · orientation (portrait / portrait+paysage) · **design system** (framework par défaut / Material 3 natif) · icône PNG 1024×1024 · tests (flutter_test + mocktail) · méthode d'installation (USB direct / APK debug / APK release signé / AAB Play Store). Puis les couleurs, branchées sur le design system :

- **Framework** : choix de la **palette** - un accent obligatoire + jusqu'à 4 rôles optionnels (fond principal, fond secondaire, texte, détails) en override. Tout le reste est dérivé de l'accent : neutres teintés (les deux thèmes), stops d'accent, couleurs sémantiques harmonisées vers l'accent (info = accent). Palette « Steel Blue » par défaut + 5 palettes nommées (Teal, Forest, Slate, Amber, Ruby) + palette personnalisée ; contrôle de contraste WCAG AA (averti), y compris sur les paires sémantiques dérivées.
- **Natif** : une **seed** unique (presets + hex personnalisé) → `ColorScheme.fromSeed` génère les schémas clair + sombre. Pas de palette du mode framework, pas de dynamic color ; contraste garanti par Material 3. Profil : `references/rules/native-design.md`.

Écrit `docs/specs/01-scoping.md`.

### Phase 2 - Featuring

Fiche structurée, périmètre v1.0. Validation bloquante avant Phase 3. Écrit `docs/specs/02-featuring.md`.

### Phase 3 - Surfaces

Co-conception guidée. Questionnaire structurant (navigation, organisation du contenu, formulaires et actions) appuyé sur le catalogue de patterns de `layout.md` §12 : NavigationBar basse (défaut), Navigation Drawer, TabBar haute, NavigationRail. Patterns structurels, valables dans les deux modes design system. Puis proposition sur mesure, composition librement amendable, et questions de détail (items de navigation, panneau secondaire endDrawer/BottomSheet, actions sur listes, pull-to-refresh). Validation bloquante. Écrit `docs/specs/03-surfaces.md`.

### Phase 4 - Architect

Arborescence + rôle de chaque fichier + **tableau des providers** (provider → controller → repository → écrans) + schéma SQLite + tableau tokens → thème, puis le **solution design** : design applicatif et une fiche par fonctionnalité (signatures, tri des listes, validation, erreurs et messages, flux, tests). L'organisation (`org`) de l'identifiant Android est demandée ici : l'`applicationId` est définitif une fois l'app publiée sur le Play Store. Contrat et design **verrouillés après validation**, écrits dans `docs/specs/04-architect.md` et `docs/specs/05-solution-design.md`. Puis le **plan de création** `docs/plans/000-create-<app>.md` (fondations, socle, une tâche par fonctionnalité, chaque sous-tâche est un ordre de travail complet), relu par le sous-agent `flutter-design-reviewer` (signatures refusées par l'outillage, choix laissés à l'executor) puis validé à part. `add-feature`, `fix-issue` et `refactor-code` font relire leur plan de la même façon, sauf un petit correctif d'un seul fichier.

### Phase 5 - Development

Le plan est exécuté tâche par tâche par le sous-agent `flutter-executor` (Sonnet), qui suit chaque sous-tâche à la lettre et coche au fur et à mesure. Annonce `Tâche N/[total] - [titre]`. Enchaînement automatique, arrêt seulement sur blocage (échec après 2 tentatives, écart au contrat, hypothèse métier, environnement manquant). Vérification rapide à chaque tâche, complète en fin de plan. Puis fichiers de livraison : README (build_runner, lints Riverpod, build APK, installation et désinstallation selon la méthode choisie en Phase 1), `CLAUDE.md`, changelog, `settings.json`, session S0. `tool/seed.dart` (jeu de données cohérent) est la dernière tâche du plan si une base est présente. Les fichiers `.g.dart` ne sont jamais livrés (générés par build_runner).

---

## Reprendre une session

```
/flutter-save-session            # sauvegarder en fin de session (docs/sessions/)
/flutter-app → 2    # reprendre : fournir le chemin du fichier SESSION
```

La reprise est gérée par `/flutter-app` (option 2, ou bloc SESSION collé directement dans le message - reprise sans menu) : lecture complète du fichier SESSION, réponse `Resuming [APP_NAME] - [phase suivante] | Plan [NNN-type-slug] at [T<n>.<m>] ([cochées/total]) | Open points: …`, puis enchaînement immédiat sans re-poser les questions résolues.

Pendant la Phase 5, le générateur tient automatiquement `docs/sessions/SESSION_[NomApp]_S0.md` : créée au début, réécrite à chaque élément nouveau et à chaque arrêt, figée à la livraison. Une S0 non figée signale une exécution interrompue, que la Phase 5 reprend sans l'écraser. Les `/flutter-save-session` manuels sont numérotés à partir de S1.

---

## Travailler sur un projet livré

```
/flutter-app → 3      # ou directement /flutter-load-project depuis la racine du projet
```

Claude lit `docs/specs/04-architect.md` (priorité), sinon le README, sinon le code, détecte les tests (`test/`), puis confirme la prise en charge en un bloc (`Project loaded: [nom] v[version]`, stack, DB, entités, providers, tests, design system, specs, `Generator rules applied. Ready for: development · fixes · improvements · adjustments.`) et applique toutes les règles. Projet sans README : `/flutter-generate-readme`.

### Maintenance (`/flutter-app → 4`)

| Besoin                                            | Commande                  |
| ------------------------------------------------- | ------------------------- |
| Ajouter une fonctionnalité                        | `/flutter-add-feature`    |
| Comprendre / tracer le code                       | `/flutter-trace-feature`  |
| Corriger un bug                                   | `/flutter-fix-issue`      |
| Restructurer (sous validation)                    | `/flutter-refactor-code`  |
| Convertir une app v1.x vers le design system v2.1 | `/flutter-migrate-design` |
| Figer une version SemVer (changelog cumulé)       | `/flutter-release`        |
| Vérifier le build / lancer les checks             | `/flutter-run-tests`      |

---

## Vérification exécutable

`references/rules/verification.md` est la source unique. Commandes (échec bloquant quand l'environnement le permet) :

```bash
flutter pub get
dart run build_runner build --delete-conflicting-outputs   # .g.dart
flutter analyze              # 0 issue
dart analyze --fatal-infos   # lints Riverpod (flutter analyze peut en manquer)
flutter test                 # si tests existants uniquement
flutter build apk --debug    # smoke de compilation (debug) ; --release / appbundle seulement si APK release signé / AAB choisi (phase 1)
```

`/flutter-run-tests` exécute cette échelle ; `/flutter-fix-issue` y renvoie pour confirmer une correction.

---

## Architecture en couches

`references/rules/architecture.md` impose des imports unidirectionnels stricts : `presentation` (`ref.watch`/`ref.read`) → `application` (Notifiers Riverpod) → `data` (repositories → SQLite). `data` n'importe jamais Flutter UI ni Riverpod ; `presentation` n'accède jamais aux repositories directement. Riverpod 3 avec génération de code (`@riverpod` + build_runner). `/flutter-fix-issue`, `/flutter-add-feature` et `/flutter-refactor-code` y renvoient.

---

## Sécurité

`references/rules/security.md` est non négociable et appliqué à 100% : entrées validées dans la couche `data` ; SQL 100% paramétré (`?` + `whereArgs`) ; secrets uniquement dans `flutter_secure_storage` (Android Keystore, jamais en prefs/DB) ; permissions Android minimales ; pas de trafic en clair ; données de l'app dans le bac à sable privé. `/flutter-fix-issue` et `/flutter-add-feature` y renvoient.

---

## Gestion des anomalies et mémoire

Après correction (`/flutter-fix-issue` ou Phase 5), Claude produit un bilan de nettoyage puis propose `Veux-tu mémoriser ce point ? /flutter-save-memory`. `/flutter-save-memory` catégorise et écrit dans la **mémoire native Claude Code** (+ `MEMORY.md`).

Prérequis : la mémoire auto doit être activée (`/config → Memory → Enable auto memory → On`). Sans cette activation, `/flutter-save-memory` formule les notes mais ne les persiste pas entre sessions.

---

## Commandes de référence

| Commande                   | Modèle | Action                                               |
| -------------------------- | ------ | ---------------------------------------------------- |
| `/flutter-app`             | Haiku  | Menu démarrage / reprise / maintenance               |
| `/flutter-p1-scoping`      | Sonnet | Scoping - 9 questions (dont design system) + couleur |
| `/flutter-p2-featuring`    | Opus   | Fiche besoins                                        |
| `/flutter-p3-surfaces`     | Opus   | Proposition layout + personnalisation                |
| `/flutter-p4-architect`    | Opus   | Contrat + solution design verrouillés, plan          |
| `/flutter-p5-development`  | Sonnet | Exécution du plan (agent executor) + livraison       |
| `/flutter-add-feature`     | Opus   | Concevoir et planifier une feature, l'executor code  |
| `/flutter-trace-feature`   | Opus   | Tracer une fonctionnalité à travers les couches      |
| `/flutter-fix-issue`       | Opus   | Corriger un bug - cause racine                       |
| `/flutter-refactor-code`   | Opus   | Restructurer sous validation                         |
| `/flutter-migrate-design`  | Sonnet | Convertir une app v1.x vers le design system v2.1    |
| `/flutter-release`         | Haiku  | Figer une version SemVer depuis le changelog cumulé  |
| `/flutter-run-tests`       | Haiku  | Vérification exécutable                              |
| `/flutter-load-project`    | Sonnet | Charger un projet existant                           |
| `/flutter-generate-readme` | Sonnet | Générer README.md d'un projet existant               |
| `/flutter-save-session`    | Haiku  | Sauvegarder la session                               |
| `/flutter-show-state`      | Haiku  | État courant                                         |
| `/flutter-show-contract`   | Haiku  | Contrat architectural validé                         |
| `/flutter-save-memory`     | Haiku  | Persister dans la mémoire native                     |

---

## Structure d'une application générée

```
mon_app/
├── pubspec.yaml · analysis_options.yaml · l10n.yaml (si i18n)
├── README.md
├── CLAUDE.md                      # Identité projet (origine, contexte, écarts) - généré en fin de Phase 5
├── .claude/settings.json          # Garde-fous + hook de vérification (app auto-contrôlée)
├── docs/specs/                    # Specs de génération (langue utilisateur)
├── docs/plans/                    # Plans de création et de maintenance : NNN-<type>-<slug>.md
├── docs/release/CHANGELOG.md      # Changelog SemVer (Keep a Changelog, anglais)
├── android/                       # minSdk 24, signature release
└── lib/
    ├── main.dart                  # ProviderScope, MaterialApp, themeMode, ToastOverlay
    ├── core/                      # config.dart, strings.dart (si i18n off), utils/helpers.dart
    ├── data/                      # exceptions.dart, database/, models/, repositories/
    ├── application/               # theme_controller, toast_controller, active_destination, shell_insets, [entite]_controller
    └── presentation/
        ├── theme/                 # tokens.dart, app_text_theme, button_styles, app_theme
        ├── screens/               # app_shell.dart, [entite]_screen.dart
        └── widgets/               # app_app_bar, toast_host, toast_overlay, toast_card, app_dialog, app_button, app_panel, app_selectable_tile…
```

> Arbre en mode **framework**. En mode **natif** : `presentation/` sans `toast_host`/`toast_overlay`/`toast_card`/`app_dialog`/`app_button`/`app_panel`, thème sans `app_text_theme`/`button_styles`, `application/` sans `toast_controller` ; ajout de `presentation/messenger.dart` (clé globale `ScaffoldMessengerKey` → `SnackBar`/`MaterialBanner`/`AlertDialog`) ; `theme/` = `AppTokens` + une `seedColor` (`ColorScheme.fromSeed`).

### Versioning & changelog

Chaque app générée porte une version SemVer et un changelog `docs/release/CHANGELOG.md` (format Keep a Changelog, rédigé en anglais). Les skills de maintenance (`add-feature`, `fix-issue`, `refactor-code`, `migrate-design`) accumulent leurs entrées sous `## [Unreleased]` ; `/flutter-release` les fige en un bloc de version daté et incrémente la source de version (`pubspec.yaml` `version: x.y.z+N`, où le build number Android `N` est incrémenté à chaque bump, miroir `lib/core/config.dart`). La version n'est jamais incrémentée en silence. Voir `references/rules/versioning.md`.

---

## Points de vigilance

- Le design system est choisi en phase 1 : **framework** (`design-system.md` + `layout.md`) ou **natif** Material 3 (`references/rules/native-design.md`). Option Flutter only.
- `.claude/design-system.md` et `.claude/layout.md` sont la **source de vérité** du mode framework - ne pas les dupliquer. La composition portée par `layout.md` est un défaut modifiable (retenue validée en Phase 3) ; le skin de `design-system.md` reste contraignant.
- Zéro valeur visuelle en dur dans les widgets - mode framework : tout dans `tokens.dart` / `app_theme.dart` ; mode natif : couleurs via `Theme.of(context).colorScheme`, dimensions via `AppTokens`.
- Couches strictes : `presentation` n'importe de `data` que les modèles, jamais un repository ; `data` n'importe jamais Flutter UI ni Riverpod.
- Toute requête SQL est paramétrée (`?` + `whereArgs`) - zéro interpolation.
- Les fichiers `.g.dart` ne sont jamais livrés - générés par `dart run build_runner build`.
- Le contrat (`docs/specs/04-architect.md`) et le solution design (`docs/specs/05-solution-design.md`) sont verrouillés. Tout changement structurel passe par `/flutter-add-feature` (diff de contrat validé avant écriture) ou le protocole de déclaration d'écart.
- `/flutter-load-project`, `/flutter-generate-readme`, `/flutter-add-feature`, `/flutter-trace-feature`, `/flutter-fix-issue`, `/flutter-refactor-code`, `/flutter-migrate-design`, `/flutter-release`, `/flutter-run-tests` s'invoquent depuis la racine du projet cible.
- Livrable : installation sur le téléphone, méthode choisie en phase 1 - USB direct par défaut (`flutter run` / `flutter install`, sans signature ni "sources inconnues") ; fichier APK debug ; APK release signé (sideload) ou AAB Play Store si sélectionné. Signature/keystore opt-in (livrés seulement pour release/AAB). Détail : `references/rules/config.md §Installation methods`.
