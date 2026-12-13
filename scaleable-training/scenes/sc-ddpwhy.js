export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:DATAPARALLEL one training step under nn.DataParallel, looped: scatter, replicate, forward in threads,
     gather, backward, step. The memory meters are schematic: they show which GPU fills up, not real numbers. */
  (() => {
    const root = document.querySelector("#sc-ddpwhy .sc-dp");
    if (!root) return;
    const slide = root.closest(".slide"), stage = root.closest(".ddp-stage");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const RANK = [["#426da9", "#edf3fc"], ["#348b88", "#ecf7f5"], ["#8565ac", "#f3eef9"], ["#b98343", "#fbf3e9"]], INK = "#253850";
    const KIND = { chunk: ["#fbf3e9", "#b98343", "#7a5220"], weights: ["#dfeafb", "#426da9", "#1e509e"], outputs: ["#ebe1f6", "#8565ac", "#5a3d86"], grads: ["#d8efeb", "#348b88", "#1d6360"] };
    const PH = [["scatter", 1700], ["replicate", 1700], ["forward", 1900], ["gather", 1700], ["backward", 2200], ["step", 1900]];
    const TOTAL = PH.reduce((s, p) => s + p[1], 0), YC = [0, 152, 234, 316];
    const ease = u => (u <= 0 ? 0 : u >= 1 ? 1 : u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2), clamp = u => Math.max(0, Math.min(1, u));
    // lanes between GPU 0 and GPU i: one out, one back
    const lane = i => ({ out: [[336, 196 + (i - 2) * 24], [470, 196 + (i - 2) * 24], [560, YC[i] - 11], [694, YC[i] - 11]], back: [[694, YC[i] + 13], [560, YC[i] + 13], [470, 266 + (i - 2) * 24], [336, 266 + (i - 2) * 24]] });
    const bez = (p, t) => { const m = 1 - t; return [m * m * m * p[0][0] + 3 * m * m * t * p[1][0] + 3 * m * t * t * p[2][0] + t * t * t * p[3][0], m * m * m * p[0][1] + 3 * m * m * t * p[1][1] + 3 * m * t * t * p[2][1] + t * t * t * p[3][1]]; };
    const d = p => `M${p[0][0]} ${p[0][1]} C${p[1][0]} ${p[1][1]} ${p[2][0]} ${p[2][1]} ${p[3][0]} ${p[3][1]}`;
    const chip = (x, y, w, h, c) => { const pins = [0.21, 0.5, 0.79].map(f => `<path d="M${x + w * f} ${y}v-6M${x + w * f} ${y + h}v6" stroke="${c[0]}" stroke-width="2.4" stroke-linecap="round"/>`).join("");
      return pins + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${c[1]}" stroke="${c[0]}" stroke-width="1.6"/><rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="7" fill="none" stroke="#fff" stroke-opacity=".9"/>`; };
    const meter = (x, y, w, id) => `<rect x="${x}" y="${y}" width="${w}" height="12" rx="5" fill="#f3f6fa" stroke="#e1e7ef"/><rect class="sc-dp-fill" data-g="${id}" x="${x}" y="${y}" width="0" height="12" rx="5" fill="#426da9"/>`;
    const bads = ["weights are copied again every step", "threads share one interpreter (the GIL)", "GPU 0 runs out of memory first", "cannot leave a single machine"];
    const held = ["weights", "optimizer state", "outputs", "loss", "gradients"];
    let html = `<defs><filter id="sc-dp-sh" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#253a51" flood-opacity=".1"/></filter>
        <marker id="sc-dp-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.6" markerHeight="4.6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#9fb0c8"/></marker></defs>
      <rect x="30" y="76" width="940" height="302" rx="18" fill="#fbfcfe" stroke="#c9d4e3" stroke-width="1.3"/>
      <text class="ddp-label" x="52" y="103" style="fill:${INK};font-size:15.5px">One Python process</text>
      <text class="ddp-small" x="668" y="103" text-anchor="end" style="fill:#718198;font-size:13px">one thread per GPU, one at a time in Python</text>
      ${[0, 1, 2, 3].map(k => `<g class="sc-dp-thread" data-k="${k}"><rect x="${678 + k * 68}" y="87" width="64" height="22" rx="11"/><text class="ddp-mono" x="${710 + k * 68}" y="102.5" text-anchor="middle" style="font-size:11px">thread ${k}</text></g>`).join("")}`;
    // GPU 0, which owns the model
    html += `<g class="sc-dp-gpu" data-g="0"><rect class="card" x="52" y="118" width="284" height="246" rx="16" fill="#fff" stroke="#9fb6d6" stroke-width="1.5" filter="url(#sc-dp-sh)"/>${chip(70, 138, 104, 44, RANK[0])}
        <text class="ddp-chip-label" x="122" y="167" text-anchor="middle" style="fill:${RANK[0][0]};font-size:17px">GPU 0</text>
        <text class="ddp-label" x="188" y="156" style="fill:${INK};font-size:14.5px">owns the model</text><text class="ddp-small" x="188" y="175" style="fill:#718198;font-size:12.5px">and collects the results</text>
        <text class="ddp-small" x="70" y="208" style="fill:#718198;font-size:12.5px">memory</text><text class="ddp-mono sc-dp-pct" data-g="0" x="318" y="208" text-anchor="end" style="fill:${INK};font-size:12px"></text>${meter(70, 214, 248, 0)}
        ${held.map((h, k) => { const w = [72, 116, 70, 46, 84][k], x = [70, 148, 70, 146, 198][k], y = k < 2 ? 238 : 268;
          return `<g class="sc-dp-chip" data-k="${k}" data-on="${k < 2 ? 1 : 0}"><rect x="${x}" y="${y}" width="${w}" height="24" rx="12" fill="${k < 2 ? "#edf3fc" : k === 4 ? "#ecf7f5" : "#f3eef9"}" stroke="${k < 2 ? "#9fb6d6" : k === 4 ? "#a9d3cf" : "#c2b2d5"}" stroke-width="1.2"/>
            <text class="ddp-small" x="${x + w / 2}" y="${y + 16.5}" text-anchor="middle" style="fill:${k < 2 ? "#1e509e" : k === 4 ? "#1d6360" : "#5a3d86"};font-size:12.5px;font-weight:600">${h}</text></g>`; }).join("")}
        <text class="ddp-small" x="70" y="322" style="fill:#718198;font-size:12.5px">batch</text>
        ${[0, 1, 2, 3].map(k => `<rect class="sc-dp-chunk" data-k="${k}" x="${114 + k * 51}" y="308" width="46" height="20" rx="6" fill="${KIND.chunk[0]}" stroke="${KIND.chunk[1]}" stroke-width="1.3"/>`).join("")}
        <text class="ddp-small sc-dp-note" x="70" y="350" style="fill:#8f6126;font-size:12px"></text></g>`;
    // the other GPUs
    for (let i = 1; i <= 3; i++) { const y = YC[i], L = lane(i);
      html += `<path d="${d(L.out)}" fill="none" stroke="${RANK[i][0]}" stroke-width="1.8" stroke-dasharray="4 6" stroke-linecap="round" opacity=".55" marker-end="url(#sc-dp-ar)"/>
        <path d="${d(L.back)}" fill="none" stroke="#9fb0c8" stroke-width="1.8" stroke-dasharray="4 6" stroke-linecap="round" opacity=".75" marker-end="url(#sc-dp-ar)"/>
        <g class="sc-dp-gpu" data-g="${i}"><rect class="card" x="698" y="${y - 36}" width="252" height="72" rx="14" fill="#fff" stroke="${RANK[i][0]}" stroke-opacity=".55" stroke-width="1.4" filter="url(#sc-dp-sh)"/>${chip(712, y - 21, 92, 42, RANK[i])}
        <text class="ddp-chip-label" x="758" y="${y + 6}" text-anchor="middle" style="fill:${RANK[i][0]};font-size:16px">GPU ${i}</text>
        ${meter(818, y - 20, 118, i)}<text class="ddp-small sc-dp-status" data-g="${i}" x="818" y="${y + 14}" style="fill:#5e7290;font-size:12.5px"></text></g>`; }
    html += `<text class="ddp-small" x="52" y="363" style="fill:#718198;font-size:0px"></text>`;
    // the six moves, the four problems, the narration
    const PW = [50, 60, 54, 48, 60, 38]; let px = 350;
    html += PH.map((p, k) => { const x = px; px += PW[k] + 5; return `<g class="sc-dp-ph" data-k="${k}"><rect x="${x}" y="338" width="${PW[k]}" height="24" rx="12"/><text class="ddp-small" x="${x + PW[k] / 2}" y="354.5" text-anchor="middle" style="font-size:10.5px">${p[0]}</text></g>`; }).join("");
    html += bads.map((b, k) => { const x = 30 + (k % 2) * 480, y = 392 + Math.floor(k / 2) * 54;
      return `<g class="sc-dp-bad" data-k="${k}"><rect x="${x}" y="${y}" width="460" height="44" rx="12"/><path d="M${x + 20} ${y + 16} l12 12 m0 -12 l-12 12" stroke="#a8532f" stroke-width="2.2" stroke-linecap="round"/><text class="t ddp-small" x="${x + 48}" y="${y + 28}" style="font-size:16px">${b}</text></g>`; }).join("");
    html += `<rect x="30" y="506" width="940" height="56" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-dp-sh)"/>
      <g class="sc-bk-btn sc-dp-nav" role="button" tabindex="0" data-dir="-1" aria-label="Previous move"><rect x="46" y="518" width="66" height="32" rx="10"/><text x="79" y="539" text-anchor="middle">Back</text></g>
      <g class="sc-bk-btn sc-dp-nav is-next" role="button" tabindex="0" data-dir="1" aria-label="Next move"><rect x="120" y="518" width="74" height="32" rx="10"/><text x="157" y="539" text-anchor="middle">Next</text></g>
      <text class="sc-dp-say ddp-small" x="210" y="539.500" style="fill:${INK};font-size:15px"></text><text class="ddp-mono sc-dp-step" x="880" y="539" text-anchor="end" style="fill:#8796ab;font-size:12.5px"></text>
      <text class="ddp-small" x="916" y="539" text-anchor="end" style="fill:#8796ab;font-size:12.5px">loop</text>
      <g class="sc-bk-btn sc-bk-play" role="button" tabindex="0" aria-label="Loop the six moves automatically" data-on="0"><circle cx="940" cy="534" r="15"/>
        <path data-ic="play" d="M936 527 l10.500 7 l-10.500 7 Z" fill="#fff"/><path data-ic="pause" d="M935.500 528 v12 M944.500 528 v12" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/></g>
      <g class="sc-dp-toks">${[1, 2, 3].map(i => `<g class="sc-dp-tok" data-i="${i}" display="none"><rect x="-32" y="-12" width="64" height="24" rx="8" stroke-width="1.5" filter="url(#sc-dp-sh)"/><text class="ddp-small" y="4.5" text-anchor="middle" style="font-size:12px;font-weight:650"></text></g>`).join("")}</g>`;
    root.innerHTML = html;
    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
    const toks = all(".sc-dp-tok"), fills = all(".sc-dp-fill"), gpus = all(".sc-dp-gpu"), phs = all(".sc-dp-ph"), chips = all(".sc-dp-chip"), badEls = all(".sc-dp-bad"), threads = all(".sc-dp-thread"), chunks = all(".sc-dp-chunk"), status = all(".sc-dp-status");
    const say = q(".sc-dp-say"), stepText = q(".sc-dp-step"), playBtn = q(".sc-bk-play"), pct = q(".sc-dp-pct"), note = q(".sc-dp-note"), navs = all(".sc-dp-nav");
    const LINES = ["scatter: the batch is cut into four chunks; three travel to the other GPUs.",
      "replicate: the weights are copied from GPU 0 to every other GPU, on every step.",
      "forward: one thread per GPU runs its replica, but only one runs Python at a time.",
      "gather: every output is copied back to GPU 0, where the loss is computed.",
      "backward: gradients flow out through the replicas and are summed on GPU 0.",
      "step: only GPU 0’s weights change, so every copy is stale and gets copied again."];
    const INTRO = "One training step here has six moves. Press → or Next to play them one at a time.";
    const START = PH.map((p, k) => PH.slice(0, k).reduce((a, b) => a + b[1], 0));
    // nothing moves until you ask: phase is the last move shown (-1 before the first), auto is the optional loop
    const st = { t: 0, playing: false, auto: false, raf: 0, last: 0, active: false, steps: 1, phase: -1, stopAt: 0 };
    const set = (e, k, v) => { if (e.dataset[k] !== String(v)) e.dataset[k] = v; };
    const txt = (e, v) => { if (e.textContent !== v) e.textContent = v; };
    function token(i, kind, path, e, label) {
      const g = toks[i - 1];
      if (e <= 0.001 || e >= 0.999) { g.setAttribute("display", "none"); return; }
      const p = bez(path, e), c = KIND[kind], r = g.firstElementChild, tx = g.lastElementChild;
      g.removeAttribute("display"); g.setAttribute("transform", `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`);
      r.setAttribute("fill", c[0]); r.setAttribute("stroke", c[1]); tx.style.fill = c[2]; txt(tx, label);
    }
    function paint() {
      let t = st.t % TOTAL, ph = 0; while (t >= PH[ph][1]) { t -= PH[ph][1]; ph++; }
      const u = t / PH[ph][1], rest = st.phase < 0 && !st.playing;
      phs.forEach((g, k) => set(g, "state", rest ? "todo" : k < ph ? "done" : k === ph ? "now" : "todo"));
      // travelling copies: three at a time, a little apart
      for (let i = 1; i <= 3; i++) { const L = lane(i), v = clamp(u * 1.3 - (i - 1) * 0.1), e = ease(v);
        if (ph === 0) token(i, "chunk", L.out, e, "chunk " + i);
        else if (ph === 1) token(i, "weights", L.out, e, "weights");
        else if (ph === 3) token(i, "outputs", L.back, e, "outputs");
        else if (ph === 4) { const half = u < 0.42; token(i, "grads", half ? L.out : L.back, ease(clamp((half ? u / 0.42 : (u - 0.42) / 0.58) * 1.25 - (i - 1) * 0.08)), "grads"); }
        else token(i, "chunk", L.out, 0, ""); }
      const arrived = i => clamp(u * 1.3 - (i - 1) * 0.1) >= 0.999;
      // what each GPU holds, as a share of its memory
      const m0 = 0.42 + (ph >= 2 && ph <= 4 ? 0.07 : 0) + (ph === 3 ? 0.17 * ease(u) : ph > 3 ? 0.17 : 0) + (ph === 4 ? 0.22 * ease(clamp((u - 0.5) / 0.5)) : ph === 5 ? 0.22 * (1 - ease(clamp((u - 0.55) / 0.45))) : 0) - (ph === 5 ? 0.17 * ease(clamp((u - 0.55) / 0.45)) : 0);
      const mem = [m0];
      for (let i = 1; i <= 3; i++) mem[i] = (ph > 0 || arrived(i) ? 0.06 : 0) + (ph > 1 || (ph === 1 && arrived(i)) ? 0.22 : 0) + (ph >= 2 && ph <= 4 ? 0.14 : 0);
      if (ph === 5) for (let i = 1; i <= 3; i++) mem[i] = 0.28 * (1 - ease(clamp((u - 0.5) / 0.5)));
      fills.forEach(f => { const g = +f.dataset.g, w = +(f.previousElementSibling.getAttribute("width")); f.setAttribute("width", (w * Math.min(1, mem[g])).toFixed(1)); f.setAttribute("fill", mem[g] > 0.8 ? "#a8532f" : g ? RANK[g][0] : "#426da9"); });
      txt(pct, Math.round(mem[0] * 100) + "%");
      gpus.forEach(g => { const i = +g.dataset.g; set(g, "busy", ph === 2 || (ph === 5 && i === 0) || (ph === 4 && i > 0) ? 1 : 0); set(g, "stale", i > 0 && ph === 5 && u > 0.3 ? 1 : 0); });
      gpus[0].querySelector("rect.card").setAttribute("stroke", mem[0] > 0.8 ? "#a8532f" : "#9fb6d6");
      status.forEach(s => { const i = +s.dataset.g;
        txt(s, ph === 0 ? (arrived(i) ? "holds chunk " + i : "idle") : ph === 1 ? (arrived(i) ? "chunk + model copy" : "holds chunk " + i) : ph === 2 ? "forward on chunk " + i : ph === 3 ? "sends outputs back" : ph === 4 ? "runs backward" : (u > 0.3 ? "copy is now stale" : "waiting")); });
      chips.forEach((c, k) => set(c, "on", k < 2 || (k < 4 ? (ph === 3 && u > 0.75) || ph > 3 : (ph === 4 && u > 0.85) || (ph === 5 && u < 0.6)) && !(ph === 5 && u >= 0.6 && k >= 2) ? 1 : 0));
      chunks.forEach((c, k) => { c.style.opacity = k === 0 ? 1 : ph === 0 && u * 1.3 - (k - 1) * 0.1 < 0.06 ? 1 : ph === 5 && u > 0.8 ? 1 : 0.12; });
      txt(note, rest ? "" : ph === 0 ? "chunk 0 stays here" : ph === 2 ? "GPU 0 runs a replica as well" : ph === 5 ? (u > 0.8 ? "next batch" : "weights updated here only") : "");
      const hop = ph === 2 ? Math.floor(u * 14) % 4 : -1;
      threads.forEach((g, k) => set(g, "on", k === hop ? 1 : 0));
      badEls.forEach((g, k) => set(g, "on", (k === 0 && ph === 1) || (k === 1 && ph === 2) || (k === 2 && (ph === 3 || ph === 4)) || (k === 3 && ph === 5) ? 1 : 0));
      txt(say, rest ? INTRO : LINES[ph]); txt(stepText, st.auto ? "step " + st.steps : rest ? "6 moves" : `move ${ph + 1} of 6`);
      playBtn.dataset.on = st.auto ? "1" : "0";
      navs.forEach(g => set(g, "end", (+g.dataset.dir < 0 ? st.phase < 0 : st.phase >= PH.length - 1) && !st.auto ? 1 : 0));
    }
    const phaseAt = t => { let k = 0, r = t % TOTAL; while (r >= PH[k][1]) { r -= PH[k][1]; k++; } return k; };
    function tick(now) {
      if (!st.playing) return;
      const dt = Math.min(64, now - st.last); st.last = now;
      st.t += dt;
      if (st.auto) { if (st.t >= TOTAL) { st.t -= TOTAL; st.steps++; } }
      else if (st.t >= st.stopAt) { st.t = st.stopAt; st.playing = false; }
      paint(); if (st.playing) st.raf = requestAnimationFrame(tick);
    }
    // show the picture as it stands after move k (k = -1: before the first), with nothing moving
    function settle(k) { cancelAnimationFrame(st.raf); st.playing = false; st.auto = false; st.phase = k; st.t = k < 0 ? 0 : START[k] + PH[k][1] - 1; paint(); }
    function playMove(k) {
      cancelAnimationFrame(st.raf); st.auto = false; st.phase = k; st.t = START[k]; st.stopAt = START[k] + PH[k][1] - 1;
      if (still.matches) { settle(k); return; }
      st.playing = true; st.last = performance.now(); st.raf = requestAnimationFrame(tick); paint();
    }
    // both return false when there is nothing left to do here, so the deck can move on
    const next = () => { if (st.auto) { settle(phaseAt(st.t)); return true; } if (st.phase >= PH.length - 1) { if (st.playing) { settle(st.phase); return true; } return false; } playMove(st.phase + 1); return true; };
    const back = () => { if (st.auto) { settle(phaseAt(st.t) - 1); return true; } if (st.phase < 0) return false; settle(st.phase - 1); return true; };
    const loop = () => { if (st.auto) { settle(phaseAt(st.t)); return; } cancelAnimationFrame(st.raf);
      st.t = st.phase < 0 || st.phase >= PH.length - 1 ? 0 : START[st.phase + 1]; st.auto = true; st.playing = true; st.steps = 1; st.last = performance.now(); st.raf = requestAnimationFrame(tick); paint(); };
    const press = (g, fn) => { g.addEventListener("click", e => { e.stopPropagation(); fn(e); });
      g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); fn(e); } }); };
    const deck = dir => { if (typeof stepPresentation === "function") stepPresentation(dir); };
    navs.forEach(g => press(g, () => { const dir = +g.dataset.dir; if (!(dir > 0 ? next() : back())) deck(dir); }));
    press(playBtn, loop);
    phs.forEach((g, k) => { g.style.cursor = "pointer"; press(g, () => playMove(k)); });
    // the deck's own keys step through the six moves first, then carry on to the next step of the slide
    window.addEventListener("keydown", e => {
      if (!st.active || document.querySelector("dialog[open]") || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
      const dir = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
      if (!dir) return;
      const here = st.auto || (dir > 0 ? st.phase < PH.length - 1 || st.playing : st.phase >= 0);
      if (!here) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (!e.repeat) { if (dir > 0) next(); else back(); }
    }, true);
    const check = () => { const on = !slide.hidden && !stage.hasAttribute("hidden") && !document.hidden;
      if (on && !st.active) { st.active = true; settle(-1); } else if (!on && st.active) { st.active = false; settle(st.phase); } };
    settle(still.matches ? 3 : -1);
    new MutationObserver(check).observe(slide, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
    document.addEventListener("visibilitychange", () => { if (document.hidden && st.auto) settle(phaseAt(st.t)); });
    const again = slide.querySelector(".ddp-replay");
    if (again) again.addEventListener("click", () => { if (st.active) settle(-1); });
    check();
  })();
  /* /SCALE:DATAPARALLEL */
}
