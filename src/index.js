import { DEFAULT_PAIRS } from "./pairs.js";
import { TWIST_PAIRS, TWIST_ORDER, TWIST_PREFIXES } from "./twists.js";
import { COMM_ORDER, COMM_NAMES, COMM_CORNER, COMM_ALGS } from "./comms.js";
import { FRAGMENTS, PASSIVE, ACTIVE, ADV, FIN } from "./fragments.js";
import { CN } from "./chinese.js";

// Corner pieces (user's scheme): two targets on the same piece never form a
// consecutive letter pair, so those combos are excluded from generation.
// C/J/M is the buffer piece — those letters never appear in memo at all.
const PIECE_GROUPS = [
	["A", "R", "E"],
	["B", "Y", "N"],
	["C", "J", "M"],
	["D", "I", "F"],
	["K", "V", "P"],
	["L", "U", "G"],
	["H", "S", "Z"],
	["T", "O", "W"],
];

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<title>Think BIG!</title>
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#fafbf9">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400..900;1,400..900&family=JetBrains+Mono:wght@400..800&family=Noto+Sans+SC:wght@400;500;700&display=swap" rel="stylesheet">
<script type="module" src="https://esm.sh/wired-elements@3.0.0-rc.6"></script>
<style>
  :root {
    /* wired-style sketch border for cards and panels */
    --sketchline:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cpath d='M11 6C36 3 63 5 89 5C95 5 96 9 95 28C96 54 94 71 96 87C96 93 91 95 71 94C49 96 27 94 13 95C7 95 4 91 5 73C3 51 5 33 4 15C4 8 7 7 11 6Z' fill='none' stroke='%23555555' stroke-width='2'/%3E%3C/svg%3E");
    /* gofunc.xyz-inspired: neutral grayscale + electric blue accent */
    --ink:#fafbf9; --ink2:#ffffff; --line:#e5e5e5; --paper:#171717; --dim:#737373;
    --green:#0c7d55; --red:#d3364d; --blue:#0055ff;
  }
  * { box-sizing: border-box; }
  html { -webkit-text-size-adjust: 100%; }
  body { margin:0; background:var(--ink); color:var(--paper); font-family:"Inter", system-ui, sans-serif; font-feature-settings:"cv11", "ss01"; font-size:18px; line-height:1.45; overflow-x:hidden; }
  .wrap { max-width: 640px; margin: 0 auto; padding: 20px 20px 72px; position:relative; }
  /* torn-ticket edge: a fine serpentine line running down both sides of the
     content column (the gofunc.xyz look) */
  .wrap::before, .wrap::after {
    content:""; position:absolute; top:-28px; bottom:-60px; width:7px;
    pointer-events:none; opacity:.85;
    background:repeat-y url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='7' height='14' viewBox='0 0 7 14'%3E%3Cpath d='M3.5 0Q1 3.5 3.5 7T3.5 14' fill='none' stroke='%23d4d4d4' stroke-width='1.2'/%3E%3C/svg%3E");
  }
  .wrap::before { left:-13px; }
  .wrap::after { right:-13px; }
  /* the library wall is full-bleed — the ticket edges would cut through it */
  body.onlib .wrap::before, body.onlib .wrap::after { display:none; }
  :focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }

  header { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:8px 0 18px; border-bottom:1px solid var(--line); }
  body.home header { flex-direction:row-reverse; justify-content:center; align-items:center; gap:12px; }
  body.home #ghLink svg { width:30px; height:30px; }
  #hRight { display:flex; align-items:center; gap:14px; }
  #ghLink { display:flex; align-items:center; color:var(--dim); }
  #ghLink:hover { color:var(--blue); }
  #ghLink svg { width:22px; height:22px; display:block; fill:currentColor; }
  body.home h1.brand { font-size:2.4rem; }
  h1.brand { font-family:Anton, sans-serif; font-weight:400; font-size:1.9rem; letter-spacing:.04em; margin:0; line-height:1; rotate:-2deg; }
  h1.brand a { display:flex; align-items:center; gap:9px; color:inherit; text-decoration:none; }
  /* title chips: hand-drawn sketch rectangle (stretched whole-shape SVG, so the
     stroke stays connected — border-image slices break on small chips), blue
     stroke to keep the brand's blue */
  h1 .big, h1 .bang { color:var(--blue); padding:3px 11px 5px; border-radius:0; background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'%3E%3Cpath d='M11 6C36 3 63 5 89 5C95 5 96 9 95 28C96 54 94 71 96 87C96 93 91 95 71 94C49 96 27 94 13 95C7 95 4 91 5 73C3 51 5 33 4 15C4 8 7 7 11 6Z' fill='none' stroke='%230055ff' stroke-width='2' vector-effect='non-scaling-stroke'/%3E%3C/svg%3E") center/100% 100% no-repeat; }
  h1 .big { rotate:2deg; }
  h1 .bang { rotate:-4deg; }
  #timer { font-family:Anton, sans-serif; font-weight:400; font-size:2.6rem; line-height:1; letter-spacing:.04em; font-variant-numeric:tabular-nums; min-width:4.6ch; text-align:right; }
  #timer.live { color:var(--blue); }

  section { margin:24px 0; }
  .row { display:flex; gap:10px; align-items:center; flex-wrap:wrap; }
  button { font:inherit; font-weight:600; letter-spacing:.01em; background:var(--blue); color:#fff; border:0; padding:12px 22px; border-radius:0; cursor:pointer; }
  button:hover { filter:brightness(1.07); }
  button:active { transform:translateY(1px); }
  button.ghost { background:transparent; color:var(--paper); box-shadow:inset 0 0 0 1.5px var(--line); }
  button.small { padding:8px 14px; font-size:.9rem; }
  select, input { font:inherit; background:var(--ink2); border:1px solid var(--line); color:var(--paper); border-radius:0; padding:10px 12px; }
  input:focus, select:focus { border-color:var(--blue); outline:none; }
  .hint { color:var(--dim); font-size:.95rem; }
  .mono { font-variant-numeric:tabular-nums; }
  .stat2 { color:var(--dim); font-size:1rem; margin:4px 0 12px; }
  .stat2 b { color:var(--paper); }

  /* memo phase: the sticker sheet */
  #cards { display:flex; flex-wrap:wrap; gap:12px; margin:18px 0 20px; }
  .card { background:transparent; color:var(--paper); border:10px solid transparent; border-image-source:var(--sketchline); border-image-slice:30; border-image-width:10px; padding:20px 8px 16px; min-width:104px; flex:1 1 auto; text-align:center; animation:peel .22s both; }
  .card:nth-child(odd) { rotate:-1.2deg; }
  .card:nth-child(even) { rotate:1.1deg; }
  .card:nth-child(2) { animation-delay:.05s; } .card:nth-child(3) { animation-delay:.1s; }
  .card:nth-child(4) { animation-delay:.15s; } .card:nth-child(5) { animation-delay:.2s; }
  .card:nth-child(6) { animation-delay:.25s; } .card:nth-child(7) { animation-delay:.3s; }
  .card:nth-child(8) { animation-delay:.35s; }
  @keyframes peel { from { opacity:0; transform:translateY(-12px); } to { opacity:1; transform:none; } }
  @media (prefers-reduced-motion: reduce) { .card { animation:none; } .card:active { rotate:0deg; } }
  .pl { font-family:Anton, sans-serif; font-size:2.7rem; line-height:1; letter-spacing:.12em; text-indent:.12em; color:var(--blue); }

  /* recall: the timing tape */
  .glist { border-top:1px solid var(--line); margin-top:10px; }
  .grow { display:flex; gap:10px; align-items:baseline; padding:11px 4px; border-bottom:1px solid var(--line); }
  .grow .gp { font-family:Anton, sans-serif; font-weight:400; font-size:1.35rem; letter-spacing:.08em; }
  .grow .gi { color:var(--dim); font-variant-numeric:tabular-nums; min-width:1.6ch; }
  .grow .gi2 { color:var(--dim); }
  .grow .arr { color:var(--dim); }
  .grow .mark { margin-left:auto; font-weight:700; }
  .grow.ok .mark { color:var(--green); }
  .grow.bad .gp { color:var(--red); }
  .grow.bad .mark { color:var(--red); }

  /* answer key: transcript */
  #storyOut { border-left:4px solid var(--blue); padding:2px 0 2px 14px; font-size:1.16rem; line-height:1.55; margin:0 0 16px; }
  #storyOut b { color:var(--blue); }
  #keyList { list-style:none; margin:0; padding:0; counter-reset:k; }
  #keyList li { display:flex; align-items:baseline; gap:12px; padding:9px 4px; border-bottom:1px solid var(--line); counter-increment:k; }
  #keyList li::before { content:counter(k); color:var(--dim); font-variant-numeric:tabular-nums; min-width:1.4ch; }
  .kp { font-family:Anton, sans-serif; font-weight:400; font-size:1.3rem; letter-spacing:.1em; min-width:3.2ch; }
  .ki { color:var(--dim); font-weight:500; }

  #hist h2 { font-size:1.02rem; margin:0 0 4px; font-weight:600; }
  #histList { list-style:none; margin:0; padding:0; color:var(--dim); font-size:.98rem; }
  #histList li { padding:7px 4px; border-bottom:1px dashed var(--line); display:flex; justify-content:space-between; gap:10px; }

  /* pairs flashcards — tinder-style swipe + 3D flip on reveal.
     #pcWrap carries the drag/tilt transform, stamps and chevrons (it never
     rotates); #pcCard is the flipper rotating around Y between two faces. */
  #cnWrap, #pcWrap { position:relative; margin:clamp(12px,7vh,56px) 0 16px; height:clamp(360px,58vh,540px); touch-action:none; user-select:none; -webkit-user-select:none; will-change:transform; cursor:pointer; perspective:1200px; text-align:center; }
  #cnCard, #pcCard { position:absolute; inset:0; transform-style:preserve-3d; -webkit-transform-style:preserve-3d; transition:transform .32s cubic-bezier(.4,.1,.2,1); }
  #cnCard.flipped, #pcCard.flipped { transform:rotateY(180deg); }
  #cnCard.noanim, #pcCard.noanim { transition:none !important; }
  .pcFace { position:absolute; inset:0; backface-visibility:hidden; -webkit-backface-visibility:hidden; background:var(--ink2); border:10px solid transparent; border-image-source:var(--sketchline); border-image-slice:30; border-image-width:10px; padding:44px 20px 36px; display:flex; flex-direction:column; align-items:center; justify-content:center; }
  /* the faces are coplanar; some phone GPUs ignore backface-visibility and the
     front face bleeds through mirrored — offset each face 1px toward its own
     viewer side so the facing face always wins the z-sort */
  .pcFace.pcFront { transform:translateZ(1px); }
  .pcFace.pcBack { transform:rotateY(180deg) translateZ(1px); }
  .pcFront .pcq { margin-top:16px; }
  #cnCard img, #pcCard img { -webkit-user-drag:none; }
  #cnWrap.anim, #pcWrap.anim { transition:transform .17s ease-out, opacity .17s ease-out; }
  #cnWrap.pop, #pcWrap.pop { animation:pcpop .16s ease-out; }
  @keyframes pcpop { from { transform:translateY(10px) scale(.97); opacity:0; } }
  #cnWrap .stamp, #pcWrap .stamp { position:absolute; top:16px; font-family:Anton, sans-serif; font-size:1.5rem; letter-spacing:.1em; padding:4px 12px; border:3px solid currentColor; border-radius:0; opacity:0; pointer-events:none; background:rgba(255,255,255,.75); z-index:2; }
  #cnWrap .stamp.yes, #pcWrap .stamp.yes { right:14px; transform:rotate(8deg); color:var(--green); }
  #cnWrap .stamp.no, #pcWrap .stamp.no { left:14px; transform:rotate(-8deg); color:var(--red); }
  #cnWrap .sw, #pcWrap .sw { position:absolute; top:50%; transform:translateY(-50%); color:var(--dim); opacity:.5; font-size:1.4rem; line-height:1; pointer-events:none; z-index:2; }
  #cnWrap .sw.l, #pcWrap .sw.l { left:9px; }
  #cnWrap .sw.r, #pcWrap .sw.r { right:9px; }
  #pcPair { font-family:Anton, sans-serif; font-size:clamp(5.5rem,13vw,7rem); line-height:1; letter-spacing:.12em; text-indent:.12em; color:var(--blue); }
  /* fixed-height content box: the answer face keeps its size whatever loads */
  #pcImg { font-size:1.35rem; font-weight:600; height:300px; display:flex; flex-direction:column; align-items:center; justify-content:center; }
  /* UFR comm for the pair (Hotland sheet) — shown under the word on the flip */
  #pcComm { margin-top:10px; font-family:"JetBrains Mono", monospace; font-size:1.1rem; font-weight:700; color:var(--blue); overflow-wrap:anywhere; }
  .pcq { color:var(--dim); font-weight:400; font-size:.95rem; }
  .pcfrag { color:var(--dim); font-size:.95rem; font-weight:400; margin-top:4px; }
  img.pimg, img.kimg, img.gimg { display:block; border-radius:0; border:1px solid var(--line); object-fit:cover; background:var(--ink2); }
  img.pcimg { width:clamp(150px,42vw,200px); height:clamp(150px,42vw,200px); margin:0 auto 12px; }
  img.kimg { width:52px; height:52px; flex:none; }
  img.gimg { width:38px; height:38px; flex:none; align-self:center; }

  /* library: the review wall — breaks out of the wrap for collage density */
  /* exam result: missed pairs wall */
  .exgrid { display:flex; flex-wrap:wrap; gap:8px; margin-top:6px; }
  .extile { position:relative; width:64px; height:64px; border:1px solid var(--line); border-radius:0; overflow:hidden; cursor:pointer; background:var(--ink2); transition:transform .08s ease; }
  .extile:hover { filter:brightness(1.05); }
  .extile:active { transform:scale(.94); }
  .extile img { width:100%; height:100%; object-fit:cover; display:block; }
  .extile .exp { position:absolute; left:0; bottom:0; font-family:Anton, sans-serif; font-size:.62rem; line-height:1; letter-spacing:.06em; color:#fff; background:rgba(23,23,23,.82); padding:2px 4px; border-radius:0; }

  section#lib { margin-left:calc(50% - 50vw); margin-right:calc(50% - 50vw); padding-left:max(16px, calc(50vw - 376px)); padding-right:max(16px, calc(50vw - 376px)); }
  .libsec { margin:14px 0 24px; }
  .libsec h3 { font-family:Anton, sans-serif; font-weight:400; font-size:1.4rem; letter-spacing:.08em; color:var(--blue); margin:0; padding:8px 0 4px; border-bottom:1px solid var(--line); position:sticky; top:0; background:var(--ink); }
  .libsec h3 span { color:var(--dim); font-size:.85rem; font-weight:600; letter-spacing:0; margin-left:8px; }
  .libgrid { display:grid; grid-template-columns:repeat(auto-fill, minmax(82px, 1fr)); gap:7px; margin-top:10px; }
  .tile { position:relative; aspect-ratio:1; border-radius:0; overflow:hidden; border:1px solid var(--line); background:var(--ink2); cursor:pointer; transition:transform .08s ease; }
  .tile:hover { filter:brightness(1.05); }
  .tile:active { transform:scale(.94); }
  .tile img { width:100%; height:100%; object-fit:cover; display:block; }
  .tile .tp { position:absolute; left:0; bottom:0; font-family:Anton, sans-serif; font-size:.7rem; line-height:1; letter-spacing:.08em; color:#fff; background:rgba(23,23,23,.82); padding:3px 5px 2px; border-radius:0; }
  .tile .ph { display:none; position:absolute; inset:0; padding:8px 6px; font-size:.66rem; line-height:1.3; color:var(--dim); align-items:center; justify-content:center; text-align:center; overflow:hidden; }
  .tile.noimg img { display:none; }
  .tile.noimg .ph { display:flex; }
  .tile.noimg { cursor:default; background:#eef2f9; }
  .tile.noimg .tp { background:var(--line); color:var(--paper); }

  /* tiktok feed: full-screen random review, snap-scrolled one card at a time */
  section#scroll { position:fixed; inset:0; margin:0; z-index:40; background:var(--ink); }
  #sfTop { position:absolute; top:0; left:0; right:0; z-index:5; display:flex; gap:10px; align-items:center; padding:12px 14px; }
  #sfFeed { height:100%; overflow-y:scroll; scroll-snap-type:y mandatory; overscroll-behavior:contain; touch-action:pan-y; }
  .sfCard { height:100%; scroll-snap-align:start; scroll-snap-stop:always; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; padding:56px 20px 24px; text-align:center; }
  img.sfimg { display:block; width:min(70vw,320px); height:min(70vw,320px); border-radius:0; border:1px solid var(--line); object-fit:cover; background:var(--ink2); }
  .sfCard .pl { font-size:3.2rem; }
  .sfCard .sfw { font-size:1.5rem; font-weight:600; }
  .sfCard .sff { color:var(--dim); font-size:.98rem; max-width:320px; }
  wired-button.sfMore { margin-top:10px; background:transparent; color:var(--dim); box-shadow:inset 0 0 0 1.5px var(--line); padding:9px 16px; border-radius:0; font-size:.85rem; font-weight:600; }
  wired-button.sfMore.on { color:#b8770f; box-shadow:inset 0 0 0 1.5px #b8770f; }
  #lb { position:fixed; inset:0; z-index:60; background:rgba(23,23,23,.55); display:flex; align-items:center; justify-content:center; padding:20px; cursor:zoom-out; }
  #lbBox { background:var(--ink2); border-radius:0; box-shadow:0 12px 48px rgba(0,0,0,.4); padding:18px 18px 14px; text-align:center; max-width:300px; width:100%; cursor:default; }
  #lbImg { width:210px; height:210px; margin:0 auto 12px; }
  #lbPair { font-family:Anton, sans-serif; font-size:2.4rem; line-height:1; letter-spacing:.12em; color:var(--blue); }
  #lbWord { font-weight:600; font-size:1.15rem; margin-top:4px; }
  #lbFrag { color:var(--dim); font-size:.95rem; margin-top:4px; }


  /* drill entry: ALL / SUBSETS chooser + letter checklist */
  .pcCards { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:16px; }
  .pcTile { width:100%; height:110px; font-size:1.5rem; color:var(--blue); display:flex; align-items:center; justify-content:center; cursor:pointer; background:transparent; }
  .pcTile:hover { filter:brightness(1.03); }
  .pcTile .pt { font-family:"JetBrains Mono", monospace; font-weight:800; font-size:1.5rem; letter-spacing:.08em; color:var(--blue); }
  .pcTile .pd { color:var(--dim); font-size:.85rem; }
  .pcLetters { display:flex; flex-wrap:wrap; gap:8px; margin-top:10px; }
  .pcLetters button { font-family:"JetBrains Mono", monospace; font-weight:700; font-size:1rem; min-width:44px; padding:9px 0; background:var(--ink2); color:var(--paper); box-shadow:inset 0 0 0 1.5px var(--line); }
  .pcLetters button.on { background:var(--blue); color:#fff; box-shadow:none; }

  /* ---- /chinese: Mandarin tone + vocab drills (src/chinese.js + HSK 3.0 vocab) */
  :root { --purple:#7a3fb8; }
  .cnT1 { color:#c62f48; } .cnT2 { color:#0c7d55; } .cnT3 { color:var(--blue); } .cnT4 { color:var(--purple); } .cnT0 { color:var(--dim); }
  .cnCards { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:16px; }
  .cnTile { width:100%; min-height:86px; font-size:1.15rem; color:var(--blue); display:flex; align-items:center; justify-content:center; cursor:pointer; background:transparent; }
  .cnTile .pt { font-family:"JetBrains Mono",monospace; font-weight:800; font-size:1.15rem; letter-spacing:.06em; }
  .cnZi { font-family:"Noto Sans SC",sans-serif; font-weight:700; font-size:clamp(3.4rem,13vw,4.8rem); line-height:1.2; letter-spacing:.05em; }
  .cnPy { font-family:"JetBrains Mono",monospace; font-weight:700; font-size:1.3rem; letter-spacing:.02em; margin-top:14px; }
  .cnEng { color:var(--dim); margin-top:8px; font-size:1.05rem; }
  .cnBadges { display:flex; gap:6px; justify-content:center; align-items:center; margin-top:12px; flex-wrap:wrap; }
  .cnBadge { font-family:"JetBrains Mono",monospace; font-weight:700; font-size:.8rem; padding:3px 8px; box-shadow:inset 0 0 0 1.5px var(--line); }
  .cnBadge svg { display:block; }
  .cnSpeak { margin-top:14px; font:inherit; font-weight:600; letter-spacing:.01em; background:var(--ink2); color:var(--paper); border:0; padding:8px 14px; cursor:pointer; box-shadow:inset 0 0 0 1.5px var(--line); }
  .cnSpeak:active { filter:brightness(.92); }
  .cnGrid { display:grid; grid-template-columns:repeat(5,1fr); gap:6px; margin-top:12px; }
  .cnCell { font-family:"Noto Sans SC",sans-serif; font-weight:500; font-size:1.05rem; padding:10px 0 8px; background:var(--ink2); color:var(--paper); border:0; cursor:pointer; box-shadow:inset 0 0 0 1.5px var(--line); display:flex; flex-direction:column; align-items:center; gap:3px; }
  .cnCell .ccp { font-family:"JetBrains Mono",monospace; font-size:.66rem; font-weight:400; color:var(--dim); letter-spacing:0; }
  .cnLbl { font-family:"JetBrains Mono",monospace; font-size:.72rem; font-weight:700; color:var(--dim); display:flex; align-items:center; justify-content:center; }
  .cnChips { display:flex; flex-wrap:wrap; gap:8px; margin-top:12px; }
  .cnChips button { font-family:"JetBrains Mono",monospace; font-weight:700; font-size:1rem; min-width:52px; padding:9px 0; background:var(--ink2); color:var(--paper); border:0; cursor:pointer; box-shadow:inset 0 0 0 1.5px var(--line); }
  .cnChips button.on { background:var(--blue); color:#fff; box-shadow:none; }
  .cnGuide h3 { font-family:"JetBrains Mono",monospace; font-weight:700; font-size:1.15rem; letter-spacing:.04em; color:var(--blue); margin:26px 0 6px; }
  .cnGuide p { margin:6px 0; }
  .cnGuide .cue { color:var(--dim); font-size:.95rem; }
  .cnTrow { display:flex; gap:14px; align-items:flex-start; padding:11px 0; border-bottom:1px solid var(--line); }
  .cnTrow .tv { flex:0 0 64px; padding-top:2px; }
  .cnTrow .tx b { font-family:"Noto Sans SC",sans-serif; }
  .cnLink { color:var(--blue); }

  /* gofunc-style display faces: JetBrains Mono heavy everywhere Anton was,
     Inter body. Declared last so it wins over the per-rule font stacks.
     (.libsec h3 keeps its base stack on main, so it stays out of the family
     list here too — only its weight follows main's 700.) */
  h1.brand, #timer, .pl, .grow .gp, .kp, #pcWrap .stamp, #pcPair, .extile .exp, .tile .tp, #lbPair {
    font-family:"JetBrains Mono", monospace;
  }
  h1.brand, #timer, .pl, .grow .gp, .kp, #pcWrap .stamp, #pcPair, #lbPair { font-weight:800; }
  .tile .tp, .extile .exp, .libsec h3 { font-weight:700; }
  wired-button, wired-input { font:inherit; font-weight:600; letter-spacing:.01em; }

  [hidden] { display:none !important; }
</style>
</head>
<body>
<div class="wrap">
  <header>
    <h1 class="brand"><a id="brandHome"><span>Think</span><span class="big">BIG</span><span class="bang">!</span></a></h1>
    <div id="hRight">
      <div id="timer" class="mono">0:00.0</div>
      <a id="ghLink" href="https://github.com/adiwastu/think-big" target="_blank" rel="noopener" aria-label="GitHub repository" title="GitHub">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.06-1.86 3.75-3.64 3.95.23.2.44.55.51 1.07.26-.45.83-.81 1.39-.81.28 0 .45.21.38.47-.23.46-.61 1.17-.62 1.94-.02.68-.02 1.33-.03 1.5 0 .22.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>
      </a>
    </div>
  </header>

  <section id="setup">
    <div class="row">
      <wired-button id="gen" style="color:#0055ff">Generate</wired-button>
      <wired-button id="pairsBtn">Pairs drill</wired-button>
      <wired-button id="examBtn">Nail it all</wired-button>
      <wired-button id="libBtn">Library</wired-button>
      <wired-button id="feedBtn">Feed</wired-button>
      <wired-button id="cnBtn">Chinese</wired-button>
      <span class="hint" id="dbCount"></span>
    </div>
    <div class="hint" style="margin-top:8px">Generate: random 2 to 8 pairs, doubles only at the end. Pairs drill: tinder-style flashcards &mdash; swipe right = got it, swipe left = missed; missed ones come back sooner; the flip shows the pair's UFR comm. Nail it all: full exam over every pair, then see exactly what you missed. Library: every image on one wall. Feed: tiktok-style random scroll, one card per swipe. Chinese: Mandarin tone-pair, minimal-pair and HSK vocab flashcards. Links: <span class="mono">/pairs</span>, <span class="mono">/library</span>, <span class="mono">/feed</span>, <span class="mono">/chinese</span>.</div>
  </section>

  <section id="pairs" hidden>
    <div id="pcChoose" hidden>
      <div id="pcCards" class="pcCards">
        <wired-card id="pcAll" class="pcTile" role="button" tabindex="0" aria-label="ALL — every drillable pair"><span class="pt">ALL</span></wired-card>
        <wired-card id="pcSubBtn" class="pcTile" role="button" tabindex="0" aria-label="SUBSETS — pick the letters"><span class="pt">SUBSETS</span></wired-card>
      </div>
      <div id="pcSubPanel" hidden>
        <div class="hint" style="margin-top:16px">drill every pair containing any of these letters:</div>
        <div id="pcSubList" class="pcLetters"></div>
        <div class="row" style="margin-top:14px">
          <wired-button id="pcSubStart" style="color:#0055ff">Start</wired-button>
          <wired-button id="pcSubBack">Back</wired-button>
          <span class="hint" id="pcSubCount" style="align-self:center"></span>
        </div>
      </div>
    </div>
    <div id="pcPlay" hidden>
      <div id="pcWrap">
        <div class="sw l">&#8249;</div>
        <div class="sw r">&#8250;</div>
        <div class="stamp yes">GOT IT</div>
        <div class="stamp no">MISSED</div>
        <div id="pcCard">
          <div class="pcFace pcFront">
            <div id="pcPair"></div>
            <div class="pcq">recall it &mdash; tap flips, then swipe: &rarr; got it, &larr; missed</div>
          </div>
          <div class="pcFace pcBack">
            <div id="pcImg"></div>
          </div>
        </div>
      </div>
      <div class="row">
        <wired-button id="pcAgain" hidden>Missed it</wired-button>
        <wired-button id="pcGood" style="color:#0055ff" hidden>Got it</wired-button>
      </div>
      <div class="hint" id="pcStats" style="margin-top:10px"></div>
    </div>
    <div class="row" style="margin-top:14px"><wired-button id="pcBack">Back</wired-button></div>
  </section>

  <section id="cn" hidden>
    <div id="cnChoose" hidden>
      <div class="cnCards" id="cnCards">
        <wired-card id="cnToneBtn" class="cnTile" role="button" tabindex="0" aria-label="TONE PAIRS — the 20 tone-pair grid"><span class="pt">TONE PAIRS</span></wired-card>
        <wired-card id="cnMinBtn" class="cnTile" role="button" tabindex="0" aria-label="MINIMAL PAIRS — tone slips that change the word"><span class="pt">MINIMAL PAIRS</span></wired-card>
        <wired-card id="cnVocabBtn" class="cnTile" role="button" tabindex="0" aria-label="VOCAB — the first 1,000 words of Mandarin (HSK 3.0)"><span class="pt">VOCAB</span></wired-card>
        <wired-card id="cnGuideBtn" class="cnTile" role="button" tabindex="0" aria-label="GUIDE — tones, marks, sandhi, mistakes"><span class="pt">GUIDE</span></wired-card>
      </div>
      <div id="cnSubPanel" hidden>
        <div class="hint" style="margin-top:16px">the grid &mdash; tap a cell to drill just that pair, or start all 20:</div>
        <div class="cnGrid" id="cnPairGrid"></div>
        <div class="row" style="margin-top:14px">
          <wired-button id="cnPairStart" style="color:#0055ff">All 20</wired-button>
          <wired-button id="cnPairBack">Back</wired-button>
        </div>
      </div>
      <div id="cnVocabPanel" hidden>
        <div class="hint" style="margin-top:16px">the first 1,000 words of Mandarin &mdash; HSK 3.0, pick a level:</div>
        <div class="cnChips" id="cnLevelChips">
          <button type="button" data-l="all" class="on">ALL</button>
          <button type="button" data-l="1">HSK 1</button>
          <button type="button" data-l="2">HSK 2</button>
          <button type="button" data-l="3">HSK 3</button>
        </div>
        <div class="row" style="margin-top:14px">
          <wired-button id="cnVocabStart" style="color:#0055ff">Start</wired-button>
          <wired-button id="cnVocabBack">Back</wired-button>
          <span class="hint" id="cnVocabCount" style="align-self:center"></span>
        </div>
      </div>
    </div>
    <div id="cnPlay" hidden>
      <div id="cnWrap">
        <div class="sw l">&#8249;</div>
        <div class="sw r">&#8250;</div>
        <div class="stamp yes">GOT IT</div>
        <div class="stamp no">MISSED</div>
        <div id="cnCard">
          <div class="pcFace pcFront">
            <div id="cnFront"></div>
          </div>
          <div class="pcFace pcBack">
            <div id="cnBackFace"></div>
          </div>
        </div>
      </div>
      <div class="row">
        <wired-button id="cnAgain" hidden>Missed it</wired-button>
        <wired-button id="cnGood" style="color:#0055ff" hidden>Got it</wired-button>
      </div>
      <div class="hint" id="cnStats" style="margin-top:10px"></div>
    </div>
    <div id="cnGuideView" hidden></div>
    <div class="row" style="margin-top:14px"><wired-button id="cnBack">Back</wired-button></div>
  </section>

  <section id="examRes" hidden>
    <div class="stat2">Exam result: <b id="exScore" class="mono"></b></div>
    <div id="exMissedWrap" hidden>
      <div class="hint">Missed ones &mdash; tap a tile to zoom:</div>
      <div id="exMissed" class="exgrid"></div>
    </div>
    <div class="row" style="margin-top:16px">
      <wired-button id="exRedo" hidden>Drill the missed ones</wired-button>
      <wired-button id="exBack">Back</wired-button>
    </div>
  </section>


  <section id="lib" hidden>
    <div class="row">
      <wired-button id="libBack">Back</wired-button>
      <span class="hint" id="libStat"></span>
    </div>
    <div id="libBody"></div>
  </section>

  <section id="scroll" hidden>
    <div id="sfTop">
      <wired-button id="sfBack">Back</wired-button>
      <span class="hint">random review &mdash; swipe &uarr; &middot; tap the button to boost a pair</span>
    </div>
    <div id="sfFeed"></div>
  </section>

  <section id="memo" hidden>
    <div class="hint">Memorize the letters &mdash; timer is running&hellip;</div>
    <div id="cards"></div>
    <div class="row"><wired-button id="done" style="color:#0055ff">Done memorizing</wired-button><wired-button id="justKey">Just show key</wired-button></div>
  </section>

  <section id="recall" hidden>
    <div class="stat2">Memo time: <b id="memoTime" class="mono"></b></div>
    <div class="row">
      <wired-input id="recallIn" style="flex:1; min-width:200px" placeholder="type recalled pairs, e.g. BF SU EH IB"></wired-input>
      <wired-button id="check" style="color:#0055ff">Check</wired-button>
      <wired-button id="reveal">Answer key</wired-button>
      <wired-button id="againR">New set</wired-button>
    </div>
    <div id="gradeOut"></div>
  </section>

  <section id="key" hidden>
    <div class="stat2">Memo time: <b id="keyTime" class="mono"></b> &middot; <span id="keyScore"></span></div>
    <p id="storyOut"></p>
    <ol id="keyList"></ol>
    <div class="row" style="margin-top:12px">
      <wired-button id="again">New set</wired-button>
    </div>
  </section>

  <section id="hist">
    <h2 style="font-size:.95rem; margin:0 0 6px">Recent sessions</h2>
    <ul id="histList"></ul>
  </section>

</div>

<div id="lb" hidden>
  <div id="lbBox">
    <img id="lbImg" class="pimg" alt="">
    <div id="lbPair"></div>
    <div id="lbWord"></div>
    <div id="lbFrag"></div>
    <div class="hint" style="margin-top:10px">tap anywhere to close</div>
  </div>
</div>

<script>
window.__PAIRS__ = __PAIRS_JSON__;
window.__PIECES__ = __PIECES_JSON__;
window.__STORY__ = __STORY_JSON__;
window.__BASE__ = __BASE_JSON__;
window.__TWISTS__ = __TWISTS_JSON__;
window.__COMMS__ = __COMMS_JSON__;
window.__CN__ = __CN_JSON__;
(function () {
  var D = window.__PAIRS__;
  var TWD = window.__TWISTS__ || { words: {}, order: [], prefixes: [] };
  var TW = TWD.words;
  var PZ = window.__PIECES__;
  var ST = window.__STORY__;
  var FRAG = ST.frags;
  var BASE = window.__BASE__;
  var LS_H = "mt.hist.v1";
  var hist = [];
  try { hist = JSON.parse(localStorage.getItem(LS_H) || "[]") || []; } catch (e) { hist = []; }
  // Pair list is baked in at deploy time (source of truth = src/pairs.js).
  // Clear stale per-device overrides left by the old editor.
  try { localStorage.removeItem("mt.pairs.v1"); } catch (e) {}

  function pairs() { return D; }
  function saveHist() { localStorage.setItem(LS_H, JSON.stringify(hist)); }

  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function fmt(ms) { var s = ms / 1000, m = Math.floor(s / 60), r = s - m * 60; return m + ":" + (r < 10 ? "0" : "") + r.toFixed(1); }

  // ---- sections
  var views = ["setup", "memo", "recall", "key", "pairs", "lib", "examRes", "scroll", "cn"];
  function show(id) {
    for (var i = 0; i < views.length; i++) $(views[i]).hidden = (views[i] !== id);
    // Header modes: the header timer belongs to the memo flow only (the only
    // place something actually runs it): memo → recall → key. Everything else
    // (home, library, feed, pairs chooser/drill/exam) gets the centered
    // home-style header with no timer.
    var timed = id === "memo" || id === "recall" || id === "key";
    $("timer").hidden = !timed;
    document.body.classList.toggle("home", !timed);
  }

  // ---- timer
  var t0 = 0, memoMs = 0, raf = null;
  function tick() { $("timer").textContent = fmt(performance.now() - t0); raf = requestAnimationFrame(tick); }
  function startTimer() { t0 = performance.now(); if (raf) cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); $("timer").classList.add("live"); }
  function stopTimer() { if (raf) cancelAnimationFrame(raf); raf = null; memoMs = performance.now() - t0; $("timer").textContent = fmt(memoMs); $("timer").classList.remove("live"); }

  // ---- session
  var seq = [], lastScore = null, graded = false, storyTxt = "";
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function imgHtml(p, cls, eager) { return '<img class="' + cls + '" src="' + BASE + '/img/' + p + '.webp" alt=""' + (eager ? "" : ' loading="lazy"') + ' decoding="async" onerror="this.remove()">'; }
  function cap1(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function makeStory(parts) {
    if (!parts.length) return "";
    var kw = parts.map(function (p) { return "<b>" + esc(p) + "</b>"; });
    if (kw.length < 2) return kw[0] + ".";
    var drift = Math.random() < 0.5, all = ST.passive.concat(ST.active);
    var s = "<b>" + esc(cap1(parts[0])) + "</b>" + " " + pick(all) + " " + kw[1];
    for (var i = 2; i < parts.length; i++) {
      var last = i === parts.length - 1;
      var adv = last ? pick(ST.fin) : (Math.random() < 0.75 ? pick(ST.adv) : "");
      if (drift) s += ", " + (adv ? adv + " they " : "they ") + pick(ST.active) + " " + kw[i];
      else s += ", " + (adv ? adv + " " : "") + pick(all) + " " + kw[i];
    }
    return s + ".";
  }

  var grp = {};
  for (var _gi = 0; _gi < PZ.length; _gi++) for (var _gj = 0; _gj < PZ[_gi].length; _gj++) grp[PZ[_gi][_gj]] = _gi;
  function samePiece(a, b) { return a !== b && grp[a] !== undefined && grp[a] === grp[b]; }
  function drillable() {
    var keys = Object.keys(pairs());
    return keys.filter(function (k) { return !samePiece(k.charAt(0), k.charAt(1)); });
  }

  function generate() {
    var m = pairs(), keys = drillable();
    if (!keys.length) { alert("No pairs defined."); return; }
    var n = 2 + Math.floor(Math.random() * 7);
    if (n > keys.length) n = keys.length;
    var regs = [], dbls = [], k, i;
    for (i = 0; i < keys.length; i++) { k = keys[i]; (k.charAt(0) === k.charAt(1) ? dbls : regs).push(k); }
    var chosen;
    if (dbls.length && Math.random() < 0.2) {
      chosen = shuffle(regs.slice()).slice(0, Math.min(n - 1, regs.length));
      chosen.push(dbls[Math.floor(Math.random() * dbls.length)]);
    } else {
      chosen = shuffle(regs.slice()).slice(0, Math.min(n, regs.length));
    }
    seq = chosen.map(function (k) { return { p: k, img: m[k] }; });
    storyTxt = makeStory(seq.map(function (s) { return FRAG[s.p] || s.img; }));
    graded = false; lastScore = null;
    $("gradeOut").innerHTML = "";
    var h = "";
    for (var i = 0; i < seq.length; i++) h += '<div class="card"><div class="pl">' + seq[i].p + '</div></div>';
    $("cards").innerHTML = h;
    show("memo");
    startTimer();
  }

  function doneMemo() {
    stopTimer();
    $("memoTime").textContent = fmt(memoMs);
    $("recallIn").value = "";
    $("gradeOut").innerHTML = "";
    show("recall");
    $("recallIn").focus();
  }

  // Skip recall entirely — keep the timer running until the key is opened.
  function justKey() {
    $("recallIn").value = "";
    lastScore = null;
    graded = false;
    reveal();
  }

  function parseRecall(s) {
    return s.toUpperCase().replace(/[^A-Z]/g, " ").trim().split(/\\s+/).filter(function (x) { return x.length > 0; });
  }

  function check() {
    var toks = parseRecall($("recallIn").value);
    graded = true;
    var correct = 0, out = '<div class="glist">', i, got, ok;
    for (i = 0; i < seq.length; i++) {
      got = toks[i] || "";
      ok = got === seq[i].p;
      if (ok) correct++;
      out += '<div class="grow ' + (ok ? "ok" : "bad") + '">' + imgHtml(seq[i].p, "gimg") + '<span class="gi">' + (i + 1) + '</span><span class="gp">' + (got ? esc(got) : "\u2014") + '</span><span class="arr">&rarr;</span><span class="gp">' + seq[i].p + '</span><span class="gi2">' + esc(seq[i].img) + '</span><span class="mark">' + (ok ? "&#10003;" : "&#10007;") + '</span></div>';
    }
    if (toks.length > seq.length) out += '<div class="grow bad"><span class="gi2">extra typed: ' + esc(toks.slice(seq.length).join(" ")) + '</span></div>';
    out += '</div>';
    lastScore = correct;
    $("gradeOut").innerHTML = out;
    return correct;
  }

  function pushHist() {
    hist.unshift({ n: seq.length, ms: Math.round(memoMs), c: lastScore, ts: Date.now() });
    if (hist.length > 30) hist.length = 30;
    saveHist();
    renderHist();
  }

  function reveal() {
    if (!graded && $("recallIn").value.trim() !== "") check();
    stopTimer();
    var h = "", i;
    for (i = 0; i < seq.length; i++) h += '<li>' + imgHtml(seq[i].p, "kimg") + '<span class="kp">' + seq[i].p + '</span><span class="ki">' + esc(seq[i].img) + '</span></li>';
    $("keyList").innerHTML = h;
    $("storyOut").innerHTML = storyTxt;
    $("keyTime").textContent = fmt(memoMs);
    $("keyScore").textContent = lastScore === null ? "" : ("recall: " + lastScore + "/" + seq.length);
    show("key");
    pushHist();
  }

  // ---- history
  function ago(ts) {
    var d = Date.now() - ts;
    if (d < 60000) return Math.max(1, Math.round(d / 1000)) + "s ago";
    if (d < 3600000) return Math.round(d / 60000) + "m ago";
    if (d < 86400000) return Math.round(d / 3600000) + "h ago";
    return Math.round(d / 86400000) + "d ago";
  }
  function renderHist() {
    var h = "", i, r;
    for (i = 0; i < Math.min(8, hist.length); i++) {
      r = hist[i];
      h += '<li><span>' + r.n + ' pairs</span><span class="mono">' + fmt(r.ms) + '</span><span>' + (r.c === null || r.c === undefined ? "" : r.c + "/" + r.n) + '</span><span>' + ago(r.ts) + '</span></li>';
    }
    $("histList").innerHTML = h || '<li><span>No sessions yet &mdash; generate a set to start the log</span></li>';
  }

  // ---- wiring
  $("gen").onclick = generate;
  $("done").onclick = doneMemo;
  $("justKey").onclick = justKey;
  $("check").onclick = function () { check(); };
  $("reveal").onclick = reveal;
  // New set straight from recall: grade any typed-but-unchecked answer first so
  // the attempt still lands in the history log (same rule the Answer key uses).
  $("againR").onclick = function () {
    if (!graded && $("recallIn").value.trim() !== "") check();
    if (graded && lastScore !== null) pushHist();
    generate();
  };
  $("again").onclick = generate;
  $("recallIn").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); check(); } });

  // ---- theme: light only (dark mode removed by request)


  // ---- pairs flashcards (anki-style)
  var LS_PC = "mt.pcstats.v1", pcStats = {};
  try { pcStats = JSON.parse(localStorage.getItem(LS_PC) || "{}") || {}; } catch (e) { pcStats = {}; }
  var pcPair = null, pcRevealed = false, pcN = 0, pcOk = 0;
  var pcExam = false, pcExList = [], pcExIdx = 0, pcExOk = 0, pcExMissed = [];
  function savePc() {
    localStorage.setItem(LS_PC, JSON.stringify(pcStats));
    updateMastery();
  }
  function pcWeight(k) { var s = pcStats[k]; return 6 - Math.min(5, s ? s.box : 0); }
  function pickWeighted(keys) {
    var tot = 0, w = [], i, r;
    for (i = 0; i < keys.length; i++) { w[i] = pcWeight(keys[i]); tot += w[i]; }
    r = Math.random() * tot;
    for (i = 0; i < keys.length; i++) { r -= w[i]; if (r <= 0) return keys[i]; }
    return keys[keys.length - 1];
  }
  function pcPreload(k) { var im = new Image(); im.src = BASE + "/img/" + k + ".webp"; }
  function pcNext() {
    var m = pairs(), k, w = $("pcWrap"), f = $("pcCard");
    pcRevealed = false; pcN++;
    // reset any swipe fly-off, un-flip instantly (no backwards animation),
    // then pop the fresh card in
    w.classList.remove("anim");
    w.style.transform = ""; w.style.opacity = "";
    pcStamps(0);
    f.classList.add("noanim");
    f.classList.remove("flipped");
    void f.offsetWidth;
    f.classList.remove("noanim");
    void w.offsetWidth;
    w.classList.add("pop");
    $("pcImg").innerHTML = "";
    $("pcAgain").hidden = true; $("pcGood").hidden = true;
    if (pcExam) {
      if (pcExIdx >= pcExList.length) { finishExam(); return; }
      k = pcExList[pcExIdx];
      pcPair = k;
      pcPreload(k); // answer image warms up while the card is still closed
      $("pcPair").textContent = k;
      $("pcStats").textContent = "exam " + (pcExIdx + 1) + "/" + pcExList.length + " \u00b7 " + pcExOk + " got \u00b7 swipe \u2192 = got it, \u2190 = missed";
      return;
    }
    k = pickWeighted(drillPool());
    pcPair = k;
    pcPreload(k);
    $("pcPair").textContent = k;
    $("pcStats").textContent = (pcScope === "sub" && pcLetters ? "subset [" + pcLetters.join("") + "] \u00b7 " : "") + "card " + pcN + " \u00b7 " + pcOk + " got it this session \u00b7 swipe \u2192 = got it, \u2190 = missed \u00b7 space = reveal / got it";
  }
  // the pair's UFR comm from Hotland's sheet (same Speffz corner letters as
  // the drill); doubles have no comm yet — parity placeholder until added
  function pcCommHtml(k) {
    var alg = CMD.algs && CMD.algs[k];
    if (alg) return '<div id="pcComm">' + esc(alg) + "</div>";
    if (k.charAt(0) === k.charAt(1)) return '<div id="pcComm">' + k.charAt(0) + " Parity Alg</div>";
    return "";
  }
  function pcReveal() {
    if (pcRevealed || !pcPair) return;
    pcRevealed = true;
    var m = pairs(), s = pcStats[pcPair], frag = FRAG[pcPair];
    $("pcImg").innerHTML = imgHtml(pcPair, "pcimg", true) + '<div>' + esc(m[pcPair]) + '</div>' + (frag ? '<div class="pcfrag">' + esc(frag) + (s ? " \u00b7 seen " + s.n + ", " + s.c + " right" : "") + '</div>' : "") + pcCommHtml(pcPair);
    $("pcCard").classList.add("flipped");
    $("pcAgain").hidden = false; $("pcGood").hidden = false;
    $("pcGood").focus();
  }
  function pcGrade(ok) {
    if (!pcRevealed) return;
    pcGradedAt = performance.now();
    var s = pcStats[pcPair] || { box: 0, n: 0, c: 0 };
    s.box = ok ? Math.min(5, s.box + 1) : 0;
    s.n++; if (ok) pcOk++;
    if (ok) s.c++;
    pcStats[pcPair] = s; savePc();
    if (pcExam) {
      if (ok) pcExOk++; else pcExMissed.push(pcPair);
      pcExIdx++;
    }
    pcNext();
  }

  // ---- "Nail it all": one full shuffled pass over every pair, then the misses.
  function startExam(list) {
    pcExam = true;
    pcExList = shuffle(list.slice());
    pcExIdx = 0; pcExOk = 0; pcExMissed = [];
    pcN = 0; pcOk = 0;
    $("pcChoose").hidden = true; $("pcPlay").hidden = false; // exams skip the chooser
    show("pairs");
    pcNext();
  }
  function finishExam() {
    pcExam = false; pcPair = null;
    var total = pcExOk + pcExMissed.length;
    $("exScore").textContent = total ? (pcExOk + "/" + total + (pcExOk === total ? " \u2014 nailed it all!" : "")) : "no pairs to test";
    var h = "", i;
    for (i = 0; i < pcExMissed.length; i++) {
      h += '<div class="extile" data-p="' + pcExMissed[i] + '" tabindex="0" role="button" aria-label="' + pcExMissed[i] + '"><img src="' + BASE + '/img/' + pcExMissed[i] + '.webp" alt="" loading="lazy" onerror="this.remove()"><div class="exp">' + pcExMissed[i] + '</div></div>';
    }
    $("exMissed").innerHTML = h;
    $("exMissedWrap").hidden = !pcExMissed.length;
    $("exRedo").hidden = !pcExMissed.length;
    show("examRes");
  }
  $("pcWrap").onclick = function () { if (pcFly || performance.now() - pcGradedAt < 400) return; pcReveal(); };
  $("pcAgain").onclick = function () { pcGrade(false); };
  $("pcGood").onclick = function () { pcGrade(true); };
  // tinder-style swipe on the revealed card: drag right = got it, left = missed.
  // touch-action:none on the wrap means the browser never steals a swipe for
  // page scrolling, so the drag works even with a thumb's vertical drift; a
  // clearly-vertical drag (|dy| > |dx|) springs back instead of mis-grading.
  // Swiping is disabled until the card is flipped — tap to reveal first.
  var pcDrag = null, pcFly = false, pcGradedAt = 0;
  var pcWrapEl = $("pcWrap");
  var pcYesEl = pcWrapEl.querySelector(".stamp.yes"), pcNoEl = pcWrapEl.querySelector(".stamp.no");
  function pcStamps(dx) {
    pcYesEl.style.opacity = Math.max(0, Math.min(1, dx / 80));
    pcNoEl.style.opacity = Math.max(0, Math.min(1, -dx / 80));
  }
  pcWrapEl.addEventListener("pointerdown", function (e) {
    if (pcFly || !pcRevealed || !pcPair || e.button) return; // swipe only after the flip
    pcWrapEl.classList.remove("pop", "anim");
    pcDrag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    try { pcWrapEl.setPointerCapture(e.pointerId); } catch (err) {}
  });
  pcWrapEl.addEventListener("pointermove", function (e) {
    if (!pcDrag || e.pointerId !== pcDrag.id) return;
    var dx = e.clientX - pcDrag.x;
    if (!pcDrag.moved && Math.abs(dx) < 8) return;
    pcDrag.moved = true;
    pcWrapEl.style.transform = "translateX(" + dx + "px) rotate(" + Math.max(-10, Math.min(10, dx * 0.06)) + "deg)";
    pcStamps(dx);
  });
  function pcDragEnd(e) {
    if (!pcDrag || e.pointerId !== pcDrag.id) return;
    var cx = typeof e.clientX === "number" ? e.clientX : pcDrag.x;
    var cy = typeof e.clientY === "number" ? e.clientY : pcDrag.y;
    var dx = cx - pcDrag.x, dy = cy - pcDrag.y;
    pcDrag = null;
    pcWrapEl.classList.add("anim");
    if (Math.abs(dx) >= 80 && Math.abs(dx) > Math.abs(dy)) {
      pcFly = true;
      var dir = dx > 0 ? 1 : -1;
      pcWrapEl.style.transform = "translateX(" + 520 * dir + "px) rotate(" + 18 * dir + "deg)";
      pcWrapEl.style.opacity = "0";
      pcStamps(520 * dir);
      setTimeout(function () { pcFly = false; pcGrade(dir > 0); }, 170);
    } else {
      pcWrapEl.style.transform = ""; pcWrapEl.style.opacity = "";
      pcStamps(0);
    }
  }
  pcWrapEl.addEventListener("pointerup", pcDragEnd);
  pcWrapEl.addEventListener("pointercancel", pcDragEnd);
  document.addEventListener("keydown", function (e) {
    if ($("pairs").hidden) return;
    if (!$("pcChoose").hidden) return; // chooser open: keys do nothing
    if (!pcRevealed && (e.key === " " || e.key === "Enter")) { e.preventDefault(); pcReveal(); }
    else if (pcRevealed && e.key === " ") { e.preventDefault(); pcGrade(true); }
    else if (pcRevealed && (e.key === "1" || e.key === "x" || e.key === "X")) { e.preventDefault(); pcGrade(false); }
    else if (pcRevealed && e.key === "2") pcGrade(true);
  });

  // ---- /chinese: Mandarin tone + vocab flashcards. Data comes from two PDFs:
  // the tone-method guide (window.__CN__: contours, the 20-pair grid, sandhi,
  // minimal pairs) and the HSK 3.0 first-1,000-words list, which streams from
  // /data/cn-vocab.json (generated by tools/gen-cn-vocab.py). Same tinder card
  // as the pairs drill: tap flips — hanzi becomes tone-colored pinyin, the
  // meaning, a contour sparkline and a speak button — then swipe grades into
  // a per-item spaced-repetition box (box 4+ counts as mastered).
  var CN = window.__CN__ || { tones: [], pairs: {}, minimal: [], sandhi: [], mistakes: [], videos: [] };
  var TONEC = { 0: "#737373", 1: "#c62f48", 2: "#0c7d55", 3: "#0055ff", 4: "#7a3fb8" };
  var PVMARK = { "ā":1, "á":2, "ǎ":3, "à":4, "ē":1, "é":2, "ě":3, "è":4, "ī":1, "í":2, "ǐ":3, "ì":4, "ō":1, "ó":2, "ǒ":3, "ò":4, "ū":1, "ú":2, "ǔ":3, "ù":4, "ǖ":1, "ǘ":2, "ǚ":3, "ǜ":4 };
  var LS_CNSRS = "mt.cn.srs.v1";
  var cnSrs = {};
  try { cnSrs = JSON.parse(localStorage.getItem(LS_CNSRS) || "{}") || {}; } catch (e) { cnSrs = {}; }
  function cnSave() { try { localStorage.setItem(LS_CNSRS, JSON.stringify(cnSrs)); } catch (e) {} }

  function cnPyHtml(p) { // pinyin with every tone-marked vowel in its tone color
    var out = "", i, c, t;
    for (i = 0; i < p.length; i++) {
      c = p.charAt(i);
      t = PVMARK[c.toLowerCase()];
      out += t ? '<span class="cnT' + t + '">' + esc(c) + "</span>" : esc(c);
    }
    return out;
  }
  function cnContour(tn, x0, x1) { // one contour inside an (x0..x1, 5..19) box
    var d = x1 - x0;
    if (tn === 1) return "M" + x0 + ",5 L" + x1 + ",5";
    if (tn === 2) return "M" + x0 + ",17 C" + (x0 + d * .35) + ",14 " + (x1 - d * .15) + ",8 " + x1 + ",5";
    if (tn === 3) return "M" + x0 + ",11 C" + (x0 + d * .15) + ",19 " + (x0 + d * .4) + ",20 " + (x0 + d * .55) + ",18 C" + (x0 + d * .8) + ",15 " + (x1 - d * .12) + ",9 " + x1 + ",6";
    if (tn === 4) return "M" + x0 + ",5 C" + (x0 + d * .4) + ",8 " + (x1 - d * .25) + ",15 " + x1 + ",19";
    return "M" + (x0 + d * .45) + ",14 L" + (x0 + d * .45 + .01) + ",14";
  }
  function cnToneSvg(tones, w, h) { // sparkline for a whole tone sequence
    w = w || 72; h = h || 22;
    var seg = (w - 8) / Math.max(1, tones.length), out = "", i, x0, t;
    for (i = 0; i < tones.length; i++) {
      x0 = 4 + i * seg; t = tones[i];
      if (t === 0) out += '<circle cx="' + (x0 + seg / 2) + '" cy="13" r="2.2" fill="' + TONEC[0] + '"/>';
      else out += '<path d="' + cnContour(t, x0, x0 + seg) + '" fill="none" stroke="' + TONEC[t] + '" stroke-width="2" stroke-linecap="round"/>';
    }
    return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '" aria-hidden="true">' + out + "</svg>";
  }
  function cnBadges(tones, extra) {
    var h = cnToneSvg(tones), i;
    for (i = 0; i < tones.length; i++) h += '<span class="cnBadge cnT' + tones[i] + '">' + tones[i] + "</span>";
    return '<div class="cnBadges">' + h + (extra || "") + "</div>";
  }
  function cnSpeak(txt) {
    try {
      if (!window.speechSynthesis) return;
      var u = new SpeechSynthesisUtterance(txt);
      u.lang = "zh-CN"; u.rate = 0.8;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  var cnVocab = null, cnScope = null, cnLevel = "all", cnDeck = [], cnQ = [];
  var cnCur = null, cnRevealed = false, cnN = 0, cnOk = 0, cnSpeakTxt = "", cnLabel = "";
  var cnDrag = null, cnFly = false, cnGradedAt = 0;
  var cnWrapEl = $("cnWrap");
  var cnYesEl = cnWrapEl.querySelector(".stamp.yes"), cnNoEl = cnWrapEl.querySelector(".stamp.no");
  function cnStamps(dx) {
    cnYesEl.style.opacity = Math.max(0, Math.min(1, dx / 80));
    cnNoEl.style.opacity = Math.max(0, Math.min(1, -dx / 80));
  }

  function cnItems() {
    var out = [], k;
    if (cnScope === "pairs") {
      for (k in CN.pairs) if (CN.pairs.hasOwnProperty(k)) out.push({ id: "p" + k, kind: "pair", key: k, t: [ +k.charAt(0), +k.charAt(1) ] });
      return out;
    }
    if (cnScope === "min") {
      for (k = 0; k < CN.minimal.length; k++) out.push({ id: "m" + k, kind: "min", i: k });
      return out;
    }
    var list = cnVocab || [];
    for (k = 0; k < list.length; k++) {
      if (cnLevel !== "all" && String(list[k].l) !== cnLevel) continue;
      out.push({ id: "v" + list[k].h + "|" + list[k].p, kind: "vocab", w: list[k] });
    }
    return out;
  }
  function cnMastered(items) {
    var n = 0, i;
    for (i = 0; i < items.length; i++) { var s = cnSrs[items[i].id]; if (s && s.b >= 4) n++; }
    return n;
  }
  function cnBuildQ() {
    var items = cnDeck.filter(function (it) { // mastered drops out of tiny decks too
      var s = cnSrs[it.id];
      return !(s && s.b >= 4) || cnDeck.length < 6;
    });
    if (!items.length) items = cnDeck;
    items.sort(function (a, b) { // weakest first, then least-recently seen
      var sa = cnSrs[a.id] || {}, sb = cnSrs[b.id] || {};
      if ((sa.b || 0) !== (sb.b || 0)) return (sa.b || 0) - (sb.b || 0);
      return (sa.ts || 0) - (sb.ts || 0);
    });
    cnQ = items;
  }
  function cnSetDeck(items, label) {
    cnDeck = items; cnQ = []; cnN = 0; cnOk = 0; cnLabel = label;
    $("cnChoose").hidden = true;
    $("cnGuideView").hidden = true;
    $("cnPlay").hidden = false;
    cnNext();
  }
  function cnStatsLine() {
    $("cnStats").textContent = cnLabel + " \u00b7 card " + cnN + " \u00b7 " + cnOk + " got it this session \u00b7 mastered " + cnMastered(cnDeck) + "/" + cnDeck.length + " \u00b7 swipe \u2192 = got it, \u2190 = missed \u00b7 space = reveal / got it";
  }
  function cnNext() {
    var w = cnWrapEl, f = $("cnCard");
    cnRevealed = false;
    w.classList.remove("anim");
    w.style.transform = ""; w.style.opacity = "";
    cnStamps(0);
    f.classList.add("noanim");
    f.classList.remove("flipped");
    void f.offsetWidth;
    f.classList.remove("noanim");
    void w.offsetWidth;
    w.classList.add("pop");
    $("cnAgain").hidden = true; $("cnGood").hidden = true;
    $("cnFront").innerHTML = ""; $("cnBackFace").innerHTML = "";
    if (!cnQ.length) cnBuildQ();
    if (!cnQ.length) { cnCur = null; $("cnStats").textContent = "nothing to drill here"; return; }
    cnCur = cnQ.shift();
    cnN++;
    cnRender();
    cnStatsLine();
  }
  function cnRender() {
    var it = cnCur, front = "", back = "", say = "";
    if (it.kind === "pair") {
      var c = CN.pairs[it.key];
      say = c.h.replace(" ", "");
      front = '<div class="cnZi">' + esc(c.h) + '</div><div class="pcq">say it with the right tones \u2014 tap flips</div>';
      back = '<div class="cnZi" style="font-size:clamp(2.6rem,9vw,3.6rem)">' + esc(c.h) + "</div>"
        + '<div class="cnPy">' + cnPyHtml(c.p) + "</div>"
        + '<div class="cnEng">' + esc(c.e) + "</div>"
        + cnBadges(it.t, c.sandhi ? '<span class="cnBadge" style="color:var(--dim)">' + esc(c.sandhi) + "</span>" : "")
        + '<button class="cnSpeak" id="cnSay" type="button">&#128266; speak</button>';
    } else if (it.kind === "min") {
      var mm = CN.minimal[it.i];
      say = mm.h;
      front = '<div class="cnZi">' + esc(mm.h) + '</div><div class="cnPy">' + cnPyHtml(mm.p) + "</div>"
        + '<div class="cnEng">' + esc(mm.e) + '</div><div class="pcq">say it, then flip \u2014 don\u2019t slip the tone</div>';
      back = '<div class="cnEng" style="margin:0 0 6px">slip the tone and you just said\u2026</div>'
        + '<div class="cnZi" style="font-size:clamp(2.6rem,9vw,3.6rem)">' + esc(mm.h2) + "</div>"
        + '<div class="cnPy">' + cnPyHtml(mm.p2) + "</div>"
        + '<div class="cnEng">' + esc(mm.e2) + "</div>"
        + '<button class="cnSpeak" id="cnSay" type="button">&#128266; speak</button>';
    } else {
      var wv = it.w;
      say = wv.h;
      front = '<div class="cnZi">' + esc(wv.h) + '</div><div class="pcq">read it aloud with the tones \u2014 tap flips</div>';
      back = '<div class="cnZi" style="font-size:clamp(2.6rem,9vw,3.6rem)">' + esc(wv.h) + "</div>"
        + '<div class="cnPy">' + cnPyHtml(wv.p) + "</div>"
        + '<div class="cnEng">' + esc(wv.e) + "</div>"
        + cnBadges(wv.t, '<span class="cnBadge" style="color:var(--dim)">HSK ' + wv.l + "</span>")
        + '<button class="cnSpeak" id="cnSay" type="button">&#128266; speak</button>';
    }
    cnSpeakTxt = say;
    $("cnFront").innerHTML = front;
    $("cnBackFace").innerHTML = back;
  }
  $("cnBackFace").addEventListener("click", function (e) {
    if (e.target && e.target.id === "cnSay") { e.stopPropagation(); cnSpeak(cnSpeakTxt); }
  });
  function cnReveal() {
    if (cnRevealed || !cnCur) return;
    cnRevealed = true;
    $("cnCard").classList.add("flipped");
    $("cnAgain").hidden = false; $("cnGood").hidden = false;
    $("cnGood").focus();
  }
  function cnGrade(ok) {
    if (!cnRevealed || !cnCur) return;
    cnGradedAt = performance.now();
    var s = cnSrs[cnCur.id] || { b: 0, ts: 0 };
    s.b = ok ? Math.min(5, s.b + 1) : 0;
    s.ts = Date.now();
    cnSrs[cnCur.id] = s; cnSave();
    if (ok) cnOk++;
    cnNext();
  }
  cnWrapEl.onclick = function () { if (cnFly || performance.now() - cnGradedAt < 400) return; cnReveal(); };
  $("cnAgain").onclick = function () { cnGrade(false); };
  $("cnGood").onclick = function () { cnGrade(true); };
  cnWrapEl.addEventListener("pointerdown", function (e) {
    if (cnFly || !cnRevealed || !cnCur || e.button) return; // swipe only after the flip
    cnWrapEl.classList.remove("pop", "anim");
    cnDrag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    try { cnWrapEl.setPointerCapture(e.pointerId); } catch (err) {}
  });
  cnWrapEl.addEventListener("pointermove", function (e) {
    if (!cnDrag || e.pointerId !== cnDrag.id) return;
    var dx = e.clientX - cnDrag.x;
    if (!cnDrag.moved && Math.abs(dx) < 8) return;
    cnDrag.moved = true;
    cnWrapEl.style.transform = "translateX(" + dx + "px) rotate(" + Math.max(-10, Math.min(10, dx * 0.06)) + "deg)";
    cnStamps(dx);
  });
  function cnDragEnd(e) {
    if (!cnDrag || e.pointerId !== cnDrag.id) return;
    var cx = typeof e.clientX === "number" ? e.clientX : cnDrag.x;
    var cy = typeof e.clientY === "number" ? e.clientY : cnDrag.y;
    var dx = cx - cnDrag.x, dy = cy - cnDrag.y;
    cnDrag = null;
    cnWrapEl.classList.add("anim");
    if (Math.abs(dx) >= 80 && Math.abs(dx) > Math.abs(dy)) {
      cnFly = true;
      var dir = dx > 0 ? 1 : -1;
      cnWrapEl.style.transform = "translateX(" + 520 * dir + "px) rotate(" + 18 * dir + "deg)";
      cnWrapEl.style.opacity = "0";
      cnStamps(520 * dir);
      setTimeout(function () { cnFly = false; cnGrade(dir > 0); }, 170);
    } else {
      cnWrapEl.style.transform = ""; cnWrapEl.style.opacity = "";
      cnStamps(0);
    }
  }
  cnWrapEl.addEventListener("pointerup", cnDragEnd);
  cnWrapEl.addEventListener("pointercancel", cnDragEnd);
  document.addEventListener("keydown", function (e) {
    if ($("cn").hidden || $("cnPlay").hidden || !cnCur) return;
    if (!cnRevealed && (e.key === " " || e.key === "Enter")) { e.preventDefault(); cnReveal(); }
    else if (cnRevealed && e.key === " ") { e.preventDefault(); cnGrade(true); }
    else if (cnRevealed && (e.key === "1" || e.key === "x" || e.key === "X")) { e.preventDefault(); cnGrade(false); }
    else if (cnRevealed && e.key === "2") cnGrade(true);
  });

  // ---- chinese chooser + guide
  function cnChoose() {
    cnScope = null; cnDeck = []; cnQ = []; cnCur = null;
    $("cnChoose").hidden = false;
    $("cnPlay").hidden = true;
    $("cnSubPanel").hidden = true;
    $("cnVocabPanel").hidden = true;
    $("cnGuideView").hidden = true;
    $("cnCards").hidden = false;
  }
  function cnBuildGrid() {
    var cols = ["1", "2", "3", "4", "0"], rows = ["1", "2", "3", "4"], h = "", i, j, key, c;
    for (j = 0; j < cols.length; j++) h += '<div class="cnLbl">' + (cols[j] === "0" ? "+neut" : "+" + cols[j]) + "</div>";
    for (i = 0; i < rows.length; i++) {
      for (j = 0; j < cols.length; j++) {
        key = rows[i] + cols[j];
        c = CN.pairs[key] || { h: "?", p: "" };
        h += '<button type="button" class="cnCell" data-k="' + key + '">' + esc(c.h) + '<span class="ccp">' + esc(c.p) + "</span></button>";
      }
    }
    $("cnPairGrid").innerHTML = h;
  }
  $("cnPairGrid").addEventListener("click", function (e) {
    var b = e.target.closest(".cnCell");
    if (!b) return;
    var k = b.getAttribute("data-k");
    cnScope = "pairs";
    cnSetDeck(cnItems().filter(function (it) { return it.key === k; }), "tone pair " + k.charAt(0) + "-" + k.charAt(1));
  });
  $("cnToneBtn").onclick = function () { $("cnCards").hidden = true; $("cnSubPanel").hidden = false; cnBuildGrid(); };
  $("cnPairStart").onclick = function () { cnScope = "pairs"; cnSetDeck(cnItems(), "tone pairs"); };
  $("cnPairBack").onclick = function () { $("cnSubPanel").hidden = true; $("cnCards").hidden = false; };
  $("cnMinBtn").onclick = function () { cnScope = "min"; cnSetDeck(cnItems(), "minimal pairs"); };
  function cnLoadVocab(cb) {
    if (cnVocab) return cb();
    $("cnVocabCount").textContent = "loading the 1,000-word list\u2026";
    fetch(BASE + "/data/cn-vocab.json").then(function (r) { return r.json(); }).then(function (j) {
      cnVocab = j;
      cb();
    }).catch(function () { $("cnVocabCount").textContent = "could not load the list"; });
  }
  function cnVocabCount() {
    var items = cnItems();
    $("cnVocabCount").textContent = items.length + " words \u00b7 " + cnMastered(items) + " mastered";
  }
  $("cnVocabBtn").onclick = function () { $("cnCards").hidden = true; $("cnVocabPanel").hidden = false; cnLoadVocab(cnVocabCount); };
  $("cnLevelChips").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var btns = this.querySelectorAll("button"), i;
    for (i = 0; i < btns.length; i++) btns[i].classList.toggle("on", btns[i] === b);
    cnLevel = b.getAttribute("data-l");
    cnLoadVocab(cnVocabCount);
  });
  $("cnVocabStart").onclick = function () {
    cnLoadVocab(function () {
      cnScope = "vocab";
      cnSetDeck(cnItems(), "vocab \u00b7 " + (cnLevel === "all" ? "all levels" : "HSK " + cnLevel));
    });
  };
  $("cnVocabBack").onclick = function () { $("cnVocabPanel").hidden = true; $("cnCards").hidden = false; };
  function cnBuildGuide() {
    var h = '<div class="cnGuide">', i;
    h += "<h3>The four contours (+ neutral)</h3>";
    for (i = 0; i < CN.tones.length; i++) {
      var t = CN.tones[i];
      h += '<div class="cnTrow"><div class="tv">' + cnToneSvg([t.n], 64, 22) + '</div><div class="tx"><b>' + esc(t.ma) + " " + esc(t.zi) + "</b> \u00b7 tone " + (t.n === 0 ? "neutral" : t.n) + " \u00b7 " + esc(t.desc) + '<div class="cue">' + esc(t.cue) + "</div></div></div>";
    }
    h += '<h3>Reading the marks</h3><p>m\u0101 ma1 \u00b7 m\u00e1 ma2 \u00b7 m\u01ce ma3 \u00b7 m\u00e0 ma4 \u00b7 ma ma5/ma0. The mark sits on a or e if either is present, otherwise on the o in ou, otherwise on the last vowel. Every syllable carries a tone \u2014 a two-syllable word has two, and the second one matters as much as the first.</p>';
    h += "<h3>Sandhi \u2014 three rules speech applies automatically</h3>";
    for (i = 0; i < CN.sandhi.length; i++) {
      var sd = CN.sandhi[i];
      h += "<p><b>" + esc(sd.rule) + "</b> \u2014 " + esc(sd.what) + '<br><span class="cue">' + esc(sd.ex) + "</span></p>";
    }
    h += '<p class="cue">Also common: a 3rd tone in front of any non-3rd is clipped to a plain low tone (half third) \u2014 do not force the full dip in fast speech.</p>';
    h += "<h3>Five mistakes English speakers make</h3>";
    for (i = 0; i < CN.mistakes.length; i++) h += "<p><b>" + esc(CN.mistakes[i][0]) + "</b> " + esc(CN.mistakes[i][1]) + "</p>";
    h += "<h3>Watch (in this order)</h3>";
    for (i = 0; i < CN.videos.length; i++) {
      var v = CN.videos[i];
      h += '<p><a class="cnLink" href="' + esc(v[3]) + '" target="_blank" rel="noopener">' + esc(v[0]) + "</a><br>" + '<span class="cue">' + esc(v[1]) + " \u00b7 " + esc(v[2]) + "</span></p>";
    }
    h += "</div>";
    $("cnGuideView").innerHTML = h;
  }
  $("cnGuideBtn").onclick = function () {
    cnBuildGuide();
    $("cnChoose").hidden = true;
    $("cnGuideView").hidden = false;
  };
  $("cnBack").onclick = function () {
    if ($("cnChoose").hidden || !$("cnSubPanel").hidden || !$("cnVocabPanel").hidden) cnChoose();
    else nav("setup");
  };

  // ---- library: the full image wall for quick review
  function openLb(k) {
    var m = pairs(), img = $("lbImg");
    img.style.display = "";
    img.onerror = function () { img.style.display = "none"; };
    img.src = BASE + "/img/" + k + ".webp";
    $("lbPair").textContent = k;
    $("lbWord").textContent = m[k] || TW[k] || "";
    $("lbFrag").textContent = FRAG[k] || "";
    $("lb").hidden = false;
  }
  function buildLib() {
    var m = pairs(), keys = Object.keys(m).sort(), byL = {}, L, i;
    for (i = 0; i < keys.length; i++) { L = keys[i].charAt(0); (byL[L] = byL[L] || []).push(keys[i]); }
    var letters = Object.keys(byL).sort(), h = "";
    for (i = 0; i < letters.length; i++) {
      L = letters[i];
      h += '<div class="libsec"><h3>' + L + '<span>' + byL[L].length + '</span></h3><div class="libgrid">';
      for (var j = 0; j < byL[L].length; j++) {
        var k = byL[L][j];
        h += '<div class="tile" data-p="' + k + '" tabindex="0" role="button" aria-label="' + k + " " + esc(m[k]) + '">'
          + '<img src="' + BASE + '/img/' + k + '.webp" alt="" loading="lazy" decoding="async">'
          + '<div class="ph">' + esc(m[k]) + '</div>'
          + '<div class="tp">' + k + '</div></div>';
      }
      h += '</div></div>';
    }
    // ---- twist-code review sections: candidate prefix systems (C/J/M), shown
    // after the normal wall. NOT drill pairs — excluded from generation, the
    // pairs drill and the exam; images live alongside the rest in public/img.
    if (TWD.prefixes.length) h += '<div class="hint" style="margin:26px 0 0">Twist codes &mdash; C + the sticker where your U/D colour sits on a twisted corner (yellow on UFL&rsquo;s left side = CF).</div>';
    for (var pi = 0; pi < TWD.prefixes.length; pi++) {
      var P = TWD.prefixes[pi], list = [];
      for (var oi = 0; oi < TWD.order.length; oi++) { var tk = P + TWD.order[oi]; if (TW[tk]) list.push(tk); }
      h += '<div class="libsec"><h3>' + P + '-prefix twists<span>' + list.length + '</span></h3><div class="libgrid">';
      for (var tj = 0; tj < list.length; tj++) {
        var k2 = list[tj];
        h += '<div class="tile" data-p="' + k2 + '" tabindex="0" role="button" aria-label="' + k2 + " " + esc(TW[k2]) + '">'
          + '<img src="' + BASE + '/img/' + k2 + '.webp" alt="" loading="lazy" decoding="async">'
          + '<div class="ph">' + esc(TW[k2]) + '</div>'
          + '<div class="tp">' + k2 + '</div></div>';
      }
      h += '</div></div>';
    }
    $("libBody").innerHTML = h;
    // flag tiles whose image is missing (404) — the text placeholder takes over.
    // Listeners go on after innerHTML: 404s fire async, never before this line.
    var tiles = $("libBody").querySelectorAll(".tile img");
    for (i = 0; i < tiles.length; i++) tiles[i].addEventListener("error", function () { this.parentNode.classList.add("noimg"); });
    $("libStat").textContent = keys.length + " pairs \u00b7 " + Object.keys(TW).length + " twist codes \u00b7 tap a tile to zoom";
  }
  // ---- tiktok feed: full-screen random review, endless reshuffled scroll
  // Fresh shuffle on every entry; approaching the end appends another batch
  // (first card swapped so it never repeats the batch boundary). Starred
  // pairs get up to 3 extra copies per batch, spliced in at random spots
  // but never right next to their twin.
  var LS_FBOOST = "mt.feedboost.v1", sfBoost = {};
  try { sfBoost = JSON.parse(localStorage.getItem(LS_FBOOST) || "{}") || {}; } catch (e) { sfBoost = {}; }
  function saveBoost() { try { localStorage.setItem(LS_FBOOST, JSON.stringify(sfBoost)); } catch (e) {} }
  function sfCardHtml(k) {
    var m = pairs(), b = sfBoost[k] || 0;
    return '<div class="sfCard" data-p="' + k + '">' + imgHtml(k, "sfimg")
      + '<div class="pl">' + k + '</div><div class="sfw">' + esc(m[k]) + '</div>'
      + (FRAG[k] ? '<div class="sff">' + esc(FRAG[k]) + '</div>' : '')
      + '<wired-button class="sfMore' + (b ? " on" : "") + '" aria-label="show ' + k + ' more often">' + (b ? "showing \u00d7" + b + " more" : "show more of this") + '</wired-button></div>';
  }
  var sfLast = null;
  function sfBatch(prevLast) {
    var ks = Object.keys(pairs());
    shuffle(ks);
    if (prevLast && ks[0] === prevLast) { var t = ks[0]; ks[0] = ks[1]; ks[1] = t; }
    var extras = [], k, n;
    for (var bi = 0; bi < ks.length; bi++) { k = ks[bi]; for (n = 0; n < (sfBoost[k] || 0); n++) extras.push(k); }
    shuffle(extras);
    for (var ei = 0; ei < extras.length; ei++) {
      k = extras[ei];
      var placed = false;
      for (var tries = 0; tries < 12 && !placed; tries++) {
        var at = 1 + Math.floor(Math.random() * (ks.length - 1));
        if (ks[at] !== k && ks[at - 1] !== k && (ks[at + 1] || "") !== k) { ks.splice(at, 0, k); placed = true; }
      }
      if (!placed) ks.push(k);
    }
    var h = "";
    for (var i = 0; i < ks.length; i++) h += sfCardHtml(ks[i]);
    sfLast = ks[ks.length - 1];
    return h;
  }
  function buildFeed() {
    var f = $("sfFeed");
    f.innerHTML = sfBatch(null);
    f.scrollTop = 0;
  }
  function sfAppend() { $("sfFeed").insertAdjacentHTML("beforeend", sfBatch(sfLast)); }
  function sfMove(dir) {
    var f = $("sfFeed");
    var idx = Math.round(f.scrollTop / f.clientHeight) + dir;
    var max = Math.max(0, Math.round(f.scrollHeight / f.clientHeight) - 1);
    if (idx < 0) idx = 0;
    if (idx > max) idx = max;
    // instant jump — smooth scrolls issued from a keydown handler get
    // cancelled by the mandatory scroll-snap re-check in some browsers
    f.scrollTo(0, idx * f.clientHeight);
  }


  // ---- comms data: Hotland's UFR-buffer corner comm sheet (src/comms.js).
  // Pair "XY": X = first target -> column X, Y = last target -> row Y. The
  // pairs drill shows algs[pair] raw on the flip (bare setups, slash notation,
  // wides kept verbatim); doubles (XX) are parity placeholders; same-corner
  // pairs never memo; C/J/M are the buffer stickers.
  var CMD = window.__COMMS__ || { order: [], names: {}, cornerOf: {}, algs: {} };
  // wired elements draw their sketch at whatever size the host is when the
  // async webfont swaps in — nudge a resize once fonts settle so they redraw
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { window.dispatchEvent(new Event("resize")); });
  }

  // ---- URL paths: generate = base path, pairs drill = /pairs, library = /library.
  // Every main view owns a shareable URL; back/forward and reloads stay in sync.
  var SUBS = { setup: "", pairs: "pairs", lib: "library", scroll: "feed", cn: "chinese" };
  function viewFromPath(p) {
    if (p.indexOf(BASE) !== 0) return null;
    var sub = p.slice(BASE.length).replace(/^\\/+|\\/+$/g, "");
    if (sub === "pairs") return "pairs";
    if (sub === "library") return "lib";
    if (sub === "feed" || sub === "scroll") return "scroll";
    if (sub === "chinese") return "cn";
    return "setup";
  }
  function enterView(v) {
    if (v === "pairs") { pcExam = false; showChoose(); }
    else if (v === "lib") { buildLib(); window.scrollTo(0, 0); }
    else if (v === "scroll") buildFeed();
    else if (v === "cn") cnChoose();
    document.body.classList.toggle("onlib", v === "lib"); // full-bleed wall: hide the wavy edges
    show(v);
  }
  function nav(view) {
    var url = BASE + (SUBS[view] ? "/" + SUBS[view] : "");
    if (location.pathname !== url) history.pushState({ v: view }, "", url);
    enterView(view);
  }
  window.addEventListener("popstate", function () {
    var v = viewFromPath(location.pathname);
    if (v !== null) enterView(v);
  });
  $("pairsBtn").onclick = function () { nav("pairs"); };
  $("cnBtn").onclick = function () { nav("cn"); };
  // ---- drill scope chooser: ALL, or a subset of letters. The subset restricts
  // the weighted pool to every pair containing AT LEAST ONE of the picked
  // letters (open pool). Selection persists per device.
  var pcScope = null, pcLetters = null;
  var LS_PCSEL = "mt.drillsel.v1";
  function drillPool() {
    var keys = drillable();
    if (pcScope !== "sub" || !pcLetters || !pcLetters.length) return keys;
    // a subset drills every pair CONTAINING any of the chosen letters —
    // A + U gives AU/UA/AA/UU but also UB, AS, AW, UK, ... (open pool, like
    // the single-letter case; closed AND-pools are useless for memo drilling)
    return keys.filter(function (k) {
      return pcLetters.indexOf(k.charAt(0)) >= 0 || pcLetters.indexOf(k.charAt(1)) >= 0;
    });
  }
  function showChoose() {
    pcScope = null; pcLetters = null;
    $("pcChoose").hidden = false;
    $("pcPlay").hidden = true;
    $("pcCards").hidden = false;
    $("pcSubPanel").hidden = true;
  }
  function pcSessionStart() {
    $("pcChoose").hidden = true;
    $("pcPlay").hidden = false;
    pcN = 0; pcOk = 0;
    pcNext();
  }
  function subChecked() {
    var out = [], btns = $("pcSubList").querySelectorAll("button.on");
    for (var i = 0; i < btns.length; i++) out.push(btns[i].getAttribute("data-l"));
    return out;
  }
  function pcSubCount() {
    var sel = subChecked(), n = 0, keys = drillable();
    if (!sel.length) { $("pcSubCount").textContent = "pick at least one letter"; return; }
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (sel.indexOf(k.charAt(0)) >= 0 || sel.indexOf(k.charAt(1)) >= 0) n++;
    }
    $("pcSubCount").textContent = n + " pairs available";
  }
  function buildSubList(checked) {
    var letters = [], seen = {}, keys = drillable();
    for (var i = 0; i < keys.length; i++) {
      if (!seen[keys[i].charAt(0)]) { seen[keys[i].charAt(0)] = true; letters.push(keys[i].charAt(0)); }
    }
    letters.sort();
    var h = "";
    for (var j = 0; j < letters.length; j++) {
      h += '<button type="button" data-l="' + letters[j] + '"' + (checked.indexOf(letters[j]) >= 0 ? ' class="on"' : "") + ">" + letters[j] + "</button>";
    }
    $("pcSubList").innerHTML = h;
  }
  $("pcAll").onclick = function () { pcScope = "all"; pcLetters = null; pcSessionStart(); };
  $("pcAll").addEventListener("keydown", function (e) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); this.click(); } });
  $("pcSubBtn").onclick = function () {
    $("pcCards").hidden = true;
    $("pcSubPanel").hidden = false;
    var saved = [];
    try { saved = JSON.parse(localStorage.getItem(LS_PCSEL) || "[]") || []; } catch (e) {}
    buildSubList(saved);
    pcSubCount();
  };
  $("pcSubBtn").addEventListener("keydown", function (e) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); this.click(); } });
  $("pcSubList").addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button[data-l]") : null;
    if (!b) return;
    b.classList.toggle("on");
    pcSubCount();
  });
  $("pcSubBack").onclick = function () { $("pcSubPanel").hidden = true; $("pcCards").hidden = false; };
  $("pcSubStart").onclick = function () {
    var sel = subChecked();
    if (!sel.length) return;
    pcScope = "sub";
    pcLetters = sel;
    try { localStorage.setItem(LS_PCSEL, JSON.stringify(sel)); } catch (e) {}
    pcSessionStart();
  };
  $("pcBack").onclick = function () {
    if ($("pcChoose").hidden) showChoose(); // mid-drill: back to the chooser
    else nav("setup");
  };
  $("libBtn").onclick = function () { nav("lib"); };
  $("libBack").onclick = function () { nav("setup"); };
  $("feedBtn").onclick = function () { nav("scroll"); };
  $("sfBack").onclick = function () { nav("setup"); };
  // Endless feed: nearing the bottom appends another reshuffled batch.
  $("sfFeed").addEventListener("scroll", function () {
    var f = $("sfFeed");
    if (f.scrollHeight - f.scrollTop - f.clientHeight < f.clientHeight * 2) sfAppend();
  });
  // Star a pair to see it a bit more often (up to 3 extra copies per batch).
  $("sfFeed").addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".sfMore") : null;
    if (!b) return;
    var k = b.closest(".sfCard").getAttribute("data-p");
    var n = Math.min(3, (sfBoost[k] || 0) + 1);
    sfBoost[k] = n;
    saveBoost();
    b.classList.add("on");
    b.textContent = "showing \u00d7" + n + " more";
  });
  // The Think BIG! title is a link home (SPA-navigated; real href for new tabs).
  $("brandHome").href = BASE;
  $("brandHome").onclick = function (e) { e.preventDefault(); nav("setup"); };
  // ---- "Nail it all" exam
  $("examBtn").onclick = function () { startExam(drillable()); };
  $("exRedo").onclick = function () { var missed = pcExMissed.slice(); startExam(missed); };
  $("exBack").onclick = function () { nav("setup"); };
  $("exMissed").addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest(".extile") : null;
    if (t) openLb(t.getAttribute("data-p"));
  });
  $("libBody").addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest(".tile") : null;
    if (t && !t.classList.contains("noimg")) openLb(t.getAttribute("data-p"));
  });
  $("libBody").addEventListener("keydown", function (e) {
    if (e.key !== "Enter") return;
    var t = e.target.closest ? e.target.closest(".tile") : null;
    if (t && !t.classList.contains("noimg")) { e.preventDefault(); openLb(t.getAttribute("data-p")); }
  });
  $("lb").onclick = function () { $("lb").hidden = true; };
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !$("lb").hidden) { $("lb").hidden = true; return; }
    if (!$("scroll").hidden && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); sfMove(e.key === "ArrowDown" ? 1 : -1); }
  });

  // ---- mastery counter: pairs sitting at box >= 4 in the spaced-repetition stats
  function masteredCount() {
    var keys = drillable(), n = 0, i;
    for (i = 0; i < keys.length; i++) { var s = pcStats[keys[i]]; if (s && s.box >= 4) n++; }
    return n;
  }
  function updateMastery() {
    $("dbCount").textContent = drillable().length + " pairs ready \u00b7 " + masteredCount() + " mastered";
  }
  updateMastery();
  renderHist();
  // Deep link: /memo-trainer/pairs or /memo-trainer/library opens that view.
  enterView(viewFromPath(location.pathname) || "setup");
  // wired-button/wired-input style their inner <button>/<input> with uppercase,
  // own letter-spacing and weight 400 — pin them to the app's type (main's
  // button rule: font inherit, weight 600, letter-spacing .01em). The
  // elements upgrade asynchronously (esm.sh module), so pin after definition.
  function pinWired(el) {
    var sr = el.shadowRoot;
    if (!sr || sr.querySelector("style.mtFont")) return;
    var st = document.createElement("style");
    st.className = "mtFont";
    st.textContent = ":host button,:host input,:host textarea{font:inherit;font-weight:600;letter-spacing:.01em;text-transform:none;}";
    sr.appendChild(st);
  }
  function pinAllWired() {
    var els = document.querySelectorAll("wired-button, wired-input");
    for (var i = 0; i < els.length; i++) pinWired(els[i]);
  }
  if (window.customElements) {
    Promise.all([
      customElements.whenDefined("wired-button"),
      customElements.whenDefined("wired-input"),
    ]).then(pinAllWired);
  }
})();
</script>
</body>
</html>`;

// Secret path on the misc subdomain where the app lives (unguessable, changeable).
const SECRET_PATH = "/memo-trainer";

const HTML = PAGE
	.replace("__PAIRS_JSON__", () => JSON.stringify(DEFAULT_PAIRS))
	.replace("__PIECES_JSON__", () => JSON.stringify(PIECE_GROUPS))
	.replace("__STORY_JSON__", () => JSON.stringify({ frags: FRAGMENTS, passive: PASSIVE, active: ACTIVE, adv: ADV, fin: FIN }))
	.replace("__BASE_JSON__", () => JSON.stringify(SECRET_PATH))
	.replace("__TWISTS_JSON__", () => JSON.stringify({ words: TWIST_PAIRS, order: TWIST_ORDER, prefixes: TWIST_PREFIXES }))
	.replace("__COMMS_JSON__", () => JSON.stringify({ order: COMM_ORDER, names: COMM_NAMES, cornerOf: COMM_CORNER, algs: COMM_ALGS }))
	.replace("__CN_JSON__", () => JSON.stringify(CN));

export default {
	async fetch(request, env) {
		const p = new URL(request.url).pathname;
		if (p === SECRET_PATH) return serve();
		if (p.startsWith(SECRET_PATH + "/")) {
			if (p === SECRET_PATH + "/health") return new Response("ok");
			if (p.startsWith(SECRET_PATH + "/img/") || p.startsWith(SECRET_PATH + "/data/")) {
				const res = await env.ASSETS.fetch(new Request("https://assets.local" + p.slice(SECRET_PATH.length)));
				if (!res.ok) return new Response("Not found", { status: 404 });
				const r = new Response(res.body, res);
				// data feeds (vocab lists) can be regenerated — cache them briefly,
				// images forever
				r.headers.set("cache-control", p.startsWith(SECRET_PATH + "/data/")
					? "public, max-age=3600"
					: "public, max-age=31536000, immutable");
				return r;
			}
			return serve();
		}
		return new Response("Not found", { status: 404 });
	},
};

function serve() {
	return new Response(HTML, {
		headers: {
			"content-type": "text/html; charset=utf-8",
			"cache-control": "no-store",
			"x-robots-tag": "noindex, nofollow",
			"referrer-policy": "no-referrer",
		},
	});
}
