import {getKits} from "./kit.js";
import GC from "./explainability-images.js";
import {getExplainabilityKit} from "./explainability-kit.js";
import XD from "./explainability-del-data.js";
export function initialize(slide) {
/* CN:XD deletion and insertion on ResNet-18, top class of each image: grey out the most important pixels first (deletion), or
       start from a blurred image and put them back (insertion), and follow the class probability. Five orders: Grad-CAM, Score-CAM,
       Guided Grad-CAM, the plain gradient, random (mean of five); pixel by pixel or by 16 x 16 patches. Data: cxai_data.js (del). */
    (() => {
      const P = getKits(slide).P, X = getExplainabilityKit(slide), D = XD, G = GC;
      if (!P || !X || !D || !G) return;
      const {K, f1, mono, INK, MUTED, seg, head, small, mid, end, shell, host, chips, wireChips, gop} = P;
      const {R, fs, img: im, frame, chart, cl, OR} = X;
      const root = host("cn-delins", "dl1");
      if (!root) return;
      let key = G.order[0], proto = "px", protoUser = false;
      const MS = [["gc", "Grad-CAM", OR, ""], ["sc", "Score-CAM", "#7c3aed", ""], ["ggc", "Guided Grad-CAM", "#0f766e", ""], ["grad", "gradient", "#64748b", ""], ["rand", "random order", "#9ca3af", "5 4"]];
      const TS = 70, TX = i => 64 + i * (TS + 12), RA = 148, RB = 262;

      const fig = (mv, t) => { const g = G.imgs[key], d = D.del[key], M = proto === "px" ? d.m : d.patch, cls = g.cls[0];
        const at = (m, a = 0, b = 1) => mv < 0 || mv > m ? 1 : mv < m ? 0 : seg(t, a, b);
        const pA = at(0, 0, .5), pD = at(0, .3, 1), pDo = at(1, 0, .8), pB = at(2, 0, .5), pI = at(2, .3, 1), pIo = at(2, .3, 1), pT = at(3, 0, .6);
        let o = `<rect x="44" y="110" width="912" height="336" rx="10" fill="none" stroke="#e3e7ef"/>`;
        // the thumbnails: Grad-CAM order, pixel by pixel
        o += small(64, RA - 10, `deletion: grey out the top pixels first (${cls.name})`, 12, pA > 0 ? INK : MUTED) + small(64, RB - 10, "insertion: start blurred, put them back", 12, pB > 0 ? INK : MUTED);
        d.thumbs.forEach((th, i) => { const x = TX(i);
          o += R(x, RA, TS, TS, "#f4f5f8") + R(x, RB, TS, TS, "#f4f5f8");
          if (pA > 0) o += gop(cl(pA * 4 - i, 0, 1), im(th.del, x, RA, TS, TS) + mono(x + TS / 2, RA + TS + 14, `${Math.round(th.f * 100)}%`, 11, MUTED, mid));
          if (pB > 0) o += gop(cl(pB * 4 - i, 0, 1), im(th.ins, x, RB, TS, TS) + mono(x + TS / 2, RB + TS + 14, `${Math.round(th.f * 100)}%`, 11, MUTED, mid));
          o += frame(x, RA, TS, TS) + frame(x, RB, TS, TS); });
        // the two charts
        const C1 = 470, C2 = 724, CY = 152, CW = 216, CH = 104;
        const ser = (which, pAll, pOne) => MS.filter(([k]) => k === "gc" ? pOne > 0 : pAll > 0).map(([k, , c, dash]) => ({v: M[k][which], c, dash, w: k === "gc" ? 2.4 : 1.6, upto: k === "gc" ? pOne : 1}));
        o += small(C1, CY - 10, "deletion: $p^c$ as pixels go", 12, pD > 0 ? INK : MUTED) + small(C2, CY - 10, "insertion: $p^c$ as pixels return", 12, pI > 0 ? INK : MUTED);
        const sd = ser("del", pDo, pD), si = ser("ins", pIo, pI);
        o += (sd.length ? chart(C1, CY, CW, CH, sd, {yv: [0, .5, 1]}) : chart(C1, CY, CW, CH, [{v: [0, 0], c: "none", w: 0}], {yv: [0, .5, 1]}))
          + (si.length ? chart(C2, CY, CW, CH, si, {yv: [0, .5, 1]}) : chart(C2, CY, CW, CH, [{v: [0, 0], c: "none", w: 0}], {yv: [0, .5, 1]}));
        o += small(C1 + CW, CY + CH + 30, "share of pixels removed", 10.5, MUTED, end) + small(C2 + CW, CY + CH + 30, "share of pixels put back", 10.5, MUTED, end);
        // the areas under the curves
        const TY0 = 312, CW1 = 470, CD = 690, CI = 820;
        o += gop(pT, small(CW1, TY0, "order", 11.5, MUTED) + small(CD + 50, TY0, "deletion area ↓", 11.5, MUTED, end) + small(CI + 70, TY0, "insertion area ↑", 11.5, MUTED, end)
          + `<path d="M${CW1} ${TY0 + 7}H944" stroke="#d9deea"/>`);
        const bd = Math.min(...MS.map(([k]) => M[k].adel)), bi = Math.max(...MS.map(([k]) => M[k].ains));
        MS.forEach(([k, name, c, dash], j) => { const y = TY0 + 24 + j * 22, m = M[k];
          o += `<path d="M${CW1} ${y - 4}h18" stroke="${c}" stroke-width="2.4"${dash ? ` stroke-dasharray="${dash}"` : ""}/>` + small(CW1 + 26, y, name, 12, INK, k === "gc" ? "font-weight:700" : "");
          if (pT > 0) o += gop(pT, mono(CD + 50, y, m.adel.toFixed(3), 12, m.adel === bd ? "#15803d" : INK, end + (m.adel === bd ? ";font-weight:700" : ""))
            + mono(CI + 70, y, m.ains.toFixed(3), 12, m.ains === bi ? "#15803d" : INK, end + (m.ains === bi ? ";font-weight:700" : ""))); });
        // the step's words
        const F = formula(mv, M), FY = 380;
        o += R(56, FY - 16, 380, 72, "#fafbfd", ` rx="9" stroke="#e3e7ef"`) + small(68, FY, F[0], 12, MUTED) + small(68, FY + 21, F[1], 13, INK, "font-weight:700") + small(68, FY + 41, F[2], 12, "#3c4558");
        o += small(64, 465, `thumbnails in Grad-CAM's order;  curves ${proto === "px" ? "pixel by pixel, 28 steps of 1,792" : "by 16 × 16 patches, 28 steps of 7"};  removed: the mean colour;  blur: σ = 10 px;  p = ${d.p0} at the start`, 10.5, MUTED);
        return o; };

      const formula = (mv, M) => {
        const rf = M.rand.adel < M.gc.adel;
        if (mv === 0) return ["1. deletion", "grey out the map's top pixels first", "if the map is right, the probability falls fast"];
        if (mv === 1) return ["2. against other orders", rf ? "random order falls faster here" : "Grad-CAM's order falls fastest here", rf ? "scattered grey pixels look like noise to it" : "the map points at what the class needs"];
        if (mv === 2) return ["3. insertion", "start blurred, add the top pixels first", "if the map is right, the probability rises fast"];
        if (mv === 3) return ["4. the areas", "deletion: lower is better", "insertion: higher is better; best in green"];
        if (mv === 4) return ["5. another protocol", "16 × 16 patches instead of pixels", "the numbers move: the test decides too"];
        return ["faithfulness, measured", "deletion and insertion", "they can disagree, and depend on the protocol"]; };

      const imgW = G.order.map(k => G.imgs[k].label.length * 13 * .585 + 26 + 6).reduce((a, b) => a + b, 0);
      shell(root, "dl1", K.card("dl1", 30, 66, 940, 380) + head(54, 98, "Deletion and insertion")
        + chips("dli", G.order.map(k => [k, G.imgs[k].label]), 944, 72, 13) + chips("dlp", [["px", "pixels"], ["patch", "16 × 16 patches"]], 944 - imgW - 14, 72, 13) + `<g class="h-p"></g>`, []);
      let st = {mv: -1, t: 1};
      const paint = () => { root.querySelector(".h-p").innerHTML = fig(st.mv, st.t); };
      let mP = null;
      const api = K.player({root, step: 1, code: [[4, 6, 7, 8, 9, 10], [14, 15], [5, 11], [16], [4, 8]], dur: [4200, 3000, 4200, 2600, 3600],
        rest: "Is the map faithful? Remove what it calls important and watch the score, or add it back to a blurred image.",
        say: ["Deletion: grey out the pixels the map ranks highest, a step at a time, and follow the class probability.",
              "Compare orders. Scattered random pixels can hurt the network as much as the right ones: they look like noise.",
              "Insertion: start from a blurred image and put the top pixels back first.",
              "The area under each curve: low for deletion and high for insertion is good.",
              "Removing 16 × 16 patches instead of single pixels changes the numbers: the protocol matters as much as the map."],
        onReset: () => { protoUser = false; },
        paint(a) { const mv = a.rest ? -1 : a.ph, t = mv < 0 ? 1 : a.p(mv);
          if (!protoUser) { const want = mv === 4 && t > .2 ? "patch" : "px"; if (want !== proto) { proto = want; if (mP) mP(proto); } }
          st = {mv, t}; paint(); }});
      const mI = wireChips(root, "dli", v => { key = v; paint(); }); mI(key);
      mP = wireChips(root, "dlp", v => { proto = v; protoUser = true; paint(); }); mP(proto);
      api.paint();
    })();
    
}
