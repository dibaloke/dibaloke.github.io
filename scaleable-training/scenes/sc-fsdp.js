export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:FSDPFWD FSDP's forward pass on four GPUs and three blocks. Nothing moves until the viewer asks. */
  (() => {
    const root = document.querySelector("#sc-fsdp .sc-fd");
    if (!root) return;
    const slide = root.closest(".slide"), stage = root.closest(".ddp-stage"), only = root.closest("[data-ddp-only]");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const G = 4, B = 3, INK = "#253850", MUTED = "#718198", EPS = 2;
    const RANK = [["#426da9", "#edf3fc"], ["#348b88", "#ecf7f5"], ["#8565ac", "#f3eef9"], ["#b98343", "#fbf3e9"]];
    const DUR = [1500, 1800, 2000, 1500, 900], END = DUR.map((d, i) => DUR.slice(0, i + 1).reduce((a, b) => a + b, 0)), TOTAL = END[4];
    // within a move: [gather from, gather to], [forward from, forward to], [free from, free to] for each block, as fractions of that move
    const GATHER = [[0, .05, .95], [1, .12, .9], [2, .28, .95]], FWD = [[1, .1, 1], [2, .25, 1], [3, .2, 1]], FREE = [[2, 0, .22], [3, 0, .18], [4, 0, .6]];
    const GX = j => 30 + j * 238, SH = (j, b) => [GX(j) + 44 + b * 66, 170], BAY = (i, k) => GX(i) + 14 + k * 102, SL = (i, k, j) => [BAY(i, k) + 40 + j * 13, 228];
    const sans = (x, y, s, size, fill, extra = "", cls = "ddp-small") => `<text class="${cls}" x="${x}" y="${y}" style="font-size:${size}px;fill:${fill};${extra}">${s}</text>`;
    const card = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#dv-fsdp-shadow)"/>`;
    const chipG = (x, y, w, h, c) => [0.21, 0.5, 0.79].map(f => `<path d="M${x + w * f} ${y}v-5M${x + w * f} ${y + h}v5" stroke="${c[0]}" stroke-width="2.2" stroke-linecap="round"/>`).join("")
      + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${c[1]}" stroke="${c[0]}" stroke-width="1.6"/><rect x="${x + 3.5}" y="${y + 3.5}" width="${w - 7}" height="${h - 7}" rx="6" fill="none" stroke="#fff" stroke-opacity=".9"/>`;
    let html = `<rect class="band" x="184" y="314" width="60" height="110" rx="10" fill="#426da912" stroke="#7f9fcb" stroke-width="1.4" stroke-dasharray="4 4" style="display:none"/>`;
    for (let j = 0; j < G; j++) { const x = GX(j), c = RANK[j];
      html += `<g class="sc-fd-gpu" data-j="${j}" style="--k:${c[0]};--f:${c[1]}"><rect class="card" x="${x}" y="84" width="226" height="212" rx="14" filter="url(#dv-fsdp-shadow)"/>${chipG(x + 14, 100, 66, 32, c)}
        <text class="ddp-chip-label" x="${x + 47}" y="121.500" text-anchor="middle" style="fill:${c[0]};font-size:13.5px">GPU ${j}</text>${sans(x + 92, 113, "keeps one slice", 11.500, MUTED)}${sans(x + 92, 128, "of every block", 11.500, MUTED)}
        ${sans(x + 14, 152, "its shards, always here", 10.500, MUTED)}
        ${[0, 1, 2].map(b => `<g class="sc-fd-shard" data-b="${b}"><rect x="${x + 14 + b * 66}" y="158" width="60" height="24" rx="7"/><text x="${x + 44 + b * 66}" y="174.500">Block ${b + 1}</text></g>`).join("")}
        ${sans(x + 14, 202, "full copies, gathered for now", 10.500, MUTED)}
        ${[0, 1].map(k => `<g class="sc-fd-bay" data-k="${k}"><rect class="box" x="${BAY(j, k)}" y="208" width="96" height="40" rx="9"/><text class="ddp-small name" x="${BAY(j, k) + 7}" y="224"></text><text class="ddp-small tag" x="${BAY(j, k) + 90}" y="244"></text>
          ${[0, 1, 2, 3].map(s => `<rect class="slice" data-s="${s}" x="${SL(j, k, s)[0] - 5.500}" y="213" width="11" height="20" rx="3" fill="${RANK[s][1]}" stroke="${RANK[s][0]}" stroke-width="1.2" opacity="0"/>`).join("")}</g>`).join("")}
        ${sans(x + 14, 274, "activations", 10.500, MUTED)}
        ${[0, 1, 2].map(b => `<rect class="sc-fd-act" x="${x + 86 + b * 44}" y="263" width="38" height="14" rx="4"/><rect class="sc-fd-actfill" data-b="${b}" x="${x + 86 + b * 44}" y="263" width="0" height="14" rx="4"/>`).join("")}</g>`; }
    html += `<g class="toks"></g>${card(470, 314, 490, 110)}${sans(490, 340, "On every GPU right now", 14.500, INK, "font-weight:700", "ddp-label")}${sans(940, 339.500, "AG: all-gather · F: forward", 11.500, MUTED, "text-anchor:end")}
      ${sans(490, 366, "shards it keeps", 12.500, MUTED)}${sans(620, 366, "a quarter of every block", 12.500, INK, "font-weight:600")}
      ${sans(490, 388, "full copies now", 12.500, MUTED)}<text class="ddp-small now" x="620" y="388" style="font-size:12.5px;fill:${INK};font-weight:600"></text>
      ${sans(490, 410, "most at once", 12.500, MUTED)}<text class="ddp-small peak" x="620" y="410" style="font-size:12.5px;fill:${INK};font-weight:600"></text>
      ${card(30, 470, 940, 56)}
      <g class="sc-bk-btn sc-fd-nav" role="button" tabindex="0" data-dir="-1" aria-label="Previous move"><rect x="46" y="482" width="66" height="32" rx="10"/><text x="79" y="503">Back</text></g>
      <g class="sc-bk-btn sc-fd-nav is-next" role="button" tabindex="0" data-dir="1" aria-label="Next move"><rect x="120" y="482" width="74" height="32" rx="10"/><text x="157" y="503">Next</text></g>
      <text class="ddp-small say0" x="210" y="503" style="fill:${INK};font-size:14px"></text>
      <text class="ddp-mono mv" x="862" y="502.500" text-anchor="end" style="fill:#8796ab;font-size:12px"></text>${sans(908, 502.500, "loop", 12, "#8796ab", "text-anchor:end")}
      <g class="sc-bk-btn sc-bk-play" role="button" tabindex="0" aria-label="Loop the five moves automatically" data-on="0"><circle cx="934" cy="498" r="15"/>
        <path data-ic="play" d="M930 491 l10.500 7 l-10.500 7 Z" fill="#fff"/><path data-ic="pause" d="M929.500 492 v12 M938.500 492 v12" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/></g>`;
    root.innerHTML = html;
    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
    const gpus = all(".sc-fd-gpu").map(g => ({ g, shards: [...g.querySelectorAll(".sc-fd-shard")], bays: [...g.querySelectorAll(".sc-fd-bay")].map(b => ({ b, name: b.querySelector(".name"), tag: b.querySelector(".tag"), slices: [...b.querySelectorAll(".slice")] })), acts: [...g.querySelectorAll(".sc-fd-actfill")] }));
    const toksG = q(".toks"), band = q(".band"), nowT = q(".now"), peakT = q(".peak"), say = q(".say0"), mv = q(".mv"), playBtn = q(".sc-bk-play"), navs = all(".sc-fd-nav");
    toksG.innerHTML = Array.from({ length: G * G }, (_, n) => `<rect width="11" height="20" rx="3" fill="${RANK[n % G][1]}" stroke="${RANK[n % G][0]}" stroke-width="1.3" opacity="0"/>`).join("");
    const toks = [...toksG.children];
    // the slide's own schedule chips (AG1..AG3, F1..F3) follow the same clock
    const chips = {}; stage.querySelectorAll("g.ddp-enter").forEach(g => { const t = g.textContent.trim(); if (/^(AG|F)[123]$/.test(t) && !g.closest("[data-ddp-only='3']")) chips[t] = g; });
    const st = { u: 0, playing: false, auto: false, raf: 0, last: 0, active: false, stopAt: 0 };
    const ease = x => x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3);
    const phaseOf = u => { let k = 0; while (k < 4 && u >= END[k]) k++; return k; };
    // progress of an interval [move, from, to] at time u: 0 before, 1 after
    const prog = (iv, u) => { const s0 = iv[0] ? END[iv[0] - 1] : 0, a = s0 + iv[1] * DUR[iv[0]], b = s0 + iv[2] * DUR[iv[0]]; const p = (u - a) / (b - a); return p >= .995 ? 1 : Math.max(0, p); };

    function paint() {
      const u = st.u, ph = phaseOf(u), rest = u <= 0 && !st.playing;
      const g = GATHER.map(iv => prog(iv, u)), f = FWD.map(iv => prog(iv, u)), fr = FREE.map(iv => prog(iv, u));
      let now = [], tk = 0; toks.forEach(t => t.setAttribute("opacity", 0));
      gpus.forEach((gp, i) => {
        gp.shards.forEach((s, b) => { s.dataset.on = g[b] > 0 && g[b] < 1 ? 1 : 0; });
        gp.bays.forEach((bay, k) => { let who = -1; for (let b = 0; b < B; b++) if (b % 2 === k && g[b] > 0 && fr[b] < 1) who = b;
          bay.name.textContent = who < 0 ? "" : "B" + (who + 1);
          const using = who >= 0 && f[who] > 0 && f[who] < 1, gathering = who >= 0 && g[who] < 1;
          bay.b.dataset.st = using ? "u" : gathering ? "g" : ""; bay.tag.textContent = who < 0 ? "" : using ? "forward" : gathering ? "gathering" : fr[who] > 0 ? "freed" : f[who] >= 1 ? "used" : "ready";
          bay.slices.forEach((sl, j) => { const arrived = who >= 0 && g[who] >= Math.min(1, .55 + .1 * j + .15); sl.setAttribute("opacity", who < 0 ? 0 : arrived ? 1 - fr[who] : 0); });
          bay.name.style.opacity = who < 0 ? 0 : 1 - fr[who]; });
        gp.acts.forEach((a, b) => a.setAttribute("width", 38 * f[b]));
      });
      // the slices in flight: from every GPU's shard to every GPU's bay
      for (let b = 0; b < B; b++) if (g[b] > 0 && g[b] < 1) { now.push(b);
        for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const p = ease((g[b] - .1 * j) / .55), t = toks[tk++]; if (p <= 0 || p >= 1) continue;
          const a = SH(j, b), z = SL(i, b % 2, j), x = a[0] + (z[0] - a[0]) * p, y = a[1] + (z[1] - a[1]) * p - Math.sin(p * Math.PI) * (i === j ? 6 : 26);
          t.setAttribute("x", (x - 5.500).toFixed(1)); t.setAttribute("y", (y - 10).toFixed(1)); t.setAttribute("opacity", .95); } }
      const held = []; for (let b = 0; b < B; b++) if (g[b] >= .8 && fr[b] < .5) held.push("Block " + (b + 1));
      nowT.textContent = held.length ? held.join(" and ") : "none"; peakT.textContent = u >= END[0] + .9 * DUR[1] ? "two blocks, however deep the model" : u >= .8 * DUR[0] ? "one block so far" : "none so far";
      // the schedule row and the band over its current column
      const col = rest || u >= END[3] ? -1 : ph; band.style.display = col < 0 ? "none" : ""; band.setAttribute("x", 184 + Math.max(0, col) * 60);
      Object.entries(chips).forEach(([name, el]) => { const b = +name.slice(-1) - 1, p = name[0] === "A" ? g[b] : f[b]; el.dataset.fd = p >= 1 ? "done" : p > 0 ? "now" : "todo"; });
      const LINES = ["All-gather: every GPU receives the other slices of Block 1.", "Block 1 runs forward while Block 2 is already being gathered.", "Block 1 is freed. Block 2 runs forward; Block 3 is gathered.",
        "Block 2 is freed. Block 3 runs forward.", "Block 3 is freed: each GPU is back to its own shards."];
      say.textContent = rest ? "Every GPU holds a quarter of each block. Press → or Next." : LINES[ph]; mv.textContent = rest ? "5 moves" : `move ${ph + 1} of 5`;
      playBtn.dataset.on = st.auto ? "1" : "0";
      navs.forEach(n => { n.dataset.end = !st.auto && !st.playing && (+n.dataset.dir < 0 ? u <= 0 : u >= TOTAL - 1 - EPS) ? 1 : 0; });
    }
    function tick(now) {
      if (!st.playing) return;
      const dt = Math.max(0, Math.min(64, now - st.last)); st.last = now; st.u += dt;
      if (st.auto) { if (st.u >= TOTAL + 700) st.u = 0; }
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
    // this step is on screen only while its own group is shown; on the next step the schedule chips go back to normal
    const check = () => { const on = !slide.hidden && !stage.hasAttribute("hidden") && !only.hasAttribute("hidden") && !document.hidden;
      if (on && !st.active) { st.active = true; settle(0); }
      else if (!on && st.active) { st.active = false; cancelAnimationFrame(st.raf); st.playing = false; st.auto = false; Object.values(chips).forEach(el => el.removeAttribute("data-fd")); } };
    settle(still.matches ? TOTAL - 1 : 0); Object.values(chips).forEach(el => el.removeAttribute("data-fd"));
    new MutationObserver(check).observe(slide, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
    document.addEventListener("visibilitychange", () => { if (document.hidden && (st.auto || st.playing)) settle(st.u); });
    const again = slide.querySelector(".ddp-replay");
    if (again) again.addEventListener("click", () => { if (st.active) settle(0); });
    check();
  })();
  /* /SCALE:FSDPFWD */
}
