/* Unit tests: a fixed set of questions at the end of a unit. Students answer every question, then submit.
   The test marks each answer right or wrong and links back to the lesson section, but never shows an answer.
   Questions live in unit-tests-data.js. Math in prompts is written between $…$ in a small TeX-like syntax. */
(() => {
  "use strict";

  /* ================= math formatting ================= */
  const WORDS = { pi: "π", infty: "∞", le: "≤", ge: "≥", ne: "≠", cdot: "·", times: "×", pm: "±", theta: "θ", circ: "∘", to: "→", cap: "∩", cup: "∪", approx: "≈", div: "÷", sum: "Σ", mu: "μ", sigma: "σ", alpha: "α", beta: "β", deg: "°", ldots: "…", leftrightarrow: "↔", neq: "≠", square: "□", quad: "\u2003", "|": "|" };
  const FNS = new Set(["sin", "cos", "tan", "log", "ln", "det", "nPr", "nCr", "lim"]);
  const escH = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  function mathHTML(src) {
    let i = 0;
    const group = () => {           // {…} or a single token
      while (src[i] === " ") i++;
      if (src[i] === "{") { i++; const s = run("}"); i++; return s; }
      const c = src[i++]; return c === undefined ? "" : atom(c);
    };
    const opt = () => { if (src[i] !== "[") return ""; i++; const s = run("]"); i++; return s; };
    let prevOperand = false;
    function atom(c) {
      if (/[A-Za-z]/.test(c)) return `<i>${c}</i>`;
      return escH(c);
    }
    function run(end) {
      let out = ""; prevOperand = false;
      while (i < src.length && src[i] !== end) {
        const c = src[i];
        if (c === "\\") {
          i++;
          if (src[i] === ",") { i++; out += "\u2009"; continue; }
          if (src[i] === "\\") { i++; out += "<br>"; prevOperand = false; continue; }
          const m = src.slice(i).match(/^[A-Za-z]+/); const w = m ? m[0] : src[i]; i += w.length;
          if (w === "frac") { const a = group(), b = group(); out += `<span class="ut-fr"><span>${a}</span><span>${b}</span></span>`; prevOperand = true; continue; }
          if (w === "sqrt") { const n = opt(), a = group(); out += `<span class="ut-rad">${n ? `<sup class="ut-idx">${n}</sup>` : ""}√<span class="ut-rin">${a}</span></span>`; prevOperand = true; continue; }
          if (w === "text") {
            while (src[i] === " ") i++;
            let raw = "";
            if (src[i] === "{") { const j = src.indexOf("}", i); raw = src.slice(i + 1, j); i = j + 1; } else raw = src[i++] || "";
            out += `<span class="ut-tx">${escH(raw).replace(/ /g, "\u00a0")}</span>`; prevOperand = false; continue;
          }
          if (w === "bar") { out += `<span class="ut-ol">${group()}</span>`; prevOperand = true; continue; }
          if (w === "mat") { out += matrix(group(), "ut-mat"); prevOperand = true; continue; }
          if (w === "vmat") { out += matrix(group(), "ut-mat ut-detm"); prevOperand = true; continue; }
          if (w === "sys") { out += matrix(group(), "ut-sys"); prevOperand = true; continue; }
          if (FNS.has(w)) { out += `<span class="ut-fn">${w}</span>`; prevOperand = false; continue; }
          const sy = WORDS[w] !== undefined ? WORDS[w] : escH(w), bin = "≤≥≠·×∘→↔∩∪≈÷".includes(sy) && sy.length === 1;
          out += bin ? `\u2009${sy}\u2009` : sy; prevOperand = !bin && sy !== "±"; continue;
        }
        i++;
        if (c === "^") { out += `<sup>${group()}</sup>`; prevOperand = true; continue; }
        if (c === "_") { out += `<sub>${group()}</sub>`; prevOperand = true; continue; }
        if (c === "{") { out += run("}"); i++; prevOperand = true; continue; }
        if (c === " ") continue;
        if ("+-=<>".includes(c) || c === "*") {
          const sym = c === "-" ? "−" : c === "*" ? "·" : c === "<" ? "&lt;" : c === ">" ? "&gt;" : c;
          if (c === "<" && src[i] === "=") { i++; out += " ≤ "; prevOperand = false; continue; }
          if (c === ">" && src[i] === "=") { i++; out += " ≥ "; prevOperand = false; continue; }
          out += prevOperand || c === "=" || c === "<" || c === ">" ? ` ${sym} ` : sym;
          prevOperand = false; continue;
        }
        if (c === ",") { out += ", "; prevOperand = false; continue; }
        if (c === "&") { out += "&amp;"; prevOperand = false; continue; }
        if (c === "(" || c === "[") { out += c; prevOperand = false; continue; }
        if (/[A-Za-z]/.test(c)) {
          const m = src.slice(i - 1).match(/^[A-Za-z]+/)[0];
          if (m.length > 1 && FNS.has(m)) { i += m.length - 1; out += `<span class="ut-fn">${m}</span>\u2009`; prevOperand = false; continue; }
          out += `<i>${c}</i>`; prevOperand = true; continue;
        }
        out += escH(c); prevOperand = /[0-9)\]|!°%πθ.]/.test(c);
      }
      return out;
    }
    function matrix(inner, cls) {
      // rows separated by <br>, cells by &amp;
      const rows = inner.split("<br>").map(r => r.split("&amp;"));
      const cols = Math.max(...rows.map(r => r.length));
      return `<span class="${cls}" style="--cols:${cols}">${rows.map(r => r.map(c => `<span>${c.trim()}</span>`).join("")).join("")}</span>`;
    }
    return run(undefined);
  }
  const fmt = s => String(s).split(/(\$[^$]*\$)/).map(p => p.startsWith("$") && p.endsWith("$") && p.length > 1 ? `<span class="ut-m">${mathHTML(p.slice(1, -1))}</span>` : p).join("");

  /* ================= evaluating typed answers (complex numbers) ================= */
  const C = (re, im = 0) => [re, im];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const div = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const isReal = a => Math.abs(a[1]) < 1e-12;
  function cpow(a, b) {
    if (isReal(b) && Number.isInteger(b[0]) && Math.abs(b[0]) <= 64) {
      let n = Math.abs(b[0]), r = C(1), x = a;
      while (n) { if (n & 1) r = mul(r, x); x = mul(x, x); n >>= 1; }
      return b[0] < 0 ? div(C(1), r) : r;
    }
    if (isReal(a) && isReal(b) && a[0] >= 0) return C(Math.pow(a[0], b[0]));
    if (isReal(a) && isReal(b)) {            // odd roots of negatives, like (−8)^(1/3)
      const q = 1 / b[0];
      if (Number.isInteger(Math.round(q)) && Math.abs(q - Math.round(q)) < 1e-9 && Math.round(q) % 2) return C(-Math.pow(-a[0], b[0]));
    }
    const r = Math.hypot(a[0], a[1]), t = Math.atan2(a[1], a[0]);
    if (r === 0) return C(0);
    const lr = Math.log(r), re = b[0] * lr - b[1] * t, im = b[1] * lr + b[0] * t;
    return [Math.exp(re) * Math.cos(im), Math.exp(re) * Math.sin(im)];
  }
  const csqrt = a => { if (isReal(a)) return a[0] >= 0 ? C(Math.sqrt(a[0])) : C(0, Math.sqrt(-a[0])); return cpow(a, C(0.5)); };
  const real1 = f => a => isReal(a) ? C(f(a[0])) : C(NaN);
  const FUN = { sqrt: csqrt, cbrt: real1(Math.cbrt), ln: real1(x => x > 0 ? Math.log(x) : NaN), log: real1(x => x > 0 ? Math.log10(x) : NaN), sin: real1(Math.sin), cos: real1(Math.cos), tan: real1(Math.tan), abs: a => C(Math.hypot(a[0], a[1])) };
  function tokenize(s) {
    s = String(s).replace(/[−–—]/g, "-").replace(/[×·∙]/g, "*").replace(/÷/g, "/").replace(/\*\*/g, "^")
      .replace(/²/g, "^2").replace(/³/g, "^3").replace(/π/g, " pi ").replace(/√/g, " sqrt ").replace(/∛/g, " cbrt ")
      .replace(/\s+/g, " ").trim();
    const out = []; let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (c === " ") { i++; continue; }
      const m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)/);
      if (m) { out.push({ t: "n", v: parseFloat(m[1]) }); i += m[1].length; continue; }
      const w = s.slice(i).match(/^[A-Za-z]+/);
      if (w) {
        let word = w[0], j = 0;
        // split runs like "2xi" or "xsqrt" into known pieces
        while (j < word.length) {
          const rest = word.slice(j), f = ["sqrt", "cbrt", "ln", "log", "sin", "cos", "tan", "abs", "pi"].find(k => rest.startsWith(k));
          if (f) { out.push(f === "pi" ? { t: "n", v: Math.PI } : { t: "f", v: f }); j += f.length; continue; }
          const ch = rest[0];
          if (ch === "i") out.push({ t: "i" }); else if (ch === "e") out.push({ t: "n", v: Math.E }); else out.push({ t: "v", v: ch });
          j++;
        }
        i += word.length; continue;
      }
      if ("+-*/^()".includes(c)) { out.push({ t: c }); i++; continue; }
      if (c === "[" || c === "{") { out.push({ t: "(" }); i++; continue; }
      if (c === "]" || c === "}") { out.push({ t: ")" }); i++; continue; }
      throw new Error("bad char " + c);
    }
    return out;
  }
  function evaluate(s, vars = {}) {
    const tk = tokenize(s); let p = 0;
    const peek = () => tk[p], eat = t => { if (tk[p] && tk[p].t === t) { p++; return true; } return false; };
    const startsPrimary = x => x && (x.t === "n" || x.t === "v" || x.t === "i" || x.t === "f" || x.t === "(");
    function expr() { let a = term(); for (;;) { if (eat("+")) a = add(a, term()); else if (eat("-")) a = sub(a, term()); else return a; } }
    function term() {
      let a = unary();
      for (;;) {
        if (eat("*")) a = mul(a, unary());
        else if (eat("/")) a = div(a, unary());
        else if (startsPrimary(peek())) a = mul(a, power());
        else return a;
      }
    }
    function unary() { if (eat("-")) return mul(C(-1), unary()); if (eat("+")) return unary(); return power(); }
    function power() { const b = primary(); if (eat("^")) return cpow(b, unary()); return b; }
    function primary() {
      const x = tk[p++];
      if (!x) throw new Error("end");
      if (x.t === "n") return C(x.v);
      if (x.t === "i") return C(0, 1);
      if (x.t === "v") { if (!(x.v in vars)) throw new Error("var " + x.v); return C(vars[x.v]); }
      if (x.t === "f") { const arg = peek() && peek().t === "(" ? primary() : power(); return FUN[x.v](arg); }
      if (x.t === "(") { const a = expr(); if (!eat(")")) throw new Error("paren"); return a; }
      throw new Error("unexpected " + x.t);
    }
    const r = expr(); if (p !== tk.length) throw new Error("trailing");
    return r;
  }
  const close = (a, b, tol) => {
    const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    return tol ? d <= tol + 1e-12 : d <= 1e-6 * Math.max(1, Math.hypot(b[0], b[1]));
  };
  const SAMPLES = [-2.31, -1.17, -0.43, 0.37, 0.91, 1.63, 2.57, 3.19, 4.41];
  // does the typed text match the answer? answers may use the variable v
  function same(input, ans, q) {
    const v = q.v || "x", usesVar = new RegExp(`(^|[^a-z])${v}([^a-z]|$)`).test(ans.replace(/sqrt|cbrt|pi|log|ln|sin|cos|tan|abs/g, " "));
    try {
      if (!usesVar) return close(evaluate(input), evaluate(String(ans)), q.tol);
      let n = 0;
      for (const x of SAMPLES) {
        const want = evaluate(String(ans), { [v]: x });
        if (!Number.isFinite(want[0]) || !Number.isFinite(want[1])) continue;
        const got = evaluate(input, { [v]: x });
        if (!close(got, want, q.tol)) return false;
        n++;
      }
      return n >= 3;
    } catch (e) { return false; }
  }
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  // form rules, checked only once the value is right
  function formProblem(input, form) {
    const s = input.replace(/[−–]/g, "-").replace(/\s+/g, "");
    if (form === "expanded" && /\(/.test(s.replace(/(sqrt|√)\(/g, ""))) return "Right value, but multiply it out and combine like terms.";
    if (form === "factored" && !/\(/.test(s)) return "Right value, but write it in factored form.";
    if (form === "cplx") {
      const t = s.replace(/√|sqrt/g, "r").replace(/[*·×]/g, "");
      if (/r\(?-/.test(t)) return "Right value, but take the i out of the square root.";
      const N = "(?:\\d+(?:\\.\\d+)?(?:/\\d+)?|r\\(?\\d+\\)?|\\d+r\\(?\\d+\\)?)";
      const re = new RegExp(`^(?:[+-]?${N})?(?:[+-]?(?:${N})?i(?:${N})?)?$`);
      const re2 = new RegExp(`^[+-]?(?:${N})?i(?:${N})?[+-]${N}$`);
      if (!t || !(re.test(t) || re2.test(t))) return "Right value, but write it in the form a + bi.";
    }
    if (form === "simp" || form === "expanded" || form === "cplx") {
      for (const m of s.matchAll(/(?:sqrt|√)\(?(\d+)/g)) { const n = +m[1]; for (let k = 2; k * k <= n; k++) if (n % (k * k) === 0) return "Right value, but simplify the radical."; }
      for (const m of s.matchAll(/(?:^|[^\d.^])(\d+)\/(\d+)(?![\d.])/g)) if (gcd(+m[1], +m[2]) > 1) return "Right value, but reduce the fraction.";
      if (/\/\(?(?:\d*)(?:sqrt|√)/.test(s)) return "Right value, but rationalize the denominator.";
      if (/[A-Za-z0-9)]\^\(?-|\^\(?\d+\/\d+/.test(s) && form === "simp") return "Right value, but write it without negative or fractional exponents.";
    }
    return null;
  }

  /* ================= styles ================= */
  const css = document.createElement("style");
  css.textContent = `
.ut { display: grid; gap: 14px; --ut-ok: #2f7a4a; --ut-bad: #a8382a; }
:root[data-theme="dark"] .ut { --ut-ok: #5fd49a; --ut-bad: #ff8a7e; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) .ut { --ut-ok: #5fd49a; --ut-bad: #ff8a7e; } }
.ut-intro { margin: 0; color: var(--muted); }
.ut-tip { margin: 0; font-size: 0.85rem; color: var(--muted); background: var(--sheet); border: 1px dashed var(--rule); border-radius: 8px; padding: 8px 12px; }
.ut-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; counter-reset: utq; }
.ut-q { counter-increment: utq; background: var(--sheet); border: 1px solid var(--rule); border-left: 4px solid var(--rule); border-radius: 10px; padding: 14px 16px 14px 52px; position: relative; display: grid; gap: 10px; }
.ut-q::before { content: counter(utq); position: absolute; left: 14px; top: 13px; width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; font: 600 0.82rem var(--f-ui); background: var(--paper); border: 1px solid var(--rule); color: var(--muted); }
.ut-q.is-ok { border-left-color: var(--ut-ok); }
.ut-q.is-no { border-left-color: var(--ut-bad); }
.ut-q.is-ok::before { content: "✓"; background: var(--ut-ok); border-color: var(--ut-ok); color: var(--sheet); }
.ut-q.is-no::before { content: "✗"; background: var(--ut-bad); border-color: var(--ut-bad); color: var(--sheet); }
.ut-p { margin: 0; font-size: 1.02rem; line-height: 1.6; }
.ut-m { font-family: var(--f-math); font-size: 1.08em; white-space: nowrap; }
.ut-m i { font-style: italic; }
.ut-fn { font-style: normal; }
.ut-tx { font-family: var(--f-ui); font-size: 0.92em; white-space: normal; }
.ut-fr { display: inline-flex; flex-direction: column; vertical-align: middle; text-align: center; font-size: 0.92em; margin: 0 2px; }
.ut-fr > span { padding: 0 3px; line-height: 1.25; }
.ut-fr > span:first-child { border-bottom: 1px solid currentColor; }
.ut-rad { white-space: nowrap; }
.ut-rin { border-top: 1px solid currentColor; padding: 0 2px; margin-left: 1px; }
.ut-idx { font-size: 0.6em; margin-right: -3px; }
.ut-ol { text-decoration: overline; }
.ut-mat, .ut-sys { display: inline-grid; grid-template-columns: repeat(var(--cols), auto); gap: 2px 14px; vertical-align: middle; padding: 2px 8px; margin: 2px 4px; text-align: center; }
.ut-mat { border-left: 1.5px solid currentColor; border-right: 1.5px solid currentColor; border-radius: 6px; }
.ut-detm { border-radius: 0; }
.ut-sys { text-align: left; gap: 2px 12px; border-left: 1.5px solid currentColor; border-radius: 10px 0 0 10px; padding-left: 10px; }
.ut-ans { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-family: var(--f-math); font-size: 1.05rem; }
.ut-ans .si { width: auto; min-width: 4.5em; }
.ut-ans .si:disabled, .ut-ans .si[readonly] { opacity: 0.85; }
.ut-mc { display: grid; gap: 6px; }
.ut-mc label { display: flex; gap: 10px; align-items: center; padding: 8px 12px; border: 1px solid var(--rule); border-radius: 8px; cursor: pointer; background: var(--paper); line-height: 1.5; }
.ut-mc label:has(input:checked) { border-color: var(--pen); box-shadow: 0 0 0 2px var(--pen-soft); }
.ut-mc input { accent-color: var(--pen); margin: 0; flex: none; }
.ut-fb { margin: 0; font-size: 0.92rem; padding: 8px 12px; border-radius: 7px; }
.ut-fb.ok { background: rgba(47, 122, 74, 0.12); }
.ut-fb.no { background: rgba(168, 56, 42, 0.1); }
.ut-fb a { color: var(--pen); font-weight: 600; }
.ut-foot { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px; position: sticky; bottom: 0; background: var(--paper); padding: 10px 0; border-top: 1px solid var(--rule); }
.ut-prog { color: var(--muted); font: 500 0.88rem var(--f-ui); margin-right: auto; }
.ut-warn { flex-basis: 100%; margin: 0; font-size: 0.88rem; color: var(--ut-bad); }
.ut-res { background: var(--sheet); border: 1px solid var(--pen); border-radius: 12px; padding: 16px 18px; display: grid; gap: 8px; box-shadow: 0 0 0 3px var(--pen-soft); }
.ut-res h3 { margin: 0; font-family: var(--f-math); font-size: 1.5rem; }
.ut-res p { margin: 0; }
.ut-res .ut-row { display: flex; flex-wrap: wrap; gap: 8px; }
.ut-score { display: none; }
@media (max-width: 520px) { .ut-q { padding-left: 44px; } .ut-q::before { left: 10px; } }
`;
  document.head.append(css);

  /* ================= building a test ================= */
  const DATA = window.UNIT_TESTS || {};
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

  document.querySelectorAll(".ut[data-test]").forEach(host => {
    const T = DATA[host.dataset.test];
    if (!T) return;
    const KEY = "ut:" + host.dataset.test, N = T.qs.length;
    const saved = store.get(KEY) || {};
    let state = saved.state || "open";          // open | marked | retry
    const marks = saved.marks || [];            // per question: true / false / undefined
    let best = saved.best || 0;
    const secTitle = id => {
      if (!id) return null;
      const [page, hash] = id.includes("#") ? id.split("#") : ["", id];
      if (page) return { href: id, text: T.pages && T.pages[id] || "the lesson" };
      const h = document.getElementById(hash); return { href: "#" + hash, text: h ? h.textContent.trim() : "the lesson" };
    };

    host.innerHTML = `<p class="ut-intro">${N} questions on the whole unit. Answer them all, then press <b>Submit test</b>. You'll see your score and a link back to the lesson for each question you miss. Answers aren't shown, so you can fix the ones you missed and submit again.</p>`
      + `<p class="ut-tip">${T.tip || "Type fractions as 3/4, square roots as sqrt(2) or √2, and powers with ^, like x^2."}</p>`
      + `<ol class="ut-list"></ol><div class="ut-res" hidden></div>`
      + `<div class="ut-foot"><span class="ut-prog" aria-live="polite"></span><button type="button" class="btn primary ut-submit">Submit test</button><p class="ut-warn" hidden></p></div><span class="ut-score"></span>`;
    const list = host.querySelector(".ut-list"), res = host.querySelector(".ut-res"), prog = host.querySelector(".ut-prog"), sub = host.querySelector(".ut-submit"), warn = host.querySelector(".ut-warn"), scoreEl = host.querySelector(".ut-score");
    const draft = saved.ans || {};

    const items = T.qs.map((q, qi) => {
      const li = document.createElement("li"); li.className = "ut-q";
      let ans = "";
      if (q.c) {
        ans = `<div class="ut-mc" role="radiogroup" aria-label="Question ${qi + 1} choices">${q.c.map((c, ci) => `<label><input type="radio" name="${KEY}-${qi}" value="${ci}"><span>${fmt(c)}</span></label>`).join("")}</div>`;
      } else {
        const t = q.t || "[]";
        let bi = 0;
        ans = `<div class="ut-ans">${fmt(t).replace(/\[(\d*)\]/g, (m, w) => `<input class="si" data-b="${bi++}" aria-label="Question ${qi + 1} answer${q.a.length > 1 ? " " + bi : ""}" autocomplete="off" autocapitalize="off" spellcheck="false" style="width:${(+w || 5) + 1}em">`)}</div>`;
      }
      li.innerHTML = `<p class="ut-p">${fmt(q.q)}</p>${ans}<p class="ut-fb" hidden></p>`;
      list.append(li);
      const ins = [...li.querySelectorAll("input")];
      const d = draft[qi];
      if (d !== undefined) { if (q.c) { const r = ins[+d]; if (r) r.checked = true; } else ins.forEach((x, k) => { x.value = d[k] || ""; }); }
      ins.forEach(x => x.addEventListener(q.c ? "change" : "input", () => { save(); progress(); }));
      return { q, li, ins, fb: li.querySelector(".ut-fb") };
    });

    const value = it => it.q.c ? (it.ins.find(x => x.checked) || {}).value : it.ins.map(x => x.value.trim());
    const answered = it => it.q.c ? value(it) !== undefined : value(it).every(v => v !== "");
    function save() {
      const ans = {}; items.forEach((it, qi) => { const v = value(it); if (v !== undefined) ans[qi] = v; });
      store.set(KEY, { state, marks, best, ans });
    }
    function progress() {
      const n = items.filter(answered).length;
      prog.textContent = state === "marked" ? `Score: ${marks.filter(Boolean).length} of ${N}` : `Answered ${n} of ${N}`;
      if (n === N || state !== "open") warn.hidden = true;
      sub.textContent = "Submit test"; sub.dataset.sure = "";
    }
    // grade one question: returns [ok, message]
    function grade(it) {
      const q = it.q;
      if (!answered(it)) return [false, "No answer yet."];
      if (q.c) return [+value(it) === q.a, null];
      const vals = value(it).map(v => v.replace(/^\s*[a-zA-Z]\s*=\s*/, ""));
      const answers = q.a.map(String);
      let ok;
      if (q.set) {
        const left = [...answers]; ok = vals.every(v => { const k = left.findIndex(a => same(v, a, q)); if (k < 0) return false; left.splice(k, 1); return true; });
      } else ok = vals.every((v, k) => same(v, answers[k], q));
      if (!ok) return [false, null];
      if (q.form) for (const v of vals) { const f = formProblem(v, q.form); if (f) return [false, f]; }
      const PLAIN = /^[+-]?(\d+\.?\d*|\.\d+)(\/[+-]?\d+)?$/;
      if (!q.form) for (let k = 0; k < vals.length; k++) if (PLAIN.test(answers[k]) && !PLAIN.test(vals[k].replace(/[−–]/g, "-").replace(/\s+/g, ""))) return [false, "Right value, but finish the arithmetic and give a single number."];
      return [true, null];
    }
    function lock(it, on) { it.ins.forEach(x => { if (it.q.c) x.disabled = on; else x.readOnly = on; }); }
    function showMark(it, qi) {
      const m = marks[qi];
      it.li.classList.toggle("is-ok", m === true); it.li.classList.toggle("is-no", m === false);
      if (m === true) { it.fb.hidden = true; return; }
      if (m === false) {
        const [, msg] = grade(it), r = secTitle(it.q.r);
        it.fb.className = "ut-fb no"; it.fb.hidden = false;
        it.fb.innerHTML = (msg ? msg + " " : "Not quite. ") + (it.q.h ? fmt(it.q.h) + " " : "") + (r ? `Review: <a href="${r.href}">${r.text}</a>` : "");
        return;
      }
      it.fb.hidden = true;
    }
    function render() {
      items.forEach((it, qi) => {
        showMark(it, qi);
        lock(it, state === "marked" || (state === "retry" && marks[qi] === true));
      });
      const right = marks.filter(Boolean).length;
      if (state === "marked") {
        const pct = Math.round(100 * right / N), miss = N - right;
        res.hidden = false;
        res.innerHTML = `<h3>${right} of ${N} <span style="font-size:0.7em;color:var(--muted)">(${pct}%)</span></h3>`
          + `<p>${miss === 0 ? "Every question right. Nice work." : pct >= 80 ? `Strong work. ${miss === 1 ? "One question needs" : miss + " questions need"} another look.` : `${miss} questions need another look. Use the Review links to go back over those sections, then try them again.`}</p>`
          + `<div class="ut-row">${miss ? '<button type="button" class="btn primary ut-retry">Try the missed questions again</button>' : ""}<button type="button" class="btn ut-reset">Start over</button></div>`;
        sub.hidden = true;
        res.querySelector(".ut-retry") && res.querySelector(".ut-retry").addEventListener("click", () => { state = "retry"; save(); render(); const f = items.find((it, qi) => !marks[qi]); if (f) { f.li.scrollIntoView({ block: "center" }); (f.ins[0] || {}).focus && f.ins[0].focus({ preventScroll: true }); } });
        res.querySelector(".ut-reset").addEventListener("click", reset);
      } else {
        res.hidden = true; sub.hidden = false;
      }
      scoreEl.textContent = best ? `Best: ${best} of ${N}` : "";
      progress();
    }
    function reset() {
      state = "open"; marks.length = 0;
      items.forEach(it => { it.ins.forEach(x => { if (it.q.c) x.checked = false; else x.value = ""; }); });
      save(); render(); host.scrollIntoView({ block: "start" });
    }
    sub.addEventListener("click", () => {
      const blank = items.filter((it, qi) => !(state === "retry" && marks[qi]) && !answered(it)).length;
      if (blank && sub.dataset.sure !== "1") {
        warn.hidden = false; warn.textContent = `${blank === 1 ? "1 question is" : blank + " questions are"} still blank. Blank questions count as wrong.`;
        sub.textContent = "Submit anyway"; sub.dataset.sure = "1"; return;
      }
      items.forEach((it, qi) => { if (!(state === "retry" && marks[qi])) marks[qi] = grade(it)[0]; });
      state = "marked";
      best = Math.max(best, marks.filter(Boolean).length);
      save(); render();
      res.scrollIntoView({ block: "start", behavior: "smooth" });
    });
    items.forEach(it => it.ins.forEach(x => x.addEventListener("keydown", e => { if (e.key === "Enter" && !it.q.c) { const all = items.flatMap(t => t.ins.filter(z => !t.q.c && !z.readOnly)), k = all.indexOf(x); if (all[k + 1]) all[k + 1].focus(); } })));
    render();
  });

  window.__ut = { evaluate, same: (a, b, q = {}) => same(a, String(b), q), formProblem, fmt };
})();
