export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:CUDAGRAPH capture once, replay with one launch: six moves, none of them starts on its own */
  (() => {
    const K = window.scKit, root = document.querySelector("#sc-cudagraph .sc-cg"); if (!K || !root) return;
    const { sans, mono, card, R, cl, f1, INK, MUTED, TONE: T, badge, arrow, pill, ico, ICON } = K, ID = "sc-cg", N = 8, PU = "#8565ac";
    const lane = (y, lab, dash = "") => sans(92, y + 20.500, lab, 11.5, MUTED, "text-anchor:end;font-weight:650") + `<rect x="104" y="${y}" width="850" height="32" rx="9" fill="#f6f8fc" stroke="#e3e9f2" stroke-width="1"${dash}/>`;
    const LX = i => 112 + i * 105, KX = i => 162 + i * 50, EX = i => 112 + i * 100;
    let h = K.defs(ID);
    // capture
    h += card(ID, 30, 66, 940, 200) + badge("save", 46, 78, 32, T.purple) + sans(88, 99, "Capture", 15, INK, "font-weight:700") + sans(158, 99, "run the step once and record it", 12, MUTED)
      + `<g class="sc-cg-rec" data-on="0"><circle cx="516" cy="94.500" r="5"/><text class="ddp-small" x="528" y="98.500" style="font-size:11.5px;font-weight:650">recording</text></g>` + K.chip("gst", 604, 81, 266, 27) + pill(880, 82, 74, 25, "once", T.purple, 11.5)
      + lane(116, "CPU") + lane(152, "GPU")
      + sans(92, 228, "graph", 11.5, MUTED, "text-anchor:end;font-weight:650") + `<rect class="sc-cg-gbox" data-closed="0" x="104" y="194" width="850" height="58" rx="12"/>`;
    for (let i = 0; i < N; i++) { const x = LX(i);
      h += `<g class="cl" data-i="${i}" style="opacity:0"><rect x="${x}" y="120" width="44" height="24" rx="7" fill="${T.amber[0]}" stroke="${T.amber[1]}" stroke-width="1.4"/>${ico(ICON.code, x + 14, 124, 16, T.amber[2])}</g>`
        + `<path class="cd" data-i="${i}" pathLength="1" d="M${x + 22} 146V204" fill="none" stroke="${PU}" stroke-width="1.6" stroke-dasharray="1" stroke-dashoffset="1" stroke-linecap="round" style="opacity:0"/>`
        + `<g class="sc-cg-node" data-i="${i}" data-now="0" style="opacity:0"><rect x="${x - 6}" y="208" width="80" height="30" rx="8"/><text class="ddp-mono" x="${x + 34}" y="227.500" text-anchor="middle" style="font-size:12px;font-weight:600">k${i + 1}</text>`
        + (i ? arrow(x - 29, 223, x - 9, 223, PU, 1.6) : "") + `</g>`; }
    h += R(1, .04, sans(529, 172.500, "idle: during capture the launches are recorded, not run", 11.5, "#718198", "text-anchor:middle;paint-order:stroke;stroke:#f6f8fc;stroke-width:6px;stroke-linejoin:round"), ' data-out="3"');
    // replay
    h += card(ID, 30, 278, 940, 228) + badge("zap", 46, 290, 32, T.teal) + sans(88, 311, "Replay", 15, INK, "font-weight:700") + sans(150, 311, "one call submits the whole graph", 12, MUTED) + K.chip("rst", 604, 293, 266, 27) + pill(880, 294, 74, 25, "1 launch", T.teal, 11.5)
      + lane(330, "CPU") + lane(366, "GPU") + lane(412, "eager", ' stroke-dasharray="4 4"')
      + `<g class="sc-cg-go" data-now="0" style="opacity:0"><rect x="112" y="334" width="44" height="24" rx="7" fill="${T.amber[0]}" stroke="${T.amber[1]}" stroke-width="1.4"/>${ico(ICON.play, 126, 338, 16, T.amber[2])}</g>`;
    for (let i = 0; i < N; i++) h += `<g class="sc-cg-k" data-i="${i}" data-now="0" style="opacity:0"><rect x="${KX(i)}" y="370" width="46" height="24" rx="7"/><text class="ddp-mono" x="${KX(i) + 23}" y="386.500" text-anchor="middle" style="font-size:11.5px;font-weight:600">k${i + 1}</text></g>`;
    for (let i = 0; i < N; i++) h += `<g class="el" data-i="${i}" style="opacity:0"><rect x="${EX(i)}" y="416" width="42" height="24" rx="7" fill="${T.amber[0]}" stroke="${T.amber[1]}" stroke-width="1.3"/>${ico(ICON.code, EX(i) + 13, 420, 16, T.amber[2])}</g>`
      + `<g class="ek" data-i="${i}" style="opacity:0"><rect x="${EX(i) + 46}" y="416" width="46" height="24" rx="7" fill="${T.blue[0]}" stroke="${T.blue[1]}" stroke-width="1.3"/><text class="ddp-mono" x="${EX(i) + 69}" y="432.500" text-anchor="middle" style="font-size:11.5px;font-weight:600;fill:${T.blue[2]}">k${i + 1}</text></g>`;
    h += R(4, .9, `<rect x="566" y="370" width="338" height="24" rx="7" fill="none" stroke="#a9d3cf" stroke-width="1.4" stroke-dasharray="5 5"/>` + ico(ICON.clock, 668, 374, 16, T.teal[2]) + sans(692, 386.500, "time saved per step", 12, T.teal[2], "font-weight:650"))
      + `<path class="ph" d="M112 326V398" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" style="visibility:hidden"/>` + K.chip("c1", 104, 456, 418, 28) + K.chip("c2", 536, 456, 418, 28);
    root.innerHTML = h + K.controls(ID, 518);
    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)], rec = q(".sc-cg-rec"), gbox = q(".sc-cg-gbox"), go = q(".sc-cg-go"), ph = q(".ph"), gst = q(".gst"), rst = q(".rst"), c1 = q(".c1"), c2 = q(".c2");
    const cl_ = all(".cl"), cd = all(".cd"), nodes = all(".sc-cg-node"), ks = all(".sc-cg-k"), el = all(".el"), ek = all(".ek"), SL = .85 / N;
    K.player({ root, step: 2, dur: [1600, 4200, 1500, 2800, 3200, 3800], rest: "Press Next to open the capture",
      say: ["After a few warm-up steps, open the capture with torch.cuda.graph(g)", "The step runs once; each launch is recorded as a node instead of running", "Leaving the block closes the graph: kernels, arguments and order are fixed",
        "g.replay() is one launch; the GPU runs all eight kernels back to back", "The same step in eager mode: eight launches, with the GPU waiting in between", "Every later step replays the same record on new data in the same tensors"],
      paint(a) { const q0 = a.p(0), q1 = a.p(1), q2 = a.p(2), q3 = a.p(3), q4 = a.p(4), q5 = a.p(5), closed = q2 > .4, cur = Math.min(N - 1, Math.floor(q1 * N));
        rec.dataset.on = q0 > .3 && !closed ? 1 : 0; rec.style.opacity = q0 > .3 && !closed ? 1 : 0; gbox.dataset.closed = closed ? 1 : 0; let nrec = 0;
        for (let i = 0; i < N; i++) { const v = cl(q1 * N - i); cl_[i].style.opacity = v > 0 ? (closed ? .45 : 1) : 0; cd[i].style.opacity = v > 0 && v < 1 ? 1 : 0; cd[i].style.strokeDashoffset = 1 - cl(v / .55); nodes[i].style.opacity = cl((v - .45) / .3); nrec += v >= .75; }
        // replays: the first during move 3, two more during move 5
        const w = q5 * 2, r5 = q5 > 0 && q5 < 1, t = r5 ? w % 1 : q3, running = (q3 > 0 && q3 < 1) || r5, done = (q3 >= 1 ? 1 : 0) + (q5 >= 1 ? 2 : Math.floor(w));
        go.style.opacity = cl(q3 / .06); go.dataset.now = running && t < .15 ? 1 : 0;
        ks.forEach((e, i) => { const r = (t - .15 - i * SL) / SL, now = running && r > 0 && r < 1; e.style.opacity = q3 >= 1 ? 1 : +(r > 0); e.dataset.now = now ? 1 : 0; nodes[i].dataset.now = now ? 1 : 0; });
        el.forEach((e, i) => { e.style.opacity = +(q4 > i * SL); ek[i].style.opacity = +(q4 > (i + .5) * SL); });
        const px = running ? (t < .15 ? 112 + t / .15 * 46 : KX(0) + (t - .15) / .85 * (N * 50 - 4)) : q4 > 0 && q4 < 1 ? 112 + Math.min(1, q4 / .85) * 792 : 0;
        ph.style.visibility = px ? "" : "hidden"; if (px) ph.setAttribute("d", running ? `M${f1(px)} 326V398` : `M${f1(px)} 408V448`);
        K.setChip(gst, closed ? "closed: 8 kernels, arguments, order" : q0 > .3 ? `recording: ${nrec} of 8 launches` : "empty", closed ? "good" : "");
        K.setChip(rst, running ? `step ${done + 1} is running` : done ? `${done} step${done > 1 ? "s" : ""} replayed` : closed ? "ready to replay" : "waits for a closed graph", done && !running ? "good" : "");
        K.setChip(c1, q3 > 0 ? "CPU launches per step: 1, where eager makes 8" : "CPU launches per step", q4 >= 1 ? "good" : "");
        K.setChip(c2, `captured ${closed ? "once" : "0 times"}, replayed ${done + (running ? 1 : 0)} time${done + (running ? 1 : 0) === 1 ? "" : "s"}`, q5 >= 1 ? "good" : "");
        return { code: a.ph === 0 ? [0, 1, 2] : a.ph === 1 ? [cur < 4 ? 3 : cur < 7 ? 4 : 5] : a.ph === 2 ? [2] : [] }; } });
  })();
  /* /SCALE:CUDAGRAPH */
}
