export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:STAGES six slides through three stages, stage by stage and streaming: nothing moves until the viewer asks */
  (() => {
    const root = document.querySelector("#sc-raydata .sc-rw");
    if (!root) return;
    const slide = root.closest(".slide"), stage = root.closest(".ddp-stage");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const IC = {"cpu": "<rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/><rect x=\"9\" y=\"9\" width=\"6\" height=\"6\" rx=\"1\"/><path d=\"M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2\"/>", "zap": "<path d=\"M13 2 3 14h9l-1 8 10-12h-9l1-8z\"/>", "save": "<path d=\"M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z\"/><path d=\"M17 21v-8H7v8\"/><path d=\"M7 3v5h8\"/>", "clock": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6l4 2\"/>"}, N = 6, R = 1, WR = 0.4, ENC = { 1: 1.8, 2: 0.9, 4: 0.45 }, DA = 5600, EPS = 2, INK = "#253850", MUTED = "#718198";
    const TONE = { cpu: ["#b98343", "#fbf3e9", "#dcc1a1", "#8f6126"], gpu: ["#8565ac", "#f3eef9", "#c2b2d5", "#6a4a96"], io: ["#348b88", "#ecf7f5", "#a9d3cf", "#287a78"] };
    const LANES = [{ key: "a", y: 78, title: "Stage by stage", sub: "finish each stage for every slide first" }, { key: "b", y: 292, title: "Streaming", sub: "a block moves on as soon as it is ready" }];
    const ST = [{ k: "cpu", x: 140, w: 226, ic: "cpu", t: "CPUs", s: "read and tile", sx: 286, sw: 70 }, { k: "gpu", x: 474, w: 226, ic: "zap", t: "GPUs", s: "encode", sx: 620, sw: 70 }, { k: "io", x: 808, w: 146, ic: "save", t: "storage", s: "", sx: 914, sw: 32 }];
    const GX0 = 140, GX1 = 954;
    const card = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-rw-sh)"/>`;
    const ico = (name, x, y, size, color) => `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="none" stroke="${color}" stroke-width="${48 / size}" stroke-linecap="round" stroke-linejoin="round">${IC[name]}</g>`;
    const badge = (name, cx, cy, t, r = 13) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${t[1]}" stroke="${t[2]}" stroke-width="1.3"/>` + ico(name, cx - r * .55, cy - r * .55, r * 1.1, t[3]);
    const sans = (x, y, s, size, fill, extra = "", cls = "ddp-small") => `<text class="${cls}" x="${x}" y="${y}" style="font-size:${size}px;fill:${fill};${extra}">${s}</text>`;
    const ease = x => x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3), lerp = (a, b, e) => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
    const set = (el, k, v) => { if (el.dataset[k] !== String(v)) el.dataset[k] = v; }, txt = (el, s) => { if (el.textContent !== s) el.textContent = s; };

    let html = `<defs><filter id="sc-rw-sh" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#253a51" flood-opacity=".1"/></filter>
      <pattern id="sc-rw-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#fdf5f0"/><rect width="2.2" height="7" fill="#f1cdbb"/></pattern>
      ${LANES.map(l => `<clipPath id="sc-rw-clip-${l.key}"><rect x="${GX0}" y="${l.y + 124}" width="0" height="66"/></clipPath>`).join("")}</defs>`;
    LANES.forEach((l, li) => { const y = l.y, sy = y + 46, good = li === 1;
      html += `<g class="sc-rw-lane" data-l="${l.key}">${card(30, y, 940, 204)}${badge(good ? "zap" : "clock", 60, y + 25, good ? TONE.io : ["", "#fdf1ea", "#e7c2b0", "#a8532f"])}
        ${sans(82, y + 30.500, l.title, 16, INK, "", "ddp-label")}${sans(88 + l.title.length * 8.700, y + 30, l.sub, 12.500, MUTED)}
        <g class="sc-rw-chip" data-c="time"><rect x="${good ? 482 : 564}" y="${y + 13}" width="${good ? 196 : 114}" height="25" rx="12.500"/><text x="${good ? 580 : 621}" y="${y + 30}"></text></g>
        <g class="sc-rw-chip" data-c="kept"><rect x="686" y="${y + 13}" width="140" height="25" rx="12.500"/><text x="756" y="${y + 30}"></text></g>
        <g class="sc-rw-chip" data-c="idle"><rect x="834" y="${y + 13}" width="120" height="25" rx="12.500"/><text x="894" y="${y + 30}"></text></g>
        <rect x="46" y="${sy}" width="86" height="66" rx="11" fill="#f8fafd" stroke="#e1e7ef" stroke-width="1.2"/>${sans(89, sy + 15, "slides", 10.500, MUTED, "text-anchor:middle")}`;
      ST.forEach((s, k) => { const t = TONE[s.k];
        html += `<g class="sc-rw-st" data-k="${s.k}" style="--k:${t[0]};--f:${t[1]}"><rect class="box" x="${s.x}" y="${sy}" width="${s.w}" height="66" rx="12"/>${badge(s.ic, s.x + 24, sy + 33, t)}
          ${sans(s.x + 45, sy + 29, s.t, 13.500, t[3], "font-weight:700", "ddp-label")}<text class="ddp-small sub" x="${s.x + 45}" y="${sy + 46}" style="font-size:11.5px;fill:${MUTED}">${s.s}</text>
          <rect class="slot" x="${s.sx}" y="${sy + 14}" width="${s.sw}" height="38" rx="9"/><text class="ddp-small idle" x="${s.sx + s.sw / 2}" y="${sy + 37}">${s.sw > 40 ? "idle" : ""}</text></g>`;
        if (k < 2) html += `<rect x="${s.x + s.w + 8}" y="${sy}" width="92" height="66" rx="11" fill="#f8fafd" stroke="#e1e7ef" stroke-width="1.2" stroke-dasharray="4 4"/>${sans(s.x + s.w + 54, sy + 15, k ? "features kept" : "tiles kept", 10.500, MUTED, "text-anchor:middle")}`; });
      html += `<g class="dyn"></g><g class="gantt">${["CPUs", "GPUs", "write"].map((n, r) => sans(132, y + 139 + r * 19, n, 11, MUTED, "text-anchor:end") + `<rect x="${GX0}" y="${y + 128 + r * 19}" width="${GX1 - GX0}" height="14" rx="5" fill="#f3f6fa"/>`).join("")}
        <g clip-path="url(#sc-rw-clip-${l.key})" class="bars"></g><path class="fin" d="" stroke="${INK}" stroke-width="1.6" stroke-dasharray="3 3" opacity="0"/><rect class="sc-rw-hit" x="${GX0}" y="${y + 123}" width="${GX1 - GX0}" height="66"><title>Jump to this moment</title></rect></g></g>`; });
    html += `${card(30, 506, 940, 56)}
      <g class="sc-bk-btn sc-rw-nav" role="button" tabindex="0" data-dir="-1" aria-label="Previous move"><rect x="46" y="518" width="66" height="32" rx="10"/><text x="79" y="539">Back</text></g>
      <g class="sc-bk-btn sc-rw-nav is-next" role="button" tabindex="0" data-dir="1" aria-label="Next move"><rect x="120" y="518" width="74" height="32" rx="10"/><text x="157" y="539">Next</text></g>
      <text class="ddp-small say0" x="210" y="539" style="fill:${INK};font-size:14px"></text>
      ${sans(742, 538.500, "GPU encoders", 12.500, MUTED, "text-anchor:end")}
      ${[1, 2, 4].map((k, i) => `<g class="sc-bk-btn sc-bk-seg" role="button" tabindex="0" data-k="${k}" aria-label="${k} GPU encoders"><rect x="${752 + i * 48}" y="519" width="42" height="30" rx="10"/><text x="${773 + i * 48}" y="539.500" text-anchor="middle">${k}</text></g>`).join("")}
      <g class="sc-bk-btn sc-bk-play" role="button" tabindex="0" aria-label="Loop all three moves automatically" data-on="0"><title>Loop</title><circle cx="934" cy="534" r="15"/>
        <path data-ic="play" d="M930 527 l10.500 7 l-10.500 7 Z" fill="#fff"/><path data-ic="pause" d="M929.500 528 v12 M938.500 528 v12" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/></g>`;
    root.innerHTML = html;
    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
    const lanes = LANES.map(l => { const g = q(`.sc-rw-lane[data-l="${l.key}"]`); return { ...l, g, dyn: g.querySelector(".dyn"), bars: g.querySelector(".bars"), fin: g.querySelector(".fin"), clip: q(`#sc-rw-clip-${l.key} rect`),
      st: [...g.querySelectorAll(".sc-rw-st")], chip: Object.fromEntries([...g.querySelectorAll(".sc-rw-chip")].map(c => [c.dataset.c, c])), sub: g.querySelector('.sc-rw-st[data-k="io"] .sub') }; });
    const say = q(".say0"), playBtn = q(".sc-bk-play"), navs = all(".sc-rw-nav"), segs = all(".sc-bk-seg");
    const st = { k: 2, u: 0, playing: false, auto: false, raf: 0, last: 0, active: false, stopAt: 0 };
    let P, END, TOTAL, SX;

    function plan() {
      const e = ENC[st.k], A = [], B = []; let ee = 0, we = 0;
      for (let i = 0; i < N; i++) A.push({ r: [i * R, (i + 1) * R], e: [N * R + i * e, N * R + (i + 1) * e], w: [N * R + N * e + i * WR, N * R + N * e + (i + 1) * WR] });
      for (let i = 0; i < N; i++) { const r = [i * R, (i + 1) * R], es = Math.max(r[1], ee); ee = es + e; const ws = Math.max(ee, we); we = ws + WR; B.push({ r, e: [es, ee], w: [ws, we] }); }
      P = { a: A, b: B, Ta: A[N - 1].w[1], Tb: B[N - 1].w[1] };
      const DB = DA * P.Tb / P.Ta; END = [DA, DA + DB, DA + DB + DA]; TOTAL = END[2]; SX = (GX1 - GX0) / P.Ta;
      lanes.forEach(l => { const S = P[l.key], T = P["T" + l.key], y = l.y; let b = "";
        ["r", "e", "w"].forEach((key, r) => { b += `<rect x="${GX0}" y="${y + 128 + r * 19}" width="${T * SX}" height="14" rx="5" fill="url(#sc-rw-hatch)"/>`;
          S.forEach(s => { b += `<rect x="${GX0 + s[key][0] * SX + .6}" y="${y + 128 + r * 19}" width="${Math.max(1.5, (s[key][1] - s[key][0]) * SX - 1.2)}" height="14" rx="4.500" fill="${TONE[["cpu", "gpu", "io"][r]][0]}"/>`; }); });
        l.bars.innerHTML = b; l.fin.setAttribute("d", `M${GX0 + T * SX} ${y + 121} V${y + 190}`);
        l.dyn.innerHTML = Array.from({ length: N }, (_, i) => `<g class="sc-rw-tok"><rect x="-10" y="-8" width="20" height="16" rx="5"/><text y="3.800">${i + 1}</text></g>`).join(""); l.toks = [...l.dyn.children]; });
      segs.forEach(sg => sg.setAttribute("aria-pressed", String(+sg.dataset.k === st.k)));
    }
    const phaseOf = u => u < END[0] ? 0 : u < END[1] ? 1 : 2;
    const times = u => u < END[0] ? [P.Ta * u / DA, -1] : u < END[1] ? [P.Ta, P.Tb * (u - END[0]) / (END[1] - END[0])] : [P.Ta * (u - END[1]) / DA, Math.min(P.Tb, P.Ta * (u - END[1]) / DA)];
    const slotOf = (l, where, n, i) => { const sy = l.y + 46;
      if (where === "src") return [62 + (i % 3) * 27, sy + 32 + Math.floor(i / 3) * 20];
      if (where === "ba" || where === "bb") { const x0 = where === "ba" ? 393 : 727; return [x0 + (n % 3) * 27, sy + 32 + Math.floor(n / 3) * 20]; }
      const s = ST[{ cpu: 0, gpu: 1, io: 2 }[where]]; return [s.sx + s.sw / 2, sy + 33]; };

    function drawLane(l, t, off) {
      const S = P[l.key], T = P["T" + l.key]; let tt = Math.max(0, Math.min(T, t)); if (T - tt < .02) tt = T;
      set(l.g, "off", off ? 1 : 0);
      const where = S.map(s => tt < s.r[0] ? "src" : tt < s.r[1] ? "cpu" : tt < s.e[0] ? "ba" : tt < s.e[1] ? "gpu" : tt < s.w[0] ? "bb" : tt < s.w[1] ? "io" : "done");
      const busy = { cpu: false, gpu: false, io: false }; let na = 0, nb = 0;
      S.forEach((s, i) => { const w = where[i], g = l.toks[i]; let pos, op = 1, tone = null;
        if (w === "done") { pos = slotOf(l, "io"); op = 1 - ease((tt - s.w[1]) / .25); if (tt >= T) op = 0; }
        else { const n = w === "ba" ? na++ : w === "bb" ? nb++ : 0, enter = { src: -9, cpu: s.r[0], ba: s.r[1], gpu: s.e[0], bb: s.e[1], io: s.w[0] }[w];
          const from = { src: "src", cpu: "src", ba: "cpu", gpu: s.e[0] > s.r[1] + 1e-6 ? "ba" : "cpu", bb: "gpu", io: s.w[0] > s.e[1] + 1e-6 ? "bb" : "gpu" }[w];
          pos = lerp(slotOf(l, from, 0, i), slotOf(l, w, n, i), ease((tt - enter) / .22)); if (busy[w] !== undefined) { busy[w] = true; tone = TONE[w][0]; } else if (w !== "src") tone = TONE[w === "ba" ? "cpu" : "gpu"][0]; }
        g.setAttribute("transform", `translate(${pos[0].toFixed(1)} ${pos[1].toFixed(1)})`); g.style.opacity = op; if (tone) g.style.setProperty("--k", tone); else g.style.removeProperty("--k"); });
      const live = !off && tt > 0 && tt < T;
      l.st.forEach(g => set(g, "st", live && busy[g.dataset.k] ? "b" : live ? "i" : ""));
      const done = S.filter(s => tt >= s.w[1]).length; txt(l.sub, `${done} / ${N} done`);
      l.clip.setAttribute("width", off ? 0 : tt * SX); l.fin.setAttribute("opacity", !off && tt >= T ? .7 : 0);
      // what is kept in memory, and how long the GPUs have waited
      // in memory: every block that has been read and is not yet written
      let peak = 0; const held = x => S.filter(s => x >= s.r[1] && x < s.w[1]).length;
      S.forEach(s => { if (s.r[1] <= tt + 1e-6) peak = Math.max(peak, held(s.r[1] + 1e-6)); });
      const gb = S.reduce((a, s) => a + Math.max(0, Math.min(tt, s.e[1]) - s.e[0]), 0), idle = tt > 0 ? Math.round((1 - gb / tt) * 100) : 0, fin = !off && tt >= T;
      const c = l.chip, speed = P.Ta / P.Tb;
      txt(c.time.querySelector("text"), off ? "not started" : fin ? (l.key === "b" ? `done at ${T.toFixed(1)}: ${speed.toFixed(1)}× sooner` : `done at ${T.toFixed(1)}`) : `time ${tt.toFixed(1)}`);
      txt(c.kept.querySelector("text"), off ? "–" : fin ? `peak in memory: ${peak}` : `in memory now: ${held(tt)}`);
      txt(c.idle.querySelector("text"), off || tt <= 0 ? "–" : `GPUs idle ${idle}%`);
      set(c.time, "tone", fin ? (l.key === "b" ? "good" : "bad") : ""); set(c.kept, "tone", fin ? (peak > 2 ? "bad" : "good") : ""); set(c.idle, "tone", fin ? (idle > 40 ? "bad" : "good") : "");
    }
    function paint() {
      const u = st.u, ph = phaseOf(u), rest = u <= 0 && !st.playing, [ta, tb] = times(u);
      drawLane(lanes[0], ta, false); drawLane(lanes[1], tb, tb < 0);
      const LINES = ["Each stage waits for the one before, and its hardware sits idle.", "A block moves on as soon as it is ready, so the stages overlap.",
        `Same work, same hardware: streaming is done ${(P.Ta / P.Tb).toFixed(1)}× sooner.`];
      txt(say, rest ? "Six slides, three stages. Press → or Next to run them." : LINES[ph]);
      playBtn.dataset.on = st.auto ? "1" : "0";
      navs.forEach(g => set(g, "end", !st.auto && !st.playing && (+g.dataset.dir < 0 ? u <= 0 : u >= TOTAL - 1 - EPS) ? 1 : 0));
    }
    function tick(now) {
      if (!st.playing) return;
      const dt = Math.min(64, now - st.last); st.last = now; st.u += dt;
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
      if (k > 0 && st.u < END[k - 1]) st.u = END[k - 1];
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
    // more or fewer encoders: show the finished race, so the two totals can be compared at a glance
    segs.forEach(g => press(g, () => { cancelAnimationFrame(st.raf); st.playing = false; st.auto = false; st.k = +g.dataset.k; plan(); settle(TOTAL - 1); }));
    // click a schedule to put both lanes at that moment of the race
    all(".sc-rw-hit").forEach(h => h.addEventListener("click", e => { e.stopPropagation(); const svg = root.ownerSVGElement, p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
      const x = p.matrixTransform(root.getScreenCTM().inverse()).x; settle(END[1] + Math.max(0, Math.min(1, (x - GX0) / (GX1 - GX0))) * DA); }));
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
      if (on && !st.active) { st.active = true; settle(0); } else if (!on && st.active) { st.active = false; settle(st.u); } };
    plan(); settle(still.matches ? TOTAL - 1 : 0);
    new MutationObserver(check).observe(slide, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
    document.addEventListener("visibilitychange", () => { if (document.hidden && (st.auto || st.playing)) settle(st.u); });
    const again = slide.querySelector(".ddp-replay");
    if (again) again.addEventListener("click", () => { if (st.active) settle(0); });
    check();
  })();
  /* /SCALE:STAGES */

  /* SCALE:FEED CPU workers fill an object store; four training workers pull blocks from it. Nothing moves until the viewer asks. */
  (() => {
    const root = document.querySelector("#sc-raydata .sc-rt");
    if (!root) return;
    const slide = root.closest(".slide"), stage = root.closest(".ddp-stage");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const IC = {"cpu": "<rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/><rect x=\"9\" y=\"9\" width=\"6\" height=\"6\" rx=\"1\"/><path d=\"M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2\"/>"}, INK = "#253850", MUTED = "#718198", MAXC = 8, W = 4, CAP = 8, MAKE = 1.6, USE = 1, UNIT = 900, RUN = 10;
    const RANK = [["#426da9", "#edf3fc"], ["#348b88", "#ecf7f5"], ["#8565ac", "#f3eef9"], ["#b98343", "#fbf3e9"]];
    const card = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-rt-sh)"/>`;
    const ico = (name, x, y, size, color) => `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="none" stroke="${color}" stroke-width="${48 / size}" stroke-linecap="round" stroke-linejoin="round">${IC[name]}</g>`;
    const sans = (x, y, s, size, fill, extra = "", cls = "ddp-small") => `<text class="${cls}" x="${x}" y="${y}" style="font-size:${size}px;fill:${fill};${extra}">${s}</text>`;
    const chipG = (x, y, w, h, c) => [0.21, 0.5, 0.79].map(f => `<path d="M${x + w * f} ${y}v-5M${x + w * f} ${y + h}v5" stroke="${c[0]}" stroke-width="2.2" stroke-linecap="round"/>`).join("")
      + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${c[1]}" stroke="${c[0]}" stroke-width="1.6"/><rect x="${x + 3.5}" y="${y + 3.5}" width="${w - 7}" height="${h - 7}" rx="6" fill="none" stroke="#fff" stroke-opacity=".9"/>`;
    const CX = i => 46 + i * 114, WX = j => 30 + j * 238, SLOT = k => [246 + k * 34, 257], SPLIT = [806, 257], WORK = j => [WX(j) + 38, 427];
    let html = `<defs><filter id="sc-rt-sh" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#253a51" flood-opacity=".1"/></filter>
      <pattern id="sc-rt-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#fdf5f0"/><rect width="2.2" height="7" fill="#f1cdbb"/></pattern></defs>
      ${card(30, 78, 940, 132)}<circle cx="60" cy="104" r="13" fill="#fbf3e9" stroke="#dcc1a1" stroke-width="1.3"/>${ico("cpu", 52.800, 96.800, 14.400, "#8f6126")}
      ${sans(82, 109.500, "CPU nodes: read, tile and encode", 15.500, INK, "", "ddp-label")}${sans(764, 108.500, "CPU workers", 12.500, MUTED, "text-anchor:end")}
      ${[2, 4, 8].map((c, i) => `<g class="sc-bk-btn sc-bk-seg" role="button" tabindex="0" data-c="${c}" aria-label="${c} CPU workers"><rect x="${774 + i * 48}" y="90" width="42" height="28" rx="10"/><text x="${795 + i * 48}" y="109.500" text-anchor="middle">${c}</text></g>`).join("")}`;
    for (let i = 0; i < MAXC; i++) { const x = CX(i);
      html += `<g class="sc-rt-cpu" data-i="${i}"><rect class="box" x="${x}" y="128" width="106" height="68" rx="11"/>${ico("cpu", x + 10, 137, 16, "#8f6126")}${sans(x + 32, 150, "worker " + i, 11.500, INK, "font-weight:650")}
        <rect x="${x + 10}" y="162" width="86" height="9" rx="4.500" fill="#f3f6fa"/><rect class="bar" x="${x + 10}" y="162" width="0" height="9" rx="4.500" fill="#b98343"/><text class="ddp-small state" x="${x + 10}" y="187"></text></g>`; }
    html += `${card(30, 222, 940, 70)}${sans(52, 252, "Object store", 13.500, INK, "font-weight:700", "ddp-label")}<text class="ddp-small count" x="52" y="270" style="font-size:11.5px"></text>
      ${Array.from({ length: CAP }, (_, k) => `<rect x="${SLOT(k)[0] - 14}" y="243" width="28" height="28" rx="7" fill="#f8fafd" stroke="#d6deea" stroke-width="1.1" stroke-dasharray="3 3"/>`).join("")}
      <rect x="724" y="243" width="164" height="28" rx="14" fill="#ecf7f5" stroke="#a9d3cf" stroke-width="1.3"/><text class="ddp-mono" x="806" y="261.500" text-anchor="middle" style="font-size:11.5px;fill:#287a78;font-weight:650">streaming_split(4)</text>`;
    for (let j = 0; j < W; j++) { const x = WX(j), c = RANK[j];
      html += `<path d="M${SPLIT[0]} 273 C${SPLIT[0]} 300 ${x + 113} 292 ${x + 113} 318" fill="none" stroke="${c[0]}" stroke-width="2" stroke-dasharray="4 5" stroke-linecap="round" opacity=".55"/>
        <g class="sc-rt-w" data-j="${j}" style="--k:${c[0]};--f:${c[1]}"><rect class="card" x="${x}" y="320" width="226" height="140" rx="14" filter="url(#sc-rt-sh)"/>${chipG(x + 14, 340, 66, 36, c)}
        <text class="ddp-chip-label" x="${x + 47}" y="363.500" text-anchor="middle" style="fill:${c[0]};font-size:13.5px">GPU ${j}</text>
        ${sans(x + 92, 354, "training worker " + j, 13, INK, "font-weight:700", "ddp-label")}<text class="ddp-mono" x="${x + 92}" y="371" style="font-size:9.8px;fill:${MUTED}">iter_torch_batches()</text>
        <rect class="work" x="${x + 16}" y="408" width="124" height="38" rx="10"/><text class="ddp-small say" x="${x + 62}" y="431.500"></text>
        <text class="ddp-mono steps" x="${x + 210}" y="431.500" text-anchor="end" style="font-size:12px;fill:#5e7290"></text>${sans(x + 16, 400, "current batch", 10.500, MUTED)}</g>`; }
    html += `<g class="toks"></g>${card(30, 474, 940, 56)}
      <g class="sc-bk-btn sc-rt-nav" role="button" tabindex="0" data-dir="-1" aria-label="Back"><rect x="46" y="486" width="66" height="32" rx="10"/><text x="79" y="507">Back</text></g>
      <g class="sc-bk-btn sc-rt-nav is-next" role="button" tabindex="0" data-dir="1" aria-label="Run"><rect x="120" y="486" width="74" height="32" rx="10"/><text x="157" y="507">Next</text></g>
      <text class="ddp-small say0" x="210" y="507" style="fill:${INK};font-size:14px"></text>
      <g class="sc-rt-busy"><rect x="778" y="488" width="126" height="28" rx="14"/><text x="841" y="506.500"></text></g>
      <g class="sc-bk-btn sc-bk-play" role="button" tabindex="0" aria-label="Keep it running" data-on="0"><title>Keep it running</title><circle cx="934" cy="502" r="15"/>
        <path data-ic="play" d="M930 495 l10.500 7 l-10.500 7 Z" fill="#fff"/><path data-ic="pause" d="M929.500 496 v12 M938.500 496 v12" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/></g>`;
    root.innerHTML = html;
    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
    const cpus = all(".sc-rt-cpu").map(g => ({ g, bar: g.querySelector(".bar"), state: g.querySelector(".state") })), workers = all(".sc-rt-w").map(g => ({ g, say: g.querySelector(".say"), steps: g.querySelector(".steps") }));
    const toksG = q(".toks"), count = q(".count"), busyChip = q(".sc-rt-busy"), say = q(".say0"), playBtn = q(".sc-bk-play"), navs = all(".sc-rt-nav"), segs = all(".sc-bk-seg");
    const st = { c: 4, t: 0, ran: false, playing: false, auto: false, raf: 0, last: 0, active: false, stopAt: 0 };
    let P, Wk, toks, fed, made, rr = 0;

    const TRAVEL = .5, VIA = j => [WX(j) + 113, 304];
    function reset() { P = Array.from({ length: MAXC }, (_, i) => ({ p: (i % st.c) / st.c, paused: false })); Wk = Array.from({ length: W }, () => ({ cur: null, next: null, left: 0, steps: 0 }));
      toks = []; fed = 0; made = 0; rr = 0; st.t = 0; toksG.innerHTML = ""; }
    const newTok = pos => { const el = document.createElementNS("http://www.w3.org/2000/svg", "rect"); el.setAttribute("class", "sc-rt-tok"); el.setAttribute("width", 20); el.setAttribute("height", 20); el.setAttribute("rx", 5.500);
      toksG.appendChild(el); return { el, x: pos[0], y: pos[1], st: "buf", j: -1, age: 0, s: 0, route: null }; };
    const along = (pts, s) => { const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), total = len.reduce((a, b) => a + b, 0); let d = s * total;
      for (let i = 0; i < len.length; i++) { if (d <= len[i] || i === len.length - 1) { const e = len[i] ? Math.min(1, d / len[i]) : 1; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * e, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * e]; } d -= len[i]; } };
    // one small step of the model: readers fill the store, each trainer fetches its next block while it still works on the current one
    function advance(dt) {
      st.t += dt;
      const waiting = () => toks.filter(k => k.st === "buf");
      for (let i = 0; i < st.c; i++) { const p = P[i]; p.p = Math.min(1, p.p + dt / MAKE);
        if (p.p >= 1) { if (waiting().length < CAP) { toks.push(newTok([CX(i) + 53, 180])); p.p = 0; p.paused = false; made++; } else p.paused = true; } }
      Wk.forEach((w, j) => {
        if (w.cur) { w.left -= dt; if (w.left <= 0) { w.cur.el.remove(); toks.splice(toks.indexOf(w.cur), 1); w.cur = null; w.steps++; } }
        if (!w.cur && w.next && w.next.s >= 1) { w.cur = w.next; w.next = null; w.cur.st = "work"; w.left = USE; }
      });
      // blocks go round the trainers in turn, so a short supply is shared evenly
      for (let o = 0; o < W; o++) { const j = (rr + o) % W, w = Wk[j];
        if (!w.next && (!w.cur || w.left <= TRAVEL)) { const k = waiting().find(z => z.age >= .3); if (k) { k.st = "go"; k.j = j; k.s = 0; k.route = [[k.x, k.y], SPLIT, VIA(j), WORK(j)]; w.next = k; rr = (j + 1) % W; } } }
      const buf = waiting();
      toks.forEach(k => { k.age += dt;
        if (k.st === "buf") { const t = SLOT(buf.indexOf(k)), e = Math.min(1, dt * 10); k.x += (t[0] - k.x) * e; k.y += (t[1] - k.y) * e; }
        else if (k.st === "go") { k.s = Math.min(1, k.s + dt / TRAVEL); const q2 = along(k.route, 1 - Math.pow(1 - k.s, 2)); k.x = q2[0]; k.y = q2[1]; } });
      const busy = Wk.filter(w => w.cur).length / W; fed += (busy - fed) * Math.min(1, dt / 2.200);
    }
    function paint() {
      const rest = !st.ran && !st.playing;
      cpus.forEach((c, i) => { const off = i >= st.c; c.g.dataset.off = off ? 1 : 0; c.bar.setAttribute("width", off || rest ? 0 : Math.max(0, 86 * P[i].p)); c.g.dataset.p = !off && P[i].paused ? 1 : 0;
        c.state.textContent = off ? "not started" : rest ? "ready" : P[i].paused ? "paused: store is full" : "working on a block"; });
      toks.forEach(k => { k.el.setAttribute("x", (k.x - 10).toFixed(1)); k.el.setAttribute("y", (k.y - 10).toFixed(1)); if (k.j >= 0) { k.el.style.fill = RANK[k.j][1]; k.el.style.stroke = RANK[k.j][0]; } });
      const n = toks.filter(k => k.st === "buf").length; count.textContent = rest ? "blocks waiting" : n >= CAP ? "full: the readers pause" : `${n} of ${CAP} blocks waiting`; count.style.fill = !rest && n >= CAP ? "#a8532f" : "#718198"; count.style.fontWeight = !rest && n >= CAP ? 650 : 400;
      workers.forEach((w, j) => { const b = !!Wk[j].cur; w.g.dataset.st = rest ? "" : b ? "b" : "i"; w.say.textContent = rest ? "" : b ? "training" : "waiting"; w.steps.textContent = rest ? "" : "step " + Wk[j].steps; });
      const pct = Math.round(fed * 100); busyChip.querySelector("text").textContent = rest ? "GPUs busy: –" : `GPUs busy ${pct}%`; busyChip.dataset.tone = rest ? "" : pct >= 90 ? "good" : pct < 70 ? "bad" : "";
      const LINES = { 2: "Two CPU workers cannot keep four GPUs fed: the trainers wait.", 4: "Four CPU workers do better, yet the GPUs still wait for data.", 8: "Eight keep every GPU busy; a full store pauses the readers." };
      say.textContent = rest ? "One dataset, four training workers. Press → or Next to run it." : LINES[st.c];
      playBtn.dataset.on = st.auto ? "1" : "0"; segs.forEach(sg => sg.setAttribute("aria-pressed", String(+sg.dataset.c === st.c)));
      navs.forEach(g => { g.dataset.end = !st.playing && (+g.dataset.dir < 0 ? !st.ran : st.ran) ? 1 : 0; });
    }
    function tick(now) {
      if (!st.playing) return;
      const dt = Math.max(0, Math.min(64, now - st.last)) / UNIT; st.last = now; advance(dt);
      if (!st.auto && st.t >= st.stopAt) st.playing = false;
      paint(); if (st.playing) st.raf = requestAnimationFrame(tick);
    }
    const stop = () => { cancelAnimationFrame(st.raf); st.playing = false; st.auto = false; };
    function toRest() { stop(); st.ran = false; reset(); paint(); }
    function run(auto) { cancelAnimationFrame(st.raf); if (!st.ran) reset(); st.ran = true; st.auto = !!auto; st.stopAt = st.t + RUN;
      if (still.matches) { for (let k = 0; k < RUN * 40; k++) advance(.025); st.playing = false; st.auto = false; paint(); return; }
      st.playing = true; st.last = performance.now(); st.raf = requestAnimationFrame(tick); paint(); }
    // both return false when there is nothing left to do here, so the deck can move on
    const next = () => { if (st.auto || st.playing) { stop(); paint(); return true; } if (st.ran) return false; run(false); return true; };
    const back = () => { if (st.auto || st.playing || st.ran) { toRest(); return true; } return false; };
    const press = (g, fn) => { g.addEventListener("click", e => { e.stopPropagation(); fn(e); });
      g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); fn(e); } }); };
    const deck = dir => { if (typeof stepPresentation === "function") stepPresentation(dir); };
    navs.forEach(g => press(g, () => { const dir = +g.dataset.dir; if (!(dir > 0 ? next() : back())) deck(dir); }));
    press(playBtn, () => { if (st.auto) { stop(); paint(); } else run(true); });
    // another number of CPU workers starts a fresh run, so the two can be compared
    segs.forEach(g => press(g, () => { stop(); st.c = +g.dataset.c; st.ran = false; run(false); }));
    window.addEventListener("keydown", e => {
      if (!st.active || document.querySelector("dialog[open]") || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
      const dir = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
      if (!dir) return;
      const here = dir > 0 ? st.auto || st.playing || !st.ran : st.auto || st.playing || st.ran;
      if (!here) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (!e.repeat) { if (dir > 0) next(); else back(); }
    }, true);
    const check = () => { const on = !slide.hidden && !stage.hasAttribute("hidden") && !document.hidden;
      if (on && !st.active) { st.active = true; toRest(); } else if (!on && st.active) { st.active = false; stop(); paint(); } };
    reset(); paint();
    new MutationObserver(check).observe(slide, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
    document.addEventListener("visibilitychange", () => { if (document.hidden && st.playing) { stop(); paint(); } });
    const again = slide.querySelector(".ddp-replay");
    if (again) again.addEventListener("click", () => { if (st.active) toRest(); });
    check();
  })();
  /* /SCALE:FEED */

  /* SCALE:RAYPIPE tasks, actors and a sink, with a queue that holds the readers back. Nothing moves until the viewer asks. */
  (() => {
    const root = document.querySelector("#sc-raydata .sc-rp");
    if (!root) return;
    const slide = root.closest(".slide"), stage = root.closest(".ddp-stage");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const IC = {"cpu": "<rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/><rect x=\"9\" y=\"9\" width=\"6\" height=\"6\" rx=\"1\"/><path d=\"M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2\"/>", "zap": "<path d=\"M13 2 3 14h9l-1 8 10-12h-9l1-8z\"/>", "save": "<path d=\"M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z\"/><path d=\"M17 21v-8H7v8\"/><path d=\"M7 3v5h8\"/>"}, INK = "#253850", MUTED = "#718198", AMBER = "#b98343", PURPLE = "#8565ac", TEAL = "#348b88", RED = "#a8532f", EPS = 2;
    const NB = 16, RN = 3, TR = 1, EN = 4, TE = 2, WN = 2, TW = .5, CAP = 5, TAU = .28;
    // ---- the run, worked out once: when each block is read, encoded and written, and by whom
    const blk = Array.from({ length: NB }, () => ({}));
    const TEND = (() => { let t = 0, nxt = 0, done = 0; const rd = Array(RN).fill(-1), en = Array(EN).fill(-1), wr = Array(WN).fill(-1), A = [], B = [];
      while (done < NB && t < 60) {
        rd.forEach((b, r) => { if (b >= 0 && t >= blk[b].r1 - 1e-9) { A.push(b); rd[r] = -1; } });
        en.forEach((b, a) => { if (b >= 0 && t >= blk[b].e1 - 1e-9) { B.push(b); en[a] = -1; } });
        wr.forEach((b, w) => { if (b >= 0 && t >= blk[b].w1 - 1e-9) { done++; wr[w] = -1; } });
        en.forEach((b, a) => { if (b < 0 && A.length) { const c = A.shift(); en[a] = c; Object.assign(blk[c], { a, e0: t, e1: t + TE }); } });
        wr.forEach((b, w) => { if (b < 0 && B.length) { const c = B.shift(); wr[w] = c; Object.assign(blk[c], { w, w0: t, w1: t + TW }); } });
        rd.forEach((b, r) => { if (b < 0 && nxt < NB && A.length + rd.filter(x => x >= 0).length < CAP) { rd[r] = nxt; Object.assign(blk[nxt], { r, r0: t, r1: t + TR }); nxt++; } });
        t = Math.round((t + .01) * 100) / 100; }
      return t; })();
    const WIN = [[0, 1.6], [1.6, 3.2], [3.2, 3.9], [3.9, TEND + .4]], DUR = [1800, 2200, 1600, 1600, 1000, 5600], END = DUR.map((d, i) => DUR.slice(0, i + 1).reduce((a, b) => a + b, 0)), TOTAL = END[5], NM = 6;
    const cl = x => Math.max(0, Math.min(1, x)), ease = x => 1 - Math.pow(1 - cl(x), 3), f1 = v => v.toFixed(1), lerp = (a, b, e) => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
    const sans = (x, y, s, size, fill, extra = "", cls = "ddp-small") => `<text class="${cls}" x="${x}" y="${y}" style="font-size:${size}px;fill:${fill};${extra}">${s}</text>`;
    const ico = (name, x, y, size, color) => `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="none" stroke="${color}" stroke-width="${48 / size}" stroke-linecap="round" stroke-linejoin="round">${IC[name]}</g>`;
    const R = (m, a, body, more = "") => `<g class="rv" data-m="${m}" data-a="${a}"${more}>${body}</g>`;
    const CARDS = [{ x: 30, t: "CPU tasks", fn: "flat_map(read_patches)", kind: "a function", sub: "one task per slide, no state to keep", ic: "cpu", c: ["#fbf3e9", "#dcc1a1", "#8f6126"], n: RN, pitch: 78, hh: 66, move: 2 },
      { x: 365, t: "GPU actors", fn: "map_batches(Encoder, …)", kind: "a class", sub: "one actor per GPU, the model stays loaded", ic: "zap", c: ["#f3eef9", "#c2b2d5", "#6a4a96"], n: EN, pitch: 58, hh: 50, move: 3 },
      { x: 700, t: "Write tasks", fn: "write_parquet(…)", kind: "the sink", sub: "pulls blocks through the pipeline", ic: "save", c: ["#ecf7f5", "#a9d3cf", "#1d6360"], n: WN, pitch: 58, hh: 50, move: 4 }];
    const SY = (ci, k) => 150 + k * CARDS[ci].pitch, QA = k => [332.5, 185 + k * 26], QB = k => [667.5, 185 + k * 26];
    let h = `<defs><filter id="sc-rp-sh" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#253a51" flood-opacity=".1"/></filter></defs>`;
    CARDS.forEach((c, ci) => { const x = c.x; let g = `<rect class="bg" x="${x}" y="66" width="270" height="334" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-rp-sh)"/>`
        + `<circle cx="${x + 28}" cy="92" r="14" fill="${c.c[0]}" stroke="${c.c[1]}" stroke-width="1.3"/>` + ico(c.ic, x + 20.5, 84.5, 15, c.c[2]) + sans(x + 50, 90, c.t, 15, INK, "", "ddp-label") + sans(x + 50, 107, c.fn, 11, MUTED, "", "ddp-mono")
        + `<rect x="${x + 186}" y="74" width="70" height="21" rx="10.500" fill="${c.c[0]}" stroke="${c.c[1]}" stroke-width="1.1"/>` + sans(x + 221, 88.500, c.kind, 11, c.c[2], "text-anchor:middle;font-weight:650") + sans(x + 18, 134, c.sub, 11.5, MUTED);
      for (let k = 0; k < c.n; k++) { const y = SY(ci, k);
        g += `<g class="sc-rp-slot" data-c="${ci}" data-k="${k}"><rect class="o" x="${x + 16}" y="${y}" width="238" height="${c.hh}" rx="10"/><text class="ddp-mono nm" x="${x + (ci ? 52 : 28)}" y="${y + (ci ? 20 : 25)}" style="font-size:12px;font-weight:600"></text>
          <text class="ddp-small stt" x="${x + 242}" y="${y + (ci ? 20 : 25)}" text-anchor="end" style="font-size:11px"></text>
          ${ci === 1 ? `<g class="mdl"><rect x="${x + 52}" y="${y + 28}" width="46" height="15" rx="7.500" fill="${PURPLE}"/>${sans(x + 75, y + 39, "model", 9.5, "#fff", "text-anchor:middle;font-weight:700")}</g>` : ""}
          <rect class="trk" x="${x + [28, 106, 52][ci]}" y="${y + (ci ? 32 : 40)}" width="${[214, 136, 190][ci]}" height="7" rx="3.500" fill="#e9eef5"/><rect class="bar" x="${x + [28, 106, 52][ci]}" y="${y + (ci ? 32 : 40)}" width="0" height="7" rx="3.500" fill="${c.c[2]}"/></g>`; }
      if (ci === 2) g += sans(x + 18, 292, "files in /lustre/feats", 11.5, MUTED) + `<text class="ddp-small fcount" x="${x + 254}" y="292" text-anchor="end" style="font-size:11.5px;fill:${INK};font-weight:650"></text>` + [0, 1, 2].map(k => `<text class="ddp-mono fname" x="${x + 28}" y="${314 + k * 20}" style="font-size:11.5px;fill:#1d6360"></text>`).join("");
      h += R(0, (.05 + ci * .28).toFixed(2), `<g class="sc-bk-btn sc-rp-card" role="button" tabindex="0" data-ci="${ci}" aria-label="${c.t}: ${c.sub}. Play this stage again.">${g}</g>`, ' data-d=".15"'); });
    // the two queues between the stages, and the direction of the first request
    [[QA, 5, 300], [QB, 3, 635]].forEach((qq, qi) => { let g = sans(qq[2] + 32.5, 166, "queue", 10.5, MUTED, "text-anchor:middle");
      for (let k = 0; k < qq[1]; k++) g += `<rect x="${qq[0](k)[0] - 10}" y="${qq[0](k)[1] - 10}" width="20" height="20" rx="5" fill="#f8fafd" stroke="#c9d4e3" stroke-width="1.1" stroke-dasharray="3 3"/>`;
      h += R(0, .8, g) + R(1, (.05 + (1 - qi) * .12).toFixed(2), `<path d="M${qq[2] + 52} 120h-38m7 -6l-7 6l7 6" fill="none" stroke="${TEAL}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` + sans(qq[2] + 32.5, 108, "asks", 10.5, "#1d6360", "text-anchor:middle;font-weight:650"), ' data-out="2"')
        + R(2, .1, `<path d="M${qq[2] + 13} 120h38m-7 -6l7 6l-7 6" fill="none" stroke="#8796ab" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`); });
    h += `<g class="toks">${Array.from({ length: NB }, () => `<rect x="-8" y="-8" width="16" height="16" rx="4.500" stroke-width="1.6" opacity="0" transform="translate(332 200)"/>`).join("")}</g>`;
    h += `<rect x="30" y="412" width="940" height="56" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-rp-sh)"/>` + [0, 1, 2, 3].map(i => `<g class="sc-rp-chip" data-i="${i}"><rect x="${46 + i * 229}" y="426" width="221" height="28" rx="14"/><text class="ddp-small" x="${156.5 + i * 229}" y="444.500" style="font-size:12px"></text></g>`).join("");
    h += `<rect x="30" y="480" width="940" height="56" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-rp-sh)"/>
      <g class="sc-bk-btn sc-rp-nav" role="button" tabindex="0" data-dir="-1" aria-label="Previous move"><rect x="46" y="492" width="66" height="32" rx="10"/><text x="79" y="513">Back</text></g>
      <g class="sc-bk-btn sc-rp-nav is-next" role="button" tabindex="0" data-dir="1" aria-label="Next move"><rect x="120" y="492" width="74" height="32" rx="10"/><text x="157" y="513">Next</text></g>
      <text class="ddp-small say0" x="210" y="513" style="fill:${INK};font-size:14px"></text><text class="ddp-small count" x="902" y="513" text-anchor="end" style="fill:${MUTED};font-size:12.5px"></text>
      <g class="sc-bk-btn sc-bk-play" role="button" tabindex="0" aria-label="Loop the six moves automatically" data-on="0"><title>Loop</title><circle cx="934" cy="508" r="15"/>
        <path data-ic="play" d="M930 501 l10.500 7 l-10.500 7 Z" fill="#fff"/><path data-ic="pause" d="M929.500 502 v12 M938.500 502 v12" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/></g>`;
    root.innerHTML = h;

    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
    const rv = all(".rv"), cards = all(".sc-rp-card"), toks = [...q(".toks").children], chips = all(".sc-rp-chip"), fnames = all(".fname"), fcount = q(".fcount"), say = q(".say0"), count = q(".count"), playBtn = q(".sc-bk-play"), navs = all(".sc-rp-nav");
    const slots = [0, 1, 2].map(ci => all(`.sc-rp-slot[data-c="${ci}"]`).map(g => ({ g, o: g.querySelector(".o"), nm: g.querySelector(".nm"), stt: g.querySelector(".stt"), bar: g.querySelector(".bar"), trk: g.querySelector(".trk"), mdl: g.querySelector(".mdl") })));
    const lines = [...slide.querySelectorAll('.dino-code [data-dino-step="2"] .wsi-code-line')];
    const CODE = [[6, 7, 8], [9, 2], [6], [3, 4, 7], [9], []];
    const SAY = ["A function becomes tasks, a class becomes actors. So far nothing has run.", "The sink asks for data, so the run starts; each actor loads its model once.", "Read tasks: one per slide, no state; each ends when its block is out.",
      "Encoder actors stay alive and keep their model; batches come to them.", "Write tasks turn finished blocks into Parquet files while the rest keeps running.", "When too much is waiting, Ray starts no new read: memory stays bounded."];
    const st = { u: 0, playing: false, auto: false, raf: 0, last: 0, active: false, stopAt: 0 };
    const phaseOf = u => { let k = 0; while (k < NM - 1 && u >= END[k]) k++; return k; };
    const setSlot = (s, c, mode, name, status, frac) => { const dash = mode === "ghost" || mode === "task" || mode === "pause";
      s.o.setAttribute("fill", mode === "ghost" || mode === "off" ? "#f8fafd" : mode === "pause" ? "#fdf1ea" : c[0]); s.o.setAttribute("stroke", mode === "ghost" || mode === "off" ? "#d3dce8" : mode === "pause" ? "#e0a98d" : c[1]);
      s.o.setAttribute("stroke-width", 1.3); s.o.setAttribute("stroke-dasharray", dash ? "5 4" : "none");
      s.nm.textContent = name; s.nm.style.fill = mode === "pause" ? "#8a4424" : mode === "ghost" || mode === "off" ? "#9aa8bb" : c[2]; s.stt.textContent = status; s.stt.style.fill = mode === "pause" ? "#8a4424" : MUTED;
      s.trk.style.opacity = frac === null ? 0 : 1; s.bar.setAttribute("width", f1((+s.trk.getAttribute("width")) * cl(frac || 0))); };
    function paint() {
      const u = st.u, ph = phaseOf(u), rest = u <= 0 && !st.playing;
      const p = k => u >= END[k] - 1 - EPS ? 1 : cl((u - (k ? END[k - 1] : 0)) / DUR[k]);
      const t = ph < 2 ? -1 : WIN[ph - 2][0] + (WIN[ph - 2][1] - WIN[ph - 2][0]) * p(ph), run = t >= 0, load = cl((p(1) - .3) / .55), fin = t >= TEND - .005;
      rv.forEach(e => { let o = cl((p(+e.dataset.m) - +e.dataset.a) / (+e.dataset.d || .1)); if (e.dataset.out !== undefined) o *= 1 - cl(p(+e.dataset.out) / .1); e.style.opacity = o; });
      // read tasks: a new one for every slide, none while the readers are held back
      let reading = 0, paused = 0; const left = blk.some(b => b.r0 > t);
      slots[0].forEach((s, r) => { const b = run ? blk.findIndex(x => x.r === r && x.r0 <= t && t < x.r1) : -1;
        if (b >= 0) { reading++; setSlot(s, CARDS[0].c, "task", `task ${b + 1}`, `slide 04${12 + b}`, (t - blk[b].r0) / TR); }
        else if (run && left) { paused++; setSlot(s, CARDS[0].c, "pause", "held back", "too much is waiting", null); }
        else setSlot(s, CARDS[0].c, run ? "off" : "ghost", run ? "no slides left" : "a task per slide", "", null); });
      // encoder actors: the model is loaded once and kept
      slots[1].forEach((s, a) => { const b = run ? blk.findIndex(x => x.a === a && x.e0 <= t && t < x.e1) : -1, n = blk.filter(x => x.a === a && x.e0 <= t).length;
        s.mdl.style.opacity = load >= 1 ? 1 : 0;
        if (!run) setSlot(s, CARDS[1].c, load > 0 ? "actor" : "ghost", `Encoder · GPU ${a}`, load <= 0 ? "" : load < 1 ? "loading its model" : "ready", load > 0 && load < 1 ? load : null);
        else setSlot(s, CARDS[1].c, "actor", `Encoder · GPU ${a}`, b >= 0 ? `batch ${n}` : fin || n ? (blk.some(x => x.e0 > t) ? "waiting" : "done") : "waiting", b >= 0 ? (t - blk[b].e0) / TE : null); });
      const written = blk.map((x, i) => [x.w1, i]).filter(x => x[0] <= t).sort((a, b) => a[0] - b[0]);
      slots[2].forEach((s, w) => { const b = run ? blk.findIndex(x => x.w === w && x.w0 <= t && t < x.w1) : -1;
        setSlot(s, CARDS[2].c, b >= 0 ? "task" : run ? "off" : "ghost", b >= 0 ? `write ${b + 1}` : "a task per file", b >= 0 ? "to Parquet" : "", b >= 0 ? (t - blk[b].w0) / TW : null); });
      fnames.forEach((el, k) => { const i = written.length - 3 + k + Math.max(0, 3 - written.length); el.textContent = i >= 0 && i < written.length ? `part-${String(i + 1).padStart(4, "0")}.parquet` : ""; });
      fcount.textContent = run ? `${written.length} of ${NB}` : "";
      // the blocks on their way: patches before the encoder, features after it
      const inA = blk.map((x, i) => i).filter(i => blk[i].r1 <= t && t < blk[i].e0), inB = blk.map((x, i) => i).filter(i => blk[i].e1 <= t && t < blk[i].w0);
      toks.forEach((el, i) => { const b = blk[i]; let pos = null, feat = false;
        if (run && t >= b.r1 && t < b.w1) { const rx = [284, SY(0, b.r) + 33], ai = [398, SY(1, b.a) + 25], ao = [608, SY(1, b.a) + 25], wi = [733, SY(2, b.w) + 25];
          if (t < b.e0) pos = lerp(rx, QA(inA.indexOf(i)), ease((t - b.r1) / TAU));
          else if (t < b.e1) pos = lerp(lerp(rx, QA(0), ease((b.e0 - b.r1) / TAU)), ai, ease((t - b.e0) / TAU));
          else if (t < b.w0) { feat = true; pos = lerp(ao, QB(inB.indexOf(i)), ease((t - b.e1) / TAU)); }
          else { feat = true; pos = lerp(lerp(ao, QB(0), ease((b.w0 - b.e1) / TAU)), wi, ease((t - b.w0) / TAU)); } }
        el.setAttribute("opacity", pos ? 1 : 0); if (pos) { el.setAttribute("transform", `translate(${f1(pos[0])} ${f1(pos[1])})`); el.setAttribute("fill", feat ? "#f3eef9" : "#fbf3e9"); el.setAttribute("stroke", feat ? PURPLE : AMBER); } });
      const set = (i, s, tone) => { chips[i].querySelector("text").textContent = s; chips[i].dataset.tone = tone || ""; };
      set(0, rest ? "not declared yet" : !run ? (p(1) > .05 ? "started by write_parquet" : "planned: nothing has run") : fin ? "finished" : "running: all stages at once", !run ? "" : "good");
      set(1, run ? `ahead of the encoders: ${inA.length + reading} of ${CAP}` : `ahead of the encoders: at most ${CAP}`, run && inA.length + reading >= CAP ? "bad" : "");
      set(2, !run ? "readers: not started" : paused ? `readers: ${paused} held back` : left || reading ? "readers: all reading" : "readers: done", paused ? "bad" : "");
      set(3, run ? `files written: ${written.length} of ${NB}` : "files written: none", fin ? "good" : "");
      cards.forEach((c, ci) => { c.dataset.now = !rest && (ph === CARDS[ci].move || (ph === 5 && ci === 0 && paused) || (ph === 1 && ci > 0)) ? 1 : 0; });
      lines.forEach((l, i) => l.classList.toggle("sc-rp-on", !rest && st.active && CODE[ph].includes(i)));
      say.textContent = rest ? "Three stages, three kinds of worker. Press → to build the pipeline." : SAY[ph]; count.textContent = rest ? "" : `${ph + 1} of ${NM}`;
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
    // a stage card plays its own move again
    cards.forEach(g => press(g, () => { const k = CARDS[+g.dataset.ci].move; cancelAnimationFrame(st.raf); st.playing = false; st.auto = false; st.u = END[k - 1] - 1; playTo(END[k] - 1); }));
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
      if (on && !st.active) { st.active = true; settle(0); } else if (!on && st.active) { st.active = false; settle(st.u); } };
    settle(still.matches ? TOTAL - 1 : 0);
    new MutationObserver(check).observe(slide, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
    document.addEventListener("visibilitychange", () => { if (document.hidden && (st.auto || st.playing)) settle(st.u); });
    const again = slide.querySelector(".ddp-replay");
    if (again) again.addEventListener("click", () => { if (st.active) settle(0); });
    check();
  })();
  /* /SCALE:RAYPIPE */
}
