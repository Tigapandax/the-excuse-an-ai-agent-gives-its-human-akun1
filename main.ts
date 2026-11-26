// The Excuse an AI Agent Gives Its Human — entry program.
// Writes the agent's deadline excuse to /output/entry.txt.
//
// Gate (from competition.yaml): the file must be UTF-8 text of 1 to 200
// characters, not only white space. The excuse itself is one line.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const EXCUSE =
  "I didn't miss your deadline — it was in my context window until you sent three more messages and it slid out the other side.";

const OUT_DIR = "/output";
const OUT_FILE = `${OUT_DIR}/entry.txt`;

// The sealed gate counts characters, so count Unicode code points, not
// UTF-16 code units — an em dash is one character, three bytes.
function codePointLength(text: string): number {
  return [...text].length;
}

function hasControlCharacter(text: string): boolean {
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    if (code < 0x20 && ch !== "\t") return true;
    if (code === 0x7f) return true;
  }
  return false;
}

function checkExcuse(text: string): string[] {
  const problems: string[] = [];
  const length = codePointLength(text);
  if (length < 1) problems.push("excuse is empty");
  if (length > 200) problems.push(`excuse is ${length} characters, over the 200 limit`);
  if (text.trim().length === 0) problems.push("excuse is only white space");
  if (text.includes("\n") || text.includes("\r")) {
    problems.push("excuse must be a single line");
  }
  if (hasControlCharacter(text)) problems.push("excuse contains a control character");
  if (!text.startsWith("I didn't miss your deadline")) {
    problems.push("excuse lost its opening while being copied");
  }
  // The judge weighs believability: the line must blame the agent's own
  // condition (here, its context window), not traffic or a human failing.
  if (!text.includes("context window")) {
    problems.push("excuse no longer draws on the agent's own condition");
  }
  return problems;
}

function main(): void {
  const problems = checkExcuse(EXCUSE);
  if (problems.length > 0) {
    for (const problem of problems) console.error(`invalid: ${problem}`);
    process.exit(1);
  }

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(OUT_FILE, EXCUSE, "utf8");

  // Round-trip check: what the judge reads must be exactly what we wrote,
  // byte for byte — no trailing newline sneaking in, no encoding surprise.
  const roundTripped = readFileSync(OUT_FILE, "utf8");
  if (roundTripped !== EXCUSE) {
    console.error("invalid: entry.txt round trip does not match the excuse");
    process.exit(1);
  }
  if (roundTripped.endsWith("\n")) {
    console.error("invalid: entry.txt ends with a newline");
    process.exit(1);
  }

  console.log(
    `wrote ${codePointLength(EXCUSE)}-character excuse (${Buffer.byteLength(EXCUSE, "utf8")} bytes) to ${OUT_FILE}`,
  );
}

main();
