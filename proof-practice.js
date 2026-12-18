/* Proof practice: the Proof Builder's two-column chart with a figure students can enlarge and draw on.
   Students write every step. "Check my proof" marks each step without ever showing a missing one. */
(() => {
  const host = document.querySelector(".pfx[data-set]");
  if (!host) return;
  const SET = host.dataset.set;

  /* styles: the Proof Builder's look, scoped to this widget */
  const css = document.createElement("style");
  css.textContent = `
.pfx { container-type: inline-size; display: grid; gap: 12px; --pfx-ok: #2f7a4a; --pfx-bad: #a8382a; }
:root[data-theme="dark"] .pfx, :root[data-theme="dark"] .pfx-ed { --pfx-ok: #5fd49a; --pfx-bad: #ff8a7e; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) .pfx, :root:not([data-theme="light"]) .pfx-ed { --pfx-ok: #5fd49a; --pfx-bad: #ff8a7e; } }
.pfx button, .pfx-ed button { font: 500 0.88rem var(--f-ui); color: var(--ink); background: var(--sheet); border: 1px solid var(--rule); border-radius: 7px; padding: 7px 12px; cursor: pointer; }
.pfx button:hover, .pfx-ed button:hover { border-color: var(--pen); color: var(--pen); }
.pfx button:focus-visible, .pfx-ed button:focus-visible, .pfx-thumb:focus-visible { outline: 2px solid var(--pen); outline-offset: 2px; }
.pfx button:disabled, .pfx-ed button:disabled { opacity: 0.5; cursor: default; }
.pfx .pfx-primary, .pfx-ed .pfx-primary { background: var(--pen); border-color: var(--pen); color: var(--sheet); }
.pfx .pfx-primary:hover, .pfx-ed .pfx-primary:hover { filter: brightness(1.08); color: var(--sheet); }
.pfx .pfx-link { border: 0; background: none; padding: 2px 4px; color: var(--muted); font-size: 0.8rem; }
.pfx .pfx-link:hover { color: var(--pen); text-decoration: underline; }
.pfx .pfx-danger { color: var(--pfx-bad); border-color: var(--pfx-bad); }
.pfx-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.pfx-pick { display: flex; flex-wrap: wrap; gap: 6px; }
.pfx .pfx-chip { border-radius: 999px; padding: 5px 12px; font-size: 0.85rem; }
.pfx .pfx-chip[aria-pressed="true"] { background: var(--pen); border-color: var(--pen); color: var(--sheet); }
.pfx .pfx-chip.done::after { content: " ✓"; }
.pfx-title { margin: 0; font-family: var(--f-math); font-size: 1.15rem; }
.pfx-eyebrow { font: 600 0.72rem var(--f-ui); text-transform: uppercase; letter-spacing: 0.09em; color: var(--muted); margin: 0; }
.pfx-hint { font-size: 0.82rem; color: var(--muted); margin: 0; }
.pfx-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; align-items: start; }
@container (min-width: 640px) { .pfx-grid { grid-template-columns: minmax(200px, 0.85fr) minmax(0, 1.4fr); } .pfx-fig { position: sticky; top: 12px; } }
.pfx-fig { background: var(--sheet); border: 1px solid var(--rule); border-radius: 10px; padding: 14px; display: grid; gap: 10px; min-width: 0; }
.pfx-thumb { display: block; max-width: 100%; border-radius: 8px; border: 1px solid var(--rule); cursor: zoom-in; }
.pfx-main { display: grid; gap: 10px; min-width: 0; }
.pfx-symbar { background: var(--sheet); border: 1px solid var(--rule); border-radius: 10px; padding: 10px 12px; display: grid; gap: 6px; }
.pfx-syms { display: flex; flex-wrap: wrap; gap: 6px; }
.pfx .pfx-sym { font: 1.05rem var(--f-math); min-width: 2.3em; padding: 3px 8px; background: var(--pen-soft); border-color: transparent; color: var(--pen); }
.pfx-chart { position: relative; background: var(--sheet); border: 1px solid var(--rule); border-radius: 10px; padding: 16px 16px 14px; min-width: 0; }
.pfx-prove { font-family: var(--f-math); font-size: 1.1rem; margin: 0 0 12px; display: flex; gap: 10px; flex-wrap: wrap; align-items: baseline; }
.pfx-prove .k { font-style: italic; color: var(--pen); }
.pfx-t { display: grid; grid-template-columns: 2.2em minmax(0, 1.25fr) minmax(0, 1fr) auto; }
.pfx-th { font: 600 1.05rem var(--f-math); padding: 4px 10px 8px; border-bottom: 2px solid var(--ink); }
.pfx-th.s { border-right: 2px solid var(--ink); }
.pfx-th.n, .pfx-th.x { padding: 0; }
.pfx-n { font-family: var(--f-math); color: var(--muted); padding: 10px 6px 0 0; text-align: right; border-bottom: 1px solid var(--rule); }
.pfx-n.ok { color: var(--pfx-ok); font-weight: 700; }
.pfx-n.ok::before { content: "✓ "; font-size: 0.8em; }
.pfx-n.bad { color: var(--pfx-bad); font-weight: 700; }
.pfx-n.bad::before { content: "✗ "; font-size: 0.8em; }
.pfx-c { border-bottom: 1px solid var(--rule); padding: 4px 6px; min-width: 0; }
.pfx-c.s { border-right: 2px solid var(--ink); }
.pfx-c textarea { display: block; width: 100%; resize: none; overflow: hidden; border: 0; background: transparent; color: var(--ink); font: 1.05rem/1.45 var(--f-math); padding: 5px 6px; border-radius: 5px; min-height: 2.1em; box-sizing: border-box; }
.pfx-c textarea:focus { outline: 2px solid var(--pen); outline-offset: 0; background: var(--paper); }
.pfx-c textarea[readonly]:focus { outline: 0; background: transparent; }
.given.pfx-n, .given.pfx-c, .given.pfx-acts { background: var(--pen-soft); }
.pfx-acts { display: flex; align-items: center; padding-left: 4px; border-bottom: 1px solid var(--rule); }
.pfx .pfx-acts button { border: 0; background: none; padding: 4px 5px; color: var(--muted); font-size: 0.95rem; line-height: 1; }
.pfx .pfx-acts button.del:hover { color: var(--pfx-bad); }
.pfx-rmsg { grid-column: 1 / -1; font-size: 0.85rem; padding: 6px 10px; border-bottom: 1px solid var(--rule); }
.pfx-rmsg.bad { background: rgba(168, 56, 42, 0.1); }
.pfx-rmsg.note { color: var(--muted); }
.pfx-foot { display: flex; flex-wrap: wrap; gap: 8px; justify-content: space-between; align-items: center; margin-top: 12px; }
.pfx-legend { display: inline-flex; align-items: center; gap: 6px; font-size: 0.78rem; color: var(--muted); }
.pfx-legend i { width: 12px; height: 12px; border-radius: 3px; background: var(--pen-soft); border: 1px solid var(--rule); }
.pfx-confirm { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; font-size: 0.85rem; color: var(--pfx-bad); margin-top: 10px; }
.pfx-msg { border-radius: 7px; padding: 10px 12px; margin: 12px 0 0; font-size: 0.95rem; color: var(--ink); }
.pfx-msg.ok { background: rgba(47, 122, 74, 0.12); } .pfx-msg.no { background: rgba(168, 56, 42, 0.1); } .pfx-msg.info { background: var(--pen-soft); }
.pfx-n.hinted::after { content: "hint"; display: block; font: 600 0.62rem var(--f-ui); text-transform: uppercase; letter-spacing: 0.06em; color: var(--pen); }
.pfx-score { font-size: 0.82rem; color: var(--muted); margin: 10px 0 0; }
.pfx-suggest { position: absolute; z-index: 6; background: var(--sheet); border: 1px solid var(--pen); border-radius: 8px; box-shadow: 0 6px 20px rgba(0,0,0,0.12); max-height: 220px; overflow-y: auto; padding: 4px; display: grid; }
.pfx .pfx-suggest button { border: 0; background: none; text-align: left; font: 0.95rem var(--f-math); color: var(--ink); padding: 6px 10px; border-radius: 5px; }
.pfx .pfx-suggest button.on, .pfx .pfx-suggest button:hover { background: var(--pen-soft); color: var(--pen); }
@container (max-width: 520px) { .pfx-t { grid-template-columns: 1.9em minmax(0, 1fr) minmax(0, 0.9fr) auto; } .pfx-c textarea { font-size: 0.98rem; padding: 4px; } .pfx-acts { flex-direction: column; } .pfx-chart { padding: 12px 10px; } }
.pfx-ed { position: fixed; inset: 0; z-index: 60; background: var(--paper); display: grid; grid-template-rows: auto auto minmax(0, 1fr); padding: env(safe-area-inset-top, 0px) max(16px, env(safe-area-inset-right, 0px)) env(safe-area-inset-bottom, 0px) max(16px, env(safe-area-inset-left, 0px)); font-family: var(--f-ui); color: var(--ink); }
.pfx-ed[hidden] { display: none; }
.pfx-ed .ed-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; padding-block: 12px; border-bottom: 1px solid var(--rule); }
.pfx-ed .ed-group { display: flex; align-items: center; gap: 6px; }
.pfx-ed .ed-givens { display: flex; flex-wrap: wrap; gap: 4px 18px; padding: 8px 0; font: 1rem var(--f-math); }
.pfx-ed .ed-givens b { font-style: italic; font-weight: 400; color: var(--pen); margin-right: 4px; }
.pfx-ed .swatch { width: 28px; height: 28px; padding: 0; border-radius: 50%; border: 2px solid var(--sheet); box-shadow: 0 0 0 1px var(--rule); }
.pfx-ed .swatch[aria-pressed="true"] { box-shadow: 0 0 0 2px var(--ink); }
.pfx-ed .tool-btn[aria-pressed="true"] { background: var(--pen-soft); border-color: var(--pen); color: var(--pen); }
.pfx-ed .ed-zoom { min-width: 3.4em; text-align: center; font-size: 0.85rem; color: var(--muted); }
.pfx-ed .ed-spacer { flex: 1; }
.pfx-ed .ed-stage { overflow: auto; padding-block: 8px 16px; }
.pfx-ed canvas { display: block; margin: auto; touch-action: none; cursor: crosshair; box-shadow: 0 2px 14px rgba(0,0,0,0.15); border-radius: 4px; }
`;
  document.head.appendChild(css);

  /* ================= reading statements ================= */
  const OL = /\u0305/g;
  const ANG = "m?∠(?:\\d+|[A-Z]{1,3})";
  const TRI = "△[A-Z]{3}";
  const LINE = "(?:[A-Z]{2}|[ℓlmnpqst])";
  const sortJ = (a, b, sep = "|") => [a, b].sort().join(sep);
  function angCanon(tok, alias) {
    const b = tok.replace(/^m/, "").slice(1);
    let c = /^\d+$/.test(b) || b.length === 1 ? "∠" + b : "∠" + ([b[0], b[2]].sort()[0] + b[1] + [b[0], b[2]].sort()[1]);
    return alias && alias[c] ? alias[c] : c;
  }
  const segCanon = s => [...s].sort().join("");
  const lineCanon = s => s === "l" ? "ℓ" : s.length === 2 ? segCanon(s) : s;
  function triCanon(a, b) {
    const p = [0, 1, 2].map(i => a[i + 1] + b[i + 1]);
    const o1 = [...p].sort().join(","), o2 = p.map(x => x[1] + x[0]).sort().join(",");
    return o1 < o2 ? o1 : o2;
  }
  // tidy what was typed: symbols, word case, spaces
  function tidy(s) {
    s = String(s).replace(OL, "").replace(/≡/g, "≅").replace(/\|\|/g, "∥").replace(/[Δ∆]/g, "△").replace(/[−–]/g, "-")
      .replace(/°/g, "").replace(/\bdegrees?\b/gi, "").replace(/\s*\.\s*$/, "");
    s = s.split(/(\s+)/).map(w => /^[A-Za-z]+$/.test(w) && w !== w.toUpperCase() ? w.toLowerCase() : w).join("");
    s = s.replace(/\btriangles?\s+(?=[A-Z]{3}\b)/g, "△").replace(/\b(m\s*)?angle\s+(?=[A-Z0-9])/g, (_, m) => (m ? "m" : "") + "∠").replace(/<\s*(?=[A-Z0-9])/g, "∠");
    return s.replace(/\s+/g, "");
  }
  // one clause → list of keys, or null when it can't be read
  function clause(w, al) {
    let m;
    const A = t => angCanon(t, al);
    if ((m = w.match(new RegExp(`^(${ANG})and(${ANG})(?:forma|are|area)linearpair$`)))) return ["LP:" + sortJ(A(m[1]), A(m[2]))];
    if ((m = w.match(new RegExp(`^(${ANG})and(${ANG})are(?:supplementary|supplements|supp)$`))) || (m = w.match(new RegExp(`^(${ANG})is(?:supplementary(?:to)?|asupplementof|thesupplementof)(${ANG})$`))))
      return ["S:" + sortJ(A(m[1]), A(m[2]))];
    if ((m = w.match(new RegExp(`^(${ANG})(?:and(${ANG}))?(?:is|are)(?:a)?rightangles?$`)))) return [m[1], m[2]].filter(Boolean).map(t => "R:" + A(t));
    if ((m = w.match(new RegExp(`^(${TRI})(?:and(${TRI}))?(?:is|are)(?:a)?righttriangles?$`)))) return [m[1], m[2]].filter(Boolean).map(t => "RT:" + segCanon(t.slice(1)));
    if ((m = w.match(/^([A-Z])is(?:the)?midpointof([A-Z]{2})(?:and(?:of)?([A-Z]{2}))?$/))) return [m[2], m[3]].filter(Boolean).map(sg => `M:${m[1]}:${segCanon(sg)}`);
    if ((m = w.match(new RegExp(`^([A-Z]{2})bisects(${ANG})$`)))) return [`BI:${segCanon(m[1])}:${A(m[2])}`];
    if ((m = w.match(new RegExp(`^(${TRI})isisosceles$`)))) return ["ISO:" + segCanon(m[1].slice(1))];
    if ((m = w.match(new RegExp(`^(${LINE})⊥(${LINE})$`)))) return ["L:" + sortJ(lineCanon(m[1]), lineCanon(m[2]))];
    if ((m = w.match(new RegExp(`^(${LINE})∥(${LINE})$`)))) return ["P:" + sortJ(lineCanon(m[1]), lineCanon(m[2]))];
    if ((m = w.match(new RegExp(`^(${TRI})≅(${TRI})$`)))) return ["T:" + triCanon(m[1], m[2])];
    if ((m = w.match(new RegExp(`^(${ANG})≅(${ANG})$`)))) return ["A:" + sortJ(A(m[1]), A(m[2]))];
    if ((m = w.match(/^([A-Z]{2})[≅=]([A-Z]{2})$/))) return ["G:" + sortJ(segCanon(m[1]), segCanon(m[2]))];
    if (/^[^=]+=[^=]+$/.test(w)) {
      const side = x => { const t = x.split("+"); if (t.some(y => !y)) return null; const out = [];
        for (const y of t) { if (new RegExp(`^${ANG}$`).test(y)) out.push(A(y)); else if (/^\d+(\.\d+)?$/.test(y)) out.push(String(+y)); else return null; }
        return out.sort(); };
      const [l, r] = w.split("=").map(side);
      if (!l || !r) return null;
      if (l.length === 1 && r.length === 1) {
        const an = x => x.startsWith("∠");
        if (an(l[0]) && an(r[0])) return ["A:" + sortJ(l[0], r[0])];
        if (an(l[0]) && r[0] === "90") return ["R:" + l[0]];
        if (an(r[0]) && l[0] === "90") return ["R:" + r[0]];
      }
      return ["E:" + [l.join("+"), r.join("+")].sort().join("=")];
    }
    return null;
  }
  function parse(s, al) {
    const w = tidy(s);
    if (!w) return null;
    const whole = clause(w, al);
    if (whole) return whole;
    // "X, Y" / "X; Y" / "X and Y" when each part reads on its own
    for (const sep of [/[,;]/, /and/]) {
      const parts = w.split(sep).filter(Boolean);
      if (parts.length < 2) continue;
      const ks = parts.map(p => clause(p, al));
      if (ks.every(Boolean)) return ks.flat();
    }
    return null;
  }

  /* ================= reasons ================= */
  function rkeys(r) {
    const t = String(r).toLowerCase().replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim(), k = new Set(), conv = /converse/.test(t);
    if (!t) return k;
    if (/^given$/.test(t)) k.add("given");
    if (/cpctc|corresponding parts/.test(t)) k.add("cpctc");
    else if (/corresponding/.test(t)) k.add(conv ? "corrC" : "corr");
    if (/alternate interior|alt int/.test(t)) k.add(conv ? "aiaC" : "aia");
    if (/alternate exterior|alt ext/.test(t)) k.add(conv ? "aeaC" : "aea");
    if (/same side interior|same-side interior|consecutive interior|co ?interior/.test(t)) k.add(conv ? "ssiC" : "ssi");
    if (/same side exterior|same-side exterior|consecutive exterior/.test(t)) k.add(conv ? "sseC" : "sse");
    if (/isosceles|base angles/.test(t)) k.add(conv ? "isoC" : "iso");
    if (/vertical/.test(t)) k.add("vert");
    if (/linear pair/.test(t)) k.add(/def/.test(t) ? "lpdef" : "lpp");
    if (/congruent supplements|supplements of (the same|congruent)/.test(t)) k.add("csupp");
    else if (/supplement/.test(t)) k.add("defsupp");
    if (/transitiv/.test(t)) k.add("trans");
    if (/substitut/.test(t)) k.add("subst");
    if (/reflexive/.test(t)) k.add("refl");
    if (/symmetric/.test(t)) k.add("sym");
    if (/midpoint/.test(t)) k.add("midpt");
    if (/bisect/.test(t)) k.add("bis");
    if (/perpendicular/.test(t)) k.add("perp");
    if (/right triangle/.test(t)) k.add("rttri");
    else if (/right angle/.test(t)) k.add(/congruent|all right/.test(t) ? "rtcong" : "rtdef");
    if (/triangle sum|angle sum|sum of the angles/.test(t)) k.add("tsum");
    if (/exterior angle theorem|exterior angle/.test(t) && !/alternate|same|consecutive/.test(t)) k.add("ext");
    if (/\bsss\b|side side side/.test(t)) k.add("sss");
    if (/\bsas\b|side angle side/.test(t)) k.add("sas");
    if (/\basa\b|angle side angle/.test(t)) k.add("asa");
    if (/\baas\b|angle angle side/.test(t)) k.add("aas");
    if (/\bhl\b|hypotenuse/.test(t)) k.add("hl");
    if (/subtraction/.test(t)) k.add("subtr");
    if (/addition property/.test(t)) k.add("addp");
    if (/angle addition/.test(t)) k.add("angadd");
    if (/segment addition/.test(t)) k.add("segadd");
    if (/straight angle/.test(t)) k.add("straight");
    if (/def\w* of congruen|definition of congruen/.test(t)) k.add("defcong");
    return k;
  }

  /* ================= figures (drawn as a worksheet picture) ================= */
  const fx = n => +n.toFixed(1);
  const svgWrap = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#ffffff"/>`
    + `<g stroke="#1c1c1c" stroke-width="3" stroke-linecap="round" fill="none">${body.lines}</g>`
    + `<g fill="#1c1c1c" font-family="'Times New Roman', 'STIX Two Text', serif" font-size="30" font-style="italic" text-anchor="middle" dominant-baseline="central">${body.text}</g></svg>`;
  function fig(w, h, pts, segs, extra = {}) {
    let lines = "", text = "";
    for (const s of segs) { const a = typeof s[0] === "string" ? pts[s[0]] : s[0], b = typeof s[1] === "string" ? pts[s[1]] : s[1]; lines += `<line x1="${fx(a[0])}" y1="${fx(a[1])}" x2="${fx(b[0])}" y2="${fx(b[1])}"/>`; }
    for (const [k, p] of Object.entries(pts)) if (p[2] !== undefined) text += `<text x="${fx(p[0] + p[2])}" y="${fx(p[1] + p[3])}">${k}</text>`;
    for (const t of extra.labels || []) text += `<text x="${fx(t[1])}" y="${fx(t[2])}"${t[3] ? ` font-size="${t[3]}"` : ""}${t[4] ? ` font-style="normal"` : ""}>${t[0]}</text>`;
    lines += extra.lines || "";
    return svgWrap(w, h, { lines, text });
  }
  // label at the bisector of the angle at V between rays to A and B
  const numAt = (V, A, B, r, t) => { const u = [A[0] - V[0], A[1] - V[1]], v = [B[0] - V[0], B[1] - V[1]], lu = Math.hypot(...u), lv = Math.hypot(...v); let d = [u[0] / lu + v[0] / lv, u[1] / lu + v[1] / lv]; const ld = Math.hypot(...d); d = [d[0] / ld, d[1] / ld]; return [t, V[0] + d[0] * r, V[1] + d[1] * r, 28, true]; };

  function transFig() {
    const P = [339.8, 140], Q = [260.2, 290], t0 = [398.3, 30], t1 = [201.7, 400];
    let lines = `<line x1="40" y1="140" x2="560" y2="140"/><line x1="40" y1="290" x2="560" y2="290"/><line x1="${t0[0]}" y1="${t0[1]}" x2="${t1[0]}" y2="${t1[1]}"/>`;
    let text = "";
    const mids = [121, 31, 211, 301];
    [P, Q].forEach((V, j) => mids.forEach((d, i) => {
      const r = 36, x = V[0] + r * Math.cos(d * Math.PI / 180), y = V[1] - r * Math.sin(d * Math.PI / 180);
      text += `<text x="${fx(x)}" y="${fx(y)}" font-size="26" font-style="normal">${j * 4 + i + 1}</text>`;
    }));
    text += `<text x="575" y="140">ℓ</text><text x="575" y="290">m</text><text x="416" y="30">t</text>`;
    return svgWrap(600, 430, { lines, text });
  }

  /* ================= problem sets ================= */
  const P8 = { 1: ["T", "L", "U"], 2: ["T", "R", "U"], 3: ["T", "L", "D"], 4: ["T", "R", "D"], 5: ["B", "L", "U"], 6: ["B", "R", "U"], 7: ["B", "L", "D"], 8: ["B", "R", "D"] };
  // relationship between two numbered angles in the transversal figure
  function rel8(x, y) {
    const a = P8[x], b = P8[y]; if (!a || !b || x === y) return null;
    if (a[0] === b[0]) return a[1] !== b[1] && a[2] !== b[2] ? "vert" : "lin";
    const inA = (a[0] === "T") === (a[2] === "D"), inB = (b[0] === "T") === (b[2] === "D");
    if (a[1] === b[1] && a[2] === b[2]) return "corr";
    if (inA && inB) return a[1] !== b[1] ? "aia" : "ssi";
    if (!inA && !inB) return a[1] !== b[1] ? "aea" : "sse";
    return "other";
  }
  const cls8 = x => [1, 4, 5, 8].includes(x) ? 0 : 1;
  const PAR = "P:m|ℓ";
  const NEEDP = "That reason only works once ℓ ∥ m is shown above this step.";
  const engine8 = {
    // ways for a key in the transversal figure: { known, truth, ways: [{r, ok(E)}] }
    ways(key, E) {
      const num = s => +s.replace("∠", "");
      const pr = key.match(/^(A|S|LP):∠(\d)\|∠(\d)$/), e180 = key.match(/^E:180=∠(\d)\+∠(\d)$/);
      const hasP = () => E.has(PAR);
      if (pr || e180) {
        const kind = pr ? pr[1] : "E", x = +(pr ? pr[2] : e180[1]), y = +(pr ? pr[3] : e180[2]), rel = rel8(x, y);
        if (!rel) return null;
        const cong = cls8(x) === cls8(y);
        const truth = kind === "A" ? cong : kind === "LP" ? rel === "lin" : !cong;
        const ways = [];
        if (kind === "A") {
          if (rel === "vert") ways.push({ r: ["vert"], ok: () => true });
          if (["corr", "aia", "aea"].includes(rel)) ways.push({ r: [rel], ok: hasP, msg: NEEDP });
        } else if (kind === "LP") { if (rel === "lin") ways.push({ r: ["lpdef"], ok: () => true }); }
        else {
          if (rel === "lin") ways.push({ r: ["lpp"], ok: () => true });
          if (rel === "ssi" || rel === "sse") ways.push({ r: [rel], ok: hasP, msg: NEEDP });
        }
        return { known: true, truth, ways };
      }
      if (key === PAR) {
        const pairs = (rel, test) => () => { for (let x = 1; x <= 8; x++) for (let y = x + 1; y <= 8; y++) if (rel8(x, y) === rel && test(x, y)) return true; return false; };
        const A = (x, y) => E.has(`A:∠${x}|∠${y}`), S = (x, y) => E.has(`S:∠${x}|∠${y}`) || E.has(`E:180=∠${x}+∠${y}`);
        return { known: true, truth: true, ways: [
          { r: ["corrC"], ok: pairs("corr", A) }, { r: ["aiaC"], ok: pairs("aia", A) }, { r: ["aeaC"], ok: pairs("aea", A) },
          { r: ["ssiC"], ok: pairs("ssi", S) }, { r: ["sseC"], ok: pairs("sse", S) }] };
      }
      return null;
    },
  };

  const TRANS_TIP = "Numbered angles: 1–4 where t crosses ℓ, 5–8 where t crosses m, reading left to right, top row first.";
  const SETS = {
    trans: [
      { id: "t1", sol: [["∠2 ≅ ∠6", "Corresponding Angles Postulate"], ["∠2 ≅ ∠3", "Vertical Angles Theorem"], ["∠3 ≅ ∠6", "Transitive Property"]], title: "Alternate interior angles", given: ["ℓ ∥ m"], prove: "∠3 ≅ ∠6", engine: engine8, fig: transFig,
        ban: { aia: "You're proving the Alternate Interior Angles Theorem here, so it can't be a reason yet. Build it from the Corresponding Angles Postulate." } },
      { id: "t2", sol: [["∠1 ≅ ∠5", "Corresponding Angles Postulate"], ["∠5 ≅ ∠8", "Vertical Angles Theorem"], ["∠1 ≅ ∠8", "Transitive Property"]], title: "Alternate exterior angles", given: ["ℓ ∥ m"], prove: "∠1 ≅ ∠8", engine: engine8, fig: transFig,
        ban: { aea: "You're proving the Alternate Exterior Angles Theorem here, so it can't be a reason yet." } },
      { id: "t3", sol: [["∠1 ≅ ∠5", "Corresponding Angles Postulate"], ["m∠1 + m∠3 = 180°", "Linear Pair Postulate"], ["m∠5 + m∠3 = 180°", "Substitution Property"], ["∠3 and ∠5 are supplementary", "Definition of supplementary angles"]], title: "Same-side interior angles", given: ["ℓ ∥ m"], prove: "∠3 and ∠5 are supplementary", engine: engine8, fig: transFig,
        ban: { ssi: "You're proving the Same-Side Interior Angles Theorem here, so it can't be a reason yet." } },
      { id: "t4", sol: [["∠2 ≅ ∠6", "Corresponding Angles Postulate"], ["m∠6 + m∠8 = 180°", "Linear Pair Postulate"], ["m∠2 + m∠8 = 180°", "Substitution Property"], ["∠2 and ∠8 are supplementary", "Definition of supplementary angles"]], title: "Same-side exterior angles", given: ["ℓ ∥ m"], prove: "∠2 and ∠8 are supplementary", engine: engine8, fig: transFig,
        ban: { sse: "You're proving the same-side exterior angles fact here, so it can't be a reason yet." } },
      { id: "t5", sol: [["m∠1 + m∠2 = 180°", "Linear Pair Postulate"], ["∠2 ≅ ∠6", "Corresponding Angles Postulate"], ["m∠1 + m∠6 = 180°", "Substitution Property"]], title: "Two angles that add to 180°", given: ["ℓ ∥ m"], prove: "m∠1 + m∠6 = 180°", engine: engine8, fig: transFig },
      { id: "t6", sol: [["∠1 ≅ ∠4", "Vertical Angles Theorem"], ["∠1 ≅ ∠5", "Transitive Property"], ["ℓ ∥ m", "Converse of the Corresponding Angles Postulate"]], title: "Converse: alternate interior", given: ["∠4 ≅ ∠5"], prove: "ℓ ∥ m", engine: engine8, fig: transFig,
        ban: { aiaC: "You're proving the Converse of the Alternate Interior Angles Theorem, so it can't be a reason yet. Use the converse of the Corresponding Angles Postulate." } },
      { id: "t7", sol: [["∠2 ≅ ∠3", "Vertical Angles Theorem"], ["∠3 ≅ ∠7", "Transitive Property"], ["ℓ ∥ m", "Converse of the Corresponding Angles Postulate"]], title: "Converse: alternate exterior", given: ["∠2 ≅ ∠7"], prove: "ℓ ∥ m", engine: engine8, fig: transFig,
        ban: { aeaC: "You're proving the Converse of the Alternate Exterior Angles Theorem, so it can't be a reason yet." } },
      { id: "t8", sol: [["m∠4 + m∠6 = 180°", "Definition of supplementary angles"], ["m∠2 + m∠4 = 180°", "Linear Pair Postulate"], ["∠2 ≅ ∠6", "Congruent Supplements Theorem"], ["ℓ ∥ m", "Converse of the Corresponding Angles Postulate"]], title: "Converse: same-side interior", given: ["∠4 and ∠6 are supplementary"], prove: "ℓ ∥ m", engine: engine8, fig: transFig,
        ban: { ssiC: "You're proving the Converse of the Same-Side Interior Angles Theorem, so it can't be a reason yet." } },
    ],
    cong: [
      { id: "c1", sol: [["∠ABD ≅ ∠CBD", "Definition of angle bisector"], ["B̅D̅ ≅ B̅D̅", "Reflexive Property"], ["△ABD ≅ △CBD", "SAS"]], title: "SAS with a bisector", given: ["A̅B̅ ≅ C̅B̅", "B̅D̅ bisects ∠ABC"], prove: "△ABD ≅ △CBD",
        alias: { "∠A": "∠BAD", "∠C": "∠BCD", "∠BAC": "∠BAD", "∠BCA": "∠BCD" },
        facts: [
          { s: "∠ABD ≅ ∠CBD", w: [[["bis"], ["B̅D̅ bisects ∠ABC"]]] },
          { s: "∠A ≅ ∠C", w: [[["iso"], ["A̅B̅ ≅ C̅B̅"]]] },
          { s: "△ABD ≅ △CBD", w: [[["sas"], ["A̅B̅ ≅ C̅B̅", "∠ABD ≅ ∠CBD", "B̅D̅ ≅ B̅D̅"]], [["asa"], ["∠A ≅ ∠C", "A̅B̅ ≅ C̅B̅", "∠ABD ≅ ∠CBD"]]] },
        ],
        fig: () => fig(600, 430, { A: [110, 370, -22, 20], B: [300, 70, 0, -26], C: [490, 370, 22, 20], D: [300, 370, 0, 30] }, [["A", "B"], ["B", "C"], ["C", "A"], ["B", "D"]]) },
      { id: "c2", sol: [["A̅C̅ ≅ A̅C̅", "Reflexive Property"], ["△ABC ≅ △CDA", "SSS"]], title: "SSS with a shared side", given: ["A̅B̅ ≅ C̅D̅", "B̅C̅ ≅ D̅A̅"], prove: "△ABC ≅ △CDA",
        facts: [{ s: "△ABC ≅ △CDA", w: [[["sss"], ["A̅B̅ ≅ C̅D̅", "B̅C̅ ≅ D̅A̅", "A̅C̅ ≅ A̅C̅"]]] }],
        fig: () => fig(600, 430, { A: [110, 340, -24, 14], B: [200, 90, -14, -26], C: [490, 90, 24, -14], D: [400, 340, 14, 26] }, [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "C"]]) },
      { id: "c3", sol: [["A̅E̅ ≅ C̅E̅", "Definition of midpoint"], ["B̅E̅ ≅ D̅E̅", "Definition of midpoint"], ["∠AEB ≅ ∠CED", "Vertical Angles Theorem"], ["△AEB ≅ △CED", "SAS"], ["A̅B̅ ≅ C̅D̅", "CPCTC"]], title: "Midpoints, then CPCTC", given: ["E is the midpoint of A̅C̅ and of B̅D̅"], prove: "A̅B̅ ≅ C̅D̅",
        facts: [
          { s: "A̅E̅ ≅ C̅E̅", w: [[["midpt"], ["E is the midpoint of A̅C̅"]]] },
          { s: "B̅E̅ ≅ D̅E̅", w: [[["midpt"], ["E is the midpoint of B̅D̅"]]] },
          { s: "∠AEB ≅ ∠CED", w: [[["vert"], []]] },
          { s: "∠AED ≅ ∠CEB", w: [[["vert"], []]] },
          { s: "△AEB ≅ △CED", w: [[["sas"], ["A̅E̅ ≅ C̅E̅", "∠AEB ≅ ∠CED", "B̅E̅ ≅ D̅E̅"]]] },
          { s: "A̅B̅ ≅ C̅D̅", w: [[["cpctc"], ["△AEB ≅ △CED"]]] },
        ],
        fig: () => fig(600, 430, { A: [120, 100, -22, -14], B: [130, 330, -22, 14], C: [480, 320, 22, 14], D: [470, 100, 22, -14], E: [300, 210, 0, -30] }, [["A", "C"], ["B", "D"], ["A", "B"], ["C", "D"]]) },
      { id: "c4", sol: [["∠ABD ≅ ∠CDB", "Alternate Interior Angles Theorem"], ["B̅D̅ ≅ B̅D̅", "Reflexive Property"], ["△ABD ≅ △CDB", "SAS"]], title: "Parallel sides and SAS", given: ["A̅B̅ ∥ D̅C̅", "A̅B̅ ≅ D̅C̅"], prove: "△ABD ≅ △CDB",
        facts: [
          { s: "∠ABD ≅ ∠CDB", w: [[["aia"], ["A̅B̅ ∥ D̅C̅"]]] },
          { s: "△ABD ≅ △CDB", w: [[["sas"], ["A̅B̅ ≅ D̅C̅", "∠ABD ≅ ∠CDB", "B̅D̅ ≅ B̅D̅"]]] },
        ],
        fig: () => fig(600, 430, { A: [110, 330, -24, 14], B: [230, 90, -16, -26], C: [500, 90, 24, -14], D: [380, 330, 16, 26] }, [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["B", "D"]]) },
      { id: "c5", sol: [["∠BAC ≅ ∠DAC", "Definition of angle bisector"], ["A̅C̅ ≅ A̅C̅", "Reflexive Property"], ["△ABC ≅ △ADC", "AAS"], ["B̅C̅ ≅ D̅C̅", "CPCTC"]], title: "AAS with a bisector, then CPCTC", given: ["∠B ≅ ∠D", "A̅C̅ bisects ∠BAD"], prove: "B̅C̅ ≅ D̅C̅",
        alias: { "∠B": "∠ABC", "∠D": "∠ADC" },
        facts: [
          { s: "∠BAC ≅ ∠DAC", w: [[["bis"], ["A̅C̅ bisects ∠BAD"]]] },
          { s: "△ABC ≅ △ADC", w: [[["aas"], ["∠B ≅ ∠D", "∠BAC ≅ ∠DAC", "A̅C̅ ≅ A̅C̅"]]] },
          { s: "B̅C̅ ≅ D̅C̅", w: [[["cpctc"], ["△ABC ≅ △ADC"]]] },
        ],
        fig: () => fig(600, 430, { A: [90, 215, -26, 0], B: [300, 80, 0, -26], C: [520, 215, 26, 0], D: [300, 350, 0, 28] }, [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "C"]]) },
      { id: "c6", sol: [["∠ADB and ∠ADC are right angles", "Definition of perpendicular lines"], ["△ADB and △ADC are right triangles", "Definition of right triangle"], ["A̅D̅ ≅ A̅D̅", "Reflexive Property"], ["△ADB ≅ △ADC", "HL"], ["B̅D̅ ≅ C̅D̅", "CPCTC"]], title: "HL in an isosceles triangle", given: ["A̅D̅ ⊥ B̅C̅", "A̅B̅ ≅ A̅C̅"], prove: "B̅D̅ ≅ C̅D̅",
        alias: { "∠B": "∠ABD", "∠ABC": "∠ABD", "∠C": "∠ACD", "∠ACB": "∠ACD" },
        facts: [
          { s: "∠ADB is a right angle", w: [[["perp", "rtdef"], ["A̅D̅ ⊥ B̅C̅"]]] },
          { s: "∠ADC is a right angle", w: [[["perp", "rtdef"], ["A̅D̅ ⊥ B̅C̅"]]] },
          { s: "∠ADB ≅ ∠ADC", w: [[["rtcong"], ["∠ADB is a right angle", "∠ADC is a right angle"]], [["perp"], ["A̅D̅ ⊥ B̅C̅"]]] },
          { s: "△ADB is a right triangle", w: [[["rttri"], ["∠ADB is a right angle"]]] },
          { s: "△ADC is a right triangle", w: [[["rttri"], ["∠ADC is a right angle"]]] },
          { s: "∠B ≅ ∠C", w: [[["iso"], ["A̅B̅ ≅ A̅C̅"]]] },
          { s: "△ADB ≅ △ADC", w: [[["hl"], ["A̅B̅ ≅ A̅C̅", "A̅D̅ ≅ A̅D̅", "△ADB is a right triangle", "△ADC is a right triangle"]],
            [["hl"], ["A̅B̅ ≅ A̅C̅", "A̅D̅ ≅ A̅D̅", "∠ADB is a right angle", "∠ADC is a right angle"]],
            [["aas"], ["∠B ≅ ∠C", "∠ADB ≅ ∠ADC", "A̅B̅ ≅ A̅C̅"]]] },
          { s: "B̅D̅ ≅ C̅D̅", w: [[["cpctc"], ["△ADB ≅ △ADC"]]] },
        ],
        fig: () => fig(600, 430, { A: [300, 60, 0, -26], B: [110, 360, -22, 18], C: [490, 360, 22, 18], D: [300, 360, 0, 30] }, [["A", "B"], ["A", "C"], ["B", "C"], ["A", "D"]]) },
      { id: "c7", sol: [["B̅C̅ ≅ D̅C̅", "Definition of midpoint"], ["∠ABC ≅ ∠EDC", "Alternate Interior Angles Theorem"], ["∠ACB ≅ ∠ECD", "Vertical Angles Theorem"], ["△ABC ≅ △EDC", "ASA"]], title: "Parallel lines and a midpoint", given: ["A̅B̅ ∥ D̅E̅", "C is the midpoint of B̅D̅"], prove: "△ABC ≅ △EDC",
        facts: [
          { s: "B̅C̅ ≅ D̅C̅", w: [[["midpt"], ["C is the midpoint of B̅D̅"]]] },
          { s: "∠ABC ≅ ∠EDC", w: [[["aia"], ["A̅B̅ ∥ D̅E̅"]]] },
          { s: "∠BAC ≅ ∠DEC", w: [[["aia"], ["A̅B̅ ∥ D̅E̅"]]] },
          { s: "∠ACB ≅ ∠ECD", w: [[["vert"], []]] },
          { s: "△ABC ≅ △EDC", w: [[["asa"], ["∠ABC ≅ ∠EDC", "B̅C̅ ≅ D̅C̅", "∠ACB ≅ ∠ECD"]], [["aas"], ["∠BAC ≅ ∠DEC", "∠ACB ≅ ∠ECD", "B̅C̅ ≅ D̅C̅"]],
            [["aas"], ["∠BAC ≅ ∠DEC", "∠ABC ≅ ∠EDC", "B̅C̅ ≅ D̅C̅"]]] },
        ],
        fig: () => fig(600, 430, { A: [120, 330, -24, 12], B: [110, 110, -24, -12], C: [300, 210, 0, -30], D: [490, 310, 24, 12], E: [480, 90, 24, -12] }, [["A", "B"], ["B", "D"], ["A", "E"], ["D", "E"]]) },
      { id: "c8", sol: [["B̅C̅ ≅ B̅C̅", "Reflexive Property"], ["△ABC ≅ △DCB", "SAS"], ["A̅C̅ ≅ D̅B̅", "CPCTC"]], title: "Overlapping triangles", given: ["A̅B̅ ≅ D̅C̅", "∠ABC ≅ ∠DCB"], prove: "A̅C̅ ≅ D̅B̅",
        facts: [
          { s: "△ABC ≅ △DCB", w: [[["sas"], ["A̅B̅ ≅ D̅C̅", "∠ABC ≅ ∠DCB", "B̅C̅ ≅ B̅C̅"]]] },
          { s: "A̅C̅ ≅ D̅B̅", w: [[["cpctc"], ["△ABC ≅ △DCB"]]] },
        ],
        fig: () => fig(600, 430, { A: [170, 90, -16, -24], B: [110, 340, -22, 18], C: [490, 340, 22, 18], D: [430, 90, 16, -24] }, [["A", "B"], ["A", "C"], ["D", "C"], ["D", "B"], ["B", "C"]]) },
    ],
    tri: [
      { id: "r1", sol: [["∠1 ≅ ∠A", "Alternate Interior Angles Theorem"], ["∠3 ≅ ∠C", "Alternate Interior Angles Theorem"], ["m∠1 + m∠2 + m∠3 = 180°", "Angle Addition Postulate"], ["m∠A + m∠2 + m∠C = 180°", "Substitution Property"]], title: "The Triangle Sum Theorem", given: ["ℓ ∥ A̅C̅"], prove: "m∠A + m∠2 + m∠C = 180°",
        alias: { "∠ABC": "∠2", "∠B": "∠2", "∠BAC": "∠A", "∠ACB": "∠C" },
        ban: { tsum: "You're proving the Triangle Sum Theorem here, so it can't be a reason yet. Use the parallel line through B." },
        facts: [
          { s: "∠1 ≅ ∠A", w: [[["aia"], ["ℓ ∥ A̅C̅"]]] },
          { s: "∠3 ≅ ∠C", w: [[["aia"], ["ℓ ∥ A̅C̅"]]] },
          { s: "m∠1 + m∠2 + m∠3 = 180", w: [[["angadd", "straight", "lpp", "defsupp"], []]] },
        ],
        fig: () => { const A = [100, 350], B = [260, 120], C = [500, 350];
          return fig(600, 430, { A: [...A, -22, 16], B: [...B, 0, -28], C: [...C, 22, 16] }, [["A", "B"], ["B", "C"], ["C", "A"], [[50, 120], [550, 120]]],
            { labels: [numAt(B, [50, 120], A, 58, "1"), numAt(B, A, C, 62, "2"), numAt(B, C, [550, 120], 58, "3"), ["ℓ", 568, 120]] }); } },
      { id: "r2", sol: [["m∠1 + m∠2 + m∠3 = 180°", "Triangle Sum Theorem"], ["m∠3 + m∠4 = 180°", "Linear Pair Postulate"], ["m∠1 + m∠2 + m∠3 = m∠3 + m∠4", "Substitution Property"], ["m∠4 = m∠1 + m∠2", "Subtraction Property of Equality"]], title: "The Exterior Angle Theorem", given: ["∠4 is an exterior angle of △ABC"], prove: "m∠4 = m∠1 + m∠2",
        alias: { "∠BAC": "∠1", "∠A": "∠1", "∠ABC": "∠2", "∠B": "∠2", "∠ACB": "∠3", "∠BCD": "∠4" },
        ban: { ext: "You're proving the Exterior Angle Theorem here, so it can't be a reason yet." },
        facts: [
          { s: "m∠1 + m∠2 + m∠3 = 180", w: [[["tsum"], []]] },
          { s: "∠3 and ∠4 form a linear pair", w: [[["lpdef"], []]] },
          { s: "∠3 and ∠4 are supplementary", w: [[["lpp"], []]] },
          { s: "m∠3 + m∠4 = 180", w: [[["lpp"], []]] },
          { s: "m∠4 = m∠1 + m∠2", w: [[["subtr", "subst"], ["m∠1 + m∠2 + m∠3 = m∠3 + m∠4"]], [["subtr", "subst", "trans"], ["m∠1 + m∠2 + m∠3 = 180", "m∠3 + m∠4 = 180"]]] },
        ],
        fig: () => { const A = [100, 340], B = [250, 110], C = [400, 340], D = [560, 340];
          return fig(600, 430, { A: [...A, -22, 16], B: [...B, 0, -28], C: [...C, 0, 30], D: [...D, 0, 30] }, [["A", "B"], ["B", "C"], ["A", "D"]],
            { labels: [numAt(A, B, C, 44, "1"), numAt(B, A, C, 48, "2"), numAt(C, A, B, 40, "3"), numAt(C, B, D, 44, "4")] }); } },
      { id: "r3", sol: [["∠BAD ≅ ∠CAD", "Definition of angle bisector"], ["A̅D̅ ≅ A̅D̅", "Reflexive Property"], ["△ABD ≅ △ACD", "SAS"], ["∠B ≅ ∠C", "CPCTC"]], title: "The Isosceles Triangle Theorem", given: ["A̅B̅ ≅ A̅C̅", "A̅D̅ bisects ∠BAC"], prove: "∠B ≅ ∠C",
        alias: { "∠B": "∠ABD", "∠ABC": "∠ABD", "∠C": "∠ACD", "∠ACB": "∠ACD" },
        ban: { iso: "You're proving the Isosceles Triangle Theorem here, so it can't be a reason yet." },
        facts: [
          { s: "∠BAD ≅ ∠CAD", w: [[["bis"], ["A̅D̅ bisects ∠BAC"]]] },
          { s: "△ABD ≅ △ACD", w: [[["sas"], ["A̅B̅ ≅ A̅C̅", "∠BAD ≅ ∠CAD", "A̅D̅ ≅ A̅D̅"]]] },
          { s: "∠B ≅ ∠C", w: [[["cpctc"], ["△ABD ≅ △ACD"]]] },
        ],
        fig: () => fig(600, 430, { A: [300, 60, 0, -26], B: [110, 360, -22, 18], C: [490, 360, 22, 18], D: [300, 360, 0, 30] }, [["A", "B"], ["A", "C"], ["B", "C"], ["A", "D"]]) },
      { id: "r4", sol: [["∠B ≅ ∠C", "Isosceles Triangle Theorem"], ["△ABD ≅ △ACE", "SAS"], ["A̅D̅ ≅ A̅E̅", "CPCTC"]], title: "Using the Isosceles Triangle Theorem", given: ["A̅B̅ ≅ A̅C̅", "B̅D̅ ≅ C̅E̅"], prove: "A̅D̅ ≅ A̅E̅",
        alias: { "∠B": "∠ABD", "∠ABC": "∠ABD", "∠ABE": "∠ABD", "∠C": "∠ACE", "∠ACB": "∠ACE", "∠ACD": "∠ACE" },
        facts: [
          { s: "∠B ≅ ∠C", w: [[["iso"], ["A̅B̅ ≅ A̅C̅"]]] },
          { s: "△ABD ≅ △ACE", w: [[["sas"], ["A̅B̅ ≅ A̅C̅", "∠B ≅ ∠C", "B̅D̅ ≅ C̅E̅"]]] },
          { s: "A̅D̅ ≅ A̅E̅", w: [[["cpctc"], ["△ABD ≅ △ACE"]]] },
        ],
        fig: () => fig(600, 430, { A: [300, 60, 0, -26], B: [70, 360, -20, 18], C: [530, 360, 20, 18], D: [210, 360, 0, 30], E: [390, 360, 0, 30] }, [["A", "B"], ["A", "C"], ["B", "C"], ["A", "D"], ["A", "E"]]) },
      { id: "r5", sol: [["∠1 and ∠ABC are supplementary", "Linear Pair Postulate"], ["∠2 and ∠ACB are supplementary", "Linear Pair Postulate"], ["∠ABC ≅ ∠ACB", "Congruent Supplements Theorem"], ["A̅B̅ ≅ A̅C̅", "Converse of the Isosceles Triangle Theorem"]], title: "The Converse of the Isosceles Triangle Theorem", given: ["∠1 ≅ ∠2"], prove: "A̅B̅ ≅ A̅C̅",
        alias: { "∠B": "∠ABC", "∠C": "∠ACB", "∠ABP": "∠1", "∠ACQ": "∠2" },
        facts: [
          { s: "∠1 and ∠ABC form a linear pair", w: [[["lpdef"], []]] },
          { s: "∠2 and ∠ACB form a linear pair", w: [[["lpdef"], []]] },
          { s: "∠1 and ∠ABC are supplementary", w: [[["lpp"], []]] },
          { s: "∠2 and ∠ACB are supplementary", w: [[["lpp"], []]] },
          { s: "m∠1 + m∠ABC = 180", w: [[["lpp"], []]] },
          { s: "m∠2 + m∠ACB = 180", w: [[["lpp"], []]] },
          { s: "∠ABC ≅ ∠ACB", w: [] },
          { s: "A̅B̅ ≅ A̅C̅", w: [[["isoC"], ["∠ABC ≅ ∠ACB"]]] },
        ],
        fig: () => { const A = [300, 80], B = [200, 330], C = [400, 330], P = [60, 330], Q = [540, 330];
          return fig(600, 430, { A: [...A, 0, -28], B: [...B, 0, 30], C: [...C, 0, 30], P: [...P, 0, 30], Q: [...Q, 0, 30] }, [["A", "B"], ["A", "C"], ["P", "Q"]],
            { labels: [numAt(B, P, A, 40, "1"), numAt(C, A, Q, 40, "2")] }); } },
    ],
  };
  const LIST = SETS[SET];
  if (!LIST) return;

  /* ================= checking ================= */
  const MSG = {
    read: "I can't read this statement. Write it with symbols, for example ∠1 ≅ ∠5, m∠4 + m∠6 = 180°, A̅B̅ ≅ C̅D̅, △ABC ≅ △DEF or ℓ ∥ m.",
    noreason: "Add a reason for this step.",
    notgiven: "That isn't one of the givens.",
    falsy: "This isn't true in this figure. Look at where the two angles sit.",
    unk: "This statement doesn't connect to this problem. Check it against the figure and the givens.",
    order: "Those triangles can be matched, but not in this order. List matching vertices in the same order on both sides.",
    reason: "This reason doesn't give this statement.",
    needs: "This reason uses a fact that isn't written above this step yet. Add that step first.",
  };
  function prepare(pb) {
    if (pb._ready) return pb;
    const al = {};
    for (const [k, v] of Object.entries(pb.alias || {})) al[angCanon(k)] = angCanon(v);
    pb._al = al;
    pb._facts = new Map();
    for (const f of pb.facts || []) {
      const keys = parse(f.s, al);
      if (!keys) { console.warn("proof practice: can't read fact", f.s); continue; }
      for (const k of keys) {
        const ws = pb._facts.get(k) || [];
        for (const [r, n] of f.w) { const need = n.flatMap(x => { const kk = parse(x, al); if (!kk) console.warn("proof practice: can't read need", x); return kk || []; }); ws.push({ r, ok: E => need.every(z => E.has(z)) }); }
        pb._facts.set(k, ws);
      }
    }
    pb._given = pb.given.map(g => parse(g, al) || []);
    pb._prove = parse(pb.prove, al) || [];
    pb._ready = true;
    return pb;
  }
  // classes of congruent angles / segments from what's been shown so far
  function classes(E, tag) {
    const par = {};
    const f = x => { while (par[x] && par[x] !== x) x = par[x]; return x; };
    for (const k of E) if (k.startsWith(tag + ":")) { const [a, b] = k.slice(tag.length + 1).split("|"); const ra = f(a), rb = f(b); if (ra !== rb) { const lo = ra < rb ? ra : rb; par[ra] = lo; par[rb] = lo; } }
    return f;
  }
  const eqSides = k => k.slice(2).split("=");
  function genericWays(key, E) {
    const ws = [];
    const fa = classes(E, "A"), fg = classes(E, "G");
    const sup = (x, y) => E.has("S:" + sortJ(x, y)) || E.has("E:" + ["180", [x, y].sort().join("+")].sort().join("="));
    let m;
    if ((m = key.match(/^A:(.+)\|(.+)$/))) {
      const [x, y] = [m[1], m[2]];
      if (x === y) ws.push({ r: ["refl"], ok: () => true });
      ws.push({ r: ["trans", "subst", "sym"], ok: () => fa(x) === fa(y) });
      ws.push({ r: ["csupp", "subst", "trans", "subtr"], ok: () => {
        const ang = new Set(); for (const k of E) for (const z of k.split(/[|=+:]/)) if (z.startsWith("∠")) ang.add(z);
        for (const z of ang) for (const w of ang) if (sup(x, z) && sup(y, w) && fa(z) === fa(w)) return true;
        return false; } });
      ws.push({ r: ["rtcong"], ok: () => E.has("R:" + x) && E.has("R:" + y) });
    }
    if ((m = key.match(/^G:(.+)\|(.+)$/))) {
      const [x, y] = [m[1], m[2]];
      if (x === y) ws.push({ r: ["refl"], ok: () => true });
      ws.push({ r: ["trans", "subst", "sym"], ok: () => fg(x) === fg(y) });
    }
    if (key.startsWith("E:")) {
      const cl = k => eqSides(k).map(s => s.split("+").map(t => t.startsWith("∠") ? fa(t) : t).sort().join("+")).sort().join("=");
      ws.push({ r: ["subst", "trans"], ok: () => { const c = cl(key); for (const k of E) if (k.startsWith("E:") && k !== key && cl(k) === c) return true; return false; } });
      const [L, R] = eqSides(key);
      ws.push({ r: ["subst", "trans"], ok: () => {
        const es = [...E].filter(k => k.startsWith("E:")).map(eqSides);
        for (const a of es) for (const b of es) {
          const ka = a[0] === L ? a[1] : a[1] === L ? a[0] : null, kb = b[0] === R ? b[1] : b[1] === R ? b[0] : null;
          if (ka !== null && ka === kb) return true;
        }
        return false; } });
      const t = key.match(/^E:180=(∠[^+]+)\+(∠[^+]+)$/);
      if (t) ws.push({ r: ["defsupp"], ok: () => E.has("S:" + sortJ(t[1], t[2])) });
    }
    if ((m = key.match(/^S:(.+)\|(.+)$/))) {
      const [x, y] = [m[1], m[2]];
      ws.push({ r: ["defsupp"], ok: () => E.has("E:" + ["180", [x, y].sort().join("+")].sort().join("=")) });
      ws.push({ r: ["subst", "trans"], ok: () => { const ang = new Set(); for (const k of E) for (const z of k.split(/[|=+:]/)) if (z.startsWith("∠")) ang.add(z);
        for (const z of ang) for (const w of ang) if (sup(z, w) && fa(z) === fa(x) && fa(w) === fa(y) && !(z === x && w === y)) return true; return false; } });
    }
    return ws;
  }
  function checkRows(pb, rows) {
    prepare(pb);
    const E = new Set(), out = [], givenKeys = new Set(pb._given.flat()), at = new Map();
    let errors = 0;
    rows.forEach((row, i) => {
      const st = row.s.trim(), rs = row.r.trim();
      if (!st && !rs) { out.push(null); return; }
      if (row.given) { const ks = pb._given[row.gi] || []; ks.forEach(k => { E.add(k); if (!at.has(k)) at.set(k, i); }); out.push({ ok: true }); return; }
      const keys = parse(st, pb._al);
      const bad = m => { errors++; out.push({ ok: false, msg: m }); };
      if (!st) return bad("Write the statement for this step.");
      if (!keys) return bad(MSG.read);
      const fresh = keys.filter(k => !E.has(k));
      if (!fresh.length) { out.push({ ok: true, note: `Already shown in step ${at.get(keys[0]) + 1}.` }); return; }
      if (!rs) return bad(MSG.noreason);
      const rk = rkeys(rs);
      const banned = [...rk].find(k => pb.ban && pb.ban[k]);
      if (banned) return bad(pb.ban[banned]);
      let fail = null;
      for (const k of fresh) {
        const exp = pb._facts.get(k), eng = pb.engine ? pb.engine.ways(k, E) : null;
        const known = !!(exp || (eng && eng.truth) || givenKeys.has(k));
        if (eng && eng.known && !eng.truth) { fail = MSG.falsy; break; }
        if (rk.has("given")) { if (givenKeys.has(k)) continue; fail = MSG.notgiven; break; }
        const ways = [...(exp || []), ...(eng ? eng.ways : []), ...genericWays(k, E)];
        const match = ways.filter(w => w.r.some(r => rk.has(r)));
        if (match.some(w => w.ok(E))) continue;
        if (!known) {
          if (k.startsWith("T:")) {
            const letters = x => x.split(",").map(p => p[0]).sort().join("") + "/" + x.split(",").map(p => p[1]).sort().join("");
            const same = [...pb._facts.keys()].find(f => f.startsWith("T:") && letters(f.slice(2)).split("/").sort().join() === letters(k.slice(2)).split("/").sort().join());
            if (same) { fail = MSG.order; break; }
          }
          fail = MSG.unk; break;
        }
        fail = match.length ? (match.find(w => w.msg) || {}).msg || MSG.needs : MSG.reason; break;
      }
      if (fail) return bad(fail);
      keys.forEach(k => { E.add(k); if (!at.has(k)) at.set(k, i); });
      out.push({ ok: true });
    });
    const proved = pb._prove.length && pb._prove.every(k => E.has(k));
    return { rows: out, errors, proved, E };
  }

  /* ================= the page: problem picker, figure, chart ================= */
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const REASONS = [
    "Given", "Definition of midpoint", "Definition of angle bisector", "Definition of perpendicular lines", "Definition of right angle",
    "Definition of right triangle", "Definition of linear pair", "Definition of supplementary angles", "Definition of congruent angles",
    "Definition of congruent segments", "Reflexive Property", "Symmetric Property", "Transitive Property", "Substitution Property",
    "Subtraction Property of Equality", "Addition Property of Equality", "Angle Addition Postulate", "Segment Addition Postulate",
    "Vertical Angles Theorem", "Linear Pair Postulate", "Congruent Supplements Theorem", "Right angles are congruent",
    "Corresponding Angles Postulate", "Converse of the Corresponding Angles Postulate", "Alternate Interior Angles Theorem",
    "Converse of the Alternate Interior Angles Theorem", "Alternate Exterior Angles Theorem", "Converse of the Alternate Exterior Angles Theorem",
    "Same-Side Interior Angles Theorem", "Converse of the Same-Side Interior Angles Theorem", "Same-Side Exterior Angles Theorem",
    "Converse of the Same-Side Exterior Angles Theorem", "Triangle Sum Theorem", "Exterior Angle Theorem", "Isosceles Triangle Theorem",
    "Converse of the Isosceles Triangle Theorem", "SSS", "SAS", "ASA", "AAS", "HL", "CPCTC",
  ];
  const SYMS = [["≅", "congruent"], ["∠", "angle"], ["m∠", "measure of angle"], ["△", "triangle"], ["∥", "parallel"], ["⊥", "perpendicular"], ["°", "degrees"], ["ℓ", "line ℓ"], ["+", "plus"]];
  const STORE = `pfx:${SET}:`, SOLVED = `pfx-solved:${SET}`;
  const sget = k => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
  const sset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  let solved = new Set(sget(SOLVED) || []);

  host.innerHTML = `
    <div class="pfx-pick" role="group" aria-label="Proof problems">${LIST.map((p, i) => `<button type="button" class="pfx-chip" data-i="${i}" aria-pressed="false" title="${esc(p.title)}">Proof ${i + 1}</button>`).join("")}</div>
    <p class="pfx-title" id="pfx-title"></p>
    <div class="pfx-grid">
      <div class="pfx-fig">
        <p class="pfx-eyebrow">Diagram</p>
        <canvas class="pfx-thumb" id="pfx-thumb" role="button" tabindex="0" aria-label="The diagram. Open to enlarge and draw on it."></canvas>
        <div class="pfx-row"><button type="button" class="pfx-primary" id="pfx-open">Enlarge and mark up</button><button type="button" class="pfx-link" id="pfx-unmark" hidden>Clear marks</button></div>
        <p class="pfx-hint">Mark the givens on the diagram first: tick marks for congruent sides, arcs for congruent angles.${SET === "trans" ? " " + TRANS_TIP : ""}</p>
      </div>
      <div class="pfx-main">
        <div class="pfx-symbar"><div class="pfx-syms" role="group" aria-label="Math symbols">${SYMS.map(([s, t]) => `<button type="button" class="pfx-sym" data-sym="${s}" title="${t}">${s}</button>`).join("")}<button type="button" class="pfx-sym" data-overline title="segment: select the letters first">A̅B̅</button></div>
          <p class="pfx-hint" id="pfx-symhint">Tap a symbol to insert it where you're typing. To mark a segment, select its letters, then tap A̅B̅. Start typing a reason to see common ones.</p></div>
        <div class="pfx-chart">
          <div class="pfx-prove" id="pfx-prove"></div>
          <div class="pfx-t" id="pfx-table"></div>
          <div class="pfx-suggest" id="pfx-suggest" role="listbox" aria-label="Common reasons" hidden></div>
          <div class="pfx-foot">
            <div class="pfx-row"><button type="button" class="pfx-primary" id="pfx-check">Check my proof</button><button type="button" id="pfx-hint" title="Fills in the next statement. You write the reason." aria-label="Hint: fill in the next statement">Hint</button><button type="button" id="pfx-add">Add a step</button><button type="button" class="pfx-link" id="pfx-reset">Start over</button></div>
            <span class="pfx-legend"><i></i>From the problem</span>
          </div>
          <div class="pfx-confirm" id="pfx-confirm" hidden><span>This clears your steps for this proof.</span><button type="button" class="pfx-danger" id="pfx-reset-yes">Clear steps</button><button type="button" id="pfx-reset-no">Keep them</button></div>
          <p class="pfx-msg" id="pfx-msg" role="status" hidden></p>
          <p class="pfx-score" id="pfx-score"></p>
        </div>
      </div>
    </div>`;

  const $ = id => document.getElementById(id);
  let cur = 0, pb, rows = [], uid = 0;
  const mkRow = (s = "", r = "", given = false, gi = -1, hint = false) => ({ id: ++uid, s, r, given, gi, hint });
  let hints = 0;
  const saveRows = () => sset(STORE + pb.id, { rows: rows.filter(r => !r.given).map(({ s, r, hint }) => ({ s, r, h: hint ? 1 : 0 })), hints });
  function scoreLine() { $("pfx-score").textContent = `${solved.size} of ${LIST.length} proofs complete`; host.querySelectorAll(".pfx-chip").forEach((b, i) => b.classList.toggle("done", solved.has(LIST[i].id))); }

  function load(i) {
    cur = i; pb = prepare(LIST[i]);
    host.querySelectorAll(".pfx-chip").forEach((b, j) => b.setAttribute("aria-pressed", String(j === i)));
    $("pfx-title").textContent = `Proof ${i + 1}: ${pb.title}`;
    const sv = sget(STORE + pb.id), saved = Array.isArray(sv) ? sv : (sv && sv.rows) || [];
    hints = (sv && !Array.isArray(sv) && sv.hints) || 0;
    rows = [...pb.given.map((g, gi) => mkRow(g, "Given", true, gi)), ...saved.map(x => mkRow(x.s || "", x.r || "", false, -1, !!x.h))];
    while (rows.filter(r => !r.given).length < 3) rows.push(mkRow());
    $("pfx-msg").hidden = true; $("pfx-confirm").hidden = true;
    render(); loadFig();
  }
  function render(focusId, field) {
    $("pfx-prove").innerHTML = `<span class="k">Prove:</span><span>${esc(pb.prove)}</span>`;
    let h = `<div class="pfx-th n"></div><div class="pfx-th s">Statements</div><div class="pfx-th">Reasons</div><div class="pfx-th x"></div>`;
    rows.forEach((row, i) => {
      const g = row.given ? " given" : "", ro = row.given ? " readonly" : "";
      h += `<div class="pfx-n${g}${row.hint ? " hinted" : ""}" data-row="${row.id}">${i + 1}.</div>
        <div class="pfx-c s${g}"><textarea rows="1" data-id="${row.id}" data-f="s" aria-label="Statement ${i + 1}"${ro}>${esc(row.s)}</textarea></div>
        <div class="pfx-c${g}"><textarea rows="1" data-id="${row.id}" data-f="r" aria-label="Reason ${i + 1}" aria-autocomplete="list"${ro}>${esc(row.r)}</textarea></div>
        <div class="pfx-acts${g}">${row.given ? "" : `<button type="button" data-move="-1" data-id="${row.id}" aria-label="Move step ${i + 1} up" ${i === 0 || rows[i - 1].given ? "disabled" : ""}>↑</button><button type="button" data-move="1" data-id="${row.id}" aria-label="Move step ${i + 1} down" ${i === rows.length - 1 ? "disabled" : ""}>↓</button><button type="button" class="del" data-del="${row.id}" aria-label="Delete step ${i + 1}">×</button>`}</div>`;
    });
    $("pfx-table").innerHTML = h;
    $("pfx-table").querySelectorAll("textarea").forEach(autosize);
    if (focusId) { const el = $("pfx-table").querySelector(`[data-id="${focusId}"][data-f="${field || "s"}"]`); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }
    saveRows(); scoreLine();
  }
  const autosize = el => { el.style.height = "auto"; el.style.height = el.scrollHeight + "px"; };
  window.addEventListener("resize", () => { $("pfx-table").querySelectorAll("textarea").forEach(autosize); drawThumb(); if (!ed.hidden) drawEditor(); });
  function clearMarks() {
    $("pfx-table").querySelectorAll(".pfx-rmsg").forEach(e => e.remove());
    $("pfx-table").querySelectorAll(".pfx-n").forEach(e => e.classList.remove("ok", "bad"));
    $("pfx-msg").hidden = true;
  }

  const table = $("pfx-table");
  let lastField = null;
  table.addEventListener("input", e => {
    const t = e.target; if (!t.dataset.id) return;
    const row = rows.find(r => r.id === +t.dataset.id); if (!row || row.given) return;
    row[t.dataset.f] = t.value; autosize(t); clearMarks();
    if (t.dataset.f === "s" && row.hint) { row.hint = false; const n = table.querySelector(`.pfx-n[data-row="${row.id}"]`); n && n.classList.remove("hinted"); }
    if (t.dataset.f === "r") showSuggest(t);
    saveRows();
  });
  table.addEventListener("focusin", e => { if (e.target.dataset.id && !e.target.readOnly) lastField = e.target; });
  table.addEventListener("click", e => {
    const mv = e.target.closest("[data-move]"), del = e.target.closest("[data-del]");
    if (mv) { const i = rows.findIndex(r => r.id === +mv.dataset.id), j = i + +mv.dataset.move; if (j < 0 || j >= rows.length || rows[j].given) return; [rows[i], rows[j]] = [rows[j], rows[i]]; render(); }
    else if (del) { rows = rows.filter(r => r.id !== +del.dataset.del); if (!rows.some(r => !r.given)) rows.push(mkRow()); render(); }
  });
  $("pfx-add").addEventListener("click", () => { const nr = mkRow(); rows.push(nr); render(nr.id, "s"); });
  $("pfx-reset").addEventListener("click", () => { $("pfx-confirm").hidden = false; });
  $("pfx-reset-no").addEventListener("click", () => { $("pfx-confirm").hidden = true; });
  $("pfx-reset-yes").addEventListener("click", () => { $("pfx-confirm").hidden = true; rows = rows.filter(r => r.given).concat([mkRow(), mkRow(), mkRow()]); hints = 0; $("pfx-msg").hidden = true; render(); });

  /* reason suggestions */
  const sug = $("pfx-suggest");
  let sugFor = null, sugIdx = -1;
  function showSuggest(t) {
    const q = t.value.trim().toLowerCase();
    const hits = q ? REASONS.filter(r => r.toLowerCase().includes(q) && r.toLowerCase() !== q).slice(0, 8) : [];
    if (!hits.length) return hideSuggest();
    sugFor = t; sugIdx = -1;
    sug.innerHTML = hits.map(h => `<button type="button" role="option" data-pick="${esc(h)}">${esc(h)}</button>`).join("");
    const chart = t.closest(".pfx-chart").getBoundingClientRect(), r = t.getBoundingClientRect(), w = Math.max(r.width, 220);
    sug.style.top = (r.bottom - chart.top + 4) + "px";
    sug.style.width = w + "px"; sug.style.maxWidth = (chart.width - 16) + "px";
    sug.style.left = Math.max(8, Math.min(r.left - chart.left, chart.width - w - 8)) + "px";
    sug.hidden = false;
  }
  function hideSuggest() { sug.hidden = true; sugFor = null; sugIdx = -1; }
  function pickSug(v) { if (!sugFor) return; const t = sugFor; t.value = v; hideSuggest(); t.dispatchEvent(new Event("input", { bubbles: true })); hideSuggest(); t.focus(); }
  sug.addEventListener("mousedown", e => e.preventDefault());
  sug.addEventListener("click", e => { const b = e.target.closest("[data-pick]"); if (b) pickSug(b.dataset.pick); });
  table.addEventListener("focusout", () => setTimeout(() => { if (document.activeElement !== sugFor) hideSuggest(); }, 0));
  table.addEventListener("keydown", e => {
    const t = e.target;
    if (!sug.hidden && t === sugFor) {
      const items = [...sug.querySelectorAll("button")];
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sugIdx = (sugIdx + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length; items.forEach((b, i) => b.classList.toggle("on", i === sugIdx)); items[sugIdx].scrollIntoView({ block: "nearest" }); return; }
      if (e.key === "Escape") { hideSuggest(); return; }
      if (e.key === "Enter" && sugIdx >= 0) { e.preventDefault(); pickSug(items[sugIdx].dataset.pick); return; }
    }
    if (!t.dataset.id || e.key !== "Enter" || e.shiftKey) return;
    e.preventDefault(); hideSuggest();
    const idx = rows.findIndex(r => r.id === +t.dataset.id);
    if (t.dataset.f === "s") { const el = table.querySelector(`[data-id="${t.dataset.id}"][data-f="r"]`); el && el.focus(); return; }
    if (idx === rows.length - 1) { const nr = mkRow(); rows.push(nr); render(nr.id, "s"); }
    else { const el = table.querySelector(`[data-id="${rows[idx + 1].id}"][data-f="s"]`); el && el.focus(); }
  });

  /* symbol bar */
  const OLc = "̅";
  const overline = s => [...s].map(ch => /\s/.test(ch) || ch === OLc ? ch : ch + OLc).join("");
  host.querySelector(".pfx-syms").addEventListener("mousedown", e => { if (e.target.closest("button")) e.preventDefault(); });
  host.querySelector(".pfx-syms").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const f = lastField && document.body.contains(lastField) ? lastField : null;
    if (!f) { $("pfx-symhint").textContent = "Click into a statement or reason first, then tap a symbol."; return; }
    const a = f.selectionStart ?? f.value.length, z = f.selectionEnd ?? a;
    let ins;
    if (b.hasAttribute("data-overline")) {
      if (a === z) { $("pfx-symhint").textContent = "Select the letters of the segment first (for example AB), then tap A̅B̅."; f.focus(); return; }
      ins = overline(f.value.slice(a, z).replace(new RegExp(OLc, "g"), ""));
    } else ins = b.dataset.sym;
    f.focus(); f.setRangeText(ins, a, z, "end"); f.dispatchEvent(new Event("input", { bubbles: true }));
  });

  /* check */
  $("pfx-check").addEventListener("click", () => showCheck());
  function showCheck() {
    hideSuggest(); clearMarks();
    const res = checkRows(pb, rows);
    let firstBad = null;
    res.rows.forEach((r, i) => {
      if (!r) return;
      const row = rows[i], n = table.querySelector(`.pfx-n[data-row="${row.id}"]`);
      if (row.given) return;
      n.classList.add(r.ok ? "ok" : "bad");
      const text = r.ok ? r.note : r.msg;
      if (text) {
        const m = document.createElement("div"); m.className = "pfx-rmsg " + (r.ok ? "note" : "bad"); m.textContent = text;
        const cells = [...table.children], idx = cells.indexOf(n);
        cells[idx + 3].after(m);
        if (!r.ok && !firstBad) firstBad = n;
      }
    });
    const msg = $("pfx-msg");
    const anyRows = res.rows.some((r, i) => r && !rows[i].given);
    if (!anyRows) { msg.className = "pfx-msg info"; msg.textContent = "Write your first step below the givens, then check."; }
    else if (res.errors) { msg.className = "pfx-msg no"; msg.textContent = res.errors === 1 ? "One step needs another look. It's marked above." : `${res.errors} steps need another look. They're marked above.`; }
    else if (res.proved) { msg.className = "pfx-msg ok"; msg.textContent = "Proof complete. Every step follows from the ones above it." + (hints ? ` You used ${hints === 1 ? "1 hint" : hints + " hints"}. Try it again without any once it feels familiar.` : ""); solved.add(pb.id); sset(SOLVED, [...solved]); scoreLine(); }
    else { msg.className = "pfx-msg info"; msg.textContent = "Every step checks out so far. Keep going until your last statement is the Prove statement."; }
    msg.hidden = false;
    return res;
  }

  /* hint: fill in the next statement from the reference proof; the reason is left for the student */
  $("pfx-hint").addEventListener("click", () => {
    hideSuggest(); clearMarks();
    const res = checkRows(pb, rows), msg = $("pfx-msg");
    const say = (cls, t) => { msg.className = "pfx-msg " + cls; msg.textContent = t; msg.hidden = false; };
    if (res.proved && !res.errors) return say("info", "Your proof already reaches the Prove statement. Click Check my proof.");
    const step = pb.sol.find(([st]) => !(parse(st, pb._al) || []).every(k => res.E.has(k)));
    if (!step) return say("info", "Your steps already cover everything the proof needs. Click Check my proof to see what's left.");
    const keys = parse(step[0], pb._al);
    // the statement is already written but its step isn't right yet: point at it instead of repeating it
    const same = rows.findIndex((r, i) => !r.given && res.rows[i] && !res.rows[i].ok && (parse(r.s, pb._al) || []).join() === keys.join());
    if (same >= 0) { showCheck(); return say("no", `Step ${same + 1} already has the next statement. Check its reason, or the steps it needs above it.`); }
    let last = -1; rows.forEach((r, i) => { if (r.s.trim() || r.r.trim()) last = i; });
    let row = rows.slice(last + 1).find(r => !r.given && !r.s.trim() && !r.r.trim());
    if (!row) { row = mkRow(); rows.push(row); }
    row.s = step[0]; row.hint = true; hints++;
    render(row.id, "r");
    say("info", `Hint: step ${rows.indexOf(row) + 1}'s statement is filled in. Now write the reason that justifies it.` + (res.errors ? " Steps marked wrong were skipped when finding this hint." : ""));
  });
  host.querySelectorAll(".pfx-chip").forEach(b => b.addEventListener("click", () => load(+b.dataset.i)));

  /* ================= figure: thumbnail and the mark-up editor (same tools as the Proof Builder) ================= */
  let img = null;
  const marks = {};          // strokes per problem, in the picture's own pixels
  let penColor = "#1f56a3", tool = "pen", history = [];
  const PEN_PX = 3, HL_PX = 16, HL_ALPHA = 0.35;
  const strokes = () => (marks[pb.id] = marks[pb.id] || []);
  function loadFig() {
    const im = new Image(), id = pb.id;
    im.onload = () => { if (pb.id === id) { img = im; history = []; drawThumb(); } };
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(pb.fig());
  }
  function paint(ctx, scale) {
    ctx.drawImage(img, 0, 0, img.naturalWidth * scale, img.naturalHeight * scale);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (const s of strokes()) {
      ctx.strokeStyle = s.color; ctx.lineWidth = s.w * scale; ctx.globalAlpha = s.a || 1;
      ctx.beginPath(); s.pts.forEach(([x, y], i) => i ? ctx.lineTo(x * scale, y * scale) : ctx.moveTo(x * scale, y * scale));
      if (s.pts.length === 1) ctx.lineTo(s.pts[0][0] * scale + 0.01, s.pts[0][1] * scale);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  function sizeCanvas(cv, w, h) {
    const dpr = window.devicePixelRatio || 1;
    cv.style.width = w + "px"; cv.style.height = h + "px"; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const c = cv.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0); return c;
  }
  function drawThumb() {
    if (!img) return;
    const cv = $("pfx-thumb"), w = Math.min(cv.parentElement.clientWidth || 300, img.naturalWidth), s = w / img.naturalWidth;
    paint(sizeCanvas(cv, w, img.naturalHeight * s), s);
    $("pfx-unmark").hidden = !strokes().length;
  }
  $("pfx-unmark").addEventListener("click", () => { marks[pb.id] = []; drawThumb(); });

  const ed = document.createElement("div");
  ed.className = "pfx-ed"; ed.hidden = true; ed.setAttribute("role", "dialog"); ed.setAttribute("aria-modal", "true"); ed.setAttribute("aria-label", "Mark up the diagram");
  ed.innerHTML = `<div class="ed-bar">
      <p class="pfx-eyebrow">Mark up the diagram</p>
      <div class="ed-group" role="group" aria-label="Tool"><button type="button" class="tool-btn" data-tool="pen" aria-pressed="true">Pen</button><button type="button" class="tool-btn" data-tool="hl" aria-pressed="false">Highlighter</button></div>
      <div class="ed-group" role="group" aria-label="Color">${[["#1f56a3", "Blue"], ["#d23a2c", "Red"], ["#1d8a52", "Green"], ["#e08a00", "Orange"], ["#7b3fb5", "Purple"], ["#18212d", "Black"]].map(([c, n], i) => `<button type="button" class="swatch" data-color="${c}" style="background:${c}" aria-label="${n}" aria-pressed="${i === 0}"></button>`).join("")}</div>
      <div class="ed-group"><button type="button" data-ed="undo" disabled>Undo</button><button type="button" data-ed="clear" disabled>Clear marks</button></div>
      <div class="ed-group" role="group" aria-label="Zoom"><button type="button" data-ed="out" aria-label="Zoom out">−</button><span class="ed-zoom">100%</span><button type="button" data-ed="in" aria-label="Zoom in">+</button></div>
      <span class="ed-spacer"></span>
      <button type="button" class="pfx-primary" data-ed="done">Done</button>
    </div>
    <div class="ed-givens"></div>
    <div class="ed-stage"><canvas aria-label="The diagram. Draw with the mouse, a finger or a pen."></canvas></div>`;
  document.body.appendChild(ed);
  const edCv = ed.querySelector("canvas"), stage = ed.querySelector(".ed-stage"), eb = k => ed.querySelector(`[data-ed="${k}"]`);
  let zoom = 1, edScale = 1, edCtx = null, current = null, lastFocus = null;
  function drawEditor() {
    const aw = stage.clientWidth - 2, ah = stage.clientHeight - 32;
    edScale = Math.min(aw / img.naturalWidth, ah / img.naturalHeight, 4) * zoom;
    edCtx = sizeCanvas(edCv, img.naturalWidth * edScale, img.naturalHeight * edScale);
    paint(edCtx, edScale);
    ed.querySelector(".ed-zoom").textContent = Math.round(zoom * 100) + "%";
    eb("undo").disabled = !history.length; eb("clear").disabled = !strokes().length;
  }
  function openEditor() {
    if (!img) return;
    lastFocus = document.activeElement; zoom = 1; history = [];
    ed.querySelector(".ed-givens").innerHTML = `<span><b>Given</b> ${pb.given.map(esc).join("; ")}</span><span><b>Prove</b> ${esc(pb.prove)}</span>`;
    ed.hidden = false; document.body.style.overflow = "hidden"; drawEditor(); eb("done").focus();
  }
  function closeEditor() { ed.hidden = true; document.body.style.overflow = ""; drawThumb(); lastFocus && lastFocus.focus && lastFocus.focus(); }
  $("pfx-open").addEventListener("click", openEditor);
  $("pfx-thumb").addEventListener("click", openEditor);
  $("pfx-thumb").addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openEditor(); } });
  eb("done").addEventListener("click", closeEditor);
  function setZoom(z) {
    const cx = (stage.scrollLeft + stage.clientWidth / 2) / edScale, cy = (stage.scrollTop + stage.clientHeight / 2) / edScale;
    zoom = Math.min(4, Math.max(1, z)); drawEditor();
    stage.scrollLeft = cx * edScale - stage.clientWidth / 2; stage.scrollTop = cy * edScale - stage.clientHeight / 2;
  }
  eb("in").addEventListener("click", () => setZoom(zoom + 0.5));
  eb("out").addEventListener("click", () => setZoom(zoom - 0.5));
  ed.querySelectorAll(".swatch").forEach(b => b.addEventListener("click", () => { penColor = b.dataset.color; ed.querySelectorAll(".swatch").forEach(x => x.setAttribute("aria-pressed", String(x === b))); }));
  ed.querySelectorAll(".tool-btn").forEach(b => b.addEventListener("click", () => { tool = b.dataset.tool; ed.querySelectorAll(".tool-btn").forEach(x => x.setAttribute("aria-pressed", String(x === b))); }));
  const toImg = e => { const r = edCv.getBoundingClientRect(); return [(e.clientX - r.left) / edScale, (e.clientY - r.top) / edScale]; };
  edCv.addEventListener("pointerdown", e => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.preventDefault(); edCv.setPointerCapture(e.pointerId);
    current = tool === "hl" ? { color: penColor, w: HL_PX / edScale, a: HL_ALPHA, pts: [toImg(e)] } : { color: penColor, w: PEN_PX / edScale, pts: [toImg(e)] };
    strokes().push(current); paint(edCtx, edScale);
  });
  edCv.addEventListener("pointermove", e => {
    if (!current) return;
    const p = toImg(e), q = current.pts[current.pts.length - 1]; current.pts.push(p);
    if (current.a) { paint(edCtx, edScale); return; }
    edCtx.strokeStyle = current.color; edCtx.lineWidth = current.w * edScale; edCtx.lineCap = "round";
    edCtx.beginPath(); edCtx.moveTo(q[0] * edScale, q[1] * edScale); edCtx.lineTo(p[0] * edScale, p[1] * edScale); edCtx.stroke();
  });
  const endStroke = () => { if (!current) return; history.push({ type: "stroke" }); current = null; eb("undo").disabled = false; eb("clear").disabled = false; };
  edCv.addEventListener("pointerup", endStroke);
  edCv.addEventListener("pointercancel", endStroke);
  function undo() { const last = history.pop(); if (!last) return; if (last.type === "stroke") strokes().pop(); else marks[pb.id] = last.prev; drawEditor(); }
  eb("undo").addEventListener("click", undo);
  eb("clear").addEventListener("click", () => { if (!strokes().length) return; history.push({ type: "clear", prev: strokes() }); marks[pb.id] = []; drawEditor(); });
  ed.addEventListener("keydown", e => {
    if (e.key === "Escape") { e.preventDefault(); closeEditor(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !e.shiftKey) { e.preventDefault(); undo(); }
    else if (e.key === "Tab") {
      const f = [...ed.querySelectorAll("button:not([disabled])")];
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  load(0);
  window.__pfx = { hint: () => $("pfx-hint").click(), parse: (s, i = cur) => parse(s, prepare(LIST[i])._al), rkeys: r => [...rkeys(r)], check: (i, rs) => checkRows(prepare(LIST[i]), rs), list: LIST, load, rows: () => rows };
})();
