import {getKits} from "./kit.js";
import GC from "./explainability-images.js";
import {getExplainabilityKit} from "./explainability-kit.js";
import XD from "./explainability-sanity-data.js";
export function initialize(slide) {
/* CN:XS the model-randomization sanity check (cascading, from the classifier down to conv1) on ResNet-18: Grad-CAM and guided
       backpropagation for the top class after each stage is re-initialized, and the Spearman correlation with the trained network's
       map. Data: cxai_data.js (sanity). */
    (() => {
      const P = getKits(slide).P, X = getExplainabilityKit(slide), D = XD, G = GC;
      if (!P || !X || !D || !G) return;
      const {K, mono, INK, MUTED, seg, head, small, mid, end, shell, host, chips, wireChips, gop} = P;
      const {R, fs, filters, img: im, frame, chart, cl, OR} = X;
      const root = host("cn-sanity", "sn1");
      if (!root) return;
      let key = G.order[0];
      const TS = 58, CX = i => 190 + i * (TS + 11), R1 = 138, R2 = 226, TEAL = "#0f766e";
      const SHORT = ["orig", "fc", "4.1", "4.0", "3.1", "3.0", "2.1", "2.0", "1.1", "1.0", "conv1"];
      const UPTO = [0, 1, 3, 7, 10, 10];
      const r2 = v => v === null || v === undefined || Number.isNaN(v) ? "–" : v.toFixed(2);

      const fig = (mv, t) => { const g = G.imgs[key], S = D.sanity[key], n = S.length;
        const shown = mv < 0 ? n - 1 : mv === 0 ? 0 : UPTO[mv - 1] + Math.ceil(cl(t / .8, 0, 1) * (UPTO[mv] - UPTO[mv - 1])), cur = Math.min(shown, n - 1);
        let o = `<rect x="44" y="110" width="912" height="336" rx="10" fill="none" stroke="#e3e7ef"/>`;
        o += small(64, R1 + TS / 2 - 2, "Grad-CAM", 13, INK, "font-weight:700") + small(64, R1 + TS / 2 + 15, "layer4, top class", 11, MUTED)
          + small(64, R2 + TS / 2 - 2, "guided", 13, INK, "font-weight:700") + small(64, R2 + TS / 2 + 15, "backpropagation", 11, MUTED);
        S.forEach((s, i) => { const x = CX(i), on = i <= shown, hi = i === cur && mv >= 0 && mv < 5;
          o += mono(x + TS / 2, R1 - 9, i === 0 ? "trained" : s.name, 10, hi ? OR : i <= shown ? INK : MUTED, mid + (hi ? ";font-weight:700" : ""));
          o += R(x, R1, TS, TS, "#f4f5f8") + R(x, R2, TS, TS, "#f4f5f8");
          if (on) o += im(g.src, x, R1, TS, TS) + im(s.cam, x, R1, TS, TS, {f: "sn-infa"}) + im(s.gbp, x, R2, TS, TS)
            + mono(x + TS / 2, R1 + TS + 14, r2(s.rc), 10.5, OR, mid + ";font-weight:650") + mono(x + TS / 2, R2 + TS + 14, r2(s.rg), 10.5, TEAL, mid + ";font-weight:650");
          o += frame(x, R1, TS, TS) + frame(x, R2, TS, TS) + (hi ? R(x - 3, R1 - 3, TS + 6, R2 + TS - R1 + 6, "none", ` rx="5" stroke="${OR}" stroke-width="1.6"`) : ""); });
        // the correlation with the trained network, stage by stage
        const CXp = 190, CY = 326, CW = 390, CH = 82, up = shown / (n - 1);
        o += small(CXp, CY - 10, "Spearman $\\rho$ with the trained network's map", 12, MUTED)
          + chart(CXp, CY, CW, CH, [{v: S.map(s => s.rg === null ? 0 : s.rg), c: TEAL, w: 2.2, dot: true, upto: up}, {v: S.map(s => s.rc === null ? 0 : s.rc), c: OR, w: 2.2, dot: true, upto: up}],
            {ymin: -1, ymax: 1, yv: [-1, 0, 1], yd: 0, xl: SHORT, xhi: mv >= 0 && mv < 5 ? cur : -1});
        o += `<path d="M${CXp + CW + 12} ${CY + 18}h16" stroke="${TEAL}" stroke-width="2.2"/>` + small(CXp + CW + 34, CY + 22, "guided backprop", 11.5, TEAL, "font-weight:650")
          + `<path d="M${CXp + CW + 12} ${CY + 40}h16" stroke="${OR}" stroke-width="2.2"/>` + small(CXp + CW + 34, CY + 44, "Grad-CAM", 11.5, OR, "font-weight:650");
        const FX = 712, FY = 306, F = formula(mv, S[cur]);
        o += R(FX, FY, 232, 136, "#fafbfd", ` rx="9" stroke="#e3e7ef"`) + small(FX + 12, FY + 22, F[0], 12, MUTED) + small(FX + 12, FY + 56, F[1], 14, INK, "font-weight:700")
          + small(FX + 12, FY + 94, F[2], 12, "#3c4558") + small(FX + 12, FY + 114, F[3], 12, "#3c4558");
        o += small(64, 465, "from the top down, one more stage each time, re-initialized as at the start of training;  –: the map is all zero", 10.5, MUTED);
        return o; };

      const formula = (mv, s) => {
        if (mv === 0) return ["1. the trained network", "the reference maps", "top: Grad-CAM; bottom: guided", "backprop, for the top class"];
        if (mv === 1) return ["2. random classifier", `ρ ${r2(s.rc)} and ${r2(s.rg)}`, "Grad-CAM changes at once;", "guided backprop barely notices"];
        if (mv === 2) return ["3. and random layer4", `ρ ${r2(s.rc)} and ${r2(s.rg)}`, "guided backprop still draws", "the same edges"];
        if (mv === 3) return ["4. layer3 and layer2", `ρ ${r2(s.rc)} and ${r2(s.rg)}`, "half the network is noise;", "guided backprop holds on"];
        if (mv === 4) return ["5. down to conv1", `ρ ${r2(s.rc)} and ${r2(s.rg)}`, "only now does guided", "backprop lose the picture"];
        return ["the test (Adebayo et al., 2018)", "a map must change", "with the weights it explains:", "Grad-CAM does, guided backprop not"]; };

      shell(root, "sn1", K.card("sn1", 30, 66, 940, 380) + `<defs>${filters("sn")}</defs>` + head(54, 98, "Sanity check: randomize the weights")
        + chips("sni", G.order.map(k => [k, G.imgs[k].label]), 944, 72, 13) + `<g class="h-p"></g>`, []);
      let st = {mv: -1, t: 1};
      const paint = () => { root.querySelector(".h-p").innerHTML = fig(st.mv, st.t); };
      const api = K.player({root, step: 1, code: [[12], [3, 4, 5, 6, 7, 8, 14, 15], [14, 15, 16, 17], [14, 15, 16, 17], [10, 11, 15], [16, 17]], dur: [2400, 3000, 3600, 4800, 4200, 3000],
        rest: "A map that does not change when the network's weights are randomized cannot be explaining them.",
        say: ["The trained network: Grad-CAM and guided backpropagation for the top class.",
              "Re-initialize the dense layer. Grad-CAM's map changes at once; guided backpropagation's barely moves.",
              "Then layer4, one block at a time: guided backpropagation still draws nearly the same edges.",
              "Then layer3 and layer2: half the network is random, and guided backpropagation holds on.",
              "Down to conv1: only now does guided backpropagation lose the picture.",
              "The test passes for Grad-CAM and fails for guided backpropagation, which mostly shows the image's edges."],
        onReset: () => {},
        paint(a) { const mv = a.rest ? -1 : a.ph; st = {mv, t: mv < 0 ? 1 : a.p(mv)}; paint(); }});
      const mI = wireChips(root, "sni", v => { key = v; paint(); }); mI(key);
      api.paint();
    })();
    
}
