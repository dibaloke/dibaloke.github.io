import {getKits} from "./kit.js";
import FM from "./network-image.js";
export function initialize(slide) {
/* CN:X Xception end to end: depth-wise separable convolutions with a skip around every block. Entry flow: two plain 3 x 3 convs, then three
       blocks that halve the grid (a max-pool on the branch, a 1 x 1 conv with stride 2 on the skip so the shapes match). Middle flow: eight
       identical blocks of three separable convs at 19 x 19 x 728 with identity skips. Exit flow: one more halving block, two separable convs to
       2,048 channels, average pool, one dense layer. Every separable conv is drawn as its two steps: a depth-wise 3 x 3 slice that works on one
       channel plane at a time, then a pointwise 1 x 1 box through every channel. Drawn to scale (one unit per cell, one per 16 channels); the
       view fits each step and zooms out to the whole block for the add. */
    (() => {
      const P = getKits(slide).P, C = getKits(slide).C;
      if (!P || !C) return;
      const {K, TONE, ease, f1, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, slider, wireSlider, gop} = P;
      const {COL, DX, DY} = C, B = TONE.b, G2 = "#23863f", KT = "#3fb65c", OR = "#c2410c", ORL = "#fdba74", LN = "#4b5a70", EMPTY = "#fbf8f0";
      const root = host("cn-xception", "xc1");
      if (!root) return;
      const cl = (v, a, b) => Math.max(a, Math.min(b, v)), cm = v => v.toLocaleString("en-US");
      const BLUE = COL.inp, DWC = "#c4e2dc", PWC = "#d4ebcb", POOLC = "#fde7c7", SKC = "#d6deea", RESC = "#c46a12", TEAL = "#0f766e", TEALL = "#5eead4";
      const IMG = FM && FM.imgs && FM.imgs.cat ? FM.imgs.cat.src : "";

      /* ---- geometry, to scale: one unit per cell of height or width, one unit per 16 channels of depth ---- */
      const CS = 1 / 16, VX0 = 44, VW = 912, SX = 500, SY = 322, LT = 204;
      const VS = [], mk = (c, hw, x, col, role) => { const d = Math.max(.3, c * CS), v = {c, hw, x, y: 0, f: hw, d, w: hw + DX * d, col: col || BLUE, role: role || "", op: 0}; VS.push(v); return v; };
      const ENDX = v => v.f + Math.min(DX * v.d, .7 * v.f);
      const OX = DX * 30, OY = DY * 30;
      const box = (vs, top) => ({x0: Math.min(...vs.map(v => v.x)), x1: Math.max(...vs.map(v => v.x + v.w)), y0: Math.min(top === undefined ? 1e9 : top, ...vs.map(v => v.y - v.f / 2 + DY * v.d - (v.role === "in" ? 30 : 0))), y1: Math.max(...vs.map(v => v.y + v.f / 2))});
      const fit = (vs, zc, top, W = 820, H = 192) => { const b = box(vs, top); return {x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, z: Math.min(W / (b.x1 - b.x0), H / (b.y1 - b.y0), zc || 6)}; };

      const OPS = [], BLK = [], TRUNK = [];
      const tI = mk(3, 299, 0, BLUE, "in"), t1 = mk(32, 149, 299 + 40 / .45 + 80), t2 = mk(64, 147, 0);
      t2.x = t1.x + t1.w + 90;
      OPS.push({k: "in", name: "input", wt: 1, prm: 0});
      OPS.push({k: "conv", name: "conv 1", src: tI, dst: t1, n: 3, st: 2, wt: 1.3, prm: 27 * 32 + 64, lab: ["$3 \\times 3$, stride 2", ""]}); t1.op = 1;
      OPS.push({k: "conv", name: "conv 2", src: t1, dst: t2, n: 3, st: 1, wt: 1.2, prm: 9 * 32 * 64 + 128, lab: ["$3 \\times 3$", ""]}); t2.op = 2;
      OPS[0].cam = fit([tI, t1], .6); OPS[1].cam = fit([tI, t1], .6); OPS[2].cam = fit([t1, t2], 64 / 147);
      TRUNK.push([tI, t1, 1], [t1, t2, 2]);
      let X = t2;
      const DEF = [["entry", [128, 128], 1, false], ["entry", [256, 256], 1, true], ["entry", [728, 728], 1, true], ...Array.from({length: 8}, () => ["middle", [728, 728, 728], 0, true]), ["exit", [728, 1024], 1, true]];
      const cnt = {entry: 0, middle: 0, exit: 0}, tot = {entry: 3, middle: 8, exit: 1};
      DEF.forEach(([flow, ks, down, relu1]) => { cnt[flow]++;
        const hw = X.hw, ho = down ? Math.floor((hw - 1) / 2) + 1 : hw, g = 1.3 * hw + 30, zc = 64 / hw, slow = flow !== "middle" || cnt.middle === 1 ? 1 : .55;
        const m = {flow, idx: cnt[flow], n: tot[flow], cin: X.c, ks, down, hw, ho, X, g, chain: [], id: BLK.length, name: `${flow === "exit" ? "x" : flow[0]}${cnt[flow]}`};
        let x = X.x + X.w + g, w = X.c, prev = X;
        m.i0 = OPS.length;
        ks.forEach((k, j) => { const D = mk(w, hw, x, DWC); x += D.w + g; const Pw = mk(k, hw, x, PWC); x += Pw.w + g;
          const relu = j > 0 || relu1;
          const sw = BLK.length === 0 && j === 0 ? 4 : slow < 1 ? .9 : 2.4;
          OPS.push({k: "dw", name: `${m.name} dw${j + 1}`, blk: m, src: prev, dst: D, n: 3, st: 1, wt: sw, prm: 9 * w, c: w, k2: k, lab: ["$3 \\times 3$", relu ? "ReLU, depth-wise" : "depth-wise"], cam: fit([prev, D], zc, undefined, 700, 128)});
          OPS.push({k: "conv", name: `${m.name} pw${j + 1}`, blk: m, src: D, dst: Pw, n: 1, st: 1, wt: sw, prm: w * k + 2 * k, c: w, k2: k, part: "pw", lab: ["$1 \\times 1$", "pointwise"], cam: fit([D, Pw], zc, undefined, 700, 128)});
          m.chain.push(D, Pw); prev = Pw; w = k; });
        if (down) { m.M = mk(w, ho, x, POOLC); x += m.M.w + g;
          OPS.push({k: "pool", name: `${m.name} pool`, blk: m, src: prev, dst: m.M, n: 3, st: 2, wt: 1 * slow, prm: 0, lab: ["max-pool $3 \\times 3$", "stride 2"], cam: fit([prev, m.M], zc)});
          m.chain.push(m.M); prev = m.M; }
        m.Y = mk(w, ho, x, BLUE); m.xa = m.Y.x - g / 2;
        const trunkTop = Math.min(...[X, ...m.chain].map(v => -v.f / 2 + DY * v.d));
        if (down) { m.S = mk(w, ho, m.M.x, SKC); m.S.y = trunkTop - ho / 2 - 10; m.yArc = m.S.y;
          OPS.push({k: "conv", name: `${m.name} skip`, blk: m, src: X, dst: m.S, n: 1, st: 2, wt: 1 * slow, prm: X.c * w + 2 * w, c: X.c, k2: w, part: "skip", cam: fit([X, m.S], zc)}); }
        else m.yArc = trunkTop - X.f / 2 - 8;
        m.camAll = fit([X, ...m.chain, m.Y, ...(m.S ? [m.S] : [])], 6, m.yArc - X.f / 2 - 2);
        OPS.push({k: "add", name: `${m.name} add`, blk: m, dst: m.Y, wt: 1.3 * slow, prm: 0, cam: m.camAll});
        m.i1 = OPS.length - 1;
        for (let j = m.i0; j <= m.i1; j++) OPS[j].dst.op = j;
        BLK.push(m); X = m.Y; });
      // exit flow, after the last block: two separable convs widen to 1,536 and 2,048 channels
      const tail = [];
      [1536, 2048].forEach((k, j) => { const hw = X.hw, g = 1.3 * hw + 30, zc = 64 / hw, D = mk(X.c, hw, X.x + X.w + g, DWC), Pw = mk(k, hw, 0, PWC); Pw.x = D.x + D.w + g;
        OPS.push({k: "dw", name: `x dw${j + 3}`, src: X, dst: D, n: 3, st: 1, wt: 2.4, prm: 9 * X.c, c: X.c, k2: k, lab: ["$3 \\times 3$", "depth-wise"], cam: fit([X, D], zc, undefined, 700, 128), flow: "exit"}); D.op = OPS.length - 1;
        OPS.push({k: "conv", name: `x pw${j + 3}`, src: D, dst: Pw, n: 1, st: 1, wt: 2.4, prm: X.c * k + 2 * k, c: X.c, k2: k, part: "pw", lab: ["$1 \\times 1$", "pointwise, ReLU"], cam: fit([D, Pw], zc, undefined, 700, 128), flow: "exit"}); Pw.op = OPS.length - 1;
        tail.push([X, D, OPS.length - 2], [D, Pw, OPS.length - 1]); X = Pw; });
      const yL = X, zH = Math.min(3.4, OPS[OPS.length - 1].cam.z * .75), VH = 130 / 2048 / zH, yH = -40 / zH;
      const tA = {n: 2048, x: yL.x + yL.w + 36 / zH, w: 12 / zH}, tF = {n: 1000, x: 0, w: 12 / zH}, tSm = {x: 0};
      tA.h = tA.n * VH; tF.h = tF.n * VH; tF.x = tA.x + tA.w + 78 / zH; tSm.x = tF.x + tF.w + 72 / zH;
      const camH = {x: (yL.x + tSm.x + 170 / zH) / 2, y: -30 / zH, z: zH};
      OPS.push({k: "gap", name: "avgpool", wt: 1.3, prm: 0, cam: camH}); tA.op = OPS.length - 1;
      OPS.push({k: "fc", name: "fc", wt: 1.3, prm: 2049000, cam: camH}); tF.op = OPS.length - 1;
      OPS.push({k: "soft", name: "softmax", wt: 1.2, prm: 0, cam: camH}); tSm.op = OPS.length - 1;
      const N = OPS.length - 1, TOTAL = OPS.reduce((s, o) => s + o.prm, 0), ENDW = tSm.x + 200 / zH;

      /* ---- the player's moves: input, entry stem, the entry blocks, middle flow 1-4 and 5-8, exit flow, head ---- */
      const MV = [[0, 0], [0, 2], [2, BLK[2].i1], [BLK[2].i1, BLK[6].i1], [BLK[6].i1, BLK[10].i1], [BLK[10].i1, tA.op - 1], [tA.op - 1, N]];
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

      /* ---- the separable conv made explicit: while a depth-wise or pointwise step runs, the two volumes it joins come apart into channel
         slices (channels 1, 2, 3, a gap, the last), every slice with its own kernel for the depth-wise step, a needle through all slices for the
         pointwise one; they stack back when it is done ---- */
      let EXPV = null;
      const KC = ["#0f766e", "#7c3aed", "#c2410c", "#be185d"], KCL = ["#5eead4", "#c4b5fd", "#fdba74", "#f9a8d4"], UL = Math.hypot(DX, DY), UV = [DX / UL, DY / UL];
      const chsOf = v => v.c <= 4 ? Array.from({length: v.c}, (_, k) => k) : [0, 1, 2, v.c - 1];
      const slOffs = v => { const z = cam.z, sp = Math.min(cl(v.f * z * .32, 12, 30), EXPV.spMax), e = EXPV.e;
        return chsOf(v).map((ch, k) => { const tr = ch / v.c, ex = (k + (k === 3 && v.c > 4 ? 1 : 0)) * sp; return [lerp(DX * v.d * z * tr, UV[0] * ex, e), lerp(DY * v.d * z * tr, UV[1] * ex, e)]; }); };
      const sliced = (v, Pn, cur) => { const z = cam.z, sx = Xs(v.x), f = v.f * z, sy = Ys(v.y) - f / 2, H = v.hw, M = H * H, n = cl(Pn, 0, M), rows = Math.floor(n / H), part = (n % H) / H, cz = f / H;
        const ch = chsOf(v), offs = slOffs(v), tx = UV[0] * 3, ty = UV[1] * 3, e = EXPV.e;
        let o = "";
        for (let k = ch.length - 1; k >= 0; k--) { const x = sx + offs[k][0], y = sy + offs[k][1], hl = EXPV.hl !== undefined && EXPV.d === v && EXPV.hl === k;
          o += `<path d="M${f1(x)} ${f1(y)}l${f1(tx)} ${f1(ty)}h${f1(f)}l${f1(-tx)} ${f1(-ty)}ZM${f1(x + f)} ${f1(y)}l${f1(tx)} ${f1(ty)}v${f1(f)}l${f1(-tx)} ${f1(-ty)}Z" fill="${n >= M ? shade(v.col, .25) : EMPTY}" stroke="${LN}" stroke-width=".6"/>`
            + R(x, y, f, f, EMPTY) + (rows ? R(x, y, f, cz * rows, v.col) : "") + (part > 0 && rows < H ? R(x, y + cz * rows, f * part, cz, v.col) : "")
            + R(x, y, f, f, "none", ` stroke="${hl ? KC[k] : LN}" stroke-width="${hl ? 2.2 : cur ? 1.3 : .9}"`);
          if (e > .5) o += small(x + f + 4, y + f + 2, `ch ${cm(ch[k] + 1)}`, 9.5, hl ? KC[k] : MUTED, hl ? "font-weight:700" : ""); }
        if (e > .5 && v.c > 4) { const a = offs[2], b = offs[3]; o += small(sx + (a[0] + b[0]) / 2 + f + 6, sy + (a[1] + b[1]) / 2 + f - 4, "&#8943;", 14, MUTED, "font-weight:700"); }
        return o; };
      const expK = (s, d, t, kind) => { if (!EXPV || EXPV.e < .99) return "";
        const z = cam.z, tt = EXPV.tt, sOff = slOffs(s), dOff = slOffs(d), sf = s.f * z, ef = d.f * z, sx = Xs(s.x), sy = Ys(s.y) - sf / 2, ox = Xs(d.x), oy = Ys(d.y) - ef / 2, sc = sf / s.hw, ec = ef / d.hw, os = Math.max(ec, Math.min(7, ef * .14));
        const cell = (x0, y0, ff, c0, r, c, sz) => [x0 + cl((c + .5) * c0 - sz / 2, 0, ff - sz), y0 + cl((r + .5) * c0 - sz / 2, 0, ff - sz)];
        let o = "";
        if (kind === "dw") { const {r, c} = lat(d.hw, tt), kz = Math.max(3 * sc, Math.min(12, sf * .26));
          for (let k = sOff.length - 1; k >= 0; k--) { const [kx, ky] = cell(sx + sOff[k][0], sy + sOff[k][1], sf, sc, r, c, kz), [qx, qy] = cell(ox + dOff[k][0], oy + dOff[k][1], ef, ec, r, c, os);
            o += R(kx, ky, kz, kz, KCL[k], ` fill-opacity=".85" stroke="${KC[k]}" stroke-width="1.6"`) + R(qx, qy, os, os, KC[k])
              + `<path d="M${f1(kx + kz)} ${f1(ky + kz / 2)}C${f1(kx + kz + 30)} ${f1(ky + kz / 2 - 18)} ${f1(qx - 24)} ${f1(qy - 16)} ${f1(qx)} ${f1(qy + os / 2)}" fill="none" stroke="${KC[k]}" stroke-width="1.2" stroke-dasharray="4 3"/>`; }
          return o; }
        const st = Math.min(15, Math.floor(tt * 16)), p = Math.floor(st / 4), j = Math.min(st % 4, dOff.length - 1), r = Math.round((p >> 1 ? .72 : .28) * (d.hw - 1)), c = Math.round((p & 1 ? .72 : .28) * (d.hw - 1)), ns = Math.max(sc, 6);
        const pts = sOff.map(([ax, ay]) => cell(sx + ax, sy + ay, sf, sc, r, c, ns)).map(([x, y]) => [x + ns / 2, y + ns / 2]);
        const [qx, qy] = cell(ox + dOff[j][0], oy + dOff[j][1], ef, ec, r, c, os), mx = (pts[0][0] + pts[pts.length - 1][0]) / 2, my = (pts[0][1] + pts[pts.length - 1][1]) / 2;
        EXPV.hl = j;
        return `<path d="M${pts.map(q => f1(q[0]) + " " + f1(q[1])).join("L")}" fill="none" stroke="${G2}" stroke-width="2.2"/>` + pts.map(([x, y]) => R(x - ns / 2, y - ns / 2, ns, ns, KT, ` stroke="${G2}" stroke-width="1.3"`)).join("")
          + `<path d="M${f1(mx)} ${f1(my)}C${f1(mx + 40)} ${f1(my - 30)} ${f1(qx - 30)} ${f1(qy - 24)} ${f1(qx + os / 2)} ${f1(qy + os / 2)}" fill="none" stroke="${KC[j]}" stroke-width="1.5" stroke-dasharray="4 3"/>` + R(qx, qy, os, os, KC[j]); };
      const vbox = (v, x, y, Pn, cur, alpha = 1) => { if (EXPV && EXPV.e > 0 && alpha === 1 && (v === EXPV.s || v === EXPV.d)) return sliced(v, v === EXPV.d ? Math.floor(EXPV.tt * v.hw * v.hw) : Pn, cur);
        const z = cam.z, sx = Xs(x), f = v.f * z, sy = Ys(y) - f / 2, dx = DX * v.d * z, dy = DY * v.d * z, sw = cur ? 1.5 : .9;
        if (sx > 1010 || sx + f + Math.max(dx, 2 * OX) < 30) return "";
        let o = "";
        if (v.role === "in") {
          [["b", "#2563eb"], ["g", "#16a34a"], ["r", "#dc2626"]].forEach(([ch, cc], k) => { const ox = sx + OX * (2 - k), oy = sy + OY * (2 - k);
            o += (IMG ? `<image href="${IMG}" x="${f1(ox)}" y="${f1(oy)}" width="${f1(f)}" height="${f1(f)}" preserveAspectRatio="none" filter="url(#xc-ch-${ch})"/>` : R(ox, oy, f, f, cc))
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
      /* an ordinary kernel (a box through every channel) or a pool window (on one channel), and the output cell */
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
      /* the depth-wise kernel: one 3 x 3 slice on one channel plane, the same plane in the output */
      const dwscan = (s, d, t) => { const z = cam.z, H = d.hw, {r, c, j, n} = lat(H, t), fr = (j + .5) / n, ch = Math.floor(fr * s.c);
        const sf = s.f * z, sc = sf / s.hw, sx = Xs(s.x) + DX * s.d * z * fr, sy = Ys(0) - sf / 2 + DY * s.d * z * fr;
        const ef = d.f * z, ec = ef / H, ox = Xs(d.x) + DX * d.d * z * fr, oy = Ys(0) - ef / 2 + DY * d.d * z * fr;
        const kz = Math.max(3 * sc, Math.min(12, sf * .28)), kx = sx + cl((c + .5) * sc - kz / 2, 0, sf - kz), ky = sy + cl((r + .5) * sc - kz / 2, 0, sf - kz);
        const os = Math.max(ec, Math.min(7, ef * .16)), qx = ox + cl((c + .5) * ec - os / 2, 0, ef - os), qy = oy + cl((r + .5) * ec - os / 2, 0, ef - os);
        return R(sx, sy, sf, sf, TEALL, ` fill-opacity=".14" stroke="${TEAL}" stroke-width="1.1" stroke-dasharray="4 3"`) + R(ox, oy, ef, ef, TEALL, ` fill-opacity=".14" stroke="${TEAL}" stroke-width="1.1" stroke-dasharray="4 3"`)
          + R(kx, ky, kz, kz, TEALL, ` fill-opacity=".75" stroke="${TEAL}" stroke-width="1.8"`)
          + `<path d="M${f1(kx + kz)} ${f1(ky + kz / 2)}C${f1(kx + kz + 34)} ${f1(ky + kz / 2 - 24)} ${f1(qx - 26)} ${f1(qy - 22)} ${f1(qx + os / 2)} ${f1(qy + os / 2)}" fill="none" stroke="${TEAL}" stroke-width="1.3" stroke-dasharray="4 3"/>`
          + R(qx, qy, os, os, TEAL) + small(sx + sf + 4, sy - 3, `channel ${ch + 1}`, 10.5, TEAL, "font-weight:650"); };

      /* labels (literal strings, so MathJax caches them) */
      const SHAPE = {"3x299": "$3 \\times 299 \\times 299$", "32x149": "$32 \\times 149 \\times 149$", "64x147": "$64 \\times 147 \\times 147$", "128x74": "$128 \\times 74 \\times 74$", "128x147": "$128 \\times 147 \\times 147$", "256x37": "$256 \\times 37 \\times 37$", "256x74": "$256 \\times 74 \\times 74$", "728x19": "$728 \\times 19 \\times 19$", "728x37": "$728 \\times 37 \\times 37$", "1024x10": "$1{,}024 \\times 10 \\times 10$", "1024x19": "$1{,}024 \\times 19 \\times 19$", "1536x10": "$1{,}536 \\times 10 \\times 10$", "2048x10": "$2{,}048 \\times 10 \\times 10$"};
      const KD1 = {64: "$1 \\times 1 \\times 64$", 128: "$1 \\times 1 \\times 128$", 256: "$1 \\times 1 \\times 256$", 728: "$1 \\times 1 \\times 728$", 1024: "$1 \\times 1 \\times 1{,}024$", 1536: "$1 \\times 1 \\times 1{,}536$"};
      const arrow = (x1, y1, x2, y2, c = "#9aa3b5") => { const a = Math.atan2(y2 - y1, x2 - x1), hx = x2 - 7 * Math.cos(a), hy = y2 - 7 * Math.sin(a);
        return `<path d="M${f1(x1)} ${f1(y1)}L${f1(hx)} ${f1(hy)}" stroke="${c}" stroke-width="1.3"/><path d="M${f1(x2)} ${f1(y2)}L${f1(hx - 3.6 * Math.sin(a))} ${f1(hy + 3.6 * Math.cos(a))}L${f1(hx + 3.6 * Math.sin(a))} ${f1(hy - 3.6 * Math.cos(a))}Z" fill="${c}"/>`; };
      const plus = (x, y, on) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="9.5" fill="${on ? "#fff4e6" : "#fff"}" stroke="${on ? RESC : INK}" stroke-width="${on ? 2 : 1.4}"/><path d="M${f1(x - 5)} ${f1(y)}h10M${f1(x)} ${f1(y - 5)}v10" stroke="${on ? RESC : INK}" stroke-width="1.8"/>`;
      const shapeLab = (v, cur) => { const cx = Xs(v.x + v.f / 2); if (cx < 20 || cx > 980) return "";
        return small(cx, Ys(v.y) + v.f * cam.z / 2 + 15, SHAPE[v.c + "x" + v.hw], 11, cur ? B[2] : MUTED, mid + (cur ? ";font-weight:650" : "")); };
      const opLab = (o, x1, x2, y0, on) => { if (!on || !o.lab) return ""; const [l1, l2] = o.lab, need = Math.max(l1.length > 14 ? 78 : 28, l2.length * 5.4) + 6;
        return x2 - x1 > need ? small((x1 + x2) / 2, y0 - 7, l1, 10, "#5b6577", mid) + (l2 ? small((x1 + x2) / 2, y0 + 15, l2, 10, "#5b6577", mid) : "") : ""; };
      const volP = (v, q) => { const p = cl(q - (v.op - 1), 0, 1), o = OPS[v.op];
        if (p >= 1) return v.hw * v.hw; if (p <= 0) return 0; if (o.k === "add") return Math.floor(cl((p - .4) / .5, 0, 1) * v.hw * v.hw);
        const L = lat(v.hw, p); return L.r * v.hw + L.c; };

      /* ---- one block: the chain of separable convs (and the pool), the skip arc (with its 1 x 1 conv), the add ---- */
      const block = (m, q, i, t) => { const z = cam.z, y0 = Ys(0);
        if (Xs(m.X.x) > 1010 || Xs(m.Y.x + m.Y.w) < 30) return {back: "", front: "", top: ""};
        const inside = i >= m.i0 && i <= m.i1, o0 = inside ? OPS[i] : null, adding = inside && o0.k === "add";
        let back = "", front = "", top = "";
        const seq = [m.X, ...m.chain];
        for (let k = 1; k < seq.length; k++) { const a = seq[k - 1], b = seq[k], x1 = Xs(a.x) + ENDX(a) * z + 4, x2 = Xs(b.x) - 5;
          if (x2 - x1 > 8) { back += arrow(x1, y0, x2, y0); if (!(EXPV && EXPV.d === b)) top += opLab(OPS[b.op], x1, x2, y0, inside); } }
        const last = seq[seq.length - 1], xa = Xs(m.xa), ya = Ys(m.yArc), xs = Xs(m.X.x + m.X.f / 2);
        back += `<path d="M${f1(Xs(last.x) + ENDX(last) * z + 4)} ${f1(y0)}H${f1(xa - 10)}" stroke="#9aa3b5" stroke-width="1.3"/>` + arrow(xa + 10, y0, Xs(m.Y.x) - 5, y0) + plus(xa, y0, adding);
        const arcC = adding ? RESC : "#9aa3b5", arcW = adding ? 1.8 : 1.3;
        if (m.S) { const sx = Xs(m.S.x), se = sx + ENDX(m.S) * z + 4;
          back += `<path d="M${f1(xs)} ${f1(y0 - m.X.f * z / 2 - 3)}V${f1(ya)}H${f1(sx - 12)}" fill="none" stroke="${arcC}" stroke-width="${arcW}"/>` + arrow(sx - 13, ya, sx - 5, ya, arcC)
            + `<path d="M${f1(se)} ${f1(ya)}H${f1(xa)}V${f1(y0 - 16)}" fill="none" stroke="${arcC}" stroke-width="${arcW}"/>` + arrow(xa, y0 - 17, xa, y0 - 10, arcC);
          if (inside) top += small((xs + sx) / 2, ya - 7, "skip: $1 \\times 1$, stride 2", 10, "#5b6577", mid); }
        else { back += `<path d="M${f1(xs)} ${f1(y0 - m.X.f * z / 2 - 3)}V${f1(ya)}H${f1(xa)}V${f1(y0 - 16)}" fill="none" stroke="${arcC}" stroke-width="${arcW}"/>` + arrow(xa, y0 - 17, xa, y0 - 10, arcC);
          if (inside) top += small((xs + xa) / 2, ya - 7, "skip: x as it is", 10, "#5b6577", mid); }
        const vol = v => { const p = cl(q - (v.op - 1), 0, 1), cur = inside && o0.dst === v && t < 1;
          if (inside) top += `<g opacity="${p > 0 ? 1 : .5}">${shapeLab(v, cur)}</g>`;
          const body = vbox(v, v.x, v.y, volP(v, q), cur); return p > 0 ? body : `<g opacity=".38">${body}</g>`; };
        back += m.chain.map(vol).join("") + (m.S ? vol(m.S) : "");
        if (inside) top += shapeLab(m.X, o0.src === m.X && t < 1);
        front += vol(m.Y);
        if (inside) {
          if (o0.k === "conv") front += o0.part === "pw" ? expK(o0.src, o0.dst, t, "pw") : scan(o0.src, o0.dst, o0.n, o0.st, t, false);
          if (o0.k === "pool") front += scan(o0.src, o0.dst, 3, 2, t, true);
          if (o0.k === "dw") front += expK(o0.src, o0.dst, t, "dw");
          if (adding) { const a = ease(cl(t / .45, 0, 1)), fade = .65 * (1 - cl((t - .45) / .45, 0, 1));
            if (fade > 0) { front += vbox(last, lerp(last.x, m.Y.x, a), 0, 1e9, false, fade);
              if (m.S) front += vbox(m.S, lerp(m.S.x, m.Y.x, a), lerp(m.S.y, 0, a), 1e9, false, fade);
              else { const L1 = -m.yArc, L2 = m.Y.x - m.X.x, s = a * (2 * L1 + L2);
                const gx = s < L1 ? m.X.x : s < L1 + L2 ? m.X.x + (s - L1) : m.Y.x, gy = s < L1 ? -s : s < L1 + L2 ? m.yArc : m.yArc + (s - L1 - L2);
                front += vbox(m.X, gx, gy, 1e9, false, fade); } } } }
        return {back, front, top}; };

      /* ---- the head ---- */
      const PRB = [.6, .13, .07, .05, .03];
      const headDraw = (q, i, t) => { const z = cam.z, pa = cl(q - (tA.op - 1), 0, 1), pf = cl(q - (tF.op - 1), 0, 1), ps = cl(q - (tSm.op - 1), 0, 1);
        if (Xs(tA.x) > 1010) return "";
        const ax = Xs(tA.x), aw = Math.max(8, tA.w * z), ah = tA.h * z, fx = Xs(tF.x), fw = Math.max(8, tF.w * z), fh = tF.h * z, yc = Ys(yH);
        let o = `<g opacity="${pa > 0 ? 1 : .38}">${R(ax, yc - ah / 2, aw, ah, EMPTY, ` rx="2"`)}${R(ax, yc - ah / 2, aw, ah * pa, mix("#ffffff", "#2f6f8f", .7), ` rx="2"`)}${R(ax, yc - ah / 2, aw, ah, "none", ` rx="2" stroke="${i === tA.op && t < 1 ? INK : "#b8c2d6"}" stroke-width="1.2"`)}`
          + small(ax + aw / 2, yc + ah / 2 + 16, "avg pool", 11, MUTED, mid) + small(ax + aw / 2, yc + ah / 2 + 31, "2,048", 11, MUTED, mid) + `</g>`
          + `<g opacity="${pf > 0 ? 1 : .38}">${R(fx, yc - fh / 2, fw, fh, EMPTY, ` rx="2"`)}${R(fx, yc - fh / 2, fw, fh * pf, mix("#ffffff", "#7c3aed", .7), ` rx="2"`)}${R(fx, yc - fh / 2, fw, fh, "none", ` rx="2" stroke="${i === tF.op && t < 1 ? INK : "#b8c2d6"}" stroke-width="1.2"`)}`
          + small(fx + fw / 2, yc + fh / 2 + 16, "fc", 11, MUTED, mid) + small(fx + fw / 2, yc + fh / 2 + 31, "1,000", 11, MUTED, mid) + `</g>`;
        o += arrow(Xs(yL.x) + ENDX(yL) * z + 5, Ys(0), ax - 4, Math.min(Ys(0), yc + ah / 2 - 4)) + arrow(ax + aw + 4, yc, fx - 5, yc) + arrow(fx + fw + 4, yc, Xs(tSm.x) - 4, yc);
        if (i === tA.op && t < 1) { const f = yL.f * z, sx = Xs(yL.x) + DX * yL.d * z * t, sy = Ys(0) - f / 2 + DY * yL.d * z * t;
          o += R(sx, sy, f, f, ORL, ` fill-opacity=".7" stroke="${OR}" stroke-width="1.6"`)
            + `<path d="M${f1(sx + f)} ${f1(sy + f / 2)}C${f1(sx + f + 30)} ${f1(sy - 20)} ${f1(ax - 30)} ${f1(yc - ah / 2 + ah * t - 20)} ${f1(ax - 2)} ${f1(yc - ah / 2 + ah * t)}" fill="none" stroke="${OR}" stroke-width="1.3" stroke-dasharray="4 3"/>`; }
        if (i === tF.op && t < 1) { const yy = yc - fh / 2 + fh * t; for (let k = 0; k <= 12; k++) o += `<path d="M${f1(ax + aw + 1)} ${f1(yc - ah / 2 + ah * k / 12)}L${f1(fx - 1)} ${f1(yy)}" stroke="#7c3aed" stroke-opacity=".28" stroke-width=".9"/>`; }
        if (ps > 0) { const x = Xs(tSm.x) + 4, y0 = yc - 50;
          o += small(x, y0 - 12, "probabilities, 1,000 classes", 11.5, MUTED);
          PRB.forEach((p, k) => { const w = 110 * p / PRB[0] * Math.min(1, ps * 1.4), yy = y0 + k * 19;
            o += R(x, yy, Math.max(1.5, w), 12, k ? "#c4b5fd" : "#7c3aed", ` rx="3"`) + gop(seg(ps, .5, 1), mono(x + w + 6, yy + 10.5, p.toFixed(2), 11.5, k ? MUTED : "#5b21b6", k ? "" : "font-weight:700")); }); }
        return o; };

      /* ---- top left: the kernel of the current step ---- */
      const slab = (gx, gy, n, Cn, lt, sd, fr, stc, cz) => { const f = n * cz, br = Cn > 6, nf = br ? 4 : Cn, gp = 1.6, tot2 = br ? nf + gp + 1 : nf, off = s => [gx + DX * cz * s, gy + DY * cz * s];
        const grid = (ax, ay) => { let g = ""; for (let k = 1; k < n; k++) g += `M${f1(ax + k * cz)} ${f1(ay)}v${f}M${f1(ax)} ${f1(ay + k * cz)}h${f}`; return g ? `<path d="${g}" stroke="#ffffffc0" stroke-width="1"/>` : ""; };
        const cub = (s0, s1) => { const [ax, ay] = off(s0), dx = DX * cz * (s1 - s0), dy = DY * cz * (s1 - s0);
          let g = `<path d="M${f1(ax)} ${f1(ay)}l${f1(dx)} ${f1(dy)}h${f}l${f1(-dx)} ${f1(-dy)}Z" fill="${lt}" stroke="${stc}" stroke-width="1"/>`
            + `<path d="M${f1(ax + f)} ${f1(ay)}l${f1(dx)} ${f1(dy)}v${f}l${f1(-dx)} ${f1(-dy)}Z" fill="${sd}" stroke="${stc}" stroke-width="1"/>`;
          for (let k = 1; k < s1 - s0; k++) { const [bx, by] = off(s0 + k); g += `<path d="M${f1(bx)} ${f1(by)}h${f}v${f}" fill="none" stroke="#ffffffb0" stroke-width=".9"/>`; }
          return g; };
        let o = "";
        if (br) { const [bx, by] = off(nf + gp), [ax, ay] = off(nf);
          o += cub(nf + gp, tot2) + R(bx, by, f, f, fr, ` stroke="${stc}" stroke-width="1"`) + grid(bx, by)
            + `<path d="M${f1(ax)} ${f1(ay)}L${f1(bx)} ${f1(by)}M${f1(ax + f)} ${f1(ay)}L${f1(bx + f)} ${f1(by)}M${f1(ax + f)} ${f1(ay + f)}L${f1(bx + f)} ${f1(by + f)}" stroke="${stc}" stroke-width="1" stroke-dasharray="2 2"/>`; }
        o += cub(0, nf) + R(gx, gy, f, f, fr, ` stroke="${stc}" stroke-width="1.2"`) + grid(gx, gy);
        const [ex, ey] = off(tot2);
        return o + small(gx - 7, gy + f / 2 + 4, String(n), 11, stc, end + ";font-weight:700") + small(gx + f / 2, gy + f + 15, String(n), 11, stc, mid + ";font-weight:700")
          + small(ex + f + 7, ey + f / 2 + 4, cm(Cn), 11, stc, "font-weight:700"); };
      const kcard = i => { const o0 = OPS[i], m = o0.blk, x = 54, y = 104, w = 300, h = 92;
        let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#ffffff" stroke="#d9deea"/>`;
        const txt = (tx, cap, math, l2, l3) => small(tx, y + 22, cap, 11, MUTED) + small(tx, y + 43, math, 13, INK, "font-weight:700") + small(tx, y + 63, l2, 11.5, "#3c4558") + small(tx, y + 82, l3, 11.5, MUTED);
        const k = (n, Cn, lt = mix(KT, "#ffffff", .3), sd = mix(KT, "#1d2130", .15), fr = KT, st = G2) => slab(x + 30, y + 46 - n * 9 / 2, n, Cn, lt, sd, fr, st, 9);
        if (o0.k === "in" || o0.name === "conv 1") return o + k(3, 3) + txt(x + 116, "kernel", "$3 \\times 3 \\times 3$", "32 kernels, stride 2, no padding", "864 weights, then ReLU");
        if (o0.name === "conv 2") return o + k(3, 32) + txt(x + 116, "kernel", "$3 \\times 3 \\times 32$", "64 kernels, no padding", "18,432 weights, then ReLU");
        if (o0.k === "dw") return o + k(3, 1, mix(TEALL, "#ffffff", .3), mix(TEALL, "#134e4a", .25), TEALL, TEAL) + txt(x + 116, "depth-wise: one per channel", "$3 \\times 3 \\times 1$", `${cm(o0.c)} kernels, one per channel`, `${cm(9 * o0.c)} weights`);
        if (o0.part === "pw") return o + k(1, o0.c) + txt(x + 116, "pointwise: mixes the channels", KD1[o0.c], `${cm(o0.k2)} kernels: ${cm(o0.c)} → ${cm(o0.k2)}`, `${cm(o0.c * o0.k2)} weights`);
        if (o0.part === "skip") return o + k(1, o0.c) + txt(x + 116, "skip kernel, stride 2", KD1[o0.c], `${cm(o0.k2)} kernels: ${cm(o0.c)} → ${cm(o0.k2)}`, `${cm(o0.c * o0.k2)} weights`);
        if (o0.k === "pool") return o + slab(x + 38, y + 33, 3, 1, mix(ORL, "#ffffff", .2), mix(ORL, "#7c2d12", .18), ORL, OR, 9) + txt(x + 116, "window, on one channel", "$3 \\times 3$", "max, stride 2, pad 1", "halves height and width");
        if (o0.k === "add") return o + plus(x + 52, y + 46, true) + txt(x + 116, "add", m.S ? "$W_s x + F(x)$" : "$x + F(x)$", "same shape: cell by cell", "no weights");
        if (o0.k === "gap") return o + txt(x + 16, "global average pool", "$2{,}048 \\times 10 \\times 10 \\to 2{,}048$", "each channel: the mean of its 100 cells", "no weights");
        if (o0.k === "fc") { const mw = 92, mh = 92 * 1000 / 2048;
          return o + R(x + 14, y + 46 - mh / 2, mw, mh, "#7c3aed", ` fill-opacity=".45" stroke="#7c3aed" stroke-width="1"`) + small(x + 14 + mw / 2, y + 46 + mh / 2 + 13, "to scale", 10.5, MUTED, mid)
            + txt(x + 116, "weights, out × in", "$1{,}000 \\times 2{,}048$", "1,000 class scores", "2,048,000 weights"); }
        return o + txt(x + 16, "softmax", "$1{,}000 \\to 1{,}000$", "scores to probabilities", "no weights; they sum to 1"); };

      /* ---- top right: what a separable conv saves (bars to scale against an ordinary 3 x 3 with the same channels) ---- */
      const spanel = (i, q) => { const x = 646, y = 104, w = 300, h = 92, o0 = OPS[i];
        let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#ffffff" stroke="#d9deea"/>`;
        let sp = o0.k === "dw" || o0.part === "pw" ? o0 : null;
        if (!sp && o0.blk) { for (let j = i; j >= o0.blk.i0; j--) if (OPS[j].k === "dw") { sp = OPS[j]; break; } }
        if (!sp) { const stem = i <= 2;
          return o + small(x + 14, y + 24, stem ? "entry flow" : "the head", 11, MUTED) + small(x + 14, y + 48, stem ? "two ordinary 3 × 3 convs, no padding:" : "after the exit flow, 2,048 channels:", 11.5, "#3c4558")
            + small(x + 14, y + 68, stem ? "299 → 149 → 147, then the blocks" : "average each, then one dense layer", 11.5, "#3c4558"); }
        const c = sp.c, k = sp.k2, dw = 9 * c, pw = c * k, full = 9 * c * k, L = 196 / full, bx = x + 90;
        o += small(x + 14, y + 20, `one separable conv, ${cm(c)} → ${cm(k)} channels`, 11, MUTED)
          + small(x + 14, y + 42, "ordinary $3 \\times 3$", 10.5, "#3c4558") + R(bx, y + 32, full * L, 12, "#e5e7eb", ` rx="2"`) + mono(bx + 4, y + 42, cm(full), 10, "#3c4558")
          + small(x + 14, y + 64, "separable", 10.5, "#3c4558") + R(bx, y + 54, dw * L, 12, TEALL) + R(bx + dw * L, y + 54, pw * L, 12, PWC, ` stroke="${G2}" stroke-width=".6"`)
          + mono(bx + (dw + pw) * L + 6, y + 64, cm(dw + pw), 10, INK, "font-weight:700")
          + R(x + 14, y + 76, 9, 9, TEALL, ` rx="2"`) + small(x + 27, y + 84, `depth-wise ${cm(dw)}`, 10, MUTED) + R(x + 140, y + 76, 9, 9, PWC, ` rx="2"`) + small(x + 153, y + 84, `pointwise ${cm(pw)}`, 10, MUTED);
        return o; };

      const NICE = [8, 16, 32, 64, 128, 256];
      const status = i => { const o0 = OPS[i], m = o0.blk, z = cam.z, L = NICE.find(v => v * z >= 40) || 256, len = L * z, x1 = 500 + len / 2;
        const where = m ? `${m.flow} flow, block ${m.idx} of ${m.n}` : i <= 2 ? "entry flow" : o0.flow === "exit" ? "exit flow" : "head";
        return small(500, 120, where, 12.5, INK, mid + ";font-weight:700") + small(500, 138, "drawn to scale: 1 unit per cell of height or width", 11, MUTED, mid)
          + small(500, 153, "and per 16 channels; the view zooms to fit each step", 11, MUTED, mid)
          + `<path d="M${f1(x1 - len)} 168v8M${f1(x1 - len)} 172H${f1(x1)}M${f1(x1)} 168v8" fill="none" stroke="${INK}" stroke-width="1.4"/>` + small(500, 190, `${L} cells, or ${cm(16 * L)} channels`, 11, MUTED, mid); };

      const mini = q => { const x0 = 156, w = 790, y = 452, kx = w / ENDW;
        let o = small(58, y + 12, "the whole network", 11, MUTED);
        const add = (xx, ww, hh, qi, col) => { o += `<rect class="xc-mm" data-q="${qi}" x="${f1(x0 + xx * kx)}" y="${f1(y + 8 - hh / 2)}" width="${f1(Math.max(2.5, ww * kx))}" height="${f1(hh)}" rx="1" fill="${q >= qi - 1e-6 ? col : "#d5dbe6"}" style="cursor:pointer"/>`; };
        VS.filter(v => v.y === 0).forEach(v => add(v.x, v.w, cl(v.f * .07, 3, 18), Math.max(0, v.op - 1), v.col === DWC ? "#4fae9f" : v.col === PWC ? "#7fbf73" : v.col === POOLC ? "#f59e0b" : "#6b8fc9"));
        add(tA.x, 8 / zH, 12, tA.op - 1, "#2f6f8f"); add(tF.x, 8 / zH, 8, tF.op - 1, "#7c3aed"); add(tSm.x, 60 / zH, 6, tSm.op - 1, "#7c3aed");
        const a = cl(cam.x + (VX0 - SX) / cam.z, 0, ENDW), b = cl(cam.x + (VX0 + VW - SX) / cam.z, 0, ENDW);
        return o + `<rect x="${f1(x0 + a * kx)}" y="${y - 3}" width="${f1(Math.max(6, (b - a) * kx))}" height="22" rx="5" fill="none" stroke="${B[2]}" stroke-width="1.6"/>`; };
      const fmtW = v => v >= 1e6 ? (v / 1e6).toFixed(2) + " M" : v >= 1e3 ? (v / 1e3).toFixed(1) + " K" : String(v);

      const fig = (q, e0) => { const i = cl(Math.ceil(q - 1e-9), 0, N), t = i === 0 ? 1 : q - (i - 1); cam = camAt(q);
        EXPV = null;
        if (q > 0 && t < 1 && (OPS[i].k === "dw" || OPS[i].part === "pw")) { const o = OPS[i], avail = Xs(o.dst.x) - Xs(o.src.x) - o.src.f * cam.z - 46;
          EXPV = {s: o.src, d: o.dst, e: t < .15 ? ease(t / .15) : t > .85 ? ease((1 - t) / .15) : 1, tt: cl((t - .15) / .7, 0, 1), kind: o.k, spMax: Math.max(8, avail / (4 * UV[0]))}; }
        const ci = q > 0 ? i : 1, z = cam.z;
        let back = "", front = "", tops = "";
        [...TRUNK, ...tail].forEach(([a, b, j]) => { const o = OPS[j], x1 = Xs(a.x) + (a.role === "in" ? a.f * z + 2 * OX + 10 : ENDX(a) * z + 4), x2 = Xs(b.x) - 5, yy = Ys(0), cur = i === j && t < 1 && q > 0;
          if (x2 > 0 && x1 < 1000 && x2 - x1 > 10) { back += arrow(x1, yy, x2, yy); if (!(EXPV && EXPV.d === b)) tops += opLab(o, x1, x2, yy, true); }
          const p = cl(q - (j - 1), 0, 1), body = vbox(b, b.x, 0, volP(b, q), cur);
          back += p > 0 ? body : `<g opacity=".38">${body}</g>`; if (Math.abs(i - j) <= 1 || (i <= 2 && j <= 2)) tops += `<g opacity="${p > 0 ? 1 : .5}">${shapeLab(b, cur)}</g>`;
          if (cur) front += o.k === "dw" ? expK(a, b, t, "dw") : o.part === "pw" ? expK(a, b, t, "pw") : scan(a, b, o.n, o.st, t, false); });
        back = vbox(tI, tI.x, 0, 0, false) + back; if (i <= 1) tops += shapeLab(tI, false);
        BLK.forEach(m => { const r = block(m, q, i, t); back += r.back; front += r.front; tops += r.top; });
        front += headDraw(q, i, t);
        if (EXPV && EXPV.e > .6) { const o = OPS[i], s = o.src, d = o.dst, x0 = Xs(s.x), x1 = Xs(d.x) + d.f * cam.z, yb = Math.max(Ys(s.y) + s.f * cam.z / 2, Ys(d.y) + d.f * cam.z / 2) + 36, hs = "paint-order:stroke;stroke:#ffffff;stroke-width:5px;stroke-linejoin:round";
          tops += o.k === "dw" ? small((x0 + x1) / 2, Math.min(428, yb), "depth-wise: one $3 \\times 3$ kernel per channel, the channels never mix", 12, TEAL, mid + ";font-weight:650;" + hs)
            : small((x0 + x1) / 2, Math.min(428, yb), `pointwise: each output channel is a weighted sum of all ${cm(o.c)} channels at one cell`, 12, G2, mid + ";font-weight:650;" + hs); }
        const wsum = OPS.slice(0, Math.floor(q + 1e-9) + 1).reduce((s, o) => s + o.prm, 0) + (i > 0 && t < 1 ? OPS[i].prm * t : 0);
        return gop(e0, `<g clip-path="url(#xc-lane)">${back}${front}${tops}<rect x="${VX0}" y="${LT}" width="${VW}" height="14" fill="url(#xc-fade)"/></g>`
          + `<rect x="${VX0}" y="96" width="${VW}" height="340" rx="10" fill="none" stroke="#e3e7ef"/>` + kcard(ci) + spanel(ci, q) + status(ci)
          + mono(944, 66, fmtW(Math.round(wsum)), 14, INK, end + ";font-weight:700") + small(944 - 8 - 7.6 * fmtW(Math.round(wsum)).length, 66, "parameters so far", 12, MUTED, end)
          + small(944, 83, "of " + fmtW(TOTAL) + " in all", 11.5, MUTED, end) + mini(q)); };

      const NAME = v => OPS[cl(Math.ceil(v - 1e-9), 0, N)].name;
      let uq = 0, user = false, prev = -2, sl = null;
      shell(root, "xc1", K.card("xc1", 30, 66, 940, 380) + `<defs><clipPath id="xc-lane"><rect x="${VX0}" y="${LT}" width="${VW}" height="${436 - LT}" rx="10"/></clipPath>`
        + `<linearGradient id="xc-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>`
        + ["r", "g", "b"].map((c, k) => `<filter id="xc-ch-${c}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${[0, 1, 2].map(j => [0, 1, 2, 3, 4].map(mm => +(j === k && mm === k)).join(" ")).join(" ")} 0 0 0 1 0"/></filter>`).join("")
        + `</defs>` + head(54, 98, "Xception, separable convolutions") + slider("xc1-q", 386, 70, 330, "Layer", 52, "t") + `<g class="h-p"></g>`, []);
      const BCODE = [2, 3, 4, 10, 11, 12, 14, 15, 17];
      const api = K.player({root, step: 1, code: [[23], [22, 23, 19, 20, 21], [24, 25, ...BCODE], [26, ...BCODE], [26, ...BCODE], [27, 28, ...BCODE], [29]],
        dur: DUR,
        rest: "Separable convolutions all the way: 3 entry blocks, 8 middle, 1 exit, a skip around each.",
        say: ["The input: a 299 × 299 RGB image, three channels.",
              "Entry flow: two ordinary 3 × 3 convs without padding, 299 → 149 → 147, 64 channels.",
              "Entry blocks: two separable convs and a max-pool each, a 1 × 1 skip with stride 2 so the shapes match: 147 → 74 → 37 → 19.",
              "Middle flow, blocks 1 to 4: three separable convs at 19 × 19 × 728, the input added back.",
              "Middle flow, blocks 5 to 8: the same, repeated.",
              "Exit flow: one more halving block to 10 × 10 × 1,024, then separable convs to 1,536 and 2,048.",
              "Average each of the 2,048 channels, a dense layer to 1,000 scores, softmax."],
        onReset: () => { uq = 0; user = false; prev = -2; if (sl) sl.set(0, true); },
        paint(a) { const mv = a.rest ? -1 : a.ph; if (mv !== prev) { prev = mv; user = false; }
          const q = user ? uq : mv < 0 ? 0 : qOf(mv, a.p(mv));
          if (!user && sl) sl.set(Math.round(q * 50) / 50, true);
          root.querySelector(".h-p").innerHTML = fig(q, user || mv !== 0 ? 1 : ease(seg(a.p(0), .02, .5))); }});
      sl = wireSlider(root, "xc1-q", {min: 0, max: N, value: 0, step: .02, fmt: NAME, onInput: v => { uq = v; user = true; api.paint(); }});
      root.addEventListener("click", ev => { const mm = ev.target.closest && ev.target.closest(".xc-mm"); if (!mm) return; ev.stopPropagation();
        uq = Math.max(0, +mm.dataset.q); user = true; if (sl) sl.set(uq, true); api.paint(); });
      api.paint();
    })();
    
}
