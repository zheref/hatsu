#!/usr/bin/env node
// spec_family_agree.mts — HR-16's refusal, runnable: does each member's families[] equal the spec
// repository's? dowsing-chain § 1 reads the spec repository's copy as the truth and refuses a member whose
// copy differs; this names the member and every place it differs (zheref/hatsu#446, AC-2). Read-only: it
// reads the files it is given and writes nothing. Lane spec-family-guard runs it over the fixtures, green
// and red; a live capture runs it over each copy read from its repository's default branch.
//
//   node scripts/spec_family_agree.mts --spec <repos.json> --member <label>=<repos.json> [--member ...]
//
// <label> names the member in the output (a product code, or "member-A"): [A-Za-z0-9._-]+, unique.
// Every value printed is JSON-encoded, so a control character in a file cannot reach the terminal raw.
// exit 0 every member agrees · 1 a member differs (refused: missing-configuration) · 2 usage or an input
// that cannot be read (no file, not JSON, or a spec copy with no families array)
import { readFileSync } from 'node:fs';

const LABEL = /^[A-Za-z0-9._-]+$/;
const ABSENT = Symbol('absent');
const MAX_VALUE = 120;

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
export type Difference = { path: string; spec: Json | typeof ABSENT; member: Json | typeof ABSENT };

const isObject = (v: unknown): v is { [key: string]: Json } => typeof v === 'object' && v !== null && !Array.isArray(v);

// Every leaf where the two values part, in a stable order: array items by index, object keys sorted.
// Key order is not a difference; a missing key or item is, shown as (absent) on its side.
export function differences(spec: Json | typeof ABSENT, member: Json | typeof ABSENT, path = 'families'): Difference[] {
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
      differences(Object.hasOwn(spec, k) ? spec[k] : ABSENT, Object.hasOwn(member, k) ? member[k] : ABSENT, `${path}.${k}`));
  }
  return spec !== ABSENT && member !== ABSENT && JSON.stringify(spec) === JSON.stringify(member) ? [] : [{ path, spec, member }];
}

const shown = (v: Json | typeof ABSENT): string => {
  if (v === ABSENT) return '(absent)';
  const text = JSON.stringify(v);
  return text.length > MAX_VALUE ? `${text.slice(0, MAX_VALUE)}…` : text;
};

function families(path: string): { value: Json | typeof ABSENT } | { error: string } {
  let parsed: unknown;
  try { parsed = JSON.parse(readFileSync(path, 'utf8')); } catch (error) {
    return { error: `${JSON.stringify(path)} could not be read as JSON: ${(error as Error).message.split('\n')[0]}` };
  }
  if (!isObject(parsed)) return { error: `${JSON.stringify(path)} is not a JSON object` };
  return { value: Object.hasOwn(parsed, 'families') ? parsed.families : ABSENT };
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
      if (!LABEL.test(label) || !path) return usage(`--member takes <label>=<repos.json>, the label [A-Za-z0-9._-]+, read ${JSON.stringify(value)}`);
      if (members.some((m) => m.label === label)) return usage(`member label ${label} given twice`);
      members.push({ label, path }); i++; continue;
    }
    return usage(`unknown argument ${JSON.stringify(flag)}`);
  }
  if (!specPath) return usage('--spec is required');
  if (members.length === 0) return usage('at least one --member is required');

  const spec = families(specPath);
  if ('error' in spec) return usage(spec.error);
  if (!Array.isArray(spec.value)) return usage(`the spec repository's copy ${JSON.stringify(specPath)} declares no families array: it is the truth, so there is nothing to compare against`);

  let refused = 0;
  for (const { label, path } of members) {
    const member = families(path);
    if ('error' in member) return usage(member.error);
    const found = differences(spec.value, member.value);
    if (found.length === 0) { console.log(`ok       ${label}: families[] equals the spec repository's`); continue; }
    refused++;
    console.log(`refused  ${label}: families[] differs from the spec repository's in ${found.length} place(s)`);
    for (const d of found) console.log(`         ${d.path}: spec ${shown(d.spec)} · member ${shown(d.member)}`);
  }
  if (refused) {
    console.log(`spec-family-agree: refused -- ${refused} of ${members.length} member(s) differ from the spec repository's families[] (missing-configuration, HR-16: a declaration PR at G2)`);
    return 1;
  }
  console.log(`spec-family-agree: ${members.length} member(s) agree with the spec repository's families[]`);
  return 0;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop() ?? '')) process.exitCode = main(process.argv.slice(2));
