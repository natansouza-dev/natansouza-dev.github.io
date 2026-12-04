"""Build every translated portfolio from index.html (English).

    python3 tools/i18n/build.py          # all languages that have data/<code>.tsv
    python3 tools/i18n/build.py es fr    # only these

Strings live in data/<code>.tsv (id <TAB> text), with the English source in data/en.tsv.
Everything that is not a plain string (dates, clock, sentences with data in them) is in lang/<code>.py.
Each language gets <code>/index.html and <code>/i18n/<project>.json, used by live.js to translate the
projects inside the live-view phone. The projects themselves stay in English when opened in a new tab.
Every page fragment must be found exactly once, so a changed English sentence fails loudly.
"""
import html, importlib, json, re, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SITE = "https://natansouza-dev.github.io"
ORDER = ["en", "pt", "es", "fr", "de", "it", "nl", "ja", "ko", "zh"]
LIVE_SITES = ["munal", "vanilla", "ostuni", "lila", "cafejoy", "fogo", "lumen"]
sys.path.insert(0, str(HERE / "lang"))

EN_LANG = {"CODE": "en", "HTML_LANG": "en", "NAME": "English", "EN_NAME": "English",
           "UI": {"language": "Language", "find": "Find a language", "placeholder": "Type a letter…", "none": "No language starts with that."}}


def tsv(code):
    rows = {}
    for n, line in enumerate((HERE / "data" / f"{code}.tsv").read_text(encoding="utf-8").splitlines(), 1):
        if not line.strip():
            continue
        key, sep, text = line.partition("\t")
        if not sep:
            raise SystemExit(f"{code}.tsv line {n}: no tab")
        rows[key] = text
    return rows


EN = tsv("en")
available = [c for c in ORDER if c == "en" or (HERE / "data" / f"{c}.tsv").exists()]
mods = {c: importlib.import_module(c) for c in available if c != "en"}


def info(code):
    if code == "en":
        return EN_LANG
    m = mods[code]
    return {k: getattr(m, k) for k in ("CODE", "HTML_LANG", "NAME", "EN_NAME", "UI", "NAMES")}


def href(code):
    return "/" if code == "en" else f"/{code}/"


def picker(ui_code):
    """The <ul> of languages, named in their own language and in the page's language."""
    ui = info(ui_code)
    items = []
    for c in available:
        l = info(c)
        local = l["EN_NAME"] if ui_code == "en" else ui["NAMES"][c]
        names = "|".join(dict.fromkeys([l["NAME"], l["EN_NAME"], local]))
        cur = ' aria-current="page"' if c == ui_code else ""
        small = f'<small lang="{ui["HTML_LANG"]}">{html.escape(local)}</small>' if local != l["NAME"] else ""
        items.append(f'          <li><a href="{href(c)}" hreflang="{l["HTML_LANG"]}" lang="{l["HTML_LANG"]}"{cur} data-names="{html.escape(names)}">'
                     f'<b>{html.escape(l["NAME"])}</b>{small}</a></li>')
    return "        <!-- langs -->\n        <ul class=\"lang-list\" id=\"lang-list\">\n" + "\n".join(items) + "\n        </ul>\n        <!-- /langs -->"


def alternates():
    out = [f'  <link rel="alternate" hreflang="{info(c)["HTML_LANG"]}" href="{SITE}{href(c)}">' for c in available]
    out.append(f'  <link rel="alternate" hreflang="x-default" href="{SITE}/">')
    return "  <!-- alt -->\n" + "\n".join(out) + "\n  <!-- /alt -->"


def common_parts(s, code):
    s = re.sub(r"        <!-- langs -->.*?<!-- /langs -->", lambda _: picker(code), s, flags=re.S)
    s = re.sub(r"^[ \t]*(<!-- /?alt -->|<link rel=\"alternate\" hreflang=[^>]*>)[ \t]*\n", "", s, flags=re.M)
    s = re.sub(r"[ \t]*<!-- /?alt -->", "", s)
    return s.replace('  <link rel="canonical"', alternates() + '\n  <link rel="canonical"', 1)


src = (ROOT / "index.html").read_text(encoding="utf-8")
# English page: refresh the language list and the hreflang links in place
en_out = common_parts(src, "en")
if en_out != src:
    (ROOT / "index.html").write_text(en_out, encoding="utf-8")
    src = en_out
    print("index.html: language list updated")

for code in [c for c in sys.argv[1:] or available if c != "en"]:
    m, tr = mods[code], tsv(code)
    missing = [k for k in EN if k not in tr]
    if missing:
        raise SystemExit(f"{code}: {len(missing)} strings missing, first: {missing[:5]}")
    L = info(code)
    out = common_parts(src, code)
    ui = L["UI"]
    infra = [
        ('<html lang="en">', f'<html lang="{L["HTML_LANG"]}"' + (f' dir="{m.DIR}"' if getattr(m, "DIR", "") else "") + ">"),
        ('<link rel="canonical" href="https://natansouza-dev.github.io/">', f'<link rel="canonical" href="{SITE}/{code}/">'),
        ('<meta property="og:url" content="https://natansouza-dev.github.io/">', f'<meta property="og:url" content="{SITE}/{code}/">'),
        ('<meta property="og:type" content="website">', f'<meta property="og:type" content="website">\n  <meta property="og:locale" content="{m.OG_LOCALE}">'),
        ('href="favicon.svg"', 'href="../favicon.svg"'),
        ('href="styles.css"', 'href="../styles.css"'),
        ('<script src="script.js" defer></script>',
         f'<script>window.I18N = {json.dumps(m.JS, ensure_ascii=False)};</script>\n  <script src="../live.js" defer></script>\n  <script src="../script.js" defer></script>'),
        ('title="Language">', f'title="{ui["language"]}">'),
        ('<span class="lang-code" aria-hidden="true">EN</span><span class="sr">Language: English</span>',
         f'<span class="lang-code" aria-hidden="true">{code.upper()}</span><span class="sr">{ui["language"]}: {L["NAME"]}</span>'),
        ('for="lang-q">Find a language</label>', f'for="lang-q">{ui["find"]}</label>'),
        ('placeholder="Type a letter…"', f'placeholder="{ui["placeholder"]}" data-none="{ui["none"]}"'),
    ]
    for en, t in infra:
        if out.count(en) != 1:
            raise SystemExit(f"{code}: expected one match ({out.count(en)}): {en[:80]}")
        out = out.replace(en, t)
    from urllib.parse import quote, unquote
    for key in ("pa0", "pg071"):   # URL parameters (WhatsApp greeting, email subject): write them plain in the .tsv
        name, _, val = tr[key].partition("=")
        tr[key] = f"{name}={quote(unquote(val), safe='')}"
    for key, en in EN.items():
        if key.startswith("pg"):
            if out.count(en) != 1:
                raise SystemExit(f"{code} {key}: expected one match ({out.count(en)}): {en[:80]}")
            out = out.replace(en, tr[key])
        elif key.startswith("pa"):
            if en not in out:
                raise SystemExit(f"{code} {key}: not found: {en[:80]}")
            out = out.replace(en, tr[key])

    def poster(mt):
        path = mt.group(1)
        loc = path.replace(".webp", f"-{code}.webp")
        return f'data-poster="../{loc if (ROOT / loc).exists() else path}"'
    out = re.sub(r'data-poster="([^"]+)"', poster, out)
    out = out.replace('src="img/', 'src="../img/')
    (ROOT / code / "i18n").mkdir(parents=True, exist_ok=True)
    (ROOT / code / "index.html").write_text(out, encoding="utf-8")

    # live view dictionaries
    js_re = lambda rx: [[p, re.sub(r"\\(\d)", r"$\1", r)] for p, r in rx]   # JS uses $1, not \1
    common = {EN[k]: tr[k] for k in EN if k.startswith("common.")}
    for site in LIVE_SITES:
        text = {**common, **{EN[k]: tr[k] for k in EN if k.startswith(site + ".")}}
        data = {"lang": L["HTML_LANG"], "text": text, "re": js_re(m.RE.get(site, []) + m.RE["common"]),
                "days": m.DAYS, "months": m.MONTHS, "dateRe": js_re(m.DATE_RE), "hour": m.HOUR}
        if getattr(m, "DIR", ""):
            data["dir"] = m.DIR
        (ROOT / code / "i18n" / f"{site}.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{code}/index.html and {code}/i18n written")
