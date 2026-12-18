import {getKits} from "./kit.js";
import FM from "./network-image.js";
export function initialize(slide) {
/* CN:D DenseNet-121 end to end. A 7 x 7 stem and a max-pool, then four dense blocks of 6, 12, 24 and 16 layers with a transition between
       them. Inside a block the feature volume is a stack that grows: every layer reads the whole stack (a 1 x 1 bottleneck to 128 channels), makes
       32 new channels with a 3 x 3, and appends them to the back of the stack as its own coloured segment, so every later layer sees every earlier
       one. The first two layers of each block run step by step, the rest fast-forward, still appending segment by segment. A transition halves the
       channels with a 1 x 1 and the grid with a 2 x 2 average pool. A panel draws the block's dense connectivity. Drawn to scale (one unit per
       cell, one per 16 channels); the view fits each block and each transition. */
    (() => {
      const P = getKits(slide).P, C = getKits(slide).C;
      if (!P || !C) return;
      const {K, TONE, ease, f1, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, slider, wireSlider, gop} = P;
      const {COL, DX, DY} = C, B = TONE.b, G2 = "#23863f", KT = "#3fb65c", OR = "#c2410c", ORL = "#fdba74", LN = "#4b5a70", EMPTY = "#fbf8f0";
      const root = host("cn-densenet", "dn1");
      if (!root) return;
      const cl = (v, a, b) => Math.max(a, Math.min(b, v)), cm = v => v.toLocaleString("en-US");
      const BLUE = COL.inp, BNC = "#d9e8d0", SEG0 = "#c9d6ea", LC = ["#f5bf8c", "#a7c3ef", "#9fd3b5", "#d3b5ea", "#f4a9c8", "#f3dd8a"], LCD = ["#c46a12", "#3f6fb8", "#2f8a57", "#8350a8", "#be185d", "#a16207"];
      const IMG = FM && FM.imgs && FM.imgs.cat ? FM.imgs.cat.src : "";

      /* ---- geometry, to scale: one unit per cell of height or width, one unit per 16 channels of depth ---- */
      const CS = 1 / 16, VX0 = 44, VW = 912, SX = 500, SY = 330, LT = 204, KG = 32;
      const VS = [], mk = (c, hw, x, y, col, role) => { const d = Math.max(.3, c * CS), v = {c, hw, x, y: y || 0, f: hw, d, w: hw + DX * d, col: col || BLUE, role: role || "", op: 0}; VS.push(v); return v; };
      const ENDX = v => v.f + Math.min(DX * v.d, .7 * v.f);
      const OX = DX * 30, OY = DY * 30;
      const box = vs => ({x0: Math.min(...vs.map(v => v.x)), x1: Math.max(...vs.map(v => v.x + v.w)), y0: Math.min(...vs.map(v => v.y - v.f / 2 + DY * v.d - (v.role === "in" ? 30 : 0))), y1: Math.max(...vs.map(v => v.y + v.f / 2))});
      const fit = (vs, zc) => { const b = box(vs); return {x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, z: Math.min(820 / (b.x1 - b.x0), 180 / (b.y1 - b.y0), zc || 6)}; };

      const OPS = [], BLK = [];
      const tI = mk(3, 224, 0, 0, BLUE, "in"), tC = mk(64, 112, 224 + 40 / .6 + 80);
      OPS.push({k: "in", name: "input", wt: 1, prm: 0});
      OPS.push({k: "conv", name: "conv 7x7", src: tI, dst: tC, n: 7, st: 2, wt: 1.4, prm: 9408 + 128}); tC.op = 1;
      let x = tC.x + tC.w + 70, c0 = 64, prevV = tC;
      [6, 12, 24, 16].forEach((L, b) => {
        const hw = 56 >> b, cmax = c0 + KG * L, g = 1.1 * hw + 22, row = -(1.3 * hw + 16);
        // the stack: its own volume, whose channels grow layer by layer (its first part is the max-pool or transition output)
        const S = mk(cmax, hw, x, 0, SEG0, "stack"); S.c0 = c0; S.L = L; S.cmax = cmax; S.b = b + 1; S.w += 1.6 * hw;
        const Bn = mk(128, hw, x + hw + DX * cmax * CS + g + 1.6 * hw, row, BNC), Nv = mk(KG, hw, 0, row, LC[0]); Nv.x = Bn.x + Bn.w + g;
        const m = {b: b + 1, L, hw, c0, cmax, S, Bn, N: Nv, g, row};
        m.cam = fit([S, Bn, Nv], 64 / hw);
        if (b === 0) { OPS.push({k: "pool", name: "maxpool", src: tC, dst: S, n: 3, st: 2, wt: 1.1, prm: 0, cam: fit([tC, Object.assign({}, S, {d: c0 * CS, w: hw + DX * c0 * CS})], 64 / 112), poolS: true}); S.op = OPS.length - 1; OPS[0].cam = OPS[1].cam = fit([tI, tC], .62); }
        m.i0 = OPS.length;
        for (let l = 1; l <= 2; l++) { const cin = c0 + KG * (l - 1);
          OPS.push({k: "conv", name: `b${b + 1} L${l} 1x1`, blk: m, part: "bn", l, src: S, dst: Bn, n: 1, st: 1, wt: 1.2, prm: 2 * cin + cin * 128 + 256, cin, cam: m.cam});
          OPS.push({k: "conv", name: `b${b + 1} L${l} 3x3`, blk: m, part: "gr", l, src: Bn, dst: Nv, n: 3, st: 1, wt: 1.2, prm: 9 * 128 * KG, cin, cam: m.cam});
          OPS.push({k: "cat", name: `b${b + 1} L${l} concat`, blk: m, l, wt: 1.4, prm: 0, cin, cam: m.cam}); }
        let pr = 0; for (let l = 3; l <= L; l++) { const cin = c0 + KG * (l - 1); pr += 2 * cin + cin * 128 + 256 + 9 * 128 * KG; }
        OPS.push({k: "ff", name: `b${b + 1} L3-${L}`, blk: m, wt: [2.6, 4, 6, 4.6][b], prm: pr, cam: m.cam});
        m.i1 = OPS.length - 1;
        S.m = m;
        if (b < 3) { const T = mk(cmax / 2, hw, Nv.x + Nv.w + g, 0, SEG0), Pv = {x: T.x + T.w + .9 * hw + 20};
          OPS.push({k: "conv", name: `t${b + 1} 1x1`, blk: null, tr: b + 1, src: S, dst: T, n: 1, st: 1, wt: 1.2, prm: 2 * cmax + cmax * cmax / 2, cin: cmax, cam: fit([S, T], 64 / hw)}); T.op = OPS.length - 1;
          m.T = T; m.Px = Pv.x; x = Pv.x; c0 = cmax / 2; }
        BLK.push(m); });
      // the 2 x 2 average pool of each transition writes the first part of the next stack
      BLK.forEach((m, b) => { if (!m.T) return; const nS = BLK[b + 1].S, part = Object.assign({}, nS, {c: nS.c0, d: nS.c0 * CS, w: nS.hw + DX * nS.c0 * CS});
        const j = OPS.findIndex(o => o.dst === m.T) + 1;
        OPS.splice(j, 0, {k: "pool", name: `t${b + 1} avg`, tr: b + 1, src: m.T, dst: nS, n: 2, st: 2, wt: 1.1, prm: 0, cam: fit([m.T, part], 64 / m.hw), avg: true}); });
      // indices after the splice
      OPS.forEach((o, j) => { if (o.k === "pool" && o.dst && o.dst.role === "stack") o.dst.op = j; if (o.k === "conv" && o.tr) o.dst.op = j; });
      BLK.forEach(m => { m.i0 = OPS.findIndex(o => o.blk === m); m.i1 = OPS.length - 1 - [...OPS].reverse().findIndex(o => o.blk === m); });
      const yL = BLK[3].S, zH = Math.min(3.4, BLK[3].cam.z * .9), VH = 130 / 1024 / zH, yH = -40 / zH;
      const tA = {n: 1024, x: BLK[3].N.x + BLK[3].N.w + 50 / zH, w: 12 / zH}, tF = {n: 1000, x: 0, w: 12 / zH}, tSm = {x: 0};
      tA.h = tA.n * VH; tF.h = tF.n * VH; tF.x = tA.x + tA.w + 78 / zH; tSm.x = tF.x + tF.w + 72 / zH;
      const camH = {x: (yL.x + tSm.x + 170 / zH) / 2, y: -30 / zH, z: zH};
      OPS.push({k: "gap", name: "avgpool", wt: 1.4, prm: 2048, cam: camH}); tA.op = OPS.length - 1;
      OPS.push({k: "fc", name: "fc", wt: 1.3, prm: 1025000, cam: camH}); tF.op = OPS.length - 1;
      OPS.push({k: "soft", name: "softmax", wt: 1.2, prm: 0, cam: camH}); tSm.op = OPS.length - 1;
      const N = OPS.length - 1, TOTAL = OPS.reduce((s, o) => s + o.prm, 0), ENDW = tSm.x + 200 / zH;

      /* ---- the stack at time q: the channels done so far, as segments ---- */
      const layersDone = (m, q) => { if (q < m.i0 - 1e-9) return 0; let n = 0;
        for (let j = m.i0; j <= m.i1; j++) { const o = OPS[j], p = cl(q - (j - 1), 0, 1);
          if (o.k === "cat" && p >= .85) n = o.l;
          if (o.k === "ff" && p > 0) n = 2 + Math.floor(cl(p, 0, 1) * (m.L - 2) + 1e-9); }
        return Math.min(m.L, n); };
      const stackSegs = (m, n) => [{d: m.c0 * CS, col: SEG0}, ...Array.from({length: n}, (_, l) => ({d: KG * CS, col: LC[l % 6]}))];

      /* the stack is drawn as pages: every segment at its true thickness, a small gap between them so each layer's 32 channels show */
      const UL = Math.hypot(DX, DY), UV = [DX / UL, DY / UL];
      const stackGeo = (m, nd) => { const z = cam.z, f = m.S.f * z, segs = stackSegs(m, nd), gp = segs.length > 1 ? Math.min(cl(f * .08, 2.5, 6), 120 / segs.length) : 0;
        let ox = 0, oy = 0; const offs = segs.map(g => { const o = [ox, oy]; ox += DX * g.d * z + gp * UV[0]; oy += DY * g.d * z + gp * UV[1]; return o; });
        return {segs, offs, gp, end: [ox - gp * UV[0], oy - gp * UV[1]], next: [ox, oy]}; };

      /* ---- the player's moves ---- */
      const after = b => BLK[b].T ? OPS.findIndex(o => o.k === "pool" && o.tr === b + 1) : BLK[b].i1;
      const MV = [[0, 0], [0, 2], [2, after(0)], [after(0), after(1)], [after(1), after(2)], [after(2), BLK[3].i1], [BLK[3].i1, N]];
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

      /* a volume whose depth is a list of coloured segments; Pn of hw * hw positions filled */
      const vbox = (v, x, y, Pn, cur, alpha = 1, segs = [{d: v.d, col: v.col}]) => { const z = cam.z, sx = Xs(x), f = v.f * z, sy = Ys(y) - f / 2, sw = cur ? 1.5 : .9, D = segs.reduce((s, g) => s + g.d, 0), dx = DX * D * z, dy = DY * D * z;
        if (sx > 1010 || sx + f + Math.max(dx, 2 * OX) < 30) return "";
        let o = "";
        if (v.role === "in") {
          [["b", "#2563eb"], ["g", "#16a34a"], ["r", "#dc2626"]].forEach(([ch, cc], k) => { const ox = sx + OX * (2 - k), oy = sy + OY * (2 - k);
            o += (IMG ? `<image href="${IMG}" x="${f1(ox)}" y="${f1(oy)}" width="${f1(f)}" height="${f1(f)}" preserveAspectRatio="none" filter="url(#dn-ch-${ch})"/>` : R(ox, oy, f, f, cc))
              + R(ox, oy, f, f, "none", ` stroke="${cc}" stroke-width="1.3"`) + small(ox + f + 4, oy + f - 1, ch.toUpperCase(), 11, cc, "font-weight:700"); });
          return o; }
        const H = v.hw, M = H * H, n = cl(Pn, 0, M), rows = Math.floor(n / H), part = (n % H) / H, cz = f / H, tf = Math.min(1, n / H);
        o += `<path d="M${f1(sx)} ${f1(sy)}l${f1(dx)} ${f1(dy)}h${f1(f)}v${f1(f)}l${f1(-dx)} ${f1(-dy)}Z" fill="${EMPTY}"/>` + R(sx, sy, f, f, EMPTY);
        let off = 0;
        segs.forEach(g => { const ax = sx + DX * off * z, ay = sy + DY * off * z, gx = DX * g.d * z, gy = DY * g.d * z;
          if (tf > 0) o += `<path d="M${f1(ax)} ${f1(ay)}l${f1(gx)} ${f1(gy)}h${f1(f * tf)}l${f1(-gx)} ${f1(-gy)}Z" fill="${shade(g.col, .1)}"/>`;
          if (rows) o += `<path d="M${f1(ax + f)} ${f1(ay)}l${f1(gx)} ${f1(gy)}v${f1(cz * rows)}l${f1(-gx)} ${f1(-gy)}Z" fill="${shade(g.col, .28)}"/>`;
          off += g.d; });
        if (n > 0) { const c0c = segs[0].col; if (rows) o += R(sx, sy, f, cz * rows, c0c); if (part > 0 && rows < H) o += R(sx, sy + cz * rows, f * part, cz, c0c); }
        if (segs.length > 1 && n >= M && segs.length * 1.2 < f) { off = 0; let ln = ""; segs.slice(0, -1).forEach(g => { off += g.d; ln += `M${f1(sx + DX * off * z)} ${f1(sy + DY * off * z)}h${f1(f)}v${f1(f)}`; });
          o += `<path d="${ln}" fill="none" stroke="#ffffffaa" stroke-width=".8"/>`; }
        o += `<path d="M${f1(sx)} ${f1(sy)}l${f1(dx)} ${f1(dy)}h${f1(f)}l${f1(-dx)} ${f1(-dy)}ZM${f1(sx + f + dx)} ${f1(sy + dy)}v${f1(f)}l${f1(-dx)} ${f1(-dy)}" fill="none" stroke="${LN}" stroke-width="${sw}" stroke-linejoin="round"/>`
          + R(sx, sy, f, f, "none", ` stroke="${LN}" stroke-width="${sw}"`);
        return alpha < 1 ? `<g opacity="${f1(alpha)}">${o}</g>` : o; };

      const drawStack = (m, nd, Pn, cur) => { const z = cam.z, S = m.S, sx = Xs(S.x), f = S.f * z, sy = Ys(0) - f / 2, G = stackGeo(m, nd), H = S.hw, M = H * H, n = cl(Pn, 0, M), rows = Math.floor(n / H), part = (n % H) / H, cz = f / H;
        if (sx > 1010 || sx + f + G.end[0] < 30) return "";
        let o = "";
        for (let k = G.segs.length - 1; k >= 0; k--) { const g = G.segs[k], x = sx + G.offs[k][0], y = sy + G.offs[k][1], tx = DX * g.d * z, ty = DY * g.d * z, full = k > 0 || n >= M;
          o += `<path d="M${f1(x)} ${f1(y)}l${f1(tx)} ${f1(ty)}h${f1(f)}l${f1(-tx)} ${f1(-ty)}ZM${f1(x + f)} ${f1(y)}l${f1(tx)} ${f1(ty)}v${f1(f)}l${f1(-tx)} ${f1(-ty)}Z" fill="${full ? shade(g.col, .2) : EMPTY}" stroke="${LN}" stroke-width=".6"/>`;
          if (full) o += R(x, y, f, f, g.col, ` stroke="${LN}" stroke-width="${k === 0 && cur ? 1.5 : .8}"`);
          else o += R(x, y, f, f, EMPTY) + (rows ? R(x, y, f, cz * rows, g.col) : "") + (part > 0 && rows < H ? R(x, y + cz * rows, f * part, cz, g.col) : "") + R(x, y, f, f, "none", ` stroke="${LN}" stroke-width="${cur ? 1.5 : .8}"`); }
        return o; };
      const lat = (H, t) => { const G = Math.min(H, 3), n = G * G, j = cl(Math.floor(t * n), 0, n - 1); return {r: Math.round(Math.floor(j / G) * (H - 1) / (G - 1)), c: Math.round((j % G) * (H - 1) / (G - 1))}; };
      /* a kernel box through `deep` units of channels (a pool window on one channel when deep is 0), and the output cell */
      const scan = (s, d, n, st, t, deep, pool, dv) => { const z = cam.z, sx = Xs(s.x), sf = s.f * z, sy = Ys(s.y) - sf / 2, sc = sf / s.hw, ox = Xs(d.x), ef = d.f * z, oy = Ys(d.y) - ef / 2, H = d.hw, ec = ef / H;
        const {r, c} = lat(H, t), col = pool ? OR : G2, fil = pool ? ORL : KT, kz = Math.max(n * sc, Math.min(12, sf * .28));
        const kx = sx + cl((c * st + .5) * sc - kz / 2, 0, sf - kz), ky = sy + cl((r * st + .5) * sc - kz / 2, 0, sf - kz);
        const os = Math.max(ec, Math.min(7, ef * .16)), qx = ox + cl((c + .5) * ec - os / 2, 0, ef - os), qy = oy + cl((r + .5) * ec - os / 2, 0, ef - os);
        const dx = dv ? dv[0] : s.role === "in" ? 2 * OX : DX * deep * z, dy = dv ? dv[1] : s.role === "in" ? 2 * OY : DY * deep * z;
        return `<path d="M${f1(kx)} ${f1(ky)}l${f1(dx)} ${f1(dy)}h${f1(kz)}l${f1(-dx)} ${f1(-dy)}Z" fill="${fil}" fill-opacity=".5" stroke="${col}" stroke-width="1.3"/>`
          + `<path d="M${f1(kx + kz)} ${f1(ky)}l${f1(dx)} ${f1(dy)}v${f1(kz)}l${f1(-dx)} ${f1(-dy)}Z" fill="${fil}" fill-opacity=".35" stroke="${col}" stroke-width="1.3"/>`
          + R(kx, ky, kz, kz, fil, ` fill-opacity=".65" stroke="${col}" stroke-width="1.7"`)
          + `<path d="M${f1(kx + kz)} ${f1(ky + kz / 2)}C${f1(kx + kz + 34)} ${f1(ky + kz / 2 - 24)} ${f1(qx - 26)} ${f1(qy - 22)} ${f1(qx + os / 2)} ${f1(qy + os / 2)}" fill="none" stroke="${col}" stroke-width="1.3" stroke-dasharray="4 3"/>`
          + R(qx, qy, os, os, col); };

      /* labels (literal strings, so MathJax caches them) */
      const SHAPE = {"3x224": "$3 \\times 224 \\times 224$", "32x7": "$32 \\times 7 \\times 7$", "32x14": "$32 \\times 14 \\times 14$", "32x28": "$32 \\times 28 \\times 28$", "32x56": "$32 \\times 56 \\times 56$", "64x56": "$64 \\times 56 \\times 56$", "64x112": "$64 \\times 112 \\times 112$", "96x56": "$96 \\times 56 \\times 56$", "128x7": "$128 \\times 7 \\times 7$", "128x14": "$128 \\times 14 \\times 14$", "128x28": "$128 \\times 28 \\times 28$", "128x56": "$128 \\times 56 \\times 56$", "160x28": "$160 \\times 28 \\times 28$", "160x56": "$160 \\times 56 \\times 56$", "192x28": "$192 \\times 28 \\times 28$", "192x56": "$192 \\times 56 \\times 56$", "224x28": "$224 \\times 28 \\times 28$", "224x56": "$224 \\times 56 \\times 56$", "256x14": "$256 \\times 14 \\times 14$", "256x28": "$256 \\times 28 \\times 28$", "256x56": "$256 \\times 56 \\times 56$", "288x14": "$288 \\times 14 \\times 14$", "288x28": "$288 \\times 28 \\times 28$", "320x14": "$320 \\times 14 \\times 14$", "320x28": "$320 \\times 28 \\times 28$", "352x14": "$352 \\times 14 \\times 14$", "352x28": "$352 \\times 28 \\times 28$", "384x14": "$384 \\times 14 \\times 14$", "384x28": "$384 \\times 28 \\times 28$", "416x14": "$416 \\times 14 \\times 14$", "416x28": "$416 \\times 28 \\times 28$", "448x14": "$448 \\times 14 \\times 14$", "448x28": "$448 \\times 28 \\times 28$", "480x14": "$480 \\times 14 \\times 14$", "480x28": "$480 \\times 28 \\times 28$", "512x7": "$512 \\times 7 \\times 7$", "512x14": "$512 \\times 14 \\times 14$", "512x28": "$512 \\times 28 \\times 28$", "544x7": "$544 \\times 7 \\times 7$", "544x14": "$544 \\times 14 \\times 14$", "576x7": "$576 \\times 7 \\times 7$", "576x14": "$576 \\times 14 \\times 14$", "608x7": "$608 \\times 7 \\times 7$", "608x14": "$608 \\times 14 \\times 14$", "640x7": "$640 \\times 7 \\times 7$", "640x14": "$640 \\times 14 \\times 14$", "672x7": "$672 \\times 7 \\times 7$", "672x14": "$672 \\times 14 \\times 14$", "704x7": "$704 \\times 7 \\times 7$", "704x14": "$704 \\times 14 \\times 14$", "736x7": "$736 \\times 7 \\times 7$", "736x14": "$736 \\times 14 \\times 14$", "768x7": "$768 \\times 7 \\times 7$", "768x14": "$768 \\times 14 \\times 14$", "800x7": "$800 \\times 7 \\times 7$", "800x14": "$800 \\times 14 \\times 14$", "832x7": "$832 \\times 7 \\times 7$", "832x14": "$832 \\times 14 \\times 14$", "864x7": "$864 \\times 7 \\times 7$", "864x14": "$864 \\times 14 \\times 14$", "896x7": "$896 \\times 7 \\times 7$", "896x14": "$896 \\times 14 \\times 14$", "928x7": "$928 \\times 7 \\times 7$", "928x14": "$928 \\times 14 \\times 14$", "960x7": "$960 \\times 7 \\times 7$", "960x14": "$960 \\times 14 \\times 14$", "992x7": "$992 \\times 7 \\times 7$", "992x14": "$992 \\times 14 \\times 14$", "1024x7": "$1{,}024 \\times 7 \\times 7$", "1024x14": "$1{,}024 \\times 14 \\times 14$"};
      const KD1 = {64: "$1 \\times 1 \\times 64$", 96: "$1 \\times 1 \\times 96$", 128: "$1 \\times 1 \\times 128$", 160: "$1 \\times 1 \\times 160$", 256: "$1 \\times 1 \\times 256$", 288: "$1 \\times 1 \\times 288$", 512: "$1 \\times 1 \\times 512$", 544: "$1 \\times 1 \\times 544$", 1024: "$1 \\times 1 \\times 1{,}024$"};
      const arrow = (x1, y1, x2, y2, c = "#9aa3b5") => { const a = Math.atan2(y2 - y1, x2 - x1), hx = x2 - 7 * Math.cos(a), hy = y2 - 7 * Math.sin(a);
        return `<path d="M${f1(x1)} ${f1(y1)}L${f1(hx)} ${f1(hy)}" stroke="${c}" stroke-width="1.3"/><path d="M${f1(x2)} ${f1(y2)}L${f1(hx - 3.6 * Math.sin(a))} ${f1(hy + 3.6 * Math.cos(a))}L${f1(hx + 3.6 * Math.sin(a))} ${f1(hy - 3.6 * Math.cos(a))}Z" fill="${c}"/>`; };
      const shapeLab = (v, c, cur) => { const cx = Xs(v.x + v.f / 2); if (cx < 20 || cx > 980) return "";
        return small(cx, Ys(v.y) + v.f * cam.z / 2 + 15, SHAPE[c + "x" + v.hw], 11, cur ? B[2] : MUTED, mid + (cur ? ";font-weight:650" : "")); };
      const volP = (v, q) => { const p = cl(q - (v.op - 1), 0, 1); if (p >= 1) return v.hw * v.hw; if (p <= 0) return 0; const L = lat(v.hw, p); return L.r * v.hw + L.c; };

      /* ---- one dense block ---- */
      const block = (m, q, i, t) => { const z = cam.z, y0 = Ys(0), yr = Ys(m.row), S = m.S;
        if (Xs(S.x) > 1010 || Xs(m.N.x + m.N.w) < 30) return {back: "", front: "", top: ""};
        const o0 = OPS[i], inside = o0 && o0.blk === m && q > 0 && t < 1, nd = layersDone(m, q), G = stackGeo(m, nd), cNow = m.c0 + KG * nd;
        let back = "", front = "", top = "";
        const pS = cl(q - (S.op - 1), 0, 1), sCur = inside || (o0 && o0.dst === S && t < 1 && q > 0);
        const sP = pS >= 1 ? S.hw * S.hw : pS > 0 ? (L => L.r * S.hw + L.c)(lat(S.hw, pS)) : 0;
        back += pS > 0 ? drawStack(m, nd, sP, sCur) : `<g opacity=".38">${drawStack(m, nd, 0, false)}</g>`;
        top += `<g opacity="${pS > 0 ? 1 : .5}">${shapeLab(S, cNow, sCur)}</g>`;
        // the stack feeds the bottleneck (up), the bottleneck the 3 x 3, and the new slab comes back to the end of the stack
        const xB = Xs(m.Bn.x) - 5, xBe = Xs(m.Bn.x) + ENDX(m.Bn) * z + 4, xN = Xs(m.N.x) - 5;
        back += `<path d="M${f1(Xs(S.x) + S.f * z / 2)} ${f1(y0 - S.f * z / 2 - 3)}V${f1(yr)}H${f1(xB - 8)}" fill="none" stroke="#9aa3b5" stroke-width="1.3"/>` + arrow(xB - 9, yr, xB, yr) + arrow(xBe, yr, xN, yr);
        if (inside) top += small((xBe + xN) / 2, yr - 7, "$3 \\times 3$", 10, "#5b6577", mid) + small((Xs(S.x) + S.f * z / 2 + xB) / 2, yr - 7, "$1 \\times 1$", 10, "#5b6577", mid);
        const nE = Xs(m.N.x) + ENDX(m.N) * z + 4, back0 = Xs(S.x) + G.next[0] + S.f * z / 2, topB = Ys(0) - S.f * z / 2 + G.next[1], cc = inside && o0.k !== "conv" ? LCD[Math.max(0, nd) % 6] : "#c3c9d6";
        back += `<path d="M${f1(nE)} ${f1(yr)}h12V${f1(yr - m.N.f * z / 2 - 14)}H${f1(back0)}V${f1(topB - 12)}" fill="none" stroke="${cc}" stroke-width="1.2" stroke-dasharray="5 3"/>` + arrow(back0, topB - 13, back0, topB - 4, cc);
        if (inside) top += small(back0 + 6, yr - m.N.f * z / 2 - 20, "concat: append to the stack", 10, "#5b6577");
        // the working volumes
        const lNow = inside ? (o0.l || Math.min(m.L, nd + 1)) : 0, nc = LC[(Math.max(1, lNow) - 1) % 6];
        const wk = (v, col) => { let p = q >= m.i1 - 1e-9 ? 1 : 0; if (inside) { if (o0.k === "conv" && o0.dst === v) { const L = lat(v.hw, t); p = (L.r * v.hw + L.c) / (v.hw * v.hw); } else if (o0.k === "conv" && o0.part === "gr" && v === m.Bn) p = 1; else if (o0.k === "cat" || o0.k === "ff") p = 1; }
          const cur = inside && o0.dst === v && t < 1, body = vbox(v, v.x, v.y, Math.floor(p * v.hw * v.hw), cur, 1, [{d: v.d, col}]);
          if (inside) top += shapeLab(v, v.c, cur);
          return inside || q >= m.i0 ? body : `<g opacity=".38">${body}</g>`; };
        back += wk(m.Bn, BNC) + wk(m.N, nc);
        if (inside) {
          if (o0.k === "conv") front += o0.part === "bn" ? scan(S, m.Bn, 1, 1, t, 0, false, G.end) : scan(m.Bn, m.N, 3, 1, t, m.Bn.d, false);
          const fly = u => { const a = ease(u); return vbox(m.N, lerp(m.N.x, S.x + G.next[0] / z, a), lerp(m.row, G.next[1] / z, a), 1e9, false, .8, [{d: m.N.d, col: nc}]); };
          if (o0.k === "cat" && t < .85) front += fly(t / .85);
          if (o0.k === "ff") { const span = 1 / (m.L - 2), u = (t % span) / span; front += fly(Math.min(1, u * 1.25)); } }
        return {back, front, top}; };

      /* ---- the head ---- */
      const PRB = [.6, .13, .07, .05, .03];
      const headDraw = (q, i, t) => { const z = cam.z, pa = cl(q - (tA.op - 1), 0, 1), pf = cl(q - (tF.op - 1), 0, 1), ps = cl(q - (tSm.op - 1), 0, 1);
        if (Xs(tA.x) > 1010) return "";
        const ax = Xs(tA.x), aw = Math.max(8, tA.w * z), ah = tA.h * z, fx = Xs(tF.x), fw = Math.max(8, tF.w * z), fh = tF.h * z, yc = Ys(yH), D = yL.cmax * CS;
        let o = `<g opacity="${pa > 0 ? 1 : .38}">${R(ax, yc - ah / 2, aw, ah, EMPTY, ` rx="2"`)}${R(ax, yc - ah / 2, aw, ah * pa, mix("#ffffff", "#2f6f8f", .7), ` rx="2"`)}${R(ax, yc - ah / 2, aw, ah, "none", ` rx="2" stroke="${i === tA.op && t < 1 ? INK : "#b8c2d6"}" stroke-width="1.2"`)}`
          + small(ax + aw / 2, yc + ah / 2 + 16, "BN, ReLU, avg pool", 11, MUTED, mid) + small(ax + aw / 2, yc + ah / 2 + 31, "1,024", 11, MUTED, mid) + `</g>`
          + `<g opacity="${pf > 0 ? 1 : .38}">${R(fx, yc - fh / 2, fw, fh, EMPTY, ` rx="2"`)}${R(fx, yc - fh / 2, fw, fh * pf, mix("#ffffff", "#7c3aed", .7), ` rx="2"`)}${R(fx, yc - fh / 2, fw, fh, "none", ` rx="2" stroke="${i === tF.op && t < 1 ? INK : "#b8c2d6"}" stroke-width="1.2"`)}`
          + small(fx + fw / 2, yc + fh / 2 + 16, "fc", 11, MUTED, mid) + small(fx + fw / 2, yc + fh / 2 + 31, "1,000", 11, MUTED, mid) + `</g>`;
        o += arrow(Xs(yL.x) + yL.f * z + Math.min(stackGeo(BLK[3], 16).end[0], .7 * yL.f * z) + 5, Ys(0), ax - 4, Math.min(Ys(0), yc + ah / 2 - 4)) + arrow(ax + aw + 4, yc, fx - 5, yc) + arrow(fx + fw + 4, yc, Xs(tSm.x) - 4, yc);
        if (i === tA.op && t < 1) { const Gl = stackGeo(BLK[3], 16), f = yL.f * z, sx = Xs(yL.x) + Gl.end[0] * t, sy = Ys(0) - f / 2 + Gl.end[1] * t;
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
      const kcard = (i, q) => { const o0 = OPS[i], m = o0.blk, x = 54, y = 104, w = 300, h = 92;
        let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#ffffff" stroke="#d9deea"/>`;
        const txt = (tx, cap, math, l2, l3) => small(tx, y + 22, cap, 11, MUTED) + small(tx, y + 43, math, 13, INK, "font-weight:700") + small(tx, y + 63, l2, 11.5, "#3c4558") + small(tx, y + 82, l3, 11.5, MUTED);
        const k = (n, Cn) => slab(x + 30, y + 46 - n * (n >= 5 ? 6 : 9) / 2, n, Cn, mix(KT, "#ffffff", .3), mix(KT, "#1d2130", .15), KT, G2, n >= 5 ? 6 : 9);
        const win = n => slab(x + 38, y + 46 - n * 9 / 2, n, 1, mix(ORL, "#ffffff", .2), mix(ORL, "#7c2d12", .18), ORL, OR, 9);
        if (o0.k === "in" || o0.name === "conv 7x7") return o + k(7, 3) + txt(x + 116, "kernel", "$7 \\times 7 \\times 3$", "64 kernels, stride 2, pad 3", "9,408 weights");
        if (o0.k === "pool" && !o0.avg) return o + win(3) + txt(x + 116, "window, on one channel", "$3 \\times 3$", "max, stride 2, pad 1", "the first 64 channels of the stack");
        if (o0.part === "bn") return o + k(1, o0.cin) + txt(x + 116, `layer ${o0.l}: bottleneck`, KD1[o0.cin], `reads all ${o0.cin} channels so far`, `128 kernels, ${cm(o0.cin * 128)} weights`);
        if (o0.part === "gr") return o + k(3, 128) + txt(x + 116, `layer ${o0.l}: growth`, "$3 \\times 3 \\times 128$", "32 new channels (k = 32)", "36,864 weights");
        if (o0.k === "cat") return o + txt(x + 16, "concatenate: nothing is overwritten", SHAPE[(o0.cin + KG) + "x" + m.hw], `${o0.cin} + 32 channels: the stack only grows`, "every later layer reads these 32 too");
        if (o0.k === "ff") { const nd = layersDone(m, q); return o + txt(x + 16, `fast-forward: layers 3 to ${m.L}, the same two convs`, SHAPE[(m.c0 + KG * nd) + "x" + m.hw], `layer ${Math.min(m.L, nd + 1)} of ${m.L}: + 32 channels each`, `${m.c0} + ${m.L} × 32 = ${m.cmax} at the end`); }
        if (o0.k === "conv" && o0.tr) return o + k(1, o0.cin) + txt(x + 116, "transition: compress", KD1[o0.cin], `${o0.cin / 2} kernels: half the channels`, `${cm(o0.cin * o0.cin / 2)} weights`);
        if (o0.avg) return o + win(2) + txt(x + 116, "window, on one channel", "$2 \\times 2$", "average, stride 2", "halves height and width");
        if (o0.k === "gap") return o + txt(x + 16, "BN, ReLU, global average pool", "$1{,}024 \\times 7 \\times 7 \\to 1{,}024$", "each channel: the mean of its 49 cells", "no weights in the pool");
        if (o0.k === "fc") { const mw = 92, mh = 92 * 1000 / 1024;
          return o + R(x + 14, y + 46 - mh / 2 + 4, mw, mh * .82, "#7c3aed", ` fill-opacity=".45" stroke="#7c3aed" stroke-width="1"`) + txt(x + 116, "weights, out × in", "$1{,}000 \\times 1{,}024$", "1,000 class scores", "1,024,000 weights"); }
        return o + txt(x + 16, "softmax", "$1{,}000 \\to 1{,}000$", "scores to probabilities", "no weights; they sum to 1"); };

      /* ---- top right: the dense connectivity of the current block: every layer reads the block input and all earlier layers ---- */
      const dpanel = (i, q) => { const x = 646, y = 104, w = 300, h = 92, o0 = OPS[i], m = o0.blk;
        let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#ffffff" stroke="#d9deea"/>`;
        if (!m) { const tr = o0.tr, hd = i >= tA.op;
          return o + small(x + 14, y + 24, tr ? `transition ${tr}` : hd ? "the head" : "the stem", 11, MUTED)
            + small(x + 14, y + 48, tr ? "a $1 \\times 1$ halves the channels, then a" : hd ? "the last stack, 1,024 channels:" : "a 7 × 7 conv and a max-pool make", 11.5, "#3c4558")
            + small(x + 14, y + 68, tr ? "2 × 2 average pool halves the grid" : hd ? "average each, then one dense layer" : "the first stack: 64 × 56 × 56", 11.5, "#3c4558"); }
        const nd = layersDone(m, q), cur = Math.min(m.L, o0.k === "ff" ? nd + 1 : o0.l), x0 = x + 18, x1 = x + 282, yb = y + 72, sp = (x1 - x0) / m.L, X_ = j => x0 + j * sp;
        let arcs = "";
        for (let j = 1; j <= Math.min(m.L, nd); j++) for (let a = 0; a < j; a++) { const xa = X_(a), xj = X_(j), hh = Math.min(34, (xj - xa) * .55); arcs += `M${f1(xa)} ${yb}Q${f1((xa + xj) / 2)} ${f1(yb - hh)} ${f1(xj)} ${yb}`; }
        o += `<path d="${arcs}" fill="none" stroke="#c9cfdb" stroke-width=".6"/>`;
        if (cur > nd) for (let a = 0; a < cur; a++) { const xa = X_(a), xj = X_(cur), hh = Math.min(34, (xj - xa) * .55); o += `<path d="M${f1(xa)} ${yb}Q${f1((xa + xj) / 2)} ${f1(yb - hh)} ${f1(xj)} ${yb}" fill="none" stroke="${LCD[(cur - 1) % 6]}" stroke-width="1.3"/>`; }
        for (let j = 0; j <= m.L; j++) { const on = j === 0 || j <= nd, isC = j === cur && cur > nd;
          o += `<circle cx="${f1(X_(j))}" cy="${yb}" r="${isC ? 4.6 : 3.2}" fill="${j === 0 ? SEG0 : on || isC ? LC[(j - 1) % 6] : "#eef1f6"}" stroke="${isC ? INK : on ? shade(j === 0 ? SEG0 : LC[(j - 1) % 6], .35) : "#d5dbe6"}" stroke-width="${isC ? 1.6 : .9}"/>`; }
        o += small(x + 14, y + 20, cur <= 1 ? `dense block ${m.b}: layer 1 reads the block input` : `dense block ${m.b}: layer ${cur} reads the input and all ${cur - 1} earlier`, 11, MUTED) + small(x0, yb + 16, "input", 10, MUTED, mid) + small(x1, yb + 16, `layer ${m.L}`, 10, MUTED, mid);
        return o; };

      const NICE = [8, 16, 32, 64, 128, 256];
      const status = (i, q) => { const o0 = OPS[i], m = o0.blk, z = cam.z, L = NICE.find(v => v * z >= 40) || 256, len = L * z, x1 = 500 + len / 2;
        const where = m ? `dense block ${m.b}, layer ${Math.min(m.L, o0.k === "ff" ? layersDone(m, q) + 1 : o0.l)} of ${m.L}` : o0.tr ? `transition ${o0.tr}` : i <= 2 ? "stem" : "head";
        return small(500, 120, where, 12.5, INK, mid + ";font-weight:700") + small(500, 138, "drawn to scale: 1 unit per cell of height or width", 11, MUTED, mid)
          + small(500, 153, "and per 16 channels; the view zooms to fit each step", 11, MUTED, mid)
          + `<path d="M${f1(x1 - len)} 168v8M${f1(x1 - len)} 172H${f1(x1)}M${f1(x1)} 168v8" fill="none" stroke="${INK}" stroke-width="1.4"/>` + small(500, 190, `${L} cells, or ${cm(16 * L)} channels`, 11, MUTED, mid); };

      const mini = q => { const x0 = 156, w = 790, y = 452, kx = w / ENDW;
        let o = small(58, y + 12, "the whole network", 11, MUTED);
        const add = (xx, ww, hh, qi, col) => { o += `<rect class="dn-mm" data-q="${qi}" x="${f1(x0 + xx * kx)}" y="${f1(y + 8 - hh / 2)}" width="${f1(Math.max(2.5, ww * kx))}" height="${f1(hh)}" rx="1" fill="${q >= qi - 1e-6 ? col : "#d5dbe6"}" style="cursor:pointer"/>`; };
        add(tI.x, tI.w, 18, 0, "#6b8fc9"); add(tC.x, tC.w, 12, 0, "#6b8fc9");
        BLK.forEach(m => { add(m.S.x, m.S.w, cl(m.hw * .14, 3, 10), m.i0 - 1, "#b07cc6"); add(m.Bn.x, m.N.x + m.N.w - m.Bn.x, 3, m.i0 - 1, "#8fbf7f"); if (m.T) add(m.T.x, m.T.w, cl(m.hw * .1, 3, 8), m.T.op - 1, "#6b8fc9"); });
        add(tA.x, 8 / zH, 12, tA.op - 1, "#2f6f8f"); add(tF.x, 8 / zH, 8, tF.op - 1, "#7c3aed"); add(tSm.x, 60 / zH, 6, tSm.op - 1, "#7c3aed");
        const a = cl(cam.x + (VX0 - SX) / cam.z, 0, ENDW), b = cl(cam.x + (VX0 + VW - SX) / cam.z, 0, ENDW);
        return o + `<rect x="${f1(x0 + a * kx)}" y="${y - 3}" width="${f1(Math.max(6, (b - a) * kx))}" height="22" rx="5" fill="none" stroke="${B[2]}" stroke-width="1.6"/>`; };
      const fmtW = v => v >= 1e6 ? (v / 1e6).toFixed(2) + " M" : v >= 1e3 ? (v / 1e3).toFixed(1) + " K" : String(v);

      const fig = (q, e0) => { const i = cl(Math.ceil(q - 1e-9), 0, N), t = i === 0 ? 1 : q - (i - 1); cam = camAt(q);
        const ci = q > 0 ? i : 1, z = cam.z, y0 = Ys(0);
        let back = "", front = "", tops = "";
        back += vbox(tI, tI.x, 0, 0, false); if (i <= 2) tops += shapeLab(tI, 3, false);
        // stem conv, max-pool into the first stack, and the transitions
        const plain = (a, b, j, cA, label) => { const o = OPS[j], aD = a.d, Ga = a.role === "stack" ? stackGeo(a.m, a.L) : null, x1 = Xs(a.x) + (a.role === "in" ? a.f * z + 2 * OX + 10 : Ga ? a.f * z + Math.min(Ga.end[0], .7 * a.f * z) + 4 : (a.f + Math.min(DX * aD, .7 * a.f)) * z + 4), x2 = Xs(b.x) - 5, cur = i === j && t < 1 && q > 0;
          if (x2 > 0 && x1 < 1000 && x2 - x1 > 10) { back += arrow(x1, y0, x2, y0); if (x2 - x1 > 60) tops += small((x1 + x2) / 2, y0 - 7, label, 10, "#5b6577", mid); }
          if (cur) front += scan(a, b, o.n, o.st, t, o.k === "pool" ? 0 : aD, o.k === "pool", o.k === "pool" ? null : Ga ? Ga.end : null); };
        plain(tI, tC, 1, 3, "$7 \\times 7$, stride 2"); { const p = cl(q, 0, 1), body = vbox(tC, tC.x, 0, volP(tC, q), i === 1 && t < 1 && q > 0); back += p > 0 ? body : `<g opacity=".38">${body}</g>`; if (i <= 3) tops += shapeLab(tC, 64, i === 1); }
        plain(tC, BLK[0].S, 2, 64, "max-pool $3 \\times 3$, stride 2");
        BLK.forEach((m, b) => { if (!m.T) return; const jT = m.T.op, jP = OPS.findIndex(o => o.k === "pool" && o.tr === b + 1);
          plain(m.S, m.T, jT, m.cmax, "$1 \\times 1$ compress"); plain(m.T, BLK[b + 1].S, jP, m.cmax / 2, "avg pool $2 \\times 2$");
          const p = cl(q - (jT - 1), 0, 1), body = vbox(m.T, m.T.x, 0, volP(m.T, q), i === jT && t < 1); back += p > 0 ? body : `<g opacity=".38">${body}</g>`;
          if (Math.abs(i - jT) <= 1 || Math.abs(i - jP) <= 1) tops += shapeLab(m.T, m.T.c, i === jT && t < 1); });
        BLK.forEach(m => { const r = block(m, q, i, t); back += r.back; front += r.front; tops += r.top; });
        front += headDraw(q, i, t);
        const wsum = OPS.slice(0, Math.floor(q + 1e-9) + 1).reduce((s, o) => s + o.prm, 0) + (i > 0 && t < 1 ? OPS[i].prm * t : 0);
        return gop(e0, `<g clip-path="url(#dn-lane)">${back}${front}${tops}<rect x="${VX0}" y="${LT}" width="${VW}" height="14" fill="url(#dn-fade)"/></g>`
          + `<rect x="${VX0}" y="96" width="${VW}" height="340" rx="10" fill="none" stroke="#e3e7ef"/>` + kcard(ci, q) + dpanel(ci, q) + status(ci, q)
          + mono(944, 66, fmtW(Math.round(wsum)), 14, INK, end + ";font-weight:700") + small(944 - 8 - 7.6 * fmtW(Math.round(wsum)).length, 66, "parameters so far", 12, MUTED, end)
          + small(944, 83, "of " + fmtW(TOTAL) + " in all", 11.5, MUTED, end) + mini(q)); };

      const NAME = v => OPS[cl(Math.ceil(v - 1e-9), 0, N)].name;
      let uq = 0, user = false, prev = -2, sl = null;
      shell(root, "dn1", K.card("dn1", 30, 66, 940, 380) + `<defs><clipPath id="dn-lane"><rect x="${VX0}" y="${LT}" width="${VW}" height="${436 - LT}" rx="10"/></clipPath>`
        + `<linearGradient id="dn-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>`
        + ["r", "g", "b"].map((c, k) => `<filter id="dn-ch-${c}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${[0, 1, 2].map(j => [0, 1, 2, 3, 4].map(mm => +(j === k && mm === k)).join(" ")).join(" ")} 0 0 0 1 0"/></filter>`).join("")
        + `</defs>` + head(54, 98, "DenseNet-121, the growing stack") + slider("dn1-q", 386, 70, 330, "Layer", 52, "t") + `<g class="h-p"></g>`, []);
      const LCODE = [6, 9, 11, 13, 14];
      const api = K.player({root, step: 1, code: [[19], [19, 20], [21, 22, ...LCODE], [21, 22, 23, 16, 17, ...LCODE], [21, 22, 23, 16, 17, ...LCODE], [21, 22, 23, 16, 17, ...LCODE], [24, 25]],
        dur: DUR,
        rest: "Four dense blocks: every layer reads all earlier ones and appends 32 channels.",
        say: ["The input: a 224 × 224 RGB image, three channels.",
              "Stem: a 7 × 7 conv with stride 2 and a max-pool: the first stack, 64 × 56 × 56.",
              "Dense block 1: six layers, each reading the whole stack and appending 32 channels: 64 → 256.",
              "Transition, then dense block 2: 128 → 512 channels at 28 × 28 over twelve layers.",
              "Transition, then dense block 3: 256 → 1,024 channels at 14 × 14 over 24 layers.",
              "Transition, then dense block 4: 512 → 1,024 channels at 7 × 7 over sixteen layers.",
              "BN and ReLU, average each of the 1,024 channels, a dense layer to 1,000 scores, softmax."],
        onReset: () => { uq = 0; user = false; prev = -2; if (sl) sl.set(0, true); },
        paint(a) { const mv = a.rest ? -1 : a.ph; if (mv !== prev) { prev = mv; user = false; }
          const q = user ? uq : mv < 0 ? 0 : qOf(mv, a.p(mv));
          if (!user && sl) sl.set(Math.round(q * 50) / 50, true);
          root.querySelector(".h-p").innerHTML = fig(q, user || mv !== 0 ? 1 : ease(seg(a.p(0), .02, .5))); }});
      sl = wireSlider(root, "dn1-q", {min: 0, max: N, value: 0, step: .02, fmt: NAME, onInput: v => { uq = v; user = true; api.paint(); }});
      root.addEventListener("click", ev => { const mm = ev.target.closest && ev.target.closest(".dn-mm"); if (!mm) return; ev.stopPropagation();
        uq = Math.max(0, +mm.dataset.q); user = true; if (sl) sl.set(uq, true); api.paint(); });
      api.paint();
    })();
    
}
