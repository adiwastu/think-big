// Builds contact sheets (grids) from public/img for visual QC.
import { readdirSync } from "node:fs";
import sharp from "sharp";

const files = readdirSync("../../public/img").filter((f) => f.endsWith(".webp")).sort();
const TILE = 110, COLS = 10, ROWS = 10;
const per = COLS * ROWS;

for (let s = 0; s * per < files.length; s++) {
	const batch = files.slice(s * per, (s + 1) * per);
	const W = COLS * TILE, H = ROWS * TILE;
	const comps = [];
	for (let i = 0; i < batch.length; i++) {
		const buf = await sharp(`../../public/img/${batch[i]}`).resize(TILE - 8, TILE - 8, { fit: "cover" }).toBuffer();
		comps.push({
			input: buf,
			left: (i % COLS) * TILE + 4,
			top: Math.floor(i / COLS) * TILE + 4,
		});
	}
	await sharp({ create: { width: W, height: H, channels: 3, background: { r: 255, g: 255, b: 255 } } })
		.composite(comps)
		.png()
		.toFile(`sheet-${s + 1}.png`);
	console.log(`sheet-${s + 1}.png: ${batch.length} images (${batch[0]}..${batch[batch.length - 1]})`);
}
console.log("total:", files.length);
