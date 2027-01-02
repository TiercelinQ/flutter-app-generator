// Role: print the public outline of Dart files, without bodies, so the executor agent reads a whole file only when
//   the task modifies it.
// Inputs: <project-root> <file.dart> [<file> ...]
//   Lexical reader, no dependency: strings, comments and braces are recognized, the code is not compiled.
// Outputs: stdout = per file: "## <path>", then each public declaration with its line ("[L<n>]") and the first line
//   of its DartDoc: exports, classes, mixins, extensions, enums (names of the values), typedefs, functions, variables
//   and constants, with their constructors, methods, getters, setters and fields. An @riverpod class or function is
//   followed by the name of its generated provider. Left out: private names (leading "_"), bodies, imports, and the
//   overrides that say nothing of the public API (build of a widget, createState, initState, dispose,
//   didChangeDependencies, didUpdateWidget, debugFillProperties, toString, hashCode, operator ==).
// Exit codes: 0 every file read, 1 the structure of a file cannot be read (reported, the others are printed),
//   4 invalid argument, generated file (*.g.dart, *.freezed.dart) included.
// Command replaced: whole-file reads of existing Dart files by the flutter-executor and flutter-design-reviewer agents.
// Example: node .claude/scripts/outline.mjs C:\projects\my-app lib/data/repositories/record_repository.dart

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const [root, ...files] = process.argv.slice(2);
const accepted = (f) => /\.dart$/.test(f) && !/\.(g|freezed)\.dart$/.test(f) && existsSync(resolve(root, f));
if (!root || files.length === 0 || !files.every(accepted)) {
  console.error("Usage: outline.mjs <project-root> <file.dart> [<file> ...] (existing files, generated files excluded)");
  process.exit(4);
}

class Unreadable extends Error {
  constructor(message, index) {
    super(message);
    this.index = index;
  }
}

const flat = (s) =>
  s
    .replace(/\s+/g, " ")
    .replace(/([([{]) /g, "$1")
    .replace(/,? ([)\]}])/g, "$1")
    .replace(/,([)\]}])/g, "$1")
    .trim();
const OPEN = { "(": ")", "[": "]", "{": "}" };
const SKIPPED_OVERRIDES = new Set(["createState", "initState", "dispose", "didChangeDependencies", "didUpdateWidget", "debugFillProperties", "toString", "hashCode", "operator =="]);

// Two copies of the text, same length and same line breaks: "code" blanks comments and the content of strings (safe
// to match braces on, a string stays visible as a pair of quotes), "clean" blanks comments only (safe to print).
function mask(text) {
  const code = text.split("");
  const clean = text.split("");
  const blank = (arr, from, to) => {
    for (let k = from; k < to; k++) if (arr[k] !== "\n" && arr[k] !== "\r") arr[k] = " ";
  };

  // Reads the string whose first quote is at q; returns the index after it.
  function readString(q, raw) {
    const quote = text.startsWith(text[q].repeat(3), q) ? text[q].repeat(3) : text[q];
    let i = q + quote.length;
    while (i < text.length) {
      if (text.startsWith(quote, i)) return i + quote.length;
      if (quote.length === 1 && text[i] === "\n") break;
      if (!raw && text[i] === "\\") i += 2;
      else if (!raw && text[i] === "$" && text[i + 1] === "{") i = readCode(i + 2, true);
      else i++;
    }
    throw new Unreadable("unterminated string", q);
  }

  // Reads code from i; inside an interpolation, returns the index after its closing brace.
  function readCode(i, hole) {
    let depth = 0;
    while (i < text.length) {
      const c = text[i];
      if (c === "/" && text[i + 1] === "/") {
        const e = text.indexOf("\n", i) === -1 ? text.length : text.indexOf("\n", i);
        blank(code, i, e);
        blank(clean, i, e);
        i = e;
      } else if (c === "/" && text[i + 1] === "*") {
        let open = 1;
        let e = i + 2;
        while (e < text.length && open > 0) {
          if (text.startsWith("/*", e)) open++, (e += 2);
          else if (text.startsWith("*/", e)) open--, (e += 2);
          else e++;
        }
        if (open > 0) throw new Unreadable("unterminated comment", i);
        blank(code, i, e);
        blank(clean, i, e);
        i = e;
      } else if (c === "'" || c === '"') {
        const raw = text[i - 1] === "r" && !/[\w$]/.test(text[i - 2] ?? " ");
        const e = readString(i, raw);
        blank(code, i, e);
        code[i] = code[e - 1] = '"';
        i = e;
      } else {
        if (hole && c === "{") depth++;
        else if (hole && c === "}" && depth-- === 0) return i + 1;
        i++;
      }
    }
    if (hole) throw new Unreadable("unterminated interpolation", i - 1);
    return i;
  }

  let from = 0;
  if (text.startsWith("#!")) {
    from = text.indexOf("\n") === -1 ? text.length : text.indexOf("\n");
    blank(code, 0, from);
    blank(clean, 0, from);
  }
  readCode(from, false);
  return { code: code.join(""), clean: clean.join("") };
}

function outlineFile(path, shown) {
  const text = readFileSync(path, "utf8").replace(/^\uFEFF/, "");
  const out = [`## ${shown}`];
  const starts = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === "\n") starts.push(i + 1);
  const lineOf = (index) => {
    let low = 0;
    let high = starts.length - 1;
    while (low < high) {
      const mid = (low + high + 1) >> 1;
      if (starts[mid] <= index) low = mid;
      else high = mid - 1;
    }
    return low + 1;
  };
  const sourceLines = text.split("\n");

  try {
    const { code, clean } = mask(text);

    const matching = (open) => {
      const stack = [];
      for (let i = open; i < code.length; i++) {
        const c = code[i];
        if (OPEN[c]) stack.push(OPEN[c]);
        else if (c === ")" || c === "]" || c === "}") {
          if (stack.pop() !== c) throw new Unreadable(`unexpected "${c}"`, i);
          if (stack.length === 0) return i;
        }
      }
      throw new Unreadable(`"${code[open]}" never closed`, open);
    };
    // Index after the type arguments opened at i, or i + 1 when "<" is a comparison.
    const skipAngle = (i) => {
      const m = /^<[\w$\s,<>?.()[\]{}]*>(?=\s*[([{.])/.exec(code.slice(i, i + 400));
      if (!m) return i + 1;
      let depth = 0;
      for (let k = i; k < i + m[0].length; k++) {
        if (code[k] === "<") depth++;
        else if (code[k] === ">" && --depth === 0) return k + 1;
      }
      return i + 1;
    };
    const skipToSemicolon = (from, end) => {
      let i = from;
      while (i < end && code[i] !== ";") i = OPEN[code[i]] ? matching(i) + 1 : i + 1;
      if (i >= end) throw new Unreadable('";" not found', from);
      return i + 1;
    };
    // End of a constructor whose initializer list starts at from: ";" or the "}" of its body.
    const skipInitializers = (from, end) => {
      let i = from;
      while (i < end && code[i] !== ";") {
        if (code[i] === "{") {
          const before = code.slice(from, i).trimEnd();
          const literal = /(?:[=(,?:&|>]|\bconst)$/.test(before);
          const close = matching(i);
          if (!literal) return close + 1;
          i = close + 1;
        } else i = OPEN[code[i]] ? matching(i) + 1 : i + 1;
      }
      if (i >= end) throw new Unreadable('";" not found', from);
      return i + 1;
    };
    const doc = (...indexes) => {
      for (const index of indexes) {
        let n = lineOf(index) - 2;
        const found = [];
        while (n >= 0 && /^\s*\/\/\//.test(sourceLines[n])) found.unshift(sourceLines[n--]);
        const first = found.map((l) => flat(l.replace(/^\s*\/\/\/ ?/, ""))).find((l) => l);
        if (first) return `  // ${first}`;
      }
      return "";
    };

    // Reads the members found between from and end. owner: "file", "class" or "notifier" (@riverpod class).
    function readMembers(from, end, indent, owner) {
      let i = from;
      while (i < end) {
        if (/\s/.test(code[i]) || code[i] === ";") {
          i++;
          continue;
        }
        const first = i;
        const annotations = [];
        while (code[i] === "@") {
          const m = /^@[\w$]+(?:\.[\w$]+)*/.exec(code.slice(i, i + 200));
          if (!m) throw new Unreadable("unreadable annotation", i);
          let stop = i + m[0].length;
          if (code[stop] === "(") stop = matching(stop) + 1;
          annotations.push(flat(clean.slice(i, stop)));
          i = stop;
          while (i < end && /\s/.test(code[i])) i++;
        }
        const start = i;
        const emit = (src) => out.push(`${indent}${src}  [L${lineOf(start)}]${doc(first, start)}`);

        // Header: up to the body, the value, the initializer list or the end of the declaration.
        while (i < end && !";{:".includes(code[i])) {
          if (code[i] === "(" || code[i] === "[") i = matching(i) + 1;
          else if (code[i] === "=") {
            if (!/\boperator\s*[<>=[\]]*$/.test(code.slice(start, i))) break;
            i++;
          } else if (code[i] === "}" || code[i] === ")" || code[i] === "]") throw new Unreadable(`unexpected "${code[i]}"`, i);
          else i++;
        }
        if (i >= end) throw new Unreadable("declaration without an end", start);
        const header = flat(clean.slice(start, i));
        const bare = flat(code.slice(start, i));
        const terminator = code[i] === "=" && code[i + 1] === ">" ? "=>" : code[i];
        const riverpod = annotations.find((a) => /^@(?:riverpod$|Riverpod\()/.test(a));
        const provider = (name) => {
          const named = /\bname:\s*['"](\w+)['"]/.exec(riverpod)?.[1];
          return ` -> ${named ?? `${name.charAt(0).toLowerCase()}${name.slice(1)}Provider`}`;
        };

        if (owner === "file") {
          if (/^(?:import|part|library)\b/.test(bare)) {
            i = skipToSemicolon(i, end);
            continue;
          }
          if (/^export\b/.test(bare)) {
            i = skipToSemicolon(i, end);
            emit(`${header};`);
            continue;
          }
          const type = /^(?:(?:abstract|base|interface|final|sealed|mixin)\s+)*(class|mixin|enum|extension(?:\s+type(?:\s+const)?(?=\s+\w+\s*[<(.]))?|typedef)\b\s*([\w$]*)/.exec(bare);
          if (type) {
            const [, kind, word] = type;
            const name = kind === "extension" && word === "on" ? "" : word;
            const hidden = name === "" || name.startsWith("_");
            if (terminator !== "{") {
              const close = skipToSemicolon(i, end);
              if (!hidden) emit(`${flat(clean.slice(start, close - 1))};`);
              i = close;
              continue;
            }
            const close = matching(i);
            if (!hidden) {
              let body = i + 1;
              const note = riverpod ? provider(name.replace(/Notifier$/, "")) : "";
              if (kind === "enum") {
                const values = [];
                let k = body;
                let at = k;
                for (; ; k++) {
                  if (k === close || code[k] === "," || code[k] === ";") {
                    const value = code.slice(at, k).replace(/@[\w$.]+(?:\([^)]*\))?/g, " ").trim();
                    if (value) values.push(/^[\w$]+/.exec(value)[0]);
                    at = k + 1;
                    if (k === close || code[k] === ";") break;
                  } else if (OPEN[code[k]]) k = matching(k);
                }
                body = Math.min(k + 1, close);
                emit(`${header} { ${values.join(", ")} }`);
                readMembers(body, close, `${indent}  `, "class");
              } else {
                emit(`${riverpod ? `${riverpod} ` : ""}${header}${note} {`);
                readMembers(body, close, `${indent}  `, riverpod ? "notifier" : "class");
                out.push(`${indent}}`);
              }
            }
            i = close + 1;
            continue;
          }
        }

        // End of the member, whatever it is.
        if (terminator === "{") i = matching(i) + 1;
        else if (terminator === ":") i = skipInitializers(i + 1, end);
        else i = skipToSemicolon(i, end);

        const signature = bare.replace(/\s*\b(?:async|sync)\b\*?$/, "");
        const shownHeader = header.replace(/\s*\b(?:async|sync)\b\*?$/, "");
        const isMethod = /\)$/.test(signature);
        if (isMethod || /\bget\s+[\w$]+$/.test(signature)) {
          let name;
          if (isMethod) {
            let depth = 0;
            let k = signature.length - 1;
            for (; k >= 0; k--) {
              if (")]}".includes(signature[k])) depth++;
              else if ("([{".includes(signature[k]) && --depth === 0) break;
            }
            let before = signature.slice(0, k).trimEnd();
            const operator = /\boperator\s*(\S+)$/.exec(before);
            if (operator) name = `operator ${operator[1]}`;
            else {
              if (before.endsWith(">")) {
                let angle = 0;
                let a = before.length - 1;
                for (; a >= 0; a--) {
                  if (before[a] === ">") angle++;
                  else if (before[a] === "<" && --angle === 0) break;
                }
                before = before.slice(0, a).trimEnd();
              }
              name = /[\w$.]+$/.exec(before)?.[0];
            }
            if (!name) throw new Unreadable("unreadable declaration", start);
          } else name = /([\w$]+)$/.exec(signature)[1];
          if (name.split(".").some((part) => part.startsWith("_"))) continue;
          if (SKIPPED_OVERRIDES.has(name) && annotations.includes("@override")) continue;
          if (name === "build" && owner !== "notifier" && /\bBuildContext\b/.test(signature)) continue;
          emit(`${riverpod ? `${riverpod} ` : ""}${shownHeader}${riverpod ? provider(name) : ""};`);
          continue;
        }

        // Variables: one declaration may hold several names, each with or without a value.
        const names = [];
        for (let k = start; k < i; k++) {
          const from = k;
          let angle = 0;
          while (k < i - 1 && code[k] !== "=" && (code[k] !== "," || angle > 0)) {
            if (code[k] === "<") angle++;
            else if (code[k] === ">") angle--;
            k = OPEN[code[k]] ? matching(k) + 1 : k + 1;
          }
          const head = flat(clean.slice(from, k));
          let value = "";
          if (code[k] === "=") {
            const at = k + 1;
            while (k < i - 1 && code[k] !== ",") k = OPEN[code[k]] ? matching(k) + 1 : code[k] === "<" ? skipAngle(k) : k + 1;
            const raw = clean.slice(at, k).trim();
            value = raw.includes("\n") ? flat(raw) : raw;
          }
          names.push({ head, value });
        }
        const lead = /^(.*?)([\w$]+)$/.exec(names[0].head);
        if (!lead) throw new Unreadable("unreadable declaration", start);
        names[0].head = lead[2];
        const typed = lead[1].replace(/\b(?:static|const|final|late|var|external|covariant|abstract)\b/g, "").trim() !== "";
        const constant = /\bconst\b/.test(lead[1]);
        const visible = names.filter((n) => !n.head.startsWith("_"));
        if (visible.length === 0) continue;
        const show = ({ head, value }) => {
          if (!value) return head;
          return (constant || !typed) && value.length <= 100 ? `${head} = ${value}` : `${head} = ...`;
        };
        emit(`${lead[1]}${visible.map(show).join(", ")};`);
      }
    }

    readMembers(0, code.length, "", "file");
    return { out, failed: false };
  } catch (error) {
    if (!(error instanceof Unreadable)) throw error;
    return { out: [out[0], `unreadable: line ${lineOf(error.index)}: ${error.message}: read the file whole`], failed: true };
  }
}

let failed = 0;
for (const f of files) {
  const result = outlineFile(resolve(root, f), f);
  if (result.failed) failed++;
  console.log(`${result.out.join("\n")}\n`);
}
process.exit(failed ? 1 : 0);
