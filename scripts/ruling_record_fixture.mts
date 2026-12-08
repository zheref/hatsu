#!/usr/bin/env node
// zheref/hatsu#443: fixture for scripts/ruling_record.mts. Hermetic cases use synthetic rosters, records
// and a stub nen (its `repo resolve` included, so reference coding is hermetic too); the last cases run
// the REAL nen (NEN, else `nen` on PATH; unit-tests.yml hands its verified binary) through record ->
// export -> render -> check in a throwaway git repository, one coded render against this checkout's
// nen/repos.json, and the check over the live roster. HR-368's cases (zheref/hatsu#506) move the stub registry under a landed row.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./ruling_record.mts', import.meta.url));
const scratch = mkdtempSync(join(tmpdir(), 'hatsu-ruling-record-'));
const scanRepo = join(scratch, 'inventory');
const scanOrigin = join(scratch, 'inventory-origin.git');
const ghBin = join(scratch, 'gh-bin');
const ghData = join(scratch, 'gh-data');
const scanSlug = 'fixture/hatsu';

function git(args: string[], cwd = scanRepo): string {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trim();
}

function initInventory(): void {
  mkdirSync(scanRepo);
  mkdirSync(ghBin);
  mkdirSync(ghData);
  git(['init', '--bare', '-q', scanOrigin], scratch);
  git(['init', '-q', '-b', 'main']);
  git(['config', 'user.name', 'Ruling Fixture']);
  git(['config', 'user.email', 'fixture@example.invalid']);
  git(['remote', 'add', 'origin', `https://github.com/${scanSlug}.git`]);
  mkdirSync(join(scanRepo, 'nen'));
  writeFileSync(join(scanRepo, 'nen/workflow.json'), JSON.stringify({ branch: { base: 'main' } }));
  copyFileSync(fileURLToPath(new URL('../nen/repos.json', import.meta.url)), join(scanRepo, 'nen/repos.json'));
  roster(join(scanRepo, 'docs'), ['| <a id="hr-383"></a>**HR-383** | A base ruling |']);
  git(['add', '.']);
  git(['commit', '-qm', 'Base roster']);
  git(['push', '-q', scanOrigin, 'main']);
  git(['switch', '-qc', 'fixture/ruling']);
  const gh = join(ghBin, 'gh');
  writeFileSync(gh, `#!/bin/sh
case "$*" in
  "api search/issues?q=repo:${scanSlug}+is:pr+is:open")
    case "${'$'}{GH_SCENARIO:-none}" in
      credentials) exit 1 ;;
      rate) exit 2 ;;
      none) printf '%s\\n' '{"total_count":0,"incomplete_results":false}' ;;
      incomplete) printf '%s\\n' '{"total_count":0,"incomplete_results":true}' ;;
      *) printf '%s\\n' '{"total_count":1,"incomplete_results":false}' ;;
    esac ;;
  "pr list --repo ${scanSlug} --state open --limit 1000 --json number,headRefName,isCrossRepository,changedFiles,headRefOid,baseRefName,baseRefOid")
    case "${'$'}{GH_SCENARIO:-none}" in
      none|short-pulls) printf '%s\\n' '[]' ;;
      head-drift|base-drift)
        if [ -f "$GH_FIXTURE_DATA/$GH_SCENARIO.read" ]; then
          rm "$GH_FIXTURE_DATA/$GH_SCENARIO.read"
          cat "$GH_FIXTURE_DATA/$GH_SCENARIO.after.json"
        else
          touch "$GH_FIXTURE_DATA/$GH_SCENARIO.read"
          cat "$GH_FIXTURE_DATA/$GH_SCENARIO.pulls.json"
        fi ;;
      *) cat "$GH_FIXTURE_DATA/${'$'}{GH_SCENARIO}.pulls.json" ;;
    esac ;;
  "api --paginate --slurp repos/${scanSlug}/pulls/572/files?per_page=100")
    if [ "$GH_SCENARIO" = short-files ]; then printf '%s\\n' '[[]]'; else cat "$GH_FIXTURE_DATA/$GH_SCENARIO.files.json"; fi ;;
  "pr diff 572 --repo ${scanSlug}")
    cat "$GH_FIXTURE_DATA/$GH_SCENARIO.diff" ;;
  "api repos/${scanSlug}/compare/"*)
    if [ "$GH_SCENARIO" = merge-base-unread ]; then exit 1; fi
    base=$(cat "$GH_FIXTURE_DATA/$GH_SCENARIO.base-oid")
    head=$(cat "$GH_FIXTURE_DATA/$GH_SCENARIO.head-oid")
    [ "$2" = "repos/${scanSlug}/compare/$base...$head?per_page=1" ] && printf '%s\\n' "$base" ;;
  "api repos/${scanSlug}/contents/docs/ROSTER.md?ref="*)
    base=$(cat "$GH_FIXTURE_DATA/$GH_SCENARIO.base-oid")
    head=$(cat "$GH_FIXTURE_DATA/$GH_SCENARIO.head-oid")
    case "$2" in
      "repos/${scanSlug}/contents/docs/ROSTER.md?ref=$base") cat "$GH_FIXTURE_DATA/$GH_SCENARIO.old.md" ;;
      "repos/${scanSlug}/contents/docs/ROSTER.md?ref=$head") cat "$GH_FIXTURE_DATA/$GH_SCENARIO.new.md" ;;
      *) exit 127 ;;
    esac ;;
  *) exit 127 ;;
esac
`);
  chmodSync(gh, 0o755);
  const gitShim = join(ghBin, 'git');
  writeFileSync(gitShim, `#!/bin/sh
case "$GIT_SCENARIO:$1:$2" in
  'cat-failure:cat-file:--batch-check=%(objecttype)') exit 128 ;;
  'cat-signal:cat-file:--batch-check=%(objecttype)') kill -TERM "$$" ;;
  'ancestor-failure:merge-base:--is-ancestor') exit 128 ;;
  'ancestor-signal:merge-base:--is-ancestor') kill -TERM "$$" ;;
esac
case "$1:$2:$3:$4" in
  ls-remote:--exit-code:origin:*)
    shift 3
    set -- ls-remote --exit-code "$GIT_FIXTURE_ORIGIN" "$@" ;;
  fetch:--no-tags:--no-write-fetch-head:origin)
    shift 4
    set -- fetch --no-tags --no-write-fetch-head "$GIT_FIXTURE_ORIGIN" "$@" ;;
esac
PATH="\${PATH#*:}" exec git "$@"
`);
  chmodSync(gitShim, 0o755);
}

let cases = 0;

interface Run { status: number | null; stdout: string; stderr: string }
function inventoryArgs(args: string[]): string[] {
  return ['render', 'next-id'].includes(args[0] ?? '') ? [...args, '--repo', scanRepo] : args;
}

const inventoryEnv = { PATH: `${ghBin}:${process.env.PATH}`, GH_FIXTURE_DATA: ghData, GH_SCENARIO: 'none', GIT_FIXTURE_ORIGIN: scanOrigin };

function run(args: string[], env: Record<string, string> = {}): Run {
  const r = spawnSync(process.execPath, [script, ...inventoryArgs(args)], { cwd: scratch, encoding: 'utf8', env: { ...process.env, ...inventoryEnv, ...env } });
  return { status: r.status, stdout: String(r.stdout), stderr: String(r.stderr) };
}
function expect(name: string, r: Run, status: number, stdout: RegExp | null = null, stderr: RegExp | null = null): void {
  const detail = `${name}: exit ${r.status}\nstdout: ${r.stdout}\nstderr: ${r.stderr}`;
  assert.equal(r.status, status, detail);
  if (stdout) assert.match(r.stdout, stdout, detail);
  if (stderr) assert.match(r.stderr, stderr, detail);
  if (status === 2) assert.equal(r.stdout.includes('::error'), false, `${name}: a wiring refusal prints no annotation\n${detail}`);
  cases += 1;
  console.log(`ok ${cases} - ${name}`);
}

const base = {
  contract: 'nen.stop.answer/v0.1', id: 'R-2026-10-23-01', effortId: 'opus/kurapika/demo', n: 1, gate: 'G4', row: null,
  who: 'kurapika', question: 'Which text wins when two canon documents disagree?\n',
  options: [
    { key: 'A', label: 'One list (Recommended)', consequence: 'the contract carries it' },
    { key: 'B', label: 'Keep prose', consequence: 'nothing *changes*' },
  ],
  kind: 'picked', pick: 'A', typed: null, answeredAt: '2026-10-23T10:00:00.000Z',
};
type Rec = typeof base | Record<string, unknown>;
const stem = (rec: Rec): string => `${String((rec as { effortId: string }).effortId).replace(/[^A-Za-z0-9._-]/g, '-')}--${(rec as { id: string }).id}`;
function recordFile(dir: string, rec: Rec, name = stem(rec)): string {
  mkdirSync(dir, { recursive: true });
  const path = join(dir, `${name}.json`);
  writeFileSync(path, `${JSON.stringify(rec, null, 2)}\n`);
  return path;
}
function renderRow(path: string, hr: string, status = 'ruled', settles = 'what it settles'): string {
  const r = run(['render', '--record', path, '--hr', hr, '--status', status, '--settles', settles]);
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.trimEnd();
}
function roster(dir: string, rows: string[]): string {
  mkdirSync(dir, { recursive: true });
  const path = join(dir, 'ROSTER.md');
  writeFileSync(path, ['# roster', '', '| HR id | Question | Options | Picked | Status | Settles |', '|---|---|---|---|---|---|', ...rows, ''].join('\n'));
  return path;
}

// A stub nen: answers `stop answer show` from STUB_SHOW (a file) with STUB_EXIT, `repo resolve <token>` from
// STUB_RESOLVE (token -> repos[] or a raw string; absent -> exit 1; STUB_RESOLVE_EXIT forces a code), and logs every argv.
const stubJs = join(scratch, 'stub-nen.mjs');
writeFileSync(stubJs, `import { appendFileSync, readFileSync } from 'node:fs';
appendFileSync(process.env.STUB_LOG, JSON.stringify(process.argv.slice(2)) + '\\n');
if (process.argv[2] === 'repo' && process.argv[3] === 'resolve') {
  if (process.env.STUB_RESOLVE_EXIT) process.exit(Number(process.env.STUB_RESOLVE_EXIT));
  const reply = JSON.parse(readFileSync(process.env.STUB_RESOLVE, 'utf8'))[process.argv[4]];
  if (!reply) process.exit(1);
  process.stdout.write(typeof reply === 'string' ? reply : JSON.stringify({ token: process.argv[4], origin: null, repos: reply }));
  process.exit(0);
}
if (process.argv[4] === 'show') process.stdout.write(readFileSync(process.env.STUB_SHOW, 'utf8'));
else process.stdout.write('recorded R-2026-10-23-09 -> /stub\\n');
process.exit(Number(process.env.STUB_EXIT || 0));
`);
const stub = join(scratch, 'stub-nen');
writeFileSync(stub, `#!/bin/sh\nexec "${process.execPath}" "${stubJs}" "$@"\n`);
chmodSync(stub, 0o755);

function runHistoricalFixture(): void {
  initInventory();
  const d1 = join(scratch, 'd1', 'ruling-records');
  const relay = { ...base, effortId: 'codex/kurapika/direct-matrix-nov2026', id: 'R-2026-12-07-03',
    question: 'Old HR-408, also HR-4080?', options: [{ ...base.options[0], consequence: 'Restore HR-408' }, base.options[1]] };
  const relayFile = recordFile(join(scratch, 'relay'), relay);
  const rendered = renderRow(relayFile, 'HR-425');
  assert.ok(rendered.includes('Old \\[HR-421\\], also HR-4080?'));
  assert.ok(rendered.includes('Restore \\[HR-421\\]'));
  assert.equal(JSON.parse(readFileSync(relayFile, 'utf8')).question, relay.question);
  assert.ok(renderRow(recordFile(join(scratch, 'other'), { ...relay, effortId: relay.effortId.replaceAll('/', '-') }), 'HR-426').includes('Restore HR-408'));
  const picked = recordFile(d1, base);
  const row = renderRow(picked, 'HR-334');
  assert.equal(row, '| <a id="hr-334"></a>**HR-334** · [opus-kurapika-demo--R-2026-10-23-01](ruling-records/opus-kurapika-demo--R-2026-10-23-01.json) | Which text wins when two canon documents disagree? | (A) One list (Recommended) — *the contract carries it* · (B) Keep prose — *nothing \\*changes\\** | picked (A): `One list (Recommended)` | ruled | what it settles |');
  cases += 1; console.log(`ok ${cases} - a pick renders the question, every option with its consequence, and the picked label`);

  const typed = recordFile(join(scratch, 't'), { ...base, id: 'R-2026-10-23-02', kind: 'typed', pick: null, typed: 'Neither | do C\nand say so' });
  assert.match(renderRow(typed, 'HR-335'), /\| typed \(verbatim\): \*"Neither \\\| do C<br>and say so"\* \|/);
  cases += 1; console.log(`ok ${cases} - a typed reply renders verbatim, its line break and pipe kept in the cell`);

  const matched = recordFile(join(scratch, 'm'), { ...base, id: 'R-2026-10-23-03', typed: 'Keep prose', pick: 'B' });
  assert.match(renderRow(matched, 'HR-336'), /\| typed, word for word \(B\): `Keep prose` \|/);
  cases += 1; console.log(`ok ${cases} - a typed reply nen matched to a label renders as that pick, never as verbatim`);

  const tick = recordFile(join(scratch, 'k'), { ...base, id: 'R-2026-10-23-04', options: [{ key: 'A', label: 'run `cleanup`', consequence: 'swept' }] });
  assert.match(renderRow(tick, 'HR-337'), /picked \(A\): `` run `cleanup` `` \|/);
  cases += 1; console.log(`ok ${cases} - a label holding a backtick renders in a double-backtick span`);

  const pre = recordFile(join(scratch, 'p'), { ...base, id: 'R-2026-10-23-07', question: 'Pre-answered under the typed --idle profile (HR-5); no picker was shown.\nSource: idle.source abc123\nRow wrap-up: ask once\n' });
  assert.match(renderRow(pre, 'HR-339'), /\| pre-answered \(idle\.source abc123\) \(A\): `One list \(Recommended\)` \|/);
  cases += 1; console.log(`ok ${cases} - an idle pre-answer renders as pre-answered with its source, never as a pick`);

  const ref = recordFile(join(scratch, 'r'), { ...base, id: 'R-2026-10-23-08', options: [{ key: 'ref', label: 'typed by design (no option)', consequence: 'the typed words are the answer' }], kind: 'typed', pick: null, typed: 'staging-eu' });
  const refRow = renderRow(ref, 'HR-340');
  assert.match(refRow, /\| none: typed by design \| typed \(verbatim\): \*"staging-eu"\* \|/);
  cases += 1; console.log(`ok ${cases} - a row typed by design renders its reference option as none and the answer as typed`);

  const html = recordFile(join(scratch, 'h'), { ...base, id: 'R-2026-10-23-09', question: 'Use <a id="hr-5"></a> or [x](https://e.x)?' });
  const htmlRow = renderRow(html, 'HR-341');
  assert.match(htmlRow, /\| Use &lt;a id="hr-5"&gt;&lt;\/a&gt; or \\\[x\\\]\(https:\/\/e\.x\)\? \|/);
  assert.equal(htmlRow.includes('<a id="hr-5">'), false, 'a record never renders an anchor');
  cases += 1; console.log(`ok ${cases} - markup and link brackets in a record are escaped, never rendered`);

  // PL-05, hermetic: `repo resolve` is the stub's. A `<repository> #N` in the record's prose and the picked
  // label renders coded (code spans too: PL-05 reads inside them); an unknown word, `all` (every
  // repository) and the maintainer's typed words are left as written; a coded slug passes the
  // private-name guard (the named list exempts zheref/akatsuki-ai), and a private one is refused unnamed.
  const one = (repo: string): { repo: string; code: null; kind: string; entry: null }[] => [{ repo, code: null, kind: 'name', entry: null }];
  const resolveMap = join(scratch, 'resolve.json');
  writeFileSync(resolveMap, JSON.stringify({ hatsu: one('zheref/hatsu'), nen: one('zheref/nen'), 'akatsuki-ai': one('zheref/akatsuki-ai'), zzp: one('zheref/zz-private-fixture'),
    all: [...one('zheref/hatsu'), ...one('zheref/nen')], junk: 'not json', bare: '{"token":"bare"}', slugless: one('noslash') }));
  const privList = join(scratch, 'private-list.txt');
  writeFileSync(privList, 'zheref/zz-private-fixture\nzheref/akatsuki-ai\n');
  const refsLog = join(scratch, 'refs-stub.log'); writeFileSync(refsLog, '');
  const refEnv = { NEN: stub, STUB_LOG: refsLog, STUB_RESOLVE: resolveMap, STUB_EXIT: '0' };
  const renderRef = (rec: Rec, env: Record<string, string> = refEnv): Run => run(['render', '--record', recordFile(join(scratch, 'refs'), rec), '--hr', 'HR-342', '--status', 'ruled', '--settles', 'x', '--names-file', privList], env);
  {
    const r = renderRef({ ...base, id: 'R-2026-10-23-10', question: 'hatsu #5 Q1, issue #6, all #3, `run hatsu #4`?', options: [{ key: 'A', label: 'nen #7', consequence: 'akatsuki-ai #8 moves' }], pick: 'A' });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.match(r.stdout, /\| zheref\/hatsu#5 Q1, issue #6, all #3, `run zheref\/hatsu#4`\? \| \(A\) zheref\/nen#7 — \*zheref\/akatsuki-ai#8 moves\* \| picked \(A\): `zheref\/nen#7` \|/);
    cases += 1; console.log(`ok ${cases} - a repository-named #N renders coded in the question, a code span, the options and the picked label; an unknown word and all as written`);
    const t = renderRef({ ...base, id: 'R-2026-10-23-11', question: 'hatsu #5?', kind: 'typed', pick: null, typed: 'hatsu #9 stands' });
    assert.match(t.stdout, /\| zheref\/hatsu#5\? \|.*\| typed \(verbatim\): \*"hatsu #9 stands"\* \|/);
    cases += 1; console.log(`ok ${cases} - the maintainer's typed words are never coded`);
  }
  {
    // HR-368 (zheref/hatsu#506): a nen/repos.json change that moves a landed row's coding fails the lane by
    // HR id until that same PR re-renders the row. One rule whether a reference is renamed, stops resolving
    // or newly resolves; the record and the maintainer's typed words never change.
    const dir = join(scratch, 'hr368');
    const rec = recordFile(join(dir, 'ruling-records'), { ...base, id: 'R-2026-10-27-02', question: 'hatsu #5, nen #6 or bankai #7?', kind: 'typed', pick: null, typed: 'hatsu #9 stands' });
    const recordBytes = readFileSync(rec, 'utf8');
    const renderUnder = (env: Record<string, string>): string => {
      const r = run(['render', '--record', rec, '--hr', 'HR-368', '--status', 'ruled', '--settles', 'x', '--names-file', privList], env);
      assert.equal(r.status, 0, r.stdout + r.stderr);
      return r.stdout.trimEnd();
    };
    const landed = renderUnder(refEnv);
    assert.match(landed, /\| zheref\/hatsu#5, zheref\/nen#6 or bankai #7\? \|/);
    const landedRoster = roster(dir, [landed]);
    expect('HR-368: a landed coded row matches under the registry it landed with', run(['check', '--roster', landedRoster], refEnv), 0, /1 ROSTER rows match their records/);
    const registry = (name: string, map: Record<string, unknown>): Record<string, string> => {
      const file = join(scratch, `resolve-${name}.json`);
      writeFileSync(file, JSON.stringify(map));
      return { ...refEnv, STUB_RESOLVE: file };
    };
    const moves: [string, Record<string, string>][] = [
      ['a renamed repository', registry('renamed', { hatsu: one('zheref/hatsu-next'), nen: one('zheref/nen') })],
      ['a reference that stops resolving', registry('stops', { hatsu: one('zheref/hatsu') })],
      ['a word that newly resolves', registry('starts', { hatsu: one('zheref/hatsu'), nen: one('zheref/nen'), bankai: one('zheref/bankai-handbooks') })],
      ['a word that becomes ambiguous', registry('ambiguous', { hatsu: one('zheref/hatsu'), nen: [...one('zheref/nen'), ...one('zheref/nen-fork')] })],
    ];
    for (const [what, env] of moves) {
      expect(`HR-368: ${what} fails the landed row by HR id, naming the re-render`, run(['check', '--roster', landedRoster], env), 1, /HR-368: the question cell differs from record opus-kurapika-demo--R-2026-10-27-02; if nen\/repos\.json changed, re-render it in this PR \(HR-368\); otherwise the cell was edited by hand: re-render it from the record$/m);
      const again = renderUnder(env);
      expect(`HR-368: ${what}, the row re-rendered in the same PR, passes`, run(['check', '--roster', roster(join(dir, what.replace(/\W+/g, '-')), [again]), '--records', join(dir, 'ruling-records')], env), 0, /1 ROSTER rows match their records/);
      assert.match(again, /\| typed \(verbatim\): \*"hatsu #9 stands"\* \|/, `${what}: the typed words never change\n${again}`);
    }
    {
      const retyped = run(['check', '--roster', roster(join(dir, 'retyped'), [landed.replace(' or bankai #7?', ' or bankai #7 instead?')]), '--records', join(dir, 'ruling-records')], refEnv);
      expect('HR-368: a hand-retyped row under an unchanged registry is a plain mismatch', retyped, 1, /HR-368: the question cell differs from record opus-kurapika-demo--R-2026-10-27-02; re-render it$/m);
      assert.equal(retyped.stdout.includes('nen/repos.json'), false, `a retyped row names no registry cause\n${retyped.stdout}`);
      // Round 2: only a slug the registry knows for the word stands in for it; a hand edit of the slug or
      // the word before an unchanged number is a plain mismatch.
      const probes: [string, string][] = [
        ['a slug edited by hand before an unchanged number', landed.replace('zheref/hatsu#5', 'zheref/evil#5')],
        ['a word edited by hand before an unchanged number', landed.replace('zheref/nen#6', 'nenx #6')],
      ];
      for (const [what, line] of probes) {
        const r = run(['check', '--roster', roster(join(dir, what.replace(/\W+/g, '-')), [line]), '--records', join(dir, 'ruling-records')], refEnv);
        expect(`HR-368: ${what} is a plain mismatch`, r, 1, /HR-368: the question cell differs from record opus-kurapika-demo--R-2026-10-27-02; re-render it$/m);
        assert.equal(r.stdout.includes('nen/repos.json'), false, `${what}: no registry cause\n${r.stdout}`);
      }
    }
    assert.equal(readFileSync(rec, 'utf8'), recordBytes, 'HR-368: the record is never rewritten');
    cases += 1; console.log(`ok ${cases} - HR-368: the record and the maintainer's typed words are unchanged by every re-render`);
  }
  {
    const r = renderRef({ ...base, id: 'R-2026-10-23-12', question: 'zzp #3?' });
    expect('a coded slug naming a private repository is refused, the name never printed', r, 1, /HR-342: record opus-kurapika-demo--R-2026-10-23-12 would be rendered with a private repository/);
    assert.equal((r.stdout + r.stderr).includes('zz-private'), false, `the private name is never printed\n${r.stdout}${r.stderr}`);
  }
  expect('an unparseable exit-0 resolve reply is wiring', renderRef({ ...base, id: 'R-2026-10-23-13', question: 'junk #3?' }), 2, null, /nen repo resolve junk --json did not parse/);
  expect('an exit-0 resolve reply with no repos[] is wiring', renderRef({ ...base, id: 'R-2026-10-23-13', question: 'bare #3?' }), 2, null, /nen repo resolve bare --json carries no repos\[\]/);
  expect('nen failing to resolve a repository word is wiring, never a guess', renderRef({ ...base, id: 'R-2026-10-23-13', question: 'hatsu #3?' }, { ...refEnv, STUB_RESOLVE_EXIT: '2' }), 2, null, /nen repo resolve hatsu could not run \(exit 2\)/);
  expect('an exit-0 resolve reply naming no owner/name is wiring', renderRef({ ...base, id: 'R-2026-10-23-13', question: 'slugless #3?' }), 2, null, /nen repo resolve slugless --json names no owner\/name/);
  {
    const r = renderRef({ ...base, id: 'R-2026-10-23-15', question: 'Which?', options: [{ key: 'A', label: 'nen #7', consequence: 'it lands' }], pick: 'A', typed: 'nen #7' });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.match(r.stdout, /\| \(A\) zheref\/nen#7 — \*it lands\* \| typed, word for word \(A\): `nen #7` \|/);
    cases += 1; console.log(`ok ${cases} - a typed reply matched to a label keeps the maintainer's words in the answer cell; the option is coded`);
  }
  {
    // A guard exit other than 0 or 1 (127: the guard is missing) is wiring, never a private hit: the
    // script runs from a scratch root whose scripts/private_name_check.sh exits as told.
    const fake = join(scratch, 'fake-root');
    mkdirSync(join(fake, 'scripts'), { recursive: true });
    copyFileSync(script, join(fake, 'scripts', 'ruling_record.mts'));
    copyFileSync(fileURLToPath(new URL('./ruling_id_inventory.mts', import.meta.url)), join(fake, 'scripts', 'ruling_id_inventory.mts'));
    writeFileSync(join(fake, 'scripts', 'private_name_check.sh'), 'exit "${FAKE_GUARD_EXIT:-127}"\n');
    const fakeRun = (args: string[], env: Record<string, string>): Run => {
      const r = spawnSync(process.execPath, [join(fake, 'scripts', 'ruling_record.mts'), ...inventoryArgs(args)], { cwd: scratch, encoding: 'utf8', env: { ...process.env, ...inventoryEnv, ...env } });
      return { status: r.status, stdout: String(r.stdout), stderr: String(r.stderr) };
    };
    const rec = recordFile(join(scratch, 'refs'), { ...base, id: 'R-2026-10-23-16', question: 'hatsu #3?' });
    expect('render: a guard exit of 127 is wiring, never a private hit', fakeRun(['render', '--record', rec, '--hr', 'HR-342', '--status', 'ruled', '--settles', 'x'], refEnv), 2, null, /private-name guard could not run \(exit 127\)/);
    const fakeShow = join(scratch, 'fake-show.json');
    writeFileSync(fakeShow, JSON.stringify({ effortId: base.effortId, directory: '/x', records: [base] }));
    expect('export: a guard exit of 3 is wiring, never a private hit', fakeRun(['export', '--effort', base.effortId, '--id', base.id, '--repo', scratch, '--out', join(scratch, 'fake-out')], { NEN: stub, STUB_LOG: refsLog, STUB_SHOW: fakeShow, STUB_EXIT: '0', FAKE_GUARD_EXIT: '3' }), 2, null, /private-name guard could not run \(exit 3\)/);
  }

  const bad = recordFile(join(scratch, 'b'), { ...base, id: 'R-2026-10-23-05', contract: 'nen.stop.answer/v9' });
  {
    const lead = renderRow(picked, 'HR-7', 'superseded by HR-8 (a part; the rest stands)', 'Reverses [HR-3](#hr-3); `models.<surface>.frontier` a|b');
    assert.ok(lead.endsWith('| superseded by HR-8 (a part; the rest stands) | Reverses [HR-3](#hr-3); `models.<surface>.frontier` a\\|b |'), `the lead's cells stay markdown, a pipe escaped\n${lead}`);
    assert.ok(!lead.includes('\\[HR-3') && !lead.includes('&lt;surface'), `the lead's link and code span are not escaped\n${lead}`);
    console.log('ok - the status and settles cells are the lead\'s markdown, only a pipe escaped');
  }
  expect('a record of another contract is refused, never rendered', run(['render', '--record', bad, '--hr', 'HR-1', '--status', 'ruled', '--settles', 'x']), 2, null, /contract is not nen\.stop\.answer\/v0\.1 or nen\.stop\.answer\/v1,/);
  const badPick = recordFile(join(scratch, 'bp'), { ...base, id: 'R-2026-10-23-06', pick: 'Z' });
  expect('a pick that is no option key is refused', run(['render', '--record', badPick, '--hr', 'HR-1', '--status', 'ruled', '--settles', 'x']), 2, null, /pick is none of the option keys/);
  expect('a malformed --hr is refused', run(['render', '--record', picked, '--hr', 'HR-x', '--status', 'ruled', '--settles', 'x']), 2, null, /--hr must be HR-<n>/);
  expect('both settles forms are refused', run(['render', '--record', picked, '--hr', 'HR-1', '--status', 'ruled', '--settles', 'x', '--settles-file', 'y']), 2, null, /exactly one of --settles/);
  expect('an unknown verb is usage', run(['frobnicate']), 2, null, /usage/);

  expect('a rendered row matches its record', run(['check', '--roster', roster(join(scratch, 'd1'), [row])]), 0, /1 ROSTER rows match their records/);
  expect('a retyped question is reported by HR id', run(['check', '--roster', roster(join(scratch, 'd1'), [row.replace('disagree?', 'differ?')])]), 1, /line=5::HR-334: the question cell differs from record opus-kurapika-demo--R-2026-10-23-01/);
  expect('a dropped option is reported', run(['check', '--roster', roster(join(scratch, 'd1'), [row.replace(/ · \(B\)[^|]*/, ' ')])]), 1, /HR-334: the options cell differs/);
  expect('a changed pick is reported', run(['check', '--roster', roster(join(scratch, 'd1'), [row.replace('picked (A)', 'picked (B)')])]), 1, /HR-334: the answer cell differs/);
  expect('an empty status cell is reported', run(['check', '--roster', roster(join(scratch, 'd1'), [row.replace('| ruled |', '|  |')])]), 1, /status and what-it-settles cells must be filled/);
  expect('a record cited by no row is an orphan finding', run(['check', '--roster', roster(join(scratch, 'd1'), ['| plain row |'])]), 1, /record opus-kurapika-demo--R-2026-10-23-01 is cited by no ROSTER row/);
  expect('one record cited twice is a finding', run(['check', '--roster', roster(join(scratch, 'd1'), [row, row.replace(/hr-334/, 'hr-338').replace(/HR-334/, 'HR-338')])]), 1, /cited by 2 rows/);
  expect('a citing line outside the rendered form is a finding', run(['check', '--roster', roster(join(scratch, 'd1'), [row, '| **HR-9** [R-2026-10-23-01](ruling-records/R-2026-10-23-01.json) | x |'])]), 1, /outside the rendered row form/);
  expect('a missing record is unreadable, a finding by HR id', run(['check', '--roster', roster(join(scratch, 'd2'), [row])]), 1, /HR-334: record opus-kurapika-demo--R-2026-10-23-01 is unreadable/);
  const d4 = join(scratch, 'd4', 'ruling-records');
  recordFile(d4, { ...base, effortId: 'other/clone' }, stem(base));
  expect('a record whose effort and id disagree with its file name is a collision', run(['check', '--roster', roster(join(scratch, 'd4'), [row])]), 1, /holds record other-clone--R-2026-10-23-01; a collision/);
  const d5 = join(scratch, 'd5', 'ruling-records');
  recordFile(d5, { ...base, contract: 'nen.stop.answer/v0.2' });
  expect('a record of a newer contract is wiring in check', run(['check', '--roster', roster(join(scratch, 'd5'), [row])]), 2, null, /frozen at the nen pin/);
  // HATSU-W15: nen 1.0 renames the id to nen.stop.answer/v1 with the shape unchanged; that record checks clean.
  const d5v1 = join(scratch, 'd5v1', 'ruling-records');
  recordFile(d5v1, { ...base, contract: 'nen.stop.answer/v1' });
  expect('a nen 1.0 nen.stop.answer/v1 record matches its row', run(['check', '--roster', roster(join(scratch, 'd5v1'), [row])]), 0, /1 ROSTER rows match their records/);
  const d6 = join(scratch, 'd6', 'ruling-records');
  recordFile(d6, base);
  writeFileSync(join(d6, 'x\n::warning::forged.json'), '{}');
  const forged = run(['check', '--roster', roster(join(scratch, 'd6'), [row])]);
  assert.equal(forged.status, 1, forged.stdout);
  assert.equal(/^::warning::/m.test(forged.stdout), false, `a file name never forges an annotation: ${forged.stdout}`);
  cases += 1; console.log(`ok ${cases} - a file name holding a line break forges no annotation`);
  const d7 = join(scratch, 'd7', 'ruling-records');
  recordFile(d7, base);
  writeFileSync(join(d7, `${stem(base)}.json`), 'x\n::warning::forged');
  const parse = run(['check', '--roster', roster(join(scratch, 'd7'), [row])]);
  assert.match(parse.stdout, /is unreadable \(not readable as JSON\)/);
  assert.equal(/^::warning::/m.test(parse.stdout), false, `a parse error never echoes the file: ${parse.stdout}`);
  cases += 1; console.log(`ok ${cases} - a parse failure prints a fixed reason`);
  expect('a roster citing nothing says so, never clean by silence', run(['check', '--roster', roster(join(scratch, 'd3'), ['| plain |'])]), 0, /no ROSTER row cites a record yet/);
  expect('an unreadable roster is wiring', run(['check', '--roster', join(scratch, 'absent.md')]), 2, null, /cannot read/);
  expect('a path holding a comma is wiring', run(['check', '--roster', join(scratch, 'a,b.md')]), 2, null, /comma, colon or line break/);
  writeFileSync(join(scratch, 'not-a-dir'), 'x');
  expect('a records path that is a file is wiring', run(['check', '--roster', roster(join(scratch, 'd3'), ['| plain |']), '--records', join(scratch, 'not-a-dir')]), 2, null, /cannot list/);

  const log = join(scratch, 'stub.log');
  const show = join(scratch, 'show.json');
  writeFileSync(show, JSON.stringify({ effortId: base.effortId, directory: '/x', records: [{ ...base, hostPath: '/Users/someone/private' }] }));
  const stubEnv = { NEN: stub, STUB_LOG: log, STUB_SHOW: show, STUB_EXIT: '0' };
  const names = join(scratch, 'names.txt');
  writeFileSync(names, 'zz-secret\n');
  const picker = { ...base, effortId: relay.effortId, id: 'R-2026-12-07-02' };
  const exportPicker = (effortId: string, label: string): Run => {
    const record = { ...picker, effortId, options: [base.options[0], { ...base.options[1], label }] };
    writeFileSync(show, JSON.stringify({ effortId, records: [record] }));
    return run(['export', '--effort', effortId, '--id', picker.id, '--repo', scratch,
      '--out', join(scratch, 'picker'), '--names-file', names], stubEnv);
  };
  writeFileSync(names, 'mark\n');
  expect('the cleared imperative is admitted only in the original picker', exportPicker(picker.effortId, 'Mark them reading'), 0, /exported/);
  expect('a changed label still gets scanned', exportPicker(picker.effortId, 'Mark another reading'), 1, /private repository/);
  expect('same slug, different effort still gets scanned', exportPicker(picker.effortId.replaceAll('/', '-'), 'Mark them reading'), 1, /private repository/);
  writeFileSync(names, 'zz-secret\n');
  writeFileSync(show, JSON.stringify({ effortId: base.effortId, directory: '/x', records: [{ ...base, hostPath: '/Users/someone/private' }] }));
  const out = join(scratch, 'export');
  const exp = (env: Record<string, string> = stubEnv, id = base.id): Run => run(['export', '--effort', base.effortId, '--id', id, '--repo', scratch, '--out', out, '--names-file', names], env);
  expect('export copies the record nen shows', exp(), 0, /exported R-2026-10-23-01/);
  assert.deepEqual(JSON.parse(readFileSync(join(out, `${stem(base)}.json`), 'utf8')), base, 'only the record\'s own keys are written');
  assert.deepEqual(JSON.parse(readFileSync(log, 'utf8').trim().split('\n').at(-1) ?? '[]'), ['stop', 'answer', 'show', base.effortId, '--repo', scratch, '--json']);
  expect('a second identical export is a no-op', exp(), 0, /already holds/);
  writeFileSync(join(out, `${stem(base)}.json`), '{}\n');
  expect('a conflicting copy is never replaced', exp(), 1, /exists with other content/);
  // HATSU-W15 (HA-PR-#651 review 1): nen 1.0 shows a saved /v0.1 answer as /v1; the held /v0.1 copy is kept.
  const v01Copy = `${JSON.stringify(base, null, 2)}\n`;
  writeFileSync(join(out, `${stem(base)}.json`), v01Copy);
  writeFileSync(show, JSON.stringify({ records: [{ ...base, contract: 'nen.stop.answer/v1' }] }));
  expect('a /v1 re-export of a held /v0.1 copy is a no-op that keeps the copy', exp(), 0, /already holds R-2026-10-23-01 \(as nen\.stop\.answer\/v0\.1; kept\)/);
  assert.equal(readFileSync(join(out, `${stem(base)}.json`), 'utf8'), v01Copy, 'the /v0.1 copy is never rewritten');
  writeFileSync(show, JSON.stringify({ records: [{ ...base, contract: 'nen.stop.answer/v1', question: 'another question' }] }));
  expect('a /v1 record that differs beyond its id still conflicts', exp(), 1, /exists with other content/);
  // HA-PR-#651 re-review: a held copy carrying a key the export never writes is other content, whatever its id.
  writeFileSync(show, JSON.stringify({ records: [{ ...base, contract: 'nen.stop.answer/v1' }] }));
  writeFileSync(join(out, `${stem(base)}.json`), `${JSON.stringify({ ...base, hostPath: '/x' }, null, 2)}\n`);
  expect('a held /v0.1 copy with an extra key still conflicts with its /v1 re-export', exp(), 1, /exists with other content/);
  writeFileSync(show, JSON.stringify({ effortId: base.effortId, directory: '/x', records: [{ ...base, hostPath: '/Users/someone/private' }] }));
  expect('an id not in the ledger is a finding', exp(stubEnv, 'R-2026-10-23-77'), 1, /not in effort/);
  expect('a ledger nen could not read is wiring', exp({ ...stubEnv, STUB_EXIT: '1' }), 2, null, /could not read the ledger \(exit 1\)/);
  writeFileSync(show, JSON.stringify({ records: [{ ...base, id: 'R-2026-10-23-11', typed: 'Ask zz-secret\nfirst', kind: 'typed', pick: null }] }));
  expect('export refuses a record naming a private repository, after a line break', exp(stubEnv, 'R-2026-10-23-11'), 1, /names a private repository/);
  writeFileSync(show, JSON.stringify({ records: [{ ...base, id: 'R-2026-10-23-12', typed: `use ghp_${'a'.repeat(36)}`, kind: 'typed', pick: null }] }));
  expect('export refuses a secret-shaped string', exp(stubEnv, 'R-2026-10-23-12'), 1, /secret-shaped/);
  assert.equal(existsSync(join(out, `${stem(base).replace('01', '12')}.json`)), false, 'nothing is written on a refusal');
  writeFileSync(show, 'not json');
  expect('unparseable nen output is wiring', exp(), 2, null, /did not parse/);

  const decisions = join(scratch, 'decisions.json');
  writeFileSync(decisions, JSON.stringify({ rows: [
    { id: 'wrap-up', class: 'ask-once-per-run', default: 'ask once', preferred: [
      { key: 'A', label: 'run cleanup', consequence: 'swept', recommended: true },
      { key: 'B', label: 'continue', command: 'nothing runs' }] },
    { id: 'publish-offer', class: 'ask-once-per-run', preferred: [{ key: 'A', label: 'publish', consequence: 'published' }] },
    { id: 'merge', class: 'human-gate', gate: 'G2' }] }));
  writeFileSync(log, '');
  expect('a pre-answer records the starred option through nen, the source named', run(['preanswer', '--effort', 'e/1', '--row', 'wrap-up', '--source', 'idle.source abc123', '--repo', scratch, '--decisions', decisions, '--dry-run'], stubEnv), 0, /recorded R-2026-10-23-09/);
  const call = JSON.parse(readFileSync(log, 'utf8').trim()) as string[];
  assert.deepEqual(call.slice(0, 7), ['stop', 'answer', '--record', 'e/1', '--row', 'wrap-up', '--who']);
  assert.deepEqual(call.filter((_, i) => call[i - 1] === '--option'), ['A=run cleanup::swept', 'B=continue::nothing runs']);
  assert.equal(call[call.indexOf('--pick') + 1], 'A');
  assert.equal(call.includes('--dry-run'), true);
  assert.equal(call.includes('--gate'), false, 'an ask-once pre-answer names its row alone');
  cases += 1; console.log(`ok ${cases} - the pre-answer call carries the row, every option, the starred pick and --dry-run`);
  expect('a human-gate row is never pre-answered', run(['preanswer', '--effort', 'e', '--row', 'merge', '--source', 's', '--decisions', decisions], stubEnv), 2, null, /never is \(HR-5\)/);
  expect('a row starring nothing cannot be pre-answered', run(['preanswer', '--effort', 'e', '--row', 'publish-offer', '--source', 's', '--decisions', decisions], stubEnv), 2, null, /stars 0 options/);
  expect('an unknown row is wiring', run(['preanswer', '--effort', 'e', '--row', 'nope', '--source', 's', '--decisions', decisions], stubEnv), 2, null, /not in/);
  expect('a nen refusal passes through', run(['preanswer', '--effort', 'e', '--row', 'wrap-up', '--source', 's', '--decisions', decisions], { ...stubEnv, STUB_EXIT: '2' }), 2);

  // Live: the real nen records, the script exports, renders and checks.
  const nen = process.env.NEN || 'nen';
  const repo = join(scratch, 'live');
  mkdirSync(repo);
  assert.equal(spawnSync('git', ['init', '-q', repo]).status, 0);
  const q = join(repo, 'q.md');
  writeFileSync(q, 'Pick one?\n');
  const typedFile = join(repo, 't.txt');
  writeFileSync(typedFile, 'Neither: ask me again\n');
  const rec = (extra: string[], opts = ['--option', 'A=Go (Recommended)::it lands', '--option', 'B=Hold::nothing lands']): string => {
    const r = spawnSync(nen, ['stop', 'answer', '--record', 'opus/kurapika/live', '--gate', 'G4', '--who', 'kurapika', '--question-file', q,
      ...opts, ...extra, '--repo', repo, '--json'], { encoding: 'utf8' });
    assert.equal(r.status, 0, `nen stop answer: ${r.stderr}`);
    return (JSON.parse(r.stdout) as { record: { id: string } }).record.id;
  };
  const pickedId = rec(['--pick', 'A']);
  const typedId = rec(['--typed-file', typedFile]);
  const designId = rec(['--typed-file', typedFile], ['--option', 'ref=typed by design (no option)::the typed words are the answer']);
  const liveDocs = join(repo, 'docs');
  const ids = [pickedId, typedId, designId];
  for (const id of ids) {
    const r = run(['export', '--effort', 'opus/kurapika/live', '--id', id, '--repo', repo, '--out', join(liveDocs, 'ruling-records'), '--names-file', names]);
    assert.equal(r.status, 0, r.stdout + r.stderr);
  }
  const liveRows = ids.map((id, i) => renderRow(join(liveDocs, 'ruling-records', `opus-kurapika-live--${id}.json`), `HR-${901 + i}`));
  assert.match(liveRows[1] ?? '', /typed \(verbatim\): \*"Neither: ask me again"\*/);
  assert.match(liveRows[2] ?? '', /\| none: typed by design \| typed \(verbatim\)/);
  expect('live: nen records (a typed-by-design row included), the rows render and check against their records', run(['check', '--roster', roster(liveDocs, liveRows)]), 0, /3 ROSTER rows match/);

  {
    // The REAL nen resolves against this checkout's nen/repos.json: the render path the live roster uses.
    const r = run(['render', '--record', recordFile(join(scratch, 'live-refs'), { ...base, id: 'R-2026-10-23-14', question: 'hatsu #5, issue #6?' }), '--hr', 'HR-343', '--status', 'ruled', '--settles', 'x', '--names-file', privList]);
    expect('live: nen repo resolve codes a registry repository and leaves an unknown word', r, 0, /\| zheref\/hatsu#5, issue #6\? \|/);
  }
  const live = fileURLToPath(new URL('../docs/ROSTER.md', import.meta.url));
  expect('the live roster matches every record it cites', run(['check', '--roster', live]), 0, /ruling-record: /);

  console.log(`ruling-record fixture: ${cases} cases passed`);
}

export function runInventoryFixture(): void {
  try {
    initInventory();
    const picked = recordFile(join(scratch, 'picked'), base);
    const typed = recordFile(join(scratch, 'typed'), { ...base, id: 'R-2026-10-23-02', kind: 'typed', pick: null, typed: 'Neither' });
    const scan = (scenario: string) => run(['next-id', '--json'], { GH_SCENARIO: scenario });
    const render = (hr: number, scenario = 'none', record = picked, gitScenario = '') => run(
      ['render', '--record', record, '--hr', `HR-${hr}`, '--status', 'ruled', '--settles', 'what it settles'],
      { GH_SCENARIO: scenario, GIT_SCENARIO: gitScenario });
    for (const gitScenario of ['cat-failure', 'cat-signal']) {
      expect(`an unexpected Git object probe failure refuses allocation (${gitScenario})`,
        run(['next-id', '--json'], { GIT_SCENARIO: gitScenario }), 2, /^$/, /base origin\/main could not be read: git (?:exit 128|SIGTERM)/);
    }
    const configured = `https://github.com/${scanSlug}.git`;
    for (const [destination, status] of [
      [`git@github.com:${scanSlug}.git`, 0],
      ['https://github.com/fixture/different.git', 2],
      ['https://example.invalid/fixture/hatsu.git', 2],
    ] as const) {
      const key = `url.${destination}.insteadOf`;
      git(['config', key, configured]);
      const result = scan('none');
      expect(`an origin URL rewrite to ${destination} exits ${status}`, result, status,
        status === 0 ? /"next":"HR-384"/ : /^$/, status === 2 ? /expected one GitHub fetch URL with the configured repository identity/ : null);
      git(['config', '--unset-all', key]);
    }
    git(['remote', 'set-url', '--add', 'origin', configured]);
    expect('multiple origin fetch URLs refuse allocation', scan('none'), 2, /^$/, /expected one GitHub fetch URL/);
    git(['config', '--unset-all', 'remote.origin.url']);
    git(['config', 'remote.origin.url', configured]);

    const registryPath = join(scanRepo, 'nen/repos.json');
    const registry = readFileSync(registryPath, 'utf8');
    const otherRegistry = JSON.parse(registry.replaceAll('"zheref/hatsu"', '"fixture-org/hatsu"'));
    writeFileSync(registryPath, JSON.stringify(otherRegistry));
    const names = join(scratch, 'names.txt');
    writeFileSync(names, 'fixture-org/private-test-only\n');
    const reference = recordFile(join(scratch, 'reference'), { ...base, question: 'hatsu #5?' });
    const foreignRender = run(['render', '--record', reference, '--hr', 'HR-343', '--status', 'ruled',
      '--settles', 'x', '--names-file', names]);
    expect('the explicit checkout supplies its registry instead of the script checkout',
      foreignRender, 0, /\| fixture-org\/hatsu#5\? \|/);
    writeFileSync(registryPath, registry);

    const rosterPath = join(scanRepo, 'docs/ROSTER.md');
    const baseline = readFileSync(rosterPath, 'utf8');
    const anchor = (id: number): string => `<a id="hr-${id}"></a>**HR-${id}**`;
    const additions = [384, 385, 386, 387].map((n) => `| ${anchor(n)} | Added by a PR |\n`).join('');
    const originalTip = git(['rev-parse', 'HEAD']);
    const pr = {
      number: 572, headRefName: 'someone-else', headRefOid: 'c'.repeat(40), isCrossRepository: false,
      changedFiles: 1, baseRefName: 'main', baseRefOid: originalTip,
    };
    const fixturePull = (scenario: string, claimant: typeof pr, before: string, after: string,
      status: 'added' | 'modified' | 'removed' = 'modified'): void => {
      const oldPath = join(ghData, `${scenario}.old.md`);
      const newPath = join(ghData, `${scenario}.new.md`);
      writeFileSync(oldPath, before);
      writeFileSync(newPath, after);
      const raw = spawnSync('git', ['diff', '--no-index', '--no-color', '--no-ext-diff', '--unified=0', '--', oldPath, newPath],
        { cwd: scratch, encoding: 'utf8' });
      assert.equal(raw.status, 1, raw.stderr);
      const hunks = raw.stdout.slice(raw.stdout.indexOf('@@ '));
      assert.ok(hunks.startsWith('@@ '), 'the roster fixture needs a real hunk');
      const hash = (text: string): string => createHash('sha1').update(`blob ${Buffer.byteLength(text)}\0`).update(text).digest('hex');
      const body = [
        'diff --git a/docs/ROSTER.md b/docs/ROSTER.md',
        `index ${status === 'added' ? '0'.repeat(40) : hash(before)}..${status === 'removed' ? '0'.repeat(40) : hash(after)} 100644`,
        status === 'added' ? '--- /dev/null' : '--- a/docs/ROSTER.md',
        status === 'removed' ? '+++ /dev/null' : '+++ b/docs/ROSTER.md', hunks,
      ].join('\n');
      const file = {
        filename: 'docs/ROSTER.md', status,
        additions: hunks.split('\n').filter((line) => line.startsWith('+')).length,
        deletions: hunks.split('\n').filter((line) => line.startsWith('-')).length,
      };
      writeFileSync(join(ghData, `${scenario}.pulls.json`), JSON.stringify([claimant]));
      writeFileSync(join(ghData, `${scenario}.files.json`), JSON.stringify([[file]]));
      writeFileSync(join(ghData, `${scenario}.diff`), body);
      writeFileSync(join(ghData, `${scenario}.base-oid`), claimant.baseRefOid);
      writeFileSync(join(ghData, `${scenario}.head-oid`), claimant.headRefOid);
    };
    for (const scenario of ['open', 'short-files', 'truncated', 'smuggled', 'fork', 'head-drift', 'base-drift', 'content-mismatch', 'merge-base-unread']) {
      fixturePull(scenario, { ...pr, isCrossRepository: scenario === 'fork' }, baseline, baseline + additions);
    }
    const truncate = join(ghData, 'truncated.diff');
    writeFileSync(truncate, readFileSync(truncate, 'utf8').split('\n').slice(0, -2).join('\n') + '\n');
    const smuggled = join(ghData, 'smuggled.diff');
    writeFileSync(smuggled, readFileSync(smuggled, 'utf8').replace('diff --git a/docs/ROSTER.md b/docs/ROSTER.md', 'diff --git a/other b/other'));
    writeFileSync(join(ghData, 'content-mismatch.new.md'), baseline);

    const literalBefore = baseline + [
      '', '~~~markdown', 'unchanged example', 'unchanged example', 'replace fence', '~~~',
      '', '<!--', 'unchanged comment', 'unchanged comment', 'replace comment', '-->',
      '', 'a code example begins ``', 'unchanged code', 'replace inline', '`` and ends here.',
      '', '    replace indented', '\treplace tab',
      '',
    ].join('\n');
    const literalAfter = literalBefore.replace('replace fence', anchor(999999))
      .replace('replace comment', '<a id="hr-980"></a>**HR-981**')
      .replace('replace inline', anchor(999998))
      .replace('replace indented', anchor(999997))
      .replace('replace tab', anchor(999996));
    const genuine = [
      `${anchor(384)} A paragraph ruling.`,
      `1. ${anchor(385)} A list ruling.`,
      `| A table cell | ${anchor(386)} and ${anchor(387)} are both live. |`,
      '',
    ].join('\n');
    fixturePull('literal-context', { ...pr, isCrossRepository: true }, literalBefore, literalAfter + genuine);
    const visible = scan('literal-context');
    expect('a fork reserves genuine paragraph, list and inline table anchors, including two on a line',
      visible, 0, /"next":"HR-388"/);
    assert.deepEqual(JSON.parse(visible.stdout).seen.filter(({ where }: { where: string }) => where === 'PR #572')
      .map(({ id }: { id: string }) => id), ['HR-384', 'HR-385', 'HR-386', 'HR-387']);
    const listContext = [
      '', '1. A list item.', '', `    ${anchor(388)} A genuine list continuation.`,
      '', `       ${anchor(999999)} An indented example inside the list.`, '',
    ].join('\n');
    fixturePull('list-context', pr, baseline, baseline + listContext);
    expect('list continuation anchors are live while a deeper indented example is literal',
      scan('list-context'), 0, /"next":"HR-389"/);
    fixturePull('context-activation', pr, `${baseline}\n~~~\n${anchor(388)}\n~~~\n`, `${baseline}\n${anchor(388)}\n`);
    expect('removing fence lines makes an unchanged anchor a new holder', scan('context-activation'), 0, /"next":"HR-389"/);
    const liveAnchor = `| ${anchor(384)} | A genuine holder after the fence. |`;
    const literalAnchor = anchor(999999);
    for (const [scenario, lines, hasExample] of [
      ['overindented-fence-close', ['```', '    ```', '```', liveAnchor], false],
      ['tabbed-fence-close', ['```', '\t```', literalAnchor, '   ```', liveAnchor], true],
      ['deeper-quote-fence-close', ['> ~~~', '> > ~~~', `> ${literalAnchor}`, '> ~~~', `> ${liveAnchor}`], true],
      ['quote-tab-fence-close', ['> ~~~', '>     ~~~', `> ${literalAnchor}`, '> \t~~~', `> ${liveAnchor}`], true],
      ['list-relative-fence-close', ['1. ~~~', '       ~~~', `   ${literalAnchor}`, '   ~~~', `    ${liveAnchor}`], true],
      ['list-quote-fence-close', ['1. ~~~', '   > ~~~', `   ${literalAnchor}`, '   ~~~', `    ${liveAnchor}`], true],
    ] as const) {
      fixturePull(scenario, pr, baseline, [baseline, ...lines, ''].join('\n'));
      const next = scan(scenario);
      expect(`a genuine anchor after the closer reserves HR-384 (${scenario})`, next, 0, /"next":"HR-385"/);
      assert.deepEqual(JSON.parse(next.stdout).seen.filter(({ where }: { where: string }) => where === 'PR #572'),
        [{ id: 'HR-384', where: 'PR #572' }]);
      expect(`render names the real PR holder after the closer (${scenario})`,
        render(384, scenario), 1, /^$/, /HR-384 is held by PR #572/);
      if (hasExample) expect(`render ignores the fenced example holder (${scenario})`,
        render(999999, scenario), 0, /\*\*HR-999999\*\*/);
    }
    const containerCases = [
      ['quoted-code-span', ['> A quoted code example starts ``', `> ${literalAnchor}`, '> `` and ends.'], false],
      ['list-code-span', ['1. A list code example starts ``', `   ${literalAnchor}`, '   `` and ends.'], false],
      ['list-quote-fence', ['1. > ~~~', `   > ${literalAnchor}`, '   > ~~~'], false],
      ['quote-list-fence', ['> 1. ~~~', `>    ${literalAnchor}`, '>    ~~~'], false],
      ['sibling-list-items', ['1. A list item starts ``', `2. ${anchor(384)} A live sibling item.`, '   ``'], true],
      ['fence-in-comment', ['<!--', '~~~', '-->', '', `   ${anchor(384)} A live holder after the comment.`], true],
      ['list-after-quote', ['1. A list item.', '   > Quoted context.', '', `    ${anchor(384)} A live list continuation.`], true],
    ] as const;
    const failures: unknown[] = [];
    for (const [scenario, lines, live] of containerCases) {
      fixturePull(scenario, pr, baseline, [baseline, ...lines, ''].join('\n'));
      try {
        expect(`allocation follows the Markdown container (${scenario})`, scan(scenario), 0,
          live ? /"next":"HR-385"/ : /"next":"HR-384"/);
        if (live) expect(`render refuses the live continuation (${scenario})`,
          render(384, scenario), 1, /^$/, /HR-384 is held by PR #572/);
        else expect(`render ignores the contained literal (${scenario})`,
          render(999999, scenario), 0, /\*\*HR-999999\*\*/);
      } catch (error) {
        failures.push(error);
      }
    }
    assert.equal(failures.length, 0, failures.join('\n'));
    fixturePull('added-roster', pr, '', additions, 'added');
    expect('an added roster reads only the immutable head', scan('added-roster'), 0, /"next":"HR-388"/);
    fixturePull('removed-roster', pr, baseline, '', 'removed');
    expect('a removed roster adds no holder and keeps the live base holder', scan('removed-roster'), 0, /"next":"HR-384"/);
    fixturePull('malformed-anchor', pr, baseline, baseline + '<a id="hr-980"></a>**HR-981**\n');
    expect('a malformed live anchor fails closed', scan('malformed-anchor'), 2, /^$/, /a ruling anchor and its HR id disagree/);
    for (const [scenario, moved] of [
      ['head-drift', { ...pr, headRefOid: 'a'.repeat(40) }],
      ['base-drift', { ...pr, baseRefOid: 'b'.repeat(40) }],
    ] as const) {
      writeFileSync(join(ghData, `${scenario}.after.json`), JSON.stringify([moved]));
      const drift = scan(scenario);
      expect(`a PR ${scenario} during the diff read refuses allocation`, drift, 2, null, /PR #572 changed during the inventory/);
      assert.equal(drift.stdout, '');
    }
    for (let round = 1; round <= 3; round += 1) {
      const populated = scan('open');
      expect(`open-PR allocation ${round}/3`, populated, 0, /"next":"HR-388"/);
      assert.deepEqual(JSON.parse(populated.stdout).seen, [
        { id: 'HR-383', where: 'base origin/main' },
        ...[384, 385, 386, 387].map((n) => ({ id: `HR-${n}`, where: 'PR #572' })),
      ]);
      const collision = render(384, 'open');
      expect(`open-PR collision ${round}/3`, collision, 1, null, /HR-384 is held by PR #572/);
      assert.equal(collision.stdout, '');
      expect(`empty-PR allocation ${round}/3`, scan('none'), 0, /"next":"HR-384"/);
    }
    expect('base collisions name the base', render(383), 1, null, /held by base origin\/main/);
    expect('fork PRs are included', scan('fork'), 0, /"next":"HR-388"/);
    for (const scenario of ['credentials', 'rate', 'incomplete', 'short-pulls', 'short-files', 'truncated', 'smuggled', 'content-mismatch', 'merge-base-unread']) {
      const unread = scan(scenario);
      expect(`incomplete read refuses allocation (${scenario})`, unread, 2, null, /could not be read/);
      assert.equal(unread.stdout, '');
    }
    expect('a render with an unread inventory prints no row', render(388, 'rate'), 2, /^$/, /open-PR inventory/);

    // Advance the real origin after the checkout was cut. The stale local base is insufficient.
    const originWriter = join(scratch, 'inventory-origin-writer');
    git(['clone', '-q', '-b', 'main', scanOrigin, originWriter], scratch);
    writeFileSync(join(originWriter, 'docs/ROSTER.md'), baseline + '| <a id="hr-390"></a>**HR-390** | Fresh base |\n');
    git(['add', '.'], originWriter);
    git(['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', 'Advance the base'], originWriter);
    git(['push', '-q', 'origin', 'main'], originWriter);
    expect('allocation uses the fresh origin tip', scan('none'), 0, /"next":"HR-391"/);
    expect('the fresh base owns its newly landed id', render(390), 1, null, /held by base origin\/main/);

    const canonical = recordFile(join(scanRepo, 'docs/ruling-records'), base);
    const original = render(391, 'none', canonical);
    expect('a free HR renders', original, 0, /\*\*HR-391\*\*/);
    writeFileSync(rosterPath, baseline + original.stdout);
    const local = render(391, 'none', canonical);
    expect('a same-record worktree rerender succeeds', local, 0);
    assert.equal(local.stdout, original.stdout);
    expect('a same-record render keeps its id', render(392, 'none', canonical), 1, null, /keeps HR-391 at effort worktree/);
    // HATSU-W15 (HA-PR-#651 review 1): the same record under nen 1.0's /v1 id is one owner, never two.
    const v1Same = recordFile(join(scratch, 'v1-same'), { ...base, contract: 'nen.stop.answer/v1' });
    expect('a /v1 copy of the held /v0.1 record rerenders at its id', render(391, 'none', v1Same), 0);
    expect('a /v1 copy of the held /v0.1 record keeps its id', render(392, 'none', v1Same), 1, null, /keeps HR-391 at effort worktree/);
    expect('moving a record onto an occupied PR id names the requested holder',
      render(384, 'open', canonical), 1, /^$/, /HR-384 is held by PR #572/);
    expect('a new record cannot take the worktree id', render(391, 'none', typed), 1, null, /held by effort worktree/);
    expect('a second unlanded allocation advances past the worktree id', scan('none'), 0, /"next":"HR-392"/);
    const impostor = recordFile(join(scratch, 'impostor'), { ...base, question: 'Another record using the same key?' });
    expect('the record key alone cannot claim an existing row', render(391, 'none', impostor), 1, null, /held by effort worktree/);
    git(['add', '--', 'docs/ROSTER.md']);
    const splitRerender = render(391, 'none', canonical);
    expect('a staged roster and an unstaged export rerender at the existing id', splitRerender, 0);
    assert.equal(splitRerender.stdout, original.stdout);
    writeFileSync(rosterPath, baseline);
    const staged = scan('none');
    expect('a staged-only row is still held', staged, 0, /"next":"HR-392"/);
    assert.deepEqual(JSON.parse(staged.stdout).seen.at(-1), { id: 'HR-391', where: 'effort index' });
    expect('a new record cannot take a staged-only id', render(391, 'none', typed), 1, null, /held by effort index/);
    const stagedRerender = render(391, 'none', canonical);
    expect('a same-record staged rerender succeeds', stagedRerender, 0);
    assert.equal(stagedRerender.stdout, original.stdout);
    expect('a staged-only roster keeps its id with an unstaged export',
      render(392, 'none', canonical), 1, /^$/, /keeps HR-391 at effort index/);
    rmSync(canonical);
    for (const id of [391, 392]) {
      expect(`an unread staged record blocks HR-${id}`, render(id, 'none', picked),
        2, /^$/, /cannot verify record .* for HR-391 at effort index/);
    }
    recordFile(join(scanRepo, 'docs/ruling-records'), base);
    writeFileSync(canonical, 'invalid staged JSON');
    git(['add', '--', 'docs/ruling-records']);
    recordFile(join(scanRepo, 'docs/ruling-records'), base);
    expect('an invalid staged record cannot borrow its working copy', render(391, 'none', canonical),
      2, /^$/, /cannot verify record .* for HR-391 at effort index/);
    git(['add', '--', 'docs/ruling-records']);
    writeFileSync(rosterPath, baseline + original.stdout);
    git(['commit', '-qm', 'Record an effort ruling']);
    const ownHead = git(['rev-parse', 'HEAD']);
    const own = { ...pr, headRefName: 'fixture/ruling', headRefOid: ownHead };
    const divergentHead = git(['rev-parse', 'HEAD'], originWriter);
    const claimants = [
      ['own', own],
      ['same-name-fork', { ...own, isCrossRepository: true }],
      ['same-name-diverged', { ...own, headRefOid: divergentHead }],
      ['same-name-absent', { ...own, headRefOid: 'f'.repeat(40) }],
    ] as const;
    for (const [scenario, claimant] of claimants) {
      fixturePull(scenario, claimant, baseline, baseline + original.stdout);
    }
    const published = render(391, 'own', canonical);
    expect('an own PR holder allows a same-record rerender', published, 0);
    assert.equal(published.stdout, original.stdout);
    expect('a same-name fork still collides', render(391, 'same-name-fork', canonical), 1, null, /held by PR #572/);
    expect('a same-name non-ancestor still collides', render(391, 'same-name-diverged', canonical), 1, null, /held by PR #572/);
    expect('a same-name PR with no local head still collides', render(391, 'same-name-absent', canonical), 1, null, /held by PR #572/);
    for (const gitScenario of ['ancestor-failure', 'ancestor-signal']) {
      expect(`an unexpected Git ancestry probe failure refuses render (${gitScenario})`,
        render(391, 'own', canonical, gitScenario), 2, /^$/, /PR #572 head ancestry could not be read: git (?:exit 128|SIGTERM)/);
    }
    console.log(`ruling-record inventory fixture: ${cases} cases passed`);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { runHistoricalFixture(); } finally { rmSync(scratch, { recursive: true, force: true }); }
}
