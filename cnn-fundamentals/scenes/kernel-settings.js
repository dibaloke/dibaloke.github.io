import { getKits } from "./kit.js";

/* CN:E where a kernel may sit (stride, padding, dilation) and what one output cube can see (receptive field) */
export function initialize(slide) {
  const { P, C } = getKits(slide);
  const {K, TONE, ease, f1, sans, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, chips, wireChips, slider, wireSlider, gop} = P;
  const {block, nm, COL, DEFS, DX, DY, rnd} = C, B = TONE.b, G2 = "#23863f", EMPTY = "#fbf8f0";
  const arrow = (x1, x2, y) => `<path d="M${f1(x1)} ${f1(y)}H${f1(x2 - 8)}" stroke="#7a8799" stroke-width="1.5"/><path d="M${f1(x2)} ${f1(y)}l-9 -4.6v9.2Z" fill="#7a8799"/>`;

  /* ---------- stride, padding, dilation: one grid, one kernel of ones, three settings ----------
     The settings and the size formula share one panel on the right: each row of chips is named by its symbol, in the colour that symbol has in the formula.
     A term that has just changed is lit for a second (a light plate behind it, the digit a little larger), and so is the result when it changed. */
  (() => {
    const root = host("cn-spd", "sp1");
    if (!root) return;
    const {tex, TX} = P, NS = "http://www.w3.org/2000/svg";
    const FN = {"101": TX("\\phantom{o} = \\left\\lfloor \\frac{7 + 2 \\cdot \\class{sp-p}{0} - \\class{sp-d}{1} \\cdot 2 - 1}{\\class{sp-s}{1}} \\right\\rfloor + 1 = \\class{sp-o}{\\mathbf{5}}"), "102": TX("\\phantom{o} = \\left\\lfloor \\frac{7 + 2 \\cdot \\class{sp-p}{0} - \\class{sp-d}{2} \\cdot 2 - 1}{\\class{sp-s}{1}} \\right\\rfloor + 1 = \\class{sp-o}{\\mathbf{3}}"), "111": TX("\\phantom{o} = \\left\\lfloor \\frac{7 + 2 \\cdot \\class{sp-p}{1} - \\class{sp-d}{1} \\cdot 2 - 1}{\\class{sp-s}{1}} \\right\\rfloor + 1 = \\class{sp-o}{\\mathbf{7}}"), "112": TX("\\phantom{o} = \\left\\lfloor \\frac{7 + 2 \\cdot \\class{sp-p}{1} - \\class{sp-d}{2} \\cdot 2 - 1}{\\class{sp-s}{1}} \\right\\rfloor + 1 = \\class{sp-o}{\\mathbf{5}}"), "121": TX("\\phantom{o} = \\left\\lfloor \\frac{7 + 2 \\cdot \\class{sp-p}{2} - \\class{sp-d}{1} \\cdot 2 - 1}{\\class{sp-s}{1}} \\right\\rfloor + 1 = \\class{sp-o}{\\mathbf{9}}"), "122": TX("\\phantom{o} = \\left\\lfloor \\frac{7 + 2 \\cdot \\class{sp-p}{2} - \\class{sp-d}{2} \\cdot 2 - 1}{\\class{sp-s}{1}} \\right\\rfloor + 1 = \\class{sp-o}{\\mathbf{7}}"), "201": TX("\\phantom{o} = \\left\\lfloor \\frac{7 + 2 \\cdot \\class{sp-p}{0} - \\class{sp-d}{1} \\cdot 2 - 1}{\\class{sp-s}{2}} \\right\\rfloor + 1 = \\class{sp-o}{\\mathbf{3}}"), "202": TX("\\phantom{o} = \\left\\lfloor \\frac{7 + 2 \\cdot \\class{sp-p}{0} - \\class{sp-d}{2} \\cdot 2 - 1}{\\class{sp-s}{2}} \\right\\rfloor + 1 = \\class{sp-o}{\\mathbf{2}}"), "211": TX("\\phantom{o} = \\left\\lfloor \\frac{7 + 2 \\cdot \\class{sp-p}{1} - \\class{sp-d}{1} \\cdot 2 - 1}{\\class{sp-s}{2}} \\right\\rfloor + 1 = \\class{sp-o}{\\mathbf{4}}"), "212": TX("\\phantom{o} = \\left\\lfloor \\frac{7 + 2 \\cdot \\class{sp-p}{1} - \\class{sp-d}{2} \\cdot 2 - 1}{\\class{sp-s}{2}} \\right\\rfloor + 1 = \\class{sp-o}{\\mathbf{3}}"), "221": TX("\\phantom{o} = \\left\\lfloor \\frac{7 + 2 \\cdot \\class{sp-p}{2} - \\class{sp-d}{1} \\cdot 2 - 1}{\\class{sp-s}{2}} \\right\\rfloor + 1 = \\class{sp-o}{\\mathbf{5}}"), "222": TX("\\phantom{o} = \\left\\lfloor \\frac{7 + 2 \\cdot \\class{sp-p}{2} - \\class{sp-d}{2} \\cdot 2 - 1}{\\class{sp-s}{2}} \\right\\rfloor + 1 = \\class{sp-o}{\\mathbf{4}}"), "301": TX("\\phantom{o} = \\left\\lfloor \\frac{7 + 2 \\cdot \\class{sp-p}{0} - \\class{sp-d}{1} \\cdot 2 - 1}{\\class{sp-s}{3}} \\right\\rfloor + 1 = \\class{sp-o}{\\mathbf{2}}"), "302": TX("\\phantom{o} = \\left\\lfloor \\frac{7 + 2 \\cdot \\class{sp-p}{0} - \\class{sp-d}{2} \\cdot 2 - 1}{\\class{sp-s}{3}} \\right\\rfloor + 1 = \\class{sp-o}{\\mathbf{1}}"), "311": TX("\\phantom{o} = \\left\\lfloor \\frac{7 + 2 \\cdot \\class{sp-p}{1} - \\class{sp-d}{1} \\cdot 2 - 1}{\\class{sp-s}{3}} \\right\\rfloor + 1 = \\class{sp-o}{\\mathbf{3}}"), "312": TX("\\phantom{o} = \\left\\lfloor \\frac{7 + 2 \\cdot \\class{sp-p}{1} - \\class{sp-d}{2} \\cdot 2 - 1}{\\class{sp-s}{3}} \\right\\rfloor + 1 = \\class{sp-o}{\\mathbf{2}}"), "321": TX("\\phantom{o} = \\left\\lfloor \\frac{7 + 2 \\cdot \\class{sp-p}{2} - \\class{sp-d}{1} \\cdot 2 - 1}{\\class{sp-s}{3}} \\right\\rfloor + 1 = \\class{sp-o}{\\mathbf{3}}"), "322": TX("\\phantom{o} = \\left\\lfloor \\frac{7 + 2 \\cdot \\class{sp-p}{2} - \\class{sp-d}{2} \\cdot 2 - 1}{\\class{sp-s}{3}} \\right\\rfloor + 1 = \\class{sp-o}{\\mathbf{3}}")}, GEN = TX("o = \\left\\lfloor \\frac{n + 2\\,\\class{sp-p}{p} - \\class{sp-d}{d}\\,(k - 1) - 1}{\\class{sp-s}{s}} \\right\\rfloor + 1"), OL = ["output: $1 \\times 1$", "output: $2 \\times 2$", "output: $3 \\times 3$", "output: $4 \\times 4$", "output: $5 \\times 5$", "output: $6 \\times 6$", "output: $7 \\times 7$", "output: $8 \\times 8$", "output: $9 \\times 9$"];
    const FL = ["feature: $7 \\times 7$", "feature: $7 \\times 7$, padded to $9 \\times 9$", "feature: $7 \\times 7$, padded to $11 \\times 11$"];
    const TN = {s: TONE.t, p: TONE.a, d: TONE.p, o: ["#e4f4e7", "#9fd3aa", G2, G2]};
    const N = 7, c = 24, CY = 282, FX = 58, OCX = 494, X = Array.from({length: N}, (_, j) => Array.from({length: N}, (_, i) => Math.floor(rnd(j * 13 + i * 3 + 5) * 3)));
    const PX = 636, PY = 124, PW = 310, PH = 316, LX = PX + 16, CX0 = 820, CW = 13 * .585 + 26;
    let S = 1, PD = 0, D = 1, pos = 0, user = false, prev = -2, sl = null, mS = null, mP = null, mD = null, api = null, raf = 0;
    const fl = {s: 0, p: 0, d: 0, o: 0}, t0 = {s: 0, p: 0, d: 0, o: 0}, DUR = [2200, 4200, 3200, 4600, 4200, 2200]; let chg = [];
    const size = () => Math.floor((N + 2 * PD - 2 * D - 1) / S) + 1, val = (i, j) => i < 0 || j < 0 || i >= N || j >= N ? 0 : X[j][i];
    const out = q => { const m = size(), oi = q % m, oj = Math.floor(q / m); let t = 0; for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) t += val(oi * S + a * D - PD, oj * S + b * D - PD); return t; };
    const fig = st => { const m = size(), M = N + 2 * PD, x0 = FX + (2 - PD) * c, y0 = CY - 5.5 * c + (2 - PD) * c, wi = (st.pos % m) * S, wj = Math.floor(st.pos / m) * S, ext = 2 * D + 1, n = Math.floor(st.done);
      const tap = (i, j) => st.eK > 0 && i >= wi && j >= wj && i < wi + ext && j < wj + ext && (i - wi) % D === 0 && (j - wj) % D === 0, pad = (i, j) => i < PD || j < PD || i >= PD + N || j >= PD + N;
      let o = DEFS + C.cap(x0, y0, M, 1, c, FL[PD], B[2]);
      o += block(x0, y0, M, M, 1, c, (i, j) => tap(i, j) ? mix(pad(i, j) ? EMPTY : COL.inp, "#3fb65c", .5) : pad(i, j) ? EMPTY : COL.inp, {sw: .9, fs: 12.5, num: (i, j) => nm(val(i - PD, j - PD)), ink: (i, j) => pad(i, j) ? "#9aa8bc" : "#1f2937", dots: tap});
      o += gop(st.eK, `<rect x="${f1(x0 + wi * c)}" y="${f1(y0 + wj * c)}" width="${ext * c}" height="${ext * c}" fill="none" stroke="${G2}" stroke-width="2.6"/>`);
      const ox = OCX - m * c / 2, oy = CY - m * c / 2;
      o += arrow(x0 + M * c + c * DX + 12, ox - 10, CY) + C.cap(ox, oy, m, 1, c, OL[m - 1], G2)
        + block(ox, oy, m, m, 1, c, (i, j) => { const q = j * m + i; return q < n ? (q === n - 1 && st.eK > 0 ? "#3fb65c" : COL.out1) : q === n ? mix(EMPTY, "#3fb65c", st.done - n) : EMPTY; },
          {sw: .9, fs: 12.5, num: (i, j) => j * m + i < n ? nm(out(j * m + i)) : null, ink: (i, j) => j * m + i === n - 1 && st.eK > 0 ? "#fff" : "#1f2937", attr: (i, j) => `data-o="${j * m + i}" style="cursor:pointer"`});
      // the size of the output: the rule, then the same rule with the three settings in it
      o += (st.eF > 0 ? `<rect x="${PX + 9}" y="${PY + 166}" width="${PW - 18}" height="112" rx="10" fill="#eef8f0" stroke="#8fcb9c" stroke-width="1.3" opacity="${f1(st.eF * 100) / 100}"/>` : "")
        + tex(GEN, LX + 6, PY + 196, 17, INK) + tex(FN["" + S + PD + D], LX + 6, PY + 250, 17, INK);
      return o; };
    /* light the terms that have just changed */
    const curve = e => { if (e >= 1) return 0; const u = Math.max(0, (e - .3) / .7); return 1 - u * u * (3 - 2 * u); };
    const glow = pf => { for (const key of ["s", "p", "d", "o"]) { const f = Math.max(fl[key], chg.includes(key) ? pf : 0); if (!(f > 0)) continue;
      root.querySelectorAll(".h-p .sp-" + key).forEach(el => { try { const bb = el.getBBox(), r = document.createElementNS(NS, "rect");
        r.setAttribute("x", f1(bb.x - 150)); r.setAttribute("y", f1(bb.y - 150)); r.setAttribute("width", f1(bb.width + 300)); r.setAttribute("height", f1(bb.height + 300)); r.setAttribute("rx", "200");
        r.setAttribute("fill", mix(TN[key][0], TN[key][1], .55)); r.setAttribute("stroke", TN[key][3]); r.setAttribute("stroke-width", "55"); r.setAttribute("opacity", f1(f * 100) / 100);
        el.querySelectorAll("path").forEach(q => { q.style.transformBox = "fill-box"; q.style.transformOrigin = "center"; q.style.transform = `scale(${f1((1 + .3 * f) * 100) / 100})`; });
        el.insertBefore(r, el.firstChild); } catch (e) {} }); } };
    const tick = () => { raf = 0; const now = performance.now(); let live = false;
      for (const key in fl) { const e = t0[key] ? (now - t0[key]) / 1600 : 1; if (e < 1) { live = true; fl[key] = curve(e); } else { fl[key] = 0; t0[key] = 0; } }
      if (api) api.paint(); if (live) raf = requestAnimationFrame(tick); };
    const kick = keys => { if (!keys.length) return; const now = performance.now(); keys.forEach(key => { t0[key] = now; fl[key] = 1; }); if (!raf) raf = requestAnimationFrame(tick); };
    const row = (i, name, tone) => sans(LX, PY + 37 + i * 36, name, 13.5, TONE[tone][2], "font-weight:650");
    const grp = (attr, vals, i) => chips(attr, vals.map(v => [v, v]), CX0 + vals.length * CW + (vals.length - 1) * 6, PY + 18 + i * 36, 13);
    shell(root, "sp1", K.card("sp1", 30, 66, 940, 380) + head(54, 98, "Where may a 3 × 3 kernel sit?") + slider("sp1-p", 590, 70, 356, "Position", 86, "t")
      + `<g class="h-q"><rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" rx="12" fill="#f8fafd" stroke="#d6deea" stroke-width="1.2"/>`
      + row(0, "stride $s$", "t") + row(1, "padding $p$", "a") + row(2, "dilation $d$", "p") + grp("sd", ["1", "2", "3"], 0) + grp("pd", ["0", "1", "2"], 1) + grp("dl", ["1", "2"], 2)
      + `<path d="M${LX} ${PY + 136}H${PX + PW - 16}" stroke="#d6deea" stroke-width="1.2"/>` + small(LX, PY + 158, "output size $o$, cubes per side", 12.5, MUTED)
      + small(LX, PY + 298, "$n = 7$ cubes per side, kernel size $k = 3$", 12.5, MUTED) + `</g><g class="h-p"></g>`, []);
    const SET = [[1, 0, 1], [1, 0, 1], [2, 0, 1], [1, 1, 1], [1, 1, 2], [1, 1, 2]];
    const mark = () => { if (mS) mS(String(S)); if (mP) mP(String(PD)); if (mD) mD(String(D)); };
    api = K.player({root, step: 1, code: [[3, 4], [4], [5], [6], [7, 8], [0, 1, 9]], dur: DUR, rest: "A 7 by 7 feature and a 3 by 3 kernel. Three settings decide where the kernel may sit.",
      say: ["With all three settings at their defaults the kernel fits in 5 by 5 places.", "Stride 1: it moves one cube at a time, and every place gives one output cube.", "Stride 2: it jumps two cubes at a time. Fewer places, so a smaller output.",
            "Padding 1: a ring of zeros lets it hang over the edge. The output keeps the input's size.", "Dilation 2: the nine taps spread out, with holes between them, over 5 by 5 cubes.", "One formula gives the output size for any of these settings."],
      onReset: () => { S = 1; PD = 0; D = 1; pos = 0; user = false; prev = -2; mark(); if (sl) sl.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { const was = [S, PD, D], o0 = size(); prev = k; user = false; [S, PD, D] = SET[Math.max(0, k)]; pos = 0; mark();
          chg = k < 0 ? [] : ["s", "p", "d"].filter((key, i) => was[i] !== [S, PD, D][i]).concat(size() !== o0 ? ["o"] : []); for (const key in fl) { fl[key] = 0; t0[key] = 0; } }
        const T = size() * size(); let st;
        if (user) { pos = Math.min(pos, T - 1); st = {pos, done: pos + 1, eK: 1, eF: 0}; }
        else if (k < 0) st = {pos: 0, done: 0, eK: 0, eF: 0};
        else if (k === 0) st = {pos: 0, done: ease(seg(a.p(0), .5, 1)), eK: seg(a.p(0), .1, .5), eF: 0};
        else if (k === 5) st = {pos: T - 1, done: T, eK: 0, eF: seg(a.p(5), .1, .6)};
        else { const e = a.p(k); st = {pos: Math.min(T - 1, Math.floor(e * T)), done: Math.max(1e-6, e * T), eK: e < 1 ? 1 : 0, eF: 0}; }
        if (!user && sl) sl.set(st.pos, true);
        root.querySelector(".h-p").innerHTML = fig(st); glow(user || k < 0 ? 0 : curve(a.p(k) * DUR[k] / 1600)); return user ? {code: [0, 1]} : null; }});
    root.addEventListener("click", ev => { const t = ev.target.closest && ev.target.closest("[data-o]"); if (!t || !root.contains(t)) return; pos = +t.dataset.o; user = true; if (sl) sl.set(pos, true); api.paint(); });
    const pick = (key, get, put) => v => { const o0 = size(), was = get(); put(+v); user = true; pos = Math.min(pos, size() * size() - 1); if (sl) sl.set(pos, true);
      if (was !== +v) kick([key].concat(size() !== o0 ? ["o"] : [])); api.paint(); };
    mS = wireChips(root, "sd", pick("s", () => S, v => { S = v; })); mP = wireChips(root, "pd", pick("p", () => PD, v => { PD = v; })); mD = wireChips(root, "dl", pick("d", () => D, v => { D = v; })); mark();
    sl = wireSlider(root, "sp1-p", {min: 0, max: 80, value: 0, step: 1, fmt: v => (Math.min(Math.round(v), size() * size() - 1) + 1) + " of " + size() * size(), onInput: v => { pos = Math.min(Math.round(v), size() * size() - 1); user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- receptive field: one cube, traced back through stacked 3 x 3 layers ---------- */
  (() => {
    const root = host("cn-rf", "rf1");
    if (!root) return;
    const RL = ["it sees $3 \\times 3$ of the input", "it sees $5 \\times 5$ of the input", "it sees $7 \\times 7$ of the input"];
    const c = 18, GN = [9, 7, 5, 3], GX = [70, 300, 494, 652], CY = 236, gy = l => CY - GN[l] * c / 2, NAME = ["input", "after layer 1", "after layer 2", "after layer 3"];
    let L = 1, sel = [3, 3], user = false, prev = -2, sl = null;
    const fig = st => { const [si, sj] = [Math.min(sel[0], GN[st.L] - 1), Math.min(sel[1], GN[st.L] - 1)], w = l => 2 * (st.L - l) + 1; let o = DEFS;
      for (let l = 0; l < 4; l++) { const on = l <= st.L, e = l === st.L ? 1 : l < st.L ? st.eC(st.L - l) : 0, inC = (i, j) => l <= st.L && i >= si && j >= sj && i < si + w(l) && j < sj + w(l);
        o += gop(on ? 1 : .22, C.cap(GX[l], gy(l), GN[l], 1, c, NAME[l], l ? INK : B[2]) + block(GX[l], gy(l), GN[l], GN[l], 1, c, (i, j) => inC(i, j) ? (l === st.L ? "#3fb65c" : mix(COL.inp, "#3fb65c", .5 * e)) : COL.inp,
          {sw: .8, dots: (i, j) => l < st.L && e > .5 && inC(i, j), attr: l === st.L ? (i, j) => `data-rf="${i},${j}" style="cursor:pointer"` : null}));
        if (l < st.L) { const x1 = GX[l] + (si + w(l)) * c, x2 = GX[l + 1] + si * c, ya = gy(l) + sj * c, yb = gy(l + 1) + sj * c, ee = st.eC(st.L - l);      // the funnel between two layers
          o += gop(ee, `<path d="M${x1} ${ya}L${x2} ${yb}M${x1} ${ya + w(l) * c}L${x2} ${yb + w(l + 1) * c}" stroke="${G2}" stroke-width="1.3" stroke-dasharray="4 3"/><rect x="${GX[l] + si * c}" y="${ya}" width="${w(l) * c}" height="${w(l) * c}" fill="none" stroke="${G2}" stroke-width="2.4"/>`); } }
      o += gop(st.eC(st.L), small(GX[0], gy(0) + 9 * c + 20, RL[st.L - 1], 13.5, G2, "font-weight:700"));
      /* the weights that buy this view, a cube for each. Nothing here is new to the figure: every layer has had its 3 x 3 kernel under the funnel it stands for,
         and the one big kernel that would see as far is the patch itself, which leaves the input and shrinks to the kernels' scale. */
      const k = 2 * st.L + 1, s2 = 10, yk = 372, xw = 420, xB = xw + 250, gap = l => (GX[l] + GN[l] * c + c * DX + GX[l + 1]) / 2, eg = ease(st.eG);
      for (let l = 0; l < st.L; l++) { const ee = st.eC(st.L - l), yf = (gy(l) + (sj + w(l)) * c + gy(l + 1) + (sj + w(l + 1)) * c) / 2;
        o += gop(ee * (1 - st.eG), `<path d="M${f1(gap(l))} ${yk - 9}V${f1(yf + 5)}" stroke="#aab6c8" stroke-width="1.2"/>` + small(gap(l) + 1.5 * s2 + 10, yk + 2 * s2, "$3 \\times 3$ kernel", 12, MUTED))
          + gop(ee, block(lerp(gap(l) - 1.5 * s2 - 2, xw + l * 44, eg), yk, 3, 3, 1, s2, () => COL.ker, {sw: .7, dots: () => true})); }
      if (st.eB > 0) { const u = ease(st.eB), sz = lerp(c, s2, u);
        o += gop(Math.min(1, st.eB * 8), block(lerp(GX[0] + si * c, xB, u), lerp(gy(0) + sj * c, yk, u), k, k, 1, sz, () => mix(mix(COL.inp, "#3fb65c", .5), COL.inp, u), {sw: .7, dots: () => true, pat: "cn-dots-n"})); }
      o += gop(st.eT, C.cap(xw, yk, ((st.L - 1) * 44 + 3 * s2) / s2, 1, s2, st.L + (st.L > 1 ? " layers of $3 \\times 3$: " : " layer of $3 \\times 3$: ") + 9 * st.L + " weights", G2)
        + C.cap(xB, yk, k, 1, s2, "one kernel of " + k + " × " + k + ": " + k * k + " weights", B[2]));
      return o; };
    shell(root, "rf1", K.card("rf1", 30, 66, 940, 380) + head(54, 98, "What can one cube see?") + slider("rf1-l", 640, 70, 306, "Layers", 70, "p") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[3], [2, 3], [7], [9]], dur: [2400, 3000, 3200, 4000], rest: "Each layer here is one 3 by 3 kernel. Pick a cube and ask what it was computed from.",
      say: ["One layer deep, a cube was computed from 3 by 3 cubes of the input.", "Each of those came from 3 by 3 of its own: two layers back the patch is 5 by 5.", "Every further layer adds one cube on each side: 7 by 7 after three.",
            "One kernel the size of the patch would see as far. The three small ones need fewer weights."],
      onReset: () => { L = 1; sel = [3, 3]; user = false; prev = -2; if (sl) sl.set(1, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; L = k <= 0 ? 1 : k === 1 ? 2 : 3; sel = [[3, 3], [2, 2], [1, 1]][L - 1]; if (sl) sl.set(L, true); }
        const pp = k < 0 ? 0 : k <= 2 ? a.p(k) : 1;
        const q = k === 3 ? a.p(3) : 0;
        root.querySelector(".h-p").innerHTML = fig(user ? {L, eC: () => 1, eG: 1, eB: 1, eT: 1} : {L, eC: d => k < 0 ? 0 : ease(seg(pp, .1 + (d - 1) * .28, .4 + (d - 1) * .28)), eG: seg(q, .04, .36), eB: seg(q, .34, .82), eT: seg(q, .8, 1)}); }});
    root.addEventListener("click", ev => { const t = ev.target.closest && ev.target.closest("[data-rf]"); if (!t || !root.contains(t)) return; sel = t.dataset.rf.split(",").map(Number); user = true; api.paint(); });
    sl = wireSlider(root, "rf1-l", {min: 1, max: 3, value: 1, step: 1, fmt: v => String(Math.round(v)), onInput: v => { L = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();
  /* ---------- dilation: the same three taps per layer, spread 1, 2, 4 apart, and what one output cube then sees.
     Drawn in 1D, one row per layer, all rows 17 wide (padding keeps the size); the trace goes from the output cube down to the input. ---------- */
  (() => {
    const root = host("cn-rf", "rf2");
    if (!root) return;
    const N = 17, MID = 8, s = 26, X0 = 150, RY = [356, 284, 212, 140], KX = 640, ks = 14, G = "#3fb65c", GREY = "#8a96a8";
    const NAME = ["input", "layer 1", "layer 2", "layer 3"], RATES = {plain: [1, 1, 1], dil: [1, 2, 4]};
    const cx = i => X0 + i * s + s / 2;
    /* the cubes of row r that the output of layer L reads, through the rates d */
    const reach = (L, d) => { const R = []; R[L] = new Set([MID]); for (let r = L - 1; r >= 0; r--) { R[r] = new Set(); for (const i of R[r + 1]) for (const o of [-1, 0, 1]) R[r].add(i + o * d[r]); } return R; };
    const span = (L, d) => 1 + 2 * d.slice(0, L).reduce((a, b) => a + b, 0);
    let mode = "dil", L = 3, user = false, prev = -2, sl = null, mM = null;
    /* st: md, L, eT (rows traced so far from the top, 0..L, fractional while one is being drawn), eB (the field bracket), eP (the plain field, for comparison) */
    const fig = st => { const d = RATES[st.md], R = reach(st.L, d), f = span(st.L, d); let o = DEFS, lines = "";
      for (let r = 0; r <= 3; r++) { const on = r <= st.L, y = RY[r], step = st.L - r, e = r === st.L ? 1 : Math.max(0, Math.min(1, st.eT - (step - 1)));
        const lit = i => r === st.L ? i === MID : r < st.L && e > .5 && R[r].has(i);
        o += gop(on ? 1 : .2, small(X0 - 14, y + s / 2 + 4, NAME[r], 12.5, r === st.L ? G2 : MUTED, end + ";font-weight:650")
          + block(X0, y, N, 1, 1, s, i => lit(i) ? (r === st.L ? G : mix(COL.inp, G, .55)) : COL.inp, {sw: .8}));
        /* lines from each traced cube of the row above to its three taps */
        if (r < st.L && e > 0) for (const i of R[r + 1]) for (const o2 of [-1, 0, 1]) { const j = i + o2 * d[r], x1 = cx(i), y1 = RY[r + 1] + s, x2 = lerp(x1, cx(j), ease(e)), y2 = lerp(y1, y - 8, ease(e));
          lines += `<path d="M${f1(x1)} ${y1}L${f1(x2)} ${f1(y2)}" stroke="${G2}" stroke-width="1.3" opacity=".85"/>`; }
        /* the kernel of this layer, with its holes, on the right */
        if (r >= 1) { const dd = d[r - 1], w = (2 * dd + 1) * ks, ky = y + (s - ks) / 2; let kk = "";
          for (let q = 0; q <= 2 * dd; q++) kk += q % dd === 0 ? block(KX + q * ks, ky, 1, 1, 1, ks, () => COL.ker, {sw: .7, dots: () => true}) : `<rect x="${KX + q * ks}" y="${ky}" width="${ks}" height="${ks}" fill="none" stroke="#b8c2d0" stroke-width=".8" stroke-dasharray="2 2"/>`;
          o += gop(on ? 1 : .2, kk + small(KX + 9 * ks + 18, y + s / 2 + 4, "d = " + dd + ": 3 weights", 12.5, on ? INK : MUTED, "font-weight:650")); } }
      /* the field under the input: this stack's, and the plain one for comparison */
      const by = RY[0] + s + 12, br = (n, col, ty, t, e) => { const a = X0 + (MID - (n - 1) / 2) * s, b = X0 + (MID + (n + 1) / 2) * s;
        return gop(e, `<path d="M${a} ${ty - 6}v6H${b}v-6" fill="none" stroke="${col}" stroke-width="1.8"/>` + small((a + b) / 2, ty + 16, t, 13, col, mid + ";font-weight:700")); };
      o += lines + br(f, G2, by, "it sees " + f + " inputs, with " + 3 * st.L + " weights", st.eB);
      if (st.md === "dil" && st.eP > 0) o += br(span(st.L, RATES.plain), GREY, by + 30, "plain layers: " + span(st.L, RATES.plain) + " inputs, the same " + 3 * st.L + " weights", st.eP);
      return o; };
    const say = () => { const f = span(L, RATES[mode]); return (mode === "dil" ? "Dilated" : "Plain") + ", " + L + (L > 1 ? " layers" : " layer") + ": one output sees " + f + " inputs, with " + 3 * L + " weights (" + 9 * L + " in 2D)."; };
    shell(root, "rf2", K.card("rf2", 30, 66, 940, 380) + head(54, 98, "Further, with the same weights") + chips("md", [["plain", "plain"], ["dil", "d = 1, 2, 4"]], 566, 80, 12) + slider("rf2-l", 590, 70, 356, "Layers", 70, "p") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 2, code: [[5], [2, 3, 6], [7, 8, 9, 10], [11, 12, 13]], dur: [4200, 4600, 3400, 4000], rest: "One row per layer, drawn in 1D. Each layer has a kernel of three weights.",
      say: ["Three plain layers. Trace one output back: its taps, their taps, down to 7 inputs.", "Now spread the taps: 1 apart in layer 1, 2 in layer 2, 4 in layer 3. The output sees 15.",
            "Same three weights per layer, only spaced out: 15 inputs where plain layers reach 7.", "Each doubling doubles the field. In 2D: 15 × 15 from 27 weights, with no pooling."],
      onReset: () => { mode = "dil"; L = 3; user = false; prev = -2; if (mM) mM("dil"); if (sl) sl.set(3, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; L = 3; mode = k === 0 ? "plain" : "dil"; if (mM) mM(mode); if (sl) sl.set(3, true); }
        const p = k >= 0 ? a.p(k) : 0; let st;
        if (user) st = {md: mode, L, eT: L, eB: 1, eP: mode === "dil" ? 1 : 0};
        else if (k < 0) st = {md: "dil", L: 3, eT: 3, eB: 1, eP: 1};
        else if (k <= 1) st = {md: mode, L: 3, eT: p >= .85 ? 3 : 3 * seg(p, .08, .85), eB: seg(p, .85, 1), eP: 0};
        else st = {md: "dil", L: 3, eT: 3, eB: 1, eP: k === 2 ? seg(p, .1, .5) : 1};
        root.querySelector(".h-p").innerHTML = (k < 0 && !user ? `<g opacity=".5">` + fig(st) + "</g>" : fig(st));
        return user ? {say: say(), code: mode === "dil" ? [6, 7, 8, 9, 10] : [5]} : null; }});
    mM = wireChips(root, "md", v => { mode = v; user = true; api.paint(); }); mM("dil");
    sl = wireSlider(root, "rf2-l", {min: 1, max: 3, value: 3, step: 1, fmt: v => String(Math.round(v)), onInput: v => { L = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();
  /* ---------- effective receptive field: how much each input of the field actually counts.
     Equal weights: the gradient of one output with respect to the input counts the paths, an L-fold convolution of a 3 x 3 box (exact).
     Random weights with ReLU: 4 channels, He-scaled weights, |gradient| summed over channels and averaged over 16 random nets (computed in the page, fixed seed, only for the depth on screen). ---------- */
  (() => {
    const root = host("cn-rf", "rf3");
    if (!root) return;
    const LMAX = 20, HM = 248, HX = 72, HY = 166, OR = "#e8590c", BLUE = "#2f5f8f";
    /* equal weights: the 1D path counts c (an L-fold box convolution); the map is c x c */
    const coef = L => { let c = [1]; for (let l = 0; l < L; l++) { const d = new Array(c.length + 2).fill(0); c.forEach((v, i) => { d[i] += v; d[i + 1] += v; d[i + 2] += v; }); c = d; } return c; };
    const eqMap = L => { const c = coef(L), N = c.length, t = c.reduce((a, b) => a + b, 0), m = new Float64Array(N * N); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) m[i * N + j] = c[i] * c[j] / (t * t); return m; };
    /* random weights with ReLU */
    const mul = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const gauss = r => () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
    const rnMemo = {}, rnMap = L => { if (rnMemo[L]) return rnMemo[L]; const Cn = 4, D = 16, N = 2 * L + 1, acc = new Float64Array(N * N), g0 = gauss(mul(1000 + L)), sc = Math.sqrt(2 / (9 * Cn));
      for (let d = 0; d < D; d++) { let h = Array.from({length: Cn}, () => Float64Array.from({length: N * N}, g0)), n = N; const Ws = [], Ms = [];
        for (let l = 0; l < L; l++) { const W = Float64Array.from({length: Cn * Cn * 9}, () => g0() * sc), m = n - 2, z = Array.from({length: Cn}, () => new Float64Array(m * m));
          for (let o = 0; o < Cn; o++) for (let i = 0; i < Cn; i++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const w = W[((o * Cn + i) * 3 + a) * 3 + b], src = h[i], dst = z[o]; for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) dst[y * m + x] += w * src[(y + a) * n + x + b]; }
          Ws.push(W); Ms.push(z.map(q => q.map(v => v > 0 ? 1 : 0))); h = z.map(q => q.map(v => Math.max(0, v))); n = m; }
        let g = Array.from({length: Cn}, () => new Float64Array(1)); g[0][0] = 1;
        for (let l = L - 1; l >= 0; l--) { const m = 2 * (L - l) - 1, n2 = m + 2, W = Ws[l], gp = Array.from({length: Cn}, () => new Float64Array(n2 * n2));
          for (let o = 0; o < Cn; o++) { const go = g[o].map((v, q) => v * Ms[l][o][q]); for (let i = 0; i < Cn; i++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const w = W[((o * Cn + i) * 3 + a) * 3 + b]; if (!w) continue; for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) gp[i][(y + a) * n2 + x + b] += w * go[y * m + x]; } }
          g = gp; }
        for (let q = 0; q < N * N; q++) { let t = 0; for (let i = 0; i < Cn; i++) t += Math.abs(g[i][q]); acc[q] += t; } }
      const t = acc.reduce((a, b) => a + b, 0); return rnMemo[L] = acc.map(v => v / t); };
    const mapOf = (md, L) => md === "eq" ? eqMap(L) : rnMap(L);
    /* the side of the smallest centred square that holds 90% of the gradient */
    const s90 = (m, L) => { const N = 2 * L + 1; for (let h = 0; h <= L; h++) { let t = 0; for (let i = L - h; i <= L + h; i++) for (let j = L - h; j <= L + h; j++) t += m[i * N + j]; if (t >= .9 - 1e-9) return 2 * h + 1; } return N; };
    const S90 = {}, side = (md, L) => { const k = md + L; return S90[k] != null ? S90[k] : (S90[k] = s90(mapOf(md, L), L)); };
    let mode = "eq", L = 10, user = false, prev = -2, sl = null, mM = null;
    /* st: e0, md, L, kB (backward steps shown, 0..L, fractional while one is being taken; L: the whole map), e9 (the 90% square and the profile), eC (the growth chart, 0..1: how far along L it is drawn) */
    const fig = st => { const md = st.md, Lc = st.L, N = 2 * Lc + 1, cs = HM / N; let o = DEFS;
      const kB = Math.min(Lc, st.kB), kf = Math.floor(kB + 1e-9), kp = md === "eq" ? kf : Lc, part = md === "eq" ? eqMap(kp) : mapOf(md, Lc), Np = 2 * kp + 1, off = Lc - kp;
      let mx = 0; for (const v of part) mx = Math.max(mx, v);
      /* the input grid, shaded by each pixel's share of the gradient */
      let hm = "";
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const ii = i - off, jj = j - off, v = ii >= 0 && jj >= 0 && ii < Np && jj < Np ? part[ii * Np + jj] / mx : 0;
        hm += `<rect x="${f1(HX + j * cs)}" y="${f1(HY + i * cs)}" width="${f1(cs + .3)}" height="${f1(cs + .3)}" fill="${v > 0 ? mix("#f4f7fb", BLUE, Math.pow(v, .85)) : "#f4f7fb"}"/>`; }
      if (N <= 21) for (let i = 1; i < N; i++) hm += `<path d="M${f1(HX + i * cs)} ${HY}v${HM}M${HX} ${f1(HY + i * cs)}h${HM}" stroke="#ffffff" stroke-width=".6"/>`;
      hm += `<rect x="${HX}" y="${HY}" width="${HM}" height="${HM}" fill="none" stroke="#5b6778" stroke-width="1.6" stroke-dasharray="6 4"/>`
        + `<rect x="${f1(HX + Lc * cs)}" y="${f1(HY + Lc * cs)}" width="${f1(cs)}" height="${f1(cs)}" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
      const sd = side(md, Lc), h9 = (sd - 1) / 2, e9 = ease(st.e9);
      hm += gop(e9, `<rect x="${f1(HX + (Lc - h9) * cs)}" y="${f1(HY + (Lc - h9) * cs)}" width="${f1(sd * cs)}" height="${f1(sd * cs)}" fill="none" stroke="${OR}" stroke-width="2.4"/>`);
      o += small(HX, HY - 30, "theoretical field: " + N + " × " + N + " inputs", 12.5, "#5b6778", "font-weight:650") + gop(e9, small(HX, HY - 12, "90% of the gradient: central " + sd + " × " + sd, 12.5, OR, "font-weight:700")) + hm
        + small(HX + HM / 2, HY + HM + 18, md === "eq" ? (kf < Lc ? "gradient sent back " + kf + " of " + Lc + " layers" : "the gradient of the centre output") : "random weights + ReLU, 16 nets", 12, MUTED, mid + ";font-weight:600");
      /* the centre row as bars, with the two widths under it */
      const PX = 378, PW = 262, PB = 340, PH = 150, bw = PW / N; let pr = small(PX + PW / 2, HY - 12, "the centre row: each input's share", 12.5, B[2], mid + ";font-weight:650"), rmx = 0;
      const row = []; for (let j = 0; j < N; j++) { const jj = j - off, ii = Lc - off; row.push(jj >= 0 && jj < Np && ii >= 0 && ii < Np ? part[ii * Np + jj] : 0); rmx = Math.max(rmx, row[j]); }
      row.forEach((v, j) => { const h = rmx > 0 ? v / rmx * PH : 0, inside = Math.abs(j - Lc) <= h9 && e9 > 0; if (h > .2) pr += `<rect x="${f1(PX + j * bw + .4)}" y="${f1(PB - h)}" width="${f1(Math.max(1, bw - .8))}" height="${f1(h)}" fill="${inside ? mix(BLUE, OR, e9) : BLUE}"/>`; });
      pr += `<path d="M${PX} ${PB}H${PX + PW}" stroke="#7a8799" stroke-width="1.3"/>`
        + `<path d="M${PX} ${PB + 12}v-5M${PX} ${PB + 9}H${PX + PW}M${PX + PW} ${PB + 12}v-5" fill="none" stroke="#5b6778" stroke-width="1.4"/>` + small(PX + PW / 2, PB + 27, N + " wide", 12, "#5b6778", mid + ";font-weight:650")
        + gop(e9, `<path d="M${f1(PX + (Lc - h9) * bw)} ${PB + 44}v-5M${f1(PX + (Lc - h9) * bw)} ${PB + 41}H${f1(PX + (Lc + h9 + 1) * bw)}M${f1(PX + (Lc + h9 + 1) * bw)} ${PB + 44}v-5" fill="none" stroke="${OR}" stroke-width="1.8"/>` + small(PX + PW / 2, PB + 59, "90%: " + sd + " wide", 12, OR, mid + ";font-weight:700"));
      o += pr;
      /* how the two widths grow with depth */
      const GX = 704, GW = 222, GB = 340, GH = 170, gx = l => GX + (l - 1) / (LMAX - 1) * GW, gy = w => GB - w / 41 * GH, upto = Math.max(1, Math.round(1 + st.eC * (LMAX - 1)));
      let gc = small(GX + GW / 2, HY - 12, "width against depth", 12.5, B[2], mid + ";font-weight:650") + `<path d="M${GX} ${GB}H${GX + GW}M${GX} ${GB}V${GB - GH - 6}" stroke="#7a8799" stroke-width="1.3"/>`
        + [1, 5, 10, 15, 20].map(l => `<path d="M${f1(gx(l))} ${GB}v5" stroke="#7a8799" stroke-width="1.1"/>` + small(gx(l), GB + 18, String(l), 12, MUTED, mid)).join("") + small(GX + GW / 2, GB + 36, "layers", 12, MUTED, mid)
        + [0, 20, 40].map(w => small(GX - 7, gy(w) + 4, String(w), 12, MUTED, end)).join("");
      /* the curve is the exact one, for equal weights; random weights add a dot for the depth on screen */
      if (st.eC > 0) { const lt = [], le = []; for (let l = 1; l <= upto; l++) { lt.push(f1(gx(l)) + " " + f1(gy(2 * l + 1))); le.push(f1(gx(l)) + " " + f1(gy(side("eq", l)))); }
        gc += `<path d="M${lt.join("L")}" fill="none" stroke="#5b6778" stroke-width="2" stroke-dasharray="5 3"/><path d="M${le.join("L")}" fill="none" stroke="${OR}" stroke-width="2.4"/>`;
        if (upto >= LMAX) gc += `<path d="M${GX - 30} ${GB + 58}h22" stroke="#5b6778" stroke-width="2" stroke-dasharray="5 3"/>` + small(GX - 2, GB + 62, "field, 2L + 1", 12, "#5b6778", "font-weight:650")
          + `<path d="M${GX + 100} ${GB + 58}h22" stroke="${OR}" stroke-width="2.4"/>` + small(GX + 128, GB + 62, "90%, like √L", 12, OR, "font-weight:700")
          + (md === "rn" ? `<circle cx="${GX - 19}" cy="${GB + 80}" r="5" fill="#ffffff" stroke="#a61e4d" stroke-width="2.2"/>` + small(GX - 2, GB + 84, "90%, random + ReLU, this depth", 12, "#a61e4d", "font-weight:700") : "");
        if (Lc <= upto) gc += `<path d="M${f1(gx(Lc))} ${GB}V${GB - GH}" stroke="${INK}" stroke-width="1" stroke-dasharray="2 3"/><circle cx="${f1(gx(Lc))}" cy="${f1(gy(side("eq", Lc)))}" r="4.5" fill="${OR}"/><circle cx="${f1(gx(Lc))}" cy="${f1(gy(2 * Lc + 1))}" r="4" fill="#5b6778"/>`
          + (md === "rn" ? `<circle cx="${f1(gx(Lc))}" cy="${f1(gy(side("rn", Lc)))}" r="5.5" fill="#ffffff" stroke="#a61e4d" stroke-width="2.4"/>` : ""); }
      o += gc;
      return gop(st.e0, o); };
    const say = () => { const N = 2 * L + 1, sd = side(mode, L); return (mode === "eq" ? "Equal weights" : "Random weights + ReLU") + ", " + L + (L > 1 ? " layers" : " layer") + ": field " + N + " × " + N + ", 90% of the gradient in the central " + sd + " × " + sd + "."; };
    shell(root, "rf3", K.card("rf3", 30, 66, 940, 380) + head(54, 98, "What the field really sees") + chips("md", [["eq", "equal weights"], ["rn", "random + ReLU"]], 566, 80, 12) + slider("rf3-l", 590, 70, 356, "Layers", 70, "p") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 3, code: [[2, 3, 4, 7, 8], [9], [10, 11, 12], [2], [5, 6]], dur: [3600, 5600, 4400, 5200, 4200],
      rest: "Every input inside the receptive field can reach the output. But how much does each one count?",
      say: ["Ten 3 × 3 layers: the theoretical field is 21 × 21, and every input in it reaches the output.", "Send the gradient back layer by layer. With equal weights it counts the paths to each input.",
            "The paths pile up in the middle: 90% of the gradient sits in the central 11 × 11.", "More layers: the field grows by 2 per layer, its effective part only like the square root.",
            "Random weights with ReLU, averaged over 16 nets: noisier, but the same soft blob."],
      onReset: () => { mode = "eq"; L = 10; user = false; prev = -2; if (mM) mM("eq"); if (sl) sl.set(10, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; mode = k === 4 ? "rn" : "eq"; L = 10; if (mM) mM(mode); if (sl) sl.set(10, true); }
        const p = k >= 0 ? a.p(k) : 0, q = (lo, hi) => p >= hi ? 1 : seg(p, lo, hi); let st;
        if (user) st = {e0: 1, md: mode, L, kB: L, e9: 1, eC: 1};
        else if (k < 0) st = {e0: .5, md: "eq", L: 10, kB: 10, e9: 1, eC: 1};
        else if (k === 0) st = {e0: lerp(.5, 1, ease(q(0, .15))), md: "eq", L: 10, kB: 0, e9: 0, eC: 0};
        else if (k === 1) st = {e0: 1, md: "eq", L: 10, kB: 10 * q(.06, .9), e9: 0, eC: 0};
        else if (k === 2) st = {e0: 1, md: "eq", L: 10, kB: 10, e9: q(.1, .5), eC: 0};
        else if (k === 3) { const e = q(.06, .9), Lk = Math.max(1, Math.round(1 + e * (LMAX - 1))); st = {e0: 1, md: "eq", L: Lk, kB: Lk, e9: 1, eC: e}; }
        else st = {e0: 1, md: "rn", L: 10, kB: 10, e9: q(.3, .6), eC: 1};
        if (!user) { L = st.L; if (sl) sl.set(st.L, true); }
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: say(), code: [9, 10, 11]} : null; }});
    mM = wireChips(root, "md", v => { mode = v; user = true; api.paint(); }); mM("eq");
    sl = wireSlider(root, "rf3-l", {min: 1, max: LMAX, value: 10, step: 1, fmt: v => String(Math.round(v)), onInput: v => { L = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();

}
