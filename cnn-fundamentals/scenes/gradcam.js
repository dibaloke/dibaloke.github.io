import {getKits} from "./kit.js";
import gradcamData from "./gradcam-data.js";
export function initialize(slide) {
/* CN:G Grad-CAM on a real ResNet-18 (timm resnet18.a1_in1k), numbers from cgc_data.js. Top row, left to right, the forward pass:
       the image, the backbone, six of the target layer's maps A^k, the class scores. Bottom row, right to left, the backward pass:
       the gradients of one score with respect to those maps, their averages alpha_k, the weighted sum over all maps and its ReLU,
       and the result upsampled to 224 x 224 and laid over the image. Chips pick the image and the target layer; the score rows pick the class. */
    (() => {
      const P = getKits(slide).P, D = gradcamData;
      if (!P || !D) return;
      const {K, ease, f1, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, chips, wireChips, gop} = P;
      const root = host("cn-gradcam", "gc1");
      if (!root) return;
      const cl = (v, a, b) => Math.max(a, Math.min(b, v)), cm = v => v.toLocaleString("en-US");
      const VIR = [[0.267, 0.005, 0.329], [0.283, 0.1, 0.422], [0.277, 0.185, 0.49], [0.254, 0.265, 0.53], [0.222, 0.339, 0.549], [0.191, 0.407, 0.556], [0.164, 0.471, 0.558], [0.139, 0.534, 0.555], [0.121, 0.596, 0.544], [0.135, 0.659, 0.518], [0.208, 0.719, 0.473], [0.328, 0.774, 0.407], [0.478, 0.821, 0.318], [0.647, 0.858, 0.21], [0.825, 0.885, 0.106], [0.993, 0.906, 0.144]], INF = [[0.001, 0.0, 0.014], [0.047, 0.03, 0.15], [0.142, 0.046, 0.309], [0.258, 0.039, 0.406], [0.367, 0.072, 0.432], [0.472, 0.111, 0.428], [0.578, 0.148, 0.404], [0.683, 0.19, 0.361], [0.781, 0.243, 0.3], [0.865, 0.317, 0.226], [0.93, 0.411, 0.145], [0.971, 0.523, 0.058], [0.988, 0.645, 0.04], [0.979, 0.775, 0.176], [0.95, 0.903, 0.38], [0.988, 0.998, 0.645]];
      const ramp = (S, t) => { t = cl(t, 0, 1) * (S.length - 1); const i = Math.min(S.length - 2, Math.floor(t)), u = t - i, a = S[i], b = S[i + 1];
        return "#" + [0, 1, 2].map(j => Math.round(255 * (a[j] + (b[j] - a[j]) * u)).toString(16).padStart(2, "0")).join(""); };
      const BLU = "#2563eb", RED = "#dc2626", BR = "#b91c1c", BB = "#1d4ed8";
      const div = t => t >= 0 ? mix("#ffffff", RED, cl(t, 0, 1) * .92) : mix("#ffffff", BLU, cl(-t, 0, 1) * .92);   // blue < 0 < red
      const SUP = {"-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹"};
      const fs = v => { const a = Math.abs(v); if (!a) return "0"; if (a >= .01) return v.toFixed(3); if (a >= .001) return v.toFixed(4); const e = Math.floor(Math.log10(a)), m = v / 10 ** e;
        return `${m.toFixed(1)}e${e}`; };
      const R = (x, y, w, h, fill, extra = "") => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, w))}" height="${f1(Math.max(0, h))}" fill="${fill}"${extra}/>`;
      const arrow = (x1, y1, x2, y2, c = "#9aa3b5", w = 1.4, dash = "") => { const a = Math.atan2(y2 - y1, x2 - x1), hx = x2 - 7 * Math.cos(a), hy = y2 - 7 * Math.sin(a);
        return `<path d="M${f1(x1)} ${f1(y1)}L${f1(hx)} ${f1(hy)}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ""}/><path d="M${f1(x2)} ${f1(y2)}L${f1(hx - 3.6 * Math.sin(a))} ${f1(hy + 3.6 * Math.cos(a))}L${f1(hx + 3.6 * Math.sin(a))} ${f1(hy - 3.6 * Math.cos(a))}Z" fill="${c}"/>`; };
      /* a map as cells: vals row by row, colour from the value */
      const grid = (x, y, s, vals, hw, col, frac = 1, stroke = "#4b5a70") => { const c = s / hw, n = Math.round(frac * hw * hw); let o = R(x, y, s, s, "#f4f5f8");
        for (let j = 0; j < n; j++) o += R(x + (j % hw) * c, y + Math.floor(j / hw) * c, c + .3, c + .3, col(vals[j]));
        return o + R(x, y, s, s, "none", ` stroke="${stroke}" stroke-width=".9"`); };

      /* ---- state: image, target layer, class; the step and its progress ---- */
      let img = D.order[0], lay = "l4", ci = 0, ciUser = false;
      const MV = 7, DUR = [3600, 2000, 3600, 3000, 4200, 3600, 7200];
      const LAYS = {l4: {name: "layer4", C: 512, hw: 7, blk: 4, capA: "the maps $A^k$ of layer4: 512 of $7 \\times 7$, five shown", up: "bilinear: $7 \\times 7 \\to 224 \\times 224$", head: ["GAP,", "fc"]},
                    l3: {name: "layer3", C: 256, hw: 14, blk: 3, capA: "the maps $A^k$ of layer3: 256 of $14 \\times 14$, five shown", up: "bilinear: $14 \\times 14 \\to 224 \\times 224$", head: ["layer4,", "GAP, fc"]}};

      /* ---- layout ---- */
      const TY = 136, BY = 304, RH = 130;                         // top and bottom rows: content from TY and BY, RH tall
      const X1 = 64, X2 = 236, X3 = 384, X4 = 716, TS = 46;        // columns; tile size
      const SH = [0, 1, 2, 4, 5];                                  // the maps shown: three for the class, two against it
      const TX = k => X3 + k * (TS + 6) + (k >= 3 ? 14 : 0), TE = X3 + 4 * (TS + 6) + 14 + TS;   // three, a gap, two; the right end
      const TC = TY + RH / 2 - TS / 2 - 8, GC = BY + 16;          // tile rows, top and bottom

      const fig = (mv, t) => { const d = D.imgs[img], Ly = LAYS[lay], c = d.L[lay].cls[ci], cls = d.cls[ci], hw = Ly.hw, at = (m, a = 0, b = 1) => mv > m ? 1 : mv < m ? 0 : seg(t, a, b);
        const pIn = mv < 0 ? 1 : at(0, 0, .15), pBk = mv < 0 ? 1 : at(0, .1, .45), pA = mv < 0 ? 1 : at(0, .45, .72), pSc = mv < 0 ? 1 : at(0, .72, 1);
        const pPick = mv < 0 ? 1 : at(1, 0, .6), pBack = mv < 0 ? 1 : at(2, 0, .35), pG = mv < 0 ? 1 : at(2, .35, 1), pAl = mv < 0 ? 1 : at(3, 0, .7);
        const pS = mv < 0 ? 1 : at(4, 0, .55), pL = mv < 0 ? 1 : at(4, .6, 1), pH = mv < 0 ? 1 : at(5, 0, .45), pO = mv < 0 ? 1 : at(5, .5, 1);
        let o = `<rect x="44" y="110" width="912" height="336" rx="10" fill="none" stroke="#e3e7ef"/>`;
        // C1: the image, then the overlay; under it the upsampled map
        o += small(X1, TY - 8, "input, $224 \\times 224$", 12, MUTED) + gop(pIn, `<image href="${d.src}" x="${X1}" y="${TY}" width="${RH}" height="${RH}" preserveAspectRatio="none"/>`
          + R(X1, TY, RH, RH, "none", ` stroke="#4b5a70" stroke-width=".9"`));
        if (pO > 0) o += `<image href="${c.heat}" x="${X1}" y="${TY}" width="${RH}" height="${RH}" preserveAspectRatio="none" filter="url(#gc-infa)" opacity="${f1(pO)}"/>`;
        o += small(X1, BY - 8, "$L^c$ upsampled, $224 \\times 224$", 12, pH > 0 ? INK : MUTED) + R(X1, BY, RH, RH, "#f4f5f8")
          + (pH > 0 ? `<g opacity="${f1(pH)}"><image href="${c.heat}" x="${X1}" y="${BY}" width="${RH}" height="${RH}" preserveAspectRatio="none" filter="url(#gc-inf)"/></g>` : "")
          + R(X1, BY, RH, RH, "none", ` stroke="#4b5a70" stroke-width=".9"`);
        if (pO > 0) o += gop(pO, arrow(X1 + RH / 2, BY - 18, X1 + RH / 2, TY + RH + 4, "#c2410c", 1.6) + small(X1 + RH / 2 + 8, TY + RH + 20, "overlay", 10.5, "#c2410c", "font-weight:650"));
        // C2 top: the backbone, the target block marked
        const BH = [104, 82, 62, 44, 28], BW = [12, 12, 16, 20, 24]; let bx = X2;
        o += small(X2, TY - 8, "ResNet-18, ImageNet", 12, MUTED) + arrow(X1 + RH + 6, TY + RH / 2, X2 - 6, TY + RH / 2);
        const bxs = [];
        BH.forEach((h, k) => { const on = pBk > k / 5, tgt = k === Ly.blk; bxs.push([bx, h]);
          o += R(bx, TY + RH / 2 - h / 2, BW[k], h, on ? (tgt ? "#93b4e6" : "#c9daf4") : "#eef1f6", ` rx="2" stroke="${tgt ? "#1e3a8a" : on ? "#8aa0c2" : "#d5dbe6"}" stroke-width="${tgt ? 1.6 : .9}"`);
          if (k < 4) o += `<path d="M${f1(bx + BW[k] + 1)} ${TY + RH / 2}h6" stroke="#9aa3b5" stroke-width="1.2"/>`;
          bx += BW[k] + 8; });
        const [tx0, th] = bxs[Ly.blk];
        o += small(tx0 + BW[Ly.blk] / 2, TY + RH / 2 + th / 2 + 15, Ly.name, 10.5, "#1e3a8a", mid + ";font-weight:700") + small(X2, TY + RH + 2, "conv1, layer1 … layer4", 10, MUTED);
        // the arrow into the maps: from the right of layer4, or over layer4 from the top of layer3
        if (lay === "l4") o += arrow(bx - 2, TY + RH / 2, X3 - 8, TY + RH / 2 - 8 + 0);
        else o += `<path d="M${f1(tx0 + BW[3] / 2)} ${f1(TY + RH / 2 - th / 2 - 2)}V${TY + 6}H${X3 - 16}V${TC + TS / 2}H${X3 - 12}" fill="none" stroke="#1e3a8a" stroke-width="1.4"/>`
          + arrow(X3 - 13, TC + TS / 2, X3 - 5, TC + TS / 2, "#1e3a8a");
        // C3 top: six maps A^k (viridis, 0 to the largest of the six)
        o += small(X3, TY - 8, Ly.capA, 12, MUTED);
        SH.forEach((j, k) => { const fr = cl(pA * 5 - k, 0, 1);
          o += grid(TX(k), TC, TS, c.A[j], hw, v => ramp(VIR, v / c.Amax), fr) + mono(TX(k) + TS / 2, TC + TS + 15, "#" + c.sel[j], 11, MUTED, mid); });
        o += small(TX(3) - 7, TC + TS / 2 + 5, "⋯", 15, MUTED, mid);
        // to the scores
        o += gop(pSc, arrow(TE + 6, TC + TS / 2, X4 - 8, TC + TS / 2) + small((TE + X4) / 2 - 1, TC + TS / 2 - 22, Ly.head[0], 10.5, "#5b6577", mid) + small((TE + X4) / 2 - 1, TC + TS / 2 - 8, Ly.head[1], 10.5, "#5b6577", mid));
        // C4 top: the three classes, before the softmax; the chosen one is y^c
        o += small(X4 - 4, TY - 8, "scores $y$, before the softmax", 12, MUTED);
        d.cls.forEach((k, j) => { const yy = TY + 6 + j * 42, on = j === ci, hi = on && pPick > 0, sh = pSc;
          o += `<g class="gc-cl" data-k="${j}" style="cursor:pointer" opacity="${f1(sh > 0 ? 1 : .35)}">` + R(X4 - 4, yy - 2, 232, 38, hi ? "#fff4e6" : "#ffffff", ` rx="7" stroke="${hi ? "#c2410c" : "#e3e7ef"}" stroke-width="${hi ? 1.6 : 1}"`)
            + small(X4 + 6, yy + 15, k.name, 13, INK, on ? "font-weight:700" : "") + small(X4 + 218, yy + 15, `rank ${k.rank}`, 11, MUTED, end)
            + mono(X4 + 6, yy + 31, `y = ${k.logit.toFixed(2)}`, 11, on ? "#c2410c" : "#5b6577", on ? "font-weight:700" : "") + mono(X4 + 218, yy + 31, `p = ${k.p >= .01 ? k.p.toFixed(3) : fs(k.p)}`, 11, "#5b6577", end) + `</g>`; });
        // the backward pass: from the chosen score down to the gradients
        if (pBack > 0) { const y0 = TY + 6 + ci * 42 + 18, xe = TE, ye = GC + TS / 2, len = pBack;
          const pth = `M${X4 - 4} ${y0}C${X4 - 40} ${y0} ${xe + 30} ${ye} ${xe + 4} ${ye}`;
          o += `<path d="${pth}" fill="none" stroke="#c2410c" stroke-width="1.6" stroke-dasharray="5 4" pathLength="1" stroke-dashoffset="0" opacity="${f1(len)}"/>`
            + gop(len, arrow(xe + 12, ye, xe + 2, ye, "#c2410c", 1.6) + small((TE + X4) / 2 - 2, ye + 28, "backward", 11, "#c2410c", mid + ";font-weight:650")); }
        // C3 bottom: the gradients (blue < 0 < red, symmetric about 0), then their averages alpha_k
        o += small(X3, BY - 8, "gradients $\\partial y^c / \\partial A^k_{ij}$, then their mean $\\alpha_k^c$", 12, pG > 0 ? INK : MUTED);
        SH.forEach((j, k) => { const fr = cl(pG * 5 - k, 0, 1), al = c.al[j];
          o += grid(TX(k), GC, TS, c.G[j], hw, v => div(v / c.Gmax), fr);
          if (pAl > k / 5) o += gop(cl(pAl * 5 - k, 0, 1), mono(TX(k) + TS / 2, GC + TS + 16, fs(al), 10.5, al >= 0 ? BR : BB, mid + ";font-weight:700")); });
        if (pAl > 0) o += gop(pAl, small((TX(0) + TX(2) + TS) / 2, GC + TS + 36, "these count for the class", 11, BR, mid)
          + small((TX(3) + TX(4) + TS) / 2, GC + TS + 36, "against it", 11, BB, mid));
        o += small(TX(3) - 7, GC + TS / 2 + 5, "⋯", 15, MUTED, mid);
        // C2 bottom: the weighted sum over all maps (blue < 0 < red), then its ReLU (inferno, 0 to its maximum)
        const MS = 56, sx = X2, lx = X2 + MS + 14, my = BY + 14;
        o += small(sx, BY - 8, "$\\textstyle\\sum_k \\alpha_k^c A^k$", 12, pS > 0 ? INK : MUTED) + small(lx, BY - 8, "ReLU", 12, pL > 0 ? INK : MUTED);
        o += grid(sx, my, MS, c.S, hw, v => div(v / c.Smax), pS) + grid(lx, my, MS, c.L, hw, v => ramp(INF, v / c.Lmax), pL);
        if (pS > 0) o += gop(pS, arrow(X3 - 6, GC + TS / 2, X3 - 6 - 14, GC + TS / 2, "#9aa3b5") + small(sx, my + MS + 17, `all ${Ly.C} maps`, 11, MUTED));
        if (pL > 0) o += gop(pL, small(lx, my + MS + 17, `${hw} × ${hw}`, 11, MUTED) + arrow(lx - 12, my + MS / 2, lx - 3, my + MS / 2, "#9aa3b5"));
        if (pH > 0) o += gop(pH, arrow(sx - 6, my + MS / 2, X1 + RH + 6, my + MS / 2, "#9aa3b5"));
        // C4 bottom: the step's formula
        const FX = X4 - 4, FY = BY - 6;
        o += R(FX, FY, 232, 136, "#fafbfd", ` rx="9" stroke="#e3e7ef"`);
        const F = formula(mv, c, cls, Ly, d);
        o += small(FX + 12, FY + 22, F[0], 12, MUTED) + small(FX + 12, FY + 56, F[1], 14, INK, "font-weight:700") + small(FX + 12, FY + 94, F[2], 12, "#3c4558") + small(FX + 12, FY + 114, F[3], 12, "#3c4558");
        // colour keys
        const key = (x, cols, lab) => cols.map((cc, j) => R(x + j * 9, 456, 9, 10, cc)).join("") + small(x + cols.length * 9 + 6, 465, lab, 10.5, MUTED);
        o += key(64, [0, .25, .5, .75, 1].map(v => ramp(VIR, v)), "maps $A^k$: 0 to the largest")
          + key(330, [-1, -.5, 0, .5, 1].map(div), "gradients and sum: negative, 0, positive")
          + key(640, [0, .25, .5, .75, 1].map(v => ramp(INF, v)), "$L^c$: 0 to its maximum");
        return o; };

      const formula = (mv, c, cls, Ly, d) => {
        const Z = Ly.hw * Ly.hw;
        if (mv === 0) return ["1. the forward pass", "$y = W\\,\\mathrm{GAP}(A) + b$", `top class: ${d.cls.slice().sort((a, b) => a.rank - b.rank)[0].name}`, "Grad-CAM needs no change to the network"];
        if (mv === 1) return ["2. one class score", "$y^c$, before the softmax", `${cls.name}: y = ${cls.logit.toFixed(2)}`, `rank ${cls.rank} of 1,000; any class will do`];
        if (mv === 2) return ["3. back to the maps", "$\\partial y^c / \\partial A^k_{ij}$", Ly.hw === 7 ? "at layer4: one value per map," : "back through layer4's convolutions:", Ly.hw === 7 ? "the class weight over 49" : "it changes from cell to cell"];
        if (mv === 3) return ["4. one weight per map", "$\\alpha_k^c = \\frac{1}{Z} \\sum_{i,j} \\partial y^c / \\partial A^k_{ij}$", `Z = ${Z} cells; ${c.npos} of ${cm(Ly.C)} are positive`, Ly.hw === 7 ? "here α equals CAM's weight over 49" : "a map that raises the score: α > 0"];
        if (mv === 4) return ["5. weigh, add, keep the positive", "$L^c = \\mathrm{ReLU}\\big(\\sum_k \\alpha_k^c A^k\\big)$", `all ${cm(Ly.C)} maps, not only these five`, "ReLU drops evidence against the class"];
        if (mv === 5) return ["6. back to image size", Ly.up, "scaled to its own maximum,", "then laid over the image"];
        if (mv === 6) return ["7. another class", "same $A^k$, new $\\alpha_k^c$", `${cls.name}, rank ${cls.rank}`, "click a class, or layer3 above"];
        return ["Grad-CAM", "$L^c = \\mathrm{ReLU}\\big(\\sum_k \\alpha_k^c A^k\\big)$", `${cls.name}, ${Ly.name}`, "click a class, an image or a layer"]; };

      const imgW = D.order.map(k => D.imgs[k].label.length * 13 * .585 + 26 + 6).reduce((a, b) => a + b, 0);
      shell(root, "gc1", K.card("gc1", 30, 66, 940, 380) + `<defs>`
        + `<filter id="gc-inf" color-interpolation-filters="sRGB"><feComponentTransfer>${[0, 1, 2].map(j => `<feFunc${"RGB"[j]} type="table" tableValues="${INF.map(c => c[j]).join(" ")}"/>`).join("")}</feComponentTransfer></filter>`
        + `<filter id="gc-infa" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  .82 0 0 0 0"/><feComponentTransfer>${[0, 1, 2].map(j => `<feFunc${"RGB"[j]} type="table" tableValues="${INF.map(c => c[j]).join(" ")}"/>`).join("")}</feComponentTransfer></filter>`
        + `</defs>` + head(54, 98, "Grad-CAM on ResNet-18")
        + chips("gim", D.order.map(k => [k, D.imgs[k].label]), 944, 72, 13) + chips("gly", [["l4", "layer4, 7 × 7"], ["l3", "layer3, 14 × 14"]], 944 - imgW - 14, 72, 13)
        + `<g class="h-p"></g>`, []);
      let state = {mv: -1, t: 1};
      const paint = () => { root.querySelector(".h-p").innerHTML = fig(state.mv, state.t); };
      const api = K.player({root, step: 1, code: [[2, 4, 5, 7, 10], [11], [6, 12, 13], [14], [15], [16, 17, 18], [7, 11]],
        dur: DUR,
        rest: "Grad-CAM: weigh the last maps by the gradient of one class score, add them up, keep the positive part.",
        say: ["The forward pass: ResNet-18 turns the image into maps, and the maps into 1,000 class scores.",
              "Pick one class and take its score y^c, before the softmax.",
              "Backpropagate that score to the maps of the target layer: one gradient for every cell of every map.",
              "Average each gradient map: one weight α per map, positive if the map raises the score.",
              "Weigh every map by its α, add them all up, and keep the positive part with a ReLU.",
              "Upsample the coarse map to 224 × 224 and lay it over the image: where the evidence for the class is.",
              "Another class, another map: the same features, weighted differently. Try layer3 for a finer map."],
        onReset: () => { ciUser = false; },
        paint(a) { const mv = a.rest ? -1 : a.ph, t = mv < 0 ? 1 : a.p(mv);
          if (mv === 6 && !ciUser) ci = Math.min(2, Math.floor(t * 3));
          if (mv >= 0 && mv < 6 && !ciUser) ci = 0;
          state = {mv, t}; paint(); }});
      const mI = wireChips(root, "gim", v => { img = v; ci = 0; ciUser = false; paint(); }); mI(img);
      const mL = wireChips(root, "gly", v => { lay = v; paint(); }); mL(lay);
      root.addEventListener("click", ev => { const r = ev.target.closest && ev.target.closest(".gc-cl"); if (!r) return; ev.stopPropagation();
        ci = +r.dataset.k; ciUser = true; paint(); });
      api.paint();
    })();
    
}
