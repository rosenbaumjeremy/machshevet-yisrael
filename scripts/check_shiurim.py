"""Check site/data/shiurim.json before publishing. Exit 1 with a list of problems."""
import json, sys
KINDS = {"preview", "tanach", "chazal", "rishonim", "kabbalah", "modern", "dispute", "reflect"}
errors, ids = [], set()
shiurim = json.load(open("site/data/shiurim.json", encoding="utf-8"))
for s in shiurim:
    w = s.get("id", "?")
    if w in ids: errors.append(f"{w}: duplicate id")
    ids.add(w)
    for k in ("id", "label", "category", "title", "subtitle", "minutes", "cards"):
        if not s.get(k): errors.append(f"{w}: '{k}' missing")
    if s.get("category") not in {"א", "ב", "ג", "ד"}: errors.append(f"{w}: category must be א-ד")
    kinds = [c.get("k") for c in s["cards"]]
    if kinds[0] != "preview" or kinds[-2:] != ["dispute", "reflect"]:
        errors.append(f"{w}: must open with preview and end with dispute, reflect")
    for i, c in enumerate(s["cards"]):
        if c.get("k") not in KINDS: errors.append(f"{w} card {i}: bad kind {c.get('k')!r}")
        if not c.get("t"): errors.append(f"{w} card {i}: no title")
        if c.get("k") in {"preview", "dispute"} and not c.get("pts"): errors.append(f"{w} card {i}: no pts")
        if c.get("k") in KINDS - {"preview", "dispute", "reflect"} and not (c.get("sub") and c.get("b") and c.get("next")):
            errors.append(f"{w} card {i}: source cards need sub, b and next")
if errors:
    print("FAIL:\n  " + "\n  ".join(errors)); sys.exit(1)
print(f"OK: {len(shiurim)} shiurim, {sum(len(s['cards']) for s in shiurim)} cards")
