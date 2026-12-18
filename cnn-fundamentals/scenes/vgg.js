import {getKits} from "./kit.js";
import FM from "./network-image.js";
export function initialize(slide) {
/* CN:Y VGG-16 end to end: every layer computed in order, drawn to scale: one unit is one cell of height or width, or one channel,
       so the volumes turn from wide slabs into long thin rods; the view pans and zooms to fit the layer being computed.
       The window that computes each output covers its true 3 x 3 (or 2 x 2) cells; a close-up shows the real grid around it (zero padding
       included), a card the kernel and its dimensions, a mini-map the whole network. */
    (() => {
      const P = getKits(slide).P, C = getKits(slide).C;
      if (!P || !C) return;
      const {K, TONE, ease, f1, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, slider, wireSlider, gop} = P;
      const {COL, DX, DY} = C, B = TONE.b, G2 = "#23863f", KT = "#3fb65c", OR = "#c2410c", ORL = "#fdba74", LN = "#4b5a70", EMPTY = "#fbf8f0";
      const root = host("cn-vgg", "vg1");
      if (!root) return;

      /* ---- the network: every element in order ---- */
      const CFG = [64, 64, "M", 128, 128, "M", 256, 256, 256, "M", 512, 512, 512, "M", 512, 512, 512, "M"];
      const E = [{k: "in", hw: 224, c: 3, name: "input", w8: 0}];
      { let hw = 224, c = 3, b = 1, j = 1;
        for (const v of CFG) {
          if (v === "M") { hw /= 2; E.push({k: "pool", hw, c, b, name: "pool" + b, w8: 0}); b++; j = 1; }
          else { E.push({k: "conv", hw, c: v, cin: c, b, name: "conv" + b + "_" + j, w8: 9 * c * v + v}); c = v; j++; } } }
      E.push({k: "flat", n: 25088, name: "flatten", w8: 0});
      E.push({k: "fc", n: 4096, nin: 25088, name: "fc6", w8: 25088 * 4096 + 4096});
      E.push({k: "fc", n: 4096, nin: 4096, name: "fc7", w8: 4096 * 4096 + 4096});
      E.push({k: "fc", n: 1000, nin: 4096, name: "fc8", w8: 4096 * 1000 + 1000});
      E.push({k: "soft", n: 1000, name: "softmax", w8: 0});
      const N = E.length - 1, TOTAL = E.reduce((s, e) => s + e.w8, 0);

      const cl = (v, a, b) => Math.max(a, Math.min(b, v)), cm = v => v.toLocaleString("en-US");

      /* ---- world layout, to scale: one unit per cell of height or width and per channel (vectors on one scale of their own) ---- */
      const VH = 160 / 25088, VX0 = 44, VW = 912, SX = 500, SY = 313, LANE = 166, LT = 230, LB = 396;
      { let x = 0;
        E.forEach((e, i) => {
          if (e.hw) { e.f = e.hw; e.d = e.c; e.w = e.f + DX * e.d; e.yt = -e.f / 2 + DY * e.d - (e.k === "in" ? 30 : 0); e.yb = e.f / 2; }
          else if (e.k === "soft") { e.w = 150; e.yt = -55; e.yb = 55; }
          else { e.h = VH * e.n; e.w = 12; e.yt = -e.h / 2; e.yb = e.h / 2; }
          const nx = E[i + 1], gap = !nx ? 0 : nx.k === "pool" || e.k === "pool" ? 44 : nx.k === "conv" && e.k === "conv" ? 34 : 60;
          e.x = x; x += e.w + gap; });
        E.maxX = x; }

      /* ---- the view: fits the layer being computed and the one it reads, then pans and zooms to the next pair ---- */
      const fs = e => e.hw ? e.f : e.k === "soft" ? 110 : e.h;
      const pair = i => { const a = E[Math.max(0, i - 1)], b = E[Math.max(1, i)], yt = Math.min(a.yt, b.yt), yb = Math.max(a.yb, b.yb);
        if (!a.hw && !b.hw) { const x0 = a.x, x1 = b.x + b.w; return {x: (x0 + x1) / 2, y: (yt + yb) / 2, z: 1}; }
        const x0 = a.x, x1 = b.hw ? b.x + b.f : b.x + b.w, zw = 790 / (x1 - x0);
        let z = Math.min(zw, LANE / (yb - yt), 4);
        if (z * Math.min(fs(a), fs(b)) < 30) z = Math.min(zw, (b.hw ? 64 : 150) / Math.max(fs(a), fs(b)), 4);   // small faces: zoom on them, the long depth runs out of the top
        const ov = (yb - yt) * z > LANE + .5;
        return {x: (x0 + x1) / 2, y: ov ? yb - (LB - SY) / z : (yt + yb) / 2, z, ov}; };
      const camAt = q => { const i = cl(Math.ceil(q - 1e-9), 1, N), t = q - (i - 1);
        if (i === 1) return pair(1);
        const a = pair(i - 1), b = pair(i), u = ease(cl(t / .18, 0, 1));
        return {x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), u)), ov: a.ov || b.ov}; };
      let cam = pair(1);
      const X = x => SX + (x - cam.x) * cam.z, Y = y => SY + (y - cam.y) * cam.z, WV = e => Math.max(8, e.w * cam.z);

      /* ---- progress inside a layer: the first outputs cell by cell, then fast-forward through the rest ---- */
      const A = .45, SLOW = {conv: 4, pool: 3, fc: 3, flat: 3}, DW = 6;
      const PCACHE = {};
      const POS = i => { if (PCACHE[i]) return PCACHE[i]; const H = E[i].hw, G = H <= 7 ? H : 6, L = [[0, 0], [0, 1], [0, 2]];
        for (let v = 0; v < G; v++) for (let u = 0; u < G; u++) { const r = Math.round(v * (H - 1) / (G - 1)), c = Math.round(u * (H - 1) / (G - 1)); if (r === 0 && c <= 2) continue; L.push([r, c]); }
        return PCACHE[i] = L; };
      const pos = (i, t) => { const L = POS(i), H = E[i].hw; if (t >= 1) return {r: H - 1, c: H - 1, P: H * H, Z: H * H - 1};
        const [r, c] = L[cl(Math.floor(t * L.length), 0, L.length - 1)]; return {r, c, P: r * H + c, Z: r * H + c}; };
      const MOF = e => e.hw ? e.hw * e.hw : e.k === "flat" ? 512 : e.n;
      const prog = (i, t) => { const e = E[i], M = MOF(e), k = SLOW[e.k] || 1;
        if (t >= 1) return {P: M, Z: M - 1, fast: false};
        if (t <= 0) return {P: 0, Z: 0, fast: false};
        if (t < A) { const j = Math.min(k - 1, Math.floor(t / A * k)); return {P: j, Z: j, fast: false}; }
        const u = (t - A) / (1 - A), z = Math.min(DW - 1, Math.floor(u * DW));
        return {P: Math.min(M - 1, Math.floor(k + u * (M - k))), Z: Math.min(M - 1, Math.floor(k + (z + .5) / DW * (M - k))), fast: true}; };

      /* ---- drawing, in screen coordinates ---- */
      const shade = (c, t) => mix(c, "#5b6b82", t);
      const BASE = {conv: COL.inp, pool: "#fde7c7"};
      const IMG = FM && FM.imgs && FM.imgs.cat ? FM.imgs.cat.src : "";
      const ACT = Array.from({length: 49}, (_, i) => .25 + .75 * Math.abs(Math.sin(i * 12.9898 + 4.1)) ** 1.6);
      const OX = DX * 30, OY = DY * 30;   // the gap between the R, G and B slices of the input, in pixels (the true depth, 3, is too thin to see)
      const R = (x, y, w, h, fill, extra = "") => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${fill}"${extra}/>`;

      /* a volume: the face is height x width, the depth its channels; the next volume fills in raster order, one output position at a time */
      const vol = (i, t, cur) => { const e = E[i], z = cam.z, x = X(e.x), y = Y(-e.f / 2), f = e.f * z, dx = DX * e.d * z, dy = DY * e.d * z, sw = cur ? 1.5 : .9;
        if (x > 1000 || x + f + dx < 0) return "";
        const top = (w, fill) => `<path d="M${f1(x)} ${f1(y)}l${f1(dx)} ${f1(dy)}h${f1(w)}l${f1(-dx)} ${f1(-dy)}Z" fill="${fill}"/>`;
        const side = (h, fill) => `<path d="M${f1(x + f)} ${f1(y)}l${f1(dx)} ${f1(dy)}v${f1(h)}l${f1(-dx)} ${f1(-dy)}Z" fill="${fill}"/>`;
        const line = `<path d="M${f1(x)} ${f1(y)}l${f1(dx)} ${f1(dy)}h${f1(f)}l${f1(-dx)} ${f1(-dy)}ZM${f1(x + f + dx)} ${f1(y + dy)}v${f1(f)}l${f1(-dx)} ${f1(-dy)}" fill="none" stroke="${LN}" stroke-width="${sw}" stroke-linejoin="round"/>`
          + `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(f)}" height="${f1(f)}" fill="none" stroke="${LN}" stroke-width="${sw}"/>`;
        if (e.k === "in") { let o = "";
          [["b", "#2563eb"], ["g", "#16a34a"], ["r", "#dc2626"]].forEach(([ch, cc], k) => { const ox = x + OX * (2 - k), oy = y + OY * (2 - k);
            o += (IMG ? `<image href="${IMG}" x="${f1(ox)}" y="${f1(oy)}" width="${f1(f)}" height="${f1(f)}" preserveAspectRatio="none" filter="url(#vg-ch-${ch})"/>` : R(ox, oy, f, f, cc))
              + R(ox, oy, f, f, "none", ` stroke="${cc}" stroke-width="1.3"`) + small(ox + f + 4, oy + f - 1, ch.toUpperCase(), 11, cc, "font-weight:700"); });
          return o; }
        const c = BASE[e.k], H = e.hw, Pn = t >= 1 ? H * H : t <= 0 ? 0 : pos(i, t).P, rows = Math.floor(Pn / H), part = (Pn % H) / H, cz = f / H;
        let o = top(f, EMPTY) + side(f, EMPTY) + R(x, y, f, f, EMPTY);
        if (Pn > 0) { o += top(f * Math.min(1, Pn / H), shade(c, .12));                      // row 0 of every channel
          if (rows) o += side(cz * rows, shade(c, .3)) + R(x, y, f, cz * rows, c);         // the last column of every channel, and the rows done
          if (part > 0 && rows < H) o += R(x, y + cz * rows, f * part, cz, c); }
        if (cz >= 4) { let g = ""; for (let k = 1; k < H; k++) g += `M${f1(x + k * cz)} ${f1(y)}v${f1(f)}M${f1(x)} ${f1(y + k * cz)}h${f1(f)}`; o += `<path d="${g}" stroke="#00000014" stroke-width="1"/>`; }
        return o + line; };

      /* the window that computes element i: a kernel box through every channel of the volume it reads (an orange 2 x 2 window, on one channel, for a pool),
         jumping over the face while the output cell it writes lights up on the next volume; drawn at its true size, or enlarged when that is under a few pixels */
      const KMIN = (s, n) => { const sf = s.f * cam.z, kt = n * sf / s.hw; return {kt, kz: Math.max(kt, Math.min(14, sf * .3))}; };
      const scan = (i, t) => { const e = E[i], s = E[i - 1], pool = e.k === "pool", H = e.hw, {r, c} = pos(i, t), col = pool ? OR : G2, fil = pool ? ORL : KT, z = cam.z;
        const sx = X(s.x), sy = Y(-s.f / 2), sf = s.f * z, sc = sf / s.hw, ox = X(e.x), oy = Y(-e.f / 2), ef = e.f * z, ec = ef / H, n = pool ? 2 : 3, {kz} = KMIN(s, n);
        const cx = pool ? (2 * c + 1) * sc : (c + .5) * sc, cy = pool ? (2 * r + 1) * sc : (r + .5) * sc;
        const kx = sx + cl(cx - kz / 2, 0, sf - kz), ky = sy + cl(cy - kz / 2, 0, sf - kz);
        const os = Math.max(ec, Math.min(7, ef * .16)), qx = ox + cl((c + .5) * ec - os / 2, 0, ef - os), qy = oy + cl((r + .5) * ec - os / 2, 0, ef - os);
        const dx = pool ? 0 : s.k === "in" ? 2 * OX : DX * s.d * z, dy = pool ? 0 : s.k === "in" ? 2 * OY : DY * s.d * z;
        return `<path d="M${f1(kx)} ${f1(ky)}l${f1(dx)} ${f1(dy)}h${f1(kz)}l${f1(-dx)} ${f1(-dy)}Z" fill="${fil}" fill-opacity=".55" stroke="${col}" stroke-width="1.4"/>`
          + `<path d="M${f1(kx + kz)} ${f1(ky)}l${f1(dx)} ${f1(dy)}v${f1(kz)}l${f1(-dx)} ${f1(-dy)}Z" fill="${fil}" fill-opacity=".4" stroke="${col}" stroke-width="1.4"/>`
          + R(kx, ky, kz, kz, fil, ` fill-opacity=".65" stroke="${col}" stroke-width="1.8"`)
          + `<path d="M${f1(kx + kz)} ${f1(ky + kz / 2)}C${f1(kx + kz + 40)} ${f1(ky + kz / 2 - 30)} ${f1(qx - 30)} ${f1(qy - 26)} ${f1(qx + os / 2)} ${f1(qy + os / 2)}" fill="none" stroke="${col}" stroke-width="1.4" stroke-dasharray="4 3"/>`
          + R(qx, qy, os, os, col); };

      /* the flattened vector and the dense layers: bars whose length is their number of values, filled as the outputs are computed */
      const VC = e => e.k === "flat" ? "#6b8fc9" : e.n === 1000 ? "#7c3aed" : "#2f6f8f";
      const column = (i, t, cur) => { const e = E[i], h = e.h * cam.z, x = X(e.x), y0 = Y(-e.h / 2), w = WV(e), M = MOF(e), Pn = t >= 1 ? M : t <= 0 ? 0 : prog(i, t).P, col = VC(e);
        if (x > 1000 || x + w < 0) return "";
        let o = R(x, y0, w, h, EMPTY, ` rx="2"`);
        if (Pn > 0) o += R(x, y0, w, h * Pn / M, mix("#ffffff", col, .75), ` rx="2"`);
        o += R(x, y0, w, h, "none", ` rx="2" stroke="${cur ? INK : "#b8c2d6"}" stroke-width="${cur ? 1.5 : 1.1}"`);
        if (cur && Pn < M) o += R(x - 4, y0 + h * (Pn + .5) / M - 1, w + 8, 2, col);
        return o; };
      /* every input to the output being computed */
      const wires = (i, t) => { const e = E[i], s = E[i - 1], z = cam.z, {P} = prog(i, t), yy = Y(-e.h / 2) + e.h * z * (Math.min(P, e.n - 1) + .5) / e.n, x1 = X(s.x) + WV(s) + 1, x2 = X(e.x) - 1, ys = Y(-s.h / 2), hs = s.h * z;
        let o = ""; for (let q = 0; q <= 12; q++) o += `<path d="M${f1(x1)} ${f1(ys + hs * q / 12)}L${f1(x2)} ${f1(yy)}" stroke="#2f6f8f" stroke-opacity=".3" stroke-width=".9"/>`;
        return o; };
      /* flatten: channel k of the last volume becomes the k-th run of 49 values */
      const flatLink = (i, t) => { const s = E[i - 1], e = E[i], z = cam.z, {P} = prog(i, t), x1 = X(s.x) + s.f * z + 3, y1 = Y(0), x2 = X(e.x) - 2, y2 = Y(-e.h / 2) + e.h * z * (P + .5) / 512;
        return `<path d="M${f1(x1)} ${f1(y1)}C${f1(x1 + 50)} ${f1(y1)} ${f1(x2 - 50)} ${f1(y2)} ${f1(x2)} ${f1(y2)}" fill="none" stroke="#6b8fc9" stroke-width="1.4" stroke-dasharray="4 3"/>`; };
      const PR = [.71, .12, .06, .04, .02];
      const soft = (t) => { const e = E[N], x = X(e.x) + 8, y0 = Y(0) - 50; let o = small(x, y0 - 12, "probabilities, 1,000 classes", 11.5, MUTED);
        PR.forEach((p, q) => { const w = 118 * p / PR[0] * Math.min(1, t * 1.4), yy = y0 + q * 19;
          o += `<rect x="${f1(x)}" y="${f1(yy)}" width="${f1(Math.max(1.5, w))}" height="12" rx="3" fill="${q ? "#c4b5fd" : "#7c3aed"}"/>` + gop(seg(t, .5, 1), mono(x + w + 6, yy + 10.5, p.toFixed(2), 11.5, q ? MUTED : "#5b21b6", q ? "" : "font-weight:700")); });
        return o + small(x, y0 + 5 * 19 + 6, "&#8942;", 13, MUTED) + gop(seg(t, .8, 1), small(x, y0 + 5 * 19 + 26, "the largest is the prediction", 11.5, "#5b21b6", "font-weight:650")); };

      /* labels: what each element is, its shape, and a bracket over each block */
      const SHAPE = {"3x224": "$3 \\times 224 \\times 224$", "64x224": "$64 \\times 224 \\times 224$", "64x112": "$64 \\times 112 \\times 112$", "128x112": "$128 \\times 112 \\times 112$",
        "128x56": "$128 \\times 56 \\times 56$", "256x56": "$256 \\times 56 \\times 56$", "256x28": "$256 \\times 28 \\times 28$", "512x28": "$512 \\times 28 \\times 28$",
        "512x14": "$512 \\times 14 \\times 14$", "512x7": "$512 \\times 7 \\times 7$"};
      const SH = e => e.hw ? SHAPE[e.c + "x" + e.hw] : e.k === "flat" ? "25,088" : e.k === "fc" ? cm(e.n) : "1,000";
      const OPN = e => e.k === "in" ? "RGB image" : e.k === "conv" ? "conv $3 \\times 3$" : e.k === "pool" ? "max-pool" : e.k === "flat" ? "flatten" : e.k === "fc" ? e.name : "softmax";
      const lab = (i, cur) => { const e = E[i]; if (e.k === "soft") return "";
        const cx = e.hw ? X(e.x + e.f / 2) : X(e.x) + WV(e) / 2, yb = Y(e.yb);
        if (cx < -90 || cx > 1090) return "";
        return small(cx, yb + 18, OPN(e), 11.5, cur ? INK : "#5b6577", mid + (cur ? ";font-weight:700" : ";font-weight:600")) + small(cx, yb + 34, SH(e), 11, cur ? B[2] : MUTED, mid + (cur ? ";font-weight:650" : "")); };
      const blocks = () => { let o = "";
        for (let b = 1; b <= 5; b++) { const ids = E.map((e, i) => i).filter(i => E[i].b === b), a = E[ids[0]], z = E[ids[ids.length - 1]], top = Math.max(LT, Math.min(...ids.map(i => Y(E[i].yt)))) - 10, x0 = X(a.x), x1 = X(z.x + z.w);
          if (x1 < VX0 || x0 > VX0 + VW) continue;
          const v0 = Math.max(x0, VX0 + 12), v1 = Math.min(x1, VX0 + VW - 12);
          o += `<path d="M${f1(x0)} ${f1(top + 6)}V${f1(top)}H${f1(x1)}V${f1(top + 6)}" fill="none" stroke="#9aa3b5" stroke-width="1.2"/>`
            + (v1 - v0 > 150 && top - 16 >= 202 ? small((v0 + v1) / 2, top - 7, `block ${b}: ${ids.length - 1} conv, ${a.c}`, 12, "#3c4558", mid + ";font-weight:650") : ""); }
        return o; };
      const arrows = () => { let o = "", z = cam.z, y = Y(0); for (let i = 1; i <= N; i++) { const a = E[i - 1];
        const x1 = a.hw ? X(a.x) + (a.f + Math.min(DX * a.d, .7 * a.f)) * z + 5 : X(a.x) + WV(a) + 5, x2 = X(E[i].x) - 6;
        if (x2 - x1 < 12 || x2 < 0 || x1 > 1000) continue;
        o += `<path d="M${f1(x1)} ${f1(y)}H${f1(x2 - 6)}" stroke="#9aa3b5" stroke-width="1.3"/><path d="M${f1(x2)} ${f1(y)}l-7 -3.6v7.2Z" fill="#9aa3b5"/>`; } return o; };

      const mini = q => { const x0 = 156, w = 790, y = 452, k = w / E.maxX; let o = small(58, y + 12, "the whole network", 11, MUTED);
        E.forEach((e, i) => { const hh = e.hw ? cl(e.f * .085, 2.5, 19) : e.k === "soft" ? 6 : cl(e.h * .1, 3, 16), done = q >= i - 1e-6;
          o += `<rect class="vg-mm" data-i="${i}" x="${f1(x0 + e.x * k)}" y="${f1(y + 8 - hh / 2)}" width="${f1(Math.max(2.5, e.w * k))}" height="${f1(hh)}" rx="1" fill="${done ? (e.k === "pool" ? "#f59e0b" : e.k === "fc" || e.k === "flat" ? "#2f6f8f" : e.k === "soft" ? "#7c3aed" : "#6b8fc9") : "#d5dbe6"}" style="cursor:pointer"/>`; });
        const a = cl(cam.x + (VX0 - SX) / cam.z, 0, E.maxX), b = cl(cam.x + (VX0 + VW - SX) / cam.z, 0, E.maxX);
        return o + `<rect x="${f1(x0 + a * k)}" y="${y - 3}" width="${f1(Math.max(6, (b - a) * k))}" height="22" rx="5" fill="none" stroke="${B[2]}" stroke-width="1.6"/>`; };

      /* ---- top left: what computes the current layer, with its dimensions (literal strings, so MathJax caches them) ---- */
      const KDIM = {3: "$3 \\times 3 \\times 3$", 64: "$3 \\times 3 \\times 64$", 128: "$3 \\times 3 \\times 128$", 256: "$3 \\times 3 \\times 256$", 512: "$3 \\times 3 \\times 512$"};
      const FDIM = {fc6: "$4{,}096 \\times 25{,}088$", fc7: "$4{,}096 \\times 4{,}096$", fc8: "$1{,}000 \\times 4{,}096$"};
      /* a kernel 3 x 3 cells across and C channels deep, one slice per channel; past six slices the middle of the depth is cut (dashed) */
      const slab = (gx, gy, n, C, lt, sd, fr, st) => { const cz = 9, f = n * cz, br = C > 6, nf = br ? 4 : C, gp = 1.6, tot = br ? nf + gp + 1 : nf, off = s => [gx + DX * cz * s, gy + DY * cz * s];
        const grid = (ax, ay) => { let g = ""; for (let k = 1; k < n; k++) g += `M${f1(ax + k * cz)} ${f1(ay)}v${f}M${f1(ax)} ${f1(ay + k * cz)}h${f}`; return `<path d="${g}" stroke="#ffffffc0" stroke-width="1"/>`; };
        const cub = (s0, s1) => { const [ax, ay] = off(s0), dx = DX * cz * (s1 - s0), dy = DY * cz * (s1 - s0);
          let g = `<path d="M${f1(ax)} ${f1(ay)}l${f1(dx)} ${f1(dy)}h${f}l${f1(-dx)} ${f1(-dy)}Z" fill="${lt}" stroke="${st}" stroke-width="1"/>`
            + `<path d="M${f1(ax + f)} ${f1(ay)}l${f1(dx)} ${f1(dy)}v${f}l${f1(-dx)} ${f1(-dy)}Z" fill="${sd}" stroke="${st}" stroke-width="1"/>`;
          for (let k = 1; k < s1 - s0; k++) { const [bx, by] = off(s0 + k); g += `<path d="M${f1(bx)} ${f1(by)}h${f}v${f}" fill="none" stroke="#ffffffb0" stroke-width=".9"/>`; }
          return g; };
        let o = "";
        if (br) { const [bx, by] = off(nf + gp), [ax, ay] = off(nf);
          o += cub(nf + gp, tot) + `<rect x="${f1(bx)}" y="${f1(by)}" width="${f}" height="${f}" fill="${fr}" stroke="${st}" stroke-width="1"/>` + grid(bx, by)
            + `<path d="M${f1(ax)} ${f1(ay)}L${f1(bx)} ${f1(by)}M${f1(ax + f)} ${f1(ay)}L${f1(bx + f)} ${f1(by)}M${f1(ax + f)} ${f1(ay + f)}L${f1(bx + f)} ${f1(by + f)}" stroke="${st}" stroke-width="1" stroke-dasharray="2 2"/>`; }
        o += cub(0, nf) + `<rect x="${f1(gx)}" y="${f1(gy)}" width="${f}" height="${f}" fill="${fr}" stroke="${st}" stroke-width="1.2"/>` + grid(gx, gy);
        const [ex, ey] = off(tot);
        return o + small(gx - 7, gy + f / 2 + 4, String(n), 11, st, end + ";font-weight:700") + small(gx + f / 2, gy + f + 15, String(n), 11, st, mid + ";font-weight:700")
          + small(ex + f + 7, ey + f / 2 + 4, String(C), 11, st, "font-weight:700"); };
      const kcard = i => { const e = E[i], x = 54, y = 104, w = 300, h = 96;
        let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#ffffffee" stroke="#d9deea"/>`;
        const txt = (tx, cap, math, l2, l3) => small(tx, y + 24, cap, 11, MUTED) + small(tx, y + 45, math, 13, INK, "font-weight:700") + small(tx, y + 66, l2, 11.5, "#3c4558") + small(tx, y + 85, l3, 11.5, MUTED);
        if (e.k === "conv") return o + slab(x + 26, y + 38, 3, e.cin, mix(KT, "#ffffff", .3), mix(KT, "#1d2130", .15), KT, G2)
          + txt(x + 116, "kernel", KDIM[e.cin], `${cm(e.c)} kernels, stride 1, pad 1`, `${cm(e.w8)} parameters`);
        if (e.k === "pool") return o + slab(x + 34, y + 40, 2, 1, mix(ORL, "#ffffff", .2), mix(ORL, "#7c2d12", .18), ORL, OR)
          + txt(x + 116, "window, on one channel", "$2 \\times 2$", "max of each window, stride 2", "no weights");
        if (e.k === "fc") { const ms = 88 / 25088, mw = e.nin * ms, mh = e.n * ms;
          return o + R(x + 16, y + 50 - mh / 2, mw, Math.max(1.5, mh), "#2f6f8f", ` fill-opacity=".55" stroke="#2f6f8f" stroke-width="1"`)
            + small(x + 16 + mw / 2, y + 50 + mh / 2 + 15, "to scale", 10.5, MUTED, mid)
            + txt(x + 116, "weights, out × in", FDIM[e.name], e.n === 1000 ? "1,000 scores, no ReLU" : "sums all inputs, then ReLU", `${cm(e.w8)} parameters`); }
        if (e.k === "flat") return o + txt(x + 16, "flatten", "$512 \\times 7 \\times 7 \\to 25{,}088$", "no weights, nothing computed", "the same numbers, in one row");
        if (e.k === "soft") return o + txt(x + 16, "softmax", "$1{,}000 \\to 1{,}000$", "scores to probabilities", "no weights; they sum to 1");
        return ""; };

      /* ---- next to it: a close-up of the real grid, input cells (zero padding included) and output cells ---- */
      const zoom = (i, t) => { const e = E[i], x = 366, y = 104, w = 300, h = 96, cz = 10;
        let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#ffffffee" stroke="#d9deea"/>`;
        const right = (rx, l1, l2, l3, l4, c1 = MUTED) => small(rx, y + 30, l1, 11, c1, c1 === MUTED ? "" : "font-weight:650") + mono(rx, y + 50, l2, 12, INK, "font-weight:700") + mono(rx, y + 67, l3, 12, INK, "font-weight:700") + small(rx, y + 85, l4, 11, MUTED);
        if (e.hw) { const s = E[i - 1], pool = e.k === "pool", H = e.hw, Hi = s.hw, pr = pos(i, t), Z = pr.Z, r = Math.floor(Z / H), c = Z % H;
          const oR = pool ? 3 : 4, oC = pool ? 4 : 6, or0 = cl(r - 1, 0, H - oR), oc0 = cl(c - (pool ? 1 : 2), 0, H - oC), ir0 = pool ? 2 * or0 : or0 - 1, ic0 = pool ? 2 * oc0 : oc0 - 1, iR = 6, iC = 8;
          const px = x + 14, py = y + 28, col = pool ? OR : G2, fil = pool ? ORL : KT, n = pool ? 2 : 3, wr = pool ? 2 * r : r - 1, wc = pool ? 2 * c : c - 1;
          if (s.k === "in" && IMG) o += `<image href="${IMG}" x="${f1(px - ic0 * cz)}" y="${f1(py - ir0 * cz)}" width="${224 * cz}" height="${224 * cz}" preserveAspectRatio="none" style="image-rendering:pixelated" clip-path="url(#vg-zc)"/>`;
          for (let a = 0; a < iR; a++) for (let b2 = 0; b2 < iC; b2++) { const rr = ir0 + a, cc = ic0 + b2, gx = px + b2 * cz, gy = py + a * cz;
            o += rr < 0 || cc < 0 || rr >= Hi || cc >= Hi ? R(gx, gy, cz, cz, "#f1f3f7", ` stroke="#c3c9d6" stroke-width=".8" stroke-dasharray="2 1.5"`) + small(gx + 5, gy + 7.6, "0", 7.5, "#98a2b3", mid)
              : R(gx, gy, cz, cz, s.k === "in" ? "none" : BASE[s.k], ` stroke="#ffffff" stroke-width="1"`); }
          const wx = px + (wc - ic0) * cz, wy = py + (wr - ir0) * cz;
          o += R(wx, wy, n * cz, n * cz, fil, ` fill-opacity=".42" stroke="${col}" stroke-width="2"`);
          const qx = x + 134, qy = py + (iR - oR) * cz / 2;
          for (let a = 0; a < oR; a++) for (let b2 = 0; b2 < oC; b2++) { const k = (or0 + a) * H + oc0 + b2;
            o += R(qx + b2 * cz, qy + a * cz, cz, cz, k < Z ? BASE[e.k] : k === Z ? fil : EMPTY, k === Z ? ` stroke="${col}" stroke-width="2"` : ` stroke="${k < Z ? "#ffffff" : "#e2ddd0"}" stroke-width="1"`); }
          const ox = qx + (c - oc0 + .5) * cz, oy = qy + (r - or0) * cz;
          o += `<path d="M${f1(wx + n * cz)} ${f1(wy + 2)}C${f1(wx + n * cz + 22)} ${f1(wy - 16)} ${f1(ox)} ${f1(oy - 22)} ${f1(ox)} ${f1(oy - 1)}" fill="none" stroke="${col}" stroke-width="1.3" stroke-dasharray="3 2.5"/>`
            + small(px, y + 20, s.k === "in" ? "input, RGB" : "input", 11, MUTED) + small(qx, y + 20, "output", 11, MUTED)
            + right(x + 214, "output cell", "row " + r, "col " + c, `of ${H} × ${H}`);
          return o; }
        if (e.k === "fc") { const pr = t >= 1 ? {Z: e.n - 1, fast: false} : prog(i, t), L = 180 * e.nin / 25088;
          return o + small(x + 14, y + 24, "row j of the weights", 11, MUTED) + R(x + 14, y + 31, L, 7, "#2f6f8f", ` fill-opacity=".6"`)
            + small(x + 14, y + 56, `times the input, all ${cm(e.nin)}`, 11, MUTED) + R(x + 14, y + 63, L, 7, "#9fb8d9")
            + small(x + 14, y + 87, "multiply pairwise, add, + bias", 11, "#3c4558")
            + right(x + 214, pr.fast ? "fast-forward" : "output", "j = " + pr.Z, "", `of ${cm(e.n)}`, pr.fast ? "#2f6f8f" : MUTED); }
        if (e.k === "flat") { const pr = t >= 1 ? {Z: 511, fast: false} : prog(i, t), k = pr.Z, gz = 7, gx = x + 14, gy = y + 30, sc = 2.6, sx = x + 82;
          let g = "";
          for (let a = 0; a < 7; a++) for (let b2 = 0; b2 < 7; b2++) { const v = mix("#ffffff", "#6b8fc9", ACT[(a * 7 + b2 + k) % 49]);
            g += R(gx + b2 * gz, gy + a * gz, gz, gz, v, ` stroke="#ffffff" stroke-width=".6"`) + R(sx + (a * 7 + b2) * sc, gy + 20, sc, 9, v); }
          return o + g + small(gx, y + 22, "one channel, row by row", 11, MUTED)
            + `<path d="M${f1(gx + 53)} ${f1(gy + 24.5)}H${f1(sx - 8)}" stroke="#6b8fc9" stroke-width="1.3"/><path d="M${f1(sx - 3)} ${f1(gy + 24.5)}l-6 -3v6Z" fill="#6b8fc9"/>`
            + small(sx, gy + 46, "49 numbers per channel", 11, MUTED) + right(x + 222, pr.fast ? "fast-forward" : "channel", String(k), "", "of 512", pr.fast ? "#6b8fc9" : MUTED); }
        if (e.k === "soft") return o + small(x + 14, y + 26, "softmax, no weights", 11, MUTED) + small(x + 14, y + 48, "1,000 scores in, 1,000 probabilities out", 11.5, "#3c4558")
          + small(x + 14, y + 68, "none negative, and they add up to 1", 11.5, "#3c4558");
        return ""; };

      /* ---- top right: the scale ---- */
      const NICE = [4, 8, 16, 32, 64, 128, 256];
      const scaleBar = i => { const z = cam.z, vec = !E[i].hw, x1 = 946, y = 156, big = E[i].hw && i > 0 && (() => { const k = KMIN(E[i - 1], E[i].k === "pool" ? 2 : 3); return k.kz > k.kt * 1.05; })();
        let L, len, lbl;
        if (vec) { L = 8192; len = L * VH * z; lbl = "8,192 numbers"; }
        else { L = NICE.find(v => v * z >= 40) || 256; len = L * z; lbl = `${L} cells or channels`; }
        return small(x1, 120, "drawn to scale", 12, INK, end + ";font-weight:650") + small(x1, 136, "the view zooms to fit each layer", 11, MUTED, end)
          + `<path d="M${f1(x1 - len)} ${y - 4}v8M${f1(x1 - len)} ${y}H${x1}M${x1} ${y - 4}v8" fill="none" stroke="${INK}" stroke-width="1.4"/>` + small(x1, y + 18, lbl, 11, MUTED, end) + (big ? small(x1, y + 36, "kernel box enlarged; close-up exact", 11, MUTED, end) : ""); };
      const fmtW = v => v >= 1e6 ? (v / 1e6).toFixed(1) + " M" : v >= 1e3 ? (v / 1e3).toFixed(1) + " K" : String(v);

      const fig = (q, e0) => { const i = cl(Math.ceil(q - 1e-9), 0, N), t = i === 0 ? 1 : q - (i - 1); cam = camAt(q);
        let o = arrows();
        E.forEach((e, j) => { const pj = j === 0 ? 1 : cl(q - (j - 1), 0, 1), cur = j === i && q > 0 && t < 1, shown = j === 0 || pj > 0;
          const body = e.hw ? vol(j, pj, cur) : e.k === "soft" ? (pj > 0 ? soft(pj) : "") : column(j, pj, cur);
          if (body || e.k === "soft") o += `<g opacity="${shown ? 1 : .38}">${body}${lab(j, cur)}</g>`; });
        if (q > 0 && t < 1) { const e = E[i]; o += e.hw ? scan(i, t) : e.k === "fc" ? wires(i, t) : e.k === "flat" ? flatLink(i, t) : ""; }
        const ci = q > 0 ? i : 1, ct = q > 0 ? t : 0;
        const wsum = E.slice(0, Math.floor(q + 1e-9) + 1).reduce((s, e) => s + e.w8, 0) + (i > 0 && t < 1 ? E[i].w8 * t : 0);
        return gop(e0, `<g clip-path="url(#vg-lane)">${o}${cam.ov ? `<rect x="${VX0}" y="${LT}" width="${VW}" height="16" fill="url(#vg-fade)"/>` : ""}</g><g clip-path="url(#vg-clip)">${blocks()}</g>`
          + `<rect x="${VX0}" y="96" width="${VW}" height="340" rx="10" fill="none" stroke="#e3e7ef"/>` + kcard(ci) + zoom(ci, ct) + scaleBar(ci)
          + mono(944, 66, fmtW(Math.round(wsum)), 14, INK, end + ";font-weight:700") + small(944 - 8 - 7.6 * fmtW(Math.round(wsum)).length, 66, "parameters so far", 12, MUTED, end)
          + small(944, 83, "of " + fmtW(TOTAL) + " in all", 11.5, MUTED, end) + mini(q)); };

      const NAME = v => { const i = Math.max(0, Math.min(N, Math.ceil(v - 1e-9))); return v <= 0 ? "input" : E[i].name; };
      let uq = 0, user = false, prev = -2, sl = null;
      shell(root, "vg1", K.card("vg1", 30, 66, 940, 380) + `<defs><clipPath id="vg-clip"><rect x="${VX0}" y="202" width="${VW}" height="234" rx="10"/></clipPath><clipPath id="vg-lane"><rect x="${VX0}" y="${LT}" width="${VW}" height="${436 - LT}" rx="10"/></clipPath>`
        + `<linearGradient id="vg-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>`
        + ["r", "g", "b"].map((c, k) => `<filter id="vg-ch-${c}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${[0, 1, 2].map(j => [0, 1, 2, 3, 4].map(m => +(j === k && m === k)).join(" ")).join(" ")} 0 0 0 1 0"/></filter>`).join("") + `<clipPath id="vg-zc"><rect x="380" y="132" width="80" height="60"/></clipPath></defs>`
        + head(54, 98, "VGG-16, every layer in order") + slider("vg1-q", 386, 70, 330, "Layer", 52, "t") + `<g class="h-p"></g>`, []);
      const Q = [[0, 0], [0, 3], [3, 6], [6, 10], [10, 14], [14, 18], [18, 19], [19, 22], [22, 23]];
      const api = K.player({root, step: 1, code: [[22], [2, 11, 9], [2, 11, 9], [2, 11, 9], [3, 11, 9], [3, 11, 9, 16], [17], [18, 19, 20], [22]],
        dur: [2400, 10800, 10800, 14400, 14400, 14400, 3600, 7200, 3000],
        rest: "Thirteen 3 × 3 convolutions in five blocks, a pool after each, then three dense layers.",
        say: ["The input: a 224 × 224 colour image, three channels deep.",
              "Block 1: two 3 × 3 convs, 64 kernels; padding 1 keeps 224 × 224, a 2 × 2 pool halves it.",
              "Block 2: two convs with 128 kernels, 64 then 128 channels deep; the pool halves 112 to 56.",
              "Block 3: three convs with 256 kernels; the pool halves 56 to 28.",
              "Block 4: three convs with 512 kernels; the pool halves 28 to 14.",
              "Block 5: three more with 512; the last pool leaves 7 × 7 × 512.",
              "Flatten: the volume becomes one vector of 7 · 7 · 512 = 25,088 numbers.",
              "Three dense layers: 4,096, 4,096, then 1,000 scores; about 124 M of the 138 M parameters.",
              "Softmax turns the scores into probabilities that sum to 1; the largest is the prediction."],
        onReset: () => { uq = 0; user = false; prev = -2; if (sl) sl.set(0, true); },
        paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; }
          const q = user ? uq : k < 0 ? 0 : Q[k][0] + (Q[k][1] - Q[k][0]) * a.p(k);
          if (!user && sl) sl.set(Math.round(q * 50) / 50, true);
          root.querySelector(".h-p").innerHTML = fig(q, user || k !== 0 ? 1 : ease(seg(a.p(0), .02, .5))); }});
      sl = wireSlider(root, "vg1-q", {min: 0, max: N, value: 0, step: .02, fmt: NAME, onInput: v => { uq = v; user = true; api.paint(); }});
      root.addEventListener("click", ev => { const m = ev.target.closest && ev.target.closest(".vg-mm"); if (!m) return; ev.stopPropagation();
        uq = Math.max(0, +m.dataset.i); user = true; if (sl) sl.set(uq, true); api.paint(); });
      api.paint();
    })();
    
}
