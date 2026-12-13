export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:LOSS the loss chart: the smoothing slider recomputes TensorBoard's debiased moving average,
     hovering reads the smoothed values, and a click on a run folder hides or shows its curve */
  (() => {
    const slide = document.getElementById("sc-tbhparams");
    const stage = slide && slide.querySelector('.ddp-stage[data-dino-step="1"]');
    if (!stage) return;
    const svg = stage.ownerSVGElement, NS = "http://www.w3.org/2000/svg";
    const raws = [...stage.querySelectorAll('path[opacity="0.28"]')];
    const label = [...stage.querySelectorAll("text")].find(t => t.textContent.trim() === "smoothing");
    if (raws.length !== 3 || !label) return;
    const el = (tag, at, par) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); (par || stage).appendChild(e); return e; };
    const runs = raws.map(p => {
      const v = p.getAttribute("d").match(/-?\d+(\.\d+)?/g).map(Number), xy = [];
      for (let i = 0; i < v.length; i += 2) xy.push([v[i], v[i + 1]]);
      const color = p.getAttribute("stroke");
      const sq = [...stage.querySelectorAll('rect[width="10"][height="10"]')].find(r => r.getAttribute("fill") === color);
      const row = sq ? sq.parentNode : null;
      return { raw: p, bold: p.nextElementSibling, color, xy, sm: xy, on: true, row, name: row ? row.querySelector("text").textContent : "run" };
    });
    const group = label.parentNode, track = group.querySelectorAll("rect")[0], fill = group.querySelectorAll("rect")[1], knob = group.querySelector("circle"), value = group.querySelectorAll("text")[1];
    const TX = +track.getAttribute("x"), TW = +track.getAttribute("width");
    const loss = y => 0.2 + (366 - y) / 110;
    let s = 0.6, hover = -1;

    function smooth() {
      runs.forEach(r => {
        let last = 0;
        r.sm = r.xy.map(([x, y], i) => { last = last * s + (1 - s) * y; return [x, s === 0 ? y : last / (1 - Math.pow(s, i + 1))]; });
        r.bold.setAttribute("d", "M" + r.sm.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L"));
      });
    }
    function set(v) {
      s = Math.max(0, Math.min(0.99, Math.round(v * 100) / 100));
      knob.setAttribute("cx", TX + TW * s); fill.setAttribute("width", TW * s); value.textContent = s.toFixed(2);
      knob.setAttribute("aria-valuenow", s.toFixed(2));
      smooth(); tip();
    }
    const pt = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };

    // hover read-out
    const tipG = el("g", { class: "sc-ls-tip", visibility: "hidden" });
    const cursor = el("path", { stroke: "#8796ab", "stroke-width": 1.2, "stroke-dasharray": "3 4" }, tipG);
    const dots = runs.map(r => el("circle", { r: 4.5, fill: "#fff", stroke: r.color, "stroke-width": 2.2 }, tipG));
    const card = el("g", {}, tipG);
    const cardBox = el("rect", { rx: 10, fill: "#fff", stroke: "#d6deea", "stroke-width": 1.2, filter: "drop-shadow(0 4px 8px rgba(37,58,81,.14))", width: 216 }, card);
    const head = el("text", { x: 14, y: 22, class: "ddp-small", style: "fill:#718198;font-size:12.5px" }, card);
    const lines = runs.map(r => { const g = el("g", {}, card); el("rect", { x: 14, y: -9, width: 10, height: 10, rx: 2.5, fill: r.color }, g);
      return { g, name: el("text", { x: 32, class: "ddp-mono", style: "fill:#253850;font-size:12.5px" }, g), val: el("text", { x: 202, "text-anchor": "end", class: "ddp-mono", style: "fill:#253850;font-size:12.5px;font-weight:700" }, g) }; });
    function tip() {
      if (hover < 0) { tipG.setAttribute("visibility", "hidden"); return; }
      const x = runs[0].xy[hover][0], shown = runs.filter(r => r.on);
      tipG.setAttribute("visibility", "visible");
      cursor.setAttribute("d", "M" + x + " 108 V366");
      runs.forEach((r, i) => { dots[i].setAttribute("visibility", r.on ? "inherit" : "hidden"); dots[i].setAttribute("cx", x); dots[i].setAttribute("cy", r.sm[hover][1]); });
      head.textContent = "step " + (hover * 50).toLocaleString("en-US") + ", smoothed";
      let y = 44;
      runs.forEach((r, i) => { lines[i].g.setAttribute("visibility", r.on ? "inherit" : "hidden"); if (!r.on) return;
        lines[i].g.setAttribute("transform", "translate(0 " + y + ")"); lines[i].name.textContent = r.name; lines[i].val.textContent = loss(r.sm[hover][1]).toFixed(3); y += 21; });
      cardBox.setAttribute("height", shown.length ? y - 8 : 32);
      card.setAttribute("transform", "translate(" + (x > 700 ? x - 230 : x + 14) + " 112)");
    }
    const plot = el("rect", { class: "sc-ls-plot", x: 404, y: 104, width: 552, height: 262, fill: "transparent" });
    plot.addEventListener("pointermove", e => { const x = pt(e).x; let best = 0; runs[0].xy.forEach((p, i) => { if (Math.abs(p[0] - x) < Math.abs(runs[0].xy[best][0] - x)) best = i; }); hover = best; tip(); });
    plot.addEventListener("pointerleave", () => { hover = -1; tip(); });
    plot.addEventListener("click", e => e.stopPropagation());

    // smoothing slider
    const hit = el("rect", { class: "sc-ls-hit", x: TX - 14, y: 366, width: TW + 28, height: 28, fill: "transparent" });
    let drag = false;
    const from = e => (pt(e).x - TX) / TW;
    hit.addEventListener("pointerdown", e => { drag = true; hit.setPointerCapture(e.pointerId); set(from(e)); e.preventDefault(); });
    hit.addEventListener("pointermove", e => { if (drag) set(from(e)); });
    ["pointerup", "pointercancel"].forEach(n => hit.addEventListener(n, () => { drag = false; }));
    hit.addEventListener("click", e => e.stopPropagation());
    knob.classList.add("sc-ls-knob");
    knob.setAttribute("tabindex", "0"); knob.setAttribute("role", "slider"); knob.setAttribute("aria-label", "Smoothing"); knob.setAttribute("aria-valuemin", "0"); knob.setAttribute("aria-valuemax", "0.99");
    knob.addEventListener("keydown", e => { const d = { ArrowLeft: -0.05, ArrowDown: -0.05, ArrowRight: 0.05, ArrowUp: 0.05, Home: -1, End: 1 }[e.key]; if (d === undefined) return; e.preventDefault(); e.stopPropagation(); set(s + d); });

    // run folders toggle their curve
    runs.forEach(r => {
      if (!r.row) return;
      r.row.classList.add("sc-ls-row"); r.row.setAttribute("role", "button"); r.row.setAttribute("tabindex", "0"); r.row.setAttribute("aria-pressed", "true");
      const toggle = e => { e.stopPropagation(); r.on = !r.on; r.raw.style.display = r.bold.style.display = r.on ? "" : "none"; r.row.style.opacity = r.on ? "" : ".38"; r.row.setAttribute("aria-pressed", String(r.on)); tip(); };
      r.row.addEventListener("click", toggle);
      r.row.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(e); } });
    });
    set(0.6);
  })();
  /* /SCALE:LOSS */
}
