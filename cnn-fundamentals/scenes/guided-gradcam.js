import {getKits} from "./kit.js";
import GC from "./explainability-images.js";
import {getExplainabilityKit} from "./explainability-kit.js";
import XD from "./explainability-guided-data.js";
export function initialize(slide) {
/* CN:XG guided backpropagation and Guided Grad-CAM on ResNet-18. A four-cell table shows the ReLU's backward rules
       (backprop, deconvnet, guided); four panels show the plain input gradient, guided backpropagation, Grad-CAM and their product.
       Data: cxai_data.js (guided), images and classes from cgc_data.js. */
    (() => {
      const P = getKits(slide).P, X = getExplainabilityKit(slide), D = XD, G = GC;
      if (!P || !X || !D || !G) return;
      const {K, f1, mono, INK, MUTED, seg, head, small, mid, end, shell, host, chips, wireChips, gop} = P;
      const {ramp, INF, div, R, fs, filters, img: im, frame, OR, BR, BB} = X;
      const root = host("cn-guided", "gd1");
      if (!root) return;
      let key = G.order[0], ci = 0, ciUser = false;
      const TY = 136, BY = 304, RH = 130, X4 = 716, PX = i => 64 + i * 158;
      // a four-cell example of the rules (illustrative numbers)
      const XV = [1.2, -.4, .7, -1.1], GV = [-.5, .8, .3, -.2];
      const RULES = [["forward input $x$", XV], ["gradient arriving $g$", GV], ["backprop: $g$ where $x > 0$", GV.map((g, j) => XV[j] > 0 ? g : 0)],
                     ["deconvnet: $g$ where $g > 0$", GV.map(g => g > 0 ? g : 0)], ["guided: both", GV.map((g, j) => XV[j] > 0 && g > 0 ? g : 0)]];
      const CAP = ["gradient $|\\partial y^c / \\partial x|$", "guided backpropagation", "Grad-CAM, layer4", "Guided Grad-CAM"];

      const fig = (mv, t) => { const g = G.imgs[key], d = D.guided[key].cls[ci], sim = D.guided[key].sim, cls = g.cls[ci];
        const at = (m, a = 0, b = 1) => mv < 0 || mv > m ? 1 : mv < m ? 0 : seg(t, a, b);
        const pan = [at(0, .3, .9), at(1, .3, .9), at(3, 0, .7), at(4, .2, .9)];
        let o = `<rect x="44" y="110" width="912" height="336" rx="10" fill="none" stroke="#e3e7ef"/>`;
        o += small(64, TY - 8, "input, $224 \\times 224$", 12, MUTED) + im(g.src, 64, TY, RH, RH) + frame(64, TY, RH, RH);
        // the rule table
        const TX0 = 232, VX = 482, CW = 50, RY = j => TY + 12 + j * 25, hiRow = mv === 0 ? 2 : (mv >= 1 && mv <= 2) ? 4 : mv < 0 ? 4 : -1;
        o += small(TX0, TY - 8, "the ReLU's backward pass, four cells (example numbers)", 12, MUTED);
        RULES.forEach(([lab, v], j) => { const on = j === hiRow, y = RY(j);
          if (on) o += R(TX0 - 6, y - 4, VX + 4 * CW - TX0 + 4, 24, "#fff4e6", ` rx="6" stroke="${OR}" stroke-width="1.2"`);
          o += small(TX0, y + 13, lab, 12, on ? INK : j < 2 ? "#3c4558" : MUTED, on ? "font-weight:700" : "");
          v.forEach((val, k) => { const x = VX + k * CW;
            o += R(x, y, CW - 6, 17, j === 0 ? "#f4f5f8" : div(val / .8), ` rx="3" stroke="#d5dbe6"`) + mono(x + (CW - 6) / 2, y + 13, val === 0 ? "0" : val.toFixed(1), 11, j === 0 ? INK : "#1d2130", mid); }); });
        // the class rows
        o += small(X4 - 4, TY - 8, "the class, by its score", 12, MUTED);
        g.cls.forEach((k, j) => { const yy = TY + 6 + j * 42, on = j === ci;
          o += `<g class="gd-cl" data-k="${j}" style="cursor:pointer">` + R(X4 - 4, yy - 2, 232, 38, on ? "#fff4e6" : "#ffffff", ` rx="7" stroke="${on ? OR : "#e3e7ef"}" stroke-width="${on ? 1.6 : 1}"`)
            + small(X4 + 6, yy + 15, k.name, 13, INK, on ? "font-weight:700" : "") + small(X4 + 218, yy + 15, `rank ${k.rank}`, 11, MUTED, end)
            + mono(X4 + 6, yy + 31, `y = ${k.logit.toFixed(2)}`, 11, on ? OR : "#5b6577", on ? "font-weight:700" : "") + mono(X4 + 218, yy + 31, `p = ${k.p >= .01 ? k.p.toFixed(3) : fs(k.p)}`, 11, "#5b6577", end) + `</g>`; });
        // the four panels
        const srcs = [d.van, d.gbp, null, d.ggc];
        CAP.forEach((cap, i) => { const x = PX(i), p = pan[i];
          o += small(x, BY - 8, cap, 12, p > 0 ? INK : MUTED) + R(x, BY, RH, RH, "#f4f5f8");
          if (p > 0) o += gop(p, i === 2 ? im(g.src, x, BY, RH, RH) + im(d.cam, x, BY, RH, RH, {f: "gd-infa"}) : im(srcs[i], x, BY, RH, RH));
          o += frame(x, BY, RH, RH); });
        if (pan[3] > 0) o += gop(pan[3], small(PX(2) - 14, BY + RH / 2 + 8, "⊙", 20, INK, mid) + small(PX(3) - 14, BY + RH / 2 + 8, "=", 20, INK, mid)
);
        const FX = X4 - 4, FY = BY - 6, F = formula(mv, sim, cls);
        o += R(FX, FY, 232, 136, "#fafbfd", ` rx="9" stroke="#e3e7ef"`) + small(FX + 12, FY + 22, F[0], 12, MUTED) + small(FX + 12, FY + 56, F[1], 14, INK, "font-weight:700")
          + small(FX + 12, FY + 94, F[2], 12, "#3c4558") + small(FX + 12, FY + 114, F[3], 12, "#3c4558");
        o += small(64, 465, "gradient: black is 0;  guided images: grey is 0, colour where the three channels differ;  r: mean correlation between the three classes' maps", 10.5, MUTED);
        return o; };

      const formula = (mv, sim, cls) => {
        if (mv === 0) return ["1. the plain gradient", "$\\partial y^c / \\partial x$", "back through each ReLU where x > 0:", "noisy, signs mixed"];
        if (mv === 1) return ["2. guided backpropagation", "only where $x > 0$ and $g > 0$", "crisp edges of the whole image", "(Springenberg et al., 2015)"];
        if (mv === 2) return ["3. but for which class?", `classes alike: r = ${sim.gbp.toFixed(2)}`, "nearly the same picture", "for every class"];
        if (mv === 3) return ["4. Grad-CAM", `classes alike: r = ${sim.cam.toFixed(2)}`, "class-specific,", "but only 7 × 7"];
        if (mv === 4) return ["5. Guided Grad-CAM", `classes alike: r = ${sim.ggc.toFixed(2)}`, "guided backprop × Grad-CAM:", "fine detail, for one class"];
        if (mv === 5) return ["6. another class", "the edges stay, the focus moves", `${cls.name}, rank ${cls.rank}`, "click a class, or an image"];
        return ["Guided Grad-CAM", "guided backprop $\\odot$ Grad-CAM", `${cls.name}`, "click a class, or an image"]; };

      shell(root, "gd1", K.card("gd1", 30, 66, 940, 380) + `<defs>${filters("gd")}</defs>` + head(54, 98, "Guided Grad-CAM")
        + chips("gdi", G.order.map(k => [k, G.imgs[k].label]), 944, 72, 13) + `<g class="h-p"></g>`, []);
      let st = {mv: -1, t: 1};
      const paint = () => { root.querySelector(".h-p").innerHTML = fig(st.mv, st.t); };
      const api = K.player({root, step: 1, code: [[6, 9, 10, 12, 14], [7, 8, 15], [15], [16], [17], [15, 16, 17]], dur: [3200, 3600, 4800, 3000, 3600, 6600],
        rest: "Guided Grad-CAM: the fine edges of guided backpropagation, kept only where Grad-CAM says the class is.",
        say: ["The plain gradient of the score with respect to the pixels: noisy, with both signs mixed.",
              "Guided backpropagation passes a gradient through a ReLU only where the input and the gradient are both positive.",
              "It draws crisp edges, but nearly the same picture for every class.",
              "Grad-CAM knows the class, but only on a 7 × 7 grid.",
              "Multiply them: Guided Grad-CAM keeps the fine edges where the class is.",
              "Another class: the edges stay, the focus moves."],
        onReset: () => { ciUser = false; },
        paint(a) { const mv = a.rest ? -1 : a.ph, t = mv < 0 ? 1 : a.p(mv);
          if ((mv === 2 || mv === 5) && !ciUser) ci = Math.min(2, Math.floor(t * 3));
          if (mv >= 0 && mv !== 2 && mv !== 5 && !ciUser) ci = 0;
          st = {mv, t}; paint(); }});
      const mI = wireChips(root, "gdi", v => { key = v; ci = 0; ciUser = false; paint(); }); mI(key);
      root.addEventListener("click", ev => { const r = ev.target.closest && ev.target.closest(".gd-cl"); if (!r) return; ev.stopPropagation(); ci = +r.dataset.k; ciUser = true; paint(); });
      api.paint();
    })();
    
}
