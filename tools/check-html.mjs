// Syntax-checks the INLINE script exactly as the browser receives it:
// evaluates the PAGE template literal (so template-parse escapes are applied),
// applies the same token replacements as serve() (bare tokens can produce
// syntax errors after substitution — e.g. a path injected without quotes),
// extracts the served <script> body, and runs node --check on it.
import { readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execSync } from "node:child_process";
import { DEFAULT_PAIRS } from "../src/pairs.js";
import { FRAGMENTS, PASSIVE, ACTIVE, ADV, FIN } from "../src/fragments.js";

const src = readFileSync(new URL("../src/index.js", import.meta.url), "utf8");
const m = src.match(/const PAGE = (`[\s\S]*?`);/);
if (!m) throw new Error("PAGE template not found");
let html = new Function("return " + m[1])();
const sm0 = html.match(/<script>([\s\S]*?)<\/script>/);
if (!sm0) throw new Error("inline <script> not found");
const tokens = html.match(/__[A-Z_]+_JSON__/g) || [];
for (const t of tokens) {
	const v = { __PAIRS_JSON__: JSON.stringify(DEFAULT_PAIRS), __PIECES_JSON__: JSON.stringify([[1]]), __STORY_JSON__: JSON.stringify({ frags: FRAGMENTS, passive: PASSIVE, active: ACTIVE, adv: ADV, fin: FIN }), __BASE_JSON__: JSON.stringify("/memo-trainer"), __TWISTS_JSON__: JSON.stringify({ words: { CF: "x" }, order: ["F"], prefixes: ["C"] }), __COMMS_JSON__: JSON.stringify({ order: ["A", "B"], names: { A: "UBL", B: "UBR" }, cornerOf: { A: "BLU", B: "BRU" }, algs: { AB: "[R' D' R, U']" } }), __CN_JSON__: JSON.stringify({ tones: [], pairs: { "11": { h: "今" } }, minimal: [], sandhi: [], mistakes: [], videos: [] }) }[t];
	if (v === undefined) throw new Error("token served() does not replace: " + t);
	html = html.replace(t, () => v);
}
const sm = html.match(/<script>([\s\S]*?)<\/script>/);
if (!sm) throw new Error("inline <script> not found");
const tmp = join(tmpdir(), "mt-served-inline.js");
writeFileSync(tmp, sm[1]);
execSync(`node --check "${tmp}"`, { stdio: "inherit" });
console.log("served inline script OK (" + sm[1].length + " chars, " + tokens.length + " tokens substituted)");
