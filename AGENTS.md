# memo-trainer

Personal Speffz-style corner memo trainer. Cloudflare Worker serving a single-page app
from `src/index.js` (inline HTML template) with static images from `public/img`.

## Non-negotiable: always deploy
The user wants every change **live immediately** — after finishing any change, run:

```
npx wrangler deploy
```

from this directory, and confirm the live URLs respond (misc.saltmarshaudio.com/memo-trainer…).
Never leave a finished change undeployed.

## Routing (2026-11-23): hostname owned by misc-router
`misc.saltmarshaudio.com` is a custom domain of the **misc-router** worker
(`A:\dev\misc-router`), which dispatches `/memo-trainer*` to this worker via a
service binding and `/nashville*` to the nashville worker. This repo's
wrangler.toml therefore has NO custom_domain route — do not re-add it (it
would steal the hostname back and break the other tools on the subdomain).
Deploying this worker still works exactly the same; requests arrive through
the router untouched.

## Do NOT confuse with other projects
The globally-available `deploy` skill belongs to the **Gitarisina Shop** project (git +
VPS backend + `npm run deploy` frontend) — it is **wrong for memo-trainer** and must not
be invoked here. memo-trainer deploys with plain `npx wrangler deploy` from this
directory, nothing else. There is no git repo, no VPS, no build step in this project.
The user explicitly asked that the two projects never be mixed up.

## Layout
- `src/pairs.js` — pair database (user's personal scheme; source of truth).
- `src/fragments.js` — scene fragments + connector banks for the answer-key story.
- `src/index.js` — the Worker: one inline HTML page, client-side views with URL paths
  (`/memo-trainer` generate, `/memo-trainer/pairs` tinder-style drill with ALL/subset
  chooser, `/memo-trainer/library`, `/memo-trainer/feed` tiktok-style random review,
  `/memo-trainer/chinese` Mandarin tone/vocab flashcards; memo/recall/key are transient).
  Base path = `SECRET_PATH`, injected into the page as `__BASE_JSON__`.
- `src/twists.js` — twist codes (adopted C-prefix system, 14 side-sticker codes).
  Library-only review; excluded from generation, the pairs drill and the exam.
- `src/chinese.js` + `public/data/cn-vocab.json` — the /chinese Mandarin trainer:
  tone-pair grid (20 cells), minimal pairs, sandhi, guide (from the tones-guide PDF)
  and the HSK 3.0 first-1,000-words vocab, which the client fetches from
  `/data/cn-vocab.json` (the worker proxies `/data/*` to ASSETS with a 1h cache).
  Vocab SRS lives in `mt.cn.srs.v1`. Regenerate the vocab JSON with
  `pdftotext -layout "FIRST 1000 Words.pdf" words.txt && python tools/gen-cn-vocab.py words.txt`.
- `src/edges.js` + `docs/CEEC.md` — the CEEC corner-memo→edge-recall trainer was
  removed from the app (2026-12-07); the doc explains it and
  `docs/ceec-module-backup.js.txt` holds the removed client module.
- `public/img/<PAIR>.webp` — 256px 1:1 webp per pair, built by `tools/img/`.
- `tools/img/build.mjs` — downloads picks, crops, resizes. `node build.mjs FV,LA` rebuilds
  only listed pairs. Picks: `tools/img/picks.txt` — **append corrections at the end**;
  the last line per pair wins (deduped race-free by build).
- `tools/img/queries.mjs` — regenerates search queries; OVERRIDES map per pair.
- `tools/check.mjs` — pair/fragment consistency audit.
- `tools/check-html.mjs` — syntax-checks the served inline script AFTER token substitution
  (the PAGE template is a JS template literal: escape backslashes in regexes, e.g. `/\\s+/`;
  injected JSON must be `JSON.stringify`ed).

## Image pipeline conventions
- Source bucket: `https://image-search-mcp-cn-beijing.oss-cn-beijing.aliyuncs.com/image-search-mcp/images-ppt/`
  (filenames come from the image-search MCP). Absolute URLs allowed in picks.txt.
- Per-pair source crops live in `OFFSETS` in build.mjs (square crop before the 1:1 resize).
- Prefer unwatermarked, subject-centered, square-ish sources; contact sheets via `sheets.mjs`.
