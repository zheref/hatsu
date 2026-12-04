import { test, expect, afterAll } from 'vitest';
import { chmodSync, cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, truncateSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fixFor, fixRows, guide, OUTSTANDING, quote, resolveAction, type FixRow } from './tenkai_fixes.ts';
import {
  adoptionRole, CONSUMER_BAD_REF, CONSUMER_UNREADABLE, PROCESS_NO_PIN, readinessRunnerBlocked, readReadinessTemplate, registryText,
} from './tenkai_readiness_policy.mts';

// HA#535: every outstanding Tenkai item names its fix, and a re-run after a fix shows the count going down.
const source = resolve(import.meta.dirname, '..');
const rows = fixRows(source);
const made: string[] = [];
afterAll(() => { for (const dir of made) rmSync(dir, { recursive: true, force: true }); });
function temp(prefix = 'hatsu-tenkai-fixes-') { const dir = mkdtempSync(join(tmpdir(), prefix)); made.push(dir); return dir; }
const tokens = (text: string) => text.match(/<[^<>\s]+>/g) ?? [];
// gh is stubbed to fail, so the runner probe never reaches the network; --visibility overrides it anyway.
const stub = temp();
writeFileSync(join(stub, 'gh'), '#!/bin/sh\nexit 1\n'); chmodSync(join(stub, 'gh'), 0o755);
const env = { ...process.env, PATH: [stub, process.env.PATH].join(delimiter), GH_TOKEN: '', GITHUB_TOKEN: '', GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null' };

function git(repo: string, ...args: string[]) {
  const result = spawnSync('git', ['-C', repo, ...args], { encoding: 'utf8', env });
  expect(result.status, result.stderr).toBe(0);
}
const seat = (verb: string) => ({ unsupported: `PROPOSED SEAT -- replace it. nen shu detect wrote this row because the reference pack proposes no command for '${verb}' on nextjs; nen never invents one.` });
// The shape `nen scaffold new --stack nextjs` writes; `role` registers it, `gitInit: false` keeps the scaffold's own non-repository state.
function scaffold({ role = 'consumers', gitInit = true, dir = temp() }: { role?: string | null; gitInit?: boolean; dir?: string } = {}) {
  const repo = dir;
  mkdirSync(join(repo, 'nen'), { recursive: true });
  writeFileSync(join(repo, 'nen/contract.json'), JSON.stringify({ $schema: 'nen.contract/v0.1', project: { lanes: { nextjs: { stack: 'nextjs', cwd: '.' } }, defaultLane: 'nextjs',
    verbs: { nextjs: { 'ui-test': seat('ui-test'), archive: seat('archive'), release: seat('release'), deploy: seat('deploy') } }, hosts: { '*': ['darwin', 'linux', 'win32'] }, targets: {} } }, null, 2) + '\n');
  writeFileSync(join(repo, 'nen/workflow.json'), JSON.stringify({ $schema: 'nen.workflow/v0.1', branch: { template: '{model}/{persona}/{descriptor}', base: 'main' },
    iteration: { checks: ['build'], lane: 'nextjs' }, tests: { required: ['test'], extra: [] }, coverage: { minimum: 80, recommended: 85, ideal: 90, scope: 'touched' } }, null, 2) + '\n');
  if (role) writeFileSync(join(repo, 'nen/repos.json'), JSON.stringify({ [role]: [{ repo: 'fixture/widget' }] }) + '\n');
  writeFileSync(join(repo, '.gitignore'), '.nen/\nReports/\n');
  if (gitInit) {
    git(repo, 'init', '-q', '-b', 'main');
    git(repo, 'remote', 'add', 'origin', 'https://github.com/fixture/widget.git');
  } else mkdirSync(join(repo, '.git', 'hooks'), { recursive: true });
  return repo;
}
function tenkai(repo: string, mode: string, json = true, extra: string[] = []) {
  const result = spawnSync('bash', [join(source, 'scripts/tenkai_adopt.sh'), mode, '--repo', repo, '--visibility', 'private', '--self-hosted', '0', ...extra, ...(json ? ['--json'] : [])],
    { encoding: 'utf8', env, maxBuffer: 16 * 1024 * 1024 });
  expect([0, 1], result.stderr).toContain(result.status);
  return json ? JSON.parse(result.stdout) : result.stdout;
}

test('readiness inputs distinguish absent declarations from unsafe or malformed files', () => {
  const repo = temp();
  const registry = join(repo, 'nen/repos.json');
  mkdirSync(join(repo, 'nen'));
  expect(adoptionRole(registryText(repo), 'acme/widget')).toEqual({ role: null, digest: null });
  for (const input of ['{"metadata":NaN}', '{"consumers":[],"consumers":[]}', '[]']) {
    writeFileSync(registry, input);
    expect(() => adoptionRole(registryText(repo), 'acme/widget')).toThrow('nen/repos.json must');
  }
  writeFileSync(registry, Buffer.from([0xff]));
  expect(() => registryText(repo)).toThrow('must be UTF-8');
  truncateSync(registry, 2 * 1024 * 1024 + 1);
  expect(() => registryText(repo)).toThrow('exceeds the 2 MiB input limit');
  rmSync(registry);
  expect(spawnSync('mkfifo', [registry], { timeout: 5_000 }).status).toBe(0);
  expect(() => registryText(repo)).toThrow('must be a regular file');
  rmSync(join(repo, 'nen'), { recursive: true });
  symlinkSync(join(source, 'nen'), join(repo, 'nen'));
  expect(() => registryText(repo)).toThrow('unlinked parent directory');

  const templateRoot = temp();
  mkdirSync(join(templateRoot, 'nen'));
  mkdirSync(join(templateRoot, 'templates'));
  // #554: a template renders only with the pin AND the linux-x64 bootstrap checksums.
  writeFileSync(join(templateRoot, 'nen/contract.json'), '{"dependency":{"pinned_ref":"v1"}}');
  const template = join(templateRoot, 'templates/pr-readiness.yml');
  const readiness = readFileSync(join(source, 'templates/pr-readiness.yml'), 'utf8');
  writeFileSync(template, readiness.replaceAll('\n', '\r\n'));
  expect(readReadinessTemplate(templateRoot)).toBeNull();
  const scriptSha256 = 'a'.repeat(64);
  const binarySha256 = 'b'.repeat(64);
  writeFileSync(join(templateRoot, 'nen/contract.json'), JSON.stringify({ dependency: { pinned_ref: 'v1',
    bootstrap: { scriptSha256, sha256: { 'linux-x64': binarySha256 } } } }));
  expect(readReadinessTemplate(templateRoot)).toEqual({ ref: 'v1', scriptSha256, binarySha256, source: readiness });
  writeFileSync(template, Buffer.from([0xff]));
  expect(() => readReadinessTemplate(templateRoot)).toThrow('must be UTF-8');
});

test('ordinary CLI coverage verification refuses changed source and report bytes', () => {
  const repo = temp();
  const helper = join(source, 'scripts/node_cli_coverage_fixture.mts');
  const target = 'scripts/coverage_target.mts';
  const original = 'export const answer = 42;\n';
  mkdirSync(join(repo, 'scripts'));
  writeFileSync(join(repo, target), original);
  const run = (mode: string, ...args: string[]) => spawnSync(process.execPath,
    [helper, mode, 'sample', target, ...args], { cwd: repo, encoding: 'utf8', timeout: 10_000 });
  const captured = run('--capture', '--', process.execPath, target);
  expect(captured.status, captured.stderr).toBe(0);
  expect(run('--verify').status).toBe(0);
  writeFileSync(join(repo, target), original + '// source changed\n');
  const stale = run('--verify');
  expect(stale.status).toBe(1);
  expect(stale.stderr).toContain('LCOV source changed since capture');
  writeFileSync(join(repo, target), original);
  const report = join(repo, 'coverage/sample/cli/lcov.info');
  writeFileSync(report, readFileSync(report, 'utf8') + '\n');
  const changed = run('--verify');
  expect(changed.status).toBe(1);
  expect(changed.stderr).toContain('LCOV report changed since capture');
});

test('every catalogue row is well-formed, and only an owner row takes an answer', () => {
  expect(rows.at(-1)!.fill).toBe('unmapped');
  expect(rows.filter((row) => row.fill === 'unmapped')).toHaveLength(1);
  for (const row of rows) {
    const asked = (row.run ?? []).flatMap(tokens);
    if (row.fill === 'owner') { expect(asked.length, row.id).toBeGreaterThan(0); expect(row.asks ?? [], row.id).toEqual([...new Set(asked)]); }
    else { expect(asked, row.id).toEqual([]); expect(row.asks ?? [], row.id).toEqual([]); }
    if (row.fill === 'default') expect(row.run?.length, row.id).toBeGreaterThan(0);
    // An edit is tenkai § 6c's: only nen/contract.json or nen/workflow.json, and never a run line.
    if (row.fill === 'edit') { expect(row.run ?? [], row.id).toEqual([]); expect(row.edit, row.id).toMatch(/nen\/(contract|workflow|\{file\})\.json/); }
    expect(tokens(row.detect), row.id).toEqual([]);
  }
});

test('engine strings map to a named fix; an unrenderable or unmatched item is unmapped, never a crash', () => {
  const context = { repo: '/tmp/a repo', root: '/opt/hatsu', slug: 'acme/widget' };
  const items = [
    { id: 'release/row', state: 'routed', detail: 'nen/contract.json is absent, so there is no lane to declare a `release` row on yet', action: 'nen scaffold init --repo /tmp/a repo, then re-run' },
    { id: 'release/row', state: 'blocked', detail: '`project.defaultLane` is not declared, so which lane owes the `release` row cannot be derived', action: 'declare project.defaultLane, then re-run' },
    { id: 'release/row', state: 'routed', detail: "product lane 'ios' (stack 'xcode-ios') has absent for `release`; Tenkai cannot call this product release-ready", action: 'choose the destinations' },
    { id: 'release/row', state: 'routed', detail: "lane 'tools''s `release` row is absent. nen owns this file", action: 'declare it at project.verbs.tools.release — the row' },
    { id: 'release/row', state: 'blocked', detail: "this repository's role is not recorded in `nen/repos.json`", action: '' },
    { id: '.github/workflows/pr-readiness.yml', state: 'blocked', detail: "installed, but this repository's slug could not be read", action: 'pass --slug <owner/name>' },
    { id: '.github/workflows/pr-readiness.yml', state: 'blocked', detail: "Hatsu's dependency.pinned_ref is absent or malformed", action: '' },
    { id: '.github/workflows/pr-readiness.yml', state: 'staged', detail: 'not installed, and the policy guard has not registered it yet', action: '' },
    { id: 'effort/review-ledger', state: 'routed', detail: "no branch-keyed review ledger for 'x'", action: '' },
    { id: 'config/defaults', state: 'blocked', detail: 'not read — nen/workflow.json cannot be read safely', action: '' },
    { id: 'config/needed', state: 'routed', detail: '2 value(s) a skill needs have no default: workflow.review.scopes, contract.project.kind; 1 more', action: '' },
    { id: 'workflow/test-results', state: 'routed', detail: '', action: "make lane 'ios' write a Nen-readable test result" },
    { id: 'lane/ios/build', state: 'routed', detail: "iteration.checks requires 'build' on lane 'ios', but no command is declared", action: '' },
    { id: 'lane/ios/archive', state: 'routed', detail: 'declared unsupported: PROPOSED SEAT', action: '' },
    { id: '.github/workflows/pr-readiness.yml', state: 'blocked', detail: "Hatsu's dependency.bootstrap checksums are absent or malformed; the readiness workflow cannot bootstrap Nen", action: '' },
    { id: '.github/workflows/pr-readiness.yml', state: 'blocked', detail: "the readiness checksum check is Linux-only (linux-x64): this repository's readiness pool [self-hosted, macOS, ARM64, pool-mac] cannot pass it; use a self-hosted Linux X64 pool or hosted ubuntu-latest", action: '' },
    { id: '.github/workflows/pr-readiness.yml', state: 'blocked', detail: "this repository's nen/contract.json pins v0.30.0 but carries no valid dependency.bootstrap scriptSha256 / sha256[\"linux-x64\"]; the rendered readiness workflow exits before Nen bootstraps", action: '' },
    { id: '.github/workflows/pr-readiness.yml', state: 'blocked', detail: readinessRunnerBlocked('[self-hosted, macOS, ARM64, pool-mac]', true)!.detail, action: '' },
    { id: '.github/workflows/pr-readiness.yml', state: 'blocked', detail: CONSUMER_UNREADABLE, action: '' },
    { id: '.github/workflows/pr-readiness.yml', state: 'blocked', detail: "this repository's nen/contract.json dependency must be a JSON object; the rendered readiness workflow exits before Nen bootstraps", action: '' },
    { id: '.github/workflows/pr-readiness.yml', state: 'blocked', detail: CONSUMER_BAD_REF, action: '' },
    { id: '.github/workflows/pr-readiness.yml', state: 'blocked', detail: PROCESS_NO_PIN, action: '' },
  ];
  for (const item of items) {
    const fix = fixFor(item, rows, context);
    expect(fix.fill, `${item.id} ${item.detail}`).not.toBe('unmapped');
    for (const command of fix.run) expect(tokens(command).every((token) => fix.asks.includes(token)), command).toBe(true);
    if (fix.run.length) expect(fix.run.join(' '), item.id).toContain("'/tmp/a repo'");
  }
  expect(fixFor(items[0], rows, context).run[0]).toContain('nen scaffold init');
  expect(fixFor(items[1], rows, context).run[0]).toContain('--id contract.project.defaultLane');
  expect(fixFor(items[2], rows, context)).toMatchObject({ fill: 'edit', run: [] });
  expect(fixFor(items[3], rows, context).run[0]).toContain('--pointer /project/verbs/tools/release');
  expect(fixFor(items[8], rows, context).fill).toBe('route');
  expect(fixFor(items[10], rows, context).run).toEqual(['bash /opt/hatsu/scripts/config_values.sh set --repo \'/tmp/a repo\' --id workflow.review.scopes --value <answer-json>',
    'bash /opt/hatsu/scripts/config_values.sh set --repo \'/tmp/a repo\' --id contract.project.kind --value <answer-json>']);
  expect(fixFor(items[6], rows, context)).toMatchObject({ fill: 'route', detect: 'nen schema check --repo /opt/hatsu' });
  expect(fixFor(items[6], rows, context).edit).toContain('dependency.pinned_ref');
  expect(fixFor(items[13], rows, context)).toMatchObject({ fill: 'edit', run: [], detect: "nen schema check --repo '/tmp/a repo'" });
  expect(fixFor(items[14], rows, context)).toMatchObject({ fill: 'route', detect: "bash /opt/hatsu/scripts/tenkai_adopt.sh diagnose --repo '/tmp/a repo'" });
  expect(fixFor(items[14], rows, context).edit).toContain('dependency.bootstrap');
  // #554 Linux-only ruling: a non-Linux readiness pool and a consumer pin without its own digests name their own edits.
  expect(fixFor(items[15], rows, context)).toMatchObject({ fill: 'edit', run: [], guide: 'docs/config/workflow.json.md' });
  expect(fixFor(items[15], rows, context).edit).toContain('[self-hosted, Linux, X64, pool-<id>]');
  expect(fixFor(items[16], rows, context)).toMatchObject({ fill: 'edit', run: [], guide: 'docs/config/contract.json.md' });
  expect(fixFor(items[16], rows, context).edit).toContain('sha256["linux-x64"]');
  // #554 round 2: a kept runner routes to the visibility step, not to a pool edit it cannot use.
  expect(fixFor(items[17], rows, context)).toMatchObject({ fill: 'route', run: [] });
  expect(fixFor(items[17], rows, context).edit).toContain('--visibility <public|private> --self-hosted <n>');
  // QA-18: each consumer-contract refusal maps to its own row, ahead of Hatsu's own pinned_ref row.
  for (const index of [18, 19]) {
    expect(fixFor(items[index], rows, context)).toMatchObject({ fill: 'route', guide: 'docs/config/contract.json.md' });
    expect(fixFor(items[index], rows, context).edit).toContain("this repository's nen/contract.json: one regular");
  }
  expect(fixFor(items[20], rows, context)).toMatchObject({ fill: 'edit', run: [], guide: 'docs/config/contract.json.md' });
  expect(fixFor(items[20], rows, context).edit).toContain('dependency.pinned_ref: a plain git ref');
  expect(fixFor(items[21], rows, context)).toMatchObject({ fill: 'edit', run: [], guide: 'docs/config/contract.json.md' });
  expect(fixFor(items[21], rows, context).edit).toContain('no fallback to Hatsu');
  // A target-controlled lane name never reaches a command: it falls to the catch-all instead.
  expect(fixFor({ id: 'lane/a\nb/build', state: 'routed', detail: 'no command is declared' }, rows, context).fill).toBe('unmapped');
  expect(fixFor({ id: "lane/x';touch y'/build", state: 'routed', detail: 'no command is declared' }, rows, context).fill).toBe('unmapped');
  // Only a well-formed slug is printed; anything else is the owner's placeholder.
  const role = { id: 'scripts/release-publish.sh', state: 'blocked', detail: 'role is not recorded' };
  expect(fixFor(role, rows, { ...context, slug: 'a/b"; rm -rf x' }).edit).toContain('{"repo": "<owner/name>"}');
  expect(fixFor(role, rows, context).edit).toContain('{"repo": "acme/widget"}');
  expect(resolveAction('validate with nen schema check --repo <path>', '/tmp/a repo')).toBe("validate with nen schema check --repo '/tmp/a repo'");
  expect(resolveAction('nen scaffold init --repo /tmp/a repo, then', '/tmp/a repo')).toBe("nen scaffold init --repo '/tmp/a repo', then");
  expect(quote("it's")).toBe(`'it'\\''s'`);
});

test('a catalogue row that cannot render is reported unmapped with its defect', () => {
  const broken: FixRow[] = [{ id: '^x$', detect: 'nen schema check --repo {nowhere}', fill: 'route' }, { id: '^[\\s\\S]*$', detect: 'diagnose {repo}', fill: 'unmapped' }];
  expect(fixFor({ id: 'x', state: 'routed' }, broken, { repo: '/r', root: '/h' })).toMatchObject({ fill: 'unmapped', defect: expect.stringMatching(/\{nowhere\} is not filled/) });
  expect(fixFor({ id: 'y', state: 'routed' }, broken, { repo: '/r', root: '/h' })).toMatchObject({ fill: 'unmapped', detect: 'diagnose /r' });
  const bad = temp();
  mkdirSync(join(bad, 'contracts'));
  writeFileSync(join(bad, 'contracts/tenkai-fixes.json'), JSON.stringify({ fixes: [{ id: '^x$', detect: 'd', fill: 'route' }] }));
  expect(() => fixRows(bad)).toThrow(/last row must be the unmapped catch-all/);
});

test('every item a real engine run reports outstanding names a fix, across repository shapes', () => {
  const shapes: Record<string, string> = {
    'scaffolded product': scaffold(),
    'scaffold before git init': scaffold({ gitInit: false }),
    'process repository': scaffold({ role: 'maintained_tools' }),
    'unregistered repository': scaffold({ role: null }),
  };
  const blocked = scaffold(); writeFileSync(join(blocked, 'nen/workflow.json'), '{ not json'); shapes['unparseable workflow'] = blocked;
  const linked = scaffold(); symlinkSync(temp(), join(linked, 'Reports')); shapes['symlinked Reports'] = linked;
  const noLane = scaffold({ role: 'maintained_tools' });
  const contract = JSON.parse(readFileSync(join(noLane, 'nen/contract.json'), 'utf8')); delete contract.project.defaultLane;
  writeFileSync(join(noLane, 'nen/contract.json'), JSON.stringify(contract)); shapes['no defaultLane'] = noLane;
  const bare = temp(); git(bare, 'init', '-q', '-b', 'main'); shapes['bare repository'] = bare;
  const reader = scaffold(); mkdirSync(join(reader, 'scripts')); symlinkSync(join(source, 'scripts/readiness_ci_verdict.mts'), join(reader, 'scripts/readiness_ci_verdict.mts')); shapes['symlinked reader'] = reader;
  const trailers = scaffold(); mkdirSync(join(trailers, '.github/workflows'), { recursive: true });
  writeFileSync(join(trailers, '.github/workflows/forbidden-commit-trailers.yml'), 'name: hand-written\n');
  const policy = JSON.parse(readFileSync(join(trailers, 'nen/workflow.json'), 'utf8')); policy.commits = { forbiddenTrailers: ['Co-Authored-By'] };
  writeFileSync(join(trailers, 'nen/workflow.json'), JSON.stringify(policy)); shapes['hand-written trailer workflow'] = trailers;
  const gates = scaffold(); writeFileSync(join(gates, 'nen/gates.json'), JSON.stringify({ check_exclusions: [] })); shapes['retired gates key'] = gates;
  const linkedGates = scaffold(); const outside = join(temp(), 'gates.json'); writeFileSync(outside, '{}'); symlinkSync(outside, join(linkedGates, 'nen/gates.json')); shapes['symlinked gates'] = linkedGates;
  const applied = scaffold(); tenkai(applied, 'apply'); shapes['scaffolded product after apply'] = applied;
  for (const [shape, repo] of Object.entries(shapes)) {
    const report = tenkai(repo, 'diagnose');
    const open = report.items.filter((row: any) => OUTSTANDING.includes(row.state));
    expect(report.outstanding, shape).toBe(open.length);
    for (const row of open) {
      expect(row.fix?.fill, `${shape}: ${row.id} ${row.state} — ${row.detail}`).not.toBe('unmapped');
      // Only the trailer policy itself is Tenkai's edit; a hand-written or linked workflow is routed.
      if (row.id.endsWith('forbidden-commit-trailers.yml') && !/forbiddenTrailers/.test(row.detail)) expect(row.fix.fill, `${shape}: ${row.detail}`).toBe('route');
      expect(row.fix.edit ?? row.fix.run[0], `${shape}: ${row.id}`).toBeTruthy();
      expect(row.action ?? '', `${shape}: ${row.id}`).not.toContain('--repo <path>');
    }
    const { defaults, owner, edits, routed, unmapped } = report.guide;
    expect(defaults.length + owner.length + edits.length + routed.length + unmapped.length, shape).toBe(report.outstanding);
    expect(guide(report.items), shape).toEqual(report.guide);
  }
  // The scaffold's own non-repository state routes every git-dependent item to `git init`, not a false fix.
  const pre = tenkai(shapes['scaffold before git init'], 'diagnose');
  for (const id of ['dirs/reports', 'hooks/commit-msg']) expect(pre.items.find((row: any) => row.id === id).fix.run, id).toEqual([`git -C ${quote(realpathSync(shapes['scaffold before git init']))} init`]);
  expect(tenkai(shapes['symlinked reader'], 'diagnose').items.find((row: any) => row.id === 'scripts/readiness_ci_verdict.mts')).toMatchObject({ state: 'blocked', fix: { fill: 'route' } });
  expect(tenkai(shapes['retired gates key'], 'diagnose').items.find((row: any) => row.id === 'gates/retired-keys').fix.edit).toContain('remove check_exclusions');
  expect(tenkai(shapes['symlinked gates'], 'diagnose').items.find((row: any) => row.id === 'gates/retired-keys').fix.edit).toContain('replace a link');
});

test('the report names each fix as a line, quoted, with the guided fill in its groups', () => {
  const repo = scaffold({ dir: join(temp(), 'a repo') });
  const text = tenkai(repo, 'diagnose', false) as string;
  // macOS's temp directory is a symlink: the report prints the real path, quoted, everywhere.
  const shown = quote(realpathSync(repo));
  for (const line of text.split('\n').filter((entry) => entry.includes('--repo '))) expect(line, line).not.toContain(`--repo ${realpathSync(repo)}`);
  expect(text).toContain(`run:    nen schema set --repo ${shown} --file nen/contract.json --pointer /project/verbs/nextjs/build --value <command-json> --gate-change`);
  expect(text).toContain('edit:   nen/contract.json → project.verbs.nextjs.archive: replace the row');
  expect(text).toContain(`detect: nen schema check --repo ${shown}`);
  expect(text).toMatch(/guided fill — Tenkai writes only catalogue defaults and values the owner answered/);
  expect(text).toMatch(/1\. defaults \(\d+\), settling .*:\n {7}bash .*tenkai_adopt\.sh apply --repo /);
  expect(text).toMatch(/2\. owner answers \(\d+\): .* single-quoted in place of its <token>/);
  expect(text).toMatch(/4\. routed to their owner \(\d+\): .*nen\/gates\.json/);
  expect(text).not.toMatch(/5\. unmapped/);
  // The printed guided-fill line runs verbatim, even with a space in the path; it is the line after the heading.
  const lines = text.split('\n');
  const command = lines[lines.findIndex((entry) => entry.startsWith('  1. defaults')) + 1].trim();
  const ran = spawnSync('bash', ['-c', command], { encoding: 'utf8', env });
  expect([0, 1], ran.stderr).toContain(ran.status);
  expect(ran.stdout).toMatch(/item\(s\) outstanding|every item is satisfied/);
});

test('a --hatsu-root without the catalogue still reports: the catalogue is read from the running tree', () => {
  const repo = scaffold();
  const root = temp();
  cpSync(join(source, 'templates'), join(root, 'templates'), { recursive: true });
  cpSync(join(source, 'nen'), join(root, 'nen'), { recursive: true });
  const report = tenkai(repo, 'diagnose', true, ['--hatsu-root', root]);
  expect(report.outstanding).toBeGreaterThan(0);
  for (const row of report.items.filter((item: any) => OUTSTANDING.includes(item.state))) expect(row.fix, row.id).toBeTruthy();
});

test('a re-run after each fix shows the outstanding count going down', () => {
  const repo = scaffold();
  const before = tenkai(repo, 'diagnose');
  // Step 1 of the guided fill: apply writes only defaults and Hatsu seeds, and settles every default item.
  tenkai(repo, 'apply');
  const settled = tenkai(repo, 'diagnose');
  expect(settled.outstanding).toBeLessThan(before.outstanding);
  for (const id of before.guide.defaults) expect(settled.guide.defaults, id).not.toContain(id);
  // Step 2: the owner answers an absent row; the item's own run line, with the answer single-quoted, settles it.
  const build = settled.items.find((row: any) => row.id === 'lane/nextjs/build');
  expect(build.fix.fill).toBe('owner');
  const answer = JSON.stringify({ exe: 'pnpm', argv: ['run', 'build'] });
  const ran = spawnSync('bash', ['-c', build.fix.run[0].replace('<command-json>', quote(answer))], { encoding: 'utf8', env });
  expect(ran.status, ran.stderr).toBe(0);
  const answered = tenkai(repo, 'diagnose');
  expect(answered.items.find((row: any) => row.id === 'lane/nextjs/build').state).toBe('satisfied');
  expect(answered.outstanding).toBe(settled.outstanding - 1);
  // Step 3: Tenkai's § 6c edit replaces a seat after the owner decides; its detect reads it, and the count drops again.
  const archive = answered.items.find((row: any) => row.id === 'lane/nextjs/archive');
  expect(archive.fix).toMatchObject({ run: [], fill: 'edit', detect: `nen schema check --repo ${quote(realpathSync(repo))}` });
  const file = join(repo, 'nen/contract.json');
  const contract = JSON.parse(readFileSync(file, 'utf8'));
  contract.project.verbs.nextjs.archive = { exe: 'pnpm', argv: ['run', 'build'] };
  writeFileSync(file, JSON.stringify(contract, null, 2) + '\n');
  // nen schema check reads every declaration; the item's own file is the line that must read ok.
  expect(spawnSync('bash', ['-c', archive.fix.detect], { encoding: 'utf8', env }).stdout).toMatch(/ok +nen\/contract\.json/);
  const final = tenkai(repo, 'diagnose');
  expect(final.items.find((row: any) => row.id === 'lane/nextjs/archive').state).toBe('satisfied');
  expect(final.outstanding).toBe(answered.outstanding - 1);
});

test('HA#605 AC-1..AC-5: non-blocking adoption notices flag missing declarations and stay silent when present', () => {
  const missingRepo = scaffold();
  // Review scopes present without architecture, no reports.sections, no nen/gates.json, no nen/decisions.json.
  const wfPath = join(missingRepo, 'nen/workflow.json');
  const wf = JSON.parse(readFileSync(wfPath, 'utf8'));
  wf.review = { scopes: { code: { persona: 'nobunaga', tier: 'deep', budget: 2, paths: ['**'] } } };
  writeFileSync(wfPath, JSON.stringify(wf, null, 2) + '\n');

  const jsonReport = tenkai(missingRepo, 'diagnose');
  const noticeIds = jsonReport.notices.map((n: any) => n.id);
  expect(noticeIds).toEqual(['reports.sections', 'review.scopes.architecture', 'nen/gates.json', 'nen/decisions.json']);
  const byId = Object.fromEntries(jsonReport.notices.map((n: any) => [n.id, n]));
  expect(byId['reports.sections'].message).toContain('Rikugan final report cannot render');
  expect(byId['reports.sections'].message).toContain('turn-fast');
  expect(byId['reports.sections'].message).toContain('declare reports.sections');
  expect(byId['review.scopes.architecture'].message).toContain('content-raised totality passes cannot run');
  expect(byId['review.scopes.architecture'].message).toContain('architecture scope');
  expect(byId['nen/gates.json'].message).toContain('nen pr ready');
  expect(byId['nen/decisions.json'].message).toContain('nen stop answer');
  // Non-blocking: outstanding and guide only count items[], never notices.
  expect(jsonReport.outstanding).toBe(jsonReport.items.filter((row: any) => OUTSTANDING.includes(row.state)).length);

  const textReport = tenkai(missingRepo, 'diagnose', false) as string;
  expect(textReport).toContain('non-blocking adoption notices:');
  expect(textReport).toContain('reports.sections');
  expect(textReport).toContain('review.scopes.architecture');
  expect(textReport).toContain('nen/gates.json');
  expect(textReport).toContain('nen/decisions.json');

  // AC-3 & AC-5: when all four declarations exist, notices are empty and text output omits the notices section.
  const completeRepo = scaffold();
  const fullWfPath = join(completeRepo, 'nen/workflow.json');
  const fullWf = JSON.parse(readFileSync(fullWfPath, 'utf8'));
  fullWf.reports = { sections: { turn: { template: 'spiritual-message', blocks: ['masthead'] }, final: { template: 'rikugan', blocks: ['masthead', 'register'] } } };
  fullWf.review = { scopes: { architecture: { persona: 'chrollo', tier: 'deep', budget: 2, paths: ['docs/'] } } };
  const beforeComplete = JSON.stringify(fullWf, null, 2) + '\n';
  writeFileSync(fullWfPath, beforeComplete);
  writeFileSync(join(completeRepo, 'nen/gates.json'), '{}\n');
  writeFileSync(join(completeRepo, 'nen/decisions.json'), '{"rows":[]}\n');

  const cleanJson = tenkai(completeRepo, 'diagnose');
  expect(cleanJson.notices).toEqual([]);
  const cleanText = tenkai(completeRepo, 'diagnose', false) as string;
  expect(cleanText).not.toContain('non-blocking adoption notices:');
  expect(readFileSync(fullWfPath, 'utf8')).toBe(beforeComplete);

  // AC-4 & AC-5 prose parity: catalogue and skill prose agree once and En § 1 documents warm-up notices.
  const catalogue = readFileSync(join(source, 'contracts/config-catalogue.json'), 'utf8');
  const tenkaiSkill = readFileSync(join(source, 'claude/skills/tenkai/SKILL.md'), 'utf8');
  const enSkill = readFileSync(join(source, 'claude/skills/en/SKILL.md'), 'utf8');
  expect(catalogue).toContain('reports.sections — not filled by default and flagged as a non-blocking adoption notice when absent');
  expect(tenkaiSkill).toContain('reports.sections` is not filled by');
  expect(tenkaiSkill).toContain('non-blocking adoption notice');
  expect(enSkill).toContain("relay `tenkai_adopt.sh diagnose --json`'s `notices[]` for `nen/gates.json` and `nen/decisions.json`");

  // HA#560 unknown catalogue stamp row routes to plugin update.
  expect(fixFor({ id: 'pr.sections', state: 'blocked', detail: 'pr.sections: stamp bbbbbbb is newer or unknown to this plugin' }, rows,
    { repo: '/tmp/r', root: source, slug: 'acme/widget' })).toMatchObject({ fill: 'route', edit: expect.stringMatching(/bakuryuha/) });
});

const readinessTemplate = 'templates/pr-readiness.yml';
const readinessConcurrency = 'concurrency:\n  group: pr-readiness-${{ github.event.pull_request.number }}\n  cancel-in-progress: false\n';

test.each([readinessTemplate, '.github/workflows/pr-readiness.yml'])(
  'HA#594 and HA#648: %s preserves active readiness runs for the same PR',
  (path) => {
    const workflow = readFileSync(join(source, path), 'utf8');
    const concurrency = workflow.match(/^concurrency:\n(?:^  [^\n]+\n)+/m)?.[0];
    expect(concurrency).toBe(readinessConcurrency);
  },
);

test('HA#594: the template header explains queuing and routes action_required to Nen', () => {
  const header = readFileSync(join(source, readinessTemplate), 'utf8').split(/^on:/m)[0];
  expect(header).toContain('NON-CANCELLING READINESS');
  expect(header).toContain('pending');
  expect(header).toContain('action_required');
  expect(header).toContain('zheref/nen#659');
});

test.each([
  ['active cancellation', (yaml: string) => yaml.replace(/^  cancel-in-progress:.+$/m, '  cancel-in-progress: true')],
  ['duplicate cancellation key after a comment', (yaml: string) => yaml.replace(/^  cancel-in-progress:.+$/m,
    '$&\n# Repeated policy\n  cancel-in-progress: true')],
  ['second workflow group', (yaml: string) => yaml + '\nconcurrency: duplicate\n'],
  ['job override', (yaml: string) => yaml.replace('  readiness:\n', '  readiness:\n    concurrency: duplicate\n')],
])('HA#594: adoption refuses %s in the readiness template', (_label, mutate) => {
  const root = temp();
  mkdirSync(join(root, 'nen'));
  mkdirSync(join(root, 'templates'));
  cpSync(join(source, 'nen/contract.json'), join(root, 'nen/contract.json'));
  writeFileSync(join(root, readinessTemplate), mutate(readFileSync(join(source, readinessTemplate), 'utf8')));
  expect(() => readReadinessTemplate(root)).toThrow('HA#594');
});

test('HA#648: Tenkai repairs concurrency-only drift on an existing legacy consumer', () => {
  const repo = scaffold();
  const workflow = '.github/workflows/pr-readiness.yml';
  const path = join(repo, workflow);
  const state = (mode: string) => tenkai(repo, mode).items.find((item: { id: string }) => item.id === workflow);
  expect(state('apply').state).toBe('repaired');
  const current = readFileSync(path, 'utf8');
  const cancelling = current.replace('cancel-in-progress: false', 'cancel-in-progress: true');
  expect(cancelling).not.toBe(current);
  writeFileSync(path, cancelling);

  expect(state('diagnose')).toMatchObject({ state: 'drift', detail: expect.stringContaining('readiness concurrency') });
  expect(readFileSync(path, 'utf8')).toBe(cancelling);
  expect(state('apply').state).toBe('repaired');
  expect(readFileSync(path, 'utf8')).toBe(current);
  expect(state('apply').state).toBe('satisfied');
}, 120_000);
