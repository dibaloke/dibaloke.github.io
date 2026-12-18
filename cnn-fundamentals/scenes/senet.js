import {getKits} from "./kit.js";
import FM from "./network-image.js";
export function initialize(slide) {
/* CN:SE SE-ResNet-50: the ResNet-50 residual stream with a squeeze-and-excitation step in every block: the branch output F(x) is squeezed
       (each channel averaged to one number), excited (two small dense layers and a sigmoid give one weight per channel) and scaled (every channel
       multiplied by its weight, shown with the channels pulled apart and tinted by their weights) before the add.
       Built on the ResNet-50 scene: ResNet-50 end to end, as a residual stream. The 3D feature volume x travels along one horizontal stream; every bottleneck block
       copies it up into a branch (1 x 1 squeeze, 3 x 3, 1 x 1 expand) while the stream carries x on unchanged (or through a 1 x 1 projection
       when the shape changes); then the two volumes, now the same shape, slide together and add cell by cell, followed by a ReLU.
       Drawn to scale: height and width one unit per cell, depth one unit per 16 channels; the view pans and zooms block by block. */
    (() => {
      const P = getKits(slide).P, C = getKits(slide).C;
      if (!P || !C) return;
      const {K, TONE, ease, f1, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, slider, wireSlider, gop} = P;
      const {COL, DX, DY} = C, B = TONE.b, G2 = "#23863f", KT = "#3fb65c", OR = "#c2410c", ORL = "#fdba74", LN = "#4b5a70", EMPTY = "#fbf8f0";
      const root = host("cn-senet", "se1");
      if (!root) return;
      const cl = (v, a, b) => Math.max(a, Math.min(b, v)), cm = v => v.toLocaleString("en-US");
      const BLUE = COL.inp, GRN = "#d5e9cd", RES = "#fbd3a6", PRJ = "#cdd7e8", RESC = "#c46a12";
      const IMG = FM && FM.imgs && FM.imgs.cat ? FM.imgs.cat.src : "";

      /* ---- geometry, to scale: one unit per cell of height or width, one unit per 16 channels of depth ---- */
      const CS = 1 / 16, VX0 = 44, VW = 912, SX = 500, YS = 374, BR = 122, LT = 198;
      const TS = [], mk = (c, hw, x, y, role) => { const t = {c, hw, x, y, role, f: hw, d: Math.max(.3, c * CS), op: 0}; t.w = t.f + DX * t.d; TS.push(t); return t; };
      const ENDX = t => t.f + Math.min(DX * t.d, .7 * t.f);   // where an arrow can leave a volume, past its depth
      const OX = DX * 30, OY = DY * 30;                        // the gap between the R, G and B slices of the input, in pixels

      const OPS = [], BLK = [];
      const zS = .67, yS = (318 - YS) / zS;
      const tI = mk(3, 224, 0, yS, "in"), tC1 = mk(64, 112, 0, yS, "stem"), tM = mk(64, 56, 0, 0, "stream");
      tC1.x = tI.f + 40 / zS + 80; tM.x = tC1.x + tC1.w + 175;
      const camS = {x: (tI.x + tM.x + tM.w) / 2 + 40, z: zS};
      OPS.push({k: "in", name: "input", cam: camS, wt: 1, prm: 0});
      OPS.push({k: "conv", name: "conv1", src: tI, dst: tC1, n: 7, st: 2, cam: camS, wt: 1.6, prm: 9408 + 128}); tC1.op = 1;
      OPS.push({k: "pool", name: "maxpool", src: tC1, dst: tM, n: 3, st: 2, cam: camS, wt: 1.1, prm: 0}); tM.op = 2;
      let X = tM, cin = 64;
      [[64, 3, 1], [128, 4, 2], [256, 6, 2], [512, 3, 2]].forEach(([w, nb, s0], si) => {
        for (let b = 0; b < nb; b++) {
          const st = b === 0 ? s0 : 1, proj = b === 0, hin = X.hw, hout = hin / st, gap = .5 * hin + 12;
          const sp = Math.max(...[[cin, hin], [w, hin], [w, hout], [4 * w, hout]].map(([c, h]) => h + DX * Math.max(.3, c * CS))) + gap, yw = hout + DX * 4 * w * CS;
          const z = Math.min(860 / (4 * sp + yw), 64 / hin, 3.5), yb = -BR / z, bx = X.x, tag = `${si + 1}.${b + 1}`;
          const k = {s: si + 1, b: b + 1, nb, w, cin, hin, hout, st, proj, sp, z, yb, gap, X, id: BLK.length};
          k.cam = {x: bx + (4 * sp + yw) / 2, z};
          k.Xc = mk(cin, hin, bx, yb, "copy"); k.A = mk(w, hin, bx + sp, yb, "branch"); k.Bt = mk(w, hout, bx + 2 * sp, yb, "branch"); k.Cc = mk(4 * w, hout, bx + 3 * sp, yb, "res");
          if (proj) k.P = mk(4 * w, hout, bx + 2 * sp, 0, "proj");
          k.Y = mk(4 * w, hout, bx + 4 * sp, 0, "stream");
          k.xa = k.Y.x - gap / 2;                                                  // the add
          k.xw = proj ? k.P.x - gap * .55 - X.w : k.xa - 9 / z - X.w - 2;          // where the travelling x waits
          k.i0 = OPS.length;
          OPS.push({k: "fork", name: tag + " read x", blk: k, dst: k.Xc, cam: k.cam, wt: .9, prm: 0});
          OPS.push({k: "conv", name: tag + " squeeze", blk: k, src: k.Xc, dst: k.A, n: 1, st: 1, cam: k.cam, wt: 1, prm: cin * w + 2 * w, part: "a"});
          OPS.push({k: "conv", name: tag + " 3x3", blk: k, src: k.A, dst: k.Bt, n: 3, st, cam: k.cam, wt: 1.2, prm: 9 * w * w + 2 * w, part: "b"});
          OPS.push({k: "conv", name: tag + " expand", blk: k, src: k.Bt, dst: k.Cc, n: 1, st: 1, cam: k.cam, wt: 1, prm: 4 * w * w + 8 * w, part: "c"});
          OPS.push({k: "se", name: tag + " SE", blk: k, cam: k.cam, wt: b === 0 ? 3.2 : 1.3, prm: 2 * (4 * w) * (w / 4) + w / 4 + 4 * w, C: 4 * w});
          if (proj) OPS.push({k: "conv", name: tag + " project", blk: k, src: null, dst: k.P, n: 1, st, cam: k.cam, wt: 1, prm: cin * 4 * w + 8 * w, part: "p"});
          OPS.push({k: "add", name: tag + " add", blk: k, dst: k.Y, cam: k.cam, wt: 1.6, prm: 0});
          k.i1 = OPS.length - 1;
          for (let j = k.i0; j <= k.i1; j++) if (OPS[j].dst) OPS[j].dst.op = j;
          BLK.push(k); X = k.Y; cin = 4 * w; } });
      const yL = X, zH = 2.4, VH = 130 / 2048 / zH, yH = -52 / zH;
      const tA = {n: 2048, x: yL.x + yL.w + 34 / zH, y: yH, w: 12 / zH, col: "#2f6f8f"}, tF = {n: 1000, x: 0, y: yH, w: 12 / zH, col: "#7c3aed"}, tSm = {x: 0};
      tA.h = tA.n * VH; tF.h = tF.n * VH; tF.x = tA.x + tA.w + 74 / zH; tSm.x = tF.x + tF.w + 70 / zH;
      const camH = {x: (yL.x + tSm.x + 170 / zH) / 2, z: zH};
      OPS.push({k: "gap", name: "avgpool", src: yL, dst: tA, cam: camH, wt: 1.5, prm: 0}); tA.op = OPS.length - 1;
      OPS.push({k: "fc", name: "fc", src: tA, dst: tF, cam: camH, wt: 1.5, prm: 2049000}); tF.op = OPS.length - 1;
      OPS.push({k: "soft", name: "softmax", cam: camH, wt: 1.5, prm: 0}); tSm.op = OPS.length - 1;
      const N = OPS.length - 1, TOTAL = OPS.reduce((s, o) => s + o.prm, 0), ENDW = tSm.x + 200 / zH;

      /* ---- the player's moves: input, stem, the four stages, the head; inside a move each op gets time in proportion to its weight ---- */
      const MV = [[0, 0], [0, 2]];
      { let a = 2; [1, 2, 3, 4].forEach(s => { const last = BLK.filter(k => k.s === s).pop().i1; MV.push([a, last]); a = last; }); MV.push([a, N]); }
      const qOf = (m, p) => { const [a, b] = MV[m]; if (b <= a) return a; let acc = p * OPS.slice(a + 1, b + 1).reduce((s, o) => s + o.wt, 0);
        for (let i = a + 1; i <= b; i++) { if (acc <= OPS[i].wt) return i - 1 + acc / OPS[i].wt; acc -= OPS[i].wt; } return b; };
      const DUR = MV.map(([a, b], m) => m === 0 ? 2400 : Math.round(OPS.slice(a + 1, b + 1).reduce((s, o) => s + o.wt, 0) * 1000));

      /* ---- the view ---- */
      const camAt = q => { const i = cl(Math.ceil(q - 1e-9), 1, N), t = q - (i - 1), a = OPS[i - 1].cam, b = OPS[i].cam;
        if (q <= 0 || a === b) return q <= 0 ? OPS[0].cam : b;
        const u = ease(cl(t / .9, 0, 1)); return {x: lerp(a.x, b.x, u), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), u))}; };
      let cam = camS;
      const Xs = x => SX + (x - cam.x) * cam.z, Ysc = y => YS + y * cam.z;
      const R = (x, y, w, h, fill, extra = "") => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, w))}" height="${f1(Math.max(0, h))}" fill="${fill}"${extra}/>`;
      const shade = (c, t) => mix(c, "#5b6b82", t);
      const COLR = t => t.role === "branch" ? GRN : t.role === "res" ? RES : t.role === "proj" ? PRJ : BLUE;

      /* a volume at world (x, y): its face is height x width, its depth the channels; Pn of its hw * hw positions are filled */
      const vbox = (t, x, y, Pn, c, cur, alpha = 1) => { const z = cam.z, sx = Xs(x), f = t.f * z, sy = Ysc(y) - f / 2, dx = DX * t.d * z, dy = DY * t.d * z, sw = cur ? 1.5 : .9;
        if (sx > 1010 || sx + f + Math.max(dx, 2 * OX) < 30) return "";
        let o = "";
        if (t.role === "in") {
          [["b", "#2563eb"], ["g", "#16a34a"], ["r", "#dc2626"]].forEach(([ch, cc], k) => { const ox = sx + OX * (2 - k), oy = sy + OY * (2 - k);
            o += (IMG ? `<image href="${IMG}" x="${f1(ox)}" y="${f1(oy)}" width="${f1(f)}" height="${f1(f)}" preserveAspectRatio="none" filter="url(#sx-ch-${ch})"/>` : R(ox, oy, f, f, cc))
              + R(ox, oy, f, f, "none", ` stroke="${cc}" stroke-width="1.3"`) + small(ox + f + 4, oy + f - 1, ch.toUpperCase(), 11, cc, "font-weight:700"); });
          return o; }
        const top = (w, fill) => `<path d="M${f1(sx)} ${f1(sy)}l${f1(dx)} ${f1(dy)}h${f1(w)}l${f1(-dx)} ${f1(-dy)}Z" fill="${fill}"/>`;
        const side = (h, fill) => `<path d="M${f1(sx + f)} ${f1(sy)}l${f1(dx)} ${f1(dy)}v${f1(h)}l${f1(-dx)} ${f1(-dy)}Z" fill="${fill}"/>`;
        const H = t.hw, M = H * H, n = cl(Pn, 0, M), rows = Math.floor(n / H), part = (n % H) / H, cz = f / H;
        o += top(f, EMPTY) + side(f, EMPTY) + R(sx, sy, f, f, EMPTY);
        if (n > 0) { o += top(f * Math.min(1, n / H), shade(c, .12));
          if (rows) o += side(cz * rows, shade(c, .3)) + R(sx, sy, f, cz * rows, c);
          if (part > 0 && rows < H) o += R(sx, sy + cz * rows, f * part, cz, c); }
        o += `<path d="M${f1(sx)} ${f1(sy)}l${f1(dx)} ${f1(dy)}h${f1(f)}l${f1(-dx)} ${f1(-dy)}ZM${f1(sx + f + dx)} ${f1(sy + dy)}v${f1(f)}l${f1(-dx)} ${f1(-dy)}" fill="none" stroke="${LN}" stroke-width="${sw}" stroke-linejoin="round"/>`
          + R(sx, sy, f, f, "none", ` stroke="${LN}" stroke-width="${sw}"`);
        return alpha < 1 ? `<g opacity="${f1(alpha)}">${o}</g>` : o; };

      /* where the kernel is: a few positions over the output, in raster order */
      const lat = (H, t) => { const G = Math.min(H, 3), n = G * G, j = cl(Math.floor(t * n), 0, n - 1); return {r: Math.round(Math.floor(j / G) * (H - 1) / (G - 1)), c: Math.round((j % G) * (H - 1) / (G - 1))}; };
      /* the kernel box, through every channel of the volume it reads (a pool's window on one channel), and the output cell it writes */
      const scan = (s, d, n, st, t, pool) => { const z = cam.z, sx = Xs(s.x), sf = s.f * z, sy = Ysc(s.y) - sf / 2, sc = sf / s.hw, ox = Xs(d.x), ef = d.f * z, oy = Ysc(d.y) - ef / 2, H = d.hw, ec = ef / H;
        const {r, c} = lat(H, t), col = pool ? OR : G2, fil = pool ? ORL : KT, kz = Math.max(n * sc, Math.min(12, sf * .28));
        const kx = sx + cl((c * st + .5) * sc - kz / 2, 0, sf - kz), ky = sy + cl((r * st + .5) * sc - kz / 2, 0, sf - kz);
        const os = Math.max(ec, Math.min(7, ef * .16)), qx = ox + cl((c + .5) * ec - os / 2, 0, ef - os), qy = oy + cl((r + .5) * ec - os / 2, 0, ef - os);
        const dx = pool ? 0 : s.role === "in" ? 2 * OX : DX * s.d * z, dy = pool ? 0 : s.role === "in" ? 2 * OY : DY * s.d * z;
        return `<path d="M${f1(kx)} ${f1(ky)}l${f1(dx)} ${f1(dy)}h${f1(kz)}l${f1(-dx)} ${f1(-dy)}Z" fill="${fil}" fill-opacity=".55" stroke="${col}" stroke-width="1.3"/>`
          + `<path d="M${f1(kx + kz)} ${f1(ky)}l${f1(dx)} ${f1(dy)}v${f1(kz)}l${f1(-dx)} ${f1(-dy)}Z" fill="${fil}" fill-opacity=".4" stroke="${col}" stroke-width="1.3"/>`
          + R(kx, ky, kz, kz, fil, ` fill-opacity=".65" stroke="${col}" stroke-width="1.7"`)
          + `<path d="M${f1(kx + kz)} ${f1(ky + kz / 2)}C${f1(kx + kz + 34)} ${f1(ky + kz / 2 - 26)} ${f1(qx - 26)} ${f1(qy - 24)} ${f1(qx + os / 2)} ${f1(qy + os / 2)}" fill="none" stroke="${col}" stroke-width="1.3" stroke-dasharray="4 3"/>`
          + R(qx, qy, os, os, col); };

      /* labels (literal strings, so MathJax caches them) */
      const SHAPE = {"3x224": "$3 \\times 224 \\times 224$", "64x112": "$64 \\times 112 \\times 112$", "64x56": "$64 \\times 56 \\times 56$", "256x56": "$256 \\times 56 \\times 56$",
        "128x56": "$128 \\times 56 \\times 56$", "128x28": "$128 \\times 28 \\times 28$", "512x28": "$512 \\times 28 \\times 28$", "256x28": "$256 \\times 28 \\times 28$",
        "256x14": "$256 \\times 14 \\times 14$", "1024x14": "$1{,}024 \\times 14 \\times 14$", "512x14": "$512 \\times 14 \\times 14$", "512x7": "$512 \\times 7 \\times 7$", "2048x7": "$2{,}048 \\times 7 \\times 7$"};
      const KD1 = {64: "$1 \\times 1 \\times 64$", 128: "$1 \\times 1 \\times 128$", 256: "$1 \\times 1 \\times 256$", 512: "$1 \\times 1 \\times 512$", 1024: "$1 \\times 1 \\times 1{,}024$", 2048: "$1 \\times 1 \\times 2{,}048$"};
      const KD3 = {64: "$3 \\times 3 \\times 64$", 128: "$3 \\times 3 \\times 128$", 256: "$3 \\times 3 \\times 256$", 512: "$3 \\times 3 \\times 512$"};
      const lab = (t, cur, x = t.x, y = t.y, dy = 0) => { const cx = Xs(x + t.f / 2); if (cx < 0 || cx > 1000) return "";
        return small(cx, Ysc(y) + t.f * cam.z / 2 + 15 + dy, SHAPE[t.c + "x" + t.hw], 11, cur ? B[2] : MUTED, mid + (cur ? ";font-weight:650" : "")); };
      const arrow = (x1, y1, x2, y2, c = "#9aa3b5") => { const a = Math.atan2(y2 - y1, x2 - x1), hx = x2 - 7 * Math.cos(a), hy = y2 - 7 * Math.sin(a);
        return `<path d="M${f1(x1)} ${f1(y1)}L${f1(hx)} ${f1(hy)}" stroke="${c}" stroke-width="1.3"/><path d="M${f1(x2)} ${f1(y2)}L${f1(hx - 3.6 * Math.sin(a))} ${f1(hy + 3.6 * Math.cos(a))}L${f1(hx + 3.6 * Math.sin(a))} ${f1(hy - 3.6 * Math.cos(a))}Z" fill="${c}"/>`; };
      const plus = (x, y, on) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="9.5" fill="${on ? "#fff4e6" : "#fff"}" stroke="${on ? RESC : INK}" stroke-width="${on ? 2 : 1.4}"/><path d="M${f1(x - 5)} ${f1(y)}h10M${f1(x)} ${f1(y - 5)}v10" stroke="${on ? RESC : INK}" stroke-width="1.8"/>`;

      /* ---- squeeze and excitation: one weight per channel (illustrative values, fixed per block) ---- */
      const SW = (k, j) => .06 + .92 * Math.abs(Math.sin(k.id * 7.13 + j * 2.71 + 1.3)) ** 1.4;
      const ZV = (k, j) => .15 + .85 * Math.abs(Math.sin(k.id * 3.7 + j * 1.91 + .4));
      const UL = Math.hypot(DX, DY), UV = [DX / UL, DY / UL];
      const seDraw = (k, t) => { const z = cam.z, v = k.Cc, f = v.f * z, sx = Xs(v.x), sy = Ysc(v.y) - f / 2, D = v.d * z, hs = "paint-order:stroke;stroke:#ffffff;stroke-width:5px;stroke-linejoin:round";
        const yb = Ysc(v.y) + f / 2 + 30, cx = sx + f / 2 + DX * D / 2;
        if (t < .35) { const u = t / .35, wx = sx + DX * D * u, wy = sy + DY * D * u;
          return {vol: null, fx: R(wx, wy, f, f, ORL, ` fill-opacity=".6" stroke="${OR}" stroke-width="1.6"`)}; }
        if (t < .6) return {vol: null, fx: ""};
        // the channels fan out side by side over a veil, each tinted by its weight, its channel and weight written under it
        const e = t < .75 ? ease((t - .6) / .15) : t > .9 ? ease((1 - t) / .1) : 1, ch = [0, 1, 2, v.c - 1], room = 944 - sx - f;
        const sp = Math.max(Math.min(Math.max(f + 14, 58), room / 3.6), Math.min(58, room / 3.6)), yv = Ysc(0) - 22;
        let o = `<rect x="${f1(sx - 8)}" y="${LT}" width="${f1(VX0 + VW - sx + 8)}" height="${f1(Math.max(0, yv - LT))}" fill="#ffffff" opacity="${f1(.9 * e)}"/>`;
        for (let j = 3; j >= 0; j--) { const tr = ch[j] / v.c, ex = (j + (j === 3 ? .6 : 0)) * sp, ox = lerp(DX * D * tr, ex, e), oy = lerp(DY * D * tr, 0, e), w8 = SW(k, ch[j]), x = sx + ox, y = sy + oy, fc = mix("#ffffff", RES, .12 + .88 * w8);
          o += `<path d="M${f1(x)} ${f1(y)}l${f1(UV[0] * 3)} ${f1(UV[1] * 3)}h${f1(f)}l${f1(-UV[0] * 3)} ${f1(-UV[1] * 3)}ZM${f1(x + f)} ${f1(y)}l${f1(UV[0] * 3)} ${f1(UV[1] * 3)}v${f1(f)}l${f1(-UV[0] * 3)} ${f1(-UV[1] * 3)}Z" fill="${shade(fc, .2)}" stroke="${LN}" stroke-width=".6"/>`
            + R(x, y, f, f, fc, ` stroke="${LN}" stroke-width=".9"`);
          if (e > .6) o += mono(x + f / 2, y + f + 15, `ch ${cm(ch[j] + 1)}`, 10, MUTED, mid) + mono(x + f / 2, y + f + 29, `× ${w8.toFixed(2)}`, 10.5, w8 > .5 ? RESC : "#5b6577", mid + ";font-weight:700"); }
        if (e > .6) o += small(sx + 2.8 * sp + f / 2, sy + f + 22, "&#8943;", 15, MUTED, mid + ";font-weight:700");
        return {vol: null, fx: "", over: o}; };

      /* ---- one block: the wiring, the volumes, the travelling copies ---- */
      const block = (k, q, i, t) => { const z = cam.z, ybs = Ysc(k.yb), xa = Xs(k.xa);
        if (Xs(k.X.x) > 1010 || Xs(k.Y.x + k.Y.w) < 30) return {back: "", front: "", top: ""};
        const done = o => q >= o - 1e-9, inside = i >= k.i0 && i <= k.i1, adding = inside && OPS[i].k === "add";
        let back = "", front = "";
        // wiring: up into the branch, along it, down into the add; the stream runs underneath
        back += arrow(Xs(k.X.x + k.X.f / 2), YS - k.X.f * z / 2 - DY * 0 - 3, Xs(k.X.x + k.X.f / 2), ybs + k.Xc.f * z / 2 + 4);
        [[k.Xc, k.A, "$1 \\times 1$", ""], [k.A, k.Bt, "$3 \\times 3$", k.st === 2 ? "stride 2" : ""], [k.Bt, k.Cc, "$1 \\times 1$", ""]].forEach(([a, b, l, l2]) => {
          const x1 = Xs(a.x) + ENDX(a) * z + 4, x2 = Xs(b.x) - 5; if (x2 - x1 < 10) return;
          back += arrow(x1, ybs, x2, ybs) + small((x1 + x2) / 2, ybs - 6, l, 10.5, "#5b6577", mid) + (l2 ? small((x1 + x2) / 2, ybs + 14, l2, 10.5, "#5b6577", mid) : ""); });
        const cx1 = Xs(k.Cc.x) + ENDX(k.Cc) * z + 4;
        back += `<path d="M${f1(cx1)} ${f1(ybs)}H${f1(xa)}V${f1(YS - 16)}" fill="none" stroke="${adding ? RESC : "#9aa3b5"}" stroke-width="${adding ? 1.8 : 1.3}"/>` + arrow(xa, YS - 17, xa, YS - 10, adding ? RESC : "#9aa3b5");
        let top = "";
        if (k.proj) { const pT = Ysc(0) - k.P.f * z / 2 + DY * k.P.d * z, pB = Ysc(0) + k.P.f * z / 2, L = k.st === 2 ? "projection $1 \\times 1$, stride 2" : "projection $1 \\times 1$, stride 1";
          top += pB + 34 <= 432 ? small(Xs(k.P.x + k.P.f / 2), pB + 15, L, 10.5, "#5b6577", mid) : small(Xs(k.P.x + k.P.f / 2), pT - 8, L, 10.5, "#5b6577", mid); }
        // the volumes
        const st = (tt, c) => { const pr = cl(q - (tt.op - 1), 0, 1), cur = inside && OPS[i].dst === tt && t < 1, o = OPS[tt.op];
          let Pn = 0;
          if (pr >= 1) Pn = tt.hw * tt.hw;
          else if (pr > 0) { if (o.k === "conv") { const p = lat(tt.hw, pr); Pn = p.r * tt.hw + p.c; } else if (o.k === "add") Pn = Math.floor(cl((pr - .4) / .5, 0, 1) * tt.hw * tt.hw); }
          const body = vbox(tt, tt.x, tt.y, Pn, c, cur), pl = tt.role === "proj" && Ysc(0) + tt.f * z / 2 + 34 <= 432;
          if (tt.role !== "copy" && (tt.role === "stream" || tt.role === "proj" || cur || (inside && OPS[i].src === tt))) top += `<g opacity="${pr > 0 ? 1 : .45}">${pl ? lab(tt, cur, tt.x, tt.y, 15) : lab(tt, cur)}</g>`;
          return pr > 0 ? body : `<g opacity=".38">${body}</g>`; };
        const seNow = inside && OPS[i].k === "se" ? seDraw(k, t) : null;
        back += st(k.Xc, BLUE) + st(k.A, GRN) + st(k.Bt, GRN) + (seNow && seNow.vol ? seNow.vol : st(k.Cc, RES)) + (k.proj ? st(k.P, PRJ) : "");
        if (seNow) { front += seNow.fx; if (seNow.over) seOver += seNow.over; }
        front += st(k.Y, BLUE) + plus(xa, YS, adding);
        // the travelling copies: x up into the branch; x along the stream (through the projection); both into the add
        if (inside) { const o = OPS[i];
          if (o.k === "fork") front += vbox(k.X, k.X.x, lerp(0, k.yb, ease(t)), 1e9, BLUE, false, .6);
          else { const u = ease(cl((q - k.i0) / 3, 0, 1)), xr = lerp(k.X.x, k.xw, u);
            if (o.k !== "add") front += vbox(k.X, xr, 0, 1e9, BLUE, false, .6);
            else { const a = ease(cl(t / .4, 0, 1)), fade = .6 * (1 - cl((t - .4) / .5, 0, 1));
              const sh = k.proj ? k.P : k.X, sx0 = k.proj ? k.P.x : k.xw;
              if (fade > 0) front += vbox(sh, lerp(sx0, k.Y.x, a), 0, 1e9, k.proj ? PRJ : BLUE, false, fade) + vbox(k.Cc, lerp(k.Cc.x, k.Y.x, a), lerp(k.yb, 0, a), 1e9, RES, false, fade); } }
          if (o.k === "conv") { const s = o.part === "p" ? Object.assign({}, k.X, {x: k.xw, y: 0}) : o.src; front += scan(s, o.dst, o.n, o.st, t, false); } }
        if (adding && t > .85) front += small(xa - 14, YS - 14, "ReLU", 11, RESC, end + ";font-weight:700");
        return {back, front, top}; };

      /* ---- the head: average pool, the dense layer, softmax ---- */
      const PR = [.62, .14, .07, .04, .03];
      const bar = (v, fr, cur) => { const z = cam.z, x = Xs(v.x), w = Math.max(8, v.w * z), h = v.h * z, y0 = Ysc(v.y) - h / 2;
        if (x > 1010 || x + w < 30) return "";
        return R(x, y0, w, h, EMPTY, ` rx="2"`) + (fr > 0 ? R(x, y0, w, h * fr, mix("#ffffff", v.col, .7), ` rx="2"`) : "") + R(x, y0, w, h, "none", ` rx="2" stroke="${cur ? INK : "#b8c2d6"}" stroke-width="${cur ? 1.5 : 1.1}"`)
          + (cur && fr < 1 ? R(x - 4, y0 + h * fr - 1, w + 8, 2, v.col) : ""); };
      const headDraw = (q, i, t) => { const z = cam.z, pa = cl(q - (tA.op - 1), 0, 1), pf = cl(q - (tF.op - 1), 0, 1), ps = cl(q - (tSm.op - 1), 0, 1);
        if (Xs(tA.x) > 1010) return "";
        const ax = Xs(tA.x), aw = Math.max(8, tA.w * z), fx = Xs(tF.x), fw = Math.max(8, tF.w * z), yc = Ysc(yH);
        let o = `<g opacity="${pa > 0 ? 1 : .38}">${bar(tA, pa, i === tA.op && t < 1)}${small(ax + aw / 2, yc + tA.h * z / 2 + 16, "avg pool", 11, MUTED, mid)}${small(ax + aw / 2, yc + tA.h * z / 2 + 31, "2,048", 11, MUTED, mid)}</g>`
          + `<g opacity="${pf > 0 ? 1 : .38}">${bar(tF, pf, i === tF.op && t < 1)}${small(fx + fw / 2, yc + tF.h * z / 2 + 16, "fc", 11, MUTED, mid)}${small(fx + fw / 2, yc + tF.h * z / 2 + 31, "1,000", 11, MUTED, mid)}</g>`;
        o += arrow(Xs(yL.x) + ENDX(yL) * z + 5, YS, ax - 4, Math.min(YS, yc + tA.h * z / 2 - 4)) + arrow(ax + aw + 4, yc, fx - 5, yc) + arrow(fx + fw + 4, yc, Xs(tSm.x) - 4, yc);
        if (i === tA.op && t < 1) { const f = yL.f * z, sx = Xs(yL.x) + DX * yL.d * z * t, sy = Ysc(0) - f / 2 + DY * yL.d * z * t;
          o += R(sx, sy, f, f, ORL, ` fill-opacity=".7" stroke="${OR}" stroke-width="1.6"`)
            + `<path d="M${f1(sx + f)} ${f1(sy + f / 2)}C${f1(sx + f + 30)} ${f1(sy - 20)} ${f1(ax - 30)} ${f1(yc - tA.h * z / 2 + tA.h * z * t - 20)} ${f1(ax - 2)} ${f1(yc - tA.h * z / 2 + tA.h * z * t)}" fill="none" stroke="${OR}" stroke-width="1.3" stroke-dasharray="4 3"/>`; }
        if (i === tF.op && t < 1) { const yy = yc - tF.h * z / 2 + tF.h * z * t; for (let k = 0; k <= 12; k++) o += `<path d="M${f1(ax + aw + 1)} ${f1(yc - tA.h * z / 2 + tA.h * z * k / 12)}L${f1(fx - 1)} ${f1(yy)}" stroke="#2f6f8f" stroke-opacity=".3" stroke-width=".9"/>`; }
        if (ps > 0) { const x = Xs(tSm.x) + 4, y0 = yc - 50;
          o += small(x, y0 - 12, "probabilities, 1,000 classes", 11.5, MUTED);
          PR.forEach((p, k) => { const w = 110 * p / PR[0] * Math.min(1, ps * 1.4), yy = y0 + k * 19;
            o += R(x, yy, Math.max(1.5, w), 12, k ? "#c4b5fd" : "#7c3aed", ` rx="3"`) + gop(seg(ps, .5, 1), mono(x + w + 6, yy + 10.5, p.toFixed(2), 11.5, k ? MUTED : "#5b21b6", k ? "" : "font-weight:700")); }); }
        return o; };

      /* ---- top left: what computes the current step, with its dimensions ---- */
      const slab = (gx, gy, n, Cn, lt, sd, fr, stc, cz) => { const f = n * cz, br = Cn > 6, nf = br ? 4 : Cn, gp = 1.6, tot = br ? nf + gp + 1 : nf, off = s => [gx + DX * cz * s, gy + DY * cz * s];
        const grid = (ax, ay) => { let g = ""; for (let k = 1; k < n; k++) g += `M${f1(ax + k * cz)} ${f1(ay)}v${f}M${f1(ax)} ${f1(ay + k * cz)}h${f}`; return g ? `<path d="${g}" stroke="#ffffffc0" stroke-width="1"/>` : ""; };
        const cub = (s0, s1) => { const [ax, ay] = off(s0), dx = DX * cz * (s1 - s0), dy = DY * cz * (s1 - s0);
          let g = `<path d="M${f1(ax)} ${f1(ay)}l${f1(dx)} ${f1(dy)}h${f}l${f1(-dx)} ${f1(-dy)}Z" fill="${lt}" stroke="${stc}" stroke-width="1"/>`
            + `<path d="M${f1(ax + f)} ${f1(ay)}l${f1(dx)} ${f1(dy)}v${f}l${f1(-dx)} ${f1(-dy)}Z" fill="${sd}" stroke="${stc}" stroke-width="1"/>`;
          for (let k = 1; k < s1 - s0; k++) { const [bx, by] = off(s0 + k); g += `<path d="M${f1(bx)} ${f1(by)}h${f}v${f}" fill="none" stroke="#ffffffb0" stroke-width=".9"/>`; }
          return g; };
        let o = "";
        if (br) { const [bx, by] = off(nf + gp), [ax, ay] = off(nf);
          o += cub(nf + gp, tot) + R(bx, by, f, f, fr, ` stroke="${stc}" stroke-width="1"`) + grid(bx, by)
            + `<path d="M${f1(ax)} ${f1(ay)}L${f1(bx)} ${f1(by)}M${f1(ax + f)} ${f1(ay)}L${f1(bx + f)} ${f1(by)}M${f1(ax + f)} ${f1(ay + f)}L${f1(bx + f)} ${f1(by + f)}" stroke="${stc}" stroke-width="1" stroke-dasharray="2 2"/>`; }
        o += cub(0, nf) + R(gx, gy, f, f, fr, ` stroke="${stc}" stroke-width="1.2"`) + grid(gx, gy);
        const [ex, ey] = off(tot);
        return o + small(gx - 7, gy + f / 2 + 4, String(n), 11, stc, end + ";font-weight:700") + small(gx + f / 2, gy + f + 15, String(n), 11, stc, mid + ";font-weight:700")
          + small(ex + f + 7, ey + f / 2 + 4, cm(Cn), 11, stc, "font-weight:700"); };
      const kcard = (i) => { const o0 = OPS[i], x = 54, y = 104, w = 300, h = 92;
        let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#ffffff" stroke="#d9deea"/>`;
        const txt = (tx, cap, math, l2, l3) => small(tx, y + 22, cap, 11, MUTED) + small(tx, y + 43, math, 13, INK, "font-weight:700") + small(tx, y + 63, l2, 11.5, "#3c4558") + small(tx, y + 82, l3, 11.5, MUTED);
        const green = (n, Cn) => slab(x + 30, y + 46 - n * (n >= 5 ? 6 : 9) / 2, n, Cn, mix(KT, "#ffffff", .3), mix(KT, "#1d2130", .15), KT, G2, n >= 5 ? 6 : 9);
        const k = o0.blk;
        if (o0.k === "in" || o0.name === "conv1") return o + green(7, 3) + txt(x + 116, "kernel", "$7 \\times 7 \\times 3$", "64 kernels, stride 2, pad 3", "9,408 weights");
        if (o0.k === "pool") return o + slab(x + 38, y + 33, 3, 1, mix(ORL, "#ffffff", .2), mix(ORL, "#7c2d12", .18), ORL, OR, 9) + txt(x + 116, "window, on one channel", "$3 \\times 3$", "max, stride 2, pad 1", "no weights");
        if (o0.k === "fork") return o + txt(x + 16, "the block reads the stream", SHAPE[k.cin + "x" + k.hin], "a copy of x goes up into the branch", "the stream carries x on, unchanged");
        if (o0.part === "a") return o + green(1, k.cin) + txt(x + 116, "kernel, squeeze", KD1[k.cin], `${cm(k.w)} kernels: ${cm(k.cin)} → ${cm(k.w)}`, `${cm(k.cin * k.w)} weights`);
        if (o0.part === "b") return o + green(3, k.w) + txt(x + 116, k.st === 2 ? "kernel, stride 2" : "kernel", KD3[k.w], k.st === 2 ? `${cm(k.w)} kernels: ${k.hin} → ${k.hout} cells` : `${cm(k.w)} kernels, stride 1, pad 1`, `${cm(9 * k.w * k.w)} weights`);
        if (o0.part === "c") return o + green(1, k.w) + txt(x + 116, "kernel, expand", KD1[k.w], `${cm(4 * k.w)} kernels: ${cm(k.w)} → ${cm(4 * k.w)}`, `${cm(4 * k.w * k.w)} weights`);
        if (o0.part === "p") return o + green(1, k.cin) + txt(x + 116, "projection kernel", KD1[k.cin], `${cm(4 * k.w)} kernels, stride ${k.st}`, `${cm(k.cin * 4 * k.w)} weights`);
        if (o0.k === "se") return o + R(x + 22, y + 30, 8, 34, ORL, ` stroke="${OR}"`) + R(x + 40, y + 40, 8, 14, "#ddd6fe", ` stroke="#7c3aed"`) + R(x + 58, y + 30, 8, 34, mix("#ffffff", RES, .7), ` stroke="${RESC}"`)
          + small(x + 26, y + 78, "z", 10.5, MUTED, mid) + small(x + 62, y + 78, "s", 10.5, MUTED, mid)
          + txt(x + 116, "squeeze and excitation", "$s = \\sigma(W_2\\,\\mathrm{ReLU}(W_1 z))$", `${cm(o0.C)} → ${cm(o0.C / 16)} → ${cm(o0.C)}, then × s`, `${cm(o0.prm)} parameters, biases included`);
        if (o0.k === "add") return o + plus(x + 52, y + 46, true) + txt(x + 116, "add, then ReLU", k.proj ? "$W_s x + F(x)$" : "$x + F(x)$", "same shape: cell by cell", "every channel; no weights");
        if (o0.k === "gap") return o + txt(x + 16, "global average pool", "$2{,}048 \\times 7 \\times 7 \\to 2{,}048$", "each channel: the mean of its 49 cells", "no weights");
        if (o0.k === "fc") { const mw = 92, mh = 92 * 1000 / 2048;
          return o + R(x + 14, y + 46 - mh / 2, mw, mh, "#2f6f8f", ` fill-opacity=".55" stroke="#2f6f8f" stroke-width="1"`) + small(x + 14 + mw / 2, y + 46 + mh / 2 + 14, "to scale", 10.5, MUTED, mid)
            + txt(x + 116, "weights, out × in", "$1{,}000 \\times 2{,}048$", "1,000 class scores", "2,048,000 weights"); }
        return o + txt(x + 16, "softmax", "$1{,}000 \\to 1{,}000$", "scores to probabilities", "no weights; they sum to 1"); };

      /* ---- top right: the add of one block, one channel, 3 x 3 cells (illustrative numbers) ---- */
      const VAL = (k, j, a, b) => a + Math.floor(Math.abs(Math.sin(k * 91.7 + j * 12.9898 + 4.1)) * 1e4) % (b - a + 1);
      const apanel = (i, q, t) => { const x = 646, y = 104, w = 300, h = 92, o0 = OPS[i], k = o0.blk;
        let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#ffffff" stroke="#d9deea"/>`;
        if (!k) return o + small(x + 14, y + 24, o0.k === "in" || i <= 2 ? "the stem has no SE" : "after the last block", 11, MUTED)
          + small(x + 14, y + 48, o0.k === "in" || i <= 2 ? "every block after it squeezes, excites" : "the stream ends at 2,048 × 7 × 7:", 11.5, "#3c4558")
          + small(x + 14, y + 68, o0.k === "in" || i <= 2 ? "and rescales its F(x) channel by channel" : "average each channel, then classify", 11.5, "#3c4558");
        const jse = OPS.findIndex((oo, jj) => jj >= k.i0 && jj <= k.i1 && oo.k === "se"), ts = i === jse ? t : q >= jse - 1e-9 ? 1 : 0, C = 4 * k.w, nb = 30;
        const a1 = cl(ts / .35, 0, 1), a2 = cl((ts - .35) / .25, 0, 1), bx = x + 14, by = y + 70;
        const ph = i === jse ? (t < .35 ? "squeeze: each channel averaged to one number" : t < .6 ? `excite: ${cm(C)} → ${cm(C / 16)} → ${cm(C)}, then a sigmoid` : "scale: every channel times its own weight") : `SE of block ${k.s}.${k.b}: ${cm(C)} → ${cm(C / 16)} → ${cm(C)} (${nb} shown)`;
        let g = small(x + 14, y + 18, ph, 10.5, i === jse ? (t < .35 ? OR : t < .6 ? "#7c3aed" : RESC) : MUTED, i === jse ? "font-weight:650" : "");
        for (let j = 0; j < nb; j++) { const hz = 34 * ZV(k, j); g += R(bx + j * 3, by - hz, 2.2, hz, j / nb < a1 ? ORL : "#eef1f6"); }
        g += small(bx + 45, by + 13, "z: squeeze", 10, OR, mid);
        for (let j = 0; j < 8; j++) { const hz = 26 * (.3 + .7 * Math.abs(Math.sin(k.id + j * 1.7))); g += R(bx + 112 + j * 5, by - hz, 3.5, hz, a2 > .3 ? "#ddd6fe" : "#eef1f6", a2 > .3 ? ` stroke="#7c3aed" stroke-width=".5"` : ""); }
        g += small(bx + 131, by + 13, "ReLU", 10, "#7c3aed", mid) + `<path d="M${bx + 94} ${by - 18}h12M${bx + 156} ${by - 18}h12" stroke="#9aa3b5" stroke-width="1.2"/>`;
        for (let j = 0; j < nb; j++) { const hz = 34 * SW(k, j); g += R(bx + 176 + j * 3.4, by - hz, 2.5, hz, j / nb < a2 ? mix("#ffffff", RESC, .25 + .75 * SW(k, j)) : "#eef1f6"); }
        g += small(bx + 226, by + 13, "s: σ, in 0..1", 10, RESC, mid);
        return o + g; };

      /* ---- the middle of the top: where we are, and the scale ---- */
      const NICE = [8, 16, 32, 64, 128, 256];
      const status = i => { const o0 = OPS[i], k = o0.blk, z = cam.z, L = NICE.find(v => v * z >= 40) || 256, len = L * z, x1 = 500 + len / 2;
        const where = k ? `stage ${k.s}, block ${k.b} of ${k.nb}` : i <= 2 ? "stem" : "head";
        return small(500, 120, where, 12.5, INK, mid + ";font-weight:700") + small(500, 138, "drawn to scale: 1 unit per cell of height or width", 11, MUTED, mid)
          + small(500, 153, "and per 16 channels of depth", 11, MUTED, mid)
          + `<path d="M${f1(x1 - len)} 168v8M${f1(x1 - len)} 172H${f1(x1)}M${f1(x1)} 168v8" fill="none" stroke="${INK}" stroke-width="1.4"/>` + small(500, 190, `${L} cells, or ${cm(16 * L)} channels`, 11, MUTED, mid); };

      const mini = q => { const x0 = 156, w = 790, y = 452, kx = w / ENDW;
        let o = small(58, y + 12, "the whole network", 11, MUTED);
        const add = (xx, ww, hh, qi, col) => { o += `<rect class="sx-mm" data-q="${qi}" x="${f1(x0 + xx * kx)}" y="${f1(y + 8 - hh / 2)}" width="${f1(Math.max(2.5, ww * kx))}" height="${f1(hh)}" rx="1" fill="${q >= qi - 1e-6 ? col : "#d5dbe6"}" style="cursor:pointer"/>`; };
        const SC = ["#6b8fc9", "#6b8fc9", "#4f9a8a", "#a77bc4", "#d08a3a"];
        add(tI.x, tI.w, 18, 0, "#6b8fc9"); add(tC1.x, tC1.w, 12, 1, "#6b8fc9"); add(tM.x, tM.w, 7, 2, "#6b8fc9");
        BLK.forEach(k => { add(k.Y.x, k.Y.w, cl(k.Y.f * .17, 3, 10), k.i1, SC[k.s]); add(k.A.x, k.Cc.x + k.Cc.w - k.A.x, 2.5, k.i0 + 1, SC[k.s]); });
        add(tA.x, 8 / zH, 12, tA.op, "#2f6f8f"); add(tF.x, 8 / zH, 7, tF.op, "#7c3aed"); add(tSm.x, 60 / zH, 6, tSm.op, "#7c3aed");
        const a = cl(cam.x + (VX0 - SX) / cam.z, 0, ENDW), b = cl(cam.x + (VX0 + VW - SX) / cam.z, 0, ENDW);
        return o + `<rect x="${f1(x0 + a * kx)}" y="${y - 3}" width="${f1(Math.max(6, (b - a) * kx))}" height="22" rx="5" fill="none" stroke="${B[2]}" stroke-width="1.6"/>`; };
      const fmtW = v => v >= 1e6 ? (v / 1e6).toFixed(1) + " M" : v >= 1e3 ? (v / 1e3).toFixed(1) + " K" : String(v);

      let seOver = "";
      const fig = (q, e0) => { seOver = ""; const i = cl(Math.ceil(q - 1e-9), 0, N), t = i === 0 ? 1 : q - (i - 1); cam = camAt(q);
        const ci = q > 0 ? i : 1;
        // the stem
        let back = "", front = "", lane = "";
        const zz = cam.z, s1 = cl(q - 0, 0, 1), sC = cl(q - 0, 0, 1), sM = cl(q - 1, 0, 1);
        lane += `<path d="M${f1(Xs(tM.x))} ${YS}H${f1(Xs(yL.x) + ENDX(yL) * zz + 2)}" stroke="#e3e9f3" stroke-width="12" stroke-linecap="round"/>`
          + small(Xs(tM.x) - 8, YS + 24, "the residual stream", 11, "#7d8aa3", end + ";font-weight:650;font-style:italic");
        const stemArrow1x = Xs(tI.x) + tI.f * zz + 2 * OX + 10, sy = Ysc(yS);
        back += arrow(stemArrow1x, sy, Xs(tC1.x) - 6, sy) + small((stemArrow1x + Xs(tC1.x)) / 2, sy - 8, "$7 \\times 7$, stride 2", 10.5, "#5b6577", mid)
          + `<path d="M${f1(Xs(tC1.x) + ENDX(tC1) * zz + 4)} ${f1(sy)}H${f1(Xs(tC1.x) + ENDX(tC1) * zz + 24)}V${f1(YS)}H${f1(Xs(tM.x) - 12)}" fill="none" stroke="#9aa3b5" stroke-width="1.3"/>`
          + arrow(Xs(tM.x) - 13, YS, Xs(tM.x) - 4, YS)
          + small((Xs(tC1.x) + ENDX(tC1) * zz + 24 + Xs(tM.x)) / 2, YS - 8, "max-pool $3 \\times 3$, stride 2", 10.5, "#5b6577", mid);
        const stemVol = (tt, c) => { const pr = tt.op === 0 ? 1 : cl(q - (tt.op - 1), 0, 1), cur = i === tt.op && t < 1 && q > 0; let Pn = pr >= 1 ? tt.hw * tt.hw : pr > 0 ? (p => p.r * tt.hw + p.c)(lat(tt.hw, pr)) : 0;
          const body = vbox(tt, tt.x, tt.y, Pn, c, cur); return (pr > 0 ? body : `<g opacity=".38">${body}</g>`) + lab(tt, cur); };
        back += stemVol(tI, BLUE) + stemVol(tC1, BLUE) + stemVol(tM, BLUE);
        if (q > 0 && t < 1 && i <= 2) front += scan(OPS[i].src, OPS[i].dst, OPS[i].n, OPS[i].st, t, OPS[i].k === "pool");
        let tops = ""; BLK.forEach(k => { const r = block(k, q, i, t); back += r.back; front += r.front; tops += r.top; });
        front += headDraw(q, i, t);
        const wsum = OPS.slice(0, Math.floor(q + 1e-9) + 1).reduce((s, o) => s + o.prm, 0) + (i > 0 && t < 1 ? OPS[i].prm * t : 0);
        return gop(e0, `<g clip-path="url(#sx-lane)">${lane}${back}${front}${tops}${seOver}<rect x="${VX0}" y="${LT}" width="${VW}" height="14" fill="url(#sx-fade)"/></g>`
          + `<rect x="${VX0}" y="96" width="${VW}" height="340" rx="10" fill="none" stroke="#e3e7ef"/>` + kcard(ci) + apanel(ci, q, t) + status(ci)
          + mono(944, 66, fmtW(Math.round(wsum)), 14, INK, end + ";font-weight:700") + small(944 - 8 - 7.6 * fmtW(Math.round(wsum)).length, 66, "parameters so far", 12, MUTED, end)
          + small(944, 83, "of " + fmtW(TOTAL) + " in all", 11.5, MUTED, end) + mini(q)); };

      const NAME = v => OPS[cl(Math.ceil(v - 1e-9), 0, N)].name;
      let uq = 0, user = false, prev = -2, sl = null;
      shell(root, "se1", K.card("se1", 30, 66, 940, 380) + `<defs><clipPath id="sx-lane"><rect x="${VX0}" y="${LT}" width="${VW}" height="${436 - LT}" rx="10"/></clipPath>`
        + `<linearGradient id="sx-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>`
        + ["r", "g", "b"].map((c, k) => `<filter id="sx-ch-${c}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${[0, 1, 2].map(j => [0, 1, 2, 3, 4].map(m => +(j === k && m === k)).join(" ")).join(" ")} 0 0 0 1 0"/></filter>`).join("")
        + `</defs>` + head(54, 98, "SE-ResNet-50, channel attention") + slider("se1-q", 386, 70, 330, "Layer", 52, "t") + `<g class="h-p"></g>`, []);
      const BLOCKCODE = [6, 9, 10, 12, 17, 18, 20, 21, 23, 27, 29];
      const api = K.player({root, step: 1, code: [[25], [26, 2, 3], BLOCKCODE, BLOCKCODE, BLOCKCODE, BLOCKCODE, [30]],
        dur: DUR,
        rest: "Sixteen SE bottleneck blocks: each reweights its channels before adding back to the stream.",
        say: ["The input: a 224 × 224 RGB image, three channels.",
              "Stem: a 7 × 7 conv with stride 2 and a 3 × 3 max-pool with stride 2; 64 × 56 × 56 enters the stream.",
              "Stage 1, three blocks: squeeze to 64, a 3 × 3, expand to 256, SE reweights the 256 channels, add back.",
              "Stage 2, four blocks: the first halves the grid, and a 1 × 1 projection reshapes x to 512 × 28 × 28 so they can add.",
              "Stage 3, six blocks at 14 × 14 with 1,024 channels on the stream.",
              "Stage 4, three blocks at 7 × 7 with 2,048 channels on the stream.",
              "Average each channel to one number, a dense layer gives 1,000 scores, softmax the probabilities."],
        onReset: () => { uq = 0; user = false; prev = -2; if (sl) sl.set(0, true); },
        paint(a) { const m = a.rest ? -1 : a.ph; if (m !== prev) { prev = m; user = false; }
          const q = user ? uq : m < 0 ? 0 : qOf(m, a.p(m));
          if (!user && sl) sl.set(Math.round(q * 50) / 50, true);
          root.querySelector(".h-p").innerHTML = fig(q, user || m !== 0 ? 1 : ease(seg(a.p(0), .02, .5))); }});
      sl = wireSlider(root, "se1-q", {min: 0, max: N, value: 0, step: .02, fmt: NAME, onInput: v => { uq = v; user = true; api.paint(); }});
      root.addEventListener("click", ev => { const m = ev.target.closest && ev.target.closest(".sx-mm"); if (!m) return; ev.stopPropagation();
        uq = Math.max(0, +m.dataset.q); user = true; if (sl) sl.set(uq, true); api.paint(); });
      api.paint();
    })();
    
}
