export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:DESCENT four ranks, four batches, one averaged step, repeated. A small model, not a measurement:
     the full-data loss is a tilted valley; each batch sees the same valley with its minimum nudged a little. */
  (() => {
    const root = document.querySelector("#sc-descent .sc-gd");
    if (!root) return;
    const slide = root.closest(".slide"), stage = root.closest(".ddp-stage");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const NS = "http://www.w3.org/2000/svg";
    const el = (name, attrs, parent) => { const e = document.createElementNS(NS, name); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.append(e); return e; };
    const RANK = [["#426da9", "#edf3fc"], ["#348b88", "#ecf7f5"], ["#8565ac", "#f3eef9"], ["#b98343", "#fbf3e9"]], WORLD = ["#566b8c", "#eef2f7"], TEAL = "#287a78", INK = "#253850";
    const THETA = "M35 200Q35 302 74 415T180 610T319 704Q320 704 327 704T339 705Q393 701 423 656Q462 596 462 495Q462 380 417 261T302 66T168 -10H161Q125 -10 99 10T60 63T41 130T35 200ZM383 566Q383 668 330 668Q294 668 260 623T204 521T170 421T157 371Q206 370 254 370L351 371Q352 372 359 404T375 484T383 566ZM113 132Q113 26 166 26Q181 26 198 36T239 74T287 161T335 307L340 324H145Q145 321 136 286T120 208T113 132Z";                           // the deck's math-font theta
    const AZ = 35 * Math.PI / 180, EL = 44 * Math.PI / 180, CA = Math.cos(AZ), SA = Math.sin(AZ), SE = Math.sin(EL), CE = Math.cos(EL);
    const ZMAX = 0.72, TAU = 0.95, EPOCHS = 4, STEPS = 6, TOTAL = EPOCHS * STEPS, LR = 0.15, SIGMA = 0.3;
    const PHI = 0.55, A = 2.4, B = 0.6, MIN = [-0.32, 0.16], START = [0.84, -0.3];
    const cp = Math.cos(PHI), sp = Math.sin(PHI), H = [A * cp * cp + B * sp * sp, (A - B) * cp * sp, A * sp * sp + B * cp * cp];
    const quad = (x, y, m, k) => { const dx = x - m[0], dy = y - m[1]; return 0.5 * k * (H[0] * dx * dx + 2 * H[1] * dx * dy + H[2] * dy * dy); };
    const grad = (p, m, k) => { const dx = p[0] - m[0], dy = p[1] - m[1]; return [k * (H[0] * dx + H[1] * dy), k * (H[1] * dx + H[2] * dy)]; };
    const lift = q => ZMAX * (1 - Math.exp(-q / TAU));
    const full = (x, y) => lift(quad(x, y, MIN, 1));
    const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    const rgb = c => `rgb(${c.map(v => Math.max(0, Math.min(255, Math.round(v)))).join(",")})`;
    const proj = (v, x, y, z) => [v.cx + v.s * (x * CA - y * SA), v.cy + v.s * ((x * SA + y * CA) * SE - z * CE)];
    const ease = u => (u <= 0 ? 0 : u >= 1 ? 1 : u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
    const clamp01 = u => Math.max(0, Math.min(1, u));

    // ---------- a shaded mesh with contour rings; update(z) redraws it for a new height function
    function surface(parent, v, n, tone, nc, levels) {
      const deep = mixc(hex(tone[0]), hex("#16233a"), 0.1), high = mixc(hex(tone[1]), [255, 255, 255], 0.35), dk = rgb(deep);
      const g = el("g", {}, parent), mesh = el("g", { "stroke-width": 0.6, "stroke-linejoin": "round", filter: "url(#sc-gd-drop)" }, g);
      const h = 2 / n, hc = 2 / nc, cells = [], Z = [], PX = [], PY = [], V = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) cells.push({ a: i * (n + 1) + j, key: (-1 + (i + 0.5) * h) * SA + (-1 + (j + 0.5) * h) * CA });
      cells.sort((p, q) => p.key - q.key).forEach(c => { c.el = el("polygon", {}, mesh); });
      const rings = levels.map((_, i) => el("path", { fill: "none", stroke: i < 2 ? "#fff" : dk, "stroke-opacity": i < 2 ? 0.55 : 0.32, "stroke-width": 0.9, "stroke-linecap": "round" }, g));
      const rim = el("path", { fill: "none", stroke: dk, "stroke-opacity": 0.8, "stroke-width": 1.2, "stroke-linejoin": "round" }, g);
      const pt = k => PX[k].toFixed(1) + "," + PY[k].toFixed(1);
      return function update(zf) {
        let lo = 1e9, hi = -1e9;
        for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const x = -1 + i * h, y = -1 + j * h, z = zf(x, y), p = proj(v, x, y, z), k = i * (n + 1) + j;
          Z[k] = z; PX[k] = p[0]; PY[k] = p[1]; if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
        for (const c of cells) { const a = c.a, b = a + n + 1;
          const zm = (Z[a] + Z[b] + Z[b + 1] + Z[a + 1]) / 4, nx = -((Z[b] + Z[b + 1]) - (Z[a] + Z[a + 1])) / (2 * h), ny = -((Z[a + 1] + Z[b + 1]) - (Z[a] + Z[b])) / (2 * h);
          const lam = Math.max(0, (nx * -0.5 + ny * -0.6 + 0.62) / Math.sqrt(nx * nx + ny * ny + 1)), k = 0.9 + 0.12 * lam;
          const col = rgb(mixc(deep, high, Math.pow(Math.min(1, zm / ZMAX), 0.85)).map(x => x * k));
          c.el.setAttribute("points", pt(a) + " " + pt(b) + " " + pt(b + 1) + " " + pt(a + 1)); c.el.setAttribute("fill", col); c.el.setAttribute("stroke", col); }
        let d = "M" + pt(0).replace(",", " ");
        for (let i = 1; i <= n; i++) d += "L" + pt(i * (n + 1)).replace(",", " ");
        for (let j = 1; j <= n; j++) d += "L" + pt(n * (n + 1) + j).replace(",", " ");
        for (let i = n - 1; i >= 0; i--) d += "L" + pt(i * (n + 1) + n).replace(",", " ");
        for (let j = n - 1; j >= 0; j--) d += "L" + pt(j).replace(",", " ");
        rim.setAttribute("d", d + "Z");
        for (let i = 0; i <= nc; i++) for (let j = 0; j <= nc; j++) V[i * (nc + 1) + j] = zf(-1 + i * hc, -1 + j * hc);
        levels.forEach((lv, li) => { let s = "";
          for (let i = 0; i < nc; i++) for (let j = 0; j < nc; j++) {
            const cs = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], cross = [];
            for (let e = 0; e < 4; e++) { const p0 = cs[e], p1 = cs[(e + 1) % 4], v0 = V[p0[0] * (nc + 1) + p0[1]], v1 = V[p1[0] * (nc + 1) + p1[1]];
              if ((v0 < lv) !== (v1 < lv)) { const t = (lv - v0) / (v1 - v0); cross.push(proj(v, -1 + (p0[0] + (p1[0] - p0[0]) * t) * hc, -1 + (p0[1] + (p1[1] - p0[1]) * t) * hc, lv + 0.004)); } }
            for (let a = 0; a + 1 < cross.length; a += 2) s += `M${cross[a][0].toFixed(1)} ${cross[a][1].toFixed(1)}L${cross[a + 1][0].toFixed(1)} ${cross[a + 1][1].toFixed(1)}`; }
          rings[li].setAttribute("d", s); });
        return [lo, hi];
      };
    }
    // a straight move in weight space, lifted onto a surface
    const track = (v, zf, p, vec, frac, n = 8) => { let d = "";
      for (let i = 0; i <= n; i++) { const x = p[0] + vec[0] * frac * i / n, y = p[1] + vec[1] * frac * i / n, q = proj(v, x, y, zf(x, y) + 0.02); d += (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1); }
      return d; };
    const inside = (p, vec) => { let f = 1; for (let i = 0; i < 2; i++) { const e = p[i] + vec[i]; if (e > 0.96) f = Math.min(f, (0.96 - p[i]) / vec[i]); if (e < -0.96) f = Math.min(f, (-0.96 - p[i]) / vec[i]); } return [vec[0] * f, vec[1] * f]; };
    function arrow(parent, color, width, marker) {
      const g = el("g", {}, parent), under = el("path", { fill: "none", stroke: "#fff", "stroke-width": width + 2.6, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: 0.9 }, g);
      const over = el("path", { fill: "none", stroke: color, "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round", "marker-end": `url(#${marker})` }, g);
      return { set(d, o) { if (!d || o <= 0.01) { g.setAttribute("display", "none"); return; } g.removeAttribute("display"); under.setAttribute("d", d); over.setAttribute("d", d); g.setAttribute("opacity", o); } };
    }

    // ---------- the scene
    const mk = (id, c, sz) => `<marker id="${id}" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="${sz}" markerHeight="${sz}" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0.8L10 5L0 9.2Z" fill="${c}"/></marker>`;
    const card = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-gd-sh)"/>`;
    const rows = [["loss.backward()", "four batches, four gradients"], ["all-reduce", "the gradients are averaged"], ["optimizer.step()", "the same move on every rank"]];
    const CH = { x0: 748, x1: 950, y0: 150, y1: 262 };
    root.innerHTML = `<defs><filter id="sc-gd-sh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#253a51" flood-opacity=".1"/></filter>
        <filter id="sc-gd-drop" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#253a51" flood-opacity=".16"/></filter>
        ${mk("sc-gd-ar-ink", INK, 9)}${mk("sc-gd-ar-teal", TEAL, 11)}${RANK.map((c, r) => mk("sc-gd-ar-" + r, c[0], 8)).join("")}${mk("sc-gd-ar-small", TEAL, 8)}</defs>
      ${card(30, 82, 176, 448)}${card(218, 82, 490, 448)}${card(720, 82, 250, 200)}${card(720, 294, 250, 236)}${card(30, 544, 940, 58)}
      <text class="ddp-label" x="238" y="110" style="fill:${INK};font-size:16.5px">Loss over the whole dataset</text>
      <g transform="translate(238 510)"><path d="M0 -4 h18" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><text class="ddp-small" x="25" y="0" style="fill:#5e7290;font-size:13px">path of the weights</text>
        <circle cx="166" cy="-4" r="5.5" fill="#fff" stroke="${INK}" stroke-width="2"/><text class="ddp-small" x="178" y="0" style="fill:#5e7290;font-size:13px">end of an epoch</text>
        <path d="M296 -4 h18" stroke="${TEAL}" stroke-width="3.4" stroke-linecap="round"/><text class="ddp-small" x="321" y="0" style="fill:#5e7290;font-size:13px">the averaged step</text></g>
      <g class="sc-gd-world"></g><g class="sc-gd-tiles"></g>
      <text class="ddp-label sc-gd-epoch" x="740" y="109" style="fill:${INK};font-size:16.5px"></text><text class="ddp-mono sc-gd-count" x="950" y="109" text-anchor="end" style="fill:#718198;font-size:13px"></text>
      <g class="sc-gd-pips"></g>
      <path d="M${CH.x0} ${CH.y0 - 6} V${CH.y1} H${CH.x1}" fill="none" stroke="#c3cfde" stroke-width="1.4"/><text class="ddp-small" x="${CH.x0 - 6}" y="${CH.y0 + 2}" text-anchor="end" style="fill:#718198;font-size:12px" transform="rotate(-90 ${CH.x0 - 6} ${CH.y0 + 2})">loss</text>
      <g class="sc-gd-seps"></g><g class="sc-gd-dots"></g><path class="sc-gd-curve" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle class="sc-gd-now" r="4.5" fill="${INK}" stroke="#fff" stroke-width="1.6"/>
      <text class="ddp-label" x="740" y="322" style="fill:${INK};font-size:16.5px">One iteration</text>
      ${rows.map((r, i) => { const y = 338 + i * 62;
        return `<g class="sc-gd-row" data-i="${i}"><rect x="736" y="${y}" width="218" height="54" rx="13"/><circle cx="760" cy="${y + 27}" r="12"/><text class="n ddp-label" x="760" y="${y + 32}" text-anchor="middle" style="font-size:13px">${i + 1}</text>
          <text class="t ${i === 1 ? "ddp-label" : "ddp-mono"}" x="780" y="${y + 23}" style="font-size:${i === 1 ? 14.5 : 13.5}px;font-weight:650">${r[0]}</text><text class="s ddp-small" x="780" y="${y + 41}" style="font-size:11.5px">${r[1]}</text></g>`; }).join("")}
      <g class="sc-bk-btn sc-bk-play" role="button" tabindex="0" aria-label="Play or pause" data-on="0"><circle cx="62" cy="573" r="18"/>
        <path data-ic="play" d="M57 564 L70 573 L57 582 Z" fill="#fff"/><path data-ic="pause" d="M56.500 565 v16 M67.500 565 v16" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>
      <g class="sc-bk-btn sc-gd-step" role="button" tabindex="0" aria-label="Run one step"><rect x="90" y="557" width="74" height="32" rx="10"/><text x="127" y="578" text-anchor="middle">1 step</text></g>
      <text class="sc-gd-say ddp-small" x="180" y="579" style="fill:${INK};font-size:16px"></text>
      <text class="ddp-small" x="858" y="578" text-anchor="end" style="fill:#718198;font-size:14px">ranks</text>
      ${[1, 4].map((n, i) => `<g class="sc-bk-btn sc-bk-seg" role="button" tabindex="0" data-ranks="${n}" aria-label="${n} rank${n > 1 ? "s" : ""}"><rect x="${868 + i * 44}" y="557" width="40" height="32" rx="10"/><text x="${888 + i * 44}" y="578" text-anchor="middle">${n}</text></g>`).join("")}`;
    const q = s => root.querySelector(s);
    // the big surface
    const WV = { cx: 463, cy: 0, s: 156 }, worldG = q(".sc-gd-world");
    const drawWorld = surface(worldG, WV, 26, WORLD, 40, [0.06, 0.16, 0.28, 0.4, 0.52, 0.64].map(v => v * ZMAX / 0.72));
    let ext = drawWorld(full); WV.cy = 304 - (ext[0] + ext[1]) / 2; drawWorld(full);
    const over = el("g", {}, worldG), trailU = el("path", { fill: "none", stroke: "#fff", "stroke-width": 5.4, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: 0.85 }, over);
    const trail = el("path", { fill: "none", stroke: INK, "stroke-width": 2.6, "stroke-linecap": "round", "stroke-linejoin": "round" }, over);
    const stepDots = Array.from({ length: TOTAL + 1 }, () => el("circle", { r: 2.6, fill: "#fff", stroke: INK, "stroke-width": 1.3 }, over));
    const epochRings = Array.from({ length: EPOCHS }, () => el("circle", { r: 6, fill: "#fff", stroke: INK, "stroke-width": 2.1 }, over));
    const wLocal = RANK.map((c, r) => arrow(over, c[0], 2.4, "sc-gd-ar-" + r)), wMean = arrow(over, TEAL, 3.8, "sc-gd-ar-teal");
    const startLab = el("text", { class: "ddp-small", "text-anchor": "middle", style: "fill:#5e7290;font-size:12.5px;paint-order:stroke;stroke:#fff;stroke-width:3px" }, over); startLab.textContent = "start";
    const wDot = el("circle", { r: 6.5, fill: INK, stroke: "#fff", "stroke-width": 2 }, over), wLab = el("g", {}, over); el("path", { d: THETA, fill: "#fff", stroke: "#fff", "stroke-width": 230, "stroke-linejoin": "round" }, wLab); el("path", { d: THETA, fill: INK }, wLab);
    // the four rank tiles
    const tilesG = q(".sc-gd-tiles");
    const tiles = RANK.map((c, r) => { const y0 = 92 + r * 109, g = el("g", { class: "sc-gd-tile" }, tilesG), v = { cx: 118, cy: 0, s: 38 };
      const name = el("text", { class: "ddp-label", x: 46, y: y0 + 16, style: `fill:${c[0]};font-size:14.5px` }, g); name.textContent = "Rank " + r;
      const cap = el("text", { class: "ddp-mono", x: 190, y: y0 + 16, "text-anchor": "end", style: "fill:#8796ab;font-size:11.5px" }, g);
      const draw = surface(g, v, 11, c, 16, [0.1, 0.3, 0.5, 0.7].map(t => t * ZMAX));
      const e = draw(full); v.cy = y0 + 63 - (e[0] + e[1]) / 2; draw(full);
      return { g, v, cap, draw, local: arrow(g, INK, 2.2, "sc-gd-ar-ink"), mean: arrow(g, TEAL, 2.6, "sc-gd-ar-small"), dot: el("circle", { r: 3.8, fill: INK, stroke: "#fff", "stroke-width": 1.4 }, g) }; });
    // chart
    const pips = Array.from({ length: TOTAL }, (_, i) => el("rect", { class: "sc-gd-pip", x: 740 + i * 8.4 + Math.floor(i / STEPS) * 4, y: 120, width: 6.2, height: 6.2, rx: 2 }, q(".sc-gd-pips")));
    const cx = i => CH.x0 + (CH.x1 - CH.x0) * i / TOTAL, L0 = quad(START[0], START[1], MIN, 1), cy = L => CH.y1 - (CH.y1 - CH.y0) * Math.min(1.12, L / L0) / 1.12;
    q(".sc-gd-seps").innerHTML = Array.from({ length: EPOCHS }, (_, e) => (e ? `<path d="M${cx(e * STEPS)} ${CH.y0 - 6} V${CH.y1}" stroke="#dbe3ee" stroke-width="1.2" stroke-dasharray="3 4"/>` : "")
      + `<text class="ddp-small" x="${(cx(e * STEPS) + cx((e + 1) * STEPS)) / 2}" y="${CH.y1 + 16}" text-anchor="middle" style="fill:#8796ab;font-size:11.5px">epoch ${e}</text>`).join("");
    const dotsG = q(".sc-gd-dots"), curve = q(".sc-gd-curve"), nowDot = q(".sc-gd-now");
    const say = q(".sc-gd-say"), playBtn = q(".sc-bk-play"), rowEls = [...root.querySelectorAll(".sc-gd-row")], segs = [...root.querySelectorAll(".sc-bk-seg")];
    const lines = [...slide.querySelectorAll(".dino-code .wsi-code-line")];

    // ---------- the model
    const st = { playing: false, active: false, raf: 0, last: 0, t: 0, it: 0, ranks: 4, run: 0, mode: "iter", single: false, theta: START.slice(), hist: [], losses: [], batch: null, prev: null, rnd: null, lastLine: -2, tilesFresh: false };
    const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    const gauss = () => Math.sqrt(-2 * Math.log(1 - st.rnd())) * Math.cos(2 * Math.PI * st.rnd());
    function deal() {                                        // every rank draws a batch: the same valley, nudged
      st.prev = st.batch;
      st.batch = RANK.map(() => ({ m: [MIN[0] + SIGMA * gauss(), MIN[1] + SIGMA * gauss()], k: Math.max(0.7, 1 + 0.14 * gauss()) }));
      if (!st.prev) st.prev = st.batch;
      const use = st.batch.slice(0, st.ranks);
      st.g = st.batch.map(b => grad(st.theta, b.m, b.k));
      st.mean = [0, 1].map(i => use.reduce((s, _, r) => s + st.g[r][i], 0) / use.length);
      st.next = [st.theta[0] - LR * st.mean[0], st.theta[1] - LR * st.mean[1]].map(v => Math.max(-0.94, Math.min(0.94, v)));
      st.losses[st.it] = use.map(b => quad(st.theta[0], st.theta[1], b.m, b.k));
      st.t = 0; st.mode = "iter"; st.tilesFresh = false;
    }
    function commit() {
      st.theta = st.next; st.it++; st.hist.push(st.theta);
      if (st.it >= TOTAL) { st.mode = "done"; st.t = 0; } else if (st.it % STEPS === 0) { st.mode = "epoch"; st.t = 0; } else deal();
      if (st.single) { st.single = false; st.playing = false; }
    }
    function reset() { st.run++; st.rnd = rng(11 + st.run * 7919 + st.ranks); st.theta = START.slice(); st.hist = [st.theta]; st.losses = []; st.it = 0; st.batch = null; st.prev = null; deal(); }
    const slow = () => st.single || st.it < 2;
    const rate = () => (st.single ? 1 : st.mode === "done" ? 1 : st.mode === "epoch" ? 1 : st.it < 2 ? 0.85 : st.it < STEPS ? 1.9 : 3.3);
    const LEN = { iter: 3100, epoch: 1900, done: 4600 };

    // ---------- drawing: everything is a function of the state and the time inside the current step
    const zOf = (b, e) => { if (!b) return full; const p = st.prev, r = st.batch.indexOf(b), a = p[r];
      const m = [a.m[0] + (b.m[0] - a.m[0]) * e, a.m[1] + (b.m[1] - a.m[1]) * e], k = a.k + (b.k - a.k) * e; return (x, y) => lift(quad(x, y, m, k)); };
    const shown = g => { const n = Math.hypot(g[0], g[1]) || 1, len = 0.3 + 0.3 * Math.tanh(n / 1.3); return [-g[0] / n * len, -g[1] / n * len]; };   // on the small tiles: direction, with a hint of size
    function paint() {
      const it = st.mode === "iter", t = it ? st.t : LEN.iter, done = st.mode === "done";
      const eB = it ? ease(t / 600) : 1, aL = it ? clamp01((t - 600) / 550) : 0, aG = it ? clamp01((t - 1000) / 450) : 0, aM = it ? clamp01((t - 1500) / 500) : 0, eS = it ? ease((t - 2100) / 850) : 0;
      const th = it ? [st.theta[0] + (st.next[0] - st.theta[0]) * eS, st.theta[1] + (st.next[1] - st.theta[1]) * eS] : st.theta;
      // tiles
      if (eB < 1 || !st.tilesFresh) { tiles.forEach((tl, r) => { tl.zf = zOf(st.batch[r], eB); tl.draw(tl.zf); }); st.tilesFresh = eB >= 1; }
      tiles.forEach((tl, r) => { const on = r < st.ranks, zf = tl.zf || full, p = proj(tl.v, th[0], th[1], zf(th[0], th[1]) + 0.02);
        tl.g.dataset.off = on ? "0" : "1"; tl.dot.setAttribute("cx", p[0].toFixed(1)); tl.dot.setAttribute("cy", p[1].toFixed(1));
        tl.cap.textContent = on ? "batch " + (Math.min(st.it, TOTAL - 1) * st.ranks + r) : "idle";
        if (!it || !on) { tl.local.set("", 0); tl.mean.set("", 0); return; }
        const lv = inside(st.theta, shown(st.g[r])), mv = inside(st.theta, shown(st.mean));
        tl.local.set(aL > 0.03 ? track(tl.v, zf, st.theta, lv, aL) : "", (1 - 0.7 * aM) * (1 - eS));
        tl.mean.set(aM > 0.03 && st.ranks > 1 ? track(tl.v, zf, st.theta, mv, aM) : "", 1 - eS); });
      // the big surface
      wLocal.forEach((a, r) => { if (!it || r >= st.ranks || st.ranks === 1) { a.set("", 0); return; }
        a.set(aG > 0.03 ? track(WV, full, st.theta, inside(st.theta, [-LR * st.g[r][0] * 1, -LR * st.g[r][1] * 1]), aG) : "", (1 - 0.6 * aM) * (1 - eS)); });
      const stepVec = it ? [st.next[0] - st.theta[0], st.next[1] - st.theta[1]] : [0, 0], grow = st.ranks === 1 ? aG : aM;
      wMean.set(it && grow > 0.03 && Math.hypot(stepVec[0], stepVec[1]) > 0.012 ? track(WV, full, st.theta, stepVec, grow) : "", 1 - 0.75 * eS);
      const P = p => proj(WV, p[0], p[1], full(p[0], p[1]) + 0.015);
      let d = ""; st.hist.forEach((p, i) => { const s = P(p); d += (i ? "L" : "M") + s[0].toFixed(1) + " " + s[1].toFixed(1); });
      const pt = P(th); d += "L" + pt[0].toFixed(1) + " " + pt[1].toFixed(1);
      trail.setAttribute("d", d); trailU.setAttribute("d", d);
      stepDots.forEach((c, i) => { if (i < st.hist.length) { const s = P(st.hist[i]); c.setAttribute("cx", s[0].toFixed(1)); c.setAttribute("cy", s[1].toFixed(1)); c.removeAttribute("display"); } else c.setAttribute("display", "none"); });
      epochRings.forEach((c, e) => { const i = (e + 1) * STEPS; if (i < st.hist.length) { const s = P(st.hist[i]); c.setAttribute("cx", s[0].toFixed(1)); c.setAttribute("cy", s[1].toFixed(1)); c.removeAttribute("display"); } else c.setAttribute("display", "none"); });
      const s0 = P(st.hist[0]); startLab.setAttribute("x", s0[0].toFixed(1)); startLab.setAttribute("y", (s0[1] + 20).toFixed(1)); startLab.setAttribute("opacity", st.hist.length > 1 ? 1 : 0);
      wDot.setAttribute("cx", pt[0].toFixed(1)); wDot.setAttribute("cy", pt[1].toFixed(1)); wLab.setAttribute("transform", `translate(${(pt[0] + 10).toFixed(1)} ${(pt[1] - 9).toFixed(1)}) scale(.019 -.019)`);
      // chart and counters
      const epoch = Math.min(EPOCHS - 1, Math.floor(st.it / STEPS));
      q(".sc-gd-epoch").textContent = done ? "4 epochs done" : `Epoch ${epoch} of ${EPOCHS - 1}`;
      q(".sc-gd-count").textContent = `step ${Math.min(TOTAL, st.it + (done ? 0 : 1))}/${TOTAL}`;
      pips.forEach((p, i) => { p.dataset.on = i < st.it ? "1" : i === st.it && !done ? "2" : "0"; });
      let c = ""; st.hist.forEach((p, i) => { c += (i ? "L" : "M") + cx(i).toFixed(1) + " " + cy(quad(p[0], p[1], MIN, 1)).toFixed(1); });
      curve.setAttribute("d", c);
      const li = st.hist.length - 1; nowDot.setAttribute("cx", cx(li)); nowDot.setAttribute("cy", cy(quad(st.theta[0], st.theta[1], MIN, 1)));
      let dots = ""; st.losses.forEach((ls, i) => { if (ls && (i < st.it || (it && t > 600))) ls.forEach((L, r) => { dots += `<circle cx="${cx(i).toFixed(1)}" cy="${cy(L).toFixed(1)}" r="2.3" fill="${RANK[r][0]}" opacity=".7"/>`; }); });
      if (dotsG.dataset.n !== dots.length + "") { dotsG.innerHTML = dots; dotsG.dataset.n = dots.length; }
      // which move is on, and which line of the code that is
      const phase = !it ? -1 : t < 1500 ? 0 : t < 2100 ? 1 : 2;
      rowEls.forEach((g, i) => { g.dataset.state = done ? "done" : phase < 0 ? "todo" : i < phase ? "done" : i === phase ? "now" : "todo"; });
      const line = done ? -1 : st.mode === "epoch" ? 1 : t < 600 ? 2 : t < 1000 ? 3 : t < 2100 ? 5 : 6;
      if (line !== st.lastLine) { st.lastLine = line; lines.forEach((l, i) => l.classList.toggle("sc-gd-on", i === line)); slide.classList.toggle("sc-gd-live", line >= 0); }
      // narration
      const one = st.ranks === 1, e1 = Math.floor(st.it / STEPS);
      let s;
      if (done) s = one ? "One batch per step still gets there, by a rougher path. Try 4 ranks again." : "Four epochs later the weights sit near the bottom. The wobble is batch noise.";
      else if (st.mode === "epoch") s = `Epoch ${e1 - 1} is done: every sample was used once. set_epoch(${e1}) reshuffles.`;
      else if (!slow()) s = `Epoch ${e1}, step ${st.it % STEPS + 1} of ${STEPS}: new batches, new gradients, one shared step.`;
      else if (t < 600) s = one ? "The rank loads a batch. Its loss surface is a rough copy of the real one." : "Each rank loads its own batch, so each one sees a slightly different loss surface.";
      else if (t < 1500) s = one ? "backward(): the downhill direction of this one batch." : "backward(): four downhill directions at the same weights. They disagree.";
      else if (t < 2100) s = one ? "With one rank there is nothing to average: the step follows this batch alone." : "All-reduce averages the four gradients into one shared direction.";
      else s = one ? "optimizer.step(): the weights move along that single noisy direction." : "optimizer.step(): every replica makes the same move, so the weights stay equal.";
      if (say.textContent !== s) say.textContent = s;
      playBtn.dataset.on = st.playing ? "1" : "0";
      segs.forEach(g => g.setAttribute("aria-pressed", String(+g.dataset.ranks === st.ranks)));
    }
    function tick(now) {
      const dt = Math.min(64, now - st.last); st.last = now;
      st.t += dt * rate();
      if (st.t >= LEN[st.mode]) { if (st.mode === "iter") commit(); else if (st.mode === "epoch") deal(); else reset(); }
      paint();
      if (st.playing) st.raf = requestAnimationFrame(tick);
    }
    function play() { if (st.mode === "done") reset(); st.playing = true; st.last = performance.now(); cancelAnimationFrame(st.raf); st.raf = requestAnimationFrame(tick); paint(); }
    function pause() { st.playing = false; st.single = false; cancelAnimationFrame(st.raf); paint(); }
    function finish() { while (st.mode !== "done") { if (st.mode === "epoch") deal(); st.t = LEN.iter; commit(); } st.playing = false; paint(); }   // no motion: show the whole run at once
    function restart() { cancelAnimationFrame(st.raf); st.single = false; reset(); if (still.matches) finish(); else play(); }
    const press = (g, fn) => { g.addEventListener("click", e => { e.stopPropagation(); fn(e); });
      g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); fn(e); } }); };
    press(playBtn, () => (st.playing ? pause() : play()));
    press(q(".sc-gd-step"), () => { if (st.mode === "done") reset(); if (st.mode === "epoch") deal(); else if (st.mode === "iter" && st.t > 0 && !st.single) { st.t = LEN.iter; commit(); if (st.mode === "epoch") deal(); if (st.mode === "done") { pause(); return; } }
      st.single = true; st.playing = true; st.last = performance.now(); cancelAnimationFrame(st.raf); st.raf = requestAnimationFrame(tick); });
    segs.forEach(g => press(g, () => { st.ranks = +g.dataset.ranks; restart(); }));
    const check = () => { const on = !slide.hidden && !stage.hasAttribute("hidden") && !document.hidden;
      if (on && !st.active) { st.active = true; restart(); } else if (!on && st.active) { st.active = false; pause(); slide.classList.remove("sc-gd-live"); st.lastLine = -2; } };
    reset(); if (still.matches) finish(); else paint();
    new MutationObserver(check).observe(slide, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
    document.addEventListener("visibilitychange", check);
    const again = slide.querySelector(".ddp-replay");
    if (again) again.addEventListener("click", () => { if (st.active) restart(); });
    check();
  })();
  /* /SCALE:DESCENT */
}
