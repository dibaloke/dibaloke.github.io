import { getKits } from "./kit.js";

/* CN:N Ghost module (GhostNet).
   gh1: a 3 x 3 conv from 48 to 96 channels, replaced: an ordinary conv makes 96 / s intrinsic maps, one small filter per map makes each of the others, all are stacked. One slab is 8 channels. Weights without biases and batch norm.
   gh2: one ghost by hand: one intrinsic map, one 3 x 3 filter, the map that comes out; beside it the 3 x 3 x 48 kernel an ordinary conv needs for one output map. */
export function initialize(slide) {
  const { P, C } = getKits(slide);
  const {K, TONE, ease, f1, sans, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, chips, wireChips, slider, wireSlider, gop} = P;
  const {block, COL, DEFS, DX, DY, LINE, FC, G2, EMPTY, nm} = C, B = TONE.b, KT = "#3fb65c", AR = "#7a8799", cm = v => v.toLocaleString("en-US");
  const tipR = (x, y, c = AR) => `<path d="M${f1(x)} ${f1(y)}l-9 -4.6v9.2Z" fill="${c}"/>`, tipU = (x, y, c = AR) => `<path d="M${f1(x)} ${f1(y)}l-4.6 9h9.2Z" fill="${c}"/>`;
  const pace = v => .65 * v + .35 * ease(v), live = v => v > 0 && v < 1;

  (() => {
    const root = host("cn-ghost", "gh1");
    if (!root) return;
    const s = 18, n = 4, f = n * s, DZ = .7, dx = s * DX * DZ, dy = s * DY * DZ, XI = 56, XM = 290, XG = 524, XO = 782, YA = 166, YB = 312, CIN = 48, NOUT = 96, ORD = 9 * CIN * NOUT, BX = 56, BW = 340;
    const mOf = r => NOUT / r / 8, prim = r => 9 * CIN * NOUT / r, cheap = r => (r - 1) * (NOUT / r) * 9;
    const INTR = {2: "48 intrinsic maps", 3: "32 intrinsic maps", 4: "24 intrinsic maps"}, GHO = {2: "48 ghost maps", 3: "64 ghost maps", 4: "72 ghost maps"}, ONLY = {2: "to 48 maps only", 3: "to 32 maps only", 4: "to 24 maps only"};
    let sr = 2, uq = 0, user = false, prev = -2, mM = null, sq = null;
    const pale = c => mix("#ffffff", c, .45);
    /* a stack of slabs, front first. cols[k]: a colour, or null for a place still empty (dashed); fill(k): how many of its cubes are in; mark: a slab to outline */
    const stack = (x, y, cols, fill, mark) => { let o = ""; for (let k = cols.length - 1; k >= 0; k--) { const X = x + k * dx, Y = y + k * dy;
        if (!cols[k]) { o += `<rect x="${f1(X)}" y="${f1(Y)}" width="${f}" height="${f}" fill="none" stroke="#9aa8bc" stroke-width="1" stroke-dasharray="4 4"/>`; continue; }
        const m = fill ? fill(k) : n * n, mf = Math.floor(m);
        o += block(X, Y, n, n, 1, s, (a, b) => { const q = b * n + a; return q < mf ? cols[k] : q === mf ? mix(EMPTY, cols[k], m - mf) : EMPTY; }, {sw: .7, dz: DZ}); }
      if (mark >= 0) o += `<rect x="${f1(x + mark * dx - 1)}" y="${f1(y + mark * dy - 1)}" width="${f + 2}" height="${f + 2}" fill="none" stroke="#1f2937" stroke-width="2.2"/>`;
      return o; };
    const frame = (x, y, c) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f}" height="${f}" fill="none" stroke="${c}" stroke-width="2.2"/>`;
    /* q 0..5: 0 the ordinary conv's price, 1 the primary conv, 2 the cheap filters (ghost slab by ghost slab), 3 the stacking, 4 the comparison */
    const fig = (q, e0, r) => { const m = mOf(r), g = 12 - m, per = r - 1, st = k => Math.max(0, Math.min(1, q - k)), e1 = st(1), e2 = st(2), e3 = st(3), eI = pace(seg(e3, .02, .47)), eG = pace(seg(e3, .52, .97));
      const ICOL = Array.from({length: m}, (_, k) => FC[k % 6][0]), GCOL = Array.from({length: g}, (_, j) => pale(FC[Math.floor(j / per) % 6][0])), gNow = e2 * g, gj = Math.min(g - 1, Math.floor(gNow));
      const yA = YA + f / 2, yB = YB + f / 2, xa = XI + f + 6 * dx + 8, xi = XM + f + m * dx + 8, ex = XM + f / 2, gx = XG + f + g * dx + 8, ox = XO + f / 2; let o = DEFS, fly = "";
      /* the wires */
      let w = C.arrow(xa, XM - 8, yA) + small((xa + XM - 8) / 2 - 2, yA - 9, "$3 \\times 3$ conv", 12, INK, mid + ";font-weight:650") + small((xa + XM - 8) / 2 - 2, yA + 19, ONLY[r], 12, MUTED, mid);
      w += C.arrow(xi, XO - 8, yA) + small((xi + XO - 8) / 2 - 2, yA - 9, "kept as they are", 12, INK, mid + ";font-weight:650");
      w += `<path d="M${ex} ${YA + f + 6}V${yB}H${XG - 16}" fill="none" stroke="${AR}" stroke-width="1.5"/>` + tipR(XG - 8, yB) + small((ex + XG - 8) / 2 + 4, yB - 9, "one $3 \\times 3$ filter per map", 12, INK, mid + ";font-weight:650")
        + small((ex + XG - 8) / 2 + 4, yB + 19, "9 weights each", 12, MUTED, mid);
      w += `<path d="M${f1(gx)} ${yB}H${ox}V${YA + f + 14}" fill="none" stroke="${AR}" stroke-width="1.5"/>` + tipU(ox, YA + f + 6) + small(ox + 9, (yB + YA + f) / 2 + 10, "stacked behind", 12, INK, "font-weight:650");
      o += gop(e0, w);
      /* the input, with the kernel's window while the primary conv runs */
      const p1 = Math.min(15, Math.floor(e1 * 16)), wi = p1 % 4, wj = Math.floor(p1 / 4), a0 = Math.max(0, wi - 1), b0 = Math.max(0, wj - 1), a1 = Math.min(4, wi + 2), b1 = Math.min(4, wj + 2);
      o += gop(e0, C.cap(XI, YA, n, 6 * DZ, s, "48 channels", B[2]) + stack(XI, YA, Array(6).fill(COL.inp), null, -1)
        + (live(e1) ? `<rect x="${XI + a0 * s}" y="${YA + b0 * s}" width="${(a1 - a0) * s}" height="${(b1 - b0) * s}" fill="${KT}" fill-opacity=".38" stroke="${G2}" stroke-width="2.2"/>` : ""));
      /* the intrinsic maps; the parent of the ghost being made is outlined */
      o += gop(e0, C.cap(XM, YA, n, m * DZ, s, INTR[r], INK) + (e1 > 0 ? stack(XM, YA, ICOL, () => e1 * 16, live(e2) ? Math.floor(gj / per) : -1) : stack(XM, YA, Array(m).fill(null), null, -1)));
      /* the ghosts, one slab after another */
      o += gop(e0, C.cap(XG, YB, n, g * DZ, s, GHO[r], INK) + stack(XG, YB, GCOL.map((c, j) => j <= gNow - 1e-9 || e2 >= 1 ? c : j === gj && e2 > 0 ? c : null), j => e2 >= 1 || j < gj ? 16 : (gNow - gj) * 16, -1));
      /* the output: the intrinsic maps in front, their ghosts behind */
      o += gop(e0, C.cap(XO, YA, n, 12 * DZ, s, "96 channels", G2) + stack(XO, YA, ICOL.map(c => eI >= 1 ? c : null).concat(GCOL.map(c => eG >= 1 ? c : null)), null, -1));
      if (live(eI)) { const X = lerp(XM, XO, eI); fly += frame(XM, YA, "#1f2937") + stack(X, YA, ICOL, null, -1) + frame(X, YA, "#1f2937"); }
      if (live(eG)) { const X = lerp(XG, XO + m * dx, eG), Y = lerp(YB, YA + m * dy, eG); fly += frame(XG, YB, "#1f2937") + stack(X, Y, GCOL, null, -1) + frame(X, Y, "#1f2937"); }
      /* the price: an ordinary conv, and the two parts of the Ghost module, to one scale */
      const wp = prim(r), wc = cheap(r), eo = st(0), by1 = 398, by2 = 438, wpx = BW * wp / ORD, wcx = BW * wc / ORD;
      o += gop(e0, small(BX, by1 - 8, "an ordinary 3 × 3 conv: " + cm(ORD) + " weights", 12.5, INK, "font-weight:650") + `<rect x="${BX}" y="${by1}" width="${BW}" height="12" fill="#eef2f7" stroke="#c3cedd"/>`
        + (eo > 0 ? `<rect x="${BX}" y="${by1}" width="${f1(BW * eo)}" height="12" fill="${B[3]}"/>` : "")
        + small(BX, by2 - 8, e2 >= 1 ? "Ghost module: " + cm(wp) + " + " + cm(wc) + " = " + cm(wp + wc) + " weights" : e1 >= 1 ? "Ghost module: " + cm(wp) + " so far" : "Ghost module", 12.5, e1 > 0 ? INK : MUTED, "font-weight:650")
        + `<rect x="${BX}" y="${by2}" width="${BW}" height="12" fill="#eef2f7" stroke="#c3cedd"/>` + (e1 > 0 ? `<rect x="${BX}" y="${by2}" width="${f1(wpx * e1)}" height="12" fill="${B[3]}"/>` : "")
        + (e2 > 0 ? `<rect x="${f1(BX + wpx)}" y="${by2}" width="${f1(Math.max(1.2, wcx * e2))}" height="12" fill="${KT}"/>` : ""));
      return o + fly; };
    const SAY = {2: "s = 2: one ghost for every intrinsic map. 21,168 weights, about half of 41,472.", 3: "s = 3: two ghosts for every intrinsic map. 14,400 weights, about a third.", 4: "s = 4: three ghosts each. 11,016 weights, but only 24 maps are computed in full."};
    shell(root, "gh1", K.card("gh1", 30, 66, 940, 380) + head(54, 98, "One slab: 8 channels") + chips("gr", [["2", "s = 2"], ["3", "s = 3"], ["4", "s = 4"]], 566, 80, 12) + slider("gh1-q", 590, 70, 356, "Scan", 50, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[0, 1], [3, 4, 5, 6, 12], [7, 8, 9, 10, 13], [14], [3, 14]], dur: [3200, 4200, 5600, 6600, 3000], rest: "An ordinary convolution pays the full price for every output map. Do all of them need it?",
      say: ["A 3 × 3 conv from 48 to 96 channels: 432 weights for every output map, 41,472 in all.", "The Ghost module makes only half of the maps that way. These are the intrinsic maps.", "Every other map is one intrinsic map, passed through a small filter of its own: 9 weights.",
            "Intrinsic maps and ghosts are stacked. The next layer sees 96 channels, as before.", "Half of the maps cost next to nothing: 21,168 weights where the conv needs 41,472."],
      onReset: () => { sr = 2; uq = 0; user = false; prev = -2; if (mM) mM("2"); if (sq) sq.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; sr = 2; if (mM) mM("2"); }
        const p = k >= 0 ? a.p(k) : 0, q = user ? uq : k < 0 ? 0 : k + (p >= 1 ? 1 : p * .9999);
        if (!user && sq) sq.set(Math.round(q * 50) / 50, true);
        root.querySelector(".h-p").innerHTML = fig(q, user || k >= 0 ? 1 : .5, sr);
        return user ? {say: SAY[sr], code: [3, 12, 13, 14]} : null; }});
    mM = wireChips(root, "gr", v => { sr = +v; if (!user) uq = 5; user = true; if (sq) sq.set(uq, true); api.paint(); }); mM("2");
    sq = wireSlider(root, "gh1-q", {min: 0, max: 5, value: 0, step: .02, fmt: v => v < 1 ? "the price" : v < 2 ? "primary" : v < 3 ? "cheap" : v < 4 ? "stack" : v < 5 ? "compare" : "done", onInput: v => { uq = v; user = true; api.paint(); }});
    api.paint();
  })();

  (() => {
    const root = host("cn-ghost", "gh2");
    if (!root) return;
    const cs = 38, XA = 92, YM = 166, XK = 346, XB = 520, XR = 768, ks = 24, Y = [[0, 0, 1, 3, 2], [0, 2, 5, 6, 3], [1, 4, 8, 5, 1], [2, 6, 5, 2, 0], [1, 3, 2, 0, 0]];
    const KS = {smooth: [[0, 1, 0], [1, 0, 1], [0, 1, 0]], edge: [[0, 0, 0], [-1, 0, 1], [0, 0, 0]], shift: [[0, 0, 0], [1, 0, 0], [0, 0, 0]]};
    const at = (j, i) => j < 0 || j > 4 || i < 0 || i > 4 ? 0 : Y[j][i];
    const gv = (kn, j, i) => { let t = 0; for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) t += KS[kn][b][a] * at(j + b - 1, i + a - 1); return t; };
    const GMAX = {}; Object.keys(KS).forEach(kn => { let m = 1; for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) m = Math.max(m, Math.abs(gv(kn, j, i))); GMAX[kn] = m; });
    /* the sum at one place, written out: only the taps that are not zero */
    const terms = (kn, j, i) => { const o = []; for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) { const k = KS[kn][b][a]; if (k) o.push((k < 0 ? "− " : "+ ") + at(j + b - 1, i + a - 1)); }
      const t = o.join(" "); return (t.startsWith("+ ") ? t.slice(2) : "−" + t.slice(2)) + (o.length > 1 ? " = " + nm(gv(kn, j, i)) : ""); };
    let kn = "smooth", sel = 12, user = false, prev = -2, mM = null, sl = null;
    const OR = FC[1];
    /* st: e0, kn, nP 0..25 (places of the ghost written), cur (the place being worked, or -1), eO 0..1 (the ordinary kernel, slab by slab) */
    const fig = st => { const K3 = KS[st.kn], cur = st.cur, ci = cur % 5, cj = Math.floor(cur / 5); let o = DEFS;
      o += gop(st.e0, C.cap(XA, YM, 5, .3, cs, "one intrinsic map", OR[1]) + block(XA, YM, 5, 5, 1, cs, (i, j) => mix("#ffffff", "#f0a24e", .12 + .88 * Y[j][i] / 8), {num: (i, j) => String(Y[j][i]), fs: 14, sw: .8, dz: .3,
        attr: (i, j) => `data-pl="${j * 5 + i}" style="cursor:pointer"`}));
      if (cur >= 0) { const a0 = Math.max(0, ci - 1), b0 = Math.max(0, cj - 1), a1 = Math.min(5, ci + 2), b1 = Math.min(5, cj + 2);
        o += `<rect x="${XA + a0 * cs}" y="${YM + b0 * cs}" width="${(a1 - a0) * cs}" height="${(b1 - b0) * cs}" fill="${KT}" fill-opacity=".22" stroke="${G2}" stroke-width="2.6" pointer-events="none"/>`; }
      o += gop(st.e0, sans((XA + 5 * cs + XK) / 2, YM + 2.5 * cs + 9, "∗", 24, MUTED, mid) + sans((XK + 3 * cs + XB) / 2, YM + 2.5 * cs + 8, "=", 24, MUTED, mid)
        + C.cap(XK, YM + cs, 3, .3, cs, "its filter: 9 weights", G2) + block(XK, YM + cs, 3, 3, 1, cs, () => COL.ker, {dots: () => true, num: (a, b) => nm(K3[b][a]), fs: 14, sw: .8, dz: .3}));
      o += gop(st.e0, C.cap(XB, YM, 5, .3, cs, "its ghost", OR[1]) + block(XB, YM, 5, 5, 1, cs, (i, j) => { const q = j * 5 + i, v = gv(st.kn, j, i); return q < st.nP ? mix("#ffffff", v < 0 ? "#7fa8dc" : "#f6c48f", .1 + .9 * Math.abs(v) / GMAX[st.kn]) : EMPTY; },
        {num: (i, j) => j * 5 + i < st.nP ? nm(gv(st.kn, j, i)) : "", fs: 14, sw: .8, dz: .3, attr: (i, j) => `data-pl="${j * 5 + i}" style="cursor:pointer"`}));
      if (cur >= 0) o += `<rect x="${XB + ci * cs}" y="${YM + cj * cs}" width="${cs}" height="${cs}" fill="none" stroke="${G2}" stroke-width="2.6" pointer-events="none"/>` + mono(XB + 2.5 * cs, YM + 5 * cs + 28, terms(st.kn, cj, ci), 14, INK, mid + ";font-weight:700");
      /* what an ordinary conv needs for one output map: a 3 x 3 kernel through all 48 input channels (six slabs of 8) */
      const nO = Math.round(st.eO * 6), kd = ks * DX * .6, kdy = ks * DY * .6, ky = YM + 2.5 * cs - 1.5 * ks + 8; let ok = "";
      for (let k = 5; k >= 0; k--) ok += k < nO ? block(XR + k * kd, ky + k * kdy, 3, 3, 1, ks, () => COL.ker, {dots: () => true, sw: .7, dz: .6})
        : `<rect x="${f1(XR + k * kd)}" y="${f1(ky + k * kdy)}" width="${3 * ks}" height="${3 * ks}" fill="none" stroke="#9aa8bc" stroke-width="1" stroke-dasharray="4 4"/>`;
      o += gop(st.e0 * (st.eO > 0 ? 1 : .5), C.cap(XR, ky, 3, 6 * .6, ks, "an ordinary conv: $3 \\times 3 \\times 48$", INK) + ok + small(XR + 1.5 * ks + 3 * kd, ky + 3 * ks + 22, "432 weights for one map", 12.5, st.eO >= 1 ? INK : MUTED, mid + ";font-weight:650"));
      return o; };
    const SAY = {smooth: "This filter adds the four neighbours of each place. A blurred copy: a ghost of the map.", edge: "This one takes the right neighbour minus the left: the same map, as its edges.", shift: "This one copies the left neighbour: the same map, moved one place to the right."};
    shell(root, "gh2", K.card("gh2", 30, 66, 940, 380) + head(54, 98, "A ghost, by hand") + chips("gk", [["smooth", "smooth"], ["edge", "edge"], ["shift", "shift"]], 566, 80, 12) + slider("gh2-p", 590, 70, 356, "Place", 52, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 2, code: [[0], [1, 2, 3, 4], [5, 6], [1, 2, 3, 4], [7]], dur: [2600, 5600, 3200, 5000, 2800], rest: "How can a map be made with 9 weights? One intrinsic map, and one small filter.",
      say: ["One intrinsic map, 5 × 5. Its ghost will be this same map, seen through a 3 × 3 filter.", "The filter slides over this one map only. Here it adds the four neighbours of each place.", "An ordinary conv reads all 48 input channels for one output map: 432 weights, not 9.",
            "A second filter on the same map gives a second ghost: right neighbour minus left.", "Ghosts add variety for almost nothing, but only variety the intrinsic maps already hold."],
      onReset: () => { kn = "smooth"; sel = 12; user = false; prev = -2; if (mM) mM("smooth"); if (sl) sl.set(12, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; kn = k >= 3 ? "edge" : "smooth"; if (mM) mM(kn); }
        let st;
        if (user) st = {e0: 1, kn, nP: 25, cur: sel, eO: 1};
        else if (k < 1) st = {e0: k === 0 ? lerp(.5, 1, ease(seg(a.p(0), .05, .5))) : .5, kn: "smooth", nP: 0, cur: -1, eO: 0};
        else { const p = a.p(k), sc = p >= 1 ? 25 : 25 * seg(p, .04, .96);
          st = k === 1 ? {kn: "smooth", nP: Math.floor(sc), cur: sc >= 25 ? -1 : Math.floor(sc), eO: 0} : k === 2 ? {kn: "smooth", nP: 25, cur: -1, eO: p >= 1 ? 1 : seg(p, .08, .8)}
            : k === 3 ? {kn: "edge", nP: Math.floor(sc), cur: sc >= 25 ? -1 : Math.floor(sc), eO: 1} : {kn: "edge", nP: 25, cur: -1, eO: 1};
          st.e0 = 1; }
        if (!user && sl && st.cur >= 0) sl.set(st.cur, true);
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: SAY[kn], code: [1, 2, 3, 4]} : null; }});
    root.addEventListener("click", ev => { const t = ev.target.closest && ev.target.closest("[data-pl]"); if (!t || !root.contains(t)) return; sel = +t.dataset.pl; user = true; if (sl) sl.set(sel, true); api.paint(); });
    mM = wireChips(root, "gk", v => { kn = v; user = true; api.paint(); }); mM("smooth");
    sl = wireSlider(root, "gh2-p", {min: 0, max: 24, value: 12, step: 1, fmt: v => "(" + (Math.floor(Math.round(v) / 5) + 1) + ", " + (Math.round(v) % 5 + 1) + ")", onInput: v => { sel = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- Feature Pyramid Network. One cube: 256 channels. C2..C5 run left to right, each half the grid and twice the channels of the one before; under each, on the same axis, the map of the pyramid.
     fp1: bottom-up, then from the top: a 1 x 1 conv brings each C to 256 channels, the map from the level above comes down doubled in size, the two are added. fp2: one box, laid over the grid of every level ---------- */
  const tipD = (x, y, c = AR) => `<path d="M${f1(x)} ${f1(y)}l-4.6 -9h9.2Z" fill="${c}"/>`, tipL = (x, y, c = AR) => `<path d="M${f1(x)} ${f1(y)}l9 -4.6v9.2Z" fill="${c}"/>`;
  (() => {
    const root = host("cn-fpn", "fp1");
    if (!root) return;
    const s = 13, N = [8, 4, 2, 1], DP = [1, 2, 4, 8], XC = [56, 312, 521, 715], YC = 174, YM = 320, YF = 406, dx = s * DX, dy = s * DY;
    const fz = k => N[k] * s, cx = k => XC[k] + fz(k) / 2, ct = k => YC - fz(k) / 2, mt = k => YM - fz(k) / 2;
    const H1 = ["$C_2$, stride 4", "$C_3$, stride 8", "$C_4$, stride 16", "$C_5$, stride 32"], H2 = ["256 channels", "512 channels", "1024 channels", "2048 channels"], PL = ["$P_2$", "$P_3$", "$P_4$", "$P_5$"];
    const MC = []; MC[3] = FC[3][0]; for (let k = 2; k >= 0; k--) MC[k] = mix(FC[k][0], MC[k + 1], .5);
    let uq = 0, user = false, prev = -2, sq = null;
    const frame = (x, y, w, c) => `<rect x="${f1(x - 1)}" y="${f1(y - 1)}" width="${f1(w + 2)}" height="${f1(w + 2)}" fill="none" stroke="${c}" stroke-width="2.2"/>`;
    /* q 0..6: 0 bottom-up; 1 the top level; 2, 3, 4 the levels below it (lateral and upsampled map travel, then add); 5 the 3 x 3 convs and the heads */
    const fig = (q, e0) => { let o = DEFS, fly = "";
      const stg = k => 4 - k, tOf = k => Math.max(0, Math.min(1, q - stg(k))), eLat = k => pace(seg(tOf(k), .06, k === 3 ? .9 : .6)), eUp = k => k === 3 ? 1 : pace(seg(tOf(k), .06, .6)), fused = k => k === 3 ? eLat(3) >= 1 : tOf(k) >= .66, e5 = Math.max(0, Math.min(1, q - 5));
      /* the column heads and the row names */
      o += gop(e0, [0, 1, 2, 3].map(k => small(cx(k), 94, H1[k], 12.5, FC[k][1], mid + ";font-weight:700") + small(cx(k), 110, H2[k], 12, MUTED, mid)).join("")
        + small(944, YC + 4, "the backbone", 12.5, MUTED, end + ";font-weight:650") + small(944, YM + 4, "256 channels each", 12.5, MUTED, end + ";font-weight:650") + small(944, YF + 26, "the same head on each", 12.5, MUTED, end + ";font-weight:650"));
      /* the wires, on one grid: bottom-up along the top row, laterals down the column axes, top-down along the lower row, the heads below */
      let w = "";
      for (let k = 0; k < 3; k++) { const x1 = XC[k] + fz(k) + DP[k] * dx + 6, x2 = XC[k + 1] - 6, m1 = XC[k] + fz(k) + dx + 14, m2 = XC[k + 1] - 6;
        w += C.arrow(x1, x2, YC) + small((x1 + x2) / 2 - 3, YC - 9, "stride 2", 12, INK, mid + ";font-weight:650")
          + `<path d="M${f1(m2)} ${YM}H${f1(m1 + 8)}" stroke="${AR}" stroke-width="1.5"/>` + tipL(m1 - 1, YM) + small((m1 + m2) / 2, YM - 9, "$\\times 2$, added", 12, INK, mid + ";font-weight:650"); }
      for (let k = 0; k < 4; k++) { const y1 = ct(k) + fz(k) + 6, y2 = mt(k) + dy - 5, y3 = mt(k) + fz(k) + 6;
        w += `<path d="M${cx(k)} ${f1(y1)}V${f1(y2 - 8)}" stroke="${AR}" stroke-width="1.5"/>` + tipD(cx(k), y2) + small(cx(k) + 8, 254, "$1 \\times 1$", 12, INK, "font-weight:650")
          + `<path d="M${cx(k)} ${f1(y3)}V${YF - 8}" stroke="${AR}" stroke-width="1.5"/>` + tipD(cx(k), YF) + small(cx(k) + 8, YF - 8, "$3 \\times 3$", 12, INK, "font-weight:650"); }
      o += gop(e0, w);
      /* the backbone */
      for (let k = 0; k < 4; k++) { const n = N[k], ef = Math.max(0, Math.min(1, q * 4 - k)), going = live(eLat(k)) && tOf(k) > 0;
        o += gop(e0, C.stage(XC[k], ct(k), n, n, DP[k], s, FC[k][0], ef * n * n, null, {sw: .7})) + (going ? frame(XC[k], ct(k), fz(k), FC[k][1]) : ""); }
      /* the pyramid */
      for (let k = 3; k >= 0; k--) { const n = N[k], f = fz(k), el = eLat(k), eu = eUp(k), t = tOf(k), x = XC[k], y = mt(k);
        const p5 = Math.min(n * n - 1, Math.floor(e5 * n * n)), wi = p5 % n, wj = Math.floor(p5 / n), a0 = Math.max(0, wi - 1), b0 = Math.max(0, wj - 1), a1 = Math.min(n, wi + 2), b1 = Math.min(n, wj + 2);
        const body = fused(k) ? block(x, y, n, n, 1, s, () => MC[k], {sw: .7}) : t > 0 && el >= 1 ? block(x, y, n, n, 1, s, () => FC[k][0], {sw: .7}) : `<rect x="${x}" y="${f1(y)}" width="${f}" height="${f}" fill="none" stroke="#9aa8bc" stroke-width="1" stroke-dasharray="4 4"/>`;
        o += gop(e0, body + (live(e5) ? `<rect x="${x + a0 * s}" y="${f1(y + b0 * s)}" width="${(a1 - a0) * s}" height="${(b1 - b0) * s}" fill="${KT}" fill-opacity=".38" stroke="${G2}" stroke-width="2.2"/>` : "")
          + small(cx(k), YF + 26, PL[k], 14, e5 >= 1 ? G2 : "#8a97ab", mid + ";font-weight:700"));
        if (t > 0 && live(el)) fly += block(x, lerp(ct(k), y, el), n, n, 1, s, () => FC[k][0], {sw: .7}) + frame(x, lerp(ct(k), y, el), f, FC[k][1]);
        if (k < 3 && t > 0 && t < .66) { const cl = lerp(s, 2 * s, eu), ux = lerp(XC[k + 1], x, eu), uy = lerp(mt(k + 1), y, eu), h = n / 2;
          fly += gop(eu >= 1 ? .8 : 1, block(ux, uy, h, h, 1, cl, () => MC[k + 1], {sw: .7, dz: s / cl}) + frame(ux, uy, h * cl, FC[3][1])); }
        if (k < 3 && t >= .6 && t < .9) fly += gop(1 - seg(t, .74, .9), `<circle cx="${x + f / 2}" cy="${f1(y + f / 2)}" r="13" fill="#fff" stroke="${G2}" stroke-width="2"/><path d="M${x + f / 2 - 7} ${f1(y + f / 2)}h14M${x + f / 2} ${f1(y + f / 2 - 7)}v14" stroke="${G2}" stroke-width="2"/>`); }
      return o + fly; };
    shell(root, "fp1", K.card("fp1", 30, 66, 940, 380) + head(54, 98, "One cube: 256 channels") + slider("fp1-q", 590, 70, 356, "Scan", 50, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[7], [3, 4, 8], [10, 11, 12], [11, 12], [11, 12], [5, 6, 9, 13, 14]], dur: [5200, 3800, 5800, 5800, 5800, 4000], rest: "A backbone already makes maps at four sizes. Why not predict from each of them as it is?",
      say: ["Each stage halves the grid and looks deeper: sharp maps are shallow, deep maps are coarse.", "Top-down starts at the top: a 1 × 1 conv turns the 2048 channels of C5 into 256.", "One level down: C4 through a 1 × 1 conv, and the map from above, doubled in size. Added.",
            "Again. The sharper grid of C3 now also carries what the deepest levels found.", "And once more, at stride 4. Every level now has 256 channels of the same kind.", "A 3 × 3 conv smooths each sum. The same head predicts on every level, P2 to P5."],
      onReset: () => { uq = 0; user = false; prev = -2; if (sq) sq.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; }
        const p = k >= 0 ? a.p(k) : 0, q = user ? uq : k < 0 ? 0 : k + (p >= 1 ? 1 : p * .9999);
        if (!user && sq) sq.set(Math.round(q * 50) / 50, true);
        root.querySelector(".h-p").innerHTML = fig(q, user || k >= 0 ? 1 : .5); }});
    sq = wireSlider(root, "fp1-q", {min: 0, max: 6, value: 0, step: .02, fmt: v => v < 1 ? "bottom-up" : v < 5 ? "top-down" : v < 6 ? "heads" : "done", onInput: v => { uq = v; user = true; api.paint(); }});
    api.paint();
  })();

  /* ---------- which level reads a box: k = floor(4 + log2(sqrt(w h) / 224)), held between 2 and 5. Each tile is the box itself, with the grid of one level laid over it and a blob as that grid can keep it ---------- */
  (() => {
    const root = host("cn-fpn", "fp2");
    if (!root) return;
    const TW = 176, TX = [56, 293.3, 530.7, 768], TY = 178, STR = [4, 8, 16, 32];
    const CAP = ["$P_2$, stride 4", "$P_3$, stride 8", "$P_4$, stride 16", "$P_5$, stride 32"], ANC = ["anchors of 32 pixels", "anchors of 64 pixels", "anchors of 128 pixels", "anchors of 256 pixels"];
    const rawK = S => Math.floor(4 + Math.log2(S / 224)), level = S => Math.min(5, Math.max(2, rawK(S)));
    const inBlob = (u, v) => { const a = .35, dx = u - .5, dy = v - .52, xr = dx * Math.cos(a) + dy * Math.sin(a), yr = -dx * Math.sin(a) + dy * Math.cos(a); return (xr / .37) ** 2 + (yr / .27) ** 2 <= 1; };
    const fmt = n => Math.abs(n - Math.round(n)) < 1e-6 ? String(Math.round(n)) : n.toFixed(1);
    let S = 112, user = false, prev = -2, sl = null;
    /* a tile: the box, the cells of a level inside it (n to a side), the blob in those cells; on the chosen level also the 7 x 7 bins of the pooling */
    const tile = (k, Sz, hot, pick, e0) => { const x = TX[k], n = Sz / STR[k], p = TW / n, nc = Math.ceil(n - 1e-9), cxm = x + TW / 2; let h = "", m = "";
      for (let j = 0; j < nc; j++) { let i0 = -1; for (let i = 0; i <= nc; i++) { const on = i < nc && inBlob((i + .5) / n, (j + .5) / n); if (on && i0 < 0) i0 = i;
          if (!on && i0 >= 0) { const xa = i0 * p, xb = Math.min(TW, i * p), ya = j * p, yb = Math.min(TW, (j + 1) * p); if (xb > xa && yb > ya) h += `<rect x="${f1(x + xa)}" y="${f1(TY + ya)}" width="${f1(xb - xa)}" height="${f1(yb - ya)}"/>`; i0 = -1; } } }
      if (p >= 2.4) for (let q = 1; q * p < TW - .2; q++) m += `M${f1(x + q * p)} ${TY}v${TW}M${f1(x)} ${f1(TY + q * p)}h${TW}`;
      let bins = ""; if (pick) for (let q = 1; q < 7; q++) bins += `M${f1(x + q * TW / 7)} ${TY}v${TW}M${f1(x)} ${f1(TY + q * TW / 7)}h${TW}`;
      return gop(e0, small(cxm, TY - 9, CAP[k], 13, pick ? G2 : FC[k][1], mid + ";font-weight:700") + `<rect x="${f1(x)}" y="${TY}" width="${TW}" height="${TW}" fill="#f1f5fb"/>` + `<g fill="#8fb4e3">${h}</g>`
        + (m ? `<path d="${m}" stroke="#2c3a4f" stroke-opacity="${p < 5 ? .22 : .34}" stroke-width=".6" fill="none"/>` : "") + (bins ? `<path d="${bins}" stroke="${G2}" stroke-width="1.8" fill="none"/>` : "")
        + `<rect x="${f1(x)}" y="${TY}" width="${TW}" height="${TW}" fill="none" stroke="${pick ? G2 : hot ? "#1f2937" : LINE}" stroke-width="${pick ? 3 : hot ? 2.4 : 1}"/>`
        + mono(cxm, TY + TW + 22, fmt(n) + " × " + fmt(n) + " cells", 13.5, pick ? G2 : INK, mid + ";font-weight:700")); };
    /* st: e0, S (the box, in pixels), hot (a tile to point at, or -1), pick (the rule's choice is shown), eA (the anchors) */
    const fig = st => { const kr = rawK(st.S), kk = level(st.S), lg = Math.log2(st.S / 224); let o = "";
      o += gop(st.e0, small(56, 126, "$k = \\lfloor 4 + \\log_2(\\sqrt{wh} / 224) \\rfloor$", 14, INK)
        + mono(330, 126, "box " + Math.round(st.S) + " × " + Math.round(st.S) + ":  ⌊4 " + (lg < 0 ? "− " : "+ ") + Math.abs(lg).toFixed(2) + "⌋ = " + kr + (kr !== kk ? ", held at " + kk : ""), 13.5, st.pick ? G2 : MUTED, "font-weight:700"));
      for (let k = 0; k < 4; k++) o += tile(k, st.S, st.hot === k, st.pick && kk === k + 2, st.e0) + (st.eA > 0 ? gop(st.eA, small(TX[k] + TW / 2, TY + TW + 41, ANC[k], 12.5, MUTED, mid)) : "");
      return o; };
    shell(root, "fp2", K.card("fp2", 30, 66, 940, 380) + head(54, 98, "One box, on the grid of every level") + slider("fp2-s", 590, 70, 356, "Box", 46, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 2, code: [[5, 6], [5, 6], [0, 1, 2, 3], [4, 6], [7, 8]], dur: [2800, 4200, 3600, 7000, 3200], rest: "Four maps, four grids. Which of them should describe a given box?",
      say: ["A box of 112 × 112 pixels on the grid of each level. The blob is what that grid can keep.", "On P2 the box covers 28 × 28 cells. On P5 only 3.5 × 3.5: too coarse to say what is inside.", "The rule picks P3: 14 × 14 cells, pooled to 7 × 7 for the detector's head.",
            "A box twice as large goes one level up. From 56 to 896 pixels it gets 14 to 28 cells a side.", "Proposals are spread the same way: anchors of one size on each level, from 32 pixels up."],
      onReset: () => { S = 112; user = false; prev = -2; if (sl) sl.set(112, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; }
        const p = k >= 0 ? a.p(k) : 0;
        const st = user ? {e0: 1, S, hot: -1, pick: true, eA: 1} : k < 1 ? {e0: k === 0 ? lerp(.5, 1, ease(seg(p, .05, .5))) : .5, S: 112, hot: -1, pick: false, eA: 0}
          : k === 1 ? {e0: 1, S: 112, hot: p < .5 ? 0 : 3, pick: false, eA: 0} : k === 2 ? {e0: 1, S: 112, hot: -1, pick: p > .15, eA: 0}
          : k === 3 ? {e0: 1, S: p >= 1 ? 448 : 8 * Math.round(112 * Math.pow(4, pace(seg(p, .08, .92))) / 8), hot: -1, pick: true, eA: 0} : {e0: 1, S: 448, hot: -1, pick: true, eA: seg(p, .1, .5)};
        if (!user && sl) sl.set(st.S, true);
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: "A box of " + S + " pixels is read from P" + level(S) + ": " + fmt(S / (1 << level(S))) + " cells a side.", code: [0, 1, 2, 3, 6]} : null; }});
    sl = wireSlider(root, "fp2-s", {min: 32, max: 448, value: 112, step: 8, fmt: v => Math.round(v) + " px", onInput: v => { S = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();
}
