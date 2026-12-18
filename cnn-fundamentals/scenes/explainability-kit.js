import {getKits} from "./kit.js";
export function getExplainabilityKit(slide) {
return (() => {
      const P = getKits(slide).P;
      if (!P) return;
      const {f1, mix, small, mono, MUTED, INK, mid, end} = P;
      const VIR = [[0.267, 0.005, 0.329], [0.283, 0.1, 0.422], [0.277, 0.185, 0.49], [0.254, 0.265, 0.53], [0.222, 0.339, 0.549], [0.191, 0.407, 0.556], [0.164, 0.471, 0.558], [0.139, 0.534, 0.555], [0.121, 0.596, 0.544], [0.135, 0.659, 0.518], [0.208, 0.719, 0.473], [0.328, 0.774, 0.407], [0.478, 0.821, 0.318], [0.647, 0.858, 0.21], [0.825, 0.885, 0.106], [0.993, 0.906, 0.144]];
      const INF = [[0.001, 0.0, 0.014], [0.047, 0.03, 0.15], [0.142, 0.046, 0.309], [0.258, 0.039, 0.406], [0.367, 0.072, 0.432], [0.472, 0.111, 0.428], [0.578, 0.148, 0.404], [0.683, 0.19, 0.361], [0.781, 0.24, 0.302], [0.865, 0.317, 0.226], [0.929, 0.411, 0.145], [0.97, 0.522, 0.058], [0.987, 0.645, 0.04], [0.979, 0.775, 0.176], [0.95, 0.903, 0.38], [0.988, 0.998, 0.645]];
      const cl = (v, a, b) => Math.max(a, Math.min(b, v));
      const ramp = (S, t) => { t = cl(t, 0, 1) * (S.length - 1); const i = Math.min(S.length - 2, Math.floor(t)), u = t - i, a = S[i], b = S[i + 1];
        return "#" + [0, 1, 2].map(j => Math.round(255 * (a[j] + (b[j] - a[j]) * u)).toString(16).padStart(2, "0")).join(""); };
      const BLU = "#2563eb", RED = "#dc2626";
      const div = t => t >= 0 ? mix("#ffffff", RED, cl(t, 0, 1) * .92) : mix("#ffffff", BLU, cl(-t, 0, 1) * .92);
      const R = (x, y, w, h, fill, extra = "") => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, w))}" height="${f1(Math.max(0, h))}" fill="${fill}"${extra}/>`;
      const arrow = (x1, y1, x2, y2, c = "#9aa3b5", w = 1.4, dash = "") => { const a = Math.atan2(y2 - y1, x2 - x1), hx = x2 - 7 * Math.cos(a), hy = y2 - 7 * Math.sin(a);
        return `<path d="M${f1(x1)} ${f1(y1)}L${f1(hx)} ${f1(hy)}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ""}/><path d="M${f1(x2)} ${f1(y2)}L${f1(hx - 3.6 * Math.sin(a))} ${f1(hy + 3.6 * Math.cos(a))}L${f1(hx + 3.6 * Math.sin(a))} ${f1(hy - 3.6 * Math.cos(a))}Z" fill="${c}"/>`; };
      const grid = (x, y, s, vals, hw, col, frac = 1) => { const c = s / hw, n = Math.round(frac * hw * hw); let o = R(x, y, s, s, "#f4f5f8");
        for (let j = 0; j < n; j++) o += R(x + (j % hw) * c, y + Math.floor(j / hw) * c, c + .3, c + .3, col(vals[j]));
        return o + R(x, y, s, s, "none", ` stroke="#4b5a70" stroke-width=".9"`); };
      const fs = v => { if (v === null || v === undefined || Number.isNaN(v)) return "–"; const a = Math.abs(v); if (!a) return "0"; if (a >= .01) return v.toFixed(3); if (a >= .001) return v.toFixed(4);
        const e = Math.floor(Math.log10(a)); return `${(v / 10 ** e).toFixed(1)}e${e}`; };
      const table = j => INF.map(c => c[j]).join(" ");
      const filters = p => `<filter id="${p}-inf" color-interpolation-filters="sRGB"><feComponentTransfer>${[0, 1, 2].map(j => `<feFunc${"RGB"[j]} type="table" tableValues="${table(j)}"/>`).join("")}</feComponentTransfer></filter>`
        + `<filter id="${p}-infa" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  .82 0 0 0 0"/><feComponentTransfer>${[0, 1, 2].map(j => `<feFunc${"RGB"[j]} type="table" tableValues="${table(j)}"/>`).join("")}</feComponentTransfer></filter>`;
      /* an image: plain, coloured by inferno, or as an inferno overlay; pixelated for coarse maps */
      const img = (href, x, y, w, h, opt = {}) => `<image href="${href}" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" preserveAspectRatio="none"${opt.f ? ` filter="url(#${opt.f})"` : ""}${opt.px ? ` style="image-rendering:pixelated"` : ""}${opt.o !== undefined ? ` opacity="${f1(opt.o)}"` : ""}/>`;
      const frame = (x, y, w, h) => R(x, y, w, h, "none", ` stroke="#4b5a70" stroke-width=".9"`);
      /* a line chart: series [{v: [...], c, w, dash, label}], x from 0 to 1 over the points */
      const chart = (x, y, w, h, series, o = {}) => { const n = series[0].v.length, ymax = o.ymax === undefined ? 1 : o.ymax, ymin = o.ymin || 0, X = i => x + w * i / (n - 1),
        Y = v => y + h - h * cl((v - ymin) / (ymax - ymin), 0, 1);
        let s = R(x, y, w, h, "#ffffff", ` stroke="#d9deea"`);
        (o.yv || [ymin, (ymin + ymax) / 2, ymax]).forEach(v => { s += `<path d="M${x} ${f1(Y(v))}h${w}" stroke="${v === 0 && ymin < 0 ? "#c8d0dd" : "#eef1f6"}"/>` + mono(x - 6, Y(v) + 4, v.toFixed(o.yd === undefined ? 1 : o.yd), 10.5, MUTED, end); });
        if (o.xl) o.xl.forEach((l, i) => { s += mono(X(i), y + h + 15, l, 10.5, o.xhi === i ? INK : MUTED, mid + (o.xhi === i ? ";font-weight:700" : "")); });
        else (o.xt || [0, .5, 1]).forEach(t => { s += mono(x + w * t, y + h + 15, o.xf ? o.xf(t) : `${Math.round(t * 100)}%`, 10.5, MUTED, mid); });
        series.forEach(se => { const m = se.upto === undefined ? n : Math.max(1, Math.round(se.upto * (n - 1)) + 1), pts = se.v.slice(0, m).map((v, i) => `${f1(X(i))} ${f1(Y(v === null ? 0 : v))}`);
          if (se.fill) s += `<path d="M${f1(X(0))} ${f1(Y(ymin))}L${pts.join("L")}L${f1(X(m - 1))} ${f1(Y(ymin))}Z" fill="${se.c}" fill-opacity=".08"/>`;
          s += `<path d="M${pts.join("L")}" fill="none" stroke="${se.c}" stroke-width="${se.w || 2}"${se.dash ? ` stroke-dasharray="${se.dash}"` : ""} stroke-linejoin="round"/>`;
          if (se.dot) se.v.slice(0, m).forEach((v, i) => { s += `<circle cx="${f1(X(i))}" cy="${f1(Y(v === null ? 0 : v))}" r="3" fill="${se.c}"/>`; }); });
        return s; };
      const keyRow = (x, y, cols, lab) => cols.map((cc, j) => R(x + j * 9, y - 9, 9, 10, cc)).join("") + small(x + cols.length * 9 + 6, y, lab, 10.5, MUTED);
      return  {VIR, INF, ramp, div, R, arrow, grid, fs, filters, img, frame, chart, keyRow, cl, BLU, RED, BR: "#b91c1c", BB: "#1d4ed8", OR: "#c2410c"};
    })();
}
