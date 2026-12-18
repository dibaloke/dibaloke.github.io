import {getKits} from "./kit.js";
import GC from "./explainability-images.js";
import {getExplainabilityKit} from "./explainability-kit.js";
import XD from "./explainability-cam-data.js";
export function initialize(slide) {
/* CN:XC CAM on ResNet-18. The head is GAP then one dense layer, so the class score can be computed in either order:
       pool each map and weigh the averages, or weigh the maps cell by cell and pool the result. The weighted maps, before pooling,
       are the class activation map. Numbers from cxai_data.js (cam) and cgc_data.js (images, classes). */
    (() => {
      const P = getKits(slide).P, X = getExplainabilityKit(slide), D = XD, G = GC;
      if (!P || !X || !D || !G) return;
      const {K, f1, mono, INK, MUTED, seg, head, small, mid, end, shell, host, chips, wireChips, gop} = P;
      const {ramp, VIR, INF, div, R, arrow, grid, fs, filters, img: im, frame, keyRow, cl, BR, BB, OR} = X;
      const root = host("cn-cam", "cm1");
      if (!root) return;
      let key = G.order[0], ci = 0, ciUser = false;
      const TY = 136, BY = 304, RH = 130, X1 = 64, XT = 250, X4 = 716, TS = 46;
      const TX = k => XT + k * (TS + 10) + (k >= 3 ? 14 : 0), TE = TX(4) + TS, TC = TY + 18;

      const fig = (mv, t) => { const g = G.imgs[key], d = D.cam[key][ci], cls = g.cls[ci], at = (m, a = 0, b = 1) => mv < 0 || mv > m ? 1 : mv < m ? 0 : seg(t, a, b);
        const pA = at(0, 0, .4), pGap = at(0, .4, .7), pW = at(0, .7, 1), pM = at(1, .1, .9), pPool = at(2, 0, .8), pH = at(3, 0, .5), pO = at(3, .5, 1);
        const gap = d.A.map(a => a.reduce((s, v) => s + v, 0) / a.length);
        let o = `<rect x="44" y="110" width="912" height="336" rx="10" fill="none" stroke="#e3e7ef"/>`;
        // the image, later with the map over it; under it the upsampled map
        o += small(X1, TY - 8, "input, $224 \\times 224$", 12, MUTED) + im(g.src, X1, TY, RH, RH) + frame(X1, TY, RH, RH);
        if (pO > 0) o += im(d.heat, X1, TY, RH, RH, {f: "cm-infa", o: pO});
        o += small(X1, BY - 8, "$M^c$ upsampled, min to max", 12, pH > 0 ? INK : MUTED) + R(X1, BY, RH, RH, "#f4f5f8") + (pH > 0 ? im(d.heat, X1, BY, RH, RH, {f: "cm-inf", o: pH}) : "") + frame(X1, BY, RH, RH);
        if (pO > 0) o += gop(pO, arrow(X1 + RH / 2, BY - 18, X1 + RH / 2, TY + RH + 4, OR, 1.6) + small(X1 + RH / 2 + 8, TY + RH + 20, "overlay", 10.5, OR, "font-weight:650"));
        o += arrow(X1 + RH + 6, TC + TS / 2, XT - 8, TC + TS / 2) + small((X1 + RH + XT) / 2, TC + TS / 2 - 8, "layer4", 10.5, "#5b6577", mid);
        // five of the 512 maps, with their averages and this class's weights
        o += small(XT, TY - 8, "maps $A^k$ of layer4, 512 of $7 \\times 7$: five shown", 12, MUTED);
        d.sel.forEach((ch, k) => { const x = TX(k);
          o += grid(x, TC, TS, d.A[k], 7, v => ramp(VIR, v / d.Amax), cl(pA * 5 - k, 0, 1)) + mono(x + TS / 2, TC + TS + 15, "#" + ch, 11, MUTED, mid);
          if (pGap > 0) o += gop(cl(pGap * 5 - k, 0, 1), mono(x + TS / 2, TC + TS + 33, gap[k].toFixed(2), 11, INK, mid));
          if (pW > 0) o += gop(cl(pW * 5 - k, 0, 1), mono(x + TS / 2, TC + TS + 51, fs(d.w[k]), 11, d.w[k] >= 0 ? BR : BB, mid + ";font-weight:700")); });
        o += small(TX(3) - 9, TC + TS / 2 + 5, "⋯", 15, MUTED, mid);
        if (pGap > 0) o += gop(pGap, small(XT - 10, TC + TS + 33, "GAP", 11, MUTED, end));
        if (pW > 0) o += gop(pW, small(XT - 10, TC + TS + 51, "$w_k^c$", 12, MUTED, end));
        // the scores
        o += gop(pW, arrow(TE + 8, TC + TS / 2, X4 - 8, TC + TS / 2) + small((TE + X4) / 2, TC + TS / 2 - 8, "$\\textstyle\\sum_k + b$", 11, "#5b6577", mid));
        o += small(X4 - 4, TY - 8, "scores $y$, before the softmax", 12, MUTED);
        g.cls.forEach((k, j) => { const yy = TY + 6 + j * 42, on = j === ci;
          o += `<g class="cm-cl" data-k="${j}" style="cursor:pointer">` + R(X4 - 4, yy - 2, 232, 38, on ? "#fff4e6" : "#ffffff", ` rx="7" stroke="${on ? OR : "#e3e7ef"}" stroke-width="${on ? 1.6 : 1}"`)
            + small(X4 + 6, yy + 15, k.name, 13, INK, on ? "font-weight:700" : "") + small(X4 + 218, yy + 15, `rank ${k.rank}`, 11, MUTED, end)
            + mono(X4 + 6, yy + 31, `y = ${k.logit.toFixed(2)}`, 11, on ? OR : "#5b6577", on ? "font-weight:700" : "") + mono(X4 + 218, yy + 31, `p = ${k.p >= .01 ? k.p.toFixed(3) : fs(k.p)}`, 11, "#5b6577", end) + `</g>`; });
        // the other order: weigh each map cell by cell, add: the class activation map, then pool it
        const MX = 300, MS = 98, MY = BY + 8;
        o += small(MX, BY - 8, "$M^c = \\textstyle\\sum_k w_k^c A^k$, all 512 maps", 12, pM > 0 ? INK : MUTED) + grid(MX, MY, MS, d.CAM, 7, v => div(v / d.Cmax), pM);
        if (pM > 0) o += gop(pM, mono(MX + MS / 2, MY + MS + 15, "7 × 7", 11, MUTED, mid));
        if (pH > 0) o += gop(pH, arrow(MX - 8, MY + MS / 2, X1 + RH + 6, MY + MS / 2, "#9aa3b5") + small((MX + X1 + RH) / 2, MY + MS / 2 - 8, "bilinear", 10.5, "#5b6577", mid));
        if (pPool > 0) { const x0 = MX + MS + 26, y0 = MY + 8;
          o += gop(pPool, arrow(MX + MS + 6, MY + MS / 2, x0 - 4, MY + MS / 2, "#9aa3b5")
            + small(x0, y0 + 10, "pool it, add the bias:", 12, "#3c4558")
            + mono(x0, y0 + 34, `GAP(M) = ${d.mean.toFixed(3)}`, 12, INK) + mono(x0, y0 + 54, `+ b     = ${(d.b < 0 ? "" : " ") + d.b.toFixed(3)}`, 12, INK)
            + `<path d="M${x0} ${y0 + 62}h170" stroke="#9aa3b5"/>` + mono(x0, y0 + 80, `= ${d.y.toFixed(3)}`, 12, OR, "font-weight:700") + small(x0 + 92, y0 + 80, `= $y^c$, the same score`, 12, OR, "font-weight:650")); }
        // the step's formula
        const FX = X4 - 4, FY = BY - 6, F = formula(mv, d, cls);
        o += R(FX, FY, 232, 136, "#fafbfd", ` rx="9" stroke="#e3e7ef"`) + small(FX + 12, FY + 22, F[0], 12, MUTED) + small(FX + 12, FY + 56, F[1], 14, INK, "font-weight:700")
          + small(FX + 12, FY + 94, F[2], 12, "#3c4558") + small(FX + 12, FY + 114, F[3], 12, "#3c4558");
        o += keyRow(64, 465, [0, .25, .5, .75, 1].map(v => ramp(VIR, v)), "maps $A^k$: 0 to the largest") + keyRow(330, 465, [-1, -.5, 0, .5, 1].map(div), "$M^c$: negative, 0, positive")
          + keyRow(600, 465, [0, .25, .5, .75, 1].map(v => ramp(INF, v)), "upsampled: its minimum to its maximum");
        return o; };

      const formula = (mv, d, cls) => {
        if (mv === 0) return ["1. the head as built", "$y^c = b + \\sum_k w_k^c\\,\\mathrm{GAP}(A^k)$", "average each map, then one dense layer", `${d.npos} of 512 weights are positive`];
        if (mv === 1) return ["2. the other order", "$M^c = \\sum_k w_k^c A^k$", "the dense layer at every cell:", "the class activation map"];
        if (mv === 2) return ["3. the same score", "$y^c = b + \\mathrm{GAP}(M^c)$", "both orders are linear,", "so they agree exactly"];
        if (mv === 3) return ["4. back to image size", "bilinear: $7 \\times 7 \\to 224 \\times 224$", "scaled from its minimum", "to its maximum, then overlaid"];
        if (mv === 4) return ["5. and Grad-CAM?", "$\\alpha_k^c = w_k^c / 49$", "here: Grad-CAM is ReLU of $M^c$,", "divided by 49"];
        if (mv === 5) return ["6. another class", "same $A^k$, new $w_k^c$", `${cls.name}, rank ${cls.rank}`, "click a class, or an image"];
        return ["CAM", "$M^c = \\sum_k w_k^c A^k$", `${cls.name}: GAP(M) + b = ${d.y.toFixed(2)}`, "click a class, or an image"]; };

      const imgW = G.order.map(k => G.imgs[k].label.length * 13 * .585 + 26 + 6).reduce((a, b) => a + b, 0);
      shell(root, "cm1", K.card("cm1", 30, 66, 940, 380) + `<defs>${filters("cm")}</defs>` + head(54, 98, "CAM: the map inside the head")
        + chips("cmi", G.order.map(k => [k, G.imgs[k].label]), 944, 72, 13) + `<g class="h-p"></g>`, []);
      let st = {mv: -1, t: 1};
      const paint = () => { root.querySelector(".h-p").innerHTML = fig(st.mv, st.t); };
      const api = K.player({root, step: 1, code: [[5, 6, 7, 8], [10], [11], [12, 13, 14], [16], [7, 10]], dur: [4200, 3000, 3000, 3200, 3000, 6600],
        rest: "CAM: weigh the last maps by the dense layer's weights for a class, before pooling them.",
        say: ["The head as built: average each of the 512 maps, then one dense layer gives the score of each class.",
              "Do it the other way round: weigh the maps cell by cell with the class's weights and add them up.",
              "Pool that map and add the bias: exactly the same score. The map shows where the score comes from.",
              "Upsample it to 224 × 224 and lay it over the image: the class activation map.",
              "With this head, Grad-CAM's weight for a map is the class weight over 49: at layer4 Grad-CAM is CAM after a ReLU.",
              "Another class weighs the same maps differently."],
        onReset: () => { ciUser = false; },
        paint(a) { const mv = a.rest ? -1 : a.ph, t = mv < 0 ? 1 : a.p(mv);
          if (mv === 5 && !ciUser) ci = Math.min(2, Math.floor(t * 3));
          if (mv >= 0 && mv < 5 && !ciUser) ci = 0;
          st = {mv, t}; paint(); }});
      const mI = wireChips(root, "cmi", v => { key = v; ci = 0; ciUser = false; paint(); }); mI(key);
      root.addEventListener("click", ev => { const r = ev.target.closest && ev.target.closest(".cm-cl"); if (!r) return; ev.stopPropagation(); ci = +r.dataset.k; ciUser = true; paint(); });
      api.paint();
    })();
    
}
