// Phone screens (posters) for a translated portfolio: img/work/<project>-<code>.webp
// Needs a local server at http://127.0.0.1:8765 serving the portfolio and the concept sites
// (see README), and the language built first (python3 tools/i18n/build.py <code>).
//   node tools/posters/render.js es fr       (ONLY=static to redo only the recreated screens)
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "../..");
const BASE = "http://127.0.0.1:8765";
const SITES = { munal: "/munal-tandoori-concept/", vanilla: "/vanilla-patisserie-concept/", ostuni: "/ostuni-restaurant-concept/",
  lila: "/lila-thai-concept/", cafejoy: "/cafe-joy-concept/", fogo: "/fogo-lento/", lumen: "/lumen-dental/" };
const STATIC = ["alma", "paladsys", "cooperam"];

const tsv = (code) => Object.fromEntries(fs.readFileSync(path.join(ROOT, "tools/i18n/data", `${code}.tsv`), "utf8")
  .split("\n").filter(Boolean).map((l) => [l.slice(0, l.indexOf("\t")), l.slice(l.indexOf("\t") + 1)]));

const toWebp = (png, out) => {
  // 390x844 at 2x, scaled to the 464x1004 posters the wheel uses
  execFileSync("python3", ["-c", `from PIL import Image; Image.open("${png}").convert("RGB").resize((464, 1004), Image.LANCZOS).save("${out}", "WEBP", quality=82, method=6)`]);
};

(async () => {
  const codes = process.argv.slice(2);
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  for (const code of codes) {
    const tr = tsv(code);
    const lang = fs.readFileSync(path.join(ROOT, code, "index.html"), "utf8").match(/<html lang="([^"]+)"/)[1];
    // recreated screens (sites that are private or outside this repo)
    for (const key of STATIC) {
      const html = fs.readFileSync(path.join(__dirname, `${key}.html`), "utf8")
        .replace(/\{\{lang\}\}/g, lang).replace(/\{\{(ps\.[a-z]+\.\d+)\}\}/g, (_, id) => tr[id] ?? (() => { throw new Error(`${code}: ${id}`); })());
      const tmp = path.join(__dirname, `_tmp-${key}.html`);
      fs.writeFileSync(tmp, html);
      await page.goto("file://" + tmp);
      await page.waitForTimeout(1500);
      await page.screenshot({ path: "/tmp/poster.png" });
      fs.unlinkSync(tmp);
      toWebp("/tmp/poster.png", path.join(ROOT, "img/work", `${key}-${code}.webp`));
    }
    // concept sites, translated the same way as the live view
    await page.route(`${BASE}/${code}/_poster.html`, (r) => r.fulfill({ contentType: "text/html",
      body: `<!DOCTYPE html><html><body style="margin:0"><iframe id="f" style="border:0;width:390px;height:844px;display:block"></iframe><script src="../live.js"></script></body></html>` }));
    for (const [key, url] of Object.entries(process.env.ONLY === "static" ? {} : SITES)) {
      await page.goto(`${BASE}/${code}/_poster.html`);
      await page.evaluate(async ({ url, key }) => {
        const f = document.getElementById("f");
        await new Promise((res) => { f.onload = res; f.src = url; });
        await window.translateLive(f, key);
      }, { url, key });
      await page.waitForTimeout(2500);
      await page.screenshot({ path: "/tmp/poster.png" });
      toWebp("/tmp/poster.png", path.join(ROOT, "img/work", `${key}-${code}.webp`));
    }
    console.log(code, "posters written");
  }
  await b.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
