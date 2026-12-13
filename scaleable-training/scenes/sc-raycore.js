export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:RAYTASK-1 tasks: six slides, a scheduler, two nodes of CPUs */
  (() => {
    const K = window.scKit, root = document.querySelector("#sc-raycore .sc-rt1"); if (!K || !root) return;
    const { sans, mono, card, R, cl, ease, f1, INK, MUTED, TONE: T, badge, pill, ico, ICON } = K, ID = "sc-rt1";
    const COL = ["#426da9", "#348b88", "#8565ac", "#b98343", "#a8532f", "#287a78"], TINTC = ["#edf3fc", "#ecf7f5", "#f3eef9", "#fbf3e9", "#fdf1ea", "#e9f5f2"];
    const DUR = [3, 2, 4, 2.5, 3.5, 2], N = 6, st = { c: 4 };
    const seg = (cls, x, y, w, lab, d) => `<g class="sc-bk-btn sc-bk-seg ${cls}" data-v="${d}" role="button" tabindex="0" aria-pressed="false" aria-label="${lab} CPUs per task"><rect x="${x}" y="${y}" width="${w}" height="26" rx="8"/><text class="ddp-small" x="${x + w / 2}" y="${y + 17.5}" text-anchor="middle">${lab}</text></g>`;
    // a generic burst mark for Ray (not the trademarked logo)
    const burst = (cx, cy, r, c) => `<circle cx="${cx}" cy="${cy}" r="${r * .32}" fill="${c}"/>` + Array.from({ length: 6 }, (_, k) => { const a = k * Math.PI / 3, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; return `<path d="M${f1(cx + Math.cos(a) * r * .45)} ${f1(cy + Math.sin(a) * r * .45)}L${f1(x)} ${f1(y)}" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${r * .17}" fill="#fff" stroke="${c}" stroke-width="2"/>`; }).join("");
    const slideThumb = (x, y, i) => `<rect x="${x}" y="${y}" width="50" height="34" rx="6" fill="#fbf5f8" stroke="#e3c9d6" stroke-width="1.1"/><ellipse cx="${x + 18 + (i % 3) * 3}" cy="${y + 15}" rx="11" ry="8" fill="#d99ab8" opacity=".75"/><ellipse cx="${x + 34}" cy="${y + 21 - (i % 2) * 4}" rx="8" ry="6" fill="#b96b95" opacity=".7"/>`;
    const maskThumb = (x, y, i) => `<rect x="${x}" y="${y}" width="50" height="34" rx="6" fill="#253850"/><ellipse cx="${x + 18 + (i % 3) * 3}" cy="${y + 15}" rx="11" ry="8" fill="#fff"/><ellipse cx="${x + 34}" cy="${y + 21 - (i % 2) * 4}" rx="8" ry="6" fill="#fff"/>`;
    const RY = i => 120 + i * 48;
    let h = K.defs(ID) + card(ID, 30, 66, 300, 440) + badge("code", 46, 78, 32, T.blue) + sans(88, 99, "Your script, the driver", 15, INK, "font-weight:700");
    for (let i = 0; i < N; i++) { const y = RY(i);
      h += slideThumb(46, y, i) + mono(106, y + 14, `slide_${i}.svs`, 12, INK, "font-weight:650") + K.chip("fu fu" + i, 106, y + 20, 104, 18)
        + `<g class="mk" data-i="${i}" style="opacity:0">${maskThumb(262, y, i)}</g>`; }
    h += `<rect x="46" y="412" width="268" height="78" rx="11" fill="#253850"/>` + mono(60, 436, "masks = ray.get(futures)", 12, "#e3eaee") + K.chip("gt", 60, 450, 240, 24);
    // scheduler
    h += card(ID, 344, 66, 150, 440) + `<circle cx="368" cy="94" r="16" fill="#fff" stroke="#d6deea" stroke-width="1.3"/>` + `<image href="data:image/png;base64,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" x="356" y="82" width="24" height="24"/>` + sans(392, 99, "Ray", 15, INK, "font-weight:700")
      + sans(360, 128, "scheduler", 12, "#5e7290") + sans(360, 146, "queue", 11.5, MUTED, "font-weight:650")
      + `<rect x="358" y="154" width="122" height="244" rx="10" fill="#f8fafd" stroke="#e3e9f2"/><g class="q"></g>`
      + sans(360, 424, "A task starts where", 11.5, "#5e7290") + sans(360, 441, "its CPUs are free.", 11.5, "#5e7290") + K.chip("qc", 358, 456, 122, 26);
    // cluster
    h += card(ID, 508, 66, 462, 440) + badge("cpu", 524, 78, 32, T.purple) + sans(566, 99, "Two nodes, 8 CPUs each", 15, INK, "font-weight:700")
      + sans(524, 136, "num_cpus per task", 12, "#5e7290") + seg("cp", 650, 119, 42, "2", 2) + seg("cp", 698, 119, 42, "4", 4) + seg("cp", 746, 119, 42, "8", 8) + K.chip("sc", 800, 119, 154, 26);
    for (let n = 0; n < 2; n++) { const y = 160 + n * 172;
      h += `<rect x="524" y="${y}" width="430" height="160" rx="12" fill="#f8fafd" stroke="#e3e9f2" stroke-width="1.1"/>` + sans(538, y + 22, "node " + n, 12.5, INK, "font-weight:700");
      for (let k = 0; k < 8; k++) h += `<rect class="core" data-n="${n}" data-k="${k}" x="${540 + k * 51}" y="${y + 36}" width="45" height="40" rx="7" fill="#fff" stroke="#d3dce8" stroke-width="1.2"/>`;
      h += `<g class="run" data-n="${n}"></g>`; }
    h += `<g class="dots"></g>`;
    root.innerHTML = h + K.controls(ID, 518);
    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)], cores = all(".core"), runs = all(".run"), fu = Array.from({ length: N }, (_, i) => q(".fu" + i)), mk = all(".mk"), qg = q(".q"), dots = q(".dots"), gt = q(".gt"), qc = q(".qc"), sc = q(".sc"), cp = all(".cp");
    function sched(c) { const S = 16 / c, free = Array(S).fill(0), out = [];
      for (let i = 0; i < N; i++) { const k = free.indexOf(Math.min(...free)), s0 = free[k]; out.push({ i, k, s: s0, e: s0 + DUR[i], node: Math.floor(k / (S / 2)), slot: k % (S / 2) }); free[k] = s0 + DUR[i]; }
      return { S, T: Math.max(...out.map(o => o.e)) + .5, J: out }; }
    let api;
    cp.forEach(b => K.press(b, () => { st.c = +b.dataset.v; api.paint(); }));
    api = K.player({ root, step: 1, dur: [2600, 6000, 2400], code: [[5], [2, 3, 4], [6]], rest: "Six slides to segment. Press Next to submit them",
      say: ["segment.remote(p) returns a future for each slide at once; nothing has run yet", "The scheduler starts each task where 4 free CPUs are: four run at once, two wait their turn",
        "ray.get(futures) blocks until every future is ready, then returns the six masks"],
      onReset() { st.c = 4; },
      paint(a) { const ph = a.rest ? -1 : a.ph, p0 = a.rest ? 0 : a.p(0), P = sched(st.c), t = ph < 1 ? 0 : ph >= 2 ? P.T : a.p(1) * P.T, sub = ph >= 1 ? N : Math.floor(p0 * N + .25);
        const cx = (o) => 540 + o.slot * st.c * 51 + (st.c * 51 - 6) / 2, ny = o => 160 + o.node * 172;
        let qh = "", qn = 0, rh = ["", ""], dh = "";
        cores.forEach(c => { c.setAttribute("fill", "#fff"); c.setAttribute("stroke", "#d3dce8"); });
        P.J.forEach(o => { const i = o.i, y = RY(i);
          const state = i >= sub ? "none" : t < o.s ? "queued" : t < o.e ? "running" : "done";
          K.setChip(fu[i], state === "none" ? "" : state === "done" ? "ready" : "future: pending", state === "done" ? "good" : state === "none" ? "" : "warn");
          fu[i].style.opacity = state === "none" ? 0 : 1; mk[i].style.opacity = state === "done" && t >= o.e + .3 ? 1 : 0;
          if (state === "queued") { const qy = 164 + qn * 38; qn++; qh += `<rect x="368" y="${qy}" width="102" height="30" rx="8" fill="${TINTC[i]}" stroke="${COL[i]}" stroke-width="1.3"/>` + mono(419, qy + 19.5, `slide_${i}`, 11.5, COL[i], "text-anchor:middle;font-weight:700"); }
          if (state === "running") { const n = o.node, k0 = o.slot * st.c, prog = (t - o.s) / (o.e - o.s);
            for (let k = k0; k < k0 + st.c; k++) { const c = cores[n * 8 + k]; c.setAttribute("fill", TINTC[i]); c.setAttribute("stroke", COL[i]); }
            const x0 = 540 + k0 * 51, w = st.c * 51 - 6, yy = ny(o);
            rh[n] += `<rect x="${x0 - 2}" y="${yy + 33}" width="${w + 4}" height="46" rx="9" fill="${TINTC[i]}" stroke="${COL[i]}" stroke-width="1.6"/>` + mono(x0 + w / 2, yy + 61, w > 60 ? `slide_${i}` : `s${i}`, 11.5, COL[i], "text-anchor:middle;font-weight:700") + `<rect x="${x0}" y="${yy + 88}" width="${w}" height="8" rx="4" fill="#e9eef5"/><rect x="${x0}" y="${yy + 88}" width="${f1(w * prog)}" height="8" rx="4" fill="${COL[i]}"/>`
              + sans(x0, yy + 116, w > 100 ? "segment(…)" : "", 11, MUTED); }
          // flights: scheduler to node at the start, node back to the script at the end
          const fly = (x0, y0, x1, y1, u) => { const e = ease(cl(u)); return `<circle cx="${f1(x0 + (x1 - x0) * e)}" cy="${f1(y0 + (y1 - y0) * e)}" r="6" fill="${COL[i]}" stroke="#fff" stroke-width="1.5"/>`; };
          if (t >= o.s && t < o.s + .35 && ph >= 1) dh += fly(480, 180, cx(o), ny(o) + 56, (t - o.s) / .35);
          if (t >= o.e && t < o.e + .35 && ph >= 1) dh += fly(cx(o), ny(o) + 56, 318, y + 17, (t - o.e) / .35); });
        qg.innerHTML = qh; runs.forEach((r, n) => r.innerHTML = rh[n]); dots.innerHTML = dh;
        const done = P.J.filter(o => t >= o.e).length, back = ph >= 2 && a.p(2) > .3;
        K.setChip(gt, ph < 0 ? "not called yet" : back ? "returned 6 masks" : done === N ? "all 6 ready" : ph >= 1 || sub ? `waiting: ${done} of 6 ready` : "", back || done === N ? "good" : "warn");
        K.setChip(qc, `${qn} waiting`, qn ? "warn" : "good"); K.setChip(sc, `${P.S} tasks at once`, "");
        cp.forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.v === st.c))); } });
  })();
  /* /SCALE:RAYTASK-1 */

  /* SCALE:RAYTASK-3 objects: one put, eight tasks on two nodes, by reference or by value */
  (() => {
    const K = window.scKit, root = document.querySelector("#sc-raycore .sc-rt3"); if (!K || !root) return;
    const { sans, mono, card, R, cl, ease, f1, INK, MUTED, TONE: T, badge, pill, ico, ICON } = K, ID = "sc-rt3", MB = 41;
    const seg = (cls, x, y, w, lab, d) => `<g class="sc-bk-btn sc-bk-seg ${cls}" data-v="${d}" role="button" tabindex="0" aria-pressed="false" aria-label="Pass ${lab}"><rect x="${x}" y="${y}" width="${w}" height="26" rx="8"/><text class="ddp-small" x="${x + w / 2}" y="${y + 17.5}" text-anchor="middle">${lab}</text></g>`;
    const arr = (x, y, w, hh, c) => { let s = `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="5" fill="${c[0]}" stroke="${c[1]}" stroke-width="1.2"/>`; for (let r = 1; r < 3; r++) s += `<path d="M${x + 3} ${f1(y + r * hh / 3)}H${x + w - 3}" stroke="${c[1]}" stroke-width=".8" opacity=".6"/>`; for (let k = 1; k < 4; k++) s += `<path d="M${f1(x + k * w / 4)} ${y + 3}V${y + hh - 3}" stroke="${c[1]}" stroke-width=".8" opacity=".6"/>`; return s; };
    let h = K.defs(ID) + card(ID, 30, 66, 250, 440) + badge("code", 46, 78, 32, T.blue) + sans(88, 99, "Your script", 15, INK, "font-weight:700")
      + arr(46, 116, 90, 60, T.blue) + sans(146, 136, "embeddings", 12.5, INK, "font-weight:700") + sans(146, 154, "10,000 × 1,024", 11.5, "#5e7290") + sans(146, 170, "fp32, about 41 MB", 11.5, "#5e7290")
      + `<rect x="46" y="190" width="218" height="58" rx="10" fill="#253850"/>` + mono(58, 212, "ref = ray.put(emb)", 11.5, "#e3eaee") + mono(58, 234, "score.remote(ref, k)", 11.5, "#9fb0c4")
      + K.chip("rf", 46, 258, 218, 24)
      + sans(46, 312, "pass to each task", 12, "#5e7290") + seg("md", 46, 320, 106, "the reference", "ref") + seg("md", 158, 320, 106, "the array", "val")
      + `<rect x="46" y="362" width="218" height="128" rx="11" fill="#f8fafd" stroke="#e7ecf3"/>` + sans(58, 384, "stored in object stores", 11.5, "#5e7290") + `<text class="ddp-label v1" x="58" y="410" style="font-size:20px;font-weight:750;fill:${INK}"></text>`
      + sans(58, 440, "sent between nodes", 11.5, "#5e7290") + `<text class="ddp-label v2" x="58" y="466" style="font-size:20px;font-weight:750;fill:${INK}"></text>`;
    h += card(ID, 294, 66, 676, 440) + `<circle cx="318" cy="94" r="16" fill="${T.teal[0]}" stroke="${T.teal[1]}" stroke-width="1.3"/>` + ico(ICON.db, 308, 84, 20, "#1d6360") + sans(342, 99, "A Ray cluster: one object store per node", 15, INK, "font-weight:700");
    const NX = [310, 642];
    for (let n = 0; n < 2; n++) { const x = NX[n];
      h += `<rect x="${x}" y="114" width="318" height="376" rx="12" fill="#f8fafd" stroke="#e3e9f2" stroke-width="1.1"/>` + sans(x + 14, 136, n ? "node 1" : "node 0, with the driver", 12.5, INK, "font-weight:700")
        + `<rect x="${x + 14}" y="148" width="290" height="122" rx="10" fill="${T.teal[0]}" stroke="${T.teal[1]}" stroke-width="1.3"/>` + sans(x + 26, 168, "object store, shared memory", 11.5, "#1d6360", "font-weight:700") + `<g class="store" data-n="${n}"></g>`;
      for (let w = 0; w < 4; w++) { const wx = x + 14 + w * 74, wy = 300;
        h += `<rect class="wk" data-n="${n}" data-w="${w}" x="${wx}" y="${wy}" width="68" height="92" rx="10" fill="#fff" stroke="#d3dce8" stroke-width="1.2"/>` + sans(wx + 34, wy + 20, "worker", 10.5, MUTED, "text-anchor:middle")
          + mono(wx + 34, wy + 42, "score", 11.5, INK, "text-anchor:middle;font-weight:650") + mono(wx + 34, wy + 60, `k=${n * 4 + w}`, 11.5, INK, "text-anchor:middle")
          + `<text class="ddp-small wl" data-n="${n}" data-w="${w}" x="${wx + 34}" y="${wy + 80}" text-anchor="middle" style="font-size:10.5px;font-weight:650;fill:#5e7290"></text>`; }
      h += sans(x + 159, 420, "four workers on this node", 11.5, MUTED, "text-anchor:middle") + sans(x + 159, 440, "each runs one score task", 11.5, MUTED, "text-anchor:middle"); }
    h += `<g class="lines"></g><g class="xfer"></g>`;
    root.innerHTML = h + K.controls(ID, 518);
    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)], stores = all(".store"), wks = all(".wk"), wls = all(".wl"), lines = q(".lines"), xfer = q(".xfer"), rf = q(".rf"), v1 = q(".v1"), v2 = q(".v2"), md = all(".md"), st = { m: null };
    let api; md.forEach(b => K.press(b, () => { st.m = b.dataset.v; api.paint(); }));
    const blocks = (n, k, show, lab) => { let s = ""; const two = k > 4; for (let i = 0; i < k; i++) { const x = NX[n] + 26 + (i % 4) * 70, y = (two ? 180 : 188) + Math.floor(i / 4) * 30; s += `<g style="opacity:${show}">` + arr(x, y, 60, 24, T.blue) + `</g>`; } if (lab) s += sans(NX[n] + 26, 258, lab, 11.5, "#1d6360", "font-weight:650"); return s; };
    api = K.player({ root, step: 3, dur: [2400, 3000, 3000, 3200], code: [[0], [1], [1], [1]], rest: "Eight score tasks need the same 41 MB array. Press Next",
      say: ["ray.put stores the array once in node 0’s object store and returns a reference", "Each task receives only the reference; on node 0 the workers read shared memory without a copy",
        "Node 1 fetches the object once into its own store, and its four workers share that copy", "Passing the array itself instead makes Ray store a fresh copy for every call"],
      onReset() { st.m = null; }, onNav() { st.m = null; },
      paint(a) { const ph = a.rest ? -1 : a.ph, val = st.m === null ? ph >= 3 : st.m === "val", p = k => st.m !== null ? 1 : a.p(k);
        const put = val ? 1 : st.m !== null ? 1 : cl(a.rest ? 0 : p(0) / .6), n0 = val ? 1 : p(1), n1 = val ? 1 : p(2), xf = ph >= 2 || st.m !== null || val;
        stores[0].innerHTML = val ? blocks(0, 8, 1, "8 copies, one per call") : blocks(0, 1, put, put > .5 ? "stored once" : "");
        stores[1].innerHTML = val ? blocks(1, 4, 1, "4 copies fetched") : blocks(1, 1, xf ? cl(n1 * 2.5) : 0, xf && n1 > .4 ? "one copy, fetched once" : "");
        let L = "";
        wks.forEach((w, i) => { const n = +w.dataset.n, k = +w.dataset.w, on = n ? (xf && n1 > .45 + k * .1) : (ph >= 1 || st.m !== null) && n0 > .1 + k * .15, x = NX[n] + 14 + k * 74 + 34, y = 300;
          w.setAttribute("stroke", on ? (val ? "#a8532f" : "#348b88") : "#d3dce8"); wls[i].textContent = on ? (val ? "own copy" : "no copy") : ""; wls[i].style.fill = val ? "#a8532f" : "#1d6360";
          if (on) L += `<path d="M${x} ${y}V272" stroke="${val ? "#a8532f" : "#348b88"}" stroke-width="1.5" stroke-dasharray="4 4" opacity=".7"/>`; });
        lines.innerHTML = L;
        const xs = NX[0] + 304, xe = NX[1] + 14, u = val ? 1 : xf ? ease(cl(n1 / .5)) : 0;
        xfer.innerHTML = u > 0 ? `<path d="M${xs} 196H${f1(xs + (xe - xs) * u)}" stroke="#253850" stroke-width="2.2"/>` + (u >= 1 ? `<path d="M${xe - 8} 190l8 6l-8 6" fill="none" stroke="#253850" stroke-width="2.2" stroke-linecap="round"/>` : "")
          + sans((xs + xe) / 2, 186, val ? "×4" : "once", 11, INK, "text-anchor:middle;font-weight:700") : "";
        const stored = val ? 12 * MB : (put > .5 ? MB : 0) + (xf && n1 > .4 ? MB : 0), sent = val ? 4 * MB : xf && n1 > .4 ? MB : 0;
        v1.textContent = stored + " MB"; v2.textContent = sent + " MB"; v1.style.fill = v2.style.fill = val ? "#a8532f" : INK;
        K.setChip(rf, val ? "no put: the array goes in every call" : put > .5 ? "ref: an ObjectRef, a few bytes" : "nothing stored yet", val ? "bad" : put > .5 ? "good" : "");
        md.forEach(b => b.setAttribute("aria-pressed", String((b.dataset.v === "val") === val))); } });
  })();
  /* /SCALE:RAYTASK-3 */
}
