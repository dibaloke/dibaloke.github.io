import { getKits } from "./kit.js";

/* CN:R channel shuffle (ShuffleNet).
   chs1: nine channels in three groups. Two grouped 1 x 1 convolutions keep the groups apart; a shuffle between them (view as groups x channels, transpose, flatten: the order 0 3 6 1 4 7 2 5 8)
         gives every group of the second layer one channel from each old group. A cube is one channel; its colours are the input groups it descends from. */
export function initialize(slide) {
  const { P, C } = getKits(slide);
  const {K, TONE, ease, f1, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, chips, wireChips, slider, wireSlider, gop} = P;
  const {block, DEFS, LINE, FC, EMPTY, G2} = C, B = TONE.b, AR = "#7a8799";
  const pace = v => .65 * v + .35 * ease(v), live = v => v > 0 && v < 1;
  const sq = (x, y, s, t, fill, fs = 13, sw = 1) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(s)}" height="${f1(s)}" fill="${fill}" stroke="${LINE}" stroke-width="${sw}"/>` + mono(f1(x + s / 2), f1(y + s / 2 + fs * .36), t, fs, "#1f2937", mid + ";font-weight:650");

  (() => {
    const root = host("cn-shuffle", "chs1");
    if (!root) return;
    const s = 38, X0 = 176, RY = [138, 222, 306, 390], GC = [FC[0], FC[1], FC[3]], PM = [0, 3, 6, 1, 4, 7, 2, 5, 8], MX = 752, MA = 162, MB = 330, sm = 34;
    const xc = i => X0 + i * s, grp = c => Math.floor(c / 3);
    /* row 2 holds, at position q, the channel order(q) of row 1; an output of the second layer reads the three positions of its own group */
    const order = sh => q => sh ? PM[q] : q, seen = (sh, o) => [...new Set([0, 1, 2].map(t => grp(order(sh)(3 * grp(o) + t))))].sort();
    let shf = 1, sel = 4, user = false, prev = -2, sl = null, mS = null;
    const fan = (ya, yb, o, hot, op) => [0, 1, 2].map(t => { const i = 3 * grp(o) + t; return `<path d="M${xc(i) + s / 2} ${ya}L${xc(o) + s / 2} ${yb}" stroke="${hot ? "#1f2937" : "#9aa8bc"}" stroke-width="${hot ? 1.8 : .9}" opacity="${op}"/>`; }).join("");
    /* st: e0, sh (0 | 1), e1 (the first grouped layer, 0..1), e2 (the channels on their way to row 2, 0..1), e3 (the second grouped layer, 0..1), sel (the output channel followed, -1: none) */
    const fig = st => { const sh = st.sh, ord = order(sh), n1 = Math.floor(9 * st.e1 + 1e-9), n3 = Math.floor(9 * st.e3 + 1e-9), sel = st.sel; let o = DEFS, top = "";
      const anc2 = sel >= 0 ? [0, 1, 2].map(t => 3 * grp(sel) + t) : [], anc1 = anc2.map(q => ord(q)), g0 = [...new Set(anc1.map(grp))], hot1 = c => anc1.includes(c);
      /* the labels of the rows */
      o += gop(st.e0, [["input", "9 channels, 3 groups"], ["grouped", "$1 \\times 1$ convolution"], [sh ? "shuffle" : "no shuffle", sh ? "dealt out again" : "the same order"], ["grouped", "$1 \\times 1$ convolution"]].map(([a, b], r) =>
        small(X0 - 16, RY[r] + 17, a, 13.5, INK, end + ";font-weight:700") + small(X0 - 16, RY[r] + 33, b, 12, MUTED, end)).join(""));
      /* row 0 and the first grouped layer */
      let lines = ""; for (let c = 0; c < n1; c++) lines += fan(RY[0] + s + 3, RY[1] - 15, c, sel >= 0 && hot1(c), 1);
      o += gop(st.e0, lines + block(xc(0), RY[0], 9, 1, 1, s, i => GC[grp(i)][0], {num: i => String(i), fs: 13, sw: .8})
        + block(xc(0), RY[1], 9, 1, 1, s, i => i < n1 ? GC[grp(i)][0] : EMPTY, {num: i => i < n1 ? String(i) : null, fs: 13, sw: .8}));
      if (sel >= 0) g0.forEach(g => { top += `<rect x="${xc(3 * g) - 2}" y="${RY[0] - 2}" width="${3 * s + 4}" height="${s + 4}" fill="none" stroke="#1f2937" stroke-width="2.2" pointer-events="none"/>`; });
      /* row 2: the same channels, in the old order or dealt out */
      if (st.e2 > 0) { const u = pace(st.e2), done = st.e2 >= 1; let l2 = "";
        for (let q = 0; q < 9; q++) { const c = ord(q), hot = sel >= 0 && anc2.includes(q); l2 += `<path d="M${xc(c) + s / 2} ${RY[1] + s + 3}L${f1(lerp(xc(c), xc(q), u) + s / 2)} ${f1(lerp(RY[1] + s + 3, RY[2] - 15, u))}" stroke="${hot ? "#1f2937" : GC[grp(c)][1]}" stroke-width="${hot ? 1.8 : 1.1}" opacity="${hot || sel < 0 ? 1 : .45}"/>`; }
        o += gop(st.e0, l2 + (done ? block(xc(0), RY[2], 9, 1, 1, s, q => GC[grp(ord(q))][0], {num: q => String(ord(q)), fs: 13, sw: .8}) : block(xc(0), RY[2], 9, 1, 1, s, () => EMPTY, {sw: .8})));
        if (!done) for (let q = 0; q < 9; q++) { const c = ord(q); top += sq(lerp(xc(c), xc(q), u), lerp(RY[1], RY[2], u), s, String(c), GC[grp(c)][0], 13, 2); } }
      else o += gop(st.e0, block(xc(0), RY[2], 9, 1, 1, s, () => EMPTY, {sw: .8}));
      /* the second grouped layer: each output is striped with the input groups it descends from */
      let l3 = ""; for (let c = 0; c < n3; c++) l3 += fan(RY[2] + s + 3, RY[3] - 15, c, c === sel, 1);
      let row3 = block(xc(0), RY[3], 9, 1, 1, s, i => i < n3 ? "#ffffff" : EMPTY, {sw: .8, attr: i => `data-o="${i}" style="cursor:pointer"`});
      for (let c = 0; c < n3; c++) { const sn = seen(sh, c), w = (s - 2) / sn.length; row3 += sn.map((g, t) => `<rect x="${f1(xc(c) + 1 + t * w)}" y="${RY[3] + 1}" width="${f1(w)}" height="${s - 2}" fill="${GC[g][0]}" pointer-events="none"/>`).join("")
        + mono(xc(c) + s / 2, RY[3] + s / 2 + 4.7, String(c), 13, "#1f2937", mid + ";font-weight:650;pointer-events:none"); }
      o += gop(st.e0, l3 + row3);
      if (sel >= 0 && sel < n3) top += `<rect x="${xc(sel)}" y="${RY[3]}" width="${s}" height="${s}" fill="none" stroke="#1f2937" stroke-width="2.8" pointer-events="none"/>`
        + small(xc(9) + 26, RY[3] + 17, "channel " + sel + " descends from", 12.5, MUTED) + small(xc(9) + 26, RY[3] + 35, (3 * g0.length) + " of the 9 inputs", 14, INK, "font-weight:700");
      /* how the shuffle is done: view the channels as groups by channels, transpose, read row by row */
      const eT = sh ? st.e2 : 0, uT = pace(eT), cellAt = (r, c2) => [MX + c2 * sm, MB + r * sm];
      let mat = small(MX + 1.5 * sm, MA - 12, "view as 3 groups × 3", 12.5, B[2], mid + ";font-weight:650") + small(MX + 1.5 * sm, MB - 12, "transpose, read row by row", 12.5, B[2], mid + ";font-weight:650")
        + `<path d="M${MX + 1.5 * sm} ${MA + 3 * sm + 8}V${MB - 34}" stroke="${AR}" stroke-width="1.5"/><path d="M${MX + 1.5 * sm} ${MB - 26}l-4.6 -9h9.2Z" fill="${AR}"/>`;
      for (let c = 0; c < 9; c++) { const r = grp(c), k = c % 3; mat += sq(MX + k * sm, MA + r * sm, sm, String(c), GC[r][0], 12.5);
        const [ax, ay] = cellAt(r, k), [bx, by] = cellAt(k, r); mat += sq(lerp(ax, bx, uT), lerp(ay, by, uT), sm, String(c), GC[r][0], 12.5, live(eT) ? 1.8 : 1); }
      o += gop(st.e0 * (sh ? 1 : .3), mat);
      return o + top; };
    const say = () => shf ? "With the shuffle, output " + sel + " descends from all nine input channels." : "Without it, output " + sel + " descends from the three inputs of its own group, and no others.";
    shell(root, "chs1", K.card("chs1", 30, 66, 940, 380) + head(54, 98, "Groups that never meet") + chips("sf", [["0", "no shuffle"], ["1", "shuffle"]], 566, 80, 12) + slider("chs1-c", 590, 70, 356, "Channel", 70, "t") + `<g class="h-p"></g>`, []);
    const api = K.player({root, step: 1, code: [[8], [9, 11], [2, 4, 5, 6], [11, 13, 14]], dur: [4200, 4600, 5400, 4600], rest: "Grouped convolutions are cheap: groups never read each other. Stacked, that is a problem.",
      say: ["Nine channels in three groups. A grouped convolution mixes channels inside a group only.", "Stack a second one and nothing changes: every output descends from one third of the input.",
            "Channel shuffle: view as groups by channels, transpose, flatten. Dealt out like cards.", "Each group now holds one channel from every old group: its outputs have seen all nine."],
      onReset: () => { shf = 1; sel = 4; user = false; prev = -2; if (mS) mS("1"); if (sl) sl.set(4, true); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; shf = k === 0 || k === 1 ? 0 : 1; sel = 4; if (mS) mS(String(shf)); if (sl) sl.set(4, true); }
        const p = k >= 0 ? a.p(k) : 0; let st;
        if (user) st = {e0: 1, sh: shf, e1: 1, e2: 1, e3: 1, sel};
        else if (k < 0) st = {e0: .5, sh: 1, e1: 1, e2: 1, e3: 1, sel: -1};
        else if (k === 0) st = {e0: lerp(.5, 1, ease(seg(p, 0, .1))), sh: 0, e1: p >= .9 ? 1 : seg(p, .1, .9) * .9999, e2: 0, e3: 0, sel: -1};
        else if (k === 1) st = {e0: 1, sh: 0, e1: 1, e2: p >= .4 ? 1 : Math.max(.001, seg(p, .05, .4)), e3: p >= .95 ? 1 : seg(p, .48, .95) * .9999, sel: -1};
        else if (k === 2) st = {e0: 1, sh: 1, e1: 1, e2: p >= .85 ? 1 : Math.max(.001, seg(p, .15, .85)), e3: 0, sel: -1};
        else st = {e0: 1, sh: 1, e1: 1, e2: 1, e3: p >= .9 ? 1 : seg(p, .08, .9) * .9999, sel: p >= 1 ? 4 : -1};
        root.querySelector(".h-p").innerHTML = fig(st);
        return user ? {say: say(), code: shf ? [4, 5, 6] : [9, 11]} : null; }});
    root.addEventListener("click", ev => { const t = ev.target.closest && ev.target.closest("[data-o]"); if (!t || !root.contains(t)) return; sel = +t.dataset.o; user = true; if (sl) sl.set(sel, true); api.paint(); });
    mS = wireChips(root, "sf", v => { shf = +v; user = true; api.paint(); }); mS("1");
    sl = wireSlider(root, "chs1-c", {min: 0, max: 8, value: 4, step: 1, fmt: v => String(Math.round(v)), onInput: v => { sel = Math.round(v); user = true; api.paint(); }});
    api.paint();
  })();
}
