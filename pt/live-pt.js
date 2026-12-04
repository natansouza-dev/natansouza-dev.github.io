// Portuguese version only: translates a project shown inside the live-view phone.
// The project itself stays in English when opened in its own tab.
(() => {
  "use strict";
  const cache = {};
  const load = (key) => (cache[key] ||= fetch(`i18n/${key}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null));
  const norm = (s) => s.replace(/\s+/g, " ").trim();
  const ATTRS = ["placeholder", "aria-label", "title", "alt"];
  // 5pm, 9:00 AM -> 17h, 09:00
  const time24 = (s) => s.replace(/\b(\d{1,2})(?::(\d{2}))?\s?(am|pm|AM|PM)\b/g, (_, h, m, ap) => {
    let n = +h % 12; if (/p/i.test(ap)) n += 12;
    return m ? `${String(n).padStart(2, "0")}:${m}` : `${n}h`;
  });
  const DAYS = { Monday: "segunda", Tuesday: "terça", Wednesday: "quarta", Thursday: "quinta", Friday: "sexta", Saturday: "sábado", Sunday: "domingo",
    Mon: "seg", Tue: "ter", Wed: "qua", Thu: "qui", Fri: "sex", Sat: "sáb", Sun: "dom" };
  const MONTHS = { January: "janeiro", February: "fevereiro", March: "março", April: "abril", May: "maio", June: "junho", July: "julho", August: "agosto",
    September: "setembro", October: "outubro", November: "novembro", December: "dezembro", Jan: "jan", Feb: "fev", Mar: "mar", Apr: "abr", Jun: "jun", Jul: "jul",
    Aug: "ago", Sep: "set", Oct: "out", Nov: "nov", Dec: "dez" };
  const dates = (s) => s
    .replace(/\b(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/g, (d) => DAYS[d])
    .replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, (m) => MONTHS[m])
    .replace(/\b(\d{1,2}) (de )?(janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro|jan|fev|mar|abr|jun|jul|ago|set|out|nov|dez)\b/g, "$1 de $3")
    .replace(/\bTomorrow\b/g, "Amanhã").replace(/\btomorrow\b/g, "amanhã").replace(/\btoday\b/g, "hoje");

  const make = (dict) => {
    const res = dict.re.map(([p, r]) => [new RegExp(p), r]);
    const tr = (raw) => {
      const t = norm(raw);
      if (!t || !/[A-Za-z]/.test(t)) return null;
      if (dict.text[t] !== undefined) return dict.text[t];
      let out = t, hit = false;
      for (const [re, r] of res) if (re.test(out)) { out = out.replace(re, r); hit = true; }
      const extra = time24(dates(out));
      if (extra !== out) { out = extra; hit = true; }
      return hit ? out : null;
    };
    const textNode = (n) => {
      const p = n.parentElement;
      if (!p || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(p.tagName)) return;
      const v = tr(n.nodeValue);
      if (v !== null && v !== norm(n.nodeValue)) {
        const lead = /^\s/.test(n.nodeValue) ? " " : "", trail = /\s$/.test(n.nodeValue) ? " " : "";
        n.nodeValue = lead + v + trail;
      }
    };
    const element = (el) => {
      for (const a of ATTRS) {
        const v = el.getAttribute?.(a);
        if (!v) continue;
        const k = `@${a}:${norm(v)}`;
        let out = dict.text[k];
        if (out === undefined) { const t = tr(v); if (t !== null) out = t; }
        if (out !== undefined && out !== v) el.setAttribute(a, out);
      }
      if (el.tagName === "INPUT" && /^(submit|button)$/.test(el.type) && el.value) { const t = tr(el.value); if (t) el.value = t; }
    };
    const walk = (root) => {
      if (root.nodeType === 3) return textNode(root);
      if (root.nodeType !== 1) return;
      element(root);
      const w = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      let n;
      while ((n = w.nextNode())) n.nodeType === 3 ? textNode(n) : element(n);
    };
    return walk;
  };

  // Called by script.js when a project loads in the live view.
  window.translateLive = async (frame, key) => {
    const dict = await load(key);
    const doc = frame.contentDocument;
    if (!dict || !doc?.body) return;
    doc.documentElement.lang = "pt-BR";
    const walk = make(dict);
    walk(doc.body);
    let busy = false;
    new frame.contentWindow.MutationObserver((muts) => {
      if (busy) return;
      busy = true;
      for (const m of muts) {
        if (m.type === "characterData") walk(m.target);
        else if (m.type === "attributes") walk(m.target.nodeType === 1 ? m.target : m.target.parentNode);
        else m.addedNodes.forEach(walk);
      }
      busy = false;
    }).observe(doc.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  };
})();
