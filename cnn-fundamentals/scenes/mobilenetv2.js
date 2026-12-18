import {getKits} from "./kit.js";
import FM from "./network-image.js";
export function initialize(slide) {
/* CN:M MobileNetV2 end to end. A 3 x 3 stem, seventeen inverted residual blocks, a 1 x 1 conv to 1,280 channels, average pool and one dense
       layer. Each block: a thin volume is expanded six times with a 1 x 1 conv, a depth-wise 3 x 3 works on every channel on its own (its kernel is a
       single 3 x 3 slice that steps through the channels), and a linear 1 x 1 projects back to a thin volume. When the shapes match, a skip arc carries
       the thin input over the block and adds it at the end (no ReLU after). Drawn to scale (one unit per cell, one per 16 channels); the view fits
       each step: the pair of volumes a layer reads and writes, the whole block for the add. */
    (() => {
      const P = getKits(slide).P, C = getKits(slide).C;
      if (!P || !C) return;
      const {K, TONE, ease, f1, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, slider, wireSlider, gop} = P;
      const {COL, DX, DY} = C, B = TONE.b, G2 = "#23863f", KT = "#3fb65c", OR = "#c2410c", ORL = "#fdba74", LN = "#4b5a70", EMPTY = "#fbf8f0";
      const root = host("cn-mobilenetv2", "mb1");
      if (!root) return;
      const cl = (v, a, b) => Math.max(a, Math.min(b, v)), cm = v => v.toLocaleString("en-US");
      const BLUE = COL.inp, WIDE = "#d4ebcb", DWC = "#c4e2dc", RESC = "#c46a12";
      const IMG = FM && FM.imgs && FM.imgs.cat ? FM.imgs.cat.src : "";

      /* ---- geometry, to scale: one unit per cell of height or width, one unit per 16 channels of depth ---- */
      const CS = 1 / 16, VX0 = 44, VW = 912, SX = 500, SY = 322, LT = 204;
      const VS = [], mk = (c, hw, x, col, role) => { const d = Math.max(.3, c * CS), v = {c, hw, x, y: 0, f: hw, d, w: hw + DX * d, col: col || BLUE, role: role || "", op: 0}; VS.push(v); return v; };
      const ENDX = v => v.f + Math.min(DX * v.d, .7 * v.f);
      const OX = DX * 30, OY = DY * 30;
      const box = (vs, top) => ({x0: Math.min(...vs.map(v => v.x)), x1: Math.max(...vs.map(v => v.x + v.w)), y0: Math.min(top === undefined ? 1e9 : top, ...vs.map(v => -v.f / 2 + DY * v.d - (v.role === "in" ? 30 : 0))), y1: Math.max(...vs.map(v => v.f / 2))});
      const fit = (vs, zc, top) => { const b = box(vs, top); return {x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, z: Math.min(820 / (b.x1 - b.x0), 192 / (b.y1 - b.y0), zc || 6)}; };

      const OPS = [], BLK = [];
      const tI = mk(3, 224, 0, BLUE, "in"), tS = mk(32, 112, 224 + 40 / .6 + 70);
      OPS.push({k: "in", name: "input", wt: 1, prm: 0});
      OPS.push({k: "conv", name: "stem", src: tI, dst: tS, n: 3, st: 2, wt: 1.3, prm: 27 * 32 + 64}); tS.op = 1;
      OPS[0].cam = OPS[1].cam = fit([tI, tS], 2);
      let X = tS, c = 32, si = 0;
      [[1, 16, 1, 1], [6, 24, 2, 2], [6, 32, 3, 2], [6, 64, 4, 2], [6, 96, 3, 1], [6, 160, 3, 2], [6, 320, 1, 1]].forEach(([t, k, n, s0]) => { si++;
        for (let b = 0; b < n; b++) {
          const s = b === 0 ? s0 : 1, h = c * t, hw = X.hw, ho = hw / s, res = s === 1 && c === k, g = .9 * hw + 26, zc = 64 / hw;
          const m = {s: si, b: b + 1, n, t, cin: c, h, k, st: s, hw, ho, res, X, g, id: BLK.length};
          let x = X.x + X.w + g;
          if (t > 1) { m.E = mk(h, hw, x, WIDE); x += m.E.w + g; }
          m.D = mk(h, ho, x, DWC); x += m.D.w + g;
          m.P = mk(k, ho, x, BLUE); x += m.P.w + g;
          if (res) { m.Y = mk(k, ho, x, BLUE); m.xa = m.Y.x - g / 2; }
          const vs = [X, m.E, m.D, m.P, m.Y].filter(Boolean), top = Math.min(...vs.map(v => -v.f / 2 + DY * v.d));
          m.yArc = top - X.f / 2 - 6;                                   // the skip arc runs over the block, the travelling x centred on it
          m.camAll = fit(vs, zc, m.yArc - X.f / 2 - 2);
          m.i0 = OPS.length; const tag = `${si}.${b + 1}`;
          if (t > 1) OPS.push({k: "conv", name: tag + " expand", blk: m, part: "e", src: X, dst: m.E, n: 1, st: 1, wt: .9, prm: c * h + 2 * h, cam: fit([X, m.E], zc)});
          const din = m.E || X;
          OPS.push({k: "dw", name: tag + " depth-wise", blk: m, part: "d", src: din, dst: m.D, n: 3, st: s, wt: 1.2, prm: 9 * h + 2 * h, cam: fit([din, m.D], zc)});
          OPS.push({k: "conv", name: tag + " project", blk: m, part: "p", src: m.D, dst: m.P, n: 1, st: 1, wt: .9, prm: h * k + 2 * k, cam: fit([m.D, m.P], 64 / ho)});
          if (res) OPS.push({k: "add", name: tag + " add", blk: m, part: "a", dst: m.Y, wt: 1.4, prm: 0, cam: m.camAll});
          m.i1 = OPS.length - 1;
          for (let j = m.i0; j <= m.i1; j++) OPS[j].dst.op = j;
          BLK.push(m); X = m.Y || m.P; c = k; } });
      const tH = mk(1280, 7, X.x + X.w + 18, BLUE);
      OPS.push({k: "conv", name: "1x1 to 1,280", src: X, dst: tH, n: 1, st: 1, wt: 1.2, prm: 320 * 1280 + 2560, cam: fit([X, tH], 9)}); tH.op = OPS.length - 1;
      const zH = Math.min(3.4, OPS[OPS.length - 1].cam.z * .8), VH = 130 / 1280 / zH, yH = -40 / zH;
      const tA = {n: 1280, x: tH.x + tH.w + 36 / zH, w: 12 / zH}, tF = {n: 1000, x: 0, w: 12 / zH}, tSm = {x: 0};
      tA.h = tA.n * VH; tF.h = tF.n * VH; tF.x = tA.x + tA.w + 78 / zH; tSm.x = tF.x + tF.w + 72 / zH;
      const camH = {x: (tH.x + tSm.x + 170 / zH) / 2, y: -30 / zH, z: zH};
      OPS.push({k: "gap", name: "avgpool", src: tH, wt: 1.3, prm: 0, cam: camH}); tA.op = OPS.length - 1;
      OPS.push({k: "fc", name: "fc", wt: 1.3, prm: 1281000, cam: camH}); tF.op = OPS.length - 1;
      OPS.push({k: "soft", name: "softmax", wt: 1.2, prm: 0, cam: camH}); tSm.op = OPS.length - 1;
      const N = OPS.length - 1, TOTAL = OPS.reduce((s, o) => s + o.prm, 0), ENDW = tSm.x + 200 / zH;

      /* ---- the player's moves ---- */
      const lastOf = s => BLK.filter(m => m.s === s).pop().i1;
      const MV = [[0, 0], [0, lastOf(1)], [lastOf(1), lastOf(2)], [lastOf(2), lastOf(3)], [lastOf(3), lastOf(4)], [lastOf(4), lastOf(5)], [lastOf(5), lastOf(7)], [lastOf(7), N]];
      const qOf = (mv, p) => { const [a, b] = MV[mv]; if (b <= a) return a; let acc = p * OPS.slice(a + 1, b + 1).reduce((s, o) => s + o.wt, 0);
        for (let i = a + 1; i <= b; i++) { if (acc <= OPS[i].wt) return i - 1 + acc / OPS[i].wt; acc -= OPS[i].wt; } return b; };
      const DUR = MV.map(([a, b], mv) => mv === 0 ? 2400 : Math.round(OPS.slice(a + 1, b + 1).reduce((s, o) => s + o.wt, 0) * 1000));

      /* ---- the view ---- */
      const camAt = q => { if (q <= 0) return OPS[0].cam; const i = cl(Math.ceil(q - 1e-9), 1, N), t = q - (i - 1), a = OPS[i - 1].cam, b = OPS[i].cam;
        if (a === b) return b; const u = ease(cl(t / .4, 0, 1));
        return {x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), u))}; };
      let cam = OPS[0].cam;
      const Xs = x => SX + (x - cam.x) * cam.z, Ys = y => SY + (y - cam.y) * cam.z;
      const R = (x, y, w, h, fill, extra = "") => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, w))}" height="${f1(Math.max(0, h))}" fill="${fill}"${extra}/>`;
      const shade = (c, t) => mix(c, "#5b6b82", t);

      const vbox = (v, x, y, Pn, cur, alpha = 1) => { const z = cam.z, sx = Xs(x), f = v.f * z, sy = Ys(y) - f / 2, dx = DX * v.d * z, dy = DY * v.d * z, sw = cur ? 1.5 : .9;
        if (sx > 1010 || sx + f + Math.max(dx, 2 * OX) < 30) return "";
        let o = "";
        if (v.role === "in") {
          [["b", "#2563eb"], ["g", "#16a34a"], ["r", "#dc2626"]].forEach(([ch, cc], k) => { const ox = sx + OX * (2 - k), oy = sy + OY * (2 - k);
            o += (IMG ? `<image href="${IMG}" x="${f1(ox)}" y="${f1(oy)}" width="${f1(f)}" height="${f1(f)}" preserveAspectRatio="none" filter="url(#mb-ch-${ch})"/>` : R(ox, oy, f, f, cc))
              + R(ox, oy, f, f, "none", ` stroke="${cc}" stroke-width="1.3"`) + small(ox + f + 4, oy + f - 1, ch.toUpperCase(), 11, cc, "font-weight:700"); });
          return o; }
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
      /* the depth-wise kernel: one 3 x 3 slice on one channel (the channel plane is outlined), and the cell it writes on the same channel */
      const TEAL = "#0f766e", TEALL = "#5eead4";
      const dwscan = (s, d, st, t) => { const z = cam.z, H = d.hw, {r, c, j, n} = lat(H, t), fr = s.c > 1 ? (j + .5) / n : 0, ch = Math.floor(fr * s.c);
        const sf = s.f * z, sc = sf / s.hw, sx = Xs(s.x) + DX * s.d * z * fr, sy = Ys(0) - sf / 2 + DY * s.d * z * fr;
        const ef = d.f * z, ec = ef / H, ox = Xs(d.x) + DX * d.d * z * fr, oy = Ys(0) - ef / 2 + DY * d.d * z * fr;
        const kz = Math.max(3 * sc, Math.min(12, sf * .28)), kx = sx + cl((c * st + .5) * sc - kz / 2, 0, sf - kz), ky = sy + cl((r * st + .5) * sc - kz / 2, 0, sf - kz);
        const os = Math.max(ec, Math.min(7, ef * .16)), qx = ox + cl((c + .5) * ec - os / 2, 0, ef - os), qy = oy + cl((r + .5) * ec - os / 2, 0, ef - os);
        return R(sx, sy, sf, sf, TEALL, ` fill-opacity=".14" stroke="${TEAL}" stroke-width="1.1" stroke-dasharray="4 3"`) + R(ox, oy, ef, ef, TEALL, ` fill-opacity=".14" stroke="${TEAL}" stroke-width="1.1" stroke-dasharray="4 3"`)
          + R(kx, ky, kz, kz, TEALL, ` fill-opacity=".75" stroke="${TEAL}" stroke-width="1.8"`)
          + `<path d="M${f1(kx + kz)} ${f1(ky + kz / 2)}C${f1(kx + kz + 34)} ${f1(ky + kz / 2 - 24)} ${f1(qx - 26)} ${f1(qy - 22)} ${f1(qx + os / 2)} ${f1(qy + os / 2)}" fill="none" stroke="${TEAL}" stroke-width="1.3" stroke-dasharray="4 3"/>`
          + R(qx, qy, os, os, TEAL) + small(sx + sf + 4, sy - 3, `channel ${ch + 1}`, 10.5, TEAL, "font-weight:650"); };

      /* labels (literal strings, so MathJax caches them) */
      const SHAPE = {"3x224": "$3 \\times 224 \\times 224$", "16x112": "$16 \\times 112 \\times 112$", "24x56": "$24 \\times 56 \\times 56$", "32x28": "$32 \\times 28 \\times 28$", "32x112": "$32 \\times 112 \\times 112$", "64x14": "$64 \\times 14 \\times 14$", "96x14": "$96 \\times 14 \\times 14$", "96x56": "$96 \\times 56 \\times 56$", "96x112": "$96 \\times 112 \\times 112$", "144x28": "$144 \\times 28 \\times 28$", "144x56": "$144 \\times 56 \\times 56$", "160x7": "$160 \\times 7 \\times 7$", "192x14": "$192 \\times 14 \\times 14$", "192x28": "$192 \\times 28 \\times 28$", "320x7": "$320 \\times 7 \\times 7$", "384x14": "$384 \\times 14 \\times 14$", "576x7": "$576 \\times 7 \\times 7$", "576x14": "$576 \\times 14 \\times 14$", "960x7": "$960 \\times 7 \\times 7$", "1280x7": "$1{,}280 \\times 7 \\times 7$"};
      const KD1 = {16: "$1 \\times 1 \\times 16$", 24: "$1 \\times 1 \\times 24$", 32: "$1 \\times 1 \\times 32$", 64: "$1 \\times 1 \\times 64$", 96: "$1 \\times 1 \\times 96$", 144: "$1 \\times 1 \\times 144$", 160: "$1 \\times 1 \\times 160$", 192: "$1 \\times 1 \\times 192$", 320: "$1 \\times 1 \\times 320$", 384: "$1 \\times 1 \\times 384$", 576: "$1 \\times 1 \\times 576$", 960: "$1 \\times 1 \\times 960$"};
      const arrow = (x1, y1, x2, y2, c = "#9aa3b5") => { const a = Math.atan2(y2 - y1, x2 - x1), hx = x2 - 7 * Math.cos(a), hy = y2 - 7 * Math.sin(a);
        return `<path d="M${f1(x1)} ${f1(y1)}L${f1(hx)} ${f1(hy)}" stroke="${c}" stroke-width="1.3"/><path d="M${f1(x2)} ${f1(y2)}L${f1(hx - 3.6 * Math.sin(a))} ${f1(hy + 3.6 * Math.cos(a))}L${f1(hx + 3.6 * Math.sin(a))} ${f1(hy - 3.6 * Math.cos(a))}Z" fill="${c}"/>`; };
      const plus = (x, y, on) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="9.5" fill="${on ? "#fff4e6" : "#fff"}" stroke="${on ? RESC : INK}" stroke-width="${on ? 2 : 1.4}"/><path d="M${f1(x - 5)} ${f1(y)}h10M${f1(x)} ${f1(y - 5)}v10" stroke="${on ? RESC : INK}" stroke-width="1.8"/>`;
      const shapeLab = (v, cur) => { const cx = Xs(v.x + v.f / 2); if (cx < 20 || cx > 980) return "";
        return small(cx, Ys(0) + v.f * cam.z / 2 + 15, SHAPE[v.c + "x" + v.hw], 11, cur ? B[2] : MUTED, mid + (cur ? ";font-weight:650" : "")); };
      const OPL = {e: ["$1 \\times 1$", "expand"], d: ["$3 \\times 3$", "depth-wise"], d2: ["$3 \\times 3$", "depth-wise", "stride 2"], p: ["$1 \\times 1$", "linear"]};

      /* ---- one block ---- */
      const block = (m, q, i, t) => { const z = cam.z, y0 = Ys(0);
        const last = m.Y || m.P; if (Xs(m.X.x) > 1010 || Xs(last.x + last.w) < 30) return {back: "", front: "", top: ""};
        const inside = i >= m.i0 && i <= m.i1, o0 = inside ? OPS[i] : null, adding = inside && o0.k === "add";
        let back = "", front = "", top = "";
        const chain = [m.X, m.E, m.D, m.P].filter(Boolean), lbl = [m.E ? "e" : null, m.st === 2 ? "d2" : "d", "p"].filter(Boolean);
        for (let k = 1; k < chain.length; k++) { const a = chain[k - 1], b = chain[k], x1 = Xs(a.x) + ENDX(a) * z + 4, x2 = Xs(b.x) - 5;
          if (x2 - x1 > 8) { back += arrow(x1, y0, x2, y0); const [l1, l2] = OPL[lbl[k - 1]];
            const l3 = OPL[lbl[k - 1]][2];
            if (inside && x2 - x1 > Math.max(26, l2.length * 5.4) + 6) top += small((x1 + x2) / 2, y0 - 7, l1, 10, "#5b6577", mid) + small((x1 + x2) / 2, y0 + 15, l2, 10, "#5b6577", mid) + (l3 ? small((x1 + x2) / 2, y0 + 28, l3, 10, "#5b6577", mid) : ""); } }
        if (m.res) { const xs = Xs(m.X.x + m.X.f / 2), ya = Ys(m.yArc), xa = Xs(m.xa), x1 = Xs(m.P.x) + ENDX(m.P) * z + 4;
          back += `<path d="M${f1(xs)} ${f1(y0 - m.X.f * z / 2 - 3)}V${f1(ya)}H${f1(xa)}V${f1(y0 - 11)}" fill="none" stroke="${adding ? RESC : "#9aa3b5"}" stroke-width="${adding ? 1.8 : 1.3}"/>`
            + arrow(xa, y0 - 16, xa, y0 - 10, adding ? RESC : "#9aa3b5") + `<path d="M${f1(x1)} ${f1(y0)}H${f1(xa - 10)}" stroke="#9aa3b5" stroke-width="1.3"/>` + arrow(xa + 10, y0, Xs(m.Y.x) - 5, y0)
            + plus(xa, y0, adding) + (inside ? small((xs + xa) / 2, ya - 6, "skip: the thin input as it is", 10, "#5b6577", mid) : ""); }
        const vol = v => { const p = cl(q - (v.op - 1), 0, 1), cur = inside && o0.dst === v && t < 1, o = OPS[v.op];
          let Pn = 0; if (p >= 1) Pn = v.hw * v.hw; else if (p > 0) { if (o.k === "add") Pn = Math.floor(cl((p - .4) / .5, 0, 1) * v.hw * v.hw); else { const L = lat(v.hw, p); Pn = L.r * v.hw + L.c; } }
          if (inside) top += `<g opacity="${p > 0 ? 1 : .5}">${shapeLab(v, cur)}</g>`;
          const body = vbox(v, v.x, 0, Pn, cur); return p > 0 ? body : `<g opacity=".38">${body}</g>`; };
        back += [m.E, m.D, m.P].filter(Boolean).map(vol).join("");
        if (inside) top += shapeLab(m.X, o0.src === m.X && t < 1);
        if (m.Y) front += vol(m.Y);
        if (inside) {
          if (o0.k === "conv") front += scan(o0.src, o0.dst, o0.n, o0.st, t);
          if (o0.k === "dw") front += dwscan(o0.src, o0.dst, o0.st, t);
          if (adding) { const a = ease(cl(t / .45, 0, 1)), fade = .65 * (1 - cl((t - .45) / .45, 0, 1));
            // x rides the arc: up, along, down; the projection slides on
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

      /* ---- top left: the kernel of the current step ---- */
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
      const kcard = i => { const o0 = OPS[i], m = o0.blk, x = 54, y = 104, w = 300, h = 92;
        let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#ffffff" stroke="#d9deea"/>`;
        const txt = (tx, cap, math, l2, l3) => small(tx, y + 22, cap, 11, MUTED) + small(tx, y + 43, math, 13, INK, "font-weight:700") + small(tx, y + 63, l2, 11.5, "#3c4558") + small(tx, y + 82, l3, 11.5, MUTED);
        const k = (n, Cn, lt = mix(KT, "#ffffff", .3), sd = mix(KT, "#1d2130", .15), fr = KT, st = G2) => slab(x + 30, y + 46 - n * 9 / 2, n, Cn, lt, sd, fr, st, 9);
        if (o0.k === "in" || o0.name === "stem") return o + k(3, 3) + txt(x + 116, "kernel", "$3 \\times 3 \\times 3$", "32 kernels, stride 2, then ReLU6", "864 weights");
        if (o0.part === "e") return o + k(1, m.cin) + txt(x + 116, `kernel, expand × ${m.t}`, KD1[m.cin], `${cm(m.h)} kernels: ${m.cin} → ${cm(m.h)}`, `${cm(m.cin * m.h)} weights, then ReLU6`);
        if (o0.part === "d") return o + k(3, 1, mix(TEALL, "#ffffff", .3), mix(TEALL, "#134e4a", .25), TEALL, TEAL) + txt(x + 116, "depth-wise: one per channel", "$3 \\times 3 \\times 1$", `${cm(m.h)} kernels, stride ${m.st}, ReLU6`, `${cm(9 * m.h)} weights, not ${cm(9 * m.h * m.h)}`);
        if (o0.part === "p") return o + k(1, m.h) + txt(x + 116, "kernel, project (linear)", KD1[m.h], `${m.k} kernels: ${cm(m.h)} → ${m.k}`, `${cm(m.h * m.k)} weights, no ReLU`);
        if (o0.part === "a") return o + plus(x + 52, y + 46, true) + txt(x + 116, "add, no ReLU after", "$x + F(x)$", "same shape: cell by cell", "the skip joins the thin ends");
        if (o0.name === "1x1 to 1,280") return o + k(1, 320) + txt(x + 116, "kernel", KD1[320], "1,280 kernels: 320 → 1,280", "409,600 weights, then ReLU6");
        if (o0.k === "gap") return o + txt(x + 16, "global average pool", "$1{,}280 \\times 7 \\times 7 \\to 1{,}280$", "each channel: the mean of its 49 cells", "no weights");
        if (o0.k === "fc") { const mw = 64, mh = 64 * 1000 / 1280;
          return o + R(x + 14, y + 42 - mh / 2, mw, mh, "#7c3aed", ` fill-opacity=".45" stroke="#7c3aed" stroke-width="1"`) + small(x + 14 + mw / 2, y + 42 + mh / 2 + 13, "to scale", 10.5, MUTED, mid)
            + txt(x + 116, "dropout 0.2, then weights", "$1{,}000 \\times 1{,}280$", "1,000 class scores", "1,280,000 weights"); }
        return o + txt(x + 16, "softmax", "$1{,}000 \\to 1{,}000$", "scores to probabilities", "no weights; they sum to 1"); };

      /* ---- top right: the channels through the current block, thin -> wide -> thin (bars to scale within the block, the widest 38 px) ---- */
      const bpanel = (i, q) => { const x = 646, y = 104, w = 300, h = 92, o0 = OPS[i], m = o0.blk;
        let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#ffffff" stroke="#d9deea"/>`;
        if (!m) { const hd = i >= OPS.length - 4;
          return o + small(x + 14, y + 24, hd ? "the head" : "the stem", 11, MUTED) + small(x + 14, y + 48, hd ? "a last 1 × 1 widens 320 to 1,280 channels," : "one ordinary 3 × 3 conv with stride 2:", 11.5, "#3c4558")
            + small(x + 14, y + 68, hd ? "then average each, and one dense layer" : "32 × 112 × 112, the input of block 1.1", 11.5, "#3c4558"); }
        const bars = [["in", m.cin, BLUE, m.i0 - 1], ...(m.E ? [["expand", m.h, WIDE, m.E.op]] : []), ["depth-wise", m.h, DWC, m.D.op], ["project", m.k, BLUE, m.P.op], ...(m.Y ? [["+ skip", m.k, BLUE, m.Y.op]] : [])];
        const kx = 38 / Math.max(...bars.map(b => b[1])), base = y + 76, bw = 22, gap = (w - 28 - bars.length * bw) / (bars.length - 1);
        o += small(x + 14, y + 18, `block ${m.s}.${m.b}: channels, thin → wide → thin`, 11, MUTED);
        bars.forEach(([l, c, col, opi], j) => { const bx = x + 14 + j * (bw + gap), hh = Math.max(1.5, c * kx), on = q >= opi - 1e-9, cur = o0 === OPS[opi];
          o += R(bx, base - hh, bw, hh, on ? col : "#eef1f6", ` stroke="${cur ? INK : on ? shade(col, .3) : "#d5dbe6"}" stroke-width="${cur ? 1.6 : 1}"`)
            + mono(bx + bw / 2, base - hh - 4, cm(c), 10, cur ? INK : MUTED, mid + (cur ? ";font-weight:700" : "")) + small(bx + bw / 2, base + 14, l, 10, cur ? INK : MUTED, mid); });
        return o; };

      const NICE = [8, 16, 32, 64, 128, 256];
      const status = i => { const o0 = OPS[i], m = o0.blk, z = cam.z, L = NICE.find(v => v * z >= 40) || 256, len = L * z, x1 = 500 + len / 2;
        const where = m ? `stage ${m.s}, block ${m.b} of ${m.n}` : i <= 1 ? "stem" : "head";
        return small(500, 120, where, 12.5, INK, mid + ";font-weight:700") + small(500, 138, "drawn to scale: 1 unit per cell of height or width", 11, MUTED, mid)
          + small(500, 153, "and per 16 channels; the view zooms to fit each step", 11, MUTED, mid)
          + `<path d="M${f1(x1 - len)} 168v8M${f1(x1 - len)} 172H${f1(x1)}M${f1(x1)} 168v8" fill="none" stroke="${INK}" stroke-width="1.4"/>` + small(500, 190, `${L} cells, or ${cm(16 * L)} channels`, 11, MUTED, mid); };

      const mini = q => { const x0 = 156, w = 790, y = 452, kx = w / ENDW;
        let o = small(58, y + 12, "the whole network", 11, MUTED);
        const add = (xx, ww, hh, qi, col) => { o += `<rect class="mb-mm" data-q="${qi}" x="${f1(x0 + xx * kx)}" y="${f1(y + 8 - hh / 2)}" width="${f1(Math.max(2.5, ww * kx))}" height="${f1(hh)}" rx="1" fill="${q >= qi - 1e-6 ? col : "#d5dbe6"}" style="cursor:pointer"/>`; };
        VS.forEach(v => add(v.x, v.w, cl(v.f * .09, 3, 18), Math.max(0, v.op - 1), v.col === WIDE ? "#7fbf73" : v.col === DWC ? "#4fae9f" : "#6b8fc9"));
        add(tA.x, 8 / zH, 12, tA.op - 1, "#2f6f8f"); add(tF.x, 8 / zH, 8, tF.op - 1, "#7c3aed"); add(tSm.x, 60 / zH, 6, tSm.op - 1, "#7c3aed");
        const a = cl(cam.x + (VX0 - SX) / cam.z, 0, ENDW), b = cl(cam.x + (VX0 + VW - SX) / cam.z, 0, ENDW);
        return o + `<rect x="${f1(x0 + a * kx)}" y="${y - 3}" width="${f1(Math.max(6, (b - a) * kx))}" height="22" rx="5" fill="none" stroke="${B[2]}" stroke-width="1.6"/>`; };
      const fmtW = v => v >= 1e6 ? (v / 1e6).toFixed(2) + " M" : v >= 1e3 ? (v / 1e3).toFixed(1) + " K" : String(v);

      const fig = (q, e0) => { const i = cl(Math.ceil(q - 1e-9), 0, N), t = i === 0 ? 1 : q - (i - 1); cam = camAt(q);
        const ci = q > 0 ? i : 1, z = cam.z;
        let back = "", front = "", tops = "";
        // stem and head conv: plain arrows
        [[tI, tS, "$3 \\times 3$, stride 2", 1], [BLK[BLK.length - 1].P, tH, "$1 \\times 1$", tH.op]].forEach(([a, b, l, j]) => {
          const x1 = Xs(a.x) + (a.role === "in" ? a.f * z + 2 * OX + 10 : ENDX(a) * z + 4), x2 = Xs(b.x) - 5, yy = Ys(0);
          if (x2 > 0 && x1 < 1000 && x2 - x1 > 10) { back += arrow(x1, yy, x2, yy); tops += small((x1 + x2) / 2, yy - 7, l, 10.5, "#5b6577", mid); }
          const p = cl(q - (j - 1), 0, 1), cur = i === j && t < 1 && q > 0, L = p >= 1 ? b.hw * b.hw : p > 0 ? (r => r.r * b.hw + r.c)(lat(b.hw, p)) : 0;
          const body = vbox(b, b.x, 0, L, cur); back += p > 0 ? body : `<g opacity=".38">${body}</g>`; tops += `<g opacity="${p > 0 ? 1 : .5}">${shapeLab(b, cur)}</g>`;
          if (cur) front += scan(a, b, j === 1 ? 3 : 1, j === 1 ? 2 : 1, t); });
        back = vbox(tI, tI.x, 0, 0, false) + back; tops += shapeLab(tI, false);
        BLK.forEach(m => { const r = block(m, q, i, t); back += r.back; front += r.front; tops += r.top; });
        front += headDraw(q, i, t);
        const wsum = OPS.slice(0, Math.floor(q + 1e-9) + 1).reduce((s, o) => s + o.prm, 0) + (i > 0 && t < 1 ? OPS[i].prm * t : 0);
        return gop(e0, `<g clip-path="url(#mb-lane)">${back}${front}${tops}<rect x="${VX0}" y="${LT}" width="${VW}" height="14" fill="url(#mb-fade)"/></g>`
          + `<rect x="${VX0}" y="96" width="${VW}" height="340" rx="10" fill="none" stroke="#e3e7ef"/>` + kcard(ci) + bpanel(ci, q) + status(ci)
          + mono(944, 66, fmtW(Math.round(wsum)), 14, INK, end + ";font-weight:700") + small(944 - 8 - 7.6 * fmtW(Math.round(wsum)).length, 66, "parameters so far", 12, MUTED, end)
          + small(944, 83, "of " + fmtW(TOTAL) + " in all", 11.5, MUTED, end) + mini(q)); };

      const NAME = v => OPS[cl(Math.ceil(v - 1e-9), 0, N)].name;
      let uq = 0, user = false, prev = -2, sl = null;
      shell(root, "mb1", K.card("mb1", 30, 66, 940, 380) + `<defs><clipPath id="mb-lane"><rect x="${VX0}" y="${LT}" width="${VW}" height="${436 - LT}" rx="10"/></clipPath>`
        + `<linearGradient id="mb-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>`
        + ["r", "g", "b"].map((c, k) => `<filter id="mb-ch-${c}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${[0, 1, 2].map(j => [0, 1, 2, 3, 4].map(mm => +(j === k && mm === k)).join(" ")).join(" ")} 0 0 0 1 0"/></filter>`).join("")
        + `</defs>` + head(54, 98, "MobileNetV2, inverted residuals") + slider("mb1-q", 386, 70, 330, "Layer", 52, "t") + `<g class="h-p"></g>`, []);
      const BC = [9, 10, 11, 12, 13, 15];
      const api = K.player({root, step: 1, code: [[19], [19, 2, 3, ...BC], [17, ...BC], [17, ...BC], [17, ...BC], [18, ...BC], [18, ...BC], [23, 24]],
        dur: DUR,
        rest: "Seventeen inverted residual blocks: expand, depth-wise, project, and a skip between the thin ends.",
        say: ["The input: a 224 × 224 RGB image, three channels.",
              "Stem: a 3 × 3 conv with stride 2 to 32 × 112 × 112; block 1.1 has no expansion: depth-wise, then project to 16.",
              "Stage 2: expand 16 to 96, depth-wise with stride 2, project to 24; the second block adds its skip.",
              "Stage 3: 28 × 28 and 32 channels; blocks 2 and 3 add their input back.",
              "Stage 4: 14 × 14 and 64 channels; expanded to 384 (192 in the first block).",
              "Stage 5: 96 channels at 14 × 14, expanded to 576 (384 in the first block).",
              "Stages 6 and 7: 7 × 7, expanded to 960 (576 in the first block), projected to 160 and then 320.",
              "A 1 × 1 conv to 1,280 channels, average each, dropout, a dense layer to 1,000 scores, softmax."],
        onReset: () => { uq = 0; user = false; prev = -2; if (sl) sl.set(0, true); },
        paint(a) { const mv = a.rest ? -1 : a.ph; if (mv !== prev) { prev = mv; user = false; }
          const q = user ? uq : mv < 0 ? 0 : qOf(mv, a.p(mv));
          if (!user && sl) sl.set(Math.round(q * 50) / 50, true);
          root.querySelector(".h-p").innerHTML = fig(q, user || mv !== 0 ? 1 : ease(seg(a.p(0), .02, .5))); }});
      sl = wireSlider(root, "mb1-q", {min: 0, max: N, value: 0, step: .02, fmt: NAME, onInput: v => { uq = v; user = true; api.paint(); }});
      root.addEventListener("click", ev => { const mm = ev.target.closest && ev.target.closest(".mb-mm"); if (!mm) return; ev.stopPropagation();
        uq = Math.max(0, +mm.dataset.q); user = true; if (sl) sl.set(uq, true); api.paint(); });
      api.paint();
    })();
    
}
