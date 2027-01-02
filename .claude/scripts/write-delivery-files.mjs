// Role: write the Phase 5 delivery settings into a generated Flutter app, from the templates of
//   .claude/templates/delivery/: <root>/.claude/settings.json, plus <root>/tool/stop_analyze.dart with --stop-guard.
// Inputs: <root> [--stop-guard]
//   --stop-guard  copies stop_analyze.dart and points the Stop hook at it (analyze only when a .dart file changed).
// Outputs: stdout = one "written <path>" line per file. Existing files are overwritten (Phase 5 replayed).
// Exit codes: 0 files written, 4 invalid argument, missing root or missing template.
// Command replaced: /flutter-p5-development, delivery files, ".claude/settings.json" deliverable.
// Example: node .claude/scripts/write-delivery-files.mjs C:\projects\my-app --stop-guard

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const KNOWN = new Set(["--stop-guard"]);
const args = process.argv.slice(2);
const root = args.find((a) => !a.startsWith("--"));
const flags = args.filter((a) => a.startsWith("--"));
const unknown = flags.filter((f) => !KNOWN.has(f));
if (!root || !existsSync(root) || unknown.length > 0 || args.filter((a) => !a.startsWith("--")).length !== 1) {
  if (unknown.length > 0) console.error(`Unknown option: ${unknown.join(" ")}`);
  console.error("Usage: write-delivery-files.mjs <root> [--stop-guard]");
  process.exit(4);
}

const templates = join(dirname(fileURLToPath(import.meta.url)), "..", "templates", "delivery");
const settingsTemplate = join(templates, "settings.delivered.json");
const guardTemplate = join(templates, "stop_analyze.dart");
for (const t of [settingsTemplate, guardTemplate]) {
  if (!existsSync(t)) {
    console.error(`Template not found: ${t}`);
    process.exit(4);
  }
}

const settings = JSON.parse(readFileSync(settingsTemplate, "utf8"));
if (flags.includes("--stop-guard")) {
  settings.hooks.Stop[0].hooks[0].command = "dart run tool/stop_analyze.dart";
  const guardPath = join(root, "tool", "stop_analyze.dart");
  mkdirSync(dirname(guardPath), { recursive: true });
  copyFileSync(guardTemplate, guardPath);
  console.log(`written ${guardPath}`);
}

const settingsPath = join(root, ".claude", "settings.json");
mkdirSync(dirname(settingsPath), { recursive: true });
writeFileSync(settingsPath, `${JSON.stringify(settings, null, 2)}\n`, "utf8");
console.log(`written ${settingsPath}`);
