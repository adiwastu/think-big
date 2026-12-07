// Audits the pair database against the user's piece scheme:
// same-piece pairs are impossible, doubles are allowed, buffer letters never appear.
import { DEFAULT_PAIRS as P } from "../src/pairs.js";
import { FRAGMENTS } from "../src/fragments.js";
import { writeFileSync } from "node:fs";

const PIECES = [
	["A", "R", "E"],
	["B", "Y", "N"],
	["C", "J", "M"], // buffer
	["D", "I", "F"],
	["K", "V", "P"],
	["L", "U", "G"],
	["H", "S", "Z"],
	["T", "O", "W"],
];
const grp = {};
for (const [gi, g] of PIECES.entries()) for (const l of g) grp[l] = gi;
const samePiece = (a, b) => a !== b && grp[a] !== undefined && grp[a] === grp[b];

const keys = Object.keys(P);
const bad = keys.filter((k) => !/^[A-Z]{2}$/.test(k));
if (bad.length) throw new Error("Invalid keys: " + bad.join(", "));

const letters = [...new Set(keys.flatMap((k) => [k[0], k[1]]))].sort();
const bufferLetters = PIECES.flatMap((g) => g).filter((l) => !letters.includes(l));
console.log("Total pairs defined:", keys.length);
console.log("Target letters (" + letters.length + "):", letters.join(" "));
console.log("Buffer piece letters (never in memo):", bufferLetters.join(" ") || "none");

const definedSamePiece = keys.filter((k) => samePiece(k[0], k[1]));
console.log(
	"\nDefined pairs that are same-piece (excluded from generation):",
	definedSamePiece.map((k) => k + "=" + P[k]).join(", ") || "none"
);

const universe = [];
for (const a of letters) for (const b of letters) if (!samePiece(a, b)) universe.push(a + b);
const missing = universe.filter((p) => !(p in P));
const byRow = {};
for (const m of missing) (byRow[m[0]] ??= []).push(m);
console.log("\nMissing VALID combos:", missing.length, "of", universe.length, "possible");
for (const a of Object.keys(byRow).sort()) console.log("  " + a + ": " + byRow[a].join(" "));

const doubles = letters.map((l) => l + l);
console.log("Doubles defined:", doubles.filter((d) => d in P).join(" "));
console.log("Doubles missing:", doubles.filter((d) => !(d in P)).join(" ") || "none");

const fragMissing = keys.filter((k) => !(k in FRAGMENTS));
const fragExtra = Object.keys(FRAGMENTS).filter((k) => !(k in P));
console.log("\nStory fragments missing for:", fragMissing.join(" ") || "none");
console.log("Fragments without a pair:", fragExtra.join(" ") || "none");

const seen = {};
const dupes = [];
for (const k of keys) {
	const v = P[k].toLowerCase();
	if (v in seen) dupes.push(k + "=" + P[k] + " (also " + seen[v] + ")");
	else seen[v] = k;
}
console.log("Duplicate images:", dupes.join("; ") || "none");

const dump = keys
	.sort()
	.map((k) => k + "\t" + P[k])
	.join("\n");
writeFileSync(new URL("./pairs-dump.txt", import.meta.url), dump + "\n");
console.log("\nDumped all pairs to tools/pairs-dump.txt");
