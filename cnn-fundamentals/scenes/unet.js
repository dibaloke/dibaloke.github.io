import { getKits } from "./kit.js";

/* CN:M U-Net and U-Net++. Volumes are to scale: one cube is 32 x 32 places and 64 channels of a 256 x 256 input; both networks are drawn with four levels (the papers use five).
   un1: the U, level by level, with the copy that travels along each skip. un2: a toy that can be checked by hand: what the deep path knows, what the skip knows, and a 1 x 1 conv on the two.
   upp1: U-Net++ grows inside the U, column by column; a click shows the stack a node reads. upp2: a head on every top node, and the sub-network each head needs. */
export function initialize(slide) {
  const { P, C } = getKits(slide);
  const {K, TONE, ease, f1, sans, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, chips, wireChips, slider, wireSlider, gop} = P;
  const {block, COL, DEFS, DX, DY, LINE, FC, G2, EMPTY} = C, B = TONE.b, KT = "#3fb65c", UPC = ["#fbedab", "#7d6500"], AR = "#7a8799", RED = "#c2352b", cm = v => v.toLocaleString("en-US");
  /* the toy image: 16 x 16 pixels, 0 or 1. A blob of 57 pixels and seven specks. OBJ is the blob alone: what the mask should be */
  const IMG = ["0000000000000000", "0100000000000010", "0000000000000100", "0000000000000000", "0000001111100000", "0000001111110000", "1000011111110000", "0000011111110000",
    "0000111111111100", "0000111111111100", "0000111111111000", "0000011100000000", "0000000000000000", "0100000000000000", "0010000000000010", "0000000000000000"];
  const OBJ = IMG.map((r, j) => j < 4 || j > 11 ? "0000000000000000" : (j === 6 ? "0" + r.slice(1) : r));
  const coarse = m => Array.from({length: 8}, (_, j) => Array.from({length: 8}, (_, i) => +m[2 * j][2 * i] + +m[2 * j][2 * i + 1] + +m[2 * j + 1][2 * i] + +m[2 * j + 1][2 * i + 1] >= 2 ? 1 : 0));
  const I8 = coarse(IMG), M8 = coarse(OBJ);
  const tipR = (x, y, c = AR) => `<path d="M${f1(x)} ${f1(y)}l-9 -4.6v9.2Z" fill="${c}"/>`, tipU = (x, y, c = AR) => `<path d="M${f1(x)} ${f1(y)}l-4.6 9h9.2Z" fill="${c}"/>`, tipD = (x, y, c = AR) => `<path d="M${f1(x)} ${f1(y)}l-4.6 -9h9.2Z" fill="${c}"/>`;
  /* a kernel's window on a face, cut at the face */
  const ring = (x, y, w, n, sz) => { if (!w) return ""; const a = Math.max(0, w[0]), b = Math.max(0, w[1]), c = Math.min(n, w[0] + w[2]), d = Math.min(n, w[1] + w[3]);
    return `<rect x="${f1(x + a * sz)}" y="${f1(y + b * sz)}" width="${f1((c - a) * sz)}" height="${f1((d - b) * sz)}" fill="${KT}" fill-opacity=".38" stroke="${G2}" stroke-width="2.2"/>`; };

  /* a sketch of cells for the two "why" steps: 96 x 96 image pixels around one pixel P = (48, 48), which lies on the border where two cells touch.
     [cx, cy, rx, ry, turn in degrees]; the first two are scaled so that P is exactly on both borders */
  const CELLS = [[30, 55, 20, 17, -18], [62, 37, 13, 15, 20], [15, 17, 10, 9, 0], [82, 80, 10, 8, 30], [26, 89, 9, 6, 0], [86, 13, 7, 8, 0]], SPECKS = [[44, 9], [6, 44], [70, 66], [91, 46], [52, 85]];
  const ell = (c, x, y) => { const a = c[4] * Math.PI / 180, dx = x - c[0], dy = y - c[1], xr = dx * Math.cos(a) + dy * Math.sin(a), yr = -dx * Math.sin(a) + dy * Math.cos(a); return (xr / c[2]) ** 2 + (yr / c[3]) ** 2; };
  [0, 1].forEach(q => { const f = Math.sqrt(ell(CELLS[q], 48, 48)); CELLS[q][2] *= f; CELLS[q][3] *= f; });
  const inCell = (x, y) => CELLS.some(c => ell(c, x, y) <= 1);
  const SCENE = `<rect width="96" height="96" fill="#f1f5fb"/>` + CELLS.map(c => `<ellipse cx="${c[0]}" cy="${c[1]}" rx="${f1(c[2])}" ry="${f1(c[3])}" transform="rotate(${c[4]} ${c[0]} ${c[1]})" fill="#9dbbe6" stroke="#6f93c9" stroke-width=".5"/>`).join("")
    + SPECKS.map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="1.3" fill="#6f93c9"/>`).join("");
  /* the cells as a grid of step c can place them: a grid cell is on when its middle is inside a cell. Runs along each row; and the grid lines */
  const QMASK = [1, 2, 4, 8].map(c => { let h = ""; const n = 96 / c; for (let j = 0; j < n; j++) { let i0 = -1; for (let i = 0; i <= n; i++) { const on = i < n && inCell((i + .5) * c, (j + .5) * c);
        if (on && i0 < 0) i0 = i; if (!on && i0 >= 0) { h += `<rect x="${i0 * c}" y="${j * c}" width="${(i - i0) * c}" height="${c}"/>`; i0 = -1; } } }
    let m = ""; if (c > 1) for (let q = c; q < 96; q += c) m += `M${q} 0V96M0 ${q}H96`;
    return `<g fill="#3fae5d" fill-opacity=".62">${h}</g>` + (m ? `<path d="${m}" stroke="#2c3a4f" stroke-opacity=".3" stroke-width=".22" fill="none"/>` : ""); });
  /* a tile: the sketch, optionally as a level's grid places it, and the square that one feature at P has seen (r pixels wide; 0: none) */
  const tile = (x, y, T, r, lvl, on = true) => { const a = 48 - r / 2, b = 48 + r / 2;
    return `<svg x="${f1(x)}" y="${f1(y)}" width="${T}" height="${T}" viewBox="0 0 96 96">` + SCENE + (lvl >= 0 ? QMASK[lvl] : "")
      + (r > 0 ? `<path d="M0 0H96V96H0ZM${f1(a)} ${f1(a)}V${f1(b)}H${f1(b)}V${f1(a)}Z" fill="#ffffff" fill-opacity=".58" fill-rule="evenodd"/><rect x="${f1(a)}" y="${f1(a)}" width="${f1(r)}" height="${f1(r)}" fill="none" stroke="#1f3a68" stroke-width="1.2"/>` : "")
      + `<circle cx="48" cy="48" r="1.7" fill="${RED}" stroke="#fff" stroke-width=".5"/></svg><rect x="${f1(x)}" y="${f1(y)}" width="${T}" height="${T}" fill="none" stroke="${on ? LINE : "#9aa8bc"}" stroke-width="1"/>`; };
  /* a square that grows through a list of widths: e 0..1 -> [width now, index of the step being taken (or -1), how far into it] */
  const grow = (seq, e) => { const n = seq.length - 1, u = Math.max(0, Math.min(1, e)) * n, k = Math.min(n - 1, Math.floor(u)), t = e >= 1 ? 1 : u - k; return [lerp(seq[k], seq[k + 1], ease(seg(t, .15, .85))), e >= 1 || e <= 0 ? -1 : k, t]; };
  const TW = 176, TX = [56, 293.3, 530.7, 768];

  /* ---------- U-Net, to scale: down the left arm, up the right, a copy across at every level ---------- */
  (() => {
    const root = host("cn-unet", "un1");
    if (!root) return;
    const s = 11, YR = [124, 262, 362, 428], N = [8, 4, 2, 1], DP = [1, 2, 4, 8], CH = ["64", "128", "256", "512"], CC = ["64 + 64", "128 + 128", "256 + 256"];
    const XI = 132, XE = [280, 324, 366, 480], XC = [690, 677, 618], XM = 852, dx = s * DX, dy = s * DY, PXD = [294, 336, 374], UXU = [764, 713, 642];
    const fz = i => N[i] * s, yc = i => YR[i] + fz(i) / 2;
    const SZ = ["$256 \\times 256$", "$128 \\times 128$", "$64 \\times 64$", "$32 \\times 32$"];
    let uq = 0, user = false, prev = -2, sq = null;
    const lab2 = (x, y, a, b, an) => small(x, y - 3, a, 12, INK, an + ";font-weight:650") + (b ? small(x, y + 12, b, 12, INK, an + ";font-weight:650") : "");
    /* q 0..8: stages 0..3 fill the encoder (3 is the bottom), 4..6 build levels 2, 1, 0 of the decoder (the upsampled half, then the copy), 7 the head */
    const fig = (q, e0) => { let o = DEFS, fly = "";
      const encFill = i => q >= i + 1 ? 1 : q > i ? q - i : 0, stg = i => 6 - i;
      const pace = v => .65 * v + .35 * ease(v);
      const upFill = i => q >= stg(i) + 1 ? 1 : q > stg(i) ? seg(q - stg(i), 0, .3) : 0, skipU = i => q >= stg(i) + 1 ? 1 : q > stg(i) ? pace(seg(q - stg(i), .37, .95)) : 0;
      const maskFill = q >= 8 ? 1 : q > 7 ? q - 7 : 0, live = v => v > 0 && v < 1;
      o += gop(e0, SZ.map((t, i) => small(56, yc(i) + 4.5, t, 13, B[2], "font-weight:650")).join(""));
      /* the wires: two convolutions into the first volume, pool elbows down, up-conv elbows up, the head */
      const a0 = XI + 8 * s + 8, a1 = XC[0] + fz(0) + 2 * dx + 6;
      let w = C.arrow(a0, XE[0] - 6, yc(0)) + small((a0 + XE[0] - 6) / 2 - 3, yc(0) - 9, "2 convs", 12, INK, mid + ";font-weight:650");
      for (let i = 0; i < 3; i++) { const y1 = YR[i] + fz(i) + 6, y2 = yc(i + 1);
        w += `<path d="M${PXD[i]} ${f1(y1)}V${f1(y2)}H${XE[i + 1] - 14}" fill="none" stroke="${AR}" stroke-width="1.5"/>` + tipR(XE[i + 1] - 6, y2) + lab2(PXD[i] - 8, (y1 + y2) / 2, "max-pool", "2 convs", end); }
      for (let i = 0; i < 3; i++) { const x1 = (i === 2 ? XE[3] + fz(3) + 8 * dx : XC[i + 1] + fz(i + 1) + 2 * DP[i + 1] * dx) + 6, y1 = yc(i + 1), y2 = YR[i] + fz(i) + 6;
        w += `<path d="M${f1(x1)} ${f1(y1)}H${UXU[i]}V${f1(y2 + 8)}" fill="none" stroke="${AR}" stroke-width="1.5"/>` + tipU(UXU[i], y2) + (i === 2 ? lab2(UXU[i] + 8, (y1 + y2) / 2 + 12, "up-conv", "", "") : lab2(UXU[i] + 8, (y1 + y2) / 2 + 4, "2 convs", "up-conv", "")); }
      w += C.arrow(a1, XM - 6, yc(0)) + small((a1 + XM - 6) / 2 - 3, yc(0) - 9, "2 convs", 12, INK, mid + ";font-weight:650") + small((a1 + XM - 6) / 2 - 3, yc(0) + 19, "$1 \\times 1$", 12, INK, mid + ";font-weight:650");
      o += gop(e0, w);
      /* the skips */
      for (let i = 0; i < 3; i++) { const x1 = XE[i] + fz(i) + DP[i] * dx + 6, x2 = XC[i] - 6, u = skipU(i), hot = live(u), c = u > 0 ? FC[i][1] : "#9aa8bc";
        o += gop(e0, `<path d="M${f1(x1)} ${f1(yc(i))}H${f1(x2 - 8)}" stroke="${c}" stroke-width="${hot ? 2.2 : 1.5}" stroke-dasharray="5 4" fill="none"/>` + tipR(x2, yc(i), c) + small((x1 + x2) / 2 - 3, yc(i) - 8, "copy", 12, c, mid + ";font-weight:650")); }
      /* the image */
      const e00 = encFill(0), p0 = Math.min(63, Math.floor(e00 * 64));
      o += gop(e0, C.cap(XI, YR[0], 8, .25, s, "3", B[2]) + block(XI, YR[0], 8, 8, 1, s, (a, b) => I8[b][a] ? "#8fb4e3" : "#e6eef9", {sw: .6, dz: .25}) + (live(e00) ? ring(XI, YR[0], [p0 % 8 - 1, Math.floor(p0 / 8) - 1, 3, 3], 8, s) : "")
        + small(XI + 4 * s, YR[0] + 8 * s + 18, "image", 12.5, B[2], mid + ";font-weight:650"));
      /* the encoder; a window shows the block the next level is pooling */
      for (let i = 0; i < 4; i++) { const n = N[i], nf = i < 3 ? encFill(i + 1) : upFill(2), n2 = i < 3 ? N[i + 1] : 1, p2 = Math.min(n2 * n2 - 1, Math.floor(nf * n2 * n2));
        const wn = !live(nf) ? null : i < 3 ? [2 * (p2 % n2), 2 * Math.floor(p2 / n2), 2, 2] : [0, 0, 1, 1];
        o += gop(e0, C.cap(XE[i], YR[i], n, DP[i], s, CH[i], FC[i][1]) + C.stage(XE[i], YR[i], n, n, DP[i], s, FC[i][0], encFill(i) * n * n, wn, {sw: .7})); }
      /* the decoder: behind, what the up-conv writes in 2 x 2 stamps; in front, the copy that comes along the skip */
      for (let i = 2; i >= 0; i--) { const n = N[i], d = DP[i], h = n / 2, ps = upFill(i) * h * h, pf = Math.floor(ps), su = skipU(i);
        const upc = (a, b) => { const k = Math.floor(b / 2) * h + Math.floor(a / 2); return k < pf ? UPC[0] : k === pf ? mix(EMPTY, UPC[0], ps - pf) : EMPTY; };
        const nf = i > 0 ? upFill(i - 1) : maskFill, p2 = Math.min(n * n - 1, Math.floor(nf * n * n)), wn = live(nf) ? [p2 % n, Math.floor(p2 / n), 1, 1] : null;
        const v = su >= 1 ? block(XC[i], YR[i], n, n, 2 * d, s, (a, b, k) => k < d ? FC[i][0] : upc(a, b), {sw: .7})
          : block(XC[i] + d * dx, YR[i] + d * dy, n, n, d, s, upc, {sw: .7}) + Array.from({length: d}, (_, k) => `<rect x="${f1(XC[i] + k * dx)}" y="${f1(YR[i] + k * dy)}" width="${n * s}" height="${n * s}" fill="none" stroke="#9aa8bc" stroke-width="1" stroke-dasharray="4 4"/>`).join("");
        o += gop(e0, C.cap(XC[i], YR[i], n, 2 * d, s, CC[i], INK) + v + ring(XC[i], YR[i], wn, n, s));
        if (live(su)) { const fx = lerp(XE[i], XC[i], su);
          fly += `<rect x="${XE[i] - 3}" y="${YR[i] - 3}" width="${n * s + 6}" height="${n * s + 6}" rx="2" fill="none" stroke="${FC[i][1]}" stroke-width="2"/>`
            + block(fx, YR[i], n, n, d, s, () => FC[i][0], {sw: .7}) + `<rect x="${f1(fx)}" y="${YR[i]}" width="${n * s}" height="${n * s}" fill="none" stroke="${FC[i][1]}" stroke-width="2.2"/>`; } }
      /* the mask */
      const mf = Math.floor(maskFill * 64);
      o += gop(e0, C.cap(XM, YR[0], 8, .25, s, "2", G2) + block(XM, YR[0], 8, 8, 1, s, (a, b) => b * 8 + a < mf ? (M8[b][a] ? "#7fd094" : "#ffffff") : EMPTY, {sw: .6, dz: .25})
        + small(XM + 4 * s, YR[0] + 8 * s + 18, "mask", 12.5, G2, mid + ";font-weight:650"));
      return o + fly; };
    shell(root, "un1", K.card("un1", 30, 66, 940, 380) + head(54, 98, "One cube: 32 × 32 places, 64 channels") + slider("un1-q", 590, 70, 356, "Scan", 50, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[0], [1, 2, 3], [4], [5], [6], [7], [8]], dur: [2400, 6600, 2600, 5600, 5600, 6000, 3600], rest: "A classifier shrinks an image to one answer. A mask needs an answer for every pixel.",
      say: ["An image goes in, and a mask of the same size has to come out.", "Down: two convolutions, then a pool. Each level has half the size and twice the channels.", "The bottom: 512 channels that have seen much of the image, on only 32 × 32 places.",
            "Up: an up-conv doubles the size. The encoder's volume of that size is copied across.", "One level higher, the same again. Two convolutions mix the two halves.", "At full size the encoder's first features join: fine detail, straight across.",
            "A 1 × 1 convolution turns the channels into one score per class, at every pixel."],
      onReset: () => { uq = 0; user = false; prev = -2; if (sq) sq.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; }
        const p = k >= 0 ? a.p(k) : 0, r = p >= 1 ? 1 : p * .9999, q = user ? uq : k < 1 ? 0 : k === 1 ? 3 * r : k + 1 + (p >= 1 ? 1 : r);
        if (!user && sq) sq.set(Math.round(q * 50) / 50, true);
        root.querySelector(".h-p").innerHTML = fig(q, user || k > 0 ? 1 : k === 0 ? lerp(.5, 1, ease(seg(a.p(0), .05, .5))) : .5); }});
    sq = wireSlider(root, "un1-q", {min: 0, max: 8, value: 0, step: .02, fmt: v => v <= 0 ? "start" : v < 3 ? "down" : v < 4 ? "bottom" : v < 7 ? "up" : v < 8 ? "head" : "done", onInput: v => { uq = v; user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- why go down at all: what one feature of each level has seen (a square, to scale), and how finely that level's grid can place the cells ---------- */
  (() => {
    const root = host("cn-unet", "un3");
    if (!root) return;
    const TY = 172, SEQ = [[1, 3, 5], [5, 6, 10, 14], [14, 16, 24, 32], [32, 36, 52, 68]], OPS = [["conv", "conv"], ["pool", "conv", "conv"], ["pool", "conv", "conv"], ["pool", "conv", "conv"]];
    const CAP = ["64 channels, $256 \\times 256$", "128 channels, $128 \\times 128$", "256 channels, $64 \\times 64$", "512 channels, $32 \\times 32$"];
    const SEES = ["sees $5 \\times 5$ pixels", "sees $14 \\times 14$ pixels", "sees $32 \\times 32$ pixels", "sees $68 \\times 68$ pixels"];
    const GRD = ["one feature for every pixel", "one for every $2 \\times 2$ pixels", "one for every $4 \\times 4$ pixels", "one for every $8 \\times 8$ pixels"], LC = [FC[0][1], FC[1][1], FC[2][1], FC[3][1]];
    let uq = 0, user = false, prev = -2, sq = null;
    /* q 0..4: level L is worked out while q runs from L to L + 1 */
    const LEG = `<rect x="56" y="113" width="13" height="13" fill="none" stroke="#1f3a68" stroke-width="2"/>` + small(76, 124, "what one feature at the red pixel has seen", 12.5, INK)
      + `<rect x="352" y="113" width="13" height="13" fill="#3fae5d" fill-opacity=".62"/>` + small(372, 124, "the cells, as that level's grid can place them", 12.5, INK);
    const fig = (q, e0) => { let o = gop(e0, LEG);
      for (let L = 0; L < 4; L++) { const e = Math.max(0, Math.min(1, q - L)), x = TX[L], [r, k, t] = grow(SEQ[L], e), done = e >= 1, cx = x + TW / 2;
        o += gop(e0 * (e > 0 ? 1 : .5), small(cx, TY - 9, CAP[L], 12.5, LC[L], mid + ";font-weight:650") + tile(x, TY, TW, e > 0 ? r : 0, done ? L : -1, e > 0));
        if (k >= 0) { const a = SEQ[L][k], b = SEQ[L][k + 1]; o += mono(cx, TY + TW + 22, OPS[L][k] + ": " + a + " + " + (b - a) + " = " + b, 13.5, INK, mid + ";font-weight:700"); }
        if (done) o += small(cx, TY + TW + 22, SEES[L], 13.5, INK, mid + ";font-weight:700") + small(cx, TY + TW + 41, GRD[L], 12.5, MUTED, mid);
        if (L < 3) o += gop(e0 * (q > L + 1 ? 1 : .5), C.arrow(x + TW + 9, TX[L + 1] - 7, TY + TW / 2) + small((x + TW + TX[L + 1]) / 2 - 2, TY + TW / 2 - 9, "pool", 12, INK, mid + ";font-weight:650")); }
      return o; };
    shell(root, "un3", K.card("un3", 30, 66, 940, 380) + head(54, 98, "One pixel, on the border between two cells") + slider("un3-q", 590, 70, 356, "Level", 54, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 2, code: [[0], [0, 3, 4], [1, 2, 3, 4], [1, 2, 3, 4], [1, 2, 3, 4], [6, 7, 8]], dur: [2600, 3800, 4600, 4600, 4600, 3000], rest: "Why shrink the image at all, if the mask has to be full size in the end?",
      say: ["Take the red pixel. Cell or background, one cell or two? That depends on what is around it.", "Level 0: two convolutions. A feature has seen 5 × 5 pixels: an edge, but of what?", "A pool, two more convolutions: 14 × 14. But this grid has a feature only every 2 pixels.",
            "Level 2 sees 32 × 32: most of a cell. Its grid places the cells in blocks of 4 pixels.", "The bottom sees 68 × 68: both cells, and their neighbours. In blocks of 8 they merge.", "No level has both the view and the sharp grid. So U-Net keeps all four and joins them."],
      onReset: () => { uq = 0; user = false; prev = -2; if (sq) sq.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; }
        const p = k >= 0 ? a.p(k) : 0, q = user ? uq : k < 1 ? 0 : k > 4 ? 4 : k - 1 + (p >= 1 ? 1 : p * .9999);
        if (!user && sq) sq.set(Math.round(q * 50) / 50, true);
        root.querySelector(".h-p").innerHTML = fig(q, user || k > 0 ? 1 : k === 0 ? lerp(.5, 1, ease(seg(a.p(0), .05, .5))) : .5); }});
    sq = wireSlider(root, "un3-q", {min: 0, max: 4, value: 0, step: .02, fmt: v => v <= 0 ? "start" : v >= 4 ? "done" : "level " + Math.floor(v), onInput: v => { uq = v; user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- what the skip carries: a toy with fixed rules. deep = which 4 x 4 blocks are at least a quarter bright, upsampled; skip = the image; a 1 x 1 conv (1, 1, bias -1) and a ReLU keep a pixel only where both say yes ---------- */
  (() => {
    const root = host("cn-unet", "un2");
    if (!root) return;
    const a = 12.5, IX = 56, IY = 178, OX = 744, g = 40, PX = 294, PY = 240, u = 8, UX = 508, KX = 672, kc = 24, KY = 254, SKY = 204, RY = PY + 2 * g, GS = 16 * a;
    const CNT = Array.from({length: 4}, (_, bj) => Array.from({length: 4}, (_, bi) => { let c = 0; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) c += +IMG[4 * bj + y][4 * bi + x]; return c; }));
    const im = (i, j) => +IMG[j][i], ob = (i, j) => +OBJ[j][i], up = (i, j) => CNT[j >> 2][i >> 2] / 16 >= .25 ? 1 : 0;
    const outv = (md, i, j) => md === "deep" ? up(i, j) : md === "skip" ? im(i, j) : Math.max(0, im(i, j) + up(i, j) - 1);
    const wrongN = md => { let c = 0; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) c += outv(md, i, j) !== ob(i, j) ? 1 : 0; return c; };
    const CAPT = {deep: "deep only", skip: "skip only", both: "skip and deep"};
    let mode = "both", sel = 6 * 16 + 5, user = false, prev = -2, mM = null, sl = null;
    const grid = (x, y, c, fill, attr) => { let h = ""; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) h += `<rect x="${f1(x + i * c)}" y="${f1(y + j * c)}" width="${c}" height="${c}" fill="${fill(i, j)}" stroke="#b6c1d2" stroke-width=".5"${attr ? ` data-px="${j * 16 + i}" style="cursor:pointer"` : ""}/>`;
      return h + `<rect x="${x}" y="${y}" width="${16 * c}" height="${16 * c}" fill="none" stroke="${LINE}" stroke-width="1"/>`; };
    const pring = (x, y, c, q, col) => `<rect x="${f1(x + (q % 16) * c - 1)}" y="${f1(y + Math.floor(q / 16) * c - 1)}" width="${c + 2}" height="${c + 2}" fill="none" stroke="${col}" stroke-width="2.4" pointer-events="none"/>`;
    /* st: e0, nP 0..16 (blocks pooled), eD (blocks decided), nU 0..16 (blocks upsampled), md (what the mask is made of), nO 0..16 (rows of the mask written; with md "both" 0..256 pixels), done (the mask is complete), cur (a pixel, or -1) */
    const fig = st => { const md = st.md, pl = st.nP > 0 && st.nP < 16, pb = Math.min(15, Math.floor(st.nP)), ul = st.nU > 0 && st.nU < 16, ub = Math.min(15, Math.floor(st.nU)), useS = md !== "deep", useD = md !== "skip", cur = st.cur;
      let o = DEFS;
      /* the image */
      o += gop(st.e0, C.cap(IX, IY, 16, 0, a, "image: $16 \\times 16$ pixels", B[2]) + grid(IX, IY, a, (i, j) => im(i, j) ? "#5f8fd0" : "#eef3fa", true)
        + (pl ? `<rect x="${IX + (pb % 4) * 4 * a}" y="${IY + Math.floor(pb / 4) * 4 * a}" width="${4 * a}" height="${4 * a}" fill="${KT}" fill-opacity=".3" stroke="${G2}" stroke-width="2.4"/>` : ""));
      /* the skip: the image as it is, straight to the last convolution */
      const sc = useS ? B[3] : "#b9c4d4";
      o += gop(st.e0 * (useS ? 1 : .35), `<path d="M${IX + GS + 6} ${SKY}H${KX + kc / 2}V${KY - 14}" fill="none" stroke="${sc}" stroke-width="${st.hotS ? 2.4 : 1.5}" stroke-dasharray="5 4"/>` + tipD(KX + kc / 2, KY - 6, sc)
        + small((IX + GS + KX) / 2 + 20, SKY - 9, "the skip: the image as it is", 12.5, useS ? B[2] : MUTED, mid + ";font-weight:650"));
      /* the deep path: pool, decide, upsample */
      let d = C.arrow(IX + GS + 6, PX - 6, RY) + C.cap(PX, PY, 4, 0, g, "mean of each $4 \\times 4$ block", INK);
      for (let q = 0; q < 16; q++) { const i = q % 4, j = Math.floor(q / 4), x = PX + i * g, y = PY + j * g, v = CNT[j][i] / 16, got = q < Math.floor(st.nP) || st.nP >= 16, keep = v >= .25, lit = keep && st.eD * 18 - q > 0;
        d += `<rect x="${x}" y="${y}" width="${g}" height="${g}" fill="${!got ? EMPTY : lit ? "#f0cc4f" : "#ffffff"}" stroke="${got ? LINE : "#c3cedd"}"/>` + (got ? mono(x + g / 2, y + g / 2 + 4.5, v.toFixed(2), 12.5, lit || !st.eD ? "#1f2937" : "#8a97ab", mid + ";font-weight:" + (lit ? 700 : 600)) : ""); }
      if (pl) d += `<rect x="${PX + (pb % 4) * g}" y="${PY + Math.floor(pb / 4) * g}" width="${g}" height="${g}" fill="none" stroke="${G2}" stroke-width="2.4"/>`;
      d += C.arrow(PX + 4 * g + 6, UX - 6, RY) + small((PX + 4 * g + UX) / 2 - 3, RY - 9, "$\\geq 0.25$", 12, INK, mid + ";font-weight:650") + C.cap(UX, PY, 16, 0, u, "kept blocks, upsampled", UPC[1]);
      d += grid(UX, PY, u, (i, j) => { const q = (j >> 2) * 4 + (i >> 2); return q < Math.floor(st.nU) || st.nU >= 16 ? (up(i, j) ? "#f0cc4f" : "#fdf9ea") : EMPTY; });
      if (ul) d += `<rect x="${UX + (ub % 4) * 4 * u}" y="${PY + Math.floor(ub / 4) * 4 * u}" width="${4 * u}" height="${4 * u}" fill="none" stroke="${UPC[1]}" stroke-width="2.4"/><rect x="${PX + (ub % 4) * g}" y="${PY + Math.floor(ub / 4) * g}" width="${g}" height="${g}" fill="none" stroke="${UPC[1]}" stroke-width="2.4"/>`;
      d += `<path d="M${UX + 16 * u + 6} ${KY + kc * 1.5}H${KX - 14}" stroke="${st.hotD ? UPC[1] : AR}" stroke-width="${st.hotD ? 2.4 : 1.5}"/>` + tipR(KX - 6, KY + kc * 1.5, st.hotD ? UPC[1] : AR);
      o += gop(st.e0 * (useD ? 1 : .35), d);
      /* the last convolution: one weight for the skip, one for the deep map */
      const both = md === "both";
      o += gop(st.e0 * (both ? 1 : .3), [0, 1].map(r => `<rect x="${KX}" y="${KY + r * kc}" width="${kc}" height="${kc}" fill="${COL.ker}" stroke="${LINE}"/><rect x="${KX}" y="${KY + r * kc}" width="${kc}" height="${kc}" fill="url(#cn-dots)"/>` + mono(KX + kc / 2, KY + r * kc + kc / 2 + 4.6, "1", 13, "#1f2937", mid + ";font-weight:700")).join("")
        + small(KX + kc / 2, KY + 2 * kc + 18, "$1 \\times 1$ conv", 12.5, G2, mid + ";font-weight:650") + small(KX + kc / 2, KY + 2 * kc + 34, "bias −1, ReLU", 12.5, G2, mid + ";font-weight:650"));
      o += gop(st.e0, C.arrow(KX + kc + 6, OX - 6, KY + kc));
      /* the mask */
      const full = st.done, nw = wrongN(md), rows = both ? 0 : st.nO, px = both ? st.nO : 0, has = (i, j) => full || (both ? j * 16 + i < px : j < rows);
      o += gop(st.e0, C.cap(OX, IY, 16, 0, a, st.any ? CAPT[md] + (full ? ": " + nw + (nw === 1 ? " pixel wrong" : " pixels wrong") : "") : "mask", !st.any ? MUTED : full && nw > 0 ? RED : G2)
        + grid(OX, IY, a, (i, j) => has(i, j) ? (outv(md, i, j) ? "#49b866" : "#ffffff") : EMPTY, true));
      if (full) { let wr = ""; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) if (outv(md, i, j) !== ob(i, j)) wr += `<rect x="${OX + i * a + 1}" y="${IY + j * a + 1}" width="${a - 2}" height="${a - 2}" fill="none" stroke="${RED}" stroke-width="2" pointer-events="none"/>`; o += wr; }
      /* one pixel, followed through */
      if (cur >= 0) { const i = cur % 16, j = Math.floor(cur / 16), sv = im(i, j), dv = up(i, j);
        o += (useS ? pring(IX, IY, a, cur, B[3]) : "") + (useD ? pring(UX, PY, u, cur, UPC[1]) : "") + pring(OX, IY, a, cur, G2)
          + mono(OX + GS / 2, IY + GS + 22, both ? sv + " + " + dv + " − 1 → " + Math.max(0, sv + dv - 1) : md === "deep" ? "deep: " + dv : "skip: " + sv, 13.5, INK, mid + ";font-weight:700"); }
      return o; };
    const SAY = {deep: "The deep path alone: the right place, but in blocks. 23 pixels are wrong.", skip: "The skip alone: every edge is exact, and every speck is kept. 7 pixels are wrong.", both: "Both: a pixel stays only where the image is bright and the deep map agrees. None wrong."};
    shell(root, "un2", K.card("un2", 30, 66, 940, 380) + head(54, 98, "A toy with fixed rules") + chips("md", [["deep", "deep only"], ["skip", "skip only"], ["both", "both"]], 566, 80, 12) + slider("un2-p", 590, 70, 356, "Pixel", 52, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 3, code: [[0], [1], [2, 3], [0], [4, 5, 6], [4, 5, 6]], dur: [2600, 5200, 5600, 3800, 5600, 2800], rest: "Why copy the encoder's volumes across? A toy that can be checked by hand.",
      say: ["Find the blob, pixel by pixel. The seven specks are not part of it.", "Deep path: pool. Each 4 × 4 block keeps one number, the share of its pixels that are bright.", "Blocks at least a quarter bright are kept and upsampled. Right place, but only in blocks.",
            "The skip brings the image itself. Every edge is exact, but so is every speck.", "A 1 × 1 convolution reads both: a pixel stays only if skip and deep agree.", "Deep says roughly where. The skip says exactly which pixels. A U-Net learns both parts."],
      onReset: () => { mode = "both"; sel = 6 * 16 + 5; user = false; prev = -2; if (mM) mM("both"); if (sl) sl.set(sel, true); },
      paint(pa) { const k = pa.rest ? -1 : pa.ph; if (k !== prev) { prev = k; user = false; mode = k === 2 ? "deep" : k === 3 ? "skip" : "both"; if (mM) mM(mode); }
        let st;
        if (user) st = {e0: 1, nP: 16, eD: 1, nU: 16, md: mode, nO: mode === "both" ? 256 : 16, done: true, any: true, cur: sel, hotS: false, hotD: false};
        else if (k < 1) st = {e0: k === 0 ? lerp(.5, 1, ease(seg(pa.p(0), .05, .5))) : .5, nP: 0, eD: 0, nU: 0, md: "both", nO: 0, done: false, any: false, cur: -1};
        else { const p = pa.p(k), fin = p >= 1;
          if (k === 1) st = {nP: fin ? 16 : 16 * p, eD: 0, nU: 0, md: "both", nO: 0, done: false, any: false, cur: -1};
          else if (k === 2) { const w = seg(p, .74, .97); st = {nP: 16, eD: seg(p, 0, .22), nU: p >= .7 ? 16 : 16 * seg(p, .24, .7), md: "deep", nO: fin ? 16 : 16 * w, done: fin, any: p > .72, cur: -1, hotD: w > 0 && w < 1}; }
          else if (k === 3) { const w = seg(p, .12, .7); st = {nP: 16, eD: 1, nU: 16, md: "skip", nO: fin ? 16 : 16 * w, done: w >= 1, any: true, cur: -1, hotS: w > 0 && w < 1}; }
          else if (k === 4) { const n = fin ? 256 : 256 * seg(p, .04, .96); st = {nP: 16, eD: 1, nU: 16, md: "both", nO: n, done: n >= 256, any: true, cur: n >= 256 ? -1 : Math.min(255, Math.floor(n))}; }
          else st = {nP: 16, eD: 1, nU: 16, md: "both", nO: 256, done: true, any: true, cur: -1};
          st.e0 = 1; }
        if (!user && sl && st.cur >= 0) sl.set(st.cur, true);
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: SAY[mode], code: mode === "deep" ? [1, 2, 3] : mode === "skip" ? [0] : [4, 5, 6]} : null; }});
    root.addEventListener("click", ev => { const t = ev.target.closest && ev.target.closest("[data-px]"); if (!t || !root.contains(t)) return; sel = +t.dataset.px; user = true; if (sl) sl.set(sel, true); api.paint(); });
    mM = wireChips(root, "md", v => { mode = v; user = true; api.paint(); }); mM("both");
    sl = wireSlider(root, "un2-p", {min: 0, max: 255, value: sel, step: 1, fmt: v => "(" + (Math.floor(Math.round(v) / 16) + 1) + ", " + (Math.round(v) % 16 + 1) + ")", onInput: v => { sel = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- U-Net++: the lattice of nodes X(i, j). i: the level (0 is full size), j: how far along the level. X(i, 0) is the encoder; U-Net is the outer V ---------- */
  const s = 8, W = 200, X0 = 190, YL = [170, 300, 372, 424], NN = [8, 4, 2, 1], DD = [1, 2, 4, 8], LBY = [18, 22, 24, 18];
  const cx = (i, j) => X0 + (j + i / 2) * W, fz = i => NN[i] * s, nx = (i, j) => cx(i, j) - fz(i) / 2, ycn = i => YL[i] + fz(i) / 2, ddx = i => DD[i] * s * DX, ddy = i => DD[i] * s * DY;
  const XL = [["$X^{0,0}$", "$X^{0,1}$", "$X^{0,2}$", "$X^{0,3}$"], ["$X^{1,0}$", "$X^{1,1}$", "$X^{1,2}$"], ["$X^{2,0}$", "$X^{2,1}$"], ["$X^{3,0}$"]];
  const SZ2 = ["$256 \\times 256$", "$128 \\times 128$", "$64 \\times 64$", "$32 \\times 32$"];
  /* a node's colour: how deep the smallest U-Net is that contains it (i + j) */
  const DC = [[COL.inp, B[2]], FC[0], FC[1], FC[2]], ncol = (i, j) => DC[i + j];
  /* [kind, i, j, i2, j2, birth]. kind d: pool and convolve, u: upsample, s: a skip along the level. birth 0: U-Net; 1, 2: the inner columns; 3: the last node's new inputs */
  const EDGES = [["d", 0, 0, 1, 0, 0], ["d", 1, 0, 2, 0, 0], ["d", 2, 0, 3, 0, 0], ["u", 3, 0, 2, 1, 0], ["u", 2, 1, 1, 2, 0], ["u", 1, 2, 0, 3, 0], ["s", 2, 0, 2, 1, 0], ["s", 1, 0, 1, 2, 0], ["s", 0, 0, 0, 3, 0],
    ["s", 0, 0, 0, 1, 1], ["u", 1, 0, 0, 1, 1], ["s", 1, 0, 1, 1, 1], ["u", 2, 0, 1, 1, 1], ["s", 0, 0, 0, 2, 2], ["s", 0, 1, 0, 2, 2], ["u", 1, 1, 0, 2, 2], ["s", 1, 1, 1, 2, 2], ["s", 0, 1, 0, 3, 3], ["s", 0, 2, 0, 3, 3]];
  const NBIRTH = {"0,1": 1, "1,1": 1, "0,2": 2}, nbirth = (i, j) => NBIRTH[i + "," + j] || 0;
  const NODES = []; for (let i = 0; i < 4; i++) for (let j = 0; i + j < 4; j++) NODES.push([i, j]);
  /* where an edge runs; arcs leave and arrive beside the middle of a node, so that a head can sit above it */
  const epath = ([kind, i, j, i2, j2]) => { const f = fz(i), f2 = fz(i2);
    if (kind === "d") { const x1 = nx(i, j) + f + 2, y1 = YL[i] + f + 3, x2 = nx(i2, j2) + 2, y2 = YL[i2] - 7; return {d: `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`, tip: [x2, y2, x2 - x1, y2 - y1]}; }
    if (kind === "u") { const x1 = nx(i, j) + f + ddx(i) + 3, y1 = YL[i] + ddy(i) - 3, x2 = nx(i2, j2) - 4, y2 = YL[i2] + f2 + 4; return {d: `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`, tip: [x2, y2, x2 - x1, y2 - y1]}; }
    if (j2 === j + 1) { const x1 = nx(i, j) + f + ddx(i) + 5, x2 = nx(i2, j2) - 6, y = ycn(i); return {d: `M${f1(x1)} ${f1(y)}H${f1(x2)}`, tip: [x2, y, 1, 0]}; }
    const sp = j2 - j, off = i === 0 ? (sp === 3 ? 31 : 22) : 9, x1 = cx(i, j) + off, x2 = cx(i2, j2) - off, y1 = YL[i] + ddy(i) - 4, y2 = YL[i] - 5, pk = i === 0 ? (sp === 3 ? 96 : 106) : YL[i] - 36, c = (pk - .125 * (y1 + y2)) / .75;
    return {d: `M${f1(x1)} ${f1(y1)}C${f1(x1)} ${f1(c)} ${f1(x2)} ${f1(c)} ${f1(x2)} ${f1(y2)}`, tip: [x2, y2, 0, 1]}; };
  const etip = ([x, y, vx, vy], c) => { const l = Math.hypot(vx, vy) || 1, ux = vx / l, uy = vy / l, bx = x - 9 * ux, by = y - 9 * uy; return `<path d="M${f1(x)} ${f1(y)}L${f1(bx - 4.6 * uy)} ${f1(by + 4.6 * ux)}L${f1(bx + 4.6 * uy)} ${f1(by - 4.6 * ux)}Z" fill="${c}"/>`; };
  /* the weights of a node: two 3 x 3 convolutions; the first reads everything that is concatenated */
  const wOut = i => 64 << i, wIn = (i, j) => i + j === 0 ? 3 : j === 0 ? wOut(i) / 2 : j * wOut(i) + 2 * wOut(i), wNode = (i, j) => 9 * wIn(i, j) * wOut(i) + 9 * wOut(i) * wOut(i);
  const WD = [0, 1, 2, 3].map(d => NODES.filter(([i, j]) => i + j === d).reduce((t, [i, j]) => t + wNode(i, j), 0)), WALL = WD.reduce((a, b) => a + b, 0);
  /* st: e0, b 0..3 (how much of U-Net++ has grown), sel "i,j" or "" (the node whose inputs are marked), keep 0 | 1..3 (the depth kept), eH 0..1 (the heads) */
  const lattice = st => { const bF = Math.floor(st.b + 1e-9), bT = st.b - bF, eb = v => v <= bF ? 1 : v === bF + 1 ? bT : 0, kept = (i, j) => !st.keep || i + j <= st.keep, sel = st.sel || ""; let o = DEFS, top = "";
    o += gop(st.e0, SZ2.map((t, i) => small(56, ycn(i) + 4.5, t, 13, B[2], "font-weight:650")).join(""));
    EDGES.forEach(e => { const [kind, i, j, i2, j2, birth] = e, en = eb(birth); if (en <= 0) return;
      const hot = sel === i2 + "," + j2, on = kept(i, j) && kept(i2, j2), c = kind === "s" ? ncol(i, j)[1] : hot ? "#3b4658" : AR, pth = epath(e), wd = hot ? 2.4 : kind === "s" ? 1.4 : 1.5;
      const h = `<path d="${pth.d}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${f1((1 - ease(seg(en, 0, .8))) * 1000) / 1000}" fill="none" stroke="${c}" stroke-width="${wd}"/>` + (en > .8 ? etip(pth.tip, c) : "");
      if (hot) top += gop(st.e0 * (on ? 1 : .12), h); else o += gop(st.e0 * (on ? (kind === "s" && sel ? .6 : .9) : .12), h); });
    o += top;
    NODES.forEach(([i, j]) => { const en = eb(nbirth(i, j)), n = NN[i], c = ncol(i, j), x = nx(i, j), key = i + "," + j, op = st.e0 * (kept(i, j) ? 1 : .16);
      const body = en <= 0 ? Array.from({length: DD[i]}, (_, k) => `<rect x="${f1(x + k * s * DX)}" y="${f1(YL[i] + k * s * DY)}" width="${n * s}" height="${n * s}" fill="none" stroke="#9aa8bc" stroke-width="1" stroke-dasharray="4 4"/>`).join("")
        : block(x, YL[i], n, n, DD[i], s, (a, b) => { const q = b * n + a, m = ease(seg(en, .3, 1)) * n * n; return q < Math.floor(m) ? c[0] : q === Math.floor(m) ? mix(EMPTY, c[0], m - Math.floor(m)) : EMPTY; }, {sw: .6});
      o += gop(op * (en > 0 ? 1 : .7), `<g data-n="${key}"${j > 0 ? ` style="cursor:pointer"` : ""}>` + body + `</g>` + (sel === key ? `<rect x="${f1(x - 3)}" y="${f1(YL[i] - 3)}" width="${n * s + 6}" height="${n * s + 6}" fill="none" stroke="${c[1]}" stroke-width="2.2" rx="2"/>` : "")
        + small(cx(i, j), YL[i] + n * s + LBY[i], XL[i][j], 13.5, en > 0 ? c[1] : "#8a97ab", mid + ";font-weight:700")); });
    /* the heads: a 1 x 1 convolution on a top node gives a mask of its own */
    if (st.eH > 0) for (let j = 1; j < 4; j++) { const e = seg(st.eH, (j - 1) * .2, .6 + (j - 1) * .2), x = cx(0, j), on = !st.keep || st.keep === j, sc = lerp(.35, 1, ease(seg(e, .3, 1))), c4 = 4 * sc, tx = x - 4 * c4, ty = 148 - 8 * c4; if (e <= 0) continue;
      let m = `<path d="M${x} ${YL[0] + ddy(0) - 4}V${159}" stroke="${G2}" stroke-width="1.5"/>` + tipU(x, 151, G2);
      if (e > .3) { for (let b = 0; b < 8; b++) for (let a = 0; a < 8; a++) m += `<rect x="${f1(tx + a * c4)}" y="${f1(ty + b * c4)}" width="${f1(c4)}" height="${f1(c4)}" fill="${M8[b][a] ? "#7fd094" : "#ffffff"}"/>`;
        m += `<rect x="${f1(tx)}" y="${f1(ty)}" width="${f1(8 * c4)}" height="${f1(8 * c4)}" fill="none" stroke="${st.keep === j ? G2 : LINE}" stroke-width="${st.keep === j ? 2.4 : 1}"/>`; }
      o += gop(st.e0 * (on ? 1 : .2), m); }
    return o; };

  (() => {
    const root = host("cn-unetpp", "upp1");
    if (!root) return;
    const s2 = 9, PC = 838, PB = 444, LINEOF = {"0,0": 1, "1,0": 2, "0,1": 3, "2,0": 4, "1,1": 5, "0,2": 6, "3,0": 7, "2,1": 8, "1,2": 9, "0,3": 10};
    const R1 = {192: "reads 192 channels", 256: "reads 256 channels", 320: "reads 320 channels", 384: "reads 384 channels", 512: "reads 512 channels", 768: "reads 768 channels"};
    const R2 = [["", "$64 + 128$", "$64 + 64 + 128$", "$64 + 64 + 64 + 128$"], ["", "$128 + 256$", "$128 + 128 + 256$"], ["", "$256 + 512$"]];
    let ub = 3, sel = "0,3", user = false, prev = -2, sb = null;
    /* what a node reads: the nodes before it on its level (those whose skip has been drawn), then the upsampled volume from below, twice as deep */
    const panel = (b, key) => { if (!key) return ""; const [i, j] = key.split(",").map(Number); if (j < 1 || nbirth(i, j) > b) return "";
      const src = EDGES.filter(e => e[0] === "s" && e[3] === i && e[4] === j && e[5] <= b).map(e => e[2]).sort(), m = src.length, d = DD[i], D = (m + 2) * d, n = NN[i], f2 = n * s2, wv = f2 + D * s2 * DX, x = PC - wv / 2, y = PB - f2, tot = m * wOut(i) + 2 * wOut(i);
      return small(PC, y + D * s2 * DY - 30, XL[i][j] + " " + R1[tot], 13.5, INK, mid + ";font-weight:700") + small(PC, y + D * s2 * DY - 12, R2[i][m], 12.5, MUTED, mid)
        + block(x, y, n, n, D, s2, (a, c, k) => k < m * d ? ncol(i, src[Math.floor(k / d)])[0] : UPC[0], {sw: .7}); };
    const SAYU = "U-Net: one skip on each level, from the encoder straight to the decoder.", SAYP = "U-Net++: every node reads all the nodes before it on its level, and what comes up from below.";
    shell(root, "upp1", K.card("upp1", 30, 66, 940, 380) + head(54, 98, "One cube: 32 × 32 places, 64 channels") + slider("upp1-b", 590, 70, 356, "Nodes", 58, "p") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[1, 2, 4, 7, 8], [10], [3, 5], [6, 9], [10], [0, 11]], dur: [2600, 3600, 4400, 4400, 4400, 2800], rest: "U-Net joins each encoder level to the decoder with one long skip. Is one jump the best way?",
      say: ["Start from U-Net: the outer V of this picture, with one long skip on each level.", "At the top, the first features of the net meet ones that went to the bottom and back.", "U-Net++ puts nodes into the gap. Each reads its own level and what comes up from below.",
            "The next node reads both earlier nodes of its level: dense skips, as in DenseNet.", "The last node now gets its level in three stages, not in one jump.", "The same encoder as U-Net. Three more nodes, and ten skips where there were three."],
      onReset: () => { ub = 3; sel = "0,3"; user = false; prev = -2; if (sb) sb.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; }
        const p = k >= 0 ? a.p(k) : 0, r = p >= 1 ? 1 : p * .9999, b = user ? ub : k < 0 ? 3 : k === 0 ? 3 * (1 - ease(seg(p, .05, .6))) : k < 2 ? 0 : k > 4 ? 3 : k - 2 + r, sl = user ? sel : k < 1 ? "" : k === 2 ? "0,1" : k === 3 ? "0,2" : "0,3";
        if (!user && sb) sb.set(Math.round(b * 50) / 50, true);
        const e0 = user || k > 0 ? 1 : k === 0 ? lerp(.5, 1, ease(seg(a.p(0), .05, .5))) : .5, bp = Math.floor(b + 1e-9), okSel = sl && nbirth(+sl[0], +sl[2]) <= bp + (b - bp > .6 ? 1 : 0) ? sl : "";
        root.querySelector(".h-p").innerHTML = lattice({e0, b, sel: okSel, keep: 0, eH: 0}) + gop(k === 1 ? seg(p, .1, .5) : 1, panel(b - bp > .85 ? bp + 1 : bp, okSel));
        return user ? {say: ub < .5 ? SAYU : SAYP, code: okSel ? [LINEOF[okSel]] : [0]} : null; }});
    root.addEventListener("click", ev => { const t = ev.target.closest && ev.target.closest("[data-n]"); if (!t || !root.contains(t)) return; const key = t.dataset.n; if (+key[2] < 1) return; if (!user) ub = prev < 0 ? 3 : prev < 2 ? 0 : prev > 4 ? 3 : Math.min(3, prev - 1);
      if (nbirth(+key[0], +key[2]) > Math.floor(ub + 1e-9)) return; sel = key; user = true; if (sb) sb.set(ub, true); api.paint(); });
    sb = wireSlider(root, "upp1-b", {min: 0, max: 3, value: 0, step: .02, fmt: v => v < .02 ? "U-Net" : v < 2.98 ? "growing" : "U-Net++", onInput: v => { ub = v; user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- why the nodes in the gap help: the views of the inputs that the last node X(0, 3) has to merge. A node's view: its widest input, plus its own two convolutions ---------- */
  (() => {
    const root = host("cn-unetpp", "upp3");
    if (!root) return;
    const TY = 172, SEQ = [[1, 3, 5], [14, 16, 18], [40, 42, 44], [5, 6, 10, 14, 16, 24, 32, 36, 52, 68, 84, 92]];
    const CAP = ["$X^{0,0}$", "$X^{0,1}$", "$X^{0,2}$", "from below: $X^{1,2}$"], SEES = ["has seen $5 \\times 5$", "has seen $18 \\times 18$", "has seen $44 \\times 44$", "has seen $92 \\times 92$"];
    const RAT = ["3.6 times wider", "2.4 times wider", "2.1 times wider"], COLS = [DC[0][1], DC[1][1], DC[2][1], UPC[1]];
    let net = "pp", user = false, prev = -2, mM = null;
    /* st: e[4] (how far each view has grown), pp (1: U-Net++, the two middle inputs exist), eR (the steps between the views are marked), e0 */
    const fig = st => { let o = gop(st.e0, `<rect x="56" y="113" width="13" height="13" fill="none" stroke="#1f3a68" stroke-width="2"/>` + small(76, 124, "what that input has seen around the red pixel", 12.5, INK)); const by = TY + TW + 62;
      for (let q = 0; q < 4; q++) { const x = TX[q], cx = x + TW / 2, has = q === 0 || q === 3 || st.pp > 0, e = has ? st.e[q] : 0, [r, k] = grow(SEQ[q], e), done = e >= 1;
        o += gop(st.e0 * (has ? (e > 0 ? 1 : .5) : .32), small(cx, TY - 9, CAP[q], 13, has ? COLS[q] : "#8a97ab", mid + ";font-weight:700")
          + (has ? tile(x, TY, TW, e > 0 ? r : 0, -1, e > 0) : `<rect x="${f1(x)}" y="${TY}" width="${TW}" height="${TW}" fill="none" stroke="#9aa8bc" stroke-dasharray="5 4"/>`));
        if (has && k >= 0) o += mono(cx, TY + TW + 22, Math.round(r) + " × " + Math.round(r), 13.5, INK, mid + ";font-weight:700");
        if (has && done) o += small(cx, TY + TW + 22, SEES[q], 13.5, INK, mid + ";font-weight:700"); }
      /* the steps between neighbouring views: a bracket under the row */
      const br = (q1, q2, t, c) => { const x1 = TX[q1] + TW / 2, x2 = TX[q2] + TW / 2; return `<path d="M${f1(x1)} ${by - 8}V${by}H${f1(x2)}V${by - 8}" fill="none" stroke="${c}" stroke-width="1.5"/>` + small((x1 + x2) / 2, by + 18, t, 13, c, mid + ";font-weight:700"); };
      if (st.eR > 0) o += gop(st.eR, st.pp > 0 ? br(0, 1, RAT[0], G2) + br(1, 2, RAT[1], G2) + br(2, 3, RAT[2], G2) : br(0, 3, "18 times wider, in one step", RED));
      return o; };
    const SAY = {u: "U-Net: the last node merges a 5-pixel view with a 92-pixel view, and nothing in between.", pp: "U-Net++: views of 18 and 44 pixels in between. Each merge joins features that are more alike."};
    shell(root, "upp3", K.card("upp3", 30, 66, 940, 380) + head(54, 98, "What the last node is given to merge") + chips("nt", [["u", "U-Net"], ["pp", "U-Net++"]], 946, 80, 12) + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 2, code: [[0, 1], [3, 4], [6, 9], [5, 6, 7], [5, 6, 7], [8, 9]], dur: [2600, 3200, 5600, 3600, 3600, 3200], rest: "Why should more nodes between encoder and decoder make the mask better?",
      say: ["The same pixel as before. What has each input of the last node seen around it?", "The skip from the encoder: two convolutions deep. It has seen 5 × 5 pixels.", "The other input went to the bottom and back: 92 × 92. In U-Net these two meet directly.",
            "U-Net++ adds a node that has also looked one level down: 18 × 18.", "And one that has looked two levels down: 44 × 44.", "Four views in steps of two to four, not one jump of eighteen. Each merge is easier."],
      onReset: () => { net = "pp"; user = false; prev = -2; if (mM) mM("pp"); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; net = k >= 3 || k < 0 ? "pp" : "u"; if (mM) mM(net); }
        const pr = m => k > m ? 1 : k === m ? (a.p(m) >= 1 ? 1 : a.p(m) * .9999) : 0;
        const st = user ? {e: [1, 1, 1, 1], pp: net === "pp" ? 1 : 0, eR: 1, e0: 1}
          : k < 0 ? {e: [0, 0, 0, 0], pp: 1, eR: 0, e0: .5} : {e: [pr(1), pr(3), pr(4), pr(2)], pp: k >= 3 ? 1 : 0, eR: k === 2 ? seg(a.p(2), .8, 1) : k === 3 || k === 4 ? 0 : k === 5 ? seg(a.p(5), .1, .5) : 0, e0: k > 0 ? 1 : lerp(.5, 1, ease(seg(a.p(0), .05, .5)))};
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: SAY[net], code: net === "pp" ? [5, 6, 7, 8] : [9]} : null; }});
    mM = wireChips(root, "nt", v => { net = v; user = true; api.paint(); }); mM("pp");
    api.paint();
  })();

  (() => {
    const root = host("cn-unetpp", "upp2");
    if (!root) return;
    const BX = 640, BW = 300, BY = 410;
    let keep = 2, user = false, prev = -2, mM = null;
    /* lit: how many depths count (may be fractional while a depth comes in) */
    const bar = lit => { let x = BX, o = "", used = 0; WD.forEach((w, d) => { const bw = w / WALL * BW, e = Math.max(0, Math.min(1, lit - Math.max(0, d - 1))), on = d === 0 ? lit > 0 : e > 0; used += d === 0 ? (lit > 0 ? w : 0) : Math.round(w * e);
        o += `<rect x="${f1(x)}" y="${BY}" width="${f1(bw)}" height="16" fill="${DC[d][1]}" opacity="${on ? f1(.25 + .75 * (d === 0 ? 1 : e)) : .16}"/>`; x += bw; });
      return small(BX, BY - 10, "weights used: " + cm(used) + " of " + cm(WALL), 13.5, INK, "font-weight:700") + o + `<rect x="${BX}" y="${BY}" width="${BW}" height="16" fill="none" stroke="${LINE}" stroke-width="1"/>`; };
    const SAY = {1: "Depth 1: three nodes, 407,232 weights. The cheapest mask.", 2: "Depth 2: six nodes. About a quarter of the weights of the whole network.", 3: "Depth 3: all ten nodes. Most of the weights sit at the deepest level."};
    shell(root, "upp2", K.card("upp2", 30, 66, 940, 380) + head(54, 98, "Every top node can give a mask") + chips("kp", [["1", "depth 1"], ["2", "depth 2"], ["3", "depth 3"]], 946, 80, 12) + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 3, code: [[0, 1, 2, 3], [6, 7, 8], [9, 10, 11], [2, 3], [4, 5, 12]], dur: [3200, 3200, 3200, 3200, 3600], rest: "How deep should the U be? U-Net++ does not have to decide before training.",
      say: ["Deep supervision: every node of the top row gets a 1 × 1 head, and every head a loss.", "The first head needs only three nodes: a U-Net one level deep.", "The second needs six. Every head closes a U-Net of its own depth, on one shared encoder.",
            "The third uses all ten: 8.9 million weights, most of them at the deepest level.", "After training, cut at the head that is good enough. Nodes beyond it are never run."],
      onReset: () => { keep = 2; user = false; prev = -2; if (mM) mM("2"); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; keep = k === 1 ? 1 : k === 3 || k < 1 ? 3 : 2; if (mM) mM(String(keep)); }
        const p = k >= 0 ? a.p(k) : 0, e = ease(seg(p, .08, .7)), kp = user ? keep : k < 1 ? 0 : keep, lit = user ? keep : k < 1 ? 3 : k === 1 ? e : k === 2 ? 1 + e : k === 3 ? 2 + e : 3 - e;
        root.querySelector(".h-p").innerHTML = lattice({e0: user || k >= 0 ? 1 : .5, b: 3, sel: "", keep: kp, eH: user || k > 0 ? 1 : k === 0 ? seg(p, .1, .9) : 0}) + gop(user || k >= 0 ? 1 : .5, bar(lit));
        return user ? {say: SAY[keep], code: keep === 1 ? [6, 7, 8] : keep === 2 ? [5, 6, 7, 8, 9, 10, 11, 12] : [1, 2, 3]} : null; }});
    mM = wireChips(root, "kp", v => { keep = +v; user = true; api.paint(); }); mM("2");
    api.paint();
  })();
}
