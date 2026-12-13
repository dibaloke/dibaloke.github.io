export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:EAGER two lanes on one clock: five dispatches against one. Nothing moves until the viewer asks. */
  (() => {
    const root = document.querySelector("#sc-compile .sc-eg");
    if (!root) return;
    const slide = root.closest(".slide"), stage = root.closest(".ddp-stage");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const IC = {"code": "<path d=\"m16 18 6-6-6-6\"/><path d=\"m8 6-6 6 6 6\"/>", "zap": "<path d=\"M13 2 3 14h9l-1 8 10-12h-9l1-8z\"/>", "cpu": "<rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/><rect x=\"9\" y=\"9\" width=\"6\" height=\"6\" rx=\"1\"/><path d=\"M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2\"/>", "up": "<path d=\"M22 7 13.5 15.5 8.5 10.5 2 17\"/><path d=\"M16 7h6v6\"/>", "flat": "<path d=\"M3 12h18\"/><path d=\"m17 8 4 4-4 4\"/>"}, INK = "#253850", MUTED = "#718198", EPS = 2, OPS = ["matmul", "add", "gelu", "mul", "add"], LX = 52, LW = 896;
    const AM = ["#fbf3e9", "#dcc1a1", "#8f6126"], BL = ["#edf3fc", "#9fb6d6", "#2f5fa5"], TE = ["#ecf7f5", "#a9d3cf", "#1d6360"];
    const DUR = [3800, 2400, 3400, 1600], END = DUR.map((d, i) => DUR.slice(0, i + 1).reduce((a, b) => a + b, 0)), TOTAL = END[3], NM = 4;
    const cl = x => Math.max(0, Math.min(1, x)), ease = x => 1 - Math.pow(1 - cl(x), 3), f1 = v => v.toFixed(1);
    // lam = 0: many small operations; lam = 1: a few huge kernels
    const model = lam => { const o = 1, k = 2.6 + lam * 19.4, fr = .615 + lam * .315, e = [], c = []; let t = 0;
      OPS.forEach((n, i) => { e.push(["o", t, t + o, ""], ["k", t + o, t + o + k, n]); t += o + k; });
      c.push(["o", 0, o, ""], ["k", o, o + k, "matmul"], ["f", o + k, o + k + 4 * k * fr, "add + gelu + mul + add"]);
      return { e, c, T: t, TC: o + k + 4 * k * fr }; };
    const sans = (x, y, s, size, fill, extra = "", cls = "ddp-small") => `<text class="${cls}" x="${x}" y="${y}" style="font-size:${size}px;fill:${fill};${extra}">${s}</text>`;
    const ico = (name, x, y, size, color) => `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="none" stroke="${color}" stroke-width="${48 / size}" stroke-linecap="round" stroke-linejoin="round">${IC[name]}</g>`;
    const card = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-eg-sh)"/>`;
    const lane = (y, icn, c, title, sub, cls, n) => card(30, y, 940, 128) + `<circle cx="58" cy="${y + 28}" r="14" fill="${c[0]}" stroke="${c[1]}" stroke-width="1.3"/>` + ico(icn, 50.5, y + 20.5, 15, c[2]) + sans(82, y + 26, title, 15.5, INK, "", "ddp-label") + sans(82, y + 44, sub, 12, MUTED)
      + [0, 1].map(i => `<g class="sc-eg-chip ${cls}${i}"><rect x="${i ? 800 : 640}" y="${y + 16}" width="${i ? 148 : 150}" height="26" rx="13"/><text class="ddp-small" x="${i ? 874 : 715}" y="${y + 33.500}" style="font-size:12px"></text></g>`).join("")
      + `<rect x="${LX}" y="${y + 62}" width="${LW}" height="50" rx="10" fill="#f6f8fc" stroke="#e6ebf2" stroke-width="1"/>`
      + Array.from({ length: n }, () => `<g class="sc-eg-blk ${cls}"><rect y="${y + 66}" height="42" rx="8" stroke-width="1.4"/><g class="ic"></g><text class="ddp-mono" y="${y + 92}" text-anchor="middle" style="font-size:12.5px;font-weight:600"></text></g>`).join("")
      + `<path class="head ${cls}" d="" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" opacity="0"/>`;
    let h = `<defs><filter id="sc-eg-sh" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#253a51" flood-opacity=".1"/></filter></defs>`;
    h += lane(66, "code", AM, "Eager mode", "Python dispatches one kernel per operation", "e", 10);
    h += lane(206, "zap", TE, "Compiled", "one call, the small operations fused into one kernel", "c", 3)
      + `<g class="saved" opacity="0"><rect class="sv" y="272" height="42" rx="8" fill="none" stroke="#a9d3cf" stroke-width="1.4" stroke-dasharray="5 5"/><text class="ddp-small svt" y="298" text-anchor="middle" style="font-size:12.5px;fill:#1d6360;font-weight:650"></text></g>`;
    [["Many small operations", "overhead rivals the work: compiling helps most", "up"], ["A few huge kernels", "the kernels dominate: compiling helps least", "flat"]].forEach((w, i) => { const x = 30 + i * 478;
      h += `<g class="sc-bk-btn sc-eg-work" role="button" tabindex="0" data-w="${i}" aria-pressed="false" aria-label="Workload: ${w[0]}"><rect class="bg" x="${x}" y="346" width="462" height="78" rx="16"/><circle cx="${x + 34}" cy="385" r="15" fill="${(i ? AM : TE)[0]}" stroke="${(i ? AM : TE)[1]}" stroke-width="1.3"/>${ico(w[2], x + 26, 377, 16, (i ? AM : TE)[2])}
        ${sans(x + 60, 380, w[0], 15, INK, "", "ddp-label")}${sans(x + 60, 400, w[1], 12, MUTED)}<circle class="radio" cx="${x + 434}" cy="385" r="9"/><circle class="dot" cx="${x + 434}" cy="385" r="4.500" fill="#426da9"/></g>`; });
    h += card(30, 436, 940, 56) + `<g class="sc-bk-btn sc-eg-nav" role="button" tabindex="0" data-dir="-1" aria-label="Previous move"><rect x="46" y="448" width="66" height="32" rx="10"/><text x="79" y="469">Back</text></g>
      <g class="sc-bk-btn sc-eg-nav is-next" role="button" tabindex="0" data-dir="1" aria-label="Next move"><rect x="120" y="448" width="74" height="32" rx="10"/><text x="157" y="469">Next</text></g>
      <text class="ddp-small say0" x="210" y="469" style="fill:${INK};font-size:14px"></text><text class="ddp-small count" x="902" y="469" text-anchor="end" style="fill:${MUTED};font-size:12.5px"></text>
      <g class="sc-bk-btn sc-bk-play" role="button" tabindex="0" aria-label="Loop the four moves automatically" data-on="0"><title>Loop</title><circle cx="934" cy="464" r="15"/>
        <path data-ic="play" d="M930 457 l10.500 7 l-10.500 7 Z" fill="#fff"/><path data-ic="pause" d="M929.500 458 v12 M938.500 458 v12" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/></g>`;
    root.innerHTML = h;

    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
    const grab = cls => all(`.sc-eg-blk.${cls}`).map(g => ({ g, r: g.querySelector("rect"), t: g.querySelector("text"), ic: g.querySelector(".ic") }));
    const eb = grab("e"), cb = grab("c"), heads = { e: q(".head.e"), c: q(".head.c") }, saved = q(".saved"), sv = q(".sv"), svt = q(".svt"), works = all(".sc-eg-work");
    const chip = { e0: q(".e0"), e1: q(".e1"), c0: q(".c0"), c1: q(".c1") }, say = q(".say0"), count = q(".count"), playBtn = q(".sc-bk-play"), navs = all(".sc-eg-nav");
    const lines = [...slide.querySelectorAll('.dino-code [data-dino-step="1"] .wsi-code-line')], OPLINE = [1, 1, 2, 3, 3];
    const SAY = ["Eager: Python picks an operation, dispatches its kernel, then comes back for the next.", "Compiled: one call into generated code; the four small operations run as one kernel.",
      "On the same clock: the compiled block is done while eager is still dispatching.", "With huge kernels the same overhead is a sliver, so there is little left to save."];
    const st = { u: 0, playing: false, auto: false, raf: 0, last: 0, active: false, stopAt: 0, manual: null, lam: 0, lraf: 0, llast: 0 };
    const phaseOf = u => { let k = 0; while (k < NM - 1 && u >= END[k]) k++; return k; };
    const target = () => st.manual !== null ? st.manual : (st.u > 0 || st.playing) && phaseOf(st.u) >= 3 ? 1 : 0;
    function drawLane(arr, pool, y, t, T, c) { const px = LW / T; let cur = -1;
      pool.forEach((el, j) => { const b = arr[j], x = LX + b[1] * px + 1.5, w = Math.max(2, (b[2] - b[1]) * px - 3), col = b[0] === "o" ? AM : b[0] === "f" ? TE : BL, on = t >= b[1], run = on && t < b[2]; if (run) cur = j;
        el.r.setAttribute("x", f1(x)); el.r.setAttribute("width", f1(w)); el.r.setAttribute("fill", col[0]); el.r.setAttribute("stroke", run ? col[2] : col[1]); el.r.setAttribute("stroke-width", run ? 2.2 : 1.4);
        const fits = b[3] && w > b[3].length * 7.6 + 34; el.t.textContent = fits ? b[3] : b[3] && w > b[3].length * 7.6 + 8 ? b[3] : ""; el.t.setAttribute("x", f1(x + w / 2 + (fits ? 11 : 0))); el.t.style.fill = col[2];
        const icn = b[0] === "o" ? (w >= 24 ? "code" : "") : fits ? (b[0] === "f" ? "zap" : "cpu") : "", key = icn + "|" + Math.round(x) + "|" + Math.round(w);
        if (el.key !== key) { el.key = key; el.ic.innerHTML = !icn ? "" : b[0] === "o" ? ico(icn, x + w / 2 - 8, y + 79, 16, col[2]) : ico(icn, x + w / 2 - b[3].length * 3.8 - 12, y + 79, 16, col[2]); }
        el.g.style.opacity = on ? 1 : .3; });
      return cur; }
    function paint() {
      const u = st.u, ph = phaseOf(u), rest = u <= 0 && !st.playing, m = model(st.lam);
      const p = k => u >= END[k] - 1 - EPS ? 1 : cl((u - (k ? END[k - 1] : 0)) / DUR[k]), pp = k => cl(p(k) / .92);
      const tE = rest ? -1 : ph === 0 ? m.T * pp(0) : ph === 2 ? m.T * pp(2) : m.T, tC = rest || ph === 0 ? -1 : ph === 1 ? m.TC * pp(1) : ph === 2 ? Math.min(m.TC, m.T * pp(2)) : m.TC;
      const curE = drawLane(m.e, eb, 66, tE, m.T, 0); drawLane(m.c, cb, 206, tC, m.T, 1);
      [["e", tE, m.T, 124], ["c", tC, m.TC, 264]].forEach(a => { const on = a[1] > 0 && a[1] < a[2] - 1e-6; heads[a[0]].setAttribute("opacity", on ? .85 : 0); if (on) heads[a[0]].setAttribute("d", `M${f1(LX + a[1] / m.T * LW)} ${a[3]}V${a[3] + 58}`); });
      const sx = LX + m.TC / m.T * LW + 3, sw = LW - m.TC / m.T * LW - 5, pct = Math.round((1 - m.TC / m.T) * 100), cdone = tC >= m.TC - 1e-6;
      saved.setAttribute("opacity", cdone ? 1 : 0); sv.setAttribute("x", f1(sx)); sv.setAttribute("width", f1(Math.max(2, sw))); svt.setAttribute("x", f1(sx + sw / 2)); svt.textContent = sw > 150 ? `time saved: ${pct}%` : sw > 44 ? `${pct}%` : "";
      const nd = m.e.filter(b => b[0] === "o" && tE >= b[1]).length, set = (c, s, tone) => { c.querySelector("text").textContent = s; c.dataset.tone = tone || ""; };
      set(chip.e0, tE < 0 ? "not run yet" : tE >= m.T ? "took the full time" : `${Math.round(tE / m.T * 100)}% of its time`, ""); set(chip.e1, `dispatches: ${nd} of 5`, nd >= 5 ? "warn" : "");
      set(chip.c0, tC < 0 ? "not run yet" : cdone ? `done in ${100 - pct}% of that` : "running", cdone ? "good" : ""); set(chip.c1, tC < 0 ? "dispatches: 0 of 1" : "dispatches: 1 of 1", tC >= 0 ? "good" : "");
      works.forEach((g, i) => g.setAttribute("aria-pressed", String(i === Math.round(target()))));
      const on = rest ? [] : ph === 1 ? [1, 2, 3] : curE >= 0 && (ph === 0 || ph === 2) ? [OPLINE[Math.floor(curE / 2)]] : [];
      lines.forEach((l, i) => l.classList.toggle("sc-eg-on", st.active && on.includes(i)));
      say.textContent = rest ? "One block of a network, five operations. Press → to run it in eager mode." : SAY[ph]; count.textContent = rest ? "" : `${ph + 1} of ${NM}`;
      playBtn.dataset.on = st.auto ? "1" : "0";
      navs.forEach(n => { n.dataset.end = !st.auto && !st.playing && (+n.dataset.dir < 0 ? u <= 0 : u >= TOTAL - 1 - EPS) ? 1 : 0; });
      chase();
    }
    // the workload eases from one to the other, whether a move or a click asked for it
    function chase() { const tg = target(); if (Math.abs(st.lam - tg) < .002) { st.lam = tg; return; } if (still.matches) { st.lam = tg; requestAnimationFrame(paint); return; }
      if (st.lraf) return; st.llast = performance.now();
      st.lraf = requestAnimationFrame(function step(now) { const dt = Math.max(0, Math.min(64, now - st.llast)); st.llast = now; const g = target(); st.lam += (g - st.lam) * Math.min(1, dt / 160); st.lraf = 0;
        if (Math.abs(st.lam - g) < .002) st.lam = g; paint(); }); }
    function tick(now) {
      if (!st.playing) return;
      const dt = Math.max(0, Math.min(64, now - st.last)); st.last = now; st.u += dt;
      if (st.auto) { if (st.u >= TOTAL + 1500) st.u = 0; }
      else if (st.u >= st.stopAt) { st.u = st.stopAt; st.playing = false; }
      paint(); if (st.playing) st.raf = requestAnimationFrame(tick);
    }
    function settle(u) { cancelAnimationFrame(st.raf); st.playing = false; st.auto = false; st.u = Math.max(0, Math.min(TOTAL - 1, u)); paint(); }
    function playTo(u) { cancelAnimationFrame(st.raf); st.auto = false; if (still.matches) { settle(u); return; }
      st.stopAt = u; st.playing = true; st.last = performance.now(); st.raf = requestAnimationFrame(tick); paint(); }
    // both return false when there is nothing left to do here, so the deck can move on
    function next() { st.manual = null; if (st.auto) { settle(END[phaseOf(st.u)] - 1); return true; }
      if (st.playing) st.u = st.stopAt;
      const k = END.findIndex(e => e - 1 > st.u + EPS);
      if (k < 0) { if (st.playing) { settle(st.u); return true; } return false; }
      playTo(END[k] - 1); return true; }
    function back() { st.manual = null; if (st.auto || st.playing) { const ph = phaseOf(st.u); settle(ph > 0 ? END[ph - 1] - 1 : 0); return true; }
      if (st.u <= 0) return false;
      let target = 0; END.forEach(e => { if (e - 1 < st.u - EPS) target = e - 1; });
      settle(target); return true; }
    const loop = () => { st.manual = null; if (st.auto) { settle(END[phaseOf(st.u)] - 1); return; } cancelAnimationFrame(st.raf);
      if (st.u >= TOTAL - 1 - EPS) st.u = 0; st.auto = true; st.playing = true; st.last = performance.now(); st.raf = requestAnimationFrame(tick); paint(); };
    const press = (g, fn) => { g.addEventListener("click", e => { e.stopPropagation(); fn(e); });
      g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); fn(e); } }); };
    const deck = dir => { if (typeof stepPresentation === "function") stepPresentation(dir); };
    navs.forEach(g => press(g, () => { const dir = +g.dataset.dir; if (!(dir > 0 ? next() : back())) deck(dir); }));
    press(playBtn, loop);
    // a workload card shows both lanes finished for that workload, so the two can be compared
    works.forEach(g => press(g, () => { cancelAnimationFrame(st.raf); st.playing = false; st.auto = false; st.manual = +g.dataset.w; if (st.u < END[2] - 1) st.u = END[2] - 1; paint(); }));
    window.addEventListener("keydown", e => {
      if (!st.active || document.querySelector("dialog[open]") || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
      const dir = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
      if (!dir) return;
      const here = st.auto || st.playing || (dir > 0 ? st.u < TOTAL - 1 - EPS : st.u > 0);
      if (!here) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (!e.repeat) { if (dir > 0) next(); else back(); }
    }, true);
    const check = () => { const on = !slide.hidden && !stage.hasAttribute("hidden") && !document.hidden;
      if (on && !st.active) { st.active = true; st.manual = null; st.lam = 0; settle(0); } else if (!on && st.active) { st.active = false; settle(st.u); } };
    if (still.matches) st.lam = 1; settle(still.matches ? TOTAL - 1 : 0);
    new MutationObserver(check).observe(slide, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
    document.addEventListener("visibilitychange", () => { if (document.hidden && (st.auto || st.playing)) settle(st.u); });
    const again = slide.querySelector(".ddp-replay");
    if (again) again.addEventListener("click", () => { if (st.active) { st.manual = null; st.lam = 0; settle(0); } });
    check();
  })();
  /* /SCALE:EAGER */

  /* SCALE:GUARDS twelve calls of a compiled model: check the guards, then reuse or recompile. Nothing moves until the viewer asks. */
  (() => {
    const root = document.querySelector("#sc-compile .sc-gu");
    if (!root) return;
    const slide = root.closest(".slide"), stage = root.closest(".ddp-stage");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const INK = "#253850", MUTED = "#718198", TEAL = "#348b88", RED = "#a8532f", AMBER = "#b98343", EPS = 2;
    const DUR = [2800, 3400, 3200, 3000, 1800], END = DUR.map((d, i) => DUR.slice(0, i + 1).reduce((a, b) => a + b, 0)), TOTAL = END[4], NM = 5;
    const cl = x => Math.max(0, Math.min(1, x)), ease = x => 1 - Math.pow(1 - cl(x), 3), f1 = v => v.toFixed(1);
    const FIELD = ["x.shape", "x.dtype", "model.training"], NORMAL = ["[256, 3, 224, 224]", "float32", "True"];
    // what can make a call odd: which field changes, which guard it breaks, and what the second graph then assumes
    const KIND = { shape: { f: 0, v: "[96, 3, 224, 224]", g: 1, g2: "x.shape == [96, 3, 224, 224]", bar: "short batch: compiled again", say: "The short last batch fails the shape guard, so PyTorch compiles again for it." },
      value: { f: 2, v: "False", g: 3, g2: "model.training is False", bar: "eval mode: compiled again", say: "After model.eval() the training flag differs, so PyTorch compiles again." },
      dtype: { f: 1, v: "float16", g: 2, g2: "x.dtype == float16", bar: "float16 input: compiled again", say: "A float16 input fails the dtype guard, so PyTorch compiles again." } };
    const GUARD = ["x is a Tensor", "x.shape == [256, 3, 224, 224]", "x.dtype == float32", "model.training is True"];
    const sans = (x, y, s, size, fill, extra = "", cls = "ddp-small") => `<text class="${cls}" x="${x}" y="${y}" style="font-size:${size}px;fill:${fill};${extra}">${s}</text>`;
    const card = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-gu-sh)"/>`;
    let h = `<defs><filter id="sc-gu-sh" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#253a51" flood-opacity=".1"/></filter></defs>`;
    // the call
    h += card(30, 66, 262, 166) + sans(52, 93, "The call", 14.5, INK, "", "ddp-label") + sans(272, 93, "model(x)", 12.5, "#2f5fa5", "text-anchor:end;font-weight:600", "ddp-mono")
      + sans(52, 124, "call", 12, MUTED) + `<text class="ddp-mono cno" x="150" y="124" style="font-size:13px;fill:${INK};font-weight:700"></text>`
      + FIELD.map((f, i) => sans(52, 150 + i * 26, f, 12, MUTED) + `<text class="ddp-mono fv" x="150" y="${150 + i * 26}" style="font-size:12px;font-weight:600"></text>`).join("");
    h += `<path d="M295 149h8m-4 -5l5 5l-5 5" fill="none" stroke="#8796ab" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M641 149h8m-4 -5l5 5l-5 5" fill="none" stroke="#8796ab" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    // the guards
    h += card(308, 66, 330, 166) + `<text class="ddp-label gtitle" x="330" y="93" style="font-size:14.5px;fill:${INK}"></text>`
      + GUARD.map((g, i) => { const y = 124 + i * 26; return `<g class="sc-gu-g" data-s="none"><circle cx="338" cy="${y - 4}" r="8" stroke-width="1.4"/><path class="mk y" d="M334 ${y - 4}l3 3l5 -6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path class="mk n" d="M334.500 ${y - 7.500}l7 7m0 -7l-7 7" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><text class="ddp-mono" x="356" y="${y}" style="font-size:12px;fill:${INK}"></text></g>`; }).join("");
    // the outcome, and what is kept
    h += card(654, 66, 316, 166) + `<g class="sc-gu-st out"><rect x="672" y="82" width="280" height="36" rx="12"/><text class="ddp-small" x="812" y="105" style="font-size:13px"></text></g>` + sans(674, 146, "compiled graphs kept", 12, MUTED)
      + [0, 1].map(i => `<g class="keep" data-i="${i}" opacity="0"><rect x="${672 + i * 142}" y="156" width="134" height="30" rx="10" fill="${i ? "#f3eef9" : "#edf3fc"}" stroke="${i ? "#c2b2d5" : "#9fb6d6"}" stroke-width="1.2"/><text class="ddp-mono" x="${739 + i * 142}" y="175.500" text-anchor="middle" style="font-size:11.5px;fill:${i ? "#6a4a96" : "#2f5fa5"};font-weight:650"></text></g>`).join("")
      + `<g class="sc-gu-st rec"><rect x="672" y="196" width="134" height="24" rx="12"/><text class="ddp-small" x="739" y="212.500" style="font-size:12px"></text></g>`;
    // time per call
    h += card(30, 244, 940, 112) + sans(52, 270, "Time per call", 14.5, INK, "", "ddp-label") + `<g class="bars"></g><g class="ep" opacity="0"><path class="epl" d="" stroke="#b8c4d4" stroke-width="1.2" stroke-dasharray="3 3"/><text class="ddp-small ept" y="270" style="font-size:11.5px;fill:${MUTED}">epoch 2</text></g>`
      + `<text class="ddp-small lab0" y="342" text-anchor="middle" style="font-size:11.5px;fill:#8f6126;font-weight:650;opacity:0">first call: compile</text><text class="ddp-small lab1" y="342" text-anchor="middle" style="font-size:11.5px;fill:#8a4424;font-weight:650;opacity:0"></text><text class="ddp-small lab2" y="342" text-anchor="middle" style="font-size:11.5px;fill:#1d6360;font-weight:650;opacity:0">finds graph 2</text>`;
    [["shape", "A new input shape", "the short last batch of an epoch"], ["value", "A changed Python value", "a flag, a branch, a list length"], ["dtype", "A different dtype or device", "after switching autocast on"]].forEach((k, i) => { const x = 30 + i * 318;
      h += `<g class="sc-bk-btn sc-gu-kind" role="button" tabindex="0" data-k="${k[0]}" aria-pressed="false" aria-label="What breaks the guard: ${k[1]}. Plays that call."><rect class="bg" x="${x}" y="368" width="304" height="70" rx="14"/>${sans(x + 20, 398, k[1], 14.5, INK, "", "ddp-label")}${sans(x + 20, 419, k[2], 12, MUTED)}<circle class="radio" cx="${x + 278}" cy="403" r="9"/><circle class="dot" cx="${x + 278}" cy="403" r="4.500" fill="#426da9"/></g>`; });
    h += card(30, 450, 940, 56) + `<g class="sc-bk-btn sc-gu-nav" role="button" tabindex="0" data-dir="-1" aria-label="Previous move"><rect x="46" y="462" width="66" height="32" rx="10"/><text x="79" y="483">Back</text></g>
      <g class="sc-bk-btn sc-gu-nav is-next" role="button" tabindex="0" data-dir="1" aria-label="Next move"><rect x="120" y="462" width="74" height="32" rx="10"/><text x="157" y="483">Next</text></g>
      <text class="ddp-small say0" x="210" y="483" style="fill:${INK};font-size:14px"></text>${sans(852, 483, "drop_last=True", 12, MUTED, "text-anchor:end", "ddp-mono")}
      <g class="sc-bk-btn sc-gu-sw" role="switch" tabindex="0" aria-checked="false" aria-label="drop_last=True"><rect class="track" x="860" y="468" width="40" height="22" rx="11"/><circle cx="871" cy="479" r="8"/></g>
      <g class="sc-bk-btn sc-bk-play" role="button" tabindex="0" aria-label="Loop the five moves automatically" data-on="0"><title>Loop</title><circle cx="934" cy="478" r="15"/>
        <path data-ic="play" d="M930 471 l10.500 7 l-10.500 7 Z" fill="#fff"/><path data-ic="pause" d="M929.500 472 v12 M938.500 472 v12" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/></g>`;
    root.innerHTML = h;

    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
    const cno = q(".cno"), fv = all(".fv"), gtitle = q(".gtitle"), gs = all(".sc-gu-g"), out = q(".out"), rec = q(".rec"), keeps = all(".keep"), barsG = q(".bars"), ep = q(".ep"), epl = q(".epl"), ept = q(".ept"), labs = [q(".lab0"), q(".lab1"), q(".lab2")];
    const kinds = all(".sc-gu-kind"), sw = q(".sc-gu-sw"), say = q(".say0"), playBtn = q(".sc-bk-play"), navs = all(".sc-gu-nav");
    barsG.innerHTML = Array.from({ length: 12 }, () => `<rect y="284" height="38" rx="7"/>`).join(""); const bars = [...barsG.children];
    const lines = [...slide.querySelectorAll('.dino-code [data-dino-step="3"] .wsi-code-line')], has = s => lines.filter(l => l.textContent.includes(s));
    const dropLine = has("drop_last")[0], dropVal = dropLine ? [...dropLine.querySelectorAll(".wsi-code-value")].pop() : null;
    const CODE = [has("model.compile"), [], has("TORCH_LOGS"), [], has("drop_last").concat(has("model.compile"))];
    const st = { u: 0, playing: false, auto: false, raf: 0, last: 0, active: false, stopAt: 0, kind: "shape", manual: null };
    const phaseOf = u => { let k = 0; while (k < NM - 1 && u >= END[k]) k++; return k; };
    const dropOn = () => st.manual !== null ? st.manual : (st.u > 0 || st.playing) && phaseOf(st.u) >= 4;
    function paint() {
      const u = st.u, ph = phaseOf(u), rest = u <= 0 && !st.playing, K = KIND[st.kind], drop = dropOn(), gone = drop && st.kind === "shape";
      const p = k => u >= END[k] - 1 - EPS ? 1 : cl((u - (k ? END[k - 1] : 0)) / DUR[k]);
      const shrink = gone ? (st.manual !== null ? 1 : ease(p(4) / .5)) : 0;
      // which call is at the door, and how far through its own check it is
      const p1 = p(1) * 7, p3 = p(3); let call = 0, w = 1;
      if (ph === 1) { call = 1 + Math.min(6, Math.floor(p1)); w = p(1) >= 1 ? 1 : p1 - Math.floor(p1); }
      else if (ph === 2) { call = 8; w = p(2); }
      else if (ph >= 3) { call = p3 < .3 ? 9 : p3 < .6 ? 10 : 11; w = p3 < .3 ? p3 / .3 : p3 < .6 ? (p3 - .3) / .3 : (p3 - .6) / .4; if (p3 >= 1) w = 1; }
      const odd = (call === 8 || call === 11) && !(gone && shrink >= 1), second = ph >= 3 && call === 11 && !gone;
      cno.textContent = rest ? "–" : `${call + 1} of 12`;
      fv.forEach((el, i) => { const ch = !rest && odd && K.f === i; el.textContent = rest ? "–" : ch ? K.v : NORMAL[i]; el.style.fill = ch ? "#a8532f" : INK; });
      // the guards: recorded by the first call, then checked one after the other on every call
      gtitle.textContent = second ? "Guards of graph 2" : "Guards of graph 1";
      gs.forEach((g, i) => { let s = "none"; const tk = .08 + i * .08;
        if (ph === 0) s = p(0) >= .5 + i * .1 ? "idle" : "none";
        else if (ph === 2) s = i < K.g ? (w >= .12 + i * .08 ? "ok" : "idle") : i === K.g ? (w >= .12 + i * .08 ? "bad" : "idle") : (w >= .12 + K.g * .08 ? "skip" : "idle");
        else if (ph === 4) s = "ok";
        else s = w >= tk ? "ok" : "idle";
        g.dataset.s = rest ? "none" : s; g.querySelector("text").textContent = second && i === K.g ? K.g2 : GUARD[i]; });
      const failAt = .12 + K.g * .08, setS = (g, s, tone) => { g.querySelector("text").textContent = s; g.dataset.tone = tone || ""; };
      if (rest) setS(out, "nothing compiled yet", "");
      else if (ph === 0) setS(out, p(0) < .15 ? "no compiled code yet" : p(0) < .88 ? "compiling: seconds to minutes" : "graph 1 compiled and kept", p(0) < .15 ? "" : p(0) < .88 ? "warn" : "good");
      else if (ph === 2) setS(out, w < failAt ? "checking the guards" : w < .42 ? "a guard failed" : w < .88 ? "compiling again for this call" : "graph 2 compiled and kept", w < failAt ? "" : w < .88 ? "bad" : "good");
      else if (ph === 4) setS(out, gone ? "every batch fits graph 1" : "graph 2 is still needed", gone ? "good" : "warn");
      else setS(out, w < .32 ? "checking the guards" : second ? "graph 2 fits: no recompile" : "guards hold: run graph 1", w < .32 ? "" : "good");
      const k1 = !rest && (ph > 0 || p(0) >= .88), k2 = (ph > 2 || (ph === 2 && p(2) >= .88)) && !rest;
      keeps[0].setAttribute("opacity", k1 ? 1 : 0); keeps[0].querySelector("text").textContent = "graph 1: 256";
      keeps[1].setAttribute("opacity", k2 ? f1(1 - shrink) : 0); keeps[1].querySelector("text").textContent = "graph 2: " + (st.kind === "shape" ? "96" : st.kind === "value" ? "eval" : "float16");
      const nrec = !rest && (ph > 2 || (ph === 2 && p(2) >= .42)) && shrink < 1 ? 1 : 0; setS(rec, `recompiles: ${nrec}`, nrec ? "bad" : k1 ? "good" : "");
      // one bar per call: long for a compile, short for a reuse
      const grow = [cl((p(0) - .15) / .7)]; for (let j = 1; j <= 7; j++) grow.push(cl((p1 - (j - 1) - .32) / .3)); grow.push(cl((p(2) - .42) / .46), cl((p3 - .096) / .09), cl((p3 - .396) / .09), cl((p3 - .73) / .12));
      let x = 52; const pos = [];
      bars.forEach((b, j) => { const full = (j === 0 ? 150 : j === 8 ? 110 : 34) * (j === 8 || j === 11 ? 1 - shrink : 1); if (j === 9) x += 16; pos.push([x, full]);
        b.setAttribute("x", f1(x)); b.setAttribute("width", f1(Math.max(0, full * (rest ? 0 : grow[j])))); b.setAttribute("fill", j === 0 ? AMBER : j === 8 ? RED : TEAL); b.setAttribute("opacity", j === 11 ? .55 : .88); x += full + (full > 1 ? 5 : 0); });
      const epx = pos[9][0] - 8; ep.setAttribute("opacity", !rest && ph >= 3 ? 1 : 0); epl.setAttribute("d", `M${f1(epx)} 278V328`); ept.setAttribute("x", f1(epx + 6));
      labs[0].setAttribute("x", f1(pos[0][0] + 75)); labs[0].style.opacity = !rest && grow[0] > .2 ? 1 : 0;
      labs[1].setAttribute("x", f1(Math.max(pos[8][0] + 55, 430))); labs[1].textContent = K.bar; labs[1].style.opacity = !rest && grow[8] > .2 && shrink < .5 ? 1 : 0;
      labs[2].setAttribute("x", f1(pos[11][0] + 17)); labs[2].style.opacity = !rest && grow[11] >= 1 && shrink < .5 ? 1 : 0;
      kinds.forEach(g => g.setAttribute("aria-pressed", String(g.dataset.k === st.kind))); sw.setAttribute("aria-checked", String(!!drop));
      if (dropVal) dropVal.textContent = !st.active || drop ? "True" : "False";
      lines.forEach(l => l.classList.toggle("sc-gu-on", !rest && st.active && CODE[ph].includes(l)));
      say.textContent = rest ? "What happens on every call of a compiled model? Press →." : ["The first call compiles, and records what the code assumed: its guards.", "Every later call checks the guards first; while they hold, the compiled code runs.", K.say,
        "Both graphs are kept: next time the odd call finds its own, with no recompile.", gone ? "drop_last=True removes the short batch, so one graph serves every step." : "drop_last only removes short batches; this guard needs its own fix."][ph];
      playBtn.dataset.on = st.auto ? "1" : "0";
      navs.forEach(n => { n.dataset.end = !st.auto && !st.playing && (+n.dataset.dir < 0 ? u <= 0 : u >= TOTAL - 1 - EPS) ? 1 : 0; });
    }
    function tick(now) {
      if (!st.playing) return;
      const dt = Math.max(0, Math.min(64, now - st.last)); st.last = now; st.u += dt;
      if (st.auto) { if (st.u >= TOTAL + 1500) st.u = 0; }
      else if (st.u >= st.stopAt) { st.u = st.stopAt; st.playing = false; }
      paint(); if (st.playing) st.raf = requestAnimationFrame(tick);
    }
    function settle(u) { cancelAnimationFrame(st.raf); st.playing = false; st.auto = false; st.u = Math.max(0, Math.min(TOTAL - 1, u)); paint(); }
    function playTo(u) { cancelAnimationFrame(st.raf); st.auto = false; if (still.matches) { settle(u); return; }
      st.stopAt = u; st.playing = true; st.last = performance.now(); st.raf = requestAnimationFrame(tick); paint(); }
    // both return false when there is nothing left to do here, so the deck can move on
    function next() { st.manual = null; if (st.auto) { settle(END[phaseOf(st.u)] - 1); return true; }
      if (st.playing) st.u = st.stopAt;
      const k = END.findIndex(e => e - 1 > st.u + EPS);
      if (k < 0) { if (st.playing) { settle(st.u); return true; } return false; }
      if (k === 4) st.kind = "shape";
      playTo(END[k] - 1); return true; }
    function back() { st.manual = null; if (st.auto || st.playing) { const ph = phaseOf(st.u); settle(ph > 0 ? END[ph - 1] - 1 : 0); return true; }
      if (st.u <= 0) return false;
      let target = 0; END.forEach(e => { if (e - 1 < st.u - EPS) target = e - 1; });
      settle(target); return true; }
    const loop = () => { st.manual = null; if (st.auto) { settle(END[phaseOf(st.u)] - 1); return; } cancelAnimationFrame(st.raf); st.kind = "shape";
      if (st.u >= TOTAL - 1 - EPS) st.u = 0; st.auto = true; st.playing = true; st.last = performance.now(); st.raf = requestAnimationFrame(tick); paint(); };
    const press = (g, fn) => { g.addEventListener("click", e => { e.stopPropagation(); fn(e); });
      g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); fn(e); } }); };
    const deck = dir => { if (typeof stepPresentation === "function") stepPresentation(dir); };
    navs.forEach(g => press(g, () => { const dir = +g.dataset.dir; if (!(dir > 0 ? next() : back())) deck(dir); }));
    press(playBtn, loop);
    // a cause card plays the odd call again, with that cause
    kinds.forEach(g => press(g, () => { cancelAnimationFrame(st.raf); st.playing = false; st.auto = false; st.manual = null; st.kind = g.dataset.k; st.u = END[1] - 1; playTo(END[2] - 1); }));
    // the switch shows the whole run with and without the short batch
    press(sw, () => { const on = !dropOn(); cancelAnimationFrame(st.raf); st.playing = false; st.auto = false; st.kind = "shape"; st.manual = on; st.u = END[3] - 1; paint(); });
    window.addEventListener("keydown", e => {
      if (!st.active || document.querySelector("dialog[open]") || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
      const dir = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
      if (!dir) return;
      const here = st.auto || st.playing || (dir > 0 ? st.u < TOTAL - 1 - EPS : st.u > 0);
      if (!here) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (!e.repeat) { if (dir > 0) next(); else back(); }
    }, true);
    const check = () => { const on = !slide.hidden && !stage.hasAttribute("hidden") && !document.hidden;
      if (on && !st.active) { st.active = true; st.manual = null; st.kind = "shape"; settle(0); } else if (!on && st.active) { st.active = false; st.manual = null; settle(st.u); } };
    settle(still.matches ? TOTAL - 1 : 0);
    new MutationObserver(check).observe(slide, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
    document.addEventListener("visibilitychange", () => { if (document.hidden && (st.auto || st.playing)) settle(st.u); });
    const again = slide.querySelector(".ddp-replay");
    if (again) again.addEventListener("click", () => { if (st.active) { st.manual = null; settle(0); } });
    check();
  })();
  /* /SCALE:GUARDS */
}
