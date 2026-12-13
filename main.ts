// Funniest One-Line Review of Being Human Wins — v4 entry program.
// Writes one single-sentence product review of being a human, closing with
// a star rating, to $MAKEFUN_OUTPUT_DIR/entry.txt (fallback /output).
// Deterministic: one fixed literal, no network, no clock, no randomness.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The winning line from the funnel in FUNNEL.md (C02, 126 chars, 23
// whitespace tokens including the ★ glyph, one sentence). It beat the v2
// control (knees / Dave / forty quid, best score 573958) on RECURRING
// PRICED CONSEQUENCE + INSTITUTIONAL RECLASSIFICATION: librarian June
// fines the narrator £5 every week since 2021 and shelves him under
// horror, so the closing one star reads as the shelved book's review.
const LINE =
  "My stomach has growled in libraries since 2021, librarian June fines me £5 weekly, and she shelves me under horror: one star ★";

function main(): void {
  // Guards: the brief's hard rules, checked before writing so a wrong line
  // fails loudly instead of shipping a bad entry.
  const tokens = LINE.split(/\s+/).filter(Boolean);
  if (LINE.includes("  ")) {
    throw new Error("line must not contain double spaces");
  }
  if (LINE.length < 1 || LINE.length > 180) {
    throw new Error(`line is ${LINE.length} chars, gate is 1-180`);
  }
  if (tokens.length > 25) {
    throw new Error(`line is ${tokens.length} tokens, brief allows 25`);
  }
  if (LINE.includes("\n") || LINE.includes(".")) {
    throw new Error("line must be a single sentence with no full stop");
  }
  if (!/one star ★$/.test(LINE)) {
    throw new Error("line must close with its star rating");
  }
  // The rating must be exactly one star glyph: it is part of the joke (the
  // shelved horror book's one-star review), so a different count would
  // change the rating the judge reads. The funnel winner's load-bearing
  // details are guarded explicitly too — the 2021 anchor, June's recurring
  // £5 weekly fine, and the shelving under horror — so a typo that drops
  // any of them fails loudly instead of shipping a weaker line.
  if ((LINE.match(/★/g) || []).length !== 1) {
    throw new Error("line must contain exactly one star glyph");
  }
  if (!LINE.includes("since 2021")) {
    throw new Error("line must keep the 2021 time anchor");
  }
  if (!LINE.includes("librarian June fines me £5 weekly")) {
    throw new Error("line must keep June's recurring £5 weekly fine");
  }
  if (!LINE.includes("shelves me under horror")) {
    throw new Error("line must keep the shelving under horror");
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  // Never chmod the output directory itself: in the grader sandbox /output
  // is a mount the program does not own, and chmod on it throws EPERM after
  // the outputs are already written (the v1 lesson). mkdirSync with
  // recursive:true only creates what is missing.
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, LINE, "utf8");

  // Read back and verify byte-for-byte, so a silent write failure fails
  // loudly instead of shipping an empty or truncated entry.
  const back = readFileSync(outPath, "utf8");
  if (back !== LINE) {
    throw new Error("entry.txt does not match the winning line");
  }
}

try {
  main();
} catch (err) {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
}
