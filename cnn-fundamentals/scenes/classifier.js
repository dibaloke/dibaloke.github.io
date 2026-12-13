import { getKits } from "./kit.js";

/* CN:H into the classifier (global average pooling or flatten), convolution as one matrix product (unfold), and squeeze-and-excitation */
export function initialize(slide) {
  const { P, C } = getKits(slide);
  const {K, TONE, ease, f1, sans, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, chips, wireChips, slider, wireSlider, gop} = P;
  const {block, flat, nm, COL, DEFS, DX, DY, LINE, FC, EMPTY, G2, arrow, rnd} = C, B = TONE.b, KT = "#3fb65c", cm = v => v.toLocaleString("en-US");
  /* a small volume whose channel means are whole numbers: 4, 1, 8, 3 */
  const V = [[[3, 5, 4], [6, 2, 4]], [[1, 0, 2], [1, 1, 1]], [[7, 9, 8], [9, 8, 7]], [[2, 2, 3], [4, 3, 4]]], MEAN = V.map(c => c.flat().reduce((a, b) => a + b, 0) / 6);
  /* the volume as four coloured slabs; `front` is the channel whose numbers show; fade(c) lightens a slab */
  const slabs = (x, y, s, front, num, fade) => { let o = ""; const dx = s * DX, dy = s * DY;
    for (let q = 0; q < front; q++) o += `<rect x="${f1(x + q * dx)}" y="${f1(y + q * dy)}" width="${3 * s}" height="${2 * s}" fill="none" stroke="#9aa8bc" stroke-width="1.1" stroke-dasharray="4 4"/>`;
    for (let c = 3; c >= front; c--) o += block(x + c * dx, y + c * dy, 3, 2, 1, s, () => fade ? mix("#ffffff", FC[c][0], .15 + .85 * fade(c)) : FC[c][0], c === front ? {num: (i, j) => num(c, i, j), fs: 13} : {});
    return o; };

  /* ---------- global average pooling against flatten ----------
     Both targets are on screen from the start, one above the other and left-aligned: a vector of 4 for pooling, a row of 24 for flatten. Only one is worked on at a time
     (the other is drawn empty and pale); the last move fills both. Pooling brings one channel to the front and writes out its mean.
     Flatten takes the cubes out of the volume one at a time, in reading order (channel, then row, then column); each flies to its place in the row.
     A chip plays its operation once from the start; the slider moves the same thing by hand. */
  (() => {
    const root = host("cn-head", "hd1");
    if (!root) return;
    const s = 40, x0 = 70, y0 = 308, VX = 340, VY = 186, VS = 44, FX = 340, FY = y0 + 3 * s * DY, CW = 24.5, CH = 28, dx = s * DX, dy = s * DY, L = 2.2, YM = FY + CH / 2, TX0 = 300;
    let mode = "gap", ch = 0, uq = 0, user = false, prev = -2, sl = null, mM = null, api = null, anim = 0;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cube = (x, y, w, h, k, t, fs) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${FC[k][0]}" stroke="${LINE}"/>` + mono(f1(x + w / 2), f1(y + h / 2 + fs * .36), t, fs, "#1f2937", mid + ";font-weight:650");
    /* the volume while it is being flattened: channels before k are gone, channel k has lost its first m cubes */
    const peel = (k, m) => { let o = "";
      for (let q = 0; q < Math.min(4, k + (m > 0 ? 1 : 0)); q++) o += `<rect x="${f1(x0 + q * dx)}" y="${f1(y0 + q * dy)}" width="${3 * s}" height="${2 * s}" fill="none" stroke="#9aa8bc" stroke-width="1.1" stroke-dasharray="4 4"/>`;
      for (let c = 3; c > k; c--) o += block(x0 + c * dx, y0 + c * dy, 3, 2, 1, s, () => FC[c][0], c === k + 1 && m >= 6 ? {num: (i, j) => String(V[c][j][i]), fs: 13} : {});
      if (k < 4) for (let j = 1; j >= 0; j--) for (let i = 0; i < 3; i++) if (j * 3 + i >= m) o += block(x0 + k * dx + i * s, y0 + k * dy + j * s, 1, 1, 1, s, () => FC[k][0], {num: () => String(V[k][j][i]), fs: 13});
      return o; };
    /* the row lies straight ahead of the volume, at the height of its highest cubes, so that no cube ever rises above the row on its way; pooling branches off upwards */
    const fork = (yv, ev, ef) => `<path d="M${f1(x0 + 3 * s + 4 * dx + 14)} ${YM}H${TX0}" stroke="#7a8799" stroke-width="1.5"/>`
      + `<g opacity="${ef}"><path d="M${TX0} ${YM}H${FX - 18}" stroke="#7a8799" stroke-width="1.5"/><path d="M${FX - 10} ${YM}l-9 -4.6v9.2Z" fill="#7a8799"/></g>`
      + `<g opacity="${ev}"><path d="M${TX0} ${YM}V${yv}H${VX - 18}" fill="none" stroke="#7a8799" stroke-width="1.5"/><path d="M${VX - 10} ${yv}l-9 -4.6v9.2Z" fill="#7a8799"/></g>`;
    const fig = (q, md) => { const both = md === "both", gap = md === "gap", flatM = md === "flat", n = Math.min(4, Math.floor(q)), e = q - n, c = Math.min(3, n);
      let o = DEFS + C.cap(x0, y0, 3, 4, s, "feature volume: $4 \\times 2 \\times 3$", B[2]) + fork(VY + VS / 2, flatM ? .35 : 1, gap ? .35 : 1), fly = "";
      /* the volume */
      const T = e * (5 + L), gone = n >= 4 ? 6 : Math.min(6, Math.ceil(T - 1e-9));
      if (flatM) o += peel(n >= 4 ? 4 : c, n >= 4 ? 0 : Math.max(0, gone));
      else o += slabs(x0, y0, s, both ? ch : c, (k, i, j) => String(V[k][j][i]));
      /* pooling: a vector of 4 */
      let v = small(VX, VY - 10, both ? "global average pooling: 4 numbers, for any height and width" : "global average pooling: one mean per channel", 12.5, G2, "font-weight:650");
      for (let k = 0; k < 4; k++) { const done = both || (gap && (k < n || (k === n && e > .7)));
        v += `<rect x="${VX + k * VS}" y="${VY}" width="${VS}" height="${VS}" fill="${done ? FC[k][0] : EMPTY}" stroke="${LINE}"/>` + (done ? mono(VX + k * VS + VS / 2, VY + 28, String(MEAN[k]), 15, "#1f2937", mid + ";font-weight:700") : ""); }
      if (gap && n < 4 && e > 0) v += mono(VX + 4 * VS + 22, VY + 27, "(" + V[c].flat().join(" + ") + ") ÷ 6 = " + MEAN[c], 13.5, FC[c][1], "font-weight:700") + `<rect x="${VX + c * VS}" y="${VY}" width="${VS}" height="${VS}" fill="none" stroke="${FC[c][1]}" stroke-width="2.6"/>`;
      if (both && user) v += `<rect x="${VX + ch * VS}" y="${VY}" width="${VS}" height="${VS}" fill="none" stroke="${FC[ch][1]}" stroke-width="2.6"/>`;
      o += `<g opacity="${flatM ? .4 : 1}">${v}</g>`;
      /* flatten: a row of 24 */
      let r = small(FX, FY - 10, both ? "flatten: 24 numbers here, and more with every extra row or column" : "flatten: all 24 numbers in one row, channel after channel", 12.5, G2, "font-weight:650");
      for (let g = 0; g < 24; g++) { const k = Math.floor(g / 6), w = g % 6, j = Math.floor(w / 3), i = w % 3, pr = both ? 1 : !flatM ? 0 : k < n ? 1 : k > n ? 0 : seg(T - w, 0, L), X = FX + g * CW;
        if (pr >= 1) r += cube(X, FY, CW, CH, k, String(V[k][j][i]), 12.5); else r += `<rect x="${f1(X)}" y="${FY}" width="${CW}" height="${CH}" fill="${EMPTY}" stroke="${LINE}"/>`;
        if (pr > 0 && pr < 1) { const u = ease(pr), sx = x0 + k * dx + i * s, sy = y0 + k * dy + j * s; fly += cube(lerp(sx, X, u), lerp(sy, FY, u) + 30 * Math.sin(Math.PI * u), lerp(s, CW, u), lerp(s, CH, u), k, String(V[k][j][i]), lerp(13, 12.5, u)); } }
      if (both && user) r += `<rect x="${f1(FX + ch * 6 * CW)}" y="${FY}" width="${6 * CW}" height="${CH}" fill="none" stroke="${FC[ch][1]}" stroke-width="2.6"/>`;
      o += `<g opacity="${gap ? .4 : 1}">${r}</g>` + fly;
      return o; };
    const SAY = {gap: "Global average pooling: each channel is replaced by its mean. Four numbers come out.", flat: "Flatten: every number moves into one row, row by row, channel after channel.",
                 both: "One channel gives one number when it is pooled and six when it is flattened."};
    shell(root, "hd1", K.card("hd1", 30, 66, 940, 380) + head(54, 98, "From a volume to a vector") + chips("md", [["gap", "global average pooling"], ["flat", "flatten"]], 566, 80, 12) + slider("hd1-q", 590, 70, 356, "Channel", 80, "t") + `<g class="h-p"></g>`, []);
    const stop = () => { if (anim) cancelAnimationFrame(anim); anim = 0; };
    const run = dur => { stop(); if (still.matches) { uq = 4; if (sl) sl.set(4, true); return; } const t0 = performance.now();
      const step = now => { const e = Math.min(1, Math.max(0, (now - t0) / dur)); uq = 4 * e; ch = Math.min(3, Math.floor(uq)); if (sl) sl.set(Math.round(uq * 50) / 50, true); anim = e < 1 ? requestAnimationFrame(step) : 0; api.paint(); };
      anim = requestAnimationFrame(step); };
    api = K.player({root, step: 1, dur: [3200, 4200, 3600, 5400, 2400], code: [[1], [1, 2], [3], [3], [1, 3]], rest: "The last feature volume has to become a vector before a classifier can read it.",
      say: ["Global average pooling: add up one whole channel and divide by its size.", "The same for every channel: one number each.", "Flatten keeps every number instead. The first channel goes into a row, cube by cube.",
            "The other channels follow in order: 24 numbers in one row.", "Pooling gives a short vector for any image size; flatten ties the model to one size."],
      onReset: () => { stop(); mode = "gap"; ch = 0; uq = 0; user = false; prev = -2; if (mM) mM("gap"); if (sl) sl.set(0, true); }, onLeave: stop,
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; stop(); ch = 0; mode = k === 4 ? "both" : k >= 2 ? "flat" : "gap"; if (mM) mM(mode); }
        const q = user ? uq : k < 0 ? 0 : k === 0 ? a.p(0) : k === 1 ? 1 + 3 * a.p(1) : k === 2 ? a.p(2) : k === 3 ? 1 + 3 * a.p(3) : 4;
        if (!user && sl) sl.set(Math.round(q * 50) / 50, true);
        root.querySelector(".h-p").innerHTML = fig(q, mode);
        return user ? {say: SAY[mode], code: mode === "gap" ? [1, 2] : mode === "flat" ? [3] : [1, 3]} : null; }});
    mM = wireChips(root, "md", v => { mode = v; user = true; uq = 0; ch = 0; if (sl) sl.set(0, true); run(v === "flat" ? 7200 : 5200); api.paint(); }); mM("gap");
    sl = wireSlider(root, "hd1-q", {min: 0, max: 4, value: 0, step: .02, fmt: v => v >= 4 ? "all four" : (Math.floor(v) + 1) + " of 4", onInput: v => { stop(); uq = v; ch = Math.min(3, Math.floor(v)); user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- what the classifier then costs: a cube per weight for the toy, bars for two real networks ---------- */
  (() => {
    const root = host("cn-head", "hd2");
    if (!root) return;
    let NC = 3, user = false, prev = -2, sl = null;
    const fig = st => { const u = 12, y1 = 150; let o = DEFS;
      o += gop(st.e(0), small(64, y1 - 12, "pooled: 4 × " + NC + " classes = " + 4 * NC + " weights", 12.5, G2, "font-weight:650") + block(64, y1, 4, NC, 1, u, i => FC[i][0], {sw: .7}));
      o += gop(st.e(1), small(360, y1 - 12, "flattened: 24 × " + NC + " classes = " + 24 * NC + " weights", 12.5, B[2], "font-weight:650") + block(360, y1, 24, NC, 1, u, i => FC[Math.floor(i / 6)][0], {sw: .7}));
      // two real networks, bars on one scale
      const R = [["ResNet-50, pooled: 2,048 × 1,000", 2048000, G2], ["ResNet-50, if it were flattened: 100,352 × 1,000", 100352000, B[3]], ["VGG-16, flattened: 25,088 × 4,096", 102760448, "#a85a16"]], yb = 300;
      o += gop(st.e(2), R.map(([t, v, c], q) => small(64, yb + q * 44, t, 12.5, c, "font-weight:650") + `<rect x="64" y="${yb + q * 44 + 8}" width="${f1(Math.max(2, v / 102760448 * 640 * st.e(2)))}" height="13" rx="4" fill="${c}"/>` + mono(72 + v / 102760448 * 640, yb + q * 44 + 19, cm(v), 12.5, c, "font-weight:700")).join(""));
      return o; };
    shell(root, "hd2", K.card("hd2", 30, 66, 940, 380) + head(54, 98, "The classifier, a cube per weight") + slider("hd2-c", 640, 70, 306, "Classes", 74, "p") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 2, code: [[1, 2], [4], [3, 5]], dur: [2400, 2600, 3000], rest: "A linear classifier has one weight for every input number and every class.",
      say: ["After pooling the classifier reads four numbers: a few weights per class.", "After flatten it reads all 24: six times the weights for the same classes.", "At real sizes the gap is the whole model: VGG-16 spends 102 million weights here."],
      onReset: () => { NC = 3; user = false; prev = -2; if (sl) sl.set(3, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; NC = 3; if (sl) sl.set(3, true); }
        root.querySelector(".h-p").innerHTML = fig({e: m => user || k > m ? 1 : k === m ? ease(seg(a.p(m), .05, .7)) : 0}); }});
    sl = wireSlider(root, "hd2-c", {min: 2, max: 8, value: 3, step: 1, fmt: v => String(Math.round(v)), onInput: v => { NC = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- unfold: every window becomes a row, the kernel becomes a column, and the convolution is one matrix product ---------- */
  (() => {
    const root = host("cn-unfold", "uf1");
    if (!root) return;
    const X = [0, 1, 2, 3].map(j => [0, 1, 2, 3].map(i => Math.floor(rnd(j * 11 + i * 5 + 71) * 4))), KR = [[1, 0, -1], [2, 0, -1], [0, 1, 1]], s = 34, cs = 24, CY = 250, gx = 64, gy = 150, mx = 290, my = CY - 48, vx = 548, vy = CY - 108, zx = 636;
    const win = q => { const o = []; for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) o.push(X[Math.floor(q / 2) + b][q % 2 + a]); return o; }, kv = KR.flat(), outv = q => win(q).reduce((t, v, i) => t + v * kv[i], 0);
    let uq = 0, user = false, prev = -2, sl = null;
    const cell = (x, y, sz, v, fill, ink) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(sz)}" height="${f1(sz)}" fill="${fill}" stroke="${LINE}"/>` + mono(f1(x + sz / 2), f1(y + sz / 2 + 4.5), nm(v), 12.5, ink || "#1f2937", mid + ";font-weight:650");
    const fig = st => { const n = Math.min(4, Math.floor(st.q)), e = st.q - n, live = n < 4 && e > 0, wi = n % 2, wj = Math.floor(n / 2);
      let o = DEFS + C.cap(gx, gy, 4, 1, s, "feature: $4 \\times 4$", B[2]) + block(gx, gy, 4, 4, 1, s, (i, j) => live && i >= wi && i < wi + 3 && j >= wj && j < wj + 3 ? mix(COL.inp, KT, .45) : COL.inp, {num: (i, j) => String(X[j][i]), fs: 13})
        + (live ? `<rect x="${gx + wi * s}" y="${gy + wj * s}" width="${3 * s}" height="${3 * s}" fill="none" stroke="${G2}" stroke-width="2.6"/>` : "");
      // the windows, one row each
      o += C.cap(mx, my, 9, 0, cs, "every window as a row: $4 \\times 9$", INK);
      for (let q = 0; q < 4; q++) { const w = win(q), on = st.eD > 0 && Math.min(3, Math.floor(st.eD * 4 - 1e-6)) === q && st.eD < 1;
        for (let i = 0; i < 9; i++) { const tx = mx + i * cs, ty = my + q * cs;
          if (q < n) o += cell(tx, ty, cs, w[i], on ? mix(COL.inp, KT, .4) : COL.inp);
          else if (q === n && live) { const m = ease(seg(e, .1 + i * .04, .5 + i * .04)); o += cell(lerp(gx + (wi + i % 3) * s, tx, m), lerp(gy + (wj + Math.floor(i / 3)) * s, ty, m), lerp(s, cs, m), w[i], COL.inp); }
          else o += `<rect x="${tx}" y="${ty}" width="${cs}" height="${cs}" fill="${EMPTY}" stroke="#c3cedd"/>`; } }
      // the kernel: a 3 x 3 grid that becomes a column of nine
      const kgx = gx + 17, kgy = 322;
      o += C.cap(kgx, kgy, 3, 0, 26, "kernel", G2) + gop(1 - .65 * st.eK, flatK(kgx, kgy)) + sans(mx + 9 * cs + 16, CY + 6, "×", 18, st.eK > 0 ? INK : "#aab6c8", mid) + C.cap(vx, vy, 1, 0, cs, "kernel as a column", st.eK > 0 ? G2 : "#9aa8bc");
      for (let i = 0; i < 9; i++) { const m = ease(seg(st.eK, i * .05, .5 + i * .05)); o += m > 0 ? cell(lerp(kgx + (i % 3) * 26, vx, m), lerp(kgy + Math.floor(i / 3) * 26, vy + i * cs, m), lerp(26, cs, m), kv[i], COL.ker) : `<rect x="${vx}" y="${vy + i * cs}" width="${cs}" height="${cs}" fill="${EMPTY}" stroke="#c3cedd"/>`; }
      // the product: one number per row, then folded back into a grid
      o += sans(vx + cs + 20, CY + 6, "=", 18, st.eD > 0 ? INK : "#aab6c8", mid);
      for (let q = 0; q < 4; q++) { const done = st.eD * 4 > q + .6, m = ease(seg(st.eR, .1 + q * .1, .6 + q * .1)), tx = lerp(zx, 770 + (q % 2) * 40, m), ty = lerp(my + q * cs, CY - 40 + Math.floor(q / 2) * 40, m), sz = lerp(cs, 40, m);
        o += done ? cell(tx, ty, sz, outv(q), COL.out1) : `<rect x="${zx}" y="${my + q * cs}" width="${cs}" height="${cs}" fill="${EMPTY}" stroke="#c3cedd"/>`; }
      o += gop(st.eR, C.cap(770, CY - 40, 2, 0, 40, "folded back: $2 \\times 2$", G2));
      return o; };
    const flatK = (x, y) => flat(x, y, KR, 26, COL.ker, {dots: true, fs: 12.5});
    shell(root, "uf1", K.card("uf1", 30, 66, 940, 380) + head(54, 98, "Unroll the windows") + slider("uf1-q", 590, 70, 356, "Window", 76, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[2], [2], [1], [3], [4, 5]], dur: [3000, 5200, 2800, 3600, 2600], rest: "A framework does not slide anything. It turns the whole convolution into one matrix product.",
      say: ["Take the first window and write its nine numbers out as a row.", "The same for every place the kernel fits: four windows, four rows.", "Write the kernel out the same way: a column of nine weights.",
            "Each row times the column is one output number: one matrix product does every place.", "Fold the four numbers back into a grid: the output of the convolution."],
      onReset: () => { uq = 0; user = false; prev = -2; if (sl) sl.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; }
        const Pm = m => k > m ? 1 : k === m ? a.p(m) : 0, q = user ? uq : k < 0 ? 0 : k === 0 ? a.p(0) : k === 1 ? 1 + 3 * a.p(1) : 4;
        if (!user && sl) sl.set(Math.round(q * 50) / 50, true);
        root.querySelector(".h-p").innerHTML = fig(user ? {q, eK: q >= 4 ? 1 : 0, eD: q >= 4 ? 1 : 0, eR: q >= 4 ? 1 : 0} : {q, eK: Pm(2), eD: Pm(3), eR: Pm(4)}); }});
    sl = wireSlider(root, "uf1-q", {min: 0, max: 4, value: 0, step: .02, fmt: v => v >= 4 ? "all four" : (Math.floor(v) + 1) + " of 4", onInput: v => { uq = v; user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- squeeze-and-excitation: each channel gets one factor, computed from the means of all channels ----------
     Every stage is shown happening. Squeeze: one channel at a time comes to the front and its six cubes run together into one cell, its mean.
     The two small layers are drawn as their connections (thick = a large weight, brown = negative, hairline = zero), which draw in before the cells fill.
     Excite: each factor leaves its cell, lands on its own slab of the copy on the right, and that slab fades and its numbers shrink by the factor.
     At rest the whole chain is there as a grey skeleton. */
  (() => {
    const root = host("cn-se", "se1");
    if (!root) return;
    const W1 = [[.25, 0, .125, 0], [0, 1, 0, 0]], W2 = [[1.1, 0], [-1.1, 0], [0, .85], [.5, -1]], Hh = W1.map(r => Math.max(0, r.reduce((t, w, i) => t + w * MEAN[i], 0))), PRE = W2.map(r => r[0] * Hh[0] + r[1] * Hh[1]), SG = PRE.map(v => Math.round(10 / (1 + Math.exp(-v))) / 10);
    const s = 34, x0 = 64, y0 = 216, CY = 250, dx = s * DX, dy = s * DY, zx = 300, hx = 432, sx = 564, ox = 720, zy = CY - 76, hy = CY - 38, CS = 38; let ch = 0, user = false, prev = -2, mC = null;
    const cell = (x, y, sz, t, fill, fs, ink) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(sz)}" height="${f1(sz)}" fill="${fill}" stroke="${LINE}"/>` + (t == null ? "" : mono(f1(x + sz / 2), f1(y + sz / 2 + fs * .36), t, fs, ink || "#1f2937", mid + ";font-weight:700"));
    /* a column of cells: filled(i) says whether cell i has its number yet */
    const col = (x, y, v, fills, d, lab, c, filled, al) => gop(al, small(x + CS / 2, y - 9, lab, 12.5, c || INK, mid + ";font-weight:650"))
      + v.map((u, i) => filled(i) ? cell(x, y + i * CS, CS, d ? u.toFixed(d) : String(u), fills(i), 13.5) : `<rect x="${x}" y="${y + i * CS}" width="${CS}" height="${CS}" fill="${EMPTY}" stroke="#c3cedd"/>`).join("");
    /* the connections of a small layer: W[j][i] joins cell i on the left to cell j on the right. A hairline for every pair, and over it the weight, drawn in from the left as e goes from 0 to 1 */
    const fan = (xa, ya, xb, yb, W, e) => W.map((row, j) => row.map((w, i) => { const d = `M${xa} ${ya + i * CS + CS / 2}L${xb} ${yb + j * CS + CS / 2}`;
      return `<path d="${d}" stroke="#d6deea" stroke-width=".9"/>` + (w && e > 0 ? `<path d="${d}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${f1((1 - e) * 1000) / 1000}" stroke="${w > 0 ? "#56637a" : "#b9602f"}" stroke-width="${f1(1 + 2.2 * Math.min(1, Math.abs(w)))}" stroke-linecap="round"/>` : ""); }).join("")).join("");
    const ghostVol = x => [0, 1, 2, 3].map(q => `<rect x="${f1(x + q * dx)}" y="${f1(y0 + q * dy)}" width="${3 * s}" height="${2 * s}" fill="none" stroke="#9aa8bc" stroke-width="1.1" stroke-dasharray="4 4"/>`).join("");
    /* st: sq 0..4 (channels squeezed so far), e1, e2 0..1 (the two layers), eV 0..1 (the copy on the right is there), sc 0..4 (channels scaled so far) */
    const fig = st => { const c0 = Math.min(3, Math.floor(st.sq)), t0 = st.sq - c0, live0 = st.sq > 0 && st.sq < 4, cS = Math.min(3, Math.floor(st.sc)), tS = st.sc - cS, liveS = st.sc > 0 && st.sc < 4;
      const scaled = k => st.sc >= 4 || k < cS ? 1 : k > cS || st.sc <= 0 ? 0 : ease(seg(tS, .45, .9)), gotMean = i => st.sq >= 4 || i < c0 || (i === c0 && t0 > .72);
      let o = DEFS + C.cap(x0, y0, 3, 4, s, "feature volume", B[2]) + slabs(x0, y0, s, live0 ? c0 : ch, (k, i, j) => String(V[k][j][i])), fly = "";
      /* squeeze */
      o += arrow(x0 + 3 * s + 4 * dx + 12, zx - 12, CY) + small((x0 + 3 * s + 4 * dx + zx) / 2, CY + 22, "squeeze", 12.5, INK, mid + ";font-weight:650")
        + col(zx, zy, MEAN, i => FC[i][0], 0, "channel means", INK, gotMean, st.sq > 0 ? 1 : .45);
      if (live0) { o += mono(x0 + 1.5 * s + 2 * dx, y0 + 2 * s + 34, "(" + V[c0].flat().join("+") + ") ÷ 6 = " + MEAN[c0], 13, FC[c0][1], mid + ";font-weight:700") + `<rect x="${zx}" y="${zy + c0 * CS}" width="${CS}" height="${CS}" fill="none" stroke="${FC[c0][1]}" stroke-width="2.6"/>`;
        for (let w = 0; w < 6; w++) { const i = w % 3, j = Math.floor(w / 3), u = ease(seg(t0, .1 + w * .03, .55 + w * .03)); if (u > 0 && u < 1) fly += cell(lerp(x0 + c0 * dx + i * s, zx + 3, u), lerp(y0 + c0 * dy + j * s, zy + c0 * CS + 3, u), lerp(s, CS - 6, u), String(V[c0][j][i]), FC[c0][0], 13); } }
      /* the two small layers */
      o += fan(zx + CS, zy, hx, hy, W1, st.e1) + col(hx, hy, Hh, () => "#eef1f6", 0, "narrow layer", INK, j => st.e1 > .6 + j * .12, st.e1 > 0 ? 1 : .45) + gop(st.e1 > 0 ? 1 : .45, small(hx + CS / 2, hy + 2 * CS + 17, "after ReLU", 12, MUTED, mid));
      o += fan(hx + CS, hy, sx, zy, W2, st.e2) + col(sx, zy, SG, i => mix("#ffffff", FC[i][0], .15 + .85 * SG[i]), 1, "a factor per channel", G2, j => st.e2 > .55 + j * .09, st.e2 > 0 ? 1 : .45) + gop(st.e2 > 0 ? 1 : .45, small(sx + CS / 2, zy + 4 * CS + 17, "after a sigmoid", 12, MUTED, mid));
      /* excite: the same volume again, every slab times its factor */
      o += arrow(sx + CS + 8, ox - 12, CY) + small((sx + CS + ox) / 2, CY + 22, "scale", 12.5, INK, mid + ";font-weight:650") + gop(st.eV > 0 ? 1 : .45, C.cap(ox, y0, 3, 4, s, "every channel times its factor", G2));
      if (st.eV < 1) o += gop(1 - st.eV, ghostVol(ox));
      if (st.eV > 0) o += gop(st.eV, slabs(ox, y0, s, ch, (k, i, j) => scaled(k) > 0 ? (V[k][j][i] * lerp(1, SG[k], scaled(k))).toFixed(1) : String(V[k][j][i]), k => lerp(1, SG[k], scaled(k))));
      if (liveS) { const u = ease(seg(tS, .02, .42)), tx = ox + cS * dx + 1.5 * s + dx / 2, ty = y0 + cS * dy + dy / 2, X = lerp(sx + CS / 2, tx, u), Y = lerp(zy + cS * CS + CS / 2, ty, u);
        o += `<rect x="${sx}" y="${zy + cS * CS}" width="${CS}" height="${CS}" fill="none" stroke="${FC[cS][1]}" stroke-width="2.6"/>`;
        fly += gop(1 - seg(tS, .5, .62), `<rect x="${f1(X - 25)}" y="${f1(Y - 12)}" width="50" height="24" rx="12" fill="#fff" stroke="${FC[cS][1]}" stroke-width="1.6"/>` + mono(f1(X), f1(Y + 4.6), "× " + SG[cS].toFixed(1), 12.5, FC[cS][1], mid + ";font-weight:700")); }
      if (scaled(ch) >= 1) o += mono(ox + 1.5 * s + 2 * dx, y0 + 2 * s + 34, V[ch][0][0] + " × " + SG[ch].toFixed(1) + " = " + (Math.round(V[ch][0][0] * SG[ch] * 10) / 10).toFixed(1), 14, FC[ch][1], mid + ";font-weight:700");
      return o + fly; };
    shell(root, "se1", K.card("se1", 30, 66, 940, 380) + head(54, 98, "Which channels matter for this image?") + chips("ch", [["0", "channel 1"], ["1", "2"], ["2", "3"], ["3", "4"]], 946, 80, 12) + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[6], [3, 4], [7], [8], [8]], dur: [5600, 2800, 2800, 5800, 2200], rest: "A convolution treats all its output channels alike. This small add-on lets the image decide.",
      say: ["Squeeze: every channel is pooled to its mean. Four numbers describe the whole volume.", "Two small layers read those four numbers; the first is narrow on purpose.", "A sigmoid turns the result into one factor between 0 and 1 for every channel.",
            "Excite: each factor goes to its own channel and multiplies every cube of it.", "Useful channels pass almost unchanged; the others are turned down, for this image only."],
      onReset: () => { ch = 0; user = false; prev = -2; if (mC) mC("0"); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; ch = 0; if (mC) mC("0"); }
        const pr = m => user || k > m ? 1 : k === m ? a.p(m) : 0;
        root.querySelector(".h-p").innerHTML = fig({sq: 4 * pr(0), e1: seg(pr(1), .05, .9), e2: seg(pr(2), .05, .9), eV: seg(pr(3), 0, .1), sc: 4 * seg(pr(3), .1, 1)}); }});
    mC = wireChips(root, "ch", v => { ch = +v; if (prev < 0) user = true; api.paint(); }); mC("0");
    api.paint();
  })();
}
