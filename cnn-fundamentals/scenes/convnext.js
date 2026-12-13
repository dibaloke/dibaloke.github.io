import { getKits } from "./kit.js";

/* CN:X from the inverted bottleneck to the ConvNeXt block, one change per step (Liu et al. 2022, "A ConvNet for the 2020s", section 2 and Table 10).
   The block of the first stage: 96 channels at 56 x 56 (3,136 positions). The row: its layers left to right on a rail, the skip over them into the add.
   States: 0 inverted bottleneck; 1 depth-wise layer moved up; 2 kernel 7 x 7; 3 ReLU -> GELU; 4 one activation; 5 one norm; 6 BN -> LN.
   Step cx1 shows state 0; step cxj (j >= 2) changes state j-2 into state j-1. Under the row: the block's counts, a panel for the change, and the
   ImageNet-1K top-1 of the whole network after each change (Table 10, mean of three runs). Weights: conv kernels only (no biases, no norm parameters). */
export function initialize(slide) {
  const { P, C } = getKits(slide);
  const {K, ease, f1, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, chips, wireChips, slider, wireSlider, gop} = P;
  const {block, DEFS, FC, G2} = C, RING = "#e8590c", RAIL = "#c3cedd", cm = v => Math.round(v).toLocaleString("en-US"), mM = v => (Math.round(v / 1e5) / 10).toFixed(1) + " M";
  const STY = {pw: ["#dbe8f8", "#2f5f8f"], dw: ["#cdeed3", G2], BN: ["#fbedab", "#7d6500"], LN: ["#e3d8f6", "#63489f"], ReLU: ["#f6c3cb", "#a8324a"], GELU: ["#f9d6b3", "#a85a16"]};
  const KN = {3: "$3 \\times 3$ depth-wise", 5: "$5 \\times 5$ depth-wise", 7: "$7 \\times 7$ depth-wise", 9: "$9 \\times 9$ depth-wise", 11: "$11 \\times 11$ depth-wise"}, PWN = "$1 \\times 1$ conv";
  /* top-1 and GFLOPs after each change (Table 10), and for the kernel sizes tried */
  const TR = [{lab: "IB", top: 80.64, gf: 4.64}, {lab: "dw up", top: 79.92, gf: 4.07}, {lab: "7 × 7", top: 80.57, gf: 4.15}, {lab: "GELU", top: 80.62, gf: 4.15},
              {lab: "1 act", top: 81.27, gf: 4.15}, {lab: "1 norm", top: 81.41, gf: 4.15}, {lab: "LN", top: 81.47, gf: 4.46}];
  const KT = {3: [79.92, 4.07], 5: [80.35, 4.10], 7: [80.57, 4.15], 9: [80.57, 4.21], 11: [80.47, 4.29]};
  /* the layers. c1: 1 x 1 up, c2: depth-wise, c3: 1 x 1 down; n1..n3 the norms after them, a1..a3 the activations (a3 after the add) */
  const cv = (id, kind, ch, k) => ({id, kind, ch, k}), nm = (id, t) => ({id, kind: "norm", t}), ac = (id, t) => ({id, kind: "act", t});
  const mk = (o) => { const k = o.k || 3, A = o.act || "ReLU", N = o.norm || "BN", dw = cv("c2", "dw", o.up ? "96 → 96" : "384 → 384", k), c1 = cv("c1", "pw", "96 → 384"), c3 = cv("c3", "pw", "384 → 96");
    const keepA = id => !o.oneAct || id === "a1", keepN = id => !o.oneNorm || id === "n2";
    const L = o.up ? [dw, nm("n2", N), ac("a2", A), c1, nm("n1", N), ac("a1", A), c3, nm("n3", N)] : [c1, nm("n1", N), ac("a1", A), dw, nm("n2", N), ac("a2", A), c3, nm("n3", N)];
    return {pre: L.filter(e => e.kind === "act" ? keepA(e.id) : e.kind === "norm" ? keepN(e.id) : true), post: keepA("a3") ? [ac("a3", A)] : []}; };
  const S = [mk({}), mk({up: 1}), mk({up: 1, k: 7}), mk({up: 1, k: 7, act: "GELU"}), mk({up: 1, k: 7, act: "GELU", oneAct: 1}), mk({up: 1, k: 7, act: "GELU", oneAct: 1, oneNorm: 1}),
             mk({up: 1, k: 7, act: "GELU", oneAct: 1, oneNorm: 1, norm: "LN"})];
  const withK = (s, k) => ({pre: s.pre.map(e => e.id === "c2" ? Object.assign({}, e, {k}) : e), post: s.post});
  /* the counts of a state: conv weights, multiply-adds at 56 x 56, norms, activations */
  const count = s => { const c2 = s.pre.find(e => e.id === "c2"), w = 2 * 96 * 384 + c2.k * c2.k * (c2.ch[0] === "9" ? 96 : 384);
    return {w, m: w * 3136, n: s.pre.filter(e => e.kind === "norm").length, a: s.pre.filter(e => e.kind === "act").length + s.post.length}; };
  /* the row: widths, the rail, the skip */
  const RY = 198, WY = 146, CW = 124, CH = 50, PW = 46, PH = 28, GAP = 11, AR = 12, IN = 26, OUT = 46;
  const wOf = e => e.kind === "pw" || e.kind === "dw" ? CW : PW;
  /* x of every layer, the add and the ends; sc(id): how much of a layer is still there (0..1) while it is being taken out */
  const lay = (s, sc = () => 1) => { const at = {}; let x = IN;
    for (const e of s.pre) { const k = sc(e.id); x += GAP * k; at[e.id] = {x, w: wOf(e) * k, k}; x += wOf(e) * k; }
    x += GAP + AR; const ax = x; x += AR;
    for (const e of s.post) { const k = sc(e.id); x += GAP * k; at[e.id] = {x, w: wOf(e) * k, k}; x += wOf(e) * k; }
    x += OUT; const o = 500 - x / 2; for (const id in at) at[id].x += o;
    return {at, x0: o, ax: ax + o, x1: x + o}; };
  const tx = (e, alt, ea) => e.kind === "pw" ? PWN : e.kind === "dw" ? KN[e.k] : e.t;
  /* one layer at (x, y), w wide; e: as before, f: as after (or null), u: 0..1 between them; op: how much of it is there; ring: drawn round it */
  const layer = (e, f, u, x, y, w, op, ring) => { const big = e.kind === "pw" || e.kind === "dw", h = big ? CH : PH, top = y - h / 2;
    const sa = STY[e.kind === "pw" || e.kind === "dw" ? e.kind : e.t], sb = f ? STY[f.kind === "pw" || f.kind === "dw" ? f.kind : f.t] : sa, fill = mix(sa[0], sb[0], u), stroke = mix(sa[1], sb[1], u);
    let o = `<rect x="${f1(x)}" y="${f1(top)}" width="${f1(Math.max(0, w))}" height="${h}" rx="${big ? 10 : 8}" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>`;
    if (ring) o += `<rect x="${f1(x - 4)}" y="${f1(top - 4)}" width="${f1(w + 8)}" height="${h + 8}" rx="${big ? 13 : 11}" fill="none" stroke="${ring}" stroke-width="2.4"/>`;
    const txt = (g, a) => big ? small(f1(x + w / 2), f1(y - 3), tx(g), 12.5, INK, mid + ";font-weight:700") + mono(f1(x + w / 2), f1(y + 15), g.ch, 12, MUTED, mid + ";font-weight:600")
      : small(f1(x + w / 2), f1(y + 4.5), g.t, 12.5, STY[g.t][1], mid + ";font-weight:750");
    const same = !f || (tx(e) === tx(f) && (!big || e.ch === f.ch));
    o += same ? gop(Math.pow(Math.min(1, w / (big ? CW : PW)), 3), txt(e)) : gop(1 - u, txt(e)) + gop(u, txt(f));
    return gop(op, o); };
  const node = (x, y, on) => `<circle cx="${f1(x)}" cy="${y}" r="${AR}" fill="#fff" stroke="${on ? G2 : "#9aa8bc"}" stroke-width="2"/><path d="M${f1(x - 6)} ${y}h12M${f1(x)} ${y - 6}v12" stroke="${on ? G2 : "#7a8799"}" stroke-width="1.8"/>`;
  /* the row of state A turning into state B (u: 0..1). how: "move" (some layers hop to the front), "drop" (some go), "swap" (some change); hop / ring: ids */
  const row = (A, B, u, how, hop, rings, eB) => { const e = ease(Math.max(0, Math.min(1, u))), byB = {}; if (B) [...B.pre, ...B.post].forEach(q => { byB[q.id] = q; });
    const gone = id => B && !byB[id], LA = how === "drop" ? lay(A, id => gone(id) ? 1 - e : 1) : lay(A), LB = B && how === "move" ? lay(B) : LA;
    const P_ = id => { const a = LA.at[id], b = LB.at[id] || a; return {x: lerp(a.x, b.x, how === "move" ? e : 0), w: a.w, k: a.k}; };
    const ax = lerp(LA.ax, LB.ax, how === "move" ? e : 0), x0 = lerp(LA.x0, LB.x0, how === "move" ? e : 0), x1 = lerp(LA.x1, LB.x1, how === "move" ? e : 0);
    let o = `<path d="M${f1(x0)} ${RY}H${f1(ax - AR)}" stroke="${RAIL}" stroke-width="2"/><path d="M${f1(ax + AR)} ${RY}H${f1(x1 - 9)}" stroke="${RAIL}" stroke-width="2"/><path d="M${f1(x1)} ${RY}l-9 -4.6v9.2Z" fill="#9aa8bc"/>`
      + `<path d="M${f1(x0)} ${RY}V${WY}H${f1(ax)}V${RY - AR}" fill="none" stroke="${RAIL}" stroke-width="2"/><circle cx="${f1(x0)}" cy="${RY}" r="3.4" fill="#7a8799"/>`
      + small(f1((x0 + ax) / 2), WY - 9, "the skip: $x$ itself", 12.5, MUTED, mid + ";font-weight:600")
      + small(f1(x0), RY + 30, "96", 12.5, MUTED, mid + ";font-weight:650") + small(f1(x1 + 4), RY + 30, "96", 12.5, MUTED, mid + ";font-weight:650") + node(ax, RY, false);
    const all = [...A.pre, ...A.post], n = all.length; let late = "";
    all.forEach((q, i) => { const p = P_(q.id), f = B ? byB[q.id] : null, isHop = how === "move" && hop.includes(q.id), y = RY - (isHop ? 74 * Math.sin(Math.PI * e) : 0);
      const show = eB == null ? 1 : Math.max(0, Math.min(1, eB * (n + 2) - i)), sw = (how === "swap" || how === "move") && f ? e : 0, op = (gone(q.id) ? Math.pow(1 - e, 1.5) : 1) * show;
      const h = layer(q, f && (how === "swap" || how === "move") ? f : null, sw, p.x, y, p.w, op, rings.includes(q.id) ? RING : null); if (isHop) late += h; else o += h; });
    return o + late; };
  /* the counts under the row; c: 0..1, from the counts of A to those of B */
  const census = (cA, cB, c) => { const L = [["conv weights", v => cm(v.w)], ["multiply-adds at 56 × 56", v => mM(v.m)], ["normalizations", v => String(v.n)], ["activations", v => String(v.a)]];
    return L.map(([lab, fmt], i) => { const x = 58 + i * 223, va = fmt(cA), vb = fmt(cB), ch = va !== vb;
      return `<rect x="${x}" y="248" width="213" height="42" rx="10" fill="#f7f9fc" stroke="${ch && c > 0 ? mix("#e3e9f1", RING, Math.min(1, c * 2)) : "#e3e9f1"}" stroke-width="1.2"/>` + small(x + 12, 265, lab, 12, MUTED, "font-weight:600")
        + (ch ? gop(1 - seg(c, .3, .7), mono(x + 12, 283, va, 14.5, INK, "font-weight:700")) + gop(seg(c, .3, .7), mono(x + 12, 283, vb, 14.5, RING, "font-weight:750")) : mono(x + 12, 283, va, 14.5, INK, "font-weight:700")); }).join(""); };
  /* the roadmap: top-1 after each change; points 0..n-1 drawn, the last one coming in as eN goes 0..1; cur: the point in focus */
  const TX0 = 652, TDX = 47, ty = v => 404 - (v - 79.6) / 2.1 * 82;
  const track = (n, eN, cur) => { let o = small(622, 316, "ImageNet top-1", 12.5, INK, "font-weight:700");
    for (const v of [80, 81]) o += `<path d="M${TX0 - 10} ${f1(ty(v))}H${TX0 + 6 * TDX + 12}" stroke="#e6ebf2" stroke-width="1"/>` + small(TX0 - 14, ty(v) + 4, String(v), 12, MUTED, end);
    TR.forEach((t, i) => { const x = TX0 + i * TDX, on = i === cur; o += small(x, 424, t.lab, 12, on ? INK : MUTED, mid + ";font-weight:" + (on ? 750 : 600)); });
    for (let i = 0; i < n; i++) { const e = i === n - 1 ? eN : 1, x = TX0 + i * TDX, y = ty(TR[i].top);
      if (i > 0) { const xp = TX0 + (i - 1) * TDX, yp = ty(TR[i - 1].top); o += `<path d="M${xp} ${f1(yp)}L${f1(lerp(xp, x, e))} ${f1(lerp(yp, y, e))}" stroke="#9fb6d6" stroke-width="2"/>`; }
      o += gop(i === n - 1 ? seg(eN, .6, 1) : 1, `<circle cx="${x}" cy="${f1(y)}" r="${i === cur ? 6 : 4}" fill="${i === cur ? RING : "#426da9"}" stroke="#fff" stroke-width="1.5"/>`); }
    if (cur >= 0 && cur < n) { const t = TR[cur], ec = cur === n - 1 ? seg(eN, .6, 1) : 1;
      o += gop(ec, small(948, 316, t.top.toFixed(2) + "% · " + t.gf.toFixed(2) + " GFLOPs", 12.5, RING, end + ";font-weight:750")); }
    return o; };
  /* the panels for the changes, at (56, 300) to (600, 438) */
  const DX0 = 56, DY0 = 304;
  const bar = (x, y, w, h, col, st) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, w))}" height="${h}" rx="4" fill="${col}" stroke="${st}" stroke-width="1"/>`;
  const erf = x => { const s = x < 0 ? -1 : 1, t = 1 / (1 + .3275911 * Math.abs(x)), y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x); return s * y; };
  const gelu = x => .5 * x * (1 + erf(x / Math.SQRT2)), relu = x => Math.max(0, x), sg2 = v => { const r = Math.round(v * 100) / 100; return (r === 0 ? "0" : r.toFixed(2)).replace("-", "−"); };
  const sg1 = v => (Math.round(v * 10) / 10).toFixed(1).replace("-", "−");
  /* a small row of labelled boxes for the transformer comparisons: items [text, style, width] */
  const mini = (x, y, items, lit) => { let o = "", xx = x; items.forEach(([t, s, w], i) => { const on = lit && lit.includes(i), col = STY[s];
    o += `<rect x="${xx}" y="${y}" width="${w}" height="28" rx="8" fill="${col[0]}" stroke="${on ? RING : col[1]}" stroke-width="${on ? 2.2 : 1.2}"/>` + small(xx + w / 2, y + 18.5, t, 12.5, INK, mid + ";font-weight:700");
    if (i < items.length - 1) o += `<path d="M${xx + w + 2} ${y + 14}h7" stroke="#9aa8bc" stroke-width="1.5"/>`; xx += w + 11; }); return o; };
  /* the three volumes of the last step: two images, four channels each, 2 x 2 positions */
  const vols = (e) => { const sv = 26, Y = DY0 + 62; let o = "";
    [0, 1].forEach(n => { const x = DX0 + 24 + n * 142;
      o += block(x, Y, 2, 2, 4, sv, (i, j, k) => { const bn = k === 0 ? FC[1][0] : "#eef1f5", ln = n === 0 && i === 1 && j === 0 ? FC[3][0] : "#eef1f5"; return mix(bn, ln, e); }, {dz: 1.1, sw: .8})
        + small(x + sv, Y + 2 * sv + 22, "image " + (n + 1), 12.5, MUTED, mid + ";font-weight:650"); });
    return o + small(DX0, DY0 + 14, "4 channels front to back here; 96 in the block", 12.5, MUTED, "font-weight:600"); };

  /* ---------- one scene per step ---------- */
  const SAY = [
    {rest: "ConvNeXt rebuilt a ResNet one change at a time. Its block starts as an inverted bottleneck.",
     say: ["The starting block: 96 channels in, 384 in the middle, 96 out, BN and ReLU throughout.", "77,184 conv weights. The 3 × 3 depth-wise layer works on the wide, 384-channel tensor.",
           "With this block the network reaches 80.64% top-1 at 4.64 GFLOPs. Now one change at a time."]},
    {rest: "Change 1: move the depth-wise layer to the front of the block.",
     say: ["The depth-wise layer sits in the wide middle of the block, on 384 channels.", "It moves to the front with its norm and activation, and now filters only 96 channels.",
           "Its weights fall from 3,456 to 864. Top-1 dips to 79.92%; the large kernel is now cheap."]},
    {rest: "Change 2: a larger depth-wise kernel.",
     say: ["The depth-wise layer comes first, with a 3 × 3 kernel on 96 channels.", "Its kernel grows to 7 × 7: 49 weights per channel, 4,704 in all.",
           "Top-1 rises to 80.57% at 4.15 GFLOPs. Kernels larger than 7 × 7 gave no more."]},
    {rest: "Change 3: every ReLU becomes a GELU.",
     say: ["Three ReLUs: after the depth-wise layer, after the expansion, and after the add.", "Each becomes a GELU: x times the chance that a standard normal falls below x.",
           "Top-1 80.62%: no gain by itself, but it is the activation a transformer uses."]},
    {rest: "Change 4: keep a single activation.",
     say: ["Three GELUs, as in a ResNet: one after nearly every layer.", "Two go. One GELU stays, between the two 1 × 1 layers.",
           "That is a transformer's MLP: Linear, GELU, Linear. Top-1 rises to 81.27%."]},
    {rest: "Change 5: keep a single normalization.",
     say: ["Three BatchNorms, one after each conv layer.", "Two go. One stays, after the depth-wise layer, just before the two 1 × 1 layers.",
           "A transformer also normalizes once before its MLP. Top-1: 81.41%."]},
    {rest: "Change 6: LayerNorm in place of BatchNorm.",
     say: ["The one norm left is a BatchNorm: per channel, with statistics over the whole batch.", "It becomes a LayerNorm: per position, over its channels, each image on its own.",
           "This is the ConvNeXt block. Top-1 81.47%; with separate downsampling, ConvNeXt-T: 81.97%."]}];
  const CODE = [[[5, 6, 7, 8, 9, 10, 12], [6, 8, 10], [1]], [[5, 6], [3, 4], [9, 10]], [[1], [2, 8], [9]], [[1], [3, 5, 7], [8, 9]], [[1], [3, 5, 7], [8]], [[1], [3, 4, 6], [8]], [[4], [5, 10], [8, 11, 12]]];
  const HOW = [null, "move", "swap", "swap", "drop", "drop", "swap"], HOP = ["c2", "n2", "a2"];
  const RINGS = [[], ["c2", "n2", "a2"], ["c2"], ["a1", "a2", "a3"], ["a1"], ["n2"], ["n2"]];
  const TITLE = ["The inverted bottleneck", "Depth-wise layer first", "A larger kernel", "ReLU to GELU", "One activation", "One normalization", "BatchNorm to LayerNorm"];

  const scene = j => {
    const cls = "cx" + j, root = host("cn-cnx", cls);
    if (!root) return;
    let ab = "after", L = 1, kk = 7, xm = -0.8, user = false, prev = -2, mC = null, sl = null;
    const hasChips = j >= 2, sld = j === 1 ? ["Layer", 1, 3, 1] : j === 3 ? ["Kernel", 3, 11, 2] : j === 4 ? ["Input", -3, 3, .1] : null;
    /* st: e0, eB (the row builds, step 1), u (the change), c (the counts change), eD (the panel's last part), eT (the new point), L (layer in focus, step 1), k (kernel, step 3), xm (step 4) */
    const fig = st => { const A = j === 1 ? S[0] : S[j - 2], Bs0 = j === 1 ? null : S[j - 1], Bs = j === 3 ? withK(Bs0, st.k) : Bs0, how = HOW[j - 1];
      const live = st.u > 0 && st.u < 1, A2 = j === 3 && st.u >= 1 ? Bs : A, B2 = j === 3 && st.u >= 1 ? null : Bs;
      let o = DEFS;
      /* the row, and in step 1 the layer in focus */
      const rings = st.u > 0 ? RINGS[j - 1] : [], rw = j === 1 ? (st.L ? [["c1", "c2", "c3"][st.L - 1]] : []) : rings;
      o += j === 1 ? row(A, null, 0, null, [], rw, st.eB).replace(/stroke="#e8590c"/g, `stroke="${INK}"`) : row(st.u >= 1 && how !== "swap" ? Bs : A2, st.u >= 1 && how !== "swap" ? null : B2, st.u >= 1 && how !== "swap" ? 0 : st.u, st.u >= 1 && how !== "swap" ? null : how, HOP, rw);
      /* the counts */
      const cA = count(j === 1 ? S[0] : A), cB = count(j === 1 ? S[0] : Bs);
      o += gop(j === 1 ? st.eC : 1, census(cA, cB, st.c));
      /* the roadmap */
      o += track(j === 1 ? 1 : j, st.eT, st.eT > 0 ? j - 1 : j - 2);
      /* the panel */
      let d = "";
      if (j === 1) { const W3 = [36864, 3456, 36864], tot = 77184, bw = 520, nm3 = ["$1 \\times 1$ up", "$3 \\times 3$ depth-wise", "$1 \\times 1$ down"], sty = ["pw", "dw", "pw"]; let x = DX0;
        d += small(DX0, DY0 + 12, "where the conv weights are", 13, INK, "font-weight:700");
        W3.forEach((w, i) => { const wd = w / tot * bw, e = Math.max(0, Math.min(1, st.eC * 3.2 - i)), on = st.L === i + 1;
          d += gop(e, bar(x, DY0 + 40, wd, 18, STY[sty[i]][0], on ? INK : STY[sty[i]][1]) + mono(x + wd / 2, w > 9999 ? DY0 + 34 : DY0 + 34, cm(w), 12.5, INK, mid + ";font-weight:700")
            + small(x + wd / 2, DY0 + 76, nm3[i], 12.5, on ? INK : MUTED, mid + ";font-weight:" + (on ? 750 : 600))); x += wd + (i < 2 ? 0 : 0); });
        const LT = [["$1 \\times 1$ up: 96 · 384 = 36,864 weights,", "× 3,136 positions = 115.6 M multiply-adds"], ["$3 \\times 3$ depth-wise: 9 · 384 = 3,456 weights,", "× 3,136 positions = 10.8 M multiply-adds, on the wide tensor"],
                    ["$1 \\times 1$ down: 384 · 96 = 36,864 weights,", "× 3,136 positions = 115.6 M multiply-adds"]];
        if (st.L) d += small(DX0, DY0 + 104, LT[st.L - 1][0], 13.5, INK, "font-weight:650") + small(DX0, DY0 + 124, LT[st.L - 1][1], 13.5, INK, "font-weight:650"); }
      if (j === 2) { const e = ease(seg(st.u, .55, 1)), mx = 330, wv = lerp(3456, 864, e), mv = lerp(10838016, 2709504, e);
        d += small(DX0, DY0 + 12, "the depth-wise layer, on " + (e < .5 ? "384" : "96") + " channels", 13, INK, "font-weight:700");
        d += small(DX0, DY0 + 42, "weights", 12.5, MUTED, "font-weight:650") + bar(DX0 + 108, DY0 + 30, wv / 3456 * mx, 16, STY.dw[0], STY.dw[1]) + mono(DX0 + 116 + wv / 3456 * mx, DY0 + 43, cm(wv), 12.5, INK, "font-weight:700")
          + small(DX0, DY0 + 72, "multiply-adds", 12.5, MUTED, "font-weight:650") + bar(DX0 + 108, DY0 + 60, mv / 10838016 * mx, 16, STY.dw[0], STY.dw[1]) + mono(DX0 + 116 + mv / 10838016 * mx, DY0 + 73, mM(mv), 12.5, INK, "font-weight:700");
        d += gop(st.eD, small(DX0, DY0 + 104, "Mix across positions first, then across channels:", 13.5, INK, "font-weight:650")
          + small(DX0, DY0 + 124, "the order of a transformer block, attention before the MLP.", 13.5, INK, "font-weight:650")); }
      if (j === 3) { const kd = st.k, gs = 9, gx = DX0 + 4, gy = DY0 + 22, r = (kd - 1) / 2;
        d += small(DX0, DY0 + 12, "the kernel of one channel", 13, INK, "font-weight:700");
        for (let a = 0; a < 11; a++) for (let b = 0; b < 11; b++) { const on = Math.abs(a - 5) <= r && Math.abs(b - 5) <= r;
          d += `<rect x="${gx + b * gs}" y="${gy + a * gs}" width="${gs}" height="${gs}" fill="${on ? (a === 5 && b === 5 ? G2 : STY.dw[0]) : "#f4f6f9"}" stroke="#c8d0dc" stroke-width=".6"/>`; }
        d += `<rect x="${gx + (5 - r) * gs}" y="${gy + (5 - r) * gs}" width="${kd * gs}" height="${kd * gs}" fill="none" stroke="${G2}" stroke-width="2"/>`;
        const tx2 = DX0 + 120, w = kd * kd * 96;
        d += small(tx2, DY0 + 40, kd + " × " + kd + " = " + kd * kd + " weights per channel, " + cm(w) + " in all", 13.5, INK, "font-weight:650")
          + small(tx2, DY0 + 62, mM(w * 3136) + " multiply-adds of the block's " + mM((73728 + w) * 3136), 13.5, INK, "font-weight:650")
          + small(tx2, DY0 + 84, "each block widens the receptive field by " + (kd - 1), 13.5, INK, "font-weight:650");
        /* top-1 against the kernel size */
        const cx0 = DX0 + 300, cdx = 38, cy = v => DY0 + 128 - (v - 79.8) / .9 * 36;
        d += gop(st.eD, small(DX0 + 120, DY0 + 112, "top-1 by kernel size:", 12.5, MUTED, "font-weight:650") + [3, 5, 7, 9, 11].map((k, i) => { const x = cx0 + i * cdx, on = k === kd;
          return (i ? `<path d="M${x - cdx} ${f1(cy(KT[k - 2][0]))}L${x} ${f1(cy(KT[k][0]))}" stroke="#9fb6d6" stroke-width="1.8"/>` : "") + `<circle cx="${x}" cy="${f1(cy(KT[k][0]))}" r="${on ? 5.5 : 3.5}" fill="${on ? RING : "#426da9"}" stroke="#fff" stroke-width="1.2"/>`
            + small(x, DY0 + 146, String(k), 12, on ? INK : MUTED, mid + ";font-weight:" + (on ? 750 : 600)); }).join("")
          + small(cx0 + 4 * cdx + 12, f1(cy(KT[kd][0]) + 4), KT[kd][0].toFixed(2) + "%", 12.5, RING, "font-weight:750")); }
      if (j === 4) { const e = ease(seg(st.u, .15, .9)), px = x => DX0 + 20 + (x + 3) / 6 * 250, py = y => DY0 + 120 - (y + .5) / 3.5 * 104;
        let pa = "", pr = ""; for (let i = 0; i <= 120; i++) { const x = -3 + i / 20, y = lerp(relu(x), gelu(x), e); pa += (i ? "L" : "M") + f1(px(x)) + " " + f1(py(y)); pr += (i ? "L" : "M") + f1(px(x)) + " " + f1(py(relu(x))); }
        d += `<path d="M${f1(px(-3))} ${f1(py(0))}H${f1(px(3))}M${f1(px(0))} ${f1(py(-.5))}V${f1(py(3))}" stroke="#c8d0dc" stroke-width="1"/>` + small(px(3) - 2, py(0) + 16, "$x$", 12.5, MUTED, end)
          + (e > 0 ? `<path d="${pr}" fill="none" stroke="${STY.ReLU[1]}" stroke-width="1.6" stroke-dasharray="5 4" opacity=".7"/>` : "")
          + `<path d="${pa}" fill="none" stroke="${mix(STY.ReLU[1], STY.GELU[1], e)}" stroke-width="2.6"/>`;
        const xv = st.xm, gv = lerp(relu(xv), gelu(xv), e);
        d += `<path d="M${f1(px(xv))} ${f1(py(-.5))}V${f1(py(3))}" stroke="${INK}" stroke-width="1" stroke-dasharray="3 3"/><circle cx="${f1(px(xv))}" cy="${f1(py(gv))}" r="4.5" fill="${STY.GELU[1]}" stroke="#fff" stroke-width="1.2"/>`;
        const tx2 = DX0 + 310;
        d += small(tx2, DY0 + 14, "$\\mathrm{GELU}(x) = x \\, \\Phi(x)$", 15, INK, "font-weight:700") + small(tx2, DY0 + 36, "$\\Phi$: the standard normal CDF", 12.5, MUTED, "font-weight:600")
          + mono(tx2, DY0 + 64, "$x$ = " + sg1(xv) + ":  ReLU " + sg2(relu(xv)) + ",  GELU " + sg2(gelu(xv)), 13, INK, "font-weight:650")
          + gop(st.eD, small(tx2, DY0 + 92, "smooth at 0, and slightly negative", 13, INK, "font-weight:650") + small(tx2, DY0 + 110, "below it: lowest −0.17, near $x = -0.75$", 13, INK, "font-weight:650")); }
      if (j === 5) { d += small(DX0, DY0 + 12, "activations in the block", 13, INK, "font-weight:700")
          + gop(seg(st.u, .5, 1), small(DX0, DY0 + 36, "gone: after the depth-wise layer and after the add", 13, INK, "font-weight:650"))
          + gop(st.eD, small(DX0, DY0 + 70, "a transformer's MLP:", 12.5, MUTED, "font-weight:650") + mini(DX0, DY0 + 80, [["Linear 96 → 384", "pw", 140], ["GELU", "GELU", 58], ["Linear 384 → 96", "pw", 140]], [1])
            + small(DX0, DY0 + 132, "the same shape as the two $1 \\times 1$ layers with one GELU", 13, INK, "font-weight:650")); }
      if (j === 6) { d += small(DX0, DY0 + 12, "normalizations in the block", 13, INK, "font-weight:700")
          + gop(seg(st.u, .5, 1), small(DX0, DY0 + 36, "gone: the BN after each $1 \\times 1$ layer", 13, INK, "font-weight:650"))
          + gop(st.eD, small(DX0, DY0 + 70, "a transformer block (Swin):", 12.5, MUTED, "font-weight:650") + mini(DX0, DY0 + 80, [["LN", "LN", 42], ["attention", "dw", 92], ["LN", "LN", 42], ["MLP", "pw", 60]], [0, 2])
            + small(DX0, DY0 + 132, "one norm before each part; ConvNeXt keeps the one before its MLP", 13, INK, "font-weight:650")); }
      if (j === 7) { const e = ease(seg(st.u, .1, .9));
        d += vols(e);
        const tx2 = DX0 + 300, LA2 = ["BatchNorm: one mean per channel,", "over $N$, $H$, $W$: it needs the batch;", "stored statistics at test time."],
          LB2 = ["LayerNorm: one mean per position,", "over its $C$ channels, image by image;", "the same in training and at test."];
        d += gop(1 - e, LA2.map((t, i) => small(tx2, DY0 + 46 + i * 22, t, 13, i ? INK : STY.BN[1], "font-weight:" + (i ? 600 : 750))).join(""))
          + gop(e, LB2.map((t, i) => small(tx2, DY0 + 46 + i * 22, t, 13, i ? INK : STY.LN[1], "font-weight:" + (i ? 600 : 750))).join(""))
          + gop(st.eD, small(tx2, DY0 + 124, "+ layer scale $\\gamma$, starting at $10^{-6}$", 12.5, MUTED, "font-weight:650")); }
      o += gop(st.e0 >= 1 ? 1 : Math.max(0, (st.e0 - .4) / .6), d);
      return gop(st.e0, o); };
    const items = hasChips ? (j === 7 ? [["before", "BatchNorm"], ["after", "LayerNorm"]] : [["before", "before"], ["after", "after"]]) : [];
    shell(root, cls, K.card(cls, 30, 66, 940, 380) + head(54, 98, TITLE[j - 1]) + (hasChips ? chips("ab", items, sld ? 566 : 946, 80, 12) : "") + (sld ? slider(cls + "-s", 590, 70, 356, sld[0], j === 4 ? 52 : 60, "t") : "") + `<g class="h-p"></g>`, []);
    const tell = () => { const s = ab === "after" ? (j === 3 ? withK(S[2], kk) : S[j - 1]) : S[j - 2], c = count(s);
      if (j === 1) return ["$1 \\times 1$ up", "$3 \\times 3$ depth-wise", "$1 \\times 1$ down"][L - 1] + ": " + ["36,864", "3,456", "36,864"][L - 1] + " weights, " + ["115.6", "10.8", "115.6"][L - 1] + " M multiply-adds.";
      if (j === 3) return (ab === "after" ? kk : 3) + " × " + (ab === "after" ? kk : 3) + " depth-wise: " + cm(c.w) + " conv weights; top-1 " + KT[ab === "after" ? kk : 3][0].toFixed(2) + "%.";
      if (j === 4) return "At x = " + sg1(xm) + ", ReLU gives " + sg2(relu(xm)) + " and GELU " + sg2(gelu(xm)) + ".";
      return (ab === "after" ? "After" : "Before") + ": " + cm(c.w) + " conv weights, " + c.n + (c.n > 1 ? " norms, " : " norm, ") + c.a + (c.a > 1 ? " activations." : " activation."); };
    const api = K.player({root, step: j, code: CODE[j - 1], dur: j === 1 ? [5200, 5200, 4200] : [2800, 5600, 5200], rest: SAY[j - 1].rest, say: SAY[j - 1].say,
      onReset: () => { ab = "after"; L = 1; kk = 7; xm = -0.8; user = false; prev = -2; if (mC) mC("after"); if (sl) sl.set(j === 1 ? 1 : j === 3 ? 7 : -0.8, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; }
        const p = k >= 0 ? a.p(k) : 0, q = (lo, hi) => p >= hi ? 1 : seg(p, lo, hi); let st;
        if (user) st = {e0: 1, eB: 1, u: j === 1 ? 0 : ab === "after" ? 1 : 0, c: ab === "after" ? 1 : 0, eC: 1, eD: 1, eT: ab === "after" || j === 1 ? 1 : 0, L: j === 1 ? L : 0, k: kk, xm};
        else if (k < 0) st = {e0: .45, eB: 1, u: 0, c: 0, eC: j === 1 ? 0 : 1, eD: 0, eT: 0, L: 0, k: 3, xm: -0.8};
        else if (k === 0) st = {e0: lerp(.45, 1, ease(q(0, .25))), eB: j === 1 ? q(.05, .95) : 1, u: 0, c: 0, eC: j === 1 ? 0 : 1, eD: 0, eT: 0, L: 0, k: 3, xm: -0.8};
        else if (k === 1) { const u = j === 1 ? 0 : q(.06, .8); st = {e0: 1, eB: 1, u, c: j === 1 ? 0 : q(.8, .95), eC: j === 1 ? q(.02, .5) : 1, eD: 0, eT: 0, L: j === 1 ? 1 + Math.min(2, Math.floor(q(.08, .98) * 3)) : 0,
          k: u <= 0 ? 3 : 3 + 2 * Math.min(2, Math.floor(u * 3)), xm: -0.8}; }
        else st = {e0: 1, eB: 1, u: j === 1 ? 0 : 1, c: 1, eC: 1, eD: q(.05, .4), eT: q(.3, .8), L: 0, k: 7, xm: j === 4 ? Math.round(lerp(-3, 2.5, q(.1, .9)) * 10) / 10 : -0.8};
        if (!user) { if (mC) mC(st.u > .5 ? "after" : "before"); if (sl) sl.set(j === 1 ? Math.max(1, st.L) : j === 3 ? st.k : Math.round(st.xm * 10) / 10, true); }
        else if (j === 3 && sl) sl.set(ab === "after" ? kk : 3, true);
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: tell(), code: j === 1 ? [[6, 7], [8, 9], [10]][L - 1] : CODE[j - 1][ab === "after" ? 1 : 0]} : null; }});
    if (hasChips) { mC = wireChips(root, "ab", v => { ab = v; user = true; api.paint(); }); mC("after"); }
    if (sld) sl = wireSlider(root, cls + "-s", {min: sld[1], max: sld[2], value: j === 1 ? 1 : j === 3 ? 7 : -0.8, step: sld[3],
      fmt: v => j === 1 ? ["1 × 1 up", "depth-wise", "1 × 1 down"][Math.round(v) - 1] : j === 3 ? Math.round(v) + " × " + Math.round(v) : sg1(v),
      onInput: v => { if (j === 1) L = Math.round(v); else if (j === 3) { kk = Math.round(v); if (kk % 2 === 0) kk += 1; ab = "after"; if (mC) mC("after"); } else xm = Math.round(v * 10) / 10; user = true; api.paint(); }});
    api.paint(); };
  for (let j = 1; j <= 7; j++) scene(j);
}
