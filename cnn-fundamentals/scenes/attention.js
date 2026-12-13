import { getKits } from "./kit.js";

/* CN:J attention in a CNN after squeeze-and-excitation: channel attention with mean and max (CBAM), spatial attention, the two in sequence (CBAM), and ECA (a 1D kernel over the channel means).
   Every stage is shown happening, with numbers that can be checked: pooling flies cubes into cells, small layers are drawn as their connections, factors travel to what they multiply. */
export function initialize(slide) {
  const { P, C } = getKits(slide);
  const {K, TONE, ease, f1, sans, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, chips, wireChips, slider, wireSlider, gop} = P;
  const {block, nm, COL, DEFS, DX, DY, LINE, FC, EMPTY, G2, arrow} = C, B = TONE.b, KT = "#3fb65c", TL = TONE.t, AM = TONE.a;
  const sig = v => 1 / (1 + Math.exp(-v)), r1 = v => Math.round(v * 10) / 10, nf = v => nm(Math.round(v * 100) / 100), FC8 = FC.concat([["#cfe3f5", "#2f5f8f"], ["#f3d2e6", "#8f3a70"]]);
  const cell = (x, y, w, h, t, fill, fs = 13.5, ink = "#1f2937") => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${fill}" stroke="${LINE}"/>` + (t == null ? "" : mono(f1(x + w / 2), f1(y + h / 2 + fs * .36), t, fs, ink, mid + ";font-weight:700"));
  const hole = (x, y, w, h) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${EMPTY}" stroke="#c3cedd"/>`;
  /* a volume as coloured slabs, one per channel; `front` is the channel whose numbers show (those before it are dashed outlines); fade(c) lightens a slab */
  const slabs = (x, y, s, V, front, num, fade, dz = 1) => { const nx = V[0][0].length, ny = V[0].length, dx = s * DX * dz, dy = s * DY * dz; let o = "";
    for (let q = 0; q < front; q++) o += `<rect x="${f1(x + q * dx)}" y="${f1(y + q * dy)}" width="${nx * s}" height="${ny * s}" fill="none" stroke="#9aa8bc" stroke-width="1.1" stroke-dasharray="4 4"/>`;
    for (let c = V.length - 1; c >= front; c--) o += block(x + c * dx, y + c * dy, nx, ny, 1, s, () => fade ? mix("#ffffff", FC8[c][0], .15 + .85 * fade(c)) : FC8[c][0], c === front ? {num: (i, j) => num(c, i, j), fs: 13, dz} : {dz});
    return o; };
  const ghost = (x, y, s, nx, ny, nz, dz = 1) => Array.from({length: nz}, (_, q) => `<rect x="${f1(x + q * s * DX * dz)}" y="${f1(y + q * s * DY * dz)}" width="${nx * s}" height="${ny * s}" fill="none" stroke="#9aa8bc" stroke-width="1.1" stroke-dasharray="4 4"/>`).join("");
  /* the connections of a small layer: W[j][i] joins cell i on the left to cell j on the right; e draws the weights in; pulse (0..1) sends a coloured dash along them */
  const fan = (xa, ya, xb, yb, W, cs, e, pulse, pc) => W.map((row, j) => row.map((w, i) => { const d = `M${xa} ${ya + i * cs + cs / 2}L${xb} ${yb + j * cs + cs / 2}`;
    return `<path d="${d}" stroke="#d6deea" stroke-width=".9"/>` + (w && e > 0 ? `<path d="${d}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${f1((1 - e) * 1000) / 1000}" stroke="${w > 0 ? "#56637a" : "#b9602f"}" stroke-width="${f1(1 + 2.2 * Math.min(1, Math.abs(w)))}" stroke-linecap="round"/>` : "")
      + (w && pulse > 0 && pulse < 1 ? `<path d="${d}" pathLength="1" stroke-dasharray=".28 1" stroke-dashoffset="${f1((.28 - pulse * 1.28) * 1000) / 1000}" stroke="${pc}" stroke-width="3.4" stroke-linecap="round"/>` : ""); }).join("")).join("");
  const tag = (X, Y, t, c) => `<rect x="${f1(X - 25)}" y="${f1(Y - 12)}" width="50" height="24" rx="12" fill="#fff" stroke="${c}" stroke-width="1.6"/>` + mono(f1(X), f1(Y + 4.6), t, 12.5, c, mid + ";font-weight:700");
  /* the toy volumes. V: four channels of 2 x 3 with means 4, 1, 8, 3 (the volume of the squeeze-and-excitation slide). A: four channels of 4 x 5, a bright patch in the middle, whole-number mean at every place */
  const V = [[[3, 5, 4], [6, 2, 4]], [[1, 0, 2], [1, 1, 1]], [[7, 9, 8], [9, 8, 7]], [[2, 2, 3], [4, 3, 4]]];
  const MU = [[1, 1, 2, 1, 1], [1, 3, 6, 5, 1], [2, 4, 7, 6, 2], [1, 1, 3, 2, 1]], A = [0, 1, 2, 3].map(() => MU.map(r => r.map(() => 0)));
  MU.forEach((r, j) => r.forEach((m, i) => { const lim = Math.min(m, m >= 4 ? 2 : 1), d0 = Math.floor(C.rnd(j * 13 + i * 7 + 3) * (2 * lim + 1)) - lim, d1 = Math.floor(C.rnd(j * 5 + i * 11 + 17) * (2 * lim + 1)) - lim; [d0, d1, -d0, -d1].forEach((d, c) => { A[c][j][i] = m + d; }); }));
  /* the shared MLP of the channel module, with weights that can be followed by hand */
  const W1 = [[.5, 0, 0, 0], [0, .5, 0, .5]], W2 = [[.5, 0], [0, -.25], [.25, -.1], [-.1, 0]];
  const hid = v => W1.map(r => Math.max(0, r.reduce((t, w, i) => t + w * v[i], 0))), outp = h => W2.map(r => r[0] * h[0] + r[1] * h[1]);
  const chMean = F => F.map(c => c.flat().reduce((a, b) => a + b, 0) / c.flat().length), chMax = F => F.map(c => Math.max(...c.flat()));
  const chFac = F => { const a = outp(hid(chMean(F))), m = outp(hid(chMax(F))); return a.map((v, i) => r1(sig(v + m[i]))); };
  /* the spatial module: mean and largest across the channels at every place, then a 3 x 3 kernel over the two maps (0.75 on the mean here, 0.25 on the largest here, -0.25 on each of the four neighbouring means) */
  const pMean = F => F[0].map((r, j) => r.map((_, i) => F.reduce((t, c) => t + c[j][i], 0) / F.length)), pMax = F => F[0].map((r, j) => r.map((_, i) => Math.max(...F.map(c => c[j][i]))));
  const nb4 = (m, i, j) => [[0, -1], [0, 1], [-1, 0], [1, 0]].reduce((t, [a, b]) => t + (m[j + b] && m[j + b][i + a] !== undefined ? m[j + b][i + a] : 0), 0);
  const scoreMap = F => { const m = pMean(F), x = pMax(F); return m.map((r, j) => r.map((v, i) => .75 * v + .25 * x[j][i] - .25 * nb4(m, i, j))); }, maskMap = F => scoreMap(F).map(r => r.map(v => r1(sig(v))));

  /* ---------- channel attention as in CBAM: the mean AND the largest value of each channel, one MLP for both, added, sigmoid ---------- */
  (() => {
    const root = host("cn-cha", "at1");
    if (!root) return;
    const MEAN = chMean(V), MAXV = chMax(V), HA = hid(MEAN), HM = hid(MAXV), OA = outp(HA), OM = outp(HM);
    const s = 34, DZ = .6, x0 = 56, CY = 262, y0 = CY - 22, dx = s * DX * DZ, dy = s * DY * DZ, cs = 34, cw = 50, zy = CY - 2 * cs, hy = CY - cs, XM = 228, XX = 266, XH = 356, XS = 482, XO = 558, XP = 632, XF = 722, ox = 796;
    let mode = "both", user = false, prev = -2, mM = null;
    const sum = md => OA.map((v, i) => v + (md === "both" ? OM[i] : 0)), fac = md => sum(md).map(v => r1(sig(v)));
    const col = (x, y, v, fills, filled, fm, w = cs) => v.map((u, i) => filled(i) ? cell(x, y + i * cs, w, cs, fm ? fm(u) : String(u), fills(i), 13) : hole(x, y + i * cs, w, cs)).join("");
    const bar = (x, y, c, w = cs) => `<rect x="${x + 3}" y="${y - 6}" width="${w - 6}" height="3" rx="1.5" fill="${c}"/>`;
    /* st: pm, px 0..4 (channels pooled to mean, to max), eA, eM 0..1 (the MLP on the means, on the maxima), eS (add and sigmoid), eV, sc 0..4 (scaled), md */
    const fig = st => { const both = st.md === "both", F = fac(st.md), S = sum(st.md), pmL = st.pm > 0 && st.pm < 4, pxL = !pmL && st.px > 0 && st.px < 4, c0 = Math.min(3, Math.floor(pmL ? st.pm : st.px)), t0 = (pmL ? st.pm : st.px) - c0;
      const gotM = i => st.pm >= 4 || i < Math.floor(st.pm) || (pmL && i === c0 && t0 > .72), gotX = i => both && (st.px >= 4 || i < Math.floor(st.px) || (pxL && i === c0 && t0 > .78));
      const cS = Math.min(3, Math.floor(st.sc)), tS = st.sc - cS, liveS = st.sc > 0 && st.sc < 4, scaled = k => st.sc >= 4 || k < cS ? 1 : k > cS || st.sc <= 0 ? 0 : ease(seg(tS, .45, .9));
      let o = DEFS + C.cap(x0, y0, 3, 4 * DZ, s, "feature volume", B[2]) + slabs(x0, y0, s, V, pmL || pxL ? c0 : 0, (k, i, j) => String(V[k][j][i]), null, DZ), fly = "";
      /* the two descriptions of a channel */
      o += arrow(x0 + 3 * s + 4 * dx + 10, XM - 10, CY) + gop(st.pm > 0 ? 1 : .45, bar(XM, zy, TL[3]) + C.cap(XM, zy - 6, 1, 0, cs, "mean", TL[2])) + col(XM, zy, MEAN, i => FC[i][0], gotM)
        + gop(both ? (st.px > 0 ? 1 : .45) : .3, bar(XX, zy, AM[3]) + C.cap(XX, zy - 6, 1, 0, cs, "max", AM[2]) + col(XX, zy, MAXV, i => FC[i][0], gotX));
      if (pmL) { o += mono(x0, y0 + 2 * s + 34, "(" + V[c0].flat().join("+") + ") ÷ 6 = " + MEAN[c0], 13, FC[c0][1], "font-weight:700") + `<rect x="${XM}" y="${zy + c0 * cs}" width="${cs}" height="${cs}" fill="none" stroke="${FC[c0][1]}" stroke-width="2.6"/>`;
        for (let w = 0; w < 6; w++) { const i = w % 3, j = Math.floor(w / 3), u = ease(seg(t0, .1 + w * .03, .55 + w * .03)); if (u > 0 && u < 1) fly += cell(lerp(x0 + c0 * dx + i * s, XM + 3, u), lerp(y0 + c0 * dy + j * s, zy + c0 * cs + 3, u), lerp(s, cs - 6, u), lerp(s, cs - 6, u), String(V[c0][j][i]), FC[c0][0], 13); } }
      if (pxL) { const fl = V[c0].flat(), w = fl.indexOf(MAXV[c0]), i = w % 3, j = Math.floor(w / 3), u = ease(seg(t0, .4, .76)), sx = x0 + c0 * dx + i * s, sy = y0 + c0 * dy + j * s;
        o += mono(x0, y0 + 2 * s + 34, "largest of the six: " + MAXV[c0], 13, FC[c0][1], "font-weight:700") + `<rect x="${XX}" y="${zy + c0 * cs}" width="${cs}" height="${cs}" fill="none" stroke="${FC[c0][1]}" stroke-width="2.6"/>`
          + `<rect x="${f1(sx)}" y="${f1(sy)}" width="${s}" height="${s}" fill="none" stroke="${FC[c0][1]}" stroke-width="3"/>`;
        if (u > 0 && u < 1) fly += cell(lerp(sx, XX + 3, u), lerp(sy, zy + c0 * cs + 3, u), lerp(s, cs - 6, u), lerp(s, cs - 6, u), String(MAXV[c0]), FC[c0][0], 13); }
      /* one MLP, used twice */
      const l1 = st.eA >= 1 || st.eM > 0 ? 1 : seg(st.eA, 0, .3), l2 = st.eA >= 1 || st.eM > 0 ? 1 : seg(st.eA, .42, .72), any = st.eA > 0;
      o += gop(any ? 1 : .45, `<path d="M${XX + cs} ${zy - 30}v-6H${XS}v6" fill="none" stroke="#56637a" stroke-width="1.2"/>` + small((XX + cs + XS) / 2, zy - 43, "one MLP, the same weights for both columns", 12.5, INK, mid + ";font-weight:650"));
      o += fan(XX + cs, zy, XH, hy, W1, cs, l1, both ? seg(st.eM, 0, .3) : 0, AM[3]) + fan(XH + 2 * cs + 4, hy, XS, zy, W2, cs, l2, both ? seg(st.eM, .42, .72) : 0, AM[3]);
      o += gop(any ? 1 : .45, bar(XH, hy, TL[3]) + bar(XH + cs + 4, hy, AM[3]) + small(XH + cs + 2, hy - 15, "narrow layer", 12.5, INK, mid + ";font-weight:650"))
        + col(XH, hy, HA, () => "#eef1f6", j => st.eA > .34 + j * .05, nf) + gop(both ? 1 : .3, col(XH + cs + 4, hy, HM, () => "#eef1f6", j => both && st.eM > .34 + j * .05, nf));
      o += gop(any ? 1 : .45, bar(XS, zy, TL[3], cw) + bar(XO, zy, AM[3], cw) + small((XS + XO + cw) / 2, zy - 15, "scores", 12.5, INK, mid + ";font-weight:650"))
        + col(XS, zy, OA, () => "#eef1f6", i => st.eA > .76 + i * .05, nf, cw) + gop(both ? 1 : .3, sans((XS + cw + XO) / 2, CY + 6, "+", 18, INK, mid) + col(XO, zy, OM, () => "#eef1f6", i => both && st.eM > .76 + i * .05, nf, cw));
      /* added, then a sigmoid */
      o += gop(st.eS > 0 ? 1 : .45, sans((XO + cw + XP) / 2, CY + 6, "=", 18, INK, mid) + C.cap(XP, zy - 6, 1, 0, cw, both ? "sum" : "score", INK)) + col(XP, zy, S, () => "#fff", i => st.eS > .12 + i * .07, nf, cw)
        + gop(st.eS > 0 ? 1 : .45, arrow(XP + cw + 8, XF - 10, CY) + sans((XP + cw + XF) / 2 - 2, CY - 10, "$\\sigma$", 15, INK, mid) + C.cap(XF, zy - 6, 1, 0, cs, "factors", G2))
        + col(XF, zy, F, i => mix("#ffffff", FC[i][0], .15 + .85 * F[i]), i => st.eS > .55 + i * .08, v => v.toFixed(1));
      /* the same volume, every channel times its factor */
      o += arrow(XF + cs + 8, ox - 10, CY) + gop(st.eV > 0 ? 1 : .45, C.cap(ox, y0, 3, 4 * DZ, s, "channels weighed", G2));
      if (st.eV < 1) o += gop(1 - st.eV, ghost(ox, y0, s, 3, 2, 4, DZ));
      if (st.eV > 0) o += gop(st.eV, slabs(ox, y0, s, V, 0, (k, i, j) => scaled(k) > 0 ? (V[k][j][i] * lerp(1, F[k], scaled(k))).toFixed(1) : String(V[k][j][i]), k => lerp(1, F[k], scaled(k)), DZ));
      if (liveS) { const u = ease(seg(tS, .02, .42)); o += `<rect x="${XF}" y="${zy + cS * cs}" width="${cs}" height="${cs}" fill="none" stroke="${FC[cS][1]}" stroke-width="2.6"/>`;
        fly += gop(1 - seg(tS, .5, .62), tag(lerp(XF + cs / 2, ox + cS * dx + 1.5 * s + dx / 2, u), lerp(zy + cS * cs + cs / 2, y0 + cS * dy + dy / 2, u), "× " + F[cS].toFixed(1), FC[cS][1])); }
      if (scaled(0) >= 1) o += mono(ox + 1.5 * s + 2 * dx, y0 + 2 * s + 34, V[0][0][0] + " × " + F[0].toFixed(1) + " = " + (Math.round(V[0][0][0] * F[0] * 10) / 10).toFixed(1), 14, FC[0][1], mid + ";font-weight:700");
      return o + fly; };
    const SAY = {both: "Mean and largest value together decide the factors: CBAM's channel attention.", mean: "With the mean alone this is squeeze-and-excitation, and the factors come out flatter."};
    shell(root, "at1", K.card("at1", 30, 66, 940, 380) + head(54, 98, "Two descriptions of every channel") + chips("md", [["both", "mean and max"], ["mean", "mean only"]], 946, 80, 12) + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[7], [8], [3, 4, 5, 7], [8], [9], [10]], dur: [4200, 4400, 3400, 3400, 3200, 5200], rest: "Squeeze-and-excitation described a channel by its mean. Is one number enough?",
      say: ["Describe every channel by one number. First its mean, as squeeze-and-excitation does.", "CBAM adds a second description: the largest value in the channel.", "A small MLP reads the four means: down to two numbers, then back up to four scores.",
            "The same MLP, with the same weights, then reads the four largest values.", "The two scores of a channel are added, and a sigmoid makes its factor.", "Each factor goes to its own channel and multiplies every cube of it."],
      onReset: () => { mode = "both"; user = false; prev = -2; if (mM) mM("both"); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; mode = "both"; if (mM) mM("both"); }
        const pr = m => user || k > m ? 1 : k === m ? a.p(m) : 0;
        root.querySelector(".h-p").innerHTML = fig({pm: 4 * pr(0), px: 4 * pr(1), eA: pr(2), eM: pr(3), eS: pr(4), eV: seg(pr(5), 0, .1), sc: 4 * seg(pr(5), .1, 1), md: mode});
        return user ? {say: SAY[mode], code: mode === "both" ? [7, 8, 9] : [7, 9]} : null; }});
    mM = wireChips(root, "md", v => { mode = v; user = true; api.paint(); }); mM("both");
    api.paint();
  })();

  /* ---------- spatial attention: pool ACROSS the channels at every place, a kernel over the two maps, a sigmoid: one mask value per place, for every channel ---------- */
  const SP = {s: 32, x0: 56, CY: 262}, DZ = .5;
  (() => {
    const root = host("cn-spa", "at2");
    if (!root) return;
    const MEAN = pMean(A), MAXM = pMax(A), SC = scoreMap(A), M = maskMap(A), {s, x0, CY} = SP, y0 = CY - 2 * s + 10, dx = s * DX * DZ, dy = s * DY * DZ, cm = 22, MX = 282, YA = CY - 4 * cm - 14, YB = CY + 14, KX = 428, gw = 38, gh = 30, GX = 516, GY = CY - 2 * gh, ox = 742;
    let sel = 12, user = false, prev = -2, sl = null;
    const tint = v => mix("#ffffff", "#8fb4e3", Math.min(1, v / 9));
    /* st: cur (the place looked at), eP (its channels are pulled out), nP (places pooled), nK (places the kernel has visited), eG (0..1 sigmoid, a wave over the places), eV, nM (places multiplied) */
    const fig = st => { const ci = st.cur % 5, cj = Math.floor(st.cur / 5), pooled = q => q < st.nP, kd = q => q < st.nK, sg = q => st.eG * 26 - q, mul = q => Math.max(0, Math.min(1, st.nM - q));
      let o = DEFS + C.cap(x0, y0, 5, 4 * DZ, s, "feature volume: $4 \\times 4 \\times 5$", B[2]) + block(x0, y0, 5, 4, 4, s, (i, j, k) => FC[k][0], {dz: DZ, num: (i, j) => String(A[0][j][i]), fs: 13, attr: (i, j) => `data-pl="${j * 5 + i}" style="cursor:pointer"`});
      o += gop(st.eP, `<rect x="${x0 + ci * s}" y="${y0 + cj * s}" width="${s}" height="${s}" fill="none" stroke="${B[3]}" stroke-width="2.8" pointer-events="none"/>`);
      /* this place, seen through the depth */
      const py = y0 + 4 * s + 34, pw = 30, pxx = x0 + 30;
      o += gop(st.eP, C.cap(pxx, py, 4, 0, pw, "this place, every channel", B[2]) + A.map((c, k) => cell(pxx + k * pw, py, pw, pw, String(c[cj][ci]), FC[k][0], 13)).join("")
        + small(pxx + 2 * pw - 8, py + pw + 18, "mean " + MEAN[cj][ci], 12.5, TL[2], end + ";font-weight:700") + small(pxx + 2 * pw + 8, py + pw + 18, "largest " + MAXM[cj][ci], 12.5, AM[2], "font-weight:700"));
      /* the two pooled maps */
      const kl = st.nK > 0 && st.nK < 20, kq = Math.min(19, Math.floor(st.nK)), ki = kq % 5, kj = Math.floor(kq / 5);
      const map = (y, v, lab, c, below) => gop(st.nP > 0 ? 1 : .45, below ? small(MX + 2.5 * cm, y + 4 * cm + 18, lab, 12.5, c, mid + ";font-weight:650") : C.cap(MX, y, 5, 0, cm, lab, c)) + v.map((r, j) => r.map((u, i) => pooled(j * 5 + i) ? cell(MX + i * cm, y + j * cm, cm, cm, String(u), tint(u), 12.5) : hole(MX + i * cm, y + j * cm, cm, cm)).join("")).join("")
        + (st.eP > 0 && st.nP > st.cur ? `<rect x="${MX + ci * cm}" y="${y + cj * cm}" width="${cm}" height="${cm}" fill="none" stroke="${B[3]}" stroke-width="2.4"/>` : "")
        + (kl ? `<rect x="${MX + (ki - 1) * cm}" y="${y + (kj - 1) * cm}" width="${3 * cm}" height="${3 * cm}" fill="none" stroke="${G2}" stroke-width="2.4"/>` : "");
      o += arrow(x0 + 5 * s + 4 * dx + 8, MX - 10, CY) + map(YA, MEAN, "mean over the channels", TL[2]) + map(YB, MAXM, "largest over the channels", AM[2], true);
      /* the kernel: 3 x 3 and two deep, one slice for each map */
      o += gop(st.nK > 0 ? 1 : .45, arrow(MX + 5 * cm + 8, KX - 8, CY) + block(KX, CY - 21, 3, 3, 2, 14, () => COL.ker, {sw: .7, dots: () => true}) + small(KX + 27, CY + 40, "kernel", 12.5, G2, mid + ";font-weight:650") + small(KX + 27, CY + 56, "$3 \\times 3$, 2 deep", 12, MUTED, mid) + arrow(KX + 60, GX - 10, CY));
      /* scores, then the mask */
      o += gop(st.nK > 0 ? 1 : .45, C.cap(GX, GY, 5, 0, gw, st.eG > 0 ? "mask: sigmoid of the scores" : "one score per place", G2));
      for (let q = 0; q < 20; q++) { const i = q % 5, j = Math.floor(q / 5), x = GX + i * gw, y = GY + j * gh, m = M[j][i];
        o += !kd(q) ? hole(x, y, gw, gh) : sg(q) > 0 ? `<g data-pl="${q}" style="cursor:pointer">` + cell(x, y, gw, gh, m.toFixed(1), mix("#ffffff", KT, m * Math.min(1, sg(q))), 13, m >= .8 && sg(q) >= 1 ? "#fff" : "#1f2937") + `</g>` : cell(x, y, gw, gh, nf(SC[j][i]), "#fff", 12); }
      if (st.eP > 0 && st.nK > st.cur) { const nbv = nb4(MEAN, ci, cj); o += `<rect x="${GX + ci * gw}" y="${GY + cj * gh}" width="${gw}" height="${gh}" fill="none" stroke="${B[3]}" stroke-width="2.4" pointer-events="none"/>`
        + mono(GX + 2.5 * gw, GY + 4 * gh + 30, "0.75 × " + MEAN[cj][ci] + " + 0.25 × " + MAXM[cj][ci] + " − 0.25 × " + nbv + " = " + nf(SC[cj][ci]), 12.5, INK, mid + ";font-weight:700")
        + gop(sg(st.cur) >= 1 ? 1 : 0, small(GX + 2.5 * gw, GY + 4 * gh + 49, "sigmoid: " + M[cj][ci].toFixed(1), 12.5, G2, mid + ";font-weight:700")); }
      /* every channel times the mask */
      o += arrow(GX + 5 * gw + 8, ox - 10, CY) + gop(st.eV > 0 ? 1 : .45, C.cap(ox, y0, 5, 4 * DZ, s, "places weighed", G2));
      if (st.eV < 1) o += gop(1 - st.eV, ghost(ox, y0, s, 5, 4, 4, DZ));
      if (st.eV > 0) o += gop(st.eV, block(ox, y0, 5, 4, 4, s, (i, j, k) => mix("#ffffff", FC[k][0], .15 + .85 * lerp(1, M[j][i], mul(j * 5 + i))), {dz: DZ, fs: 12.5, num: (i, j) => { const e = mul(j * 5 + i); return e > 0 ? (A[0][j][i] * lerp(1, M[j][i], e)).toFixed(1) : String(A[0][j][i]); }, attr: (i, j) => `data-pl="${j * 5 + i}" style="cursor:pointer"`})
        + (st.eP > 0 && mul(st.cur) >= 1 ? `<rect x="${ox + ci * s}" y="${y0 + cj * s}" width="${s}" height="${s}" fill="none" stroke="${B[3]}" stroke-width="2.8" pointer-events="none"/>` + mono(ox + 2.5 * s + 2 * dx, y0 + 4 * s + 26, A[0][cj][ci] + " × " + M[cj][ci].toFixed(1) + " = " + (Math.round(A[0][cj][ci] * M[cj][ci] * 10) / 10).toFixed(1), 14, FC[0][1], mid + ";font-weight:700") : ""));
      return o; };
    shell(root, "at2", K.card("at2", 30, 66, 940, 380) + head(54, 98, "Which places matter?") + slider("at2-p", 590, 70, 356, "Place", 60, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[5], [6, 7], [3, 4, 8], [9], [9], [6, 7, 8, 9]], dur: [2800, 5200, 5400, 3200, 4600, 2600], rest: "Channel attention gave one factor to a whole channel. A feature map also has places.",
      say: ["Look through the volume at one place: four numbers, one from each channel.", "Pool them across the channels, mean and largest, at every place: two flat maps.", "A kernel scans the two maps together and gives one score for every place.",
            "A sigmoid turns the scores into a mask between 0 and 1, high where the maps peak.", "Every channel is multiplied, place by place, by the mask value there.", "Channel attention chose which channels; this chooses where. CBAM's kernel here is 7 by 7."],
      onReset: () => { sel = 12; user = false; prev = -2; if (sl) sl.set(12, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; sel = 12; }
        let st;
        if (user) st = {cur: sel, eP: 1, nP: 20, nK: 20, eG: 1, eV: 1, nM: 20};
        else if (k < 0) st = {cur: 12, eP: 0, nP: 0, nK: 0, eG: 0, eV: 0, nM: 0};
        else { const p = a.p(k), sc = (m, n) => k > m ? n : k === m ? (p >= 1 ? n : p * n) : 0, nP = sc(1, 20), nK = sc(2, 20);
          st = {cur: k === 1 && p < 1 ? Math.min(19, Math.floor(nP)) : k === 2 && p < 1 ? Math.min(19, Math.floor(nK)) : 12, eP: k === 0 ? seg(p, .1, .5) : 1, nP, nK, eG: k > 3 ? 1 : k === 3 ? p : 0, eV: k > 4 ? 1 : k === 4 ? seg(p, 0, .1) : 0, nM: k > 4 ? 20 : k === 4 ? 21 * seg(p, .1, 1) : 0}; }
        if (!user && sl) sl.set(st.cur, true);
        root.querySelector(".h-p").innerHTML = fig(st); }});
    root.addEventListener("click", ev => { const t = ev.target.closest && ev.target.closest("[data-pl]"); if (!t || !root.contains(t)) return; sel = +t.dataset.pl; user = true; if (sl) sl.set(sel, true); api.paint(); });
    sl = wireSlider(root, "at2-p", {min: 0, max: 19, value: 12, step: 1, fmt: v => "row " + (Math.floor(Math.round(v) / 5) + 1) + ", col " + (Math.round(v) % 5 + 1), onInput: v => { sel = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- CBAM: the channel module, then the spatial module on its result ---------- */
  (() => {
    const root = host("cn-cbam", "at3");
    if (!root) return;
    const s = 32, CY = 256, y0 = CY - 2 * s + 10, dx = s * DX * DZ, dy = s * DY * DZ, X0 = 56, XC = 266, X1 = 324, XG = 534, X2 = 728, cc = 34, gw = 34, gh = 28, cy0 = CY - 2 * cc, GY = CY - 2 * gh, opr = (x, t) => sans(x, CY + 6, t, 18, INK, mid);
    let mode = "both", sel = 12, user = false, prev = -2, mM = null;
    const calc = md => { const fc = md === "sp" ? [1, 1, 1, 1] : chFac(A), F1 = A.map((c, k) => c.map(r => r.map(v => v * fc[k]))), M = md === "ch" ? F1[0].map(r => r.map(() => 1)) : maskMap(F1); return {fc, F1, M}; };
    /* st: eC 0..4 (channel factors found and applied, one channel at a time), nG 0..20 (mask values found), nM 0..20 (places multiplied), eT (the worked product), md */
    const fig = st => { const {fc, F1, M} = calc(st.md), ci = sel % 5, cj = Math.floor(sel / 5), useC = st.md !== "sp", useS = st.md !== "ch", c0 = Math.min(3, Math.floor(st.eC)), t0 = st.eC - c0, liveC = st.eC > 0 && st.eC < 4;
      const got = k => st.eC >= 4 || k < c0 || (liveC && k === c0 && t0 > .3), scl = k => st.eC >= 4 || k < c0 ? 1 : k > c0 || st.eC <= 0 ? 0 : ease(seg(t0, .5, .92)), mk = q => q < st.nG, mul = q => Math.max(0, Math.min(1, st.nM - q));
      const at = (i, j) => `data-pl="${j * 5 + i}" style="cursor:pointer"`, ring = x => `<rect x="${x + ci * s}" y="${y0 + cj * s}" width="${s}" height="${s}" fill="none" stroke="${B[3]}" stroke-width="2.8" pointer-events="none"/>`;
      let o = DEFS + C.cap(X0, y0, 5, 4 * DZ, s, "the feature $F$", B[2]) + block(X0, y0, 5, 4, 4, s, (i, j, k) => FC[k][0], {dz: DZ, num: (i, j) => String(A[0][j][i]), fs: 13, attr: at}) + ring(X0), fly = "";
      /* channel factors */
      o += opr((X0 + 5 * s + 4 * dx + XC) / 2, "×") + gop(useC ? (st.eC > 0 ? 1 : .45) : .3, C.cap(XC, cy0, 1, 0, cc, "factors", G2) + fc.map((v, k) => got(k) && useC ? cell(XC, cy0 + k * cc, cc, cc, v.toFixed(1), mix("#ffffff", FC[k][0], .15 + .85 * v), 13) : hole(XC, cy0 + k * cc, cc, cc)).join("")
        + small(XC + cc / 2, cy0 + 4 * cc + 18, "per channel", 12, MUTED, mid)) + opr((XC + cc + X1) / 2, "=");
      const e1 = st.eC > 0 || !useC ? 1 : 0;
      o += gop(e1 ? 1 : .45, C.cap(X1, y0, 5, 4 * DZ, s, useC ? "$F'$: channels weighed" : "$F'$: the same as $F$", useC ? G2 : MUTED));
      o += e1 ? block(X1, y0, 5, 4, 4, s, (i, j, k) => mix("#ffffff", FC[k][0], .15 + .85 * lerp(1, fc[k], useC ? scl(k) : 1)), {dz: DZ, fs: 12.5, num: (i, j) => useC && scl(0) > 0 ? (A[0][j][i] * lerp(1, fc[0], scl(0))).toFixed(1) : String(A[0][j][i]), attr: at}) + ring(X1) : ghost(X1, y0, s, 5, 4, 4, DZ);
      if (liveC && useC) { const u = ease(seg(t0, .32, .6)); o += `<rect x="${XC}" y="${cy0 + c0 * cc}" width="${cc}" height="${cc}" fill="none" stroke="${FC[c0][1]}" stroke-width="2.6"/>`;
        if (t0 > .3) fly += gop(1 - seg(t0, .66, .78), tag(lerp(XC + cc / 2, X1 + c0 * dx + 2.5 * s + dx / 2, u), lerp(cy0 + c0 * cc + cc / 2, y0 + c0 * dy + dy / 2, u), "× " + fc[c0].toFixed(1), FC[c0][1])); }
      /* the mask, computed from F' */
      const gl = st.nG > 0 && st.nG < 20, gq = Math.min(19, Math.floor(st.nG));
      o += opr((X1 + 5 * s + 4 * dx + XG) / 2, "×") + gop(useS ? (st.nG > 0 ? 1 : .45) : .3, C.cap(XG, GY, 5, 0, gw, "mask", G2) + small(XG + 2.5 * gw, GY + 4 * gh + 18, "per place", 12, MUTED, mid));
      for (let q = 0; q < 20; q++) { const i = q % 5, j = Math.floor(q / 5), m = M[j][i]; o += gop(useS ? 1 : .3, mk(q) && useS ? `<g data-pl="${q}" style="cursor:pointer">` + cell(XG + i * gw, GY + j * gh, gw, gh, m.toFixed(1), mix("#ffffff", KT, m), 12.5, m >= .8 ? "#fff" : "#1f2937") + `</g>` : hole(XG + i * gw, GY + j * gh, gw, gh)); }
      if (gl && useS) o += `<rect x="${X1 + (gq % 5) * s}" y="${y0 + Math.floor(gq / 5) * s}" width="${s}" height="${s}" fill="none" stroke="${G2}" stroke-width="2.8"/><rect x="${XG + (gq % 5) * gw}" y="${GY + Math.floor(gq / 5) * gh}" width="${gw}" height="${gh}" fill="none" stroke="${G2}" stroke-width="2.6"/>`;
      if (st.nG > sel && useS) o += `<rect x="${XG + ci * gw}" y="${GY + cj * gh}" width="${gw}" height="${gh}" fill="none" stroke="${B[3]}" stroke-width="2.6" pointer-events="none"/>`;
      /* F'': every place of F' times the mask */
      const e2 = st.nM > 0 || (!useS && st.eC >= 4) ? 1 : 0;
      o += opr((XG + 5 * gw + X2) / 2, "=") + gop(e2 ? 1 : .45, C.cap(X2, y0, 5, 4 * DZ, s, useS ? "$F''$: places weighed too" : "$F''$: the same as $F'$", useS ? G2 : MUTED));
      o += e2 ? block(X2, y0, 5, 4, 4, s, (i, j, k) => mix("#ffffff", FC[k][0], .15 + .85 * fc[k] * lerp(1, M[j][i], mul(j * 5 + i))), {dz: DZ, fs: 12.5, num: (i, j) => (F1[0][j][i] * lerp(1, M[j][i], mul(j * 5 + i))).toFixed(1), attr: at}) + ring(X2) : ghost(X2, y0, s, 5, 4, 4, DZ);
      /* one cube, followed through both */
      const v0 = A[0][cj][ci], res = Math.round(v0 * fc[0] * M[cj][ci] * 100) / 100;
      o += gop(st.eT, mono(500, y0 + 4 * s + 46, "the framed cube:  " + v0 + (useC ? " × " + fc[0].toFixed(1) : "") + (useS ? " × " + M[cj][ci].toFixed(1) : "") + " = " + res, 14.5, INK, mid + ";font-weight:700"));
      return o + fly; };
    const SAY = {both: "Both in sequence: the channels are weighed first, then the places.", ch: "Channel attention alone: whole slabs fade, every place alike.", sp: "Spatial attention alone: places fade, every channel alike."};
    shell(root, "at3", K.card("at3", 30, 66, 940, 380) + head(54, 98, "Two masks, one after the other") + chips("md", [["both", "both"], ["ch", "channel only"], ["sp", "spatial only"]], 946, 80, 12) + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[5], [3, 6], [4, 7], [7], [6, 7]], dur: [2400, 5600, 4600, 4600, 2800], rest: "CBAM: the convolutional block attention module. It asks which channels, and then where.",
      say: ["Start from a feature volume: four channels, four by five places.", "Channel attention first: one factor per channel, and each slab is scaled by its own.", "Spatial attention reads the result: pooled across the channels, one mask value per place.",
            "The mask multiplies every channel at that place.", "Each cube has been scaled twice: by the factor of its channel and by the mask at its place."],
      onReset: () => { mode = "both"; sel = 12; user = false; prev = -2; if (mM) mM("both"); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; mode = "both"; sel = 12; if (mM) mM("both"); }
        const pr = m => user || k > m ? 1 : k === m ? a.p(m) : 0;
        root.querySelector(".h-p").innerHTML = fig({eC: 4 * pr(1), nG: pr(2) >= 1 ? 20 : 20 * pr(2), nM: 21 * pr(3), eT: user ? 1 : k === 4 ? seg(a.p(4), .1, .6) : 0, md: mode});
        return user ? {say: SAY[mode], code: mode === "both" ? [6, 7] : mode === "ch" ? [6] : [7]} : null; }});
    root.addEventListener("click", ev => { const t = ev.target.closest && ev.target.closest("[data-pl]"); if (!t || !root.contains(t)) return; sel = +t.dataset.pl; user = true; api.paint(); });
    mM = wireChips(root, "md", v => { mode = v; user = true; api.paint(); }); mM("both");
    api.paint();
  })();

  /* ---------- ECA: no MLP. A 1D kernel of three weights slides along the channel means ---------- */
  (() => {
    const root = host("cn-eca", "at4");
    if (!root) return;
    const V8 = V.concat([[[6, 5, 7], [6, 7, 5]], [[2, 1, 3], [2, 3, 1]], [[5, 4, 6], [5, 6, 4]], [[7, 8, 6], [7, 6, 8]]]), MEAN = chMean(V8), KW = [-.1, .3, -.1], g = i => i < 0 || i > 7 ? 0 : MEAN[i];
    const SC = MEAN.map((_, i) => Math.round((KW[0] * g(i - 1) + KW[1] * g(i) + KW[2] * g(i + 1)) * 100) / 100), F = SC.map(v => r1(sig(v)));
    const s = 34, DZ = .55, CY = 262, x0 = 56, y0 = CY - 6, dx = s * DX * DZ, dy = s * DY * DZ, cw = 40, ch = 34, RX = 376, LX = RX - cw - 10, YK = 136, YM = 196, YS = 282, YF = 344, ox = 756, xv = x0 + 3 * s + 8 * dx + 8;
    const elbow = (x1, y1, x2, y2) => `<path d="M${f1(x1)} ${f1(y1)}H${f1((x1 + x2) / 2)}V${f1(y2)}H${f1(x2 - 8)}" fill="none" stroke="#7a8799" stroke-width="1.5"/><path d="M${f1(x2)} ${f1(y2)}l-9 -4.6v9.2Z" fill="#7a8799"/>`;
    let sel = 2, user = false, prev = -2, sl = null;
    /* st: pm 0..8 (channels pooled), eK (the kernel is there), nK 0..8 (places visited), cur (where the kernel is), eG (sigmoid wave), eV, sc 0..8 (channels scaled), eT (the count) */
    const fig = st => { const pmL = st.pm > 0 && st.pm < 8, c0 = Math.min(7, Math.floor(st.pm)), t0 = st.pm - c0, gotM = i => st.pm >= 8 || i < c0 || (pmL && i === c0 && t0 > .7), cS = Math.min(7, Math.floor(st.sc)), tS = st.sc - cS, liveS = st.sc > 0 && st.sc < 8;
      const scaled = k => st.sc >= 8 || k < cS ? 1 : k > cS || st.sc <= 0 ? 0 : ease(seg(tS, .45, .9)), cur = st.cur, xk = RX + (cur - 1) * cw;
      let o = DEFS + C.cap(x0, y0, 3, 8 * DZ, s, "feature volume: 8 channels", B[2]) + slabs(x0, y0, s, V8, pmL ? c0 : 0, (k, i, j) => String(V8[k][j][i]), null, DZ), fly = "";
      /* the means, as a row along the channel axis */
      o += small(LX, YM + 22, "means", 12.5, TL[2], end + ";font-weight:650") + small(LX, YS + 22, "scores", 12.5, INK, end + ";font-weight:650") + small(LX, YF + 22, "factors", 12.5, G2, end + ";font-weight:650");
      for (let i = 0; i < 8; i++) { const x = RX + i * cw, inK = st.eK > 0 && Math.abs(i - cur) <= 1;
        o += gotM(i) ? cell(x, YM, cw, ch, String(MEAN[i]), inK ? mix(FC8[i][0], KT, .35) : FC8[i][0], 13.5) : hole(x, YM, cw, ch);
        o += i < st.nK ? cell(x, YS, cw, ch, nf(SC[i]), i === cur && st.eK > 0 ? "#dff3e3" : "#fff", 13) : hole(x, YS, cw, ch);
        o += st.eG * 10 - i > 0 ? cell(x, YF, cw, ch, F[i].toFixed(1), mix("#ffffff", FC8[i][0], (.15 + .85 * F[i]) * Math.min(1, st.eG * 10 - i)), 13.5) : hole(x, YF, cw, ch); }
      if (pmL) { o += `<rect x="${RX + c0 * cw}" y="${YM}" width="${cw}" height="${ch}" fill="none" stroke="${FC8[c0][1]}" stroke-width="2.6"/>`;
        for (let w = 0; w < 6; w++) { const i = w % 3, j = Math.floor(w / 3), u = ease(seg(t0, .08 + w * .03, .55 + w * .03)); if (u > 0 && u < 1) fly += cell(lerp(x0 + c0 * dx + i * s, RX + c0 * cw + 6, u), lerp(y0 + c0 * dy + j * s, YM + 3, u), lerp(s, cw - 12, u), lerp(s, ch - 6, u), String(V8[c0][j][i]), FC8[c0][0], 12.5); } }
      /* the kernel: three weights over three neighbouring means (zeros beyond the ends) */
      if (st.eK > 0) { o += gop(st.eK, [0, 1, 2].map(a => { const i = cur - 1 + a, x = xk + a * cw; return (i < 0 || i > 7 ? `<rect x="${x}" y="${YM}" width="${cw}" height="${ch}" fill="none" stroke="#9aa8bc" stroke-dasharray="4 3"/>` + mono(x + cw / 2, YM + 22, "0", 13, "#9aa8bc", mid) : "")
          + `<rect x="${x}" y="${YK}" width="${cw}" height="${ch}" fill="${COL.ker}" stroke="${LINE}"/><rect x="${x}" y="${YK}" width="${cw}" height="${ch}" fill="url(#cn-dots)"/>` + mono(x + cw / 2, YK + 22, nf(KW[a]), 13, "#1f2937", mid + ";font-weight:700") + `<path d="M${x + cw / 2} ${YK + ch + 3}V${YM - 4}" stroke="${G2}" stroke-width="1.2" stroke-dasharray="3 3"/>`; }).join("")
          + `<rect x="${xk}" y="${YM}" width="${3 * cw}" height="${ch}" fill="none" stroke="${G2}" stroke-width="2.6"/>` + C.cap(xk, YK, 3, 0, cw, "kernel: the same 3 weights at every channel", G2));
        if (cur < st.nK) o += mono(RX + 4 * cw, YS - 14, [0, 1, 2].map(a => (a ? (KW[a] < 0 ? " − " : " + ") : (KW[a] < 0 ? "−" : "")) + Math.abs(KW[a]) + " × " + g(cur - 1 + a)).join("") + " = " + nf(SC[cur]), 13, INK, mid + ";font-weight:700")
          + `<rect x="${RX + cur * cw}" y="${YS}" width="${cw}" height="${ch}" fill="none" stroke="${G2}" stroke-width="2.4"/>`; }
      o += gop(st.eG > 0 ? 1 : .45, small(RX + 4 * cw, YF - 9, "sigmoid of each score", 12, MUTED, mid));
      /* the copy, every channel times its factor */
      o += elbow(xv, y0 + s, LX - 54, YM + ch / 2) + elbow(RX + 8 * cw + 8, YF + ch / 2, ox - 10, y0 + s) + gop(st.eV > 0 ? 1 : .45, C.cap(ox, y0, 3, 8 * DZ, s, "channels weighed", G2));
      if (st.eV < 1) o += gop(1 - st.eV, ghost(ox, y0, s, 3, 2, 8, DZ));
      if (st.eV > 0) o += gop(st.eV, slabs(ox, y0, s, V8, 0, (k, i, j) => scaled(k) > 0 ? (V8[k][j][i] * lerp(1, F[k], scaled(k))).toFixed(1) : String(V8[k][j][i]), k => lerp(1, F[k], scaled(k)), DZ));
      if (liveS) { const u = ease(seg(tS, .02, .42)); o += `<rect x="${RX + cS * cw}" y="${YF}" width="${cw}" height="${ch}" fill="none" stroke="${FC8[cS][1]}" stroke-width="2.6"/>`;
        fly += gop(1 - seg(tS, .5, .62), tag(lerp(RX + cS * cw + cw / 2, ox + cS * dx + 1.5 * s + dx / 2, u), lerp(YF + ch / 2, y0 + cS * dy + dy / 2, u), "× " + F[cS].toFixed(1), FC8[cS][1])); }
      o += gop(st.eT, small(ox + 1.5 * s + 4 * dx, YK + 12, "3 weights in all", 13.5, G2, mid + ";font-weight:700") + small(ox + 1.5 * s + 4 * dx, YK + 30, "an MLP with $r = 4$: $2 \\cdot 8 \\cdot 2 = 32$", 12.5, MUTED, mid));
      return o + fly; };
    shell(root, "at4", K.card("at4", 30, 66, 940, 380) + head(54, 98, "A kernel along the channel axis") + slider("at4-c", 590, 70, 356, "Channel", 76, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[8], [5, 6], [9], [9], [10], [3, 4]], dur: [5200, 3000, 4800, 2800, 5600, 2800], rest: "Squeeze-and-excitation squeezes the channel vector through a narrow layer. Is that needed?",
      say: ["Squeeze as before: one mean per channel. Eight channels here.", "No MLP. A kernel of three weights reads a channel's mean and those of its two neighbours.", "It slides along the channels, like the 1D kernel of the first slide: the same weights each time.",
            "A sigmoid turns each score into a factor.", "Every channel is multiplied by its factor.", "Three weights instead of two layers, and the channel vector is never squeezed."],
      onReset: () => { sel = 2; user = false; prev = -2; if (sl) sl.set(2, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; sel = 2; }
        let st;
        if (user) st = {pm: 8, eK: 1, nK: 8, cur: sel, eG: 1, eV: 1, sc: 8, eT: 1};
        else if (k < 0) st = {pm: 0, eK: 0, nK: 0, cur: 0, eG: 0, eV: 0, sc: 0, eT: 0};
        else { const p = a.p(k), nK = k > 2 ? 8 : k === 2 ? (p >= 1 ? 8 : 1 + 7 * p) : k === 1 ? (p > .6 ? 1 : 0) : 0;
          st = {pm: k > 0 ? 8 : 8 * p, eK: k > 1 ? 1 : k === 1 ? seg(p, .05, .4) : 0, nK, cur: k === 2 && p < 1 ? Math.min(7, Math.floor(nK)) : k > 2 ? 2 : 0, eG: k > 3 ? 1 : k === 3 ? p : 0, eV: k > 4 ? 1 : k === 4 ? seg(p, 0, .08) : 0, sc: k > 4 ? 8 : k === 4 ? 8 * seg(p, .08, 1) : 0, eT: k === 5 ? seg(p, .1, .6) : 0}; }
        if (!user && sl) sl.set(st.cur, true);
        root.querySelector(".h-p").innerHTML = fig(st); }});
    sl = wireSlider(root, "at4-c", {min: 0, max: 7, value: 2, step: 1, fmt: v => (Math.round(v) + 1) + " of 8", onInput: v => { sel = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- coordinate attention: every channel is pooled twice, along its rows and along its columns; a shared 1 x 1 conv mixes the channels of both profiles, a conv per direction and a sigmoid give
     a factor for each row and each column of each channel. A toy with two channels of 4 x 4 whose row and column sums are multiples of 4 (whole means); F1 takes the mean of the two channels;
     the last convs are g = sigmoid(a f + b) with (a, b) = (2, -4) for channel 1 and (1, -2) for channel 2; factors are rounded to one decimal and the products use the rounded factors ---------- */
  (() => {
    const root = host("cn-coord", "ca1");
    if (!root) return;
    const CV = [[[1, 2, 1, 0], [2, 8, 5, 1], [1, 6, 4, 1], [0, 0, 2, 2]], [[2, 0, 1, 1], [3, 1, 2, 2], [2, 1, 0, 1], [1, 2, 1, 4]]], AB = [[2, -4], [1, -2]];
    const s = 34, DZ = .5, dx = s * DX * DZ, dy = s * DY * DZ, X0 = 150, Y0 = 142, XH = [350, 440, 530], XO = 720, YW = [300, 354, 408], YT = Y0 + 4 * s + 22, WX = 505, FS = 12.5;
    const zh = (c, i) => CV[c][i].reduce((a, b) => a + b, 0) / 4, zw = (c, j) => (CV[c][0][j] + CV[c][1][j] + CV[c][2][j] + CV[c][3][j]) / 4, fh = i => (zh(0, i) + zh(1, i)) / 2, fw = j => (zw(0, j) + zw(1, j)) / 2;
    const gh = (c, i) => r1(sig(AB[c][0] * fh(i) + AB[c][1])), gw = (c, j) => r1(sig(AB[c][0] * fw(j) + AB[c][1])), yv = (c, i, j) => CV[c][i][j] * gh(c, i) * gw(c, j);
    const gt = v => mix("#ffffff", KT, .12 + .6 * v), one = v => v.toFixed(1), lin = (a, x, b) => a + " × " + nf(x) + (b < 0 ? " − " : " + ") + Math.abs(b);
    let fc = 0, sel = 5, user = false, prev = -2, mM = null, sl = null;
    /* st: e0, c (the channel in front), nZh, nZw (rows and columns pooled, 0..4), nF (cells of F1 written: rows first, 0..8), nG (factors written, 0..8), eT (the column factors on their way under the output), nY (cubes multiplied, 0..16), cur (the cube followed, or -1) */
    const fig = st => { const c = st.c, col = FC8[c], zc = mix("#ffffff", col[0], .7), yM = Y0 + 2 * s; let o = DEFS, fly = "", wk = [];
      const act = (n, k) => n > k && n < k + 1, don = (n, k) => n >= k + 1;
      /* the volume, and the wires of both paths */
      o += gop(st.e0, C.cap(X0, Y0, 4, 2 * DZ, s, "two channels, $4 \\times 4$", B[2]) + slabs(X0, Y0, s, CV, c, (k, i, j) => String(CV[k][j][i]), null, DZ)
        + arrow(X0 + 4 * s + 2 * dx + 8, XH[0] - 6, yM) + arrow(XH[0] + s + 6, XH[1] - 6, yM) + arrow(XH[1] + s + 6, XH[2] - 6, yM) + arrow(XH[2] + s + 8, XO - 8, yM)
        + small((XH[2] + s + XO) / 2, yM - 9, "times its row's factor", 12, INK, mid + ";font-weight:650") + small((XH[2] + s + XO) / 2, yM + 19, "and its column's", 12, INK, mid + ";font-weight:650")
        + [Y0 + 4 * s + 16, YW[0] + s + 15, YW[1] + s + 15].map(y => `<path d="M${X0 + 2 * s} ${y}l-5 -8h10Z" fill="#7a8799"/>`).join("")
        + small(XH[0] + s / 2, Y0 - 9, "row means", 12.5, col[1], mid + ";font-weight:650") + small(XH[1] + s / 2, Y0 - 9, "$F_1$", 13, INK, mid + ";font-weight:650") + small(XH[2] + s / 2, Y0 - 9, "$\\sigma(F_h)$", 13, G2, mid + ";font-weight:650")
        + small(X0 - 12, YW[0] + 22, "column means", 12.5, col[1], end + ";font-weight:650") + small(X0 - 12, YW[1] + 22, "$F_1$", 13, INK, end + ";font-weight:650") + small(X0 - 12, YW[2] + 22, "$\\sigma(F_w)$", 13, G2, end + ";font-weight:650"));
      /* the two pooled profiles; while a row or a column is being pooled, its four cubes run together */
      let strips = "";
      for (let k = 0; k < 4; k++) { const ry = Y0 + k * s, cx = X0 + k * s;
        strips += don(st.nZh, k) ? cell(XH[0], ry, s, s, nf(zh(c, k)), zc, FS) : hole(XH[0], ry, s, s);
        strips += don(st.nZw, k) ? cell(cx, YW[0], s, s, nf(zw(c, k)), zc, FS) : hole(cx, YW[0], s, s);
        if (act(st.nZh, k)) { const u = ease(seg(st.nZh - k, .1, .8)); for (let j = 0; j < 4; j++) fly += gop(1 - .5 * u, cell(lerp(X0 + j * s, XH[0], u), ry, s, s, String(CV[c][k][j]), col[0])); wk = [CV[c][k].join(" + ") + " = " + (4 * zh(c, k)), "÷ 4 = " + nf(zh(c, k))]; }
        if (act(st.nZw, k)) { const u = ease(seg(st.nZw - k, .1, .8)), v = [0, 1, 2, 3].map(i => CV[c][i][k]); for (let i = 0; i < 4; i++) fly += gop(1 - .5 * u, cell(cx, lerp(Y0 + i * s, YW[0], u), s, s, String(v[i]), col[0])); wk = [v.join(" + ") + " = " + (4 * zw(c, k)), "÷ 4 = " + nf(zw(c, k))]; }
        /* F1: the same conv on both profiles; here the mean of the two channels */
        const hF = don(st.nF, k), wF = don(st.nF, 4 + k);
        strips += hF ? cell(XH[1], ry, s, s, nf(fh(k)), "#e6edf8", FS) : hole(XH[1], ry, s, s); strips += wF ? cell(cx, YW[1], s, s, nf(fw(k)), "#e6edf8", FS) : hole(cx, YW[1], s, s);
        if (act(st.nF, k)) wk = ["0.5 × " + nf(zh(0, k)) + " + 0.5 × " + nf(zh(1, k)), "= " + nf(fh(k))]; if (act(st.nF, 4 + k)) wk = ["0.5 × " + nf(zw(0, k)) + " + 0.5 × " + nf(zw(1, k)), "= " + nf(fw(k))];
        /* the factors: one per row, one per column */
        const hG = don(st.nG, k), wG = don(st.nG, 4 + k);
        strips += hG ? cell(XH[2], ry, s, s, one(gh(c, k)), gt(gh(c, k)), FS) : hole(XH[2], ry, s, s); strips += wG ? cell(cx, YW[2], s, s, one(gw(c, k)), gt(gw(c, k)), FS) : hole(cx, YW[2], s, s);
        if (act(st.nG, k)) wk = ["σ(" + lin(AB[c][0], fh(k), AB[c][1]) + ")", "= " + one(gh(c, k))]; if (act(st.nG, 4 + k)) wk = ["σ(" + lin(AB[c][0], fw(k), AB[c][1]) + ")", "= " + one(gw(c, k))]; }
      o += gop(st.e0, strips);
      /* the output: every cube times the factor of its row and the factor of its column */
      const nY = st.nY, cur = st.cur, ci = cur >= 0 ? Math.floor(cur / 4) : -1, cj = cur >= 0 ? cur % 4 : -1, tx = lerp(X0, XO, pace(st.eT)), ty = lerp(YW[2], YT, pace(st.eT));
      let out = C.cap(XO, Y0, 4, 2 * DZ, s, "row factor × column factor", G2);
      out += nY > 0 ? slabs(XO, Y0, s, CV, c, (k, i, j) => j * 4 + i < nY ? one(yv(k, j, i)) : String(CV[k][j][i]), null, DZ) : ghost(XO, Y0, s, 4, 4, 2, DZ);
      if (nY > 0) { let tint = ""; for (let q = 0; q < Math.min(16, Math.floor(nY)); q++) { const i = Math.floor(q / 4), j = q % 4, m = gh(c, i) * gw(c, j); tint += `<rect x="${XO + j * s + 1}" y="${Y0 + i * s + 1}" width="${s - 2}" height="${s - 2}" fill="#ffffff" fill-opacity="${f1(.72 * (1 - m))}" pointer-events="none"/>`; } out += tint; }
      o += gop(st.e0 * (nY > 0 ? 1 : .5), out);
      if (st.eT > 0) { let row = ""; for (let j = 0; j < 4; j++) row += cell(tx + j * s, ty, s, s, one(gw(c, j)), gt(gw(c, j)), FS); o += row + (live(st.eT) ? `<rect x="${f1(tx - 1)}" y="${f1(ty - 1)}" width="${4 * s + 2}" height="${s + 2}" fill="none" stroke="#1f2937" stroke-width="2.2"/>` : ""); }
      if (cur >= 0 && st.eT >= 1) { o += `<rect x="${XO + cj * s}" y="${Y0 + ci * s}" width="${s}" height="${s}" fill="none" stroke="#1f2937" stroke-width="2.6" pointer-events="none"/><rect x="${XH[2] - 2}" y="${Y0 + ci * s - 2}" width="${s + 4}" height="${s + 4}" fill="none" stroke="${G2}" stroke-width="2.6"/><rect x="${XO + cj * s - 2}" y="${YT - 2}" width="${s + 4}" height="${s + 4}" fill="none" stroke="${G2}" stroke-width="2.6"/>`;
        wk = [CV[c][ci][cj] + " × " + one(gh(c, ci)) + " × " + one(gw(c, cj)), "= " + one(yv(c, ci, cj))]; }
      for (let q = 0; q < 16; q++) o += `<rect x="${XO + (q % 4) * s}" y="${Y0 + Math.floor(q / 4) * s}" width="${s}" height="${s}" fill="transparent" data-cb="${q}" style="cursor:pointer"/>`;
      if (wk.length) o += mono(WX, YW[1] + 12, wk[0], 14.5, INK, mid + ";font-weight:700") + mono(WX, YW[1] + 38, wk[1], 14.5, INK, mid + ";font-weight:700");
      return o + fly; };
    const pace = v => .65 * v + .35 * ease(v), live = v => v > 0 && v < 1;
    const SAY = ["Channel 1: its bright patch keeps strong factors in its rows and in its columns.", "Channel 2 gets profiles of its own from the same three convs."];
    shell(root, "ca1", K.card("ca1", 30, 66, 940, 380) + head(54, 98, "One factor per row, one per column") + chips("cc", [["0", "channel 1"], ["1", "channel 2"]], 566, 80, 12) + slider("ca1-c", 590, 70, 356, "Cube", 50, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[7], [8, 9], [1, 3, 4, 10], [5, 6, 11, 12, 13], [14], [14]], dur: [2600, 6800, 5000, 5000, 6600, 3000], rest: "Squeeze-and-excitation keeps one number per channel. Where things are in it is lost.",
      say: ["Two channels of a feature. In the first, something bright sits left of the middle.", "Pool twice, not once: the mean of every row, then the mean of every column.", "One small conv, shared by both profiles, mixes the channels at each row and each column.",
            "A conv for the rows, one for the columns, then a sigmoid: one factor per row and per column.", "Each cube is multiplied by the factor of its row and by the factor of its column.", "A cube is kept where its row and its column are both strong: attention that knows the place."],
      onReset: () => { fc = 0; sel = 5; user = false; prev = -2; if (mM) mM("0"); if (sl) sl.set(5, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; fc = 0; if (mM) mM("0"); }
        const p = k >= 0 ? a.p(k) : 0, run = (n, lo, hi) => p >= hi ? n : n * seg(p, lo, hi) * .9999; let st;
        if (user) st = {e0: 1, c: fc, nZh: 4, nZw: 4, nF: 8, nG: 8, eT: 1, nY: 16, cur: sel};
        else if (k < 1) st = {e0: k === 0 ? lerp(.5, 1, ease(seg(p, .05, .5))) : .5, c: 0, nZh: 0, nZw: 0, nF: 0, nG: 0, eT: 0, nY: 0, cur: -1};
        else if (k === 1) st = {e0: 1, c: 0, nZh: run(4, .03, .48), nZw: run(4, .52, .98), nF: 0, nG: 0, eT: 0, nY: 0, cur: -1};
        else if (k === 2) st = {e0: 1, c: 0, nZh: 4, nZw: 4, nF: run(8, .04, .97), nG: 0, eT: 0, nY: 0, cur: -1};
        else if (k === 3) st = {e0: 1, c: 0, nZh: 4, nZw: 4, nF: 8, nG: run(8, .04, .97), eT: 0, nY: 0, cur: -1};
        else if (k === 4) { const n = run(16, .5, .98); st = {e0: 1, c: 0, nZh: 4, nZw: 4, nF: 8, nG: 8, eT: p >= .46 ? 1 : seg(p, .03, .46), nY: n, cur: n > 0 && n < 16 ? Math.floor(n) : -1}; }
        else st = {e0: 1, c: 0, nZh: 4, nZw: 4, nF: 8, nG: 8, eT: 1, nY: 16, cur: 5};
        if (!user && sl && st.cur >= 0) sl.set(st.cur, true);
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: SAY[fc], code: [8, 9, 14]} : null; }});
    root.addEventListener("click", ev => { const t = ev.target.closest && ev.target.closest("[data-cb]"); if (!t || !root.contains(t)) return; sel = +t.dataset.cb; user = true; if (sl) sl.set(sel, true); api.paint(); });
    mM = wireChips(root, "cc", v => { fc = +v; user = true; api.paint(); }); mM("0");
    sl = wireSlider(root, "ca1-c", {min: 0, max: 15, value: 5, step: 1, fmt: v => "(" + (Math.floor(Math.round(v) / 4) + 1) + ", " + (Math.round(v) % 4 + 1) + ")", onInput: v => { sel = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();
}
