// Downloads picked images, center-crops 1:1, resizes to 256px, saves as WebP.
import { readFileSync, mkdirSync, existsSync } from "node:fs";
import sharp from "sharp";

const BASE = "https://image-search-mcp-cn-beijing.oss-cn-beijing.aliyuncs.com/image-search-mcp/images-ppt/";
const OUT = "../../public/img";
mkdirSync(OUT, { recursive: true });

const lines = readFileSync("picks.txt", "utf8").split("\n").map((l) => l.trim()).filter(Boolean);
// Per-pair nearest-neighbor pixel-art upscale for tiny wiki sprites (applied
// before the 1:1 resize). Also exempts the pair from the >=150px source check.
const UPSCALE = {
	UZ: 8, // 48x48 Terraria Uzi item sprite -> 384x384
};

// Per-pair source crops (applied before the 1:1 resize) for picks whose subject
// is off-centre in the source image — e.g. WK's Indonesiaball sits left of a Cuba ball.
const OFFSETS = {
	WK: { left: 0, top: 0, width: 810, height: 810 },
	// DN: inset past the blue rounded frame around the shop's product photo.
	DN: { left: 40, top: 40, width: 920, height: 920 },
	// VY: article collage — keep the Viserys half, drop the Hodor half.
	VY: { left: 0, top: 0, width: 720, height: 720 },
	// RP: school facade — left square keeps the REGINA PACIS signage, drops the statue.
	RP: { left: 0, top: 0, width: 800, height: 800 },
	// FV: pedal board — square on the SpinSemiconductor FV-1 chip label.
	FV: { left: 1698, top: 732, width: 1600, height: 1600 },
	// YW: Woolly World screenshot — square on yarn Yoshi in the wide landscape.
	YW: { left: 390, top: 610, width: 620, height: 620 },
	// HO: meme wallpaper — square on the diamond hoe icon, below the caption text.
	HO: { left: 618, top: 380, width: 680, height: 680 },
	// ZR: crystal + matrix sit upper-left on a wide white canvas.
	ZR: { left: 40, top: 100, width: 480, height: 480 },
	// PI: Pieck (AoT still, 1280x720) — square on her face and Marley armband.
	PI: { left: 280, top: 0, width: 720, height: 720 },
	// AW: portrait shot — square on the cloud, below centre.
	AW: { left: 0, top: 420, width: 1500, height: 1500 },
	// CH: autumn aerial — square on the snaking wall, left of centre.
	CH: { left: 694, top: 0, width: 1280, height: 1280 },
	// CN: cartoon worms can occupies the right two-thirds of the frame.
	CN: { left: 290, top: 0, width: 705, height: 705 },
	// CR: Ronaldo mid-siu jump is upper-right of the pitch shot.
	CR: { left: 700, top: 0, width: 820, height: 820 },
	// CS: de_dust crates + doors on the left square of the 16:9 screenshot.
	CS: { left: 180, top: 0, width: 720, height: 720 },
	// CY: Cid-on-skateboard circle sits centre-left of the wide banner.
	CY: { left: 470, top: 190, width: 500, height: 500 },
};

// Optional targeted rebuild: `node build.mjs FV,GV,HO` rebuilds only those pairs.
const only = process.argv[2] ? process.argv[2].split(",") : null;

const entries = lines.map((l) => {
	const [pair, file] = l.split("|");
	// "local:NAME" reads a vendored source asset from src-assets/ (hosts that
	// block bots, e.g. wiki.gg — the file was fetched through a browser once).
	if (file.startsWith("local:")) {
		return { pair, file: file.slice(6), local: true, crop: OFFSETS[pair] };
	}
	// Absolute URLs (e.g. the school's own site) bypass the search-result bucket.
	const url = /^https?:\/\//.test(file) ? file : BASE + file;
	return { pair, file, url, crop: OFFSETS[pair] };
}).filter((e) => !only || only.includes(e.pair));

// Later lines override earlier ones for the same pair (corrections get appended
// at the end of picks.txt) — dedupe so the last pick always wins, race-free.
const finalEntries = [...new Map(entries.map((e) => [e.pair, e])).values()];

const ok = [], failed = [];
const CONC = 8;

async function one(e) {
	try {
		let img, meta;
		if (e.local) {
			img = sharp(readFileSync(`src-assets/${e.file}`));
			meta = await img.metadata();
		} else {
			const res = await fetch(e.url, { headers: { "user-agent": "Mozilla/5.0" } });
			if (!res.ok) throw new Error("HTTP " + res.status);
			const buf = Buffer.from(await res.arrayBuffer());
			if (buf.length < 2000) throw new Error("too small " + buf.length + "B");
			img = sharp(buf);
			meta = await img.metadata();
		}
		if (!meta.width || (meta.width < 150 || meta.height < 150) && !UPSCALE[e.pair]) throw new Error(`too small img ${meta.width}x${meta.height}`);
		if (e.crop) img.extract(e.crop);
		let pipeline = img.rotate();
		if (UPSCALE[e.pair]) {
			const pre = await pipeline.png().toBuffer();
			const m2 = await sharp(pre).metadata();
			pipeline = sharp(pre).resize(Math.round(m2.width * UPSCALE[e.pair]), Math.round(m2.height * UPSCALE[e.pair]), { kernel: "nearest" }).png();
		}
		await pipeline
			.resize(256, 256, { fit: "cover", position: "centre" })
			.webp({ quality: 72 })
			.toFile(`${OUT}/${e.pair}.webp`);
		ok.push(e.pair);
	} catch (err) {
		failed.push(e.pair + " :: " + err.message);
	}
}

async function run(list) {
	for (let i = 0; i < list.length; i += CONC) {
		await Promise.all(list.slice(i, i + CONC).map(one));
		process.stdout.write(`\r${Math.min(i + CONC, list.length)}/${list.length}`);
	}
	process.stdout.write("\n");
}

await run(finalEntries);
console.log(`OK: ${ok.length}  FAILED: ${failed.length}`);
if (failed.length) console.log("FAILED:\n" + failed.join("\n"));
