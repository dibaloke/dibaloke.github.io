import { getKits } from "./kit.js";

/* CN:I the bottleneck block and the inverted bottleneck. A block is drawn as a row of volumes to scale (every cube is a fixed number of channels deep),
   with its layers between them, each scanning the volume it reads, and the skip as a wire over the row. */
export function initialize(slide) {
  const { P, C } = getKits(slide);
  const {K, TONE, ease, f1, sans, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, chips, wireChips, slider, wireSlider, gop} = P;
  const {block, COL, DEFS, DX, DY, LINE, G2, arrow} = C, B = TONE.b, KT = "#3fb65c", EMPTY = "#fbf8f0", NARROW = "#cfeed4", cm = v => v.toLocaleString("en-US");
  const prog = (q, k) => Math.max(0, Math.min(1, q - k)), at = (e, n) => Math.min(n - 1, Math.floor(e * n));
  const SEG = [TONE.b[1], "#8fd39b", TONE.p[1]];
  /* a volume that a layer is filling; win = [i, j, w, h]: the cubes of its face that the kernel of the NEXT layer covers right now (it may hang over the edge) */
  const stage = (x, y, n, nz, s, base, fillN, win) => { const inW = (i, j) => !!win && i >= win[0] && i < win[0] + win[2] && j >= win[1] && j < win[1] + win[3], m = Math.floor(fillN);
    let h = block(x, y, n, n, nz, s, (i, j) => { const q = j * n + i, c = q < m ? base : q === m ? mix(EMPTY, base, fillN - m) : EMPTY; return inW(i, j) ? mix(c, KT, .45) : c; }, {sw: .8, dots: inW});
    if (win) { const a = Math.max(0, win[0]), b = Math.max(0, win[1]), c = Math.min(n, win[0] + win[2]), d = Math.min(n, win[1] + win[3]), over = win[2] <= 3;      // a small kernel is drawn whole, hanging over the edge; a large one is cut at the face
      h += over ? `<rect x="${f1(x + win[0] * s)}" y="${f1(y + win[1] * s)}" width="${win[2] * s}" height="${win[3] * s}" fill="none" stroke="${G2}" stroke-width="2.4"/>` : `<rect x="${f1(x + a * s)}" y="${f1(y + b * s)}" width="${(c - a) * s}" height="${(d - b) * s}" fill="none" stroke="${G2}" stroke-width="2.4"/>`; }
    return h; };
  /* one block as a row. R: {x0, y (top of the faces), s, n (cubes along a side of the face), gap, lines (label lines under an arrow), vols: [{d, cap, col, tone}], ops: [{name, cnt, note, k}]}
     q: how far the flow has got, counted in layers. Returns the drawing and where things are. */
  const row = (R, q, e0 = 1, hl = -1, scan = null) => { const {s, n, y, vols, ops} = R, f = n * s, dmax = Math.max(...vols.map(v => v.d)), X = [R.x0];
    for (let i = 1; i < vols.length; i++) X.push(X[i - 1] + f + vols[i - 1].d * s * DX + R.gap);
    const yc = y + f / 2, capY = y + dmax * s * DY - 9; let h = "";
    vols.forEach((v, i) => { const eIn = i ? prog(q, i - 1) : 1, eOut = i < ops.length ? prog(q, i) : 0, on = eOut > 0 && eOut < 1, p = at(eOut, n * n), k = i < ops.length ? ops[i].k : 1, r = (k - 1) / 2;
      const sc = scan && scan.op === i && scan.e > 0 && scan.e < 1 ? at(scan.e, n * n) : -1, pp = sc >= 0 ? sc : p;
      const win = on || sc >= 0 ? [pp % n - r, Math.floor(pp / n) - r, k, k] : null, sh = e0 * (i ? Math.max(.3, Math.min(1, eIn * 8)) : 1);
      if (i) { const op = ops[i - 1], x1 = X[i - 1] + f + vols[i - 1].d * s * DX + 8, x2 = X[i] - 8, xm = (x1 + x2) / 2, ring = hl === i - 1;
        h += gop(sh, arrow(x1, x2, yc) + small(f1(xm), y + f + 22, op.name, 12.5, ring ? G2 : INK, mid + ";font-weight:" + (ring ? 700 : 650)) + (R.lines > 1 && op.cnt ? small(f1(xm), y + f + 39, op.cnt, 12.5, MUTED, mid) : "") + (R.lines > 2 && op.note ? small(f1(xm), y + f + 56, op.note, 12, MUTED, mid) : "")); }
      h += gop(sh, small(f1(X[i] + (f + v.d * s * DX) / 2), f1(capY), v.cap, 12.5, v.tone, mid + ";font-weight:650") + stage(X[i], y, n, v.d, s, v.col, i ? eIn * n * n : n * n, win)); });
    const last = vols.length - 1;
    return {h, X, f, yc, capY, right: X[last] + f + vols[last].d * s * DX, top: i => [X[i] + f / 2 + vols[i].d * s * DX, y + vols[i].d * s * DY]}; };
  /* the skip: a wire from the top of volume `from`, over the row, down into the add; lit along its length as e goes from 0 to 1 */
  const wire = (g, x0, wy, nx, e, lab, hl) => { const bx = x0 - 24, d = `M${bx} ${f1(g.yc)}V${wy}H${nx}V${f1(g.yc - 12)}`;
    return arrow(x0 - 32, x0 - 6, g.yc) + `<path d="${d}" fill="none" stroke="#c3cedd" stroke-width="${hl ? 3 : 2}"/>` + (e > 0 ? `<path d="${d}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${f1((1 - e) * 1000) / 1000}" fill="none" stroke="${B[3]}" stroke-width="${hl ? 3.2 : 2}"/>` : "")
      + `<circle cx="${bx}" cy="${f1(g.yc)}" r="3" fill="${e > 0 || hl ? B[3] : "#aab6c8"}"/>` + (lab ? small(f1((bx + nx) / 2), wy - 8, lab, 12.5, e > 0 || hl ? B[2] : "#8a97ab", mid + ";font-weight:650") : ""); };
  const node = (nx, yc, on) => `<circle cx="${nx}" cy="${f1(yc)}" r="11" fill="#fff" stroke="${on ? G2 : "#c3cedd"}" stroke-width="2"/><path d="M${nx - 6} ${f1(yc)}h12M${nx} ${f1(yc - 6)}v12" stroke="${on ? G2 : "#c3cedd"}" stroke-width="1.8"/>`;

  /* ---------- one block, start to end: input, three layers, the skip, the add, and where its weights sit ---------- */
  const blockScene = g => {
    const root = host(g.sid, g.cls);
    if (!root) return;
    const R = g.R, tot = g.w.reduce((a, b) => a + b, 0); let uq = 0, user = false, prev = -2, sq = null;
    const fig = (q, e0, eT) => { const r = row(R, q, e0), nx = Math.round(r.right + 46), eA = prog(q, 3);
      let o = DEFS + r.h + gop(e0, wire(r, R.x0, g.wy, nx, ease(eA), g.wireLab) + arrow(r.right + 8, nx - 13, r.yc) + node(nx, r.yc, eA > 0)
        + (g.endLab ? arrow(nx + 13, nx + 44, r.yc) + small(nx + 50, r.yc + 4.5, g.endLab, 12.5, eA >= 1 ? G2 : "#8a97ab", "font-weight:650") : arrow(nx + 13, nx + 52, r.yc))
        + small(R.x0 - 24, g.wy - 9, g.scale, 12, MUTED));
      /* the weights of the block, layer by layer, as one bar */
      const bx = 230, bw = 520, yb = 398; let x = bx;
      o += gop(e0, small(bx - 8, yb + 12, "weights", 12.5, INK, end + ";font-weight:650") + `<rect x="${bx}" y="${yb}" width="${bw}" height="16" rx="4" fill="#eef1f6"/>`);
      g.w.forEach((w, i) => { const wd = w / tot * bw, e = seg(prog(q, i), .9, 1);
        o += gop(e, `<rect x="${f1(x)}" y="${yb}" width="${f1(wd)}" height="16" fill="${SEG[i]}" stroke="#fff" stroke-width="1"/>` + mono(f1(x + wd / 2), wd > 56 ? yb + 12.5 : yb - 5, cm(w), 12.5, INK, mid + ";font-weight:700")); x += wd; });
      o += gop(eT, small(946, yb + 13, cm(tot) + " in all", 13.5, INK, end + ";font-weight:700"));
      return o; };
    shell(root, g.cls, K.card(g.cls, 30, 66, 940, 380) + head(54, 98, g.title) + slider(g.cls + "-q", 590, 70, 356, "Scan", 50, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: g.step, code: g.code, dur: [2400, 4000, 4200, 4000, 3200, 2600], rest: g.rest, say: g.say,
      onReset: () => { uq = 0; user = false; prev = -2; if (sq) sq.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; }
        const q = user ? uq : k < 1 ? 0 : k <= 4 ? k - 1 + a.p(k) : 4;
        if (!user && sq) sq.set(Math.round(q * 50) / 50, true);
        root.querySelector(".h-p").innerHTML = fig(q, user || k > 0 ? 1 : k === 0 ? lerp(.4, 1, ease(seg(a.p(0), .05, .5))) : .4, user ? +(q >= 4) : k === 5 ? seg(a.p(5), .1, .6) : 0); }});
    sq = wireSlider(root, g.cls + "-q", {min: 0, max: 4, value: 0, step: .02, fmt: v => v <= 0 ? "start" : v < 1 ? g.sl[0] : v < 2 ? g.sl[1] : v < 3 ? g.sl[2] : v < 4 ? "add" : "done", onInput: v => { uq = v; user = true; api.paint(); }});
    api.paint();
  };
  const W = (d, cap) => ({d, cap, col: COL.inp, tone: B[2]}), N = (d, cap) => ({d, cap, col: NARROW, tone: G2});

  blockScene({sid: "cn-bneck", cls: "bn1", step: 1, code: [[1], [3, 4, 11], [5, 6, 7, 12], [8, 9, 13], [14], [3, 5, 8]], title: "The ResNet-50 block, first stage", scale: "one cube: 32 channels", wy: 152, wireLab: "the skip: $x$ itself", endLab: "ReLU",
    sl: ["squeeze", "3 × 3", "expand"], w: [16384, 36864, 16384],
    R: {x0: 86, y: 232, s: 18, n: 4, gap: 92, lines: 3, vols: [W(8, "$256 \\times 56 \\times 56$"), N(2, "$64 \\times 56 \\times 56$"), N(2, "$64 \\times 56 \\times 56$"), W(8, "$256 \\times 56 \\times 56$")],
      ops: [{name: "$1 \\times 1$ conv", cnt: "$256 \\cdot 64 = 16{,}384$", note: "then BN, ReLU", k: 1}, {name: "$3 \\times 3$ conv, padding 1", cnt: "$9 \\cdot 64 \\cdot 64 = 36{,}864$", note: "then BN, ReLU", k: 3}, {name: "$1 \\times 1$ conv", cnt: "$64 \\cdot 256 = 16{,}384$", note: "then BN", k: 1}]},
    rest: "A residual block for deep networks: three layers, narrow in the middle, and a skip.",
    say: ["256 channels come in. The wire above will carry them past the three layers.", "A 1 × 1 kernel squeezes the depth to 64: the bottleneck.", "Only here does a 3 × 3 kernel look around, and it reads 64 channels, not 256.",
          "A second 1 × 1 kernel brings the depth back to 256. No ReLU yet.", "The input arrives on the skip and is added, cube by cube. The ReLU comes after the add.", "69,632 weights in all, and more than half of them sit in the one 3 × 3 layer."]});

  blockScene({sid: "cn-inv", cls: "ib1", step: 1, code: [[1], [3, 5, 6], [7, 8, 9], [10, 11], [13], [5, 7, 10]], title: "The MobileNetV2 block, expansion 6", scale: "one cube: 12 channels", wy: 160, wireLab: "the skip joins the narrow ends", endLab: "",
    sl: ["expand", "depth-wise", "project"], w: [3456, 1296, 3456],
    R: {x0: 86, y: 236, s: 11, n: 6, gap: 96, lines: 3, vols: [N(2, "$24 \\times 56 \\times 56$"), W(12, "$144 \\times 56 \\times 56$"), W(12, "$144 \\times 56 \\times 56$"), N(2, "$24 \\times 56 \\times 56$")],
      ops: [{name: "$1 \\times 1$ conv", cnt: "$24 \\cdot 144 = 3{,}456$", note: "then BN, ReLU6", k: 1}, {name: "$3 \\times 3$ depth-wise", cnt: "$9 \\cdot 144 = 1{,}296$", note: "then BN, ReLU6", k: 3}, {name: "$1 \\times 1$ conv", cnt: "$144 \\cdot 24 = 3{,}456$", note: "then BN, no ReLU", k: 1}]},
    rest: "The classic bottleneck turned inside out: narrow at the ends, wide in the middle.",
    say: ["Only 24 channels come in. This block is narrow at its ends.", "A 1 × 1 kernel expands the depth six times, to 144.", "A 3 × 3 depth-wise kernel filters each of the 144 channels on its own: 1,296 weights.",
          "A 1 × 1 kernel projects back to 24, and no ReLU follows: the bottleneck stays linear.", "The skip joins the two narrow ends, so little has to be kept in memory.", "8,208 weights. The wide middle is cheap because its 3 × 3 kernel is depth-wise."]});

  blockScene({sid: "cn-inv", cls: "ib3", step: 3, code: [[1], [3, 4, 8], [5, 9], [6, 9], [10], [3, 5, 6]], title: "The ConvNeXt block, first stage", scale: "one cube: 48 channels", wy: 170, wireLab: "the skip joins the narrow ends", endLab: "",
    sl: ["7 × 7", "expand", "project"], w: [4704, 36864, 36864],
    R: {x0: 86, y: 236, s: 11, n: 6, gap: 100, lines: 3, vols: [N(2, "$96 \\times 56 \\times 56$"), N(2, "$96 \\times 56 \\times 56$"), W(8, "$384 \\times 56 \\times 56$"), N(2, "$96 \\times 56 \\times 56$")],
      ops: [{name: "$7 \\times 7$ depth-wise", cnt: "$49 \\cdot 96 = 4{,}704$", note: "then LayerNorm", k: 7}, {name: "$1 \\times 1$ conv", cnt: "$96 \\cdot 384 = 36{,}864$", note: "then GELU", k: 1}, {name: "$1 \\times 1$ conv", cnt: "$384 \\cdot 96 = 36{,}864$", note: "nothing after it", k: 1}]},
    rest: "ConvNeXt (2022) rebuilt the ResNet with what transformers had taught. Its block is inverted too.",
    say: ["ConvNeXt keeps the narrow ends: 96 channels come in.", "But the depth-wise kernel comes first, and it is large: 7 by 7 on each channel.", "Then a 1 × 1 layer expands four times, to 384, with a GELU after it.",
          "And a 1 × 1 layer projects back to 96. One normalization and one activation in the block.", "The skip joins the narrow ends, as in MobileNetV2.", "78,432 weights, nearly all in the two 1 × 1 layers; the 7 × 7 costs only 4,704."]});

  /* ---------- basic block against bottleneck: the same 256 channels in and out, and what each pays ---------- */
  (() => {
    const root = host("cn-bneck", "bn2");
    if (!root) return;
    const OPB = {name: "$3 \\times 3$ conv", cnt: "$9 \\cdot 256 \\cdot 256 = 589{,}824$", k: 3};
    const RA = {x0: 60, y: 172, s: 12, n: 4, gap: 110, lines: 2, vols: [W(8, "256"), W(8, "256"), W(8, "256")], ops: [OPB, OPB]}, WA = [589824, 589824];
    const RB = {x0: 60, y: 356, s: 12, n: 4, gap: 110, lines: 2, vols: [W(8, "256"), N(2, "64"), N(2, "64"), W(8, "256")],
      ops: [{name: "$1 \\times 1$ conv", cnt: "$256 \\cdot 64 = 16{,}384$", k: 1}, {name: "$3 \\times 3$ conv", cnt: "$9 \\cdot 64 \\cdot 64 = 36{,}864$", k: 3}, {name: "$1 \\times 1$ conv", cnt: "$64 \\cdot 256 = 16{,}384$", k: 1}]}, WB = [16384, 36864, 16384];
    let uq = 0, user = false, prev = -2, sq = null;
    const fig = (q, e0, eT) => { const qa = Math.min(2, q), qb = Math.max(0, q - 2), a = row(RA, qa, e0), b = row(RB, qb, e0), bx = 730, bw = 196, MX = 1179648;
      const paid = (w, qq) => w.reduce((t, v, i) => t + (prog(qq, i) >= 1 ? v : 0), 0), pa = paid(WA, qa), pb = paid(WB, qb);
      let o = DEFS + gop(e0, small(RA.x0, a.capY - 24, "basic block: two $3 \\times 3$ layers at full width", 12.5, B[2], "font-weight:650") + small(RB.x0, b.capY - 24, "bottleneck: the $3 \\times 3$ layer works on a quarter of the channels", 12.5, G2, "font-weight:650")) + a.h + b.h;
      [[a, pa, B[3], B[2]], [b, pb, G2, G2]].forEach(([r, p, c, ink]) => { o += gop(e0, `<rect x="${bx}" y="${f1(r.yc - 4)}" width="${bw}" height="14" rx="4" fill="#eef1f6"/>` + (p ? `<rect x="${bx}" y="${f1(r.yc - 4)}" width="${f1(Math.max(3, p / MX * bw))}" height="14" rx="4" fill="${c}"/>` : "")
        + mono(bx, f1(r.yc - 12), cm(p) + " weights", 13.5, ink, "font-weight:700")); });
      o += gop(eT, small(bx + bw, f1(b.yc + 36), "17 times fewer", 13.5, INK, end + ";font-weight:700"));
      return o; };
    shell(root, "bn2", K.card("bn2", 30, 66, 940, 380) + head(54, 98, "Two blocks for the same job") + slider("bn2-q", 590, 70, 356, "Scan", 50, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 2, code: [[3, 6], [4, 5], [7, 8, 9], [10]], dur: [2400, 5200, 6400, 2600], rest: "Why squeeze at all? Compare with the block that ResNet-18 and 34 use.",
      say: ["Two blocks with the same job: 256 channels in, 256 channels out.", "The basic block: two 3 × 3 layers at full width, 589,824 weights each.", "The bottleneck: squeeze to 64, one 3 × 3 layer there, and back. 69,632 weights.",
            "17 times fewer weights for the same shapes. ResNet-50 spends them on depth and width."],
      onReset: () => { uq = 0; user = false; prev = -2; if (sq) sq.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; }
        const q = user ? uq : k < 1 ? 0 : k === 1 ? 2 * a.p(1) : k === 2 ? 2 + 3 * a.p(2) : 5;
        if (!user && sq) sq.set(Math.round(q * 50) / 50, true);
        root.querySelector(".h-p").innerHTML = fig(q, user || k > 0 ? 1 : k === 0 ? lerp(.4, 1, ease(seg(a.p(0), .05, .5))) : .4, user ? +(q >= 5) : k === 3 ? seg(a.p(3), .1, .6) : 0); }});
    sq = wireSlider(root, "bn2-q", {min: 0, max: 5, value: 0, step: .02, fmt: v => v <= 0 ? "start" : v < 2 ? "basic" : v < 5 ? "bottleneck" : "done", onInput: v => { uq = v; user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- the mirror: the same two widths, 96 and 24, in the two orders; chips pick which difference is marked ---------- */
  (() => {
    const root = host("cn-inv", "ib2");
    if (!root) return;
    const RA = {x0: 84, y: 192, s: 12, n: 4, gap: 72, lines: 1, vols: [W(8, "96"), N(2, "24"), N(2, "24"), W(8, "96")], ops: [{name: "$1 \\times 1$", k: 1}, {name: "$3 \\times 3$", k: 3}, {name: "$1 \\times 1$", k: 1}]};
    const RB = {x0: 84, y: 356, s: 12, n: 4, gap: 72, lines: 1, vols: [N(2, "24"), W(8, "96"), W(8, "96"), N(2, "24")], ops: [{name: "$1 \\times 1$", k: 1}, {name: "$3 \\times 3$ depth-wise", k: 3}, {name: "$1 \\times 1$", k: 1}]};
    const NOTE = {k3: [["full $3 \\times 3$ kernel on 24 channels", "$9 \\cdot 24 \\cdot 24 = 5{,}184$ weights"], ["depth-wise $3 \\times 3$ kernel on 96", "$9 \\cdot 96 = 864$ weights"]],
                  skip: [["the skip carries 96 channels", "kept in memory until the add"], ["the skip carries 24 channels", "four times less to keep"]],
                  act: [["ReLU after the add", "the output is wide: little is lost"], ["no ReLU after the last $1 \\times 1$", "it would zero much of 24 channels"]],
                  w: [["9,792 weights", "$2{,}304 + 5{,}184 + 2{,}304$"], ["5,472 weights", "$2{,}304 + 864 + 2{,}304$"]]};
    let what = "k3", uq = 3, user = false, prev = -2, mW = null;
    const fig = (q, e0, eN, eW, scan) => { const hl = what === "k3" ? 1 : -1, a = row(RA, q, e0, hl, scan), b = row(RB, q, e0, hl, scan), nx = Math.round(a.right + 40), sk = what === "skip", act = what === "act", tx = nx + 86;
      let o = DEFS + a.h + b.h;
      [[a, 0, "bottleneck: wide, narrow, wide", B[2], "ReLU"], [b, 1, "inverted bottleneck: narrow, wide, narrow", G2, "no ReLU"]].forEach(([r, i, name, c, endLab]) => { const wy = Math.round(r.capY - 24);
        o += gop(e0, wire(r, 84, wy, nx, sk ? eW : q >= 3 ? 1 : 0, "", sk) + small(60, wy - 9, name, 12.5, c, "font-weight:650") + arrow(r.right + 8, nx - 13, r.yc) + node(nx, r.yc, q >= 3)
          + small(nx + 18, f1(r.yc + 4.5), endLab, 12.5, act ? (i ? "#a8324a" : G2) : "#8a97ab", "font-weight:" + (act ? 700 : 650)) + (act ? `<rect x="${nx + 12}" y="${f1(r.yc - 13)}" width="${i ? 66 : 46}" height="26" rx="13" fill="none" stroke="${i ? "#a8324a" : G2}" stroke-width="1.6" opacity="${f1(eN * 100) / 100}"/>` : ""));
        if (sk) { const v = i ? RB.vols : RA.vols, d0 = v[0].d * r.f / 4 * DX, d3 = v[3].d * r.f / 4 * DX; o += gop(eN, [[r.X[0], d0], [r.X[3], d3]].map(([x, d]) => `<rect x="${f1(x - 4)}" y="${f1(r.yc - r.f / 2 - 4 - d * .3 / .42)}" width="${f1(r.f + d + 8)}" height="${f1(r.f + 8 + d * .3 / .42)}" rx="8" fill="none" stroke="${B[3]}" stroke-width="1.6" stroke-dasharray="5 4"/>`).join("")); }
        o += gop(eN, small(tx, f1(r.yc - 4), NOTE[what][i][0], 13, INK, "font-weight:700") + small(tx, f1(r.yc + 15), NOTE[what][i][1], 12.5, MUTED)); });
      return o; };
    shell(root, "ib2", K.card("ib2", 30, 66, 940, 380) + head(54, 98, "One cube: 12 channels") + chips("wh", [["k3", "the 3 × 3 layer"], ["skip", "the skip"], ["act", "the last ReLU"], ["w", "weights"]], 946, 80, 12) + `<g class="h-p"></g>`, []);
    const WH = ["k3", "k3", "skip", "act", "w"];
    const api = K.player({root, step: 2, code: [[0], [2, 5, 6], [8], [9], [2, 6]], dur: [5200, 4400, 3200, 3200, 2800], rest: "Draw both blocks with the same two widths, 96 and 24, and three differences stand out.",
      say: ["The same two widths, 96 and 24, in opposite order.", "The 3 × 3 layer: a full kernel on the narrow part above, depth-wise on the wide part below.", "The skip: it carries the wide tensor above and the narrow one below.",
            "The end: a ReLU after the add above, none below, where it would wipe out much of 24 channels.", "With these widths the inverted block needs 5,472 weights and the classic one 9,792."],
      onReset: () => { what = "k3"; uq = 3; user = false; prev = -2; if (mW) mW("k3"); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; what = WH[Math.max(0, k)]; if (mW) mW(what); }
        const q = user ? 3 : k < 0 ? 0 : k === 0 ? 3 * a.p(0) : 3;
        root.querySelector(".h-p").innerHTML = fig(q, user || k >= 0 ? 1 : .4, user ? 1 : k < 1 ? 0 : seg(a.p(k), k === 1 ? .7 : .1, k === 1 ? 1 : .6), user ? 1 : k === 2 ? ease(seg(a.p(2), .05, .8)) : 1, k === 1 && !user ? {op: 1, e: seg(a.p(1), .04, .7)} : null);
        return user ? {say: {k3: "The 3 × 3 layer: a full kernel on 24 channels above, a depth-wise one on 96 below.", skip: "The skip carries 96 channels above and 24 below.", act: "A ReLU ends the classic block; the inverted one ends without, to keep its 24 channels whole.", w: "The inverted block: 5,472 weights. The classic one: 9,792."}[what]} : null; }});
    mW = wireChips(root, "wh", v => { what = v; user = true; api.paint(); }); mW("k3");
    api.paint();
  })();
}
