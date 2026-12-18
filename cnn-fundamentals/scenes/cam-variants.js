import {getKits} from "./kit.js";
import GC from "./explainability-images.js";
import {getExplainabilityKit} from "./explainability-kit.js";
import XD from "./explainability-var-data.js";
export function initialize(slide) {
/* CN:XV Grad-CAM, Grad-CAM++ and Score-CAM at layer4 of ResNet-18, side by side: each method's weight for a map, the 7 x 7 result
       and the result over the image; Score-CAM's three most heavily weighted masked inputs. Data: cxai_data.js (var). */
    (() => {
      const P = getKits(slide).P, X = getExplainabilityKit(slide), D = XD, G = GC;
      if (!P || !X || !D || !G) return;
      const {K, mono, INK, MUTED, seg, head, small, mid, end, shell, host, chips, wireChips, gop} = P;
      const {ramp, INF, R, grid, fs, filters, img: im, frame, keyRow, OR} = X;
      const root = host("cn-camvar", "vr1");
      if (!root) return;
      let key = G.order[0], ci = 0, ciUser = false;
      const TY = 136, BY = 300, RH = 130, X4 = 716, CX = i => 64 + i * 166, MS = 66, MY = TY + 40;
      const M = [["gc", "Grad-CAM", "$\\alpha_k = \\tfrac{1}{Z}\\textstyle\\sum_{ij} g^k_{ij}$"], ["pp", "Grad-CAM++", "$\\alpha_k = \\textstyle\\sum_{ij} a^k_{ij}\\,\\mathrm{ReLU}(g^k_{ij})$"],
                 ["sc", "Score-CAM", "$\\alpha_k = p^c(x \\odot \\tilde{A}^k)$"]];

      const fig = (mv, t) => { const g = G.imgs[key], V = D.var[key], d = V.cls[ci], cls = g.cls[ci];
        const at = (m, a = 0, b = 1) => mv < 0 || mv > m ? 1 : mv < m ? 0 : seg(t, a, b), pc = [at(0, .1, .8), at(1, .2, .9), at(2, .35, 1)], pk = at(2, 0, .5), pr = at(3, 0, .6);
        let o = `<rect x="44" y="110" width="912" height="336" rx="10" fill="none" stroke="#e3e7ef"/>`;
        M.forEach(([k, name, fml], i) => { const x = CX(i), p = pc[i], vals = d.m[k], mx = Math.max(...vals) || 1;
          o += small(x, TY - 8, name, 13, p > 0 ? INK : MUTED, "font-weight:700") + small(x, TY + 14, fml, 12.5, p > 0 ? "#3c4558" : MUTED);
          o += grid(x, MY, MS, vals, 7, v => ramp(INF, v / mx), p) + R(x, BY, RH, RH, "#f4f5f8");
          if (p > 0) o += gop(p, im(g.src, x, BY, RH, RH) + im(d.heat[k], x, BY, RH, RH, {f: "vr-infa"})
            + mono(x + MS + 10, MY + 20, `${d.npos[k]} of 512`, 11, "#3c4558") + small(x + MS + 10, MY + 36, "weights > 0", 11, MUTED));
          if (pr > 0 && k !== "gc") o += gop(pr, mono(x, MY + MS + 18, `r with Grad-CAM ${d.corr[k].toFixed(2)}`, 11, OR, "font-weight:650"));
          if (pr > 0) o += gop(pr, mono(x, MY + MS + 36, `classes alike ${V.sim[k].toFixed(2)}`, 11, "#3c4558"));
          o += frame(x, BY, RH, RH); });
        // Score-CAM: the inputs masked by the maps it weighs most
        const SX = 560, SS = 54;
        o += small(SX, TY - 8, "top 3 masks", 12, pk > 0 ? INK : MUTED);
        d.sctop.forEach((s, j) => { const y = MY - 10 + j * (SS + 26);
          o += R(SX, y, SS, SS, "#f4f5f8") + (pk > 0 ? gop(cl3(pk * 3 - j), im(s.img, SX, y, SS, SS) + mono(SX + SS + 8, y + 22, "#" + s.k, 11, MUTED) + mono(SX + SS + 8, y + 40, `p = ${s.p >= .01 ? s.p.toFixed(2) : fs(s.p)}`, 11, OR, "font-weight:700")) : "") + frame(SX, y, SS, SS); });
        // the class rows
        o += small(X4 - 4, TY - 8, "the class, by its score", 12, MUTED);
        g.cls.forEach((k, j) => { const yy = TY + 6 + j * 42, on = j === ci;
          o += `<g class="vr-cl" data-k="${j}" style="cursor:pointer">` + R(X4 - 4, yy - 2, 232, 38, on ? "#fff4e6" : "#ffffff", ` rx="7" stroke="${on ? OR : "#e3e7ef"}" stroke-width="${on ? 1.6 : 1}"`)
            + small(X4 + 6, yy + 15, k.name, 13, INK, on ? "font-weight:700" : "") + small(X4 + 218, yy + 15, `rank ${k.rank}`, 11, MUTED, end)
            + mono(X4 + 6, yy + 31, `y = ${k.logit.toFixed(2)}`, 11, on ? OR : "#5b6577", on ? "font-weight:700" : "") + mono(X4 + 218, yy + 31, `p = ${k.p >= .01 ? k.p.toFixed(3) : fs(k.p)}`, 11, "#5b6577", end) + `</g>`; });
        const FX = X4 - 4, FY = BY - 2, F = formula(mv, V, cls);
        o += R(FX, FY, 232, 136, "#fafbfd", ` rx="9" stroke="#e3e7ef"`) + small(FX + 12, FY + 22, F[0], 12, MUTED) + small(FX + 12, FY + 56, F[1], 14, INK, "font-weight:700")
          + small(FX + 12, FY + 94, F[2], 12, "#3c4558") + small(FX + 12, FY + 114, F[3], 12, "#3c4558");
        o += keyRow(64, 465, [0, .25, .5, .75, 1].map(v => ramp(INF, v)), "each map: 0 to its own maximum;  $g^k_{ij} = \\partial y^c / \\partial A^k_{ij}$;  r: correlation of the upsampled maps");
        return o; };
      const cl3 = v => Math.max(0, Math.min(1, v));

      const formula = (mv, V, cls) => {
        if (mv === 0) return ["1. Grad-CAM", "the mean gradient", "one backward pass;", "weights of either sign"];
        if (mv === 1) return ["2. Grad-CAM++", "$a^k_{ij} = \\frac{g^2}{2g^2 + \\sum_{ab} A^k_{ab}\\, g^3}$", "only positive gradients count;", "no map is subtracted"];
        if (mv === 2) return ["3. Score-CAM", "no gradients at all", "mask the image with each map:", "512 forward passes"];
        if (mv === 3) return ["4. compare", `alike: ${V.sim.gc.toFixed(2)}, ${V.sim.pp.toFixed(2)}, ${V.sim.sc.toFixed(2)}`, "smoother maps, but here the", "classes' maps look more alike"];
        if (mv === 4) return ["5. another class", "same maps $A^k$", `${cls.name}, rank ${cls.rank}`, "click a class, or an image"];
        return ["three ways to weigh the maps", "$L^c = \\mathrm{ReLU}\\big(\\sum_k \\alpha_k A^k\\big)$", `${cls.name}`, "click a class, or an image"]; };

      shell(root, "vr1", K.card("vr1", 30, 66, 940, 380) + `<defs>${filters("vr")}</defs>` + head(54, 98, "Grad-CAM++ and Score-CAM")
        + chips("vri", G.order.map(k => [k, G.imgs[k].label]), 944, 72, 13) + `<g class="h-p"></g>`, []);
      let st = {mv: -1, t: 1};
      const paint = () => { root.querySelector(".h-p").innerHTML = fig(st.mv, st.t); };
      const api = K.player({root, step: 1, code: [[3, 4], [6, 7, 8, 9, 10], [12, 13, 14, 15, 16, 17], [19], [19]], dur: [2600, 3600, 4200, 3600, 6600],
        rest: "Three ways to weigh the same maps: gradients, positive gradients, or masked forward passes.",
        say: ["Grad-CAM: each map's weight is its mean gradient; weights can be negative.",
              "Grad-CAM++ weighs only the positive gradients, cell by cell, so no map is subtracted.",
              "Score-CAM uses no gradients: it masks the image with each map and takes the class probability; 512 forward passes.",
              "Compared: the other two give smoother maps, but on these images their maps change less from class to class.",
              "Another class."],
        onReset: () => { ciUser = false; },
        paint(a) { const mv = a.rest ? -1 : a.ph, t = mv < 0 ? 1 : a.p(mv);
          if (mv === 4 && !ciUser) ci = Math.min(2, Math.floor(t * 3));
          if (mv >= 0 && mv < 4 && !ciUser) ci = 0;
          st = {mv, t}; paint(); }});
      const mI = wireChips(root, "vri", v => { key = v; ci = 0; ciUser = false; paint(); }); mI(key);
      root.addEventListener("click", ev => { const r = ev.target.closest && ev.target.closest(".vr-cl"); if (!r) return; ev.stopPropagation(); ci = +r.dataset.k; ciUser = true; paint(); });
      api.paint();
    })();
    
}
