export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:SHARDPACK from loose files to mixed batches in four moves. Nothing moves until the viewer asks. */
  (() => {
    const root = document.querySelector("#sc-shards .sc-sp");
    if (!root) return;
    const slide = root.closest(".slide"), stage = root.closest(".ddp-stage");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const S = 6, PER = 8, N = S * PER, BS = 4, PERM = [3, 0, 5, 1, 4, 2], INK = "#253850", MUTED = "#718198", EPS = 2;
    const COL = [["#426da9", "#edf3fc"], ["#348b88", "#ecf7f5"], ["#8565ac", "#f3eef9"], ["#b98343", "#fbf3e9"], ["#a8532f", "#fdf1ea"], ["#5d7f3a", "#f1f7ea"]];
    const SX = k => 46 + k * 152, CELL = c => [26 + (c % 4) * 29, 46 + Math.floor(c / 4) * 30], SLOT = k => [306 + k * 26.500, 360], BPOS = e => [300 + Math.floor(e / BS) * 54 + 14 + (e % 2) * 20, 456 + (Math.floor(e / 2) % 2) * 22];
    const sans = (x, y, s, size, fill, extra = "", cls = "ddp-small") => `<text class="${cls}" x="${x}" y="${y}" style="font-size:${size}px;fill:${fill};${extra}">${s}</text>`;
    const card = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-sp-sh)"/>`;
    const ease = x => x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3), cl = x => Math.max(0, Math.min(1, x)), lerp = (a, b, e) => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
    let html = `<defs><filter id="sc-sp-sh" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#253a51" flood-opacity=".1"/></filter></defs>
      ${card(30, 78, 940, 150)}${sans(52, 103, "On disk", 15, INK, "", "ddp-label")}<text class="ddp-small disk" x="120" y="102.500" style="font-size:12.5px;fill:${MUTED}"></text>
      <g class="sc-sp-chip" data-c="opens"><rect x="540" y="87" width="216" height="24" rx="12"/><text class="ddp-small" x="648" y="103.500" style="font-size:12px"></text></g>
      <g class="sc-sp-chip" data-c="order"><rect x="766" y="87" width="188" height="24" rx="12"/><text class="ddp-small" x="860" y="103.500" style="font-size:12px"></text></g>`;
    for (let s = 0; s < S; s++) { html += `<g class="sc-sp-shard" data-s="${s}"><rect class="card" x="0" y="116" width="140" height="100" rx="12"/><text class="ddp-mono" x="70" y="135" text-anchor="middle" style="font-size:10.8px;fill:${COL[s][0]};font-weight:650">tiles-00000${s}.tar</text>`;
      for (let c = 0; c < PER; c++) html += `<rect class="sc-sp-cell" data-s="${s}" data-c="${c}" x="${CELL(c)[0] - 12}" y="${116 + CELL(c)[1] - 11}" width="24" height="22" rx="5"/>`;
      html += "</g>"; }
    html += `<rect class="headbox" x="0" y="0" width="28" height="26" rx="6" fill="none" stroke="${INK}" stroke-width="2" style="display:none"/>
      ${card(30, 240, 940, 58)}<text class="ddp-label intitle" x="52" y="265" style="font-size:15px;fill:${INK}">Inside a shard</text><text class="ddp-small insub" x="52" y="283" style="font-size:12px;fill:${MUTED}"></text>
      <g class="strip">${[0, 1, 2].map(i => `<g class="sc-sp-samp"><rect class="o" x="${306 + i * 204}" y="251" width="196" height="36" rx="9"/>${["jpg", "cls"].map((x, j) => `<rect class="f" x="${314 + i * 204 + j * 94}" y="257" width="86" height="24" rx="6"/><text class="ddp-mono" x="${357 + i * 204 + j * 94}" y="273.500" text-anchor="middle" style="font-size:11.5px">00012${3 + i}.${x}</text>`).join("")}</g>`).join("")}
        <text class="ddp-mono" x="930" y="274" text-anchor="middle" style="font-size:15px;fill:${MUTED}">…</text><path class="sweep" d="" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" opacity="0"/></g>
      ${card(30, 310, 940, 96)}${sans(52, 338, "Shuffle buffer", 15, INK, "", "ddp-label")}<text class="ddp-small bufsub" x="52" y="358" style="font-size:12px;fill:${MUTED}"></text>${sans(52, 374, "a random one leaves for each new one", 12, MUTED)}
      <g class="slots"></g>
      ${card(30, 418, 940, 104)}${sans(52, 446, "Batches of 4", 15, INK, "", "ddp-label")}${sans(52, 466, "colour shows the shard", 12, MUTED)}
      <g class="sc-sp-chip" data-c="mix"><rect x="52" y="480" width="206" height="26" rx="13"/><text class="ddp-small" x="155" y="497.500" style="font-size:12px"></text></g>
      ${Array.from({ length: N / BS }, (_, b) => `<rect class="sc-sp-batch" x="${300 + b * 54}" y="434" width="48" height="66" rx="9"/>`).join("")}
      <g class="toks"></g>${card(30, 534, 940, 56)}
      <g class="sc-bk-btn sc-sp-nav" role="button" tabindex="0" data-dir="-1" aria-label="Previous move"><rect x="46" y="546" width="66" height="32" rx="10"/><text x="79" y="567">Back</text></g>
      <g class="sc-bk-btn sc-sp-nav is-next" role="button" tabindex="0" data-dir="1" aria-label="Next move"><rect x="120" y="546" width="74" height="32" rx="10"/><text x="157" y="567">Next</text></g>
      <text class="ddp-small say0" x="210" y="567" style="fill:${INK};font-size:14px"></text>
      ${sans(736, 566.500, "buffer size", 12.500, MUTED, "text-anchor:end")}
      ${[4, 12, 24].map((c, i) => `<g class="sc-bk-btn sc-bk-seg" role="button" tabindex="0" data-c="${c}" aria-label="Buffer of ${c} samples"><rect x="${746 + i * 50}" y="547" width="44" height="30" rx="10"/><text x="${768 + i * 50}" y="567.500" text-anchor="middle">${c}</text></g>`).join("")}
      <g class="sc-bk-btn sc-bk-play" role="button" tabindex="0" aria-label="Loop the four moves automatically" data-on="0"><title>Loop</title><circle cx="934" cy="562" r="15"/>
        <path data-ic="play" d="M930 555 l10.500 7 l-10.500 7 Z" fill="#fff"/><path data-ic="pause" d="M929.500 556 v12 M938.500 556 v12" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/></g>`;
    root.innerHTML = html;
    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
    const shards = all(".sc-sp-shard"), cells = all(".sc-sp-cell"), slotsG = q(".slots"), toksG = q(".toks"), headbox = q(".headbox"), disk = q(".disk"), bufsub = q(".bufsub");
    const chip = { order: q('.sc-sp-chip[data-c="order"]'), mix: q('.sc-sp-chip[data-c="mix"]'), opens: q('.sc-sp-chip[data-c="opens"]') }, strip = q(".strip"), sweep = q(".sweep"), intitle = q(".intitle"), insub = q(".insub"), say = q(".say0"), playBtn = q(".sc-bk-play"), navs = all(".sc-sp-nav"), segs = all(".sc-bk-seg");
    const lines = [...slide.querySelectorAll('.dino-code [data-dino-step="2"] .wsi-code-line')];
    toksG.innerHTML = Array.from({ length: N }, () => `<circle r="8" stroke-width="1.6" opacity="0"/>`).join("");
    const toks = [...toksG.children];
    const JIT = Array.from({ length: N }, (_, i) => { const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 12543.123, c = Math.sin(i * 39.425) * 9631.77; return [((a - Math.floor(a)) - .5) * 15, ((b - Math.floor(b)) - .5) * 26 - 4, ((c - Math.floor(c)) - .5) * 44]; });
    const st = { c: 12, u: 0, playing: false, auto: false, raf: 0, last: 0, active: false, stopAt: 0 };
    let DUR, END, TOTAL, plan, mix;
    // sample n in reading order: shard PERM[n / 8], cell n % 8. The plan says which buffer slot it takes and when it leaves.
    function build() { const C = st.c; let seed = 20260 + C; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
      plan = Array.from({ length: N }, (_, n) => ({ shard: PERM[Math.floor(n / PER)], cell: n % PER, slot: 0, out: 0, e: 0 }));
      const buf = []; let e = 0;
      for (let n = 0; n < N; n++) { if (buf.length === C) { const j = Math.floor(rnd() * C), m = buf[j]; plan[m].out = n; plan[m].e = e++; plan[n].slot = plan[m].slot; buf[j] = n; } else { plan[n].slot = buf.length; buf.push(n); } }
      for (let d = 0; buf.length; d++) { const j = Math.floor(rnd() * buf.length), m = buf.splice(j, 1)[0]; plan[m].out = N + d; plan[m].e = e++; }
      const byE = plan.slice().sort((a, b) => a.e - b.e); let kinds = 0; for (let b = 0; b < N / BS; b++) kinds += new Set(byE.slice(b * BS, b * BS + BS).map(p => p.shard)).size; mix = kinds / (N / BS);
      DUR = [1200, 1300, Math.max(900, Math.min(2400, C * 120)), N * 95 + 500]; END = DUR.map((d, i) => DUR.slice(0, i + 1).reduce((a, b) => a + b, 0)); TOTAL = END[3];
      slotsG.innerHTML = Array.from({ length: C }, (_, k) => `<circle class="sc-sp-slot" cx="${SLOT(k)[0]}" cy="${SLOT(k)[1]}" r="10.500"/>`).join("");
      bufsub.textContent = `holds ${C} samples in memory;`; segs.forEach(sg => sg.setAttribute("aria-pressed", String(+sg.dataset.c === C)));
    }
    const phaseOf = u => { let k = 0; while (k < 3 && u >= END[k]) k++; return k; };
    function paint() {
      const C = st.c, u = st.u, ph = phaseOf(u), rest = u <= 0 && !st.playing;
      const p0 = cl(u / DUR[0]), p1 = ease(cl((u - END[0]) / DUR[1])), r = u < END[1] ? -1 : u < END[2] ? C * (u - END[1]) / DUR[2] : C + (N + 1) * (u - END[2]) / DUR[3], finished = u >= TOTAL - 1 - EPS;
      const xOf = s => SX(s) + (SX(PERM.indexOf(s)) - SX(s)) * p1;
      shards.forEach((g, s) => { g.setAttribute("transform", `translate(${xOf(s).toFixed(1)} 0)`); g.dataset.on = p0 >= s * PER / N * .78 + .04 ? 1 : 0; });
      cells.forEach(c => { const s = +c.dataset.s, k = +c.dataset.c, i = s * PER + k, n = PERM.indexOf(s) * PER + k, e = ease(cl((p0 - i / N * .78) / .2)), packed = e > .6, read = r >= n, j = JIT[i], cc = CELL(k);
        c.setAttribute("transform", e >= 1 ? "" : `translate(${(j[0] * (1 - e)).toFixed(1)} ${(j[1] * (1 - e)).toFixed(1)}) rotate(${(j[2] * (1 - e)).toFixed(1)} ${cc[0]} ${116 + cc[1]})`);
        c.style.fill = packed ? COL[s][1] : "#fff"; c.style.stroke = packed ? COL[s][0] : "#9fb0c6"; c.style.opacity = read ? .28 : 1; });
      const cur = r >= 0 && r < N ? Math.floor(r) : -1; headbox.style.display = cur < 0 ? "none" : "";
      if (cur >= 0) { const p = plan[cur], c = CELL(p.cell); headbox.setAttribute("x", xOf(p.shard) + c[0] - 14); headbox.setAttribute("y", 116 + c[1] - 13); }
      toks.forEach((t, n) => { const p = plan[n], a = [xOf(p.shard) + CELL(p.cell)[0], 116 + CELL(p.cell)[1]], b = SLOT(p.slot), z = BPOS(p.e); let pos = null;
        if (r >= n) pos = r < n + 1 ? lerp(a, b, ease(r - n)) : r < p.out ? b : r < p.out + 1 ? lerp(b, z, ease(r - p.out)) : z;
        t.setAttribute("opacity", pos ? 1 : 0); if (pos) { t.setAttribute("cx", pos[0].toFixed(1)); t.setAttribute("cy", pos[1].toFixed(1)); t.setAttribute("fill", COL[p.shard][1]); t.setAttribute("stroke", COL[p.shard][0]); } });
      disk.textContent = p0 < 1 ? "100 million loose files, one per sample" : "10,000 tar shards of about 150 MB (six shown)";
      chip.opens.querySelector("text").textContent = p0 < 1 ? "opens per epoch: 100 million" : "opens per epoch: 10,000"; chip.opens.dataset.tone = p0 < 1 ? "bad" : "good";
      chip.order.querySelector("text").textContent = p1 <= 0 ? "shard order: as written" : "shard order: shuffled"; chip.order.dataset.tone = p1 >= 1 ? "good" : "";
      chip.mix.querySelector("text").textContent = finished ? `${mix.toFixed(1)} shards per batch of 4` : "shards per batch: not known yet"; chip.mix.dataset.tone = finished ? (mix >= 2.5 ? "good" : "bad") : "";
      // inside the shard that is being read: files in pairs, and a head that sweeps it once from front to back
      const rs = cur >= 0 ? plan[cur].shard : -1, f = cur >= 0 ? (r - Math.floor(r / PER) * PER) / PER : 0;
      strip.dataset.state = p0 < 1 ? "none" : rs >= 0 ? "read" : "idle"; strip.style.setProperty("--c", rs >= 0 ? COL[rs][0] : "#9fb0c6"); strip.style.setProperty("--t", rs >= 0 ? COL[rs][1] : "#f8fafd");
      sweep.setAttribute("opacity", rs >= 0 ? 1 : 0); if (rs >= 0) sweep.setAttribute("d", `M${(306 + f * 604).toFixed(1)} 246V292`);
      intitle.textContent = rs >= 0 ? `Inside tiles-00000${rs}.tar` : "Inside a shard"; intitle.style.fill = rs >= 0 ? COL[rs][0] : INK;
      insub.textContent = p0 < 1 ? "nothing is packed yet" : rs >= 0 ? "one open, then one long read" : "files that share a name are one sample";
      const on = rest ? [] : [[1], [2], [4], [4, 5]][ph]; lines.forEach((l, i) => l.classList.toggle("sc-sp-on", st.active && on.includes(i)));
      const LINES = ["Samples are packed into a few large tar shards.", "Every epoch starts by shuffling the order of the shards.", "Each shard is read front to back; samples fill the buffer.",
        finished && mix < 2.5 ? "A small buffer barely mixes: a batch is mostly one shard." : "A random sample leaves for each new one: the order is mixed."];
      say.textContent = rest ? "From loose files to mixed batches in four moves. Press →." : LINES[ph];
      playBtn.dataset.on = st.auto ? "1" : "0";
      navs.forEach(n => { n.dataset.end = !st.auto && !st.playing && (+n.dataset.dir < 0 ? u <= 0 : u >= TOTAL - 1 - EPS) ? 1 : 0; });
    }
    function tick(now) {
      if (!st.playing) return;
      const dt = Math.max(0, Math.min(64, now - st.last)); st.last = now; st.u += dt;
      if (st.auto) { if (st.u >= TOTAL + 1200) st.u = 0; }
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
    // another buffer size shows its finished batches, so the mixing can be compared at a glance
    segs.forEach(g => press(g, () => { cancelAnimationFrame(st.raf); st.playing = false; st.auto = false; st.c = +g.dataset.c; build(); settle(TOTAL - 1); }));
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
    build(); settle(still.matches ? TOTAL - 1 : 0);
    new MutationObserver(check).observe(slide, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
    document.addEventListener("visibilitychange", () => { if (document.hidden && (st.auto || st.playing)) settle(st.u); });
    const again = slide.querySelector(".ddp-replay");
    if (again) again.addEventListener("click", () => { if (st.active) settle(0); });
    check();
  })();
  /* /SCALE:SHARDPACK */

  /* SCALE:SHARDSPLIT deal the shards to ranks, then to workers, then read an epoch twice. Nothing moves until the viewer asks. */
  (() => {
    const root = document.querySelector("#sc-shards .sc-sr");
    if (!root) return;
    const slide = root.closest(".slide"), stage = root.closest(".ddp-stage");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const INK = "#253850", MUTED = "#718198", TEAL = "#287a78", EPS = 2, NS = 16, NR = 4;
    const TONE = [["#edf3fc", "#426da9"], ["#ecf7f5", "#348b88"], ["#f3eef9", "#8565ac"], ["#fbf3e9", "#b98343"]];
    const SIZE = [[.24, .22, .25, .22], [.26, .25, .24, .25], [.21, .23, .22, .22], [.25, .24, .23, .25]], LEN = SIZE.map(s => s.reduce((a, b) => a + b, 0)), STOP = .88, CUT = .86;
    const DUR = [2600, 1800, 3600, 3200], END = DUR.map((d, i) => DUR.slice(0, i + 1).reduce((a, b) => a + b, 0)), TOTAL = END[3], NM = 4;
    const cl = x => Math.max(0, Math.min(1, x)), ease = x => 1 - Math.pow(1 - cl(x), 3), f1 = v => v.toFixed(1);
    const TX = i => 52 + i * 56.5, LY = r => 198 + r * 51, BX = 452, BW = 384, GX = [160, 312, 214, 366];
    const sans = (x, y, s, size, fill, extra = "", cls = "ddp-small") => `<text class="${cls}" x="${x}" y="${y}" style="font-size:${size}px;fill:${fill};${extra}">${s}</text>`;
    const card = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-sr-sh)"/>`;
    let h = `<defs><filter id="sc-sr-sh" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#253a51" flood-opacity=".1"/></filter></defs>`;
    h += card(30, 66, 940, 84) + sans(52, 90, "16 shards on disk", 13.5, INK, "", "ddp-label") + `<text class="ddp-mono rule" x="948" y="90" text-anchor="end" style="font-size:12.5px;fill:${MUTED};opacity:0">rank r keeps shards[r::4]</text>`;
    for (let i = 0; i < NS; i++) h += `<g class="sc-sr-top" data-i="${i}"><rect x="${f1(TX(i))}" y="102" width="48" height="36" rx="8" stroke-width="1.4"/><text class="ddp-mono" x="${f1(TX(i) + 24)}" y="125" text-anchor="middle" style="font-size:13.5px;font-weight:600">${i}</text></g>`;
    h += card(30, 162, 940, 246) + sans(52, 186, "4 ranks, 2 loader workers each", 13.5, INK, "", "ddp-label") + `<g class="barhead" opacity="0">${sans(BX, 186, "steps taken this epoch", 12, MUTED)}<rect x="${BX + 148}" y="176.500" width="22" height="10" rx="3" fill="#c9d4e3"/>${sans(BX + 176, 186, "the data a rank holds", 12, MUTED)}</g>`
      + `<g class="cut" opacity="0"><path d="M${f1(BX + CUT * BW)} 194V398" stroke="${TEAL}" stroke-width="2" stroke-dasharray="5 4"/><text class="ddp-mono" x="${f1(BX + CUT * BW + 8)}" y="187" style="font-size:12px;fill:#1d6360;font-weight:600">with_epoch(n)</text></g>`;
    for (let r = 0; r < NR; r++) { const y = LY(r), t = TONE[r];
      h += `<rect x="46" y="${y}" width="908" height="42" rx="10" fill="#f8fafd" stroke="#e6ebf2" stroke-width="1"/><rect x="54" y="${y + 8}" width="60" height="26" rx="13" fill="${t[0]}" stroke="${t[1]}" stroke-width="1.2"/>` + sans(84, y + 25.500, `rank ${r}`, 12, t[1], "text-anchor:middle;font-weight:700")
        + [0, 1].map(w => `<g class="wk" data-r="${r}" opacity="0"><rect x="${w ? 276 : 124}" y="${y + 11}" width="30" height="20" rx="10" fill="#fff" stroke="#c9d4e3" stroke-width="1.1"/>${sans(w ? 291 : 139, y + 25, `w${w}`, 10.5, "#5e7290", "text-anchor:middle;font-weight:650", "ddp-mono")}</g>`).join("")
        + `<rect class="have" data-r="${r}" x="${BX}" y="${y + 11}" width="${f1(LEN[r] * BW)}" height="20" rx="6" fill="${t[1]}" opacity="0"/><rect class="took" data-r="${r}" x="${BX}" y="${y + 11}" width="0" height="20" rx="6" fill="${t[1]}"/>`
        + `<g class="sc-sr-tag" data-r="${r}" opacity="0"><rect y="${y + 9}" width="92" height="24" rx="12"/><text class="ddp-small" y="${y + 25.500}" style="font-size:11px"></text></g>`; }
    // the shards themselves: dealt from the row on top into the lanes, then read
    h += `<g class="toks">${Array.from({ length: NS }, (_, i) => { const t = TONE[i % 4]; return `<g opacity="0"><rect width="48" height="34" rx="8" fill="${t[0]}" stroke="${t[1]}" stroke-width="1.5"/><rect class="rd" x="2" y="2" width="0" height="30" rx="6" fill="${t[1]}" opacity=".32"/><text class="ddp-mono" x="24" y="22" text-anchor="middle" style="font-size:13px;fill:${t[1]};font-weight:700">${i}</text></g>`; }).join("")}</g>`;
    h += card(30, 420, 940, 56) + [0, 1, 2].map(i => `<g class="sc-sr-chip" data-i="${i}"><rect x="${46 + i * 306}" y="434" width="296" height="28" rx="14"/><text class="ddp-small" x="${194 + i * 306}" y="452.500" style="font-size:12px"></text></g>`).join("");
    h += card(30, 488, 940, 56) + `<g class="sc-bk-btn sc-sr-nav" role="button" tabindex="0" data-dir="-1" aria-label="Previous move"><rect x="46" y="500" width="66" height="32" rx="10"/><text x="79" y="521">Back</text></g>
      <g class="sc-bk-btn sc-sr-nav is-next" role="button" tabindex="0" data-dir="1" aria-label="Next move"><rect x="120" y="500" width="74" height="32" rx="10"/><text x="157" y="521">Next</text></g>
      <text class="ddp-small say0" x="210" y="521" style="fill:${INK};font-size:14px"></text><text class="ddp-small count" x="902" y="521" text-anchor="end" style="fill:${MUTED};font-size:12.5px"></text>
      <g class="sc-bk-btn sc-bk-play" role="button" tabindex="0" aria-label="Loop the four moves automatically" data-on="0"><title>Loop</title><circle cx="934" cy="516" r="15"/>
        <path data-ic="play" d="M930 509 l10.500 7 l-10.500 7 Z" fill="#fff"/><path data-ic="pause" d="M929.500 510 v12 M938.500 510 v12" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/></g>`;
    root.innerHTML = h;

    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
    const tops = all(".sc-sr-top"), toks = [...q(".toks").children], wks = all(".wk"), have = all(".have"), took = all(".took"), tags = all(".sc-sr-tag"), chips = all(".sc-sr-chip"), rule = q(".rule"), barhead = q(".barhead"), cut = q(".cut");
    const say = q(".say0"), count = q(".count"), playBtn = q(".sc-bk-play"), navs = all(".sc-sr-nav");
    const lines = [...slide.querySelectorAll('.dino-code [data-dino-step="3"] .wsi-code-line')];
    const CODE = [[4], [0, 4], [], [1, 2]];
    const SAY = ["Each rank keeps every fourth shard, so no two ranks open the same file.", "Inside a rank, each loader worker takes every second one of those.",
      "Shards differ in size: rank 2 runs out first, and the others wait for it forever.", "A fixed epoch length stops every rank at the same step."];
    const st = { u: 0, playing: false, auto: false, raf: 0, last: 0, active: false, stopAt: 0 };
    const phaseOf = u => { let k = 0; while (k < NM - 1 && u >= END[k]) k++; return k; };
    function paint() {
      const u = st.u, ph = phaseOf(u), rest = u <= 0 && !st.playing;
      const p = k => u >= END[k] - 1 - EPS ? 1 : cl((u - (k ? END[k - 1] : 0)) / DUR[k]);
      const again = p(3) > 0, tau = again ? CUT * cl((p(3) - .15) / .7) : STOP * cl(p(2) / .85), stuck = !again && p(2) >= .85, done = again && p(3) >= .85;
      rule.style.opacity = cl(p(0) / .1);
      toks.forEach((g, i) => { const r = i % 4, k = Math.floor(i / 4), d = ease((p(0) - i * .045) / .28), gr = ease((p(1) - r * .12) / .5), on = p(0) > i * .045;
        const x = TX(i) + ((130 + k * 56) + (GX[k] - (130 + k * 56)) * gr - TX(i)) * d, y = 102 + (LY(r) + 4 - 102) * d;
        g.setAttribute("opacity", on ? 1 : 0); g.setAttribute("transform", `translate(${f1(x)} ${f1(y)})`);
        // how much of this shard its worker has read: each worker supplies half of the rank's batches
        const s = SIZE[r], mine = k % 2 === 0 ? [s[0], s[2]] : [s[1], s[3]], other = k % 2 === 0 ? s[1] + s[3] : s[0] + s[2], c = Math.min(tau / 2, mine[0] + mine[1]) + Math.max(0, tau / 2 - other);
        g.querySelector(".rd").setAttribute("width", f1(44 * cl(k < 2 ? c / mine[0] : (c - mine[0]) / mine[1])));
        const top = tops[i], tr = top.querySelector("rect"), tt = top.querySelector("text"); tr.setAttribute("fill", on ? "none" : "#fff"); tr.setAttribute("stroke", on ? TONE[r][1] : "#c9d4e3"); tr.setAttribute("stroke-dasharray", on ? "4 4" : "none"); tr.style.opacity = on ? .55 : 1; tt.style.fill = on ? TONE[r][1] : INK; tt.style.opacity = on ? .55 : 1; });
      wks.forEach(g => g.setAttribute("opacity", f1(ease((p(1) - +g.dataset.r * .12) / .5))));
      const bars = p(2) > .01; barhead.setAttribute("opacity", bars ? 1 : 0); cut.setAttribute("opacity", f1(cl(p(3) / .12)));
      have.forEach(b => b.setAttribute("opacity", bars ? .22 : 0)); took.forEach(b => b.setAttribute("width", f1(Math.min(tau, LEN[+b.dataset.r]) * BW)));
      tags.forEach((g, r) => { const show = stuck || done, txt = done ? "done" : r === 2 ? "out of data" : "waiting"; g.setAttribute("opacity", show ? 1 : 0); g.dataset.tone = done ? "good" : r === 2 ? "bad" : "wait";
        const w = done ? 52 : r === 2 ? 86 : 64, x = BX + LEN[r] * BW + 8; g.querySelector("rect").setAttribute("x", f1(x)); g.querySelector("rect").setAttribute("width", w); const t = g.querySelector("text"); t.textContent = txt; t.setAttribute("x", f1(x + w / 2)); });
      const set = (i, s, tone) => { chips[i].querySelector("text").textContent = s; chips[i].dataset.tone = tone || ""; };
      set(0, p(0) >= 1 ? "no shard is opened by two ranks" : rest ? "shards: not handed out yet" : "handing out the shards", p(0) >= 1 ? "good" : "");
      set(1, p(1) >= 1 ? "8 workers, 2 shards each" : "workers: not split yet", p(1) >= 1 ? "good" : "");
      set(2, done ? "every rank stops at step n" : stuck ? "rank 2 has no batch: DDP hangs" : bars ? "reading the epoch" : "epoch: not started", done ? "good" : stuck ? "bad" : "");
      lines.forEach((l, i) => l.classList.toggle("sc-sr-on", !rest && st.active && CODE[ph].includes(i)));
      say.textContent = rest ? "Sixteen shards, four ranks, two workers each. Press → to hand them out." : SAY[ph]; count.textContent = rest ? "" : `${ph + 1} of ${NM}`;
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
  /* /SCALE:SHARDSPLIT */
}
