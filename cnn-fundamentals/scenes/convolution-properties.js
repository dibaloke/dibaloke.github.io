import { getKits } from "./kit.js";

/* CN:P why convolutions suit images: four properties, each on a toy that can be checked.
   pr1 locality: a 16 x 16 toy image, every pair of pixels d apart as a dot, and the correlation at each distance (computed from the image shown).
   pr2 equivariance: shift then convolve against convolve then shift, cell by cell; where it stops: at the border, and with stride 2.
   pr3 invariance: a detector's response, max-pooled 2 x 2 and pooled over everything, for every shift.
   pr4 inductive bias: the weight matrix of a layer on 5 x 5 pixels: free, with locality (zeros), with sharing (ties). */
export function initialize(slide) {
  const { P, C } = getKits(slide);
  const {K, TONE, ease, f1, sans, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, chips, wireChips, slider, wireSlider, gop} = P;
  const {block, COL, DEFS, DX, DY, LINE, FC, G2, EMPTY, nm} = C, B = TONE.b, KT = "#3fb65c", AR = "#7a8799", RED = "#c2352b";
  const tipD = (x, y, c = AR) => `<path d="M${f1(x)} ${f1(y)}l-4.6 -9h9.2Z" fill="${c}"/>`;
  const pace = v => .65 * v + .35 * ease(v), live = v => v > 0 && v < 1;

  /* ---------- locality ---------- */
  (() => {
    const root = host("cn-why", "pr1");
    if (!root) return;
    const HEX = "1b243546403526231c2e304d3e362019254b596a72603e312431566f79602d2b3a5f8ca3ae8b5d37314a81aba37c461e3f67afcbd1b26e513e5280a1a07247303f6ea3cdd7ad8a57595d697e7a66331d375389b1b59b8b755f6269616856442a264a6275848b898b93837365667d6e3b212936535d81a2bac3b1957d7b9d935a17282c3d6182b4d7decbb37e768b7350241d31415681acd6e3d0ae927b71703d253f5355738191b3b9b89e949a908351294e74968e75738b878a8ea7c0c8a06d3a6690b3a687605860667a99c5d9bd8a3c669da79e6e46423c3e6386afbd9f7b324d788c6d5b3b2f332a3f597d896a551d2f494e45371f1a1c2a223f4f4e4e37";
    const N = 16, V = (i, j) => parseInt(HEX.substr((j * N + i) * 2, 2), 16) / 255, c = 14, IX = 56, IY = 162, SX = 356, SY = 174, SS = 200, GX = 656, GY = 174, GW = 264, GH = 200;
    const pairs = d => { const a = [], b = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (i + d < N) { a.push(V(i, j)); b.push(V(i + d, j)); } if (j + d < N) { a.push(V(i, j)); b.push(V(i, j + d)); } } return [a, b]; };
    const corr = d => { const [a, b] = pairs(d), n = a.length, ma = a.reduce((s, v) => s + v, 0) / n, mb = b.reduce((s, v) => s + v, 0) / n; let sab = 0, sa = 0, sb = 0;
      for (let q = 0; q < n; q++) { sab += (a[q] - ma) * (b[q] - mb); sa += (a[q] - ma) ** 2; sb += (b[q] - mb) ** 2; } return sab / Math.sqrt(sa * sb); };
    const CR = [1]; for (let d = 1; d <= 8; d++) CR[d] = corr(d);
    let img = ""; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) img += `<rect x="${IX + i * c}" y="${IY + j * c}" width="${c}" height="${c}" fill="${mix("#f4f7fb", "#1f3a68", V(i, j))}" data-px="${j * N + i}" style="cursor:pointer"/>`;
    img += `<rect x="${IX}" y="${IY}" width="${N * c}" height="${N * c}" fill="none" stroke="${LINE}" stroke-width="1"/>`;
    const gx = d => GX + d / 8 * GW, gy = v => GY + GH * (1 - (v + .1) / 1.1);
    let dU = 1, sel = 7 * N + 6, user = false, prev = -2, sl = null;
    /* st: e0, d (the distance shown), nD 0..1 (how many of the dots are in), dM (the curve is drawn up to this distance), kern 0..1 (the kernel's reach) */
    const fig = st => { const d = st.d, si = sel % N, sj = Math.floor(sel / N), [a, b] = pairs(d), nd = Math.floor(st.nD * a.length); let o = "";
      /* the image, one pixel and its partners d away */
      let ov = `<rect x="${IX + si * c - 1}" y="${IY + sj * c - 1}" width="${c + 2}" height="${c + 2}" fill="none" stroke="${RED}" stroke-width="2.4" pointer-events="none"/>`;
      [[d, 0], [-d, 0], [0, d], [0, -d]].forEach(([u, v]) => { const i = si + u, j = sj + v; if (i >= 0 && i < N && j >= 0 && j < N) ov += `<rect x="${IX + i * c - 1}" y="${IY + j * c - 1}" width="${c + 2}" height="${c + 2}" fill="none" stroke="#f0a24e" stroke-width="2.4" pointer-events="none"/>`; });
      if (st.kern > 0) { const a0 = Math.max(0, si - 1), b0 = Math.max(0, sj - 1), a1 = Math.min(N, si + 2), b1 = Math.min(N, sj + 2);
        ov += gop(st.kern, `<rect x="${IX + a0 * c - 3}" y="${IY + b0 * c - 3}" width="${(a1 - a0) * c + 6}" height="${(b1 - b0) * c + 6}" fill="${KT}" fill-opacity=".18" stroke="${G2}" stroke-width="2.4" pointer-events="none"/>`); }
      o += gop(st.e0, small(IX + N * c / 2, IY - 9, "a toy image, $16 \\times 16$ pixels", 12.5, B[2], mid + ";font-weight:650") + img + ov);
      /* every pair of pixels d apart, as a dot */
      let dots = ""; for (let q = 0; q < nd; q++) dots += `<circle cx="${f1(SX + a[q] * SS)}" cy="${f1(SY + SS - b[q] * SS)}" r="2.3"/>`;
      o += gop(st.e0, small(SX + SS / 2, SY - 9, "every pair of pixels " + d + " apart", 12.5, INK, mid + ";font-weight:650") + `<rect x="${SX}" y="${SY}" width="${SS}" height="${SS}" fill="#fbfcfe" stroke="${LINE}"/><path d="M${SX} ${SY + SS}L${SX + SS} ${SY}" stroke="#c3cedd" stroke-dasharray="4 4"/>`
        + `<g fill="${B[3]}" fill-opacity=".45">${dots}</g>` + small(SX + SS / 2, SY + SS + 20, "one pixel", 12, MUTED, mid) + small(SX - 8, SY + 12, "the other", 12, MUTED, end)
        + (st.nD >= 1 ? mono(SX + SS - 10, SY + SS - 12, "correlation " + CR[d].toFixed(2), 13.5, INK, end + ";font-weight:700") : ""));
      /* the correlation at each distance */
      let ax = `<path d="M${GX} ${GY}V${f1(gy(-.1))}M${GX} ${f1(gy(0))}H${GX + GW}" stroke="${LINE}" fill="none"/><path d="M${GX} ${f1(gy(1))}H${GX + GW}" stroke="#d8dfe9" stroke-dasharray="3 4"/>` + mono(GX - 8, gy(1) + 4, "1", 12, MUTED, end) + mono(GX - 8, gy(0) + 4, "0", 12, MUTED, end);
      for (let q = 1; q <= 8; q++) ax += `<path d="M${f1(gx(q))} ${f1(gy(0))}v5" stroke="${LINE}"/>` + mono(gx(q), gy(-.1) + 16, String(q), 12, q === d ? INK : MUTED, mid + (q === d ? ";font-weight:700" : ""));
      let crv = "", pts = ""; const dm = Math.max(0, Math.min(8, st.dM)), df = Math.floor(dm);
      if (dm >= 1) { crv = `M${f1(gx(1))} ${f1(gy(CR[1]))}`; for (let q = 2; q <= df; q++) crv += `L${f1(gx(q))} ${f1(gy(CR[q]))}`; if (df < 8 && dm > df) crv += `L${f1(gx(dm))} ${f1(gy(lerp(CR[df], CR[df + 1], dm - df)))}`;
        for (let q = 1; q <= df; q++) pts += `<circle cx="${f1(gx(q))}" cy="${f1(gy(CR[q]))}" r="${q === d ? 5.5 : 3.6}" fill="${q === d ? RED : B[3]}"/>`; }
      const kb = st.kern > 0 ? gop(st.kern, `<rect x="${f1(gx(.5))}" y="${GY}" width="${f1(gx(1.5) - gx(.5))}" height="${f1(gy(-.1) - GY)}" fill="${KT}" fill-opacity=".2"/>` + small(gx(1.5) + 7, GY + 14, "what a $3 \\times 3$ kernel reads", 12, G2, "font-weight:650")) : "";
      o += gop(st.e0, small(GX + GW / 2, GY - 9, "correlation at each distance", 12.5, INK, mid + ";font-weight:650") + kb + ax + (crv ? `<path d="${crv}" fill="none" stroke="${B[3]}" stroke-width="2"/>` : "") + pts
        + (df >= d && dm >= 1 ? mono(gx(d) + (d > 6 ? -8 : 9), gy(CR[d]) - 9, CR[d].toFixed(2), 13, RED, (d > 6 ? end : "") + ";font-weight:700") : "") + small(GX + GW / 2, gy(-.1) + 36, "pixels apart", 12, MUTED, mid));
      return o; };
    shell(root, "pr1", K.card("pr1", 30, 66, 940, 380) + head(54, 98, "How much one pixel says about another") + slider("pr1-d", 590, 70, 356, "Apart", 54, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[0], [0, 1, 2, 3, 4, 5], [6], [7], [8]], dur: [2800, 4400, 6800, 3800, 2800], rest: "Why may a unit look at a few pixels only? Ask how much one pixel says about another.",
      say: ["A toy image. Take any pixel: its value tells a lot about the pixels right beside it.", "All pairs of pixels one apart, as dots. They hug the diagonal: correlation 0.84.", "Further apart the cloud spreads. Four pixels away, one pixel says nothing about the other.",
            "So a small kernel reads the pixels that matter most. Wider relations are left to depth.", "Locality: an assumption about images, built into the layer. Few weights, where they pay."],
      onReset: () => { dU = 1; user = false; prev = -2; if (sl) sl.set(1, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; }
        const p = k >= 0 ? a.p(k) : 0;
        const st = user ? {e0: 1, d: dU, nD: 1, dM: 8, kern: 1} : k < 1 ? {e0: k === 0 ? lerp(.5, 1, ease(seg(p, .05, .5))) : .5, d: 1, nD: 0, dM: 0, kern: 0}
          : k === 1 ? {e0: 1, d: 1, nD: p >= 1 ? 1 : seg(p, .04, .86) * .999, dM: p > .9 ? 1 : 0, kern: 0} : k === 2 ? {e0: 1, d: p >= 1 ? 8 : 1 + Math.floor(seg(p, .02, .98) * 7.999), nD: 1, dM: p >= 1 ? 8 : 1 + 7 * seg(p, .02, .98), kern: 0}
          : {e0: 1, d: 1, nD: 1, dM: 8, kern: k === 3 ? seg(p, .1, .6) : 1};
        if (!user && sl) sl.set(st.d, true);
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: "Pixels " + dU + " apart: correlation " + CR[dU].toFixed(2) + (dU <= 1 ? ". They nearly repeat each other." : dU <= 3 ? ". Related, but less." : ". Next to nothing."), code: [0, 1, 2, 3, 4, 5]} : null; }});
    root.addEventListener("click", ev => { const t = ev.target.closest && ev.target.closest("[data-px]"); if (!t || !root.contains(t)) return; sel = +t.dataset.px; if (!user) dU = 1; user = true; if (sl) sl.set(dU, true); api.paint(); });
    sl = wireSlider(root, "pr1-d", {min: 1, max: 8, value: 1, step: 1, fmt: v => Math.round(v) + (Math.round(v) === 1 ? " pixel" : " pixels"), onInput: v => { dU = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();

  /* the toy of the next two steps: a 4 x 8 grid, a pattern of five ones starting one cube from the left, and a kernel that matches it (+1 on the pattern, -1 off it) */
  const PT = [[1, 0, 0], [1, 0, 0], [1, 1, 1]], KW = PT.map(r => r.map(v => v ? 1 : -1)), GR = 4, GC = 8;
  const inp = t => { const x = Array.from({length: GR}, () => Array(GC).fill(0)); for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) { const q = 1 + a + t; if (PT[b][a] && q >= 0 && q < GC) x[b][q] = 1; } return x; };
  const conv = (x, st = 1) => { const at = (j, i) => j >= 0 && j < GR && i >= 0 && i < GC ? x[j][i] : 0, o = [];
    for (let j = 0; j < GR; j += st) { const r = []; for (let i = 0; i < GC; i += st) { let t = 0; for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) t += KW[b][a] * at(j + b - 1, i + a - 1); r.push(t); } o.push(r); } return o; };
  const shiftM = (m, d) => m.map(r => r.map((_, i) => i - d >= 0 && i - d < r.length ? r[i - d] : 0)), diffN = (a, b) => { let n = 0; a.forEach((r, j) => r.forEach((v, i) => { if (v !== b[j][i]) n++; })); return n; };
  const inCol = v => v ? "#9dbbe6" : "#f6f8fb", outCol = v => v > 0 ? mix("#ffffff", "#f0a24e", .18 + .82 * Math.min(1, v / 5)) : v < 0 ? mix("#ffffff", "#7fa8dc", .18 + .82 * Math.min(1, -v / 3)) : "#ffffff";
  /* a grid of cubes: m the values, cell the cube size, kind "in" or "out", nF how many are written (in reading order), ring: a cell to mark */
  const grid = (x, y, m, cell, kind, nF, fs) => block(x, y, m[0].length, m.length, 1, cell, (i, j) => { const q = j * m[0].length + i; return q < nF ? (kind === "in" ? inCol(m[j][i]) : outCol(m[j][i])) : EMPTY; },
    {num: (i, j) => { const q = j * m[0].length + i, v = m[j][i]; return q >= nF ? "" : kind === "in" ? (v ? "1" : "") : nm(v); }, ink: (i, j) => m[j][i] === 0 ? "#9aa5b5" : "#1f2937", fs: fs || 12.5, sw: .7, dz: .25});
  const win = (x, y, cell, i0, j0, w, h, col = G2) => { const a = Math.max(0, i0), b = Math.max(0, j0), a1 = Math.min(GC, i0 + w), b1 = Math.min(GR, j0 + h);
    return `<rect x="${x + a * cell}" y="${y + b * cell}" width="${(a1 - a) * cell}" height="${(b1 - b) * cell}" fill="${KT}" fill-opacity=".25" stroke="${col}" stroke-width="2.4"/>`; };

  /* ---------- equivariance ---------- */
  (() => {
    const root = host("cn-why", "pr2");
    if (!root) return;
    const c = 26, kc = 30, XA = 150, XK = 396, XR = 524, Y1 = 138, Y2 = 320, GWd = GC * c, GHt = GR * c, VX = 852;
    let tU = 2, sU = 1, user = false, prev = -2, mM = null, sl = null;
    /* st: e0, t (the shift of the lower row), stride, n1, n2 (cells written of the two responses), in2 (the lower input is there), eB 0..1 (the upper response, shifted, on its way down), ok (the verdict is shown) */
    const fig = st => { const s = st.stride, x0 = inp(0), xt = inp(st.t), r0 = conv(x0, s), rA = conv(xt, s), nc = s === 1 ? GC : GC / 2, nr = s === 1 ? GR : GR / 2, tot = nc * nr, rc = c * s, yc1 = Y1 + GHt / 2, yc2 = Y2 + GHt / 2;
      let dB = st.t, fits = true; if (s === 2) { if (st.t % 2 === 0) dB = st.t / 2; else { let best = 99; for (let d = 0; d <= 4; d++) { const n = diffN(rA, shiftM(r0, d)); if (n < best) { best = n; dB = d; } } fits = false; } }
      const rB = shiftM(r0, dB), nd = diffN(rA, rB), p1 = Math.min(tot - 1, Math.floor(st.n1)), p2 = Math.min(tot - 1, Math.floor(st.n2)); let o = DEFS;
      /* the wires */
      o += gop(st.e0, C.arrow(XA + GWd + 8, XK - 6, yc1) + C.arrow(XK + 3 * kc + 8, XR - 6, yc1) + C.arrow(XA + GWd + 8, XR - 6, yc2) + small((XA + GWd + XR) / 2, yc2 - 9, "the same kernel", 12, INK, mid + ";font-weight:650")
        + `<path d="M${XA + GWd / 2} ${Y1 + GHt + 8}V${Y2 - 28}" stroke="${AR}" stroke-width="1.5"/>` + tipD(XA + GWd / 2, Y2 - 20) + small(XA + GWd / 2 + 9, (Y1 + GHt + Y2) / 2 - 2, "shift by " + st.t, 12, INK, "font-weight:650")
        + `<path d="M${XR + GWd / 2} ${Y1 + GHt + 8}V${Y2 - 28}" stroke="${AR}" stroke-width="1.5" stroke-dasharray="5 4"/>` + tipD(XR + GWd / 2, Y2 - 20) + small(XR + GWd / 2 + 9, (Y1 + GHt + Y2) / 2 - 2, fits ? "shift by " + dB : "no shift fits", 12, fits ? INK : RED, "font-weight:650")
        + small(56, yc1 + 4, "as it lies", 12.5, MUTED, "font-weight:650") + small(56, yc2 + 4, "shifted", 12.5, MUTED, "font-weight:650"));
      /* upper row: input, kernel, response */
      o += gop(st.e0, C.cap(XA, Y1, GC, .25, c, "the input: a pattern of ones", B[2]) + grid(XA, Y1, x0, c, "in", 99) + (live(st.n1 / tot) ? win(XA, Y1, c, (p1 % nc) * s - 1, Math.floor(p1 / nc) * s - 1, 3, 3) : "")
        + C.cap(XK, yc1 - 1.5 * kc, 3, .25, kc, "the kernel", G2) + block(XK, yc1 - 1.5 * kc, 3, 3, 1, kc, () => COL.ker, {dots: () => true, num: (a, b) => nm(KW[b][a]), fs: 13, sw: .7, dz: .25})
        + C.cap(XR, Y1, GC, .25, c, "the response", FC[1][1]) + grid(XR, Y1, r0, rc, "out", st.n1, s === 2 ? 14 : 12.5));
      /* lower row: the shifted input, and its response; cells where the shifted upper response would differ are framed */
      o += gop(st.e0 * (st.in2 ? 1 : .45), grid(XA, Y2, xt, c, "in", st.in2 ? 99 : 0) + (live(st.n2 / tot) ? win(XA, Y2, c, (p2 % nc) * s - 1, Math.floor(p2 / nc) * s - 1, 3, 3) : "") + grid(XR, Y2, rA, rc, "out", st.n2, s === 2 ? 14 : 12.5));
      if (live(st.eB)) o += gop(.9, grid(XR, lerp(Y1, Y2, st.eB), rB, rc, "out", 99, s === 2 ? 14 : 12.5)) + `<rect x="${XR - 1}" y="${f1(lerp(Y1, Y2, st.eB) - 1)}" width="${GWd + 2}" height="${GHt + 2}" fill="none" stroke="#1f2937" stroke-width="2.2"/>`;
      if (st.ok) { let fr = ""; rA.forEach((r, j) => r.forEach((v, i) => { if (v !== rB[j][i]) fr += `<rect x="${XR + i * rc + 1.5}" y="${Y2 + j * rc + 1.5}" width="${rc - 3}" height="${rc - 3}" fill="none" stroke="${RED}" stroke-width="2.4"/>`; }));
        const good = nd === 0 && fits;
        o += fr + small(VX, yc2 - 8, s === 1 ? (good ? "both ways give" : "at the border") : fits ? "shifted by " + dB + (dB === 1 ? " cube:" : " cubes:") : "the best shift still", 13, good ? G2 : RED, mid + ";font-weight:700")
          + small(VX, yc2 + 12, good ? "the same " + tot + " cubes" : nd + (nd === 1 ? " cube differs" : " cubes differ"), 13, good ? G2 : RED, mid + ";font-weight:700"); }
      return o; };
    shell(root, "pr2", K.card("pr2", 30, 66, 940, 380) + head(54, 98, "Shift first, or convolve first") + chips("st", [["1", "stride 1"], ["2", "stride 2"]], 566, 80, 12) + slider("pr2-t", 590, 70, 356, "Shift", 50, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 2, code: [[0, 1], [3], [0, 1], [2], [2, 3, 4], [5], [6, 7, 8, 9]], dur: [2600, 4800, 3400, 4800, 4200, 5200, 5600], rest: "Move the object in the image. What happens to the feature map?",
      say: ["A pattern of ones, and a kernel that matches it. First the response as the pattern lies.", "The response peaks where the kernel sits exactly on the pattern: 5.", "Now the pattern is shifted two cubes to the right.", "The same kernel on the shifted input: the same numbers, two cubes further right.",
            "Shift then convolve, or convolve then shift: the same map. That is equivariance.", "It holds while the pattern stays inside. At the border, part of it is cut off.", "With stride 2, a shift by one pixel is no shift of the output. Only even shifts carry over."],
      onReset: () => { tU = 2; sU = 1; user = false; prev = -2; if (mM) mM("1"); if (sl) sl.set(2, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; sU = k === 6 ? 2 : 1; if (mM) mM(String(sU)); }
        const p = k >= 0 ? a.p(k) : 0, sc = (q, n) => p >= 1 ? n : n * seg(p, .04, .96) * .9999; let st;
        if (user) st = {e0: 1, t: tU, stride: sU, n1: 99, n2: 99, in2: true, eB: 0, ok: true};
        else if (k < 1) st = {e0: k === 0 ? lerp(.5, 1, ease(seg(p, .05, .5))) : .5, t: 2, stride: 1, n1: 0, n2: 0, in2: false, eB: 0, ok: false};
        else if (k === 1) st = {e0: 1, t: 2, stride: 1, n1: sc(0, 32), n2: 0, in2: false, eB: 0, ok: false};
        else if (k === 2) st = {e0: 1, t: p < .35 ? 0 : p < .68 ? 1 : 2, stride: 1, n1: 99, n2: 0, in2: true, eB: 0, ok: false};
        else if (k === 3) st = {e0: 1, t: 2, stride: 1, n1: 99, n2: sc(0, 32), in2: true, eB: 0, ok: false};
        else if (k === 4) st = {e0: 1, t: 2, stride: 1, n1: 99, n2: 99, in2: true, eB: p >= .8 ? 0 : pace(seg(p, .05, .8)), ok: p >= .8};
        else if (k === 5) st = {e0: 1, t: p >= 1 ? 6 : 2 + Math.floor(seg(p, .08, .96) * 4.999), stride: 1, n1: 99, n2: 99, in2: true, eB: 0, ok: true};
        else st = {e0: 1, t: p < .55 ? 1 : 2, stride: 2, n1: 99, n2: 99, in2: true, eB: 0, ok: true};
        if (!user && sl) sl.set(st.t, true);
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: sU === 1 ? (tU <= 4 ? "Stride 1: shifted by " + tU + ", the response is the same map, " + tU + " further on." : "The pattern has met the border: part of the response is cut off.") : tU % 2 ? "Stride 2, shift " + tU + ": no shift of the output matches." : "Stride 2, shift " + tU + ": the output moves by " + tU / 2 + ".", code: sU === 1 ? [2, 3, 4] : [6, 7, 8, 9]} : null; }});
    mM = wireChips(root, "st", v => { sU = +v; user = true; api.paint(); }); mM("1");
    sl = wireSlider(root, "pr2-t", {min: 0, max: 6, value: 2, step: 1, fmt: v => Math.round(v) + (Math.round(v) === 1 ? " cube" : " cubes"), onInput: v => { tU = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- invariance ---------- */
  (() => {
    const root = host("cn-why", "pr3");
    if (!root) return;
    const c = 26, pc = 52, XA = 56, XR = 344, XP = 632, XG = 884, Y1 = 150, yc = Y1 + GR * c / 2, HX = 196, HP = 106, hc = 22, HY = 330;
    const det = t => conv(inp(t)).map(r => r.map(v => Math.max(0, v - 2))), pool = m => [0, 1].map(j => [0, 1, 2, 3].map(i => Math.max(m[2 * j][2 * i], m[2 * j][2 * i + 1], m[2 * j + 1][2 * i], m[2 * j + 1][2 * i + 1]))), gmax = m => Math.max(...m.map(r => Math.max(...r)));
    const same = (a, b) => a.every((r, j) => r.every((v, i) => v === b[j][i]));
    let tU = 0, user = false, prev = -2, sl = null;
    /* st: e0, t, nR (cells of the response written), nP (cells of the pooled map written), eG (the global maximum is there), seen (the shifts shown in the strip, -1: none) */
    const fig = st => { const x = inp(st.t), r = det(st.t), pm = pool(r), g = gmax(r), pP = Math.min(7, Math.floor(st.nP)); let o = DEFS;
      o += gop(st.e0, C.arrow(XA + GC * c + 8, XR - 6, yc) + small((XA + GC * c + XR) / 2, yc - 9, "the kernel", 12, INK, mid + ";font-weight:650") + small((XA + GC * c + XR) / 2, yc + 19, "− 2, ReLU", 12, INK, mid + ";font-weight:650")
        + C.arrow(XR + GC * c + 8, XP - 6, yc) + small((XR + GC * c + XP) / 2, yc - 9, "largest of", 12, INK, mid + ";font-weight:650") + small((XR + GC * c + XP) / 2, yc + 19, "each $2 \\times 2$", 12, INK, mid + ";font-weight:650") + C.arrow(XP + 4 * pc + 8, XG - 6, yc));
      o += gop(st.e0, C.cap(XA, Y1, GC, .25, c, "the input, shifted by " + st.t, B[2]) + grid(XA, Y1, x, c, "in", 99) + C.cap(XR, Y1, GC, .25, c, "a detector's response", FC[1][1]) + grid(XR, Y1, r, c, "out", st.nR)
        + (live(st.nP / 8) ? `<rect x="${XR + (pP % 4) * 2 * c}" y="${Y1 + Math.floor(pP / 4) * 2 * c}" width="${2 * c}" height="${2 * c}" fill="${KT}" fill-opacity=".25" stroke="${G2}" stroke-width="2.4"/>` : "")
        + C.cap(XP, Y1, 4, .25, pc, "pooled, $2 \\times 2$", G2) + grid(XP, Y1, pm, pc, "out", st.nP, 14)
        + C.cap(XG, yc - pc / 2, 1, .25, pc, "the largest", G2) + grid(XG, yc - pc / 2, [[g]], pc, "out", st.eG ? 1 : 0, 14));
      /* the strip: for every shift so far, the pooled map and the largest value, and whether each is what it was one shift before */
      let h = small(56, HY + hc + 4, "pooled map", 12.5, MUTED, "font-weight:650") + small(56, HY + 2 * hc + 34, "the largest", 12.5, MUTED, "font-weight:650");
      for (let q = 0; q <= 6; q++) { const X = HX + q * HP, on = q <= st.seen, pq = pool(det(q)), gq = gmax(det(q)), cur = on && q === st.t;
        h += gop(on ? 1 : .32, small(X + 2 * hc, HY - 9, "shift " + q, 12, cur ? INK : MUTED, mid + (cur ? ";font-weight:700" : "")) + grid(X, HY, pq, hc, "out", on ? 8 : 0, 12) + grid(X + 1.5 * hc, HY + 2 * hc + 18, [[gq]], hc, "out", on ? 1 : 0, 12))
          + (cur ? `<rect x="${X - 3}" y="${HY - 3}" width="${4 * hc + 6}" height="${2 * hc + 6}" fill="none" stroke="#1f2937" stroke-width="2"/>` : "");
        if (q > 0 && on) { const e1 = same(pq, pool(det(q - 1))), e2 = gq === gmax(det(q - 1)); h += sans(X - 9, HY + hc + 6, e1 ? "=" : "≠", 16, e1 ? G2 : RED, mid + ";font-weight:700") + sans(X - 9, HY + 2 * hc + 35, e2 ? "=" : "≠", 16, e2 ? G2 : RED, mid + ";font-weight:700"); } }
      return o + gop(st.e0, h); };
    shell(root, "pr3", K.card("pr3", 30, 66, 940, 380) + head(54, 98, "What stays the same when the input moves") + slider("pr3-t", 590, 70, 356, "Shift", 50, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 3, code: [[0], [1, 2], [3, 4], [4, 5], [5], [6]], dur: [4400, 4800, 3600, 6400, 4600, 3000], rest: "Equivariance moves the response along with the object. A label should not move at all.",
      say: ["The detector of before, with a threshold: it fires at one place, where the pattern is.", "Max-pooling keeps the largest of each 2 × 2 window. Pooling everything keeps one number.", "Shift by one cube: the peak stays in its window. The pooled map has not changed.",
            "Further on, the peak enters the next window: the pooled map changes. The largest value stays.", "Until the pattern leaves the image: invariance, too, holds only inside the border.", "Local pooling forgives small shifts, some of the time. Pooling everything forgets the place."],
      onReset: () => { tU = 0; user = false; prev = -2; if (sl) sl.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; }
        const p = k >= 0 ? a.p(k) : 0; let st;
        if (user) st = {e0: 1, t: tU, nR: 99, nP: 99, eG: true, seen: 6};
        else if (k < 0) st = {e0: .5, t: 0, nR: 0, nP: 0, eG: false, seen: -1};
        else if (k === 0) st = {e0: 1, t: 0, nR: p >= 1 ? 99 : 32 * seg(p, .08, .96) * .9999, nP: 0, eG: false, seen: -1};
        else if (k === 1) st = {e0: 1, t: 0, nR: 99, nP: p >= .72 ? 99 : 8 * seg(p, .04, .72) * .9999, eG: p > .8, seen: p > .9 ? 0 : -1};
        else if (k === 2) st = {e0: 1, t: p < .3 ? 0 : 1, nR: 99, nP: 99, eG: true, seen: p < .55 ? 0 : 1};
        else if (k === 3) { const t = p >= 1 ? 4 : 2 + Math.floor(seg(p, .04, .98) * 2.999); st = {e0: 1, t, nR: 99, nP: 99, eG: true, seen: t}; }
        else if (k === 4) { const t = p < .5 ? 5 : 6; st = {e0: 1, t, nR: 99, nP: 99, eG: true, seen: t}; }
        else st = {e0: 1, t: 6, nR: 99, nP: 99, eG: true, seen: 6};
        if (!user && sl) sl.set(st.t, true);
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: tU <= 4 ? "Shift " + tU + ": the pooled map " + (tU > 0 && same(pool(det(tU)), pool(det(tU - 1))) ? "is what it was one shift before" : tU === 0 ? "holds the peak in one window" : "has changed") + "; the largest value is still 3." : "Shift " + tU + ": the pattern is leaving the image, and the largest value drops.", code: [1, 2, 3, 4, 5]} : null; }});
    sl = wireSlider(root, "pr3-t", {min: 0, max: 6, value: 0, step: 1, fmt: v => Math.round(v) + (Math.round(v) === 1 ? " cube" : " cubes"), onInput: v => { tU = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- inductive bias: the weight matrix of a layer from 5 x 5 pixels to 5 x 5 units ---------- */
  (() => {
    const root = host("cn-why", "pr4");
    if (!root) return;
    const n = 5, M = n * n, mc = 10, MX = 56, MY = 156, pc = 34, PX = 396, PY = 196, KX = 668, KY = 150, BX = 668, BW = 252, BY = [322, 358, 394], CNT = [625, 169, 9], BL = ["fully connected: 625 weights", "with locality: 169", "with sharing as well: 9"];
    const near = (i, j) => Math.abs(Math.floor(j / n) - Math.floor(i / n)) <= 1 && Math.abs(j % n - i % n) <= 1, kq = (i, j) => (Math.floor(j / n) - Math.floor(i / n) + 1) * 3 + (j % n - i % n + 1);
    const own = (i, j) => `hsl(${(i * 47 + j * 101 + i * j * 13) % 360}, 58%, 72%)`, KC = q => `hsl(${q * 40}, 64%, 64%)`, OFF = "#f1f4f8";
    let mode = "conv", unit = 12, user = false, prev = -2, mM = null, sl = null;
    /* st: e0, nF (rows of the matrix drawn), eL 0..1 (locality sweeps down the rows: far weights go to zero), eS 0..1 (sharing sweeps down: the rows take the kernel's nine colours), unit (the marked row) */
    const fig = st => { const u = st.unit, md = st.eS >= 1 ? 2 : st.eL >= 1 ? 1 : 0; let o = "", mat = "";
      for (let i = 0; i < Math.min(M, Math.ceil(st.nF)); i++) for (let j = 0; j < M; j++) { const rl = st.eL * (M + 4) - i, off = !near(i, j) && rl >= 1;
        mat += `<rect x="${MX + j * mc}" y="${MY + i * mc}" width="${mc}" height="${mc}" fill="${off ? OFF : !near(i, j) ? own(i, j) : st.eS * (M + 4) - i > 0 ? KC(kq(i, j)) : own(i, j)}"${!near(i, j) && rl > 0 && rl < 1 ? ` fill-opacity="${f1(1 - rl)}"` : ""} data-u="${i}" style="cursor:pointer"/>`; }
      o += gop(st.e0, small(MX + M * mc / 2, MY - 9, "25 units × 25 pixels: one weight each", 12.5, INK, mid + ";font-weight:650") + `<rect x="${MX}" y="${MY}" width="${M * mc}" height="${M * mc}" fill="${OFF}" stroke="${LINE}"/>` + mat
        + `<rect x="${MX - 2}" y="${MY + u * mc - 1}" width="${M * mc + 4}" height="${mc + 2}" fill="none" stroke="#1f2937" stroke-width="2" pointer-events="none"/>` + C.arrow(MX + M * mc + 10, PX - 8, PY + 2.5 * pc));
      /* the marked row, folded back onto the 5 x 5 pixels: what that unit reads */
      let pv = ""; for (let j = 0; j < M; j++) { const x = PX + (j % n) * pc, y = PY + Math.floor(j / n) * pc, off = !near(u, j) && st.eL >= 1;
        pv += `<rect x="${x}" y="${y}" width="${pc}" height="${pc}" fill="${off ? OFF : !near(u, j) ? own(u, j) : st.eS >= 1 || st.eS * (M + 4) - u > 0 ? KC(kq(u, j)) : own(u, j)}" stroke="${LINE}" stroke-width=".8"/>`; }
      pv += `<circle cx="${PX + (u % n + .5) * pc}" cy="${PY + (Math.floor(u / n) + .5) * pc}" r="5" fill="#1f2937" stroke="#fff" stroke-width="1.5"/>`;
      o += gop(st.e0, small(PX + 2.5 * pc, PY - 9, "what unit " + (u + 1) + " reads: its row, folded", 12.5, INK, mid + ";font-weight:650") + pv + small(PX + 2.5 * pc, PY + 5 * pc + 20, md === 0 ? "every pixel, each its own weight" : md === 1 ? "its neighbours only" : "the same kernel as every unit", 12.5, MUTED, mid));
      /* the kernel that every row repeats, and the three counts to one scale */
      let kn = ""; for (let q = 0; q < 9; q++) kn += `<rect x="${KX + (q % 3) * pc}" y="${KY + Math.floor(q / 3) * pc}" width="${pc}" height="${pc}" fill="${KC(q)}" stroke="${LINE}" stroke-width=".8"/>`;
      o += gop(st.e0 * (st.eS > 0 ? 1 : .28), small(KX + 1.5 * pc, KY - 9, "the kernel: 9 weights", 12.5, G2, mid + ";font-weight:650") + kn);
      let bars = ""; for (let q = 0; q < 3; q++) { const on = q <= md || (q === 1 && st.eL > 0) || (q === 2 && st.eS > 0); bars += small(BX, BY[q] - 7, BL[q], 12.5, q === md ? INK : MUTED, "font-weight:" + (q === md ? 700 : 600))
        + `<rect x="${BX}" y="${BY[q]}" width="${BW}" height="10" fill="#eef2f7" stroke="#c3cedd"/><rect x="${BX}" y="${BY[q]}" width="${f1(Math.max(2, BW * CNT[q] / 625))}" height="10" fill="${on ? (q === 2 ? KT : B[3]) : "#c3cedd"}"/>`; }
      return o + gop(st.e0, bars); };
    const SAY = {fc: "Fully connected: any pixel may matter to any unit. 625 weights, all free.", local: "Locality alone: a unit reads its neighbours, but every unit has weights of its own. 169.", conv: "Locality and sharing: every row holds the same nine weights. That is a convolution."};
    shell(root, "pr4", K.card("pr4", 30, 66, 940, 380) + head(54, 98, "25 pixels in, 25 units out") + chips("ib", [["fc", "fully connected"], ["local", "local"], ["conv", "convolution"]], 566, 80, 12) + slider("pr4-u", 590, 70, 356, "Unit", 46, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 4, code: [[0], [5, 6], [1, 7, 8], [3, 4, 7], [9]], dur: [3600, 4000, 4000, 5600, 3200], rest: "Why not let every unit look at every pixel and learn the rest? Count what that would take.",
      say: ["Fully connected: every unit has a weight of its own for every pixel. 625 here, all free.", "Assume that only neighbours matter: most of the matrix is fixed at zero. 169 are left.", "Assume that the same pattern matters everywhere: every row repeats the same nine weights.",
            "The same kernel wherever the unit sits. Two assumptions have made a convolution.", "An inductive bias: 9 weights in place of 625. It pays as long as images keep the promise."],
      onReset: () => { mode = "conv"; unit = 12; user = false; prev = -2; if (mM) mM("conv"); if (sl) sl.set(12, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; mode = k < 1 ? (k < 0 ? "conv" : "fc") : k === 1 ? "local" : "conv"; if (mM) mM(mode); }
        const p = k >= 0 ? a.p(k) : 0; let st;
        if (user) st = {e0: 1, nF: M, eL: mode === "fc" ? 0 : 1, eS: mode === "conv" ? 1 : 0, unit};
        else if (k < 0) st = {e0: .5, nF: M, eL: 1, eS: 1, unit: 12};
        else if (k === 0) st = {e0: 1, nF: p >= 1 ? M : M * seg(p, .05, .8), eL: 0, eS: 0, unit: 12};
        else if (k === 1) st = {e0: 1, nF: M, eL: p >= 1 ? 1 : seg(p, .08, .9), eS: 0, unit: 12};
        else if (k === 2) st = {e0: 1, nF: M, eL: 1, eS: p >= 1 ? 1 : seg(p, .08, .9), unit: 12};
        else if (k === 3) st = {e0: 1, nF: M, eL: 1, eS: 1, unit: p >= 1 ? 24 : Math.floor(seg(p, .04, .96) * 24.999)};
        else st = {e0: 1, nF: M, eL: 1, eS: 1, unit: 12};
        if (!user && sl) sl.set(st.unit, true);
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: SAY[mode], code: mode === "fc" ? [0] : mode === "local" ? [5, 6] : [1, 7, 8]} : null; }});
    root.addEventListener("click", ev => { const t = ev.target.closest && ev.target.closest("[data-u]"); if (!t || !root.contains(t)) return; unit = +t.dataset.u; user = true; if (sl) sl.set(unit, true); api.paint(); });
    mM = wireChips(root, "ib", v => { mode = v; user = true; api.paint(); }); mM("conv");
    sl = wireSlider(root, "pr4-u", {min: 0, max: 24, value: 12, step: 1, fmt: v => "unit " + (Math.round(v) + 1), onInput: v => { unit = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();
}
