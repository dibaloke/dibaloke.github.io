export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:HOST2DEV four lines of code, four moves: what Python sees and what the GPU does. Nothing moves until the viewer asks. */
  (() => {
    const root = document.querySelector("#sc-gpu .sc-hd");
    if (!root) return;
    const slide = root.closest(".slide"), stage = root.closest(".ddp-stage");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const IC = {"cpu": "<rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/><rect x=\"9\" y=\"9\" width=\"6\" height=\"6\" rx=\"1\"/><path d=\"M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2\"/>", "zap": "<path d=\"M13 2 3 14h9l-1 8 10-12h-9l1-8z\"/>", "clock": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6l4 2\"/>"}, INK = "#253850", MUTED = "#718198", EPS = 2, TAXIS = 12.600, GX0 = 164, GX1 = 950, PX = (GX1 - GX0) / TAXIS;
    // per mode: when each move starts in model time, how long it plays, and the bars of the two lanes
    const MODES = {
      on: { ts: [-1, 0, .6, 1.8, 11.5], dur: [900, 900, 1200, 4600], py: [["to()", 0, .6, "a"], ["k1", .6, 1, "a"], ["k2", 1, 1.4, "a"], ["k3", 1.4, 1.8, "a"], ["synchronize(): Python waits", 1.8, 11.5, "w"]],
        gpu: [["copy x over PCIe", .3, 3.3, "c"], ["k1", 3.3, 5.7, "k"], ["k2", 5.7, 8.7, "k"], ["k3", 8.7, 11.5, "k"]], stage: null, copy: [.3, 3.3], launch: 1.8, end: 11.5,
        say: ["A loader worker leaves the batch in page-locked RAM.", "to() only starts the copy and returns; Python moves on.", "model(x) queues three kernels and returns before they run.", "synchronize() makes Python wait until the GPU has finished."] },
      off: { ts: [-1, 0, 4, 5.2, 12.2], dur: [900, 2600, 1200, 3800], py: [["to(): Python waits for the copy", 0, 4, "s"], ["k1", 4, 4.4, "a"], ["k2", 4.4, 4.8, "a"], ["k3", 4.8, 5.2, "a"], ["synchronize(): Python waits", 5.2, 12.2, "w"]],
        gpu: [["copy x over PCIe", 1, 4, "c"], ["k1", 4.2, 6.6, "k"], ["k2", 6.6, 9.6, "k"], ["k3", 9.6, 12.2, "k"]], stage: [0, 1], copy: [1, 4], launch: 5.2, end: 12.2,
        say: ["Without pinning, the batch sits in ordinary, pageable RAM.", "to() first stages the batch, then waits for the whole copy.", "model(x) still only queues the kernels and returns.", "synchronize() makes Python wait until the GPU has finished."] } };
    const FILL = { a: ["#b98343", "#fff"], w: ["url(#sc-hd-hatch)", "#8a4424"], s: ["#a8532f", "#fff"], c: ["#426da9", "#fff"], k: ["#8565ac", "#fff"] };
    const PAGE = [240, 138], PIN = [240, 188], PIPE0 = [326, 196], PIPE1 = [556, 196], HBM = [655, 196];
    const card = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-hd-sh)"/>`;
    const ico = (name, x, y, size, color) => `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="none" stroke="${color}" stroke-width="${48 / size}" stroke-linecap="round" stroke-linejoin="round">${IC[name]}</g>`;
    const badge = (name, cx, cy, fill, stroke, ink) => `<circle cx="${cx}" cy="${cy}" r="14" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>` + ico(name, cx - 7.500, cy - 7.500, 15, ink);
    const sans = (x, y, s, size, fill, extra = "", cls = "ddp-small") => `<text class="${cls}" x="${x}" y="${y}" style="font-size:${size}px;fill:${fill};${extra}">${s}</text>`;
    let cells = "";
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) cells += `<rect class="sc-hd-cell" data-n="${r * 6 + c}" x="${802 + c * 24}" y="${134 + r * 24}" width="19" height="19" rx="4"/>`;
    root.innerHTML = `<defs><filter id="sc-hd-sh" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#253a51" flood-opacity=".1"/></filter>
        <pattern id="sc-hd-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#fdf5f0"/><rect width="2.2" height="7" fill="#f1cdbb"/></pattern>
        <clipPath id="sc-hd-clip"><rect x="${GX0}" y="318" width="0" height="90"/></clipPath></defs>
      ${card(30, 84, 290, 188)}${badge("cpu", 60, 110, "#fbf3e9", "#dcc1a1", "#8f6126")}${sans(82, 115.500, "Host", 15.500, INK, "", "ddp-label")}
      <rect x="46" y="134" width="118" height="42" rx="10" fill="#fbf3e9" stroke="#dcc1a1" stroke-width="1.3"/>${sans(105, 152, "CPU", 13.500, "#8f6126", "text-anchor:middle;font-weight:700", "ddp-label")}${sans(105, 168, "loader workers", 11, "#8f6126", "text-anchor:middle")}
      <g class="sc-hd-ram" data-r="page"><rect x="176" y="118" width="128" height="40" rx="10" fill="#f8fafd" stroke="#c9d4e3" stroke-width="1.3"/>${sans(188, 143, "pageable RAM", 12, "#5e7290", "font-weight:600")}</g>
      <g class="sc-hd-ram" data-r="pin"><rect x="176" y="166" width="128" height="44" rx="10" fill="#edf3fc" stroke="#426da9" stroke-width="1.3"/>${sans(188, 185, "pinned RAM", 12, "#426da9", "font-weight:700")}${sans(188, 201, "page-locked", 10.500, MUTED)}</g>
      <g class="sc-hd-py"><rect x="46" y="226" width="258" height="30" rx="15"/><text class="ddp-small" x="175" y="245" style="font-size:12px"></text></g>
      ${sans(441, 172, "PCIe: about 32 GB/s", 13, "#426da9", "text-anchor:middle;font-weight:700", "ddp-tag")}${sans(441, 226, "the narrow part", 12, MUTED, "text-anchor:middle")}
      <path d="M326 188H556M326 204H556" stroke="#9fb6d6" stroke-width="1.6" stroke-linecap="round"/><path class="pipe" d="M330 196H552" stroke="#426da9" stroke-width="3" stroke-dasharray="7 9" stroke-linecap="round" opacity=".25"/>
      ${card(560, 84, 410, 188)}${badge("zap", 590, 110, "#f3eef9", "#c2b2d5", "#6a4a96")}${sans(612, 115.500, "GPU", 15.500, INK, "", "ddp-label")}
      <rect x="580" y="130" width="150" height="118" rx="12" fill="#ecf7f5" stroke="#a9d3cf" stroke-width="1.4"/>${sans(655, 156, "HBM", 17, "#287a78", "text-anchor:middle", "ddp-label")}${sans(655, 236, "40 or 80 GB", 11.500, MUTED, "text-anchor:middle")}
      <rect x="790" y="124" width="162" height="110" rx="12" fill="#f3eef9" stroke="#c2b2d5" stroke-width="1.4"/>${cells}${sans(871, 252, "cores, in SMs", 11.500, MUTED, "text-anchor:middle")}
      <path d="M736 180H784M784 196H736" stroke="#287a78" stroke-width="1.8" stroke-linecap="round" fill="none"/><path d="M779 176l5 4l-5 4M741 192l-5 4l5 4" stroke="#287a78" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      ${sans(760, 155, "1.5–2", 11.500, "#287a78", "text-anchor:middle;font-weight:700")}${sans(760, 169, "TB/s", 11.500, "#287a78", "text-anchor:middle;font-weight:700")}<circle class="shuttle" cx="760" cy="188" r="4.500" fill="#287a78" opacity="0"/>
      <g class="tok" opacity="0"><rect x="-17" y="-13" width="34" height="26" rx="7" fill="#fff" stroke="#253850" stroke-width="1.8"/><text class="ddp-mono" y="4.500" text-anchor="middle" style="font-size:12px;fill:#253850;font-weight:700">x</text></g>
      ${card(30, 284, 940, 170)}${badge("clock", 60, 308, "#edf3fc", "#9fb6d6", "#426da9")}${sans(82, 313.500, "What Python sees, what the GPU does", 15.500, INK, "", "ddp-label")}
      ${sans(152, 344, "Python thread", 12.500, INK, "text-anchor:end;font-weight:650")}<rect x="${GX0}" y="326" width="${GX1 - GX0}" height="28" rx="8" fill="#f3f6fa"/>
      ${sans(152, 386, "GPU stream", 12.500, INK, "text-anchor:end;font-weight:650")}<rect x="${GX0}" y="368" width="${GX1 - GX0}" height="28" rx="8" fill="#f3f6fa"/>
      <g clip-path="url(#sc-hd-clip)" class="bars"></g><path class="head" d="" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" opacity="0"/>
      <g class="sc-hd-flag" data-f="a"><path class="pole" d="" stroke="#a8532f" stroke-width="1.6" stroke-dasharray="3 3"/><rect class="pill" y="412" width="236" height="26" rx="13" fill="#fdf1ea" stroke="#e0a98d" stroke-width="1.2"/><text class="ddp-small lab" y="429.500" text-anchor="middle" style="font-size:12px;fill:#8a4424;font-weight:650">a timer here saw only the launches</text></g>
      <g class="sc-hd-flag" data-f="b"><path class="pole" d="" stroke="#287a78" stroke-width="1.6" stroke-dasharray="3 3"/><rect class="pill" y="412" width="212" height="26" rx="13" fill="#ecf7f5" stroke="#348b88" stroke-width="1.2"/><text class="ddp-small lab" y="429.500" text-anchor="middle" style="font-size:12px;fill:#1d6360;font-weight:650">a timer here saw the real work</text></g>
      ${card(30, 466, 940, 56)}
      <g class="sc-bk-btn sc-hd-nav" role="button" tabindex="0" data-dir="-1" aria-label="Previous line"><rect x="46" y="478" width="66" height="32" rx="10"/><text x="79" y="499">Back</text></g>
      <g class="sc-bk-btn sc-hd-nav is-next" role="button" tabindex="0" data-dir="1" aria-label="Next line"><rect x="120" y="478" width="74" height="32" rx="10"/><text x="157" y="499">Next</text></g>
      <text class="ddp-small say0" x="210" y="499" style="fill:${INK};font-size:14px"></text>
      ${sans(852, 491.500, "pin_memory and", 11.500, MUTED, "text-anchor:end")}${sans(852, 505.500, "non_blocking", 11.500, MUTED, "text-anchor:end")}
      <g class="sc-bk-btn sc-hd-sw" role="switch" tabindex="0" aria-checked="true" aria-label="pin_memory and non_blocking"><rect class="track" x="860" y="484" width="40" height="22" rx="11"/><circle cx="871" cy="495" r="8"/></g>
      <g class="sc-bk-btn sc-bk-play" role="button" tabindex="0" aria-label="Loop the four lines automatically" data-on="0"><title>Loop</title><circle cx="934" cy="494" r="15"/>
        <path data-ic="play" d="M930 487 l10.500 7 l-10.500 7 Z" fill="#fff"/><path data-ic="pause" d="M929.500 488 v12 M938.500 488 v12" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/></g>`;
    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
    const bars = q(".bars"), clip = q("#sc-hd-clip rect"), head = q(".head"), tok = q(".tok"), pipe = q(".pipe"), shuttle = q(".shuttle"), py = q(".sc-hd-py"), cellsEl = all(".sc-hd-cell"), rams = all(".sc-hd-ram");
    const flags = { a: q('.sc-hd-flag[data-f="a"]'), b: q('.sc-hd-flag[data-f="b"]') }, say = q(".say0"), sw = q(".sc-hd-sw"), playBtn = q(".sc-bk-play"), navs = all(".sc-hd-nav");
    const lines = [...slide.querySelectorAll('.dino-code [data-dino-step="1"] .wsi-code-line')];
    const vals = lines.slice(0, 2).map(l => [...l.querySelectorAll(".wsi-code-value")].pop()), note = lines[1] && lines[1].querySelector(".walk-comment");
    const st = { mode: "on", u: 0, playing: false, auto: false, raf: 0, last: 0, active: false, stopAt: 0 };
    let M, END, TOTAL;
    const X = t => GX0 + t * PX, lerp = (a, b, e) => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e], cl = x => Math.max(0, Math.min(1, x));
    function build() {
      M = MODES[st.mode]; END = M.dur.map((d, i) => M.dur.slice(0, i + 1).reduce((a, b) => a + b, 0)); TOTAL = END[3];
      const bar = (b, y) => { const x = X(b[1]) + .8, w = (b[2] - b[1]) * PX - 1.6, c = FILL[b[3]];
        return `<rect x="${x}" y="${y}" width="${w}" height="28" rx="7" fill="${c[0]}"${b[3] === "w" ? ' stroke="#e7c2b0"' : ""}/>` + (w > b[0].length * 6.400 + 10 ? sans(x + w / 2, y + 18.500, b[0], 11.500, c[1], "text-anchor:middle;font-weight:650") : ""); };
      bars.innerHTML = M.py.map(b => bar(b, 326)).join("") + M.gpu.map(b => bar(b, 368)).join("");
      const place = (f, t, w, right) => { const x = X(t); f.querySelector(".pole").setAttribute("d", `M${x} 322V412`); const px = right ? x - w : x; f.querySelector(".pill").setAttribute("x", Math.min(GX1 - w, Math.max(GX0, px))); f.querySelector(".lab").setAttribute("x", Math.min(GX1 - w, Math.max(GX0, px)) + w / 2); };
      place(flags.a, M.launch, 236, X(M.launch) + 236 > X(M.end) - 212 - 12); place(flags.b, M.end, 212, true);
      // the code on the right follows the switch
      vals.forEach(v => { if (v) v.textContent = st.mode === "on" ? "True" : "False"; }); if (note) note.textContent = st.mode === "on" ? "# async copy" : "# blocks until copied";
      sw.setAttribute("aria-checked", String(st.mode === "on"));
    }
    const phaseOf = u => { let k = 0; while (k < 3 && u >= END[k]) k++; return k; };
    const timeOf = u => { const k = phaseOf(u), s0 = k ? END[k - 1] : 0; return M.ts[k] + cl((u - s0) / M.dur[k]) * (M.ts[k + 1] - M.ts[k]); };
    function paint() {
      const u = st.u, ph = phaseOf(u), rest = u <= 0 && !st.playing, t = timeOf(u), done = t >= M.end - .02;
      clip.setAttribute("width", Math.max(0, t) * PX); head.setAttribute("opacity", t > 0 && !done ? .8 : 0); head.setAttribute("d", `M${X(Math.max(0, t))} 320V402`);
      flags.a.dataset.on = t >= M.launch - .02 ? 1 : 0; flags.b.dataset.on = done ? 1 : 0;
      // where the batch is
      const home = st.mode === "on" ? PIN : PAGE; let pos = home, op = rest ? 0 : cl(t + 1);
      if (M.stage && t > M.stage[0]) pos = lerp(PAGE, PIN, cl((t - M.stage[0]) / (M.stage[1] - M.stage[0])));
      const c = cl((t - M.copy[0]) / (M.copy[1] - M.copy[0]));
      if (c > 0) pos = c < .12 ? lerp(PIN, PIPE0, c / .12) : c < .88 ? lerp(PIPE0, PIPE1, (c - .12) / .76) : lerp(PIPE1, HBM, (c - .88) / .12);
      tok.setAttribute("transform", `translate(${pos[0].toFixed(1)} ${pos[1].toFixed(1)})`); tok.setAttribute("opacity", op);
      pipe.setAttribute("opacity", c > 0 && c < 1 ? .9 : .25); pipe.setAttribute("stroke-dashoffset", (-t * 46).toFixed(1));
      rams.forEach(r => { r.dataset.on = !rest && c <= 0 && (r.dataset.r === "pin" ? (st.mode === "on" || (M.stage && t >= M.stage[1])) : st.mode === "off" && t < M.stage[1]) ? 1 : 0; });
      // the kernels at work
      const k = done ? -1 : M.gpu.findIndex(b => b[3] === "k" && t >= b[1] && t < b[2]);
      cellsEl.forEach((el, n) => { el.dataset.on = k >= 0 && (n * 7 + k * 5 + Math.floor(t * 5)) % 3 === 0 ? 1 : 0; });
      shuttle.setAttribute("opacity", k >= 0 ? .9 : 0); if (k >= 0) { const s = (Math.sin(t * 9) + 1) / 2; shuttle.setAttribute("cx", 740 + s * 40); shuttle.setAttribute("cy", 188); }
      // what Python is doing
      const pb = M.py.find(b => t >= b[1] && t < b[2]), tone = rest || t < 0 ? "" : done ? "go" : !pb ? "" : pb[3] === "s" ? "stop" : pb[3] === "w" ? "wait" : "go";
      py.dataset.tone = tone; py.querySelector("text").textContent = rest ? "Python: not started" : t < 0 ? "Python: about to call to()" : done ? "Python: the GPU is done, carry on" : pb[3] === "s" ? "Python: blocked inside to()" : pb[3] === "w" ? "Python: waiting in synchronize()" : pb[0] === "to()" ? "Python: to() has returned already" : "Python: queues kernels, moves on";
      lines.forEach((l, i) => l.classList.toggle("sc-hd-on", !rest && st.active && i === ph));
      say.textContent = rest ? "Four lines of code. Press → or Next to run them one by one." : M.say[ph];
      playBtn.dataset.on = st.auto ? "1" : "0";
      navs.forEach(n => { n.dataset.end = !st.auto && !st.playing && (+n.dataset.dir < 0 ? u <= 0 : u >= TOTAL - 1 - EPS) ? 1 : 0; });
    }
    function tick(now) {
      if (!st.playing) return;
      const dt = Math.max(0, Math.min(64, now - st.last)); st.last = now; st.u += dt;
      if (st.auto) { if (st.u >= TOTAL + 900) st.u = 0; }
      else if (st.u >= st.stopAt) { st.u = st.stopAt; st.playing = false; }
      paint(); if (st.playing) st.raf = requestAnimationFrame(tick);
    }
    function settle(u) { cancelAnimationFrame(st.raf); st.playing = false; st.auto = false; st.u = Math.max(0, Math.min(TOTAL - 1, u)); paint(); }
    function playTo(u) { cancelAnimationFrame(st.raf); st.auto = false; if (still.matches) { settle(u); return; }
      st.stopAt = u; st.playing = true; st.last = performance.now(); st.raf = requestAnimationFrame(tick); paint(); }
    // both return false when there is nothing left to do here, so the deck can move on
    function next() { if (st.auto) { settle(END[phaseOf(st.u)] - 1); return true; }
      if (st.playing) st.u = st.stopAt;
      const k = END.findIndex(e => e - 1 > st.u + EPS);
      if (k < 0) { if (st.playing) { settle(st.u); return true; } return false; }
      playTo(END[k] - 1); return true; }
    function back() { if (st.auto || st.playing) { const ph = phaseOf(st.u); settle(ph > 0 ? END[ph - 1] - 1 : 0); return true; }
      if (st.u <= 0) return false;
      let target = 0; END.forEach(e => { if (e - 1 < st.u - EPS) target = e - 1; });
      settle(target); return true; }
    const loop = () => { if (st.auto) { settle(END[phaseOf(st.u)] - 1); return; } cancelAnimationFrame(st.raf);
      if (st.u >= TOTAL - 1 - EPS) st.u = 0; st.auto = true; st.playing = true; st.last = performance.now(); st.raf = requestAnimationFrame(tick); paint(); };
    const press = (g, fn) => { g.addEventListener("click", e => { e.stopPropagation(); fn(e); });
      g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); fn(e); } }); };
    const deck = dir => { if (typeof stepPresentation === "function") stepPresentation(dir); };
    navs.forEach(g => press(g, () => { const dir = +g.dataset.dir; if (!(dir > 0 ? next() : back())) deck(dir); }));
    press(playBtn, loop);
    // flipping the switch shows the finished timeline of the other way, so the two can be compared
    press(sw, () => { cancelAnimationFrame(st.raf); st.playing = false; st.auto = false; st.mode = st.mode === "on" ? "off" : "on"; build(); settle(TOTAL - 1); });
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
      if (on && !st.active) { st.active = true; settle(0); }
      else if (!on && st.active) { st.active = false; if (st.mode !== "on") { st.mode = "on"; build(); } settle(0); } };   // leaving puts the code back as written
    build(); settle(still.matches ? TOTAL - 1 : 0);
    new MutationObserver(check).observe(slide, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
    document.addEventListener("visibilitychange", () => { if (document.hidden && (st.auto || st.playing)) settle(st.u); });
    const again = slide.querySelector(".ddp-replay");
    if (again) again.addEventListener("click", () => { if (st.active) settle(0); });
    check();
  })();
  /* /SCALE:HOST2DEV */
}
