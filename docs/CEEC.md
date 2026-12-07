# CEEC — corner-memo → edge-recall gap trainer

*Removed from the app on 2026-12-07 at the user's request; this document
preserves the full design. The client module (JS) is preserved verbatim in
[ceec-module-backup.js.txt](./ceec-module-backup.js.txt) and can be re-wired by
following the "Implementation" section. The edge-lettering data still lives in
`src/edges.js`.*

## What it trains

In a 3BLD solve the order is: **memo corners → execute corners → memo edges →
execute edges**. The dangerous moment is right after you switch from corner
memo to edges: the corner story decays while you spend ~40s on blind execution.
CEEC drills exactly that gap — you memo corners on a real cube, run the story
silently, read and say edge pairs aloud, execute the edges, then recall the
corners. The score is how well the corner recall survives the edge work.

## The rep (phases, in order, timer-driven)

| # | Phase | Duration | What happens |
|---|-------|----------|--------------|
| 1 | Corner memo | user-controlled (target shown) | memo corners on your own cube; space/tap when done; the counter turns amber past the target |
| 2 | Silent run | 3 s | "run the story, no words, end on image one" — beep at the end |
| 3 | Edge read | `read` seconds (default 10) | the edge string is shown big (pair words underneath); hidden when the timer ends — beep |
| 4 | Say aloud | pairs × `repeats` ticks | "say it ×, same voice, steady beat"; a soft 120 bpm metronome tick per beat; the string is NOT shown |
| 5 | Blind exec | `blind` seconds (default 40) | beep, then only a countdown — execute the edges on a real cube; space/tap ends early; double beep at the end |
| 6 | Recall cue | 2 s | "one breath, thumbs in, image one" |
| 7 | Recall | user-controlled | type the edge string (app-graded, case/space-insensitive) + mark **corners right / wrong** + optional **late** button (stamps how long after image one you pressed) |
| 8 | Log | — | the rep is recorded; space/tap starts the next rep |

One big display carries every phase (a fixed dot stands in for the wall sticker
so the eyes stay still). Keys: **space** = main action, **R** = restart the rep,
**M** = mute. Sounds are Web Audio beeps/ticks.

## Edge strings

- Letters come from the user's **edge piece scheme**: 11 target pieces
  `AY BM CI DE FL JP NT RH GZ OV SW`, buffer piece **KU** — so 22 target
  letters `A B C D E F G H I J L M N O P R S T V W Y Z` (K and U never memo).
- Rules mirror the corner memo: no repeated letters within one string,
  consecutive targets never sit on the same piece (the `EDGE_PARTNER` map in
  `src/edges.js`), and **an odd target count doubles the final letter** (the
  parity marker). ~1 in 4 generated strings is odd on purpose.
- Universe: 440 cross-piece ordered combos + 22 doubles = **462 possible
  pairs** (corners have 399).
- Sources, in priority order: a **pasted own string** (level 4 / real
  scrambles; even letter count required), an **allowed-pairs pool** (paste
  pairs like `GR NT SE PO LZ`; drawn from when it has enough), otherwise the
  random generator.

## Levels

1. **Speak it, sit through the delay** — say the string, then wait out the
   blind period without executing.
2. **Execute edges on a cube** — full rep.
3. **9 pairs** — pairs count is forced up to 9 (or set say-repeats to 4 yourself).
4. **Own string** — paste a real scramble's edge memo and run the full order.

## Settings (persisted in `mt.ceec.set.v1`)

pairs (2–12, default 6) · read seconds (10) · say repeats (2) · blind seconds
(40) · corner memo target seconds (20) · mute · pool · own string.

## Stats (persisted in `mt.ceec.v1`, capped at 400 reps)

- Last 10 reps as two dot rows (corners / edges; green = ok, red = fail).
- Per-level score line: `L1 corners 8/10, edges 9/10`.
- A quiet green **move up** note when ≥ 8 of the last 10 reps *at the current
  level* are clean on both marks.
- **Export CSV** (`date,level,corners,edges,late_s`) and **Clear log**.

## Implementation notes (for restoring)

- Single inline `PAGE` in `src/index.js`: section `#ceec` + CSS block
  (`.ceecGrid`, `#ceecDisp`, `#ceecPairs`, `#ceecSet`, `#ceecRecall`, `.drow …`)
  + one client module (backed up in `ceec-module-backup.js.txt`). The module is
  self-contained: it reads `window.__EDGES__` (injected from `src/edges.js` via
  the `__EDGES_JSON__` token), keeps state in the `ceec` object, drives all
  phases from one 100 ms `setInterval` (`ceecFrame`), and renders via
  `ceecRender`.
- Router: `views` += `"ceec"`, `SUBS.ceec = "ceec"`, a `viewFromPath` case, and
  `enterView` calls `ceecEnter()`; `ceecHalt()` must stop the interval when
  leaving mid-rep.
- Home row needs the `#ceecBtn` button; the hint line mentions `/ceec`.
- `tools/check-html.mjs` needs the `__EDGES_JSON__` token in its map.
