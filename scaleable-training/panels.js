const pendingDialogs = new Map();

async function loadDialog(id) {
  if (!pendingDialogs.has(id)) {
    const request = (async () => {
      const response = await fetch(new URL(`dialogs/${id}.fragment`, import.meta.url));
      if (!response.ok) throw new Error(`Could not load panel ${id}`);
      const template = document.createElement("template");
      template.innerHTML = await response.text();
      const dialog = template.content.firstElementChild;
      if (dialog?.localName !== "dialog" || dialog.id !== id) throw new Error(`Invalid panel ${id}`);
      document.getElementById("presentation").append(dialog);
      return dialog;
    })().catch(error => {
      pendingDialogs.delete(id);
      throw error;
    });
    pendingDialogs.set(id, request);
  }
  return pendingDialogs.get(id);
}

async function initializeDialogs(slide) {
  const ids = new Set([...slide.querySelectorAll(".sc-xp-open")].map(button => button.dataset.xp));
  if (slide.id === "sc-staging") ids.add("sc-xp-storage");
  if (slide.querySelector(".sc-lab-open")) ids.add("sc-batch-lab");
  if (slide.querySelector(".sc-hw-open")) ids.add("sc-hw-links");
  const dialogs = await Promise.all([...ids].map(loadDialog));
  /* SCALE:XP step panels: one script drives every .sc-xp dialog */
  (() => {
    dialogs.filter(dialog => dialog.matches(".sc-xp")).forEach(d => {
      if (d._open) return;
      const n = +d.dataset.n, steps = [...d.querySelectorAll(".sc-xp-steps button")], prog = d.querySelector(".sc-xp-prog");
      const back = d.querySelector('[data-a="back"]'), next = d.querySelector('[data-a="next"]');
      const replay = () => { const g = d.querySelector(`.sc-xp-scene[data-s="${d.dataset.s}"]`); if (g) g.replaceWith(g.cloneNode(true)); };
      const go = s => {
        if (s > n) { d.close(); return; }
        s = Math.max(1, s); d.dataset.s = s;
        steps.forEach((b, i) => { b.classList.toggle("done", i + 1 < s); if (i + 1 === s) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
        prog.style.setProperty("--p", s / n); back.disabled = s === 1; next.textContent = s === n ? "Done ✓" : "Next →"; replay();
      };
      steps.forEach((b, i) => b.addEventListener("click", () => go(i + 1)));
      back.addEventListener("click", () => go(+d.dataset.s - 1));
      next.addEventListener("click", () => go(+d.dataset.s + 1));
      d.querySelector('[data-a="replay"]').addEventListener("click", replay);
      d.querySelector(".sc-xp-x").addEventListener("click", () => d.close());
      d.addEventListener("click", e => { if (e.target === d) d.close(); });
      d.addEventListener("keydown", e => {
        if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); go(+d.dataset.s + 1); }
        else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); go(+d.dataset.s - 1); }
        if (e.key !== "Escape") e.stopPropagation();
      });
      d._open = () => { go(1); d.showModal(); next.focus(); };
    });
    slide.querySelectorAll(".sc-xp-open").forEach(b => {
      const open = e => { e.preventDefault(); e.stopPropagation(); const d = document.getElementById(b.dataset.xp); if (d && d._open) d._open(); };
      b.addEventListener("click", open);
      b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") open(e); });
    });
  })();
  /* /SCALE:XP */

  /* SCALE:LAB how a batch is built: dataset -> DistributedSampler -> BatchSampler -> fetch -> collate */
  (() => {
    const dlg = dialogs.find(dialog => dialog.id === "sc-batch-lab");
    if (!dlg) return;
    const N = 18, WORLD = 4, BATCH = 2, TOTAL = Math.ceil(N / WORLD) * WORLD, PAD = TOTAL - N, SEED = 42;
    const RANK = ["#426da9", "#348b88", "#8565ac", "#b98343"];
    const PAL = [["#edf3fc", "#f8fbff", "#cfdcf0"], ["#ecf7f5", "#f7fcfb", "#cfe8e4"], ["#f3eef9", "#fbf8fe", "#e0d5ee"], ["#fbf3e9", "#fefaf4", "#f0dfc6"]];
    const NEUTRAL = { f: "#eef2f8", t: "#f8fafd", r: "#dbe3ee", s: "#8796ab", ink: "#253850" };
    const S = 46, D = 13, NS = "http://www.w3.org/2000/svg";
    const svg = dlg.querySelector("svg"), cubesG = dlg.querySelector(".sc-lab-cubes"), over = dlg.querySelector(".sc-lab-over");
    const text = dlg.querySelector(".sc-lab-text"), tabs = dlg.querySelector(".sc-lab-tabs");
    const state = { stage: 0, rank: 0, epoch: 0, drop: false, flash: false };

    // a small seeded generator stands in for torch.Generator: same seed, same order on every rank
    function permutation(seed) {
      let a = seed >>> 0;
      const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      const p = Array.from({ length: N }, (_, i) => i);
      for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
      return p;
    }
    const el = (name, attrs = {}, parent) => { const e = document.createElementNS(NS, name); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.append(e); return e; };
    function makeCube(pad) {
      const g = el("g", { class: "sc-lab-cube" + (pad ? " is-pad" : "") }, cubesG);
      const halo = el("rect", { class: "halo", x: -8, y: -D - 8, width: S + D + 16, height: S + D + 16, rx: 13 }, g);
      const inner = el("g", { class: "in" }, g);
      const tp = el("path", { class: "t", d: `M0 0 L${D} ${-D} H${S + D} L${S} 0 Z`, "stroke-width": 1.4, "stroke-linejoin": "round" }, inner);
      const rt = el("path", { class: "r", d: `M${S} 0 L${S + D} ${-D} V${S - D} L${S} ${S} Z`, "stroke-width": 1.4, "stroke-linejoin": "round" }, inner);
      const f = el("rect", { class: "f", x: 0, y: 0, width: S, height: S, rx: 3, "stroke-width": 1.4 }, inner);
      const t = el("text", { x: S / 2, y: S / 2 + 6.5 }, inner);
      return { g, t, halo, inner, f, tp, rt };
    }
    const cubes = Array.from({ length: N }, () => makeCube(false)), pads = Array.from({ length: PAD }, () => makeCube(true));
    function paint(c, colors, x, y, opacity, label) {
      c.g.style.setProperty("--f", colors.f); c.g.style.setProperty("--t", colors.t); c.g.style.setProperty("--r", colors.r);
      c.g.style.setProperty("--s", colors.s); c.g.style.setProperty("--ink", colors.ink);
      c.g.style.transform = `translate(${x}px, ${y}px)`; c.g.style.opacity = opacity; c.t.textContent = label; c.col = colors;
    }
    // flashing: the cubes a stage works on light up in the order the code touches them, and the sequence repeats
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let running = [], period = 3000;
    const mix = (a, b, t) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
    const pulse = (prop, base, peak) => { const a = 130 / period, b = 430 / period, e = 800 / period;
      return [{ [prop]: base, offset: 0 }, { [prop]: peak, offset: a }, { [prop]: peak, offset: b }, { [prop]: base, offset: e }, { [prop]: base, offset: 1 }]; };
    function flash(c, delay, hi) {
      if (still || !state.flash) return;
      const o = { duration: period, delay, iterations: Infinity };
      c.g.style.setProperty("--hi", hi);
      running.push(c.f.animate(pulse("fill", c.col.f, hi), o), c.tp.animate(pulse("fill", c.col.t, mix(hi, "#ffffff", 0.4)), o), c.rt.animate(pulse("fill", c.col.r, mix(hi, "#10203a", 0.2)), o),
        c.t.animate(pulse("fill", c.col.ink, "#ffffff"), o), c.halo.animate(pulse("opacity", 0, 1), o), c.inner.animate(pulse("transform", "scale(1)", "scale(1.14)"), o));
    }
    const glow = (x, y, w, h, rx, color, delay) => `<rect class="glow" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${color}" fill-opacity=".13" stroke="${color}" stroke-width="3.2" data-fl="${delay}"/>`;
    const last = { stage: -1, epoch: -1 };
    const rankColors = r => ({ f: PAL[r][0], t: PAL[r][1], r: PAL[r][2], s: RANK[r], ink: RANK[r] });
    // an oblique box for the tensors of the last stage
    function box(x, y, w, h, d, c, cells) {
      let s = `<path d="M${x} ${y} l${d} ${-d} h${w} l${-d} ${d} Z" fill="${c.t}" stroke="${c.s}" stroke-width="1.4" stroke-linejoin="round"/>`
            + `<path d="M${x + w} ${y} l${d} ${-d} v${h} l${-d} ${d} Z" fill="${c.r}" stroke="${c.s}" stroke-width="1.4" stroke-linejoin="round"/>`
            + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c.f}" stroke="${c.s}" stroke-width="1.4"/>`;
      for (let k = 1; k < (cells || 0); k++) s += `<path d="M${x + w * k / cells} ${y} v${h}" stroke="${c.s}" stroke-width="1" opacity=".45"/>`;
      return s;
    }
    const arrow = (d, c = "#8796ab") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-dasharray="4 5" marker-end="url(#sc-lab-ar)"/>`;
    const T = (x, y, s, cls = "", anchor = "start", fill = "") => `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}"${fill ? ` style="fill:${fill}"` : ""}>${s}</text>`;

    const STAGES = [
      { tab: "Dataset", title: "A dataset answers two questions",
        points: ["A map-style dataset says how many samples it has, and what sample <code>i</code> is.",
                 "Nothing has been read yet: the loader only knows the indices 0 to 17.",
                 "On the slide the dataset is the <code>TensorDataset</code> of 1,000 feature vectors."],
        code: "<b>len</b>(dataset)     <i># 18</i>\ndataset[i]       <i># (x_i, y_i): one sample</i>" },
      { tab: "Shuffle", title: "DistributedSampler shuffles the indices",
        points: ["The sampler draws one permutation of all indices from a seeded generator.",
                 "Every rank uses the same seed and the same epoch, so every rank gets the same order.",
                 "<code>sampler.set_epoch(e)</code> changes the seed. Press + on epoch to see the order change."],
        code: "g = torch.<b>Generator</b>()\ng.<b>manual_seed</b>(self.seed + self.epoch)\nindices = torch.<b>randperm</b>(\n    <b>len</b>(self.dataset), generator=g).tolist()" },
      { tab: "Pad", title: "It pads to a multiple of the world size",
        points: ["18 samples do not divide by 4 ranks, so the first 2 indices are appended again.",
                 "Now there are 20 positions and every rank will get exactly 5.",
                 "With <code>DistributedSampler(drop_last=True)</code> the list would be cut to 16 instead."],
        code: "total_size = math.<b>ceil</b>(18 / 4) * 4    <i># 20</i>\npadding = total_size - <b>len</b>(indices)  <i># 2</i>\nindices += indices[:padding]" },
      { tab: "Split", title: "Each rank takes every fourth index",
        points: ["Rank <code>r</code> keeps positions r, r + 4, r + 8, and so on: a slice with a stride.",
                 "The four shares are disjoint, apart from the two padded repeats.",
                 "Pick another rank below: the shares change, the shuffled list does not."],
        code: "indices = indices[self.rank : total_size\n                  : self.num_replicas]\n<i># rank 1 of 4  ->  positions 1, 5, 9, 13, 17</i>" },
      { tab: "Batch", title: "BatchSampler groups the indices",
        points: ["The DataLoader wraps the sampler in a <code>BatchSampler</code> that collects <code>batch_size</code> indices at a time.",
                 "The batch size is per rank: four ranks with 2 each train on 8 samples per step.",
                 "Five indices give two full batches and a short one; <code>drop_last</code> discards it."],
        code: "batch = []\n<b>for</b> idx <b>in</b> sampler:\n    batch.<b>append</b>(idx)\n    <b>if</b> <b>len</b>(batch) == batch_size:\n        <b>yield</b> batch; batch = []\n<b>if</b> batch <b>and not</b> drop_last:\n    <b>yield</b> batch" },
      { tab: "Collate", title: "Fetch the samples, then stack them",
        points: ["A worker calls <code>dataset[i]</code> for each index in the batch and gets a list of samples.",
                 "<code>collate_fn</code> stacks them along a new first axis: two vectors of 128 become one tensor of shape [2, 128].",
                 "<code>pin_memory</code> page-locks the batch, and <code>.to(local_rank)</code> copies it to this rank’s GPU."],
        code: "samples = [dataset[i] <b>for</b> i <b>in</b> batch]   <i># fetch</i>\nX = torch.<b>stack</b>([s[0] <b>for</b> s <b>in</b> samples])  <i># [2, 128]</i>\ny = torch.<b>stack</b>([s[1] <b>for</b> s <b>in</b> samples])  <i># [2]</i>" },
    ];

    STAGES.forEach((s, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.setAttribute("role", "tab"); b.innerHTML = `<i>${i + 1}</i>${s.tab}`;
      b.addEventListener("click", () => { state.stage = i; render(); });
      tabs.append(b);
    });
    const ranksBox = dlg.querySelector(".ranks");
    const rankButtons = RANK.map((c, r) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = r; b.style.setProperty("--c", c); b.style.setProperty("--bg", PAL[r][0]);
      b.addEventListener("click", () => { state.rank = r; render(); });
      ranksBox.append(b); return b;
    });
    el("defs", {}, svg).innerHTML = '<marker id="sc-lab-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.4" markerHeight="4.4" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#8796ab"/></marker>';

    function render() {
      const { stage, rank, epoch, drop } = state;
      const perm = permutation(SEED + epoch), order = perm.concat(perm.slice(0, PAD));
      const mine = order.filter((_, k) => k % WORLD === rank);
      const batches = []; for (let i = 0; i < mine.length; i += BATCH) batches.push(mine.slice(i, i + BATCH));
      const slotOf = Array(N); perm.forEach((idx, k) => { slotOf[idx] = k; });
      // two rows of ten: position k sits at column k % 10 of row floor(k / 10)
      const gx = k => 58 + (k % 10) * 70, gy = k => 200 + Math.floor(k / 10) * 104;
      let html = "";
      const moved = last.stage !== stage || last.epoch !== epoch;
      last.stage = stage; last.epoch = epoch;
      running.forEach(a => a.cancel()); running = [];
      const at = k => (k < N ? cubes[order[k]] : pads[k - N]);          // the cube sitting at position k of the padded list
      const place = (c, idx, k, pad) => {
        const r = k % WORLD, j = Math.floor(k / WORLD);
        // cubes leave one after another, in the order the code walks the list
        const wait = !moved || still || !state.flash ? 0 : stage === 1 ? (pad ? 0 : k * 28) : stage === 3 ? k * 38 : stage === 4 && r === rank ? j * 70 : 0;
        c.g.style.transitionDelay = wait + "ms";
        let x, y, o = 1, col = NEUTRAL;
        if (stage === 0) { x = gx(pad ? idx : k); y = gy(pad ? idx : k); if (pad) o = 0; }
        else if (stage === 1) { x = gx(pad ? k - N : k); y = gy(pad ? k - N : k); if (pad) o = 0; }
        else if (stage === 2) { x = gx(k); y = gy(k); if (pad) col = { ...NEUTRAL, s: "#a8532f", ink: "#a8532f", f: "#fdf1ea", t: "#fff8f4", r: "#f3d5c7" }; }
        else if (stage === 3) { x = 250 + j * 100; y = 96 + r * 112; col = rankColors(r); o = r === rank ? 1 : 0.3; }
        else if (stage === 4) { const b = Math.floor(j / BATCH), p = j % BATCH; x = 78 + b * 250 + p * 74; y = 270; col = rankColors(r); o = r === rank ? (drop && batches[b].length < BATCH ? 0.28 : 1) : 0; }
        else { x = 44; y = 132 + j * 112; col = rankColors(r); o = r === rank && j < BATCH ? 1 : 0; }
        paint(c, col, x, y, o, idx);
      };
      cubes.forEach((c, idx) => place(c, idx, stage === 0 ? idx : slotOf[idx], false));
      pads.forEach((c, i) => place(c, perm[i], N + i, true));

      const BLUE = "#426da9", RED = "#a8532f";
      if (stage === 0) { period = 4000; cubes.forEach((c, idx) => flash(c, 350 + idx * 100, BLUE)); }
      if (stage === 1) { const t0 = moved ? 17 * 28 + 820 : 250; period = 18 * 100 + 2300; cubes.forEach((c, idx) => flash(c, t0 + slotOf[idx] * 100, BLUE)); }
      if (stage === 2) { period = 2700; flash(at(0), 300, RED); flash(at(1), 300, RED); pads.forEach(c => flash(c, 800, RED)); }
      if (stage === 3) { const t0 = moved ? 19 * 38 + 820 : 250; period = 5 * 170 + 2100;
        for (let k = rank; k < TOTAL; k += WORLD) flash(at(k), t0 + Math.floor(k / WORLD) * 170, RANK[rank]);
        html += glow(238, 96 + rank * 112 - 24, 522, S + 36, 18, RANK[rank], t0); }
      if (stage === 4) { const t0 = moved ? 4 * 70 + 820 : 250; period = batches.length * 650 + 1700;
        for (let k = rank; k < TOTAL; k += WORLD) { const b = Math.floor(Math.floor(k / WORLD) / BATCH); if (!(drop && batches[b].length < BATCH)) flash(at(k), t0 + b * 650, RANK[rank]); } }
      if (stage === 5) { period = 4600; for (let j = 0; j < BATCH; j++) flash(at(rank + j * WORLD), 400, RANK[rank]); }
      if (stage === 0) html += T(58, 150, "dataset[0] … dataset[17], in storage order", "dim") + T(58, 420, "each cube is one sample: a feature vector and its label", "dim");
      if (stage === 1) html += T(58, 150, `torch.randperm(18), seeded with ${SEED} + epoch ${epoch}`, "mono dim") + T(58, 420, "the same order on rank 0, 1, 2 and 3", "dim");
      if (stage === 2) html += T(58, 150, "20 positions: 18 shuffled indices, then the first 2 again", "dim")
        + `<path d="M${gx(18) - 8} ${gy(18) + 66} h${70 + S + 18}" stroke="#a8532f" stroke-width="2.2" stroke-linecap="round" data-beat="800"/>` + T(gx(18) + 64, gy(18) + 92, "padding", "", "middle", "#a8532f")
        + `<path d="M${gx(0) - 4} ${gy(0) + S + 9} h${70 + S + 8}" stroke="#a8532f" stroke-width="2.2" stroke-linecap="round" data-beat="300"/>` + arrow(`M${gx(0) + 58} ${gy(0) + S + 9} v12 H${gx(18) + 64} v14`, "#a8532f");
      if (stage === 3) for (let r = 0; r < WORLD; r++) html += T(220, 96 + r * 112 + 22, `rank ${r}`, "", "end", r === rank ? RANK[r] : "#9aa8bb") + T(220, 96 + r * 112 + 44, `[${r}::4]`, "mono dim", "end");
      if (stage === 4) {
        html += T(60, 150, `rank ${rank} reads ${mine.length} indices this epoch`, "", "start", RANK[rank]) + T(60, 178, `[${mine.join(", ")}]`, "mono dim");
        batches.forEach((b, i) => {
          const x = 78 + i * 250 - 22, w = b.length * 74 + 30, gone = drop && b.length < BATCH;
          html += `<rect x="${x}" y="228" width="${w}" height="118" rx="18" fill="none" stroke="${gone ? "#a8532f" : RANK[rank]}" stroke-width="2" stroke-dasharray="${gone ? "6 5" : "0"}" opacity=".8"/>`
            + (gone ? "" : glow(x, 228, w, 118, 18, RANK[rank], (moved ? 4 * 70 + 820 : 250) + i * 650))
            + T(x + w / 2, 378, gone ? "dropped" : `batch ${i}` + (b.length < BATCH ? " (short)" : ""), "", "middle", gone ? "#a8532f" : RANK[rank])
            + T(x + w / 2, 402, `[${b.join(", ")}]`, "mono dim", "middle");
          if (i < batches.length - 1) html += arrow(`M${x + w + 10} 287 h${250 - w - 24}`);
        });
      }
      if (stage === 5) {
        const c = rankColors(rank), b0 = batches[0];
        html += T(44, 84, `batch 0 on rank ${rank}: fetch each sample`, "", "start", RANK[rank]);
        b0.forEach((idx, j) => {
          const y = 132 + j * 112;
          html += arrow(`M120 ${y + 26} H194`) + T(158, y + 10, "dataset[i]", "mono dim", "middle")
            + box(210, y + 10, 280, 28, 11, c, 8) + T(350, y - 12, `x_${idx}  [128]`, "mono", "middle")
            + box(530, y + 10, 28, 28, 11, c, 0) + T(544, y - 12, `y_${idx}`, "mono", "middle")
            + glow(202, y - 9, 376, 55, 12, RANK[rank], 1000);
        });
        html += arrow("M350 300 V352") + T(366, 332, "collate_fn stacks along a new first axis", "dim");
        b0.forEach((_, j) => { html += box(210, 400 + j * 30, 280, 28, 11, c, 8) + box(530, 400 + j * 30, 28, 28, 11, c, 0); });
        html += T(350, 380, `X  [${b0.length}, 128]`, "mono", "middle", RANK[rank]) + T(544, 380, `y  [${b0.length}]`, "mono", "middle", RANK[rank])
          + arrow("M586 430 H636") + T(700, 396, "pin_memory, .to()", "dim", "middle")
          + `<rect x="644" y="404" width="118" height="54" rx="14" fill="${c.f}" stroke="${c.s}" stroke-width="1.6"/>` + T(703, 437, `GPU ${rank}`, "", "middle", RANK[rank])
          + glow(202, 381, 376, 85, 12, RANK[rank], 1600) + glow(638, 398, 130, 66, 16, RANK[rank], 2200);
      }
      over.innerHTML = html;
      if (!still && state.flash) {
        over.querySelectorAll("[data-fl]").forEach(e => running.push(e.animate(pulse("opacity", 0, 1), { duration: period, delay: +e.dataset.fl, iterations: Infinity })));
        over.querySelectorAll("[data-beat]").forEach(e => running.push(e.animate(pulse("strokeWidth", "2.2px", "6px"), { duration: period, delay: +e.dataset.beat, iterations: Infinity })));
      }
      dlg.querySelector(".flash").setAttribute("aria-pressed", state.flash);
      tabs.querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-selected", i === stage));
      rankButtons.forEach((b, r) => b.setAttribute("aria-pressed", r === rank));
      dlg.querySelector(".ep").textContent = epoch;
      dlg.querySelector(".ep-dn").disabled = epoch === 0;
      dlg.querySelector(".drop").setAttribute("aria-pressed", drop);
      dlg.querySelector(".prev").disabled = stage === 0;
      dlg.querySelector(".next").textContent = stage === STAGES.length - 1 ? "Done" : "Next";
      const s = STAGES[stage];
      text.innerHTML = `<h4>${stage + 1}. ${s.title}</h4><ul>${s.points.map(p => `<li>${p}</li>`).join("")}</ul><pre>${s.code}</pre>`;
    }
    const go = d => { const n = state.stage + d; if (n < 0) return; if (n >= STAGES.length) { dlg.close(); return; } state.stage = n; render(); };
    dlg.querySelector(".prev").addEventListener("click", () => go(-1));
    dlg.querySelector(".next").addEventListener("click", () => go(1));
    dlg.querySelector(".ep-up").addEventListener("click", () => { state.epoch++; render(); });
    dlg.querySelector(".ep-dn").addEventListener("click", () => { state.epoch = Math.max(0, state.epoch - 1); render(); });
    dlg.querySelector(".drop").addEventListener("click", () => { state.drop = !state.drop; render(); });
    dlg.querySelector(".flash").addEventListener("click", () => { state.flash = !state.flash; render(); });
    dlg.querySelector(".sc-lab-close").addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", () => { running.forEach(a => a.cancel()); running = []; });
    dlg.addEventListener("keydown", e => {
      if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); go(1); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); go(-1); }
    });
    slide.querySelectorAll('.sc-lab-open[data-lab="sc-batch-lab"]').forEach(b => b.addEventListener("click", e => {
      e.stopPropagation(); b.classList.add("is-seen"); state.stage = 0; last.stage = -1; dlg.showModal(); render(); dlg.querySelector(".next").focus();
    }));
    render();
  })();
  /* /SCALE:LAB */

  /* SCALE:HWLINKS open the panel of photographs; each picture tries a local copy first, then Wikimedia Commons */
  (() => {
    const dlg = dialogs.find(dialog => dialog.id === "sc-hw-links");
    if (!dlg) return;
    const imgs = [...dlg.querySelectorAll("img[data-remote]")];
    imgs.forEach(img => {
      img.addEventListener("error", () => { if (img.dataset.state === "local") { img.dataset.state = "remote"; img.src = img.dataset.remote; } else { img.dataset.state = "none"; img.closest("figure").dataset.miss = "1"; } });
      img.addEventListener("load", () => { img.dataset.state = "ok"; delete img.closest("figure").dataset.miss; });
    });
    // a picture that could not be loaded is tried again each time the panel opens
    const load = () => imgs.forEach(img => { if (img.dataset.state === "ok" || img.dataset.state === "local" || img.dataset.state === "remote") return; delete img.closest("figure").dataset.miss; img.dataset.state = "local"; img.src = img.dataset.local; });
    const open = e => { e.stopPropagation(); load(); if (!dlg.open) dlg.showModal(); };
    slide.querySelectorAll(".sc-hw-open").forEach(b => { b.addEventListener("click", open); b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(e); } }); });
    dlg.querySelector(".x").addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  })();
  /* /SCALE:HWLINKS */
}

/* SCALE:XP-STORAGE open the storage panel at the step of the tier that was pressed */
(() => {
  const open = b => { const d = document.getElementById("sc-xp-storage"); if (!d || !d._open) return; d._open(); const s = d.querySelector(`.sc-xp-steps button[data-s="${b.dataset.xs}"]`); if (s) s.click(); };
  document.addEventListener("click", e => { const b = e.target.closest(".sc-sg-xp"); if (b) { e.preventDefault(); e.stopPropagation(); open(b); } }, true);
  document.addEventListener("keydown", e => { const b = e.target.closest && e.target.closest(".sc-sg-xp"); if (b && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); open(b); } }, true);
})();
/* /SCALE:XP-STORAGE */

export { initializeDialogs };
