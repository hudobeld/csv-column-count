// CSV column count: for each LF-terminated line, count fields by the
// brief's scanner. A double-quote toggles the in-quotes flag wherever it
// stands, except that a doubled double-quote while inside quotes is one
// literal quote and leaves the flag on. A comma outside quotes starts a
// new field, so fields = outside-quote commas + 1 (empty line = 1).
// Only LF (10), double-quote (34) and comma (44) mean anything; every
// other byte (UTF-8 continuation bytes, NUL, BOM, other separators) is
// inert, so a single byte-wise pass is exact and fast.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const inputName = readdirSync(inputDir)
  .filter((name) => name.endsWith(".in"))
  .sort()[0];
if (!inputName) throw new Error("no .in file in input directory");
const data = readFileSync(join(inputDir, inputName));

const answers: string[] = [];
let inQuotes = false;
let commas = 0;

for (let i = 0; i < data.length; i++) {
  const byte = data[i];
  if (byte === 10) {
    // LF: end of line; the next line starts with the flag off.
    answers.push(String(commas + 1));
    commas = 0;
    inQuotes = false;
  } else if (byte === 34) {
    if (inQuotes && data[i + 1] === 34) {
      i++; // doubled quote inside quotes: literal, flag stays on
    } else {
      inQuotes = !inQuotes;
    }
  } else if (byte === 44 && !inQuotes) {
    commas++;
  }
}

mkdirSync(outputDir, { recursive: true });
const outputName = inputName.slice(0, -3) + ".out";
// One count per input line, each LF-terminated; no extra trailing line.
writeFileSync(
  join(outputDir, outputName),
  answers.length === 0 ? "" : answers.join("\n") + "\n",
);
