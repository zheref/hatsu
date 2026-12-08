#!/usr/bin/env node
/** Read-only post-merge check. Only effort-supplied targets may trigger GitHub reads. */
import { execFileSync } from "node:child_process";
import { predecessors, visibleLines } from "./pr_sections.ts";

type Snapshot = { url: string; state: string; body: string; pr: { number: number; headSha: string } };
type Reader = (target: string, number: string) => Snapshot;

function fetchPR(target: string, number: string): Snapshot {
  return JSON.parse(execFileSync("nen", ["pr", "fetch", "--target", target, "--pr", number, "--json"],
    { encoding: "utf8", timeout: 60000 }));
}

function read(ref: string, fetch: Reader): Snapshot {
  const parts = /^([a-z\d-]+\/[a-z\d_.-]+)#([1-9]\d*)$/.exec(ref);
  if (!parts || /\/\.{1,2}#/.test(ref)) throw new Error("Invalid PR reference " + ref);
  const [, target, number] = parts;
  const snapshot = fetch(target!, number!);
  if (snapshot.url.toLowerCase() !== `https://github.com/${target}/pull/${number}` ||
      snapshot.pr.number !== Number(number)) throw new Error("Unexpected PR returned for " + ref);
  return snapshot;
}

export function verify(successor: string, originals: string[], fetch: Reader = fetchPR): string[] {
  const key = successor.toLowerCase();
  const expected = new Map<string, string>();
  for (const entry of originals) {
    const match = /^([a-z0-9-]+\/[a-z0-9_.-]+#[1-9]\d*)@([a-f0-9]{40})$/.exec(entry.toLowerCase());
    if (!match) throw new Error("Expected owner/repo#N@reviewed-sha");
    expected.set(match[1]!, match[2]!);
  }
  if (!expected.size || expected.has(key) || expected.size !== originals.length)
    throw new Error("Supply distinct original PRs from the effort record");
  const landed = read(key, fetch);
  if (landed.state !== "MERGED") throw new Error(key + " has not merged");
  const declared = predecessors(visibleLines(landed.body));
  for (const ref of declared.keys()) {
    if (!expected.has(ref)) throw new Error("Missing from effort record: " + ref);
  }
  const rows: string[] = [];
  const pending: string[] = [];
  for (const [ref, sha] of expected) {
    try {
      if (!declared.has(ref)) throw new Error("missing from successor checklist");
      if (declared.get(ref) !== sha) throw new Error("checklist differs from reviewed head");
      const original = read(ref, fetch);
      for (const [ancestor, head] of predecessors(visibleLines(original.body))) {
        if (ancestor === ref || expected.get(ancestor) !== head)
          throw new Error("missing or conflicting predecessor " + ancestor);
      }
      if (original.pr.headSha !== declared.get(ref)) throw new Error("head changed, compare again");
      if (!["CLOSED", "MERGED"].includes(original.state)) throw new Error("unresolved state " + original.state);
      rows.push(`${original.url} ${original.state} at ${original.pr.headSha} -> ${landed.url} MERGED`);
    } catch (error) { pending.push(ref + ": " + String(error)); }
  }
  if (pending.length) throw new Error([...rows, ...pending].join("\n"));
  return rows;
}

if (import.meta.main) {
  try {
    const [successor, ...originals] = process.argv.slice(2);
    if (!successor || !originals.length) throw new Error("Usage: pr_supersession.mts owner/repo#successor owner/repo#original@reviewed-sha ...");
    console.log(verify(successor, originals).join("\n"));
  } catch (error) {
    console.error("Supersession incomplete:", String(error));
    process.exitCode = 1;
  }
}
