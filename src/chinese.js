// Mandarin trainer data for the /chinese page, distilled from two PDFs:
// "Mandarin tones, from zero to pairs" (the tone method — contour cues,
// the 20-pair grid, sandhi, minimal pairs) and "The first 1,000 words of
// Mandarin" (HSK 3.0 — vocab lives in public/data/cn-vocab.json, generated
// by tools/gen-cn-vocab.py from the same PDF).
// Tone numbers: 1-4 are the four contours, 0 = neutral.
// Note: the guide's grid lists 可以 in the 3rd+4th cell, but kěyǐ is 3rd+3rd
// (same as 你好, already covered) — 马上 mǎshàng is the 3-4 exemplar here.
export const CN = {
	tones: [
		{ n: 1, name: "high", ma: "mā", zi: "妈", desc: "high, flat", cue: "hold a note like a singer, high in your range — the drawn-out \u201cSaaay\u201d a dentist wants" },
		{ n: 2, name: "rising", ma: "má", zi: "麻", desc: "rising", cue: "start mid, rise to high — the questioning \u201cWhat?\u201d when you did not catch something" },
		{ n: 3, name: "low", ma: "mǎ", zi: "马", desc: "low, dipping", cue: "start low-mid, dip to the bottom, barely come back — a hesitant \u201cwell…\u201d; in speech mostly just LOW" },
		{ n: 4, name: "falling", ma: "mà", zi: "骂", desc: "sharp fall", cue: "start high, drop hard and fast — a firm \u201cNo!\u201d Short, decisive, do not trail off" },
		{ n: 0, name: "light", ma: "ma", zi: "吗", desc: "short, light", cue: "no contour of its own — short, unstressed; its pitch is set by the tone before it" },
	],
	pairs: {
		"11": { h: "今天", p: "jīntiān", e: "today" },
		"12": { h: "中国", p: "Zhōngguó", e: "China" },
		"13": { h: "开始", p: "kāishǐ", e: "to begin" },
		"14": { h: "工作", p: "gōngzuò", e: "to work; job" },
		"10": { h: "妈妈", p: "māma", e: "mom" },
		"21": { h: "明天", p: "míngtiān", e: "tomorrow" },
		"22": { h: "学习", p: "xuéxí", e: "to study" },
		"23": { h: "没有", p: "méiyǒu", e: "not have" },
		"24": { h: "学校", p: "xuéxiào", e: "school" },
		"20": { h: "朋友", p: "péngyou", e: "friend" },
		"31": { h: "老师", p: "lǎoshī", e: "teacher" },
		"32": { h: "美国", p: "Měiguó", e: "USA" },
		"33": { h: "你好", p: "nǐ hǎo", e: "hello", sandhi: "spoken 2nd + 3rd (ní hǎo)" },
		"34": { h: "马上", p: "mǎshàng", e: "right away" },
		"30": { h: "我们", p: "wǒmen", e: "we; us" },
		"41": { h: "大家", p: "dàjiā", e: "everyone" },
		"42": { h: "问题", p: "wèntí", e: "problem; question" },
		"43": { h: "电脑", p: "diànnǎo", e: "computer" },
		"44": { h: "现在", p: "xiànzài", e: "now" },
		"40": { h: "谢谢", p: "xièxie", e: "thanks" },
	},
	minimal: [
		{ h: "买", p: "mǎi", e: "to buy", h2: "卖", p2: "mài", e2: "to sell" },
		{ h: "睡觉", p: "shuìjiào", e: "to sleep", h2: "水饺", p2: "shuǐjiǎo", e2: "boiled dumplings" },
		{ h: "问", p: "wèn", e: "to ask", h2: "吻", p2: "wěn", e2: "to kiss" },
		{ h: "眼睛", p: "yǎnjing", e: "eyes", h2: "眼镜", p2: "yǎnjìng", e2: "glasses" },
		{ h: "汤", p: "tāng", e: "soup", h2: "糖", p2: "táng", e2: "sugar" },
		{ h: "熊猫", p: "xióngmāo", e: "panda", h2: "胸毛", p2: "xiōngmáo", e2: "chest hair" },
		{ h: "老师", p: "lǎoshī", e: "teacher", h2: "老实", p2: "lǎoshi", e2: "honest, naive" },
		{ h: "四", p: "sì", e: "four", h2: "死", p2: "sǐ", e2: "to die" },
	],
	sandhi: [
		{ rule: "3rd + 3rd", what: "the first 3rd tone becomes a 2nd tone", ex: "你好 nǐ hǎo → ní hǎo · 很好 hěn hǎo → hén hǎo" },
		{ rule: "不 bù", what: "becomes bú before a 4th tone; stays bù everywhere else", ex: "不是 bú shì · 不要 bú yào · 不好 bù hǎo" },
		{ rule: "一 yī", what: "yí before a 4th tone, yì before tones 1, 2, 3; stays yī alone, in numbers and dates", ex: "一个 yí gè · 一起 yì qǐ · 一天 yì tiān · 第一 dì yī" },
	],
	mistakes: [
		["Putting English sentence intonation on top.", "raising pitch at the end of a question turns your last 4th tone into a 2nd — questions are carried by 吗 and word order, not by pitch"],
		["Over-dipping the 3rd tone.", "the textbook 214 curve appears only in isolation; in sentences it is low and short — aim low, not swoopy"],
		["Starting the 4th tone too low.", "it must begin at the top of your range to have room to fall; a 4th that starts mid sounds like a lazy 3rd"],
		["Learning the tone of the first syllable only.", "learners nail 老 and mumble 师 — learn every word as a pair shape, never as a syllable plus a tail"],
		["Reading tones off pinyin instead of hearing them.", "if you cannot hear the difference between má and mǎ at speed, you cannot produce it reliably — ear training comes first"],
	],
	videos: [
		["Learn Chinese Tone Pairs: How to Practice and Master Mandarin Tones", "Yoyo Chinese · Yangyang Cheng", "the tone-pair method in twelve minutes — this drill is built on it", "https://www.youtube.com/results?search_query=yoyo+chinese+tone+pairs"],
		["Mandarin Pronunciation: Everything You Need to Know in Under 1 Hour", "Mandarin Blueprint", "the whole sound system in one sitting", "https://www.youtube.com/results?search_query=mandarin+pronunciation+everything+you+need+to+know"],
		["The Tones in Mandarin Chinese | Beginner Lesson 2 | HSK 1", "Harbin Mandarin", "classroom-style repeat-after-me drills", "https://www.youtube.com/results?search_query=harbin+mandarin+tones+beginner"],
		["Master Chinese Tones | Pronunciation Training", "Grace Mandarin Chinese", "\u201cSolving the 3rd Tone Myth\u201d + the neutral tone, properly", "https://www.youtube.com/results?search_query=grace+mandarin+master+chinese+tones"],
	],
};
