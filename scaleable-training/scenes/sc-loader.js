import "./timeline.js";

export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:LOADER loader workers, the prefetch queue and the GPU on one time axis.
     A worker needs 0.5 s to build a batch, a training step takes 0.15 s, and the queue holds two batches per worker. */
  (() => {
    const root = document.querySelector("#sc-loader .sc-ld");
    if (!root || !window.scTimeline) return;
    const BUILD = 0.5, STEP = 0.15, DUR = 4, X0 = 178, X1 = 956, PX = (X1 - X0) / DUR, OPTS = [1, 2, 4, 8], DT = 0.005;
    const X = t => X0 + t * PX;
    let N = 4, sim, refs;

    function run(n) {
      const cap = 2 * n, W = Array.from({ length: n }, () => ({ start: 0, blocked: -1, builds: [], waits: [] }));
      const steps = [], occ = [[0, 0]];
      let q = 0, free = 0;
      for (let i = 0; i <= Math.round(DUR / DT); i++) {
        const t = i * DT, before = q;
        W.forEach(w => { if (w.start >= 0 && t >= w.start + BUILD - 1e-9) { w.builds.push([w.start, w.start + BUILD]); w.start = -1; q++; } });
        if (q > 0 && t >= free - 1e-9 && t < DUR - 1e-9) { q--; steps.push([t, Math.min(DUR, t + STEP)]); free = t + STEP; }
        W.forEach(w => {
          if (w.start >= 0 || i === 0) return;
          if (q + W.filter(v => v.start >= 0).length < cap) { if (w.blocked >= 0) { w.waits.push([w.blocked, t]); w.blocked = -1; } w.start = t; }
          else if (w.blocked < 0) w.blocked = t;
        });
        if (q !== before) occ.push([t, q]);
      }
      W.forEach(w => { if (w.start >= 0 && w.start < DUR - 0.01) w.builds.push([w.start, DUR]); if (w.blocked >= 0 && w.blocked < DUR - 0.01) w.waits.push([w.blocked, DUR]); });
      return { cap, W, steps, occ, first: steps.length ? steps[0][0] : DUR };
    }
    const qAt = t => { let v = 0; for (const [s, c] of sim.occ) { if (s <= t + 1e-9) v = c; else break; } return v; };
    const busyTo = t => { if (t <= sim.first) return null; let b = 0; for (const [s, e] of sim.steps) { if (s >= t) break; b += Math.min(e, t) - s; } return b / (t - sim.first); };

    let ticks = "";
    for (let s = 0; s <= DUR; s++) ticks += `<path d="M${X(s)} 372 v7" stroke="#a9b5c6" stroke-width="1.5"/><text class="ddp-small" x="${X(s)}" y="396" text-anchor="middle" style="fill:#718198;font-size:13.5px">${s} s</text>`;
    root.innerHTML = `<defs><filter id="sc-ld-sh" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#253a51" flood-opacity=".1"/></filter>
        <clipPath id="sc-ld-clip"><rect x="${X0 - 8}" y="70" width="0" height="310"/></clipPath></defs>
      <g class="sc-ld-lanes"></g>
      <path d="M${X0} 372 H${X1}" stroke="#a9b5c6" stroke-width="1.5"/>${ticks}
      <g class="sc-tl-ghost"></g><g class="sc-ld-solid" clip-path="url(#sc-ld-clip)"></g>
      <rect x="40" y="480" width="332" height="88" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-ld-sh)"/>
      <text class="ddp-mono" x="62" y="508" style="fill:#253850;font-size:15px">num_workers</text>
      <g class="sc-ld-segs"></g><g class="sc-ld-stats"></g>`;
    const q = s => root.querySelector(s);
    refs = { lanes: q(".sc-ld-lanes"), ghost: q(".sc-tl-ghost"), solid: q(".sc-ld-solid"), clip: q("#sc-ld-clip rect"), segs: q(".sc-ld-segs"), stats: q(".sc-ld-stats") };
    refs.segs.innerHTML = OPTS.map((v, i) => { const x = 62 + i * 74;
      return `<g class="sc-bk-btn sc-bk-seg" role="button" tabindex="0" data-n="${v}" aria-label="${v} workers"><rect x="${x}" y="522" width="66" height="32" rx="10"/><text x="${x + 33}" y="543.500" text-anchor="middle">${v}</text></g>`; }).join("");

    function build() {
      sim = run(N);
      const pitch = N <= 4 ? 42 : 21.5, h = N <= 4 ? 34 : 17, top = 254 - N * pitch, small = N > 4;
      let lanes = "", body = "";
      const lane = (y, hh, name, sub) => `<text class="ddp-small" x="${X0 - 18}" y="${y + hh / 2 + (sub ? -2 : 5)}" text-anchor="end" style="fill:#5e7290;font-size:${small && !sub && hh < 20 ? 11.5 : 14.5}px">${name}</text>`
        + (sub ? `<text class="ddp-small" x="${X0 - 18}" y="${y + hh / 2 + 14}" text-anchor="end" style="fill:#9aa8bb;font-size:12px">${sub}</text>` : "")
        + `<rect x="${X0 - 6}" y="${y}" width="${X1 - X0 + 12}" height="${hh}" rx="${hh < 20 ? 5 : 9}" fill="#f6f8fc" stroke="#e3e9f2"/>`;
      sim.W.forEach((w, k) => {
        const y = top + k * pitch;
        lanes += lane(y, h, "worker " + k);
        w.builds.forEach(([s, e]) => { body += `<rect x="${X(s) + 1.5}" y="${y + 3}" width="${Math.max(2, (e - s) * PX - 3)}" height="${h - 6}" rx="${small ? 4 : 7}" fill="#fbf3e9" stroke="#b98343" stroke-width="1.3"/>`; });
        w.waits.forEach(([s, e]) => { const wd = (e - s) * PX - 3; if (wd < 3) return;
          body += `<rect x="${X(s) + 1.5}" y="${y + 3}" width="${wd}" height="${h - 6}" rx="${small ? 4 : 7}" fill="none" stroke="#a9b5c6" stroke-width="1.2" stroke-dasharray="4 4"/>`
            + (wd > 78 && !small ? `<text class="ddp-small" x="${X(s) + wd / 2}" y="${y + h / 2 + 5}" text-anchor="middle" style="fill:#8796ab;font-size:12.5px">queue full</text>` : ""); });
      });
      lanes += lane(268, 40, "prefetch queue", "holds " + sim.cap) + lane(322, 36, "GPU");
      let d = "M" + X(0) + " 306";
      sim.occ.forEach(([t, c]) => { d += " H" + X(t) + " V" + (306 - 36 * c / sim.cap); });
      body += `<path d="${d} H${X(DUR)} V306 Z" fill="#ecf7f5" stroke="#348b88" stroke-width="1.6" stroke-linejoin="round"/>`;
      let prev = 0;
      sim.steps.concat([[DUR, DUR]]).forEach(([s, e]) => {
        const gap = (s - prev) * PX;
        if (gap > 6) body += `<rect x="${X(prev) + 1.5}" y="325" width="${gap - 3}" height="30" rx="6" fill="none" stroke="#c3cfde" stroke-width="1.2" stroke-dasharray="4 4"/>` + (gap > 46 ? `<text class="ddp-small" x="${X(prev) + gap / 2}" y="345" text-anchor="middle" style="fill:#8796ab;font-size:12.5px">idle</text>` : "");
        if (e > s) body += `<rect x="${X(s) + 1.2}" y="325" width="${(e - s) * PX - 2.4}" height="30" rx="6" fill="#426da9"/>`;
        prev = e;
      });
      refs.lanes.innerHTML = lanes; refs.ghost.innerHTML = body; refs.solid.innerHTML = body;
      refs.segs.querySelectorAll(".sc-bk-seg").forEach(g => g.setAttribute("aria-pressed", String(+g.dataset.n === N)));
      const tiles = [["workers supply", (N / BUILD) + " /s", N + " × 2 a second", "#8f6126"], ["GPU can take", (1 / STEP).toFixed(1) + " /s", "one step per 0.15 s", "#1e509e"],
                     ["in the queue", "", "of " + sim.cap, "#287a78"], ["GPU busy", "", "since the first batch", "#253850"]];
      refs.stats.innerHTML = tiles.map((tl, i) => { const x = 386 + i * 146;
        return `<rect x="${x}" y="480" width="136" height="88" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-ld-sh)"/><text x="${x + 16}" y="504" class="ddp-small" style="fill:#718198;font-size:13.5px">${tl[0]}</text><text x="${x + 16}" y="538" class="ddp-label sc-ld-v${i}" style="fill:${tl[3]};font-size:26px">${tl[1]}</text><text x="${x + 16}" y="557" class="ddp-small" style="fill:#718198;font-size:12px">${tl[2]}</text>`; }).join("");
      refs.vq = q(".sc-ld-v2"); refs.vb = q(".sc-ld-v3");
    }

    build();
    const word = n => ["", "One worker", "Two workers", "", "Four workers", "", "", "", "Eight workers"][n];
    const tl = window.scTimeline(root, { id: "ld", x0: X0, x1: X1, top: 78, bottom: 372, cardY: 410, X, T: x => (x - X0) / PX, end: () => DUR, speed: () => 0.42,
      paint: t => {
        refs.clip.setAttribute("width", Math.max(0, X(t) - X0 + 8));
        refs.vq.textContent = String(qAt(t));
        const b = busyTo(t); refs.vb.textContent = b === null ? "0%" : Math.round(b * 100) + "%";
      },
      narrate: t => {
        if (t >= DUR - 0.02) { const b = busyTo(DUR), idle = sim.W.reduce((a, w) => a + w.waits.reduce((c, [s, e]) => c + e - s, 0), 0) / (N * DUR);
          if (idle > 0.25) return word(N) + " could supply " + (N / BUILD) + " batches a second, but the GPU takes " + (1 / STEP).toFixed(1) + ": they wait " + Math.round(idle * 100) + "% of the time.";
          return word(N) + (N === 1 ? " supplies " : " supply ") + (N / BUILD) + " batches a second; the GPU can take " + (1 / STEP).toFixed(1) + ". It was busy " + Math.round(b * 100) + "% of the time."; }
        if (t < BUILD) return word(N) + (N === 1 ? " builds the first batch" : " each build a batch") + "; the GPU has nothing to train on yet.";
        const training = sim.steps.some(([s, e]) => t >= s && t < e), waiting = sim.W.some(w => w.waits.some(([s, e]) => e - s > 0.12 && t >= s && t < e));
        if (!training) return "The queue is empty, so the GPU waits for the next batch.";
        if (waiting) return "The queue is full: workers pause until the GPU takes a batch.";
        return qAt(t) > 0 ? "The GPU trains on queued batches while the workers build the next ones." : "The GPU trains on the batch that just arrived; nothing is waiting behind it.";
      } });
    refs.segs.querySelectorAll(".sc-bk-seg").forEach(g => tl.press(g, () => { N = +g.dataset.n; build(); tl.restart(); }));
    tl.paint();
  })();
  /* /SCALE:LOADER */

  /* SCALE:STARVED one process loads and trains in turn, so the GPU idles while a single core builds each batch.
     Example timings: 0.5 s to build a batch of 256 on one core, 0.15 s to train on it. */
  (() => {
    const root = document.querySelector("#sc-loader .sc-sv");
    if (!root || !window.scTimeline) return;
    const PARTS = [["read", 0.12, "256 files from disk"], ["decode", 0.2, "JPEG to pixels"], ["augment", 0.14, "crop, flip, colour"], ["collate", 0.04, "stack into a batch"]];
    const BUILD = 0.5, STEP = 0.15, CYC = BUILD + STEP, N = 3, END = N * CYC, BATCH = 256, X0 = 170, PX = 780 / END, X = t => X0 + t * PX;
    const AMB = ["#fbf3e9", "#b98343", "#7a5220"], BLU = ["#dfeafb", "#426da9", "#1e509e"], SHADE = ["#f8e7cc", "#f3dab4", "#f8e7cc", "#f3dab4"];
    const card = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-sv-sh)"/>`;
    const stations = PARTS.map(p => [p[0], p[1].toFixed(2) + " s", p[2], AMB]).concat([["train step", STEP.toFixed(2) + " s", "forward and backward", BLU]]);
    let segs = "";
    for (let c = 0; c < N; c++) { let t = c * CYC;
      PARTS.forEach((p, i) => { const x = X(t) + 1, w = p[1] * PX - 2;
        segs += `<rect x="${x}" y="233" width="${w}" height="30" rx="6" fill="${SHADE[i]}" stroke="${AMB[1]}" stroke-width="1.1"/>` + (w > 44 ? `<text class="ddp-mono" x="${x + w / 2}" y="252.500" text-anchor="middle" style="fill:${AMB[2]};font-size:11px">${p[0]}</text>` : "");
        t += p[1]; });
      segs += `<rect x="${X(t) + 1}" y="233" width="${STEP * PX - 2}" height="30" rx="6" fill="#f3f6fa" stroke="#c3cfde" stroke-width="1.1" stroke-dasharray="4 4"/><text class="ddp-small" x="${X(t) + STEP * PX / 2}" y="252.500" text-anchor="middle" style="fill:#8796ab;font-size:11px">waits</text>`;
      segs += `<rect x="${X(c * CYC) + 1}" y="291" width="${BUILD * PX - 2}" height="30" rx="6" fill="#fafbfd" stroke="#c3cfde" stroke-width="1.1" stroke-dasharray="4 4"/><text class="ddp-small" x="${X(c * CYC) + BUILD * PX / 2}" y="310.500" text-anchor="middle" style="fill:#8796ab;font-size:12.5px">idle</text>`;
      segs += `<rect x="${X(t) + 1}" y="291" width="${STEP * PX - 2}" height="30" rx="6" fill="${BLU[1]}" opacity=".92"/><text class="ddp-mono" x="${X(t) + STEP * PX / 2}" y="310.500" text-anchor="middle" style="fill:#fff;font-size:11.5px">step</text>`; }
    const ticks = Array.from({ length: N + 1 }, (_, c) => `<path d="M${X(c * CYC)} 328 v6" stroke="#a9b5c6" stroke-width="1.4"/><text class="ddp-mono" x="${X(c * CYC)}" y="347" text-anchor="middle" style="fill:#718198;font-size:11.5px">${(c * CYC).toFixed(2)} s</text>`).join("");
    root.innerHTML = `<defs><filter id="sc-sv-sh" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#253a51" flood-opacity=".1"/></filter>
        <clipPath id="sc-sv-clip"><rect x="${X0 - 6}" y="226" width="0" height="102"/></clipPath></defs>
      ${card(30, 78, 940, 118)}<text class="ddp-label" x="52" y="105" style="fill:#253850;font-size:16.5px">One process builds each batch, then trains on it</text>
      <text class="ddp-small" x="948" y="105" text-anchor="end" style="fill:#718198;font-size:13px">DataLoader(ds, batch_size=256), no workers</text>
      ${stations.map((s, i) => { const x = 52 + i * 181, c = s[3];
        return `<g class="sc-sv-st" data-i="${i}" style="--f:${c[0]};--s:${c[1]}"><rect x="${x}" y="118" width="170" height="62" rx="12"/><text class="ddp-label" x="${x + 14}" y="142" style="fill:${c[2]};font-size:15px">${s[0]}</text>
          <text class="ddp-mono" x="${x + 156}" y="142" text-anchor="end" style="fill:${c[2]};font-size:12px">${s[1]}</text><text class="ddp-small" x="${x + 14}" y="164" style="fill:#5e7290;font-size:12.5px">${s[2]}</text></g>`
          + (i < 4 ? `<path d="M${x + 172} 149 h7" stroke="#a9b5c6" stroke-width="1.8" stroke-linecap="round"/>` : ""); }).join("")}
      ${card(30, 206, 940, 150)}<text class="ddp-label" x="52" y="246" style="fill:${AMB[2]};font-size:14px">main process</text><text class="ddp-small" x="52" y="263" style="fill:#718198;font-size:12px">one CPU core</text>
      <text class="ddp-label" x="52" y="304" style="fill:${BLU[2]};font-size:14px">GPU</text><g class="sc-sv-led"><circle cx="92" cy="299.500" r="5.500"/></g><text class="ddp-small sc-sv-gpu" x="52" y="321" style="fill:#718198;font-size:12px"></text>
      <rect x="${X0 - 4}" y="228" width="${END * PX + 8}" height="40" rx="9" fill="#f6f8fc" stroke="#e3e9f2"/><rect x="${X0 - 4}" y="286" width="${END * PX + 8}" height="40" rx="9" fill="#f6f8fc" stroke="#e3e9f2"/>
      <g class="sc-tl-ghost">${segs}</g><g clip-path="url(#sc-sv-clip)">${segs}</g>${ticks}
      ${card(40, 436, 294, 88)}<text class="ddp-small" x="62" y="462" style="fill:#718198;font-size:13.5px">GPU busy</text><text class="ddp-number sc-sv-util" x="62" y="506" style="fill:#a8532f;font-size:36px"></text>
      <rect x="170" y="486" width="142" height="14" rx="6" fill="#f3f6fa" stroke="#e1e7ef"/><rect class="sc-sv-ubar" x="170" y="486" width="0" height="14" rx="6" fill="#a8532f" opacity=".85"/><text class="ddp-small" x="312" y="516" text-anchor="end" style="fill:#8796ab;font-size:11.5px">of the time so far</text>
      ${card(353, 436, 294, 88)}<text class="ddp-small" x="375" y="462" style="fill:#718198;font-size:13.5px">samples per second</text><text class="ddp-number sc-sv-rate" x="375" y="506" style="fill:#253850;font-size:36px"></text>
      <text class="ddp-small" x="625" y="494" text-anchor="end" style="fill:#5e7290;font-size:12.5px">the GPU alone</text><text class="ddp-small" x="625" y="511" text-anchor="end" style="fill:#5e7290;font-size:12.5px">could do ${Math.round(BATCH / STEP).toLocaleString("en-US")}</text>
      ${card(666, 436, 294, 88)}<text class="ddp-small" x="688" y="462" style="fill:#718198;font-size:13.5px">one step, ${CYC.toFixed(2)} s</text>
      <rect x="688" y="474" width="${250 * BUILD / CYC - 2}" height="24" rx="7" fill="${AMB[0]}" stroke="${AMB[1]}" stroke-width="1.2"/><rect x="${688 + 250 * BUILD / CYC}" y="474" width="${250 * STEP / CYC}" height="24" rx="7" fill="${BLU[1]}"/>
      <text class="ddp-small" x="688" y="515" style="fill:${AMB[2]};font-size:12.5px;font-weight:600">${Math.round(100 * BUILD / CYC)}% building the batch</text><text class="ddp-small" x="938" y="515" text-anchor="end" style="fill:${BLU[2]};font-size:12.5px;font-weight:600">${Math.round(100 * STEP / CYC)}% training</text>`;
    const q = s => root.querySelector(s), clip = q("#sc-sv-clip rect"), st = [...root.querySelectorAll(".sc-sv-st")], led = q(".sc-sv-led"), gpuText = q(".sc-sv-gpu"), util = q(".sc-sv-util"), ubar = q(".sc-sv-ubar"), rate = q(".sc-sv-rate");
    const txt = (e, v) => { if (e.textContent !== v) e.textContent = v; };
    const where = t => { const c = Math.min(N - 1, Math.floor(t / CYC)), u = t - c * CYC; let acc = 0;
      for (let i = 0; i < PARTS.length; i++) { acc += PARTS[i][1]; if (u < acc) return [c, i, u]; }
      return [c, 4, u]; };
    window.scTimeline(root, { id: "sv", x0: X0, x1: X(END), top: 222, bottom: 330, cardY: 368, X, T: x => (x - X0) / PX, end: () => END,
      speed: t => (t < CYC ? 0.13 : 0.19),
      paint: t => {
        clip.setAttribute("width", Math.max(0, X(t) - X0 + 6));
        const [c, i] = where(t), over = t >= END - 1e-6;
        st.forEach((g, k) => { g.dataset.on = !over && k === i ? "1" : "0"; });
        const busy = Math.min(c + (i === 4 ? 1 : 0), N) * STEP - (i === 4 && !over ? (c + 1) * CYC - t : 0), share = t > 0.02 ? busy / t : 0;
        led.dataset.on = !over && i === 4 ? "1" : "0"; txt(gpuText, !over && i === 4 ? "working" : "idle");
        txt(util, Math.round(share * 100) + "%"); ubar.setAttribute("width", (142 * share).toFixed(1));
        const done = Math.floor(t / CYC + 1e-6); txt(rate, t > 0.05 ? Math.round(done * BATCH / Math.max(t, CYC)).toLocaleString("en-US") : "0");
      },
      narrate: t => {
        if (t >= END - 1e-6) return "Three steps in 1.95 s, and the GPU worked for only 0.45 s of it: 23%.";
        const [c, i] = where(t);
        if (i === 0) return c ? "Back to reading files. The GPU is idle again." : "The main process reads 256 image files. The GPU has nothing to do yet.";
        if (i === 1) return "Still on one CPU core: decoding 256 JPEGs, one after another.";
        if (i === 2) return "Augmenting: crops, flips and colour changes, image by image.";
        if (i === 3) return "Collating the samples into one batch tensor.";
        return "The batch reaches the GPU: one training step, 0.15 s of real work.";
      } });
  })();
  /* /SCALE:STARVED */

  /* SCALE:CORES 8 ranks on a node with 96 cores: every rank starts 1 trainer and num_workers loader processes */
  (() => {
    const root = document.querySelector("#sc-loader .sc-cb");
    if (!root) return;
    const slide = root.closest(".slide"), stage = root.closest(".ddp-stage");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const GPUS = 8, CORES = 96, SHARE = CORES / GPUS, OPTS = [2, 4, 8, 11, 16], TOUR = [2, 4, 8, 16, 8], MAXOVER = 5;
    const RANK = [["#426da9", "#edf3fc"], ["#348b88", "#ecf7f5"], ["#8565ac", "#f3eef9"], ["#b98343", "#fbf3e9"]], INK = "#253850";
    const card = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-cb-sh)"/>`;
    const chip = (x, y, w, h, c) => [0.21, 0.5, 0.79].map(f => `<path d="M${x + w * f} ${y}v-5M${x + w * f} ${y + h}v5" stroke="${c[0]}" stroke-width="2.2" stroke-linecap="round"/>`).join("")
      + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${c[1]}" stroke="${c[0]}" stroke-width="1.6"/><rect x="${x + 3.5}" y="${y + 3.5}" width="${w - 7}" height="${h - 7}" rx="6" fill="none" stroke="#fff" stroke-opacity=".9"/>`;
    const BX = 404, BW = 546, UNIT = BW / CORES;
    let html = `<defs><filter id="sc-cb-sh" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#253a51" flood-opacity=".1"/></filter></defs>
      ${card(30, 78, 940, 216)}<text class="ddp-label" x="52" y="105" style="fill:${INK};font-size:16.5px">One node: 8 GPUs, 96 CPU cores</text>
      <g transform="translate(560 94)"><rect x="0" y="0" width="13" height="13" rx="3.5" fill="#426da9"/><text class="ddp-small" x="19" y="11" style="fill:#5e7290;font-size:12.5px">trainer</text>
        <rect x="78" y="0" width="13" height="13" rx="3.5" fill="#5aa7a2" stroke="#348b88"/><text class="ddp-small" x="97" y="11" style="fill:#5e7290;font-size:12.5px">loader worker</text>
        <rect x="196" y="0" width="13" height="13" rx="3.5" fill="#f6f8fb" stroke="#d9e0ea"/><text class="ddp-small" x="215" y="11" style="fill:#5e7290;font-size:12.5px">free core</text>
        <rect x="286" y="0" width="13" height="13" rx="3.5" fill="#fdf1ea" stroke="#a8532f" stroke-dasharray="3 2.5"/><text class="ddp-small" x="305" y="11" style="fill:#5e7290;font-size:12.5px">no core left</text></g>`;
    for (let r = 0; r < GPUS; r++) { const x = 50 + r * 114.5;
      html += `<g class="sc-cb-col" data-r="${r}"><rect class="bg" x="${x - 4}" y="118" width="108" height="164" rx="12"/>${chip(x + 4, 128, 92, 36, RANK[r % 4])}<text class="ddp-chip-label" x="${x + 50}" y="151.500" text-anchor="middle" style="fill:${RANK[r % 4][0]};font-size:15px">GPU ${r}</text>`;
      for (let k = 0; k < SHARE; k++) html += `<rect class="sc-cb-cell" data-r="${r}" data-k="${k}" x="${x + 4 + (k % 4) * 23.5}" y="${178 + Math.floor(k / 4) * 23.5}" width="20" height="20" rx="5"/>`;
      for (let k = 0; k < MAXOVER; k++) html += `<rect class="sc-cb-over" data-r="${r}" data-k="${k}" x="${x + 4 + k * 19.2}" y="254" width="15.5" height="15.500" rx="4"/>`;
      html += "</g>"; }
    html += `${card(30, 306, 940, 92)}<text class="ddp-label" x="52" y="335" style="fill:${INK};font-size:15.5px">num_workers per rank</text>
      ${OPTS.map((n, i) => `<g class="sc-bk-btn sc-bk-seg" role="button" tabindex="0" data-n="${n}" aria-label="${n} workers per rank"><rect x="${52 + i * 60}" y="350" width="54" height="32" rx="10"/><text x="${79 + i * 60}" y="371.500" text-anchor="middle">${n}</text></g>`).join("")}
      <text class="ddp-small" x="${BX}" y="335" style="fill:#718198;font-size:13px">96 cores</text><text class="ddp-mono sc-cb-sum" x="${BX + BW}" y="335" text-anchor="end" style="fill:${INK};font-size:13px"></text>
      <rect x="${BX}" y="348" width="${BW}" height="24" rx="8" fill="#f3f6fa" stroke="#e1e7ef"/>
      <rect class="sc-cb-seg" data-k="t" x="${BX}" y="348" width="0" height="24" rx="8" fill="#426da9"/><rect class="sc-cb-seg" data-k="w" x="${BX}" y="348" width="0" height="24" rx="8" fill="#5aa7a2"/>
      <g class="sc-cb-spill"><rect x="${BX + BW - 64}" y="345" width="72" height="30" rx="10" fill="#a8532f"/><text class="ddp-label" x="${BX + BW - 28}" y="365.500" text-anchor="middle" style="fill:#fff;font-size:13.5px"></text></g>
      <text class="ddp-small sc-cb-l1" x="${BX}" y="390" style="fill:#1e509e;font-size:12.5px;font-weight:600"></text><text class="ddp-small sc-cb-l2" x="${BX + 120}" y="390" style="fill:#1d6360;font-size:12.5px;font-weight:600"></text>
      <text class="ddp-small sc-cb-l3" x="${BX + BW}" y="390" text-anchor="end" style="font-size:12.5px;font-weight:600"></text>
      <rect x="30" y="410" width="940" height="56" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-cb-sh)"/>
      <g class="sc-bk-btn sc-bk-play" role="button" tabindex="0" aria-label="Play or stop the tour" data-on="0"><circle cx="62" cy="438" r="18"/>
        <path data-ic="play" d="M57 429 l13 9 l-13 9 Z" fill="#fff"/><path data-ic="pause" d="M56.500 430 v16 M67.500 430 v16" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>
      <text class="sc-cb-say ddp-small" x="94" y="444" style="fill:${INK};font-size:15.5px"></text>`;
    const tiles = [["processes started", "sc-cb-n1", "sc-cb-s1"], ["cores in use", "sc-cb-n2", "sc-cb-s2"]];
    tiles.forEach((t, i) => { const x = 30 + i * 240;
      html += card(x, 478, 226, 84) + `<text class="ddp-small" x="${x + 22}" y="503" style="fill:#718198;font-size:13.5px">${t[0]}</text><text class="ddp-number ${t[1]}" x="${x + 22}" y="546" style="fill:${INK};font-size:34px"></text>
        <text class="ddp-mono ${t[2]}" x="${x + 204}" y="544" text-anchor="end" style="fill:#5e7290;font-size:12.5px"></text>`; });
    html += `<g class="sc-cb-verdict"><rect x="510" y="478" width="460" height="84" rx="16" stroke-width="1.5" filter="url(#sc-cb-sh)"/><text class="ddp-label sc-cb-v1" x="534" y="512" style="font-size:18px"></text><text class="ddp-small sc-cb-v2" x="534" y="539" style="fill:#5e7290;font-size:13.5px"></text></g>`;
    root.innerHTML = html;
    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
    const cells = all(".sc-cb-cell"), overs = all(".sc-cb-over"), segs = all(".sc-bk-seg"), segT = q('.sc-cb-seg[data-k="t"]'), segW = q('.sc-cb-seg[data-k="w"]'), spill = q(".sc-cb-spill"), playBtn = q(".sc-bk-play");
    const st = { n: 8, shown: { procs: 0, used: 0 }, tour: -1, timer: 0, raf: 0, active: false };
    const LINES = { 2: "2 workers per rank: 24 processes on 96 cores. Most cores idle while the GPUs wait for data.", 4: "4 workers per rank: 40 processes. Better, but 56 cores are still unused.",
      8: "8 workers per rank: 8 × (1 + 8) = 72 processes. Each has a core, and 24 are left for the system.", 11: "11 workers per rank: 96 processes on 96 cores. It fits exactly, with nothing to spare.",
      16: "16 workers per rank: 136 processes on 96 cores. Workers take turns, so batches arrive late." };
    const txt = (e, v) => { if (e.textContent !== v) e.textContent = v; };
    function show(n, animate) {
      st.n = n;
      const per = 1 + n, procs = GPUS * per, used = Math.min(CORES, procs), over = Math.max(0, procs - CORES), spare = CORES - used;
      cells.forEach(c => { const r = +c.dataset.r, k = +c.dataset.k; c.style.setProperty("--d", animate ? r * 55 + k * 22 + "ms" : "0ms"); c.dataset.s = k === 0 ? "t" : k < Math.min(per, SHARE) ? "w" : ""; });
      overs.forEach(c => { const r = +c.dataset.r, k = +c.dataset.k; c.style.setProperty("--d", animate ? r * 55 + 300 + k * 30 + "ms" : "0ms"); c.dataset.on = k < Math.min(MAXOVER, per - SHARE) ? "1" : "0"; });
      root.dataset.over = over ? "1" : "0";
      segs.forEach(g => g.setAttribute("aria-pressed", String(+g.dataset.n === n)));
      const wt = GPUS * UNIT, ww = (used - GPUS) * UNIT;
      segT.setAttribute("width", wt.toFixed(1)); segW.setAttribute("x", (BX + wt).toFixed(1)); segW.setAttribute("width", Math.max(0, ww).toFixed(1));
      spill.style.opacity = over ? 1 : 0; txt(spill.querySelector("text"), "+" + over);
      txt(q(".sc-cb-sum"), `8 × (1 + ${n}) = ${procs}`);
      txt(q(".sc-cb-l1"), "8 trainers"); txt(q(".sc-cb-l2"), GPUS * n + " workers");
      const l3 = q(".sc-cb-l3"); txt(l3, over ? over + " without a core" : spare ? spare + " cores spare" : "no core spare"); l3.style.fill = over ? "#a8532f" : "#8796ab";
      txt(q(".sc-cb-s1"), `8 × ${per}`); txt(q(".sc-cb-s2"), "of 96");
      const v = q(".sc-cb-verdict"), r = v.querySelector("rect"), tone = over ? ["#fdf1ea", "#a8532f", "#a8532f"] : spare >= 16 && n < 8 ? ["#fbf3e9", "#dcc1a1", "#8f6126"] : ["#ecf7f5", "#a9d3cf", "#1d6360"];
      r.setAttribute("fill", tone[0]); r.setAttribute("stroke", tone[1]); q(".sc-cb-v1").style.fill = tone[2];
      txt(q(".sc-cb-v1"), over ? "Oversubscribed" : n < 8 ? "Cores left unused" : spare ? "A good fit" : "Exactly full");
      txt(q(".sc-cb-v2"), over ? "more processes than cores only adds contention" : n < 8 ? "raise num_workers until data time stops falling" : spare ? "every process has a core, with some to spare" : "works, but leaves nothing for the OS or NCCL threads");
      txt(q(".sc-cb-say"), LINES[n]);
      // count the two big numbers up or down
      const from = { ...st.shown }, t0 = performance.now(); cancelAnimationFrame(st.raf);
      const step = now => { const u = animate ? Math.min(1, (now - t0) / 550) : 1, e = 1 - Math.pow(1 - u, 3);
        st.shown.procs = from.procs + (procs - from.procs) * e; st.shown.used = from.used + (used - from.used) * e;
        txt(q(".sc-cb-n1"), String(Math.round(st.shown.procs))); txt(q(".sc-cb-n2"), String(Math.round(st.shown.used)));
        if (u < 1) st.raf = requestAnimationFrame(step); };
      step(t0);
      playBtn.dataset.on = st.tour >= 0 ? "1" : "0";
    }
    function tourStep() { if (st.tour < 0) return; show(TOUR[st.tour], true);
      if (st.tour >= TOUR.length - 1) { st.tour = -1; playBtn.dataset.on = "0"; return; }
      st.timer = setTimeout(() => { st.tour++; tourStep(); }, 3400); }
    const stopTour = () => { clearTimeout(st.timer); st.tour = -1; playBtn.dataset.on = "0"; };
    const startTour = () => { clearTimeout(st.timer); if (still.matches) { st.tour = -1; show(8, false); return; } st.tour = 0; tourStep(); };
    const press = (g, fn) => { g.addEventListener("click", e => { e.stopPropagation(); fn(e); });
      g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); fn(e); } }); };
    segs.forEach(g => press(g, () => { stopTour(); show(+g.dataset.n, true); }));
    press(playBtn, () => (st.tour >= 0 ? stopTour() : startTour()));
    const check = () => { const on = !slide.hidden && !stage.hasAttribute("hidden") && !document.hidden;
      if (on && !st.active) { st.active = true; startTour(); } else if (!on && st.active) { st.active = false; stopTour(); } };
    show(8, false);
    new MutationObserver(check).observe(slide, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
    document.addEventListener("visibilitychange", check);
    const again = slide.querySelector(".ddp-replay");
    if (again) again.addEventListener("click", () => { if (st.active) startTour(); });
    check();
  })();
  /* /SCALE:CORES */
}
