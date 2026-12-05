#!/usr/bin/env node
// stop_bell_fixture.mts — hooks/stop-bell.sh rings once per gate and clears only what it rang
// (zheref/hatsu#453 AC-2, AC-4; nen > 0.26.0, zheref/nen#513).
//
// Hermetic and offline: a throwaway git repository, and stub `nen`, `osascript`, `afplay` and `uname`
// first on PATH (the stubs are fixture data; `uname` answers Darwin so rung 2 is osascript on every
// host). The stub nen answers `stop list --json` from a canned file and logs every `stop clear` argv,
// so the hook's own parsing and its clear calls are what is asserted, never nen's behaviour. The
// stub markers carry a placeholder contract: the hook reads only their gate, title, body and effort.
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const HOOK = join(ROOT, 'hooks/stop-bell.sh');
const temp = mkdtempSync(join(tmpdir(), 'stop-bell-'));
const bin = join(temp, 'bin');
const log = join(temp, 'calls.log');
mkdirSync(bin);
const stub = (name: string, body: string): void => { writeFileSync(join(bin, name), `#!/bin/sh\n${body}\n`); chmodSync(join(bin, name), 0o755); };
// STUB_OSASCRIPT=hang never returns; stubborn also ignores TERM. Each records its PID (zheref/hatsu#516).
stub('osascript', `printf 'osascript %s\\n' "$*" >> "${log}"
case "$STUB_OSASCRIPT" in
  hang) echo $$ > "${temp}/osascript.pid"; exec sleep 30 ;;
  stubborn) trap '' TERM; echo $$ > "${temp}/osascript.pid"; exec sleep 30 ;;
esac`);
stub('afplay', `printf 'afplay\\n' >> "${log}"
case "$STUB_AFPLAY" in
  hang) echo $$ > "${temp}/afplay.pid"; exec sleep 30 ;;
  stubborn) trap '' TERM; echo $$ > "${temp}/afplay.pid"; exec sleep 30 ;;
esac`);
stub('uname', 'echo Darwin');
stub('nen', `case "$1 $2" in
  "stop list") [ -n "$NEN_STUB_LIST" ] && cat "$NEN_STUB_LIST"; exit "\${NEN_STUB_LIST_EXIT:-0}" ;;
  "stop clear") shift 2; printf 'clear %s\\n' "$*" >> "${log}"; exit 0 ;;
esac
exit 2`);

let cases = 0;
function repo(): string {
  const dir = mkdtempSync(join(temp, 'repo-'));
  assert.equal(spawnSync('git', ['init', '-q', dir]).status, 0);
  return dir;
}
function writeMarker(dir: string, effort: string, gate: string, title: string | null): string {
  const folder = join(dir, '.git/.nen/marks', effort === '' ? '_' : encodeURIComponent(effort));
  mkdirSync(folder, { recursive: true });
  const path = join(folder, `${gate}.json`);
  writeFileSync(path, `${JSON.stringify({ contract: 'fixture', who: 'kurapika', gate, notified: false, at: '2026-10-23T00:00:00.000Z', title, body: null, reportUrl: null, options: null, proposedIssue: null, effort: effort === '' ? null : effort }, null, 2)}\n`);
  return path;
}
function listing(dir: string, rows: Array<{ source: string; path: string; gate: string }>, unreadable: Array<string | { path: string; reason: string }> = [], contract = 'nen.stop.list/v0.1', rowContract = 'fixture'): string {
  const path = join(dir, 'list.json');
  writeFileSync(path, `${JSON.stringify({ contract, dir: join(dir, '.git/.nen/marks'), marks: rows.map((r) => ({ source: r.source, path: r.path, contract: rowContract, gate: r.gate, effort: null, who: 'kurapika', at: '2026-10-23T00:00:00.000Z', title: null })), unreadable: unreadable.map((u) => (typeof u === 'string' ? { path: u, reason: 'unparseable' } : u)) }, null, 2)}\n`);
  return path;
}
function hook(dir: string, env: Record<string, string> = {}, path = `${bin}:/usr/bin:/bin`): string[] {
  rmSync(log, { force: true });
  const result = spawnSync('sh', [HOOK], { input: JSON.stringify({ cwd: dir }), encoding: 'utf8', env: { PATH: path, HOME: temp, TMPDIR: temp, ...env } });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, '', 'the hook never writes to stdout');
  cases++;
  return existsSync(log) ? readFileSync(log, 'utf8').trim().split('\n').filter(Boolean) : [];
}

try {
  // 1. Three gates, three bells, three clears: each its own gate and effort; a legacy row is bare clear.
  {
    const dir = repo();
    const a = writeMarker(dir, 'HA-IS-#1', 'G2', 'merge one');
    const b = writeMarker(dir, '', 'G4', null);
    mkdirSync(join(dir, '.nen'));
    const single = join(dir, '.nen/last-stop.json');
    writeFileSync(single, `${JSON.stringify({ contract: 'fixture', who: 'kurapika', gate: 'G5', notified: false, at: '2026-10-22T00:00:00.000Z' }, null, 2)}\n`);
    const calls = hook(dir, { NEN_STUB_LIST: listing(dir, [{ source: 'gate', path: a, gate: 'G2' }, { source: 'gate', path: b, gate: 'G4' }, { source: 'legacy', path: single, gate: 'G5' }]) });
    assert.deepEqual(calls.filter((c) => c.startsWith('osascript')).map((c) => /Hatsu — (G\d): ([^ ]+ ?[^ ]*)/.exec(c)?.[1]), ['G2', 'G4', 'G5']);
    assert.ok(calls.some((c) => c.includes('Hatsu — G2: merge one')));
    assert.deepEqual(calls.filter((c) => c.startsWith('clear')), [`clear --gate G2 --effort HA-IS-#1 --repo ${dir}`, `clear --gate G4 --repo ${dir}`, `clear --repo ${dir}`]);
  }
  // 2. Per-gate markers never go stale: seven gates marked an hour ago ring seven bells and are each
  //    cleared (an idle orchestrator's turn spans hours); an unreadable row is neither rung nor cleared;
  //    a legacy single file an hour old is cleared unrung.
  {
    const dir = repo();
    const old = new Date(Date.now() - 3600_000);
    const rows = [1, 2, 3, 4, 5, 6, 7].map((n) => {
      const path = writeMarker(dir, `HA-IS-#${n}`, 'G2', `merge ${n}`);
      utimesSync(path, old, old);
      return { source: 'gate', path, gate: 'G2' };
    });
    mkdirSync(join(dir, '.nen'));
    const single = join(dir, '.nen/last-stop.json');
    writeFileSync(single, `${JSON.stringify({ contract: 'fixture', who: 'kurapika', gate: 'G5', notified: false, at: '2026-10-23T00:00:00.000Z' }, null, 2)}\n`);
    utimesSync(single, old, old);
    const calls = hook(dir, { NEN_STUB_LIST: listing(dir, [...rows, { source: 'legacy', path: single, gate: 'G5' }], [join(dir, '.git/.nen/marks/x/G2.json')]), NEN_STUB_LIST_EXIT: '1' });
    assert.equal(calls.filter((c) => c.startsWith('osascript')).length, 7, 'seven hour-old gates ring seven bells');
    assert.ok(!calls.some((c) => c.includes('Hatsu — G5')), 'the stale single file is not rung');
    assert.deepEqual(calls.filter((c) => c.startsWith('clear')), [...[1, 2, 3, 4, 5, 6, 7].map((n) => `clear --gate G2 --effort HA-IS-#${n} --repo ${dir}`), `clear --repo ${dir}`]);
  }
  // 3. HATSU_ATTENTION=off rings nothing and still consumes.
  {
    const dir = repo();
    const a = writeMarker(dir, 'HA-IS-#3', 'G2', 'quiet');
    const calls = hook(dir, { HATSU_ATTENTION: 'off', NEN_STUB_LIST: listing(dir, [{ source: 'gate', path: a, gate: 'G2' }]) });
    assert.equal(calls.filter((c) => c.startsWith('osascript')).length, 0);
    assert.equal(calls.filter((c) => c.startsWith('clear')).length, 1);
  }
  // 4. A nen without `stop list` (0.26.0): the single file rings once and is consumed by bare clear.
  {
    const dir = repo();
    mkdirSync(join(dir, '.nen'));
    writeFileSync(join(dir, '.nen/last-stop.json'), `${JSON.stringify({ contract: 'fixture', who: 'kurapika', gate: 'G5', notified: true, at: '2026-10-23T00:00:00.000Z', title: 'one file', body: 'b', reportUrl: null, options: [], proposedIssue: null }, null, 2)}\n`);
    const calls = hook(dir, { NEN_STUB_LIST_EXIT: '2' });
    assert.equal(calls.filter((c) => c.startsWith('osascript')).length, 1);
    assert.ok(calls.some((c) => c.includes('Hatsu — G5: one file')));
    assert.deepEqual(calls.filter((c) => c.startsWith('clear')), [`clear --repo ${dir}`]);
  }
  // 5. No nen on PATH at all: the single file is rung and removed by the hook itself.
  {
    const dir = repo();
    mkdirSync(join(dir, '.nen'));
    const single = join(dir, '.nen/last-stop.json');
    writeFileSync(single, `${JSON.stringify({ contract: 'fixture', who: 'kurapika', gate: 'G2', notified: false, at: '2026-10-23T00:00:00.000Z' }, null, 2)}\n`);
    const nonen = join(temp, 'nonen');
    mkdirSync(nonen, { recursive: true });
    for (const name of ['osascript', 'afplay', 'uname']) writeFileSync(join(nonen, name), readFileSync(join(bin, name)), { mode: 0o755 });
    const calls = hook(dir, {}, `${nonen}:/usr/bin:/bin`);
    assert.equal(calls.filter((c) => c.startsWith('osascript')).length, 1);
    assert.equal(existsSync(single), false);
  }
  // 6. Nothing marked: the hook exits before calling nen.
  {
    const dir = repo();
    const calls = hook(dir, { NEN_STUB_LIST: listing(dir, []) });
    assert.deepEqual(calls, []);
  }
  // 7. Outside git, nen writes the markers under the checkout: the hook still finds them.
  {
    const dir = mkdtempSync(join(temp, 'plain-'));
    const folder = join(dir, '.nen/marks/HA-IS-%239');
    mkdirSync(folder, { recursive: true });
    const path = join(folder, 'G4.json');
    writeFileSync(path, `${JSON.stringify({ contract: 'fixture', who: 'kurapika', gate: 'G4', notified: false, at: '2026-10-23T00:00:00.000Z', title: 'plain', body: null, reportUrl: null, options: null, proposedIssue: null, effort: 'HA-IS-#9' }, null, 2)}\n`);
    const calls = hook(dir, { NEN_STUB_LIST: listing(dir, [{ source: 'gate', path, gate: 'G4' }]) });
    assert.equal(calls.filter((c) => c.startsWith('osascript')).length, 1);
    assert.deepEqual(calls.filter((c) => c.startsWith('clear')), [`clear --gate G4 --effort HA-IS-#9 --repo ${dir}`]);
  }
  // 8. The documented marking form for the nen this host runs (jutaisho § 3): `--mark --effort <branch>`
  //    where `nen stop --help` lists `--effort` (nen 0.27 on), the single-file `--mark` otherwise (0.26).
  //    Real nen, stub bells. Skipped by name when no nen is on the inherited PATH.
  {
    const realNen = (process.env.PATH ?? '').split(':').map((d) => join(d, 'nen')).find((p) => existsSync(p));
    if (realNen === undefined) console.log('stop-bell fixture: case 8 skipped -- no nen on PATH');
    else {
      const help = spawnSync(realNen, ['stop', '--help'], { encoding: 'utf8' });
      const perGate = `${help.stdout}${help.stderr}`.includes('--effort');
      const dir = repo();
      const form = ['stop', '--who', 'kurapika', '--gate', 'G2', '--title', 'real form', '--mark', ...(perGate ? ['--effort', 'opus/kurapika/x'] : []), '--repo', dir];
      const marked = spawnSync(realNen, form, { encoding: 'utf8' });
      assert.equal(marked.status, 0, `${marked.stdout}${marked.stderr}`);
      const real = join(temp, 'realbin');
      mkdirSync(real, { recursive: true });
      for (const name of ['osascript', 'afplay', 'uname']) writeFileSync(join(real, name), readFileSync(join(bin, name)), { mode: 0o755 });
      const calls = hook(dir, {}, `${real}:${dirname(realNen)}:/usr/bin:/bin`);
      assert.equal(calls.filter((c) => c.startsWith('osascript')).length, 1, `one bell for the ${perGate ? 'per-gate' : 'single-file'} form`);
      assert.equal(existsSync(join(dir, '.nen/last-stop.json')), false, 'the single file is consumed');
      if (perGate) {
        const left = spawnSync(realNen, ['stop', 'list', '--repo', dir, '--json'], { encoding: 'utf8' });
        assert.equal((JSON.parse(left.stdout) as { marks: unknown[] }).marks.length, 0, 'the per-gate marker is cleared');
      }
      console.log(`stop-bell fixture: case 8 ran the ${perGate ? 'per-gate (--effort)' : 'single-file (0.26)'} form against ${realNen}`);
    }
  }
  // 9–12. Bounded rungs (zheref/hatsu#516 AC-4/5). The hook only plays a sound where the system sound exists,
  //    so on a host without it (the Linux CI runner) the afplay expectations drop out and say so; the timing,
  //    reaping and decoy checks hold everywhere. The decoy is a symlink to sleep NAMED osascript, started by sh in
  //    the background so it is not this process's child: were it killed, init would reap it and kill(pid, 0)
  //    would throw. spawnSync returns only once every holder of the hook's pipes is gone, so each elapsed time
  //    also proves nothing left behind holds them.
  const hasSound = existsSync('/System/Library/Sounds/Glass.aiff');
  if (!hasSound) console.log('stop-bell fixture: cases 9-12 skip the afplay expectations -- no /System/Library/Sounds/Glass.aiff here');
  const sound = (n: number): string[] => (hasSound ? Array(n).fill('afplay') : []);
  const pidOf = (name: string): number => Number(readFileSync(join(temp, `${name}.pid`), 'utf8').trim());
  const gone = (pid: number, what: string): void => assert.throws(() => process.kill(pid, 0), `${what} ${pid} was stopped and reaped`);
  const clearPids = (): void => { for (const n of ['osascript', 'afplay']) rmSync(join(temp, `${n}.pid`), { force: true }); };
  const timed = (dir: string, env: Record<string, string>): { calls: string[]; took: number } => {
    clearPids();
    const started = Date.now();
    const calls = hook(dir, env);
    return { calls: calls.map((c) => c.split(' ')[0]), took: (Date.now() - started) / 1000 };
  };
  const decoyBin = join(temp, 'decoy', 'osascript');
  mkdirSync(dirname(decoyBin), { recursive: true });
  // macOS refuses a copied system binary, so the decoy is a symlink to sleep there. A multicall coreutils
  // (uutils, the ubuntu-26.04 runner's) dispatches on its own name and exits at once as `osascript`, so on Linux
  // the decoy is a script whose own process carries the name while it waits on sleep.
  if (process.platform === 'linux') { writeFileSync(decoyBin, '#!/bin/sh\nsleep "$1"\n'); chmodSync(decoyBin, 0o755); }
  else symlinkSync(spawnSync('sh', ['-c', 'command -v sleep'], { encoding: 'utf8' }).stdout.trim(), decoyBin);
  // 9. One marker, a notifier that hangs or ignores TERM, a one-second deadline.
  for (const mode of ['hang', 'stubborn']) {
    const dir = repo();
    const a = writeMarker(dir, 'HA-IS-#516', 'G4', 'bounded');
    const decoy = Number(spawnSync('sh', ['-c', `"${decoyBin}" 30 >/dev/null 2>&1 & echo $!`], { encoding: 'utf8' }).stdout.trim());
    // The decoy is only visible by name once its exec has happened; poll, bounded at 3 s, rather than race it.
    const seen = (): boolean => spawnSync('pgrep', ['-x', 'osascript'], { encoding: 'utf8' }).stdout.split('\n').includes(String(decoy));
    for (let i = 0; i < 30 && !seen(); i++) spawnSync('sleep', ['0.1']);
    assert.ok(seen(), 'the decoy is visible to a match by name');
    const { calls, took } = timed(dir, { STUB_OSASCRIPT: mode, HATSU_BELL_DEADLINE: '1', NEN_STUB_LIST: listing(dir, [{ source: 'gate', path: a, gate: 'G4' }]) });
    assert.ok(took < 3.5, `a ${mode} notifier returns within deadline + grace (${took}s)`);
    gone(pidOf('osascript'), `the ${mode} child`);
    assert.doesNotThrow(() => process.kill(decoy, 0), 'a process named osascript that the hook did not start is untouched');
    process.kill(decoy, 'SIGKILL');
    assert.deepEqual(calls, ['osascript', ...sound(1), 'clear'], 'the sound runs once after the timeout, then the clear');
  }
  // 10. Three markers and a notifier that always hangs: it is tried once, the sound plays for each, all clear.
  {
    const dir = repo();
    const rows = [1, 2, 3].map((n) => ({ source: 'gate', path: writeMarker(dir, `HA-IS-#${n}`, 'G2', `m ${n}`), gate: 'G2' }));
    const { calls, took } = timed(dir, { STUB_OSASCRIPT: 'hang', HATSU_BELL_DEADLINE: '1', NEN_STUB_LIST: listing(dir, rows) });
    assert.ok(took < 4, `three markers with a hung notifier stay bounded (${took}s)`);
    assert.deepEqual(calls, ['osascript', ...sound(1), 'clear', ...sound(1), 'clear', ...sound(1), 'clear']);
  }
  // 11. Three markers, both rungs hung, the default deadline: the run stays inside the harness's 15 seconds
  //     (the 12-second budget) and every marker is cleared.
  {
    const dir = repo();
    const rows = [1, 2, 3].map((n) => ({ source: 'gate', path: writeMarker(dir, `HA-IS-#${n}`, 'G2', `m ${n}`), gate: 'G2' }));
    const { calls, took } = timed(dir, { STUB_OSASCRIPT: 'stubborn', STUB_AFPLAY: 'stubborn', NEN_STUB_LIST: listing(dir, rows) });
    assert.ok(took < 14, `both rungs hung across three markers finish under the 15-second hook timeout (${took}s)`);
    gone(pidOf('osascript'), 'the hung notifier');
    // Whether the player still fits the budget after the notifier's six seconds depends on where the
    // whole-second clock ticks (date +%s), so it is tried at most once, never asserted exactly once.
    if (existsSync(join(temp, 'afplay.pid'))) gone(pidOf('afplay'), 'the hung player');
    assert.equal(calls.filter((c) => c === 'osascript').length, 1, 'the hung notifier is tried once');
    assert.ok(calls.filter((c) => c === 'afplay').length <= 1, 'the hung player is tried at most once');
    assert.equal(calls.filter((c) => c === 'clear').length, 3, 'every marker is cleared');
  }
  // 12. A deadline outside 1 to 5 whole seconds reads 5: a hung notifier is stopped after about five seconds.
  {
    const dir = repo();
    const a = writeMarker(dir, 'HA-IS-#516', 'G2', 'default');
    const { calls, took } = timed(dir, { STUB_OSASCRIPT: 'hang', HATSU_BELL_DEADLINE: '61', NEN_STUB_LIST: listing(dir, [{ source: 'gate', path: a, gate: 'G2' }]) });
    assert.ok(took >= 4.5 && took < 7.5, `HATSU_BELL_DEADLINE=61 reads the default 5 (${took}s)`);
    assert.deepEqual(calls, ['osascript', ...sound(1), 'clear']);
  }
  // 13. nen 1.0 moves every nen.*/v0.x id to /v1 (HATSU-W15): a nen.stop.list/v1 listing rings and clears
  //     exactly as the /v0.1 one does, and an unknown listing id still rings nothing.
  {
    const dir = repo();
    const a = writeMarker(dir, 'HA-IS-#1', 'G2', 'merge one');
    const calls = hook(dir, { NEN_STUB_LIST: listing(dir, [{ source: 'gate', path: a, gate: 'G2' }], [], 'nen.stop.list/v1') });
    assert.ok(calls.some((c) => c.includes('Hatsu — G2: merge one')), 'a /v1 listing rings its gate');
    assert.deepEqual(calls.filter((c) => c.startsWith('clear')), [`clear --gate G2 --effort HA-IS-#1 --repo ${dir}`]);
    const other = repo();
    const b = writeMarker(other, 'HA-IS-#2', 'G2', 'merge two');
    const unknown = hook(other, { NEN_STUB_LIST: listing(other, [{ source: 'gate', path: b, gate: 'G2' }], [], 'nen.stop.list/v9') });
    assert.ok(!unknown.some((c) => c.includes('Hatsu — G2: merge two')), 'an unknown listing id is not read as a listing');
    assert.deepEqual(unknown.filter((c) => c.startsWith('clear')), [], 'an unknown listing id clears no gate marker');
    // Only the top-level key selects the listing: a mark row carrying a known listing id inside an
    // unknown listing does not (Phinks QA-16 on HA-PR-#651).
    const third = repo();
    const c = writeMarker(third, 'HA-IS-#3', 'G2', 'merge three');
    const spoof = hook(third, { NEN_STUB_LIST: listing(third, [{ source: 'gate', path: c, gate: 'G2' }], [], 'nen.stop.list/v9', 'nen.stop.list/v1') });
    assert.ok(!spoof.some((x) => x.includes('Hatsu — G2: merge three')), 'a row-level listing id does not select the listing');
    assert.deepEqual(spoof.filter((x) => x.startsWith('clear')), [], 'a row-level listing id clears no gate marker');
  }
  // 14. Urahara on HA-PR-#654: nen 1.0 files the retired `hatsu.stop-marker/v0.1` document under `unreadable[]` and
  //     still prints a /v1 listing, so the hook must not exit before the single file. nen's own verdict selects it:
  //     the row's path is the single file and its reason names the retired contract (never the marker's text). A
  //     fresh one rings and is consumed; a stale one is consumed unrung; HATSU_ATTENTION=off consumes unrung; any
  //     other unreadable document, or a nested `contract` key, is left alone (no ring, no clear).
  {
    const reasonFor = (id: string): string => `contract is ${JSON.stringify(id)}; expected 'nen.stop.mark/v1' or a supported legacy marker`;
    const retired = (dir: string, patch: Record<string, unknown> = {}): string => {
      mkdirSync(join(dir, '.nen'), { recursive: true });
      const single = join(dir, '.nen/last-stop.json');
      writeFileSync(single, `${JSON.stringify({ contract: 'hatsu.stop-marker/v0.1', at: '2026-10-23T00:00:00.000Z', gate: 'G5', who: 'kurapika', title: 'retired marker', body: 'b', reportUrl: null, ...patch }, null, 2)}\n`);
      return single;
    };
    const dir = repo();
    const single = retired(dir);
    const calls = hook(dir, { NEN_STUB_LIST: listing(dir, [], [{ path: single, reason: reasonFor('hatsu.stop-marker/v0.1') }], 'nen.stop.list/v1'), NEN_STUB_LIST_EXIT: '1' });
    assert.ok(calls.some((c) => c.includes('Hatsu — G5: retired marker')), 'a fresh retired marker in unreadable[] rings under a /v1 listing');
    assert.deepEqual(calls.filter((c) => c.startsWith('clear')), [`clear --repo ${dir}`], 'and is consumed with the bare single-file clear');
    const aged = repo();
    const stale = retired(aged);
    const old = new Date(Date.now() - 3600_000);
    utimesSync(stale, old, old);
    const staleCalls = hook(aged, { NEN_STUB_LIST: listing(aged, [], [{ path: stale, reason: reasonFor('hatsu.stop-marker/v0.1') }], 'nen.stop.list/v1'), NEN_STUB_LIST_EXIT: '1' });
    assert.ok(!staleCalls.some((c) => c.includes('retired marker')), 'a stale retired marker is not rung (the single file keeps its ten-minute window)');
    assert.deepEqual(staleCalls.filter((c) => c.startsWith('clear')), [`clear --repo ${aged}`], 'but is consumed');
    const quiet = repo();
    const off = retired(quiet);
    const offCalls = hook(quiet, { HATSU_ATTENTION: 'off', NEN_STUB_LIST: listing(quiet, [], [{ path: off, reason: reasonFor('hatsu.stop-marker/v0.1') }], 'nen.stop.list/v1'), NEN_STUB_LIST_EXIT: '1' });
    assert.ok(!offCalls.some((c) => c.includes('retired marker')), 'HATSU_ATTENTION=off rings nothing');
    assert.deepEqual(offCalls.filter((c) => c.startsWith('clear')), [`clear --repo ${quiet}`], 'and still consumes it');
    // Another unreadable document: nen names a different root contract. Its text carries a nested two-space
    // `"contract": "hatsu.stop-marker/v0.1"` line (Urahara's re-review probe), which must never pass for the root id.
    const other = repo();
    mkdirSync(join(other, '.nen'), { recursive: true });
    const foreign = join(other, '.nen/last-stop.json');
    writeFileSync(foreign, '{\n  "contract": "nen.stop.mark/v0.9",\n  "title": "another unreadable",\n  "options": {\n  "contract": "hatsu.stop-marker/v0.1"\n  }\n}\n');
    const otherCalls = hook(other, { NEN_STUB_LIST: listing(other, [], [{ path: foreign, reason: reasonFor('nen.stop.mark/v0.9') }], 'nen.stop.list/v1'), NEN_STUB_LIST_EXIT: '1' });
    assert.ok(!otherCalls.some((c) => c.includes('another unreadable')), 'a nested retired id never selects an unreadable document nen read as another contract');
    assert.deepEqual(otherCalls.filter((c) => c.startsWith('clear')), [], 'and never clears it');
    // Urahara round 3: the WHOLE reason must be nen's contract-mismatch sentence for the retired id. A malformed /v1
    // marker's `unexpected key(s)` diagnostic echoes key names verbatim, so the same words can sit inside another
    // reason; that file must never be rung or cleared.
    const echoed = repo();
    const echoedFile = retired(echoed, { contract: 'nen.stop.mark/v1' });
    const echoedReason = `unexpected key(s) ${reasonFor('hatsu.stop-marker/v0.1')} for nen.stop.mark/v1`;
    const echoedCalls = hook(echoed, { NEN_STUB_LIST: listing(echoed, [], [{ path: echoedFile, reason: echoedReason }], 'nen.stop.list/v1'), NEN_STUB_LIST_EXIT: '1' });
    assert.ok(!echoedCalls.some((c) => c.includes('retired marker')), 'a reason that merely contains the retired sentence selects nothing');
    assert.deepEqual(echoedCalls.filter((c) => c.startsWith('clear')), [], 'and a malformed /v1 marker is never cleared');
    // A reason that is the sentence plus a suffix, or another expected id, is not the retired verdict either.
    const suffixed = repo();
    const suffixedFile = retired(suffixed);
    const suffixCalls = hook(suffixed, { NEN_STUB_LIST: listing(suffixed, [], [{ path: suffixedFile, reason: `${reasonFor('hatsu.stop-marker/v0.1')} (and more)` }], 'nen.stop.list/v1'), NEN_STUB_LIST_EXIT: '1' });
    assert.ok(!suffixCalls.some((c) => c.includes('retired marker')), 'the reason must be the complete sentence');
    // The retired row's path as nen prints it: JSON-escaped (`\/`), and the hook's cwd with a trailing slash.
    const escaped = repo();
    const escapedFile = retired(escaped);
    const escapedList = listing(escaped, [], [{ path: escapedFile, reason: reasonFor('hatsu.stop-marker/v0.1') }], 'nen.stop.list/v1');
    writeFileSync(escapedList, readFileSync(escapedList, 'utf8').replace(/("path": ")([^"]*)(")/g, (_m, a: string, b: string, c: string) => `${a}${b.replace(/\//g, '\\/')}${c}`));
    assert.ok(readFileSync(escapedList, 'utf8').includes('\\/'), 'the fixture listing carries JSON-escaped slashes');
    const escapedCalls = hook(escaped, { NEN_STUB_LIST: escapedList, NEN_STUB_LIST_EXIT: '1' });
    assert.ok(escapedCalls.some((c) => c.includes('Hatsu — G5: retired marker')), 'a JSON-escaped path still selects the retired row');
    const slashed = repo();
    const slashedFile = retired(slashed);
    const slashedCalls = hook(`${slashed}/`, { NEN_STUB_LIST: listing(slashed, [], [{ path: slashedFile, reason: reasonFor('hatsu.stop-marker/v0.1') }], 'nen.stop.list/v1'), NEN_STUB_LIST_EXIT: '1' });
    assert.ok(slashedCalls.some((c) => c.includes('Hatsu — G5: retired marker')), 'a trailing-slash cwd still selects the retired row');
    assert.deepEqual(slashedCalls.filter((c) => c.startsWith('clear')), [`clear --repo ${slashed}/`], 'and consumes it');
    // The listing names a different file as unreadable: the single file, whatever its text, is untouched.
    const elsewhere = repo();
    retired(elsewhere);
    const elseCalls = hook(elsewhere, { NEN_STUB_LIST: listing(elsewhere, [], [{ path: join(elsewhere, '.nen/other.json'), reason: reasonFor('hatsu.stop-marker/v0.1') }], 'nen.stop.list/v1'), NEN_STUB_LIST_EXIT: '1' });
    assert.ok(!elseCalls.some((c) => c.includes('retired marker')), 'an unreadable row for another path selects nothing');
    // Read by nen (a listed legacy row, a readable nen.stop.mark/v1 file): consumed by the listing loop, never rung twice.
    const legacy = repo();
    mkdirSync(join(legacy, '.nen'), { recursive: true });
    const readable = join(legacy, '.nen/last-stop.json');
    writeFileSync(readable, `${JSON.stringify({ contract: 'nen.stop.mark/v1', who: 'kurapika', gate: 'G5', notified: true, at: '2026-10-23T00:00:00.000Z', title: 'readable marker', body: 'b', reportUrl: null, options: null, proposedIssue: null, effort: null }, null, 2)}\n`);
    const legacyCalls = hook(legacy, { NEN_STUB_LIST: listing(legacy, [{ source: 'legacy', path: readable, gate: 'G5' }], [], 'nen.stop.list/v1') });
    assert.equal(legacyCalls.filter((c) => c.includes('readable marker')).length, 1, 'a marker nen did read rings once');
  }
  // 15. W15 (HA-PR-#651 re-review): WORKFLOW's marker example is a complete nen.stop.mark/v1 document.
  {
    // HA-PR-#651 re-review: WORKFLOW's marker example is a complete nen.stop.mark/v1 document, every key in
    // nen's written order, and with a 1.x nen on hand nen's own parser (schema check --ledger) accepts it.
    const workflow = readFileSync(join(ROOT, 'docs/WORKFLOW.md'), 'utf8');
    const block = /\*\*The stop marker\*\*[\s\S]*?```json\n([\s\S]*?)```/.exec(workflow);
    assert.ok(block, 'WORKFLOW.md carries the stop-marker example');
    const example = JSON.parse(block[1] as string) as Record<string, unknown>;
    assert.deepEqual(Object.keys(example), ['contract', 'who', 'gate', 'notified', 'at', 'title', 'body', 'reportUrl', 'options', 'proposedIssue', 'effort'], 'every nen.stop.mark/v1 key, in nen\'s written order');
    assert.equal(example.contract, 'nen.stop.mark/v1');
    cases += 1; console.log(`ok ${cases} - WORKFLOW's stop-marker example parses with every /v1 key`);
    const nen = process.env.NEN || 'nen';
    const version = spawnSync(nen, ['--version'], { encoding: 'utf8' });
    if (version.status === 0 && /^1\./.test(version.stdout.trim())) {
      const dir = repo();
      mkdirSync(join(dir, '.nen'), { recursive: true });
      writeFileSync(join(dir, '.nen/last-stop.json'), `${JSON.stringify(example, null, 2)}\n`);
      const check = spawnSync(nen, ['schema', 'check', '--ledger', '--repo', dir], { encoding: 'utf8' });
      assert.match(`${check.stdout}${check.stderr}`, /ok\s+\.nen\/last-stop\.json\s+valid nen\.stop\.mark\/v1/, 'nen 1.0 parses the documented marker');
      cases += 1; console.log(`ok ${cases} - nen ${version.stdout.trim()} parses WORKFLOW's marker example`);
    } else {
      console.log(`stop-bell fixture: nen ${version.stdout.trim() || '(absent)'} is not 1.x; the documented /v1 marker is checked for shape only`);
    }
  }
  console.log(`stop-bell fixture: ${cases} cases passed (one bell per gate, hour-old gates still ring, per-gate clears, off consumed, unreadable untouched, 0.26 and no-nen fallbacks, outside git, the real marking form, idle exit, hung and TERM-ignoring rungs bounded per rung and per run, the nen 1.0 /v1 listing)`);
} finally {
  rmSync(temp, { recursive: true, force: true });
}
