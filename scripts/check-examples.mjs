#!/usr/bin/env node
/**
 * check-examples.mjs — verify the canonical LML examples and the docs'
 * code fences.
 *
 * Checks:
 *   1. Every canonical LML example (examples/**\/*.lml, package.primmel)
 *      starts with `lml "1.0"`, has balanced strings/braces/brackets,
 *      declares `require "primmel/1.0"` and the primmel namespace when
 *      it uses `primmel::`, and carries no legacy `.prl` top-level
 *      keyword.
 *   2. The profile manifest carries name/version/namespace/uri/
 *      evaluator/constructs.
 *   3. The migration example pair exists: a legacy `.prl` input and a
 *      canonical `.lml` target.
 *   4. The Selagraph interop example imports the Primmel profile with
 *      `use primmel from`, uses `primmel.` type values and projects
 *      the document.
 *   5. Docs markdown carries no `prl` fence and every `lml` fence is
 *      balanced and free of legacy top-level keywords.
 */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const EXAMPLES = join(ROOT, 'examples');
const DOCS = join(ROOT, 'docs');

const failures = [];
const notes = [];

function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) yield* walk(full);
    else yield full;
  }
}

/** Strip comments and string literals, returning code with newlines kept. */
function sanitize(text) {
  let out = '';
  let i = 0;
  let state = 'code'; // code | line | block | dq | sq
  while (i < text.length) {
    const c = text[i];
    const n = text[i + 1];
    if (state === 'code') {
      if (c === '/' && n === '/') { state = 'line'; i += 2; out += '  '; continue; }
      if (c === '/' && n === '*') { state = 'block'; i += 2; out += '  '; continue; }
      if (c === '"') { state = 'dq'; out += ' '; i++; continue; }
      if (c === "'") { state = 'sq'; out += ' '; i++; continue; }
      out += c; i++; continue;
    }
    if (state === 'line') {
      if (c === '\n') { state = 'code'; out += '\n'; } else out += ' ';
      i++; continue;
    }
    if (state === 'block') {
      if (c === '*' && n === '/') { state = 'code'; i += 2; out += '  '; continue; }
      out += c === '\n' ? '\n' : ' ';
      i++; continue;
    }
    const quote = state === 'dq' ? '"' : "'";
    if (c === '\\') {
      out += ' ';
      i++;
      if (i < text.length) { out += text[i] === '\n' ? '\n' : ' '; i++; }
      continue;
    }
    if (c === quote) { state = 'code'; out += ' '; i++; continue; }
    out += c === '\n' ? '\n' : ' ';
    i++;
  }
  return out;
}

function checkBalance(label, text) {
  const code = sanitize(text);
  const stack = [];
  const pairs = { '{': '}', '[': ']', '(': ')' };
  const closes = new Set(['}', ']', ')']);
  let line = 1;
  for (const c of code) {
    if (c === '\n') { line++; continue; }
    if (pairs[c]) stack.push({ c, line });
    else if (closes.has(c)) {
      const top = stack.pop();
      if (!top || pairs[top.c] !== c) {
        failures.push(`${label}:${line}: unmatched '${c}'`);
        return false;
      }
    }
  }
  if (stack.length) {
    const top = stack[stack.length - 1];
    failures.push(`${label}:${top.line}: unclosed '${top.c}'`);
    return false;
  }
  return true;
}

/** Legacy .prl top-level keywords and forms that must not appear in canonical LML. */
const LEGACY_LINE = [
  /^subject\s+[A-Za-z_]/,
  /^requirement\s+\//,
  /^conformance_test\s+/,
  /^process\s+[A-Za-z_]/,
  /^package\s*\{/,
  /^map_profile\s+/,
  /^view_profile\s+/,
  /^data_class\s+/,
  /^registry\s+[A-Za-z_]/,
  /^variable\s+[A-Za-z_]/,
  /^table\s+[A-Za-z_]/,
  /^profile\s+[A-Za-z_]/,
  /^check\s+[A-Za-z_]/,
  /^allowlist_entry\s*\{/,
  /^projection\s+[A-Za-z_]/,
  /^document\s+[A-Za-z_]/,
  /^reconstruct\s+/,
  /^discrepancy_record\s+/,
  /^endpoint\s+[A-Za-z_]/,
  /^serve\s+/,
  /^monitor\s+[A-Za-z_]/,
  /^derive\s+[A-Za-z_]/,
  /^inv\s+[A-Za-z_]/,
  /^ref\s+[A-Za-z_][A-Za-z0-9_-]*\s+"/,
  /^text\s+\//,
  /^root\s+[A-Za-z_]/,
  /^metadata\s*\{/,
  /^role\s+[A-Za-z_]/,
  /^provision\s+[A-Za-z_]/,
  /^canvas\s+[A-Za-z_]/,
  /^subprocess\s+[A-Za-z_]/,
  /^instance\s+[A-Za-z_][A-Za-z0-9_-]*\s+of\s+/,
];

function legacyLines(label, text) {
  let inBlock = false;
  text.split('\n').forEach((raw, i) => {
    const t = raw.trim();
    if (inBlock) {
      if (t.includes('*/')) inBlock = false;
      return;
    }
    if (t.startsWith('/*')) {
      if (!t.includes('*/')) inBlock = true;
      return;
    }
    if (t.startsWith('//') || t.startsWith('*')) return;
    for (const re of LEGACY_LINE) {
      if (re.test(t)) {
        failures.push(`${label}:${i + 1}: legacy .prl syntax in canonical LML: ${t.slice(0, 80)}`);
        break;
      }
    }
  });
}

function checkCanonicalLml(label, text) {
  checkBalance(label, text);
  const first = text.split('\n').find((l) => {
    const t = l.trim();
    return t !== '' && !t.startsWith('//') && !t.startsWith('/*');
  });
  if (!first || !/^lml\s+"1\.0"\s*$/.test(first.trim())) {
    failures.push(`${label}: missing or malformed \`lml "1.0"\` prologue`);
  }
  if (text.includes('primmel::')) {
    if (!/^\s*require\s+"primmel\/1\.0"\s*$/m.test(text)) {
      failures.push(`${label}: uses primmel:: without \`require "primmel/1.0"\``);
    }
    if (!/namespace\s+primmel\s*\{[\s\S]*?uri\s+"urn:primmel:vocab:"[\s\S]*?prefix\s+"primmel"[\s\S]*?\}/.test(text)) {
      failures.push(`${label}: uses primmel:: without the primmel namespace binding`);
    }
  }
  legacyLines(label, text);
}

function checkProfileManifest(label, text) {
  for (const attr of ['name', 'version', 'namespace', 'uri', 'evaluator', 'constructs']) {
    if (!new RegExp(`^\\s*${attr}\\s*=`, 'm').test(text)) {
      failures.push(`${label}: profile manifest missing \`${attr}\``);
    }
  }
  if (!/instance\s+"[^"]+"\s+primmel::Profile\s*\{/.test(text)) {
    failures.push(`${label}: profile manifest is not an instance of primmel::Profile`);
  }
}

// ── 1. the canonical example files ──────────────────────────────────
let canonicalCount = 0;
for (const file of walk(EXAMPLES)) {
  const rel = relative(ROOT, file);
  const base = basename(file);
  if (base.endsWith('.lml') || base === 'package.primmel') {
    if (rel.startsWith('examples/migration/legacy-model.lml') || rel.startsWith('examples/selagraph-interop/model/load-cell.lml') || rel === 'examples/canonical-lml/model/load-cell.lml') {
      // still canonical
    }
    const text = readFileSync(file, 'utf8');
    checkCanonicalLml(rel, text);
    canonicalCount++;
    if (rel === 'examples/canonical-lml/profile.lml') checkProfileManifest(rel, readFileSync(file, 'utf8'));
  }
}

// ── 2. the migration pair ───────────────────────────────────────────
if (!existsSync(join(EXAMPLES, 'migration/legacy-model.prl'))) {
  failures.push('examples/migration/legacy-model.prl: missing legacy migration input');
}
if (!existsSync(join(EXAMPLES, 'migration/legacy-model.lml'))) {
  failures.push('examples/migration/legacy-model.lml: missing canonical migration target');
}

// ── 3. the Selagraph interop example ────────────────────────────────
const selFile = join(EXAMPLES, 'selagraph-interop/document.sel');
if (!existsSync(selFile)) {
  failures.push('examples/selagraph-interop/document.sel: missing');
} else {
  const sel = readFileSync(selFile, 'utf8');
  if (!/^use\s+primmel\s+from\s+"[^"]+\.lml"/m.test(sel)) {
    failures.push('examples/selagraph-interop/document.sel: missing `use primmel from "....lml"`');
  }
  if (!/type:\s*primmel\./.test(sel)) {
    failures.push('examples/selagraph-interop/document.sel: no primmel.* typed nodes');
  }
  if (!/project\(document,\s*target:/.test(sel)) {
    failures.push('examples/selagraph-interop/document.sel: no project(document, target: ...) call');
  }
  notes.push('selagraph-interop: import + typed nodes + projection present');
}

// ── 4. the docs fences ──────────────────────────────────────────────
let docCount = 0;
let lmlFenceCount = 0;
for (const file of walk(DOCS)) {
  if (!file.endsWith('.md')) continue;
  docCount++;
  const rel = relative(ROOT, file);
  const lines = readFileSync(file, 'utf8').split('\n');
  let fence = null;
  let startLine = 0;
  let buf = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const m = /^(\s*)```(.*)$/.exec(line);
    if (m) {
      if (fence === null) {
        fence = (m[2] || '').trim();
        startLine = i + 1;
        buf = [];
      } else {
        const lang = fence;
        const block = buf.join('\n');
        if (lang === 'prl') {
          failures.push(`${rel}:${startLine}: legacy \`prl\` code fence (convert to canonical \`lml\` or a \`text\` legacy listing)`);
        } else if (lang === 'lml') {
          lmlFenceCount++;
          checkBalance(`${rel}:${startLine}`, block);
          legacyLines(`${rel}:${startLine}`, block);
          const first = block.split('\n').find((l) => l.trim() !== '' && !l.trim().startsWith('//'));
          if (first && /^lml\s+/.test(first.trim()) && !/^\s*require\s+"primmel\/1\.0"/m.test(block)) {
            failures.push(`${rel}:${startLine}: full LML example without \`require "primmel/1.0"\``);
          }
        }
        fence = null;
        buf = [];
      }
    } else if (fence !== null) {
      buf.push(line);
    }
  }
  if (fence !== null) failures.push(`${rel}:${startLine}: unclosed code fence`);
}

if (failures.length > 0) {
  console.error(`check-examples: FAILED (${failures.length})`);
  for (const f of failures) console.error('  ' + f);
  process.exit(1);
}
console.log(`check-examples: OK (${canonicalCount} canonical LML files, ${docCount} docs, ${lmlFenceCount} lml fences)`);
for (const n of notes) console.log('  ' + n);
