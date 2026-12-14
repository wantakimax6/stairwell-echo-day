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
// before the colon and something to do after it.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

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
  // Double spaces would read as a typo to the judge and waste
  // characters from the 140-character budget. Reject them too.
  if (line.includes("  ")) {
    throw new Error("Holiday must not contain double spaces.");
  }
}

async function main(): Promise<void> {
  checkHoliday(HOLIDAY);

  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
  const outputPath = join(outputDir, "entry.txt");

  await mkdir(outputDir, { recursive: true });
  await writeFile(outputPath, HOLIDAY, "utf8");
  console.log(`Wrote ${HOLIDAY.length} characters to ${outputPath}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
