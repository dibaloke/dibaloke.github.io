import { getKits } from "./kit.js";
import D from "./feature-map-data.js";

/* CN:V feature maps of a trained network, on a figure as wide as the slide (viewBox 1800 x 768, like the map).
   fv1: three real images (scikit-image samples) through ResNet-18 with timm's ImageNet weights (resnet18.a1_in1k), computed in NumPy (/home/claude/fm/gen.py).
   Left: the 224 x 224 input, with the receptive field of the position in focus. Middle: every map of one stage (conv1, layer1..layer4), one tile per filter.
   Right: one map large, alone or on the image, its numbers, and for conv1 its filter. Each map is scaled to its own maximum (colour: viridis, 0 to that maximum). */
export function initialize(slide) {
  const { P } = getKits(slide);
  const {K, ease, f1, INK, MUTED, lerp, seg, mix, head, small, mid, end, host, chips, wireChips, slider, wireSlider, gop} = P;
  const root = host("cn-fmap", "fv1");
  if (!root) return;
  const W = 1800, BY = 688, start = "text-anchor:start", G2 = "#1f6f50", RING = "#e8590c";
  /* edges far and near, the accent of the stage in focus; convex hull, points, percentages, a dark tooltip */
  const EF = "#a9b6c8", EN = "#4b5a70", ACC = "#2f5f8f", YAW0 = -52, PIT0 = 12;
  const hull = pts => { const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
    for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (const q of p.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1)); };
  const ptsS = q => q.map(z => f1(z[0]) + "," + f1(z[1])).join(" ");
  const pctS = p => p >= .995 ? (p * 100).toFixed(1) + "%" : p >= .1 ? Math.round(p * 100) + "%" : p >= .001 ? (p * 100).toFixed(1) + "%" : "<0.1%";
  /* a soft shadow without a blur filter: the same outline three times, a little larger and fainter each time */
  const soft = (pts, op) => { const cx = pts.reduce((t, q) => t + q[0], 0) / pts.length, cy = pts.reduce((t, q) => t + q[1], 0) / pts.length;
    return [1.2, 1.1, 1].map((k, i) => `<polygon points="${ptsS(pts.map(q => [cx + (q[0] - cx) * k, cy + (q[1] - cy) * k]))}" fill="#0f172a" opacity="${[op * .3, op * .5, op * .8][i].toFixed(3)}" stroke-linejoin="round"/>`).join(""); };
  const tip = (x, y, t, x0, x1) => { const w = t.length * 7.9 + 26; x = Math.max(x0 + w / 2, Math.min(x1 - w / 2, x));
    return `<g pointer-events="none"><rect x="${f1(x - w / 2)}" y="${f1(y - 23)}" width="${f1(w)}" height="30" rx="10" fill="#132238" opacity=".94"/>` + small(x, y - 3, t, 14, "#ffffff", mid + ";font-weight:650") + `</g>`; };
  /* the stages: maps, size, grid columns, tile and gap in the figure, receptive field and stride in input pixels, kernel of its last conv */
  const ST = [{id: "conv1", C: 64, H: 112, cols: 8, t: 52, g: 4, R: 7, S: 2, ker: "7 × 7 × 3"},
              {id: "layer1", C: 64, H: 56, cols: 8, t: 52, g: 4, R: 43, S: 4, ker: "3 × 3 × 64"},
              {id: "layer2", C: 128, H: 28, cols: 16, t: 41, g: 4, R: 99, S: 8, ker: "3 × 3 × 128"},
              {id: "layer3", C: 256, H: 14, cols: 16, t: 25, g: 3, R: 211, S: 16, ker: "3 × 3 × 256"},
              {id: "layer4", C: 512, H: 7, cols: 32, t: 19.5, g: 2.5, R: 435, S: 32, ker: "3 × 3 × 512"}];
  const VIR = ["#440154", "#472d7b", "#3b528b", "#2c728e", "#21918c", "#28ae80", "#5ec962", "#addc30", "#fde725"];
  const tab = k => VIR.map(h => (parseInt(h.slice(1 + 2 * k, 3 + 2 * k), 16) / 255).toFixed(3)).join(" ");
  const FDEF = `<filter id="fm-vir" filterUnits="userSpaceOnUse" x="0" y="0" width="1800" height="768" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="table" tableValues="${tab(0)}"/><feFuncG type="table" tableValues="${tab(1)}"/><feFuncB type="table" tableValues="${tab(2)}"/></feComponentTransfer></filter>`
    + `<filter id="fm-shd" x="-30%" y="-30%" width="160%" height="170%" color-interpolation-filters="sRGB"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#0f172a" flood-opacity=".28"/></filter>`
    + `<linearGradient id="fm-bar">${VIR.map((h, i) => `<stop offset="${i / 8}" stop-color="${h}"/>`).join("")}</linearGradient>`;
  /* left panel: the input; middle: the grid; right: one map large */
  const IX = 66, IY = 164, IS = 336, GX0 = 446, GX1 = 1178, GY = 178, BX = 1214, BYv = 168, BS = 300;
  const n1 = v => (Math.round(v * 10) / 10).toString(), n2 = v => (Math.round(v * 100) / 100).toString();
  let img = D.order[0], stg = 0, sort = "ch", view = "map", sel = -1, hov = -1, rfAt = -1, user = false, prev = -2, sl = null, mI = null, mS = null, mV = null, last = null, built = "";
  /* the 3D view: the maps of a stage as a stack of slices along the channel axis, the input behind them; turned by dragging */
  let lay = "grid", yaw = -52, pitch = 12, built3 = "", drag = null, swallow = false, mL = null, raf = 0;
  const A3 = {x0: GX0, x1: GX1, y0: 174, y1: 618}, DIN = -.09;
  const geo3 = () => { const g = ST[stg], fy = yaw * Math.PI / 180, fp = pitch * Math.PI / 180; let S3 = 150 + 110 * Math.sqrt(g.H / 112), L3 = 430 + 60 * Math.log2(g.C / 64);
    const R = (x, y, z) => { const x1 = x * Math.cos(fy) + z * Math.sin(fy), z1 = -x * Math.sin(fy) + z * Math.cos(fy); return [x1, y * Math.cos(fp) - z1 * Math.sin(fp), y * Math.sin(fp) + z1 * Math.cos(fp)]; };
    const W3 = (u, v, d) => R((u - .5) * S3, (v - .5) * S3, (.5 - d) * L3);
    const box = () => { let mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9; for (const u of [0, 1]) for (const v of [0, 1]) for (const d of [DIN, 1]) { const [x, y] = W3(u, v, d); mnx = Math.min(mnx, x); mxx = Math.max(mxx, x); mny = Math.min(mny, y); mxy = Math.max(mxy, y); } return [mnx, mxx, mny, mxy]; };
    /* turned so far that it would not fit: the whole stack is drawn smaller */
    let [mnx, mxx, mny, mxy] = box(); const k = Math.min(1, (A3.x1 - A3.x0 - 150) / (mxx - mnx), (A3.y1 - A3.y0 - 96) / (mxy - mny)); if (k < 1) { S3 *= k; L3 *= k; [mnx, mxx, mny, mxy] = box(); }
    const ox = (A3.x0 + A3.x1) / 2 - (mnx + mxx) / 2, oy = (A3.y0 + A3.y1) / 2 + 12 - (mny + mxy) / 2;
    const P = (u, v, d) => { const [x, y, z] = W3(u, v, d); return [ox + x, oy + y, z]; };
    const ex = R(1, 0, 0), ey = R(0, 1, 0);
    const mat = d => { const [e, f] = P(0, 0, d); return `matrix(${ex[0].toFixed(4)} ${ex[1].toFixed(4)} ${ey[0].toFixed(4)} ${ey[1].toFixed(4)} ${f1(e)} ${f1(f)})`; };
    return {S3, L3, P, mat}; };
  const dOf = slot => { const C = ST[stg].C; return C > 1 ? (C - 1 - slot) / (C - 1) : 1; };
  const build3 = () => { if (lay !== "3d") return; const key = img + stg + sort + yaw + pitch; if (key === built3) return; built3 = key;
    const g = ST[stg], s = S(), {S3, P, mat} = geo3(), ord = order(), poly = d => [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => P(u, v, d)).map(q => f1(q[0]) + "," + f1(q[1])).join(" ");
    const nearFront = P(.5, .5, 1)[2] < P(.5, .5, DIN)[2], dNear = nearFront ? 1 : DIN, dFar = nearFront ? DIN : 1;
    const E = []; for (const d of [DIN, 1]) for (const [a, b] of [[[0, 0], [1, 0]], [[1, 0], [1, 1]], [[1, 1], [0, 1]], [[0, 1], [0, 0]]]) E.push([[...a, d], [...b, d]]);
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) E.push([[u, v, DIN], [u, v, 1]]);
    const edge = ([a, b], op) => { const p = P(...a), q = P(...b); return `<path d="M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}" stroke="${op < 1 ? EF : EN}" stroke-width="${op < 1 ? 1.2 : 1.5}" stroke-linecap="round"/>`; };
    const isNear = ([a, b]) => a[2] === dNear && b[2] === dNear;
    /* behind: a surface to drag on, the input image on its plane, the far edges */
    let back = `<rect x="${A3.x0}" y="${A3.y0}" width="${A3.x1 - A3.x0}" height="${A3.y1 - A3.y0}" fill="transparent" cursor="grab"/>`
      + (pitch > 2 ? soft(hull([0, 1].flatMap(u => [DIN, 1].map(d => P(u, 1.1, d)))), .06) : "")
      + `<g transform="${mat(DIN)}"><image href="${D.imgs[img].src}" width="${f1(S3)}" height="${f1(S3)}" preserveAspectRatio="none" opacity=".92"/><rect width="${f1(S3)}" height="${f1(S3)}" fill="none" stroke="${EF}" stroke-width="1.2" vector-effect="non-scaling-stroke"/></g>`
      + E.filter(e => !isNear(e)).map(e => edge(e, .75)).join("");
    /* the slices, far ones first */
    const sl3 = ord.map((c, slot) => ({c, slot, d: dOf(slot)})).sort((a, b) => P(.5, .5, b.d)[2] - P(.5, .5, a.d)[2]);
    let mid3 = ""; sl3.forEach(o => { mid3 += `<g class="fm-s" data-fc="${o.c}" data-fi="${ST[stg].C - 1 - o.slot}" cursor="pointer" transform="${mat(o.d)}">${tileSvg(o.c, 0, 0, S3)}</g>`; });
    /* in front: the near edges and the axes */
    const lab = (a, b, t, dx, dy, an) => { const p = P(...a), q = P(...b); return small((p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy, t, 14, MUTED, an + ";font-weight:700"); };
    let front = E.filter(isNear).map(e => edge(e, 1)).join("")
      /* the labels go on the outer edges, whichever way the stack is turned */
      + (() => { const vb = pitch >= 0 ? 1 : 0, vt = 1 - vb, dy = pitch >= 0 ? 26 : -14, ul = yaw <= 0 ? 0 : 1, ur = 1 - ul;
        return lab([0, vb, 1], [1, vb, 1], "W = " + g.H, 0, dy, mid) + lab([ul, 0, DIN], [ul, 1, DIN], "H = " + g.H, ul ? 12 : -12, 4, ul ? "text-anchor:start" : end)
          + (() => { const p = P(ul, vb, DIN), q = P(ul, vb, 1), ys = [0, 1].flatMap(u => [0, 1].flatMap(v => [DIN, 1].map(d => P(u, v, d)[1]))), y = pitch >= 0 ? Math.max(...ys) + 30 : Math.min(...ys) - 14;
          return small((p[0] + q[0]) / 2, y, "C = " + g.C + " maps, one slice each", 14, INK, mid + ";font-weight:700"); })() + lab([ul, vt, DIN], [ur, vt, DIN], "input", 0, pitch >= 0 ? -10 : 20, mid); })();
    root.querySelector(".fm-3b").innerHTML = back; root.querySelector(".fm-3s").innerHTML = mid3; root.querySelector(".fm-3f").innerHTML = front; };
  /* the whole network in 3D: the input and the five stacks along one flow axis, each stack a slice per map (its strongest map in front), then the average pooling and the classes.
     Face size grows with the map's side, stack length with the number of maps. REL: what one output position of a stage reads in the stage before it (the window side, in that stage's
     positions, and the stride): conv1 a 7 x 7 x 3 window of the input; layer1 19 x 19 of conv1 (max pool, then four 3 x 3 convs); layer2 to layer4 15 x 15 (four 3 x 3 convs, the first strided). */
  const NA = {x0: 64, x1: 930, y0: 224, y1: 600}, REL = [{R: 7, s: 2, H: 224}, {R: 19, s: 2, H: 112}, {R: 15, s: 2, H: 56}, {R: 15, s: 2, H: 28}, {R: 15, s: 2, H: 14}];
  const NSZ = [150, 140, 111, 90, 75, 65], NLN = [50, 50, 80, 110, 140], NGAP = 88, CIN = [3, 64, 64, 128, 256];
  let builtN = "", nSl = [];
  const vir = t => { t = Math.max(0, Math.min(1, t)) * 8; const i = Math.min(7, Math.floor(t)), f = t - i, a = VIR[i], b = VIR[i + 1], ch = (h, k) => parseInt(h.slice(1 + 2 * k, 3 + 2 * k), 16);
    return "rgb(" + [0, 1, 2].map(k => Math.round(ch(a, k) + (ch(b, k) - ch(a, k)) * f)).join(",") + ")"; };
  const strongOrd = k => { const s = D.imgs[img].st[ST[k].id]; return [...Array(ST[k].C).keys()].sort((p, q) => s.mean[q] - s.mean[p] || p - q); };
  const geoN = () => { const fy = yaw * Math.PI / 180, fp = pitch * Math.PI / 180, F = [0]; let e = 0; for (let k = 0; k < 5; k++) { F.push(e + NGAP); e = e + NGAP + NLN[k]; }
    const R = (x, y, z) => { const x1 = x * Math.cos(fy) + z * Math.sin(fy), z1 = -x * Math.sin(fy) + z * Math.cos(fy); return [x1, y * Math.cos(fp) - z1 * Math.sin(fp), y * Math.sin(fp) + z1 * Math.cos(fp)]; };
    let sc = 1; const Wn = (i, u, v, f) => R((u - .5) * NSZ[i] * sc, (v - .5) * NSZ[i] * sc, (e / 2 - f) * sc);
    const box = () => { let a = [1e9, -1e9, 1e9, -1e9]; const add = (i, f) => { for (const u of [0, 1]) for (const v of [0, 1]) { const [x, y] = Wn(i, u, v, f); a = [Math.min(a[0], x), Math.max(a[1], x), Math.min(a[2], y), Math.max(a[3], y)]; } };
      add(0, 0); for (let k = 0; k < 5; k++) { add(k + 1, F[k + 1]); add(k + 1, F[k + 1] + NLN[k]); } return a; };
    let b = box(); sc = Math.min(1.25, (NA.x1 - NA.x0) / (b[1] - b[0]), (NA.y1 - NA.y0) / (b[3] - b[2])); b = box();
    const ox = (NA.x0 + NA.x1) / 2 - (b[0] + b[1]) / 2, oy = (NA.y0 + NA.y1) / 2 - (b[2] + b[3]) / 2;
    const P = (i, u, v, f) => { const [x, y, z] = Wn(i, u, v, f); return [ox + x, oy + y, z]; }, ex = R(1, 0, 0), ey = R(0, 1, 0);
    const mat = (i, f) => { const [x, y] = P(i, 0, 0, f); return `matrix(${ex[0].toFixed(4)} ${ex[1].toFixed(4)} ${ey[0].toFixed(4)} ${ey[1].toFixed(4)} ${f1(x)} ${f1(y)})`; };
    return {P, mat, F, sc, E: e}; };
  const fN = (G, k, slot) => { const C = ST[k].C; return G.F[k + 1] + NLN[k] * (C > 1 ? (C - 1 - slot) / (C - 1) : 1); };
  const buildN = () => { if (lay !== "net") return; const key = img + "|" + yaw + "|" + pitch; if (key === builtN) return; builtN = key;
    const G = geoN(), {P, mat, F, sc, E} = G, rec = D.imgs[img];
    const poly = pts => pts.map(q => f1(q[0]) + "," + f1(q[1])).join(" "), face = (i, f) => [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => P(i, u, v, f));
    const edge = (p, q, op) => `<path d="M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}" stroke="${op < 1 ? EF : EN}" stroke-width="${op < 1 ? 1.1 : 1.35}" stroke-linecap="round"/>`;
    let defs = "<defs>", back = `<rect x="${NA.x0 - 20}" y="${NA.y0 - 30}" width="${GX1 - NA.x0 + 20}" height="${NA.y1 - NA.y0 + 40}" fill="transparent" cursor="grab"/>`, slices = "", front = "";
    /* the input plane */
    const S0 = NSZ[0] * sc;
    /* soft shadows on a floor under the whole network, and the flow from each stage into the next */
    if (pitch > 2) { const yF = (Math.max(...NSZ.slice(1)) / 2 + 22) * sc, fl = (i, u, f) => P(i, u, .5 + yF / (NSZ[i] * sc), f);
      back += soft(hull([0, 1].flatMap(u => [-6, 6].map(f => fl(0, u, f)))), .05) + [0, 1, 2, 3, 4].map(k => soft(hull([0, 1].flatMap(u => [F[k + 1], F[k + 1] + NLN[k]].map(f => fl(k + 1, u, f)))), .055)).join(""); }
    for (let k = 0; k < 5; k++) { const a = P(k, .5, .5, k === 0 ? 0 : F[k] + NLN[k - 1]), b = P(k + 1, .5, .5, F[k + 1] - 6), b0 = P(k + 1, .5, .5, F[k + 1] - 20), L = Math.hypot(b[0] - b0[0], b[1] - b0[1]) || 1, ux = (b[0] - b0[0]) / L, uy = (b[1] - b0[1]) / L;
      back += `<path d="M${f1(a[0])} ${f1(a[1])}L${f1(b[0] - ux * 7)} ${f1(b[1] - uy * 7)}" stroke="#8796ab" stroke-width="1.6" stroke-dasharray="1 5" stroke-linecap="round"/>`
        + `<path d="M${f1(b[0])} ${f1(b[1])}l${f1(-ux * 10 - uy * 4.5)} ${f1(-uy * 10 + ux * 4.5)}l${f1(uy * 9)} ${f1(-ux * 9)}Z" fill="#8796ab"/>`; }
    back += `<g transform="${mat(0, 0)}"><image href="${rec.src}" width="${f1(S0)}" height="${f1(S0)}" preserveAspectRatio="none"/></g><polygon points="${poly(face(0, 0))}" fill="none" stroke="${EN}" stroke-width="1.2"/>`;
    const items = [];
    for (let k = 0; k < 5; k++) { const g = ST[k], Sk = NSZ[k + 1] * sc, sh = rec.st[g.id].sheet, f0 = F[k + 1], f1x = F[k + 1] + NLN[k];
      defs += `<image id="fm-nsh${k}" href="${sh}" width="${g.cols * g.H}" height="${g.C / g.cols * g.H}" preserveAspectRatio="none" style="image-rendering:pixelated"/>`
        + `<clipPath id="fm-nclip${k}" clipPathUnits="userSpaceOnUse"><rect class="c1" x="0" y="0" width="${f1(Sk)}" height="${f1(Sk)}"/><rect class="c2" x="0" y="0" width="0" height="0"/></clipPath>`;
      strongOrd(k).forEach((c, slot) => { const f = fN(G, k, slot);
        items.push({f, h: `<g class="fm-ns-s" data-st="${k}" data-fc="${c}" data-fi="${g.C - 1 - slot}"${slot === 0 ? ` clip-path="url(#fm-nclip${k})"` : ""} cursor="pointer" transform="${mat(k + 1, f)}"><svg width="${f1(Sk)}" height="${f1(Sk)}" viewBox="${(c % g.cols) * g.H} ${Math.floor(c / g.cols) * g.H} ${g.H} ${g.H}" preserveAspectRatio="none"><use href="#fm-nsh${k}"/></svg></g>`}); });
      /* the box round the stack: far edges behind, the front face in front */
      const fb = face(k + 1, f0), ff = face(k + 1, f1x);
      back += [0, 1, 2, 3].map(i => edge(fb[i], fb[(i + 1) % 4], .7) + edge(fb[i], ff[i], .7)).join("");
      front += [0, 1, 2, 3].map(i => edge(ff[i], ff[(i + 1) % 4], 1)).join(""); }
    items.sort((a, b) => a.f - b.f); slices = items.map(t => t.h).join("");
    /* average pooling and the classes, to the right of the last stack: the 512 averages as a strip, then the top 3 of the 1000 softmax probabilities */
    const q4 = P(5, 1, .5, F[5] + NLN[4]), vx = q4[0] + 34, PH = 164, vy = q4[1] - PH / 2, m = rec.st.layer4.mean, mm = Math.max(...m) || 1, cx = vx + 62, BW = GX1 - cx - 56;
    let pool = `<g class="fm-pool"><clipPath id="fm-pclip"><rect x="${f1(vx)}" y="${f1(vy)}" width="16" height="${PH}" rx="4"/></clipPath>`
      + `<path d="M${f1(q4[0] + 8)} ${f1(q4[1])}H${f1(vx - 9)}" stroke="#8796ab" stroke-width="1.6"/><path d="M${f1(vx - 3)} ${f1(q4[1])}l-8 -4v8Z" fill="#8796ab"/><g clip-path="url(#fm-pclip)">`;
    for (let i = 0; i < 512; i++) pool += `<rect x="${f1(vx)}" y="${f1(vy + i * PH / 512)}" width="16" height="${f1(PH / 512 + .05)}" fill="${vir(m[i] / mm)}"/>`;
    pool += `</g><rect x="${f1(vx)}" y="${f1(vy)}" width="16" height="${PH}" rx="4" fill="none" stroke="${EN}" stroke-width="1"/>` + small(vx + 8, vy - 12, "avg pool", 14, INK, mid + ";font-weight:750") + small(vx + 8, vy + PH + 20, "512", 13, MUTED, mid + ";font-weight:600")
      + `<path d="M${f1(vx + 22)} ${f1(q4[1])}H${f1(cx - 12)}" stroke="#8796ab" stroke-width="1.6"/><path d="M${f1(cx - 6)} ${f1(q4[1])}l-8 -4v8Z" fill="#8796ab"/>` + small((vx + cx) / 2 + 4, q4[1] - 9, "fc", 14, INK, mid + ";font-weight:750")
      + small(cx, q4[1] - 62, "top 3 of 1000", 14, MUTED, "font-weight:650")
      + rec.top.map((t, i) => { const y = q4[1] - 32 + 42 * i, pv = rec.topP[i];
        return small(cx, y, t, 14.5, INK, "font-weight:" + (i ? 600 : 800)) + `<rect x="${f1(cx)}" y="${f1(y + 8)}" width="${f1(BW)}" height="6" rx="3" fill="#e6ebf2"/><rect x="${f1(cx)}" y="${f1(y + 8)}" width="${f1(Math.max(3, BW * pv))}" height="6" rx="3" fill="${i ? "#7f93ad" : ACC}"/>`
          + small(GX1, y + 15, pctS(pv), 13.5, i ? MUTED : ACC, end + ";font-weight:700"); }).join("")
      + (img === "tissue" ? small(cx, q4[1] + 104, "no tissue classes", 13.5, MUTED, "font-style:italic") : "") + `</g>`;
    root.querySelector(".fm-nb").innerHTML = back; root.querySelector(".fm-ns").innerHTML = defs + "</defs>" + slices; root.querySelector(".fm-nf").innerHTML = front + pool;
    nSl = [...root.querySelectorAll(".fm-ns-s")]; };
  /* one frame of the network: which slices are there, how much of the scanned slice is done, and the window that is being read */
  const paintN = (st, op) => { buildN(); const nt = st.net || {cur: -1, pool: 1}, G = geoN(), {P, F, sc} = G; let o = "";
    nSl.forEach(t => { const k = +t.dataset.st, C = ST[k].C, fi = +t.dataset.fi;
      op(t, nt.cur < 0 || k < nt.cur ? 1 : k > nt.cur ? 0 : fi === C - 1 ? (nt.scan > 0 ? 1 : 0) : Math.max(0, Math.min(1, nt.fill * (C - 1) - fi))); });
    for (let k = 0; k < 5; k++) { const cp = root.querySelector(`#fm-nclip${k}`); if (!cp) continue; const Sk = NSZ[k + 1] * sc, H = ST[k].H, c1 = cp.querySelector(".c1"), c2 = cp.querySelector(".c2");
      if (k === nt.cur && nt.scan < 1) { const pos = Math.floor(nt.scan * H * H), i = Math.floor(pos / H), j = pos % H, cs = Sk / H;
        c1.setAttribute("height", f1(i * cs)); c2.setAttribute("y", f1(i * cs)); c2.setAttribute("width", f1((j + 1) * cs)); c2.setAttribute("height", f1(cs)); }
      else { c1.setAttribute("height", f1(Sk)); c2.setAttribute("width", "0"); c2.setAttribute("height", "0"); } }
    /* the stage in focus (the one being computed while the network runs): its outline, and the labels under every box */
    const box8 = k => k === 0 ? [0, 1].flatMap(u => [0, 1].map(v => P(0, u, v, 0))) : [0, 1].flatMap(u => [0, 1].flatMap(v => [F[k], F[k] + NLN[k - 1]].map(f => P(k, u, v, f))));
    const hi = nt.cur >= 0 ? nt.cur : nt.pool < 1 ? -1 : stg, hcol = nt.cur >= 0 ? RING : ACC;
    if (hi >= 0) o += `<polygon points="${ptsS(hull(box8(hi + 1)))}" fill="none" stroke="${hcol}" stroke-width="2.2" stroke-linejoin="round" opacity=".9" pointer-events="none"/>`;
    const placed = [];
    for (let k = 0; k < 6; k++) { const b = box8(k), x = b.reduce((t, q) => t + q[0], 0) / b.length, on = k - 1 === hi; let y = Math.max(...b.map(q => q[1])) + 22;
      while (placed.some(([px, py]) => Math.abs(px - x) < 92 && Math.abs(py - y) < 40)) y += 42; placed.push([x, y]); const nm = k ? ST[k - 1].id : "input", dm = k ? ST[k - 1].C + " × " + ST[k - 1].H + "²" : "3 × 224²";
      if (on) o += `<rect x="${f1(x - 44)}" y="${f1(y - 17)}" width="88" height="42" rx="10" fill="${nt.cur >= 0 ? "#fff3eb" : "#eaf1fb"}" stroke="${hcol}" stroke-width="1.2" pointer-events="none"/>`;
      o += small(x, y, nm, 14.5, on ? hcol : INK, mid + ";font-weight:750") + small(x, y + 17, dm, 13, on ? hcol : MUTED, mid + ";font-weight:600"); }
    const pl = root.querySelector(".fm-pool"); if (pl) { if (nt.pool >= 1) pl.removeAttribute("opacity"); else pl.setAttribute("opacity", f1(nt.pool * 100) / 100); }
    /* the window of the stage before, and the lines to the output being computed */
    if (nt.cur >= 0 && nt.scan > 0 && nt.scan < 1) { const k = nt.cur, H = ST[k].H, pos = Math.floor(nt.scan * H * H), i = Math.floor(pos / H), j = pos % H, r = REL[k], h = (r.R - 1) / 2;
      const a0 = Math.max(0, r.s * j - h) / r.H, a1 = Math.min(r.H, r.s * j + h + 1) / r.H, b0 = Math.max(0, r.s * i - h) / r.H, b1 = Math.min(r.H, r.s * i + h + 1) / r.H;
      const fF = k === 0 ? 0 : F[k] + NLN[k - 1], fB = k === 0 ? 0 : F[k], win = f => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]].map(([u, v]) => P(k, u, v, f));
      const cell = [[j / H, i / H], [(j + 1) / H, i / H], [(j + 1) / H, (i + 1) / H], [j / H, (i + 1) / H]].map(([u, v]) => P(k + 1, u, v, F[k + 1] + NLN[k]));
      const pts = q => q.map(z => f1(z[0]) + "," + f1(z[1])).join(" "), wF = win(fF), wB = win(fB);
      if (k > 0) o += `<polygon points="${pts(wB)}" fill="${RING}" fill-opacity=".12" stroke="${RING}" stroke-width="1.4" stroke-dasharray="4 3"/>` + [0, 1, 2, 3].map(z => `<path d="M${f1(wB[z][0])} ${f1(wB[z][1])}L${f1(wF[z][0])} ${f1(wF[z][1])}" stroke="${RING}" stroke-width="1.2" stroke-dasharray="4 3"/>`).join("");
      o += `<polygon points="${pts(wF)}" fill="${RING}" fill-opacity=".22" stroke="${RING}" stroke-width="2"/>` + [0, 1, 2, 3].map(z => `<path d="M${f1(wF[z][0])} ${f1(wF[z][1])}L${f1(cell[z][0])} ${f1(cell[z][1])}" stroke="${RING}" stroke-width="1" opacity=".75"/>`).join("")
        + `<polygon points="${pts(cell)}" fill="${RING}" stroke="#7a2e05" stroke-width="1"/>`; }
    if (nt.cur >= 0) { const k = nt.cur, g = ST[k], r = REL[k], prev = k === 0 ? "the input" : ST[k - 1].id;
      o += small(NA.x0, 196, nt.scan < 1 ? g.id + ", its strongest filter: each output reads a " + r.R + " × " + r.R + " × " + CIN[k] + " window of " + prev
        : g.id + ": the other " + (g.C - 1) + " filters scan " + prev + " the same way (" + Math.min(g.C - 1, Math.floor(nt.fill * (g.C - 1) + 1e-9)) + " of " + (g.C - 1) + ")", 15, RING, "font-weight:700"); }
    else if (hov < 0) o += small(NA.x0, 196, "drag to turn it, double-click to reset; hover a slice to lift it out", 14, MUTED, "font-style:italic");
    return o; };
  const S = () => D.imgs[img].st[ST[stg].id];
  /* a slice under the pointer comes out of its stack, upward, with a shadow and a tooltip; its place stays marked */
  const lifted = (face, mat, lift, tile, label, x0, x1) => { const a = face[3], b = face[0], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, lx = (b[0] - a[0]) / L * lift, ly = (b[1] - a[1]) / L * lift, up = face.map(q => [q[0] + lx, q[1] + ly]);
    return `<g pointer-events="none"><polygon points="${ptsS(face)}" fill="none" stroke="${RING}" stroke-width="1.6" stroke-dasharray="4 3"/>`
      + `<polygon points="${ptsS(up)}" fill="#ffffff" filter="url(#fm-shd)"/><g filter="url(#fm-vir)"><g transform="translate(${f1(lx)} ${f1(ly)}) ${mat}">${tile}</g></g>`
      + `<polygon points="${ptsS(up)}" fill="none" stroke="${RING}" stroke-width="2.4" stroke-linejoin="round"/></g>`
      + tip((up[0][0] + up[1][0]) / 2, Math.min(...up.map(q => q[1])) - 12, label, x0, x1); };
  const liftLabel = c => { const s = S(); return ST[stg].id + " · map " + (c + 1) + " · active at " + s.act[c] + "%"; };
  const order = () => { const s = S(), a = [...Array(ST[stg].C).keys()]; return sort === "ch" ? a : a.sort((p, q) => s.mean[q] - s.mean[p] || p - q); };
  const strongest = () => { const s = S(); let b = 0; s.mean.forEach((v, i) => { if (v > s.mean[b]) b = i; }); return b; };
  const gridGeo = () => { const g = ST[stg], rows = g.C / g.cols, w = g.cols * (g.t + g.g) - g.g, h = rows * (g.t + g.g) - g.g; return {x0: (GX0 + GX1) / 2 - w / 2, y0: GY, w, h, rows}; };
  const tileXY = slot => { const g = ST[stg], q = gridGeo(); return [q.x0 + (slot % g.cols) * (g.t + g.g), q.y0 + Math.floor(slot / g.cols) * (g.t + g.g)]; };
  /* one map of the sheet, drawn into a box: a nested svg that shows one tile of the sheet image */
  const tileSvg = (c, x, y, s, extra = "") => { const g = ST[stg]; return `<svg x="${f1(x)}" y="${f1(y)}" width="${f1(s)}" height="${f1(s)}" viewBox="${(c % g.cols) * g.H} ${Math.floor(c / g.cols) * g.H} ${g.H} ${g.H}" preserveAspectRatio="none"${extra}><use href="#fm-sh"/></svg>`; };
  /* the parts that change only with the image, the stage or the order: the sheet, the input picture and the grid of tiles */
  const build = () => { const g = ST[stg], s = S(), key = img + stg + sort; if (key === built) return; built = key;
    const sh = root.querySelector("#fm-sh"); sh.setAttribute("href", s.sheet); sh.setAttribute("width", g.cols * g.H); sh.setAttribute("height", g.C / g.cols * g.H);
    root.querySelector("#fm-in").setAttribute("href", D.imgs[img].src); root.querySelector("#fm-in2").setAttribute("href", D.imgs[img].src);
    let h = "", x2 = ""; order().forEach((c, slot) => { const [x, y] = tileXY(slot); h += `<g class="fm-t" data-fc="${c}" cursor="pointer">${tileSvg(c, x, y, g.t)}</g>`;
      x2 += s.max[c] > 0 ? `<rect class="fm-t2" x="${f1(x)}" y="${f1(y)}" width="${g.t}" height="${g.t}" fill="none" stroke="#cfd6e0" stroke-width=".8"/>`
        : `<rect class="fm-t2" x="${f1(x)}" y="${f1(y)}" width="${g.t}" height="${g.t}" fill="#eef1f5" stroke="#8a96a8" stroke-width="1" stroke-dasharray="3 2"/>`; });
    root.querySelector(".fm-grid").innerHTML = h; root.querySelector(".fm-gridx").innerHTML = x2; };
  /* st: e0, eIn (the input), nT (tiles shown, fractional while they fill in), eB (the large view), eP (the class names) */
  const paintDyn = st => { last = st; build(); const g = ST[stg], s = S(), q = gridGeo(), ord = order(), slotOf = {}; ord.forEach((c, i) => { slotOf[c] = i; });
    /* tiles fill in, in the order they are drawn */
    const tiles = root.querySelectorAll(".fm-t"), outl = root.querySelectorAll(".fm-t2");
    const op = (el, e) => { if (!el) return; if (e >= 1) el.removeAttribute("opacity"); else el.setAttribute("opacity", f1(e * 100) / 100); };
    tiles.forEach((t, i) => { const e = Math.max(0, Math.min(1, st.nT - i)); op(t, e); op(outl[i], e); });
    const is3 = lay === "3d", isN = lay === "net", vis = (sels, on) => sels.forEach(c => { const el = root.querySelector(c); if (on) el.removeAttribute("display"); else el.setAttribute("display", "none"); });
    vis([".fm-grid", ".fm-gridx"], lay === "grid"); vis([".fm-3b", ".fm-3s", ".fm-3f"], is3); vis([".fm-nb", ".fm-ns", ".fm-nf"], isN); vis(["#fm-inG"], !isN);
    /* a view that is not shown keeps nothing, so the page depends only on the controls */
    if (!is3 && (built3 || root.querySelector(".fm-3b").firstChild)) { built3 = ""; for (const c of [".fm-3b", ".fm-3s", ".fm-3f"]) root.querySelector(c).innerHTML = ""; }
    if (!isN && (builtN || root.querySelector(".fm-nb").firstChild)) { builtN = ""; nSl = []; for (const c of [".fm-nb", ".fm-ns", ".fm-nf"]) root.querySelector(c).innerHTML = ""; }
    build3(); if (is3) root.querySelectorAll(".fm-s").forEach(t => op(t, Math.max(0, Math.min(1, st.nT - +t.dataset.fi))));
    const netO = isN ? paintN(st, op) : "";
    const focus = hov >= 0 ? hov : sel >= 0 ? sel : strongest(), shown = st.nT >= g.C && st.eB > 0;
    let o = netO;
    /* the input, with the receptive field of the position in focus (not in the network view: there the input is part of the picture) */
    if (lay !== "net") {
    o += gop(st.e0, small(IX, IY - 14, "input: 224 × 224 pixels", 15, MUTED, "font-weight:650") + `<rect x="${IX}" y="${IY}" width="${IS}" height="${IS}" rx="10" fill="none" stroke="#c3ccd8" stroke-width="1.2"/>`);
    if (shown) { const pos = rfAt >= 0 ? rfAt : s.am[focus], i = Math.floor(pos / g.H), j = pos % g.H, sc = IS / 224, h = (g.R - 1) / 2, cx = g.S * j, cy = g.S * i;
      const x0 = Math.max(0, cx - h), x1 = Math.min(223, cx + h), y0 = Math.max(0, cy - h), y1 = Math.min(223, cy + h), full = x0 === 0 && y0 === 0 && x1 === 223 && y1 === 223;
      o += gop(ease(st.eB), `<rect x="${f1(IX + x0 * sc)}" y="${f1(IY + y0 * sc)}" width="${f1((x1 - x0 + 1) * sc)}" height="${f1((y1 - y0 + 1) * sc)}" fill="none" stroke="${RING}" stroke-width="2.6"${full ? ' stroke-dasharray="7 4"' : ""}/>`
        + `<rect x="${f1(IX + cx * sc)}" y="${f1(IY + cy * sc)}" width="${f1(Math.max(3, g.S * sc))}" height="${f1(Math.max(3, g.S * sc))}" fill="${RING}"/>`
        + small(IX, IY + IS + 26, (rfAt >= 0 ? "position (" + (i + 1) + ", " + (j + 1) + ")" : "its strongest position") + (g.R > 224 ? " sees the whole image" : " sees " + g.R + " × " + g.R + " pixels"), 15, RING, "font-weight:700")); }
    }
    /* ImageNet's best guesses */
    const tp = D.imgs[img].top;
    if (lay !== "net") o += gop(ease(st.eP) * st.e0, small(IX, IY + IS + 60, "ImageNet's top 3 classes", 15, MUTED, "font-weight:650") + tp.map((t, k) => { const y = IY + IS + 85 + 22 * k, pv = D.imgs[img].topP[k];
        return small(IX, y, t, 15, INK, "font-weight:" + (k ? 600 : 750)) + `<rect x="${IX + 150}" y="${y - 8}" width="120" height="6" rx="3" fill="#e6ebf2"/><rect x="${IX + 150}" y="${y - 8}" width="${f1(Math.max(3, 120 * pv))}" height="6" rx="3" fill="${k ? "#7f93ad" : ACC}"/>`
          + small(IX + IS, y, pctS(pv), 14, k ? MUTED : ACC, end + ";font-weight:700"); }).join("")
      + (img === "tissue" ? small(IX + 4, IY + IS + 146, "ImageNet has no tissue classes", 14, MUTED, "font-style:italic") : ""));
    o += small(BX, 650, "weights: timm resnet18.a1_in1k (ImageNet), computed in NumPy", 13, MUTED, "font-weight:600");
    /* the stage pills */
    /* the stages as a strip: each a small feature volume, smaller across and deeper as the network goes on, with its name and shape */
    ST.forEach((t, k) => { const w = 132, gap = (GX1 - GX0 - 5 * w) / 4, x = GX0 + k * (w + gap), y = 116, h = 50, on = k === stg;
      const f = 7 + 21 * Math.sqrt(t.H / 112), dl = 5 + 18 * Math.log2(t.C / 64) / 3, dx = dl * .62, dy = -dl * .5, gx = x + 13, gy = y + h / 2 + f / 2 + (-dy) / 2 - f;
      const fc = on ? ["#21918c", "#5ec962", "#2c728e"] : ["#eef1f5", "#f8f9fb", "#dfe4eb"], st2 = on ? "#1f4f6b" : "#9aa8bc";
      o += `<g class="fm-pill" data-stg="${k}" cursor="pointer"><rect class="fm-pb" x="${f1(x)}" y="${y}" width="${w}" height="${h}" rx="12" fill="${on ? "#eef3fc" : "#ffffff"}" stroke="${on ? "#2f5f8f" : "#d3d9e2"}" stroke-width="${on ? 2 : 1.2}"/>`
        + `<path d="M${f1(gx)} ${f1(gy)}l${f1(dx)} ${f1(dy)}h${f1(f)}l${f1(-dx)} ${f1(-dy)}Z" fill="${fc[1]}" stroke="${st2}" stroke-width=".9" stroke-linejoin="round"/>`
        + `<path d="M${f1(gx + f)} ${f1(gy)}l${f1(dx)} ${f1(dy)}v${f1(f)}l${f1(-dx)} ${f1(-dy)}Z" fill="${fc[2]}" stroke="${st2}" stroke-width=".9" stroke-linejoin="round"/>`
        + `<rect x="${f1(gx)}" y="${f1(gy)}" width="${f1(f)}" height="${f1(f)}" fill="${fc[0]}" stroke="${st2}" stroke-width=".9"/>`
        + small(x + 56, y + 22, t.id, 15.5, on ? "#1d3f66" : INK, "font-weight:" + (on ? 800 : 700)) + small(x + 56, y + 40, t.C + " × " + t.H + "²", 13.5, on ? "#2f5f8f" : MUTED, "font-weight:600") + `</g>`;
      if (k < 4) { const ax = x + w + gap / 2; o += `<path d="M${f1(ax - 3)} ${y + h / 2 - 5}l5 5l-5 5" fill="none" stroke="#9aa8bc" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`; } });
    /* under the grid: what is on it, and the order */
    const dead = s.max.filter(v => v === 0).length;
    o += gop(st.nT >= g.C ? 1 : 0, small(GX0 + (dead ? 22 : 0), 650, g.C + " maps" + (dead ? ", " + dead + " silent (all zero) for this image" : ", none silent for this image"), 15, MUTED, "font-weight:600")
      + (dead ? `<rect x="${GX0}" y="638" width="14" height="14" fill="#eef1f5" stroke="#8a96a8" stroke-dasharray="3 2"/>` : ""));
    if (lay === "net") o += small(GX1, 650, "each stack: its strongest map in front", 14, MUTED, end + ";font-style:italic");
    else o += [["ch", "channel order"], ["str", "strongest first"]].map(([v, t], k) => { const x = GX1 - 284 + k * 146, on = sort === v; return `<g data-so="${v}" style="cursor:pointer"><rect x="${x}" y="630" width="138" height="28" rx="14" fill="${on ? "#2f5f8f" : "#ffffff"}" stroke="${on ? "#2f5f8f" : "#c8d0dc"}"/>` + small(x + 69, 649, t, 14, on ? "#ffffff" : INK, mid + ";font-weight:650") + `</g>`; }).join("");
    /* rings: the map in focus and the one selected */
    if (lay === "net") { if (st.net && st.net.cur < 0 && st.eB > 0) { const G = geoN(), slot = strongOrd(stg).indexOf(focus), f = fN(G, stg, slot), Sk = NSZ[stg + 1] * G.sc;
        const pts = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => G.P(stg + 1, u, v, f));
        if (hov >= 0) o += lifted(pts, G.mat(stg + 1, f), .42 * Sk, `<svg width="${f1(Sk)}" height="${f1(Sk)}" viewBox="${(hov % g.cols) * g.H} ${Math.floor(hov / g.cols) * g.H} ${g.H} ${g.H}" preserveAspectRatio="none"><use href="#fm-nsh${stg}"/></svg>`, liftLabel(hov), NA.x0 - 20, GX1);
        else o += gop(ease(st.eB), `<polygon points="${ptsS(pts)}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" pointer-events="none"/>`); } }
    else if (lay === "3d") { if (st.nT >= g.C && st.eB > 0) { const {P} = geo3(), ring = (c, col) => { const d = dOf(slotOf[c]), pts = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => P(u, v, d)), top = pts.reduce((a, b) => a[1] < b[1] ? a : b);
        return `<polygon points="${pts.map(q => f1(q[0]) + "," + f1(q[1])).join(" ")}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linejoin="round" pointer-events="none"/>` + small(top[0], top[1] - 10, "map " + (c + 1), 14, col, mid + ";font-weight:750"); };
        o += gop(ease(st.eB), sel >= 0 && sel !== hov ? ring(sel, INK) : "");
        if (hov >= 0) { const G3 = geo3(), d = dOf(slotOf[hov]), pts = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => G3.P(u, v, d)); o += lifted(pts, G3.mat(d), .3 * G3.S3, tileSvg(hov, 0, 0, G3.S3), liftLabel(hov), A3.x0, GX1); }
        else o += gop(ease(st.eB), ring(focus, INK)); }
      if (hov < 0) o += small(A3.x0, 196, "drag to turn it, double-click to reset; hover a slice to lift it out", 14, MUTED, "font-style:italic"); }
    else for (const [c, col, w] of [[sel, INK, 2.4], [hov, RING, 2.4]]) if (c >= 0 && st.nT >= g.C) { const [x, y] = tileXY(slotOf[c]); o += `<rect x="${f1(x - 2.5)}" y="${f1(y - 2.5)}" width="${f1(g.t + 5)}" height="${f1(g.t + 5)}" fill="none" stroke="${col}" stroke-width="${w}" pointer-events="none"/>`; }
    if (lay === "grid" && hov >= 0 && st.nT >= g.C) { const [x, y] = tileXY(slotOf[hov]), Z = Math.max(g.t * 1.75, 74), gq = gridGeo();
      const cx = Math.max(gq.x0 + Z / 2, Math.min(gq.x0 + gq.w - Z / 2, x + g.t / 2)), cy = Math.max(gq.y0 + Z / 2, Math.min(gq.y0 + gq.h - Z / 2, y + g.t / 2)), zx = cx - Z / 2, zy = cy - Z / 2;
      o += `<g pointer-events="none"><rect x="${f1(zx - 4)}" y="${f1(zy - 4)}" width="${f1(Z + 8)}" height="${f1(Z + 8)}" rx="7" fill="#ffffff" filter="url(#fm-shd)"/><g filter="url(#fm-vir)">${tileSvg(hov, zx, zy, Z)}</g>`
        + `<rect x="${f1(zx - 4)}" y="${f1(zy - 4)}" width="${f1(Z + 8)}" height="${f1(Z + 8)}" rx="7" fill="none" stroke="${RING}" stroke-width="2.2"/></g>`
        + tip(cx, zy - 14, liftLabel(hov), GX0, GX1); }
    if (lay === "grid" && sel < 0 && hov < 0 && st.nT >= g.C && st.eB > 0) { const [x, y] = tileXY(slotOf[focus]); o += gop(ease(st.eB), `<rect x="${f1(x - 2.5)}" y="${f1(y - 2.5)}" width="${f1(g.t + 5)}" height="${f1(g.t + 5)}" fill="none" stroke="${INK}" stroke-width="2.4" pointer-events="none"/>`); }
    /* turned away from the start: a button back */
    if (lay !== "grid" && (Math.abs(yaw - YAW0) > .5 || Math.abs(pitch - PIT0) > .5)) { const x = GX1 - 124, y = 178;
      o += `<g data-rv="1" class="fm-pill" style="cursor:pointer"><rect class="fm-pb" x="${x}" y="${y}" width="124" height="30" rx="15" fill="#ffffff" stroke="#c8d0dc" stroke-width="1.2"/>`
        + `<path d="M${x + 25} ${y + 10.5}a6 6 0 1 0 2.2 4.6" fill="none" stroke="${ACC}" stroke-width="1.8" stroke-linecap="round"/><path d="M${x + 22.5} ${y + 7.5}l3.6 3.4l-4.6 1.4z" fill="${ACC}"/>`
        + small(x + 76, y + 20, "reset view", 14, INK, mid + ";font-weight:650") + `</g>`; }
    /* one map large */
    const netOn = lay === "net" && st.net && st.net.cur === stg && st.net.scan > 0, scanning = netOn && st.net.scan < 1, scanPos = scanning ? Math.floor(st.net.scan * g.H * g.H) : -1;
    if (shown || netOn) { const c = focus, e = netOn ? 1 : ease(st.eB), pos = scanning ? scanPos : rfAt >= 0 ? rfAt : s.am[c], pi = Math.floor(pos / g.H), pj = pos % g.H, cs = BS / g.H;
      let b = small(BX, BYv - 14, g.id + ", map " + (c + 1) + " of " + g.C + (hov >= 0 ? "" : sel >= 0 ? "" : ", the strongest"), 16, INK, "font-weight:750");
      b += `<rect x="${BX + 1}" y="${BYv + 6}" width="${BS}" height="${BS}" rx="3" fill="#0f172a" opacity=".05"/><rect x="${BX}" y="${BYv + 3}" width="${BS}" height="${BS}" rx="2" fill="#0f172a" opacity=".07"/>`;
      b += view === "on" ? `<use href="#fm-in2" x="${BX}" y="${BYv}"/><g opacity=".72" filter="url(#fm-vir)">${tileSvg(c, BX, BYv, BS)}</g>` : `<g filter="url(#fm-vir)">${tileSvg(c, BX, BYv, BS)}</g>`;
      if (scanning) b += `<path d="M${f1(BX + (pj + 1) * cs)} ${f1(BYv + pi * cs)}H${BX + BS}V${BYv + BS}H${BX}V${f1(BYv + (pi + 1) * cs)}H${f1(BX + (pj + 1) * cs)}Z" fill="#ffffff" opacity=".86"/>`;
      b += `<rect class="fm-big" x="${BX}" y="${BYv}" width="${BS}" height="${BS}" fill="transparent" stroke="#5b6778" stroke-width="1.2" style="cursor:crosshair"/>`
        + `<rect x="${f1(BX + pj * cs)}" y="${f1(BYv + pi * cs)}" width="${f1(cs)}" height="${f1(cs)}" fill="none" stroke="${RING}" stroke-width="2" pointer-events="none"/>`;
      b += `<rect x="${BX}" y="${BYv + BS + 10}" width="${BS}" height="11" rx="5.5" fill="url(#fm-bar)"/>` + small(BX, BYv + BS + 39, "0", 14, MUTED, "font-weight:600") + small(BX + BS, BYv + BS + 39, n2(s.max[c]) + ", this map's max", 14, MUTED, end + ";font-weight:600");
      const L = BYv + BS + 72;
      b += small(BX, L, "above zero at " + s.act[c] + "% of its " + g.H * g.H + " positions; mean " + n2(s.mean[c]), 15, INK, "font-weight:600")
        + small(BX, L + 24, "each position sees " + (g.R > 224 ? g.R + " × " + g.R + " pixels: all of the image" : g.R + " × " + g.R + " pixels"), 15, INK, "font-weight:600")
        + small(BX, L + 48, "one step on the map = " + g.S + " pixels on the image", 15, INK, "font-weight:600")
        + small(BX, L + 78, "hover the map: its receptive field shows on the image", 14, MUTED, "font-style:italic");
      /* the view chips, and for conv1 the filter itself */
      b += [["map", "map"], ["on", "on the image"]].map(([v, t], k) => { const x = BX + BS + 24, y = BYv + k * 38, on = view === v; return `<g data-vw="${v}" style="cursor:pointer"><rect x="${x}" y="${y}" width="140" height="30" rx="15" fill="${on ? "#2f5f8f" : "#ffffff"}" stroke="${on ? "#2f5f8f" : "#c8d0dc"}"/>` + small(x + 70, y + 20, t, 14, on ? "#ffffff" : INK, mid + ";font-weight:650") + `</g>`; }).join("");
      if (stg === 0) { const fx = BX + BS + 24, fy = BYv + 112, fs = 140;
        b += small(fx, fy - 10, "its filter, 7 × 7 × 3", 15, INK, "font-weight:700") + `<svg x="${fx}" y="${fy}" width="${fs}" height="${fs}" viewBox="${(c % 8) * 7} ${Math.floor(c / 8) * 7} 7 7" preserveAspectRatio="none"><use href="#fm-fl"/></svg>`
          + `<rect x="${fx}" y="${fy}" width="${fs}" height="${fs}" fill="none" stroke="#5b6778" stroke-width="1"/>` + small(fx, fy + fs + 20, "RGB; grey = 0", 14, MUTED, "font-weight:600"); }
      else b += small(BX + BS + 24, BYv + 112, "its last kernel:", 15, INK, "font-weight:700") + small(BX + BS + 24, BYv + 134, g.ker, 15, INK, "font-weight:600") + small(BX + BS + 24, BYv + 156, "over all input maps", 14, MUTED, "font-weight:600");
      o += gop(e, b); }
    root.querySelector(".fm-dyn").innerHTML = o; };
  /* the frame: body card, header, bar of the player */
  const bar = `<g class="sc-bk-btn sc-pl-nav" role="button" tabindex="0" data-dir="-1" aria-label="Previous move"><rect x="46" y="${BY + 12}" width="66" height="32" rx="10"/><text x="79" y="${BY + 33}">Back</text></g>`
    + `<g class="sc-bk-btn sc-pl-nav is-next" role="button" tabindex="0" data-dir="1" aria-label="Next move"><rect x="120" y="${BY + 12}" width="74" height="32" rx="10"/><text x="157" y="${BY + 33}">Next</text></g>`
    + `<text class="ddp-small say0" x="210" y="${BY + 33}" style="fill:${INK};font-size:14px"></text><text class="ddp-small count" x="${W - 98}" y="${BY + 33}" text-anchor="end" style="fill:${MUTED};font-size:12.5px"></text>`
    + `<g class="sc-bk-btn sc-bk-play" role="button" tabindex="0" aria-label="Loop the moves automatically" data-on="0"><title>Loop</title><circle cx="${W - 66}" cy="${BY + 28}" r="15"/>`
    + `<path data-ic="play" d="M${W - 70} ${BY + 21} l10.500 7 l-10.500 7 Z" fill="#fff"/><path data-ic="pause" d="M${W - 70.5} ${BY + 22} v12 M${W - 61.5} ${BY + 22} v12" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/></g>`;
  root.classList.add("sc-pl");
  root.innerHTML = K.defs("fv1") + `<defs>${FDEF}<image id="fm-sh" x="0" y="0" width="1" height="1" preserveAspectRatio="none" style="image-rendering:pixelated"/><image id="fm-fl" href="${D.filters}" x="0" y="0" width="56" height="56" style="image-rendering:pixelated"/>`
    + `<image id="fm-in2" width="${BS}" height="${BS}" preserveAspectRatio="none"/><clipPath id="fm-inclip"><rect x="${IX}" y="${IY}" width="${IS}" height="${IS}" rx="10"/></clipPath></defs>`
    + K.card("fv1", 30, 66, W - 60, 610) + `<rect x="1194" y="126" width="558" height="540" rx="16" fill="#f7f9fc" stroke="#e3e9f1" stroke-width="1.2"/>` + head(54, 98, "A trained ResNet-18, every map")
    + chips("lay", [["grid", "grid"], ["3d", "3D stack"], ["net", "network"]], W - 430 - 280, 80, 13) + chips("im", D.order.map(k => [k, D.imgs[k].label]), W - 430, 80, 13) + slider("fv1-l", W - 410, 70, 356, "Layer", 52, "b")
    + `<g class="h-p"><g id="fm-inG"><rect x="${IX + 1}" y="${IY + 6}" width="${IS}" height="${IS}" rx="11" fill="#0f172a" opacity=".05"/><rect x="${IX}" y="${IY + 3}" width="${IS}" height="${IS}" rx="10" fill="#0f172a" opacity=".07"/><image id="fm-in" x="${IX}" y="${IY}" width="${IS}" height="${IS}" preserveAspectRatio="none" clip-path="url(#fm-inclip)"/></g><g class="fm-grid" filter="url(#fm-vir)"></g><g class="fm-gridx" pointer-events="none"></g><g class="fm-3b" display="none"></g><g class="fm-3s" filter="url(#fm-vir)" display="none"></g><g class="fm-3f" pointer-events="none" display="none"></g><g class="fm-nb" display="none"></g><g class="fm-ns" filter="url(#fm-vir)" display="none"></g><g class="fm-nf" pointer-events="none" display="none"></g><g class="fm-dyn"></g></g>` + K.card("fv1", 30, BY, W - 60, 56) + bar;
  const SAY = ["A real 224 × 224 image enters ResNet-18, with the weights it learned on ImageNet.",
               "conv1: 64 filters of 7 × 7 × 3 give 64 maps of 112 × 112, one per filter.",
               "layer1: 64 maps of 56 × 56. One position now sees a 43 × 43 patch of the image.",
               "layer2: 128 maps of 28 × 28. A position sees 99 pixels across: textures, patterns.",
               "layer3: 256 maps of 14 × 14. A position sees 211 pixels: almost the whole image.",
               "layer4: 512 maps of 7 × 7, some silent for this image.",
               "Each layer4 map is averaged to one number; a linear layer scores the 1000 classes."];
  const tell = () => { const g = ST[stg], s = S(), c = hov >= 0 ? hov : sel >= 0 ? sel : strongest(), dead = s.max.filter(v => v === 0).length;
    return D.imgs[img].label.replace(/ \(.*\)/, "") + ", " + g.id + ": " + g.C + " maps of " + g.H + " × " + g.H + ", " + dead + " silent. Map " + (c + 1) + " fires at " + s.act[c] + "% of positions."; };
  const sayNow = () => { const t = root.querySelector(".say0"); if (t && user) t.textContent = tell(); };
  const api = K.player({root, step: 1, dur: [3600, 7200, 7200, 7200, 7200, 7200, 5200],
    rest: "Real feature maps: a trained network, real images, every filter of every stage.",
    say: SAY,
    onReset: () => { stg = 0; sel = -1; hov = -1; rfAt = -1; user = false; prev = -2; if (sl) sl.set(0, true); },
    paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; sel = -1; hov = -1; rfAt = -1; }
      const p = k >= 0 ? a.p(k) : 0, q = (lo, hi) => p >= hi ? 1 : seg(p, lo, hi); let st;
      /* net: the stage being computed (cur), the scan of its strongest filter (scan), the other filters (fill), the pooling and the classes (pool) */
      if (user) st = {e0: 1, nT: 1e4, eB: 1, eP: 1, net: {cur: -1, pool: 1}};
      else if (k < 0) { stg = 0; st = {e0: 1, nT: 1e4, eB: 1, eP: 1, net: {cur: -1, pool: 1}}; }
      else if (k === 0) { stg = 0; st = {e0: lerp(.4, 1, ease(q(0, .3))), nT: 0, eB: 0, eP: 0, net: {cur: 0, scan: 0, fill: 0, pool: 0}}; }
      else if (k === 6) { stg = 4; st = {e0: 1, nT: 1e4, eB: 1, eP: q(.1, .5), net: {cur: -1, pool: q(.08, .6)}}; }
      else { stg = k - 1; const C = ST[stg].C; st = {e0: 1, nT: p >= .78 ? 1e4 : C * q(.04, .78) * .9999, eB: q(.8, .95), eP: 0, net: {cur: stg, scan: q(.04, .6), fill: q(.64, .96), pool: 0}}; }
      if (!user && sl) sl.set(stg, true);
      paintDyn(st);
      return user ? {say: tell()} : null; }});
  root.addEventListener("click", ev => { if (swallow) { swallow = false; return; } const f = s => { const t = ev.target.closest && ev.target.closest(s); return t && root.contains(t) ? t : null; };
    const t = f("[data-fc]"), p = f("[data-stg]"), so = f("[data-so]"), vw = f("[data-vw]"), rv = f("[data-rv]");
    if (rv) { resetView(); return; }
    if (t) { const c = +t.dataset.fc; if (t.dataset.st != null && +t.dataset.st !== stg) { stg = +t.dataset.st; sel = -1; if (sl) sl.set(stg, true); sayNow(); } sel = sel === c ? -1 : c; rfAt = -1; }
    else if (p) { stg = +p.dataset.stg; sel = -1; hov = -1; rfAt = -1; if (sl) sl.set(stg, true); }
    else if (so) sort = so.dataset.so;
    else if (vw) view = vw.dataset.vw;
    else return;
    user = true; api.paint(); sayNow(); });
  /* hover: a tile shows large; a position of the large map shows its receptive field on the image */
  root.addEventListener("mouseover", ev => { const t = ev.target.closest && ev.target.closest("[data-fc]"); if (!t || !last || drag) return;
    if (t.dataset.st != null) { if (last.net && last.net.cur >= 0) return; const k = +t.dataset.st; if (k !== stg) { stg = k; sel = -1; if (sl) sl.set(stg, true); sayNow(); } }
    else if (last.nT < ST[stg].C) return;
    const c = +t.dataset.fc; if (c !== hov) { hov = c; rfAt = -1; paintDyn(last); } });
  root.addEventListener("mouseout", ev => { const t = ev.target.closest && ev.target.closest("[data-fc]"); if (t && !(ev.relatedTarget && t.contains(ev.relatedTarget)) && hov >= 0) { hov = -1; if (last) paintDyn(last); } });
  root.addEventListener("mousemove", ev => { const b = ev.target.closest && ev.target.closest(".fm-big"); if (!b || !last) { if (rfAt >= 0 && !b) { rfAt = -1; if (last) paintDyn(last); } return; }
    const r = b.getBoundingClientRect(), g = ST[stg], j = Math.max(0, Math.min(g.H - 1, Math.floor((ev.clientX - r.left) / r.width * g.H))), i = Math.max(0, Math.min(g.H - 1, Math.floor((ev.clientY - r.top) / r.height * g.H))), pos = i * g.H + j;
    if (pos !== rfAt) { if (hov >= 0 && sel < 0) sel = hov; hov = -1; rfAt = pos; paintDyn(last); } });
  const later = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (last) paintDyn(last); }); };
  let spin = 0; const clampV = () => { yaw = Math.round(Math.max(-80, Math.min(80, yaw)) * 10) / 10; pitch = Math.round(Math.max(-35, Math.min(50, pitch)) * 10) / 10; };
  const stopSpin = () => { if (spin) cancelAnimationFrame(spin); spin = 0; };
  const coast = (vy, vp) => { stopSpin(); let t0 = performance.now(); const go = t => { const dt = Math.min(40, t - t0); t0 = t; const k = Math.exp(-dt / 300); vy *= k; vp *= k; yaw += vy * dt; pitch += vp * dt; clampV(); if (Math.abs(yaw) >= 80) vy = 0; if (pitch <= -35 || pitch >= 50) vp = 0;
      if (last) paintDyn(last); spin = Math.hypot(vy, vp) > .006 && !drag ? requestAnimationFrame(go) : 0; }; spin = requestAnimationFrame(go); };
  const resetView = () => { stopSpin(); const y0 = yaw, p0 = pitch, t0 = performance.now(); const go = t => { const e = ease(Math.min(1, (t - t0) / 650)); yaw = y0 + (YAW0 - y0) * e; pitch = p0 + (PIT0 - p0) * e; clampV();
      if (e >= 1) { yaw = YAW0; pitch = PIT0; } if (last) paintDyn(last); spin = e < 1 ? requestAnimationFrame(go) : 0; }; spin = requestAnimationFrame(go); };
  root.addEventListener("dblclick", ev => { if (lay !== "grid" && ev.target.closest && ev.target.closest(".fm-3b, .fm-3s, .fm-nb, .fm-ns")) resetView(); });
  root.addEventListener("pointerdown", ev => { if (lay === "grid" || !(ev.target.closest && ev.target.closest(".fm-3b, .fm-3s, .fm-nb, .fm-ns"))) return; stopSpin();
    drag = {x: ev.clientX, y: ev.clientY, yaw, pitch, moved: false, lx: ev.clientX, ly: ev.clientY, t: performance.now(), vy: 0, vp: 0}; });
  window.addEventListener("pointermove", ev => { if (!drag) return; const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true; if (!drag.moved) return;
    const t = performance.now(), dt = Math.max(1, t - drag.t); drag.vy = .6 * drag.vy + .4 * (ev.clientX - drag.lx) * .35 / dt; drag.vp = .6 * drag.vp - .4 * (ev.clientY - drag.ly) * .3 / dt; drag.t = t; drag.lx = ev.clientX; drag.ly = ev.clientY;
    root.classList.add("fm-grabbing"); yaw = drag.yaw + dx * .35; pitch = drag.pitch - dy * .3; clampV(); hov = -1; later(); });
  window.addEventListener("pointerup", () => { if (drag && drag.moved) { swallow = true; if (performance.now() - drag.t < 90 && Math.hypot(drag.vy, drag.vp) > .02) coast(drag.vy, drag.vp); }
    root.classList.remove("fm-grabbing"); drag = null; setTimeout(() => { swallow = false; }, 0); });
  mL = wireChips(root, "lay", v => { lay = v; built3 = ""; builtN = ""; hov = -1; user = true; api.paint(); sayNow(); }); mL(lay);
  mI = wireChips(root, "im", v => { img = v; built = ""; rfAt = -1; user = true; api.paint(); sayNow(); }); mI(img);
  sl = wireSlider(root, "fv1-l", {min: 0, max: 4, value: 0, step: 1, fmt: v => ST[Math.round(v)].id, onInput: v => { stg = Math.round(v); sel = -1; hov = -1; rfAt = -1; user = true; api.paint(); sayNow(); }});
  api.paint();
}
