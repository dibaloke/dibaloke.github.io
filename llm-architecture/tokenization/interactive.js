export function initializeInteractive(slide) {
  const NS = "http://www.w3.org/2000/svg";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const fmt = n => Number(Number(n).toPrecision(3)).toLocaleString("en-US");
  const TONE = {b: ["#426da9", "#2f4f7f", "#edf3fc", "#9fb6d6"], p: ["#8565ac", "#6a4a96", "#f3eef9", "#c2b2d5"], t: ["#348b88", "#287a78", "#ecf7f5", "#a9d3cf"],
                r: ["#a8532f", "#a8532f", "#fbe9df", "#e0b8a4"], n: ["#718198", "#718198", "#f4f7fb", "#d6deea"], a: ["#b98343", "#8f6126", "#fbf3e9", "#dcc1a1"]};
  const el = (name, attrs, text) => {
    const node = document.createElementNS(NS, name);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    if (text != null) node.textContent = text;
    return node;
  };
  const phaseOf = fig => Number(fig.dataset.ddpPhase || 1);
  function followSteps(fig, fn) {
    new MutationObserver(() => fn(phaseOf(fig), true)).observe(fig, {attributes: true, attributeFilter: ["data-ddp-phase"]});
    fig.querySelector(".ddp-replay").addEventListener("click", () => fn(phaseOf(fig), true));
  }
  function goToStep(fig, target) {
    const button = document.getElementById(target > phaseOf(fig) ? "next" : "previous");
    for (let i = Math.abs(target - phaseOf(fig)); i > 0; i--) button.click();
  }
  /* A toy tokenizer for the three levels. The word vocabulary holds base forms only, so a plural or a
 new word is unknown at word level; the subword vocabulary is those words plus frequent pieces and
 every single character, split WordPiece-style by longest match. */
  const WORDS = new Set(("the a an of and to in is are was were be been it its this that these those for on with as at by from or not but if then so " +
"we you he she they i me my your our their his her them us what which who when where why how all any some no yes one two three " +
"new old good bad big small long short high low very more most less many much can could will would should may might must " +
"do does did have has had make made use see say said get go come know think take give find work call try ask need feel become leave put mean keep let " +
"begin seem help talk turn start show hear play run move like live believe hold bring happen write read learn change follow stop create speak build " +
"model data text word token language sentence machine computer network system number time year day people way thing man woman child world life hand " +
"part place case point group problem fact cat dog house mat sky blue weather nice love hello transformer powerful power deep large context window size " +
"vocabulary example simple here there now also just only about into over after before between each every both few other such than too own same up down " +
"out off again once sat sit movie amazing pizza sunny today python question answer paris france capital nlp").split(" "));
  const PIECES = new Set(("s es ed ing er est ly tion ation ization ize al ial ment ness able ible ful less ous ious ive ity ology ic ical ist ism ian ish " +
"hood ship ward wise nip un re pre dis mis inter trans sub super anti non co de ex im en em pro con com micro macro multi bio geo tele auto hyper semi post " +
"path form nation hippo pot amus embed atten layer train neur graph gram scope meter phone port struct ject dict vert press tract spect script mit miss " +
"cept duct fer tain vent vis log morph tech soft hard ware net web app code base line land side found comput genom modal establish arian believ tok " +
"ch sh th ph qu ck st nd nt ng tr pr br cr dr fr gr pl bl cl fl gl sl sp sc sk sm sn sw tw ion ant ent ance ence ary ory ure age ate ify").split(" "));
  const isAN = c => /[A-Za-z0-9]/.test(c);
  const splitWords = text => text.trim().split(/\s+/).filter(Boolean);
  const tokChars = text => [...text.trim().replace(/\s+/g, " ")].map(c => ({t: c === " " ? "␣" : c, sp: c === " "}));
  const tokWords = text => splitWords(text).map(w => {
const core = w.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, "").toLowerCase();
return {t: w, unk: core !== "" && !WORDS.has(core)};
  });
  function pieces(word) {
const out = [], low = word.toLowerCase();
let i = 0;
while (i < word.length) {
  if (!isAN(word[i])) { out.push(word[i]); i++; continue; }
  let j = i;
  while (j < word.length && isAN(word[j])) j++;
  let k = i;
  while (k < j) {
    let e = j;
    while (e > k + 1 && !(WORDS.has(low.slice(k, e)) || PIECES.has(low.slice(k, e)))) e--;
    out.push(word.slice(k, e));
    k = e;
  }
  i = j;
}
return out;
  }
  const tokSub = text => splitWords(text).map(pieces);

  /* Chips drawn by script: lay them out in an area with wrapping, trying smaller sizes until they fit. */
  function fit(items, area, size) {
    const h = Math.round(size * 2), cap = items.some(i => i.sub) ? size * .95 + 4 : 0, pitch = h + cap + 9;
    let x = area.x, y = area.y;
    const out = [];
    for (const it of items) {
      const w = it.fixed ? size * 1.5 : Math.max(h * .8, [...it.t].length * size * .6 + size, it.sub ? it.sub.length * Math.max(9, size * .66) * .62 + 6 : 0);
      if (x + w > area.x + area.w && x > area.x) { x = area.x; y += pitch; }
      out.push({...it, x, y, w, h, size});
      x += w + it.gap;
    }
    const used = y + h + cap - area.y;
    if (used > area.h) return null;
    const shift = Math.min(area.drop == null ? 26 : area.drop, (area.h - used) / 2);
    out.forEach(c => { c.y += shift; });
    return out;
  }
  function fitAny(items, area) {
    for (const size of area.sizes || [26, 23, 20, 18, 16, 14, 12.5, 11, 9.5]) {
      const placed = fit(items, area, size);
      if (placed) return placed;
    }
    return [];
  }
  function paint(host, placed, animate) {
    host.replaceChildren();
    placed.forEach((c, i) => {
      const [main, dark, light, edge] = TONE[c.tone];
      const g = el("g", c.link ? {"data-link": c.link} : {});
      g.append(el("rect", {x: c.x, y: c.y, width: c.w, height: c.h, rx: Math.min(9, c.h / 3.6), fill: light, stroke: edge, "stroke-width": 1.4}));
      g.append(el("text", {x: c.x + c.w / 2, y: c.y + c.h / 2 + c.size * .35, class: "ddp-mono", "text-anchor": "middle", "xml:space": "preserve",
                           style: "font-size:" + c.size + "px;font-weight:600;fill:" + dark}, c.t));
      if (c.sub) g.append(el("text", {x: c.x + c.w / 2, y: c.y + c.h + c.size * .8, class: c.subMono ? "ddp-mono" : "ddp-small", "text-anchor": "middle",
                                      style: "font-size:" + Math.max(9, c.size * .66) + "px;fill:" + (c.subFill || "#a8532f")}, c.sub));
      host.append(g);
      if (animate && !reduced.matches) g.animate([{opacity: 0, transform: "translateY(9px)"}, {opacity: 1, transform: "translateY(0)"}],
        {duration: 340, delay: Math.min(i * 16, 520), easing: "cubic-bezier(.22,.65,.28,1)", fill: "backwards"});
    });
  }
  /* A text box inside a figure: redraw on typing, leave the box on Enter or Esc, fill it from the example chips. */
  function wire(svg, input, render) {
    const marks = () => svg.querySelectorAll(".tkv-preset").forEach(p => p.classList.toggle("is-on", p.dataset.text === input.value));
    input.addEventListener("input", () => { render(false); marks(); });
    input.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === "Escape") input.blur(); });
    svg.querySelectorAll(".tkv-preset").forEach(p => p.addEventListener("click", () => { input.value = p.dataset.text; render(true); marks(); }));
    marks();
  }


  /* ---------- tk-levels: one sentence at three levels ---------- */
  (() => {
    const fig = slide.querySelector('[data-ddp-scene="tk-levels"]');
    if (!fig) return;
    const svg = fig.querySelector("svg.ddp-scene"), input = svg.querySelector("#tkv-input"), host = svg.querySelector("#tkv-tokens");
    const get = id => svg.querySelector("#" + id);
    const LEVEL = [null, {tone: "b", title: "Character level", head: "one token per character"}, {tone: "p", title: "Word level", head: "one token per word"},
                   {tone: "t", title: "Subword level", head: "frequent pieces, longest match first"}];
    const AREA = {x: 66, y: 214, w: 868, h: 166};
    let level = 1;

    function build() {
      const text = input.value;
      const chars = tokChars(text), words = tokWords(text), subs = tokSub(text);
      const counts = [0, chars.length, words.length, subs.flat().length], unknown = words.filter(w => w.unk).length;
      let items;
      if (level === 1) items = chars.map(c => ({t: c.t, tone: c.sp ? "n" : "b", gap: 4, fixed: true}));
      else if (level === 2) items = words.map(w => ({t: w.unk ? "<UNK>" : w.t, tone: w.unk ? "r" : "p", gap: 10, sub: w.unk ? w.t : ""}));
      else items = subs.flatMap(ps => ps.map((p, i) => ({t: p, tone: "t", gap: i === ps.length - 1 ? 14 : 3})));
      const placed = fitAny(items, AREA);
      return {placed, counts, unknown};
    }

    function render(animate) {
      const {placed, counts, unknown} = build();
      paint(host, placed, animate);
      if (!placed.length) host.append(el("text", {x: 500, y: 300, class: "ddp-small", "text-anchor": "middle", style: "font-size:17px"},
        input.value.trim() ? "too long to draw: shorten the text" : "type a sentence in the box above"));
      const info = LEVEL[level], n = counts[level];
      get("tkv-title").textContent = info.title;
      get("tkv-level").textContent = info.head;
      const count = get("tkv-count");
      count.textContent = n + (n === 1 ? " token" : " tokens");
      count.style.fill = TONE[info.tone][1];
      const most = Math.max(counts[1], 1);
      for (let k = 1; k <= 3; k++) {
        get("tkv-bar-" + k).style.transform = "scaleX(" + Math.max(counts[k] / most, counts[k] ? .012 : 0) + ")";
        get("tkv-n-" + k).textContent = counts[k];
        const u = get("tkv-u-" + k), value = k === 2 ? unknown : 0;
        u.textContent = value;
        u.style.fill = value ? "#a8532f" : "#287a78";
      }
      svg.querySelectorAll(".tkv-row").forEach(row => row.classList.toggle("is-on", Number(row.dataset.level) === level));
    }

    wire(svg, input, render);
    svg.querySelectorAll(".tkv-row").forEach(row => row.addEventListener("click", () => goToStep(fig, Number(row.dataset.level))));
    followSteps(fig, phase => { level = Math.min(3, Math.max(1, phase)); render(true); });
    level = Math.min(3, phaseOf(fig));
    render(false);
  })();

  /* ---------- tk-lab: vocabulary size against context and model size ---------- */
  (() => {
    const fig = slide.querySelector('[data-ddp-scene="tk-lab"]');
    if (!fig) return;
    const svg = fig.querySelector("svg.ddp-scene"), get = id => svg.querySelector("#" + id);
    const M = {"x0":110,"x1":890,"y0":104,"y1":284,"ty":330,"tmax":6,"ts":[5.7,5.6518,5.6031,5.5541,5.5047,5.455,5.405,5.3547,5.3041,5.2533,5.2023,5.1511,5.0998,5.0483,4.9967,4.9451,4.8934,4.8417,4.7901,4.7384,4.6868,4.6353,4.584,4.5327,4.4816,4.4308,4.3801,4.3297,4.2796,4.2297,4.1802,4.1311,4.0823,4.034,3.986,3.9386,3.8916,3.8451,3.7992,3.7539,3.7091,3.665,3.6215,3.5787,3.5365,3.4951,3.4545,3.4146,3.3756,3.3374,3.3,3.2631,3.2262,3.1893,3.1525,3.1158,3.0792,3.0427,3.0063,2.97,2.9339,2.8979,2.8622,2.8266,2.7913,2.7562,2.7213,2.6867,2.6524,2.6184,2.5847,2.5513,2.5183,2.4857,2.4534,2.4215,2.39,2.359,2.3284,2.2983,2.2686,2.2394,2.2108,2.1826,2.155,2.128,2.1015,2.0756,2.0503,2.0257,2.0017,1.9783,1.9556,1.9336,1.9123,1.8917,1.8718,1.8527,1.8343,1.8168,1.8,1.7839,1.7683,1.7531,1.7384,1.7241,1.7103,1.6968,1.6837,1.6709,1.6585,1.6464,1.6347,1.6231,1.6119,1.6009,1.5901,1.5795,1.5691,1.5589,1.5488,1.5389,1.529,1.5193,1.5096,1.5,1.4905,1.481,1.4717,1.4625,1.4534,1.4444,1.4355,1.4268,1.4182,1.4097,1.4013,1.3931,1.385,1.3771,1.3693,1.3617,1.3542,1.3469,1.3397,1.3326,1.3258,1.3191,1.3126,1.3062,1.3,1.294,1.2882,1.2826,1.2772,1.2719,1.2668,1.2617,1.2568,1.252,1.2472,1.2425,1.2379,1.2332,1.2286,1.224,1.2193,1.2146,1.2098,1.2049,1.2,1.195,1.19,1.185,1.18,1.175,1.17,1.165,1.16,1.155,1.15,1.145,1.14,1.135,1.13,1.125,1.12,1.115,1.11,1.105,1.1,1.095,1.09,1.085,1.08,1.075,1.07,1.065,1.06,1.055,1.05]};
    const state = {l: 5, win: 128000, d: 4096};
    let raf = 0;
    const xOf = l => M.x0 + (M.x1 - M.x0) * (l - 2) / 4;
    const tpw = l => { const p = (l - 2) / 4 * (M.ts.length - 1), i = Math.min(M.ts.length - 2, Math.floor(p)); return M.ts[i] + (M.ts[i + 1] - M.ts[i]) * (p - i); };
    const round = n => (n >= 10000 ? Math.round(n / 1000) * 1000 : Math.round(n / 100) * 100).toLocaleString("en-US");   // as on the previous slide: 98,000 words
    const big = p => p >= 1e9 ? Number((p / 1e9).toPrecision(2)) + " B" : p >= 1e6 ? Number((p / 1e6).toPrecision(2)) + " M" : Number((p / 1e3).toPrecision(2)) + " K";

    function render() {
      const l = state.l, x = xOf(l), t = tpw(l), v = Math.pow(10, l), words = state.win / t;
      get("tkl-knob").setAttribute("transform", "translate(" + x.toFixed(1) + " " + M.ty + ")");
      get("tkl-vline").setAttribute("x1", x); get("tkl-vline").setAttribute("x2", x);
      get("tkl-dot-t").setAttribute("cx", x); get("tkl-dot-t").setAttribute("cy", M.y1 - (M.y1 - M.y0) * t / M.tmax);
      get("tkl-dot-p").setAttribute("cx", x); get("tkl-dot-p").setAttribute("cy", M.y1 - (M.y1 - M.y0) * Math.pow(10, l - 6));
      get("tkl-v").textContent = fmt(v);
      get("tkl-regime").textContent = l < 2.7 ? "single characters" : l < 4.2 ? "a small subword vocabulary" : l <= 5.45 ? "typical for an LLM" : "towards whole words";
      get("tkl-t").textContent = t.toFixed(2);
      get("tkl-w").textContent = round(words);
      get("tkl-wsub").textContent = "in " + state.win.toLocaleString("en-US") + " tokens";
      get("tkl-p").textContent = big(v * state.d);
      get("tkl-wintext").textContent = state.win.toLocaleString("en-US") + " tokens hold about " + round(words) + " words";
      get("tkl-winfill").style.transform = "scaleX(" + (1 / t).toFixed(4) + ")";
      get("tkl-r2").textContent = big(1e6 * state.d);
      get("tkl-r1").textContent = big(5e5 * state.d);
      svg.querySelectorAll("[data-win]").forEach(o => o.classList.toggle("is-on", Number(o.dataset.win) === state.win));
      svg.querySelectorAll("[data-d]").forEach(o => o.classList.toggle("is-on", Number(o.dataset.d) === state.d));
      svg.querySelectorAll(".tkl-preset").forEach(o => o.classList.toggle("is-on", Math.abs(Number(o.dataset.l) - l) < .004));
    }
    function stop() { cancelAnimationFrame(raf); raf = 0; }
    function glide(to, ms, from) {
      stop();
      if (from != null) state.l = from;
      if (reduced.matches || !ms) { state.l = to; render(); return; }
      const a = state.l, t0 = performance.now();
      const tick = now => {
        const k = Math.min(1, (now - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        state.l = a + (to - a) * e;
        render();
        raf = k < 1 ? requestAnimationFrame(tick) : 0;
      };
      raf = requestAnimationFrame(tick);
    }
    const hit = get("tkl-hit");
    const pick = event => {
      const p = svg.createSVGPoint(); p.x = event.clientX; p.y = event.clientY;
      const q = p.matrixTransform(svg.getScreenCTM().inverse());
      state.l = Math.min(6, Math.max(2, 2 + 4 * (q.x - M.x0) / (M.x1 - M.x0)));
      render();
    };
    hit.addEventListener("pointerdown", event => { stop(); hit.setPointerCapture(event.pointerId); svg.classList.add("is-dragging"); pick(event); event.preventDefault(); });
    hit.addEventListener("pointermove", event => { if (hit.hasPointerCapture(event.pointerId)) pick(event); });
    const release = event => { svg.classList.remove("is-dragging"); if (hit.hasPointerCapture(event.pointerId)) hit.releasePointerCapture(event.pointerId); };
    hit.addEventListener("pointerup", release);
    hit.addEventListener("pointercancel", release);
    svg.querySelectorAll(".tkl-preset").forEach(o => o.addEventListener("click", () => glide(Number(o.dataset.l), 650)));
    svg.querySelectorAll("[data-win]").forEach(o => o.addEventListener("click", () => { state.win = Number(o.dataset.win); render(); }));
    svg.querySelectorAll("[data-d]").forEach(o => o.addEventListener("click", () => { state.d = Number(o.dataset.d); render(); }));
    // Each step points at one side of the trade-off and plays a short sweep; the handle stays free afterwards.
    function onStep(phase) {
      svg.dataset.focus = String(phase);
      if (fig.closest(".slide").hidden) { stop(); return; }
      if (phase === 1) glide(2, 1900, 5);
      else if (phase === 2) glide(6, 1900);
      else glide(5, 1000);
    }
    followSteps(fig, onStep);
    svg.dataset.focus = String(phaseOf(fig));
    render();
    if (!fig.closest(".slide").hidden) setTimeout(() => onStep(phaseOf(fig)), 350);   // opened directly on this slide
  })();

  /* ---------- tk-regex, step 3: the cl100k_base pattern on any text ---------- */
  (() => {
    const fig = slide.querySelector('[data-ddp-scene="tk-regex"]');
    const input = fig && fig.querySelector("#tkr-input");
    if (!input) return;
    const svg = fig.querySelector("svg.ddp-scene"), host = svg.querySelector("#tkr-chips");
    // the seven alternatives of the pattern, in order; (?i:...) is written out as character classes
    const RX = /(?<c>'[sS]|'[tT]|'[rR][eE]|'[vV][eE]|'[mM]|'[lL][lL]|'[dD])|(?<w>[^\r\n\p{L}\p{N}]?\p{L}+)|(?<n>\p{N}{1,3})|(?<p> ?[^\s\p{L}\p{N}]+[\r\n]*)|(?<l>\s*[\r\n]+)|(?<t>\s+(?!\S))|(?<s>\s+)/gu;
    const RULE = {c: ["t", 1], w: ["b", 2], n: ["a", 3], p: ["p", 4], l: ["n", 5], t: ["n", 6], s: ["n", 7]};
    const AREA = {x: 66, y: 210, w: 868, h: 150};
    const show = text => text.replace(/ /g, "\u2423").replace(/\n/g, "\\n").replace(/\t/g, "\\t");
    function render(animate) {
      const items = [], counts = [0, 0, 0, 0, 0, 0, 0, 0];
      for (const m of input.value.matchAll(RX)) {
        const [tone, n] = RULE[Object.keys(RULE).find(k => m.groups[k] !== undefined)];
        counts[n]++;
        items.push({t: show(m[0]), tone, gap: 8, link: "rule" + n});
      }
      paint(host, fitAny(items, AREA), animate);
      svg.querySelector("#tkr-count").textContent = items.length + (items.length === 1 ? " chunk" : " chunks");
      for (let n = 1; n <= 7; n++) {
        svg.querySelector("#tkr-n-" + n).textContent = counts[n];
        svg.querySelector("#tkr-rule-" + n).style.opacity = counts[n] ? 1 : .42;
      }
    }
    wire(svg, input, render);
    followSteps(fig, phase => { if (phase === 3) render(true); });
    render(false);
  })();

  /* ---------- tk-normalize, step 3: the four Unicode normalization forms on any text ---------- */
  (() => {
    const fig = slide.querySelector('[data-ddp-scene="tk-normalize"]');
    const input = fig && fig.querySelector("#tku-input");
    if (!input) return;
    const svg = fig.querySelector("svg.ddp-scene"), get = id => svg.querySelector("#" + id);
    const points = text => [...text].map(c => "U+" + c.codePointAt(0).toString(16).toUpperCase().padStart(4, "0"));
    const plural = n => n + (n === 1 ? " code point" : " code points");
    function render() {
      const value = input.value;
      get("tku-in").textContent = plural([...value].length);
      ["NFD", "NFC", "NFKD", "NFKC"].forEach((form, k) => {
        const out = value.normalize(form), n = [...out].length, same = out === value;
        get("tku-r-" + k).textContent = out;
        get("tku-n-" + k).textContent = plural(n);
        get("tku-c-" + k).textContent = n <= 8 ? points(out).join(" ") : points(out).slice(0, 7).join(" ") + " ...";
        const state = get("tku-s-" + k);
        state.textContent = same ? "unchanged" : "changed";
        state.style.fill = same ? "#718198" : "#a8532f";
      });
    }
    wire(svg, input, render);
    render();
  })();

  /* ---------- tk-normalize, step 4: switch the operations of a normalizer on and off ---------- */
  (() => {
    const fig = slide.querySelector('[data-ddp-scene="tk-normalize"]');
    const input = fig && fig.querySelector("#tkn-input");
    if (!input) return;
    const svg = fig.querySelector("svg.ddp-scene"), out = svg.querySelector("#tkn-out");
    const OPS = [["nfkc", text => text.normalize("NFKC")],
                 ["quotes", text => text.replace(/[\u201C\u201D\u201E\u201F]/g, '"').replace(/[\u2018\u2019\u201A\u201B]/g, "'")],
                 ["spaces", text => text.replace(/\s+/g, " ").trim()],
                 ["accents", text => text.normalize("NFD").replace(/\p{M}/gu, "")],
                 ["lower", text => text.toLowerCase()]];
    function render() {
      let text = input.value;
      for (const [name, run] of OPS) if (svg.querySelector('[data-op="' + name + '"]').classList.contains("is-on")) text = run(text);
      out.textContent = text.replace(/ /g, "\u00A0");
      out.style.fontSize = Math.max(15, Math.min(26, 1040 / Math.max(1, text.length))) + "px";
    }
    svg.querySelectorAll("[data-op]").forEach(o => o.addEventListener("click", () => { o.classList.toggle("is-on"); render(); }));
    wire(svg, input, render);
    render();
  })();

  /* ---------- tk-pretok, steps 2 to 4: three pre-tokenizers on any text ---------- */
  (() => {
    const fig = slide.querySelector('[data-ddp-scene="tk-pretok"]');
    const input = fig && fig.querySelector("#tkp-input");
    if (!input) return;
    const svg = fig.querySelector("svg.ddp-scene");
    const isPunct = c => /[!-\/:-@\[-`{-~]/.test(c) || /\p{P}/u.test(c);
    const RULES = {
      bert(text) {            // split on whitespace, every punctuation character on its own
        const out = [];
        let start = -1;
        const flush = end => { if (start >= 0) out.push([text.slice(start, end), start, end]); start = -1; };
        for (let i = 0; i < text.length; i++) {
          if (/\s/.test(text[i])) flush(i);
          else if (isPunct(text[i])) { flush(i); out.push([text[i], i, i + 1]); }
          else if (start < 0) start = i;
        }
        flush(text.length);
        return out;
      },
      gpt2: text => [...text.matchAll(/'s|'t|'re|'ve|'m|'ll|'d| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+/gu)]
        .map(m => [m[0].replace(/ /g, "\u0120").replace(/\n/g, "\u010A"), m.index, m.index + m[0].length]),
      t5: text => [...text.matchAll(/\S+/g)].map(m => ["\u2581" + m[0], m.index, m.index + m[0].length]),
    };
    const ROWS = [["bert", "b", 0], ["gpt2", "t", 1], ["t5", "p", 2]];
    function render(animate) {
      for (const [name, tone, k] of ROWS) {
        const items = RULES[name](input.value).map(([t, a, b]) => ({t, tone, gap: 10, sub: "(" + a + ", " + b + ")", subMono: true, subFill: "#718198"}));
        paint(svg.querySelector("#tkp-" + name), fitAny(items, {x: 200, y: 184 + k * 152, w: 736, h: 96, drop: 4, sizes: [19, 17, 15, 13.5, 12, 10.5, 9.5]}), animate);
      }
    }
    wire(svg, input, render);
    followSteps(fig, phase => { if (phase >= 2) render(true); });
    render(false);
  })();

  /* ---------- tk-embed, step 3: twelve rows of W before and after training ----------
     Hovering a word (or clicking, which pins it) marks the same word in both panels and joins it to its two nearest
     neighbours in each. Neighbours are measured in the drawing itself, so the readout always matches what is shown.
     Train replays the move from the random positions to the trained ones. */
  (() => {
    const fig = slide.querySelector('[data-ddp-scene="tk-embed"]');
    const stage = fig && fig.querySelector('.ddp-stage[data-dino-step="3"]');
    if (!stage || !stage.querySelector(".tke-panel")) return;
    const panels = [...stage.querySelectorAll(".tke-panel")].map(g => {
      const strip = g.querySelector(".tke-strip");
      return {
        g, side: g.dataset.side, ox: +g.dataset.ox, oy: +g.dataset.oy,
        sx: +strip.dataset.x, sy: +strip.dataset.y, sw: +strip.dataset.w,
        idle: g.querySelector(".tke-idle"), read: g.querySelector(".tke-read"), lines: g.querySelector(".tke-lines"), trails: g.querySelector(".tke-trails"),
        pts: [...g.querySelectorAll(".tke-pt")].map(n => ({n, w: n.dataset.w, c: n.dataset.c, tone: n.dataset.tone, x: +n.dataset.x, y: +n.dataset.y})),
      };
    });
    const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const nearest = (P, me) => P.pts.filter(p => p !== me).sort((a, b) => gap(a, me) - gap(b, me)).slice(0, 2);

    function join(P, a, b, tone, dashed) {           // a line between two beads, stopping short of both
      const d = gap(a, b), ux = (b.x - a.x) / d, uy = (b.y - a.y) / d, r = 11;
      const line = el("line", {class: "tke-line" + (dashed ? " is-dash" : ""), stroke: TONE[tone][0],
        x1: P.ox + a.x + ux * r, y1: P.oy + a.y + uy * r, x2: P.ox + b.x - ux * r, y2: P.oy + b.y - uy * r});
      P.lines.append(line);
      if (!dashed && !reduced.matches && line.animate) {
        line.setAttribute("stroke-dasharray", d);
        line.animate([{strokeDashoffset: d}, {strokeDashoffset: 0}], {duration: 280, easing: "cubic-bezier(.22,.65,.28,1)"});
      }
    }
    function readout(P, head, tone, chips, label) {   // the strip above each plot
      const y = P.sy + 16;
      let x = P.sx + 14;
      P.read.replaceChildren();
      if (label) { P.read.append(el("circle", {cx: x + 4, cy: y, r: 5.5, fill: TONE[tone][0]})); x += 17; }
      P.read.append(el("text", {x, y: y + 5, class: "tke-word", style: "fill:" + TONE[tone][1] + (label ? "" : ";letter-spacing:.1em;font-size:12.5px")}, head));
      let right = P.sx + P.sw - 7;
      [...chips].reverse().forEach(c => {
        const text = el("text", {"text-anchor": "middle", y: y + 4.6, style: "fill:" + TONE[c.tone][1]}, c.w);
        P.read.append(text);
        const w = text.getComputedTextLength() + 20;
        P.read.insertBefore(el("rect", {x: right - w, y: y - 11, width: w, height: 22, rx: 11, fill: TONE[c.tone][2], stroke: TONE[c.tone][3], "stroke-width": 1.2}), text);
        text.setAttribute("x", right - w / 2);
        right -= w + 6;
      });
      if (label) P.read.append(el("text", {x: right - 3, y: y + 4.4, "text-anchor": "end", class: "tke-lab"}, label));
      // restart the fade so every new readout eases in
      P.read.style.animationName = "none"; void P.read.getBoundingClientRect(); P.read.style.animationName = "";
    }

    let current = null, pinned = null, busy = false, raf = 0, fade = 0;
    const keyOf = sel => sel ? sel.kind + ":" + sel.key : "";
    function show(sel) {
      stage.classList.toggle("has-sel", !!sel);
      panels.forEach(P => {
        P.lines.replaceChildren();
        P.read.replaceChildren();
        P.idle.toggleAttribute("hidden", !!sel);
        P.pts.forEach(p => p.n.classList.remove("is-on", "is-near"));
        P.g.querySelectorAll(".tke-grp").forEach(n => n.classList.remove("is-on"));
        if (!sel) return;
        let group;
        if (sel.kind === "w") {
          const me = P.pts.find(p => p.w === sel.key), near = nearest(P, me);
          me.n.classList.add("is-on");
          near.forEach(p => { p.n.classList.add("is-near"); join(P, me, p, me.tone); });
          readout(P, me.w, me.tone, near, "nearest");
          group = me.c;
        } else {
          const members = P.pts.filter(p => p.c === sel.key);
          members.forEach((p, i) => { p.n.classList.add("is-near"); join(P, p, members[(i + 1) % members.length], p.tone, true); });
          readout(P, sel.key.toUpperCase(), members[0].tone, members, "");
          group = sel.key;
        }
        const blob = P.g.querySelector('.tke-grp[data-c="' + group + '"]');
        if (blob) blob.classList.add("is-on");
      });
    }
    const set = sel => { if (keyOf(sel) !== keyOf(current)) { current = sel; show(sel); } };
    const pick = target => {
      const pt = target.closest(".tke-pt");
      if (pt) return {kind: "w", key: pt.dataset.w};
      const tag = target.closest(".tke-tag");
      return tag ? {kind: "c", key: tag.parentNode.dataset.c} : null;
    };
    const unpin = () => { pinned = null; stage.classList.remove("is-pinned"); };
    stage.addEventListener("pointerover", event => { if (!busy && !pinned) set(pick(event.target)); });
    stage.addEventListener("pointerleave", () => { if (!busy && !pinned) set(null); });

    /* Train: every row of the right-hand panel starts where it sits at initialisation and moves to its trained place. */
    const after = panels.find(P => P.side === "after");
    const movers = [...after.g.querySelectorAll("[data-x0]")].map((n, i) => {
      const m = {n, tone: n.dataset.tone, x0: +n.dataset.x0, y0: +n.dataset.y0, x: +n.dataset.x, y: +n.dataset.y};
      const bend = (i % 2 ? 1 : -1) * .16;              // a slight arc, so the rows do not travel on ruler lines
      m.cx = (m.x0 + m.x) / 2 - (m.y - m.y0) * bend;
      m.cy = (m.y0 + m.y) / 2 + (m.x - m.x0) * bend;
      return m;
    });
    const place = (m, x, y) => m.n.setAttribute("transform", "translate(" + (after.ox + x).toFixed(1) + " " + (after.oy + y).toFixed(1) + ")");
    const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    function settle() {
      cancelAnimationFrame(raf);
      clearTimeout(fade);
      busy = false;
      movers.forEach(m => place(m, m.x, m.y));
      stage.classList.remove("is-training");
      after.trails.classList.remove("is-fading");
      after.trails.replaceChildren();
    }
    function train() {
      settle();
      unpin();
      set(null);
      if (reduced.matches) return;
      busy = true;
      stage.classList.add("is-training");
      movers.forEach(m => {
        place(m, m.x0, m.y0);
        m.trail = m.tone ? after.trails.appendChild(el("path", {class: "tke-trail", stroke: TONE[m.tone][0]})) : null;
      });
      const t0 = performance.now(), hold = 520, span = 1500, lag = 42;
      const tick = now => {
        let moving = false;
        movers.forEach((m, i) => {
          const k = Math.min(1, Math.max(0, (now - t0 - hold - i * lag) / span)), t = ease(k), u = 1 - t;
          const x = u * u * m.x0 + 2 * u * t * m.cx + t * t * m.x, y = u * u * m.y0 + 2 * u * t * m.cy + t * t * m.y;
          place(m, x, y);
          if (m.trail) {
            const qx = m.x0 + (m.cx - m.x0) * t, qy = m.y0 + (m.cy - m.y0) * t;
            m.trail.setAttribute("d", "M" + (after.ox + m.x0) + " " + (after.oy + m.y0) + "Q" + (after.ox + qx).toFixed(1) + " " + (after.oy + qy).toFixed(1)
              + " " + (after.ox + x).toFixed(1) + " " + (after.oy + y).toFixed(1));
          }
          if (k < 1) moving = true;
        });
        if (moving) { raf = requestAnimationFrame(tick); return; }
        busy = false;
        stage.classList.remove("is-training");
        after.trails.classList.add("is-fading");
        fade = setTimeout(() => { after.trails.replaceChildren(); after.trails.classList.remove("is-fading"); }, 750);
      };
      raf = requestAnimationFrame(tick);
    }
    stage.addEventListener("click", event => {
      if (event.target.closest(".tke-train")) { train(); return; }
      if (busy) return;
      const sel = pick(event.target);
      if (sel && keyOf(sel) !== keyOf(pinned)) { pinned = sel; stage.classList.add("is-pinned"); set(sel); }
      else { unpin(); set(sel); }                     // a second click on the pinned word, or a click on empty space, releases it
    });
    followSteps(fig, phase => { if (phase === 3) train(); else { settle(); unpin(); set(null); } });
  })();

  /* ---------- every slide: hover links, switchable examples, counters and jump links ---------- */
  function counters(scope) {
    if (reduced.matches) return;
    scope.querySelectorAll("[data-count]").forEach(node => {
      if (node.closest("[hidden]")) return;
      const to = Number(node.dataset.count), pre = node.dataset.pre || "", post = node.dataset.post || "", t0 = performance.now();
      const tick = now => {
        const k = Math.min(1, (now - t0) / 850), e = 1 - Math.pow(1 - k, 3);
        node.textContent = pre + Math.round(to * e).toLocaleString("en-US") + post;
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }
  function choose(scope, group, value) {
    const id = group + ":" + value;
    scope.querySelectorAll("[data-opt]").forEach(o => { if (o.dataset.opt.startsWith(group + ":")) o.classList.toggle("is-on", o.dataset.opt === id); });
    scope.querySelectorAll("[data-var]").forEach(v => { if (v.dataset.var.startsWith(group + ":")) v.toggleAttribute("hidden", v.dataset.var !== id); });
    counters(scope);
  }
  slide.querySelectorAll("svg.ddp-scene").forEach(svg => {
    const fig = svg.closest("figure");
    let lit = null;
    const clear = () => {
      if (!lit) return;
      lit.scope.classList.remove("has-lit");
      lit.scope.querySelectorAll(".is-lit").forEach(n => n.classList.remove("is-lit"));
      lit = null;
    };
    svg.addEventListener("pointerover", event => {
      const node = event.target.closest ? event.target.closest("[data-link]") : null;
      if (!node || !svg.contains(node)) { clear(); return; }
      if (lit && lit.key === node.dataset.link) return;
      clear();
      const scope = node.closest(".ddp-stage") || svg;
      const same = [...scope.querySelectorAll("[data-link]")].filter(n => n.dataset.link === node.dataset.link && !n.closest("[hidden]"));
      if (same.length < 2) return;
      scope.classList.add("has-lit");
      same.forEach(n => n.classList.add("is-lit"));
      lit = {scope, key: node.dataset.link};
    });
    svg.addEventListener("pointerleave", clear);
    let timer = 0, playing = null;
    const halt = () => { clearInterval(timer); timer = 0; if (playing) playing.classList.remove("is-on"); playing = null; };
    svg.addEventListener("click", event => {
      const go = event.target.closest("[data-goto]");
      if (go) { location.hash = go.dataset.goto; return; }
      const play = event.target.closest("[data-play]");
      if (play) {                      // run through every variant of the group once; a second click stops it
        const again = playing !== play;
        halt();
        if (!again) return;
        const scope = play.closest(".ddp-stage") || svg, group = play.dataset.play;
        const values = [...new Set([...scope.querySelectorAll("[data-var]")].filter(v => v.dataset.var.startsWith(group + ":")).map(v => v.dataset.var.slice(group.length + 1)))];
        let i = 0;
        const step = () => { choose(scope, group, values[i]); if (++i >= values.length) halt(); };
        playing = play;
        play.classList.add("is-on");
        step();
        if (values.length > 1) timer = setInterval(step, 1000);
        return;
      }
      if (event.target.closest("[data-opt]")) halt();
      const opt = event.target.closest("[data-opt]");
      if (!opt) return;
      const cut = opt.dataset.opt.indexOf(":");
      // data-wide: the choice holds for every step of the slide, not only the one on screen
      choose(opt.dataset.wide != null ? svg : opt.closest(".ddp-stage") || svg, opt.dataset.opt.slice(0, cut), opt.dataset.opt.slice(cut + 1));
    });
    if (!fig) return;
    new MutationObserver(() => { clear(); halt(); counters(svg); }).observe(fig, {attributes: true, attributeFilter: ["data-ddp-phase"]});
    // The replay button replays everything on the step: the shell redraws arrows and flow dots, this restarts the rest.
    fig.querySelector(".ddp-replay").addEventListener("click", () => {
      const moving = [...svg.querySelectorAll(".tk-pop, .tk-grow, .tk-rise, .tk-pulse")].filter(n => !n.closest("[hidden]"));
      moving.forEach(n => { n.style.animationName = "none"; });
      void svg.getBoundingClientRect();
      moving.forEach(n => { n.style.animationName = ""; });
      counters(svg);
    });
  });
}
