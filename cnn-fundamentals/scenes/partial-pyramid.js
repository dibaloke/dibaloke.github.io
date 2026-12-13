import { getKits } from "./kit.js";

/* CN:T cross-stage partial connections (CSPNet).
   csp1: a dense block of four 3 x 3 layers with growth 32 on a stage input of 64 channels (one slab = 32 channels). In the dense block every layer reads the whole input;
         with a cross-stage partial connection one half of the input goes round the block and is joined to its output. Weights of the four layers: 129,024 against 92,160 (transition layers not counted). */
export function initialize(slide) {
  const { P, C } = getKits(slide);
  const {K, TONE, ease, f1, mono, INK, MUTED, lerp, seg, mix, head, small, mid, shell, host, chips, wireChips, slider, wireSlider, gop} = P;
  const {block, COL, DEFS, DX, DY, LINE, FC, EMPTY, G2, arrow} = C, B = TONE.b, AR = "#7a8799", cm = v => v.toLocaleString("en-US");
  const pace = v => .65 * v + .35 * ease(v), live = v => v > 0 && v < 1;

  (() => {
    const root = host("cn-csp", "csp1");
    if (!root) return;
    const s = 22, f = 3 * s, sdx = s * DX, sdy = s * DY, XI = 64, XL = [214, 362, 510, 658], XO = 820, MY = 278, BYL = 146, LC = [FC[0][0], FC[2][0], FC[3][0], FC[4][0]], AC = FC[1][0], BC = COL.inp;
    const nin = md => md === "csp" ? 1 : 2, reads = (md, i) => 32 * (nin(md) + i - 1), wts = (md, i) => 9 * 32 * reads(md, i), total = md => [1, 2, 3, 4].reduce((t, i) => t + wts(md, i), 0);
    let mode = "csp", lay = 3, user = false, prev = -2, sl = null, mM = null;
    /* a stack of slabs, the newest in front. cols: the fills from the front to the back */
    const stack = (x, y, cols, o = {}) => block(x, y, 3, 3, cols.length, s, (i, j, k) => cols[k], Object.assign({sw: .7}, o));
    /* st: e0, md, nL (layers done, 0..4), eSp (one half of the input lifting out, 0..1), eBy (that half going round, 0..1), sel (the layer marked, 0: none), eG (the gradient path, 0..1) */
    const fig = st => { const csp = st.md === "csp", n0 = nin(st.md), nL = Math.floor(st.nL + 1e-9), cur = st.nL - nL > 0 ? nL + 1 : 0, yM = MY + f / 2; let o = DEFS, top = "";
      /* the input: two slabs; with CSP the one behind lifts out onto the lane above */
      const uS = csp ? pace(st.eSp) : 0, uB = csp ? pace(st.eBy) : 0, tx = XO + 5 * sdx, ty = MY + 5 * sdy, uH = Math.min(1, uB / .78), uV = Math.max(0, (uB - .78) / .22);
      const ax = lerp(lerp(XI + sdx, XI, uS), tx, uH), ay = lerp(lerp(MY + sdy, BYL, uS), ty, uV);
      o += gop(st.e0, small(XI + f / 2 + sdx, MY + 2 * sdy - 9, "stage input: 64 channels", 12.5, B[2], mid + ";font-weight:650") + small(XI + f / 2 + sdx, MY + f + 22, "one slab = 32 channels", 12, MUTED, mid)
        + (csp ? "" : stack(XI + sdx, MY + sdy, [BC])) + stack(XI, MY, [BC]));
      if (csp) { const joined = st.eBy >= 1;
        o += gop(st.e0, `<path d="M${XI + f + sdx + 10} ${BYL + f / 2}H${XO - 14}" stroke="${AR}" stroke-width="1.5" stroke-dasharray="5 4"/><path d="M${XO - 6} ${BYL + f / 2}l-9 -4.6v9.2Z" fill="${AR}"/>`
          + small((XI + f + XO) / 2, BYL + f / 2 - 10, "this half goes round the block", 12.5, INK, mid + ";font-weight:650"));
        if (!joined) top += stack(ax, ay, [AC], {sw: live(st.eSp) || live(st.eBy) ? 1.8 : .7}); }
      /* the four layers: each column is the stack after that layer, its newest slab in front */
      for (let i = 1; i <= 4; i++) { const x = XL[i - 1], done = i <= nL, act = i === cur, cols = [done ? LC[i - 1] : act ? mix(EMPTY, LC[i - 1], st.nL - nL) : EMPTY];
        for (let q = i - 1; q >= 1; q--) cols.push(LC[q - 1]); for (let q = 0; q < n0; q++) cols.push(BC);
        const shown = i <= nL + 1 || st.nL >= 4, hot = st.sel === i, dxs = (cols.length - 1) * sdx, dys = (cols.length - 1) * sdy;
        o += gop(st.e0 * (shown ? 1 : .28), arrow((i === 1 ? XI + f + n0 * sdx : XL[i - 2] + f + (i - 1 + n0) * sdx) + 8, x - 8, yM) + stack(x, MY, cols)
          + small(x + f / 2 + dxs / 2, MY + dys - 9, "layer " + i, 12.5, hot ? INK : B[2], mid + ";font-weight:" + (hot ? 800 : 650))
          + (done || act ? small(x + f / 2, MY + f + 22, "reads " + reads(st.md, i), 12, hot ? INK : MUTED, mid + (hot ? ";font-weight:700" : ""))
            + `<rect x="${f1(x + f / 2 - 50)}" y="${MY + f + 31}" width="${f1(100 * wts(st.md, i) / 46080)}" height="7" rx="3" fill="${hot ? "#1f2937" : "#9aa8bc"}"/>` + mono(x + f / 2, MY + f + 57, cm(wts(st.md, i)), 13, INK, mid + ";font-weight:700") : ""));
        if (hot) top += `<rect x="${x - 3}" y="${MY - 3}" width="${f + 6}" height="${f + 6}" fill="none" stroke="#1f2937" stroke-width="2.4" pointer-events="none"/>`; }
      /* the output of the stage */
      const outCols = [LC[3], LC[2], LC[1], LC[0], BC, csp ? AC : BC], full = st.nL >= 4 && (!csp || st.eBy >= 1), part = st.nL >= 4;
      const oc = part ? (csp && st.eBy < 1 ? outCols.slice(0, 5) : outCols) : [EMPTY];
      o += gop(st.e0 * (part ? 1 : .28), arrow(XL[3] + f + (4 + n0) * sdx + 8, XO - 8, yM) + stack(XO, MY, oc)
        + small(XO + f / 2 + (oc.length - 1) * sdx / 2, MY + (oc.length - 1) * sdy - 9, full ? "192 channels" : "stage output", 12.5, G2, mid + ";font-weight:650")
        + (part ? mono(XO + f / 2, MY + f + 57, cm(total(st.md)), 14, INK, mid + ";font-weight:800") + small(XO + f / 2, MY + f + 22, "weights, four layers", 12, MUTED, mid) : ""));
      if (st.eG > 0) top += gop(st.eG, `<path d="M${XO - 16} ${BYL + f / 2 + 12}H${f1(lerp(XO - 16, XI + f + 26, pace(st.eG)))}" stroke="#a8324a" stroke-width="2.2"/>` + (st.eG >= 1 ? `<path d="M${XI + f + 18} ${BYL + f / 2 + 12}l9 -4.6v9.2Z" fill="#a8324a"/>` : "")
        + small((XI + f + XO) / 2, BYL + f / 2 + 31, "a gradient that never passes through the block", 12.5, "#a8324a", mid + ";font-weight:650"));
      return o + top; };
    const say = () => (mode === "csp" ? "With CSP, layer " : "In the dense block, layer ") + lay + " reads " + reads(mode, lay) + " channels: " + cm(wts(mode, lay)) + " weights.";
    shell(root, "csp1", K.card("csp1", 30, 66, 940, 380) + head(54, 98, "Half the channels go round") + chips("md", [["dense", "dense block"], ["csp", "cross-stage"]], 566, 80, 12) + slider("csp1-l", 590, 70, 356, "Layer", 54, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[11, 12], [7], [8, 12, 13], [9], [9]], dur: [5200, 3600, 5200, 4400, 3600], rest: "Inside a stage, every block works on every channel the stage was given. Does it have to?",
      say: ["A dense block: each layer reads everything before it. The 64 input channels are read four times.", "A cross-stage partial connection splits the input. One half will not enter the block at all.",
            "The block works on the other half. Each layer reads 32 channels fewer and needs fewer weights.", "At the end the halves are joined: 192 channels as before, 29% fewer weights in the block.",
            "The half that went round also carries a gradient that the block has not touched."],
      onReset: () => { mode = "csp"; lay = 3; user = false; prev = -2; if (mM) mM("csp"); if (sl) sl.set(3, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; mode = k === 0 ? "dense" : "csp"; lay = 3; if (mM) mM(mode); if (sl) sl.set(3, true); }
        const p = k >= 0 ? a.p(k) : 0, run = (lo, hi) => p >= hi ? 4 : 4 * seg(p, lo, hi) * .9999; let st;
        if (user) st = {e0: 1, md: mode, nL: 4, eSp: 1, eBy: 1, sel: lay, eG: 0};
        else if (k < 0) st = {e0: .5, md: "csp", nL: 4, eSp: 1, eBy: 1, sel: 0, eG: 0};
        else if (k === 0) st = {e0: lerp(.5, 1, ease(seg(p, 0, .1))), md: "dense", nL: run(.1, .92), eSp: 0, eBy: 0, sel: 0, eG: 0};
        else if (k === 1) st = {e0: 1, md: "csp", nL: 0, eSp: p >= .7 ? 1 : Math.max(.001, seg(p, .1, .7)), eBy: 0, sel: 0, eG: 0};
        else if (k === 2) st = {e0: 1, md: "csp", nL: run(.08, .92), eSp: 1, eBy: 0, sel: 0, eG: 0};
        else if (k === 3) st = {e0: 1, md: "csp", nL: 4, eSp: 1, eBy: p >= .8 ? 1 : Math.max(.001, seg(p, .08, .8)), sel: 0, eG: 0};
        else st = {e0: 1, md: "csp", nL: 4, eSp: 1, eBy: 1, sel: 0, eG: p >= .7 ? 1 : seg(p, .08, .7)};
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: say(), code: mode === "csp" ? [7, 8, 9] : [11, 12]} : null; }});
    mM = wireChips(root, "md", v => { mode = v; user = true; api.paint(); }); mM("csp");
    sl = wireSlider(root, "csp1-l", {min: 1, max: 4, value: 3, step: 1, fmt: v => "layer " + Math.round(v), onInput: v => { lay = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- ASPP: five branches read one 41 x 41 feature map. The dots are the nine taps of each dilated kernel, drawn to scale; a tap off the map reads padding and is not drawn.
     With rates 12, 24, 36 on this map the two larger kernels keep only their centre tap. ---------- */
  (() => {
    const root = host("cn-aspp", "as1");
    if (!root) return;
    const N = 41, s = 7, GX = 62, GY = 146, Wm = N * s, BC = ["#4b5563", "#23863f", "#a85a16", "#63489f", "#1f7a78"], BL = [FC[5][0], FC[0][0], FC[1][0], FC[3][0], "#cfe9e6"];
    const SX = 420, SY = i => 138 + 62 * i, ss = 14, CXs = 722, CYs = 260, sc = 18, OXo = 866, RATES = {a: [6, 12, 18], b: [12, 24, 36]}, NAMES = ["$1 \\times 1$", "$3 \\times 3$", "$3 \\times 3$", "$3 \\times 3$", "image pooling"];
    const SEES = {6: "sees $13 \\times 13$", 12: "sees $25 \\times 25$", 18: "sees $37 \\times 37$", 24: "sees $49 \\times 49$", 36: "sees $73 \\times 73$"};
    const valid = (c, r) => { let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = c + dx * r, y = c + dy * r; if (x >= 0 && x < N && y >= 0 && y < N) n++; } return n; };
    const cellX = c => GX + (c + .5) * s, cellY = c => GY + (c + .5) * s;
    let rs = "a", t = 0, user = false, prev = -2, sl = null, mR = null;
    /* st: e0, ra, rb (the rates the kernels move between), eR (how far, 0..1), c (the place is (c, c)), nB (branches drawn, 0..5), eC (the five outputs joining, 0..1) */
    const fig = st => { const c = st.c, uR = pace(st.eR), rates = [0, 1, 2].map(i => lerp(st.ra[i], st.rb[i], uR)), final = st.eR >= 1 ? st.rb : st.eR <= 0 ? st.ra : null; let o = DEFS + `<defs><clipPath id="as1-clip"><rect x="${GX}" y="${GY}" width="${Wm}" height="${Wm}"/></clipPath></defs>`, top = "";
      let grid = ""; for (let i = 0; i <= N; i++) grid += `M${GX + i * s} ${GY}v${Wm}M${GX} ${GY + i * s}h${Wm}`;
      const eP = seg(st.nB, 4, 4.6);
      o += gop(st.e0, small(GX + Wm / 2, GY - 9, "feature map: $41 \\times 41$", 12.5, B[2], mid + ";font-weight:650") + `<rect x="${GX}" y="${GY}" width="${Wm}" height="${Wm}" fill="${mix("#fbfcfe", BL[4], .75 * eP)}" stroke="${LINE}" stroke-width="1"/><path d="${grid}" stroke="#dfe6ef" stroke-width=".5" fill="none"/>`
        + `<rect x="${GX}" y="${GY}" width="${Wm}" height="${Wm}" fill="none" stroke="${eP > 0 ? BC[4] : LINE}" stroke-width="${eP > 0 ? 2.2 : 1}"/>`);
      /* the three dilated kernels, largest first so that the smaller ones lie on top */
      for (let b = 3; b >= 1; b--) { const e = seg(st.nB, b, b + .7); if (e <= 0) continue; const r = rates[b - 1], x0 = cellX(c) - r * s, y0 = cellY(c) - r * s, w = 2 * r * s; let d = "";
        for (let q = 0; q < 9; q++) { const dx = q % 3 - 1, dy = Math.floor(q / 3) - 1, x = c + dx * r, y = c + dy * r, eq = ease(seg(e, .3 + .06 * q, .5 + .06 * q)); if (x < -.01 || x > N - .99 || y < -.01 || y > N - .99 || eq <= 0) continue;
          d += `<circle cx="${f1(cellX(x))}" cy="${f1(cellY(y))}" r="${f1(4.2 * eq)}" fill="${BC[b]}" stroke="#ffffff" stroke-width="1.2"/>`; }
        top += gop(st.e0, `<g clip-path="url(#as1-clip)"><rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(w)}" height="${f1(w)}" fill="none" stroke="${BC[b]}" stroke-width="1.8" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${f1((1 - ease(seg(e, 0, .5))) * 1000) / 1000}"/></g>` + d
          + (e >= 1 && y0 - 5 > GY + 8 ? small(f1(cellX(c) - r * s / 2), f1(y0 - 5), "rate " + Math.round(r), 12, BC[b], mid + ";font-weight:700") : "")); }
      if (st.nB > 0) top += gop(st.e0, `<rect x="${f1(cellX(c) - s / 2 - 2)}" y="${f1(cellY(c) - s / 2 - 2)}" width="${s + 4}" height="${s + 4}" fill="${BC[0]}" stroke="#ffffff" stroke-width="1.2" opacity="${f1(ease(seg(st.nB, 0, .5)) * 100) / 100}"/>`);
      /* the five outputs, each a volume of 256 channels drawn as one slab */
      for (let i = 0; i < 5; i++) { const e = ease(seg(st.nB, i + .2, i + .8)), r = i >= 1 && i <= 3 && final ? final[i - 1] : 0, nv = r ? valid(c, r) : 9;
        const sees = i === 0 ? "sees this place only" : i === 4 ? "sees the whole map" : final ? SEES[r] : "";
        o += gop(st.e0, block(SX, SY(i), 3, 3, 1, ss, () => e > 0 ? mix(EMPTY, BL[i], e) : EMPTY, {sw: .7})
          + small(SX + 3 * ss + 18, SY(i) + 15, NAMES[i] + (r ? ", rate " + r : ""), 13, BC[i], "font-weight:700") + (sees ? small(SX + 3 * ss + 18, SY(i) + 33, sees, 12, MUTED) : "")
          + (r && nv < 9 ? small(SX + 3 * ss + 18 + (2 * r + 1 > 9 ? 106 : 94), SY(i) + 33, nv + " of 9 taps on the map", 12, "#a8324a", "font-weight:700") : "")); }
      /* joined, then fused */
      const uC = pace(st.eC), stackX = CXs, stackY = CYs, sdx = sc * DX, sdy = sc * DY;
      o += gop(st.e0, small(CXs + 27 + 2 * sdx, CYs + 4 * sdy - 9, st.eC >= 1 ? "$5 \\times 256$ channels" : "concatenate", 12.5, B[2], mid + ";font-weight:650")
        + block(stackX, stackY, 3, 3, 5, sc, (i, j, k) => st.eC >= 1 ? BL[k] : EMPTY, {sw: .7})
        + arrow(CXs + 54 + 5 * sdx + 8, OXo - 8, CYs + 27) + small((CXs + 54 + 5 * sdx + OXo) / 2, CYs + 17, "$1 \\times 1$", 12.5, INK, mid + ";font-weight:650")
        + small(OXo + 27 + sdx / 2, CYs + sdy - 9, "256", 12.5, G2, mid + ";font-weight:650") + block(OXo, CYs, 3, 3, 1, sc, () => st.eC >= 1 ? mix("#ffffff", "#3fb65c", .45) : EMPTY, {sw: .7}));
      if (live(st.eC)) for (let i = 0; i < 5; i++) top += block(lerp(SX, stackX + i * sdx, uC), lerp(SY(i), stackY + i * sdy, uC), 3, 3, 1, lerp(ss, sc, uC), () => BL[i], {sw: 1.6});
      return o + top; };
    const say = () => { const c = 20 - t, r = RATES[rs], v = r.map(q => valid(c, q)); return "Rates " + r.join(", ") + " at this place: " + v[0] + ", " + v[1] + " and " + v[2] + " of the nine taps fall on the map."; };
    shell(root, "as1", K.card("as1", 30, 66, 940, 380) + head(54, 98, "One map, five views") + chips("rt", [["a", "rates 6, 12, 18"], ["b", "12, 24, 36"]], 566, 80, 12) + slider("as1-p", 590, 70, 356, "Place", 54, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[3], [4, 5], [4, 5], [4, 5], [6, 7, 10, 11], [8, 12, 13], [4]], dur: [3200, 3600, 3200, 3400, 3600, 4400, 5200], rest: "Things in a picture come in many sizes. One 3 by 3 kernel sees one size.",
      say: ["Five branches read the same feature map. The first is a 1 by 1 convolution: this place only.", "A 3 by 3 kernel with its taps 6 apart: the same nine weights now see a 13 by 13 window.", "Rate 12: a 25 by 25 window.",
            "Rate 18: 37 by 37, nearly the whole map, still with nine weights.", "The fifth branch averages the whole map and hands that one vector to every place.",
            "The five outputs are concatenated, and a 1 by 1 convolution fuses them back to 256 channels.", "Rates too large for the map leave only the centre tap: a 1 by 1 in disguise. Hence the pooling."],
      onReset: () => { rs = "a"; t = 0; user = false; prev = -2; if (mR) mR("a"); if (sl) sl.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; rs = k === 6 ? "b" : "a"; t = 0; if (mR) mR(rs); if (sl) sl.set(0, true); }
        const p = k >= 0 ? a.p(k) : 0; let st;
        if (user) st = {e0: 1, ra: RATES[rs], rb: RATES[rs], eR: 1, c: 20 - t, nB: 5, eC: 1};
        else if (k < 0) st = {e0: .5, ra: RATES.a, rb: RATES.a, eR: 1, c: 20, nB: 5, eC: 1};
        else if (k < 5) st = {e0: k === 0 ? lerp(.5, 1, ease(seg(p, 0, .12))) : 1, ra: RATES.a, rb: RATES.a, eR: 1, c: 20, nB: p >= .9 ? k + 1 : k + seg(p, .08, .9) * .9999, eC: 0};
        else if (k === 5) st = {e0: 1, ra: RATES.a, rb: RATES.a, eR: 1, c: 20, nB: 5, eC: p >= .75 ? 1 : Math.max(.001, seg(p, .08, .75))};
        else st = {e0: 1, ra: RATES.a, rb: RATES.b, eR: p >= .7 ? 1 : Math.max(.001, seg(p, .08, .7)), c: 20, nB: 5, eC: 1};
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: say(), code: [4, 5]} : null; }});
    mR = wireChips(root, "rt", v => { rs = v; user = true; api.paint(); }); mR("a");
    sl = wireSlider(root, "as1-p", {min: 0, max: 20, value: 0, step: 1, fmt: v => Math.round(v) < 1 ? "centre" : Math.round(v) > 19 ? "corner" : (21 - Math.round(v)) + ", " + (21 - Math.round(v)), onInput: v => { t = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();
}
