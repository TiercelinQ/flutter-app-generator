# Android permissions, storage and network - official standards

> Entries taken from the official Android Developers documentation. Cited by plan sub-tasks (`@references/rules/plan.md` § 4) as `standards/android.md` § `<ID>`; read the cited entry only, never the whole file. The rules win: when an entry says `Rule:`, apply the rule section, the entry only gives its official origin. Version and check date: `standards/INDEX.md`.

### AND-01 - The fewest permissions

Request only the permissions the app needs, and prefer an intent to another app, or the system file picker, which need none.

- Source: https://developer.android.com/privacy-and-security/security-best-practices
- [vérif 2027-01-02]
- Rule: `@references/rules/security.md` § 4. Android permissions

### AND-02 - Ask in context

Request a permission when the user starts the feature that needs it, not at startup.

- Source: https://developer.android.com/training/permissions/requesting#principles
- [vérif 2027-01-02]
- Rule: `@references/rules/security.md` § 4. Android permissions

### AND-03 - Explain before asking

When the system says a rationale is due, explain which feature needs the permission and why, with a way to refuse.

- Source: https://developer.android.com/training/permissions/requesting#explain
- [vérif 2027-01-02]
- Rule: `@references/rules/security.md` § 4. Android permissions

### AND-04 - Check at each use

Check the permission every time an operation needs it: the user or the system can revoke it, and resets those of an unused app.

- Source: https://developer.android.com/training/permissions/requesting#principles
- [vérif 2027-01-02]
- Rule: `@references/rules/security.md` § 4. Android permissions

### AND-05 - A refusal does not block the app

Name the feature that is unavailable and keep the rest usable, with no full-screen message and no insistence. After two refusals the system dialog no longer appears.

- Source: https://developer.android.com/training/permissions/requesting#handle-denial
- [vérif 2027-01-02]
- Rule: `@references/rules/security.md` § 4. Android permissions

### AND-06 - Private data in internal storage

Internal storage is sandboxed per app, needs no permission and is erased on uninstall.

- Source: https://developer.android.com/privacy-and-security/security-best-practices
- [vérif 2027-01-02]
- Rule: `@references/rules/security.md` § 5. Data storage

### AND-07 - Which storage for which data

Files of the app: app-specific storage; files to share: shared storage; key-value pairs: preferences; structured data: database.

- Source: https://developer.android.com/training/data-storage
- [vérif 2027-01-02]
- Rule: `@references/rules/security.md` § 5. Data storage

### AND-08 - Shared storage is scoped

An app that targets API level 29 or higher sees only its own external directory and the media it created; `WRITE_EXTERNAL_STORAGE` has no effect from target API level 30.

- Source: https://developer.android.com/training/data-storage#scoped-storage
- [vérif 2027-01-02]
- Rule: `@references/rules/security.md` § 5. Data storage

### AND-09 - Check a file from external storage

Its content can have been changed or corrupted: validate it before use.

- Source: https://developer.android.com/privacy-and-security/security-best-practices
- [vérif 2027-01-02]
- Rule: `@references/rules/security.md` § 1. Input validation

### AND-10 - Automatic backup includes the app data

Preferences, internal files and databases are backed up to the user's Google Drive by default, up to 25 MB. Set `android:allowBackup` explicitly.

- Source: https://developer.android.com/identity/data/autobackup#Files
- [vérif 2027-01-02]
- Rule: `@references/rules/security.md` § 5. Data storage

### AND-11 - Exclude files from the backup

Use `android:dataExtractionRules` for Android 12 and higher and `android:fullBackupContent` for Android 11 and lower; both are needed.

- Source: https://developer.android.com/identity/data/autobackup#IncludingFiles
- [vérif 2027-01-02]

### AND-12 - HTTPS only

From target API level 28, cleartext traffic is off by default; it can be allowed for one domain in the network security configuration, which should be avoided.

- Source: https://developer.android.com/privacy-and-security/security-config
- [vérif 2027-01-02]
- Rule: `@references/rules/security.md` § 4. Android permissions

### AND-13 - Certificates for debugging

Declare a test authority in `<debug-overrides>`: it is ignored in a release build. Never accept every certificate.

- Source: https://developer.android.com/privacy-and-security/security-config
- [vérif 2027-01-02]
- Rule: `@references/rules/security.md` § 4. Android permissions

### AND-14 - WebView restricted to an allowlist

Limit the navigation to sites under control, and enable a JavaScript interface only for content that is fully trusted.

- Source: https://developer.android.com/privacy-and-security/security-best-practices
- [vérif 2027-01-02]
- Rule: `@references/rules/security.md` § 6. WebView

### AND-15 - Keys in the Android Keystore

The key material never enters the process of the app and cannot be extracted from the device.

- Source: https://developer.android.com/privacy-and-security/keystore#ExtractionPrevention
- [vérif 2027-01-02]
- Rule: `@references/rules/security.md` § 3. Secrets
