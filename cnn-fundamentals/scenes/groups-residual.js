import { getKits } from "./kit.js";

/* CN:F grouped convolution (the kernels get thinner as the groups go up) and the residual add (cube by cube; and the shortcut when the shapes differ) */
export function initialize(slide) {
  const { P, C } = getKits(slide);
  const {K, TONE, ease, f1, sans, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, chips, wireChips, slider, wireSlider, gop} = P;
  const {block, nm, COL, DEFS, DX, DY, LINE, FC, EMPTY, G2, arrow, stage, rnd} = C, B = TONE.b;

  /* ---------- groups: six channels in, six kernels; with g groups each kernel reads only 6 / g channels ---------- */
  (() => {
    const root = host("cn-group", "gr1");
    if (!root) return;
    const GV = [1, 2, 3, 6], WL = ["$3 \\cdot 3 \\cdot 6 \\cdot 6 = 324$ weights", "$3 \\cdot 3 \\cdot 3 \\cdot 6 = 162$ weights", "$3 \\cdot 3 \\cdot 2 \\cdot 6 = 108$ weights", "$3 \\cdot 3 \\cdot 1 \\cdot 6 = 54$ weights"], CY = 236; let gi = 0, was = 0, user = false, prev = -2, sl = null;
    /* the input: six slabs, drawn apart wherever a group ends */
    const stack = (x, y, s, g, al) => { let o = ""; for (let k = 5; k >= 0; k--) { const off = k * s * DX + Math.floor(k / (6 / g)) * 9; o += block(x + off, y + off * DY / DX, 3, 3, 1, s, () => FC[k][0], {sw: .8}); } return gop(al, o); };
    /* kernel q: 3 x 3, as deep as the channels of its group, and coloured like them */
    const kern = (x, y, q, g, al) => { const d = 6 / g, c0 = Math.floor(q / d) * d; let o = ""; for (let k = d - 1; k >= 0; k--) o += block(x + k * 11 * DX, y + k * 11 * DY, 3, 3, 1, 11, () => FC[c0 + k][0], {sw: .7}); return gop(al, o); };
    const fig = st => { const g = GV[gi], g0 = GV[was], e = st.e, KX = q => 300 + q * 74, n = 9 * (6 / g) * 6;
      let o = DEFS + C.cap(64, CY - 36, 3, P.lerp(6 + (g0 - 1) * 9 / (24 * DX), 6 + (g - 1) * 9 / (24 * DX), e), 24, "6 channels in", B[2]) + (e < 1 ? stack(64, CY - 36, 24, g0, 1 - e) : "") + stack(64, CY - 36, 24, g, e);
      o += small(KX(0), CY - 16 - 6 * 11 * -DY - 9, "6 kernels: each as deep as the channels it reads", 12.5, INK, "font-weight:650");
      for (let q = 0; q < 6; q++) o += (e < 1 ? kern(KX(q), CY - 16, q, g0, 1 - e) : "") + kern(KX(q), CY - 16, q, g, e);
      // a bracket under the kernels of each group
      for (let r = 0; r < g; r++) { const a = KX(r * 6 / g) - 4, b = KX((r + 1) * 6 / g - 1) + 33 + (6 / g) * 4.7 + 4; o += gop(e, `<path d="M${f1(a)} ${CY + 30}v6H${f1(b)}v-6" fill="none" stroke="#56637a" stroke-width="1.3"/>` + (g > 1 && g < 6 ? small((a + b) / 2, CY + 54, "group " + (r + 1), 12, MUTED, mid) : "")); }
      o += arrow(232, 288, CY) + arrow(744, 782, CY) + C.cap(790, CY - 36, 3, 6, 24, "6 channels out", B[2]) + block(790, CY - 36, 3, 3, 6, 24, () => COL.inp, {sw: .8});
      // the weights of the whole layer
      const yb = 372;
      o += small(64, yb - 12, WL[gi], 14, G2, "font-weight:650") + `<rect x="64" y="${yb}" width="${f1(n / 324 * 420)}" height="14" rx="4" fill="${G2}"/>` + mono(72 + n / 324 * 420, yb + 12, String(n), 12.5, G2, "font-weight:700")
        + gop(st.eR, small(946, yb + 12, g === 1 ? "the standard layer" : g + " times fewer weights than with one group", 13.5, INK, end + ";font-weight:700"));
      return o; };
    shell(root, "gr1", K.card("gr1", 30, 66, 940, 380) + head(54, 98, "Every cube of a kernel is one weight") + slider("gr1-g", 640, 70, 306, "Groups", 70, "p") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[5], [6], [7], [8], [1, 2]], dur: [2400, 2800, 2800, 2800, 2400], rest: "Between the standard layer and the depth-wise one lies a whole family.",
      say: ["One group: every kernel reads all six channels. That is the standard layer.", "Two groups: the channels are split in two, and a kernel reads only its own half.", "Three groups: each kernel is two channels deep.",
            "Six groups, one channel each: this is the depth-wise layer.", "More groups, thinner kernels: fewer weights for the same number of channels out."],
      onReset: () => { gi = was = 0; user = false; prev = -2; if (sl) sl.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; was = k <= 0 ? 0 : Math.min(3, k - 1); gi = k <= 0 ? 0 : Math.min(3, k); if (k === 4) was = gi; if (sl) sl.set(gi, true); }
        root.querySelector(".h-p").innerHTML = fig(user || k < 1 || k === 4 ? {e: 1, eR: user || k === 4 ? 1 : 0} : {e: ease(seg(a.p(k), .1, .7)), eR: seg(a.p(k), .7, 1)}); }});
    sl = wireSlider(root, "gr1-g", {min: 0, max: 3, value: 0, step: 1, fmt: v => String(GV[Math.round(v)]), onInput: v => { gi = was = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- the residual add: x goes round the two layers and is added to what they made, cube by cube ---------- */
  (() => {
    const root = host("cn-res", "ra1");
    if (!root) return;
    const X = [0, 1, 2].map(j => [0, 1, 2, 3].map(i => Math.floor(rnd(j * 9 + i * 4 + 61) * 6) - 2)), FL = [0, 1, 2].map(j => [0, 1, 2, 3].map(i => Math.floor(rnd(j * 7 + i * 5 + 33) * 5) - 2));
    const s = 30, Y = 232, XA = 64, XF = 440, XO = 730, PX = 652; let zero = false, pos = 0, user = false, prev = -2, sl = null, mZ = null;
    const F = (i, j) => zero ? 0 : FL[j][i];
    const fig = st => { const pi = st.pos % 4, pj = Math.floor(st.pos / 4), ring = x => `<rect x="${x + pi * s}" y="${Y + pj * s}" width="${s}" height="${s}" fill="none" stroke="${G2}" stroke-width="2.6"/>`;
      let o = DEFS + C.cap(XA, Y, 4, 2, s, "$x$", B[2], 14) + block(XA, Y, 4, 3, 2, s, () => COL.inp, {num: (i, j) => nm(X[j][i]), fs: 13});
      // the two layers
      const ic = (x, e, t) => gop(.3 + .7 * e, block(x, Y + 30, 3, 3, 2, 10, () => COL.ker, {sw: .7, dots: () => true}) + small(x + 19, Y + 84, t, 12.5, INK, mid + ";font-weight:650"));
      o += arrow(XA + 4 * s + 30, 262, Y + 45) + ic(272, st.eL(0), "$3 \\times 3$ conv") + arrow(322, 348, Y + 45) + ic(358, st.eL(1), "$3 \\times 3$ conv") + arrow(408, XF - 8, Y + 45);
      o += gop(st.eF > 0 ? 1 : .25, C.cap(XF, Y, 4, 2, s, "$F(x)$: what the layers made", "#63489f") + stage(XF, Y, 4, 3, 2, s, FC[3][0], st.eF * 12, null, {num: (i, j) => nm(F(i, j)), fs: 13}));
      // the skip: x itself, round the layers
      const wy = Y - 78, path = `M${XA + 60} ${Y - 2 * s * -DY - 4}V${wy}H${PX}V${Y + 31}`;
      o += `<path d="${path}" fill="none" stroke="#c3cedd" stroke-width="2"/>` + gop(st.eS, `<path d="${path}" fill="none" stroke="${B[3]}" stroke-width="2"/>` + small((XA + 60 + PX) / 2, wy - 8, "the skip: $x$ itself, untouched", 12.5, B[2], mid + ";font-weight:650"));
      o += arrow(XF + 4 * s + 30, PX - 12, Y + 45) + `<circle cx="${PX}" cy="${Y + 45}" r="11" fill="#fff" stroke="${st.eA > 0 ? G2 : "#c3cedd"}" stroke-width="2"/><path d="M${PX - 6} ${Y + 45}h12M${PX} ${Y + 39}v12" stroke="${st.eA > 0 ? G2 : "#c3cedd"}" stroke-width="1.8"/>` + arrow(PX + 14, XO - 8, Y + 45);
      o += gop(st.eA > 0 ? 1 : .25, C.cap(XO, Y, 4, 2, s, "$x + F(x)$", G2, 14) + stage(XO, Y, 4, 3, 2, s, COL.out1, st.eA * 12, null, {num: (i, j) => nm(X[j][i] + F(i, j)), fs: 13}));
      // one cube, worked
      if (st.eA > 0) { const a = X[pj][pi], b = F(pi, pj); o += ring(XA) + ring(XF) + ring(XO) + mono(XO + 60, Y + 3 * s + 30, nm(a) + " + " + (b < 0 ? "(" + nm(b) + ")" : nm(b)) + " = " + nm(a + b), 15, INK, mid + ";font-weight:700"); }
      return o; };
    shell(root, "ra1", K.card("ra1", 30, 66, 940, 380) + head(54, 98, "A block that adds to its input") + chips("fz", [["f", "$F(x)$ learned"], ["0", "$F(x) = 0$"]], 566, 80, 12) + slider("ra1-p", 590, 70, 356, "Cube", 60, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[3, 4, 6], [7], [7], [7]], dur: [3600, 2400, 3800, 2600], rest: "A plain block replaces its input with what its layers make. A residual block keeps the input.",
      say: ["Two layers turn $x$ into $F(x)$, cube by cube.", "Meanwhile $x$ itself goes round them on a wire: the skip connection.", "At the end the two are added, each cube to the cube in the same place.",
            "If the layers make only zeros, the block hands $x$ on unchanged."],
      onReset: () => { zero = false; pos = 0; user = false; prev = -2; if (mZ) mZ("f"); if (sl) sl.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; zero = k === 3; pos = k >= 3 ? 11 : 0; if (mZ) mZ(zero ? "0" : "f"); }
        const Pm = m => k > m ? 1 : k === m ? a.p(m) : 0; let st;
        if (user) st = {pos, eL: () => 1, eF: 1, eS: 1, eA: (pos + 1) / 12};
        else { const eA = k === 3 ? 1 : Pm(2); st = {pos: k === 2 ? Math.min(11, Math.floor(a.p(2) * 12)) : pos, eL: q => seg(Pm(0), q * .25, q * .25 + .2), eF: seg(Pm(0), .4, 1), eS: Pm(1), eA}; }
        if (!user && sl) sl.set(st.pos, true);
        root.querySelector(".h-p").innerHTML = fig(st); }});
    mZ = wireChips(root, "fz", v => { zero = v === "0"; user = true; api.paint(); }); mZ("f");
    sl = wireSlider(root, "ra1-p", {min: 0, max: 11, value: 0, step: 1, fmt: v => (Math.round(v) + 1) + " of 12", onInput: v => { pos = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- when the shapes differ: a 1 x 1 convolution with stride 2 on the skip (to scale: a cube is 14 x 14 pixels and 32 channels) ---------- */
  (() => {
    const root = host("cn-res", "ra2");
    if (!root) return;
    const s = 24, YM = 190, YS = 356, PX = 700; let uq = 0, user = false, prev = -2, sl = null;
    const prog = (q, k) => Math.max(0, Math.min(1, q - k)), at = (e, n) => Math.min(n - 1, Math.floor(e * n)), w2 = p => [2 * (p % 2), 2 * Math.floor(p / 2), 2, 2];
    const fig = (q, eX) => { const e1 = prog(q, 0), e2 = prog(q, 1), e3 = prog(q, 2), on1 = e1 > 0 && e1 < 1, on2 = e2 > 0 && e2 < 1, win = on1 ? w2(at(e1, 4)) : on2 ? w2(at(e2, 4)) : null;
      let o = DEFS + C.cap(64, YM - 10, 4, 2, s, "$x$: $64 \\times 56 \\times 56$", B[2]) + stage(64, YM - 10, 4, 4, 2, s, COL.inp, 16, win);
      // the main path: stride 2, twice the kernels
      o += arrow(196, 300, YM + 38) + small(248, YM + 62, "$3 \\times 3$ conv, stride 2", 12.5, INK, mid + ";font-weight:650") + small(248, YM + 79, "then $3 \\times 3$ conv", 12.5, MUTED, mid);
      o += gop(e1 > 0 ? 1 : .25, C.cap(310, YM + 14, 2, 4, s, "$F(x)$: $128 \\times 28 \\times 28$", "#63489f") + stage(310, YM + 14, 2, 2, 4, s, FC[3][0], e1 * 4, null));
      // the skip, which no longer fits as it is
      o += `<path d="M112 ${YM + 92}V${YS + 24}H300" fill="none" stroke="${e2 > 0 ? B[3] : "#c3cedd"}" stroke-width="2"/><path d="M308 ${YS + 24}l-9 -4.6v9.2Z" fill="${e2 > 0 ? B[3] : "#c3cedd"}"/>`
        + gop(eX, small(124, YS - 30, "$64 \\times 56 \\times 56$ cannot be added to $128 \\times 28 \\times 28$", 12.5, "#a8324a", "font-weight:650"))
        + gop(e2 > 0 ? 1 : .25, small(205, YS + 48, "$1 \\times 1$ conv, stride 2", 12.5, INK, mid + ";font-weight:650") + small(205, YS + 65, "128 kernels", 12.5, MUTED, mid)
          + C.cap(310, YS, 2, 4, s, "the skip, reshaped", B[2]) + stage(310, YS, 2, 2, 4, s, COL.inp, e2 * 4, null));
      // the add
      const col = e3 > 0 ? G2 : "#c3cedd";
      o += `<path d="M420 ${YM + 38}H${PX}V${YM + 124}M420 ${YS + 24}H${PX}V${YM + 150}" fill="none" stroke="#7a8799" stroke-width="1.5"/><circle cx="${PX}" cy="${YM + 137}" r="11" fill="#fff" stroke="${col}" stroke-width="2"/><path d="M${PX - 6} ${YM + 137}h12M${PX} ${YM + 131}v12" stroke="${col}" stroke-width="1.8"/>`
        + arrow(PX + 14, 772, YM + 137) + gop(e3 > 0 ? 1 : .25, C.cap(780, YM + 113, 2, 4, s, "out: $128 \\times 28 \\times 28$", G2) + stage(780, YM + 113, 2, 2, 4, s, COL.out1, e3 * 4, null));
      return o; };
    shell(root, "ra2", K.card("ra2", 30, 66, 940, 380) + head(54, 98, "A cube is 14 × 14 pixels and 32 channels") + slider("ra2-q", 590, 70, 356, "Scan", 50, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 2, code: [[3], [1], [5], [8]], dur: [3400, 2400, 3400, 2800], rest: "Between two stages the block halves height and width and doubles the channels.",
      say: ["The first layer has stride 2 and twice the kernels: half the size, twice the depth.", "Now $x$ does not fit: there is no cube-by-cube add between two different shapes.", "A 1 × 1 kernel with stride 2 visits every second pixel and gives $x$ the new shape.",
            "Same shape on both wires again: they are added as before."],
      onReset: () => { uq = 0; user = false; prev = -2; if (sl) sl.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; }
        const q = user ? uq : k < 0 ? 0 : k === 0 ? a.p(0) : k === 1 ? 1 : k === 2 ? 1 + a.p(2) : 2 + a.p(3);
        if (!user && sl) sl.set(Math.round(q * 50) / 50, true);
        root.querySelector(".h-p").innerHTML = fig(q, user ? +(q >= 1 && q < 1.02) : k === 1 ? seg(a.p(1), .1, .5) : 0); }});
    sl = wireSlider(root, "ra2-q", {min: 0, max: 3, value: 0, step: .02, fmt: v => v <= 0 ? "start" : v < 1 ? "the layers" : v < 2 ? "the skip" : v < 3 ? "the add" : "done", onInput: v => { uq = v; user = true; api.paint(); }});
    api.paint();
  })();
}
