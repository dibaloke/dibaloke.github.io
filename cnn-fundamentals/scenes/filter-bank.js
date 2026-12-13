import { getKits } from "./kit.js";

/* CN:B the filter bank: the feature volume of the last slide, up to four kernels of 27 numbers each, the flat grid each one gives, and the grids stacked into
   the output volume. Slider: how many kernels the layer has. Click a kernel or its grid: that channel comes to the front of the output. */
export function initialize(slide) {
  const { P, C } = getKits(slide);
  const {K, TONE, ease, f1, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, slider, wireSlider, gop} = P;
  const {block, nm, COL, DEFS, DX, DY, X3: X, rnd} = C, B = TONE.b;
  const root = host("cn-bank", "fb1");
  if (!root) return;
  const WB = [0, 1, 2, 3].map(f => [0, 1, 2].map(k => [0, 1, 2].map(j => [0, 1, 2].map(i => Math.floor(rnd(f * 101 + k * 17 + j * 5 + i + 40) * 3) - 1))));
  const FC = [["#bfe6c5", "#23863f"], ["#f9d6b3", "#a85a16"], ["#f6c3cb", "#a8324a"], ["#d9cbf2", "#63489f"]];
  const mx = 3, my = 2, out = (f, q) => { const pi = q % mx, pj = Math.floor(q / mx); let t = 0; for (let k = 0; k < 3; k++) for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) t += WB[f][k][b][a] * X[k][pj + b][pi + a]; return t; };
  const SI = 28, ox = 70, oy = 224, SK = 15, kx0 = 318, SG = 24, gx0 = 440, SV = 36, vx0 = 650, vy0 = 244, CY = 280, vdx = SV * DX, vdy = SV * DY;
  const ky = (f, n) => CY - 22 - (n - 1) * 35 + f * 70;
  const OUTL = ["output: $1 \\times 2 \\times 3$", "output: $2 \\times 2 \\times 3$", "output: $3 \\times 2 \\times 3$", "output: $4 \\times 2 \\times 3$"];
  const WL = ["$1 \\times 3 \\times 3 \\times 3$: 27 weights, 1 bias", "$2 \\times 3 \\times 3 \\times 3$: 54 weights, 2 biases", "$3 \\times 3 \\times 3 \\times 3$: 81 weights, 3 biases", "$4 \\times 3 \\times 3 \\times 3$: 108 weights, 4 biases"];
  let n = 3, sf = 0, user = false, picked = false, prev = -2, sl = null;
  const arrow = (x1, x2, y) => `<path d="M${f1(x1)} ${f1(y)}H${f1(x2 - 8)}" stroke="#7a8799" stroke-width="1.5"/><path d="M${f1(x2)} ${f1(y)}l-9 -4.6v9.2Z" fill="#7a8799"/>`;
  const fig = st => { const sel = Math.min(sf, st.n - 1), ix = ox + 5 * SI + 3 * SI * DX + 6, anyK = Math.max(...[0, 1, 2, 3].map(f => f < st.n ? st.eK(f) : 0)), anyG = Math.max(...[0, 1, 2, 3].map(f => f < st.n ? st.eG(f) : 0)), anyV = Math.max(...[0, 1, 2, 3].map(f => f < st.n ? st.eV(f) : 0));
    let o = DEFS + C.cap(ox, oy, 5, 3, SI, "feature: $3 \\times 4 \\times 5$", B[2]) + block(ox, oy, 5, 4, 3, SI, () => COL.inp, {num: (i, j) => nm(X[0][j][i]), fs: 12});
    o += gop(Math.max(.3, anyK), small(kx0 + (3 * SK + 3 * SK * DX) / 2, 121, "kernels", 12.5, INK, "text-anchor:middle;font-weight:650")) + gop(Math.max(.3, anyG), small(gx0 + (mx * SG + SG * DX) / 2, 121, "one grid each", 12.5, INK, "text-anchor:middle;font-weight:650"));
    // the bank: a dashed frame round every kernel
    if (st.eW > 0) o += gop(st.eW, `<rect x="${kx0 - 12}" y="${ky(0, st.n) - 19}" width="${3 * SK + 3 * SK * DX + 24}" height="${ky(st.n - 1, st.n) + 3 * SK + 27 - ky(0, st.n)}" rx="11" fill="none" stroke="#56637a" stroke-width="1.4" stroke-dasharray="5 4"/>`
      + small(ox, 384, "the filter bank: $C_{out} \\times C_{in} \\times K \\times K$", 12.5, INK, "font-weight:650") + small(ox, 404, WL[st.n - 1], 12.5, MUTED));
    for (let f = 0; f < st.n; f++) { const y = ky(f, st.n), eK = st.eK(f), eG = st.eG(f), gy = y + 22 - SG;

      if (picked && f === sel) o += `<rect x="${kx0 - 8}" y="${y - 14}" width="${gx0 + mx * SG + SG * DX + 16 - kx0}" height="${3 * SK + 22}" rx="9" fill="${mix("#ffffff", FC[f][0], .5)}"/>`;
      o += gop(eK, `<path d="M${f1(ix)} ${CY}L${kx0 - 6} ${y + 22}" stroke="#aab6c8" stroke-width="1.2"/><g data-f="${f}" style="cursor:pointer">` + block(kx0, y, 3, 3, 3, SK, () => FC[f][0], {dots: () => true, pat: "cn-dots-n"}) + `</g>`)
        + gop(eG, arrow(kx0 + 3 * SK + 3 * SK * DX + 8, gx0 - 6, y + 22) + `<g data-f="${f}" style="cursor:pointer">` + block(gx0, gy, mx, my, 1, SG, () => FC[f][0], {num: (i, j) => nm(out(f, j * mx + i)), fs: 12}) + `</g>`); }
    // the output volume: one slab per kernel, drawn from the back; the chosen channel is the front one
    if (anyV > 0) { o += gop(anyV, arrow(gx0 + mx * SG + SG * DX + 14, vx0 - 16, CY));
      for (let q = 0; q < sel; q++) o += `<rect x="${f1(vx0 + q * vdx)}" y="${f1(vy0 + q * vdy)}" width="${mx * SV}" height="${my * SV}" fill="none" stroke="#9aa8bc" stroke-width="1.1" stroke-dasharray="4 4"/>`;
      for (let f = st.n - 1; f >= sel; f--) { const e = st.eV(f); if (e <= 0) continue;
        o += block(lerp(gx0, vx0 + f * vdx, e), lerp(ky(f, st.n) + 22 - SG, vy0 + f * vdy, e), mx, my, 1, lerp(SG, SV, e), () => FC[f][0], f === sel && e >= 1 ? {num: (i, j) => nm(out(f, j * mx + i)), fs: 14} : {}); }
      o += gop(seg(Math.min(...[0, 1, 2, 3].map(f => f < st.n ? st.eV(f) : 1)), .8, 1), C.cap(vx0, vy0, mx, st.n, SV, OUTL[st.n - 1], INK)); }
    return o; };
  shell(root, "fb1", K.card("fb1", 30, 66, 940, 380) + head(54, 98, "Many kernels over one feature volume") + slider("fb1-n", 640, 70, 306, "Kernels", 76, "p") + `<g class="h-p"></g>`, []);
  const api = K.player({root, step: 1, code: [[0, 1], [2], [2], [5, 6], [2, 3, 7]], dur: [2600, 2600, 2600, 3200, 2400], rest: "One kernel returned one flat grid. A layer of a CNN needs many of them.",
    say: ["This is the kernel of the last slide, and the grid it gave.", "A second kernel has 27 numbers of its own, so the same feature gives another grid.", "And a third. Every kernel reads the whole feature volume.",
          "Stack the grids: each one becomes a channel of the output volume.", "All the kernels together are one tensor of weights: the filter bank."],
    onReset: () => { n = 3; sf = 0; user = picked = false; prev = -2; if (sl) sl.set(3, true); },
    paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = picked = false; sf = 0; n = 3; if (sl) sl.set(3, true); }
      const Pm = m => k > m ? 1 : k === m ? a.p(m) : 0, one = () => 1;
      root.querySelector(".h-p").innerHTML = fig(user ? {n, eK: one, eG: one, eV: one, eW: 1}
        : {n, eK: f => Math.max(.2, ease(seg(Pm(f), .05, .4))), eG: f => Math.max(.2, ease(seg(Pm(f), .5, .95))), eV: f => ease(seg(Pm(3), .06 + (2 - f) * .18, .5 + (2 - f) * .18)), eW: seg(Pm(4), .1, .6)}); }});
  root.addEventListener("click", ev => { const t = ev.target.closest && ev.target.closest("[data-f]"); if (!t || !root.contains(t)) return; sf = +t.dataset.f; picked = true; if (prev < 0) user = true; api.paint(); });
  sl = wireSlider(root, "fb1-n", {min: 1, max: 4, value: 3, step: 1, fmt: v => String(Math.round(v)), onInput: v => { n = Math.round(v); user = true; api.paint(); }});
  api.paint();
}
