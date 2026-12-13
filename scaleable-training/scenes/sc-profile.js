export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:TRACE schedule, trace and table, linked. Nothing moves until the viewer asks. */
  (() => {
    const root = document.querySelector("#sc-profile .sc-tr");
    if (!root) return;
    const slide = root.closest(".slide"), stage = root.closest(".ddp-stage");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const INK = "#253850", MUTED = "#718198", GREY = "#9aa8bb", COPY = "#c27d4a", BLUE = "#426da9", TEAL = "#348b88", PURPLE = "#8565ac", AMBER = "#b98343";
    const KC = { next: GREY, model: BLUE, back: TEAL, optim: AMBER, decode: COPY, copy: COPY, fwd: BLUE, bwd: TEAL, adamw: AMBER, bucket: PURPLE };
    const NAME = { next: "next()", model: "model(x)", back: "loss.backward()", optim: "optim.step()", decode: "decode + augment", copy: "copy to GPU", fwd: "matmul, attention", bwd: "backward kernels", adamw: "adamw", bucket: "bucket all-reduce" };
    const EXB = { next: "Python waits here for the loader to hand over a batch.", model: "Python launches the forward kernels and moves on.", back: "Autograd walks the graph backwards, kernel by kernel.", optim: "One update per parameter tensor, then the next batch.",
      decode: "A worker process decodes and augments on the CPU.", copy: "The batch crosses PCIe into GPU memory.", fwd: "Matmul and attention: most of the GPU time is here.", bwd: "The same operators in reverse, producing gradients.",
      adamw: "The optimizer update: a few small kernels.", bucket: "A gradient bucket is all-reduced once it is ready." };
    const ROWS = [["aten::scaled_dot_product_attention", .34, BLUE, ["fwd"], "Time inside the attention kernels, over all 20 steps."], ["aten::linear", .27, BLUE, ["fwd"], "Time inside the linear layers’ kernels."],
      ["autograd::engine::evaluate_function", .21, TEAL, ["bwd"], "Backward: autograd runs each operator in reverse."], ["nccl:all_reduce", .10, PURPLE, ["bucket"], "Gradient all-reduces between the ranks."],
      ["Optimizer.step#AdamW.step", .06, AMBER, ["adamw"], "The optimizer update."]];
    const WAITS = [12, 11, 13, 12, 48, 12, 11, 12, 14, 12, 12, 52, 11, 12, 13, 12, 12, 11, 46, 12];   // wait for data in each of the 20 recorded steps, ms
    const LANES = ["main thread", "loader workers", "CUDA stream", "NCCL"], X0 = 172, XW = 778, TMAX = 210, X = t => X0 + t * XW / TMAX, LY = l => 182 + l * 40, cellX = i => 52 + i * 25.6;
    const cl = x => Math.max(0, Math.min(1, x)), ease = x => 1 - Math.pow(1 - cl(x), 3);
    // one step: 160 ms of work after a wait of w ms
    const model = w => { const T = w + 160, f = cl((w - 12) / 36), o = [[], [], [], []];
      o[0].push(["next", 0, w, "next()"], ["model", w + 2, w + 60, "model(x)"], ["back", w + 61, w + 119, "loss.backward()"], ["optim", w + 120, w + 146, "optim.step()"], ["next", w + 147, T, "next()"]);
      const e = 44 + f * (w - 1 - 44); o[1].push(["decode", 0, e, "decode + augment"]); for (let s = e + 2; s < T - 4; s += 46) o[1].push(["decode", s, Math.min(s + 44, T), "decode + augment"]);
      o[2].push(["copy", w + .5, w + 5, ""], ["fwd", w + 6, w + 62, "matmul, attention"], ["bwd", w + 63, w + 120, "backward kernels"], ["adamw", w + 122, w + 144, "adamw"]);
      o[3].push(["bucket", w + 82, w + 98, "bucket"], ["bucket", w + 100, w + 116, "bucket"], ["bucket", w + 118, w + 129, ""]);
      return { T, o }; };
    const sans = (x, y, s, size, fill, extra = "", cls = "ddp-small") => `<text class="${cls}" x="${x}" y="${y}" style="font-size:${size}px;fill:${fill};${extra}">${s}</text>`;
    const card = (x, y, w, h, f) => `<rect class="fc" data-f="${f}" x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-tr-sh)"/>`;
    let h = `<defs><filter id="sc-tr-sh" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#253a51" flood-opacity=".1"/></filter></defs>`;
    // the schedule
    h += card(30, 66, 940, 68, "sched") + sans(52, 89, "schedule(wait=10, warmup=5, active=20, repeat=1)", 12.5, INK, "font-weight:600", "ddp-mono");
    [["recorded", "#7dbab3", 886], ["warm-up, discarded", "#f6e3c8", 752], ["skipped", "#dfe6ef", 680]].forEach(g => { h += `<rect x="${g[2]}" y="79.500" width="10" height="10" rx="2.500" fill="${g[1]}"/>` + sans(g[2] + 14, 89, g[0], 11.5, MUTED); });
    for (let i = 0; i < 35; i++) { const kind = i < 10 ? "wait" : i < 15 ? "warm" : "act", w = i < 15 ? 12 : WAITS[i - 15], hh = Math.max(11, 12 + (w - 12) / 36 * 10);
      h += `<rect class="sc-tr-cell" data-kind="${kind}"${w > 30 ? ' data-slow="1"' : ""} x="${cellX(i).toFixed(1)}" y="${(122 - hh).toFixed(1)}" width="21.600" height="${hh.toFixed(1)}" rx="4"/><rect class="sc-tr-hit" data-i="${i}" x="${(cellX(i) - 2).toFixed(1)}" y="96" width="25.600" height="32"><title>step ${i + 1}</title></rect>`; }
    h += `<rect class="selbox" y="0" width="26.600" height="0" rx="6" fill="none" stroke="${INK}" stroke-width="1.8" pointer-events="none"/><path class="seltri" d="M-5 131l5 -5.500l5 5.500Z" fill="${INK}"/>`;
    // the trace of one step
    h += card(30, 146, 940, 220, "trace") + `<text class="ddp-label hdr" x="52" y="170" style="font-size:15px;fill:${INK}"></text><text class="ddp-small stat" x="948" y="170" text-anchor="end" style="font-size:12.5px;fill:${MUTED}"></text>`;
    LANES.forEach((n, l) => { h += `<text class="ddp-small lane" x="162" y="${LY(l) + 20.500}" text-anchor="end" style="font-size:12.5px;fill:${MUTED}">${n}</text><rect x="${X0}" y="${LY(l)}" width="${XW}" height="32" rx="7" fill="#f6f8fc" stroke="#e3e9f2" stroke-width="1"/>`;
      for (let j = 0; j < 6; j++) h += `<g class="sc-tr-blk" data-l="${l}"><rect y="${LY(l) + 4}" height="24" rx="5" stroke="none"/><text class="ddp-mono" y="${LY(l) + 20}" text-anchor="middle" style="font-size:11px;fill:#fff"></text></g>`; });
    [0, 50, 100, 150, 200].forEach(t => { h += `<path d="M${X(t).toFixed(1)} 336v4" stroke="#b8c4d4" stroke-width="1.2"/>` + sans(X(t).toFixed(1), 354, t === 200 ? "200 ms" : t, 11, MUTED, "text-anchor:middle"); });
    h += `<g class="ph" pointer-events="none"><path d="M0 180V338" stroke="${INK}" stroke-width="1.6"/><path d="M-6 171h12v6l-6 6l-6 -6Z" fill="${INK}"/></g><rect class="sc-tr-grab" x="${X0 - 6}" y="172" width="${XW + 12}" height="170"><title>Drag to move the playhead</title></rect>`;
    // what is running under the playhead
    h += card(30, 378, 394, 152, "read") + sans(52, 402, "Under the playhead", 14, INK, "", "ddp-label") + `<text class="ddp-mono now" x="408" y="402" text-anchor="end" style="font-size:12.5px;fill:${INK}"></text>`;
    LANES.forEach((n, l) => { const y = 425 + l * 20; h += sans(52, y, n, 12, MUTED) + `<circle class="rd" cx="158" cy="${y - 4}" r="4"/><text class="ddp-mono rt" x="168" y="${y}" style="font-size:12px"></text>`; });
    h += `<text class="ddp-small why" x="52" y="514" style="font-size:12.5px;fill:${INK};font-weight:600"></text>`;
    // the table
    h += card(438, 378, 532, 152, "table") + sans(458, 402, "key_averages(), by total CUDA time, 20 steps", 12.5, INK, "font-weight:600", "ddp-mono");
    ROWS.forEach((r, i) => { const y = 414 + i * 22;
      h += `<g class="sc-bk-btn sc-tr-row" role="button" tabindex="0" data-i="${i}" aria-pressed="false" aria-label="${r[0]}, ${Math.round(r[1] * 100)} percent"><rect class="bg" x="448" y="${y}" width="512" height="20" rx="6"/>${sans(458, y + 14, r[0], 11, "#33455c", "", "ddp-mono")}
        <rect x="712" y="${y + 4}" width="190" height="12" rx="4" fill="#f1f4f9"/><rect class="bar" x="712" y="${y + 4}" width="0" height="12" rx="4" fill="${r[2]}" opacity=".85"/>${sans(950, y + 14.500, Math.round(r[1] * 100) + "%", 12.5, INK, "text-anchor:end;font-weight:650")}</g>`; });
    // controls
    h += card(30, 542, 940, 56, "ctl") + `<g class="sc-bk-btn sc-tr-nav" role="button" tabindex="0" data-dir="-1" aria-label="Previous move"><rect x="46" y="554" width="66" height="32" rx="10"/><text x="79" y="575">Back</text></g>
      <g class="sc-bk-btn sc-tr-nav is-next" role="button" tabindex="0" data-dir="1" aria-label="Next move"><rect x="120" y="554" width="74" height="32" rx="10"/><text x="157" y="575">Next</text></g>
      <text class="ddp-small say0" x="210" y="575" style="fill:${INK};font-size:14px"></text><text class="ddp-small count" x="948" y="575" text-anchor="end" style="fill:${MUTED};font-size:12.5px"></text>`;
    root.innerHTML = h;

    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
    const cells = all(".sc-tr-cell"), hits = all(".sc-tr-hit"), selbox = q(".selbox"), seltri = q(".seltri"), hdr = q(".hdr"), stat = q(".stat"), laneLab = all(".lane"), phEl = q(".ph"), grab = q(".sc-tr-grab");
    const pool = [0, 1, 2, 3].map(l => all(`.sc-tr-blk[data-l="${l}"]`).map(g => ({ g, r: g.querySelector("rect"), t: g.querySelector("text") })));
    const now = q(".now"), rd = all(".rd"), rt = all(".rt"), why = q(".why"), rows = all(".sc-tr-row"), bars = all(".bar"), fcs = all(".fc"), say = q(".say0"), count = q(".count"), navs = all(".sc-tr-nav");
    const lines = [...slide.querySelectorAll('.dino-code [data-dino-step="2"] .wsi-code-line')];
    const MOVES = [{ focus: "sched", ph: 0, sel: 15 }, { focus: 0, ph: 36, sel: 15 }, { focus: 1, ph: 64, sel: 15 }, { focus: 2, ph: 96, sel: 15 }, { focus: 3, ph: 112, sel: 15 }, { focus: "table", ph: 172, sel: 15 }, { focus: null, ph: 30, sel: 19 }];
    const SAY = ["The schedule skips 10 steps, warms up for 5 and records the next 20.", "Main thread: Python waits for a batch, then calls the model.", "Meanwhile, loader workers prepare the next batches on the CPU.",
      "CUDA stream: the kernels those calls launched, running on the GPU.", "NCCL: all-reduces start while backward is still running.", "The table adds up the GPU time spent inside each operator over the 20 steps.", "Not every step is alike: this one waited 48 ms for its batch."];
    const CODE = [[1], [5], [5], [5], [5], [6, 7], [4]], NM = MOVES.length;
    const st = { move: -1, focus: null, sel: 15, pick: null, active: false, raf: 0, t0: 0, dur: 0, from: null };
    const v = { ph: 0, wv: 12, sweep: 35, grow: 1 }, to = { ph: 0, wv: 12, sweep: 35, grow: 1 };
    function draw() {
      const m = model(v.wv), T = m.T, ph = Math.min(v.ph, T), pk = st.pick, kinds = pk && pk.type === "row" ? ROWS[pk.i][3] : null, under = [null, null, null, null];
      cells.forEach((c, i) => { c.style.opacity = i < v.sweep ? 1 : .22; });
      const sc = cells[st.sel], sy = +sc.getAttribute("y"), sh = +sc.getAttribute("height"); selbox.setAttribute("x", (cellX(st.sel) - 2.5).toFixed(1)); selbox.setAttribute("y", sy - 2.5); selbox.setAttribute("height", sh + 5);
      seltri.setAttribute("transform", `translate(${(cellX(st.sel) + 10.8).toFixed(1)} 0)`);
      m.o.forEach((arr, l) => { pool[l].forEach((el, j) => { const b = arr[j]; if (!b) { el.g.style.visibility = "hidden"; return; } el.g.style.visibility = "";
          const x = X(b[1]), w = Math.max(2, (b[2] - b[1]) * XW / TMAX - 1.5), on = ph >= b[1] && ph < b[2]; if (on) under[l] = b[0];
          el.r.setAttribute("x", x.toFixed(1)); el.r.setAttribute("width", w.toFixed(1)); el.r.setAttribute("fill", KC[b[0]]); el.t.textContent = b[3] && w > b[3].length * 6.6 + 4 ? b[3] : ""; el.t.setAttribute("x", (x + w / 2).toFixed(1));
          const dim = kinds ? !kinds.includes(b[0]) : typeof st.focus === "number" && st.focus !== l;
          el.g.style.opacity = dim ? .22 : on || kinds ? 1 : .84; el.r.setAttribute("stroke", pk && pk.type === "block" && pk.l === l && on ? INK : "none"); });
        laneLab[l].style.fontWeight = st.focus === l ? 700 : 500; laneLab[l].style.fill = st.focus === l ? INK : MUTED; });
      phEl.setAttribute("transform", `translate(${X(ph).toFixed(1)} 0)`);
      hdr.textContent = `Step ${st.sel + 1} of 35`; stat.textContent = `${Math.round(T)} ms, ${Math.round(v.wv / T * 100)}% of it waiting for data`;
      now.textContent = `${Math.round(ph)} ms`;
      under.forEach((k, l) => { rd[l].setAttribute("fill", k ? KC[k] : "#e1e7ef"); rt[l].textContent = k ? NAME[k] : "idle"; rt[l].style.fill = k ? INK : "#9aa8bb"; });
      why.textContent = !pk ? "Drag across the lanes, or click a step or a table row." : pk.type === "row" ? ROWS[pk.i][4] : pk.type === "seg" ? (pk.s === "wait" ? "Steps 1 to 10: the profiler is off." : pk.s === "warm" ? "Steps 11 to 15: tracing warms up, results are discarded." : `Step ${st.sel + 1} is one of the 20 recorded; its trace is above.`)
        : under[pk.l] ? EXB[under[pk.l]] : "Nothing is running in this lane at this instant.";
      rows.forEach((g, i) => { g.setAttribute("aria-pressed", String(!!(pk && pk.type === "row" && pk.i === i))); bars[i].setAttribute("width", (190 * ROWS[i][1] / .34 * v.grow).toFixed(1)); });
      const fnow = st.focus === "sched" ? "sched" : st.focus === "table" ? "table" : typeof st.focus === "number" ? "trace" : ""; fcs.forEach(c => { c.dataset.now = c.dataset.f === fnow ? 1 : 0; });
      lines.forEach((l, i) => l.classList.toggle("sc-tr-on", st.active && st.move >= 0 && CODE[st.move].includes(i)));
      say.textContent = st.move < 0 ? "Read a profiler trace: press →, drag across the lanes, or click a step." : SAY[st.move]; count.textContent = st.move < 0 ? "" : `${st.move + 1} of ${NM}`;
      navs.forEach(n => { n.dataset.end = !st.raf && (+n.dataset.dir < 0 ? st.move < 0 : st.move >= NM - 1) ? 1 : 0; });
    }
    function frame(t) { const e = ease((t - st.t0) / st.dur); for (const k in to) v[k] = st.from[k] + (to[k] - st.from[k]) * (k === "sweep" ? cl((t - st.t0) / st.dur) : e);
      if (t - st.t0 >= st.dur) { st.raf = 0; Object.assign(v, to); draw(); return; } draw(); st.raf = requestAnimationFrame(frame); }
    function finish() { if (st.raf) cancelAnimationFrame(st.raf); st.raf = 0; Object.assign(v, to); }
    function tween(dur) { if (st.raf) cancelAnimationFrame(st.raf); st.raf = 0; if (still.matches || !dur) { Object.assign(v, to); draw(); return; }
      st.from = Object.assign({}, v); st.t0 = performance.now(); st.dur = dur; st.raf = requestAnimationFrame(frame); draw(); }
    function go(k, quick) { finish(); st.move = k; st.pick = null; const m = k < 0 ? { focus: null, ph: 0, sel: 15 } : MOVES[k]; st.focus = m.focus; st.sel = m.sel;
      to.ph = m.ph; to.wv = WAITS[m.sel - 15]; to.sweep = 35; to.grow = 1;
      if (!quick && k === 0) v.sweep = 0; if (!quick && k === 5) v.grow = 0;
      tween(quick ? 0 : k === 0 ? 1700 : k === 5 ? 1400 : 900); }
    // both return false when there is nothing left to do here, so the deck can move on
    function next() { if (st.move >= NM - 1) { if (st.raf) { finish(); draw(); return true; } return false; } go(st.move + 1); return true; }
    function back() { if (st.move < 0) return false; go(st.move - 1, true); return true; }
    const press = (g, fn) => { g.addEventListener("click", e => { e.stopPropagation(); fn(e); });
      g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); fn(e); } }); };
    const deck = dir => { if (typeof stepPresentation === "function") stepPresentation(dir); };
    navs.forEach(g => press(g, () => { const dir = +g.dataset.dir; if (!(dir > 0 ? next() : back())) deck(dir); }));
    // a step in the schedule: recorded ones open their own trace
    hits.forEach(hit => press(hit, () => { const i = +hit.dataset.i; finish(); st.focus = null;
      if (i < 15) { st.pick = { type: "seg", s: i < 10 ? "wait" : "warm" }; draw(); return; }
      st.sel = i; st.pick = { type: "seg", s: "act" }; to.wv = WAITS[i - 15]; to.ph = Math.min(v.ph, to.wv + 160); tween(450); }));
    // a table row lights up the kernels it adds up
    rows.forEach(g => press(g, () => { const i = +g.dataset.i; finish(); st.focus = null; st.pick = st.pick && st.pick.type === "row" && st.pick.i === i ? null : { type: "row", i }; draw(); }));
    // dragging across the lanes moves the playhead; the lane under the pointer is the one explained
    const svg = root.ownerSVGElement; let dragging = false;
    const scrub = e => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(root.getScreenCTM().inverse()); finish();
      v.ph = to.ph = Math.max(0, Math.min(v.wv + 160, (p.x - X0) / XW * TMAX)); st.focus = null; st.pick = { type: "block", l: Math.max(0, Math.min(3, Math.floor((p.y - 178) / 40))) }; draw(); };
    grab.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); try { grab.setPointerCapture(e.pointerId); } catch (err) {} dragging = true; scrub(e); });
    grab.addEventListener("pointermove", e => { if (dragging) scrub(e); });
    ["pointerup", "pointercancel"].forEach(n => grab.addEventListener(n, () => { dragging = false; }));
    grab.addEventListener("click", e => e.stopPropagation());
    window.addEventListener("keydown", e => {
      if (!st.active || document.querySelector("dialog[open]") || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
      const dir = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
      if (!dir) return;
      const here = dir > 0 ? st.move < NM - 1 || !!st.raf : st.move >= 0;
      if (!here) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (!e.repeat) { if (dir > 0) next(); else back(); }
    }, true);
    const check = () => { const on = !slide.hidden && !stage.hasAttribute("hidden") && !document.hidden;
      if (on && !st.active) { st.active = true; go(-1, true); } else if (!on && st.active) { st.active = false; finish(); draw(); } };
    go(-1, true);
    new MutationObserver(check).observe(slide, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
    const again = slide.querySelector(".ddp-replay");
    if (again) again.addEventListener("click", () => { if (st.active) go(-1, true); });
    check();
  })();
  /* /SCALE:TRACE */
}
