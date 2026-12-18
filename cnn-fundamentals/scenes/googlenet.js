import {getKits} from "./kit.js";
import FM from "./network-image.js";
export function initialize(slide) {
/* CN:G GoogLeNet (Inception v1) end to end. A stem of plain convolutions and pools, then nine inception modules: the input feeds four
       parallel branches (1 x 1; 1 x 1 then 3 x 3; 1 x 1 then 5 x 5; 3 x 3 max-pool then 1 x 1), and their outputs, all the same height and
       width, slide over and stack along the depth into one volume, coloured by branch (filter concatenation). Max-pools between the stages
       keep every channel, so the colours stay. Drawn to scale (one unit per cell, one per 16 channels); the view zooms to fit each step:
       a pair of volumes in the stem, one branch at a time inside a module, the whole module for the concatenation. */
    (() => {
      const P = getKits(slide).P, C = getKits(slide).C;
      if (!P || !C) return;
      const {K, TONE, ease, f1, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, slider, wireSlider, gop} = P;
      const {COL, DX, DY} = C, B = TONE.b, G2 = "#23863f", KT = "#3fb65c", OR = "#c2410c", ORL = "#fdba74", LN = "#4b5a70", EMPTY = "#fbf8f0";
      const root = host("cn-googlenet", "gn1");
      if (!root) return;
      const cl = (v, a, b) => Math.max(a, Math.min(b, v)), cm = v => v.toLocaleString("en-US");
      const BLUE = COL.inp, BC = ["#9fd3b5", "#a7c3ef", "#f5bf8c", "#d3b5ea"], BCD = ["#2f8a57", "#3f6fb8", "#c46a12", "#8350a8"];   // 1 x 1, 3 x 3, 5 x 5, pool
      const IMG = FM && FM.imgs && FM.imgs.cat ? FM.imgs.cat.src : "";

      /* ---- geometry, to scale: one unit per cell of height or width, one unit per 16 channels of depth ---- */
      const CS = 1 / 16, VX0 = 44, VW = 912, SX = 500, SY = 318, LT = 204;
      const VS = [], mk = (c, hw, x, y, segs, role) => { const d = Math.max(.3, c * CS), v = {c, hw, x, y, f: hw, d, w: hw + DX * d, role: role || "", op: 0};
        v.segs = segs || [{d, col: BLUE}]; VS.push(v); return v; };
      const ENDX = v => v.f + Math.min(DX * v.d, .7 * v.f);
      const OX = DX * 30, OY = DY * 30;
      const box = vs => ({x0: Math.min(...vs.map(v => v.x)), x1: Math.max(...vs.map(v => v.x + v.w)), y0: Math.min(...vs.map(v => v.y - v.f / 2 + DY * v.d - (v.role === "in" ? 30 : 0))), y1: Math.max(...vs.map(v => v.y + v.f / 2))});
      const fit = (vs, zc) => { const b = box(vs); return {x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, z: Math.min(820 / (b.x1 - b.x0), 196 / (b.y1 - b.y0), zc || 6)}; };

      const OPS = [], MODS = [];
      const tI = mk(3, 224, 0, 0, [{d: .3, col: BLUE}], "in");
      const stem = [[64, 112, "conv", 7, 2], [64, 56, "pool", 3, 2], [64, 56, "conv", 1, 1], [192, 56, "conv", 3, 1], [192, 28, "pool", 3, 2]];
      OPS.push({k: "in", name: "input", wt: 1, prm: 0});
      let X = tI, x = tI.w + 40 / .6 + 70;
      stem.forEach(([c, hw, k, n, st], j) => { const v = mk(c, hw, x, 0); x += v.w + (j === 3 ? 70 : 60);
        OPS.push({k, name: ["conv1", "maxpool", "conv2", "conv3", "maxpool"][j], src: X, dst: v, n, st, wt: k === "pool" ? 1 : 1.3, prm: k === "conv" ? X.c * c * n * n + c : 0, stem: true});
        v.op = OPS.length - 1; X = v; });
      OPS[0].cam = OPS[1].cam = fit([tI, OPS[1].dst], 2); for (let j = 2; j <= 5; j++) OPS[j].cam = fit([OPS[j].src, OPS[j].dst], 3);

      const CFG = [["3a", 64, 96, 128, 16, 32, 32], ["3b", 128, 128, 192, 32, 96, 64], "M", ["4a", 192, 96, 208, 16, 48, 64], ["4b", 160, 112, 224, 24, 64, 64],
        ["4c", 128, 128, 256, 24, 64, 64], ["4d", 112, 144, 288, 32, 64, 64], ["4e", 256, 160, 320, 32, 128, 128], "M", ["5a", 256, 160, 320, 32, 128, 128], ["5b", 384, 192, 384, 48, 128, 128]];
      const dU = c => Math.max(.3, c * CS), cpSegs = v => v.segs.map(s => Object.assign({}, s));
      CFG.forEach(cf => {
        if (cf === "M") { const v = mk(X.c, X.hw / 2, X.x + X.w + 1.4 * X.hw + 24, 0, cpSegs(X));
          OPS.push({k: "pool", name: "maxpool", src: X, dst: v, n: 3, st: 2, wt: 1.1, prm: 0, cam: fit([X, v], 64 / X.hw), keeps: true}); v.op = OPS.length - 1; X = v; return; }
        const [nm, n1, r3, n3, r5, n5, pp] = cf, cin = X.c, hw = X.hw, g = 1.2 * hw + 14, cout = n1 + n3 + n5 + pp;
        const m = {nm, cin, hw, n1, r3, n3, r5, n5, pp, cout, X, g};
        // rows, top to bottom: pool branch (its long volume rises into the free space above), 1 x 1, 3 x 3, 5 x 5
        const rows = [{k: 3, a: cin, b: pp}, {k: 0, a: 0, b: n1}, {k: 1, a: r3, b: n3}, {k: 2, a: r5, b: n5}], labU = .45 * hw + 3, gap = .12 * hw + 2;
        rows.forEach(r => { r.top = -hw / 2 + DY * Math.max(r.a ? dU(r.a) : 0, dU(r.b)); r.bot = hw / 2 + labU; });
        let cur = -(rows.reduce((s, r) => s + r.bot - r.top, 0) + 3 * gap) / 2;
        rows.forEach(r => { r.y = cur - r.top; cur += r.bot - r.top + gap; });
        const xs1 = X.x + X.w + g, c1w = Math.max(...rows.filter(r => r.a).map(r => hw + DX * dU(r.a))), xs2 = xs1 + c1w + g, c2w = Math.max(...rows.map(r => hw + DX * dU(r.b)));
        const R1 = rows[1], R3 = rows[2], R5 = rows[3], RP = rows[0];
        m.MP = mk(cin, hw, xs1, RP.y, cpSegs(X)); m.B4 = mk(pp, hw, xs2, RP.y, [{d: dU(pp), col: BC[3]}]);
        m.B1 = mk(n1, hw, xs2, R1.y, [{d: dU(n1), col: BC[0]}]);
        m.R3 = mk(r3, hw, xs1, R3.y, [{d: dU(r3), col: mix(BC[1], "#ffffff", .45)}]); m.B2 = mk(n3, hw, xs2, R3.y, [{d: dU(n3), col: BC[1]}]);
        m.R5 = mk(r5, hw, xs1, R5.y, [{d: dU(r5), col: mix(BC[2], "#ffffff", .45)}]); m.B3 = mk(n5, hw, xs2, R5.y, [{d: dU(n5), col: BC[2]}]);
        m.Y = mk(cout, hw, xs2 + c2w + g, 0, [n1, n3, n5, pp].map((c, k) => ({d: dU(c), col: BC[k]})));
        m.rows = rows; m.xs1 = xs1; m.xs2 = xs2; m.xsplit = X.x + ENDX(X) + .45 * g; m.xmerge = m.Y.x - .45 * g;
        const all = [X, m.MP, m.B4, m.B1, m.R3, m.B2, m.R5, m.B3, m.Y], zm = fit(all).z, zc = Math.min(64 / hw, zm * 2.6);
        m.camAll = fit(all);
        const c1 = fit([X, m.B1], zc), c3 = fit([X, m.R3, m.B2], zc), c5 = fit([X, m.R5, m.B3], zc), cP = fit([X, m.MP, m.B4], zc);
        m.i0 = OPS.length;
        OPS.push({k: "conv", name: nm + " 1x1", mod: m, part: "b1", src: X, dst: m.B1, n: 1, st: 1, wt: .9, prm: cin * n1 + n1, cam: c1});
        OPS.push({k: "conv", name: nm + " reduce", mod: m, part: "r3", src: X, dst: m.R3, n: 1, st: 1, wt: .8, prm: cin * r3 + r3, cam: c3});
        OPS.push({k: "conv", name: nm + " 3x3", mod: m, part: "b2", src: m.R3, dst: m.B2, n: 3, st: 1, wt: 1, prm: 9 * r3 * n3 + n3, cam: c3});
        OPS.push({k: "conv", name: nm + " reduce", mod: m, part: "r5", src: X, dst: m.R5, n: 1, st: 1, wt: .8, prm: cin * r5 + r5, cam: c5});
        OPS.push({k: "conv", name: nm + " 5x5", mod: m, part: "b3", src: m.R5, dst: m.B3, n: 5, st: 1, wt: 1, prm: 25 * r5 * n5 + n5, cam: c5});
        OPS.push({k: "pool", name: nm + " pool", mod: m, part: "mp", src: X, dst: m.MP, n: 3, st: 1, wt: .8, prm: 0, cam: cP, keeps: true});
        OPS.push({k: "conv", name: nm + " proj", mod: m, part: "b4", src: m.MP, dst: m.B4, n: 1, st: 1, wt: .9, prm: cin * pp + pp, cam: cP});
        OPS.push({k: "concat", name: nm + " concat", mod: m, dst: m.Y, wt: 1.7, prm: 0, cam: m.camAll});
        m.i1 = OPS.length - 1;
        for (let j = m.i0; j <= m.i1; j++) OPS[j].dst.op = j;
        MODS.push(m); X = m.Y; });
      // the head: average pool, dropout, dense, softmax (bars on a scale of their own, in pixels at the head's zoom)
      const yL = X, zH = Math.min(3.2, MODS[MODS.length - 1].camAll.z * 1.15), VH = 130 / 1024 / zH, yH = -40 / zH;
      const tA = {n: 1024, x: yL.x + yL.w + 36 / zH, y: yH, w: 12 / zH, segs: yL.segs}, tF = {n: 1000, x: 0, y: yH, w: 12 / zH}, tSm = {x: 0};
      tA.h = tA.n * VH; tF.h = tF.n * VH; tF.x = tA.x + tA.w + 78 / zH; tSm.x = tF.x + tF.w + 72 / zH;
      const camH = {x: (yL.x + tSm.x + 170 / zH) / 2, y: -20 / zH, z: zH};
      OPS.push({k: "gap", name: "avgpool", src: yL, wt: 1.5, prm: 0, cam: camH}); tA.op = OPS.length - 1;
      OPS.push({k: "fc", name: "fc", wt: 1.5, prm: 1025000, cam: camH}); tF.op = OPS.length - 1;
      OPS.push({k: "soft", name: "softmax", wt: 1.5, prm: 0, cam: camH}); tSm.op = OPS.length - 1;
      const N = OPS.length - 1, TOTAL = OPS.reduce((s, o) => s + o.prm, 0), ENDW = tSm.x + 200 / zH;

      /* ---- the player's moves; inside a move each op gets time in proportion to its weight ---- */
      const MV = [[0, 0], [0, 5]];
      { let a = 5; [["3b", 1], ["4c", 0], ["4e", 1], ["5b", 0]].forEach(([nm, pool]) => { const m = MODS.find(mm => mm.nm === nm), b = m.i1 + pool; MV.push([a, b]); a = b; }); MV.push([a, N]); }
      const qOf = (mv, p) => { const [a, b] = MV[mv]; if (b <= a) return a; let acc = p * OPS.slice(a + 1, b + 1).reduce((s, o) => s + o.wt, 0);
        for (let i = a + 1; i <= b; i++) { if (acc <= OPS[i].wt) return i - 1 + acc / OPS[i].wt; acc -= OPS[i].wt; } return b; };
      const DUR = MV.map(([a, b], mv) => mv === 0 ? 2400 : Math.round(OPS.slice(a + 1, b + 1).reduce((s, o) => s + o.wt, 0) * 1000));

      /* ---- the view: each op has its own framing; the camera glides (and zooms) to it at the op's start ---- */
      const camAt = q => { if (q <= 0) return OPS[0].cam; const i = cl(Math.ceil(q - 1e-9), 1, N), t = q - (i - 1), a = OPS[i - 1].cam, b = OPS[i].cam;
        if (a === b) return b; const u = ease(cl(t / .4, 0, 1));
        return {x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), u))}; };
      let cam = OPS[0].cam;
      const Xs = x => SX + (x - cam.x) * cam.z, Ys = y => SY + (y - cam.y) * cam.z;
      const R = (x, y, w, h, fill, extra = "") => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, w))}" height="${f1(Math.max(0, h))}" fill="${fill}"${extra}/>`;
      const shade = (c, t) => mix(c, "#5b6b82", t);

      /* a volume at world (x, y); its depth is split into coloured segments (the branches it was stacked from); Pn of hw * hw positions filled */
      const vbox = (v, x, y, Pn, cur, alpha = 1, segs = v.segs) => { const z = cam.z, sx = Xs(x), f = v.f * z, sy = Ys(y) - f / 2, sw = cur ? 1.5 : .9, D = segs.reduce((s, g) => s + g.d, 0), dx = DX * D * z, dy = DY * D * z;
        if (sx > 1010 || sx + f + Math.max(dx, 2 * OX) < 30 || sy > 450 || sy + f < 190 + dy) return "";
        let o = "";
        if (v.role === "in") {
          [["b", "#2563eb"], ["g", "#16a34a"], ["r", "#dc2626"]].forEach(([ch, cc], k) => { const ox = sx + OX * (2 - k), oy = sy + OY * (2 - k);
            o += (IMG ? `<image href="${IMG}" x="${f1(ox)}" y="${f1(oy)}" width="${f1(f)}" height="${f1(f)}" preserveAspectRatio="none" filter="url(#gn-ch-${ch})"/>` : R(ox, oy, f, f, cc))
              + R(ox, oy, f, f, "none", ` stroke="${cc}" stroke-width="1.3"`) + small(ox + f + 4, oy + f - 1, ch.toUpperCase(), 11, cc, "font-weight:700"); });
          return o; }
        const H = v.hw, M = H * H, n = cl(Pn, 0, M), rows = Math.floor(n / H), part = (n % H) / H, cz = f / H, tf = Math.min(1, n / H);
        o += `<path d="M${f1(sx)} ${f1(sy)}l${f1(dx)} ${f1(dy)}h${f1(f)}v${f1(f)}l${f1(-dx)} ${f1(-dy)}Z" fill="${EMPTY}"/>` + R(sx, sy, f, f, EMPTY);
        let off = 0;
        segs.forEach(g => { const ax = sx + DX * off * z, ay = sy + DY * off * z, gx = DX * g.d * z, gy = DY * g.d * z;
          if (tf > 0) o += `<path d="M${f1(ax)} ${f1(ay)}l${f1(gx)} ${f1(gy)}h${f1(f * tf)}l${f1(-gx)} ${f1(-gy)}Z" fill="${shade(g.col, .1)}"/>`;
          if (rows) o += `<path d="M${f1(ax + f)} ${f1(ay)}l${f1(gx)} ${f1(gy)}v${f1(cz * rows)}l${f1(-gx)} ${f1(-gy)}Z" fill="${shade(g.col, .28)}"/>`;
          off += g.d; });
        if (n > 0) { const c0 = segs[0].col; if (rows) o += R(sx, sy, f, cz * rows, c0); if (part > 0 && rows < H) o += R(sx, sy + cz * rows, f * part, cz, c0); }
        if (segs.length > 1 && n >= M) { off = 0; let ln = ""; segs.slice(0, -1).forEach(g => { off += g.d; const ax = sx + DX * off * z, ay = sy + DY * off * z; ln += `M${f1(ax)} ${f1(ay)}h${f1(f)}v${f1(f)}`; });
          o += `<path d="${ln}" fill="none" stroke="#ffffffcc" stroke-width="1"/>`; }
        o += `<path d="M${f1(sx)} ${f1(sy)}l${f1(dx)} ${f1(dy)}h${f1(f)}l${f1(-dx)} ${f1(-dy)}ZM${f1(sx + f + dx)} ${f1(sy + dy)}v${f1(f)}l${f1(-dx)} ${f1(-dy)}" fill="none" stroke="${LN}" stroke-width="${sw}" stroke-linejoin="round"/>`
          + R(sx, sy, f, f, "none", ` stroke="${LN}" stroke-width="${sw}"`);
        return alpha < 1 ? `<g opacity="${f1(alpha)}">${o}</g>` : o; };

      const lat = (H, t) => { const G = Math.min(H, 3), n = G * G, j = cl(Math.floor(t * n), 0, n - 1); return {r: Math.round(Math.floor(j / G) * (H - 1) / (G - 1)), c: Math.round((j % G) * (H - 1) / (G - 1))}; };
      /* the kernel box through every channel of the volume it reads (a pool's window on one channel), and the output cell it writes */
      const scan = (s, d, n, st, t, pool) => { const z = cam.z, sx = Xs(s.x), sf = s.f * z, sy = Ys(s.y) - sf / 2, sc = sf / s.hw, ox = Xs(d.x), ef = d.f * z, oy = Ys(d.y) - ef / 2, H = d.hw, ec = ef / H;
        const {r, c} = lat(H, t), col = pool ? OR : G2, fil = pool ? ORL : KT, kz = Math.max(n * sc, Math.min(12, sf * .28));
        const kx = sx + cl((c * st + .5) * sc - kz / 2, 0, sf - kz), ky = sy + cl((r * st + .5) * sc - kz / 2, 0, sf - kz);
        const os = Math.max(ec, Math.min(7, ef * .16)), qx = ox + cl((c + .5) * ec - os / 2, 0, ef - os), qy = oy + cl((r + .5) * ec - os / 2, 0, ef - os);
        const dx = pool ? 0 : s.role === "in" ? 2 * OX : DX * s.d * z, dy = pool ? 0 : s.role === "in" ? 2 * OY : DY * s.d * z;
        return `<path d="M${f1(kx)} ${f1(ky)}l${f1(dx)} ${f1(dy)}h${f1(kz)}l${f1(-dx)} ${f1(-dy)}Z" fill="${fil}" fill-opacity=".55" stroke="${col}" stroke-width="1.3"/>`
          + `<path d="M${f1(kx + kz)} ${f1(ky)}l${f1(dx)} ${f1(dy)}v${f1(kz)}l${f1(-dx)} ${f1(-dy)}Z" fill="${fil}" fill-opacity=".4" stroke="${col}" stroke-width="1.3"/>`
          + R(kx, ky, kz, kz, fil, ` fill-opacity=".65" stroke="${col}" stroke-width="1.7"`)
          + `<path d="M${f1(kx + kz)} ${f1(ky + kz / 2)}C${f1(kx + kz + 34)} ${f1(ky + kz / 2 - 24)} ${f1(qx - 26)} ${f1(qy - 22)} ${f1(qx + os / 2)} ${f1(qy + os / 2)}" fill="none" stroke="${col}" stroke-width="1.3" stroke-dasharray="4 3"/>`
          + R(qx, qy, os, os, col); };

      /* labels (literal strings, so MathJax caches them) */
      const SHAPE = {"3x224": "$3 \\times 224 \\times 224$", "64x112": "$64 \\times 112 \\times 112$", "64x56": "$64 \\times 56 \\times 56$", "192x56": "$192 \\times 56 \\times 56$",
        "192x28": "$192 \\times 28 \\times 28$", "256x28": "$256 \\times 28 \\times 28$", "480x28": "$480 \\times 28 \\times 28$", "480x14": "$480 \\times 14 \\times 14$",
        "512x14": "$512 \\times 14 \\times 14$", "528x14": "$528 \\times 14 \\times 14$", "832x14": "$832 \\times 14 \\times 14$", "832x7": "$832 \\times 7 \\times 7$", "1024x7": "$1{,}024 \\times 7 \\times 7$"};
      const KD1 = {64: "$1 \\times 1 \\times 64$", 192: "$1 \\times 1 \\times 192$", 256: "$1 \\times 1 \\times 256$", 480: "$1 \\times 1 \\times 480$", 512: "$1 \\times 1 \\times 512$", 528: "$1 \\times 1 \\times 528$", 832: "$1 \\times 1 \\times 832$"};
      const KD3 = {64: "$3 \\times 3 \\times 64$", 96: "$3 \\times 3 \\times 96$", 112: "$3 \\times 3 \\times 112$", 128: "$3 \\times 3 \\times 128$", 144: "$3 \\times 3 \\times 144$", 160: "$3 \\times 3 \\times 160$", 192: "$3 \\times 3 \\times 192$"};
      const KD5 = {16: "$5 \\times 5 \\times 16$", 24: "$5 \\times 5 \\times 24$", 32: "$5 \\times 5 \\times 32$", 48: "$5 \\times 5 \\times 48$"};
      const CONC = {"3a": "$64 + 128 + 32 + 32 = 256$", "3b": "$128 + 192 + 96 + 64 = 480$", "4a": "$192 + 208 + 48 + 64 = 512$", "4b": "$160 + 224 + 64 + 64 = 512$", "4c": "$128 + 256 + 64 + 64 = 512$",
        "4d": "$112 + 288 + 64 + 64 = 528$", "4e": "$256 + 320 + 128 + 128 = 832$", "5a": "$256 + 320 + 128 + 128 = 832$", "5b": "$384 + 384 + 128 + 128 = 1{,}024$"};
      const OPL = {b1: "$1 \\times 1$", r3: "$1 \\times 1$", b2: "$3 \\times 3$", r5: "$1 \\times 1$", b3: "$5 \\times 5$", mp: "pool $3 \\times 3$", b4: "$1 \\times 1$"};
      const arrow = (x1, y1, x2, y2, c = "#9aa3b5") => { const a = Math.atan2(y2 - y1, x2 - x1), hx = x2 - 7 * Math.cos(a), hy = y2 - 7 * Math.sin(a);
        return `<path d="M${f1(x1)} ${f1(y1)}L${f1(hx)} ${f1(hy)}" stroke="${c}" stroke-width="1.3"/><path d="M${f1(x2)} ${f1(y2)}L${f1(hx - 3.6 * Math.sin(a))} ${f1(hy + 3.6 * Math.cos(a))}L${f1(hx + 3.6 * Math.sin(a))} ${f1(hy - 3.6 * Math.cos(a))}Z" fill="${c}"/>`; };
      const shapeLab = (v, cur) => { const cx = Xs(v.x + v.f / 2); if (cx < 20 || cx > 980) return "";
        return small(cx, Ys(v.y) + v.f * cam.z / 2 + 15, SHAPE[v.c + "x" + v.hw], 11, cur ? B[2] : MUTED, mid + (cur ? ";font-weight:650" : "")); };
      const pr = v => v.op === 0 ? 1 : 0;   // placeholder, replaced per frame

      /* ---- one module: the bus out of the input, four rows, the bus into the stacked output ---- */
      const module = (m, q, i, t) => { const z = cam.z, X0 = m.X;
        if (Xs(X0.x) > 1010 || Xs(m.Y.x + m.Y.w) < 30) return {back: "", front: "", top: ""};
        const inside = i >= m.i0 && i <= m.i1, o0 = inside ? OPS[i] : null, cc = inside && o0.k === "concat";
        let back = "", front = "", top = "";
        const xsp = Xs(m.xsplit), xmg = Xs(m.xmerge), ry = m.rows.map(r => Ys(r.y)), y0 = Ys(0);
        // out of the input: a bus, then into the first volume of each row
        back += `<path d="M${f1(Xs(X0.x) + ENDX(X0) * z + 3)} ${f1(y0)}H${f1(xsp)}M${f1(xsp)} ${f1(Math.min(...ry))}V${f1(Math.max(...ry))}" fill="none" stroke="#9aa3b5" stroke-width="1.3"/>`;
        const firsts = [[m.MP, "mp"], [m.B1, "b1"], [m.R3, "r3"], [m.R5, "r5"]], seconds = [[m.MP, m.B4, "b4"], [m.R3, m.B2, "b2"], [m.R5, m.B3, "b3"]];
        firsts.forEach(([v, p]) => { const x2 = Xs(v.x) - 5, yy = Ys(v.y); back += arrow(xsp, yy, x2, yy); if (x2 - xsp > 26) top += small((xsp + x2) / 2, yy - 5, OPL[p], 10, "#5b6577", mid); });
        seconds.forEach(([a, b, p]) => { const x1 = Xs(a.x) + ENDX(a) * z + 4, x2 = Xs(b.x) - 5, yy = Ys(b.y); if (x2 - x1 < 8) return; back += arrow(x1, yy, x2, yy); if (x2 - x1 > 26) top += small((x1 + x2) / 2, yy - 5, OPL[p], 10, "#5b6577", mid); });
        // into the output: from the end of each row to the merge bus
        const outs = [m.B4, m.B1, m.B2, m.B3];
        outs.forEach((v, k) => { back += `<path d="M${f1(Xs(v.x) + ENDX(v) * z + 4)} ${f1(Ys(v.y))}H${f1(xmg)}" fill="none" stroke="${cc ? BCD[[3, 0, 1, 2][k]] : "#9aa3b5"}" stroke-width="${cc ? 1.6 : 1.3}"/>`; });
        back += `<path d="M${f1(xmg)} ${f1(Math.min(...ry))}V${f1(Math.max(...ry))}" stroke="${cc ? INK : "#9aa3b5"}" stroke-width="${cc ? 1.6 : 1.3}"/>` + arrow(xmg, y0, Xs(m.Y.x) - 5, y0, cc ? INK : "#9aa3b5")
          + small(xmg + 5, Ys(m.rows[0].y) - m.hw * z / 2 - 6, "concat", 10.5, cc ? INK : "#5b6577", "font-weight:650");
        // the volumes
        const vol = (v, isY) => { const p = cl(q - (v.op - 1), 0, 1), cur = inside && o0.dst === v && t < 1, o = OPS[v.op];
          let Pn = 0; if (p >= 1) Pn = v.hw * v.hw; else if (p > 0) { if (o.k === "concat") Pn = Math.floor(cl((p - .55) / .4, 0, 1) * v.hw * v.hw); else { const L = lat(v.hw, p); Pn = L.r * v.hw + L.c; } }
          const body = vbox(v, v.x, v.y, Pn, cur);
          if (!isY) { const lx = Xs(v.x), ly = Ys(v.y) + v.f * z / 2 + 12; if (lx > 0 && lx < 1000) top += `<g opacity="${p > 0 ? 1 : .5}">${small(lx, ly, cur ? `${cm(v.c)} channels` : cm(v.c), 10.5, cur ? B[2] : MUTED, cur ? "font-weight:650" : "")}</g>`; }
          else top += `<g opacity="${p > 0 ? 1 : .5}">${shapeLab(v, cur)}</g>`;
          return p > 0 ? body : `<g opacity=".38">${body}</g>`; };
        back += [m.MP, m.B4, m.B1, m.R3, m.B2, m.R5, m.B3].map(v => vol(v)).join("");
        // the concatenation: the four outputs slide into the stacked volume, each to its depth
        if (cc) { const offs = []; let off = 0; m.Y.segs.forEach(g => { offs.push(off); off += g.d; });
          const ord = [m.B1, m.B2, m.B3, m.B4];
          for (let k = 3; k >= 0; k--) { const v = ord[k], a = ease(cl((t - .06 * k) / .5, 0, 1)), fade = .7 * (1 - cl((t - .55) / .4, 0, 1));
            if (fade > 0) front += vbox(v, lerp(v.x, m.Y.x + DX * offs[k], a), lerp(v.y, DY * offs[k], a), 1e9, false, fade); } }
        front += vol(m.Y, true);
        if (inside && o0.k !== "concat") front += scan(o0.src, o0.dst, o0.n, o0.st, t, o0.k === "pool");
        return {back, front, top}; };

      /* ---- the head ---- */
      const PRB = [.58, .14, .08, .05, .03];
      const headDraw = (q, i, t) => { const z = cam.z, pa = cl(q - (tA.op - 1), 0, 1), pf = cl(q - (tF.op - 1), 0, 1), ps = cl(q - (tSm.op - 1), 0, 1);
        if (Xs(tA.x) > 1010) return "";
        const ax = Xs(tA.x), aw = Math.max(8, tA.w * z), ah = tA.h * z, fx = Xs(tF.x), fw = Math.max(8, tF.w * z), fh = tF.h * z, yc = Ys(yH), ya = yc - ah / 2;
        let o = "", off = 0;
        const Dt = yL.segs.reduce((s, g) => s + g.d, 0);
        yL.segs.forEach(g => { const h0 = ah * off / Dt, h1 = ah * g.d / Dt; off += g.d; o += R(ax, ya + h0, aw, h1 * cl((pa * ah - h0) / Math.max(1e-6, h1), 0, 1), g.col); });
        o = `<g opacity="${pa > 0 ? 1 : .38}">${R(ax, ya, aw, ah, EMPTY, ` rx="2"`)}${o}${R(ax, ya, aw, ah, "none", ` rx="2" stroke="${i === tA.op && t < 1 ? INK : "#b8c2d6"}" stroke-width="1.2"`)}`
          + small(ax + aw / 2, ya + ah + 16, "avg pool", 11, MUTED, mid) + small(ax + aw / 2, ya + ah + 31, "1,024", 11, MUTED, mid) + `</g>`
          + `<g opacity="${pf > 0 ? 1 : .38}">${R(fx, yc - fh / 2, fw, fh, EMPTY, ` rx="2"`)}${R(fx, yc - fh / 2, fw, fh * pf, mix("#ffffff", "#7c3aed", .7), ` rx="2"`)}${R(fx, yc - fh / 2, fw, fh, "none", ` rx="2" stroke="${i === tF.op && t < 1 ? INK : "#b8c2d6"}" stroke-width="1.2"`)}`
          + small(fx + fw / 2, yc + fh / 2 + 16, "dropout, fc", 11, MUTED, mid) + small(fx + fw / 2, yc + fh / 2 + 31, "1,000", 11, MUTED, mid) + `</g>`;
        o += arrow(Xs(yL.x) + ENDX(yL) * z + 5, Ys(0), ax - 4, Math.min(Ys(0), ya + ah - 4)) + arrow(ax + aw + 4, yc, fx - 5, yc) + arrow(fx + fw + 4, yc, Xs(tSm.x) - 4, yc);
        if (i === tA.op && t < 1) { const f = yL.f * z, sx = Xs(yL.x) + DX * yL.d * z * t, sy = Ys(0) - f / 2 + DY * yL.d * z * t;
          o += R(sx, sy, f, f, ORL, ` fill-opacity=".7" stroke="${OR}" stroke-width="1.6"`)
            + `<path d="M${f1(sx + f)} ${f1(sy + f / 2)}C${f1(sx + f + 30)} ${f1(sy - 20)} ${f1(ax - 30)} ${f1(ya + ah * t - 20)} ${f1(ax - 2)} ${f1(ya + ah * t)}" fill="none" stroke="${OR}" stroke-width="1.3" stroke-dasharray="4 3"/>`; }
        if (i === tF.op && t < 1) { const yy = yc - fh / 2 + fh * t; for (let k = 0; k <= 12; k++) o += `<path d="M${f1(ax + aw + 1)} ${f1(ya + ah * k / 12)}L${f1(fx - 1)} ${f1(yy)}" stroke="#7c3aed" stroke-opacity=".28" stroke-width=".9"/>`; }
        if (ps > 0) { const x = Xs(tSm.x) + 4, y0 = yc - 50;
          o += small(x, y0 - 12, "probabilities, 1,000 classes", 11.5, MUTED);
          PRB.forEach((p, k) => { const w = 110 * p / PRB[0] * Math.min(1, ps * 1.4), yy = y0 + k * 19;
            o += R(x, yy, Math.max(1.5, w), 12, k ? "#c4b5fd" : "#7c3aed", ` rx="3"`) + gop(seg(ps, .5, 1), mono(x + w + 6, yy + 10.5, p.toFixed(2), 11.5, k ? MUTED : "#5b21b6", k ? "" : "font-weight:700")); }); }
        return o; };

      /* ---- top left: the kernel of the current step, with its dimensions ---- */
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
      const kcard = i => { const o0 = OPS[i], m = o0.mod, x = 54, y = 104, w = 300, h = 92;
        let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#ffffff" stroke="#d9deea"/>`;
        const txt = (tx, cap, math, l2, l3) => small(tx, y + 22, cap, 11, MUTED) + small(tx, y + 43, math, 13, INK, "font-weight:700") + small(tx, y + 63, l2, 11.5, "#3c4558") + small(tx, y + 82, l3, 11.5, MUTED);
        const k = (n, Cn) => slab(x + 30, y + 46 - n * (n >= 5 ? 6 : 9) / 2, n, Cn, mix(KT, "#ffffff", .3), mix(KT, "#1d2130", .15), KT, G2, n >= 5 ? 6 : 9);
        const pw = () => slab(x + 38, y + 33, 3, 1, mix(ORL, "#ffffff", .2), mix(ORL, "#7c2d12", .18), ORL, OR, 9);
        if (o0.k === "in" || o0.name === "conv1") return o + k(7, 3) + txt(x + 116, "kernel", "$7 \\times 7 \\times 3$", "64 kernels, stride 2, pad 3", "9,408 weights");
        if (o0.stem && o0.k === "pool") return o + pw() + txt(x + 116, "window, on one channel", "$3 \\times 3$", "max, stride 2, pad 1", "no weights");
        if (o0.name === "conv2") return o + k(1, 64) + txt(x + 116, "kernel", KD1[64], "64 kernels: 64 → 64", "4,096 weights");
        if (o0.name === "conv3") return o + k(3, 64) + txt(x + 116, "kernel", KD3[64], "192 kernels, stride 1, pad 1", "110,592 weights");
        if (o0.k === "pool" && !m) return o + pw() + txt(x + 116, "window, on one channel", "$3 \\times 3$", "max, stride 2: keeps the channels", "halves height and width");
        if (o0.part === "b1") return o + k(1, m.cin) + txt(x + 116, "kernel, branch 1", KD1[m.cin], `${m.n1} kernels: ${m.cin} → ${m.n1}`, `${cm(m.cin * m.n1)} weights`);
        if (o0.part === "r3") return o + k(1, m.cin) + txt(x + 116, "kernel, reduce", KD1[m.cin], `${m.r3} kernels: ${m.cin} → ${m.r3}`, `${cm(m.cin * m.r3)} weights`);
        if (o0.part === "b2") return o + k(3, m.r3) + txt(x + 116, "kernel, branch 2", KD3[m.r3], `${m.n3} kernels, pad 1`, `${cm(9 * m.r3 * m.n3)} weights`);
        if (o0.part === "r5") return o + k(1, m.cin) + txt(x + 116, "kernel, reduce", KD1[m.cin], `${m.r5} kernels: ${m.cin} → ${m.r5}`, `${cm(m.cin * m.r5)} weights`);
        if (o0.part === "b3") return o + k(5, m.r5) + txt(x + 116, "kernel, branch 3", KD5[m.r5], `${m.n5} kernels, pad 2`, `${cm(25 * m.r5 * m.n5)} weights`);
        if (o0.part === "mp") return o + pw() + txt(x + 116, "window, on one channel", "$3 \\times 3$", "max, stride 1, pad 1", `keeps all ${m.cin} channels`);
        if (o0.part === "b4") return o + k(1, m.cin) + txt(x + 116, "kernel, pool projection", KD1[m.cin], `${m.pp} kernels: ${m.cin} → ${m.pp}`, `${cm(m.cin * m.pp)} weights`);
        if (o0.k === "concat") return o + txt(x + 16, "filter concatenation, stacked along the channels", CONC[m.nm], `all four keep ${m.hw} × ${m.hw}, so they stack`, "no weights");
        if (o0.k === "gap") return o + txt(x + 16, "global average pool", "$1{,}024 \\times 7 \\times 7 \\to 1{,}024$", "each channel: the mean of its 49 cells", "no weights");
        if (o0.k === "fc") { const mw = 92, mh = 92 * 1000 / 1024;
          return o + R(x + 14, y + 46 - mh / 2 + 4, mw, mh * .82, "#7c3aed", ` fill-opacity=".45" stroke="#7c3aed" stroke-width="1"`)
            + txt(x + 116, "dropout 0.4, then weights", "$1{,}000 \\times 1{,}024$", "1,000 class scores", "1,024,000 weights"); }
        return o + txt(x + 16, "softmax", "$1{,}000 \\to 1{,}000$", "scores to probabilities", "no weights; they sum to 1"); };

      /* ---- top right: the channels of the module's output, built branch by branch (bar to scale, 1,024 channels = 226 px) ---- */
      const cpanel = (i, q, t) => { const x = 646, y = 104, w = 300, h = 92, o0 = OPS[i], m = o0.mod;
        let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#ffffff" stroke="#d9deea"/>`;
        if (!m) { const s = o0.stem || i === 0, hd = i >= tA.op;
          return o + small(x + 14, y + 24, s ? "the stem" : hd ? "the head" : "between the stages", 11, MUTED)
            + small(x + 14, y + 48, s ? "plain convolutions and max-pools," : hd ? "the last concat has 1,024 channels:" : "a 3 × 3 max-pool, stride 2: half the", 11.5, "#3c4558")
            + small(x + 14, y + 68, s ? "no branches yet" : hd ? "average each, then one dense layer" : "height and width, every channel kept", 11.5, "#3c4558"); }
        const parts = [[m.n1, "b1", 0], [m.n3, "b2", 1], [m.n5, "b3", 2], [m.pp, "b4", 3]], L = 226 / 1024, bx = x + 16, by = y + 32;
        const doneP = p => { const j = OPS.findIndex((oo, jj) => jj >= m.i0 && jj <= m.i1 && oo.part === p); return q >= j - 1e-9; };
        let xx = bx;
        o += small(x + 14, y + 20, `inception (${m.nm}): the output's channels`, 11, MUTED);
        parts.forEach(([c, p, k]) => { const ww = c * L, on = doneP(p);
          o += R(xx, by, ww, 16, on ? BC[k] : "#f1f3f7", ` stroke="#ffffff" stroke-width="1"`) + (ww >= 18 ? mono(xx + ww / 2, by + 30, String(c), 10, on ? BCD[k] : MUTED, mid + ";font-weight:700") : "");
          xx += ww; });
        o += small(xx + 6, by + 12, `= ${cm(m.cout)}`, 11.5, o0.k === "concat" ? INK : MUTED, "font-weight:700");
        const lg = [["$1 \\times 1$", 0], ["$3 \\times 3$", 1], ["$5 \\times 5$", 2], ["pool", 3]];
        lg.forEach(([l, k], j) => { const lx = x + 16 + j * 66; o += R(lx, y + 74, 10, 10, BC[k], ` rx="2"`) + small(lx + 14, y + 83, l, 10.5, "#3c4558"); });
        return o; };

      /* ---- the middle of the top: where we are, and the scale ---- */
      const NICE = [8, 16, 32, 64, 128, 256];
      const status = i => { const o0 = OPS[i], m = o0.mod, z = cam.z, L = NICE.find(v => v * z >= 40) || 256, len = L * z, x1 = 500 + len / 2;
        const where = m ? `inception (${m.nm})` : o0.stem || i === 0 ? "stem" : i >= tA.op ? "head" : "max-pool between stages";
        return small(500, 120, where, 12.5, INK, mid + ";font-weight:700") + small(500, 138, "drawn to scale: 1 unit per cell of height or width", 11, MUTED, mid)
          + small(500, 153, "and per 16 channels; the view zooms to fit each step", 11, MUTED, mid)
          + `<path d="M${f1(x1 - len)} 168v8M${f1(x1 - len)} 172H${f1(x1)}M${f1(x1)} 168v8" fill="none" stroke="${INK}" stroke-width="1.4"/>` + small(500, 190, `${L} cells, or ${cm(16 * L)} channels`, 11, MUTED, mid); };

      const mini = q => { const x0 = 156, w = 790, y = 452, kx = w / ENDW;
        let o = small(58, y + 12, "the whole network", 11, MUTED);
        const add = (xx, ww, hh, qi, col) => { o += `<rect class="gn-mm" data-q="${qi}" x="${f1(x0 + xx * kx)}" y="${f1(y + 8 - hh / 2)}" width="${f1(Math.max(2.5, ww * kx))}" height="${f1(hh)}" rx="1" fill="${q >= qi - 1e-6 ? col : "#d5dbe6"}" style="cursor:pointer"/>`; };
        VS.filter(v => v.y === 0 || v.role === "in").forEach(v => add(v.x, v.w, cl(v.f * .09, 3, 18), Math.max(0, v.op - 1), "#6b8fc9"));
        MODS.forEach(m => add(m.xs1, m.xs2 + m.hw - m.xs1, 12, m.i0 - 1, "#b07cc6"));
        add(tA.x, 8 / zH, 12, tA.op - 1, "#2f6f8f"); add(tF.x, 8 / zH, 8, tF.op - 1, "#7c3aed"); add(tSm.x, 60 / zH, 6, tSm.op - 1, "#7c3aed");
        const a = cl(cam.x + (VX0 - SX) / cam.z, 0, ENDW), b = cl(cam.x + (VX0 + VW - SX) / cam.z, 0, ENDW);
        return o + `<rect x="${f1(x0 + a * kx)}" y="${y - 3}" width="${f1(Math.max(6, (b - a) * kx))}" height="22" rx="5" fill="none" stroke="${B[2]}" stroke-width="1.6"/>`; };
      const fmtW = v => v >= 1e6 ? (v / 1e6).toFixed(2) + " M" : v >= 1e3 ? (v / 1e3).toFixed(1) + " K" : String(v);

      const STEML = ["$7 \\times 7$, stride 2", "max-pool $3 \\times 3$, stride 2", "$1 \\times 1$", "$3 \\times 3$", "max-pool $3 \\times 3$, stride 2"];
      const fig = (q, e0) => { const i = cl(Math.ceil(q - 1e-9), 0, N), t = i === 0 ? 1 : q - (i - 1); cam = camAt(q);
        const ci = q > 0 ? i : 1, z = cam.z;
        let back = "", front = "", tops = "";
        // the trunk: stem and the pools between the stages, plain arrows with the op on them
        OPS.forEach((o, j) => { if (!(o.stem || (o.k === "pool" && !o.mod))) return;
          const a = o.src, b = o.dst, x1 = Xs(a.x) + (a.role === "in" ? a.f * z + 2 * OX + 10 : ENDX(a) * z + 4), x2 = Xs(b.x) - 5, yy = Ys(0);
          if (x2 > 0 && x1 < 1000 && x2 - x1 > 10) { back += arrow(x1, yy, x2, yy); tops += small((x1 + x2) / 2, yy - 7, o.stem ? STEML[j - 1] : "max-pool $3 \\times 3$, stride 2", 10.5, "#5b6577", mid); }
          const p = cl(q - (j - 1), 0, 1), cur = i === j && t < 1 && q > 0, L = p >= 1 ? b.hw * b.hw : p > 0 ? (r => r.r * b.hw + r.c)(lat(b.hw, p)) : 0;
          const body = vbox(b, b.x, b.y, L, cur); back += p > 0 ? body : `<g opacity=".38">${body}</g>`; tops += `<g opacity="${p > 0 ? 1 : .5}">${shapeLab(b, cur)}</g>`;
          if (cur) front += scan(a, b, o.n, o.st, t, o.k === "pool"); });
        back = vbox(tI, tI.x, tI.y, 0, false) + back; tops += shapeLab(tI, false);
        MODS.forEach(m => { const r = module(m, q, i, t); back += r.back; front += r.front; tops += r.top; });
        front += headDraw(q, i, t);
        const wsum = OPS.slice(0, Math.floor(q + 1e-9) + 1).reduce((s, o) => s + o.prm, 0) + (i > 0 && t < 1 ? OPS[i].prm * t : 0);
        return gop(e0, `<g clip-path="url(#gn-lane)">${back}${front}${tops}<rect x="${VX0}" y="${LT}" width="${VW}" height="14" fill="url(#gn-fade)"/></g>`
          + `<rect x="${VX0}" y="96" width="${VW}" height="340" rx="10" fill="none" stroke="#e3e7ef"/>` + kcard(ci) + cpanel(ci, q, t) + status(ci)
          + mono(944, 66, fmtW(Math.round(wsum)), 14, INK, end + ";font-weight:700") + small(944 - 8 - 7.6 * fmtW(Math.round(wsum)).length, 66, "parameters so far", 12, MUTED, end)
          + small(944, 83, "of " + fmtW(TOTAL) + " in all", 11.5, MUTED, end) + mini(q)); };

      const NAME = v => OPS[cl(Math.ceil(v - 1e-9), 0, N)].name;
      let uq = 0, user = false, prev = -2, sl = null;
      shell(root, "gn1", K.card("gn1", 30, 66, 940, 380) + `<defs><clipPath id="gn-lane"><rect x="${VX0}" y="${LT}" width="${VW}" height="${436 - LT}" rx="10"/></clipPath>`
        + `<linearGradient id="gn-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>`
        + ["r", "g", "b"].map((c, k) => `<filter id="gn-ch-${c}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${[0, 1, 2].map(j => [0, 1, 2, 3, 4].map(mm => +(j === k && mm === k)).join(" ")).join(" ")} 0 0 0 1 0"/></filter>`).join("")
        + `</defs>` + head(54, 98, "GoogLeNet, nine inception modules") + slider("gn1-q", 386, 70, 330, "Layer", 52, "t") + `<g class="h-p"></g>`, []);
      const MC = [8, 9, 10, 11, 13];
      const api = K.player({root, step: 1, code: [[20], [20, 21], [15, ...MC], [16, 17, ...MC], [17, 18, ...MC], [19, ...MC], [25]],
        dur: DUR,
        rest: "Nine inception modules: four parallel branches each, stacked along the channels.",
        say: ["The input: a 224 × 224 RGB image, three channels.",
              "Stem: 7 × 7 conv with stride 2, max-pool, a 1 × 1 and a 3 × 3 conv, max-pool: 192 × 28 × 28.",
              "Modules 3a and 3b: four branches each, stacked to 256 and then 480 channels; a max-pool halves to 14 × 14.",
              "Modules 4a to 4c: 1 × 1 reductions keep the costly 3 × 3 and 5 × 5 thin; each output has 512 channels.",
              "Modules 4d and 4e grow the stack to 528 and 832 channels; a max-pool halves to 7 × 7.",
              "Modules 5a and 5b: 832, then 1,024 channels at 7 × 7.",
              "Average each channel to one number, dropout, a dense layer to 1,000 scores, softmax."],
        onReset: () => { uq = 0; user = false; prev = -2; if (sl) sl.set(0, true); },
        paint(a) { const mv = a.rest ? -1 : a.ph; if (mv !== prev) { prev = mv; user = false; }
          const q = user ? uq : mv < 0 ? 0 : qOf(mv, a.p(mv));
          if (!user && sl) sl.set(Math.round(q * 50) / 50, true);
          root.querySelector(".h-p").innerHTML = fig(q, user || mv !== 0 ? 1 : ease(seg(a.p(0), .02, .5))); }});
      sl = wireSlider(root, "gn1-q", {min: 0, max: N, value: 0, step: .02, fmt: NAME, onInput: v => { uq = v; user = true; api.paint(); }});
      root.addEventListener("click", ev => { const mm = ev.target.closest && ev.target.closest(".gn-mm"); if (!mm) return; ev.stopPropagation();
        uq = Math.max(0, +mm.dataset.q); user = true; if (sl) sl.set(uq, true); api.paint(); });
      api.paint();
    })();
    
}
