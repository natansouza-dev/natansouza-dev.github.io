"""Write pt/i18n/<key>.json, used by pt/live-pt.js to show the projects in Portuguese inside the live view."""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from small import COMMON, OSTUNI, LILA, FOGO, CAFEJOY, LUMEN, RE_COMMON, RE_SITE
from big import VANILLA, VANILLA_RE, MUNAL, MUNAL_RE
OUT = Path(__file__).resolve().parents[2] / "pt" / "i18n"
OUT.mkdir(parents=True, exist_ok=True)
sites = {"munal": (MUNAL, MUNAL_RE), "vanilla": (VANILLA, [r for r in VANILLA_RE if r[1]]), "ostuni": (OSTUNI, []), "lila": (LILA, []),
         "cafejoy": (CAFEJOY, []), "fogo": (FOGO, RE_SITE["fogo"]), "lumen": (LUMEN, RE_SITE["lumen"])}
for k, (d, rx) in sites.items():
    text = {**COMMON, **d}
    import re as _re
    rx = [[pat, _re.sub(r"\\(\d)", r"$\1", rep)] for pat, rep in rx]  # JS uses $1, not \1
    common = [[pat, _re.sub(r"\\(\d)", r"$\1", rep)] for pat, rep in RE_COMMON]
    (OUT / f"{k}.json").write_text(json.dumps({"text": text, "re": rx + common}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(k, len(text))
