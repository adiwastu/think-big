# Parses the pdftotext -layout dump of "FIRST 1000 Words.pdf" (HSK 3.0 first
# 1,000 words) into public/data/cn-vocab.json for the /chinese page.
#
# Row quirks handled (all present in the real dump):
#   - the row marker line precedes its content; the table header ("# WORD …")
#     repeats at every page start and is dropped
#   - the POS column may be missing, fused into the pinyin ("zhōngxuéshēng名")
#     or separated by single spaces ("形、介、（动、量） right; correct")
#   - a wrapped english tail may land on the line BEFORE the row's hanzi
#   - hanzi and pinyin may share one token ("有（一）点儿 yǒu(yì)diǎnr")
# Tokens are classified: hanzi (CJK) -> pinyin run (diacritic-bearing, or
# tone-stripped form in the syllable inventory) -> POS (CJK, dropped) -> english.
# The syllable inventory is derived from the dump itself (every diacritic-
# bearing token, tone-stripped) plus the usual neutral syllables.
#
# Usage:  pdftotext -layout "FIRST 1000 Words.pdf" words.txt
#         python tools/gen-cn-vocab.py words.txt
import json, re, sys, unicodedata

src = sys.argv[1] if len(sys.argv) > 1 else "words.txt"

MARK = {}
for base, marks in (("a", "āáǎà"), ("e", "ēéěè"), ("i", "īíǐì"),
                    ("o", "ōóǒò"), ("u", "ūúǔù"), ("ü", "ǖǘǚǜ")):
    for i, mk in enumerate(marks):
        MARK[mk] = i + 1
DIAC = "".join(MARK)
CJK = re.compile(r"[\u4e00-\u9fff]+")
PINYIN_OK = re.compile(r"^[a-zA-Z" + DIAC + r"()'/ -]+$")
HEADER = {"#", "WORD", "PINYIN", "POS", "ENGLISH"}

NEUTRAL = {"ba", "de", "le", "ma", "ne", "me", "men", "zi", "tou", "you",
           "shang", "li", "huo", "qi", "si", "yisi", "yi", "ge", "fu", "a"}

def strip_tones(s):
    return "".join(c for c in unicodedata.normalize("NFD", s)
                   if unicodedata.category(c) != "Mn").lower()

# ---- pass 1: rows + syllable inventory --------------------------------------
rows = {}
cur = None
for line in open(src, encoding="utf-8"):
    s = line.rstrip("\n")
    m = re.match(r"^\s*(\d{1,4})\s*$", s)
    if m:
        n = int(m.group(1))
        if 1 <= n <= 1001:
            cur = n; rows.setdefault(n, {"toks": []})
        continue
    t = s.strip()
    if not t or cur is None:
        continue
    toks = [x for x in re.split(r"\s{2,}", t) if x]
    toks = [x for x in toks if x not in HEADER]
    if not toks:
        continue
    r = rows[cur]
    if len(toks) == 1 and not r["toks"] and CJK.search(toks[0]):
        r["toks"] = [toks[0]]                      # hanzi alone on its line
    elif r["toks"] and not any(CJK.search(x) for x in toks):
        r["toks"][-1] += " " + " ".join(toks)      # wrapped english tail
    else:
        r["toks"] += toks

inv = set(NEUTRAL)
for r in rows.values():
    for t in r["toks"]:
        for part in t.split(" "):
            if re.search("[" + DIAC + "]", part) and PINYIN_OK.match(part):
                inv.add(strip_tones(part.replace("(", "").replace(")", "").replace("'", "")))

# ---- pass 2: classify ---------------------------------------------------------
def parse_row(toks):
    prefix = ""
    i = 0
    # english tail of the previous page-break row sitting before the hanzi
    # (only when the tail itself doesn't START with hanzi — that's a fused
    # "办公室 bàngōngshì" token instead)
    if len(toks) > 1 and CJK.search(toks[0]) and re.match(r"^[A-Za-z(]", toks[0]) \
            and re.search("[a-zA-Z]{3}", toks[0]) \
            and CJK.fullmatch(toks[1]) and len(toks[1]) <= 2:
        prefix = toks[0]; i = 1
    hanzi = toks[i]
    # fused "有（一）点儿 yǒu(yì)diǎnr [english…]" — split within one token
    m = re.match(r"^([\u4e00-\u9fff（）()、]+) ([a-zA-Z" + DIAC + r"()'/-]+)(?: (.+))?$", hanzi)
    if m:
        hanzi, py0 = m.group(1), m.group(2)
        toks = [hanzi, py0] + ([m.group(3)] if m.group(3) else []) + toks[i + 1:]
        i = 0
    i += 1
    py = []
    while i < len(toks):
        t = re.sub(r"[\s\u4e00-\u9fff、（）()]+$", "", toks[i])   # trailing fused POS
        if not PINYIN_OK.match(t):
            break
        if not (re.search("[" + DIAC + "]", t)
                or strip_tones(t.replace("(", "").replace(")", "").replace("'", "").replace(" ", "")) in inv):
            break
        py.append(t); i += 1
    pinyin = "".join(py).replace(" ", "")
    if i < len(toks) and CJK.search(toks[i]):
        # POS may have english glued to it by single spaces ("形、介、（动、量） right; …")
        mp = re.match(r"^([\u4e00-\u9fff、（）()/]*[\u4e00-\u9fff、（）()])([\s\S]*)$", toks[i])
        pos, tail = mp.group(1), mp.group(2).strip()
        i += 1
        eng0 = (prefix + " " if prefix else "") + tail
    else:
        eng0 = prefix
    eng = (eng0 + " " if eng0 else "") + " ".join(toks[i:]).strip()
    m2 = re.search("([" + DIAC + r"][a-zA-Z]*)([\u4e00-\u9fff、（）()]+)$", pinyin)
    if m2:                                          # fused POS ("zhōngxuéshēng名")
        pinyin = pinyin[:m2.start(2)]
    return hanzi, pinyin, eng

def tones_of(hanzi, pinyin):
    n = len(hanzi)
    tail = pinyin[max((pinyin.rfind(c) for c in MARK), default=-1) + 1:] \
        if any(c in MARK for c in pinyin) else pinyin
    if hanzi.endswith("儿") and n > 1 and re.match(r"^[a-zA-Z()' ]*r$", tail):
        n -= 1                                      # rhotacized 儿: no own tone
    seq = [MARK[c] for c in pinyin if c in MARK]
    seq += [0] * max(0, n - len(seq))
    return seq[:n]

out, missing = [], []
for n in sorted(rows):
    toks = rows[n]["toks"]
    if not toks or not CJK.search(toks[0]):
        missing.append((n, toks)); continue
    h, p, e = parse_row(toks)
    if not p or not CJK.fullmatch(re.sub(r"[（）()、]", "", h)):
        missing.append((n, toks)); continue
    h = re.sub(r"[（）()、]", "", h)
    senses = [x.strip() for x in e.split(";") if x.strip()]
    e = "; ".join(senses[:2]) or "—"
    e = (e[:60] + "…") if len(e) > 60 else e
    hsk = 1 if n <= 300 else (2 if n <= 500 else 3)
    out.append({"h": h, "p": p, "e": e, "t": tones_of(h, p), "l": hsk})

# row 138 dumps with the previous entry's english tail fused in front of the
# hanzi ("…五等爵位 男 nán …") — the classifier can't untie it, patch by hand
FIX = {138: {"h": "男", "p": "nán", "t": [2], "l": 1,
             "e": "male; man; baron, the lowest rank of nobility (五等爵位)"}}
for w in out:
    if w["l"] == 1 and w["h"] == "等爵位" or (w["h"] == "男" and w["p"] != "nán"):
        w.update(FIX[138])

seen = {}
for w in out:                                       # dedupe cross-listed rows
    if w["h"] not in seen or w["l"] < seen[w["h"]]["l"]:
        seen[w["h"]] = w
final = sorted(seen.values(), key=lambda w: (w["l"], w["p"]))

print("rows:", len(out), "| unique:", len(final), "| missing:", len(missing))
for m in missing[:15]:
    print("  MISSING", m)
sus = [w for w in final if len(w["h"]) != len(w["t"]) and not w["h"].endswith("儿")]
print("hanzi/tone mismatches:", len(sus), [(w["h"], w["p"], w["t"]) for w in sus[:8]])
noeng = [w for w in final if w["e"] == "—"]
print("no english:", len(noeng), noeng[:6])
with open("public/data/cn-vocab.json", "w", encoding="utf-8") as f:
    json.dump(final, f, ensure_ascii=False, separators=(",", ":"))
print("wrote public/data/cn-vocab.json")
