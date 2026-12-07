// Edge scheme for the CEEC drill (the user's personal edge lettering, which
// differs from the corner scheme in pairs.js). 12 edge pieces, two stickers
// each; the buffer piece KU never appears in memo — same role C/J/M play for
// corners. That leaves 22 target letters and 462 possible letter pairs
// (440 cross-piece ordered combos + 22 doubles). Same memo rules as corners:
// no repeated letters within one string, consecutive targets never share a
// piece, and an odd target count doubles the final letter (parity marker).
export const EDGE_PIECES = ["AY", "BM", "CI", "DE", "FL", "JP", "NT", "RH", "GZ", "OV", "SW"];
export const EDGE_BUFFER = "KU";
// Every memo-able sticker letter, sorted (all 24 minus the buffer's K and U).
export const EDGE_TARGETS = "ABCDEFGHIJLMNOPRSTVWYZ".split("");
// letter -> the other sticker on the same piece (forbids same-piece targets).
export const EDGE_PARTNER = {};
for (const p of [...EDGE_PIECES, EDGE_BUFFER]) {
	EDGE_PARTNER[p[0]] = p[1];
	EDGE_PARTNER[p[1]] = p[0];
}
