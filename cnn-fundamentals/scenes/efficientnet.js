import {getKits} from "./kit.js";
import FM from "./network-image.js";
export function initialize(slide) {
/* CN:E EfficientNet: B0 end to end, then compound scaling. B0 is a 3 x 3 stem, sixteen MBConv blocks and a head. Each block expands a
       thin volume six times with a 1 x 1 conv, filters every channel on its own with a 3 x 3 or 5 x 5 depth-wise conv, rescales the channels
       with squeeze-and-excitation (squeezed to a quarter of the block input), and projects back with a linear 1 x 1; a skip adds the thin
       input when the shapes match. Drawn to scale (one unit per cell, one per 16 channels), the view fitting each step. Then the whole network
       is redrawn as one deck per stage, one page per block, and scaled: width alone, depth alone, resolution alone, then B1 to B7 with all
       three together. The variants' shapes, parameters and multiply-adds are computed from the layer rules (they match torchvision). */
    (() => {
      const P = getKits(slide).P, C = getKits(slide).C;
      if (!P || !C) return;
      const {K, TONE, ease, f1, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, slider, wireSlider, gop} = P;
      const {COL, DX, DY} = C, B = TONE.b, G2 = "#23863f", KT = "#3fb65c", OR = "#c2410c", ORL = "#fdba74", LN = "#4b5a70", EMPTY = "#fbf8f0";
      const root = host("cn-efficientnet", "ef1");
      if (!root) return;
      const cl = (v, a, b) => Math.max(a, Math.min(b, v)), cm = v => v.toLocaleString("en-US");
      const BLUE = COL.inp, WIDE = "#d4ebcb", DWC = "#c4e2dc", RESC = "#c46a12", SEC = "#7c3aed", SEL = "#ddd6fe";
      const IMG = FM && FM.imgs && FM.imgs.cat ? FM.imgs.cat.src : "";
      const VAR = {"B0":{"w":1.0,"d":1.0,"r":224,"c0":32,"h0":112,"ch":[16,24,40,80,112,192,320],"n":[1,2,2,3,3,4,1],"f":[112,56,28,14,14,7,7],"hd":1280,"P":5288548,"M":385814752},"B1":{"w":1.0,"d":1.1,"r":240,"c0":32,"h0":120,"ch":[16,24,40,80,112,192,320],"n":[2,3,3,4,4,5,2],"f":[120,60,30,15,15,8,8],"hd":1280,"P":7794184,"M":686802832},"B2":{"w":1.1,"d":1.2,"r":260,"c0":32,"h0":130,"ch":[16,24,48,88,120,208,352],"n":[2,3,3,4,4,5,2],"f":[130,65,33,17,17,9,9],"hd":1408,"P":9109994,"M":993561872},"B3":{"w":1.2,"d":1.4,"r":300,"c0":40,"h0":150,"ch":[24,32,48,96,136,232,384],"n":[2,3,3,5,5,6,2],"f":[150,75,38,19,19,10,10],"hd":1536,"P":12233232,"M":1827141392},"B4":{"w":1.4,"d":1.8,"r":380,"c0":48,"h0":190,"ch":[24,32,56,112,160,272,448],"n":[2,4,4,6,6,8,2],"f":[190,95,48,24,24,12,12],"hd":1792,"P":19341616,"M":4393771024},"B5":{"w":1.6,"d":2.2,"r":456,"c0":48,"h0":228,"ch":[24,40,64,128,176,304,512],"n":[3,5,5,7,7,9,3],"f":[228,114,57,29,29,15,15],"hd":2048,"P":30389784,"M":10266384752},"B6":{"w":1.8,"d":2.6,"r":528,"c0":56,"h0":264,"ch":[32,40,72,144,200,344,576],"n":[3,6,6,8,8,11,3],"f":[264,132,66,33,33,17,17],"hd":2304,"P":43040704,"M":19067593536},"B7":{"w":2.0,"d":3.1,"r":600,"c0":64,"h0":300,"ch":[32,48,80,160,224,384,640],"n":[4,7,7,10,10,13,4],"f":[300,150,75,38,38,19,19],"hd":2560,"P":66347960,"M":37745884192},"W":{"w":2.0,"d":1.0,"r":224,"c0":64,"h0":112,"ch":[32,48,80,160,224,384,640],"n":[1,2,2,3,3,4,1],"f":[112,56,28,14,14,7,7],"hd":2560,"P":18122720,"M":1449958848},"D":{"w":1.0,"d":3.1,"r":224,"c0":32,"h0":112,"ch":[16,24,40,80,112,192,320],"n":[4,7,7,10,10,13,4],"f":[112,56,28,14,14,7,7],"hd":1280,"P":17663056,"M":1362530272},"R":{"w":1.0,"d":1.0,"r":600,"c0":32,"h0":300,"ch":[16,24,40,80,112,192,320],"n":[1,2,2,3,3,4,1],"f":[300,150,75,38,38,19,19],"hd":1280,"P":5288548,"M":2806929440}};

      /* ---- geometry, to scale: one unit per cell of height or width, one unit per 16 channels of depth ---- */
      const CS = 1 / 16, VX0 = 44, VW = 912, SX = 500, SY = 322, LT = 204;
      const VS = [], mk = (c, hw, x, col, role) => { const d = Math.max(.3, c * CS), v = {c, hw, x, y: 0, f: hw, d, w: hw + DX * d, col: col || BLUE, role: role || "", op: 0}; VS.push(v); return v; };
      const ENDX = v => v.f + Math.min(DX * v.d, .7 * v.f);
      const OX = DX * 30, OY = DY * 30;
      const box = (vs, top) => ({x0: Math.min(...vs.map(v => v.x)), x1: Math.max(...vs.map(v => v.x + v.w)), y0: Math.min(top === undefined ? 1e9 : top, ...vs.map(v => -v.f / 2 + DY * v.d - (v.role === "in" ? 30 : 0))), y1: Math.max(...vs.map(v => v.f / 2))});
      const fit = (vs, zc, top) => { const b = box(vs, top); return {x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, z: Math.min(820 / (b.x1 - b.x0), 192 / (b.y1 - b.y0), zc || 6)}; };

      const OPS = [], BLK = [];
      const tI = mk(3, 224, 0, BLUE, "in"), tS = mk(32, 112, 224 + 40 / .6 + 120);
      OPS.push({k: "in", name: "input", wt: 1, prm: 0});
      OPS.push({k: "conv", name: "stem", src: tI, dst: tS, n: 3, st: 2, wt: 1.3, prm: 27 * 32 + 64}); tS.op = 1;
      OPS[0].cam = OPS[1].cam = fit([tI, tS], 2);
      let X = tS, c = 32, si = 0;
      [[1, 3, 1, 16, 1], [6, 3, 2, 24, 2], [6, 5, 2, 40, 2], [6, 3, 2, 80, 3], [6, 5, 1, 112, 3], [6, 5, 2, 192, 4], [6, 3, 1, 320, 1]].forEach(([t, kn, s0, k, n]) => { si++;
        for (let b = 0; b < n; b++) {
          const s = b === 0 ? s0 : 1, h = c * t, hw = X.hw, ho = hw / s, res = s === 1 && c === k, g = .9 * hw + 26, zc = 64 / hw, sq = Math.max(1, Math.floor(c / 4));
          const m = {s: si, b: b + 1, n, t, kn, cin: c, h, k, sq, st: s, hw, ho, res, X, g, id: BLK.length};
          let x = X.x + X.w + g;
          if (t > 1) { m.E = mk(h, hw, x, WIDE); x += m.E.w + g; }
          m.D = mk(h, ho, x, DWC); x += m.D.w + g;
          m.P = mk(k, ho, x, BLUE); x += m.P.w + g;
          if (res) { m.Y = mk(k, ho, x, BLUE); m.xa = m.Y.x - g / 2; }
          const vs = [X, m.E, m.D, m.P, m.Y].filter(Boolean), top = Math.min(...vs.map(v => -v.f / 2 + DY * v.d));
          m.yArc = top - X.f / 2 - 6;
          m.camAll = fit(vs, zc, m.yArc - X.f / 2 - 2);
          m.i0 = OPS.length; const tag = `${si}.${b + 1}`;
          if (t > 1) OPS.push({k: "conv", name: tag + " expand", blk: m, part: "e", src: X, dst: m.E, n: 1, st: 1, wt: .9, prm: c * h + 2 * h, cam: fit([X, m.E], zc)});
          const din = m.E || X;
          OPS.push({k: "dw", name: tag + " dw", blk: m, part: "d", src: din, dst: m.D, n: kn, st: s, wt: 1.2, prm: kn * kn * h + 2 * h, cam: fit([din, m.D], zc)});
          OPS.push({k: "se", name: tag + " SE", blk: m, part: "s", src: m.D, wt: b === 0 && si <= 2 ? 3 : 1.4, prm: 2 * h * sq + sq + h, cam: fit([m.D, m.P], 64 / ho)});
          OPS.push({k: "conv", name: tag + " proj", blk: m, part: "p", src: m.D, dst: m.P, n: 1, st: 1, wt: .9, prm: h * k + 2 * k, cam: fit([m.D, m.P], 64 / ho)});
          if (res) OPS.push({k: "add", name: tag + " add", blk: m, part: "a", dst: m.Y, wt: 1.4, prm: 0, cam: m.camAll});
          m.i1 = OPS.length - 1;
          for (let j = m.i0; j <= m.i1; j++) if (OPS[j].dst) OPS[j].dst.op = j;
          BLK.push(m); X = m.Y || m.P; c = k; } });
      const tH = mk(1280, 7, X.x + X.w + 18, BLUE);
      OPS.push({k: "conv", name: "1x1 1,280", src: X, dst: tH, n: 1, st: 1, wt: 1.2, prm: 320 * 1280 + 2560, cam: fit([X, tH], 9)}); tH.op = OPS.length - 1;
      const zH = Math.min(3.4, OPS[OPS.length - 1].cam.z * .8), VH = 130 / 1280 / zH, yH = -40 / zH;
      const tA = {n: 1280, x: tH.x + tH.w + 36 / zH, w: 12 / zH}, tF = {n: 1000, x: 0, w: 12 / zH}, tSm = {x: 0};
      tA.h = tA.n * VH; tF.h = tF.n * VH; tF.x = tA.x + tA.w + 78 / zH; tSm.x = tF.x + tF.w + 72 / zH;
      const camH = {x: (tH.x + tSm.x + 170 / zH) / 2, y: -30 / zH, z: zH};
      OPS.push({k: "gap", name: "avgpool", src: tH, wt: 1.3, prm: 0, cam: camH}); tA.op = OPS.length - 1;
      OPS.push({k: "fc", name: "fc", wt: 1.3, prm: 1281000, cam: camH}); tF.op = OPS.length - 1;
      OPS.push({k: "soft", name: "softmax", wt: 1.2, prm: 0, cam: camH}); tSm.op = OPS.length - 1;
      const NA = OPS.length - 1, TOTAL = OPS.reduce((s, o) => s + o.prm, 0), ENDW = tSm.x + 200 / zH;
      // the scaling part: the overview, one dimension at a time (there and back), then B1 to B7
      OPS.push({k: "ov", name: "overview", wt: 2.6, prm: 0, cam: camH});
      [["W", "width x2"], ["D", "depth x3.1"], ["R", "res 600"]].forEach(([a, nm]) => OPS.push({k: "ax", ax: a, name: nm, wt: 4.2, prm: 0, cam: camH}));
      for (let j = 1; j <= 7; j++) OPS.push({k: "bx", a: "B" + (j - 1), b: "B" + j, name: "B" + j, wt: 2.6, prm: 0, cam: camH});
      const N = OPS.length - 1;

      /* ---- the player's moves ---- */
      const lastOf = s => BLK.filter(m => m.s === s).pop().i1;
      const MV = [[0, 0], [0, lastOf(1)], [lastOf(1), lastOf(2)], [lastOf(2), lastOf(3)], [lastOf(3), lastOf(4)], [lastOf(4), lastOf(5)], [lastOf(5), lastOf(7)], [lastOf(7), NA], [NA, NA + 4], [NA + 4, N]];
      const qOf = (mv, p) => { const [a, b] = MV[mv]; if (b <= a) return a; let acc = p * OPS.slice(a + 1, b + 1).reduce((s, o) => s + o.wt, 0);
        for (let i = a + 1; i <= b; i++) { if (acc <= OPS[i].wt) return i - 1 + acc / OPS[i].wt; acc -= OPS[i].wt; } return b; };
      const DUR = MV.map(([a, b], mv) => mv === 0 ? 2400 : Math.round(OPS.slice(a + 1, b + 1).reduce((s, o) => s + o.wt, 0) * 1000));

      /* ---- the view ---- */
      const camAt = q => { if (q <= 0) return OPS[0].cam; const i = cl(Math.ceil(q - 1e-9), 1, N), t = q - (i - 1), a = OPS[i - 1].cam, b = OPS[i].cam;
        if (a === b) return b; const u = ease(cl(t / .4, 0, 1));
        return {x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), u))}; };
      let cam = OPS[0].cam, seOver = "";
      const Xs = x => SX + (x - cam.x) * cam.z, Ys = y => SY + (y - cam.y) * cam.z;
      const R = (x, y, w, h, fill, extra = "") => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, w))}" height="${f1(Math.max(0, h))}" fill="${fill}"${extra}/>`;
      const shade = (c, t) => mix(c, "#5b6b82", t);
      const rgb = (sx, sy, f) => { let o = "";
        [["b", "#2563eb"], ["g", "#16a34a"], ["r", "#dc2626"]].forEach(([ch, cc], k) => { const ox = sx + OX * (2 - k), oy = sy + OY * (2 - k);
          o += (IMG ? `<image href="${IMG}" x="${f1(ox)}" y="${f1(oy)}" width="${f1(f)}" height="${f1(f)}" preserveAspectRatio="none" filter="url(#ef-ch-${ch})"/>` : R(ox, oy, f, f, cc))
            + R(ox, oy, f, f, "none", ` stroke="${cc}" stroke-width="1.3"`) + small(ox + f + 4, oy + f - 1, ch.toUpperCase(), 11, cc, "font-weight:700"); });
        return o; };

      const vbox = (v, x, y, Pn, cur, alpha = 1) => { const z = cam.z, sx = Xs(x), f = v.f * z, sy = Ys(y) - f / 2, dx = DX * v.d * z, dy = DY * v.d * z, sw = cur ? 1.5 : .9;
        if (sx > 1010 || sx + f + Math.max(dx, 2 * OX) < 30) return "";
        if (v.role === "in") return rgb(sx, sy, f);
        let o = "";
        const top = (w, fill) => `<path d="M${f1(sx)} ${f1(sy)}l${f1(dx)} ${f1(dy)}h${f1(w)}l${f1(-dx)} ${f1(-dy)}Z" fill="${fill}"/>`;
        const side = (h, fill) => `<path d="M${f1(sx + f)} ${f1(sy)}l${f1(dx)} ${f1(dy)}v${f1(h)}l${f1(-dx)} ${f1(-dy)}Z" fill="${fill}"/>`;
        const H = v.hw, M = H * H, n = cl(Pn, 0, M), rows = Math.floor(n / H), part = (n % H) / H, cz = f / H, c = v.col;
        o += top(f, EMPTY) + side(f, EMPTY) + R(sx, sy, f, f, EMPTY);
        if (n > 0) { o += top(f * Math.min(1, n / H), shade(c, .12));
          if (rows) o += side(cz * rows, shade(c, .3)) + R(sx, sy, f, cz * rows, c);
          if (part > 0 && rows < H) o += R(sx, sy + cz * rows, f * part, cz, c); }
        o += `<path d="M${f1(sx)} ${f1(sy)}l${f1(dx)} ${f1(dy)}h${f1(f)}l${f1(-dx)} ${f1(-dy)}ZM${f1(sx + f + dx)} ${f1(sy + dy)}v${f1(f)}l${f1(-dx)} ${f1(-dy)}" fill="none" stroke="${LN}" stroke-width="${sw}" stroke-linejoin="round"/>`
          + R(sx, sy, f, f, "none", ` stroke="${LN}" stroke-width="${sw}"`);
        return alpha < 1 ? `<g opacity="${f1(alpha)}">${o}</g>` : o; };

      const lat = (H, t) => { const G = Math.min(H, 3), n = G * G, j = cl(Math.floor(t * n), 0, n - 1); return {r: Math.round(Math.floor(j / G) * (H - 1) / (G - 1)), c: Math.round((j % G) * (H - 1) / (G - 1)), j, n}; };
      /* an ordinary kernel: a box through every channel of the volume it reads, and the output cell it writes */
      const scan = (s, d, n, st, t) => { const z = cam.z, sx = Xs(s.x), sf = s.f * z, sy = Ys(0) - sf / 2, sc = sf / s.hw, ox = Xs(d.x), ef = d.f * z, oy = Ys(0) - ef / 2, H = d.hw, ec = ef / H;
        const {r, c} = lat(H, t), kz = Math.max(n * sc, Math.min(12, sf * .28));
        const kx = sx + cl((c * st + .5) * sc - kz / 2, 0, sf - kz), ky = sy + cl((r * st + .5) * sc - kz / 2, 0, sf - kz);
        const os = Math.max(ec, Math.min(7, ef * .16)), qx = ox + cl((c + .5) * ec - os / 2, 0, ef - os), qy = oy + cl((r + .5) * ec - os / 2, 0, ef - os);
        const dx = s.role === "in" ? 2 * OX : DX * s.d * z, dy = s.role === "in" ? 2 * OY : DY * s.d * z;
        return `<path d="M${f1(kx)} ${f1(ky)}l${f1(dx)} ${f1(dy)}h${f1(kz)}l${f1(-dx)} ${f1(-dy)}Z" fill="${KT}" fill-opacity=".55" stroke="${G2}" stroke-width="1.3"/>`
          + `<path d="M${f1(kx + kz)} ${f1(ky)}l${f1(dx)} ${f1(dy)}v${f1(kz)}l${f1(-dx)} ${f1(-dy)}Z" fill="${KT}" fill-opacity=".4" stroke="${G2}" stroke-width="1.3"/>`
          + R(kx, ky, kz, kz, KT, ` fill-opacity=".65" stroke="${G2}" stroke-width="1.7"`)
          + `<path d="M${f1(kx + kz)} ${f1(ky + kz / 2)}C${f1(kx + kz + 34)} ${f1(ky + kz / 2 - 24)} ${f1(qx - 26)} ${f1(qy - 22)} ${f1(qx + os / 2)} ${f1(qy + os / 2)}" fill="none" stroke="${G2}" stroke-width="1.3" stroke-dasharray="4 3"/>`
          + R(qx, qy, os, os, G2); };
      /* the depth-wise kernel: one n x n slice on one channel (the channel plane is outlined), and the cell it writes on the same channel */
      const TEAL = "#0f766e", TEALL = "#5eead4";
      const dwscan = (s, d, kn, st, t) => { const z = cam.z, H = d.hw, {r, c, j, n} = lat(H, t), fr = s.c > 1 ? (j + .5) / n : 0, ch = Math.floor(fr * s.c);
        const sf = s.f * z, sc = sf / s.hw, sx = Xs(s.x) + DX * s.d * z * fr, sy = Ys(0) - sf / 2 + DY * s.d * z * fr;
        const ef = d.f * z, ec = ef / H, ox = Xs(d.x) + DX * d.d * z * fr, oy = Ys(0) - ef / 2 + DY * d.d * z * fr;
        const kz = Math.max(kn * sc, Math.min(12, sf * .28)), kx = sx + cl((c * st + .5) * sc - kz / 2, 0, sf - kz), ky = sy + cl((r * st + .5) * sc - kz / 2, 0, sf - kz);
        const os = Math.max(ec, Math.min(7, ef * .16)), qx = ox + cl((c + .5) * ec - os / 2, 0, ef - os), qy = oy + cl((r + .5) * ec - os / 2, 0, ef - os);
        return R(sx, sy, sf, sf, TEALL, ` fill-opacity=".14" stroke="${TEAL}" stroke-width="1.1" stroke-dasharray="4 3"`) + R(ox, oy, ef, ef, TEALL, ` fill-opacity=".14" stroke="${TEAL}" stroke-width="1.1" stroke-dasharray="4 3"`)
          + R(kx, ky, kz, kz, TEALL, ` fill-opacity=".75" stroke="${TEAL}" stroke-width="1.8"`)
          + `<path d="M${f1(kx + kz)} ${f1(ky + kz / 2)}C${f1(kx + kz + 34)} ${f1(ky + kz / 2 - 24)} ${f1(qx - 26)} ${f1(qy - 22)} ${f1(qx + os / 2)} ${f1(qy + os / 2)}" fill="none" stroke="${TEAL}" stroke-width="1.3" stroke-dasharray="4 3"/>`
          + R(qx, qy, os, os, TEAL) + small(sx + sf + 4, sy - 3, `channel ${ch + 1}`, 10.5, TEAL, "font-weight:650"); };

      /* ---- squeeze and excitation on the depth-wise output: one weight per channel (illustrative values, fixed per block) ---- */
      const SW = (m, j) => .06 + .92 * Math.abs(Math.sin(m.id * 7.13 + j * 2.71 + 1.3)) ** 1.4;
      const ZV = (m, j) => .15 + .85 * Math.abs(Math.sin(m.id * 3.7 + j * 1.91 + .4));
      const UL = Math.hypot(DX, DY), UV = [DX / UL, DY / UL];
      const seDraw = (m, t) => { const z = cam.z, v = m.D, f = v.f * z, sx = Xs(v.x), sy = Ys(0) - f / 2, D = v.d * z;
        if (t < .35) { const u = t / .35;
          return {fx: R(sx + DX * D * u, sy + DY * D * u, f, f, ORL, ` fill-opacity=".6" stroke="${OR}" stroke-width="1.6"`), over: ""}; }
        if (t < .6) return {fx: R(sx, sy, f, f, "none", ` stroke="${SEC}" stroke-width="1.6" stroke-dasharray="5 3"`), over: ""};
        // the channels fan out side by side over a veil, each tinted by its weight, its channel and weight written under it
        const e = t < .75 ? ease((t - .6) / .15) : t > .9 ? ease((1 - t) / .1) : 1, ch = [0, 1, 2, v.c - 1], room = 944 - sx - f;
        const sp = Math.max(Math.min(Math.max(f + 14, 58), room / 3.6), Math.min(58, room / 3.6)), lift = Math.min(0, 428 - (sy + f + 31));
        let o = `<rect x="${f1(sx - 8)}" y="${LT}" width="${f1(VX0 + VW - sx + 8)}" height="${436 - LT}" fill="#ffffff" opacity="${f1(.9 * e)}"/>`;
        for (let j = 3; j >= 0; j--) { const tr = ch[j] / v.c, ex = (j + (j === 3 ? .6 : 0)) * sp, ox = lerp(DX * D * tr, ex, e), oy = lerp(DY * D * tr, lift, e), w8 = SW(m, ch[j]), x = sx + ox, y = sy + oy, fc = mix("#ffffff", TEAL, .1 + .9 * w8);
          o += `<path d="M${f1(x)} ${f1(y)}l${f1(UV[0] * 3)} ${f1(UV[1] * 3)}h${f1(f)}l${f1(-UV[0] * 3)} ${f1(-UV[1] * 3)}ZM${f1(x + f)} ${f1(y)}l${f1(UV[0] * 3)} ${f1(UV[1] * 3)}v${f1(f)}l${f1(-UV[0] * 3)} ${f1(-UV[1] * 3)}Z" fill="${shade(fc, .2)}" stroke="${LN}" stroke-width=".6"/>`
            + R(x, y, f, f, fc, ` stroke="${LN}" stroke-width=".9"`);
          if (e > .6) o += mono(x + f / 2, y + f + 15, `ch ${cm(ch[j] + 1)}`, 10, MUTED, mid) + mono(x + f / 2, y + f + 29, `× ${w8.toFixed(2)}`, 10.5, w8 > .5 ? TEAL : "#5b6577", mid + ";font-weight:700"); }
        if (e > .6) o += small(sx + 2.8 * sp + f / 2, sy + lift + f + 22, "&#8943;", 15, MUTED, mid + ";font-weight:700");
        return {fx: "", over: o}; };

      /* labels (literal strings, so MathJax caches them) */
      const SHAPE = {"3x224": "$3 \\times 224 \\times 224$", "16x112": "$16 \\times 112 \\times 112$", "24x56": "$24 \\times 56 \\times 56$", "32x112": "$32 \\times 112 \\times 112$", "40x28": "$40 \\times 28 \\times 28$", "80x14": "$80 \\times 14 \\times 14$", "96x56": "$96 \\times 56 \\times 56$", "96x112": "$96 \\times 112 \\times 112$", "112x14": "$112 \\times 14 \\times 14$", "144x28": "$144 \\times 28 \\times 28$", "144x56": "$144 \\times 56 \\times 56$", "192x7": "$192 \\times 7 \\times 7$", "240x14": "$240 \\times 14 \\times 14$", "240x28": "$240 \\times 28 \\times 28$", "320x7": "$320 \\times 7 \\times 7$", "480x14": "$480 \\times 14 \\times 14$", "672x7": "$672 \\times 7 \\times 7$", "672x14": "$672 \\times 14 \\times 14$", "1152x7": "$1{,}152 \\times 7 \\times 7$", "1280x7": "$1{,}280 \\times 7 \\times 7$"};
      const KD1 = {"16": "$1 \\times 1 \\times 16$", "24": "$1 \\times 1 \\times 24$", "32": "$1 \\times 1 \\times 32$", "40": "$1 \\times 1 \\times 40$", "80": "$1 \\times 1 \\times 80$", "96": "$1 \\times 1 \\times 96$", "112": "$1 \\times 1 \\times 112$", "144": "$1 \\times 1 \\times 144$", "192": "$1 \\times 1 \\times 192$", "240": "$1 \\times 1 \\times 240$", "320": "$1 \\times 1 \\times 320$", "480": "$1 \\times 1 \\times 480$", "672": "$1 \\times 1 \\times 672$", "1152": "$1 \\times 1 \\times 1{,}152$"};
      const arrow = (x1, y1, x2, y2, c = "#9aa3b5") => { const a = Math.atan2(y2 - y1, x2 - x1), hx = x2 - 7 * Math.cos(a), hy = y2 - 7 * Math.sin(a);
        return `<path d="M${f1(x1)} ${f1(y1)}L${f1(hx)} ${f1(hy)}" stroke="${c}" stroke-width="1.3"/><path d="M${f1(x2)} ${f1(y2)}L${f1(hx - 3.6 * Math.sin(a))} ${f1(hy + 3.6 * Math.cos(a))}L${f1(hx + 3.6 * Math.sin(a))} ${f1(hy - 3.6 * Math.cos(a))}Z" fill="${c}"/>`; };
      const plus = (x, y, on) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="9.5" fill="${on ? "#fff4e6" : "#fff"}" stroke="${on ? RESC : INK}" stroke-width="${on ? 2 : 1.4}"/><path d="M${f1(x - 5)} ${f1(y)}h10M${f1(x)} ${f1(y - 5)}v10" stroke="${on ? RESC : INK}" stroke-width="1.8"/>`;
      const shapeLab = (v, cur) => { const cx = Xs(v.x + v.f / 2); if (cx < 20 || cx > 980) return "";
        return small(cx, Ys(0) + v.f * cam.z / 2 + 15, SHAPE[v.c + "x" + v.hw], 11, cur ? B[2] : MUTED, mid + (cur ? ";font-weight:650" : "")); };
      const OPL = {e: ["$1 \\times 1$", "expand"], d3: ["$3 \\times 3$", "depth-wise"], d5: ["$5 \\times 5$", "depth-wise"], p: ["SE, $1 \\times 1$", "project"]};

      /* ---- one block ---- */
      const block = (m, q, i, t) => { const z = cam.z, y0 = Ys(0);
        const last = m.Y || m.P; if (Xs(m.X.x) > 1010 || Xs(last.x + last.w) < 30) return {back: "", front: "", top: ""};
        const inside = i >= m.i0 && i <= m.i1, o0 = inside ? OPS[i] : null, adding = inside && o0.k === "add";
        let back = "", front = "", top = "";
        const chain = [m.X, m.E, m.D, m.P].filter(Boolean), lbl = [m.E ? "e" : null, "d" + m.kn, "p"].filter(Boolean);
        for (let k = 1; k < chain.length; k++) { const a = chain[k - 1], b = chain[k], x1 = Xs(a.x) + ENDX(a) * z + 4, x2 = Xs(b.x) - 5;
          if (x2 - x1 > 8) { back += arrow(x1, y0, x2, y0); const [l1, l2] = OPL[lbl[k - 1]], l3 = lbl[k - 1][0] === "d" && m.st === 2 ? "stride 2" : "";
            if (inside && x2 - x1 > Math.max(lbl[k - 1] === "p" ? 52 : 26, l2.length * 5.4) + 6) top += small((x1 + x2) / 2, y0 - 7, l1, 10, lbl[k - 1] === "p" ? "#5b6577" : "#5b6577", mid) + small((x1 + x2) / 2, y0 + 15, l2, 10, "#5b6577", mid) + (l3 ? small((x1 + x2) / 2, y0 + 28, l3, 10, "#5b6577", mid) : ""); } }
        if (m.res) { const xs = Xs(m.X.x + m.X.f / 2), ya = Ys(m.yArc), xa = Xs(m.xa), x1 = Xs(m.P.x) + ENDX(m.P) * z + 4;
          back += `<path d="M${f1(xs)} ${f1(y0 - m.X.f * z / 2 - 3)}V${f1(ya)}H${f1(xa)}V${f1(y0 - 11)}" fill="none" stroke="${adding ? RESC : "#9aa3b5"}" stroke-width="${adding ? 1.8 : 1.3}"/>`
            + arrow(xa, y0 - 16, xa, y0 - 10, adding ? RESC : "#9aa3b5") + `<path d="M${f1(x1)} ${f1(y0)}H${f1(xa - 10)}" stroke="#9aa3b5" stroke-width="1.3"/>` + arrow(xa + 10, y0, Xs(m.Y.x) - 5, y0)
            + plus(xa, y0, adding) + (inside ? small((xs + xa) / 2, ya - 6, "skip: the thin input as it is", 10, "#5b6577", mid) : ""); }
        const vol = v => { const p = cl(q - (v.op - 1), 0, 1), cur = inside && o0.dst === v && t < 1, o = OPS[v.op];
          let Pn = 0; if (p >= 1) Pn = v.hw * v.hw; else if (p > 0) { if (o.k === "add") Pn = Math.floor(cl((p - .4) / .5, 0, 1) * v.hw * v.hw); else { const L = lat(v.hw, p); Pn = L.r * v.hw + L.c; } }
          if (inside) top += `<g opacity="${p > 0 ? 1 : .5}">${shapeLab(v, cur || (o0.k === "se" && v === m.D))}</g>`;
          const body = vbox(v, v.x, 0, Pn, cur); return p > 0 ? body : `<g opacity=".38">${body}</g>`; };
        back += [m.E, m.D, m.P].filter(Boolean).map(vol).join("");
        if (inside) top += shapeLab(m.X, o0.src === m.X && t < 1);
        if (m.Y) front += vol(m.Y);
        if (inside) {
          if (o0.k === "conv") front += scan(o0.src, o0.dst, o0.n, o0.st, t);
          if (o0.k === "dw") front += dwscan(o0.src, o0.dst, o0.n, o0.st, t);
          if (o0.k === "se") { const r = seDraw(m, t); front += r.fx; seOver += r.over; }
          if (adding) { const a = ease(cl(t / .45, 0, 1)), fade = .65 * (1 - cl((t - .45) / .45, 0, 1));
            const L1 = -m.yArc, L2 = m.Y.x - m.X.x, Lt = 2 * L1 + L2, s = a * Lt;
            const gx = s < L1 ? m.X.x : s < L1 + L2 ? m.X.x + (s - L1) : m.Y.x, gy = s < L1 ? -s : s < L1 + L2 ? m.yArc : m.yArc + (s - L1 - L2);
            if (fade > 0) front += vbox(m.P, lerp(m.P.x, m.Y.x, a), 0, 1e9, false, fade) + vbox(m.X, gx, gy, 1e9, false, fade); } }
        return {back, front, top}; };

      /* ---- the head ---- */
      const PRB = [.6, .13, .07, .05, .03];
      const headDraw = (q, i, t) => { const z = cam.z, pa = cl(q - (tA.op - 1), 0, 1), pf = cl(q - (tF.op - 1), 0, 1), ps = cl(q - (tSm.op - 1), 0, 1);
        if (Xs(tA.x) > 1010) return "";
        const ax = Xs(tA.x), aw = Math.max(8, tA.w * z), ah = tA.h * z, fx = Xs(tF.x), fw = Math.max(8, tF.w * z), fh = tF.h * z, yc = Ys(yH);
        let o = `<g opacity="${pa > 0 ? 1 : .38}">${R(ax, yc - ah / 2, aw, ah, EMPTY, ` rx="2"`)}${R(ax, yc - ah / 2, aw, ah * pa, mix("#ffffff", "#2f6f8f", .7), ` rx="2"`)}${R(ax, yc - ah / 2, aw, ah, "none", ` rx="2" stroke="${i === tA.op && t < 1 ? INK : "#b8c2d6"}" stroke-width="1.2"`)}`
          + small(ax + aw / 2, yc + ah / 2 + 16, "avg pool", 11, MUTED, mid) + small(ax + aw / 2, yc + ah / 2 + 31, "1,280", 11, MUTED, mid) + `</g>`
          + `<g opacity="${pf > 0 ? 1 : .38}">${R(fx, yc - fh / 2, fw, fh, EMPTY, ` rx="2"`)}${R(fx, yc - fh / 2, fw, fh * pf, mix("#ffffff", "#7c3aed", .7), ` rx="2"`)}${R(fx, yc - fh / 2, fw, fh, "none", ` rx="2" stroke="${i === tF.op && t < 1 ? INK : "#b8c2d6"}" stroke-width="1.2"`)}`
          + small(fx + fw / 2, yc + fh / 2 + 16, "dropout, fc", 11, MUTED, mid) + small(fx + fw / 2, yc + fh / 2 + 31, "1,000", 11, MUTED, mid) + `</g>`;
        o += arrow(Xs(tH.x) + ENDX(tH) * z + 5, Ys(0), ax - 4, Math.min(Ys(0), yc + ah / 2 - 4)) + arrow(ax + aw + 4, yc, fx - 5, yc) + arrow(fx + fw + 4, yc, Xs(tSm.x) - 4, yc);
        if (i === tA.op && t < 1) { const f = tH.f * z, sx = Xs(tH.x) + DX * tH.d * z * t, sy = Ys(0) - f / 2 + DY * tH.d * z * t;
          o += R(sx, sy, f, f, ORL, ` fill-opacity=".7" stroke="${OR}" stroke-width="1.6"`)
            + `<path d="M${f1(sx + f)} ${f1(sy + f / 2)}C${f1(sx + f + 30)} ${f1(sy - 20)} ${f1(ax - 30)} ${f1(yc - ah / 2 + ah * t - 20)} ${f1(ax - 2)} ${f1(yc - ah / 2 + ah * t)}" fill="none" stroke="${OR}" stroke-width="1.3" stroke-dasharray="4 3"/>`; }
        if (i === tF.op && t < 1) { const yy = yc - fh / 2 + fh * t; for (let k = 0; k <= 12; k++) o += `<path d="M${f1(ax + aw + 1)} ${f1(yc - ah / 2 + ah * k / 12)}L${f1(fx - 1)} ${f1(yy)}" stroke="#7c3aed" stroke-opacity=".28" stroke-width=".9"/>`; }
        if (ps > 0) { const x = Xs(tSm.x) + 4, y0 = yc - 50;
          o += small(x, y0 - 12, "probabilities, 1,000 classes", 11.5, MUTED);
          PRB.forEach((p, k) => { const w = 110 * p / PRB[0] * Math.min(1, ps * 1.4), yy = y0 + k * 19;
            o += R(x, yy, Math.max(1.5, w), 12, k ? "#c4b5fd" : "#7c3aed", ` rx="3"`) + gop(seg(ps, .5, 1), mono(x + w + 6, yy + 10.5, p.toFixed(2), 11.5, k ? MUTED : "#5b21b6", k ? "" : "font-weight:700")); }); }
        return o; };

      /* ---- compound scaling: the whole network, one deck per stage and one page per block, to scale ---- */
      const mixS = (a, b, u) => { const L = (x, y) => lerp(x, y, u), Lg = (x, y) => Math.exp(lerp(Math.log(x), Math.log(y), u));
        return {w: L(a.w, b.w), d: L(a.d, b.d), r: L(a.r, b.r), c0: L(a.c0, b.c0), h0: L(a.h0, b.h0), ch: a.ch.map((v, j) => L(v, b.ch[j])), n: a.n.map((v, j) => L(v, b.n[j])), f: a.f.map((v, j) => L(v, b.f[j])), hd: L(a.hd, b.hd), P: Lg(a.P, b.P), M: Lg(a.M, b.M)}; };
      const stateAt = (i, t) => { const o = OPS[i];
        if (o.k === "ax") { const u = t < .4 ? ease(t / .4) : t < .72 ? 1 : ease(1 - (t - .72) / .28); return {S: mixS(VAR.B0, VAR[o.ax], u), key: u > .5 ? o.ax : "B0", u}; }
        if (o.k === "bx") { const u = ease(cl(t / .8, 0, 1)); return {S: mixS(VAR[o.a], VAR[o.b], u), key: u > .5 ? o.b : o.a, u}; }
        return {S: VAR.B0, key: "B0", u: 0}; };
      const PO = 3.4, GP = 20, YC = 318, HM = 168, WA = 850;
      const elems = S => { const E = [{k: "in", c: 3, f: S.r, n: 1}, {k: "stem", c: S.c0, f: S.h0, n: 1}];
        S.ch.forEach((c, j) => E.push({k: "st", j, c, f: S.f[j], n: S.n[j]})); E.push({k: "hd", c: S.hd, f: S.f[6], n: 1});
        E.forEach(e => { e.d = Math.max(.3, e.c * CS); }); return E; };
      const layout = (S, KL) => { const E = elems(S), sw = E.reduce((s, e) => s + (e.k === "in" ? e.f : e.f + DX * e.d), 0), pg = E.reduce((s, e) => s + Math.max(0, e.n - 1) * PO, 0);
        // the gap after each element: at least GP, and wide enough that the labels of neighbours never meet
        const lw = KL.map(e => e.k === "in" ? 0 : Math.max(cm(e.c).length * 7, (String(e.f).length + 1) * 6.4, (e.k === "st" ? String(e.n).length + 1 : 4) * 7));
        const zOf = G => Math.min((WA - G - pg - 2 * OX) / sw, (HM + 2 * OY) / S.r, ...E.filter(e => e.k !== "in").map(e => HM / (e.f - DY * e.d)));
        const wpOf = z => E.map(e => e.k === "in" ? e.f * z + 2 * OX : (e.f + DX * e.d) * z + Math.max(0, e.n - 1) * PO);
        let gaps = E.slice(1).map(() => GP), z = zOf(GP * (E.length - 1));
        for (let it = 0; it < 3; it++) { const wp = wpOf(z); gaps = E.slice(1).map((e, k) => k === 0 ? GP : Math.max(GP, (lw[k] + lw[k + 1]) / 2 + 14 - (wp[k] + wp[k + 1]) / 2)); z = zOf(gaps.reduce((a, b) => a + b, 0)); }
        const wp = wpOf(z); E.forEach((e, k) => { e.wp = wp[k]; });
        let x = 500 - (wp.reduce((a, b) => a + b, 0) + gaps.reduce((a, b) => a + b, 0)) / 2; E.forEach((e, k) => { e.x = x; x += e.wp + (gaps[k] || 0); });
        return {E, z}; };
      const page = (x, f, dx, dy, col, a, cur) => { const y = YC - f / 2;
        return `<g opacity="${f1(a)}"><path d="M${f1(x)} ${f1(y)}l${f1(dx)} ${f1(dy)}h${f1(f)}l${f1(-dx)} ${f1(-dy)}Z" fill="${shade(col, .12)}"/><path d="M${f1(x + f)} ${f1(y)}l${f1(dx)} ${f1(dy)}v${f1(f)}l${f1(-dx)} ${f1(-dy)}Z" fill="${shade(col, .3)}"/>`
          + R(x, y, f, f, col) + `<path d="M${f1(x)} ${f1(y)}l${f1(dx)} ${f1(dy)}h${f1(f)}l${f1(-dx)} ${f1(-dy)}ZM${f1(x + f + dx)} ${f1(y + dy)}v${f1(f)}l${f1(-dx)} ${f1(-dy)}" fill="none" stroke="${LN}" stroke-width="${cur ? 1.1 : .7}" stroke-linejoin="round"/>`
          + R(x, y, f, f, "none", ` stroke="${LN}" stroke-width="${cur ? 1.1 : .7}"`) + `</g>`; };
      const ghost = (x, f, dx, dy, n) => { let o = ""; const y = YC - f / 2;
        for (let p = 0; p < n; p++) { const xx = x + p * PO; o += `<path d="M${f1(xx)} ${f1(y)}l${f1(dx)} ${f1(dy)}h${f1(f)}l${f1(-dx)} ${f1(-dy)}ZM${f1(xx + f + dx)} ${f1(y + dy)}v${f1(f)}l${f1(-dx)} ${f1(-dy)}" fill="none" stroke="#475569" stroke-width="1" stroke-dasharray="3 2"/>`
          + R(xx, y, f, f, "none", ` stroke="#475569" stroke-width="1.1" stroke-dasharray="3 2"`); }
        return o; };
      const STC = ["#c9daf4", "#b9cdee"];
      let oz = 1;
      const overview = (st, alpha) => { const {S, key} = st, KL = elems(VAR[key]), {E, z} = layout(S, KL), G = elems(VAR.B0), showG = key !== "B0" || st.u > .02; oz = z;
        let o = "", lab = "";
        const rows = {a: [], b: [], c: []}, put = (row, cx, y, txt, size, col, w8) => { const w = txt.length * size * (w8 ? .68 : .62), L = rows[row];
          let yy = y; const prev = L[L.length - 1]; if (prev && cx - w / 2 < prev.r + 4 && Math.abs(prev.y - yy) < 14) yy = prev.y + (row === "a" ? -13 : 13);
          L.push({r: cx + w / 2, y: yy}); lab += mono(cx, yy, txt, size, col, mid + (w8 ? ";font-weight:700" : "")); };
        E.forEach((e, k) => { const f = e.f * z, dx = DX * e.d * z, dy = DY * e.d * z, g = G[k], gf = g.f * z;
          if (e.k === "in") { o += rgb(e.x, YC - f / 2, f); if (showG) o += R(e.x, YC - gf / 2, gf, gf, "none", ` stroke="#475569" stroke-width="1.1" stroke-dasharray="3 2"`);
            put("a", e.x + f / 2 + OX, YC - f / 2 + 2 * OY - 8, "input", 10.5, MUTED); put("b", e.x + f / 2, YC + f / 2 + 15, `${KL[k].f} × ${KL[k].f}`, 10.5, INK, true); return; }
          const nn = Math.max(1, e.n), full = Math.floor(nn + 1e-6), fr = nn - full;
          for (let p = 0; p < Math.ceil(nn - 1e-6); p++) o += page(e.x + p * PO, f, dx, dy, e.k === "st" ? STC[e.j % 2] : BLUE, p < full ? 1 : fr, p === Math.ceil(nn - 1e-6) - 1);
          if (showG) o += ghost(e.x, gf, DX * g.d * z, DY * g.d * z, Math.round(g.n));
          const cx = e.x + e.wp / 2, ytop = YC - f / 2 + dy, ybot = YC + f / 2;
          put("a", cx, ytop - 8, e.k === "stem" ? "stem" : e.k === "hd" ? "head" : `×${KL[k].n}`, 10.5, e.k === "st" ? INK : MUTED, e.k === "st");
          put("b", cx, ybot + 15, cm(KL[k].c), 10.5, INK, true);
          put("c", cx, ybot + 28, `${KL[k].f}²`, 10, MUTED); });
        // the three things that scale, named once
        return gop(alpha, o + lab + small(VX0 + 14, 424, "above: blocks in the stage;  below: channels, then cells per side;  dashed: B0 at the same scale", 10.5, MUTED)); };

      /* ---- top left: the kernel of the current step, or the scaling rule ---- */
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
      const ratio = k => (VAR[k].M / VAR.B0.M).toFixed(1), phiOf = k => Math.log2(VAR[k].M / VAR.B0.M).toFixed(1);
      const kcard = (i, t) => { const o0 = OPS[i], m = o0.blk, x = 54, y = 104, w = 300, h = 92;
        let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#ffffff" stroke="#d9deea"/>`;
        const txt = (tx, cap, math, l2, l3) => small(tx, y + 22, cap, 11, MUTED) + small(tx, y + 43, math, 13, INK, "font-weight:700") + small(tx, y + 63, l2, 11.5, "#3c4558") + small(tx, y + 82, l3, 11.5, MUTED);
        const k = (n, Cn, lt = mix(KT, "#ffffff", .3), sd = mix(KT, "#1d2130", .15), fr = KT, st = G2) => slab(x + 30, y + 46 - n * 9 / 2, n, Cn, lt, sd, fr, st, 9);
        if (o0.k === "ov") return o + txt(x + 16, "the baseline, found by a search", "EfficientNet-B0", "16 MBConv blocks in 7 stages, 224 × 224", `${(VAR.B0.P / 1e6).toFixed(2)} M parameters, ${(VAR.B0.M / 1e9).toFixed(2)} G multiply-adds`);
        if (o0.k === "ax") { const a = o0.ax;
          if (a === "W") return o + txt(x + 16, "scale one thing: width", "$w = 2$: twice the channels in every layer", `cost × ${ratio("W")}, about w² = 4`, `parameters × ${(VAR.W.P / VAR.B0.P).toFixed(1)}: 18.1 M`);
          if (a === "D") return o + txt(x + 16, "scale one thing: depth", "$d = 3.1$: 3.1 times the blocks per stage", `cost × ${ratio("D")}, about d = 3.1`, "16 → 55 blocks, the same channels");
          return o + txt(x + 16, "scale one thing: resolution", "$r = 600$: 2.68 times the cells per side", `cost × ${ratio("R")}, about r² = 7.2`, "the same weights: 5.29 M parameters"); }
        if (o0.k === "bx") { const kk = stateAt(i, t).key;
          return o + txt(x + 16, "compound scaling: all three together", "$d = \\alpha^{\\phi},\\; w = \\beta^{\\phi},\\; r = \\gamma^{\\phi}$", "α = 1.2, β = 1.1, γ = 1.15;  αβ²γ² ≈ 2",
            kk === "B0" ? "each step of φ about doubles the cost" : `${kk}: cost × ${ratio(kk)}, so φ ≈ ${phiOf(kk)}`); }
        if (o0.k === "in" || o0.name === "stem") return o + k(3, 3) + txt(x + 116, "kernel", "$3 \\times 3 \\times 3$", "32 kernels, stride 2, then SiLU", "864 weights");
        if (o0.part === "e") return o + k(1, m.cin) + txt(x + 116, `kernel, expand × ${m.t}`, KD1[m.cin], `${cm(m.h)} kernels: ${m.cin} → ${cm(m.h)}`, `${cm(m.cin * m.h)} weights, then SiLU`);
        if (o0.part === "d") return o + k(m.kn, 1, mix(TEALL, "#ffffff", .3), mix(TEALL, "#134e4a", .25), TEALL, TEAL) + txt(x + 116, "depth-wise: one per channel", m.kn === 5 ? "$5 \\times 5 \\times 1$" : "$3 \\times 3 \\times 1$", `${cm(m.h)} kernels, stride ${m.st}, SiLU`, `${cm(m.kn * m.kn * m.h)} weights, not ${cm(m.kn * m.kn * m.h * m.h)}`);
        if (o0.part === "s") return o + R(x + 22, y + 30, 8, 34, ORL, ` stroke="${OR}"`) + R(x + 40, y + 40, 8, 14, SEL, ` stroke="${SEC}"`) + R(x + 58, y + 30, 8, 34, mix("#ffffff", TEAL, .55), ` stroke="${TEAL}"`)
          + small(x + 26, y + 78, "z", 10.5, MUTED, mid) + small(x + 62, y + 78, "s", 10.5, MUTED, mid)
          + txt(x + 90, "squeeze and excitation", "$s = \\sigma(W_2\\,\\mathrm{SiLU}(W_1 z))$", `${cm(m.h)} → ${m.sq} → ${cm(m.h)}: ${cm(o0.prm)} parameters`, `${m.sq} = ${m.cin} / 4: a quarter of the input`);
        if (o0.part === "p") return o + k(1, m.h) + txt(x + 116, "kernel, project (linear)", KD1[m.h], `${m.k} kernels: ${cm(m.h)} → ${m.k}`, `${cm(m.h * m.k)} weights, no activation`);
        if (o0.part === "a") return o + plus(x + 52, y + 46, true) + txt(x + 116, "add, no activation after", "$x + F(x)$", "same shape: cell by cell", "training drops F(x) at random");
        if (o0.name === "1x1 1,280") return o + k(1, 320) + txt(x + 116, "kernel", KD1[320], "1,280 kernels: 320 → 1,280", "409,600 weights, then SiLU");
        if (o0.k === "gap") return o + txt(x + 16, "global average pool", "$1{,}280 \\times 7 \\times 7 \\to 1{,}280$", "each channel: the mean of its 49 cells", "no weights");
        if (o0.k === "fc") { const mw = 64, mh = 64 * 1000 / 1280;
          return o + R(x + 14, y + 42 - mh / 2, mw, mh, "#7c3aed", ` fill-opacity=".45" stroke="#7c3aed" stroke-width="1"`) + small(x + 14 + mw / 2, y + 42 + mh / 2 + 13, "to scale", 10.5, MUTED, mid)
            + txt(x + 116, "dropout 0.2, then weights", "$1{,}000 \\times 1{,}280$", "1,000 class scores", "1,280,000 weights"); }
        return o + txt(x + 16, "softmax", "$1{,}000 \\to 1{,}000$", "scores to probabilities", "no weights; they sum to 1"); };

      /* ---- top right: the channels through the block; the SE bars during SE; the three multipliers while scaling ---- */
      const bpanel = (i, q, t) => { const x = 646, y = 104, w = 300, h = 92, o0 = OPS[i], m = o0.blk;
        let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#ffffff" stroke="#d9deea"/>`;
        if (o0.k === "ov" || o0.k === "ax" || o0.k === "bx") { const {S, key} = stateAt(i, t), K0 = VAR[key], X0 = x + 104, L = 110 / 3.1;
          o += small(x + 14, y + 18, key === "B0" ? "B0: the three multipliers are 1" : `${key.length > 1 ? key : {W: "width only", D: "depth only", R: "resolution only"}[key]} against B0`, 10.5, MUTED);
          [["depth  d", S.d, K0.d, `× ${K0.d.toFixed(1)}`, "#2f6f8f"], ["width  w", S.w, K0.w, `× ${K0.w.toFixed(1)}`, "#15803d"], ["resolution r", S.r / 224, K0.r / 224, `${K0.r}, × ${(K0.r / 224).toFixed(2)}`, "#b45309"]].forEach(([l, v, v0, tx, col], j) => {
            const yy = y + 31 + j * 19;
            o += small(x + 14, yy + 9, l, 10.5, "#3c4558") + R(X0, yy, v * L, 11, mix("#ffffff", col, .55), ` rx="2" stroke="${col}" stroke-width="1"`)
              + `<path d="M${f1(X0 + L)} ${yy - 2}v15" stroke="#475569" stroke-width="1" stroke-dasharray="2 2"/>` + mono(x + 288, yy + 9.5, tx, 10.5, col, end + ";font-weight:700"); });
          return o; }
        if (!m) { const hd = i >= NA - 3;
          return o + small(x + 14, y + 24, hd ? "the head" : "the stem", 11, MUTED) + small(x + 14, y + 48, hd ? "a last 1 × 1 widens 320 to 1,280 channels," : "one ordinary 3 × 3 conv with stride 2:", 11.5, "#3c4558")
            + small(x + 14, y + 68, hd ? "then average each, and one dense layer" : "32 × 112 × 112, the input of block 1.1", 11.5, "#3c4558"); }
        if (o0.k === "se") { const C = m.h, nb = 30, a1 = cl(t / .35, 0, 1), a2 = cl((t - .35) / .25, 0, 1), bx = x + 22, by = y + 66, ns = Math.min(m.sq, 12);
          const ph = t < .35 ? "squeeze: each channel averaged to one number" : t < .6 ? `excite: ${cm(C)} → ${m.sq} → ${cm(C)}, then a sigmoid` : "scale: every channel times its own weight";
          let g = small(x + 14, y + 18, ph, 10.5, t < .35 ? OR : t < .6 ? SEC : TEAL, "font-weight:650");
          for (let j = 0; j < nb; j++) { const hz = 30 * ZV(m, j); g += R(bx + j * 2.9, by - hz, 2.1, hz, j / nb < a1 ? ORL : "#eef1f6"); }
          g += small(bx + 43, by + 13, "z: squeeze", 10, OR, mid);
          const sw = 48 / ns; for (let j = 0; j < ns; j++) { const hz = 23 * (.3 + .7 * Math.abs(Math.sin(m.id + j * 1.7))); g += R(bx + 108 + j * sw, by - hz, Math.max(1.5, sw - 1.5), hz, a2 > .3 ? SEL : "#eef1f6", a2 > .3 ? ` stroke="${SEC}" stroke-width=".5"` : ""); }
          g += small(bx + 131, by + 13, `SiLU, ${m.sq}`, 10, SEC, mid) + `<path d="M${bx + 94} ${by - 16}h10M${bx + 160} ${by - 16}h10" stroke="#9aa3b5" stroke-width="1.2"/>`;
          for (let j = 0; j < nb; j++) { const hz = 30 * SW(m, j); g += R(bx + 176 + j * 3, by - hz, 2.3, hz, j / nb < a2 ? mix("#ffffff", TEAL, .2 + .8 * SW(m, j)) : "#eef1f6"); }
          g += small(bx + 220, by + 13, "s: σ, in 0..1", 10, TEAL, mid);
          return o + g; }
        const jse = OPS.findIndex((oo, jj) => jj >= m.i0 && jj <= m.i1 && oo.k === "se");
        const bars = [["in", m.cin, BLUE, m.i0 - 1], ...(m.E ? [["expand", m.h, WIDE, m.E.op]] : []), ["dw", m.h, DWC, m.D.op], ["SE", m.sq, SEL, jse], ["project", m.k, BLUE, m.P.op], ...(m.Y ? [["+ skip", m.k, BLUE, m.Y.op]] : [])];
        const kx = 27 / Math.max(...bars.map(b => b[1])), base = y + 66, bw = 22, gap = (w - 48 - bars.length * bw) / (bars.length - 1);
        o += small(x + 14, y + 18, `block ${m.s}.${m.b}: channels, thin → wide → thin`, 11, MUTED);
        bars.forEach(([l, c, col, opi], j) => { const bx = x + 24 + j * (bw + gap), hh = Math.max(1.5, c * kx), on = q >= opi - 1e-9, cur = o0 === OPS[opi];
          o += R(bx, base - hh, bw, hh, on ? col : "#eef1f6", ` stroke="${cur ? INK : on ? shade(col, .3) : "#d5dbe6"}" stroke-width="${cur ? 1.6 : 1}"`)
            + mono(bx + bw / 2, base - hh - 4, cm(c), 10, cur ? INK : MUTED, mid + (cur ? ";font-weight:700" : "")) + small(bx + bw / 2, base + 13, l, 10, cur ? INK : l === "SE" ? SEC : MUTED, mid); });
        return o; };

      const NICE = [8, 16, 32, 64, 128, 256];
      const status = (i, t) => { const o0 = OPS[i], m = o0.blk, sc = o0.k === "ov" || o0.k === "ax" || o0.k === "bx", z = sc ? oz : cam.z, L = NICE.find(v => v * z >= 40) || 256, len = L * z, x1 = 500 + len / 2;
        let l1, l2, l3;
        if (sc) { const {key} = stateAt(i, t), V = VAR[key];
          l1 = key === "B0" ? "EfficientNet-B0, the baseline" : key.length > 1 ? `EfficientNet-${key}` : {W: "B0 with width × 2 only", D: "B0 with depth × 3.1 only", R: "B0 at 600 × 600 only"}[key];
          l2 = `${(V.P / 1e6).toFixed(2)} M parameters, ${(V.M / 1e9).toFixed(2)} G multiply-adds`; l3 = "to scale: one page per block, 16 channels a unit"; }
        else { l1 = m ? `stage ${m.s}, block ${m.b} of ${m.n}` : i <= 1 ? "stem" : "head"; l2 = "drawn to scale: 1 unit per cell of height or width"; l3 = "and per 16 channels; the view zooms to fit each step"; }
        return small(500, 120, l1, 12.5, INK, mid + ";font-weight:700") + small(500, 138, l2, 11, MUTED, mid) + small(500, 153, l3, 11, MUTED, mid)
          + `<path d="M${f1(x1 - len)} 168v8M${f1(x1 - len)} 172H${f1(x1)}M${f1(x1)} 168v8" fill="none" stroke="${INK}" stroke-width="1.4"/>` + small(500, 190, `${L} cells, or ${cm(16 * L)} channels`, 11, MUTED, mid); };

      /* ---- the bottom: B0's lane as a map, then the scaled variants as chips ---- */
      const CH = [["w", NA + 2 - .45], ["d", NA + 3 - .45], ["r", NA + 4 - .45], ...[1, 2, 3, 4, 5, 6, 7].map(j => ["B" + j, NA + 4 + j])];
      const mini = (q, i) => { const x0 = 156, w = 520, y = 452, kx = w / ENDW;
        let o = small(58, y + 12, "B0, end to end", 11, MUTED);
        const add = (xx, ww, hh, qi, col) => { o += `<rect class="ef-mm" data-q="${qi}" x="${f1(x0 + xx * kx)}" y="${f1(y + 8 - hh / 2)}" width="${f1(Math.max(2.5, ww * kx))}" height="${f1(hh)}" rx="1" fill="${q >= qi - 1e-6 ? col : "#d5dbe6"}" style="cursor:pointer"/>`; };
        VS.forEach(v => add(v.x, v.w, cl(v.f * .09, 3, 18), Math.max(0, v.op - 1), v.col === WIDE ? "#7fbf73" : v.col === DWC ? "#4fae9f" : "#6b8fc9"));
        add(tA.x, 8 / zH, 12, tA.op - 1, "#2f6f8f"); add(tF.x, 8 / zH, 8, tF.op - 1, "#7c3aed"); add(tSm.x, 60 / zH, 6, tSm.op - 1, "#7c3aed");
        if (i <= NA) { const a = cl(cam.x + (VX0 - SX) / cam.z, 0, ENDW), b = cl(cam.x + (VX0 + VW - SX) / cam.z, 0, ENDW);
          o += `<rect x="${f1(x0 + a * kx)}" y="${y - 3}" width="${f1(Math.max(6, (b - a) * kx))}" height="22" rx="5" fill="none" stroke="${B[2]}" stroke-width="1.6"/>`; }
        o += small(698, y + 12, "scaled", 11, MUTED);
        const cur = i > NA ? (OPS[i].k === "ax" ? OPS[i].ax.toLowerCase() : OPS[i].k === "bx" ? OPS[i].b : "") : "";
        CH.forEach(([l, qq], j) => { const cx = 740 + j * 22.4, on = l === cur || (l === "w" && cur === "w");
          o += `<g class="ef-mm" data-q="${qq}" style="cursor:pointer"><rect x="${f1(cx)}" y="${y - 2}" width="20" height="20" rx="4" fill="${on ? B[2] : q >= qq - 1e-6 ? "#e6edf8" : "#f3f5f9"}" stroke="${on ? B[2] : "#c8d2e3"}"/>`
            + small(cx + 10, y + 12, l, 10, on ? "#ffffff" : "#3c4558", mid + ";font-weight:650") + `</g>`; });
        return o; };
      const fmtW = v => v >= 1e6 ? (v / 1e6).toFixed(2) + " M" : v >= 1e3 ? (v / 1e3).toFixed(1) + " K" : String(v);

      const fig = (q, e0) => { const i = cl(Math.ceil(q - 1e-9), 0, N), t = i === 0 ? 1 : q - (i - 1); cam = camAt(q); seOver = "";
        const ci = q > 0 ? i : 1, z = cam.z, sc = i > NA, la = i <= NA ? 1 : i === NA + 1 ? 1 - seg(t, 0, .45) : 0;
        let lane = "";
        if (la > 0) { let back = "", front = "", tops = "";
          [[tI, tS, "$3 \\times 3$, stride 2", 1], [BLK[BLK.length - 1].P, tH, "$1 \\times 1$", tH.op]].forEach(([a, b, l, j]) => {
            const x1 = Xs(a.x) + (a.role === "in" ? a.f * z + 2 * OX + 10 : ENDX(a) * z + 4), x2 = Xs(b.x) - 5, yy = Ys(0);
            if (x2 > 0 && x1 < 1000 && x2 - x1 > 10) { back += arrow(x1, yy, x2, yy); tops += small((x1 + x2) / 2, j === 1 ? yy + 17 : yy - 7, l, 10.5, "#5b6577", mid); }
            const p = cl(q - (j - 1), 0, 1), cur = i === j && t < 1 && q > 0, L = p >= 1 ? b.hw * b.hw : p > 0 ? (r => r.r * b.hw + r.c)(lat(b.hw, p)) : 0;
            const body = vbox(b, b.x, 0, L, cur); back += p > 0 ? body : `<g opacity=".38">${body}</g>`; tops += `<g opacity="${p > 0 ? 1 : .5}">${shapeLab(b, cur)}</g>`;
            if (cur) front += scan(a, b, j === 1 ? 3 : 1, j === 1 ? 2 : 1, t); });
          back = vbox(tI, tI.x, 0, 0, false) + back; tops += shapeLab(tI, false);
          BLK.forEach(m => { const r = block(m, q, i, t); back += r.back; front += r.front; tops += r.top; });
          front += headDraw(q, i, t);
          lane = gop(la, back + front + tops + seOver); }
        const oa = i <= NA ? 0 : i === NA + 1 ? seg(t, .35, .8) : 1, ov = oa > 0 ? overview(stateAt(i, t), oa) : "";
        const pB = sc && (i > NA + 1 || t > .4), pi = pB ? i : Math.min(ci, NA), pt = pB || i <= NA ? t : 1;
        const wsum = OPS.slice(0, Math.floor(q + 1e-9) + 1).reduce((s, o) => s + o.prm, 0) + (i > 0 && t < 1 ? OPS[i].prm * t : 0);
        const cnt = pB ? (k => mono(944, 66, fmtW(VAR[k].P), 14, INK, end + ";font-weight:700") + small(944 - 8 - 7.6 * fmtW(VAR[k].P).length, 66, "parameters", 12, MUTED, end)
            + small(944, 83, k.length > 1 ? `EfficientNet-${k}` : "B0 scaled one way", 11.5, MUTED, end))(stateAt(i, t).key)
          : mono(944, 66, fmtW(Math.round(wsum)), 14, INK, end + ";font-weight:700") + small(944 - 8 - 7.6 * fmtW(Math.round(wsum)).length, 66, "parameters so far", 12, MUTED, end) + small(944, 83, "of " + fmtW(TOTAL) + " in all", 11.5, MUTED, end);
        return gop(e0, `<g clip-path="url(#ef-lane)">${lane}${ov}<rect x="${VX0}" y="${LT}" width="${VW}" height="14" fill="url(#ef-fade)"/></g>`
          + `<rect x="${VX0}" y="96" width="${VW}" height="340" rx="10" fill="none" stroke="#e3e7ef"/>` + kcard(pi, pt) + bpanel(pi, q, pt) + status(pi, pt) + cnt + mini(q, i)); };

      const NAME = v => OPS[cl(Math.ceil(v - 1e-9), 0, N)].name;
      let uq = 0, user = false, prev = -2, sl = null;
      shell(root, "ef1", K.card("ef1", 30, 66, 940, 380) + `<defs><clipPath id="ef-lane"><rect x="${VX0}" y="${LT}" width="${VW}" height="${436 - LT}" rx="10"/></clipPath>`
        + `<linearGradient id="ef-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>`
        + ["r", "g", "b"].map((c, k) => `<filter id="ef-ch-${c}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${[0, 1, 2].map(j => [0, 1, 2, 3, 4].map(mm => +(j === k && mm === k)).join(" ")).join(" ")} 0 0 0 1 0"/></filter>`).join("")
        + `</defs>` + head(54, 98, "EfficientNet, B0 and its scaling") + slider("ef1-q", 386, 70, 330, "Layer", 52, "t") + `<g class="h-p"></g>`, []);
      const BC = [10, 11, 12, 13, 14, 15, 17];
      const api = K.player({root, step: 1, code: [[35], [25, 3, 4, 5, ...BC], [26, 27, 28, 29, ...BC], [26, 28, 29, ...BC], [26, 28, 29, ...BC], [26, 28, 29, ...BC], [26, 28, 29, ...BC], [30, 31], [24, 27, 28], [34, 36, 27, 28]],
        dur: DUR,
        rest: "Sixteen MBConv blocks make B0; then width, depth and resolution grow together to give B1 to B7.",
        say: ["The input: a 224 × 224 RGB image, three channels.",
              "Stem: a 3 × 3 conv with stride 2 to 32 × 112 × 112; block 1.1 has no expansion: depth-wise, SE, then project to 16.",
              "Stage 2: expand 16 to 96, depth-wise with stride 2, SE squeezes to 4 channels, project to 24; the second block adds its skip.",
              "Stage 3: 5 × 5 depth-wise kernels, 28 × 28 and 40 channels.",
              "Stage 4: 14 × 14 and 80 channels, three blocks.",
              "Stage 5: 5 × 5 kernels again, 112 channels at 14 × 14.",
              "Stages 6 and 7: 7 × 7, expanded to 1,152 (672 in the first block), projected to 192 and then 320.",
              "A 1 × 1 conv to 1,280 channels, average each, dropout, a dense layer to 1,000 scores, softmax.",
              "The whole of B0, one page per block; then width alone, depth alone and resolution alone, each grown and put back.",
              "Compound scaling: depth, width and resolution grow together, B1 to B7, the cost about doubling per step of φ."],
        onReset: () => { uq = 0; user = false; prev = -2; if (sl) sl.set(0, true); },
        paint(a) { const mv = a.rest ? -1 : a.ph; if (mv !== prev) { prev = mv; user = false; }
          const q = user ? uq : mv < 0 ? 0 : qOf(mv, a.p(mv));
          if (!user && sl) sl.set(Math.round(q * 50) / 50, true);
          root.querySelector(".h-p").innerHTML = fig(q, user || mv !== 0 ? 1 : ease(seg(a.p(0), .02, .5))); }});
      sl = wireSlider(root, "ef1-q", {min: 0, max: N, value: 0, step: .02, fmt: NAME, onInput: v => { uq = v; user = true; api.paint(); }});
      root.addEventListener("click", ev => { const mm = ev.target.closest && ev.target.closest(".ef-mm"); if (!mm) return; ev.stopPropagation();
        uq = Math.max(0, +mm.dataset.q); user = true; if (sl) sl.set(uq, true); api.paint(); });
      api.paint();
    })();
    
}
