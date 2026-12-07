# think BIG !

Personal Speffz-style BLD (blindfolded cubing) memo trainer. One Cloudflare
Worker serving an inline single-page app + static images. No build step.

**Live: https://misc.saltmarshaudio.com/memo-trainer**

- **Generate** — random corner-pair sets with an answer-key story
- **Pairs drill** — tinder-style flashcards (swipe right = got it, left =
  missed), ALL or per-letter subsets; the flip shows the pair's UFR comm
- **Nail it all** — full exam over every pair, then drill the misses
- **Library / Feed** — image wall and a tiktok-style review scroll
- `src/comms.js` — Hotland's UFR corner comm sheet (regenerate with
  `tools/gen-comms.mjs`)
- `docs/` — the CEEC trainer design (removed from the app, documented)
