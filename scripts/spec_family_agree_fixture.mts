#!/usr/bin/env node
// Hermetic fixture for scripts/spec_family_agree.mts (lane spec-family-agree-guard, zheref/hatsu#446):
// agreement is exit 0; a differing member is exit 1 naming the member, the path and both values; every
// wiring fault is exit 2, never a refusal and never a silent pass — an unreadable, non-regular, oversized,
// invalid or too-deep member, a bad or duplicate label, a spec copy with no families[], an unknown argument,
// the CLI reached through a symlink of another name, and an entry point that resolves elsewhere. Every
// printed key and value is inert: no control, C1, bidi or non-ASCII character reaches the output raw, and no
// file content reaches stderr. Offline.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = join(resolve(dirname(fileURLToPath(import.meta.url))), 'spec_family_agree.mts');
const dir = mkdtempSync(join(tmpdir(), 'hatsu-spec-family-agree-'));
const run = (...args: string[]) => spawnSync('node', [SCRIPT, ...args], { encoding: 'utf8' });
const file = (name: string, content: unknown) => {
  const path = join(dir, name);
  writeFileSync(path, typeof content === 'string' ? content : JSON.stringify(content));
  return path;
};
const family = (platform = 'ios') => [{ name: 'fixture-family', spec: { repo: 'fixture-owner/fixture-spec', role: 'spec', gate: 'G2' },
  members: [{ code: 'FI', platform }, { code: 'FW', platform: 'web' }] }];
// Any control (newline aside) or non-ASCII character, once the script's own separators (· and …) are removed.
const RAW = /[\u0000-\u0009\u000b-\u001f\u007f-\uffff]/;
const inertOut = (s: string, label: string) =>
  assert.ok(!RAW.test(s.replace(/[\u00b7\u2026]/g, '')), `${label}: a raw non-ASCII or control character reached the output`);
const wiring = (label: string, r: ReturnType<typeof run>, pattern?: RegExp) => {
  assert.equal(r.status, 2, `${label}: expected exit 2, read ${r.status}: ${r.stdout}${r.stderr}`);
  assert.equal(r.stdout, '', `${label}: a wiring fault prints no verdict`);
  if (pattern) assert.match(r.stderr, pattern, label);
  inertOut(r.stderr, label);
};

try {
  const spec = file('spec.json', { consumers: [], families: family() });
  const same = file('same.json', { product_codes: { FI: 'fixture-owner/fixture-ios' }, families: family() });
  const reordered = file('reordered.json', { families: family().map((f) => Object.fromEntries(Object.entries(f).reverse())) });
  const drifted = file('drifted.json', { families: family('watch') });
  const swapped = file('swapped.json', { families: [{ ...family()[0], members: [...family()[0].members].reverse() }] });
  const undeclared = file('undeclared.json', { consumers: [] });

  // Green: equal, and equal with key order changed.
  const green = run('--spec', spec, '--member', `FI=${same}`, '--member', `FW=${reordered}`);
  assert.equal(green.status, 0, green.stderr);
  assert.match(green.stdout, /^ok {7}FI: families\[\] equals the spec repository's$/m);
  assert.match(green.stdout, /^spec-family-agree: 2 member\(s\) agree/m);

  // Red: the member and the difference named, both values; a green member beside it still reads ok.
  const red = run('--spec', spec, '--member', `FI=${same}`, '--member', `FW=${drifted}`);
  assert.equal(red.status, 1, red.stderr);
  assert.match(red.stdout, /^ok {7}FI: /m);
  assert.match(red.stdout, /^refused  FW: families\[\] differs from the spec repository's in 1 place\(s\)$/m);
  assert.ok(red.stdout.includes('families[0].members[0].platform: spec "ios" · member "watch"'), red.stdout);
  assert.match(red.stdout, /refused -- 1 of 2 member\(s\) differ .*missing-configuration, HR-16/);

  // Array order is significant; a member with no families[] is refused as (absent).
  const order = run('--spec', spec, '--member', `FI=${swapped}`);
  assert.equal(order.status, 1); assert.match(order.stdout, /families\[0\]\.members\[0\]\.code: spec "FI" · member "FW"/);
  const absent = run('--spec', spec, '--member', `FI=${undeclared}`);
  assert.equal(absent.status, 1); assert.match(absent.stdout, /^ {9}families: spec \[.*· member \(absent\)$/m);

  // Numbers compare by their source text; strings and numbers never compare equal.
  const big = run('--spec', file('n1.json', '{"families":[{"n":12345678901234567890}]}'), '--member', `X=${file('n2.json', '{"families":[{"n":12345678901234567891}]}')}`);
  assert.equal(big.status, 1); assert.ok(big.stdout.includes('families[0].n: spec 12345678901234567890 · member 12345678901234567891'), big.stdout);
  const typed = run('--spec', file('t1.json', '{"families":[{"n":1}]}'), '--member', `X=${file('t2.json', '{"families":[{"n":"1"}]}')}`);
  assert.equal(typed.status, 1); assert.ok(typed.stdout.includes('families[0].n: spec 1 · member "1"'), typed.stdout);

  // Inert output: an ESC in a key, C1 and bidi controls and NFC/NFD spellings print as escapes, and differ.
  const hostile = run('--spec', file('h1.json', { families: [{ 'a\u001b[31mX': 1, b: 'Caf\u00e9', c: 'x\u009by\u202ez' }] }),
    '--member', `X=${file('h2.json', { families: [{ 'a\u001b[31mX': 2, b: 'Cafe\u0301', c: 'x' }] })}`);
  assert.equal(hostile.status, 1);
  inertOut(hostile.stdout, 'the hostile keys and values');
  assert.ok(hostile.stdout.includes('families[0]["a\\u001b[31mX"]: spec 1 · member 2'), hostile.stdout);
  assert.ok(hostile.stdout.includes('families[0].b: spec "Caf\\u00e9" · member "Cafe\\u0301"'), hostile.stdout);
  assert.ok(hostile.stdout.includes('families[0].c: spec "x\\u009by\\u202ez" · member "x"'), hostile.stdout);
  const dotted = run('--spec', file('k1.json', { families: [{ 'a.b': 1 }] }), '--member', `X=${file('k2.json', { families: [{ 'a.b': 2 }] })}`);
  assert.equal(dotted.status, 1); assert.ok(dotted.stdout.includes('families[0]["a.b"]: spec 1 · member 2'), dotted.stdout);

  // Wiring faults on a member: never skipped, never a refusal. The secret-looking content stays off stderr.
  wiring('an unreadable member', run('--spec', spec, '--member', `FI=${same}`, '--member', `FW=${join(dir, 'missing.json')}`), /"[^"]*missing\.json" could not be read/);
  mkdirSync(join(dir, 'a-dir.json'));
  wiring('a directory member', run('--spec', spec, '--member', `FI=${join(dir, 'a-dir.json')}`), /is not a regular file/);
  wiring('a device member', run('--spec', spec, '--member', 'FI=/dev/zero'), /is not a regular file/);
  wiring('an oversized member', run('--spec', spec, '--member', `FI=${file('big.json', `{"families":[${'0,'.repeat(600000)}0]}`)}`), /is larger than 1048576 bytes/);
  const invalid = run('--spec', spec, '--member', `FI=${file('invalid.json', '{"families": [ "token-SECRET-\u001b[2J" ')}`);
  wiring('an invalid member', invalid, /is not valid JSON$/m);
  assert.doesNotMatch(invalid.stderr, /SECRET/, 'an invalid file\'s content reached stderr');
  wiring('a non-object member', run('--spec', spec, '--member', `FI=${file('array.json', [])}`), /is not a JSON object/);
  const deep = (n: number) => `{"families":${'['.repeat(n)}${']'.repeat(n)}}`;
  wiring('a pair nested past MAX_DEPTH', run('--spec', file('deep1.json', deep(100)), '--member', `FI=${file('deep2.json', deep(100))}`), /nested deeper than 64 levels/);
  wiring('a deep member against a spec with no such subtree', run('--spec', spec, '--member', `FI=${file('deep4.json', `{"families":${'['.repeat(100)}${']'.repeat(100)}}`)}`), /nested deeper than 64 levels/);
  wiring('a deep subtree whose counterpart has another type', run('--spec', file('deep5.json', '{"families":[{"x":1}]}'), '--member', `FI=${file('deep6.json', `{"families":[{"x":${'['.repeat(100)}${']'.repeat(100)}}]}`)}`), /nested deeper than 64 levels/);
  wiring('a file nested past what the parser reads', run('--spec', spec, '--member', `FI=${file('deep3.json', deep(20000))}`), /is nested too deeply to read/);

  // Wiring faults in the arguments and the spec copy.
  wiring('a bad label', run('--spec', spec, '--member', `F I=${same}`), /--member takes <label>=<repos\.json>/);
  wiring('a label with a control character', run('--spec', spec, '--member', `F\u001bI=${same}`), /--member takes/);
  wiring('an empty label', run('--spec', spec, '--member', `=${same}`), /--member takes/);
  wiring('an empty path', run('--spec', spec, '--member', 'FI='), /--member takes/);
  wiring('a duplicate label', run('--spec', spec, '--member', `FI=${same}`, '--member', `FI=${drifted}`), /member label FI given twice/);
  wiring('no member', run('--spec', spec), /at least one --member is required/);
  wiring('no spec', run('--member', `FI=${same}`), /--spec is required/);
  wiring('a second spec', run('--spec', spec, '--spec', spec, '--member', `FI=${same}`), /--spec given twice/);
  wiring('a flag as a value', run('--spec', '--member', `FI=${same}`), /--spec needs a value/);
  wiring('a missing value', run('--spec', spec, '--member'), /--member needs a value/);
  wiring('an unknown argument', run('--spec', spec, '--member', `FI=${same}`, '--force\u001b'), /unknown argument "--force\\u001b"/);
  wiring('a spec copy with no families[]', run('--spec', undeclared, '--member', `FI=${same}`), /declares no families array/);
  wiring('an unreadable spec copy', run('--spec', join(dir, 'missing-spec.json'), '--member', `FI=${same}`), /could not be read/);

  // Reached through a symlink of another name: the real verdict, never a silent exit 0.
  const link = join(dir, 'agree-link.mts');
  symlinkSync(SCRIPT, link);
  const linked = spawnSync('node', [link, '--spec', spec, '--member', `FW=${drifted}`], { encoding: 'utf8' });
  assert.equal(linked.status, 1, `through a symlink: ${linked.status} ${linked.stdout}${linked.stderr}`);
  assert.match(linked.stdout, /^refused  FW: /m);
  const linkedMissing = spawnSync('node', [link, '--spec', spec, '--member', `FW=${join(dir, 'missing.json')}`], { encoding: 'utf8' });
  wiring('a symlinked run against a missing member', linkedMissing, /could not be read/);

  // The entry point itself cannot be resolved to this module: argv[1] rewritten by a preload, to a path that
  // does not exist and to another real file. Exit 2 before any comparison, never a verdict.
  for (const entry of ['/nonexistent-entry.mts', process.execPath]) {
    const preload = `data:text/javascript,process.argv[1]=${encodeURIComponent(JSON.stringify(entry))}`;
    const moved = spawnSync('node', ['--import', preload, SCRIPT, '--spec', spec, '--member', `FI=${same}`], { encoding: 'utf8' });
    wiring(`an entry point rewritten to ${entry === process.execPath ? 'another file' : 'a missing path'}`, moved, /cannot resolve CLI entry to this module/);
  }

  console.log('spec-family-agree: agreement 0, refusal 1 naming member and path, every wiring fault 2, output inert');
} finally { rmSync(dir, { recursive: true, force: true }); }
