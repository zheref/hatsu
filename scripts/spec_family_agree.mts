#!/usr/bin/env node
// spec_family_agree.mts — HR-16's refusal, runnable: does each member's families[] equal the spec
// repository's? dowsing-chain § 1 reads the spec repository's copy as the truth and refuses a member whose
// copy differs; this names the member and every place it differs (zheref/hatsu#446, AC-2). Read-only: it
// reads the files it is given and writes nothing. Interim: no nen verb compares two registries, so the
// comparison is owed to nen (unfiled; docs/PROCESS.md § Residue and owned dependencies). Lane
// spec-family-agree-guard runs its fixture; lane spec-family-guard runs it over the spec-family fixtures.
//
//   node "$hatsu_root/scripts/spec_family_agree.mts" --spec <repos.json> --member <label>=<repos.json> [--member ...]
//
// <label> names the member in the output (a product code, or "member-A"): [A-Za-z0-9._-]+, unique.
// "Differs" (docs/config/spec-repo.md, the paragraph The family agreement): object key order never counts; array order
// does (members[] is compared item by item); a key or item on one side only is a difference, shown as
// (absent). Every path segment and value printed is JSON-encoded and then every character outside printable
// ASCII is written as a \uXXXX escape, so no control, C1, bidi or other non-ASCII character reaches the
// terminal raw, and two spellings that render alike (NFC and NFD) print differently. A file's content never
// reaches stderr: an unreadable or invalid file is named by its path alone.
// exit 0 every member agrees · 1 a member differs (refused: missing-configuration) · 2 usage, or an input
// that cannot be read (no file, not a regular file, over MAX_BYTES, not JSON, nested past MAX_DEPTH, or a
// spec copy with no families array), or this module could not be resolved as the entry point
import { readFileSync, realpathSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const LABEL = /^[A-Za-z0-9._-]+$/;
const IDENTIFIER = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
const ABSENT = Symbol('absent');
const MAX_VALUE = 120;
export const MAX_BYTES = 1024 * 1024;
export const MAX_DEPTH = 64;

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
export type Difference = { path: string; spec: Json | typeof ABSENT; member: Json | typeof ABSENT };

class InputError extends Error {}

// A number is kept as its source text (JSON.rawJSON), so 12345678901234567890 and ...891 differ and print as
// written: the schema types families[]' declared keys as strings, but an undeclared key may hold a number.
const RAW = JSON as unknown as { rawJSON(text: string): object; isRawJSON(v: unknown): boolean };
const keepNumberText = (_key: string, value: unknown, context?: { source?: string }): unknown =>
  typeof value === 'number' && context?.source !== undefined ? RAW.rawJSON(context.source) : value;

const isObject = (v: unknown): v is { [key: string]: Json } =>
  typeof v === 'object' && v !== null && !Array.isArray(v) && !RAW.isRawJSON(v);

// Every character outside printable ASCII as a \uXXXX escape (applied to JSON text, whose C0 is escaped already).
const ascii = (json: string): string => json.replace(/[^\x20-\x7e]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
// A caller string (a path, a key, an argument) as inert text: JSON-encoded without its quotes, then ascii.
export const inert = (text: string): string => ascii(JSON.stringify(text).slice(1, -1));

const segment = (key: string): string => (IDENTIFIER.test(key) ? `.${key}` : `["${inert(key)}"]`);

// Every leaf where the two values part, in a stable order: array items by index, object keys sorted.
// Key order is not a difference; array order is; a missing key or item is, shown as (absent) on its side.
export function differences(spec: Json | typeof ABSENT, member: Json | typeof ABSENT, path = 'families'): Difference[] {
  // Inputs reach here bounded by families()'s depth check, so the recursion is at most MAX_DEPTH deep.
  if (Array.isArray(spec) && Array.isArray(member)) {
    const out: Difference[] = [];
    for (let i = 0; i < Math.max(spec.length, member.length); i++) {
      out.push(...differences(i < spec.length ? spec[i] : ABSENT, i < member.length ? member[i] : ABSENT, `${path}[${i}]`));
    }
    return out;
  }
  if (isObject(spec) && isObject(member)) {
    const keys = [...new Set([...Object.keys(spec), ...Object.keys(member)])].sort();
    return keys.flatMap((k) =>
      differences(Object.hasOwn(spec, k) ? spec[k] : ABSENT, Object.hasOwn(member, k) ? member[k] : ABSENT, `${path}${segment(k)}`));
  }
  return spec !== ABSENT && member !== ABSENT && JSON.stringify(spec) === JSON.stringify(member) ? [] : [{ path, spec, member }];
}

const shown = (v: Json | typeof ABSENT): string => {
  if (v === ABSENT) return '(absent)';
  const text = ascii(JSON.stringify(v));
  return text.length > MAX_VALUE ? `${text.slice(0, MAX_VALUE)}…` : text;
};

function families(path: string): Json | typeof ABSENT {
  const named = `"${inert(path)}"`;
  let parsed: unknown;
  try {
    const info = statSync(path);
    if (!info.isFile()) throw new InputError(`${named} is not a regular file`);
    if (info.size > MAX_BYTES) throw new InputError(`${named} is larger than ${MAX_BYTES} bytes`);
    parsed = JSON.parse(readFileSync(path, 'utf8'), keepNumberText as Parameters<typeof JSON.parse>[1]);
  } catch (error) {
    if (error instanceof InputError) throw error;
    throw new InputError(error instanceof SyntaxError ? `${named} is not valid JSON`
      : error instanceof RangeError ? `${named} is nested too deeply to read` : `${named} could not be read`);
  }
  if (!isObject(parsed)) throw new InputError(`${named} is not a JSON object`);
  if (!Object.hasOwn(parsed, 'families')) return ABSENT;
  // Each input's own depth, before any comparison: a deep subtree whose counterpart is absent or of
  // another type is never walked by differences(), and must still be the wiring fault, not a refusal.
  const stack: Array<[unknown, number]> = [[parsed.families, 0]];
  while (stack.length) {
    const [value, depth] = stack.pop()!;
    if (typeof value !== 'object' || value === null || RAW.isRawJSON(value)) continue;
    if (depth >= MAX_DEPTH) throw new InputError(`${named}: families[] is nested deeper than ${MAX_DEPTH} levels`);
    for (const child of Object.values(value as object)) stack.push([child, depth + 1]);
  }
  return parsed.families;
}

function usage(why: string): number {
  console.error(`spec-family-agree: ${why}`);
  console.error('usage: spec_family_agree.mts --spec <repos.json> --member <label>=<repos.json> [--member <label>=<repos.json> ...]');
  return 2;
}

export function main(argv: string[]): number {
  let specPath = '';
  const members: { label: string; path: string }[] = [];
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i], value = argv[i + 1];
    if ((flag === '--spec' || flag === '--member') && (value === undefined || value.startsWith('--'))) return usage(`${flag} needs a value`);
    if (flag === '--spec') { if (specPath) return usage('--spec given twice'); specPath = value; i++; continue; }
    if (flag === '--member') {
      const eq = value.indexOf('=');
      const label = eq > 0 ? value.slice(0, eq) : '', path = eq > 0 ? value.slice(eq + 1) : '';
      if (!LABEL.test(label) || !path) return usage(`--member takes <label>=<repos.json>, the label [A-Za-z0-9._-]+, read "${inert(value)}"`);
      if (members.some((m) => m.label === label)) return usage(`member label ${label} given twice`);
      members.push({ label, path }); i++; continue;
    }
    return usage(`unknown argument "${inert(flag)}"`);
  }
  if (!specPath) return usage('--spec is required');
  if (members.length === 0) return usage('at least one --member is required');

  try {
    const spec = families(specPath);
    if (!Array.isArray(spec)) return usage(`the spec repository's copy "${inert(specPath)}" declares no families array: it is the truth, so there is nothing to compare against`);
    // Every input is read and compared before anything is printed, so a wiring fault never follows a partial verdict.
    const found = members.map(({ label, path }) => ({ label, found: differences(spec, families(path)) }));
    let refused = 0;
    for (const { label, found: diffs } of found) {
      if (diffs.length === 0) { console.log(`ok       ${label}: families[] equals the spec repository's`); continue; }
      refused++;
      console.log(`refused  ${label}: families[] differs from the spec repository's in ${diffs.length} place(s)`);
      for (const d of diffs) console.log(`         ${d.path}: spec ${shown(d.spec)} · member ${shown(d.member)}`);
    }
    if (refused) {
      console.log(`spec-family-agree: refused -- ${refused} of ${members.length} member(s) differ from the spec repository's families[] (missing-configuration, HR-16: a declaration PR at G2)`);
      return 1;
    }
    console.log(`spec-family-agree: ${members.length} member(s) agree with the spec repository's families[]`);
    return 0;
  } catch (error) {
    if (error instanceof InputError) return usage(error.message);
    return usage(`unexpected failure: ${error instanceof Error ? error.name : 'non-error thrown'}`);
  }
}

// argv keeps the installed alias spelling; module URLs resolve to the real file.
let invoked = false;
try {
  invoked = process.argv[1] !== undefined && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  if (!invoked && import.meta.main === true) throw new Error('entry mismatch');
} catch {
  if (import.meta.main === true) {
    console.error('spec-family-agree: cannot resolve CLI entry to this module');
    process.exitCode = 2;
  }
}
if (invoked) process.exitCode = main(process.argv.slice(2));
