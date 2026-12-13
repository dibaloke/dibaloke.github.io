import { getKits } from "./kit.js";

/* CN:U stabilization: one slide for initialization, activation and normalization.
   sb0: one layer: one unit's sum of 128 terms, then the histogram of 4,096 sums and what ReLU leaves; mean squares computed in the page.
   sb1: a signal through 20 ReLU layers of 128 units, weights N(0, g / n), computed in the page with a fixed seed. Each layer multiplies the signal's power by g / 2, so g = 2 (He) keeps it.
        The gradient goes back through the same gates and transposed weights and scales the same way.
   sb2: the curve and the slope of ReLU, leaky ReLU (slope 0.1 here), GELU and SiLU, with 24 sample pre-activations on the curves.
   sb3, sb4 share one batch of N x C x H x W = 2 x 4 x 2 x 2 numbers, drawn as two feature volumes (channels from front to back) with its four axes.
   sb3: batch norm. Channel 1 of every image leaves the batch, its eight numbers go onto a line, get a mean and a deviation, are centred and scaled, and go back into the same channel of the output;
        the other channels follow together, then a learned scale and shift per channel (toy values).
   sb4: which axes share a mean under batch, layer, instance and group norm: the sets as colours in the volumes and as frames in the batch laid out flat,
        and whether image 1's output moves when image 2 is multiplied by 2 or 3. "At inference" uses the statistics of the batch as it came.
   sb5: batch norm at inference folded into the conv before it: conv + BN and the folded conv side by side on one window of a 5 x 5 input, two output channels (toy numbers). */
export function initialize(slide) {
  const { P, C } = getKits(slide);
  const {K, TONE, ease, f1, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, chips, wireChips, slider, wireSlider, gop} = P;
  const {block, DEFS, LINE, FC, EMPTY, G2, arrow} = C, B = TONE.b, AR = "#7a8799";
  const pace = v => .65 * v + .35 * ease(v), live = v => v > 0 && v < 1;
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const normals = (n, seed) => { const r = rng(seed), o = new Float32Array(n); for (let i = 0; i < n; i += 2) { const u = Math.max(1e-12, r()), v = r(), m = Math.sqrt(-2 * Math.log(u)); o[i] = m * Math.cos(2 * Math.PI * v); if (i + 1 < n) o[i + 1] = m * Math.sin(2 * Math.PI * v); } return o; };

  /* ---------- initialization, 1: what one layer does to the size of a signal ----------
     128 units, each summing 128 inputs times weights of variance g / n, on 32 input vectors: 4,096 sums, computed in the page. */
  (() => {
    const root = host("cn-stab", "sb0");
    if (!root) return;
    const n = 128, NS = 32, W0 = normals(n * n, 5), XS = normals(NS * n, 13), RAW = new Float32Array(NS * n);
    for (let q = 0; q < NS; q++) for (let i = 0; i < n; i++) { let t = 0; for (let j = 0; j < n; j++) t += W0[i * n + j] * XS[q * n + j]; RAW[q * n + i] = t; }
    const ms = a => a.reduce((t, v) => t + v * v, 0) / a.length, MSX = ms(XS), MSR = ms(RAW), MSP = ms(RAW.map(v => Math.max(0, v)));
    const r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000, t2 = v => (r2(v) === 0 ? 0 : r2(v)).toFixed(2).replace("-", "−"), t3 = v => (r3(v) === 0 ? 0 : r3(v)).toFixed(3).replace("-", "−");
    /* the histograms: 48 bins of 0.25 over -6..6 */
    const NB = 48, HX0 = 530, HW = 400, HB = 362, HH = 140, bx = v => HX0 + (v + 6) / 12 * HW, binOf = v => Math.max(0, Math.min(NB - 1, Math.floor((v + 6) / .25)));
    const hist = vals => { const h = new Array(NB).fill(0); for (const v of vals) h[binOf(v)]++; return h; }, HXI = hist(XS), PEAK = Math.max(...HXI), ZB = binOf(0);
    const hz = {}; const histZ = g => hz[g] || (hz[g] = hist(Array.from(RAW, v => v * Math.sqrt(g / n))));
    const CW = 58, CH = 24, CX = [92, 194, 296], RY0 = 196, RP = 30, BL = "#9cc0e4", GN = "#3fb65c";
    const cell = (x, y, t, fill, o = {}) => `<rect x="${x}" y="${y}" width="${o.w || CW}" height="${CH}" fill="${fill}" stroke="${o.st || "#8a96a8"}" stroke-width="${o.sw || 1}" rx="3"/>` + (t != null ? mono(x + (o.w || CW) / 2, y + 16.5, t, 12.5, INK, mid + ";font-weight:650") : "");
    let g = 2, user = false, prev = -2, sl = null, mG = null;
    /* st: e0, g, nR (rows of the one unit filled, 0..5, fractional while one is being filled), eS (the rest of the sum and z), eY (ReLU of z),
       eH (the sums' histogram growing out of the inputs'), eR (ReLU on the histogram), eF (the factor written out) */
    const fig = st => { const g = st.g, sc = Math.sqrt(g / n); let o = DEFS, a = "", b = "";
      /* one unit: the first five terms of its sum, then the other 123 */
      a += small(CX[1] + CW / 2, 162, "one unit: a sum of 128 terms", 12.5, B[2], mid + ";font-weight:650")
        + [["input $x$", 0], ["weight $w$", 1], ["$w \\cdot x$", 2]].map(([t, c]) => small(CX[c] + CW / 2, 186, t, 12, MUTED, mid + ";font-weight:650")).join("");
      let sum = 0;
      for (let j = 0; j < 5; j++) { const x = r2(XS[j]), w = r3(sc * W0[j]), pr = r2(x * w), e = Math.max(0, Math.min(1, st.nR - j)), y = RY0 + j * RP; sum += pr;
        a += gop(e > 0 ? 1 : .35, cell(CX[0], y, t2(x), "#d9e6f7") + small(CX[0] + CW + 22, y + 16, "×", 14, MUTED, mid) + cell(CX[1], y, t3(w), "#bfe6c5")
          + small(CX[1] + CW + 22, y + 16, "=", 14, MUTED, mid) + cell(CX[2], y, e >= 1 ? t2(pr) : null, e >= 1 ? "#ffffff" : EMPTY, live(e) ? {st: INK, sw: 2} : {})); }
      const z = r2(sc * RAW[0]), rest = r2(z - sum), yR = RY0 + 5 * RP + 6;
      a += gop(ease(st.eS), small(CX[2] - 10, yR + 16, "+ the other 123 terms:", 12.5, MUTED, end) + cell(CX[2], yR, t2(rest), "#ffffff")
        + `<path d="M${CX[2]} ${yR + CH + 6}h${CW}" stroke="${INK}" stroke-width="1.4"/>` + small(CX[2] - 10, yR + CH + 30, "the sum $z$ =", 12.5, INK, end + ";font-weight:650") + cell(CX[2], yR + CH + 14, t2(z), BL, {st: "#2f5f8f", sw: 1.6}));
      a += gop(ease(st.eY), `<path d="M${CX[2] + CW + 4} ${yR + CH + 26}H${CX[2] + CW + 40}" stroke="#7a8799" stroke-width="1.4"/><path d="M${CX[2] + CW + 46} ${yR + CH + 26}l-8 -4v8Z" fill="#7a8799"/>`
        + small(CX[2] + CW + 25, yR + CH + 9, "ReLU", 11.5, MUTED, mid + ";font-weight:650") + cell(CX[2] + CW + 48, yR + CH + 14, t2(Math.max(0, z)), z > 0 ? "#c6ebcc" : "#ffffff", {w: 50}));
      /* every unit, every input: the inputs (outline), the sums (blue), what ReLU leaves (green) */
      const HZ = histZ(g), eh = pace(st.eH), er = pace(st.eR), hy = c => HB - Math.min(HH + 18, c / PEAK * HH);
      b += small(HX0 + HW / 2, 162, "all 128 units, 32 inputs: 4,096 sums", 12.5, B[2], mid + ";font-weight:650");
      b += `<path d="M${HX0} ${HB}H${HX0 + HW}" stroke="#7a8799" stroke-width="1.3"/>` + [-6, -3, 0, 3, 6].map(v => `<path d="M${f1(bx(v))} ${HB}v5" stroke="#7a8799" stroke-width="1.1"/>` + small(bx(v), HB + 18, String(v).replace("-", "−"), 12, MUTED, mid)).join("");
      let negSum = 0;
      for (let k = 0; k < NB; k++) { const c = lerp(HXI[k], HZ[k], eh), x0 = HX0 + k * HW / NB, w = HW / NB - .8, neg = k < ZB;
        if (neg) negSum += HZ[k];
        const h = neg ? c * (1 - er) : c, col = !neg && er > 0 ? mix(BL, GN, er) : BL;
        if (st.eH > 0 && h > 0) b += `<rect x="${f1(x0)}" y="${f1(hy(h))}" width="${f1(w)}" height="${f1(HB - hy(h))}" fill="${col}"/>`; }
      /* ReLU: every negative sum lands on 0 */
      if (er > 0) { const c = negSum * er, top = hy(c), clip = c / PEAK * HH > HH + 18;
        b += `<rect x="${f1(bx(0) - 3)}" y="${f1(top)}" width="6" height="${f1(HB - top)}" fill="${GN}"/>` + (clip ? `<path d="M${f1(bx(0) - 7)} ${f1(top + 14)}l14 -5M${f1(bx(0) - 7)} ${f1(top + 19)}l14 -5" stroke="#ffffff" stroke-width="2.4"/>` : "")
          + gop(er, small(bx(0) - 10, f1(top + 4), negSum.toLocaleString("en-US") + " negative sums set to 0", 12, "#23863f", end + ";font-weight:700")); }
      let out = ""; for (let k = 0; k < NB; k++) { const x0 = HX0 + k * HW / NB; out += (k ? "L" : "M") + f1(x0) + " " + f1(hy(HXI[k])) + "H" + f1(x0 + HW / NB); }
      b += `<path d="${out}" fill="none" stroke="#5b6778" stroke-width="1.4" stroke-dasharray="3 2"/>`;
      /* the mean squares, then the factor */
      const mz = MSR * g / n, my = MSP * g / n, L = HB + 44;
      b += small(HX0, L, "mean square:", 12.5, MUTED, "font-weight:650") + mono(HX0 + 96, L, "inputs " + t2(MSX), 12.5, "#5b6778", "font-weight:700")
        + gop(st.eH >= 1 ? 1 : 0, mono(HX0 + 206, L, "→ sums " + t2(mz), 12.5, "#2f5f8f", "font-weight:700")) + gop(st.eR >= 1 ? 1 : 0, mono(HX0 + 318, L, "→ ReLU " + t2(my), 12.5, "#23863f", "font-weight:700"));
      b += gop(ease(st.eF), mono(HX0 + HW / 2, 188, "one layer: × $n\\,\\mathrm{Var}(w) / 2$ = 128 · " + g + "/128 / 2 = " + (g / 2), 13, INK, mid + ";font-weight:700"));
      return o + gop(st.e0, a + b); };
    const tell = () => "$\\mathrm{Var}(w)$ = " + g + " / $n$: mean square " + t2(MSX) + " at the input, " + t2(MSR * g / n) + " after the sum, " + t2(MSP * g / n) + " after ReLU.";
    shell(root, "sb0", K.card("sb0", 30, 66, 940, 380) + head(54, 98, "One layer") + chips("gg", [["1", "1 / n"], ["2", "2 / n: He"], ["4", "4 / n"]], 566, 80, 12) + slider("sb0-g", 590, 70, 356, "Variance", 76, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[5, 6], [6, 8], [7, 9], [11, 12]], dur: [5600, 4600, 4400, 4400], rest: "One layer of a network: what does it do to the size of the signal it passes on?",
      say: ["A unit multiplies each of its 128 inputs by a weight and adds the products up.", "Across all units the sums spread out: mean square $n\\,\\mathrm{Var}(w)$ = 2 times the input's.",
            "ReLU sets every negative sum to zero: half of the sums, and half of the power.", "So a layer scales the power by $n\\,\\mathrm{Var}(w) / 2$. He's choice, $\\mathrm{Var}(w) = 2 / n$, makes it 1."],
      onReset: () => { g = 2; user = false; prev = -2; if (mG) mG("2"); if (sl) sl.set(2, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; g = 2; if (mG) mG("2"); if (sl) sl.set(2, true); }
        const p = k >= 0 ? a.p(k) : 0, q = (lo, hi) => p >= hi ? 1 : seg(p, lo, hi); let st;
        if (user) st = {e0: 1, g, nR: 5, eS: 1, eY: 1, eH: 1, eR: 1, eF: 1};
        else if (k < 0) st = {e0: .5, g: 2, nR: 5, eS: 1, eY: 1, eH: 1, eR: 1, eF: 1};
        else if (k === 0) st = {e0: lerp(.5, 1, ease(q(0, .06))), g: 2, nR: 5 * q(.06, .66), eS: q(.68, .82), eY: q(.86, .98), eH: 0, eR: 0, eF: 0};
        else if (k === 1) st = {e0: 1, g: 2, nR: 5, eS: 1, eY: 1, eH: q(.08, .8), eR: 0, eF: 0};
        else if (k === 2) st = {e0: 1, g: 2, nR: 5, eS: 1, eY: 1, eH: 1, eR: q(.08, .8), eF: 0};
        else st = {e0: 1, g: 2, nR: 5, eS: 1, eY: 1, eH: 1, eR: 1, eF: q(.08, .4)};
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: tell(), code: [5, 6, 7]} : null; }});
    mG = wireChips(root, "gg", v => { g = +v; user = true; if (sl) sl.set(g, true); api.paint(); }); mG("2");
    sl = wireSlider(root, "sb0-g", {min: 1, max: 4, value: 2, step: .25, fmt: v => (Math.round(v * 100) / 100) + " / n", onInput: v => { g = Math.round(v * 100) / 100; user = true; if (mG) mG(String(g)); api.paint(); }});
    api.paint();
  })();

  /* ---------- initialization, 2: twenty layers deep, forward and backward ---------- */
  (() => {
    const root = host("cn-stab", "sb1");
    if (!root) return;
    const NL = 20, NU = 128, NR = 14, cs = 15, GX = 64, GY = 178, HX = 500, HW = 400, HY = 283, DEC = 26;
    let Wt = null, X0 = null; const memo = {};
    const sim = g => { const key = Math.round(g * 100); if (memo[key]) return memo[key]; if (!Wt) { Wt = normals(NL * NU * NU, 7); X0 = normals(NU, 11); }
      const sc = Math.sqrt(g / NU), rmsOf = v => Math.sqrt(v.reduce((t, q) => t + q * q, 0) / v.length); let x = Array.from(X0); const rms = [rmsOf(x)], acts = [x.slice(0, NR)];
      const masks = [];
      for (let l = 0; l < NL; l++) { const y = new Array(NU), m = new Uint8Array(NU), o = l * NU * NU; for (let i = 0; i < NU; i++) { let t = 0; const r = o + i * NU; for (let j = 0; j < NU; j++) t += Wt[r + j] * x[j]; y[i] = Math.max(0, sc * t); m[i] = t > 0 ? 1 : 0; } x = y; masks.push(m); rms.push(rmsOf(x)); acts.push(x.slice(0, NR)); }
      /* backward: a random gradient at the top, through the same ReLU gates and the transposed weights */
      let gr = Array.from(normals(NU, 17)); const grms = []; grms[NL] = rmsOf(gr);
      for (let l = NL - 1; l >= 0; l--) { const o = l * NU * NU, v = gr.map((q, i) => q * masks[l][i]), ng = new Array(NU).fill(0); for (let i = 0; i < NU; i++) if (v[i]) { const r = o + i * NU; for (let j = 0; j < NU; j++) ng[j] += Wt[r + j] * v[i]; } gr = ng.map(q => q * sc); grms[l] = rmsOf(gr); }
      return memo[key] = {rms, acts, ratio: rms[NL] / rms[0], grel: grms.map(q => q / grms[NL]), gratio: grms[0] / grms[NL]}; };
    const fill = v => v <= 2.5 ? mix("#ffffff", "#2f5f8f", v / 2.5) : mix("#2f5f8f", "#d9480f", Math.min(1, Math.log2(v / 2.5) / 5));
    const times = r => r >= 100 ? String(Math.round(r)) : r >= 10 ? r.toFixed(0) : r >= 1 ? r.toFixed(1) : r >= .01 ? r.toFixed(2) : r >= .001 ? r.toFixed(3) : r.toExponential(0).replace("e-", " × 10^−");
    let g = 2, user = false, prev = -2, sl = null, mG = null;
    /* st: e0, g, nC (columns computed, 0..21: the input, then the 20 layers), eG (the gradient line, drawn from the top layer back to the input, 0..1) */
    const fig = st => { const S = sim(st.g), nC = Math.floor(st.nC + 1e-9), r0 = S.rms[0], hx = l => HX + l * HW / NL, hy = v => HY - Math.max(-4.1, Math.min(4.1, Math.log10(v))) * DEC; let o = DEFS, cells = "";
      for (let l = 0; l < 21; l++) for (let u = 0; u < NR; u++) cells += `<rect x="${GX + l * cs}" y="${GY + u * cs}" width="${cs}" height="${cs}" fill="${l < nC ? fill(Math.abs(S.acts[l][u]) / r0) : EMPTY}" stroke="#c9d3e0" stroke-width=".5"/>`;
      o += gop(st.e0, small(GX + 10.5 * cs, GY - 10, "14 of the 128 units, layer after layer", 12.5, B[2], mid + ";font-weight:650") + cells + `<rect x="${GX}" y="${GY}" width="${21 * cs}" height="${NR * cs}" fill="none" stroke="${LINE}" stroke-width="1"/>`
        + [["input", 0], ["5", 5], ["10", 10], ["15", 15], ["20", 20]].map(([t, l]) => small(GX + (l + .5) * cs, GY + NR * cs + 17, t, 12, MUTED, mid)).join("")
        + [[0, "zero", 0], [1, "as at the input", 66], [80, "80 times or more", 206]].map(([v, t, dx]) => `<rect x="${GX + dx}" y="${GY + NR * cs + 31}" width="12" height="12" fill="${fill(v)}" stroke="#9aa8bc" stroke-width=".8"/>` + small(GX + dx + 17, GY + NR * cs + 41.5, t, 12, MUTED, "font-weight:600")).join(""));
      /* the size of the signal on a logarithmic scale */
      let ch = small(HX + HW / 2, GY - 10, "size, relative to where it starts", 12.5, B[2], mid + ";font-weight:650");
      [[3, "× 1000"], [0, "× 1"], [-3, "× 0.001"]].forEach(([d, t]) => { ch += `<path d="M${HX} ${HY - d * DEC}H${HX + HW}" stroke="${d ? "#dfe6ef" : "#9aa8bc"}" stroke-width="1" ${d ? "" : 'stroke-dasharray="5 4"'}/>` + small(HX - 8, HY - d * DEC + 4, t, 12, MUTED, end); });
      ch += [0, 5, 10, 15, 20].map(l => small(hx(l), HY + 4 * DEC + 17, l ? String(l) : "input", 12, MUTED, mid)).join("") + `<path d="M${HX} ${HY - 4 * DEC}V${HY + 4 * DEC}" stroke="#c3cedd" stroke-width="1"/>`;
      if (nC > 0) { const pts = []; for (let l = 0; l < nC; l++) pts.push([hx(l), hy(S.rms[l] / r0)]);
        ch += `<path d="M${pts.map(q => f1(q[0]) + " " + f1(q[1])).join("L")}" fill="none" stroke="#1f2937" stroke-width="2.2"/>` + pts.map(q => `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="3.2" fill="#1f2937"/>`).join("");
        if (nC >= 21) { const [x, y] = pts[20], fall = S.rms[19] > S.rms[20]; ch += mono(x, y + (fall ? 24 : -12), "× " + times(S.ratio), 14, INK, end + ";font-weight:800"); } }
      /* the gradient, from the top layer back to the input */
      if (st.eG > 0) { const m = Math.round(st.eG * 20), pts = []; for (let l = 20; l >= 20 - m; l--) pts.push([hx(l), hy(S.grel[l])]);
        ch += `<path d="M${pts.map(q => f1(q[0]) + " " + f1(q[1])).join("L")}" fill="none" stroke="#d9480f" stroke-width="2.2" stroke-dasharray="6 4"/>` + pts.map(q => `<rect x="${f1(q[0] - 3)}" y="${f1(q[1] - 3)}" width="6" height="6" fill="#d9480f"/>`).join("");
        if (m >= 20) { const [x, y] = pts[20], rise = S.grel[1] > S.grel[0]; ch += mono(x + 8, y + (rise ? 24 : -12), "× " + times(S.gratio), 14, "#d9480f", "font-weight:800"); } }
      const LY = HY + 4 * DEC + 41;
      ch += `<path d="M${HX} ${LY - 4}h24" stroke="#1f2937" stroke-width="2.2"/>` + small(HX + 30, LY, "signal, forward", 12, MUTED, "font-weight:600")
        + gop(st.eG > 0 ? 1 : .35, `<path d="M${HX + 150} ${LY - 4}h24" stroke="#d9480f" stroke-width="2.2" stroke-dasharray="6 4"/>` + small(HX + 180, LY, "gradient, backward from the top", 12, MUTED, "font-weight:600"));
      o += gop(st.e0, ch);
      return o; };
    const tell = S => "$\\mathrm{Var}(w)$ = " + g + " / $n$: after 20 layers the signal is × " + times(S.ratio) + ", the gradient at the input × " + times(S.gratio) + ".";
    shell(root, "sb1", K.card("sb1", 30, 66, 940, 380) + head(54, 98, "Twenty layers deep") + chips("gg", [["1", "1 / n"], ["2", "2 / n: He"], ["4", "4 / n"]], 566, 80, 12) + slider("sb1-g", 590, 70, 356, "Variance", 76, "t") + `<g class="h-p"></g>`, []);
    const GS = [1, 1, 4, 2];
    const api = K.player({root, step: 2, code: [[8, 9, 12], [11, 13], [8, 12, 13], [2, 3]], dur: [4600, 4600, 4600, 4600], rest: "Before any training: does a signal survive twenty layers? It depends on the scale of the weights.",
      say: ["$\\mathrm{Var}(w) = 1 / n$: each layer halves the power. After 20 layers the signal is a thousandth.", "Backward, the gradient meets the same weights and gates: it fades towards the first layers.",
            "With 4 / n the power doubles at every layer: signal and gradient both blow up.", "He, 2 / n: each layer passes the power on unchanged, forward and backward."],
      onReset: () => { g = 2; user = false; prev = -2; if (mG) mG("2"); if (sl) sl.set(2, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; g = k < 0 ? 2 : GS[k]; if (mG) mG(String(g)); if (sl) sl.set(g, true); }
        const p = k >= 0 ? a.p(k) : 0, gro = p >= .92 ? 21 : 21 * seg(p, .08, .92) * .9999;
        const st = user ? {e0: 1, g, nC: 21, eG: 1} : k < 0 ? {e0: .5, g: 2, nC: 21, eG: 1} : k === 1 ? {e0: 1, g: 1, nC: 21, eG: gro / 21} : {e0: k === 0 ? lerp(.5, 1, ease(seg(p, 0, .1))) : 1, g: GS[k], nC: gro, eG: k === 0 ? 0 : gro / 21};
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: tell(sim(g)), code: [8, 9, 12, 13]} : null; }});
    mG = wireChips(root, "gg", v => { g = +v; user = true; if (sl) sl.set(g, true); api.paint(); }); mG("2");
    sl = wireSlider(root, "sb1-g", {min: 1, max: 4, value: 2, step: .25, fmt: v => (Math.round(v * 100) / 100) + " / n", onInput: v => { g = Math.round(v * 100) / 100; user = true; if (mG) mG(String(g)); api.paint(); }});
    api.paint();
  })();

  /* ---------- activation ---------- */
  (() => {
    const root = host("cn-stab", "sb2");
    if (!root) return;
    const erf = x => { const s = x < 0 ? -1 : 1, a = Math.abs(x), t = 1 / (1 + .3275911 * a); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-a * a)); };
    const Phi = x => .5 * (1 + erf(x / Math.SQRT2)), phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI), sg = x => 1 / (1 + Math.exp(-x));
    const FN = {relu: [x => Math.max(0, x), x => x > 0 ? 1 : 0], leaky: [x => x > 0 ? x : .1 * x, x => x > 0 ? 1 : .1], gelu: [x => x * Phi(x), x => Phi(x) + x * phi(x)], silu: [x => x * sg(x), x => sg(x) * (1 + x * (1 - sg(x)))]};
    const COLF = {relu: "#23863f", leaky: "#a85a16", gelu: "#63489f", silu: "#2f5f8f"}, NAME = {relu: "ReLU", leaky: "Leaky ReLU", gelu: "GELU", silu: "SiLU"};
    const Z = Array.from(normals(24, 5)).map(v => Math.max(-3.6, Math.min(3.6, 1.3 * v)));
    const AX = 70, BX = 548, PW = 380, PY = 154, PH = 244, XR = 4, FY = [-1.5, 4], DYR = [-.35, 1.35];
    const xx = (x0, x) => x0 + (x + XR) / (2 * XR) * PW, yy = (r, v) => PY + PH - (v - r[0]) / (r[1] - r[0]) * PH;
    let fn = "relu", xm = -1, user = false, prev = -2, sl = null, mF = null;
    const panel = (x0, r, title, ticks) => `<rect x="${x0}" y="${PY}" width="${PW}" height="${PH}" fill="#fbfcfe" stroke="#d6deea" stroke-width="1" rx="6"/>` + small(x0 + PW / 2, PY - 10, title, 12.5, B[2], mid + ";font-weight:650")
      + `<path d="M${x0} ${f1(yy(r, 0))}H${x0 + PW}M${f1(xx(x0, 0))} ${PY}V${PY + PH}" stroke="#b9c5d6" stroke-width="1"/>` + [-4, -2, 0, 2, 4].map(t => small(xx(x0, t), PY + PH + 16, String(t).replace("-", "−"), 11.5, MUTED, mid)).join("")
      + ticks.map(t => small(xx(x0, 0) - 7, yy(r, t) + 4, String(t), 11.5, MUTED, end)).join("");
    const curve = (x0, r, f) => { let d = ""; for (let i = 0; i <= 160; i++) { const x = -XR + i * 2 * XR / 160; d += (i ? "L" : "M") + f1(xx(x0, x)) + " " + f1(yy(r, f(x))); } return d; };
    /* st: e0, fa, fb (the functions the curve moves between), u (how far, 0..1), eL (the samples rising from the axis onto the curve, 0..1), x (the marked input) */
    const fig = st => { const u = pace(st.u), f = x => lerp(FN[st.fa][0](x), FN[st.fb][0](x), u), d = x => lerp(FN[st.fa][1](x), FN[st.fb][1](x), u), col = u >= .5 ? COLF[st.fb] : COLF[st.fa], eL = ease(st.eL); let o = DEFS;
      let a = panel(AX, FY, "output", [1, 2, 3]), b = panel(BX, DYR, "slope: how much gradient gets through", [1]);
      Object.keys(FN).forEach(k => { if (k !== st.fb || st.u < 1) { a += `<path d="${curve(AX, FY, FN[k][0])}" fill="none" stroke="#c9d3e0" stroke-width="1.2"/>`; b += `<path d="${curve(BX, DYR, FN[k][1])}" fill="none" stroke="#c9d3e0" stroke-width="1.2"/>`; } });
      a += `<path d="${curve(AX, FY, f)}" fill="none" stroke="${col}" stroke-width="2.6"/>`; b += `<path d="${curve(BX, DYR, d)}" fill="none" stroke="${col}" stroke-width="2.6"/>`;
      let dead = 0; Z.forEach(z => { const dz = d(z), off = Math.abs(dz) < 1e-9; if (off) dead++;
        a += `<circle cx="${f1(xx(AX, z))}" cy="${f1(yy(FY, f(z) * eL))}" r="4" fill="${col}" stroke="#ffffff" stroke-width="1.1"/>`;
        b += `<circle cx="${f1(xx(BX, z))}" cy="${f1(yy(DYR, dz * eL))}" r="4" fill="${off && eL >= 1 ? "#ffffff" : col}" stroke="${off && eL >= 1 ? "#a8324a" : "#ffffff"}" stroke-width="${off && eL >= 1 ? 1.8 : 1.1}"/>`; });
      if (st.x != null && st.u >= 1) { const x = st.x, fx = f(x), dx = d(x), t = v => (Math.round(v * 100) / 100).toFixed(2).replace("-", "−");
        a += `<path d="M${f1(xx(AX, x))} ${f1(yy(FY, 0))}V${f1(yy(FY, fx))}" stroke="#1f2937" stroke-width="1.2" stroke-dasharray="4 3"/><circle cx="${f1(xx(AX, x))}" cy="${f1(yy(FY, fx))}" r="6.5" fill="#1f2937" stroke="#ffffff" stroke-width="1.6"/>`
          + mono(AX + 16, PY + 24, NAME[st.fb] + "(" + t(x) + ") = " + t(fx), 13.5, INK, "font-weight:700");
        b += `<path d="M${f1(xx(BX, x))} ${f1(yy(DYR, 0))}V${f1(yy(DYR, dx))}" stroke="#1f2937" stroke-width="1.2" stroke-dasharray="4 3"/><circle cx="${f1(xx(BX, x))}" cy="${f1(yy(DYR, dx))}" r="6.5" fill="#1f2937" stroke="#ffffff" stroke-width="1.6"/>`
          + mono(BX + 16, PY + 24, "slope at " + t(x) + ": " + t(dx), 13.5, INK, "font-weight:700"); }
      if (st.u >= 1 && eL >= 1) b += small(BX + PW - 14, PY + PH - 14, dead ? dead + " of 24 samples pass no gradient" : "every sample passes some gradient", 12.5, dead ? "#a8324a" : G2, end + ";font-weight:700");
      return o + gop(st.e0, a + b); };
    const SAY = {relu: "ReLU: positive inputs pass unchanged with slope 1; the rest give zero, and zero gradient.", leaky: "Leaky ReLU: a small slope on the left (0.1 here), so no unit is fully switched off.",
      gelu: "GELU: smooth, dips slightly below zero left of the origin, and its slope there is small, not zero.", silu: "SiLU: x times sigmoid of x. Smooth like GELU, with a slightly wider dip."};
    shell(root, "sb2", K.card("sb2", 30, 66, 940, 380) + head(54, 98, "The bend and its slope") + chips("fn", [["relu", "ReLU"], ["leaky", "leaky"], ["gelu", "GELU"], ["silu", "SiLU"]], 566, 80, 12) + slider("sb2-x", 590, 70, 356, "Input", 52, "t") + `<g class="h-p"></g>`, []);
    const SEQ = ["relu", "leaky", "gelu", "silu"];
    const api = K.player({root, step: 3, code: [[4, 7, 8, 9], [3], [5], [5]], dur: [4200, 3800, 3800, 3800], rest: "Stacked convolutions with no bend between them are one convolution. Which bend?",
      say: ["ReLU keeps what is positive and zeroes the rest. A sample at zero also passes no gradient back.", "A leaky ReLU keeps a small slope on the left, so no unit is ever fully switched off.",
            "GELU bends smoothly: left of zero it dips a little below, and its slope fades out gently.", "SiLU, x times sigmoid of x, is close to it. Both are common in modern networks."],
      onReset: () => { fn = "relu"; xm = -1; user = false; prev = -2; if (mF) mF("relu"); if (sl) sl.set(-1, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; fn = SEQ[Math.max(0, k)]; xm = -1; if (mF) mF(fn); if (sl) sl.set(-1, true); }
        const p = k >= 0 ? a.p(k) : 0; let st;
        if (user) st = {e0: 1, fa: fn, fb: fn, u: 1, eL: 1, x: xm};
        else if (k < 0) st = {e0: .5, fa: "relu", fb: "relu", u: 1, eL: 1, x: null};
        else if (k === 0) st = {e0: lerp(.5, 1, ease(seg(p, 0, .1))), fa: "relu", fb: "relu", u: 1, eL: p >= .75 ? 1 : seg(p, .12, .75), x: null};
        else st = {e0: 1, fa: SEQ[k - 1], fb: SEQ[k], u: p >= .7 ? 1 : seg(p, .08, .7), eL: 1, x: null};
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: SAY[fn], code: fn === "relu" ? [4, 7, 8, 9] : fn === "leaky" ? [3] : [5]} : null; }});
    mF = wireChips(root, "fn", v => { fn = v; user = true; api.paint(); }); mF("relu");
    sl = wireSlider(root, "sb2-x", {min: -4, max: 4, value: -1, step: .1, fmt: v => (Math.round(v * 10) / 10).toFixed(1).replace("-", "−"), onInput: v => { xm = Math.round(v * 10) / 10; user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- normalization: the batch that both steps work on ---------- */
  /* [image][channel][row][column]: N x C x H x W = 2 x 4 x 2 x 2. Channel means 4, 9, -2, 1 and deviations 2, 4, 2, 1, so everything batch norm makes of them is exact to one decimal. */
  const XB = [[[[5, 2], [7, 6]], [[13, 7], [15, 13]], [[2, -4], [-4, 0]], [[3, 0], [0, 2]]],
              [[[1, 4], [2, 5]], [[3, 9], [5, 7]], [[-4, -2], [-2, -2]], [[0, 1], [1, 1]]]];
  const KX = C.DX, KY = C.DY, DZV = 1.15, BLU = ["#cfe3f5", "#2f5f8f"], NEUT = "#eef1f5", FAINT = "#aab4c2", RED = "#a8324a";
  const neg = v => String(v).replace("-", "−"), n1 = v => { const r = Math.round(v * 10) / 10; return neg(r === 0 ? 0 : r); }, f2 = v => Math.round(v * 100) / 100;
  const arr2 = (x1, y1, x2, y2, col, sw) => { const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, bx = x2 - ux * 8, by = y2 - uy * 8;
    return `<path d="M${f1(x1)} ${f1(y1)}L${f1(bx)} ${f1(by)}" stroke="${col}" stroke-width="${sw}" fill="none"/><path d="M${f1(x2)} ${f1(y2)}L${f1(bx - uy * 4.2)} ${f1(by + ux * 4.2)}L${f1(bx + uy * 4.2)} ${f1(by - ux * 4.2)}Z" fill="${col}"/>`; };
  /* the outline of channel c inside a volume: the strips of it that show on the top and on the side, and its front edges (dashed where other channels hide them) */
  const slabBox = (bx, oy, sv, c, col, op) => { const dx = sv * KX * DZV, dy = sv * KY * DZV, x = bx + c * dx, y = oy + c * dy, w = 2 * sv;
    return `<g opacity="${f2(op)}" fill="none" stroke="${col}" stroke-linejoin="round" pointer-events="none"><path d="M${f1(x)} ${f1(y)}l${f1(dx)} ${f1(dy)}h${w}v${w}l${f1(-dx)} ${f1(-dy)}v${-w}Z" stroke-width="2.2"/>`
      + `<path d="M${f1(x)} ${f1(y)}v${w}h${w}" stroke-width="${c ? 1.3 : 2.2}"${c ? ' stroke-dasharray="4 3"' : ""}/></g>`; };
  /* the four axes of the batch; those named in `on` are the ones a mean is taken over, the others are drawn faint */
  const axes3 = (bx, vy, sv, on) => { const dx = sv * KX * DZV, dy = sv * KY * DZV, w = 2 * sv, col = k => on.includes(k) ? INK : FAINT, sw = k => on.includes(k) ? 2.1 : 1.3;
    const lab = (x, y, k, a) => small(x, y, k, 12.5, col(k), a + ";font-weight:" + (on.includes(k) ? 750 : 600)), xn = bx - 13, xh = bx + w + 4 * dx + 9, yh = vy[1] + 4 * dy, yw = vy[1] + w + 11, cx = bx - 7 + 3.5 * dx, cy = vy[0] - 7 + 3.5 * dy;
    return arr2(xn, vy[0] + 2, xn, vy[1] + w - 2, col("N"), sw("N")) + lab(xn, vy[1] + w + 13, "N", mid)
      + arr2(bx - 7, vy[0] - 7, cx, cy, col("C"), sw("C")) + lab(cx - 10, cy + 2, "C", end)
      + arr2(xh, yh + 2, xh, yh + w - 2, col("H"), sw("H")) + lab(xh + 6, yh + w / 2 + 4, "H", "text-anchor:start")
      + arr2(bx + 2, yw, bx + w - 2, yw, col("W"), sw("W")) + lab(bx + w + 5, yw + 4, "W", "text-anchor:start"); };
  /* the batch as two feature volumes, image 2 under image 1, channels from front to back.
     o.col(n, c): the colour of a slab; o.sel(n, c): 0..1, an outline round it; o.ax: the axes drawn strong ("NHW"), null: no axes; o.cap(n): [text, fill] over a volume */
  const batch3 = (bx, vy, sv, o) => { const dx = sv * KX * DZV, dy = sv * KY * DZV; let h = "", top = "";
    for (let n = 0; n < 2; n++) { const cp = o.cap ? o.cap(n) : ["image " + (n + 1), MUTED];
      h += block(bx, vy[n], 2, 2, 4, sv, (i, j, k) => o.col(n, k), {dz: DZV, sw: .8}) + small(bx + sv + 4 * dx, vy[n] + 4 * dy - 9, cp[0], 12.5, cp[1], mid + ";font-weight:650");
      for (let c = 0; c < 4; c++) { const e = o.sel ? o.sel(n, c) : 0; if (e > 0) top += slabBox(bx, vy[n], sv, c, INK, e); } }
    return h + top + (o.ax != null ? axes3(bx, vy, sv, o.ax) : ""); };

  /* ---------- normalization, 1: batch norm takes one channel out of every image of the batch ---------- */
  (() => {
    const root = host("cn-stab", "sb3");
    if (!root) return;
    const X = XB, MU = [4, 9, -2, 1], SD = [2, 4, 2, 1], GA = [2, 1, .5, 1.5], BE = [1, 0, -1, 0], CC = [FC[0], FC[1], FC[3], BLU];   /* GA, BE: toy values for the learned scale and shift */
    const sv = 30, BX = 62, VY = [208, 342], OBX = 816, s = 40, WX = 220, WY = [198, 332], OWX = 698, XA0 = 360, XA1 = 678, V0 = -6.5, V1 = 15.5, ROW = [254, 292, 330, 368], AXY = 380, HY = 168, R = 3.1, MX = (XA0 + XA1) / 2;
    const dxv = sv * KX * DZV, dyv = sv * KY * DZV, I4 = [0, 1, 2, 3], I8 = [0, 1, 2, 3, 4, 5, 6, 7];
    const px = v => XA0 + (v - V0) / (V1 - V0) * (XA1 - XA0), val = (c, q) => X[q >> 2][c][(q >> 1) & 1][q & 1], rank = (c, q) => { let r = 0; for (let k = 0; k < q; k++) if (val(c, k) === val(c, q)) r++; return r; };
    /* a number after t stages: 0 as it came, 1 mean taken off, 2 divided by the deviation, 3 times gamma plus beta */
    const stg = (c, x, t) => { const z = (x - MU[c]) / SD[c], a = [x, x - MU[c], z, GA[c] * z + BE[c]], k = Math.max(0, Math.min(2, Math.floor(t))); return lerp(a[k], a[k + 1], Math.max(0, Math.min(1, t - k))); };
    const wb = (x0, q) => [x0 + (q & 1) * s + s / 2, WY[q >> 2] + ((q >> 1) & 1) * s + s / 2];   /* number q on a bench */
    const inVol = (bx, c, q) => [bx + c * dxv + (q & 1) * sv + sv / 2, VY[q >> 2] + c * dyv + ((q >> 1) & 1) * sv + sv / 2];   /* and inside a volume */
    const dot = (x, y, c, big) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${big ? 4.4 : R}" fill="${CC[c][1]}" stroke="#ffffff" stroke-width="1.1"/>`;
    const frame = (x0, q, col) => { const [x, y] = wb(x0, q); return `<rect x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" fill="none" stroke="${col}" stroke-width="2" pointer-events="none"/>`; };
    const tray = (x0, col, num, fs) => [0, 1].map(n => block(x0, WY[n], 2, 2, 1, s, () => col, {num: num ? (i, j) => num(n, i, j) : null, fs, sw: .8})).join("");
    const plus = v => v.map((q, i) => (i ? (q < 0 ? " − " : " + ") : (q < 0 ? "−" : "")) + Math.abs(q)).join(""), off = m => (m < 0 ? " + " : " − ") + Math.abs(m);
    let chan = 0, ts = 2, user = false, prev = -2, sl = null, mC = null;
    /* st: e0; f the channel on the benches; lit[c] how strongly a slab of the batch is coloured; sel[c] 0..2 its outline in image 1, then in image 2; pool: the pooled axes are drawn strong;
       eIn: channel f on its way from the batch to the first bench; wbIn: it lies there; eG[c] its numbers on their way to row c (src[c] 1: straight from the batch); t[c] the stage of row c (null: no row yet);
       eM[c], eD[c] its mean and its deviation marked; eO[c] its numbers on their way out (dst[c] 1: straight into the output); wbOut: the stage written on the second bench (null: empty);
       eBack: that bench on its way into the output; fill[c] the slab of the output is there; sums: the arithmetic of channel f is written; hdr: a line in place of its heading */
    const fig = st => { let o = DEFS, top = "", marks = ""; const f = st.f;
      let g = small(BX - 16, HY - 26, "N × C × H × W = 2 × 4 × 2 × 2", 12.5, MUTED, "font-weight:650")
        + batch3(BX, VY, sv, {col: (n, c) => mix(NEUT, CC[c][0], st.lit[c]), sel: (n, c) => Math.max(0, Math.min(1, st.sel[c] - n)), ax: st.pool ? "NHW" : ""})
        + tray(WX, st.wbIn ? CC[f][0] : EMPTY, st.wbIn ? (n, i, j) => neg(X[n][f][j][i]) : null, 14) + (st.wbIn ? small(WX + s + 8, WY[0] - 21, "channel " + (f + 1), 12.5, CC[f][1], mid + ";font-weight:650") : "")
        + tray(OWX, st.wbOut != null ? CC[f][0] : EMPTY, st.wbOut != null ? (n, i, j) => n1(stg(f, X[n][f][j][i], st.wbOut)) : null, 12.5)
        + (st.wbOut != null ? small(OWX + s + 8, WY[0] - 21, st.wbOut === 2 ? "normalized" : st.wbOut >= 3 ? "with $\\gamma$ and $\\beta$" : "at this stage", 12.5, CC[f][1], mid + ";font-weight:650") : "")
        + small(OBX + sv + 2 * dxv, HY - 26, "the output", 12.5, G2, mid + ";font-weight:650") + batch3(OBX, VY, sv, {col: (n, c) => st.fill[c] ? CC[c][0] : EMPTY, ax: null});
      o += gop(st.e0, g);
      /* one row of dots for each channel, on one axis */
      let rows = `<path d="M${f1(px(0))} ${ROW[0] - 30}V${AXY}" stroke="#d5dbe4" stroke-width="1.2"/><path d="M${XA0} ${AXY}H${XA1}" stroke="#7a8799" stroke-width="1.4"/>`
        + [-5, 0, 5, 10, 15].map(v => `<path d="M${f1(px(v))} ${AXY}v5" stroke="#7a8799" stroke-width="1.2"/>` + small(px(v), AXY + 18, neg(v), 12, MUTED, mid)).join("");
      for (let c = 0; c < 4; c++) { const y = ROW[c], t = st.t[c], has = t != null && st.eG[c] > 0, go = live(st.eO[c]);
        rows += `<path d="M${XA0} ${y}H${XA1}" stroke="#e3e8ef" stroke-width="1"/>` + small(XA0 - 8, y - 6, "ch " + (c + 1), 12, has ? CC[c][1] : FAINT, end + ";font-weight:650");
        if (!has) continue;
        /* the mean, and a band one deviation to each side of it; both move with the numbers */
        if (st.eM[c] > 0) { const m = stg(c, MU[c], t), d = (stg(c, MU[c] + SD[c], t) - m) * ease(st.eD[c]);
          rows += (d > 0 ? `<rect x="${f1(px(m - d))}" y="${y - 25}" width="${f1(px(m + d) - px(m - d))}" height="25" fill="${CC[c][0]}" opacity=".62"/>` : "") + gop(ease(st.eM[c]), `<path d="M${f1(px(m))} ${y}V${y - 29}" stroke="${CC[c][1]}" stroke-width="1.6" stroke-dasharray="4 3"/>`); }
        for (let q = 0; q < 8; q++) { const x1 = px(stg(c, val(c, q), t)), y1 = y - 4.6 - rank(c, q) * 6.8;
          if (st.eG[c] < 1) { const [sx, sy] = st.src[c] ? inVol(BX, c, q) : wb(WX, q), u = pace(st.eG[c]); top += (st.src[c] ? "" : frame(WX, q, CC[c][1])) + dot(lerp(sx, x1, u), lerp(sy, y1, u), c, true); continue; }
          rows += dot(x1, y1, c, false) + (go ? `<circle cx="${f1(x1)}" cy="${f1(y1)}" r="5.4" fill="none" stroke="${CC[c][1]}" stroke-width="1.1"/>` : "");
          if (go) { const [tx, ty] = st.dst[c] ? inVol(OBX, c, q) : wb(OWX, q), u = pace(st.eO[c]); top += dot(lerp(x1, tx, u), lerp(y1, ty, u), c, true); }
          /* the number that the worked line follows */
          if (st.sums && c === f && t > 0 && q === 0) marks += `<circle cx="${f1(x1)}" cy="${f1(y1)}" r="5.8" fill="none" stroke="${INK}" stroke-width="1.5"/>` + frame(WX, 0, INK) + (st.wbOut != null ? frame(OWX, 0, INK) : ""); } }
      /* over the rows: which numbers these are, the sums behind their mean and deviation, then what is done to them and what it makes of the first one */
      if (st.hdr) rows += small(MX, HY, st.hdr, 12.5, INK, mid + ";font-weight:650");
      else if (st.wbIn) { const t = st.t[f] || 0, on = st.t[f] != null && st.eM[f] > 0, m = stg(f, MU[f], t), d = stg(f, MU[f] + SD[f], t) - m, v = I8.map(q => val(f, q)), mu = MU[f], sd = SD[f], x0 = v[0], z = (x0 - mu) / sd;
        rows += small(MX, HY, "channel " + (f + 1) + " across the batch: " + (on ? "mean " + n1(m) + (st.eD[f] >= 1 ? ", deviation " + n1(d) : "") : "2 × 2 × 2 = 8 numbers"), 12.5, CC[f][1], mid + ";font-weight:650");
        if (st.sums && on) { const A = t <= 0 ? "$\\mu$ = (" + plus(v) + ") ÷ 8 = " + neg(mu) : t <= 1 ? "take the mean off:  $x - \\mu$ = $x$" + off(mu) : t <= 2 ? "divide by the deviation:  $(x - \\mu) / \\sigma$ = ($x$" + off(mu) + ") ÷ " + sd : "$\\gamma \\hat x + \\beta$ = " + GA[f] + " × ($x$" + off(mu) + ") ÷ " + sd + off(-BE[f]);
          const B = t <= 0 ? (st.eD[f] > 0 ? "$\\sigma$ = √((" + v.map(q => (q - mu) * (q - mu)).join(" + ") + ") ÷ 8) = " + sd : "") : t <= 1 ? x0 + off(mu) + " = " + n1(x0 - mu) : t <= 2 ? "(" + x0 + off(mu) + ") ÷ " + sd + " = " + n1(z) : GA[f] + " × " + n1(z) + off(-BE[f]) + " = " + n1(GA[f] * z + BE[f]);
          rows += mono(MX, HY + 21, A, 12, INK, mid + ";font-weight:700") + (B ? mono(MX, HY + 41, B, 12, INK, mid + ";font-weight:700") : ""); } }
      o += gop(st.e0, rows) + gop(st.e0, marks);
      /* channel f on its way out of the batch, and its results on their way into the output */
      if (live(st.eIn)) { const u = pace(st.eIn); for (let n = 0; n < 2; n++) top += block(lerp(BX + f * dxv, WX, u), lerp(VY[n] + f * dyv, WY[n], u), 2, 2, 1, lerp(sv, s, u), () => CC[f][0], {dz: lerp(DZV, 1, u), num: (i, j) => neg(X[n][f][j][i]), fs: lerp(9.5, 14, u), sw: .8}); }
      if (live(st.eBack)) { const u = pace(st.eBack); for (let n = 0; n < 2; n++) top += block(lerp(OWX, OBX + f * dxv, u), lerp(WY[n], VY[n] + f * dyv, u), 2, 2, 1, lerp(s, sv, u), () => CC[f][0], {dz: lerp(1, DZV, u), num: (i, j) => n1(stg(f, X[n][f][j][i], 2)), fs: lerp(12.5, 8.5, u), sw: .8}); }
      return o + top; };
    const S0 = o => Object.assign({e0: 1, f: 0, lit: [.5, .5, .5, .5], sel: [0, 0, 0, 0], pool: false, eIn: 0, wbIn: false, eG: [0, 0, 0, 0], src: [0, 0, 0, 0], t: [null, null, null, null], eM: [0, 0, 0, 0], eD: [0, 0, 0, 0], eO: [0, 0, 0, 0], dst: [0, 0, 0, 0],
      wbOut: null, eBack: 0, fill: [false, false, false, false], sums: false, hdr: null}, o);
    const picked = c => ({lit: I4.map(q => q === c ? 1 : .5), sel: I4.map(q => q === c ? 2 : 0), pool: true});
    const ALL = {lit: [1, 1, 1, 1], sel: [2, 2, 2, 2], pool: true, wbIn: true, eG: [1, 1, 1, 1], eM: [1, 1, 1, 1], eD: [1, 1, 1, 1]};
    /* everything at stage t, channel c on the benches: what the controls show */
    const whole = (c, t) => S0({...ALL, ...picked(c), f: c, t: [t, t, t, t], wbOut: t, fill: I4.map(() => t >= 2), sums: true});
    const say = () => { const c = chan, m = stg(c, MU[c], ts), d = stg(c, MU[c] + SD[c], ts) - m;
      return "Channel " + (c + 1) + (ts <= 0 ? " as it came" : ts <= 1 ? ", taking the mean off" : ts <= 2 ? ", dividing by the deviation" : ", learned scale " + GA[c] + " and shift " + neg(BE[c])) + ": mean " + n1(m) + ", deviation " + n1(d) + "."; };
    shell(root, "sb3", K.card("sb3", 30, 66, 940, 380) + head(54, 98, "One channel, across the batch") + chips("ch", [["0", "ch 1"], ["1", "ch 2"], ["2", "ch 3"], ["3", "ch 4"]], 566, 80, 12) + slider("sb3-t", 590, 70, 356, "Stage", 54, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 4, code: [[2, 4], [4], [4, 5, 6], [7], [7], [7], [4, 5, 6], [7], [8, 9, 10]], dur: [5000, 4600, 4600, 4000, 4000, 6400, 5600, 6000, 4400],
      rest: "Batch norm, read off the batch itself: which numbers share a mean, and what is done to them.",
      say: ["Take channel 1 of every image: batch norm pools over the batch N and all positions H, W.", "That is 2 × 2 × 2 = 8 numbers. On a line they sit somewhere and are spread somehow.",
            "Their mean is 4 and their deviation 2: one pair of statistics for the whole channel.", "Take the mean off every one of the eight numbers: the channel is centred on zero.",
            "Divide by the deviation: the spread is now 1.", "The results go back to the same places, in channel 1 of the output.",
            "Every other channel is pooled the same way and gets its own mean and deviation.", "Each is centred and scaled with its own pair: all four channels end on one scale.",
            "A learned scale and shift per channel then let the network set each scale itself."],
      onReset: () => { chan = 0; ts = 2; user = false; prev = -2; if (mC) mC("0"); if (sl) sl.set(2, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; chan = 0; if (mC) mC("0"); }
        const p = k >= 0 ? a.p(k) : 0, q = (lo, hi) => p >= hi ? 1 : seg(p, lo, hi); let st, lead = 0;
        /* channel 1 on the first bench, with its row */
        const one = o => S0({...picked(0), wbIn: true, eG: [1, 0, 0, 0], t: [0, null, null, null], eM: [1, 0, 0, 0], eD: [1, 0, 0, 0], sums: true, ...o});
        if (user) st = whole(chan, ts);
        else if (k < 0) st = {...whole(0, 2), e0: .5};
        else if (k === 0) { const e = q(.32, .94); st = S0({e0: lerp(.5, 1, ease(q(0, .08))), lit: [lerp(.5, 1, q(.04, .2)), .5, .5, .5], sel: [2 * q(.04, .26), 0, 0, 0], pool: p > .04, eIn: e < 1 ? e : 0, wbIn: e >= 1}); }
        else if (k === 1) st = one({eG: [q(.12, .8), 0, 0, 0], eM: [0, 0, 0, 0], eD: [0, 0, 0, 0], sums: false});
        else if (k === 2) st = one({eM: [q(.06, .35), 0, 0, 0], eD: [q(.5, .85), 0, 0, 0]});
        else if (k === 3) st = one({t: [pace(q(.1, .85)), null, null, null]});
        else if (k === 4) st = one({t: [1 + pace(q(.1, .85)), null, null, null]});
        else if (k === 5) { const e1 = q(.05, .42), e2 = q(.6, .97); st = one({t: [2, null, null, null], eO: [e1 < 1 ? e1 : 0, 0, 0, 0], wbOut: e1 >= 1 && e2 <= 0 ? 2 : null, eBack: e2 < 1 ? e2 : 0, fill: [e2 >= 1, false, false, false]}); }
        else if (k === 6) { const e = q(.32, .78), m = q(.8, .9), d = q(.88, .98); lead = 1;
          st = S0({...ALL, lit: [1, lerp(.5, 1, q(.02, .1)), lerp(.5, 1, q(.1, .18)), lerp(.5, 1, q(.18, .26))], sel: [2, 2 * q(.02, .12), 2 * q(.1, .2), 2 * q(.18, .28)], eG: [1, e, e, e], src: [0, 1, 1, 1], t: [2, 0, 0, 0], eM: [1, m, m, m], eD: [1, d, d, d],
            fill: [true, false, false, false], hdr: "every channel: its own mean and deviation"}); }
        else if (k === 7) { const tt = pace(q(.04, .32)) + pace(q(.36, .64)), e = q(.68, .97); lead = 1;
          st = S0({...ALL, t: [2, tt, tt, tt], eO: [0, e < 1 ? e : 0, e < 1 ? e : 0, e < 1 ? e : 0], dst: [0, 1, 1, 1], fill: [true, e >= 1, e >= 1, e >= 1], hdr: e >= 1 ? "all four channels: mean 0, deviation 1" : "each centred and scaled with its own pair"}); }
        else { const tt = 2 + pace(q(.1, .8)); st = S0({...ALL, t: [tt, tt, tt, tt], fill: [true, true, true, true], hdr: "then a learned scale and shift for each channel"}); }
        if (!user) { ts = Math.round((st.t[lead] || 0) * 20) / 20; if (sl) sl.set(ts, true); }
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: say(), code: ts <= 0 ? [4, 5, 6] : ts <= 2 ? [7] : [8, 9, 10]} : null; }});
    mC = wireChips(root, "ch", v => { chan = +v; user = true; api.paint(); }); mC("0");
    sl = wireSlider(root, "sb3-t", {min: 0, max: 3, value: 2, step: .05, fmt: v => v < .03 ? "as it came" : v < .97 ? "centring" : v < 1.03 ? "centred" : v < 1.97 ? "scaling" : v < 2.03 ? "scaled" : "$\\gamma$, $\\beta$", onInput: v => { ts = Math.round(v * 20) / 20; user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- normalization, 2: which axes of the batch share a mean, and whose output depends on the other image ---------- */
  (() => {
    const root = host("cn-stab", "sb4");
    if (!root) return;
    const X = XB, TEAL = ["#c9ece6", "#2a7d72"], TAN = ["#ead9c4", "#8a6238"], PAL = [FC[0], FC[1], FC[3], BLU, FC[4], TEAL, FC[5], TAN];
    const COLS = {bn: PAL, ev: PAL, ln: [FC[0], BLU], in: PAL, gn: [FC[0], FC[1], BLU, FC[3]]}, AX = {bn: "NHW", ev: "", ln: "CHW", in: "HW", gn: "CHW"};
    const sv = 30, BX = 92, VY = [204, 336], si = 32, IX = 286, IP = 90, IY = [202, 334], so = 40, OX = 700, OP = 116, OY = [212, 334], AY = 283;
    const dxv = sv * KX * DZV, dyv = sv * KY * DZV, CXI = IX + 1.5 * IP + si + 6.7, CXO = OX + OP / 2 + so + 8.4, I4 = [0, 1, 2, 3];
    /* the set that shares one mean and deviation with (image n, channel c): a channel over the batch, an image, a single map, or a group of two channels of an image */
    const setId = (md, n, c) => md === "ln" ? n : md === "in" ? 4 * n + c : md === "gn" ? 2 * n + (c >> 1) : c;
    const cells = (md, id) => { const a = []; for (let n = 0; n < 2; n++) for (let c = 0; c < 4; c++) if (setId(md, n, c) === id) a.push([n, c]); return a; };
    const v = (n, c, j, i, k) => X[n][c][j][i] * (n === 1 ? k : 1);
    /* at inference the stored statistics are used: here those of the batch as it came */
    const stat = (md, id, k) => { const kk = md === "ev" ? 1 : k, a = cells(md, id).flatMap(([n, c]) => I4.map(q => v(n, c, q >> 1, q & 1, kk))), m = a.reduce((x, y) => x + y, 0) / a.length; return [m, Math.sqrt(a.reduce((x, y) => x + (y - m) * (y - m), 0) / a.length)]; };
    const r1 = x => Math.round(x * 10) / 10;
    const out = (md, c, j, i, k) => { const [m, sd] = stat(md, setId(md, 0, c), k); return r1((X[0][c][j][i] - m) / sd); };
    const changed = (md, k) => { let n = 0; for (let c = 0; c < 4; c++) for (let q = 0; q < 4; q++) if (out(md, c, q >> 1, q & 1, k) !== out(md, c, q >> 1, q & 1, 1)) n++; return n; };
    const NM = {bn: "Batch norm", ev: "Batch norm at inference", ln: "Layer norm", in: "Instance norm", gn: "Group norm"};
    const WHAT = {bn: "pooled over N, H, W: one mean ± deviation per channel", ev: "a stored mean ± deviation per channel: nothing is pooled", ln: "pooled over C, H, W: one mean ± deviation per image", in: "pooled over H, W: one mean ± deviation per map", gn: "pooled over H, W and 2 channels: one per group"};
    const TELL = {bn: "Batch norm pools over N, H, W: one mean and deviation per channel.", ev: "At inference each channel uses its stored mean and deviation. Nothing is pooled.", ln: "Layer norm pools over C, H, W: one mean and deviation per image.",
      in: "Instance norm pools over H, W: one mean and deviation per map.", gn: "Group norm pools over H, W and a group of channels: here two groups of two."};
    let mode = "bn", ks = 1, user = false, prev = -2, sl = null, mM = null;
    /* st: e0; md; k (image 2 is multiplied by k); nS (sets marked so far, fractional while one is being marked); eU (the batch on its way to being laid out flat, 0..1) */
    const fig = st => { const md = st.md, k = st.k, nS = st.nS, flat = st.eU >= 1, mult = k > 1.001, ids = [...new Set([0, 1].flatMap(n => I4.map(c => setId(md, n, c))))].sort((a, b) => a - b), col = id => COLS[md][id]; let o = DEFS, top = "", fly = "";
      const f = Math.floor(nS + 1e-9), shown = id => { const q = ids.indexOf(id); return q < f ? 1 : q === f ? nS - f : 0; }, full = nS >= ids.length;
      /* the batch, each slab in the colour of the set it belongs to */
      let g = batch3(BX, VY, sv, {col: (n, c) => mix(NEUT, col(setId(md, n, c))[0], shown(setId(md, n, c))), sel: () => live(st.eU) ? 1 : 0, ax: nS > 0 ? AX[md] : "", cap: n => n && mult ? ["image 2 × " + n1(k), RED] : ["image " + (n + 1), MUTED]})
        + gop(Math.min(1, nS), small(CXI, IY[0] - 42, WHAT[md], 12.5, MUTED, mid + ";font-weight:650")) + I4.map(c => small(IX + c * IP + si + 6.7, IY[0] - 20, "ch " + (c + 1), 12, MUTED, mid + ";font-weight:650")).join("");
      /* the same batch laid out flat: a row for each image, a map for each channel */
      for (let n = 0; n < 2; n++) for (let c = 0; c < 4; c++) { const id = setId(md, n, c), e = shown(id);
        g += block(IX + c * IP, IY[n], 2, 2, 1, si, () => flat ? mix("#f4f6f9", col(id)[0], e) : EMPTY, {num: flat ? (i, j) => neg(Math.round(v(n, c, j, i, k))) : null, fs: 12.5, sw: .7}); }
      if (live(st.eU)) for (let n = 0; n < 2; n++) for (let c = 3; c >= 0; c--) { const u = pace(Math.max(0, Math.min(1, (st.eU - .07 * c) / .79)));
        fly += block(lerp(BX + c * dxv, IX + c * IP, u), lerp(VY[n] + c * dyv, IY[n], u), 2, 2, 1, lerp(sv, si, u), () => "#f4f6f9", {dz: lerp(DZV, 1, u), num: (i, j) => neg(X[n][c][j][i]), fs: lerp(10.5, 12.5, u), sw: .7}); }
      /* a frame round each set, with its mean and deviation on a tag; at inference nothing is pooled, so there is no frame */
      if (flat) ids.forEach(id => { const e = shown(id); if (e <= 0) return; const cs = cells(md, id), ns = cs.map(z => z[0]), ch = cs.map(z => z[1]), n0 = Math.min(...ns), nL = Math.max(...ns), c0 = Math.min(...ch), cL = Math.max(...ch);
        const x = IX + c0 * IP - 5, w = (cL - c0) * IP + 2 * si + 22, y = IY[n0] - 13, h = IY[nL] - IY[n0] + 2 * si + 22, [m, sd] = stat(md, id, k), [m1, s1] = stat(md, id, 1), tag = n1(m) + " ± " + n1(sd), moved = n1(m) !== n1(m1) || n1(sd) !== n1(s1), tw = tag.length * 7.3 + 14;
        top += (md !== "ev" ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="none" stroke="${col(id)[1]}" stroke-width="2" opacity="${f2(e)}" pointer-events="none"/>` : "")
          + (e >= 1 ? `<rect x="${f1(x + w / 2 - tw / 2)}" y="${y + h - 8}" width="${f1(tw)}" height="17" rx="8.5" fill="#ffffff" stroke="${moved ? RED : col(id)[1]}" stroke-width="1.4"/>` + mono(x + w / 2, y + h + 4.8, tag, 12, moved ? RED : col(id)[1], mid + ";font-weight:700") : ""); });
      /* image 1 after the normalization; a number that is not what it was with the batch as it came is marked */
      let gout = small(CXO, OY[0] - 62, "image 1 after the normalization", 12.5, G2, mid + ";font-weight:650"), nch = 0;
      for (let c = 0; c < 4; c++) { const id = setId(md, 0, c), e = flat && shown(id) >= 1, ch = (i, j) => e && out(md, c, j, i, k) !== out(md, c, j, i, 1), x = OX + (c & 1) * OP, y = OY[c >> 1];
        for (let q = 0; q < 4; q++) if (ch(q & 1, q >> 1)) nch++;
        gout += small(x + so + 8.4, y - 22, "ch " + (c + 1), 12, MUTED, mid + ";font-weight:650")
          + block(x, y, 2, 2, 1, so, (i, j) => !e ? EMPTY : ch(i, j) ? "#fde2e4" : col(id)[0], {num: (i, j) => e ? n1(out(md, c, j, i, k)) : null, fs: 12.5, sw: .8, ink: (i, j) => ch(i, j) ? RED : "#1f2937"}); }
      if (full && mult) gout += mono(CXO, OY[0] - 42, nch ? nch + " of these 16 numbers changed" : "none of these 16 numbers changed", 13, nch ? RED : G2, mid + ";font-weight:700");
      return o + gop(st.e0, g + arrow(IX + 3 * IP + 2 * si + 30, OX - 16, AY) + gout) + gop(st.e0, top) + fly; };
    const say = () => { const n = changed(mode, ks); return ks > 1 ? NM[mode] + ": image 2 times " + ks + ", and " + (n ? n + " of image 1's 16 numbers change." : "image 1's output does not move.") : TELL[mode]; };
    shell(root, "sb4", K.card("sb4", 30, 66, 940, 380) + head(54, 98, "Which axes") + chips("md", [["bn", "batch"], ["ev", "batch (eval)"], ["ln", "layer"], ["in", "instance"], ["gn", "group"]], 566, 80, 12) + slider("sb4-k", 590, 70, 356, "Image 2", 70, "t") + `<g class="h-p"></g>`, []);
    const MDS = ["bn", "bn", "bn", "ev", "ln", "in", "gn"], tri = x => x < .5 ? 2 * x : 2 - 2 * x, cnt = md => md === "ln" ? 2 : md === "in" ? 8 : 4;
    const api = K.player({root, step: 5, code: [[2], [3], [11, 12, 13], [14], [4], [5], [6]], dur: [5000, 4600, 4800, 5000, 5000, 5400, 5000], rest: "A mean can be taken over different axes of the batch. That choice decides what an image sees.",
      say: ["The same batch laid out flat: a row for each image, a map for each channel.", "Batch norm pools over N, H, W: each channel is one set, running through both images.",
            "So multiply the other image by 3, and this image's output changes as well.", "At inference it uses averages stored in training. The other image then no longer matters.",
            "Layer norm pools over C, H, W: one set per image. It never looks at the batch.", "Instance norm pools over H, W only: every map of every image is its own set.",
            "Group norm pools over H, W and a group of channels: here two groups of two."],
      onReset: () => { mode = "bn"; ks = 1; user = false; prev = -2; if (mM) mM("bn"); if (sl) sl.set(1, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; mode = MDS[Math.max(0, k)]; if (mM) mM(mode); }
        const p = k >= 0 ? a.p(k) : 0; let st;
        if (user) st = {e0: 1, md: mode, k: ks, nS: 8, eU: 1};
        else if (k < 0) st = {e0: .5, md: "bn", k: 1, nS: 4, eU: 1};
        else if (k === 0) st = {e0: lerp(.5, 1, ease(seg(p, 0, .08))), md: "bn", k: 1, nS: 0, eU: p >= .9 ? 1 : seg(p, .1, .9) * .9999};
        else if (k === 1) st = {e0: 1, md: "bn", k: 1, nS: p >= .9 ? 4 : 4 * seg(p, .08, .9) * .9999, eU: 1};
        else if (k === 2) st = {e0: 1, md: "bn", k: p >= .75 ? 3 : 1 + 2 * pace(seg(p, .1, .75)), nS: 4, eU: 1};
        else { const m = MDS[k]; st = {e0: 1, md: m, k: p >= .95 ? 3 : 3 - 2 * pace(tri(seg(p, .45, .95))), nS: p >= .38 ? cnt(m) : cnt(m) * seg(p, .06, .38) * .9999, eU: 1}; }
        if (!user) { ks = Math.max(1, Math.min(3, Math.round(st.k))); if (sl) sl.set(ks, true); }
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: say(), code: mode === "bn" ? (ks > 1 ? [11, 12, 13] : [3]) : mode === "ev" ? [14] : mode === "ln" ? [4] : mode === "in" ? [5] : [6]} : null; }});
    mM = wireChips(root, "md", v => { mode = v; user = true; api.paint(); }); mM("bn");
    sl = wireSlider(root, "sb4-k", {min: 1, max: 3, value: 1, step: 1, fmt: v => "× " + Math.round(v), onInput: v => { ks = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();
  /* ---------- batch norm at inference: folded into the convolution before it.
     A 5 x 5 input, one 3 x 3 window, two output channels (Sobel and Laplacian kernels) with stored mean and variance and learned gamma, beta (toy values,
     chosen so every number is exact; eps is left out of the shown numbers). y = gamma (w * x - mu) / sigma + beta = (gamma / sigma) w * x + (beta - mu gamma / sigma). ---------- */
  (() => {
    const root = host("cn-stab", "sb5");
    if (!root) return;
    const X = [[3, 1, 0, 2, 1], [4, 2, 1, 0, 3], [2, 1, 0, 1, 2], [1, 3, 2, 4, 0], [0, 2, 1, 3, 1]];
    const CH = [{w: [[1, 0, -1], [2, 0, -2], [1, 0, -1]], mu: 1.5, sd: 3, ga: 1.5, be: .25}, {w: [[0, 1, 0], [1, -4, 1], [0, 1, 0]], mu: -1, sd: .5, ga: .8, be: .2}];
    const r4 = v => Math.round(v * 1e4) / 1e4, tx = v => { const r = r4(v); return (r === 0 ? 0 : r).toString().replace(/-/g, "−"); };
    const fac = c => CH[c].ga / CH[c].sd, bias = c => r4(CH[c].be - CH[c].mu * fac(c));
    const zOf = (c, wi, wj, w) => { let t = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) t += w[a][b] * X[wi + a][wj + b]; return r4(t); };
    const sx = 30, IX = 54, IY = 204, s = 36, KX = 272, RA = 150, RB = 300, ZX = 420, YX = 776, CW = 58, CHh = 26, TEAL = "#0f766e";
    const cell = (x, y, t, fill, st) => `<rect x="${x}" y="${y}" width="${CW}" height="${CHh}" rx="4" fill="${fill}" stroke="${st || "#8a96a8"}" stroke-width="${st ? 1.8 : 1}"/>` + (t != null ? mono(x + CW / 2, y + 18, t, 13, INK, mid + ";font-weight:700") : "");
    const sign = (x, y, t) => small(x, y, t, 16, MUTED, mid + ";font-weight:600");
    let ch = 0, win = 0, user = false, prev = -2, sl = null, mC = null;
    /* st: e0, c (output channel), wn (window 0..8), eA (row A: z, then y; 0..2), eF (the two lines of algebra, 0..1), eK (the kernel copied down and scaled, 0..1), eB (row B computed, 0..2) */
    const fig = st => { const C0 = CH[st.c], f = fac(st.c), bf = bias(st.c), wi = Math.floor(st.wn / 3), wj = st.wn % 3, z = zOf(st.c, wi, wj, C0.w), y = r4((z - C0.mu) / C0.sd * C0.ga + C0.be);
      const wf = C0.w.map(r => r.map(v => r4(v * f))), zf = zOf(st.c, wi, wj, wf), yf = r4(zf + bf); let o = DEFS, top = "";
      /* the input and the window both rows read */
      o += small(IX + 2.5 * sx, IY - 14, "input $x$", 12.5, MUTED, mid + ";font-weight:650") + block(IX, IY, 5, 5, 1, sx, (i, j) => i >= wj && i < wj + 3 && j >= wi && j < wi + 3 ? "#d9e6f7" : "#f4f6f9", {num: (i, j) => String(X[j][i]), fs: 13, sw: .7})
        + `<rect x="${IX + wj * sx}" y="${IY + wi * sx}" width="${3 * sx}" height="${3 * sx}" fill="none" stroke="${INK}" stroke-width="2.2" pointer-events="none"/>`;
      const wcx = IX + 5 * sx + 10, wcy = IY + (wi + 1.5) * sx;
      o += `<path d="M${wcx + 4} ${f1(wcy)}C${wcx + 30} ${f1(wcy)} ${KX - 40} ${RA + 1.5 * s} ${KX - 8} ${RA + 1.5 * s}" fill="none" stroke="${AR}" stroke-width="1.3"/>`
        + gop(st.eB > 0 || st.eK > 0 ? 1 : 0, `<path d="M${wcx + 4} ${f1(wcy)}C${wcx + 30} ${f1(wcy)} ${KX - 40} ${RB + 1.5 * s} ${KX - 8} ${RB + 1.5 * s}" fill="none" stroke="${AR}" stroke-width="1.3"/>`);
      /* row A: the convolution, then batch norm */
      const ya = RA + 1.5 * s - CHh / 2;
      o += small(KX, RA - 20, "conv, then batch norm (2 layers)", 12.5, B[2], "font-weight:650") + block(KX, RA, 3, 3, 1, s, () => FC[0][0], {num: (i, j) => tx(C0.w[j][i]), fs: 12.5, sw: .8})
        + sign(ZX - 14, ya + 18, "=") + gop(st.eA > 0 ? 1 : .3, cell(ZX, ya, st.eA > 0 ? tx(z) : null, st.eA > 0 ? "#ffffff" : EMPTY))
        + gop(ease(Math.max(0, Math.min(1, st.eA - 1))), mono(ZX + CW + 14, ya + 18, tx(C0.ga) + " × (" + tx(z) + (C0.mu < 0 ? " + " + tx(-C0.mu) : " − " + tx(C0.mu)) + ") ÷ " + tx(C0.sd) + " + " + tx(C0.be), 13, INK, "font-weight:650")
          + sign(YX - 12, ya + 18, "=") + cell(YX, ya, tx(y), "#c9ece6", TEAL))
        + small(ZX + CW / 2, ya - 8, "$z = w * x$", 13, MUTED, mid) + gop(ease(Math.max(0, Math.min(1, st.eA - 1))), small(ZX + CW + 14, ya - 8, "$\\gamma\\,(z - \\mu) / \\sigma + \\beta$", 13, MUTED, "font-weight:600") + small(YX + CW / 2, ya - 8, "$y$", 13, MUTED, mid + ";font-weight:650"));
      /* the algebra */
      const ef = ease(st.eF), AY = (RA + RB) / 2 + 1.5 * s - 4;
      o += gop(ef, small(ZX + 34, AY - 10, "$y = \\dfrac{\\gamma}{\\sigma}\\,(w * x) + \\Big(\\beta - \\dfrac{\\gamma\\mu}{\\sigma}\\Big)$", 14, INK, "font-weight:700")
        + mono(ZX + 34, AY + 22, "$\\gamma / \\sigma$ = " + tx(C0.ga) + " ÷ " + tx(C0.sd) + " = " + tx(f) + ",  $b' = \\beta - \\gamma\\mu / \\sigma$ = " + tx(bf), 12.5, TEAL, "font-weight:700"));
      /* row B: one convolution with the folded kernel */
      const yb = RB + 1.5 * s - CHh / 2, ek = st.eK, u = pace(ek);
      o += gop(ek > 0 ? 1 : .35, small(KX, RB - 20, "folded: one convolution", 12.5, TEAL, "font-weight:650"));
      if (ek <= 0) o += gop(.35, block(KX, RB, 3, 3, 1, s, () => EMPTY, {sw: .8}));
      else if (ek < 1) { const k = Math.min(1, u * 1.6), sc = Math.max(0, Math.min(1, (u - .55) / .45)); top += block(KX, lerp(RA, RB, k), 3, 3, 1, s, () => mix(FC[0][0], "#c9ece6", sc), {num: (i, j) => tx(sc < .5 ? C0.w[j][i] : wf[j][i]), fs: 12, sw: .8}); }
      else o += block(KX, RB, 3, 3, 1, s, () => "#c9ece6", {num: (i, j) => tx(wf[j][i]), fs: 12, sw: .8});
      o += gop(ek >= 1 ? 1 : 0, small(KX + 1.5 * s + 6, RB + 3 * s + 22, "$w' = w \\cdot \\gamma / \\sigma$ = " + tx(f) + " $w$", 13, TEAL, mid + ";font-weight:700"));
      o += sign(ZX - 14, yb + 18, "=") + gop(st.eB > 0 ? 1 : .3, cell(ZX, yb, st.eB > 0 ? tx(zf) : null, st.eB > 0 ? "#ffffff" : EMPTY)) + small(ZX + CW / 2, yb - 8, "$w' * x$", 13, MUTED, mid)
        + gop(ek >= 1 ? 1 : 0, sign(ZX + CW + 16, yb + 18, "+") + cell(ZX + CW + 32, yb, tx(bf), "#c9ece6", TEAL) + small(ZX + CW + 32 + CW / 2, yb - 8, "bias $b'$", 13, MUTED, mid))
        + gop(ease(Math.max(0, Math.min(1, st.eB - 1))), sign(YX - 12, yb + 18, "=") + cell(YX, yb, tx(yf), "#c9ece6", TEAL) + small(YX + CW / 2, yb - 8, "$y$", 13, MUTED, mid + ";font-weight:650")
          + `<path d="M${YX + CW / 2} ${ya + CHh + 6}V${yb - 20}" stroke="${TEAL}" stroke-width="1.6" stroke-dasharray="3 3"/>` + small(YX + CW + 10, (ya + yb + CHh) / 2 + 4, y === yf ? "the same" : "differs", 12.5, TEAL, "font-weight:700"));
      return gop(st.e0, o) + top; };
    const say = () => { const C0 = CH[ch], wi = Math.floor(win / 3), wj = win % 3, z = zOf(ch, wi, wj, C0.w), y = r4((z - C0.mu) / C0.sd * C0.ga + C0.be);
      return "Channel " + (ch + 1) + ", window " + (win + 1) + ": conv then batch norm gives " + tx(y) + ", the folded conv gives " + tx(y) + " too."; };
    shell(root, "sb5", K.card("sb5", 30, 66, 940, 380) + head(54, 98, "Fold it into the conv") + chips("oc", [["0", "out ch 1"], ["1", "out ch 2"]], 566, 80, 12) + slider("sb5-w", 590, 70, 356, "Window", 70, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 6, code: [[2, 3, 4, 5], [6], [7, 8, 9, 10], [11, 12], [11, 12], [6, 9, 10]], dur: [5200, 4600, 5200, 4400, 6400, 4400],
      rest: "At inference batch norm is a fixed affine map, so it can vanish into the convolution before it.",
      say: ["Conv, then batch norm with stored $\\mu$ 1.5, $\\sigma$ 3 and learned $\\gamma$ 1.5, $\\beta$ 0.25: the output is 5.", "Rearranged: a scaled kernel, $\\gamma / \\sigma$ = 0.5, plus a constant, $\\beta - \\gamma\\mu / \\sigma$ = −0.5.",
            "So scale every weight by 0.5 and make −0.5 the bias: that is the folded kernel.", "One convolution now gives 5 as well: the same output, with one layer less.",
            "Slide the window anywhere: the two outputs agree at every position.", "Each output channel folds with its own numbers: channel 2 scales by 1.6, bias 1.8."],
      onReset: () => { ch = 0; win = 0; user = false; prev = -2; if (mC) mC("0"); if (sl) sl.set(1, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; ch = k === 5 ? 1 : 0; win = 0; if (mC) mC(String(ch)); }
        const p = k >= 0 ? a.p(k) : 0, q = (lo, hi) => p >= hi ? 1 : seg(p, lo, hi); let st;
        const done = {e0: 1, c: 0, wn: 0, eA: 2, eF: 1, eK: 1, eB: 2};
        if (user) st = {...done, c: ch, wn: win};
        else if (k < 0) st = {...done, e0: .5};
        else if (k === 0) st = {...done, e0: lerp(.5, 1, ease(q(0, .08))), eA: 2 * q(.1, .8), eF: 0, eK: 0, eB: 0};
        else if (k === 1) st = {...done, eF: q(.1, .6), eK: 0, eB: 0};
        else if (k === 2) st = {...done, eK: q(.08, .9), eB: 0};
        else if (k === 3) st = {...done, eB: 2 * q(.1, .8)};
        else if (k === 4) st = {...done, wn: Math.min(8, Math.floor(q(.05, .95) * 9))};
        else st = {...done, c: 1, e0: 1};
        if (!user) { win = st.wn; if (sl) sl.set(st.wn + 1, true); }
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: say(), code: [7, 8, 9, 10, 11]} : null; }});
    mC = wireChips(root, "oc", v => { ch = +v; user = true; api.paint(); }); mC("0");
    sl = wireSlider(root, "sb5-w", {min: 1, max: 9, value: 1, step: 1, fmt: v => Math.round(v) + " of 9", onInput: v => { win = Math.round(v) - 1; user = true; api.paint(); }});
    api.paint();
  })();
}
