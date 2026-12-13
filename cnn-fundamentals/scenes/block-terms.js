import { getKits } from "./kit.js";

/* CN:D three words of CNN design, each drawn to scale with real layer sizes: the stem (ResNet and ConvNeXt), the bottleneck block of ResNet-50, and the expansion factor over its four stages */
export function initialize(slide) {
  const { P, C } = getKits(slide);
  const {K, TONE, ease, f1, sans, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, chips, wireChips, slider, wireSlider, gop} = P;
  const {block, COL, DEFS, DX, DY} = C, B = TONE.b, G2 = "#23863f", cm = v => v.toLocaleString("en-US");
  const vol = (x, y, nx, ny, nz, s, col, dz) => block(x, y, nx, ny, nz, s, () => col, {sw: .8, dz});
  const arrow = (x1, x2, y) => `<path d="M${f1(x1)} ${f1(y)}H${f1(x2 - 8)}" stroke="#7a8799" stroke-width="1.5"/><path d="M${f1(x2)} ${f1(y)}l-9 -4.6v9.2Z" fill="#7a8799"/>`;
  const two = (x, y, a, b) => small(x, y, a, 12.5, INK, mid + ";font-weight:650") + small(x, y + 17, b, 12.5, MUTED, mid);

  /* a block that an operation is filling: the cubes whose turn has come take the colour, the one being worked is half way, the rest are empty.
     win = [i, j, w, h]: the cubes of THIS block that the kernel covers right now (it may hang over the edge) */
  const EMPTY = "#fbf8f0", KT = "#3fb65c";
  const stage = (x, y, nx, ny, nz, s, base, fillN, win, dz) => { const inW = (i, j) => !!win && i >= win[0] && i < win[0] + win[2] && j >= win[1] && j < win[1] + win[3], n = Math.floor(fillN);
    return block(x, y, nx, ny, nz, s, (i, j) => { const q = j * nx + i, c = q < n ? base : q === n ? mix(EMPTY, base, fillN - n) : EMPTY; return inW(i, j) ? mix(c, KT, .45) : c; }, {sw: .8, dz, dots: inW})
      + (win ? `<rect x="${f1(x + win[0] * s)}" y="${f1(y + win[1] * s)}" width="${win[2] * s}" height="${win[3] * s}" fill="none" stroke="${G2}" stroke-width="2.6"/>` : ""); };
  /* how far operation k has got at slider value q: 0 before it, 1 after it */
  const prog = (q, k) => Math.max(0, Math.min(1, q - k)), at = (e, n) => Math.min(n - 1, Math.floor(e * n));

  /* ---------- the stem: an image loses its height and width fast ---------- */
  (() => {
    const root = host("cn-terms", "tm1");
    if (!root) return;
    const s = 24, YC = 246; let kind = "res", uq = 0, user = false, prev = -2, mK = null, sl = null;
    const YH = YC - 107, YF = 372, ax = (x, nx, nz) => x + (nx * s + nz * s * DX) / 2, hd = (x, nx, nz, t) => small(f1(ax(x, nx, nz)), YH, t, 12.5, B[2], mid + ";font-weight:650");
    const pl = (x, nx, nz, t, n, e) => { const w = 190 * n / 50176, c = ax(x, nx, nz); return gop(e, small(f1(c), YF, t, 12.5, INK, mid + ";font-weight:650") + `<rect x="${f1(c - w / 2)}" y="${YF + 10}" width="${f1(w)}" height="10" rx="3" fill="${B[3]}"/>`); };
    const op = (x, a, b, px) => { const x1 = x - (px + 6 + 87) / 2; return two(x, YC + 24, a, b) + `<rect x="${f1(x1)}" y="${f1(YC + 55 - px / 2)}" width="${px}" height="${px}" fill="${G2}"/>` + small(f1(x1 + px + 6), YC + 59, "kernel, to scale", 12, MUTED); };
    const fig = (q, e0, e3) => { const res = kind === "res", e1 = prog(q, 0), e2 = res ? prog(q, 1) : 0, on1 = e1 > 0 && e1 < 1, on2 = e2 > 0 && e2 < 1;
      const p1 = at(e1, res ? 16 : 4), w0 = !on1 ? null : res ? [2 * (p1 % 4), 2 * Math.floor(p1 / 4), 2, 2] : [4 * (p1 % 2), 4 * Math.floor(p1 / 2), 4, 4], p2 = at(e2, 4);
      let o = DEFS + gop(e0, hd(64, 8, 3 / 16, "$3 \\times 224 \\times 224$") + stage(64, YC - 96, 8, 8, 1, s, COL.inp, 64, w0, 3 / 16)) + pl(64, 8, 3 / 16, "$224 \\times 224 = 50{,}176$ places", 50176, e0);
      if (res) { const sh1 = Math.max(.25, Math.min(1, e1 * 8)), sh2 = Math.max(.25, Math.min(1, e2 * 8));
        o += gop(e0 * sh1, arrow(268, 352, YC) + op(310, "$7 \\times 7$ conv", "stride 2", 6) + hd(360, 4, 4, "$64 \\times 112 \\times 112$")
          + stage(360, YC - 48, 4, 4, 4, s, COL.inp, e1 * 16, on2 ? [2 * (p2 % 2), 2 * Math.floor(p2 / 2), 2, 2] : null)) + pl(360, 4, 4, "$112 \\times 112 = 12{,}544$ places", 12544, seg(e1, .9, 1));
        o += gop(e0 * sh2, arrow(506, 592, YC) + op(549, "$3 \\times 3$ max-pool", "stride 2", 2.6) + hd(600, 2, 4, "$64 \\times 56 \\times 56$")
          + stage(600, YC - 24, 2, 2, 4, s, COL.inp, e2 * 4, null)) + pl(600, 2, 4, "$56 \\times 56 = 3{,}136$ places", 3136, seg(e2, .9, 1)); }
      else o += gop(e0 * Math.max(.25, Math.min(1, e1 * 8)), arrow(268, 432, YC) + op(350, "$4 \\times 4$ conv", "stride 4", 3.4) + hd(440, 2, 6, "$96 \\times 56 \\times 56$")
        + stage(440, YC - 24, 2, 2, 6, s, COL.inp, e1 * 4, null)) + pl(440, 2, 6, "$56 \\times 56 = 3{,}136$ places", 3136, seg(e1, .9, 1));
      o += gop(e3, small(946, YF, "16 times fewer places", 12.5, G2, end + ";font-weight:700") + small(946, YF + 19, "for every later kernel", 12.5, G2, end + ";font-weight:650"));
      return o; };
    const NAME = v => kind === "res" ? (v <= 0 ? "start" : v < 1 ? "the conv" : v < 2 ? "the pool" : "done") : (v <= 0 ? "start" : v < 1 ? "the conv" : "done");
    shell(root, "tm1", K.card("tm1", 30, 66, 940, 380) + head(54, 98, "A cube is 28 × 28 pixels, 16 channels") + slider("tm1-q", 384, 70, 300, "Scan", 50, "t") + chips("st", [["res", "ResNet stem"], ["cnx", "ConvNeXt stem"]], 946, 80, 12) + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[4], [1], [3], [5], [7, 8]], dur: [2200, 4200, 2600, 2200, 3200], rest: "The face of a block is its spatial dimension: height by width. Depth is channels.",
      say: ["An image: 224 by 224 pixels on its face, and only three channels deep.", "The kernel steps two pixels at a time: 2 by 2 cubes of the image fill one cube, 64 deep.", "A max-pool with stride 2 does it again: 2 by 2 cubes into one.",
            "Two layers in, the face is a sixteenth of the image. Every later layer is cheap.", "A newer stem takes one step: patches of 4 by 4 pixels, stride 4."],
      onReset: () => { kind = "res"; uq = 0; user = false; prev = -2; if (mK) mK("res"); if (sl) sl.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; kind = k === 4 ? "cnx" : "res"; if (mK) mK(kind); }
        const q = user ? uq : k < 1 ? 0 : k === 1 ? a.p(1) : k === 2 ? 1 + a.p(2) : k === 3 ? 2 : a.p(4);
        if (!user && sl) sl.set(Math.round(q * 50) / 50, true);
        root.querySelector(".h-p").innerHTML = fig(Math.min(q, kind === "res" ? 2 : 1), user || k > 0 ? 1 : k === 0 ? ease(seg(a.p(0), .05, .6)) : 0, user ? +(q >= (kind === "res" ? 2 : 1)) : k === 3 ? seg(a.p(3), .1, .6) : k === 4 ? seg(a.p(4), .9, 1) : 0); }});
    mK = wireChips(root, "st", v => { kind = v; user = true; uq = v === "res" ? 2 : 1; if (sl) sl.set(uq, true); api.paint(); }); mK("res");
    sl = wireSlider(root, "tm1-q", {min: 0, max: 2, value: 0, step: .02, fmt: NAME, onInput: v => { uq = v; user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- the bottleneck block of ResNet-50, first stage: 256 -> w -> w -> 256, each of its three convolutions scanned ---------- */
  (() => {
    const root = host("cn-terms", "tm2");
    if (!root) return;
    const WV = [32, 64, 128, 256], VL = ["$32 \\times 56 \\times 56$", "$64 \\times 56 \\times 56$", "$128 \\times 56 \\times 56$", "$256 \\times 56 \\times 56$"], C1 = ["$256 \\cdot 32 = 8{,}192$ weights", "$256 \\cdot 64 = 16{,}384$ weights", "$256 \\cdot 128 = 32{,}768$ weights", "$256 \\cdot 256 = 65{,}536$ weights"], C2 = ["$9 \\cdot 32 \\cdot 32 = 9{,}216$ weights", "$9 \\cdot 64 \\cdot 64 = 36{,}864$ weights", "$9 \\cdot 128 \\cdot 128 = 147{,}456$ weights", "$9 \\cdot 256 \\cdot 256 = 589{,}824$ weights"], C3 = ["$32 \\cdot 256 = 8{,}192$ weights", "$64 \\cdot 256 = 16{,}384$ weights", "$128 \\cdot 256 = 32{,}768$ weights", "$256 \\cdot 256 = 65{,}536$ weights"];
    const s = 20, YT = 216, XS = [64, 300, 500, 700], dpx = n => n * s * DX, PLAIN = 9 * 256 * 256, NARROW = "#cfeed4"; let wi = 1, uq = 0, user = false, prev = -2, sl = null, sq = null;
    const fig = (q, e0, eP, eR) => { const w = WV[wi], d = w / 32, dz = [8, d, d, 8], tot = 256 * w + 9 * w * w + w * 256, lab = ["$256 \\times 56 \\times 56$", VL[wi], VL[wi], "$256 \\times 56 \\times 56$"], ops = ["$1 \\times 1$ conv", "$3 \\times 3$ conv, padding 1", "$1 \\times 1$ conv"], cnt = [C1[wi], C2[wi], C3[wi]];
      let o = DEFS;
      for (let i = 0; i < 4; i++) { const eIn = i ? prog(q, i - 1) : 1, eOut = i < 3 ? prog(q, i) : 0, on = eOut > 0 && eOut < 1, p = at(eOut, 16), pi = p % 4, pj = Math.floor(p / 4), sh = i ? Math.max(.25, Math.min(1, eIn * 8)) : 1;
        const win = !on ? null : i === 1 ? [pi - 1, pj - 1, 3, 3] : [pi, pj, 1, 1];
        if (i) { const x1 = XS[i - 1] + 80 + dpx(dz[i - 1]) + 8, xm = (XS[i - 1] + 80 + XS[i]) / 2 + 18;
          o += gop(e0 * sh, arrow(x1, XS[i] - 8, YT + 40) + small(xm, YT + 118, ops[i - 1], 12.5, INK, mid + ";font-weight:650") + small(xm, YT + 136, cnt[i - 1], 12.5, MUTED, mid)); }
        o += gop(e0 * sh, small(f1(XS[i] + (4 * s + dz[i] * s * DX) / 2), f1(YT + 8 * s * DY - 9), lab[i], 12.5, dz[i] < 8 ? G2 : B[2], mid + ";font-weight:650") + stage(XS[i], YT, 4, 4, dz[i], s, dz[i] < 8 ? NARROW : COL.inp, i ? eIn * 16 : 16, win)); }
      // the weights: this block against one 3 x 3 layer that keeps all 256 channels
      const bw = v => v / 720896 * 500, yb = 398, eB = seg(prog(q, 2), .9, 1);
      o += gop(eP, small(222, yb + 12, "one plain $3 \\times 3$ layer", 12.5, B[2], end + ";font-weight:650") + `<rect x="230" y="${yb}" width="${f1(bw(PLAIN))}" height="14" rx="4" fill="${B[3]}"/>` + mono(238 + bw(PLAIN), yb + 12, cm(PLAIN), 12.5, B[2], "font-weight:700"))
        + gop(eB, small(222, yb + 36, "the bottleneck block", 12.5, G2, end + ";font-weight:650") + `<rect x="230" y="${yb + 24}" width="${f1(bw(tot))}" height="14" rx="4" fill="${G2}"/>` + mono(238 + bw(tot), yb + 36, cm(tot), 12.5, G2, "font-weight:700"))
        + gop(eR, small(946, yb + 36, tot < PLAIN ? (PLAIN / tot).toFixed(1) + " times fewer" : "no saving at this width", 13.5, INK, end + ";font-weight:700"));
      return o; };
    shell(root, "tm2", K.card("tm2", 30, 66, 940, 380) + head(54, 98, "A cube is 32 channels") + slider("tm2-w", 280, 70, 300, "Width", 62, "p") + slider("tm2-q", 616, 70, 330, "Scan", 50, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 2, code: [[1], [3], [4], [5], [7, 8]], dur: [2400, 4200, 4200, 4200, 2200], rest: "Deep in the network a volume has many channels. A 3 × 3 kernel on all of them is costly.",
      say: ["256 channels arrive. One 3 × 3 layer at this width needs 589,824 weights.", "A 1 × 1 kernel visits every pixel and squeezes the depth: this is the bottleneck.", "The costly 3 × 3 kernel reads the narrow volume only; at the edges it hangs over, on padding.",
            "A second 1 × 1 kernel visits every pixel and brings the depth back to 256.", "Three layers for a fraction of the weights. Drag Width to change the squeeze."],
      onReset: () => { wi = 1; uq = 0; user = false; prev = -2; if (sl) sl.set(1, true); if (sq) sq.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; wi = 1; if (sl) sl.set(1, true); }
        const q = user ? uq : k < 1 ? 0 : k <= 3 ? k - 1 + a.p(k) : 3;
        if (!user && sq) sq.set(Math.round(q * 50) / 50, true);
        root.querySelector(".h-p").innerHTML = fig(q, user || k > 0 ? 1 : k === 0 ? ease(seg(a.p(0), .05, .5)) : 0, user || k > 0 ? 1 : k === 0 ? seg(a.p(0), .5, .9) : 0, user ? +(q >= 3) : k === 4 ? seg(a.p(4), .1, .6) : 0); }});
    sl = wireSlider(root, "tm2-w", {min: 0, max: 3, value: 1, step: 1, fmt: v => WV[Math.round(v)] + " channels", onInput: v => { wi = Math.round(v); if (!user) { user = true; uq = 3; if (sq) sq.set(3, true); } api.paint(); }});
    sq = wireSlider(root, "tm2-q", {min: 0, max: 3, value: 0, step: .02, fmt: v => v <= 0 ? "start" : v < 1 ? "squeeze" : v < 2 ? "3 × 3" : v < 3 ? "expand" : "done", onInput: v => { uq = v; user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- the expansion factor over the four stages of a ResNet ---------- */
  (() => {
    const root = host("cn-terms", "tm3");
    if (!root) return;
    const SH = ["stage 1: $56 \\times 56$", "stage 2: $28 \\times 28$", "stage 3: $14 \\times 14$", "stage 4: $7 \\times 7$"], R4 = ["$256 / 64 = 4$", "$512 / 128 = 4$", "$1024 / 256 = 4$", "$2048 / 512 = 4$"], R1 = ["$64 / 64 = 1$", "$128 / 128 = 1$", "$256 / 256 = 1$", "$512 / 512 = 1$"];
    const s = 9, XS = [70, 300, 520, 730], YA = 190, YB = 340, FA = [8, 4, 2, 1]; let net = "50", user = false, prev = -2, mN = null;
    const fig = st => { const fx = net === "50" ? 4 : 1; let o = DEFS;
      for (let i = 0; i < 4; i++) { const x = XS[i], f = FA[i], wz = 1 << i, oz = wz * fx, eA = st.eA(i), eB = st.eB(i);
        o += gop(eA, small(x + f * s / 2 + wz * s * DX, 132, SH[i], 12.5, INK, "text-anchor:middle;font-weight:650") + C.cap(x, YA, f, wz, s, (64 << i) + " channels inside", G2) + vol(x, YA, f, f, wz, s, "#cfeed4"));
        o += gop(Math.min(1, eB * 5), C.cap(x, YB, f, oz, s, (64 << i) * fx + " channels out", B[2]) + vol(x, YB, f, f, Math.max(1, Math.round(oz * eB)), s, COL.inp)
          ) + gop(seg(eB, .85, 1), small(x + f * s + wz * s * DX + 14, YA + 18, (fx === 4 ? R4 : R1)[i], 13.5, INK, "font-weight:700")); }
      return o; };
    shell(root, "tm3", K.card("tm3", 30, 66, 940, 380) + head(54, 98, "Four stages to scale: a cube is 7 × 7 pixels and 64 channels") + chips("net", [["50", "ResNet-50, 101, 152"], ["18", "ResNet-18, 34"]], 946, 80, 12) + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 3, code: [[5], [1], [6, 7], [2, 3]], dur: [2200, 3200, 3600, 2600], rest: "After a bottleneck the channels come back. By how much is a number with a name.",
      say: ["Stage 1: the narrow layer inside each block is 64 channels deep.", "1 × 1 kernels add channel after channel to the output. Out over inside: the expansion factor.", "Each later stage halves height and width and doubles the channels; the factor stays.",
            "ResNet-18 and 34 use plain blocks: output and width are equal, so the factor is 1."],
      onReset: () => { net = "50"; user = false; prev = -2; if (mN) mN("50"); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; net = k === 3 ? "18" : "50"; if (mN) mN(net); }
        const Pm = m => k > m ? 1 : k === m ? a.p(m) : 0, one = () => 1;
        root.querySelector(".h-p").innerHTML = fig(user || k === 3 ? {eA: one, eB: one} : {eA: i => i === 0 ? ease(seg(Pm(0), .05, .6)) : ease(seg(Pm(2), .05 + (i - 1) * .12, .45 + (i - 1) * .12)), eB: i => i === 0 ? seg(Pm(1), .05, .9) : seg(Pm(2), .3 + (i - 1) * .1, .8 + (i - 1) * .1)}); }});
    mN = wireChips(root, "net", v => { net = v; user = true; api.paint(); }); mN("50");
    api.paint();
  })();
}
