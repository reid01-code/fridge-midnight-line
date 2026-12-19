import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "I opened the fridge at midnight for water and somehow left with cheese, a pickle, and a new personality that only exists after dark.";
const MAX_CHARS = 280;

type Check = { name: string; ok: boolean; detail: string };

function collectChecks(text: string): Check[] {
  const words = text.trim().split(/\s+/);
  const lower = text.toLowerCase();
  const banned = ["as an ai", "delve", "in conclusion", "at the end of the day", "needless to say"];
  const required = ["fridge", "midnight", "water", "cheese", "pickle", "personality", "after dark"];
  const sentenceEnds = (text.match(/[.!?](?=\s|$)/g) ?? []).length;

  return [
    { name: "length cap", ok: text.length > 0 && text.length <= MAX_CHARS, detail: `${text.length}/${MAX_CHARS}` },
    { name: "single line", ok: !/[\r\n]/.test(text), detail: "no embedded line breaks" },
    { name: "printable ASCII", ok: /^[\x20-\x7e]+$/.test(text), detail: "space through tilde only" },
    { name: "no edge whitespace", ok: text === text.trim(), detail: "trimmed form matches" },
    { name: "word count", ok: words.length >= 15 && words.length <= 40, detail: `${words.length} words` },
    {
      name: "required topic words",
      ok: required.every((w) => lower.includes(w)),
      detail: required.join(", "),
    },
    {
      name: "banned stock phrases",
      ok: banned.every((p) => !lower.includes(p)),
      detail: "none present",
    },
    { name: "one sentence", ok: sentenceEnds === 1 && text.endsWith("."), detail: `${sentenceEnds} sentence end` },
    {
      name: "escalation order",
      ok: lower.indexOf("water") < lower.indexOf("cheese") && lower.indexOf("cheese") < lower.indexOf("personality"),
      detail: "water, then cheese, then personality",
    },
    {
      name: "midnight framing",
      ok: lower.startsWith("i opened the fridge at midnight"),
      detail: "opens at the fridge at midnight",
    },
    {
      name: "errand versus haul",
      ok: lower.includes("for water") && lower.includes("somehow left with"),
      detail: "went for water, left with far more than water",
    },
    {
      name: "three-item haul list",
      ok:
        (text.match(/,/g) ?? []).length === 2 &&
        lower.includes("cheese, a pickle, and") &&
        !text.includes("  "),
      detail: "cheese, a pickle, and one more thing, single-spaced",
    },
  ];
}

function main(): void {
  const checks = collectChecks(LINE);
  const failed = checks.filter((c) => !c.ok);
  if (failed.length > 0) {
    throw new Error(`validation failed: ${failed.map((c) => `${c.name} (${c.detail})`).join("; ")}`);
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (!outDir) throw new Error("MAKEFUN_OUTPUT_DIR is not set");
  mkdirSync(outDir, { recursive: true });

  const payload = LINE + "\n";
  const target = join(outDir, "entry.txt");
  writeFileSync(target, payload, "utf8");

  const back = readFileSync(target, "utf8");
  if (back !== payload) throw new Error("read-back is not byte-identical to payload");
  if (!back.endsWith("\n") || back.endsWith("\n\n")) throw new Error("expected exactly one trailing newline");
  if (back.slice(0, -1).includes("\n")) throw new Error("entry.txt must contain a single line");

  process.stdout.write(payload);
}

main();
