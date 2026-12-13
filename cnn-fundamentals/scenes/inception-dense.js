import { getKits } from "./kit.js";

/* CN:L two more blocks: the Inception block of GoogLeNet (several kernel sizes side by side, concatenated; 1 x 1 layers make it affordable)
   and dense connectivity (DenseNet: every layer reads all the feature maps before it and adds a few channels of its own). Volumes are to scale: one cube is 32 channels deep. */
export function initialize(slide) {
  const { P, C } = getKits(slide);
  const {K, TONE, ease, f1, sans, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, chips, wireChips, slider, wireSlider, gop} = P;
  const {block, COL, DEFS, DX, DY, LINE, FC, G2, arrow} = C, B = TONE.b, KT = "#3fb65c", EMPTY = "#fbf8f0", cm = v => v.toLocaleString("en-US");
  const FC8 = FC.concat([["#cfe3f5", "#2f5f8f"], ["#f3d2e6", "#8f3a70"]]);
  const prog = (q, k) => Math.max(0, Math.min(1, q - k)), at = (e, n) => Math.min(n - 1, Math.floor(e * n));
  /* a volume being filled; win = the cubes of its face under the kernel of the layer that reads it (a small kernel hangs over the edge, a large one is cut at the face); dz: depth of a layer in cubes */
  const vol = (x, y, n, nz, s, base, fillN, win, dz = 1) => { const inW = (i, j) => !!win && i >= win[0] && i < win[0] + win[2] && j >= win[1] && j < win[1] + win[3], m = Math.floor(fillN);
    let h = block(x, y, n, n, nz, s, (i, j) => { const q = j * n + i, c = q < m ? base : q === m ? mix(EMPTY, base, fillN - m) : EMPTY; return inW(i, j) ? mix(c, KT, .45) : c; }, {sw: .8, dots: inW, dz});
    if (win) { const a = Math.max(0, win[0]), b = Math.max(0, win[1]), c = Math.min(n, win[0] + win[2]), d = Math.min(n, win[1] + win[3]), ov = win[2] <= 3;
      h += ov ? `<rect x="${f1(x + win[0] * s)}" y="${f1(y + win[1] * s)}" width="${win[2] * s}" height="${win[3] * s}" fill="none" stroke="${G2}" stroke-width="2.2"/>` : `<rect x="${f1(x + a * s)}" y="${f1(y + b * s)}" width="${(c - a) * s}" height="${(d - b) * s}" fill="none" stroke="${G2}" stroke-width="2.2"/>`; }
    return h; };
  const win = (e, n, k) => { const p = at(e, n * n), r = (k - 1) / 2; return [p % n - r, Math.floor(p / n) - r, k, k]; };
  const capv = (x, y, f, d, s, t, c, size = 12.5) => small(f1(x + (f + d * s * DX) / 2), f1(y + d * s * DY - 7), t, size, c, mid + ";font-weight:650");

  /* ---------- the Inception block (3a of GoogLeNet): 192 channels in, four branches, 256 out ---------- */
  const s = 12, n = 4, f = n * s, IX = 56, YR = [116, 204, 292, 388], CYI = 276, X1 = 204, XMID = 300, XOUT = 474, CX = 706, IR = IX + f + 6 * s * DX;
  /* two: the two layers with the 1 x 1 in place; one: the branch without it; mid, out: channels; nout: channels out without it; w: weights [without, with] */
  const BR = [{col: FC[0], out: 64, nout: 64, one: ["$1 \\times 1$ conv", 1], w: [12288, 12288]},
    {col: FC[1], mid: 96, out: 128, nout: 128, two: [["$1 \\times 1$ conv", 1], ["$3 \\times 3$ conv", 3]], one: ["$3 \\times 3$ conv", 3], w: [221184, 129024]},
    {col: FC[2], mid: 16, out: 32, nout: 32, two: [["$1 \\times 1$ conv", 1], ["$5 \\times 5$ conv", 5]], one: ["$5 \\times 5$ conv", 5], w: [153600, 15872]},
    {col: FC[3], mid: 192, out: 32, nout: 192, two: [["$3 \\times 3$ max-pool", 3], ["$1 \\times 1$ conv", 1]], one: ["$3 \\times 3$ max-pool", 3], w: [0, 6144]}];
  const OFF = [0, 2, 6, 7];
  const lab = (x1, x2, yc, t, al) => gop(al, arrow(x1, x2, yc) + small(f1((x1 + x2) / 2 - 3), f1(yc - 8), t, 12, INK, mid + ";font-weight:650"));
  /* st: e[b] (how far branch b has run), r[b] (1: with its 1 x 1 layer, 0: without), eC (the four outputs slide together), e0, mode "cat" | "bars" */
  const inc = st => { const cat = st.mode === "cat", X1 = cat ? 222 : 214, XMID = cat ? 332 : 322, XOUT = cat ? 532 : 520, CX = 792; let o = DEFS, winIn = null, outs = [];
    BR.forEach((b, r) => { const yr = YR[r], yc = yr + f / 2, rr = b.two ? st.r[r] : 0, e = st.e[r], two = b.two && rr >= .5, e1 = two ? seg(e, 0, .48) : e, e2 = two ? seg(e, .52, 1) : e, on1 = e1 > 0 && e1 < 1, on2 = two && e2 > 0 && e2 < 1, sh = st.e0 * (e > 0 ? 1 : .42);
      if (on1) winIn = win(e1, n, two ? b.two[0][1] : b.one[1]);
      o += gop(st.e0 * (e > 0 ? .9 : .5), `<path d="M${f1(IR + 6)} ${CYI}C${f1(IR + 40)} ${CYI} ${X1 - 46} ${yc} ${X1 - 8} ${yc}" fill="none" stroke="#aab6c8" stroke-width="1.2"/>`);
      const md = b.mid ? b.mid / 32 : 0, od = Math.max(1, Math.round(lerp(b.nout, b.out, rr) / 32)), chOut = Math.round(lerp(b.nout, b.out, rr) / 16) * 16;
      if (b.two && rr > 0) { const mz = md < 1 ? 1 : md, dz = md < 1 ? md : 1;
        o += lab(X1, XMID - 8, yc, b.two[0][0], sh * rr) + gop(sh * rr, capv(XMID, yr, f, md, s, String(b.mid), b.col[1]) + vol(XMID, yr, n, mz, s, mix("#ffffff", b.col[0], .55), e1 * n * n, on2 ? win(e2, n, b.two[1][1]) : null, dz))
          + lab(XMID + f + md * s * DX + 8, XOUT - 8, yc, b.two[1][0], sh * rr); }
      if (!b.two || rr < 1) o += lab(X1, XOUT - 8, yc, b.one[0], sh * (b.two ? 1 - rr : 1));
      outs.push({r, od, fill: e2 * n * n, sh, ch: chOut, yr}); });
    /* the outputs: in their rows, or sliding together into one volume */
    if (st.mode === "cat") { const ty = CYI - f / 2; o += gop(st.e0 * (st.eC > 0 ? .9 : .5), BR.map((b, r) => `<path d="M${f1(XOUT + f + outs[r].od * s * DX + 8)} ${YR[r] + f / 2}C${CX - 70} ${YR[r] + f / 2} ${CX - 60} ${CYI} ${CX - 14} ${CYI}" fill="none" stroke="#aab6c8" stroke-width="1.2"/>`).join(""));
      if (st.eC < 1) o += gop(st.e0 * (1 - st.eC) * .9, Array.from({length: 8}, (_, q) => `<rect x="${f1(CX + q * s * DX)}" y="${f1(ty + q * s * DY)}" width="${f}" height="${f}" fill="none" stroke="#9aa8bc" stroke-width="1" stroke-dasharray="4 4"/>`).join(""));
      for (let r = 3; r >= 0; r--) { const u = ease(seg(st.eC, r * .1, .6 + r * .1)), x = lerp(XOUT, CX + OFF[r] * s * DX, u), y = lerp(outs[r].yr, ty + OFF[r] * s * DY, u);
        o += gop(outs[r].sh, capv(XOUT, outs[r].yr, f, outs[r].od, s, String(BR[r].out), BR[r].col[1]))
          + (u > .05 ? gop(st.e0 * .34, vol(XOUT, outs[r].yr, n, outs[r].od, s, BR[r].col[0], n * n, null)) : "")
          + gop(outs[r].sh, vol(x, y, n, outs[r].od, s, BR[r].col[0], outs[r].fill, null)); }
      o += gop(st.e0 * seg(st.eC, .85, 1), capv(CX, ty, f, 8, s, "$256 \\times 28 \\times 28$", G2) + small(CX + (f + 8 * s * DX) / 2, ty + f + 20, "64 + 128 + 32 + 32", 12.5, INK, mid + ";font-weight:650") + small(CX + (f + 8 * s * DX) / 2, ty + f + 37, "concatenated along the channels", 12, MUTED, mid)); }
    else { const BX = 664, BW = 262, tw = BR.reduce((t, b, r) => t + lerp(b.w[0], b.w[1], b.two ? st.r[r] : 1), 0), tc = outs.reduce((t, v) => t + v.ch, 0);
      outs.forEach(v => { const b = BR[v.r], w = lerp(b.w[0], b.w[1], b.two ? st.r[v.r] : 1), yc = v.yr + f / 2;
        o += gop(v.sh, capv(XOUT, v.yr, f, v.od, s, String(v.ch), b.col[1]) + vol(XOUT, v.yr, n, v.od, s, b.col[0], v.fill, null))
          + gop(st.e0, `<rect x="${BX}" y="${yc - 7}" width="${BW}" height="14" rx="4" fill="#eef1f6"/>` + (w > 0 ? `<rect x="${BX}" y="${yc - 7}" width="${f1(Math.max(3, w / 221184 * BW))}" height="14" rx="4" fill="${b.col[1]}"/>` : "") + mono(BX, yc - 13, cm(Math.round(w)) + " weights", 12.5, b.col[1], "font-weight:700")); });
      o += gop(st.e0, small(BX, YR[0] - 12, cm(Math.round(tw)) + " weights, " + tc + " channels out", 13.5, INK, "font-weight:700")); }
    o += gop(st.e0, capv(IX, CYI - f / 2, f, 6, s, "$192 \\times 28 \\times 28$", B[2]) + vol(IX, CYI - f / 2, n, 6, s, COL.inp, n * n, winIn));
    return o; };
  (() => {
    const root = host("cn-inc", "in1");
    if (!root) return;
    let uq = 0, user = false, prev = -2, sq = null;
    shell(root, "in1", K.card("in1", 30, 66, 940, 380) + head(54, 98, "Block 3a of GoogLeNet. One cube: 32 channels") + slider("in1-q", 590, 70, 356, "Scan", 50, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[1, 11], [3], [4, 5], [6, 7], [8, 9, 10], [12, 13]], dur: [2400, 3400, 4800, 4800, 4800, 3400], rest: "Which kernel size is right for a layer? GoogLeNet's answer: do not choose.",
      say: ["One input, four branches side by side. Each looks at it in its own way.", "Branch one: a 1 × 1 kernel. 64 channels out.", "Branch two: a 1 × 1 kernel first cuts 192 channels to 96; then a 3 × 3 kernel makes 128.",
            "Branch three: down to 16 channels, then a 5 × 5 kernel. 32 channels out.", "Branch four: a 3 × 3 max-pool, which keeps all 192 channels, then a 1 × 1 kernel down to 32.", "All four keep height and width, so their outputs stack along the channels: 256."],
      onReset: () => { uq = 0; user = false; prev = -2; if (sq) sq.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; }
        const q = user ? uq : k < 1 ? 0 : k - 1 + a.p(k);
        if (!user && sq) sq.set(Math.round(q * 50) / 50, true);
        root.querySelector(".h-p").innerHTML = inc({e: [0, 1, 2, 3].map(b => prog(q, b)), r: [1, 1, 1, 1], eC: prog(q, 4), e0: user || k > 0 ? 1 : k === 0 ? lerp(.5, 1, ease(seg(a.p(0), .05, .5))) : .5, mode: "cat"}); }});
    sq = wireSlider(root, "in1-q", {min: 0, max: 5, value: 0, step: .02, fmt: v => v <= 0 ? "start" : v < 4 ? "branch " + (Math.floor(v) + 1) : v < 5 ? "concat" : "done", onInput: v => { uq = v; user = true; api.paint(); }});
    api.paint();
  })();
  (() => {
    const root = host("cn-inc", "in2");
    if (!root) return;
    let md = "nv", user = false, prev = -2, mM = null;
    const SAY = {nv: "Without the 1 × 1 layers: 387,072 weights, and 416 channels go on to the next block.", rd: "With them: 163,328 weights and 256 channels out, for the same four views of the input."};
    shell(root, "in2", K.card("in2", 30, 66, 940, 380) + head(54, 98, "The same block. One cube: 32 channels") + chips("md", [["nv", "without 1 × 1"], ["rd", "with 1 × 1"]], 946, 80, 12) + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 2, code: [[1, 3, 5], [2], [4], [5, 6], [7]], dur: [2800, 3200, 3200, 3200, 2800], rest: "Large kernels on 192 channels are costly. What do the small 1 × 1 layers change?",
      say: ["Without them the 3 × 3 and 5 × 5 kernels read all 192 channels, and pooling passes 192 on.", "A 1 × 1 layer before the 3 × 3 kernel: it now reads 96 channels. 221,184 weights become 129,024.", "The same before the 5 × 5 kernel, down to 16 channels: 153,600 become 15,872.",
            "After the pooling a 1 × 1 layer turns 192 channels into 32. It costs 6,144 weights.", "Less than half the weights, and 256 channels out where there were 416."],
      onReset: () => { md = "nv"; user = false; prev = -2; if (mM) mM("nv"); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; md = k >= 4 ? "rd" : "nv"; if (mM) mM(md); }
        const rr = b => user ? +(md === "rd") : k > b ? 1 : k === b ? ease(seg(a.p(b), .1, .8)) : 0;
        root.querySelector(".h-p").innerHTML = inc({e: [1, 1, 1, 1], r: [1, rr(1), rr(2), rr(3)], eC: 0, e0: user || k >= 0 ? 1 : .5, mode: "bars"});
        return user ? {say: SAY[md], code: md === "rd" ? [2, 4, 6, 7] : [1, 3, 5]} : null; }});
    mM = wireChips(root, "md", v => { md = v; user = true; api.paint(); }); mM("nv");
    api.paint();
  })();

  /* ---------- a dense block (the first of DenseNet-121): a stack of feature maps that every layer reads whole and extends by 32 channels ---------- */
  (() => {
    const root = host("cn-dense", "dn1");
    if (!root) return;
    const STK = ["$64 \\times 56 \\times 56$", "$96 \\times 56 \\times 56$", "$128 \\times 56 \\times 56$", "$160 \\times 56 \\times 56$", "$192 \\times 56 \\times 56$", "$224 \\times 56 \\times 56$", "$256 \\times 56 \\times 56$"];
    const C1 = ["$64 \\cdot 128 = 8{,}192$", "$96 \\cdot 128 = 12{,}288$", "$128 \\cdot 128 = 16{,}384$", "$160 \\cdot 128 = 20{,}480$", "$192 \\cdot 128 = 24{,}576$", "$224 \\cdot 128 = 28{,}672$"], WL = [45056, 49152, 53248, 57344, 61440, 65536];
    const s = 22, n = 4, f = n * s, y0 = 276, CY = y0 + f / 2, SX = 56, MX = 344, NX = 606, dx = s * DX, dy = s * DY, BX = 776, BW = 102;
    let uq = 0, user = false, prev = -2, sq = null;
    const stack = (D, w) => { const inW = (i, j) => !!w && i === w[0] && j === w[1];
      return block(SX, y0, n, n, D, s, (i, j, k) => { const c = k < 2 ? COL.inp : FC8[k - 2][0]; return k === 0 && inW(i, j) ? mix(c, KT, .45) : c; }, {sw: .8, dots: (i, j, k) => k === 0 && inW(i, j)})
        + (w ? `<rect x="${SX + w[0] * s}" y="${y0 + w[1] * s}" width="${s}" height="${s}" fill="none" stroke="${G2}" stroke-width="2.2"/><path d="M${f1(SX + (w[0] + 1) * s)} ${f1(y0 + w[1] * s)}l${f1(D * dx)} ${f1(D * dy)}" stroke="${G2}" stroke-width="1.6" stroke-dasharray="3 3"/>` : ""); };
    const fig = (q, e0) => { const L = Math.min(6, Math.floor(q)), e = L < 6 ? q - L : 0, D = 2 + L, e1 = seg(e, 0, .32), e2 = seg(e, .34, .66), e3 = seg(e, .7, 1), lc = FC8[Math.min(5, L)];
      const w1 = e1 > 0 && e1 < 1 ? win(e1, n, 1) : null, sx = SX + f + D * dx;
      const tx = SX + D * dx, ty = y0 + D * dy, uF = ease(e3), flyS = e3 > 0 && e3 < 1 ? vol(lerp(NX, tx, uF), lerp(y0, ty, uF) - 84 * Math.sin(Math.PI * uF), n, 1, s, lc[0], n * n, null) : "";
      let o = DEFS + (uF > .8 ? flyS : "") + gop(e0, stack(D, w1) + small(SX + f / 2, y0 + f + 20, STK[L], 12.5, B[2], mid + ";font-weight:650") + small(SX + f / 2, y0 + f + 37, "the stack so far", 12, MUTED, mid));
      /* the layer: a 1 x 1 kernel on the whole stack, then a 3 x 3 kernel; 32 new channels come out */
      const xa = (sx + 8 + MX - 8) / 2, xb = (MX + f + 4 * dx + 8 + NX - 8) / 2;
      o += gop(e0, arrow(sx + 8, MX - 8, CY) + small(xa, y0 + f + 20, "$1 \\times 1$ conv", 12.5, INK, mid + ";font-weight:650") + small(xa, y0 + f + 37, C1[Math.min(5, L)], 12.5, MUTED, mid)
        + capv(MX, y0, f, 4, s, "$128 \\times 56 \\times 56$", INK) + vol(MX, y0, n, 4, s, "#e3e8f0", e3 > 0 ? n * n : e1 * n * n, e2 > 0 && e2 < 1 ? win(e2, n, 3) : null)
        + arrow(MX + f + 4 * dx + 8, NX - 8, CY) + small(xb, y0 + f + 20, "$3 \\times 3$ conv", 12.5, INK, mid + ";font-weight:650") + small(xb, y0 + f + 37, "$9 \\cdot 128 \\cdot 32 = 36{,}864$", 12.5, MUTED, mid)
        + capv(NX, y0, f, 1, s, "32 new channels", lc[1]));
      /* the way back: the new channels join the stack */
      const pth = `M${NX + f / 2} ${f1(y0 - 34)}C${NX + f / 2} ${y0 - 150} ${f1(tx + f / 2 + 30)} ${y0 - 150} ${f1(tx + f / 2 + 8)} ${f1(ty - 12)}`;
      o += gop(e0, `<path d="${pth}" fill="none" stroke="${e3 > 0 ? lc[1] : "#c3cedd"}" stroke-width="1.5" stroke-dasharray="5 4"/><path d="M${f1(tx + f / 2 + 6)} ${f1(ty - 4)}l-1.5 -10.5l9 5.2Z" fill="${e3 > 0 ? lc[1] : "#c3cedd"}"/>`
        + small((NX + f / 2 + tx + f / 2) / 2 + 10, y0 - 134, "concatenate: the new channels join the stack", 12.5, e3 > 0 ? lc[1] : "#8a97ab", mid + ";font-weight:650"));
      if (e3 > 0 && e3 < 1) o += gop(e0, vol(NX, y0, n, 1, s, EMPTY, 0, null)) + (uF > .8 ? "" : flyS);
      else o += gop(e0, vol(NX, y0, n, 1, s, lc[0], e2 * n * n, null));
      /* what each layer costs */
      o += gop(e0, small(BX + BW / 2 - 20, CY - 106, L >= 6 ? "331,776 weights in six layers" : "weights of each layer", 12.5, INK, mid + ";font-weight:650"));
      WL.forEach((w, i) => { const y = CY - 88 + i * 30, d = i < L || (i === L && e3 >= 1); o += gop(e0 * (d ? 1 : .5), small(BX - 8, y + 11, "layer " + (i + 1), 12, d ? FC8[i][1] : "#8a97ab", end + ";font-weight:650") + `<rect x="${BX}" y="${y}" width="${BW}" height="14" rx="4" fill="#eef1f6"/>`
        + (d ? `<rect x="${BX}" y="${y}" width="${f1(w / 65536 * BW)}" height="14" rx="4" fill="${FC8[i][1]}"/>` + mono(BX + BW + 8, y + 11.5, cm(w), 12.5, FC8[i][1], "font-weight:700") : "")); });
      return o; };
    shell(root, "dn1", K.card("dn1", 30, 66, 940, 380) + head(54, 98, "One cube: 32 channels") + slider("dn1-q", 590, 70, 356, "Layer", 56, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[12, 13], [5, 7, 8, 9], [11], [12, 13], [14]], dur: [2400, 5600, 4800, 6800, 2600], rest: "DenseNet never adds outputs together. It keeps every one and hands them all on.",
      say: ["A dense block starts with what comes in: 64 channels, kept as a stack.", "Layer 1 reads the stack and makes 32 new channels, which join the back of the stack.", "Layer 2 reads everything so far, 96 channels, and adds 32 more.",
            "And so on: every layer reads all that came before it and adds its own 32.", "After six layers 64 channels have become 256, and nothing was overwritten on the way."],
      onReset: () => { uq = 0; user = false; prev = -2; if (sq) sq.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; }
        const p = k >= 0 ? a.p(k) : 0, q = user ? uq : k < 1 ? 0 : k === 1 ? (p >= 1 ? 1 : p * .9999) : k === 2 ? (p >= 1 ? 2 : 1 + p * .9999) : k === 3 ? (p >= 1 ? 6 : 2 + 4 * p * .9999) : 6;
        if (!user && sq) sq.set(Math.round(q * 50) / 50, true);
        root.querySelector(".h-p").innerHTML = fig(q, user || k > 0 ? 1 : k === 0 ? lerp(.5, 1, ease(seg(a.p(0), .05, .5))) : .5); }});
    sq = wireSlider(root, "dn1-q", {min: 0, max: 6, value: 0, step: .02, fmt: v => v <= 0 ? "start" : v >= 6 ? "done" : "layer " + (Math.floor(v) + 1), onInput: v => { uq = v; user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- who reads whom: a plain chain, a residual network, dense connectivity ---------- */
  (() => {
    const root = host("cn-dense", "dn2");
    if (!root) return;
    const s = 13, n = 3, f = n * s, YN = 250, yc = YN + f / 2, XN = i => 84 + i * 132, s2 = 16, f2 = 3 * s2, PX = 452, PY = 408;
    const XL = ["$x_0$", "$x_1$", "$x_2$", "$x_3$", "$x_4$", "$x_5$", "$x_6$"];
    let mode = "dense", L = 6, sel = 6, user = false, prev = -2, sl = null, mM = null;
    const dep = (md, i) => md === "dense" && i > 0 ? 1 : 2, ncol = i => i === 0 ? [COL.inp, B[2]] : FC8[i - 1];
    /* st: md, Lf (how many layers are there, may be fractional while the connections of a layer draw in), sel */
    const fig = st => { const md = st.md, Lf = st.Lf, Lc = Math.ceil(Lf - 1e-9), se = Math.max(1, Math.min(Lc, st.sel)); let o = DEFS, cnt = 0;
      const topx = i => XN(i) + f / 2 + dep(md, i) * s * DX, topy = i => YN + dep(md, i) * s * DY - 3, xm = i => (XN(i - 1) + f + dep(md, i - 1) * s * DX + XN(i)) / 2 - (md === "residual" ? 8 : 0);
      for (let i = 0; i <= 6; i++) { const on = i <= Lc, c = ncol(i);
        o += gop(on ? 1 : .3, `<g data-n="${i}" style="cursor:pointer">` + block(XN(i), YN, n, n, dep(md, i), s, () => c[0], {sw: .8}) + `</g>` + small(XN(i) + f / 2, YN + f + 19, XL[i], 13.5, c[1], mid + ";font-weight:700"));
        if (i > 0) { const e = Math.max(0, Math.min(1, Lf - (i - 1))), hot = i === se, x1 = XN(i - 1) + f + dep(md, i - 1) * s * DX + 6, x2 = XN(i) - (md === "residual" ? 26 : 6);
          o += gop(on ? 1 : .3, `<path d="M${f1(x1)} ${yc}H${f1(x2 - 7)}" stroke="${hot ? ncol(i - 1)[1] : "#7a8799"}" stroke-width="${hot ? 2.4 : 1.5}"/><path d="M${f1(x2)} ${yc}l-9 -4.6v9.2Z" fill="${hot ? ncol(i - 1)[1] : "#7a8799"}"/>`);
          if (on) cnt++;
          if (md === "residual") { const px = XN(i) - 15; o += gop(on ? e : .3, `<path d="M${f1(topx(i - 1))} ${f1(topy(i - 1))}C${f1(topx(i - 1))} ${YN - 50} ${px} ${YN - 50} ${px} ${f1(yc - 11)}" fill="none" stroke="${hot ? ncol(i - 1)[1] : B[3]}" stroke-width="${hot ? 2.4 : 1.5}"/>`)
              + gop(on ? 1 : .3, `<circle cx="${px}" cy="${yc}" r="8" fill="#fff" stroke="${G2}" stroke-width="1.6"/><path d="M${px - 4.5} ${yc}h9M${px} ${yc - 4.5}v9" stroke="${G2}" stroke-width="1.5"/>`); if (on) cnt++; }
          if (md === "dense") for (let j = 0; j <= i - 2; j++) { const h = 28 + (i - j - 1) * 30, xa = topx(j), ya = topy(j), xb = xm(i), yb = yc - 6;
            if (on && e > 0) { cnt++; o += `<path d="M${f1(xa)} ${f1(ya)}C${f1(xa)} ${f1(ya - h)} ${f1(xb)} ${f1(ya - h)} ${f1(xb)} ${f1(yb)}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${f1((1 - e) * 1000) / 1000}" fill="none" stroke="${ncol(j)[1]}" stroke-width="${hot ? 2.4 : 1.3}" opacity="${hot ? 1 : .7}"/>`; } } } }
      /* what the chosen layer reads, as a stack */
      const src = md === "dense" ? Array.from({length: se}, (_, j) => j) : [se - 1], D = md === "dense" ? se + 1 : 2, rc = k => md === "dense" ? (k < 2 ? ncol(0)[0] : ncol(k - 1)[0]) : md === "residual" && se > 1 ? mix(ncol(se - 1)[0], ncol(se - 2)[0], .5) : ncol(se - 1)[0];
      const chn = md === "dense" ? 64 + 32 * (se - 1) : 64, why = md === "dense" ? "every earlier output, side by side" : md === "residual" ? "the layer before plus its skip, added" : "only the layer before";
      o += small(PX + (f2 + D * s2 * DX) / 2, PY + D * s2 * DY - 26, "layer " + se + " reads " + chn + " channels", 13.5, INK, mid + ";font-weight:700") + small(PX + (f2 + D * s2 * DX) / 2, PY + D * s2 * DY - 9, why, 12.5, MUTED, mid)
        + block(PX, PY, 3, 3, D, s2, (i, j, k) => rc(k), {sw: .8});
      o += small(60, 126, cnt + (cnt === 1 ? " connection" : " connections"), 14.5, INK, "font-weight:700") + small(60, 144, "for " + Lc + (Lc === 1 ? " layer" : " layers"), 12.5, MUTED);
      return o; };
    const SAY = {chain: "A plain network: one connection per layer.", residual: "Residual: a skip round every layer, and the two are added. The width stays.", dense: "Dense: a layer reads every earlier output, side by side. The stack it reads keeps growing."};
    shell(root, "dn2", K.card("dn2", 30, 66, 940, 380) + head(54, 98, "Who reads whom") + chips("md", [["chain", "plain"], ["residual", "residual"], ["dense", "dense"]], 566, 80, 12) + slider("dn2-l", 590, 70, 356, "Layers", 62, "p") + `<g class="h-p"></g>`, []);
    const MD = ["chain", "residual", "dense", "dense", "dense"];
    const api = K.player({root, step: 2, code: [[0], [1], [2], [3, 4, 5, 6], [2]], dur: [2600, 3200, 3400, 5600, 3000], rest: "Three ways to wire the same six layers.",
      say: ["A plain network: every layer reads only the layer before it.", "A residual network adds a skip round each layer. The two are added, so the width stays.", "Dense connectivity: a layer also reads the outputs of all the layers before it.",
            "With six layers that is 21 connections where a plain chain has 6.", "The last layer reads 224 channels, though no layer made more than 32. Features are reused."],
      onReset: () => { mode = "chain"; L = 6; sel = 6; user = false; prev = -2; if (mM) mM("chain"); if (sl) sl.set(6, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; mode = MD[Math.max(0, k)]; sel = k === 2 ? 2 : 6; L = k === 2 ? 2 : 6; if (mM) mM(mode); if (sl) sl.set(L, true); }
        const p = k >= 0 ? a.p(k) : 1, Lf = user ? L : k === 1 ? 6 * ease(seg(p, .05, .8)) : k === 2 ? 2 * ease(seg(p, .1, .8)) : k === 3 ? 2 + 4 * seg(p, .05, .9) : 6;
        if (!user && sl && k === 3) sl.set(Math.max(1, Math.ceil(Lf - 1e-9)), true);
        root.querySelector(".h-p").innerHTML = fig({md: mode, Lf: Math.max(k === 1 || k === 2 ? 0 : 1, Lf), sel: user ? sel : k === 3 ? Math.max(1, Math.ceil(Lf - 1e-9)) : sel});
        return user ? {say: SAY[mode], code: mode === "chain" ? [0] : mode === "residual" ? [1] : [2]} : null; }});
    root.addEventListener("click", ev => { const t = ev.target.closest && ev.target.closest("[data-n]"); if (!t || !root.contains(t)) return; const i = +t.dataset.n; if (i < 1 || i > L) return; sel = i; user = true; api.paint(); });
    mM = wireChips(root, "md", v => { mode = v; user = true; api.paint(); }); mM("chain");
    sl = wireSlider(root, "dn2-l", {min: 1, max: 6, value: 6, step: 1, fmt: v => String(Math.round(v)), onInput: v => { L = Math.round(v); sel = L; user = true; api.paint(); }});
    api.paint();
  })();
}
