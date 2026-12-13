import { getKits } from "./kit.js";

/* CN:W structural reparameterization (RepVGG).
   rp1: one channel, a 5 x 5 input and one 3 x 3 window. In training the block has three branches, each with its own batch norm (stored statistics, toy values):
        a 3 x 3 conv, a 1 x 1 conv and the identity; their sum goes through ReLU. For inference each BN is folded into its kernel, the 1 x 1 kernel and the identity
        are written as 3 x 3 kernels with zeros round the centre, and the three kernels and biases are added into one 3 x 3 conv. All numbers are exact. */
export function initialize(slide) {
  const { P, C } = getKits(slide);
  const {K, TONE, ease, f1, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, chips, wireChips, slider, wireSlider, gop} = P;
  const {block, DEFS, FC, EMPTY, G2} = C, B = TONE.b, AR = "#7a8799";
  const pace = v => .65 * v + .35 * ease(v), live = v => v > 0 && v < 1;
  const root = host("cn-rep", "rp1");
  if (!root) return;
  const X = [[3, 1, 0, 2, 1], [4, 2, 1, 0, 3], [2, 1, 0, 1, 2], [1, 3, 2, 4, 0], [0, 2, 1, 3, 1]];
  /* the three branches: kernel (3 x 3, or one number for 1 x 1 and the identity) and its batch norm */
  const BR = [{k: [[1, 0, -1], [1, 2, -1], [0, 1, 0]], bn: [2, 2, 1, .5], name: "3 × 3 conv + BN"},
              {k: 2, bn: [1, 4, 2, 0], name: "1 × 1 conv + BN"},
              {k: 1, bn: [2, 2, 1, 1], name: "identity + BN"}];
  const r4 = v => Math.round(v * 1e4) / 1e4, t4 = v => { const r = r4(v); return (r === 0 ? 0 : r).toString().replace(/-/g, "−"); };
  const fac = b => b[2] / b[1], bia = b => r4(b[3] - b[0] * fac(b));
  /* a branch's kernel as a 3 x 3 grid at a stage: 0 as trained, 1 BN folded, 2 and on: padded to 3 x 3 */
  const grid = (c, folded) => { const b = BR[c], f = folded ? fac(b.bn) : 1; if (c === 0) return b.k.map(r => r.map(v => r4(v * f)));
    const g = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; g[1][1] = r4(b.k * f); return g; };
  const FUSED = (() => { const g = grid(0, true); g[1][1] = r4(g[1][1] + grid(1, true)[1][1] + grid(2, true)[1][1]); return g; })(), FB = r4(bia(BR[0].bn) + bia(BR[1].bn) + bia(BR[2].bn));
  const dot3 = (g, P) => { let t = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) t += g[a][b] * P[a][b]; return r4(t); };
  const patch = wn => { const wi = Math.floor(wn / 3), wj = wn % 3; return [0, 1, 2].map(a => [0, 1, 2].map(b => X[wi + a][wj + b])); };
  /* what each branch gives, and the block */
  const zOf = (c, P) => c === 0 ? dot3(BR[0].k, P) : r4(BR[c].k * P[1][1]);
  const bnOut = (c, z) => { const b = BR[c].bn; return r4((z - b[0]) / b[1] * b[2] + b[3]); };
  const outs = wn => { const P = patch(wn); return [0, 1, 2].map(c => bnOut(c, zOf(c, P))); };
  const sx = 26, IX = 34, IY = 216, s = 36, BC = [300, 494, 688], KY = 176, CW = 58, CH = 26, RX = 800, TEAL = "#0f766e", FUSE = "#c9ece6";
  const KC = [FC[0], FC[1], FC[3]];
  const cell = (x, y, t, fill, st) => `<rect x="${f1(x)}" y="${y}" width="${CW}" height="${CH}" rx="4" fill="${fill}" stroke="${st || "#8a96a8"}" stroke-width="${st ? 1.8 : 1}"/>` + (t != null ? mono(x + CW / 2, y + 18, t, 13, INK, mid + ";font-weight:700") : "");
  const HEAD = [["3 × 3 conv + BN", "3 × 3, BN folded", "3 × 3", "one 3 × 3 kernel"], ["1 × 1 conv + BN", "1 × 1, BN folded", "1 × 1 as a 3 × 3", ""], ["identity + BN", "identity, BN folded", "identity as a 3 × 3", ""]];
  let stage = 0, win = 0, user = false, prev = -2, sl = null, mS = null;
  /* st: e0, sg (stage, 0..3; fractional while the move to the next is shown), wn (window 0..8), eO (the training outputs written, 0..3: z, BN, sum), eC (the comparison line) */
  const fig = st => { const sg = st.sg, k = Math.floor(sg + 1e-9), u = sg - k, P = patch(st.wn), wi = Math.floor(st.wn / 3), wj = st.wn % 3, O = outs(st.wn); let o = DEFS, top = "";
    /* the input */
    o += small(IX + 2.5 * sx, IY - 14, "input $x$", 12.5, MUTED, mid + ";font-weight:650") + block(IX, IY, 5, 5, 1, sx, (i, j) => i >= wj && i < wj + 3 && j >= wi && j < wi + 3 ? "#d9e6f7" : "#f4f6f9", {num: (i, j) => String(X[j][i]), fs: 12.5, sw: .7})
      + `<rect x="${IX + wj * sx}" y="${IY + wi * sx}" width="${3 * sx}" height="${3 * sx}" fill="none" stroke="${INK}" stroke-width="2.2" pointer-events="none"/>`
      + `<path d="M${IX + 5 * sx + 14} ${KY + 1.5 * s}H${f1(BC[0] - 70)}" stroke="${AR}" stroke-width="1.4"/><path d="M${BC[0] - 64} ${KY + 1.5 * s}l-8 -4v8Z" fill="${AR}"/>`;
    if (k >= 3) o += `<path d="M${BC[0] - 64} ${KY + 1.5 * s}H${BC[1] - 70}" stroke="${AR}" stroke-width="1.4"/><path d="M${BC[1] - 64} ${KY + 1.5 * s}l-8 -4v8Z" fill="${AR}"/>`;
    /* the kernels */
    const fold = k >= 1 || (k === 0 && u > .5), padE = k >= 2 ? 1 : k === 1 ? ease(u) : 0, slide = k >= 3 ? 1 : k === 2 ? pace(u) : 0, merged = k >= 3;
    /* while the outer kernels slide in, they fade as they arrive; the middle one is drawn last and shows the sum once they are halfway */
    const fadeIn = live(slide) ? 1 - seg(slide, .8, .98) : 1, sumNow = live(slide) && slide >= .88;
    for (const c of [0, 2, 1]) { const col = merged || (sumNow && c === 1) ? FUSE : mix(KC[c][0], FUSE, fold ? (k === 0 ? (u - .5) * 2 : 1) : 0), x0 = lerp(BC[c], BC[1], c === 1 ? 0 : slide) - 1.5 * s, g = grid(c, fold);
      const hd = merged ? (c === 1 ? HEAD[0][3] : "") : HEAD[c][Math.min(2, k >= 2 ? 2 : fold ? (k === 1 && u > .5 ? 2 : 1) : 0)];
      if (hd && slide < .5) o += small(BC[c], KY - 26, hd, 12.5, c === 0 ? B[2] : c === 1 ? "#9a5b13" : "#6b46a3", mid + ";font-weight:650");
      if (merged && c === 1) o += small(BC[1], KY - 26, hd, 12.5, TEAL, mid + ";font-weight:700");
      if (merged && c !== 1) continue;
      const draw = merged ? FUSED : g;
      if (sumNow && c === 1) { top += block(x0, KY, 3, 3, 1, s, () => FUSE, {num: (i, j) => t4(FUSED[j][i]), fs: 12.5, sw: .8}); continue; }
      if (c === 0 || merged) { (live(slide) ? (top += gop(fadeIn, block(x0, KY, 3, 3, 1, s, () => col, {num: (i, j) => t4(draw[j][i]), fs: 12.5, sw: .8}))) : (o += block(x0, KY, 3, 3, 1, s, () => col, {num: (i, j) => t4(draw[j][i]), fs: 12.5, sw: .8}))); continue; }
      /* 1 x 1 and identity: the centre cube, and the zeros round it once padded */
      const ring = block(x0, KY, 3, 3, 1, s, () => "#f4f6f9", {num: (i, j) => i === 1 && j === 1 ? null : "0", fs: 12.5, sw: .8})
        + `<rect x="${f1(x0 + s)}" y="${KY + s}" width="${s}" height="${s}" fill="${col}" stroke="#5b6778" stroke-width=".9"/>` + mono(x0 + 1.5 * s, KY + 1.5 * s + 4.5, t4(g[1][1]), 12.5, INK, mid + ";font-weight:650");
      if (padE >= 1) { if (live(slide)) top += c === 1 ? ring : gop(fadeIn, ring); else o += ring; }
      else { if (padE > 0) o += gop(padE, ring); o += block(x0 + s, KY + s, 1, 1, 1, s, () => col, {num: () => t4(g[1][1]), fs: 12.5, sw: .9}); } }
    /* "+" between the kernels, while there are three */
    if (!merged && slide < .3) for (const xm of [(BC[0] + BC[1]) / 2, (BC[1] + BC[2]) / 2]) o += small(xm + 8, KY + 1.5 * s + 6, "+", 18, MUTED, mid + ";font-weight:600");
    /* under each kernel: its batch norm or its bias, what it gives on this window, and the value */
    const L1 = KY + 3 * s + 26, L2 = L1 + 22, L3 = L2 + 12;
    if (!merged && slide < .3) for (let c = 0; c < 3; c++) { const b = BR[c].bn, z = zOf(c, P), g = grid(c, true), wz = c === 0 ? dot3(g, P) : r4(g[1][1] * P[1][1]), on = st.eO;
      if (!fold) o += small(BC[c], L1, "$\\mu, \\sigma, \\gamma, \\beta$ = " + t4(b[0]) + ", " + t4(b[1]) + ", " + t4(b[2]) + ", " + t4(b[3]), 12, MUTED, mid + ";font-weight:600")
        + gop(on >= 1 ? 1 : 0, mono(BC[c], L2, (c === 0 ? "$z = w * x$ = " : c === 1 ? "$z$ = 2 × " + P[1][1] + " = " : "$z = x$ = ") + t4(z), 12.5, INK, mid + ";font-weight:650"));
      else o += small(BC[c], L1, "bias $b$ = " + t4(bia(b)), 12.5, TEAL, mid + ";font-weight:700") + mono(BC[c], L2, (c === 0 ? "$w' * x + b$ = " + t4(wz) : t4(g[1][1]) + " × " + P[1][1]) + (bia(b) < 0 ? " − " + t4(-bia(b)) : " + " + t4(bia(b))), 12.5, INK, mid + ";font-weight:650");
      o += gop(fold || on >= 2 ? 1 : 0, cell(BC[c] - CW / 2, L3, t4(O[c]), "#ffffff"));
      if (c < 2) o += gop(fold || on >= 2 ? 1 : 0, small((BC[c] + BC[c + 1]) / 2, L3 + 19, "+", 16, MUTED, mid)); }
    if (merged) { const kz = dot3(FUSED, P); o += mono(BC[1] + 1.5 * s + 28, KY + 1.5 * s + 4, "centre: 1 + 1 + 0.5", 12.5, TEAL, "font-weight:700") + small(BC[1], L1, "bias $b$ = −0.5 − 0.5 + 0 = " + t4(FB), 12.5, TEAL, mid + ";font-weight:700")
      + mono(BC[1], L2, "$K * x + b$ = " + t4(kz) + (FB < 0 ? " − " + t4(-FB) : " + " + t4(FB)), 12.5, INK, mid + ";font-weight:650") + cell(BC[1] - CW / 2, L3, t4(r4(kz + FB)), FUSE, TEAL); }
    /* the block's output */
    const sum = r4(O[0] + O[1] + O[2]), y = Math.max(0, sum), kz = r4(dot3(FUSED, P) + FB), yk = Math.max(0, kz), eS = merged || fold ? 1 : st.eO >= 3 ? 1 : 0;
    o += small(RX + 70, KY - 26, merged ? "inference: one conv" : "training: three branches", 12.5, merged ? TEAL : B[2], mid + ";font-weight:700");
    o += gop(eS, mono(RX + 70, KY + 30, merged ? "ReLU(" + t4(kz) + ")" : "ReLU(" + t4(O[0]) + " + " + t4(O[1]) + " + " + t4(O[2]) + ")", 12.5, INK, mid + ";font-weight:650")
      + small(RX + 18, KY + 62, "=", 16, MUTED, mid) + cell(RX + 34, KY + 44, t4(merged ? yk : y), merged ? FUSE : "#ffffff", merged ? TEAL : null)
      + small(RX + 70, KY + 100, "$y$", 13, MUTED, mid));
    if (merged) o += gop(ease(st.eC), small(RX + 70, KY + 132, "three branches: ReLU(" + t4(sum) + ") = " + t4(y), 12, MUTED, mid + ";font-weight:600")
      + small(RX + 70, KY + 152, yk === y ? "the same" : "differs", 12.5, TEAL, mid + ";font-weight:700"));
    return gop(st.e0, o) + gop(st.e0, top); };
  const STN = ["three branches", "BN folded", "each a 3 × 3", "one kernel"];
  const say = () => { const O = outs(win), sm = r4(O[0] + O[1] + O[2]), y = t4(Math.max(0, sm));
    return stage < 3 ? "Training form, " + STN[stage] + ", window " + (win + 1) + ": the block gives ReLU(" + t4(sm) + ") = " + y + "." : "One 3 × 3 conv, window " + (win + 1) + ": ReLU(" + t4(sm) + ") = " + y + ", as the three branches."; };
  shell(root, "rp1", K.card("rp1", 30, 66, 940, 380) + head(54, 98, "RepVGG") + chips("sg", [["0", "branches"], ["1", "BN folded"], ["2", "3 × 3 each"], ["3", "one kernel"]], 566, 80, 12) + slider("rp1-w", 590, 70, 356, "Window", 70, "t") + `<g class="h-p"></g>`, []);
  const api = K.player({root, step: 1, code: [[10, 11, 12], [3, 4, 5, 6, 7], [7, 8], [8, 13], [14]], dur: [6400, 4800, 4400, 5200, 6400],
    rest: "RepVGG trains three branches per block, then runs them as one 3 × 3 convolution.",
    say: ["Training: a 3 × 3 conv, a 1 × 1 conv and the identity, each with its BN, added, then ReLU.", "Fold each BN into its branch: weights times $\\gamma / \\sigma$, and a bias each.",
          "Write the 1 × 1 kernel and the identity as 3 × 3 kernels: zeros round the centre.", "Convolution is linear, so the three kernels add into one, and so do the biases.",
          "One 3 × 3 conv now gives the block's output at every window, ReLU included."],
    onReset: () => { stage = 0; win = 0; user = false; prev = -2; if (mS) mS("0"); if (sl) sl.set(1, true); },
    paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; win = 0; }
      const p = k >= 0 ? a.p(k) : 0, q = (lo, hi) => p >= hi ? 1 : seg(p, lo, hi); let st;
      if (user) st = {e0: 1, sg: stage, wn: win, eO: 3, eC: 1};
      else if (k < 0) st = {e0: .5, sg: 0, wn: 0, eO: 3, eC: 0};
      else if (k === 0) st = {e0: lerp(.5, 1, ease(q(0, .08))), sg: 0, wn: 0, eO: q(.1, .35) + q(.4, .65) + q(.72, .92), eC: 0};
      else if (k === 1) st = {e0: 1, sg: q(.1, .8) * .9999, wn: 0, eO: 3, eC: 0};
      else if (k === 2) st = {e0: 1, sg: 1 + q(.1, .8) * .9999, wn: 0, eO: 3, eC: 0};
      else if (k === 3) st = {e0: 1, sg: 2 + q(.08, .82), wn: 0, eO: 3, eC: q(.85, 1)};
      else st = {e0: 1, sg: 3, wn: Math.min(8, Math.floor(q(.05, .95) * 9)), eO: 3, eC: 1};
      if (!user) { stage = Math.max(0, Math.min(3, Math.floor(st.sg + 1e-9))); win = st.wn; if (mS) mS(String(stage)); if (sl) sl.set(st.wn + 1, true); }
      root.querySelector(".h-p").innerHTML = fig(st);
      return user ? {say: say(), code: stage === 0 ? [10, 11, 12] : stage === 1 ? [3, 4, 5, 6, 7] : stage === 2 ? [7, 8] : [13, 14]} : null; }});
  mS = wireChips(root, "sg", v => { stage = +v; user = true; api.paint(); }); mS("0");
  sl = wireSlider(root, "rp1-w", {min: 1, max: 9, value: 1, step: 1, fmt: v => Math.round(v) + " of 9", onInput: v => { win = Math.round(v) - 1; user = true; api.paint(); }});
  api.paint();
}
