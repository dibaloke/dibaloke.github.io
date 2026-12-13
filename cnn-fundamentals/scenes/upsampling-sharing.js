import { getKits } from "./kit.js";

/* CN:G making a grid larger (nearest, bilinear, transposed convolution), and what sharing one kernel buys (shift equivariance, far fewer weights) */
export function initialize(slide) {
  const { P, C } = getKits(slide);
  const {K, TONE, ease, f1, sans, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, chips, wireChips, slider, wireSlider, gop} = P;
  const {block, flat, nm, COL, DEFS, DX, DY, LINE, FC, EMPTY, G2, arrow, stage} = C, B = TONE.b, KT = "#3fb65c";

  /* ---------- upsampling without weights: copy the nearest cube, or mix the cubes around ---------- */
  (() => {
    const root = host("cn-up", "up1");
    if (!root) return;
    const IN = [[16, 32, 0], [48, 16, 32], [0, 48, 16]], CY = 250, s = 44, so = 30, ix = 90, iy = CY - 66, ox = 520, oy = CY - 90;
    let mode = "near", pos = 0, user = false, prev = -2, sl = null, mM = null;
    /* the input cubes an output index reads along one axis: [index, quarters] pairs */
    const ax = t => { if (mode === "near") return [[Math.floor(t / 2), 4]]; const src = Math.max(0, (t + .5) / 2 - .5), lo = Math.min(2, Math.floor(src)), hi = Math.min(2, lo + 1), w = Math.round((src - lo) * 4); return lo === hi || w === 0 ? [[lo, 4]] : [[lo, 4 - w], [hi, w]]; };
    const parts = q => { const o = []; ax(Math.floor(q / 6)).forEach(([j, wj]) => ax(q % 6).forEach(([i, wi]) => o.push([i, j, wi * wj]))); return o; }, val = q => parts(q).reduce((t, [i, j, w]) => t + w * IN[j][i], 0) / 16;
    const fig = st => { const pt = st.eK > 0 ? parts(st.pos) : [], hit = (i, j) => pt.some(r => r[0] === i && r[1] === j), n = Math.floor(st.done), pi = st.pos % 6, pj = Math.floor(st.pos / 6);
      let o = DEFS + C.cap(ix, iy, 3, 1, s, "small grid: $3 \\times 3$", B[2]) + block(ix, iy, 3, 3, 1, s, (i, j) => hit(i, j) ? mix(COL.inp, KT, .5) : COL.inp, {num: (i, j) => String(IN[j][i]), fs: 14, dots: hit});
      o += arrow(ix + 3 * s + 34, ox - 12, CY) + small((ix + 3 * s + ox) / 2 + 10, CY - 12, "× 2", 13.5, INK, mid + ";font-weight:650") + C.cap(ox, oy, 6, 1, so, "large grid: $6 \\times 6$", G2)
        + block(ox, oy, 6, 6, 1, so, (i, j) => { const q = j * 6 + i; return q < n ? (q === st.pos && st.eK > 0 ? KT : COL.out1) : EMPTY; }, {num: (i, j) => j * 6 + i < n ? String(val(j * 6 + i)) : null, fs: 12.5, ink: (i, j) => j * 6 + i === st.pos && st.eK > 0 && j * 6 + i < n ? "#fff" : "#1f2937", attr: (i, j) => `data-o="${j * 6 + i}" style="cursor:pointer"`});
      // where the new cube sits on the small grid, and the cubes it reads
      if (st.eK > 0) { const sx = mode === "near" ? pi / 2 + .25 : Math.min(2.5, Math.max(.5, (pi + .5) / 2)), sy = mode === "near" ? pj / 2 + .25 : Math.min(2.5, Math.max(.5, (pj + .5) / 2)), mx = ix + sx * s, my = iy + sy * s;
        o += gop(st.eK, pt.map(([i, j]) => `<path d="M${f1(mx)} ${f1(my)}L${ix + (i + .5) * s} ${iy + (j + .5) * s}" stroke="${G2}" stroke-width="1.4"/>`).join("") + `<circle cx="${f1(mx)}" cy="${f1(my)}" r="4.5" fill="${G2}" stroke="#fff" stroke-width="1.4"/>`
          + mono(ox + 90, oy + 6 * so + 30, pt.length === 1 ? "a copy of " + IN[pt[0][1]][pt[0][0]] : "(" + pt.map(([i, j, w]) => w + " × " + IN[j][i]).join(" + ") + ") ÷ 16 = " + val(st.pos), 13.5, INK, mid + ";font-weight:700")); }
      return o; };
    shell(root, "up1", K.card("up1", 30, 66, 940, 380) + head(54, 98, "Twice as high, twice as wide") + chips("md", [["near", "nearest"], ["bil", "bilinear"]], 566, 80, 12) + slider("up1-p", 590, 70, 356, "Position", 86, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[3], [4, 5], [4, 5], [6, 7]], dur: [4400, 4400, 2400, 2200], rest: "A decoder has to make grids larger again. The simplest ways have no weights at all.",
      say: ["Nearest: every cube of the small grid is copied into 2 by 2 cubes of the large one.", "Bilinear: each new cube mixes the cubes around its own place in the small grid.", "The closer a cube of the small grid is to the new cube, the larger its share of the mix.",
            "Nothing is learned in either. A convolution usually follows to clean up."],
      onReset: () => { mode = "near"; pos = 0; user = false; prev = -2; if (mM) mM("near"); if (sl) sl.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; mode = k <= 0 ? "near" : "bil"; pos = k === 2 ? 14 : k === 3 ? 35 : 0; if (mM) mM(mode); }
        let st; if (user) st = {pos, done: pos + 1, eK: 1}; else if (k < 0) st = {pos: 0, done: 0, eK: 0}; else if (k >= 2) st = {pos, done: 36, eK: k === 2 ? seg(a.p(2), .1, .5) : 0};
        else { const e = a.p(k); st = {pos: Math.min(35, Math.floor(e * 36)), done: Math.min(36, e * 36 + 1e-6), eK: e < 1 ? 1 : 0}; if (e > 0) st.done = Math.max(st.done, st.pos + 1); }
        if (!user && sl) sl.set(st.pos, true);
        root.querySelector(".h-p").innerHTML = fig(st); }});
    root.addEventListener("click", ev => { const t = ev.target.closest && ev.target.closest("[data-o]"); if (!t || !root.contains(t)) return; pos = +t.dataset.o; user = true; if (sl) sl.set(pos, true); api.paint(); });
    mM = wireChips(root, "md", v => { mode = v; user = true; api.paint(); }); mM("near");
    sl = wireSlider(root, "up1-p", {min: 0, max: 35, value: 0, step: 1, fmt: v => (Math.round(v) + 1) + " of 36", onInput: v => { pos = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- transposed convolution: every input cube stamps a whole kernel into the output, a stride apart; overlaps add ---------- */
  (() => {
    const root = host("cn-up", "up2");
    if (!root) return;
    const IN = [[1, 2], [3, 1]], KR = {2: [[1, 2], [0, 1]], 3: [[1, 0, 1], [0, 2, 0], [1, 0, 1]]}, CY = 250, s = 44, cs = 30, so = 34, ix = 70, iy = CY - 44, kx = 222, ox = 610;
    let KS = 2, uq = 0, user = false, prev = -2, sl = null, mK = null;
    const outv = (n, x, y) => { let t = 0, c = 0; for (let p = 0; p < n; p++) { const a = x - 2 * (p % 2), b = y - 2 * Math.floor(p / 2); if (a >= 0 && b >= 0 && a < KS && b < KS) { t += IN[Math.floor(p / 2)][p % 2] * KR[KS][b][a]; c++; } } return [t, c]; };
    const fig = q => { const M = KS + 2, n = Math.min(4, Math.floor(q)), e = q - n, p = Math.min(3, n), pi = p % 2, pj = Math.floor(p / 2), v = IN[pj][pi], ker = KR[KS], gh = KS * cs, gy = CY - gh / 2, oy = CY - M * so / 2, live = n < 4 && e > 0;
      const sx = kx + KS * cs + 86, sc = ker.map(r => r.map(u => u * v));
      let o = DEFS + C.cap(ix, iy, 2, 1, s, "small grid: $2 \\times 2$", B[2]) + block(ix, iy, 2, 2, 1, s, (i, j) => live && i === pi && j === pj ? mix(COL.inp, KT, .5) : COL.inp, {num: (i, j) => String(IN[j][i]), fs: 14})
        + (live ? `<rect x="${ix + pi * s}" y="${iy + pj * s}" width="${s}" height="${s}" fill="none" stroke="${G2}" stroke-width="2.6"/>` : "");
      o += C.cap(kx, gy, KS, 0, cs, "kernel", G2) + flat(kx, gy, ker, cs, COL.ker, {dots: true, fs: 13});
      o += gop(live ? seg(e, 0, .3) : 0, sans(kx + KS * cs + 22, CY + 6, "×", 17, INK, mid) + mono(kx + KS * cs + 46, CY + 5, String(v), 15, INK, mid + ";font-weight:700") + sans(kx + KS * cs + 68, CY + 6, "=", 17, INK, mid)
        + C.cap(sx, gy, KS, 0, cs, "one stamp", INK) + flat(sx, gy, sc, cs, "#fff", {fs: 13}));
      // the output so far, with the place of this stamp framed; cubes that more than one stamp has reached are darker
      o += C.cap(ox, oy, M, 1, so, M === 4 ? "large grid: $4 \\times 4$" : "large grid: $5 \\times 5$", G2)
        + block(ox, oy, M, M, 1, so, (i, j) => { const c = outv(n + (live && e > .85 ? 1 : 0), i, j)[1]; return c === 0 ? EMPTY : c === 1 ? COL.out1 : c === 2 ? "#8fd39b" : KT; }, {num: (i, j) => { const r = outv(n + (live && e > .85 ? 1 : 0), i, j); return r[1] ? String(r[0]) : null; }, fs: 13});
      if (live) { const tx = ox + 2 * pi * so, ty = oy + 2 * pj * so, m = ease(seg(e, .35, .85));
        o += `<rect x="${tx}" y="${ty}" width="${KS * so}" height="${KS * so}" fill="none" stroke="${G2}" stroke-width="2.6"/>`;
        if (e > .35 && e < .85) o += gop(.9, flat(lerp(sx, tx, m), lerp(gy, ty, m), sc, lerp(cs, so, m), "#fff", {fs: 13})); }
      return o; };
    shell(root, "up2", K.card("up2", 30, 66, 940, 380) + head(54, 98, "One cube, one stamp") + chips("ks", [["2", "kernel $2 \\times 2$"], ["3", "$3 \\times 3$"]], 566, 80, 12) + slider("up2-q", 590, 70, 356, "Stamp", 70, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 2, code: [[0, 1], [1], [3, 4], [5, 6]], dur: [3600, 3600, 5600, 2600], rest: "A convolution with stride 2 halves a grid. Its transpose doubles one, with weights.",
      say: ["Take one input cube, multiply the whole kernel by it, and put the result into the output.", "The next cube puts its stamp two cubes further on: that is the stride.", "Four cubes, four stamps: the small grid has become a larger one.",
            "With a 3 by 3 kernel the stamps overlap, and where they overlap they are added."],
      onReset: () => { KS = 2; uq = 0; user = false; prev = -2; if (mK) mK("2"); if (sl) sl.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; KS = k === 3 ? 3 : 2; if (mK) mK(String(KS)); }
        const q = user ? uq : k < 0 ? 0 : k === 0 ? a.p(0) : k === 1 ? 1 + a.p(1) : k === 2 ? 2 + 2 * a.p(2) : 4;
        if (!user && sl) sl.set(Math.round(q * 50) / 50, true);
        root.querySelector(".h-p").innerHTML = fig(q); }});
    mK = wireChips(root, "ks", v => { KS = +v; if (!user) { user = true; uq = 4; if (sl) sl.set(4, true); } api.paint(); }); mK("2");
    sl = wireSlider(root, "up2-q", {min: 0, max: 4, value: 0, step: .02, fmt: v => v >= 4 ? "all four" : "cube " + (Math.floor(v) + 1) + " of 4", onInput: v => { uq = v; user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- weight sharing itself: follow ONE weight of the kernel through the scan ----------
     The window visits 28 places. Shared: the kernel's nine numbers are the same at every place, so the marked weight multiplies a new cube each time and leaves a trail of 28 cubes on the feature.
     Not shared: every place has nine numbers of its own (the kernel panel changes as the window moves), and a weight is used exactly once.
     Click a weight to follow another one; the slider moves the window by hand. */
  (() => {
    const root = host("cn-share", "sh0");
    if (!root) return;
    const rnd = C.rnd, X = [0, 1, 2, 3, 4, 5].map(j => [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => Math.floor(rnd(j * 19 + i * 7 + 41) * 4))), KR = [[2, 0, -1], [1, 1, 0], [0, -1, 2]];
    const OWN = Array.from({length: 28}, (_, q) => KR.map((r, b) => r.map((w, a) => w + Math.floor(rnd(q * 17 + b * 5 + a * 3 + 9) * 3) - 1)));
    const s = 36, cs = 42, CY = 272, fx = 60, fy = CY - 3 * s, kx = 455, ky = CY - 1.5 * cs, ox = 637, oy = CY - 2 * s;
    let mode = "sh", pos = 0, wa = 0, wb = 0, user = false, prev = -2, sl = null, mM = null;
    const ker = (q, md) => md === "own" ? OWN[q] : KR, out = (q, md) => { const i = q % 7, j = Math.floor(q / 7), k = ker(q, md); let t = 0; for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) t += k[b][a] * X[j + b][i + a]; return t; };
    /* st: pos (where the window is), seen (how many places have been visited, counting this one), done (outputs written), eK (window there), eW (the followed weight is marked), md, a, b (the followed weight) */
    const fig = st => { const wi = st.pos % 7, wj = Math.floor(st.pos / 7), k = ker(st.pos, st.md), a = st.a, b = st.b, own = st.md === "own", n = Math.floor(st.done);
      const inW = (i, j) => st.eK > 0 && i >= wi && i < wi + 3 && j >= wj && j < wj + 3, now = (i, j) => st.eW > 0 && i === wi + a && j === wj + b;
      const trail = (i, j) => { if (st.eW <= 0) return false; const u = i - a, v = j - b; if (u < 0 || v < 0 || u > 6 || v > 3) return false; const q = v * 7 + u; return own ? q === st.pos : q < st.seen; };
      let o = DEFS + C.cap(fx, fy, 9, 1, s, "feature: $6 \\times 9$", B[2])
        + block(fx, fy, 9, 6, 1, s, (i, j) => now(i, j) ? KT : trail(i, j) ? mix(COL.inp, KT, .45) : inW(i, j) ? mix(COL.inp, COL.win, .75) : COL.inp, {sw: .9, fs: 14, num: (i, j) => String(X[j][i]), ink: (i, j) => now(i, j) ? "#fff" : "#1f2937", dots: (i, j) => inW(i, j) && !now(i, j)});
      o += gop(st.eK, `<rect x="${fx + wi * s}" y="${fy + wj * s}" width="${3 * s}" height="${3 * s}" fill="none" stroke="${G2}" stroke-width="2.8"/>`);
      /* the kernel of this place: nine cells, the followed one dark */
      o += arrow(fx + 9 * s + s * DX + 10, kx - 12, CY) + C.cap(kx, ky, 3, 0, cs, own ? "the kernel of this place" : "the kernel: 9 weights", G2);
      for (let v = 0; v < 3; v++) for (let u = 0; u < 3; u++) { const on = st.eW > 0 && u === a && v === b, d = `x="${kx + u * cs}" y="${f1(ky + v * cs)}" width="${cs}" height="${cs}"`;
        o += `<g data-w="${u},${v}" style="cursor:pointer"><rect ${d} fill="${on ? KT : COL.ker}" stroke="${LINE}"/>` + (on ? "" : `<rect ${d} fill="url(#cn-dots)"/>`) + mono(kx + u * cs + cs / 2, f1(ky + v * cs + cs / 2 + 5.6), nm(k[v][u]), 16, on ? "#fff" : "#1f2937", mid + ";font-weight:700;pointer-events:none") + `</g>`; }
      if (st.eW > 0) { const used = own ? 1 : st.seen, w = k[b][a], xv = X[wj + b][wi + a];
        o += gop(st.eW, `<rect x="${kx + a * cs}" y="${f1(ky + b * cs)}" width="${cs}" height="${cs}" fill="none" stroke="#17642c" stroke-width="2.8" pointer-events="none"/>`
          + `<path d="M${kx + a * cs + cs / 2} ${f1(ky + b * cs + cs / 2)}L${f1(fx + (wi + a + .5) * s)} ${f1(fy + (wj + b + .5) * s)}" stroke="#17642c" stroke-width="1.3" stroke-dasharray="3 3" opacity=".75" pointer-events="none"/>`
          + mono(kx + 1.5 * cs, f1(ky + 3 * cs + 26), nm(w) + " × " + xv + " = " + nm(w * xv), 14, "#17642c", mid + ";font-weight:700")
          + small(kx + 1.5 * cs, f1(ky + 3 * cs + 47), own ? "this weight is used once" : "this weight has met " + used + (used === 1 ? " cube" : " cubes"), 12.5, INK, mid + ";font-weight:650")); }
      /* the response */
      o += arrow(kx + 3 * cs + 10, ox - 12, CY) + C.cap(ox, oy, 7, 1, s, "response: $4 \\times 7$", G2)
        + block(ox, oy, 7, 4, 1, s, (i, j) => { const q = j * 7 + i; return q < n ? (q === st.pos && st.eK > 0 ? KT : COL.out1) : q === n ? mix(EMPTY, KT, st.done - n) : EMPTY; },
          {sw: .9, fs: 14, num: (i, j) => j * 7 + i < n ? nm(out(j * 7 + i, st.md)) : null, ink: (i, j) => j * 7 + i === st.pos && st.eK > 0 && j * 7 + i < n ? "#fff" : "#1f2937", attr: (i, j) => `data-o="${j * 7 + i}" style="cursor:pointer"`});
      return o; };
    const SAY = {sh: "Shared: the same nine weights at every place. The dark weight has met every tinted cube.", own: "Not shared: every place has nine weights of its own, and each of them is used once."};
    shell(root, "sh0", K.card("sh0", 30, 66, 940, 380) + head(54, 98, "Follow one weight through the scan") + chips("md", [["sh", "shared"], ["own", "not shared"]], 566, 80, 12) + slider("sh0-p", 590, 70, 356, "Place", 60, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[0, 1], [3, 4, 5], [6, 7, 8], [9]], dur: [2800, 6000, 4600, 5200], rest: "A convolution has one small kernel. What does it mean that its weights are shared?",
      say: ["A kernel is nine weights. Follow one of them: the one in the corner.", "The window visits all 28 places, and that same weight meets a new cube at each.", "It is the same for all nine: each weight is used 28 times. That is weight sharing.",
            "Without sharing every place would hold a kernel of its own: 252 weights, each used once."],
      onReset: () => { mode = "sh"; pos = 0; wa = 0; wb = 0; user = false; prev = -2; if (mM) mM("sh"); if (sl) sl.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; mode = k === 3 ? "own" : "sh"; wa = 0; wb = 0; pos = 0; if (mM) mM(mode); }
        let st;
        if (user) st = {pos, seen: pos + 1, done: pos + 1, eK: 1, eW: 1, md: mode, a: wa, b: wb};
        else if (k < 0) st = {pos: 0, seen: 0, done: 0, eK: 0, eW: 0, md: "sh", a: 0, b: 0};
        else if (k === 0) st = {pos: 0, seen: 1, done: ease(seg(a.p(0), .5, .9)), eK: seg(a.p(0), .08, .4), eW: seg(a.p(0), .45, .8), md: "sh", a: 0, b: 0};
        else if (k === 2) { const w = Math.min(8, Math.floor(a.p(2) * 9)); st = {pos: 27, seen: 28, done: 28, eK: 1, eW: 1, md: "sh", a: w % 3, b: Math.floor(w / 3)}; }
        else { const e = a.p(k), q = Math.min(27, Math.floor(e * 28)); st = {pos: q, seen: q + 1, done: e >= 1 ? 28 : Math.max(1, e * 28), eK: 1, eW: 1, md: mode, a: 0, b: 0}; }
        if (!user && sl) sl.set(st.pos, true);
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: SAY[mode], code: mode === "own" ? [9] : [3, 4, 5]} : null; }});
    root.addEventListener("click", ev => { const t = ev.target.closest && ev.target.closest("[data-w], [data-o]"); if (!t || !root.contains(t)) return;
      if (t.dataset.w) [wa, wb] = t.dataset.w.split(",").map(Number); else pos = +t.dataset.o; user = true; if (sl) sl.set(pos, true); api.paint(); });
    mM = wireChips(root, "md", v => { mode = v; if (!user) { user = true; pos = 27; if (sl) sl.set(27, true); } api.paint(); }); mM("sh");
    sl = wireSlider(root, "sh0-p", {min: 0, max: 27, value: 0, step: 1, fmt: v => (Math.round(v) + 1) + " of 28", onInput: v => { pos = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- shift equivariance: move the pattern and the response moves with it ---------- */
  (() => {
    const root = host("cn-share", "sh1");
    if (!root) return;
    const PT = [[0, 2, 0], [2, 3, 2], [0, 2, 0]], KR = [[0, 1, 0], [1, 1, 1], [0, 1, 0]], s = 32, kc = 28, CY = 262, fx = 60, fy = CY - 3 * s, kx = 392, ox = 534, oy = CY - 2 * s;
    let sh = 0, uq = 0, user = false, prev = -2, sl = null;
    const xin = (i, j, h) => i >= h + 1 && i < h + 4 && j >= 1 && j < 4 ? PT[j - 1][i - h - 1] : 0, out = (i, j, h) => { let t = 0; for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) t += KR[b][a] * xin(i + a, j + b, h); return t; };
    const fig = st => { const h = Math.round(st.sh), n = Math.floor(st.done), live = st.done < 28 && st.done > 0, p = Math.min(27, n), wi = p % 7, wj = Math.floor(p / 7);
      let o = DEFS + C.cap(fx, fy, 9, 1, s, "feature, with one pattern on it", B[2]) + block(fx, fy, 9, 6, 1, s, (i, j) => live && i >= wi && i < wi + 3 && j >= wj && j < wj + 3 ? mix(xin(i, j, h) ? "#9fc0ea" : COL.inp, KT, .4) : xin(i, j, h) ? "#9fc0ea" : COL.inp, {sw: .9, num: (i, j) => String(xin(i, j, h)), fs: 13.5, ink: (i, j) => xin(i, j, h) ? "#1f2937" : "#9aa8bc"});
      o += `<rect x="${f1(fx + (st.sh + 1) * s)}" y="${fy + s}" width="${3 * s}" height="${3 * s}" fill="none" stroke="${B[3]}" stroke-width="2.4" stroke-dasharray="5 4"/>` + (live ? `<rect x="${fx + wi * s}" y="${fy + wj * s}" width="${3 * s}" height="${3 * s}" fill="none" stroke="${G2}" stroke-width="2.6"/>` : "");
      o += C.cap(kx, CY - 1.5 * kc, 3, 0, kc, "kernel", G2) + flat(kx, CY - 1.5 * kc, KR, kc, COL.ker, {dots: true, fs: 13.5}) + arrow(kx + 3 * kc + 10, ox - 12, CY);
      o += C.cap(ox, oy, 7, 1, s, "response", G2) + block(ox, oy, 7, 4, 1, s, (i, j) => { const q = j * 7 + i, v = out(i, j, h); return q >= n ? EMPTY : mix("#eef7ef", KT, v / 11); }, {sw: .9, num: (i, j) => j * 7 + i < n ? String(out(i, j, h)) : null, fs: 13.5, ink: (i, j) => out(i, j, h) > 7 ? "#fff" : "#1f2937"});
      const mxv = Math.max(...Array.from({length: 28}, (_, q) => out(q % 7, Math.floor(q / 7), h))), px = ox + 7 * s + s * DX + 62;
      /* the largest response: there as an empty cell from the start, filled in the last move */
      o += gop(st.eM > 0 ? 1 : .45, arrow(ox + 7 * s + s * DX + 12, px - 12, CY) + C.cap(px, CY - 22, 1, 0, 44, "largest", G2)) + `<rect x="${px}" y="${CY - 22}" width="44" height="44" fill="${st.eM > 0 ? mix(EMPTY, KT, st.eM) : EMPTY}" stroke="${st.eM > 0 ? LINE : "#c3cedd"}"/>`
        + gop(st.eM, mono(px + 22, CY + 6, String(mxv), 16, "#fff", mid + ";font-weight:700") + small(px + 22, CY + 44, "the same for", 12, MUTED, mid) + small(px + 22, CY + 60, "every shift", 12, MUTED, mid));
      o += gop(st.done >= 28 ? 1 : 0, `<rect x="${f1(ox + st.sh * s)}" y="${oy}" width="${3 * s}" height="${3 * s}" fill="none" stroke="${G2}" stroke-width="2.4" stroke-dasharray="5 4"/>`
        + small(fx + (st.sh + 2.5) * s, fy + 6 * s + 24, "moved " + h + (h === 1 ? " cube" : " cubes"), 13, B[2], mid + ";font-weight:700") + small(ox + (st.sh + 1.5) * s, oy + 4 * s + 24, "moved " + h + (h === 1 ? " cube" : " cubes"), 13, G2, mid + ";font-weight:700"));
      return o; };
    shell(root, "sh1", K.card("sh1", 30, 66, 940, 380) + head(54, 98, "Move the pattern, and the response moves") + slider("sh1-s", 640, 70, 306, "Shift", 56, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 2, code: [[3], [4, 5], [4, 5], [6], [7]], dur: [4400, 2600, 2600, 2200, 2600], rest: "The same kernel is used at every place. One consequence can be seen at once.",
      say: ["The kernel scans the feature; the response is strongest where it lies on the pattern.", "Shift the pattern by two cubes: the response is the same, two cubes further on.", "And again. The kernel does not care where on the feature the pattern lies.",
            "This is equivariance to shifts: it comes from sharing one kernel across all places.", "Keep only the largest response: it is the same wherever the pattern lies. Invariance."],
      onReset: () => { sh = 0; user = false; prev = -2; if (sl) sl.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; }
        let st; if (user) st = {sh, done: 28, eM: 1}; else if (k < 0) st = {sh: 0, done: 0, eM: 0}; else if (k === 0) st = {sh: 0, done: a.p(0) >= 1 ? 28 : Math.max(1e-6, a.p(0) * 28), eM: 0}; else st = {sh: k === 1 ? 2 * ease(seg(a.p(1), .1, .8)) : k === 2 ? 2 + 2 * ease(seg(a.p(2), .1, .8)) : 4, done: 28, eM: k === 4 ? seg(a.p(4), .1, .6) : 0};
        if (!user && sl) sl.set(Math.round(st.sh), true);
        root.querySelector(".h-p").innerHTML = fig(st); }});
    sl = wireSlider(root, "sh1-s", {min: 0, max: 4, value: 0, step: 1, fmt: v => Math.round(v) + (Math.round(v) === 1 ? " cube" : " cubes"), onInput: v => { sh = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- weight sharing, a cube per weight: one kernel, a kernel for every place, or a weight for every pair of cubes ---------- */
  (() => {
    const root = host("cn-share", "sh2");
    if (!root) return;
    const u = 4.6, cm = v => v.toLocaleString("en-US"); let W = 9, user = false, prev = -2, sl = null;
    let wid = 0; const wall = (x, y, cols, rows, fill) => (wid++, `<defs><pattern id="cn-w${wid}" x="${x}" y="${y}" width="${u}" height="${u}" patternUnits="userSpaceOnUse"><rect width="${u}" height="${u}" fill="${fill}" stroke="#27313f" stroke-width=".5"/></pattern></defs><rect x="${x}" y="${y}" width="${f1(cols * u)}" height="${f1(rows * u)}" fill="url(#cn-w${wid})" stroke="#27313f" stroke-width=".8"/>`);
    const fig = st => { wid = 0; const nin = 6 * W, nout = 4 * (W - 2), loc = 9 * nout, fc = nin * nout, mxv = 54 * 28, y0 = 150;
      let o = DEFS + gop(st.e(0), small(64, y0 - 14, "convolution: one kernel, used at every place", 12.5, G2, "font-weight:650") + wall(64, y0, 3, 3, COL.ker) + mono(64, y0 + 34, "9", 14, G2, "font-weight:700"));
      o += gop(st.e(1), small(64, y0 + 86, "no sharing: a kernel for each of the " + nout + " places", 12.5, "#a85a16", "font-weight:650") + Array.from({length: nout}, (_, q) => wall(64 + (q % (W - 2)) * 18, y0 + 100 + Math.floor(q / (W - 2)) * 18, 3, 3, FC[1][0])).join("") + mono(64, y0 + 190, cm(loc), 14, "#a85a16", "font-weight:700"));
      o += gop(st.e(2), small(420, y0 - 14, "fully connected: a weight for every pair of cubes", 12.5, B[2], "font-weight:650") + wall(420, y0, nin, nout, COL.inp) + small(420 + nin * u / 2, y0 + nout * u + 16, nin + " input cubes across", 12, MUTED, mid) + small(420 + nin * u + 8, y0 + nout * u / 2 + 4, nout + " output cubes", 12, MUTED)
        + mono(420, y0 + nout * u + 40, cm(fc), 14, B[2], "font-weight:700"));
      const bw = v => v / mxv * 440, yb = 392;
      o += gop(st.e(3), [["shared", 9, G2], ["not shared", loc, "#a85a16"], ["fully connected", fc, B[3]]].map(([t, v, c], q) => small(162, yb + q * 20 + 10, t, 12.5, c, end + ";font-weight:650") + `<rect x="170" y="${yb + q * 20}" width="${f1(Math.max(1.5, bw(v)))}" height="12" rx="3" fill="${c}"/>`).join("")
        + small(946, yb + 50, cm(Math.round(fc / 9)) + " times more weights without the kernel", 13.5, INK, end + ";font-weight:700"));
      return o; };
    shell(root, "sh2", K.card("sh2", 30, 66, 940, 380) + head(54, 98, "A cube per weight, for a 6-high feature") + slider("sh2-w", 640, 70, 306, "Width", 62, "p") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 3, code: [[0], [1], [2, 3], [4, 5, 6]], dur: [2200, 2600, 2800, 2400], rest: "What does it cost to map this feature to its response in three different ways?",
      say: ["A convolution owns nine weights and uses the same nine at every place.", "Without sharing, every place would need nine weights of its own.", "Fully connected, every output cube has a weight for every input cube.",
            "Only the shared kernel costs the same however large the feature becomes."],
      onReset: () => { W = 9; user = false; prev = -2; if (sl) sl.set(9, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; W = 9; if (sl) sl.set(9, true); }
        root.querySelector(".h-p").innerHTML = fig({e: m => user || k > m ? 1 : k === m ? ease(seg(a.p(m), .05, .6)) : 0}); }});
    sl = wireSlider(root, "sh2-w", {min: 5, max: 9, value: 9, step: 1, fmt: v => Math.round(v) + " cubes", onInput: v => { W = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();
}
