"""Check site/data/shiurim.json and shiurim-en.json before publishing. Exit 1 with a list of problems."""
import json, sys
KINDS = {"preview", "tanach", "chazal", "rishonim", "kabbalah", "modern", "dispute", "reflect"}
errors = []
he, en = (json.load(open(f"site/data/{f}.json", encoding="utf-8")) for f in ("shiurim", "shiurim-en"))
if [s["id"] for s in he] != [s["id"] for s in en]: errors.append("the two languages list different shiurim")
for a, b in zip(he, en):
    if [c["k"] for c in a["cards"]] != [c["k"] for c in b["cards"]]: errors.append(f"{a['id']}: cards differ between languages")
ids = set()
shiurim = he + en
for n, s in enumerate(shiurim):
    if n == len(he): ids = set()
    w = ("he " if n < len(he) else "en ") + s.get("id", "?")
    if w in ids: errors.append(f"{w}: duplicate id")
    ids.add(w)
    for k in ("id", "label", "category", "title", "subtitle", "minutes", "cards"):
        if not s.get(k): errors.append(f"{w}: '{k}' missing")
    if s.get("category") not in {"א", "ב", "ג", "ד", "ה", "ו"}: errors.append(f"{w}: category must be א-ו")
    kinds = [c.get("k") for c in s["cards"]]
    if kinds[0] != "preview" or kinds[-2:] != ["dispute", "reflect"]:
        errors.append(f"{w}: must open with preview and end with dispute, reflect")
    for i, c in enumerate(s["cards"]):
        if c.get("k") not in KINDS: errors.append(f"{w} card {i}: bad kind {c.get('k')!r}")
        if not c.get("t"): errors.append(f"{w} card {i}: no title")
        if c.get("k") in {"preview", "dispute"} and not c.get("pts"): errors.append(f"{w} card {i}: no pts")
        if c.get("k") in KINDS - {"preview", "dispute", "reflect"} and not (c.get("sub") and c.get("b") and c.get("b2") and c.get("next")):
            errors.append(f"{w} card {i}: source cards need sub, b, b2 and next")
if errors:
    print("FAIL:\n  " + "\n  ".join(errors)); sys.exit(1)
print(f"OK: {len(he)} shiurim in two languages, {sum(len(s['cards']) for s in he)} cards each")
