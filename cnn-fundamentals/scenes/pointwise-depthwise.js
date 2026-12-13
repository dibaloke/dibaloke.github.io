import { getKits } from "./kit.js";

/* CN:C the 1 x 1 bank as a matrix (used twice), depth-wise convolution, and the weights of both kinds of layer counted as cubes */
export function initialize(slide) {
  const { P, C } = getKits(slide);
  const {K, TONE, ease, f1, sans, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, chips, wireChips, slider, wireSlider, gop} = P;
  const {block, flat, nm, COL, DEFS, DX, DY, LINE, X4: X, rnd} = C, B = TONE.b, G2 = "#23863f";
  const FC = [["#bfe6c5", "#23863f"], ["#f9d6b3", "#a85a16"], ["#f6c3cb", "#a8324a"], ["#d9cbf2", "#63489f"], ["#fbedab", "#7d6500"], ["#d7dbe1", "#4b5563"]];
  const arrow = (x1, x2, y) => `<path d="M${f1(x1)} ${f1(y)}H${f1(x2 - 8)}" stroke="#7a8799" stroke-width="1.5"/><path d="M${f1(x2)} ${f1(y)}l-9 -4.6v9.2Z" fill="#7a8799"/>`;
  const ghost = (x, y, w, h) => `<rect x="${f1(x)}" y="${f1(y)}" width="${w}" height="${h}" fill="none" stroke="#9aa8bc" stroke-width="1.1" stroke-dasharray="4 4"/>`;
  const MW = [0, 1, 2, 3, 4, 5].map(f => [0, 1, 2, 3].map(c => Math.floor(rnd(f * 53 + c * 7 + 11) * 4) - 1));      // six 1 x 1 kernels: six rows of four weights
  const WD = [0, 1, 2, 3].map(c => [0, 1, 2].map(j => [0, 1, 2].map(i => Math.floor(rnd(c * 23 + j * 5 + i + 90) * 3) - 1)));      // four flat kernels, one per channel
  const dwo = (c, q) => { const pi = q % 3, pj = Math.floor(q / 3); let t = 0; for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) t += WD[c][b][a] * X[c][pj + b][pi + a]; return t; };
  C.DWO = [0, 1, 2, 3].map(c => [0, 1].map(j => [0, 1, 2].map(i => dwo(c, j * 3 + i))));

  /* ---------- a bank of 1 x 1 kernels: the kernels are the rows of a matrix; the output has a slab per row ---------- */
  const bank = (cls, g) => {
    const root = host(g.sid, cls);
    if (!root) return;
    const XI = g.X, CI = XI.length, ny = XI[0].length, nx = XI[0][0].length, SI = g.s, ox = 64, oy = 256 - ny * SI / 2, dx = SI * DX, dy = SI * DY, cs = 26, mx0 = ox + nx * SI + CI * dx + 70, vx0 = mx0 + CI * cs + 84;
    const y = (f, j, i) => XI.reduce((t, x, c) => t + MW[f][c] * x[j][i], 0);
    let n = g.n0, sf = 0, px = [1, 1], user = false, prev = -2, sl = null;
    const fig = st => { const sel = Math.min(sf, st.n - 1), [pi, pj] = px, my0 = 256 - st.n * cs / 2;
      let o = DEFS + C.cap(ox, oy, nx, CI, SI, g.labIn, B[2]);
      const at = (i, j) => `data-px="${i},${j}" style="cursor:pointer"`;
      if (g.cols) for (let c = CI - 1; c >= 0; c--) o += block(ox + c * dx, oy + c * dy, nx, ny, 1, SI, () => FC[c][0], c ? {} : {num: (i, j) => nm(XI[0][j][i]), fs: 12, attr: at});
      else o += block(ox, oy, nx, ny, CI, SI, () => COL.inp, {num: (i, j) => nm(XI[0][j][i]), fs: 12, attr: at});
      const ring = (x0, y0, s) => `<rect x="${f1(x0 + pi * s)}" y="${f1(y0 + pj * s)}" width="${s}" height="${s}" fill="none" stroke="${G2}" stroke-width="2.6" pointer-events="none"/>`;
      o += gop(st.eP, ring(ox, oy, SI));
      // the kernels: one row of the matrix each
      o += C.cap(mx0, my0, CI, 0, cs, "kernels: one row each", INK) + arrow(ox + nx * SI + CI * dx + 10, mx0 - 8, 256);
      for (let f = 0; f < st.n; f++) { const e = st.eR(f); o += gop(e, `<g data-f="${f}" style="cursor:pointer">` + flat(mx0, my0 + f * cs, [MW[f]], cs, mix("#ffffff", FC[f][0], .85), {fs: 12})
        + (f === sel && st.eP > 0 ? `<rect x="${mx0}" y="${my0 + f * cs}" width="${CI * cs}" height="${cs}" fill="none" stroke="${FC[f][1]}" stroke-width="2.4"/>` : "") + `</g>`); }
      // the output: as high and as wide as the input, one slab per kernel
      const vdx = SI * DX, vdy = SI * DY; o += arrow(mx0 + CI * cs + 10, vx0 - 10, 256);
      for (let q = 0; q < sel; q++) o += ghost(vx0 + q * vdx, oy + q * vdy, nx * SI, ny * SI);
      for (let f = st.n - 1; f >= sel; f--) { const e = st.eR(f); if (e < .5) continue; o += gop(seg(e, .5, 1), block(vx0 + f * vdx, oy + f * vdy, nx, ny, 1, SI, () => FC[f][0], f === sel ? {num: (i, j) => nm(y(f, j, i)), fs: 12} : {})); }
      o += gop(st.eP, ring(vx0 + sel * vdx, oy + sel * vdy, SI)) + C.cap(vx0, oy, nx, st.n, SI, g.outL[st.n - 1], INK);
      // one pixel worked: its channels times one row, and what every row gives there
      const y0 = 394, yc = y0 + cs / 2, w = CI * cs, x1 = ox, x2 = x1 + w + 36, x3 = x2 + w + 36, x4 = x3 + w + 52, x5 = x4 + 36 + 52, xv = XI.map(x => x[pj][pi]), lb = (x, ww, t, c) => small(x + ww / 2, y0 - 9, t, 12.5, c, mid + ";font-weight:650");
      o += gop(st.eP, lb(x1, w, "this pixel's channels", B[2]) + flat(x1, y0, [xv], cs, g.cols ? (u, i) => FC[i][0] : COL.inp, {fs: 12}) + sans(x1 + w + 18, yc + 6, "×", 17, INK, mid)
        + lb(x2, w, "row " + (sel + 1), FC[sel][1]) + flat(x2, y0, [MW[sel]], cs, mix("#ffffff", FC[sel][0], .85), {fs: 12}) + sans(x2 + w + 18, yc + 6, "=", 17, INK, mid)
        + lb(x3, w, "products", INK) + flat(x3, y0, [xv.map((v, c) => v * MW[sel][c])], cs, "#fff", {fs: 12, ink: u => u < 0 ? "#a8482a" : "#1f2937"}) + arrow(x3 + w + 8, x4 - 8, yc)
        + `<rect x="${x4}" y="${yc - 17}" width="34" height="34" fill="${FC[sel][0]}" stroke="${LINE}"/>` + mono(x4 + 17, yc + 5, nm(y(sel, pj, pi)), 14, "#1f2937", mid + ";font-weight:700") + arrow(x4 + 42, x5 - 8, yc)
        + lb(x5, st.n * cs, st.n > 2 ? "every row" : "rows", INK) + flat(x5, y0, [Array.from({length: st.n}, (_, f) => y(f, pj, pi))], cs, (u, i) => FC[i][0], {fs: 12}) + `<rect x="${x5 + sel * cs}" y="${y0}" width="${cs}" height="${cs}" fill="none" stroke="${FC[sel][1]}" stroke-width="2.4"/>`);
      return o; };
    shell(root, cls, K.card(cls, 30, 66, 940, 380) + head(54, 98, g.title) + slider(cls + "-n", 640, 70, 306, "Kernels", 76, "p") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: g.step, code: g.code, dur: [2600, 2600, 2600, 2600], rest: g.rest, say: g.say, onReset: () => { n = g.n0; sf = 0; px = [1, 1]; user = false; prev = -2; if (sl) sl.set(n, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; sf = 0; n = k === 3 ? g.n3 : g.n0; if (sl) sl.set(n, true); }
        const Pm = m => k > m ? 1 : k === m ? a.p(m) : 0;
        root.querySelector(".h-p").innerHTML = fig(user ? {n, eR: () => 1, eP: 1} : {n, eR: f => f === 0 ? Math.max(.2, ease(seg(Pm(0), .1, .8))) : Math.max(.2, ease(seg(Pm(2), .05 + f * .06, .5 + f * .06))), eP: seg(Pm(1), .1, .6)}); }});
    root.addEventListener("click", ev => { const t = ev.target.closest && ev.target.closest("[data-f], [data-px]"); if (!t || !root.contains(t)) return;
      if (t.dataset.f != null) sf = +t.dataset.f; else px = t.dataset.px.split(",").map(Number); if (prev < 1) user = true; api.paint(); });
    sl = wireSlider(root, cls + "-n", {min: 1, max: 6, value: g.n0, step: 1, fmt: v => String(Math.round(v)), onInput: v => { n = Math.round(v); user = true; api.paint(); }});
    api.paint();
  };
  bank("pw2", {step: 2, code: [[0, 1], [5], [1, 3], [7]], sid: "cn-pw", X, s: 26, n0: 3, n3: 2, outL: ["output: $1 \\times 4 \\times 5$", "output: $2 \\times 4 \\times 5$", "output: $3 \\times 4 \\times 5$", "output: $4 \\times 4 \\times 5$", "output: $5 \\times 4 \\times 5$", "output: $6 \\times 4 \\times 5$"], title: "Three kernels of 1 × 1 over four channels", labIn: "feature: $4 \\times 4 \\times 5$",
    rest: "One 1 × 1 kernel is four numbers. Write a few of them under each other.",
    say: ["A 1 × 1 kernel is only a row of numbers: one weight for each input channel.", "At a pixel, the row is multiplied with that pixel's channels and added up.", "Every further kernel is a further row, and a further slab of the output.",
          "Fewer kernels than channels squeeze the depth: a bottleneck. Height and width stay."]});
  bank("dw2", {step: 2, code: [[0], [1], [0, 7], [1, 9]], sid: "cn-dws", X: C.DWO, cols: true, s: 34, n0: 3, n3: 6, outL: ["output: $1 \\times 2 \\times 3$", "output: $2 \\times 2 \\times 3$", "output: $3 \\times 2 \\times 3$", "output: $4 \\times 2 \\times 3$", "output: $5 \\times 2 \\times 3$", "output: $6 \\times 2 \\times 3$"], title: "Point-wise: 1 × 1 kernels over the four grids", labIn: "from depth-wise: $4 \\times 2 \\times 3$",
    rest: "The four grids from the depth-wise step, stacked. No channel has seen another yet.",
    say: ["A 1 × 1 kernel has one weight per channel: here the mixing starts.", "At every pixel it adds the four channels up, each with its weight.", "One row per output channel: the bank sets how many channels come out.",
          "Six rows: six output channels, and every one is a mix of all four."]});

  /* ---------- depth-wise: the volume taken apart; every channel has a flat kernel of its own ---------- */
  (() => {
    const root = host("cn-dws", "dw1");
    if (!root) return;
    const SI = 22, ox = 58, oy = 246, sdx = SI * DX, sdy = SI * DY, SG = 18, gx = 250, kx = 392, zx = 506, SV = 30, vx = 656, vy = 260, top = c => 131 + c * 82, vdx = SV * DX, vdy = SV * DY, N = 6;
    let pos = 0, sc = 0, user = false, prev = -2, sl = null;
    const fig = st => { const wi = st.pos % 3, wj = Math.floor(st.pos / 3);
      let o = DEFS + C.cap(ox, oy, 5, 4, SI, "feature: $4 \\times 4 \\times 5$", B[2]);
      for (let c = 3; c >= 0; c--) o += gop(1 - .65 * st.eS, block(ox + c * sdx, oy + c * sdy, 5, 4, 1, SI, () => FC[c][0], {}));
      o += gop(st.eS, small(gx + (5 * SG + SG * DX) / 2, 117, "channels", 12.5, INK, "text-anchor:middle;font-weight:650")) + gop(st.eK, small(kx + (3 * SG + SG * DX) / 2, 117, "flat kernels", 12.5, INK, "text-anchor:middle;font-weight:650")) + gop(st.eO, small(zx + (3 * SG + SG * DX) / 2, 117, "grids", 12.5, INK, "text-anchor:middle;font-weight:650"));
      for (let c = 0; c < 4; c++) { const y = top(c), on = c === sc, inW = (i, j) => st.eO > 0 && i >= wi && i < wi + 3 && j >= wj && j < wj + 3;
        // the channel flies out of the stack into its own row
        const e = ease(seg(st.eS, c * .1, .6 + c * .1)), x0 = lerp(ox + c * sdx, gx, e), y0 = lerp(oy + c * sdy, y, e), s = lerp(SI, SG, e);
        if (st.eS > 0) o += (e >= 1 ? `<path d="M${f1(ox + 5 * SI + 4 * sdx + 6)} ${f1(oy + 2 * SI)}L${gx - 8} ${y + 36}" stroke="#aab6c8" stroke-width="1.1"/>` : "") + `<g data-c="${c}" style="cursor:pointer">`
          + block(x0, y0, 5, 4, 1, s, (i, j) => inW(i, j) ? mix(FC[c][0], "#ffffff", .45) : FC[c][0], on && e >= 1 ? {num: (i, j) => nm(X[c][j][i]), fs: 12} : {}) + `</g>`
          + (st.eO > 0 && e >= 1 ? `<rect x="${f1(gx + st.wx * SG)}" y="${f1(y + st.wy * SG)}" width="${3 * SG}" height="${3 * SG}" fill="none" stroke="${FC[c][1]}" stroke-width="2.4" opacity="${f1(st.eO)}" pointer-events="none"/>` : "");
        o += gop(st.eK, `<g data-c="${c}" style="cursor:pointer">` + block(kx, y + 9, 3, 3, 1, SG, () => FC[c][0], Object.assign({dots: () => true, pat: "cn-dots-n"}, on ? {num: (i, j) => nm(WD[c][j][i]), fs: 12} : {})) + `</g>`);
        o += gop(st.eO, arrow(kx + 3 * SG + SG * DX + 10, zx - 8, y + 36) + `<g data-c="${c}" style="cursor:pointer">` + block(zx, y + 18, 3, 2, 1, SG, (i, j) => { const q = j * 3 + i; return q > st.done ? COL.out0 : q === st.done ? mix(COL.out0, FC[c][1], st.eN * .75) : FC[c][0]; },
          {num: (i, j) => { const q = j * 3 + i; return on && (q < st.done || (q === st.done && st.eN > .5)) ? nm(dwo(c, q)) : null; }, fs: 12, ink: (i, j) => j * 3 + i === st.done ? "#fff" : "#1f2937"}) + `</g>`);
        if (on && st.eK > 0) o += `<rect x="${gx - 8}" y="${y - 6}" width="${zx + 3 * SG + 18 - gx}" height="${4 * SG + 10}" rx="9" fill="none" stroke="${FC[c][1]}" stroke-width="1.3" stroke-dasharray="4 4" opacity="${f1(st.eK)}" pointer-events="none"/>`; }
      // stacked again: one slab per channel
      if (st.eV > 0) { o += gop(st.eV, arrow(zx + 3 * SG + 26, vx - 12, 292) + C.cap(vx, vy, 3, 4, SV, "output: $4 \\times 2 \\times 3$", INK));
        for (let q = 0; q < sc; q++) o += gop(st.eV, ghost(vx + q * vdx, vy + q * vdy, 3 * SV, 2 * SV));
        for (let c = 3; c >= sc; c--) { const e = ease(seg(st.eV, (3 - c) * .15, .55 + (3 - c) * .15)); if (e > 0) o += block(lerp(zx, vx + c * vdx, e), lerp(top(c) + 18, vy + c * vdy, e), 3, 2, 1, lerp(SG, SV, e), () => FC[c][0], c === sc && e >= 1 ? {num: (i, j) => nm(dwo(c, j * 3 + i)), fs: 13} : {}); } }
      return o; };
    shell(root, "dw1", K.card("dw1", 30, 66, 940, 380) + head(54, 98, "Four channels, four flat kernels") + slider("dw1-p", 590, 70, 356, "Position", 86, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[3], [0, 1, 2], [4, 5], [4], [4]], dur: [3000, 2400, 2800, 2600, 3000], rest: "A standard kernel reads every channel at once. This layer takes the volume apart first.",
      say: ["Split the volume into its channels: four flat grids.", "Each channel gets a flat kernel of its own. No kernel has any depth.", "Each kernel slides over its own channel only, by the rule you know.",
            "Six places each: every channel gives a grid of two by three.", "Stack them again: four channels in, four out, and none has seen another."],
      onReset: () => { pos = 0; sc = 0; user = false; prev = -2; if (sl) sl.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; pos = k >= 3 ? N - 1 : 0; if (sl) sl.set(pos, true); }
        const Pm = m => k > m ? 1 : k === m ? a.p(m) : 0, w = p => [p % 3, Math.floor(p / 3)]; let st;
        if (user) st = {eS: 1, eK: 1, eO: 1, eV: 1, pos, wx: w(pos)[0], wy: w(pos)[1], done: pos, eN: 1};
        else { const m = k === 3 ? ease(seg(a.p(3), .08, .6)) : 0, to = w(pos); st = {eS: Pm(0), eK: seg(Pm(1), .1, .7), eO: seg(Pm(2), .05, .4), eV: Pm(4), pos, wx: k === 3 ? lerp(0, to[0], m) : to[0], wy: k === 3 ? lerp(0, to[1], m) : to[1], done: pos, eN: k === 2 ? ease(seg(a.p(2), .5, 1)) : k === 3 ? ease(seg(a.p(3), .6, 1)) : 1}; }
        root.querySelector(".h-p").innerHTML = fig(st); }});
    root.addEventListener("click", ev => { const t = ev.target.closest && ev.target.closest("[data-c]"); if (!t || !root.contains(t)) return; sc = +t.dataset.c; if (prev < 0) user = true; api.paint(); });
    sl = wireSlider(root, "dw1-p", {min: 0, max: N - 1, value: 0, step: 1, fmt: v => (Math.round(v) + 1) + " of " + N, onInput: v => { pos = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- the weights of both layers, a cube per weight ---------- */
  (() => {
    const root = host("cn-dws", "dw3");
    if (!root) return;
    const ST = {"3-2": "$3 \\cdot 3 \\cdot 4 \\cdot 2 = 72$ weights", "3-3": "$3 \\cdot 3 \\cdot 4 \\cdot 3 = 108$ weights", "3-4": "$3 \\cdot 3 \\cdot 4 \\cdot 4 = 144$ weights", "3-5": "$3 \\cdot 3 \\cdot 4 \\cdot 5 = 180$ weights", "3-6": "$3 \\cdot 3 \\cdot 4 \\cdot 6 = 216$ weights", "3-7": "$3 \\cdot 3 \\cdot 4 \\cdot 7 = 252$ weights", "3-8": "$3 \\cdot 3 \\cdot 4 \\cdot 8 = 288$ weights", "5-2": "$5 \\cdot 5 \\cdot 4 \\cdot 2 = 200$ weights", "5-3": "$5 \\cdot 5 \\cdot 4 \\cdot 3 = 300$ weights", "5-4": "$5 \\cdot 5 \\cdot 4 \\cdot 4 = 400$ weights", "5-5": "$5 \\cdot 5 \\cdot 4 \\cdot 5 = 500$ weights", "5-6": "$5 \\cdot 5 \\cdot 4 \\cdot 6 = 600$ weights", "5-7": "$5 \\cdot 5 \\cdot 4 \\cdot 7 = 700$ weights", "5-8": "$5 \\cdot 5 \\cdot 4 \\cdot 8 = 800$ weights"}, SP = {"3-2": "$3 \\cdot 3 \\cdot 4 + 4 \\cdot 2 = 44$ weights", "3-3": "$3 \\cdot 3 \\cdot 4 + 4 \\cdot 3 = 48$ weights", "3-4": "$3 \\cdot 3 \\cdot 4 + 4 \\cdot 4 = 52$ weights", "3-5": "$3 \\cdot 3 \\cdot 4 + 4 \\cdot 5 = 56$ weights", "3-6": "$3 \\cdot 3 \\cdot 4 + 4 \\cdot 6 = 60$ weights", "3-7": "$3 \\cdot 3 \\cdot 4 + 4 \\cdot 7 = 64$ weights", "3-8": "$3 \\cdot 3 \\cdot 4 + 4 \\cdot 8 = 68$ weights", "5-2": "$5 \\cdot 5 \\cdot 4 + 4 \\cdot 2 = 108$ weights", "5-3": "$5 \\cdot 5 \\cdot 4 + 4 \\cdot 3 = 112$ weights", "5-4": "$5 \\cdot 5 \\cdot 4 + 4 \\cdot 4 = 116$ weights", "5-5": "$5 \\cdot 5 \\cdot 4 + 4 \\cdot 5 = 120$ weights", "5-6": "$5 \\cdot 5 \\cdot 4 + 4 \\cdot 6 = 124$ weights", "5-7": "$5 \\cdot 5 \\cdot 4 + 4 \\cdot 7 = 128$ weights", "5-8": "$5 \\cdot 5 \\cdot 4 + 4 \\cdot 8 = 132$ weights"};
    let co = 6, KS = 3, user = false, prev = -2, sl = null, mK = null;
    const fig = st => { const s = 10, a = KS * KS * 4 * co, b = KS * KS * 4 + 4 * co, key = KS + "-" + co, pitch = KS * s + 4 * s * DX + 9, y1 = 168, y2 = 300;
      let o = DEFS + gop(st.e1, small(60, y1 - 34, "standard: every kernel is $K \\times K \\times C_{in}$", 12.5, INK, "font-weight:650") + Array.from({length: co}, (_, f) => block(60 + f * pitch, y1, KS, KS, 4, s, () => COL.inp, {sw: .8})).join("")
        + small(946, y1 + KS * s / 2 + 5, ST[key], 13.5, B[2], end + ";font-weight:650"));
      const xp = 60 + 4 * (KS * s + s * DX + 12) + 34;
      o += gop(st.e2, small(60, y2 - 34, "separable: four flat kernels, then 1 × 1 kernels", 12.5, INK, "font-weight:650") + [0, 1, 2, 3].map(c => block(60 + c * (KS * s + s * DX + 12), y2, KS, KS, 1, s, () => FC[c][0], {sw: .8})).join("")
        + sans(xp - 17, y2 + KS * s / 2 + 6, "+", 17, INK, mid) + Array.from({length: co}, (_, f) => block(xp + f * 34, y2 + (KS - 1) * s / 2, 1, 1, 4, s, () => FC[4][0], {sw: .8})).join("")
        + small(946, y2 + KS * s / 2 + 5, SP[key], 13.5, G2, end + ";font-weight:650"));
      // the two counts as bars on one scale (800 is the largest the controls can reach)
      const bw = v => v / 800 * 520, yb = 390;
      o += gop(st.e3, `<rect x="150" y="${yb}" width="${f1(bw(a) * st.e3)}" height="16" rx="4" fill="${B[3]}"/><rect x="150" y="${yb + 26}" width="${f1(bw(b) * st.e3)}" height="16" rx="4" fill="${G2}"/>` + small(142, yb + 13, "standard", 12.5, B[2], end + ";font-weight:650") + small(142, yb + 39, "separable", 12.5, G2, end + ";font-weight:650")
        + mono(158 + bw(a), yb + 13, String(a), 12.5, B[2], "font-weight:700") + mono(158 + bw(b), yb + 39, String(b), 12.5, G2, "font-weight:700") + small(946, yb + 39, (a / b).toFixed(1) + " times fewer", 13.5, INK, end + ";font-weight:700"));
      return o; };
    shell(root, "dw3", K.card("dw3", 30, 66, 940, 380) + head(54, 98, "Every cube is one weight") + chips("ks", [["3", "$K = 3$"], ["5", "$K = 5$"]], 566, 80, 12) + slider("dw3-c", 590, 70, 356, "Kernels out", 104, "p") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 3, code: [[3, 6], [4, 5], [7], [6, 7]], dur: [2400, 2600, 2400, 2400], rest: "What did taking the layer apart buy? Count the weights: a cube for each.",
      say: ["A standard layer: each kernel is a full block, as deep as the input.", "Separable: four flat kernels, plus one thin column for each output channel.", "Same input, same output shape, a fraction of the weights.", "A larger kernel costs the standard layer far more than the separable one."],
      onReset: () => { co = 6; KS = 3; user = false; prev = -2; if (sl) sl.set(6, true); if (mK) mK("3"); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; co = 6; KS = k === 3 ? 5 : 3; if (sl) sl.set(6, true); if (mK) mK(String(KS)); }
        const Pm = m => k > m ? 1 : k === m ? ease(seg(a.p(m), .05, .7)) : 0;
        root.querySelector(".h-p").innerHTML = fig(user ? {e1: 1, e2: 1, e3: 1} : {e1: Pm(0), e2: Pm(1), e3: Pm(2)}); }});
    mK = wireChips(root, "ks", v => { KS = +v; user = true; api.paint(); }); mK("3");
    sl = wireSlider(root, "dw3-c", {min: 2, max: 8, value: 6, step: 1, fmt: v => String(Math.round(v)), onInput: v => { co = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();
}
