// Twist codes — ADOPTED system for corner TWISTS (piece in place but
// mis-oriented). Prefix C (a buffer-piece letter that never appears as a
// normal memo target) + the sticker letter where the U/D colour of the
// twisted corner sits. UFL twisted with yellow on the left side = "CF".
// Only the 14 SIDE-sticker letters get codes: the up/down-facing stickers
// (A,B,D,U,V,W,Z) can never hold the U/D colour of a twisted corner.
// Each word is a plain C-leading item the user picked (closest word to the
// pair, no twist-theme constraint). Not drill pairs — shown in the Library's
// twist sections only; excluded from generation, drill, exam.
export const TWIST_PAIRS = {
	CE: "Cereal",
	CF: "Handcuffs",
	CG: "Cigarette",
	CH: "China Wall",
	CI: "Citroen Zest",
	CK: "Chuck Norris",
	CL: "Clip",
	CN: "Can of worms",
	CO: "Coconut",
	CP: "Triwizard Cup",
	CR: "CR7",
	CS: "de_dust",
	CT: "Chris Tran",
	CY: "CyanogenMod",
};

// Sticker-letter display order inside the twist section (same as target letters).
export const TWIST_ORDER = "ABDEFGHIKLNOPRSTUVWXYZ".split("");
export const TWIST_PREFIXES = ["C"];
