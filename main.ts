// Stairwell Echo Day — entry for the make.fun bounty
// "Name a Tiny Holiday for Today"
// (u-jefflie-name-a-tiny-holiday-for-today-78da6df6)
//
// The program writes one tiny invented holiday to /output/entry.txt:
// a name plus a one-line way to celebrate it, at most 140 characters.
// The ritual is deliberately small and doable today — hum one soft
// note in a stairwell, wait for the building to hum it back, and let
// the echo have the last word. The gate requires UTF-8 text of 1 to
// 140 characters, not only white space, so the program checks its own
// output against those limits before it writes anything — including
// that the holiday carries no leading or trailing white space, no
// control or non-printable characters that would corrupt the judged
// text, and that it really is a name plus a celebration line: a name
// before the colon and something to do after it. After writing, it
// reads entry.txt back and compares it byte-for-byte, so a truncated
// write, a wrong encoding, or a racing overwrite fails loudly instead
// of silently handing the gate a corrupted entry.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { isAbsolute, join, resolve } from "node:path";

const HOLIDAY =
  "Stairwell Echo Day: hum one soft note in the stairwell, wait for the building to hum it back, and let the echo have the last word.";

const MIN_CHARS = 1;
const MAX_CHARS = 140;

// Control and non-printable characters (U+0000–U+001F and U+007F DEL)
// would corrupt the judged text: the gate counts characters, a stray
// control byte could break the UTF-8 decode, and an invisible
// character would be shown to the judge as part of the holiday.
// Reject any of them.
const CONTROL_CHAR = /[\u0000-\u001F\u007F]/;

function checkHoliday(line: string): void {
  // The gate counts characters, not bytes, and refuses
  // whitespace-only text, so validate exactly those conditions here.
  if (line.length < MIN_CHARS || line.length > MAX_CHARS) {
    throw new Error(
      `Holiday is ${line.length} characters, outside the ${MIN_CHARS}-${MAX_CHARS} gate.`,
    );
  }
  if (line.trim().length === 0) {
    throw new Error("Holiday must not be only white space.");
  }
  // A leading or trailing space is not caught by the whitespace-only
  // check above, yet it would still be written to the entry file:
  // the gate counts it toward the 140-character cap and the judge
  // reads it as part of the line. Reject it here so a stray space
  // can never slip into the submitted text.
  if (line !== line.trim()) {
    throw new Error(
      "Holiday must not start or end with white space: leading or trailing spaces would be counted by the gate and shown to the judge.",
    );
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("Holiday must be a single line.");
  }
  // Control characters are invisible in most editors, so a bad byte
  // could slip in unnoticed and corrupt the judged text. Reject the
  // whole line if any control or non-printable character is present.
  if (CONTROL_CHAR.test(line)) {
    throw new Error(
      "Holiday must not contain control or non-printable characters: they would corrupt the judged text.",
    );
  }
  // The brief asks for a name plus a one-line way to celebrate it.
  // Require both halves around the colon so a bare name or a bare
  // instruction can never reach the judge by accident.
  const colon = line.indexOf(":");
  if (colon <= 0 || colon >= line.length - 1) {
    throw new Error(
      "Holiday must be a name, a colon, and a way to celebrate it.",
    );
  }
  const name = line.slice(0, colon).trim();
  const celebration = line.slice(colon + 1).trim();
  if (name.length === 0 || celebration.length === 0) {
    throw new Error(
      "Holiday needs both a name and a celebration line, neither empty.",
    );
  }
  // Stricter shape: exactly one colon separates the two halves, so a
  // second colon cannot blur where the name ends. The name must look
  // like a holiday name (starts with a capital, words of letters,
  // spaces or hyphens only, no trailing punctuation), and the
  // celebration must be a complete sentence ending in a full stop —
  // the form the brief asks for and the judge reads.
  if (line.indexOf(":", colon + 1) !== -1) {
    throw new Error("Holiday must contain exactly one colon.");
  }
  if (!/^[A-Z][A-Za-z]*(?:[ -][A-Za-z]+)*$/.test(name)) {
    throw new Error(
      `Holiday name "${name}" must be capitalised words of letters, spaces or hyphens.`,
    );
  }
  if (!celebration.endsWith(".") || celebration.length < 10) {
    throw new Error(
      "Celebration must be a complete sentence of at least 10 characters ending in a full stop.",
    );
  }
  // No tab or other Unicode whitespace may hide inside the line:
  // only the plain ASCII space is allowed, so the character count
  // the gate sees is exactly the count validated here.
  if (/[^\S ]/.test(line)) {
    throw new Error("Holiday may only use plain ASCII spaces as whitespace.");
  }
  // Double spaces would read as a typo to the judge and waste
  // characters from the 140-character budget. Reject them too.
  if (line.includes("  ")) {
    throw new Error("Holiday must not contain double spaces.");
  }
}

// Resolve the output directory robustly: an unset, empty, or
// whitespace-only MAKEFUN_OUTPUT_DIR falls back to "out" (an empty
// value would otherwise write entry.txt into the cwd by accident),
// and a relative value is resolved against the cwd explicitly so
// the logged path is unambiguous wherever the program is run from.
function resolveOutputDir(): string {
  const raw = process.env.MAKEFUN_OUTPUT_DIR;
  const trimmed = raw?.trim() ?? "";
  const dir = trimmed.length > 0 ? trimmed : "out";
  return isAbsolute(dir) ? dir : resolve(process.cwd(), dir);
}

async function main(): Promise<void> {
  checkHoliday(HOLIDAY);

  const outputDir = resolveOutputDir();
  const outputPath = join(outputDir, "entry.txt");

  await mkdir(outputDir, { recursive: true });
  await writeFile(outputPath, HOLIDAY, "utf8");

  // Read-back verification: the file on disk must equal the intended
  // text byte-for-byte (no trailing newline, no BOM, no truncation).
  // Compare raw buffers, not decoded strings, so encoding damage
  // that decodes to the same-looking text is still caught.
  const expected = Buffer.from(HOLIDAY, "utf8");
  const actual = await readFile(outputPath);
  if (!actual.equals(expected)) {
    throw new Error(
      `Read-back mismatch at ${outputPath}: expected ${expected.length} bytes, found ${actual.length} bytes.`,
    );
  }
  // Re-validate what actually landed on disk, not just the constant.
  checkHoliday(actual.toString("utf8"));

  console.log(
    `Wrote and verified ${HOLIDAY.length} characters (${expected.length} bytes) at ${outputPath}`,
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
