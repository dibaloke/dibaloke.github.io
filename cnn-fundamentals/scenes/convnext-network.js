import {getKits} from "./kit.js";
import FM from "./network-image.js";
export function initialize(slide) {
/* CN:C ConvNeXt-T end to end: a patchify stem (4 x 4, stride 4), four stages of 3, 3, 9 and 3 blocks at 96, 192, 384 and 768 channels,
       separate 2 x 2 stride-2 downsampling layers between them, average pool, LayerNorm and one dense layer. A block: a 7 x 7 depth-wise conv
       (shown with the channels pulled apart, one kernel per channel), LayerNorm over the channels of each cell (a column through the volume, which
       recolours as it is normalized), a 1 x 1 expand to four times the channels with GELU and a 1 x 1 project back (a needle through every
       channel into one output channel), layer scale, and the skip arc into the add. Drawn to scale (one unit per cell, one per 16 channels); the view
       fits each step and zooms out to the whole block for the add. */
    (() => {
      const P = getKits(slide).P, C = getKits(slide).C;
      if (!P || !C) return;
      const {K, TONE, ease, f1, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, slider, wireSlider, gop} = P;
      const {COL, DX, DY} = C, B = TONE.b, G2 = "#23863f", KT = "#3fb65c", OR = "#c2410c", ORL = "#fdba74", LN = "#4b5a70", EMPTY = "#fbf8f0";
      const root = host("cn-convnext", "cx1");
      if (!root) return;
      const cl = (v, a, b) => Math.max(a, Math.min(b, v)), cm = v => v.toLocaleString("en-US");
      const BLUE = COL.inp, DWC = "#c4e2dc", LNC = "#f6e3a8", EXC = "#d4ebcb", RESC = "#c46a12", TEAL = "#0f766e", TEALL = "#5eead4", AMB = "#b45309", AMBL = "#fcd34d";
      const IMG = FM && FM.imgs && FM.imgs.cat ? FM.imgs.cat.src : "";

      /* ---- geometry, to scale: one unit per cell of height or width, one unit per 16 channels of depth ---- */
      const CS = 1 / 16, VX0 = 44, VW = 912, SX = 500, SY = 322, LT = 204;
      const VS = [], mk = (c, hw, x, col, role) => { const d = Math.max(.3, c * CS), v = {c, hw, x, y: 0, f: hw, d, w: hw + DX * d, col: col || BLUE, role: role || "", op: 0}; VS.push(v); return v; };
      const ENDX = v => v.f + Math.min(DX * v.d, .7 * v.f);
      const OX = DX * 30, OY = DY * 30;
      const box = (vs, top) => ({x0: Math.min(...vs.map(v => v.x)), x1: Math.max(...vs.map(v => v.x + v.w)), y0: Math.min(top === undefined ? 1e9 : top, ...vs.map(v => v.y - v.f / 2 + DY * v.d - (v.role === "in" ? 30 : 0))), y1: Math.max(...vs.map(v => v.y + v.f / 2))});
      const fit = (vs, zc, top, W = 820, H = 192) => { const b = box(vs, top); return {x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, z: Math.min(W / (b.x1 - b.x0), H / (b.y1 - b.y0), zc || 6)}; };

      const OPS = [], BLK = [], TRUNK = [];
      const tI = mk(3, 224, 0, BLUE, "in"), tS = mk(96, 56, 224 + 40 / .6 + 90);
      OPS.push({k: "in", name: "input", wt: 1, prm: 0});
      OPS.push({k: "conv", name: "patchify", src: tI, dst: tS, n: 4, st: 4, wt: 2, prm: 4704 + 192, lab: ["$4 \\times 4$, stride 4", "patchify, LN"]}); tS.op = 1;
      OPS[0].cam = OPS[1].cam = fit([tI, tS], .7);
      TRUNK.push([tI, tS, 1]);
      let X = tS;
      [[96, 3], [192, 3], [384, 9], [768, 3]].forEach(([c, n], si) => {
        if (si) { const hw = X.hw / 2, g = 1.3 * X.hw + 30, Dv = mk(c, hw, X.x + X.w + g, BLUE);
          OPS.push({k: "conv", name: `down ${si}`, src: X, dst: Dv, n: 2, st: 2, wt: 1.6, prm: 2 * X.c + 4 * X.c * c + c, cin: X.c, lab: ["$2 \\times 2$, stride 2", "LN, downsample"], cam: fit([X, Dv], 64 / X.hw), ds: si}); Dv.op = OPS.length - 1;
          TRUNK.push([X, Dv, OPS.length - 1]); X = Dv; }
        for (let b = 0; b < n; b++) {
          const hw = X.hw, g = 1.3 * hw + 30, zc = 64 / hw, full = b === 0, sw = full ? 1 : .5;
          const m = {s: si + 1, b: b + 1, n, c, hw, X, g, id: BLK.length, name: `${si + 1}.${b + 1}`};
          let x = X.x + X.w + g;
          m.D = mk(c, hw, x, DWC); m.D.col2 = LNC; x += m.D.w + g;
          m.E = mk(4 * c, hw, x, EXC); x += m.E.w + g;
          m.P = mk(c, hw, x, BLUE); x += m.P.w + g;
          m.Y = mk(c, hw, x, BLUE); m.xa = m.Y.x - g / 2;
          const vs = [X, m.D, m.E, m.P, m.Y], top = Math.min(...vs.map(v => -v.f / 2 + DY * v.d));
          m.yArc = top - X.f / 2 - 8;
          m.camAll = fit(vs, 6, m.yArc - X.f / 2 - 2);
          m.i0 = OPS.length;
          OPS.push({k: "dw", name: `${m.name} dw7`, blk: m, src: X, dst: m.D, n: 7, st: 1, wt: (full ? 3 : 1) * (si === 0 && b === 0 ? 1.3 : 1), prm: 49 * c + c, c, k2: c, lab: ["$7 \\times 7$", "depth-wise"], cam: fit([X, m.D], zc, undefined, 700, 128)});
          OPS.push({k: "ln", name: `${m.name} LN`, blk: m, src: m.D, dst: m.D, wt: full ? 1.8 : .6, prm: 2 * c, c, cam: fit([X, m.D], zc, undefined, 700, 128)}); m.D.lnop = OPS.length - 1;
          OPS.push({k: "conv", name: `${m.name} x4`, blk: m, src: m.D, dst: m.E, n: 1, st: 1, wt: full ? 2.4 : .8, prm: 4 * c * c + 4 * c, c, k2: 4 * c, part: "pw", lab: ["$1 \\times 1$", "expand, GELU"], cam: fit([m.D, m.E], zc, undefined, 700, 128)});
          OPS.push({k: "conv", name: `${m.name} proj`, blk: m, src: m.E, dst: m.P, n: 1, st: 1, wt: full ? 2.4 : .8, prm: 4 * c * c + c + c, c: 4 * c, k2: c, part: "pw", lab: ["$1 \\times 1$", "project, × γ"], cam: fit([m.E, m.P], 64 / hw, undefined, 700, 128)});
          OPS.push({k: "add", name: `${m.name} add`, blk: m, dst: m.Y, wt: full ? 1.4 : .6, prm: 0, cam: m.camAll});
          m.i1 = OPS.length - 1;
          [m.D, m.E, m.P, m.Y].forEach((v, j) => { v.op = m.i0 + [0, 2, 3, 4][j]; });
          BLK.push(m); X = m.Y; } });
      const yL = X, zH = Math.min(3.4, BLK[BLK.length - 1].camAll.z * 1.1), VH = 130 / 768 / zH, yH = -40 / zH;
      const tA = {n: 768, x: yL.x + yL.w + 40 / zH, w: 12 / zH}, tF = {n: 1000, x: 0, w: 12 / zH}, tSm = {x: 0};
      tA.h = tA.n * VH; tF.h = tF.n * VH; tF.x = tA.x + tA.w + 78 / zH; tSm.x = tF.x + tF.w + 72 / zH;
      const camH = {x: (yL.x + tSm.x + 170 / zH) / 2, y: -30 / zH, z: zH};
      OPS.push({k: "gap", name: "avgpool", wt: 1.3, prm: 1536, cam: camH}); tA.op = OPS.length - 1;
      OPS.push({k: "fc", name: "fc", wt: 1.3, prm: 769000, cam: camH}); tF.op = OPS.length - 1;
      OPS.push({k: "soft", name: "softmax", wt: 1.2, prm: 0, cam: camH}); tSm.op = OPS.length - 1;
      const N = OPS.length - 1, TOTAL = OPS.reduce((s, o) => s + o.prm, 0), ENDW = tSm.x + 200 / zH;

      /* ---- the player's moves: input, stem, the four stages (each with its downsampling), head ---- */
      const lastOf = s => BLK.filter(m => m.s === s).pop().i1;
      const MV = [[0, 0], [0, 1], [1, lastOf(1)], [lastOf(1), lastOf(2)], [lastOf(2), lastOf(3)], [lastOf(3), lastOf(4)], [lastOf(4), N]];
      const qOf = (mv, p) => { const [a, b] = MV[mv]; if (b <= a) return a; let acc = p * OPS.slice(a + 1, b + 1).reduce((s, o) => s + o.wt, 0);
        for (let i = a + 1; i <= b; i++) { if (acc <= OPS[i].wt) return i - 1 + acc / OPS[i].wt; acc -= OPS[i].wt; } return b; };
      const DUR = MV.map(([a, b], mv) => mv === 0 ? 2400 : Math.round(OPS.slice(a + 1, b + 1).reduce((s, o) => s + o.wt, 0) * 1000));

      /* ---- the view ---- */
      const camAt = q => { if (q <= 0) return OPS[0].cam; const i = cl(Math.ceil(q - 1e-9), 1, N), t = q - (i - 1), a = OPS[i - 1].cam, b = OPS[i].cam;
        if (a === b) return b; const u = ease(cl(t / .4, 0, 1));
        return {x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), u))}; };
      let cam = OPS[0].cam, QQ = 0, LNV = null;
      const Xs = x => SX + (x - cam.x) * cam.z, Ys = y => SY + (y - cam.y) * cam.z;
      const R = (x, y, w, h, fill, extra = "") => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, w))}" height="${f1(Math.max(0, h))}" fill="${fill}"${extra}/>`;
      const shade = (c, t) => mix(c, "#5b6b82", t);
      const colOf = v => v.lnop !== undefined && QQ >= v.lnop - 1e-9 ? v.col2 : v.col;

      /* ---- the depth-wise and pointwise steps made explicit: the two volumes come apart into channel slices (1, 2, 3, a gap, the last) ---- */
      let EXPV = null;
      const KC = ["#0f766e", "#7c3aed", "#c2410c", "#be185d"], KCL = ["#5eead4", "#c4b5fd", "#fdba74", "#f9a8d4"], UL = Math.hypot(DX, DY), UV = [DX / UL, DY / UL];
      const chsOf = v => v.c <= 4 ? Array.from({length: v.c}, (_, k) => k) : [0, 1, 2, v.c - 1];
      const slOffs = v => { const z = cam.z, sp = Math.min(cl(v.f * z * .32, 12, 30), EXPV.spMax), e = EXPV.e;
        return chsOf(v).map((ch, k) => { const tr = ch / v.c, ex = (k + (k === 3 && v.c > 4 ? 1 : 0)) * sp; return [lerp(DX * v.d * z * tr, UV[0] * ex, e), lerp(DY * v.d * z * tr, UV[1] * ex, e)]; }); };
      const sliced = (v, Pn, cur) => { const z = cam.z, sx = Xs(v.x), f = v.f * z, sy = Ys(v.y) - f / 2, H = v.hw, M = H * H, n = cl(Pn, 0, M), rows = Math.floor(n / H), part = (n % H) / H, cz = f / H, col = colOf(v);
        const ch = chsOf(v), offs = slOffs(v), tx = UV[0] * 3, ty = UV[1] * 3, e = EXPV.e;
        let o = "";
        for (let k = ch.length - 1; k >= 0; k--) { const x = sx + offs[k][0], y = sy + offs[k][1], hl = EXPV.hl !== undefined && EXPV.d === v && EXPV.hl === k;
          o += `<path d="M${f1(x)} ${f1(y)}l${f1(tx)} ${f1(ty)}h${f1(f)}l${f1(-tx)} ${f1(-ty)}ZM${f1(x + f)} ${f1(y)}l${f1(tx)} ${f1(ty)}v${f1(f)}l${f1(-tx)} ${f1(-ty)}Z" fill="${n >= M ? shade(col, .25) : EMPTY}" stroke="${LN}" stroke-width=".6"/>`
            + R(x, y, f, f, EMPTY) + (rows ? R(x, y, f, cz * rows, col) : "") + (part > 0 && rows < H ? R(x, y + cz * rows, f * part, cz, col) : "")
            + R(x, y, f, f, "none", ` stroke="${hl ? KC[k] : LN}" stroke-width="${hl ? 2.2 : cur ? 1.3 : .9}"`);
          if (e > .5) o += small(x + f + 4, y + f + 2, `ch ${cm(ch[k] + 1)}`, 9.5, hl ? KC[k] : MUTED, hl ? "font-weight:700" : ""); }
        if (e > .5 && v.c > 4) { const a = offs[2], b = offs[3]; o += small(sx + (a[0] + b[0]) / 2 + f + 6, sy + (a[1] + b[1]) / 2 + f - 4, "&#8943;", 14, MUTED, "font-weight:700"); }
        return o; };
      const expK = (s, d, t, kind, n) => { if (!EXPV || EXPV.e < .99) return "";
        const z = cam.z, tt = EXPV.tt, sOff = slOffs(s), dOff = slOffs(d), sf = s.f * z, ef = d.f * z, sx = Xs(s.x), sy = Ys(s.y) - sf / 2, ox = Xs(d.x), oy = Ys(d.y) - ef / 2, sc = sf / s.hw, ec = ef / d.hw, os = Math.max(ec, Math.min(7, ef * .14));
        const cell = (x0, y0, ff, c0, r, c, sz) => [x0 + cl((c + .5) * c0 - sz / 2, 0, ff - sz), y0 + cl((r + .5) * c0 - sz / 2, 0, ff - sz)];
        let o = "";
        if (kind === "dw") { const {r, c} = lat(d.hw, tt), kz = Math.max(n * sc, Math.min(18, sf * .34));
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
            o += (IMG ? `<image href="${IMG}" x="${f1(ox)}" y="${f1(oy)}" width="${f1(f)}" height="${f1(f)}" preserveAspectRatio="none" filter="url(#cx-ch-${ch})"/>` : R(ox, oy, f, f, cc))
              + R(ox, oy, f, f, "none", ` stroke="${cc}" stroke-width="1.3"`) + small(ox + f + 4, oy + f - 1, ch.toUpperCase(), 11, cc, "font-weight:700"); });
          return o; }
        const top = (w, fill) => `<path d="M${f1(sx)} ${f1(sy)}l${f1(dx)} ${f1(dy)}h${f1(w)}l${f1(-dx)} ${f1(-dy)}Z" fill="${fill}"/>`;
        const side = (h, fill) => `<path d="M${f1(sx + f)} ${f1(sy)}l${f1(dx)} ${f1(dy)}v${f1(h)}l${f1(-dx)} ${f1(-dy)}Z" fill="${fill}"/>`;
        const H = v.hw, M = H * H, lnNow = LNV && LNV.v === v, base = lnNow ? v.col : EMPTY, n = cl(lnNow ? LNV.P : Pn, 0, M), rows = Math.floor(n / H), part = (n % H) / H, cz = f / H, c = lnNow ? v.col2 : colOf(v);
        o += top(f, lnNow ? shade(v.col, .12) : EMPTY) + side(f, lnNow ? shade(v.col, .3) : EMPTY) + R(sx, sy, f, f, base);
        if (n > 0) { o += top(f * Math.min(1, n / H), shade(c, .12));
          if (rows) o += side(f * rows / H, shade(c, .3)) + R(sx, sy, f, cz * rows, c);
          if (part > 0 && rows < H) o += R(sx, sy + cz * rows, f * part, cz, c); }
        o += `<path d="M${f1(sx)} ${f1(sy)}l${f1(dx)} ${f1(dy)}h${f1(f)}l${f1(-dx)} ${f1(-dy)}ZM${f1(sx + f + dx)} ${f1(sy + dy)}v${f1(f)}l${f1(-dx)} ${f1(-dy)}" fill="none" stroke="${LN}" stroke-width="${sw}" stroke-linejoin="round"/>`
          + R(sx, sy, f, f, "none", ` stroke="${LN}" stroke-width="${sw}"`);
        return alpha < 1 ? `<g opacity="${f1(alpha)}">${o}</g>` : o; };

      const lat = (H, t) => { const G = Math.min(H, 3), n = G * G, j = cl(Math.floor(t * n), 0, n - 1); return {r: Math.round(Math.floor(j / G) * (H - 1) / (G - 1)), c: Math.round((j % G) * (H - 1) / (G - 1)), j, n}; };
      /* an ordinary kernel (stem, downsampling): a box through every channel, jumping by its own size (no overlap), and the output cell */
      const scan = (s, d, n, st, t) => { const z = cam.z, sx = Xs(s.x), sf = s.f * z, sy = Ys(s.y) - sf / 2, sc = sf / s.hw, ox = Xs(d.x), ef = d.f * z, oy = Ys(d.y) - ef / 2, H = d.hw, ec = ef / H;
        const {r, c} = lat(H, t), kz = Math.max(n * sc, Math.min(12, sf * .2));
        const kx = sx + cl(c * st * sc, 0, sf - kz), ky = sy + cl(r * st * sc, 0, sf - kz);
        const os = Math.max(ec, Math.min(7, ef * .16)), qx = ox + cl((c + .5) * ec - os / 2, 0, ef - os), qy = oy + cl((r + .5) * ec - os / 2, 0, ef - os);
        const dx = s.role === "in" ? 2 * OX : DX * s.d * z, dy = s.role === "in" ? 2 * OY : DY * s.d * z;
        return `<path d="M${f1(kx)} ${f1(ky)}l${f1(dx)} ${f1(dy)}h${f1(kz)}l${f1(-dx)} ${f1(-dy)}Z" fill="${KT}" fill-opacity=".55" stroke="${G2}" stroke-width="1.3"/>`
          + `<path d="M${f1(kx + kz)} ${f1(ky)}l${f1(dx)} ${f1(dy)}v${f1(kz)}l${f1(-dx)} ${f1(-dy)}Z" fill="${KT}" fill-opacity=".4" stroke="${G2}" stroke-width="1.3"/>`
          + R(kx, ky, kz, kz, KT, ` fill-opacity=".65" stroke="${G2}" stroke-width="1.7"`)
          + `<path d="M${f1(kx + kz)} ${f1(ky + kz / 2)}C${f1(kx + kz + 34)} ${f1(ky + kz / 2 - 24)} ${f1(qx - 26)} ${f1(qy - 22)} ${f1(qx + os / 2)} ${f1(qy + os / 2)}" fill="none" stroke="${G2}" stroke-width="1.3" stroke-dasharray="4 3"/>`
          + R(qx, qy, os, os, G2); };
      /* LayerNorm: at each cell, the column of all channels is normalized together (an amber column through the volume) */
      const lnscan = (v, t) => { const z = cam.z, sx = Xs(v.x), f = v.f * z, sy = Ys(v.y) - f / 2, sc = f / v.hw, {r, c} = lat(v.hw, t), kz = Math.max(sc, Math.min(8, f * .12)), dx = DX * v.d * z, dy = DY * v.d * z;
        const kx = sx + cl((c + .5) * sc - kz / 2, 0, f - kz), ky = sy + cl((r + .5) * sc - kz / 2, 0, f - kz);
        return `<path d="M${f1(kx)} ${f1(ky)}l${f1(dx)} ${f1(dy)}h${f1(kz)}l${f1(-dx)} ${f1(-dy)}Z" fill="${AMBL}" fill-opacity=".7" stroke="${AMB}" stroke-width="1.3"/>`
          + `<path d="M${f1(kx + kz)} ${f1(ky)}l${f1(dx)} ${f1(dy)}v${f1(kz)}l${f1(-dx)} ${f1(-dy)}Z" fill="${AMBL}" fill-opacity=".55" stroke="${AMB}" stroke-width="1.3"/>`
          + R(kx, ky, kz, kz, AMBL, ` stroke="${AMB}" stroke-width="1.7"`); };

      /* labels (literal strings, so MathJax caches them) */
      const SHAPE = {"3x224": "$3 \\times 224 \\times 224$", "96x56": "$96 \\times 56 \\times 56$", "192x28": "$192 \\times 28 \\times 28$", "384x14": "$384 \\times 14 \\times 14$", "384x56": "$384 \\times 56 \\times 56$", "768x7": "$768 \\times 7 \\times 7$", "768x28": "$768 \\times 28 \\times 28$", "1536x14": "$1{,}536 \\times 14 \\times 14$", "3072x7": "$3{,}072 \\times 7 \\times 7$"};
      const KD1 = {96: "$1 \\times 1 \\times 96$", 192: "$1 \\times 1 \\times 192$", 384: "$1 \\times 1 \\times 384$", 768: "$1 \\times 1 \\times 768$", 1536: "$1 \\times 1 \\times 1{,}536$", 3072: "$1 \\times 1 \\times 3{,}072$"};
      const KD2 = {96: "$2 \\times 2 \\times 96$", 192: "$2 \\times 2 \\times 192$", 384: "$2 \\times 2 \\times 384$"};
      const arrow = (x1, y1, x2, y2, c = "#9aa3b5") => { const a = Math.atan2(y2 - y1, x2 - x1), hx = x2 - 7 * Math.cos(a), hy = y2 - 7 * Math.sin(a);
        return `<path d="M${f1(x1)} ${f1(y1)}L${f1(hx)} ${f1(hy)}" stroke="${c}" stroke-width="1.3"/><path d="M${f1(x2)} ${f1(y2)}L${f1(hx - 3.6 * Math.sin(a))} ${f1(hy + 3.6 * Math.cos(a))}L${f1(hx + 3.6 * Math.sin(a))} ${f1(hy - 3.6 * Math.cos(a))}Z" fill="${c}"/>`; };
      const plus = (x, y, on) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="9.5" fill="${on ? "#fff4e6" : "#fff"}" stroke="${on ? RESC : INK}" stroke-width="${on ? 2 : 1.4}"/><path d="M${f1(x - 5)} ${f1(y)}h10M${f1(x)} ${f1(y - 5)}v10" stroke="${on ? RESC : INK}" stroke-width="1.8"/>`;
      const shapeLab = (v, cur) => { const cx = Xs(v.x + v.f / 2); if (cx < 20 || cx > 980) return "";
        return small(cx, Ys(v.y) + v.f * cam.z / 2 + 15, SHAPE[v.c + "x" + v.hw], 11, cur ? B[2] : MUTED, mid + (cur ? ";font-weight:650" : "")); };
      const opLab = (o, x1, x2, y0, on) => { if (!on || !o || !o.lab) return ""; const [l1, l2] = o.lab, need = Math.max(l1.length > 14 ? 78 : 28, l2.length * 5.4) + 6;
        return x2 - x1 > need ? small((x1 + x2) / 2, y0 - 7, l1, 10, "#5b6577", mid) + (l2 ? small((x1 + x2) / 2, y0 + 15, l2, 10, "#5b6577", mid) : "") : ""; };
      const volP = (v, q) => { const p = cl(q - (v.op - 1), 0, 1), o = OPS[v.op];
        if (p >= 1) return v.hw * v.hw; if (p <= 0) return 0; if (o.k === "add") return Math.floor(cl((p - .4) / .5, 0, 1) * v.hw * v.hw);
        const L = lat(v.hw, p); return L.r * v.hw + L.c; };

      /* ---- one block ---- */
      const block = (m, q, i, t) => { const z = cam.z, y0 = Ys(0);
        if (Xs(m.X.x) > 1010 || Xs(m.Y.x + m.Y.w) < 30) return {back: "", front: "", top: ""};
        const inside = i >= m.i0 && i <= m.i1, o0 = inside ? OPS[i] : null, adding = inside && o0.k === "add";
        let back = "", front = "", top = "";
        const seq = [m.X, m.D, m.E, m.P];
        for (let k = 1; k < seq.length; k++) { const a = seq[k - 1], b = seq[k], x1 = Xs(a.x) + ENDX(a) * z + 4, x2 = Xs(b.x) - 5;
          if (x2 - x1 > 8) { back += arrow(x1, y0, x2, y0); if (!(EXPV && EXPV.d === b)) top += opLab(OPS[b.op], x1, x2, y0, inside); } }
        const xa = Xs(m.xa), ya = Ys(m.yArc), xs = Xs(m.X.x + m.X.f / 2), arcC = adding ? RESC : "#9aa3b5", arcW = adding ? 1.8 : 1.3;
        back += `<path d="M${f1(Xs(m.P.x) + ENDX(m.P) * z + 4)} ${f1(y0)}H${f1(xa - 10)}" stroke="#9aa3b5" stroke-width="1.3"/>` + arrow(xa + 10, y0, Xs(m.Y.x) - 5, y0) + plus(xa, y0, adding)
          + `<path d="M${f1(xs)} ${f1(y0 - m.X.f * z / 2 - 3)}V${f1(ya)}H${f1(xa)}V${f1(y0 - 16)}" fill="none" stroke="${arcC}" stroke-width="${arcW}"/>` + arrow(xa, y0 - 17, xa, y0 - 10, arcC);
        if (inside) top += small((xs + xa) / 2, ya - 7, "skip: x as it is", 10, "#5b6577", mid);
        const vol = v => { const p = cl(q - (v.op - 1), 0, 1), cur = inside && o0.dst === v && t < 1;
          if (inside) top += `<g opacity="${p > 0 ? 1 : .5}">${shapeLab(v, cur)}</g>`;
          const body = vbox(v, v.x, v.y, volP(v, q), cur); return p > 0 ? body : `<g opacity=".38">${body}</g>`; };
        back += [m.D, m.E, m.P].map(vol).join("");
        if (inside) top += shapeLab(m.X, o0.src === m.X && t < 1);
        front += vol(m.Y);
        if (inside) {
          if (o0.k === "dw") front += expK(o0.src, o0.dst, t, "dw", 7);
          if (o0.k === "conv") front += expK(o0.src, o0.dst, t, "pw");
          if (o0.k === "ln" && t < 1) front += lnscan(m.D, t);
          if (adding) { const a = ease(cl(t / .45, 0, 1)), fade = .65 * (1 - cl((t - .45) / .45, 0, 1));
            if (fade > 0) { const L1 = -m.yArc, L2 = m.Y.x - m.X.x, s = a * (2 * L1 + L2);
              const gx = s < L1 ? m.X.x : s < L1 + L2 ? m.X.x + (s - L1) : m.Y.x, gy = s < L1 ? -s : s < L1 + L2 ? m.yArc : m.yArc + (s - L1 - L2);
              front += vbox(m.P, lerp(m.P.x, m.Y.x, a), 0, 1e9, false, fade) + vbox(m.X, gx, gy, 1e9, false, fade); } } }
        return {back, front, top}; };

      /* ---- the head ---- */
      const PRB = [.6, .13, .07, .05, .03];
      const headDraw = (q, i, t) => { const z = cam.z, pa = cl(q - (tA.op - 1), 0, 1), pf = cl(q - (tF.op - 1), 0, 1), ps = cl(q - (tSm.op - 1), 0, 1);
        if (Xs(tA.x) > 1010) return "";
        const ax = Xs(tA.x), aw = Math.max(8, tA.w * z), ah = tA.h * z, fx = Xs(tF.x), fw = Math.max(8, tF.w * z), fh = tF.h * z, yc = Ys(yH);
        let o = `<g opacity="${pa > 0 ? 1 : .38}">${R(ax, yc - ah / 2, aw, ah, EMPTY, ` rx="2"`)}${R(ax, yc - ah / 2, aw, ah * pa, mix("#ffffff", "#2f6f8f", .7), ` rx="2"`)}${R(ax, yc - ah / 2, aw, ah, "none", ` rx="2" stroke="${i === tA.op && t < 1 ? INK : "#b8c2d6"}" stroke-width="1.2"`)}`
          + small(ax + aw / 2, yc + ah / 2 + 16, "avg pool, LN", 11, MUTED, mid) + small(ax + aw / 2, yc + ah / 2 + 31, "768", 11, MUTED, mid) + `</g>`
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
        const k = (n, Cn, lt = mix(KT, "#ffffff", .3), sd = mix(KT, "#1d2130", .15), fr = KT, st = G2) => slab(x + 30, y + 46 - n * (n >= 5 ? 6 : 9) / 2, n, Cn, lt, sd, fr, st, n >= 5 ? 6 : 9);
        if (o0.k === "in" || o0.name === "patchify") return o + k(4, 3) + txt(x + 116, "kernel: patchify", "$4 \\times 4 \\times 3$", "96 kernels, stride 4: no overlap", "4,608 weights, then LN");
        if (o0.ds) return o + k(2, o0.cin) + txt(x + 116, "LN, then downsample", KD2[o0.cin], `${cm(2 * o0.cin)} kernels, stride 2`, `${cm(4 * o0.cin * 2 * o0.cin)} weights`);
        if (o0.k === "dw") return o + k(7, 1, mix(TEALL, "#ffffff", .3), mix(TEALL, "#134e4a", .25), TEALL, TEAL) + txt(x + 116, "depth-wise: one per channel", "$7 \\times 7 \\times 1$", `${cm(o0.c)} kernels, pad 3`, `${cm(49 * o0.c)} weights`);
        if (o0.k === "ln") return o + R(x + 40, y + 24, 14, 44, AMBL, ` stroke="${AMB}" stroke-width="1.4"`) + txt(x + 116, "LayerNorm, per cell", `${cm(o0.c)} channels at one cell`, "minus their mean, over their std,", "then a learned scale and shift");
        if (o0.part === "pw") return o + k(1, o0.c) + txt(x + 116, o0.c < o0.k2 ? "pointwise: expand × 4" : "pointwise: project back", KD1[o0.c], `${cm(o0.k2)} kernels: ${cm(o0.c)} → ${cm(o0.k2)}`, o0.c < o0.k2 ? `${cm(o0.c * o0.k2)} weights, then GELU` : `${cm(o0.c * o0.k2)} weights, then × γ`);
        if (o0.k === "add") return o + plus(x + 52, y + 46, true) + txt(x + 116, "add", "$x + \\gamma \\cdot F(x)$", "same shape: cell by cell", "no activation after it");
        if (o0.k === "gap") return o + txt(x + 16, "average pool, then LayerNorm", "$768 \\times 7 \\times 7 \\to 768$", "each channel: the mean of its 49 cells", "the LN: 768 scales and 768 shifts");
        if (o0.k === "fc") { const mh = 58, mw = 58 * 768 / 1000;
          return o + R(x + 14 + (64 - mw) / 2, y + 42 - mh / 2, mw, mh, "#7c3aed", ` fill-opacity=".45" stroke="#7c3aed" stroke-width="1"`) + small(x + 46, y + 42 + mh / 2 + 13, "to scale", 10.5, MUTED, mid)
            + txt(x + 116, "weights, out × in", "$1{,}000 \\times 768$", "1,000 class scores", "768,000 weights"); }
        return o + txt(x + 16, "softmax", "$1{,}000 \\to 1{,}000$", "scores to probabilities", "no weights; they sum to 1"); };

      /* ---- top right: what the current step does, in numbers or bars ---- */
      const LNIN = [2.4, -.6, 1.1, 3.2, -1.4, .3], LMU = LNIN.reduce((s, v) => s + v, 0) / 6, LSD = Math.sqrt(LNIN.reduce((s, v) => s + (v - LMU) ** 2, 0) / 6), LNOUT = LNIN.map(v => (v - LMU) / LSD);
      const rpanel = (i, q, t) => { const x = 646, y = 104, w = 300, h = 92, o0 = OPS[i], m = o0.blk;
        let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#ffffff" stroke="#d9deea"/>`;
        const txt3 = (a, b, c2) => o + small(x + 14, y + 24, a, 11, MUTED) + small(x + 14, y + 48, b, 11.5, "#3c4558") + small(x + 14, y + 68, c2, 11.5, "#3c4558");
        if (o0.k === "in" || o0.name === "patchify") return txt3("the stem: patchify", "non-overlapping 4 × 4 patches, stride 4,", "like a ViT's patch embedding: 56 × 56 × 96");
        if (o0.ds) return txt3(`downsampling ${o0.ds}`, "a layer of its own: LN, then a 2 × 2 conv", "with stride 2: half the grid, twice the channels");
        if (o0.k === "gap" || o0.k === "fc" || o0.k === "soft") return txt3("the head", "average each of the 768 channels,", "LayerNorm, then one dense layer");
        if (o0.k === "ln") { const bx = x + 20, by = y + 60, bw = 14, sc = 9; let g = "";
          LNIN.forEach((v, j) => { g += R(bx + j * (bw + 4), v > 0 ? by - v * sc : by, bw, Math.abs(v) * sc, "#cbd5e1"); });
          const on = cl((t - .2) / .6, 0, 1);
          LNOUT.forEach((v, j) => { g += R(bx + 150 + j * (bw + 4), v > 0 ? by - v * sc * 1.6 : by, bw, Math.abs(v) * sc * 1.6, j / 6 < on ? AMBL : "#f4f5f8", j / 6 < on ? ` stroke="${AMB}" stroke-width=".8"` : ""); });
          return o + small(x + 14, y + 20, "LayerNorm, one cell (illustrative numbers)", 11, MUTED) + g + `<path d="M${bx - 4} ${by}h${6 * (bw + 4)}M${bx + 146} ${by}h${6 * (bw + 4)}" stroke="#9aa3b5" stroke-width="1"/>`
            + arrow(bx + 112, by - 12, bx + 140, by - 12) + small(bx + 52, y + 84, "C values", 10, MUTED, mid) + small(bx + 202, y + 84, "mean 0, std 1", 10, AMB, mid); }
        // the block's channels, thin -> wide -> thin, and what the 7 x 7 depth-wise saves
        if (o0.k === "dw") { const c = o0.c, dw = 49 * c, full = 49 * c * c, L = 196 / full, bx = x + 90;
          return o + small(x + 14, y + 20, `7 × 7 on ${cm(c)} channels: depth-wise vs ordinary`, 11, MUTED) + small(x + 14, y + 44, "ordinary $7 \\times 7$", 10.5, "#3c4558") + R(bx, y + 34, full * L, 12, "#e5e7eb", ` rx="2"`) + mono(bx + 4, y + 44, cm(full), 10, "#3c4558")
            + small(x + 14, y + 66, "depth-wise", 10.5, "#3c4558") + R(bx, y + 56, Math.max(1.5, dw * L), 12, TEALL) + mono(bx + Math.max(1.5, dw * L) + 6, y + 66, cm(dw), 10, INK, "font-weight:700"); }
        const bars = [["x", m.c, BLUE, m.i0 - 1], ["depth-wise", m.c, DWC, m.D.op], ["expand", 4 * m.c, EXC, m.E.op], ["project", m.c, BLUE, m.P.op], ["+ skip", m.c, BLUE, m.Y.op]];
        const kx = 38 / (4 * m.c), base = y + 76, bw = 24, gap = (w - 28 - bars.length * bw) / (bars.length - 1);
        o += small(x + 14, y + 18, `block ${m.name}: channels, inverted bottleneck`, 11, MUTED);
        bars.forEach(([l, c, col, opi], j) => { const bx2 = x + 14 + j * (bw + gap), hh = Math.max(1.5, c * kx), on = q >= opi - 1e-9, cur = o0 === OPS[opi];
          o += R(bx2, base - hh, bw, hh, on ? col : "#eef1f6", ` stroke="${cur ? INK : on ? shade(col, .3) : "#d5dbe6"}" stroke-width="${cur ? 1.6 : 1}"`)
            + mono(bx2 + bw / 2, base - hh - 4, cm(c), 10, cur ? INK : MUTED, mid + (cur ? ";font-weight:700" : "")) + small(bx2 + bw / 2, base + 14, l, 10, cur ? INK : MUTED, mid); });
        return o; };

      const NICE = [8, 16, 32, 64, 128, 256];
      const status = i => { const o0 = OPS[i], m = o0.blk, z = cam.z, L = NICE.find(v => v * z >= 40) || 256, len = L * z, x1 = 500 + len / 2;
        const where = m ? `stage ${m.s}, block ${m.b} of ${m.n}` : o0.ds ? `downsampling ${o0.ds}` : i <= 1 ? "patchify stem" : "head";
        return small(500, 120, where, 12.5, INK, mid + ";font-weight:700") + small(500, 138, "drawn to scale: 1 unit per cell of height or width", 11, MUTED, mid)
          + small(500, 153, "and per 16 channels; the view zooms to fit each step", 11, MUTED, mid)
          + `<path d="M${f1(x1 - len)} 168v8M${f1(x1 - len)} 172H${f1(x1)}M${f1(x1)} 168v8" fill="none" stroke="${INK}" stroke-width="1.4"/>` + small(500, 190, `${L} cells, or ${cm(16 * L)} channels`, 11, MUTED, mid); };

      const mini = q => { const x0 = 156, w = 790, y = 452, kx = w / ENDW;
        let o = small(58, y + 12, "the whole network", 11, MUTED);
        const add = (xx, ww, hh, qi, col) => { o += `<rect class="cx-mm" data-q="${qi}" x="${f1(x0 + xx * kx)}" y="${f1(y + 8 - hh / 2)}" width="${f1(Math.max(2.5, ww * kx))}" height="${f1(hh)}" rx="1" fill="${q >= qi - 1e-6 ? col : "#d5dbe6"}" style="cursor:pointer"/>`; };
        VS.forEach(v => add(v.x, v.w, cl(v.f * .1, 3, 18), Math.max(0, v.op - 1), v.col === DWC ? "#4fae9f" : v.col === EXC ? "#7fbf73" : "#6b8fc9"));
        add(tA.x, 8 / zH, 12, tA.op - 1, "#2f6f8f"); add(tF.x, 8 / zH, 8, tF.op - 1, "#7c3aed"); add(tSm.x, 60 / zH, 6, tSm.op - 1, "#7c3aed");
        const a = cl(cam.x + (VX0 - SX) / cam.z, 0, ENDW), b = cl(cam.x + (VX0 + VW - SX) / cam.z, 0, ENDW);
        return o + `<rect x="${f1(x0 + a * kx)}" y="${y - 3}" width="${f1(Math.max(6, (b - a) * kx))}" height="22" rx="5" fill="none" stroke="${B[2]}" stroke-width="1.6"/>`; };
      const fmtW = v => v >= 1e6 ? (v / 1e6).toFixed(2) + " M" : v >= 1e3 ? (v / 1e3).toFixed(1) + " K" : String(v);

      const fig = (q, e0) => { const i = cl(Math.ceil(q - 1e-9), 0, N), t = i === 0 ? 1 : q - (i - 1); cam = camAt(q); QQ = q;
        EXPV = null; LNV = null;
        if (q > 0 && t < 1 && (OPS[i].k === "dw" || OPS[i].part === "pw")) { const o = OPS[i], avail = Xs(o.dst.x) - Xs(o.src.x) - o.src.f * cam.z - 46;
          EXPV = {s: o.src, d: o.dst, e: t < .15 ? ease(t / .15) : t > .85 ? ease((1 - t) / .15) : 1, tt: cl((t - .15) / .7, 0, 1), kind: o.k, spMax: Math.max(8, avail / (4 * UV[0]))}; }
        if (q > 0 && t < 1 && OPS[i].k === "ln") { const v = OPS[i].dst, L = lat(v.hw, t); LNV = {v, P: L.r * v.hw + L.c}; }
        const ci = q > 0 ? i : 1, z = cam.z;
        let back = "", front = "", tops = "";
        TRUNK.forEach(([a, b, j]) => { const o = OPS[j], x1 = Xs(a.x) + (a.role === "in" ? a.f * z + 2 * OX + 10 : ENDX(a) * z + 4), x2 = Xs(b.x) - 5, yy = Ys(0), cur = i === j && t < 1 && q > 0;
          if (x2 > 0 && x1 < 1000 && x2 - x1 > 10) { back += arrow(x1, yy, x2, yy); tops += opLab(o, x1, x2, yy, true); }
          const p = cl(q - (j - 1), 0, 1), body = vbox(b, b.x, 0, volP(b, q), cur);
          back += p > 0 ? body : `<g opacity=".38">${body}</g>`; if (Math.abs(i - j) <= 1) tops += `<g opacity="${p > 0 ? 1 : .5}">${shapeLab(b, cur)}</g>`;
          if (cur) front += scan(a, b, o.n, o.st, t); });
        back = (i > 2 ? `<g opacity=".22">${vbox(tI, tI.x, 0, 0, false)}</g>` : vbox(tI, tI.x, 0, 0, false)) + back; if (i <= 1) tops += shapeLab(tI, false);
        BLK.forEach(m => { const r = block(m, q, i, t); back += r.back; front += r.front; tops += r.top; });
        front += headDraw(q, i, t);
        if (EXPV && EXPV.e > .6) { const o = OPS[i], s = o.src, d = o.dst, x0 = Xs(s.x), x1 = Xs(d.x) + d.f * cam.z, yb = Math.max(Ys(s.y) + s.f * cam.z / 2, Ys(d.y) + d.f * cam.z / 2) + 36, hs = "paint-order:stroke;stroke:#ffffff;stroke-width:5px;stroke-linejoin:round";
          tops += o.k === "dw" ? small((x0 + x1) / 2, Math.min(428, yb), "depth-wise: one $7 \\times 7$ kernel per channel, the channels never mix", 12, TEAL, mid + ";font-weight:650;" + hs)
            : small((x0 + x1) / 2, Math.min(428, yb), `pointwise: each output channel is a weighted sum of all ${cm(o.c)} channels at one cell`, 12, G2, mid + ";font-weight:650;" + hs); }
        if (LNV) { const v = LNV.v, hs = "paint-order:stroke;stroke:#ffffff;stroke-width:5px;stroke-linejoin:round";
          tops += small(Xs(v.x + v.f / 2), Math.min(428, Ys(0) + v.f * cam.z / 2 + 36), "LayerNorm: the channels of each cell, normalized together", 12, AMB, mid + ";font-weight:650;" + hs); }
        const wsum = OPS.slice(0, Math.floor(q + 1e-9) + 1).reduce((s, o) => s + o.prm, 0) + (i > 0 && t < 1 ? OPS[i].prm * t : 0);
        return gop(e0, `<g clip-path="url(#cx-lane)">${back}${front}${tops}<rect x="${VX0}" y="${LT}" width="${VW}" height="14" fill="url(#cx-fade)"/></g>`
          + `<rect x="${VX0}" y="96" width="${VW}" height="340" rx="10" fill="none" stroke="#e3e7ef"/>` + kcard(ci) + rpanel(ci, q, t) + status(ci)
          + mono(944, 66, fmtW(Math.round(wsum)), 14, INK, end + ";font-weight:700") + small(944 - 8 - 7.6 * fmtW(Math.round(wsum)).length, 66, "parameters so far", 12, MUTED, end)
          + small(944, 83, "of " + fmtW(TOTAL) + " in all", 11.5, MUTED, end) + mini(q)); };

      const NAME = v => OPS[cl(Math.ceil(v - 1e-9), 0, N)].name;
      let uq = 0, user = false, prev = -2, sl = null;
      shell(root, "cx1", K.card("cx1", 30, 66, 940, 380) + `<defs><clipPath id="cx-lane"><rect x="${VX0}" y="${LT}" width="${VW}" height="${436 - LT}" rx="10"/></clipPath>`
        + `<linearGradient id="cx-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>`
        + ["r", "g", "b"].map((c, k) => `<filter id="cx-ch-${c}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${[0, 1, 2].map(j => [0, 1, 2, 3, 4].map(mm => +(j === k && mm === k)).join(" ")).join(" ")} 0 0 0 1 0"/></filter>`).join("")
        + `</defs>` + head(54, 98, "ConvNeXt-T, a modernized ResNet") + slider("cx1-q", 386, 70, 330, "Layer", 52, "t") + `<g class="h-p"></g>`, []);
      const BCODE = [6, 9, 10, 11, 12, 14];
      const api = K.player({root, step: 1, code: [[17], [17, 2, 3, 4], [18, 20, ...BCODE], [19, 20, ...BCODE], [19, 20, ...BCODE], [19, 20, ...BCODE], [21, 22]],
        dur: DUR,
        rest: "Patchify, then 3 + 3 + 9 + 3 blocks: 7 × 7 depth-wise, LayerNorm, expand ×4, project, add.",
        say: ["The input: a 224 × 224 RGB image, three channels.",
              "Patchify stem: a 4 × 4 conv with stride 4, non-overlapping patches, then LayerNorm: 96 × 56 × 56.",
              "Stage 1, three blocks: 7 × 7 depth-wise, LayerNorm, 1 × 1 to 384 with GELU, 1 × 1 back to 96, add.",
              "Downsample to 28 × 28 × 192, then stage 2: three blocks.",
              "Downsample to 14 × 14 × 384, then stage 3: nine blocks, about half the compute.",
              "Downsample to 7 × 7 × 768, then stage 4: three blocks.",
              "Average each channel, LayerNorm, a dense layer to 1,000 scores, softmax."],
        onReset: () => { uq = 0; user = false; prev = -2; if (sl) sl.set(0, true); },
        paint(a) { const mv = a.rest ? -1 : a.ph; if (mv !== prev) { prev = mv; user = false; }
          const q = user ? uq : mv < 0 ? 0 : qOf(mv, a.p(mv));
          if (!user && sl) sl.set(Math.round(q * 50) / 50, true);
          root.querySelector(".h-p").innerHTML = fig(q, user || mv !== 0 ? 1 : ease(seg(a.p(0), .02, .5))); }});
      sl = wireSlider(root, "cx1-q", {min: 0, max: N, value: 0, step: .02, fmt: NAME, onInput: v => { uq = v; user = true; api.paint(); }});
      root.addEventListener("click", ev => { const mm = ev.target.closest && ev.target.closest(".cx-mm"); if (!mm) return; ev.stopPropagation();
        uq = Math.max(0, +mm.dataset.q); user = true; if (sl) sl.set(uq, true); api.paint(); });
      api.paint();
    })();
    
}
