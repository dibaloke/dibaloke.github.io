const MATH = {};
let kits;

export async function loadMath() {
  if (Object.keys(MATH).length) return;
  const { default: math } = await import("./math.js");
  Object.assign(MATH, math);
}

export function getKits(slide) {
  if (!kits) kits = createKits();
  const host = (id, className) => slide.id === id
    ? slide.querySelector(`[data-ddp-scene="${id}"] .${className}`)
    : null;
  return { P: { ...kits.P, host }, C: kits.C };
}

function createKits() {
  /* NORMS:KIT what the scenes share: the reference deck's clock and controls (scKit), plus sliders,
       dials, heat cells, small plots and formulas. Each scene below fills one empty host group in its stage. */
    const P = (() => {
      const K = window.scKit;
      if (!K) return null;

      const tex = K.texOf(MATH);
      /* tx: any TeX string written literally as tx("...") in a scene file is rendered at build time; the key is the TeX itself */
      const tx = (s, x, base, size, color, anchor = "start") => MATH[s] ? tex(s, +x, +base, size, color, anchor) : K.sans(x, base, s, size, color, anchor === "start" ? "" : "text-anchor:" + anchor);
      const {cl, ease, f1, sans, mono, INK, MUTED} = K;
      // [light, edge, dark, main] for blue, teal, amber, purple, red, neutral
      const TONE = {b: ["#edf3fc", "#9fb6d6", "#2f4f7f", "#426da9"], t: ["#ecf7f5", "#a9d3cf", "#287a78", "#348b88"], a: ["#fbf3e9", "#dcc1a1", "#8f6126", "#b98343"],
                    p: ["#f3eef9", "#c2b2d5", "#6a4a96", "#8565ac"], r: ["#fbe9df", "#e0b8a4", "#a8532f", "#a8532f"], n: ["#f4f7fb", "#d6deea", "#253850", "#718198"]};
      const lerp = (a, b, t) => a + (b - a) * t;
      const seg = (p, a, b) => cl((p - a) / (b - a));
      const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
      const op = v => f1(cl(v) * 100) / 100;
      const fmt = (v, d = 0) => Number(v).toLocaleString("en-US", {maximumFractionDigits: d, minimumFractionDigits: d});
      const hex = h => h[0] === "#" ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) : h.match(/\d+/g).map(Number);
      const mix = (a, b, t) => { const A = hex(a), B = hex(b); return "rgb(" + A.map((v, i) => Math.round(lerp(v, B[i], cl(t)))).join(",") + ")"; };
      const div = v => v >= 0 ? mix("#ffffff", "#2f5fa5", v) : mix("#ffffff", "#b9602f", -v);      // diverging fill for values in [-1, 1]
      const head = (x, y, s, size = 16.5, fill = INK, extra = "") => sans(x, y, s, size, fill, "font-weight:650;" + extra);
      const small = (x, y, s, size = 12.5, fill = MUTED, extra = "") => sans(x, y, s, size, fill, extra);
      const mid = "text-anchor:middle", end = "text-anchor:end";
      const line = (x1, y1, x2, y2, c, w = 1.4, extra = "") => `<path d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"${extra}/>`;
      const box = (x, y, w, h, tone = "n", rx = 10, sw = 1.4, extra = "") => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${rx}" fill="${TONE[tone][0]}" stroke="${TONE[tone][1]}" stroke-width="${sw}"${extra}/>`;
      const pill = (x, y, s, tone = "n", size = 12.5, h = 26, anchor = "start") => {
        const w = s.length * size * .56 + 22, x0 = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x;
        return box(x0, y, w, h, tone, h / 2, 1.2) + sans(x0 + w / 2, y + h / 2 + size * .36, esc(s), size, TONE[tone][2], "text-anchor:middle;font-weight:650");
      };
      /* a token drawn as a tile */
      const tile = (x, y, w, h, s, tone = "b", size = 16, o = 1, ring = 0) => {
        const T = TONE[tone], A = TONE.a;
        return `<g opacity="${op(o)}"><rect x="${f1(x)}" y="${f1(y + 2)}" width="${f1(w)}" height="${h}" rx="9" fill="${T[3]}" opacity=".12"/>`
          + `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${h}" rx="9" fill="${ring > 0 ? A[0] : T[0]}" stroke="${ring > 0 ? A[3] : T[1]}" stroke-width="${ring > 0 ? 2.2 : 1.4}"/>`
          + `<text class="ddp-mono" x="${f1(x + w / 2)}" y="${f1(y + h / 2 + size * .35)}" text-anchor="middle" style="font-size:${size}px;font-weight:600;fill:${ring > 0 ? A[2] : T[2]}">${esc(s)}</text></g>`;
      };
      /* a tile whose label is typeset math (tx key) */
      const ttile = (x, y, w, h, s, tone = "b", size = 17, o = 1) => tile(x, y, w, h, "", tone, size, o) + `<g opacity="${op(o)}">` + tx(s, x + w / 2, y + h / 2 + size * .33, size, TONE[tone][2], "middle") + `</g>`;
      const arrow = (x1, y1, x2, y2, c = "#9aa8bc", w = 1.8) => K.arrow(x1, y1, x2, y2, c, w);
      const tick = (x, y, tone = "t") => `<circle cx="${x}" cy="${y}" r="10" fill="${TONE[tone][3]}"/><path d="M${x - 5} ${y + .3}l3.5 3.6l6.4-7" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`;
      const cross = (x, y, tone = "r") => `<circle cx="${x}" cy="${y}" r="10" fill="${TONE[tone][3]}"/><path d="M${x - 4} ${y - 4}l8 8M${x + 4} ${y - 4}l-8 8" stroke="#fff" stroke-width="2.1" stroke-linecap="round"/>`;

      /* the four read-outs: one row of columns inside the playback panel, split by hairlines */
      const statCol = (x, y, cap) => sans(x + 24, y + 24, cap, 12.5, MUTED, "font-weight:600")
        + `<text class="ddp-label big" x="${x + 24}" y="${y + 60}" style="font-size:28px;fill:${INK}"></text><text class="ddp-small sub" x="${x + 24}" y="${y + 82}" style="font-size:12.5px;fill:${MUTED}"></text>`;
      const tiles4 = (id, y, caps) => caps.map((c, i) => statCol(30 + i * 235, y, c) + (i ? `<path d="M${30 + i * 235} ${y + 12}V${y + 88}" stroke="#e3e9f2" stroke-width="1.2"/>` : "")).join("");
      const bigs = root => { const big = [...root.querySelectorAll(".big")], sub = [...root.querySelectorAll(".sub")];
        return rows => rows.forEach(([n, t], i) => { big[i].textContent = n; sub[i].textContent = t; }); };

      /* option chips with text labels, laid out right to left from x = right */
      const chips = (attr, items, right, y, size = 13) => {
        let x = right; return [...items].reverse().map(([v, lab]) => { const w = lab.replace(/\$/g, "").length * size * .585 + 26; x -= w;
          const g = `<g class="tkl-opt" data-${attr}="${v}" role="button" tabindex="0"><rect x="${f1(x)}" y="${y}" width="${f1(w)}" height="28" rx="14"/><text class="ddp-tag" x="${f1(x + w / 2)}" y="${y + 19}" text-anchor="middle" style="font-size:${size}px;font-weight:650">${esc(lab)}</text></g>`;
          x -= 6; return g; }).join("");
      };
      const wireChips = (root, attr, fn) => {
        const all = [...root.querySelectorAll(`[data-${attr}]`)];
        const mark = v => all.forEach(c => c.classList.toggle("is-on", c.dataset[attr] === String(v)));
        all.forEach(c => K.press(c, () => { mark(c.dataset[attr]); fn(c.dataset[attr]); }));
        return mark;
      };

      /* a scene's frame: the shadow filter, the body, the bar (player controls or a slider bar) and four read-outs */
      /* NORMS r4: no read-out tiles under the controls. The numbers that matter are drawn in the figure, next to what they describe.
         The body card grows by EX, the figure moves down by DY inside it (the header row stays), and the control bar sits under the card. put() stays as a no-op. */
      const EX = 64, DY = 28;
      const shell = (root, id, body, caps, bar = "play") => {
        root.classList.add("sc-pl");
        const ctrl = bar === "play" ? K.controls(id, 456 + EX).replace(/^<rect[^>]*\/>/, "") : bar === "none" ? "" : `<g transform="translate(0 ${EX})">${bar}</g>`;
        root.innerHTML = K.defs(id) + body + (bar === "none" ? "" : K.card(id, 30, 456 + EX, 940, 56)) + ctrl;
        [...root.children].forEach(el => { const c = el.getAttribute("class") || "";
          if (el.tagName === "rect" && el.getAttribute("y") === "66" && el.getAttribute("height") === "380") el.setAttribute("height", 380 + EX);
          else if (/^h-/.test(c) || /\bpe-cell\b|\bpe-row\b/.test(c) || (/\bpe-sl\b/.test(c) && +el.dataset.cy > 130)) el.setAttribute("transform", `translate(0 ${DY})`); });
        return () => {};
      };

      /* a slider drawn inside the bar: label at x, a track, and the value at the right end (x + w) */
      const slider = (cls, x, y, w, label, lw, tone = "b") => {
        const T = TONE[tone], tx0 = x + lw, tx1 = x + w - 92, cy = y + 28;
        return `<g class="pe-sl ${cls}" role="slider" tabindex="0" aria-label="${esc(label)}" data-x0="${tx0}" data-x1="${tx1}" data-cy="${cy}">`
          + sans(x, cy + 5, esc(label), 14, INK, "font-weight:650")
          + `<rect x="${tx0}" y="${cy - 3}" width="${tx1 - tx0}" height="6" rx="3" fill="#e3e9f2"/><g class="pe-sl-marks"></g>`
          + `<rect class="pe-sl-fill" x="${tx0}" y="${cy - 3}" width="0" height="6" rx="3" fill="${T[3]}"/>`
          + `<g class="pe-sl-knob" transform="translate(${tx0} ${cy})"><circle r="11.5" fill="#fff" stroke="${T[3]}" stroke-width="2.6"/><circle r="4.2" fill="${T[3]}"/></g>`
          + `<text class="ddp-mono pe-sl-val" x="${x + w}" y="${cy + 5}" text-anchor="end" style="font-size:14.5px;font-weight:700;fill:${T[2]}"></text>`
          + `<rect class="pe-sl-hit" x="${tx0 - 16}" y="${y + 3}" width="${tx1 - tx0 + 32}" height="50" fill="transparent"/></g>`;
      };
      /* o: {min, max, value, step | stops, log, fmt, onInput, marks: [[value, label]]} */
      const wireSlider = (root, cls, o) => {
        const g = root.querySelector("." + cls), svg = root.ownerSVGElement || root.closest("svg"), x0 = +g.dataset.x0, x1 = +g.dataset.x1, cy = +g.dataset.cy;
        const knob = g.querySelector(".pe-sl-knob"), fill = g.querySelector(".pe-sl-fill"), val = g.querySelector(".pe-sl-val"), hit = g.querySelector(".pe-sl-hit");
        const S = o.stops, toT = v => { if (o.even && S) { let i = 0; while (i < S.length - 2 && v > S[i + 1]) i++; return (i + cl((v - S[i]) / (S[i + 1] - S[i]))) / (S.length - 1); }
          return o.log ? Math.log(v / o.min) / Math.log(o.max / o.min) : (v - o.min) / (o.max - o.min); };
        const snap = v => { if (o.stops) return o.stops.reduce((a, b) => Math.abs(toT(b) - toT(v)) < Math.abs(toT(a) - toT(v)) ? b : a);
          const st = o.step || 1; return Math.max(o.min, Math.min(o.max, Math.round(v / st) * st)); };
        const fromT = t => o.even && S ? S[Math.round(t * (S.length - 1))] : snap(o.log ? o.min * Math.pow(o.max / o.min, t) : o.min + t * (o.max - o.min));
        let v = o.value;
        if (o.marks) g.querySelector(".pe-sl-marks").innerHTML = o.marks.map(([m, lab]) => { const x = x0 + cl(toT(m)) * (x1 - x0);
          return `<path d="M${f1(x)} ${cy - 7}v14" stroke="${o.markColor || "#b9c5d6"}" stroke-width="1.6" stroke-linecap="round"/>` + (lab ? sans(f1(x), cy + 22, esc(lab), 10.5, MUTED, mid) : ""); }).join("");
        const draw = () => { const x = x0 + cl(toT(v)) * (x1 - x0); knob.setAttribute("transform", `translate(${f1(x)} ${cy})`); fill.setAttribute("width", f1(Math.max(0, x - x0)));
          val.textContent = o.fmt ? o.fmt(v) : v; g.setAttribute("aria-valuenow", v); g.setAttribute("aria-valuetext", val.textContent); };
        const set = (nv, quiet) => { if (nv === v && !quiet) return; v = nv; draw(); if (!quiet && o.onInput) o.onInput(v); };
        const at = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse()); set(fromT(cl((q.x - x0) / (x1 - x0)))); };
        hit.style.cursor = "ew-resize"; hit.style.touchAction = "none";
        hit.addEventListener("pointerdown", e => { e.stopPropagation(); e.preventDefault(); hit.setPointerCapture(e.pointerId); g.classList.add("is-drag"); at(e); g.focus({preventScroll: true}); });
        hit.addEventListener("pointermove", e => { if (hit.hasPointerCapture(e.pointerId)) at(e); });
        const up = e => { g.classList.remove("is-drag"); if (hit.hasPointerCapture(e.pointerId)) hit.releasePointerCapture(e.pointerId); };
        hit.addEventListener("pointerup", up); hit.addEventListener("pointercancel", up);
        g.addEventListener("click", e => e.stopPropagation());
        g.addEventListener("keydown", e => {
          const dir = {ArrowRight: 1, ArrowUp: 1, PageUp: 1, ArrowLeft: -1, ArrowDown: -1, PageDown: -1}[e.key];
          if (!dir && e.key !== "Home" && e.key !== "End") return;
          e.preventDefault(); e.stopPropagation();
          if (e.key === "Home") return set(o.stops ? o.stops[0] : o.min);
          if (e.key === "End") return set(o.stops ? o.stops[o.stops.length - 1] : o.max);
          if (o.stops) { const i = o.stops.indexOf(snap(v)); set(o.stops[Math.max(0, Math.min(o.stops.length - 1, i + dir))]); }
          else set(Math.max(o.min, Math.min(o.max, snap(v + dir * (o.key || o.step || 1)))));
        });
        g.setAttribute("aria-valuemin", o.min); g.setAttribute("aria-valuemax", o.max);
        draw();
        const replay = root.closest(".slide").querySelector(".ddp-replay"), stage = root.closest(".ddp-stage");
        if (replay) replay.addEventListener("click", () => { if (!stage.hasAttribute("hidden")) set(o.value); });
        return {get: () => v, set};
      };

      /* a dial: a ring, the arc of angles already covered (cover in radians, >= 2π means the whole ring), and a hand at angle a */
      const dial = (cx, cy, r, a, tone = "b", cover = null, warn = false) => {
        const T = TONE[warn ? "r" : tone], P = (ang, rr = r) => [cx + rr * Math.cos(ang), cy - rr * Math.sin(ang)];
        let o = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="#dbe3ee" stroke-width="1.4"/>`;
        if (cover != null) {
          if (cover >= 2 * Math.PI - 1e-6) o += `<circle cx="${cx}" cy="${cy}" r="${r - 5}" fill="none" stroke="${TONE[tone][1]}" stroke-width="8" opacity=".55"/>`;
          else if (cover > 0) { const [x1, y1] = P(0, r - 5), [x2, y2] = P(cover, r - 5);
            o += `<path d="M${f1(x1)} ${f1(y1)}A${r - 5} ${r - 5} 0 ${cover > Math.PI ? 1 : 0} 0 ${f1(x2)} ${f1(y2)}" fill="none" stroke="${TONE[tone][1]}" stroke-width="8" opacity=".55"/>`; }
        }
        const [hx, hy] = P(a, r - 12);
        o += `<path d="M${cx} ${cy}L${f1(hx)} ${f1(hy)}" stroke="${T[3]}" stroke-width="3.2" stroke-linecap="round"/><circle cx="${f1(hx)}" cy="${f1(hy)}" r="4.6" fill="${T[3]}"/><circle cx="${cx}" cy="${cy}" r="3.6" fill="${INK}"/>`;
        return o;
      };

      /* a small plot frame; X and Y map data to the frame */
      let clipN = 0, curClip = "";
      const frame = (x, y, w, h, xr, yr, opt = {}) => {
        const X = v => x + (opt.xlog ? Math.log(v / xr[0]) / Math.log(xr[1] / xr[0]) : (v - xr[0]) / (xr[1] - xr[0])) * w;
        const Y = v => y + h - (opt.ylog ? Math.log(v / yr[0]) / Math.log(yr[1] / yr[0]) : (v - yr[0]) / (yr[1] - yr[0])) * h;
        curClip = "pe-fc-" + (++clipN);
        let o = `<clipPath id="${curClip}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/></clipPath><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#fbfcfe" stroke="#e3e9f2" stroke-width="1.2"/>`;
        (opt.yt || []).forEach(([v, lab]) => { o += line(x, Y(v), x + w, Y(v), "#e8edf4", 1) + small(x - 8, Y(v) + 4, lab, 11, MUTED, end); });
        (opt.xt || []).forEach(([v, lab]) => { o += line(X(v), y + h, X(v), y + h + 5, "#b9c5d6", 1.2) + small(X(v), y + h + 18, lab, 11, MUTED, mid); });
        if (opt.xl) o += small(x + w, y + h + 34, opt.xl, 11.5, MUTED, end);
        if (opt.yl) o += small(x, y - 10, opt.yl, 11.5, MUTED);
        return {o, X, Y};
      };
      const path = (pts, c, w = 2.2, extra = "") => pts.length ? `<path d="${pts.map((p, i) => (i ? "L" : "M") + f1(p[0]) + " " + f1(p[1])).join("")}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${curClip ? ` clip-path="url(#${curClip})"` : ""}${extra}/>` : "";

      /* Any SVG text in a scene may hold $TeX$ segments (narration, read-outs, labels). Each such text is hidden and drawn
         again beside itself as plain-text pieces and MathJax pieces laid out in a row. It runs whenever a scene redraws,
         a read-out changes, or a hidden stage is shown (widths can only be measured once the text is visible). */
      const NS = "http://www.w3.org/2000/svg", hasM = s => /\$[^$]+\$|\^\{/.test(s);
      /* a plain piece may hold ^{...}: set it as a raised, smaller tspan */
      const setSup = (c, p) => { if (!/\^\{/.test(p)) { c.textContent = p; return; }
        p.split(/\^\{([^}]*)\}/).forEach((q, i) => { if (!q) return; if (!(i % 2)) { c.appendChild(document.createTextNode(q)); return; }
          const s = document.createElementNS(NS, "tspan"); s.setAttribute("dy", "-.62em"); s.setAttribute("font-size", "70%"); s.textContent = q; c.appendChild(s);
          const z = document.createElementNS(NS, "tspan"); z.setAttribute("dy", ".434em"); z.textContent = "\u200b"; c.appendChild(z); }); };
      const render = t => {
        const src = t.textContent;
        if (t._mtSrc === src && t._mtG && t._mtG.isConnected) return;
        if (t.closest("[hidden]")) return;                                   // measure later, when it is shown
        if (!t._mtG || !t._mtG.isConnected) { t._mtG = document.createElementNS(NS, "g"); t._mtG.setAttribute("class", "mt-r"); t.after(t._mtG); }
        const g = t._mtG; g.textContent = ""; t._mtSrc = src;
        if (!hasM(src)) { t.style.visibility = ""; return; }
        t.style.visibility = "hidden";
        const cs = getComputedStyle(t), size = parseFloat(cs.fontSize) || 14, anchor = cs.textAnchor, fill = cs.fill;
        const x = parseFloat(t.getAttribute("x")) || 0, y = parseFloat(t.getAttribute("y")) || 0, items = [];
        src.split(/\$([^$]+)\$/).forEach((p, i) => { if (!p) return;
          const m = i % 2 ? MATH[p] : null;
          if (i % 2 && !m) console.error("pe: no TeX for " + p);
          if (!m) { const c = t.cloneNode(false); c.removeAttribute("id"); setSup(c, p); c.style.visibility = "visible"; c.style.whiteSpace = "pre"; c.style.textAnchor = "start"; g.appendChild(c); items.push([c, null]); return; }
          const kk = size / 1000, s = document.createElementNS(NS, "svg");
          s.setAttribute("viewBox", m.vb.join(" ")); s.setAttribute("width", f1(m.vb[2] * kk)); s.setAttribute("height", f1(m.vb[3] * kk)); s.setAttribute("y", f1(y + m.vb[1] * kk));
          s.setAttribute("overflow", "visible"); s.style.color = fill; s.innerHTML = m.inner; g.appendChild(s); items.push([s, m.vb[2] * kk]); });
        const ws = items.map(([el, w]) => w != null ? w : el.getComputedTextLength()), total = ws.reduce((a, b) => a + b, 0);
        let cx = anchor === "middle" ? x - total / 2 : anchor === "end" ? x - total : x;
        items.forEach(([el], i) => { el.setAttribute("x", f1(cx)); cx += ws[i]; });
      };
      const scan = n => { if (!n || n.nodeType !== 1 || (n.closest && n.closest(".mt-r"))) return;
        const one = t => { if (t._mtSrc !== undefined || hasM(t.textContent)) render(t); };
        if (n.tagName === "text") one(n); else n.querySelectorAll("svg.ddp-scene text").forEach(t => { if (!t.closest(".mt-r")) one(t); });
        if (n.closest && n.tagName !== "text") { const t = n.closest("text"); if (t) one(t); } };
      new MutationObserver(ms => ms.forEach(m => scan(m.target.nodeType === 3 ? m.target.parentNode : m.target)))
        .observe(document.body, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["hidden"]});
      setTimeout(() => scan(document.body), 0);

      /* shared by the attention scenes */
      const cells = (x, y, v, w = 26, h = 22, gap = 4, txt = true, size = 10.5) => v.map((a, j) => `<rect x="${f1(x + j * (w + gap))}" y="${f1(y)}" width="${w}" height="${h}" rx="4" fill="${div(Math.max(-1, Math.min(1, a)))}" stroke="#d6deea"/>`
        + (txt ? mono(f1(x + j * (w + gap) + w / 2), f1(y + h / 2 + size * .36), Math.abs(a) < .005 ? "0.0" : Math.abs(a) < .1 ? a.toFixed(2) : a.toFixed(1), size, Math.abs(a) > .6 ? "#fff" : INK, mid) : "")).join("");
      const ph_ = (a, k) => i => k < i ? 0 : k > i ? 1 : ease(seg(a.p(i), 0, .75));
      const gop = (e, s) => e > 0 ? `<g opacity="${op(e)}">${s}</g>` : "";
      /* a small matrix: n × m cells of size c at (x, y); val(i, j) -> [fill, label, label colour] */
      const mat = (x, y, n, m, c, val, labSize = 11) => { let o = "";
        for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const [fill, lab, col] = val(i, j);
          o += `<rect x="${f1(x + j * c + .6)}" y="${f1(y + i * c + .6)}" width="${f1(Math.max(.6, c - 1.2))}" height="${f1(Math.max(.6, c - 1.2))}" rx="${c > 20 ? 5 : c > 8 ? 2 : .8}" fill="${fill}"${c > 8 ? ' stroke="#e3e9f2" stroke-width=".8"' : ""}/>`
            + (lab !== "" && lab != null ? mono(f1(x + j * c + c / 2), f1(y + i * c + c / 2 + labSize * .36), lab, labSize, col || INK, mid) : ""); }
        return o; };
      /* a tensor drawn as a block: w × h box, shape label inside (typeset if it holds $), name above */
      const blk = (x, y, w, h, tone, shape, name = "", o = 1, size = 13) => gop(o, `<rect x="${f1(x)}" y="${f1(y + 3)}" width="${f1(w)}" height="${f1(h)}" rx="8" fill="${TONE[tone][3]}" opacity=".13"/>`
        + `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="8" fill="${TONE[tone][0]}" stroke="${TONE[tone][1]}" stroke-width="1.5"/>`
        + (shape ? mono(f1(x + w / 2), f1(y + h / 2 + size * .36), shape, size, TONE[tone][2], mid + ";font-weight:650") : "")
        + (name ? sans(f1(x), f1(y - 8), name, 12.5, TONE[tone][2], "font-weight:650") : ""));
      /* a stack of k blocks drawn with an offset, for heads or batches */
      const stack = (x, y, w, h, tone, k, dx = 6, dy = -6, o = 1) => gop(o, Array.from({length: k}, (_, i) => k - 1 - i).map(i => `<rect x="${f1(x + i * dx)}" y="${f1(y + i * dy)}" width="${f1(w)}" height="${f1(h)}" rx="7" fill="${i ? "#fff" : TONE[tone][0]}" stroke="${TONE[tone][1]}" stroke-width="1.3"/>`).join(""));
      const bytes = b => b >= 2 ** 40 ? (b / 2 ** 40).toFixed(b >= 10 * 2 ** 40 ? 0 : 1) + " TB" : b >= 2 ** 30 ? (b / 2 ** 30).toFixed(b >= 10 * 2 ** 30 ? 0 : 1) + " GB" : b >= 2 ** 20 ? (b / 2 ** 20).toFixed(b >= 10 * 2 ** 20 ? 0 : 1) + " MB" : b >= 1024 ? (b / 1024).toFixed(b >= 10240 ? 0 : 1) + " KB" : Math.round(b) + " B";
      const big = v => v >= 1e15 ? (v / 1e15).toFixed(v >= 1e16 ? 0 : 1) + "P" : v >= 1e12 ? (v / 1e12).toFixed(v >= 1e13 ? 0 : 1) + "T" : v >= 1e9 ? (v / 1e9).toFixed(v >= 1e10 ? 0 : 1) + "B" : v >= 1e6 ? (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + "M" : v >= 1e4 ? (v / 1e3).toFixed(0) + "K" : fmt(v);

      return {cells, ph_, gop, mat, blk, stack, bytes, big, K, TONE, MATH, tex, tx, TX: s => s, cl, ease, f1, sans, mono, INK, MUTED, lerp, seg, esc, op, fmt, mix, div, head, small, mid, end, line, box, pill, tile, arrow, tick, cross,
              ttile, tiles4, bigs, chips, wireChips, shell, slider, wireSlider, dial, frame, path};
    })();
    /* CN:K cube blocks in the oblique view of the CNN notes (dibalokechanda.github.io/CNNs): a block of cubes seen from the front with its top and right faces.
       Every cube is one number; the numbers go on the front faces, which are true squares in this view. */
    const C = (() => {
      const {f1, mix, mono, mid} = P;
      const DX = .42, DY = -.3, LINE = "#27313f";
      const COL = {inp: "#d9e6f7", ker: "#bfe6c5", win: "#c6ebcc", out0: "#fbf8f0", out1: "#bfe6c5", outN: "#3fb65c", prod: "#ffffff"};
      const DEFS = `<defs><pattern id="cn-dots" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".85" fill="#2f8f4a" opacity=".5"/></pattern><pattern id="cn-dots-n" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".85" fill="#27313f" opacity=".3"/></pattern></defs>`;
      const nm = v => (v < 0 ? "−" : "") + Math.abs(v);
      const top = c => mix(c, "#ffffff", .38), side = c => mix(c, "#56637a", .3);
      /* (ox, oy): top-left corner of the front face. col(i, j, k): fill of the cube in column i, row j, layer k (k = 0 is the front).
         o.num(i, j): text on a front face; o.dots(i, j, k): dotted like a kernel; o.attr(i, j): attributes of a front cube's group; o.ink(i, j): text colour; o.dz: how deep one layer is, in cubes */
      const block = (ox, oy, nx, ny, nz, s, col, o = {}) => { const dx = s * DX * (o.dz || 1), dy = s * DY * (o.dz || 1), sw = o.sw || 1, dots = o.dots || (() => false); let h = "";
        const face = (d, c, dt) => `<path d="${d}" fill="${c}" stroke="${LINE}" stroke-width="${sw}" stroke-linejoin="round"/>` + (dt ? `<path d="${d}" fill="url(#${o.pat || "cn-dots"})"/>` : "");
        for (let k = nz - 1; k >= 0; k--) for (let i = 0; i < nx; i++) h += face(`M${f1(ox + i * s + k * dx)} ${f1(oy + k * dy)}l${f1(dx)} ${f1(dy)}h${s}l${f1(-dx)} ${f1(-dy)}Z`, top(col(i, 0, k)), dots(i, 0, k));
        for (let k = nz - 1; k >= 0; k--) for (let j = 0; j < ny; j++) h += face(`M${f1(ox + nx * s + k * dx)} ${f1(oy + j * s + k * dy)}l${f1(dx)} ${f1(dy)}v${s}l${f1(-dx)} ${f1(-dy)}Z`, side(col(nx - 1, j, k)), dots(nx - 1, j, k));
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = ox + i * s, y = oy + j * s, t = o.num ? o.num(i, j) : null;
          h += `<g${o.attr ? " " + o.attr(i, j) : ""}>` + face(`M${f1(x)} ${f1(y)}h${s}v${s}h${-s}Z`, col(i, j, 0), dots(i, j, 0))
            + (t != null ? mono(f1(x + s / 2), f1(y + s / 2 + 4.6), t, o.fs || 13, o.ink ? o.ink(i, j) : "#1f2937", mid + ";font-weight:650;pointer-events:none") : "") + `</g>`; }
        return h; };
      /* a flat grid of number cells: the worked row under the blocks */
      const flat = (x, y, v, s, fill, o = {}) => v.map((row, j) => row.map((u, i) => { const d = `x="${f1(x + i * s)}" y="${f1(y + j * s)}" width="${s}" height="${s}"`;
        return `<rect ${d} fill="${typeof fill === "function" ? fill(u, i, j) : fill}" stroke="${LINE}" stroke-width="1"/>` + (o.dots ? `<rect ${d} fill="url(#cn-dots)"/>` : "")
          + mono(f1(x + i * s + s / 2), f1(y + j * s + s / 2 + 4.4), nm(u), o.fs || 12.5, o.ink ? o.ink(u) : "#1f2937", mid + ";font-weight:650"); }).join("")).join("");
      /* shared by the later scene files: six channel colours, an arrow, and a block that an operation is filling (win = the cubes the kernel covers now) */
      const FC = [["#bfe6c5", "#23863f"], ["#f9d6b3", "#a85a16"], ["#f6c3cb", "#a8324a"], ["#d9cbf2", "#63489f"], ["#fbedab", "#7d6500"], ["#d7dbe1", "#4b5563"]], EMPTY = "#fbf8f0", G2 = "#23863f";
      const arrow = (x1, x2, y) => `<path d="M${f1(x1)} ${f1(y)}H${f1(x2 - 8)}" stroke="#7a8799" stroke-width="1.5"/><path d="M${f1(x2)} ${f1(y)}l-9 -4.6v9.2Z" fill="#7a8799"/>`;
      const stage = (x, y, nx, ny, nz, s, base, fillN, win, o = {}) => { const inW = (i, j) => !!win && i >= win[0] && i < win[0] + win[2] && j >= win[1] && j < win[1] + win[3], n = Math.floor(fillN);
        return block(x, y, nx, ny, nz, s, (i, j) => { const q = j * nx + i, c = q < n ? base : q === n ? mix(EMPTY, base, fillN - n) : EMPTY; return inW(i, j) ? mix(c, "#3fb65c", .45) : c; }, Object.assign({sw: .8, dots: inW}, o, o.num ? {num: (i, j) => j * nx + i < n ? o.num(i, j) : null} : {}))
          + (win ? `<rect x="${f1(x + win[0] * s)}" y="${f1(y + win[1] * s)}" width="${win[2] * s}" height="${win[3] * s}" fill="none" stroke="${G2}" stroke-width="2.6"/>` : ""); };
      /* the caption of a block: centred over its top edge and 9 above it. One rule for every block of the deck, so that no caption sits in a place of its own.
         nz: how deep the block is, in cubes (0 for a flat grid of cells) */
      const cap = (ox, oy, nx, nz, s, t, fill, size = 12.5) => P.small(f1(ox + nx * s / 2 + nz * s * DX), f1(oy + nz * s * DY - 9), t, size, fill, "text-anchor:middle;font-weight:650");
      const rnd = s => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
      const X3 = [0, 1, 2].map(k => [0, 1, 2, 3].map(j => [0, 1, 2, 3, 4].map(i => Math.floor(rnd(k * 31 + j * 7 + i + 3) * 3))));
      const X4 = [0, 1, 2, 3].map(k => [0, 1, 2, 3].map(j => [0, 1, 2, 3, 4].map(i => Math.floor(rnd(k * 29 + j * 11 + i + 7) * 3))));
      return {block, flat, nm, COL, DEFS, DX, DY, LINE, FC, EMPTY, G2, arrow, stage, cap, rnd, X3, X4};
    })();
  return { P, C };
}
