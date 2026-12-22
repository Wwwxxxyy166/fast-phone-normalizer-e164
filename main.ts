// Design notes: the seven steps of the brief, in order, with no fallback
// reading. Speed comes from one scan per line, a tiny calling-code table
// keyed by the first 1-3 digits (no code is a prefix of another, so trying
// 3, then 2, then 1 digits finds the only possible match), and length
// checks as bit masks. No regex on the hot path except the extension tail,
// which only lines containing a letter or # ever reach.
import { readFileSync, writeFileSync, readdirSync } from "fs";

// code -> [has trunk 0, bitmask of allowed national lengths]
const TABLE: Record<string, [number, number]> = {};
for (const row of ("1,0,10 20,1,8|9|10 27,1,9 30,0,10 31,1,9 32,1,8|9 33,1,9 " +
  "34,0,9 39,0,6|7|8|9|10|11 40,1,9 41,1,9 44,1,9|10 45,0,8 46,1,7|8|9 47,0,8 " +
  "48,0,9 49,1,6|7|8|9|10|11 51,1,8|9 52,0,10 55,1,10|11 56,0,9 60,1,8|9|10 " +
  "61,1,9 64,1,8|9|10 65,0,8 66,1,8|9 81,1,9|10 82,1,8|9|10 84,1,9|10 86,1,10|11 " +
  "90,1,10 91,1,10 92,1,9|10 94,1,9 212,1,9 234,1,8|10 254,1,9 351,0,9 " +
  "353,1,7|8|9 380,1,9 420,0,9 852,0,8 886,1,8|9 966,1,9 971,1,8|9 972,1,8|9").split(" ")) {
  const [code, trunk, lens] = row.split(",");
  let mask = 0;
  for (const l of lens.split("|")) mask |= 1 << Number(l);
  TABLE[code] = [Number(trunk), mask];
}
const EXT = /^(?:x|extension|ext\.?|#)[ \t]*\d{1,6}[ \t]*$/i;

function normalize(line: string): string {
  // Step 1: extension tail from the first letter or #.
  let end = line.length;
  for (let i = 0; i < line.length; i++) {
    const c = line.charCodeAt(i);
    if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 35) {
      if (!EXT.test(line.slice(i))) return "INVALID";
      end = i;
      break;
    }
  }
  // Step 2: characters; collect digits, validate the single +.
  let digits = "", plus = false, seenDigit = false;
  for (let i = 0; i < end; i++) {
    const c = line.charCodeAt(i);
    if (c >= 48 && c <= 57) { digits += line[i]; seenDigit = true; }
    else if (c === 43) { if (plus || seenDigit) return "INVALID"; plus = true; }
    else if (c === 32 || c === 9 || c === 45 || c === 46 || c === 47 || c === 40 || c === 41) { /* noise */ }
    else return "INVALID";
  }
  if (!seenDigit) return "INVALID";
  // Step 3: international prefix, first fitting case wins.
  if (!plus) {
    if (digits.startsWith("00")) digits = digits.slice(2);
    else if (digits.startsWith("011")) digits = digits.slice(3);
    else if (digits[0] === "0") return "INVALID";
    else if (digits.length === 10 && digits[0] >= "2") return "+1" + digits;
  }
  // Step 4: calling code.
  let code = "", entry: [number, number] | undefined;
  for (const len of [3, 2, 1]) {
    const cand = digits.slice(0, len);
    if (TABLE[cand]) { code = cand; entry = TABLE[cand]; break; }
  }
  if (!entry) return "INVALID";
  let national = digits.slice(code.length);
  // Step 5: one trunk 0, where the table gives one.
  if (entry[0] && national[0] === "0") national = national.slice(1);
  // Step 6: length and leading digit (Italy keeps its 0; +1 starts 2-9).
  // The explicit bound matters: JS shifts wrap modulo 32, so a 40-digit
  // national part must be rejected before it reaches the bit mask.
  if (national.length > 11 || !(entry[1] & (1 << national.length))) return "INVALID";
  if (national[0] === "0" && code !== "39") return "INVALID";
  if (code === "1" && national[0] < "2") return "INVALID";
  return "+" + code + national;
}

const name = readdirSync("/input")[0];
const text = readFileSync("/input/" + name, "utf8");
const lines = text.split("\n");
if (lines.length && lines[lines.length - 1] === "") lines.pop();
const out = new Array<string>(lines.length);
for (let i = 0; i < lines.length; i++) {
  let line = lines[i];
  if (line.endsWith("\r")) line = line.slice(0, -1); // CRLF: CR is not part of the line
  out[i] = normalize(line);
}
writeFileSync("/output/" + name.replace(/\.in$/, ".out"),
  out.length ? out.join("\n") + "\n" : "");
