import { getKits } from "./kit.js";

/* CN:O the map of the deck, on a figure as wide as the slide (viewBox 1800 x 768; the slide has no side column).
   Eight axes of block design, drawn as a compass of eight spokes round a feature volume; every block or operation of the deck sits on the spoke of the question it answers.
   Every block on the map has a slide in this deck; a hollow dot (with a legend) would mark one that has none.
   mp1: the spokes are walked in turn. A click on an item marks it and the items on other axes that it is built from or that are built from it; a button opens its slide. */
export function initialize(slide, availableSlides) {
  const { P, C } = getKits(slide);
  const {K, ease, f1, INK, MUTED, lerp, seg, mix, head, small, mid, end, host, slider, wireSlider, gop} = P;
  const {block, COL, DEFS} = C, start = "text-anchor:start";

  (() => {
    const root = host("cn-map", "mp1");
    if (!root) return;
    const W = 1800, CX = 900, CY = 394, BY = 688, DGX = 500, DGY = 226, F5 = [.4, .51, .62, .73, .84], F4 = [.4, .547, .693, .84], F3 = [.44, .64, .84];
    /* small pictures of what each axis changes, drawn with the cubes of the deck. (x, y): top-left corner of a box about 60 wide and 40 high */
    const GL = [
      (x, y, t) => block(x, y + 2, 5, 5, 1, 8, (i, j) => i > 0 && i < 4 && j > 0 && j < 4 ? mix("#ffffff", t, .5) : COL.inp, {sw: .6}) + `<rect x="${x + 8}" y="${y + 10}" width="24" height="24" fill="none" stroke="${t}" stroke-width="1.8"/>`,
      (x, y, t) => block(x, y + 14, 3, 3, 4, 9, (i, j, k) => i === 1 && j === 0 ? mix("#ffffff", t, .6) : COL.inp, {sw: .6}),
      (x, y, t) => block(x, y + 20, 2, 2, 1, 9, () => COL.inp, {sw: .6}) + block(x + 34, y + 20, 2, 2, 1, 9, () => COL.inp, {sw: .6}) + `<path d="M${x + 22} ${y + 29}h8" stroke="#7a8799" stroke-width="1.4"/>`
        + `<path d="M${x + 9} ${y + 15}C${x + 9} ${y - 2} ${x + 68} ${y - 2} ${x + 68} ${y + 20}" fill="none" stroke="${t}" stroke-width="1.8"/><circle cx="${x + 68}" cy="${y + 29}" r="7" fill="#fff" stroke="${t}" stroke-width="1.6"/><path d="M${x + 64} ${y + 29}h8M${x + 68} ${y + 25}v8" stroke="${t}" stroke-width="1.5"/>`
        + `<path d="M${x + 57} ${y + 29}h3" stroke="#7a8799" stroke-width="1.4"/>`,
      (x, y, t) => block(x, y + 18, 2, 2, 4, 8, () => COL.inp, {sw: .6}) + block(x + 36, y + 18, 2, 2, 1, 8, () => mix("#ffffff", t, .55), {sw: .6}) + block(x + 60, y + 18, 2, 2, 4, 8, () => COL.inp, {sw: .6}),
      (x, y, t) => block(x, y + 6, 4, 4, 1, 8, () => COL.inp, {sw: .6}) + `<path d="M${x + 40} ${y + 22}h9" stroke="#7a8799" stroke-width="1.4"/><path d="M${x + 53} ${y + 22}l-6 -3.4v6.8Z" fill="#7a8799"/>` + block(x + 58, y + 14, 2, 2, 1, 8, () => mix("#ffffff", t, .5), {sw: .6}),
      (x, y, t) => block(x, y + 14, 3, 3, 3, 9, (i, j, k) => k === 1 ? "#ffffff" : mix("#ffffff", t, k === 0 ? .62 : .38), {sw: .6}),
      (x, y, t) => block(x, y + 6, 4, 4, 1, 8, () => COL.inp, {sw: .6}) + block(x + 42, y + 14, 2, 2, 1, 8, () => mix("#ffffff", t, .35), {sw: .6}) + block(x + 66, y + 18, 1, 1, 1, 8, () => mix("#ffffff", t, .65), {sw: .6}),
      (x, y, t) => `<path d="M${x} ${y + 36}h64" stroke="#9aa8bc" stroke-width="1.2"/><path d="M${x + 2} ${y + 34}C${x + 20} ${y + 34} ${x + 22} ${y + 6} ${x + 32} ${y + 6}S${x + 44} ${y + 34} ${x + 62} ${y + 34}" fill="${mix("#ffffff", t, .22)}" stroke="${t}" stroke-width="1.8"/>`];
    /* the axes in the order they are walked: clockwise from the lower left. q: the question the axis answers. pos(i): where item i sits; lab: [dx, dy, anchor] of a label from its dot;
       ti: [x, y, anchor] of the title (the question goes on the line under it); gl: [x, y] of the picture. The eight title blocks sit round the edge: three on top, one at each side, three below.
       items, from the centre outward: [id, label, slide, the items on other axes it is built from] */
    const diag = (sx, sy, F) => i => [CX + sx * DGX * F[i], CY + sy * DGY * F[i]], dEnd = (sx, sy, f) => [CX + sx * DGX * f, CY + sy * DGY * f];
    const YT = 150, YM = CY - 80, YB = 624, XR = W - 60, GS = 1.5, TS = 20;
    const AX = [
      {name: "Spatial mixing", q: "How do spatial locations exchange information?", tone: "#23863f", pos: diag(-1, 1, F4), p0: dEnd(-1, 1, .22), p1: dEnd(-1, 1, .88), lab: () => [-13, -14, end], ti: [132, YB, start], gl: [60, YB - 30],
        items: [["std", "standard", "cn-conv", []], ["dw", "depthwise", "cn-dws", ["pw"]], ["dil", "dilated", "cn-spd", ["std"]], ["def", "deformable", "cn-deform", ["std"]]]},
      {name: "Channel mixing", q: "How do feature channels exchange information?", tone: "#a85a16", pos: i => [CX - 170 - 160 * i, CY], p0: [CX - 120, CY], p1: [60, CY], lab: i => [0, i % 2 ? 33 : -19, mid], ti: [60, YM, start], gl: [60, YM - 86],
        items: [["pw", "pointwise", "cn-pw", []], ["grp", "grouped", "cn-group", []], ["shf", "channel shuffle", "cn-shuffle", ["grp"]]]},
      {name: "Information flow", q: "How does information propagate across layers?", tone: "#2f5f8f", pos: diag(-1, -1, F3), p0: dEnd(-1, -1, .22), p1: dEnd(-1, -1, .88), lab: () => [-13, 27, end], ti: [186, YT, start], gl: [60, YT - 32],
        items: [["res", "residual", "cn-res", []], ["dns", "dense", "cn-dense", []], ["csp", "cross-stage", "cn-csp", ["dns"]]]},
      {name: "Dimensional transformation", q: "How wide should the internal representation be?", tone: "#63489f", pos: i => [CX, CY - 72 - 37 * i], p0: [CX, CY - 52], p1: [CX, CY - 200], lab: () => [19, 6, start], ti: [CX, YT, mid], gl: [CX - 314, YT - 36],
        items: [["bn", "bottleneck", "cn-bneck", ["std", "pw", "res"]], ["exp", "expansion", "cn-inv", ["dw", "pw", "res", "prj"]], ["prj", "projection", "cn-res", ["pw"]], ["gho", "ghost", "cn-ghost", ["dw", "pw"]]]},
      {name: "Spatial resolution", q: "How do we change spatial dimensions?", tone: "#7d6500", pos: diag(1, -1, F5), p0: dEnd(1, -1, .22), p1: dEnd(1, -1, .88), lab: () => [13, 27, start], ti: [XR - 123, YT, end], gl: [XR - 111, YT - 30],
        items: [["pool", "pooling", "cn-head", []], ["str", "striding", "cn-spd", ["std"]], ["up", "upsampling", "cn-up", []], ["ps", "pixel shuffle", "cn-ps", ["std"]], ["pu", "pixel unshuffle", "cn-ps", []]]},
      {name: "Feature modulation", q: "Which features should be emphasized or suppressed?", tone: "#a8324a", pos: i => [CX + 130 + 100 * i, CY], p0: [CX + 120, CY], p1: [XR, CY], lab: i => [0, i % 2 ? 33 : -19, mid], ti: [XR, YM, end], gl: [XR - 66, YM - 86],
        items: [["se", "SE", "cn-se", ["pool"]], ["eca", "ECA", "cn-eca", ["pool"]], ["cha", "channel attention", "cn-cha", ["pool"]], ["spa", "spatial attention", "cn-spa", ["std"]], ["cbam", "CBAM", "cn-cbam", ["cha", "spa"]],
          ["coa", "coordinate attention", "cn-coord", ["pool"]]]},
      {name: "Multi-scale representation", q: "How do we combine information at different scales?", tone: "#1f7a78", pos: diag(1, 1, F5), p0: dEnd(1, 1, .22), p1: dEnd(1, 1, .88), lab: () => [13, -14, start], ti: [XR - 123, YB, end], gl: [XR - 111, YB - 30],
        items: [["inc", "Inception", "cn-inc", ["std", "pw", "pool"]], ["aspp", "ASPP", "cn-aspp", ["dil", "pool"]], ["fpn", "FPN", "cn-fpn", ["up", "prj"]], ["unet", "U-Net", "cn-unet", ["pool", "up"]], ["upp", "U-Net++", "cn-unetpp", ["unet", "dns"]]]},
      {name: "Stabilization", q: "How do we maintain effective training dynamics?", tone: "#4b5563", pos: i => [CX, CY + 78 + 50 * i], p0: [CX, CY + 52], p1: [CX, CY + 192], lab: () => [19, 6, start], ti: [CX, YB, mid], gl: [CX - 284, YB - 30],
        items: [["norm", "normalization", "cn-stab", []], ["act", "activation", "cn-stab", []], ["init", "initialization", "cn-stab", []]]}];
    const IT = {}; AX.forEach((A, a) => A.items.forEach(([id, label, slide, parts], i) => { const [x, y] = A.pos(i); IT[id] = {id, label, slide, parts, a, i, x, y}; }));
    /* an item's company: itself, what it is built from, and what is built from it */
    const foot = id => { const s = new Set([id]); IT[id].parts.forEach(q => s.add(q)); Object.values(IT).forEach(v => { if (v.parts.includes(id)) s.add(v.id); }); return s; };
    const has = v => !!(v.slide && availableSlides.has(v.slide)), usedIn = id => Object.values(IT).filter(v => v.parts.includes(id)).length;
    const AXSAY = ["How do spatial locations exchange information? Through a kernel: full, one per channel, spread out, or bent.",
      "How do feature channels exchange information? All at once, a group at a time, or after a shuffle.",
      "How does information propagate across layers? By one skip, by every earlier output, or round half a stage.",
      "How wide should the internal representation be? Squeezed, expanded, or simply projected.",
      "How do we change spatial dimensions? Pool or stride down; resize, stamp or shuffle up.",
      "Which features should be emphasized or suppressed? A factor per channel, per place, or both.",
      "How do we combine information at different scales? Branches side by side, or a pyramid with skips.",
      "How do we maintain effective training dynamics? Normalize, choose the non-linearity, start well."];
    const DESC = {std: "Standard convolution: every kernel reads all the channels over a k by k window.",
      dw: "Depthwise: one k by k kernel per channel. A pointwise convolution then mixes the channels.",
      dil: "Dilated: the kernel's taps are spread apart, so it sees wider with the same weights.",
      def: "Deformable: the taps are moved by offsets that the network predicts at each place.",
      pw: "Pointwise: a 1 by 1 convolution. It mixes the channels at each place and no neighbours.",
      grp: "Grouped: the channels are split into groups and each group is convolved on its own.",
      shf: "Channel shuffle: reorders the channels between grouped layers so that groups exchange features.",
      res: "Residual: the input of the block is added to its output, so the block learns a correction.",
      dns: "Dense: a layer reads the outputs of all the layers before it, side by side.",
      csp: "Cross-stage: half the channels go round the whole stage and are merged back at its end.",
      bn: "Bottleneck: 1 by 1 down, 3 by 3 at the narrow width, 1 by 1 back up, inside a residual.",
      exp: "Expansion, the inverted residual: 1 by 1 up, depthwise while wide, 1 by 1 down, skip.",
      prj: "Projection: a 1 by 1 convolution that only changes the number of channels.",
      gho: "Ghost: a few maps from a real convolution; cheap depthwise filters make the rest from them.",
      pool: "Pooling: a window, or the whole map, is replaced by its largest value or its mean.",
      str: "Striding: the kernel moves two places at a time, so the output grid is half as large.",
      up: "Upsampling: copy, interpolate, or stamp a kernel with a transposed convolution.",
      ps: "Pixel shuffle: the r squared channels of each place become an r by r block of pixels.",
      pu: "Pixel unshuffle: each r by r block of pixels becomes r squared channels. Nothing is lost.",
      se: "Squeeze-and-excitation: one factor per channel, computed from the channel means.",
      eca: "ECA: channel factors from a small 1D convolution over the channel means. No bottleneck.",
      cha: "Channel attention: the mean and the maximum of each channel go through the same small MLP.",
      spa: "Spatial attention: one factor per place, from the mean and the maximum over the channels.",
      cbam: "CBAM: channel attention first, then spatial attention.",
      coa: "Coordinate attention: one factor per row and one per column of every channel.",
      inc: "Inception: 1 by 1, 3 by 3, 5 by 5 and pooling side by side, then stacked.",
      aspp: "ASPP: dilated convolutions with several rates in parallel, and a pooled branch.",
      fpn: "FPN: a top-down path adds coarse, strong features to the fine ones at every level.",
      unet: "U-Net: down to find what, up to say where, with a skip across at every level.",
      upp: "U-Net++: nodes fill the gap that each skip jumps, and they are densely connected.",
      norm: "Normalization: batch, layer or group statistics keep the activations in range.",
      act: "Activation: the non-linearity after a convolution, such as ReLU, GELU or SiLU.",
      init: "Initialization: weight scales chosen so that signals neither grow nor vanish at the start."};
    const SAYALL = "Click a block to see what it is built from, and use the button to open its slide.";
    let ax = 0, sel = "", user = false, prev = -2, sl = null;
    const dot = (v, r, tone) => has(v) ? `<circle cx="${f1(v.x)}" cy="${f1(v.y)}" r="${f1(r)}" fill="${tone}"/>` : `<circle cx="${f1(v.x)}" cy="${f1(v.y)}" r="${f1(Math.max(0, r - 1))}" fill="#fff" stroke="${tone}" stroke-width="2"/>`;
    /* st: e0, lit (the axis that is lit, -1: all), grow (the axis that is being drawn, -1: none), g (how far, 0..1), sel (the marked item), eS (how far the others have dimmed) */
    const fig = st => { const F = st.sel ? foot(st.sel) : null; let o = DEFS, top = "";
      o += gop(st.e0, block(CX - 39, CY - 19, 3, 3, 3, 20, () => COL.inp, {sw: 1}));
      AX.forEach((A, a) => { const g = st.grow === a ? st.g : 1, on = st.lit < 0 || st.lit === a, base = st.e0 * (on ? 1 : .6), n = A.items.length;
        const touched = F ? A.items.some(it => F.has(it[0])) : true, dimT = F ? (touched ? 1 : lerp(1, .3, st.eS)) : 1, eL = ease(seg(g, 0, .55));
        o += gop(base * dimT, `<path d="M${f1(A.p0[0])} ${f1(A.p0[1])}L${f1(A.p1[0])} ${f1(A.p1[1])}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${f1((1 - eL) * 1000) / 1000}" stroke="${A.tone}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`
          + `<g data-ax="${a + 1}" style="cursor:pointer">` + small(A.ti[0], A.ti[1], A.name, TS, A.tone, A.ti[2] + ";font-weight:700") + small(A.ti[0], A.ti[1] + 22, A.q, 15.5, A.tone, A.ti[2] + ";font-weight:500") + `<g transform="translate(${f1(A.gl[0])} ${f1(A.gl[1])}) scale(${GS})">` + GL[a](0, 0, A.tone) + `</g></g>`);
        A.items.forEach(([id, label], i) => { const v = IT[id], e = ease(seg(g, .12 + .5 * i / n, .34 + .5 * i / n)); if (e <= 0) return;
          const inF = F ? F.has(id) : true, isSel = st.sel === id, opI = (F ? (inF ? st.e0 : st.e0 * lerp(on ? 1 : .6, .28, st.eS)) : base) * e, [lx, ly, an] = A.lab(i), w = label.length * 9.9 + 10;
          const hx = an === mid ? v.x - w / 2 : an === end ? v.x + lx - w + 4 : v.x + lx - 4, hy = Math.min(v.y - 12, v.y + ly - 17), hh = Math.max(v.y + 12, v.y + ly + 7) - hy;
          let h = `<rect x="${f1(Math.min(hx, v.x - 10))}" y="${f1(hy)}" width="${f1(Math.max(w, 20) + (an === mid ? 0 : 14))}" height="${f1(hh)}" fill="transparent"/>` + dot(v, (isSel ? 8.5 : 7) * e, A.tone)
            + small(v.x + lx, v.y + ly, label, 18, has(v) ? (isSel ? "#111827" : INK) : MUTED, an + ";font-weight:" + (isSel ? 800 : F && inF ? 700 : has(v) ? 600 : 500));
          if (F && inF && st.eS > 0) h += `<circle cx="${f1(v.x)}" cy="${f1(v.y)}" r="${isSel ? 13 : 11}" fill="none" stroke="${isSel ? "#111827" : A.tone}" stroke-width="${isSel ? 2.4 : 2}" opacity="${f1(st.eS * 100) / 100}"/>`;
          const grp = gop(opI, `<g data-it="${id}" style="cursor:pointer">` + h + `</g>`); if (F && inF) top += grp; else o += grp; }); });
      o += top;
      /* the way to a slide, in the header row */
      if (st.sel && st.eS >= 1) { const v = IT[st.sel], A = AX[v.a];
        o += has(v) ? `<g data-go="${v.slide}" role="button" tabindex="0" style="cursor:pointer"><rect x="1010" y="82" width="${f1(v.label.length * 8 + 176)}" height="32" rx="16" fill="${A.tone}"/>` + small(1010 + (v.label.length * 8 + 176) / 2, 103, "open the slide of " + v.label, 14, "#ffffff", mid + ";font-weight:700") + `</g>`
          : small(1010, 103, "no slide for " + v.label + " yet", 14, MUTED, "font-weight:600"); }
      return o; };
    /* the frame of a wide scene: the body card, the header row and the bar of the player, all 1740 wide */
    const yb = BY, bar = `<g class="sc-bk-btn sc-pl-nav" role="button" tabindex="0" data-dir="-1" aria-label="Previous move"><rect x="46" y="${yb + 12}" width="66" height="32" rx="10"/><text x="79" y="${yb + 33}">Back</text></g>`
      + `<g class="sc-bk-btn sc-pl-nav is-next" role="button" tabindex="0" data-dir="1" aria-label="Next move"><rect x="120" y="${yb + 12}" width="74" height="32" rx="10"/><text x="157" y="${yb + 33}">Next</text></g>`
      + `<text class="ddp-small say0" x="210" y="${yb + 33}" style="fill:${INK};font-size:14px"></text><text class="ddp-small count" x="${W - 98}" y="${yb + 33}" text-anchor="end" style="fill:${MUTED};font-size:12.5px"></text>`
      + `<g class="sc-bk-btn sc-bk-play" role="button" tabindex="0" aria-label="Loop the moves automatically" data-on="0"><title>Loop</title><circle cx="${W - 66}" cy="${yb + 28}" r="15"/>`
      + `<path data-ic="play" d="M${W - 70} ${yb + 21} l10.500 7 l-10.500 7 Z" fill="#fff"/><path data-ic="pause" d="M${W - 70.5} ${yb + 22} v12 M${W - 61.5} ${yb + 22} v12" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/></g>`;
    root.classList.add("sc-pl");
    root.innerHTML = K.defs("mp1") + K.card("mp1", 30, 66, W - 60, 610) + head(54, 98, "One feature volume, eight questions")
      + (Object.values(IT).some(v => !has(v)) ? `<circle cx="640" cy="93" r="5" fill="#fff" stroke="#64748b" stroke-width="2"/>` + small(654, 98, "not in this deck yet", 14, MUTED) : "")
      + slider("mp1-a", W - 410, 70, 356, "Axis", 46, "b") + `<g class="h-p"></g>` + K.card("mp1", 30, BY, W - 60, 56) + bar;
    const api = K.player({root, step: 1, dur: [3200, 3200, 3200, 3200, 3200, 3200, 3200, 3200, 4400, 4400],
      rest: "Eight design axes, each with one fundamental question. Every block of the deck sits on the axis it answers.",
      say: AXSAY.concat(["A named block is several choices at once: expand, depthwise, pointwise, project, skip.", "Read the other way: a pointwise convolution is inside " + usedIn("pw") + " of the other blocks."]),
      onReset: () => { ax = 0; sel = ""; user = false; prev = -2; if (sl) sl.set(0, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; sel = ""; ax = 0; }
        const p = k >= 0 ? a.p(k) : 0; let st;
        if (user) st = {e0: 1, lit: sel ? -1 : ax - 1, grow: -1, g: 1, sel, eS: 1};
        else if (k < 0) st = {e0: 1, lit: -1, grow: -1, g: 1, sel: "", eS: 0};
        else if (k < 8) st = {e0: 1, lit: k, grow: k, g: p >= 1 ? 1 : p * .9999, sel: "", eS: 0};
        else st = {e0: 1, lit: -1, grow: -1, g: 1, sel: k === 8 ? "exp" : "pw", eS: p >= .5 ? 1 : ease(seg(p, .06, .5))};
        if (!user && sl) sl.set(k >= 0 && k < 8 ? k + 1 : 0, true);
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: sel ? DESC[sel] : ax ? AXSAY[ax - 1] : SAYALL} : null; }});
    const tell = () => { const t = root.querySelector(".say0"); if (t && user) t.textContent = sel ? DESC[sel] : ax ? AXSAY[ax - 1] : SAYALL; };
    root.addEventListener("click", ev => { const q = s => { const t = ev.target.closest && ev.target.closest(s); return t && root.contains(t) ? t : null; };
      const go = q("[data-go]"), it = q("[data-it]"), ti = q("[data-ax]");
      if (go) { location.hash = "#" + go.dataset.go; return; }
      if (it) { sel = sel === it.dataset.it && user ? "" : it.dataset.it; ax = 0; user = true; if (sl) sl.set(0, true); api.paint(); tell(); return; }
      if (ti) { ax = +ti.dataset.ax; sel = ""; user = true; if (sl) sl.set(ax, true); api.paint(); tell(); } });
    sl = wireSlider(root, "mp1-a", {min: 0, max: 8, value: 0, step: 1, fmt: v => Math.round(v) < 1 ? "all" : Math.round(v) + " of 8", onInput: v => { ax = Math.round(v); sel = ""; user = true; api.paint(); tell(); }});
    api.paint();
  })();
}
