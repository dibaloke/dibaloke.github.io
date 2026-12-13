import { getKits } from "./kit.js";

/* CN:S deformable convolution.
   df1: a thin stroke of slope 1/2 on a 13 x 7 grid (8 where it crosses a cell centre, 4 and 4 where it runs between two rows). A kernel of ones reads nine taps:
        on a fixed square (standard), on a square spread by 2 (dilated), or each moved by its own offset onto the stroke (deformable; a tap between two rows is interpolated).
        The offsets are set by hand here: tap n goes to column cx + n - 4 on the stroke. In a real layer a second convolution predicts them at every place. */
export function initialize(slide) {
  const { P, C } = getKits(slide);
  const {K, TONE, ease, f1, mono, INK, MUTED, lerp, seg, mix, head, small, mid, shell, host, chips, wireChips, slider, wireSlider, gop} = P;
  const {block, DEFS, DX, DY, LINE, EMPTY, G2, arrow} = C, B = TONE.b, KT = "#3fb65c";
  const pace = v => .65 * v + .35 * ease(v), live = v => v > 0 && v < 1, nf = v => String(Math.round(v * 100) / 100).replace("-", "−");

  (() => {
    const root = host("cn-deform", "df1");
    if (!root) return;
    const NX = 13, NY = 7, s = 32, GX = 58, GY = 184, VX = 610, VY = 200, sv = 42, OXc = 826, OYc = 240;
    const V = (x, y) => x < 0 || y < 0 || x >= NX || y >= NY ? 0 : x % 2 === 0 ? (y === x / 2 ? 8 : 0) : (y === (x - 1) / 2 || y === (x + 1) / 2 ? 4 : 0);
    const samp = (px, py) => { const x0 = Math.floor(px), y0 = Math.floor(py), tx = px - x0, ty = py - y0; return (1 - tx) * (1 - ty) * V(x0, y0) + tx * (1 - ty) * V(x0 + 1, y0) + (1 - tx) * ty * V(x0, y0 + 1) + tx * ty * V(x0 + 1, y0 + 1); };
    const reg = (cx, n) => [cx + n % 3 - 1, Math.floor(cx / 2) + Math.floor(n / 3) - 1];
    const tapAt = (md, cx, n) => { const [x, y] = reg(cx, n), cy = Math.floor(cx / 2); return md === "std" ? [x, y] : md === "dil" ? [cx + 2 * (n % 3 - 1), cy + 2 * (Math.floor(n / 3) - 1)] : [cx + n - 4, (cx + n - 4) / 2]; };
    const sum = (md, cx) => [0, 1, 2, 3, 4, 5, 6, 7, 8].reduce((t, n) => t + samp(...tapAt(md, cx, n)), 0);
    const px = x => GX + (x + .5) * s, py = y => GY + (y + .5) * s, fillOf = v => v >= 8 ? "#6f93c4" : v >= 4 ? "#b9cde8" : "#f6f8fb";
    let mode = "def", cx = 6, tap = 3, user = false, prev = -2, sl = null, mM = null;
    /* st: e0, from, to (the kernels the taps move between), u (how far, 0..1), cx (the column of the kernel's centre), nV (values written for `to`, 0..9; before that the values of `from` stand, or none), tap (the tap explained, -1: none) */
    const fig = st => { const cx = st.cx, cy = Math.floor(cx / 2), u = pace(st.u), nV = Math.floor(st.nV + 1e-9); let o = DEFS, top = "";
      o += gop(st.e0, C.cap(GX, GY, NX, 1, s, "feature with a thin stroke", B[2]) + block(GX, GY, NX, NY, 1, s, (i, j) => fillOf(V(i, j)), {num: (i, j) => V(i, j) ? String(V(i, j)) : null, fs: 12.5, sw: .7, ink: (i, j) => V(i, j) >= 8 ? "#ffffff" : "#1f2937"}));
      /* the square a standard kernel reads, and the nine taps on their way */
      top += `<rect x="${GX + (cx - 1) * s}" y="${GY + (cy - 1) * s}" width="${3 * s}" height="${3 * s}" fill="none" stroke="#1f2937" stroke-width="1.6" stroke-dasharray="5 4" pointer-events="none"/>`;
      const pos = n => { const a = tapAt(st.from, cx, n), b = tapAt(st.to, cx, n); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; };
      for (let n = 0; n < 9; n++) { const [x, y] = pos(n), [rx, ry] = reg(cx, n), moved = Math.abs(x - rx) + Math.abs(y - ry) > .01, hot = st.tap === n;
        if (moved) top += `<path d="M${f1(px(rx))} ${f1(py(ry))}L${f1(px(x))} ${f1(py(y))}" stroke="${G2}" stroke-width="1.3" opacity=".75"/><circle cx="${f1(px(rx))}" cy="${f1(py(ry))}" r="2.6" fill="${G2}" opacity=".75"/>`;
        top += `<circle cx="${f1(px(x))}" cy="${f1(py(y))}" r="${hot ? 8 : 6.5}" fill="${KT}" stroke="${hot ? "#1f2937" : "#ffffff"}" stroke-width="${hot ? 2.4 : 1.6}" data-tp="${n}" style="cursor:pointer"/>`; }
      /* what the taps read, and the output of a kernel of ones */
      const vOf = n => n < nV ? samp(...tapAt(st.to, cx, n)) : st.keep ? samp(...tapAt(st.from, cx, n)) : null;
      const vals = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(vOf), full = vals.every(v => v != null), total = full ? vals.reduce((a, b) => a + b, 0) : null;
      o += gop(st.e0, C.cap(VX, VY, 3, 1, sv, "what the nine taps read", G2) + block(VX, VY, 3, 3, 1, sv, (i, j) => { const v = vals[j * 3 + i]; return v == null ? EMPTY : fillOf(v); },
        {num: (i, j) => { const v = vals[j * 3 + i]; return v == null ? null : nf(v); }, fs: 14, sw: .8, ink: (i, j) => (vals[j * 3 + i] || 0) >= 8 ? "#ffffff" : "#1f2937", attr: (i, j) => `data-tp="${j * 3 + i}" style="cursor:pointer"`})
        + arrow(VX + 3 * sv + sv * DX + 12, OXc - 12, VY + 1.5 * sv) + C.cap(OXc, OYc, 1, 1, 46, "sum", G2) + block(OXc, OYc, 1, 1, 1, 46, () => total == null ? EMPTY : mix("#ffffff", KT, .55), {num: () => total == null ? null : nf(total), fs: 16, sw: .9}));
      if (st.tap >= 0 && full) { const n = st.tap, [x, y] = tapAt(st.to, cx, n), [rx, ry] = reg(cx, n), ddx = x - rx, ddy = y - ry, fr = y !== Math.floor(y), v = samp(x, y);
        top += `<rect x="${VX + (n % 3) * sv}" y="${VY + Math.floor(n / 3) * sv}" width="${sv}" height="${sv}" fill="none" stroke="#1f2937" stroke-width="2.6" pointer-events="none"/>`;
        if (fr) top += `<rect x="${GX + x * s}" y="${GY + Math.floor(y) * s}" width="${s}" height="${2 * s}" fill="none" stroke="${G2}" stroke-width="2.2" pointer-events="none"/>`;
        top += mono(VX + 1.5 * sv, VY + 3 * sv + 34, "tap " + (n + 1) + (ddx || ddy ? ": moved " + [ddx ? nf(Math.abs(ddx)) + (ddx > 0 ? " right" : " left") : "", ddy ? nf(Math.abs(ddy)) + (ddy > 0 ? " down" : " up") : ""].filter(Boolean).join(", ") : ": not moved"), 13, INK, mid + ";font-weight:700")
          + mono(VX + 1.5 * sv, VY + 3 * sv + 56, fr ? "0.5 × " + V(x, Math.floor(y)) + " + 0.5 × " + V(x, Math.floor(y) + 1) + " = " + nf(v) : "reads one cell: " + nf(v), 13, INK, mid + ";font-weight:700"); }
      return o + top; };
    const NAME = {std: "Standard", dil: "Dilated by 2", def: "Deformable"};
    shell(root, "df1", K.card("df1", 30, 66, 940, 380) + head(54, 98, "Nine taps that may move") + chips("md", [["std", "standard"], ["dil", "dilated"], ["def", "deformable"]], 566, 80, 12) + slider("df1-x", 590, 70, 356, "Place", 54, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[11], [11], [13, 14], [14], [6, 7, 13]], dur: [4200, 4600, 5200, 3600, 5600], rest: "A kernel reads the same square of cells everywhere. What if the object is not a square?",
      say: ["A standard kernel reads nine cells in a fixed square. Most of this stroke lies outside it.", "Dilation spreads the taps, but the grid stays rigid. Here it catches even less of the stroke.",
            "A deformable kernel moves each tap by its own offset. Here all nine line up along the stroke.", "An offset may land between cells. The value there is interpolated from the cells around it.",
            "A second convolution predicts the offsets at every place, so the kernel bends as it moves."],
      onReset: () => { mode = "def"; cx = 6; tap = 3; user = false; prev = -2; if (mM) mM("def"); if (sl) sl.set(6, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; mode = k === 0 ? "std" : k === 1 ? "dil" : "def"; cx = 6; tap = 3; if (mM) mM(mode); if (sl) sl.set(6, true); }
        const p = k >= 0 ? a.p(k) : 0, run = (lo, hi) => p >= hi ? 9 : 9 * seg(p, lo, hi) * .9999; let st;
        if (user) st = {e0: 1, from: mode, to: mode, u: 1, cx, nV: 9, tap};
        else if (k < 0) st = {e0: .5, from: "def", to: "def", u: 1, cx: 6, nV: 9, tap: -1};
        else if (k === 0) st = {e0: lerp(.5, 1, ease(seg(p, 0, .1))), from: "std", to: "std", u: 1, cx: 6, nV: run(.12, .9), tap: -1};
        else if (k === 1) st = {e0: 1, from: "std", to: "dil", u: p >= .55 ? 1 : seg(p, .08, .55), cx: 6, nV: run(.6, .95), keep: true, tap: -1};
        else if (k === 2) st = {e0: 1, from: "std", to: "def", u: p >= .66 ? 1 : seg(p, .08, .66), cx: 6, nV: run(.7, .97), keep: true, tap: -1};
        else if (k === 3) st = {e0: 1, from: "def", to: "def", u: 1, cx: 6, nV: 9, tap: 3};
        else { const c = p >= 1 ? 6 : 4 + Math.min(4, Math.floor(5 * seg(p, .05, .95) * .9999)); st = {e0: 1, from: "def", to: "def", u: 1, cx: c, nV: 9, tap: -1}; if (sl) sl.set(c, true); }
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: NAME[mode] + ": the nine taps read " + nf(sum(mode, cx)) + " in all at this place.", code: mode === "def" ? [13, 14] : [11]} : null; }});
    root.addEventListener("click", ev => { const t = ev.target.closest && ev.target.closest("[data-tp]"); if (!t || !root.contains(t)) return; tap = +t.dataset.tp; user = true; api.paint(); });
    mM = wireChips(root, "md", v => { mode = v; user = true; api.paint(); }); mM("def");
    sl = wireSlider(root, "df1-x", {min: 4, max: 8, value: 6, step: 1, fmt: v => "column " + (Math.round(v) + 1), onInput: v => { cx = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();
}
