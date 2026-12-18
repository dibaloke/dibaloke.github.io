import {getKits} from "./kit.js";
import GC from "./explainability-images.js";
import {getExplainabilityKit} from "./explainability-kit.js";
import XD from "./explainability-layer-data.js";
export function initialize(slide) {
/* CN:XL Grad-CAM at layer1, layer2, layer3 and layer4 of ResNet-18 for one image and class: the map at its own resolution
       (pixelated) and laid over the image. Revealed in the order the gradient flows back, layer4 first. Data: cxai_data.js (layer). */
    (() => {
      const P = getKits(slide).P, X = getExplainabilityKit(slide), D = XD, G = GC;
      if (!P || !X || !D || !G) return;
      const {K, mono, INK, MUTED, seg, head, small, mid, end, shell, host, chips, wireChips, gop} = P;
      const {ramp, INF, R, arrow, fs, filters, img: im, frame, keyRow, OR} = X;
      const root = host("cn-gclayer", "gl1");
      if (!root) return;
      let key = G.order[0], ci = 0, ciUser = false;
      const TY = 136, BY = 304, RH = 130, X4 = 716, CX = i => 64 + i * 152;
      const LAY = [["layer1", 64, 56], ["layer2", 128, 28], ["layer3", 256, 14], ["layer4", 512, 7]];
      const CAPS = ["layer1: $64 \\times 56 \\times 56$", "layer2: $128 \\times 28 \\times 28$", "layer3: $256 \\times 14 \\times 14$", "layer4: $512 \\times 7 \\times 7$"];

      const fig = (mv, t) => { const g = G.imgs[key], d = D.layer[key].cls[ci], cls = g.cls[ci];
        const show = i => mv < 0 || mv >= 4 ? 1 : (3 - i) < mv ? 1 : (3 - i) === mv ? seg(t, 0, .6) : 0;
        let o = `<rect x="44" y="110" width="912" height="336" rx="10" fill="none" stroke="#e3e7ef"/>`;
        LAY.forEach(([L, C, hw], i) => { const x = CX(i), p = show(i), m = d[i];
          o += small(x, TY - 8, CAPS[i], 12, p > 0 ? INK : MUTED) + R(x, TY, RH, RH, "#f4f5f8") + R(x, BY, RH, RH, "#f4f5f8");
          if (p > 0) o += gop(p, im(m.map, x, TY, RH, RH, {f: "gl-inf", px: true}) + im(g.src, x, BY, RH, RH) + im(m.heat, x, BY, RH, RH, {f: "gl-infa"})
            + mono(x, TY + RH + 20, `${m.npos} of ${C} α > 0`, 11, "#3c4558"));
          o += frame(x, TY, RH, RH) + frame(x, BY, RH, RH); });
        // the gradient flows back from the score, layer4 first
        // the class rows
        o += small(X4 - 4, TY - 8, "the class, by its score", 12, MUTED);
        g.cls.forEach((k, j) => { const yy = TY + 6 + j * 42, on = j === ci;
          o += `<g class="gl-cl" data-k="${j}" style="cursor:pointer">` + R(X4 - 4, yy - 2, 232, 38, on ? "#fff4e6" : "#ffffff", ` rx="7" stroke="${on ? OR : "#e3e7ef"}" stroke-width="${on ? 1.6 : 1}"`)
            + small(X4 + 6, yy + 15, k.name, 13, INK, on ? "font-weight:700" : "") + small(X4 + 218, yy + 15, `rank ${k.rank}`, 11, MUTED, end)
            + mono(X4 + 6, yy + 31, `y = ${k.logit.toFixed(2)}`, 11, on ? OR : "#5b6577", on ? "font-weight:700" : "") + mono(X4 + 218, yy + 31, `p = ${k.p >= .01 ? k.p.toFixed(3) : fs(k.p)}`, 11, "#5b6577", end) + `</g>`; });
        const FX = X4 - 4, FY = BY - 6, F = formula(mv, cls);
        o += R(FX, FY, 232, 136, "#fafbfd", ` rx="9" stroke="#e3e7ef"`) + small(FX + 12, FY + 22, F[0], 12, MUTED) + small(FX + 12, FY + 56, F[1], 14, INK, "font-weight:700")
          + small(FX + 12, FY + 94, F[2], 12, "#3c4558") + small(FX + 12, FY + 114, F[3], 12, "#3c4558");
        o += keyRow(64, 465, [0, .25, .5, .75, 1].map(v => ramp(INF, v)), "each map: 0 to its own maximum; upper row at the layer's own grid");
        return o; };

      const formula = (mv, cls) => {
        if (mv === 0) return ["1. layer4, the usual choice", "$7 \\times 7$ cells", "coarse, but about the object;", "each gradient map is constant"];
        if (mv === 1) return ["2. layer3", "$14 \\times 14$ cells", "finer; the gradient now passes", "through layer4's convolutions"];
        if (mv === 2) return ["3. layer2", "$28 \\times 28$ cells", "finer still, and noisier:", "edges and texture show through"];
        if (mv === 3) return ["4. layer1", "$56 \\times 56$ cells", "it follows edges and texture", "more than the object"];
        if (mv === 4) return ["5. another class", "same maps, new $\\alpha_k^c$", `${cls.name}, rank ${cls.rank}`, "click a class, or an image"];
        return ["Grad-CAM at four depths", "$L^c = \\mathrm{ReLU}\\big(\\sum_k \\alpha_k^c A^k\\big)$", "finer grids lower down,", "but they follow edges"]; };

      shell(root, "gl1", K.card("gl1", 30, 66, 940, 380) + `<defs>${filters("gl")}</defs>` + head(54, 98, "Grad-CAM: which layer?")
        + chips("gli", G.order.map(k => [k, G.imgs[k].label]), 944, 72, 13) + `<g class="h-p"></g>`, []);
      let st = {mv: -1, t: 1};
      const paint = () => { root.querySelector(".h-p").innerHTML = fig(st.mv, st.t); };
      const api = K.player({root, step: 1, code: [[9, 10, 13, 16, 17], [16, 17, 18, 19], [16, 17, 18, 19], [16, 17, 18, 19], [12, 13]], dur: [2800, 2800, 2800, 2800, 6600],
        rest: "Grad-CAM works at any layer: lower layers give finer maps that follow edges and texture.",
        say: ["Layer4: 7 × 7 cells, the coarsest map and the one most about the object.",
              "Layer3: 14 × 14. The gradient now passes back through layer4's convolutions, so it varies within each map.",
              "Layer2: 28 × 28, finer and noisier.",
              "Layer1: 56 × 56. The map follows edges and texture more than the object.",
              "Another class: the same layers, weighted differently."],
        onReset: () => { ciUser = false; },
        paint(a) { const mv = a.rest ? -1 : a.ph, t = mv < 0 ? 1 : a.p(mv);
          if (mv === 4 && !ciUser) ci = Math.min(2, Math.floor(t * 3));
          if (mv >= 0 && mv < 4 && !ciUser) ci = 0;
          st = {mv, t}; paint(); }});
      const mI = wireChips(root, "gli", v => { key = v; ci = 0; ciUser = false; paint(); }); mI(key);
      root.addEventListener("click", ev => { const r = ev.target.closest && ev.target.closest(".gl-cl"); if (!r) return; ev.stopPropagation(); ci = +r.dataset.k; ciUser = true; paint(); });
      api.paint();
    })();
    
}
