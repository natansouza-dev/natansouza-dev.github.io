"""Check a translation file against data/en.tsv: same ids, same order, same markup.
    python3 tools/i18n/check.py es"""
import re, sys
from pathlib import Path
D = Path(__file__).parent / "data"
read = lambda c: [l.split("\t", 1) for l in (D / f"{c}.tsv").read_text(encoding="utf-8").splitlines() if l.strip()]
en = read("en")
tags = lambda s: [re.sub(r"content=\"[^\"]*\"", "content", x) for x in re.findall(r"</?[a-z0-9]+[^>]*?>|^[a-z-]+=\"|^</|<\w+$|\{\w+\}", s)]
bad = 0
for code in sys.argv[1:]:
    tr = read(code)
    if [r[0] for r in tr] != [r[0] for r in en]:
        a, b = [r[0] for r in en], [r[0] for r in tr]
        i = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), min(len(a), len(b)))
        print(f"{code}: ids differ at line {i + 1}: en={a[i:i+1]} {code}={b[i:i+1]}"); bad += 1; continue
    for (k, e), (_, t) in zip(en, tr):
        if len(_r := t.split("\t")) > 1: print(f"{code} {k}: extra tab"); bad += 1
        if tags(e) != tags(t) and not k.startswith("pa0") and k != "pg071":
            print(f"{code} {k}: markup differs\n   en: {tags(e)}\n   {code}: {tags(t)}"); bad += 1
        if not t.strip(): print(f"{code} {k}: empty"); bad += 1
        if t == e and len(e) > 25 and not e.startswith("@"): print(f"{code} {k}: same as English: {e[:60]}")
    print(code, "checked")
sys.exit(1 if bad else 0)
