import { getKits } from "./kit.js";

/* CN:Q pixel shuffle and pixel unshuffle.
   ps1: channels to space. A 3 x 3 volume with 4 channels is laid out channel by channel, and each place's four values become a 2 x 2 block of a 6 x 6 grid. The numbers are labels 1..36 so that each can be followed.
   ps2: space to channels, beside max pooling: pooling keeps one value of every 2 x 2 block, the unshuffle keeps all four as channels.
   ps3: the convolution in front of a shuffle. Four 3 x 3 kernels (weights in sixteenths) read the same window and write the four pixels of a block. Unrelated kernels give a checkerboard,
        four copies of one kernel (ICNR) give nearest-neighbour upsampling, and the kernels 9-3-3-1 give bilinear upsampling exactly (checked in NumPy). */
export function initialize(slide) {
  const { P, C } = getKits(slide);
  const {K, TONE, ease, f1, mono, INK, MUTED, lerp, seg, mix, head, small, mid, shell, host, chips, wireChips, slider, wireSlider, gop} = P;
  const {block, COL, DEFS, DX, DY, LINE, FC, EMPTY, G2, arrow} = C, B = TONE.b, KT = "#3fb65c", AR = "#7a8799";
  const pace = v => .65 * v + .35 * ease(v), live = v => v > 0 && v < 1;
  const sq = (x, y, s, t, fill, fs = 12.5, ink = "#1f2937", sw = 1) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(s)}" height="${f1(s)}" fill="${fill}" stroke="${LINE}" stroke-width="${sw}"/>` + (t == null ? "" : mono(f1(x + s / 2), f1(y + s / 2 + fs * .36), t, fs, ink, mid + ";font-weight:650"));
  const ring = (x, y, w, h, c = G2, sw = 2.4) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="none" stroke="${c}" stroke-width="${sw}" pointer-events="none"/>`;
  const arrowL = (x1, x2, y) => `<path d="M${f1(x1 + 8)} ${f1(y)}H${f1(x2)}" stroke="${AR}" stroke-width="1.5"/><path d="M${f1(x1)} ${f1(y)}l9 -4.6v9.2Z" fill="${AR}"/>`;

  /* ---------- channels to space ---------- */
  (() => {
    const root = host("cn-ps", "ps1");
    if (!root) return;
    const s = 30, so = 40, SX = 76, SY = 254, MX = [312, 442], MY = [174, 312], OX = 660, OY = 172, sdx = s * DX, sdy = s * DY;
    const OUT = (y, x) => y * 6 + x + 1, CH = (k, h, w) => OUT(2 * h + (k >> 1), 2 * w + (k & 1)), mpos = k => [MX[k & 1], MY[k >> 1]], oc = (i, j) => [Math.floor(j / 2) * 3 + Math.floor(i / 2), (j % 2) * 2 + (i % 2)];
    let dir = "ps", pos = 0, user = false, prev = -2, sl = null, mD = null;
    /* st: e0, eS (the channels leaving the stack, 0..1), nD (places dealt, 0..9), fly ([place, how far] or null), pos (the place marked, -1: none), ch (the channel lit, -1: all), dir (ps | pu) */
    const fig = st => { const un = st.dir === "pu", done = p => p < Math.floor(st.nD + 1e-9), ph = st.pos >= 0 ? Math.floor(st.pos / 3) : -1, pw = st.pos >= 0 ? st.pos % 3 : -1; let o = DEFS, top = "";
      const x1 = SX + 3 * s + 4 * sdx + 12, x2 = MX[0] - 12, x3 = MX[1] + 3 * s + sdx + 12, x4 = OX - 12;
      o += gop(st.e0, C.cap(SX, SY, 3, 4, s, "$3 \\times 3$, 4 channels", B[2]) + block(SX, SY, 3, 3, 4, s, (i, j, k) => un && !done(j * 3 + i) ? EMPTY : FC[k][0], {num: (i, j) => un && !done(j * 3 + i) ? null : String(CH(0, j, i)), fs: 12.5, sw: .8})
        + (un ? arrowL(x1, x2, 284) + arrowL(x3, x4, 284) : arrow(x1, x2, 284) + arrow(x3, x4, 284))
        + small((x1 + x2) / 2, 274, un ? "stacked" : "by channel", 12.5, INK, mid + ";font-weight:650") + small((x3 + x4) / 2, 274, un ? "unshuffle" : "shuffle", 12.5, INK, mid + ";font-weight:650"));
      for (let k = 0; k < 4; k++) { if (st.eS <= 0) break; const [mx, my] = mpos(k), u = pace(st.eS), x = lerp(SX + k * sdx, mx, u), y = lerp(SY + k * sdy, my, u), dim = st.ch >= 0 && st.ch !== k ? .3 : 1;
        o += gop(st.e0 * dim, (st.eS >= 1 ? C.cap(mx, my, 3, 1, s, "channel " + k, FC[k][1]) : "")
          + block(x, y, 3, 3, 1, s, (i, j) => un && !done(j * 3 + i) ? EMPTY : i === pw && j === ph && !st.fly ? mix(FC[k][0], FC[k][1], .32) : FC[k][0], {num: (i, j) => un && !done(j * 3 + i) ? null : String(CH(k, j, i)), fs: 12.5, sw: .8, attr: (i, j) => `data-pl="${j * 3 + i}" style="cursor:pointer"`})
          + (live(st.eS) ? ring(x - 1, y - 1, 3 * s + 2, 3 * s + 2, "#1f2937", 2) : ""));
        if (st.pos >= 0 && st.eS >= 1 && !st.fly) top += ring(mx + pw * s, my + ph * s, s, s, FC[k][1], 2.6); }
      o += gop(st.e0, C.cap(OX, OY, 6, 1, so, "$6 \\times 6$, 1 channel", G2) + block(OX, OY, 6, 6, 1, so, (i, j) => { const [p, k] = oc(i, j); return !un && !done(p) ? EMPTY : mix("#ffffff", FC[k][0], st.ch >= 0 && st.ch !== k ? .22 : 1); },
        {num: (i, j) => !un && !done(oc(i, j)[0]) ? null : String(OUT(j, i)), fs: 13, sw: .8, attr: (i, j) => `data-pl="${oc(i, j)[0]}" style="cursor:pointer"`}));
      if (st.pos >= 0 && !st.fly) top += ring(OX + 2 * pw * so, OY + 2 * ph * so, 2 * so, 2 * so, "#1f2937", 2.6);
      if (st.fly) { const [p, u0] = st.fly, u = pace(u0), h = Math.floor(p / 3), w = p % 3;
        for (let k = 0; k < 4; k++) { const [mx, my] = mpos(k), ax = mx + w * s, ay = my + h * s, bx = OX + (2 * w + (k & 1)) * so, by = OY + (2 * h + (k >> 1)) * so;
          top += ring(un ? bx : ax, un ? by : ay, un ? so : s, un ? so : s, FC[k][1], 2.4) + sq(un ? lerp(bx, ax, u) : lerp(ax, bx, u), un ? lerp(by, ay, u) : lerp(ay, by, u), un ? lerp(so, s, u) : lerp(s, so, u), String(CH(k, h, w)), FC[k][0], 12.5, "#1f2937", 2); } }
      return o + top; };
    const say = () => { const h = Math.floor(pos / 3), w = pos % 3, a = "rows " + (2 * h + 1) + " and " + (2 * h + 2) + ", columns " + (2 * w + 1) + " and " + (2 * w + 2);
      return dir === "pu" ? "The values in " + a + " become the four channels of place (" + (h + 1) + ", " + (w + 1) + ")." : "Place (" + (h + 1) + ", " + (w + 1) + "): its four channel values fill " + a + " of the large grid."; };
    shell(root, "ps1", K.card("ps1", 30, 66, 940, 380) + head(54, 98, "Depth becomes space") + chips("dr", [["ps", "shuffle"], ["pu", "unshuffle"]], 566, 80, 12) + slider("ps1-p", 590, 70, 356, "Place", 54, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[5], [6], [6, 7], [12], [13]], dur: [4400, 4400, 5200, 4800, 5400], rest: "A convolution has made four channels on a small grid. How do they become a larger grid?",
      say: ["Four channels on a 3 by 3 grid. Laid side by side, each channel is a small map of its own.", "One place holds four values, one per channel. They become one 2 by 2 block of the large grid.",
            "Every place is dealt out the same way. Nothing is computed: 36 values in, 36 values out.", "Channel 0 writes every top-left pixel, channel 1 every top-right: a channel is a sub-pixel.",
            "Run backwards it is pixel unshuffle: each 2 by 2 block returns to one place, in four channels."],
      onReset: () => { dir = "ps"; pos = 0; user = false; prev = -2; if (mD) mD("ps"); if (sl) sl.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; dir = k === 4 ? "pu" : "ps"; pos = 0; if (mD) mD(dir); }
        const p = k >= 0 ? a.p(k) : 0; let st;
        if (user) st = {e0: 1, eS: 1, nD: 9, fly: null, pos, ch: -1, dir};
        else if (k < 0) st = {e0: .5, eS: 1, nD: 9, fly: null, pos: -1, ch: -1, dir: "ps"};
        else if (k === 0) st = {e0: lerp(.5, 1, ease(seg(p, 0, .12))), eS: p >= .8 ? 1 : Math.max(.001, seg(p, .12, .8)), nD: 0, fly: null, pos: -1, ch: -1, dir: "ps"};
        else if (k === 1) { const u = seg(p, .08, .78); st = u < 1 ? {e0: 1, eS: 1, nD: 0, fly: [0, u], pos: -1, ch: -1, dir: "ps"} : {e0: 1, eS: 1, nD: 1, fly: null, pos: 0, ch: -1, dir: "ps"}; }
        else if (k === 2) { const n = p >= 1 ? 9 : 1 + 8 * seg(p, .04, .96) * .9999; st = {e0: 1, eS: 1, nD: n + (p >= 1 ? 0 : 1), fly: null, pos: p >= 1 ? -1 : Math.min(8, Math.floor(n)), ch: -1, dir: "ps"}; }
        else if (k === 3) st = {e0: 1, eS: 1, nD: 9, fly: null, pos: -1, ch: p >= 1 ? -1 : Math.min(3, Math.floor(p * 4)), dir: "ps"};
        else { const n = p >= 1 ? 9 : 9 * seg(p, .06, .96) * .9999; st = {e0: 1, eS: 1, nD: n + (p >= 1 || p < .06 ? 0 : 1), fly: null, pos: p >= 1 || p < .06 ? -1 : Math.min(8, Math.floor(n)), ch: -1, dir: "pu"}; }
        if (!user && sl) sl.set(st.pos >= 0 ? st.pos : 0, true);
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: say(), code: dir === "pu" ? [13] : [12]} : null; }});
    root.addEventListener("click", ev => { const t = ev.target.closest && ev.target.closest("[data-pl]"); if (!t || !root.contains(t)) return; pos = +t.dataset.pl; user = true; if (sl) sl.set(pos, true); api.paint(); });
    mD = wireChips(root, "dr", v => { dir = v; user = true; api.paint(); }); mD("ps");
    sl = wireSlider(root, "ps1-p", {min: 0, max: 8, value: 0, step: 1, fmt: v => "(" + (Math.floor(Math.round(v) / 3) + 1) + ", " + (Math.round(v) % 3 + 1) + ")", onInput: v => { pos = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- space to channels, beside max pooling ---------- */
  (() => {
    const root = host("cn-ps", "ps2");
    if (!root) return;
    const X = [[1, 5, 2, 0, 7, 3], [3, 2, 8, 1, 4, 6], [0, 4, 6, 2, 1, 1], [9, 1, 3, 5, 0, 8], [2, 2, 4, 7, 5, 3], [6, 0, 1, 3, 9, 2]];
    const s = 36, sm = 30, IX = 64, IY = 186, PX = 432, PY = 162, UX = k => 432 + 130 * k, UY = 318, KEEP = mix(COL.inp, KT, .55);
    const blk = p => { const h = Math.floor(p / 3), w = p % 3; return [0, 1, 2, 3].map(k => X[2 * h + (k >> 1)][2 * w + (k & 1)]); }, bmax = p => Math.max(...blk(p)), kmax = p => blk(p).indexOf(bmax(p));
    const oc = (i, j) => [Math.floor(j / 2) * 3 + Math.floor(i / 2), (j % 2) * 2 + (i % 2)];
    let mode = "max", pos = 0, user = false, prev = -2, sl = null, mM = null;
    /* st: e0, md (the row that is lit: max | un | both), nP (blocks pooled, 0..9), nU (blocks unshuffled, 0..9), fly ([block, how far] or null), pos (the block marked, -1: none) */
    const fig = st => { const mx = st.md === "max", nP = Math.floor(st.nP + 1e-9), nU = Math.floor(st.nU + 1e-9), ph = st.pos >= 0 ? Math.floor(st.pos / 3) : -1, pw = st.pos >= 0 ? st.pos % 3 : -1; let o = DEFS, top = "";
      const dM = st.md === "un" ? .35 : 1, dU = st.md === "max" ? .35 : 1, xa = IX + 6 * s + s * DX + 12;
      o += gop(st.e0, C.cap(IX, IY, 6, 1, s, "$6 \\times 6$, 1 channel", B[2]) + block(IX, IY, 6, 6, 1, s, (i, j) => { const [p, k] = oc(i, j); return mx ? (p < nP ? (k === kmax(p) ? KEEP : "#f4f6f9") : COL.inp) : FC[k][0]; },
        {num: (i, j) => String(X[j][i]), fs: 13.5, sw: .8, ink: (i, j) => { const [p, k] = oc(i, j); return mx && p < nP && k !== kmax(p) ? "#aab4c2" : "#1f2937"; }, attr: (i, j) => `data-bk="${oc(i, j)[0]}" style="cursor:pointer"`}));
      o += gop(st.e0 * dM, arrow(xa, PX - 12, PY + 45) + small((xa + PX - 12) / 2, PY + 35, "max pooling", 12.5, INK, mid + ";font-weight:650") + C.cap(PX, PY, 3, 1, sm, "$3 \\times 3$, 1 channel", B[2])
        + block(PX, PY, 3, 3, 1, sm, (i, j) => j * 3 + i < nP ? KEEP : EMPTY, {num: (i, j) => j * 3 + i < nP ? String(bmax(j * 3 + i)) : null, fs: 13, sw: .8, attr: (i, j) => `data-bk="${j * 3 + i}" style="cursor:pointer"`}));
      o += gop(st.e0 * dU, arrow(xa, UX(0) - 12, UY + 45) + small((xa + UX(0) - 12) / 2, UY + 35, "pixel unshuffle", 12.5, INK, mid + ";font-weight:650"));
      for (let k = 0; k < 4; k++) o += gop(st.e0 * dU, C.cap(UX(k), UY, 3, 1, sm, "channel " + k, FC[k][1])
        + block(UX(k), UY, 3, 3, 1, sm, (i, j) => j * 3 + i < nU ? FC[k][0] : EMPTY, {num: (i, j) => j * 3 + i < nU ? String(blk(j * 3 + i)[k]) : null, fs: 13, sw: .8, attr: (i, j) => `data-bk="${j * 3 + i}" style="cursor:pointer"`}));
      if (st.pos >= 0 && !st.fly) { top += ring(IX + 2 * pw * s, IY + 2 * ph * s, 2 * s, 2 * s, "#1f2937", 2.6);
        if (st.md !== "un" && st.pos < nP) { const b = blk(st.pos); top += ring(PX + pw * sm, PY + ph * sm, sm, sm, G2, 2.6)
          + mono(PX + 3 * sm + 44, PY + 42, "max(" + b.join(", ") + ") = " + bmax(st.pos), 14.5, INK, "font-weight:700") + small(PX + 3 * sm + 44, PY + 64, "one value of four is kept", 12.5, MUTED); }
        if (st.md !== "max" && st.pos < nU) for (let k = 0; k < 4; k++) top += ring(UX(k) + pw * sm, UY + ph * sm, sm, sm, FC[k][1], 2.6); }
      if (st.fly) { const [p, u0] = st.fly, u = pace(u0), h = Math.floor(p / 3), w = p % 3, b = blk(p);
        for (let k = 0; k < 4; k++) { const ax = IX + (2 * w + (k & 1)) * s, ay = IY + (2 * h + (k >> 1)) * s, bx = UX(k) + w * sm, by = UY + h * sm;
          top += ring(ax, ay, s, s, FC[k][1], 2.4) + sq(lerp(ax, bx, u), lerp(ay, by, u), lerp(s, sm, u), String(b[k]), FC[k][0], 13, "#1f2937", 2); } }
      return o + top; };
    const say = () => { const h = Math.floor(pos / 3), w = pos % 3, at = "(" + (h + 1) + ", " + (w + 1) + ")";
      return mode === "max" ? "Block " + at + ": max pooling keeps " + bmax(pos) + ". The other three values are gone." : "Block " + at + ": its values " + blk(pos).join(", ") + " go to place " + at + " of the four channels."; };
    shell(root, "ps2", K.card("ps2", 30, 66, 940, 380) + head(54, 98, "Half the grid, two ways") + chips("md", [["max", "max pooling"], ["un", "unshuffle"]], 566, 80, 12) + slider("ps2-b", 590, 70, 356, "Block", 54, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 2, code: [[4], [5, 6], [5, 7], [9, 10]], dur: [4800, 4400, 4800, 3200], rest: "Halving a grid usually throws values away. Does it have to?",
      say: ["Max pooling keeps the largest value of every 2 by 2 block. Three of every four are dropped.", "Pixel unshuffle keeps all four: each goes to the block's place, in a channel of its own.",
            "Half as high, half as wide, four times as deep. All 36 values are still there.", "9 values against 36. After an unshuffle a convolution decides what to keep, not a fixed rule."],
      onReset: () => { mode = "max"; pos = 0; user = false; prev = -2; if (mM) mM("max"); if (sl) sl.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; mode = k === 1 || k === 2 ? "un" : "max"; pos = 0; if (mM) mM(mode); }
        const p = k >= 0 ? a.p(k) : 0; let st;
        if (user) st = {e0: 1, md: mode, nP: 9, nU: 9, fly: null, pos};
        else if (k < 0) st = {e0: .5, md: "both", nP: 9, nU: 9, fly: null, pos: -1};
        else if (k === 0) { const n = p >= 1 ? 9 : 9 * seg(p, .05, .95) * .9999; st = {e0: 1, md: "max", nP: n + (p >= 1 || p < .05 ? 0 : 1), nU: 0, fly: null, pos: p >= 1 || p < .05 ? -1 : Math.min(8, Math.floor(n))}; }
        else if (k === 1) { const u = seg(p, .08, .78); st = u < 1 ? {e0: 1, md: "un", nP: 9, nU: 0, fly: [0, u], pos: -1} : {e0: 1, md: "un", nP: 9, nU: 1, fly: null, pos: 0}; }
        else if (k === 2) { const n = p >= 1 ? 9 : 1 + 8 * seg(p, .04, .96) * .9999; st = {e0: 1, md: "un", nP: 9, nU: n + (p >= 1 ? 0 : 1), fly: null, pos: p >= 1 ? -1 : Math.min(8, Math.floor(n))}; }
        else st = {e0: 1, md: "both", nP: 9, nU: 9, fly: null, pos: -1};
        if (!user && sl) sl.set(st.pos >= 0 ? st.pos : 0, true);
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: say(), code: mode === "max" ? [4] : [5, 6]} : null; }});
    root.addEventListener("click", ev => { const t = ev.target.closest && ev.target.closest("[data-bk]"); if (!t || !root.contains(t)) return; pos = +t.dataset.bk; user = true; if (sl) sl.set(pos, true); api.paint(); });
    mM = wireChips(root, "md", v => { mode = v; user = true; api.paint(); }); mM("max");
    sl = wireSlider(root, "ps2-b", {min: 0, max: 8, value: 0, step: 1, fmt: v => "(" + (Math.floor(Math.round(v) / 3) + 1) + ", " + (Math.round(v) % 3 + 1) + ")", onInput: v => { pos = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- the convolution in front of the shuffle: four kernels, four sub-pixels ---------- */
  (() => {
    const root = host("cn-ps", "ps3");
    if (!root) return;
    const IN = [[16, 16, 16, 16, 16, 16], [16, 16, 16, 16, 64, 64], [16, 16, 16, 64, 64, 64], [16, 16, 64, 64, 64, 64], [16, 64, 64, 64, 64, 64], [64, 64, 64, 64, 64, 64]];
    const KU = [[[0, 4, 0], [4, 8, 0], [0, 0, 0]], [[0, 0, 0], [0, 4, 4], [0, 0, 0]], [[8, 0, 0], [0, 12, 0], [0, 0, 4]], [[0, 0, 4], [0, 0, 0], [4, 4, 0]]];
    const KB = [[[1, 3, 0], [3, 9, 0], [0, 0, 0]], [[0, 3, 1], [0, 9, 3], [0, 0, 0]], [[0, 0, 0], [3, 9, 0], [1, 3, 0]], [[0, 0, 0], [0, 9, 3], [0, 3, 1]]];
    const KS = {un: KU, icnr: [KU[0], KU[0], KU[0], KU[0]], bil: KB};
    const val = (md, p, k) => { const h = p >> 2, w = p & 3, Q = KS[md][k]; let t = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) t += Q[a][b] * IN[h + a][w + b]; return t / 16; };
    const s = 30, sk = 24, so = 30, IX = 56, IY = 198, KX = [318, 416], KY = [200, 310], OX = 648, OY = 168, shade = v => mix("#ffffff", "#2f5f8f", Math.min(1, v / 108)), inkOf = v => v > 56 ? "#ffffff" : "#1f2937";
    const kpos = k => [KX[k & 1], KY[k >> 1]], oc = (i, j) => [(j >> 1) * 4 + (i >> 1), (j % 2) * 2 + (i % 2)];
    let mode = "un", pos = 0, pick = 0, user = false, prev = -2, sl = null, mM = null;
    /* st: e0, kOld, kNew (the kernel sets), eC (copies of kernel 0 on their way to the other three, 0..1, or -1), eX (the weights changing over, 0..1),
           oOld (the set whose output is still shown, or null: empty), oNew, nO (places written with oNew, 0..16), fly ([place, how far] or null), pos, pick (-1: none) */
    const fig = st => { const h = st.pos >= 0 ? st.pos >> 2 : -1, w = st.pos >= 0 ? st.pos & 3 : -1, nO = Math.floor(st.nO + 1e-9); let o = DEFS, top = "";
      const inW = (i, j) => st.pos >= 0 && i >= w && i < w + 3 && j >= h && j < h + 3, xa = IX + 6 * s + s * DX + 10, xb = KX[1] + 3 * sk + sk * DX + 12;
      o += gop(st.e0, C.cap(IX, IY, 6, 1, s, "feature: $6 \\times 6$", B[2]) + block(IX, IY, 6, 6, 1, s, (i, j) => shade(IN[j][i]), {num: (i, j) => String(IN[j][i]), fs: 12.5, sw: .8, ink: (i, j) => inkOf(IN[j][i])})
        + arrow(xa, KX[0] - 12, 284) + arrow(xb, OX - 12, 284) + small((xb + OX - 12) / 2, 274, "then shuffle", 12.5, INK, mid + ";font-weight:650")
        + small((KX[0] + KX[1] + 3 * sk + sk * DX) / 2, KY[0] - sk * .3 - 9, "four kernels, in sixteenths", 12.5, B[2], mid + ";font-weight:650"));
      if (st.pos >= 0) top += ring(IX + w * s, IY + h * s, 3 * s, 3 * s, G2, 2.6);
      for (let k = 0; k < 4; k++) { const [kx, ky] = kpos(k), covered = st.eC >= 1 || st.eC < 0, Qo = st.kOld[k], Qn = st.kNew[k], Q = st.eX >= .5 || (st.eC >= 0 ? covered : st.eX < 0) ? Qn : Qo, fo = st.eX >= 0 && st.eX < 1 ? Math.abs(1 - 2 * st.eX) : 1;
        o += gop(st.e0, block(kx, ky, 3, 3, 1, sk, (a, b) => Q[b][a] ? FC[k][0] : "#f6f7fa", {sw: .7}) + gop(fo, [0, 1, 2].map(b => [0, 1, 2].map(a => Q[b][a] ? mono(f1(kx + a * sk + sk / 2), f1(ky + b * sk + sk / 2 + 4.4), String(Q[b][a]), 12.5, "#1f2937", mid + ";font-weight:650") : "").join("")).join("")));
        if (st.pick === k && st.pos >= 0 && !st.fly) top += ring(kx - 2, ky - 2, 3 * sk + 4, 3 * sk + 4, FC[k][1], 2.6); }
      if (live(st.eC)) { const u = pace(st.eC), Q = st.kNew[0]; for (let k = 1; k < 4; k++) { const [kx, ky] = kpos(k), x = lerp(KX[0], kx, u), y = lerp(KY[0], ky, u);
        top += block(x, y, 3, 3, 1, sk, (a, b) => Q[b][a] ? FC[0][0] : "#f6f7fa", {sw: .7, num: (a, b) => Q[b][a] ? String(Q[b][a]) : null, fs: 12.5}) + ring(x - 1, y - 1, 3 * sk + 2, 3 * sk + 2, "#1f2937", 2); }
        top += ring(KX[0] - 2, KY[0] - 2, 3 * sk + 4, 3 * sk + 4, FC[0][1], 2.4); }
      const ov = (p, k) => p < nO ? val(st.oNew, p, k) : st.oOld ? val(st.oOld, p, k) : null;
      o += gop(st.e0, C.cap(OX, OY, 8, 1, so, "output: $8 \\times 8$", G2) + block(OX, OY, 8, 8, 1, so, (i, j) => { const v = ov(...oc(i, j)); return v == null ? EMPTY : shade(v); },
        {num: (i, j) => { const v = ov(...oc(i, j)); return v == null ? null : String(v); }, fs: 12.5, sw: .8, ink: (i, j) => inkOf(ov(...oc(i, j)) || 0), attr: (i, j) => `data-oc="${oc(i, j).join(",")}" style="cursor:pointer"`}));
      if (st.pos >= 0 && !st.fly) { top += ring(OX + 2 * w * so, OY + 2 * h * so, 2 * so, 2 * so, "#1f2937", 2.4);
        if (st.pick >= 0 && ov(st.pos, st.pick) != null) { const k = st.pick, Q = st.eX >= .5 || st.eC >= 1 || (st.eC < 0 && st.eX < 0) ? st.kNew[k] : st.kOld[k], terms = [];
          for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (Q[a][b]) terms.push(Q[a][b] + " × " + IN[h + a][w + b]);
          top += ring(OX + (2 * w + (k & 1)) * so, OY + (2 * h + (k >> 1)) * so, so, so, FC[k][1], 3)
            + mono((KX[0] + KX[1] + 3 * sk + sk * DX) / 2, 434, "(" + terms.join(" + ") + ") ÷ 16 = " + ov(st.pos, k), 13.5, INK, mid + ";font-weight:700"); } }
      if (st.fly) { const [p, u0] = st.fly, u = pace(u0), fh = p >> 2, fw = p & 3;
        for (let k = 0; k < 4; k++) { const [kx, ky] = kpos(k), ax = kx + sk, ay = ky + sk, bx = OX + (2 * fw + (k & 1)) * so, by = OY + (2 * fh + (k >> 1)) * so, v = val(st.oNew, p, k);
          top += ring(kx - 2, ky - 2, 3 * sk + 4, 3 * sk + 4, FC[k][1], 2.2) + sq(lerp(ax, bx, u), lerp(ay, by, u), lerp(sk, so, u), String(v), shade(v), 12.5, inkOf(v), 2); } }
      return o + top; };
    const SAY = {un: "Unrelated kernels: neighbouring pixels disagree, even where the feature is flat.", icnr: "ICNR: four copies of one kernel, so every block is flat. Nearest-neighbour upsampling.",
      bil: "Each kernel leans to its own corner with weights 9, 3, 3, 1: exactly bilinear upsampling."};
    shell(root, "ps3", K.card("ps3", 30, 66, 940, 380) + head(54, 98, "One window, four pixels") + chips("md", [["un", "untrained"], ["icnr", "ICNR"], ["bil", "bilinear"]], 566, 80, 12) + slider("ps3-p", 590, 70, 356, "Place", 54, "t") + `<g class="h-p"></g>`, []);
    const MD = ["un", "un", "icnr", "bil"];
    const api = K.player({root, step: 3, code: [[10, 14], [14], [2, 3, 4, 5, 6, 11], [10]], dur: [4600, 5200, 5600, 5600], rest: "In front of the shuffle sits a convolution with four kernels. What must they learn?",
      say: ["At each place the four kernels read the same 3 by 3 window. Each writes one pixel of the block.", "Unrelated kernels disagree, even where the feature is flat: a checkerboard, right from the start.",
            "ICNR starts all four as copies of one kernel. The output is a clean nearest-neighbour upsampling.", "Training pulls them apart, each to its own corner. These four are exactly bilinear upsampling."],
      onReset: () => { mode = "un"; pos = 0; pick = 0; user = false; prev = -2; if (mM) mM("un"); if (sl) sl.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; mode = MD[Math.max(0, k)]; pos = 0; pick = 0; if (mM) mM(mode); }
        const p = k >= 0 ? a.p(k) : 0, base = {e0: 1, kOld: KU, kNew: KU, eC: -1, eX: -1, oOld: null, oNew: "un", nO: 0, fly: null, pos: -1, pick: -1}; let st;
        if (user) st = Object.assign(base, {kOld: KS[mode], kNew: KS[mode], oNew: mode, nO: 16, pos, pick});
        else if (k < 0) st = Object.assign(base, {e0: .5, nO: 16});
        else if (k === 0) { const u = seg(p, .14, .8); st = Object.assign(base, u < 1 ? {e0: lerp(.5, 1, ease(seg(p, 0, .1))), fly: p > .14 ? [0, u] : null, pos: 0} : {nO: 1, pos: 0, pick: 0}); }
        else if (k === 1) { const n = p >= 1 ? 16 : 1 + 15 * seg(p, .04, .96) * .9999; st = Object.assign(base, {nO: n + (p >= 1 ? 0 : 1), pos: p >= 1 ? -1 : Math.min(15, Math.floor(n))}); }
        else if (k === 2) { const n = p >= 1 ? 16 : 16 * seg(p, .56, .97) * .9999; st = Object.assign(base, {kNew: KS.icnr, eC: p >= .5 ? 1 : Math.max(.001, seg(p, .06, .5)), oOld: "un", oNew: "icnr", nO: n, pos: live(seg(p, .56, .97)) ? Math.min(15, Math.floor(n)) : -1}); }
        else { const n = p >= 1 ? 16 : 16 * seg(p, .5, .97) * .9999; st = Object.assign(base, {kOld: KS.icnr, kNew: KB, eX: p >= .44 ? 1 : seg(p, .06, .44), oOld: "icnr", oNew: "bil", nO: n, pos: live(seg(p, .5, .97)) ? Math.min(15, Math.floor(n)) : -1}); }
        if (!user && sl) sl.set(st.pos >= 0 ? st.pos : 0, true);
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: SAY[mode], code: mode === "icnr" ? [2, 3, 4, 5, 6] : [10, 14]} : null; }});
    root.addEventListener("click", ev => { const t = ev.target.closest && ev.target.closest("[data-oc]"); if (!t || !root.contains(t)) return; const q = t.dataset.oc.split(",").map(Number); pos = q[0]; pick = q[1]; user = true; if (sl) sl.set(pos, true); api.paint(); });
    mM = wireChips(root, "md", v => { mode = v; user = true; api.paint(); }); mM("un");
    sl = wireSlider(root, "ps3-p", {min: 0, max: 15, value: 0, step: 1, fmt: v => "(" + ((Math.round(v) >> 2) + 1) + ", " + ((Math.round(v) & 3) + 1) + ")", onInput: v => { pos = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();
}
