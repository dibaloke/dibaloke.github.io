/* Adapted from the user-provided AlphaFold 2 HTML deck, AF2:GEO.
 * Reuses its NeRF geometry, shaded/depth-sorted atoms, two-tone bonds,
 * dihedral planes/arcs, label placement and typeset SVG labels.
 * Only backbone torsions are exposed here. Omega follows residue i, matching
 * the simulator; the source deck labels AlphaFold's pre-omega convention.
 */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const G = {L:[1.461,1.526,1.329],A:[111.1,116.6,121.4],SC:{cb:[-.524,-.778,-1.208],b:[[1.5216,114],[1.5233,111.53],[1.5227,111.58],[1.4935,111.77]]},TC:{phi:'#5961d9',psi:'#248e83',omega:'#b28137'}};
/* vectors */
      const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
      const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const len = a => Math.hypot(a[0], a[1], a[2]), unit = a => mul(a, 1 / (len(a) || 1)), rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
      const dihedral = (a, b, c, d) => { const b0 = sub(a, b), b1 = unit(sub(c, b)), b2 = sub(d, c), v = sub(b0, mul(b1, dot(b0, b1))), w = sub(b2, mul(b1, dot(b2, b1)));
        return deg(Math.atan2(dot(cross(b1, v), w), dot(v, w))); };
      /* NeRF: atom d from a, b, c, the bond c-d, the angle b-c-d and the torsion a-b-c-d */
      const place = (a, b, c, l, th, chi) => { const bc = unit(sub(c, b)), n = unit(cross(sub(b, a), bc)), m = cross(n, bc);
        return add(c, add(mul(bc, -l * Math.cos(th)), add(mul(m, l * Math.sin(th) * Math.cos(chi)), mul(n, l * Math.sin(th) * Math.sin(chi))))); };
      const TYPE = k => k % 3;                                       /* 0 N, 1 C-alpha, 2 C' */
      const BL = [G.L[2], G.L[0], G.L[1]];                           /* the bond ending at an atom of this type: C'-N, N-CA, CA-C' */
      const BA = [rad(G.A[1]), rad(G.A[2]), rad(G.A[0])];            /* the angle at the atom before one of this type: at C', at N, at CA */
      /* tors[k] for k >= 3: the torsion that places atom k (k%3 = 0: psi of the residue before, 1: omega, 2: phi) */
      const build = tors => { const n = tors.length, P = [[0, 0, 0], [G.L[0], 0, 0]];
        P.push(add(P[1], [-G.L[1] * Math.cos(rad(G.A[0])), G.L[1] * Math.sin(rad(G.A[0])), 0]));
        for (let k = 3; k < n; k++) P.push(place(P[k - 3], P[k - 2], P[k - 1], BL[TYPE(k)], BA[TYPE(k)], rad(tors[k])));
        return P; };
      const torsFor = (nres, phi, psi, om = 180) => { const t = []; for (let k = 0; k < 3 * nres; k++) t.push(k < 3 ? 0 : TYPE(k) === 0 ? psi : TYPE(k) === 1 ? om : phi); return t; };
      const COL = ["N", "A", "C"], RADA = .40, TC = G.TC;
      const side = (P, chi) => { const N = P[3], CA = P[4], C = P[5], e1 = unit(sub(C, CA)), nv = sub(N, CA), e2 = unit(sub(nv, mul(e1, dot(nv, e1)))), e3 = cross(e1, e2);
        const CB = add(CA, add(mul(e1, G.SC.cb[0]), add(mul(e2, G.SC.cb[1]), mul(e3, G.SC.cb[2])))), A = [N, CA, CB];
        for (let k = 0; k < 4; k++) { const n = A.length, [l, th] = G.SC.b[k]; A.push(place(A[n - 3], A[n - 2], A[n - 1], l, rad(th), rad(chi[k]))); }
        return A.slice(2); };                                         /* CB, CG, CD, CE, NZ */
      const CHI = {}, BB = {phi: 5, psi: 6, omega: 7};   /* omega: peptide bond after the middle residue */
      const tval = (s, k) => k in CHI ? s.chi[CHI[k]] : s.tors[BB[k]];
      const tset = (s, k, v) => { if (k in CHI) s.chi[CHI[k]] = v; else s.tors[BB[k]] = v; };

      /* per-step state */
      const S = {};
      const state = st => { const v = st.querySelector(".ag-view"), mode = v.dataset.mode;
        if (S[mode]) return S[mode];
        const chain = mode === "chain", nres = chain ? 8 : 3;
        const s = {mode, chain, nres, tors: torsFor(nres, -120, 130), yaw: 0, pitch: 0, auto: false, t0: performance.now(), sel: mode === "len" ? 5 : mode === "ang" ? 5 : mode === "labels" ? -1 : 6,
                   anim: null, mixed: false, chi: [-65, 180, 180, 180]};
        if (chain) s.tors = torsFor(nres, -120, 130);
        const P = build(s.tors);
        /* a fixed frame from the starting chain: its end-to-end direction across, the first three atoms' plane as up */
        /* across: the end-to-end direction; up: in the plane of the first three atoms (the zigzag faces the viewer) */
        s.frame = P0 => { const u = unit(sub(P0[P0.length - 1], P0[0])), w = [0, 1, 0], vv = unit(sub(w, mul(u, dot(w, u)))); return [u, vv, cross(u, vv)]; };
        /* the fixed views: up is the chain's widest spread across its own axis (power iteration on the spread), so the zigzag lies flat */
        const pca = P0 => { const C0 = mul(P0.reduce((a, p) => add(a, p), [0, 0, 0]), 1 / P0.length), u = unit(sub(P0[P0.length - 1], P0[0]));
          const R = P0.map(p => { const q = sub(p, C0); return sub(q, mul(u, dot(q, u))); }); let vv = [0, 1, 0];
          for (let it = 0; it < 30; it++) { let acc = [0, 0, 0]; R.forEach(r => { acc = add(acc, mul(r, dot(r, vv))); }); vv = unit(sub(acc, mul(u, dot(acc, u)))); }
          return [u, vv, cross(u, vv)]; };
        s.F = chain ? s.frame(P) : pca(P); s.C = mul(P.reduce((a, p) => add(a, p), [0, 0, 0]), 1 / P.length);
        const ext = Math.max(...P.map(p => Math.abs(dot(sub(p, s.C), s.F[0])))) * 2 + 2.4;
        s.scale = Math.min(+v.dataset.w * .86 / ext, chain ? 34 : 92);
        /* with the side chain: centre the whole residue in the view and fit it, across and up, with room to turn it */
        if (mode === "three") { const A = P, W = +v.dataset.w, H = +v.dataset.h;
          const mid = (q) => (Math.max(...q) + Math.min(...q)) / 2, span = q => Math.max(...q) - Math.min(...q);
          /* roll the view about the line of sight to the angle that lets the residue fill the panel: the side chain leans instead of standing up */
          let best = null;
          for (let a = -70; a <= 70; a += 5) { const c = Math.cos(rad(a)), sn = Math.sin(rad(a)), f0 = add(mul(s.F[0], c), mul(s.F[1], -sn)), f1 = add(mul(s.F[0], sn), mul(s.F[1], c));
            const xs = A.map(p => dot(p, f0)), ys = A.map(p => dot(p, f1)), sc = Math.min(W * .86 / (span(xs) + 1.8), H * .86 / (span(ys) + 1.8));
            if (!best || sc > best.sc + .5) best = {sc, F: [f0, f1, s.F[2]], xs, ys}; }
          s.F = best.F; const zs = A.map(p => dot(p, s.F[2]));
          s.C = add(add(mul(s.F[0], mid(best.xs)), mul(s.F[1], mid(best.ys))), mul(s.F[2], mid(zs)));
          s.scale = Math.min(best.sc, 92); }
        return S[mode] = s; };

      /* drawing */
      const el = (tag, at) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); return e; };
      const r1 = v => Math.round(v * 10) / 10;
      const project = (s, v, P) => { const x = +v.dataset.x, y = +v.dataset.y, w = +v.dataset.w, h = +v.dataset.h;
        const F = s.chain ? s.frame(P) : s.F, C = s.chain ? mul(P.reduce((a, p) => add(a, p), [0, 0, 0]), 1 / P.length) : s.C;
        const cy = Math.cos(s.yaw), sy = Math.sin(s.yaw), cp = Math.cos(s.pitch), sp = Math.sin(s.pitch), cx0 = x + w / 2, cy0 = y + h / 2 - 6;
        return p => { const q = sub(p, C), a = dot(q, F[0]), b = dot(q, F[1]), c = dot(q, F[2]);
          const x1 = a * cy + c * sy, z1 = -a * sy + c * cy, y1 = b * cp - z1 * sp, z2 = b * sp + z1 * cp, k = 1 / (1 - z2 * .018);
          return [cx0 + x1 * s.scale * k, cy0 - y1 * s.scale * k, z2, k]; }; };
      const arrowHead = (g, x1, y1, x2, y2, col, sz = 9) => { const a = Math.atan2(y2 - y1, x2 - x1);
        g.appendChild(el("path", {d: `M${r1(x2)} ${r1(y2)}L${r1(x2 - sz * Math.cos(a - .45))} ${r1(y2 - sz * Math.sin(a - .45))}L${r1(x2 - sz * Math.cos(a + .45))} ${r1(y2 - sz * Math.sin(a + .45))}Z`, fill: col})); };
      const RED = "#d0493f";
      /* a plane through the bond b-c that holds the atom a (spanning the bond and a's side) */
      const plane = (g, pr, a, b, c, op, col = RED) => { const e = mul(sub(c, b), .3), sd = mul(sub(a, b), 1.25), b0 = sub(b, e), c0 = add(c, e), q = [b0, c0, add(c0, sd), add(b0, sd)].map(pr);
        g.appendChild(el("path", {d: "M" + q.map(p => `${r1(p[0])} ${r1(p[1])}`).join("L") + "Z", fill: col, "fill-opacity": op, stroke: col, "stroke-opacity": op * 2.2, "stroke-width": 1})); };
      /* the turn about the bond b-c from a's side to d's side, drawn at the bond's middle */
      const twist = (g, pr, a, b, c, d, rr = .78, col = RED, op = 1) => { const ax = unit(sub(c, b)), mid = mul(add(b, c), .5);
        const perp = p => unit(sub(sub(p, b), mul(ax, dot(sub(p, b), ax)))), u = perp(a), w = perp(d), v = cross(ax, u), ang = Math.atan2(dot(w, v), dot(w, u));
        const pts = []; for (let i = 0; i <= 24; i++) { const t = ang * i / 24; pts.push(pr(add(mid, mul(add(mul(u, Math.cos(t)), mul(v, Math.sin(t))), rr)))); }
        const gg = el("g", {opacity: op}); g.appendChild(gg);
        gg.appendChild(el("path", {d: "M" + pts.map(p => `${r1(p[0])} ${r1(p[1])}`).join("L"), fill: "none", stroke: col, "stroke-width": op < 1 ? 2 : 2.8, "stroke-linecap": "round"}));
        const a1 = pts[pts.length - 2], a2 = pts[pts.length - 1]; arrowHead(gg, a1[0], a1[1], a2[0], a2[1], col, op < 1 ? 8 : 10);
        return pts[12]; };
      const draw = st => { const s = state(st), v = st.querySelector(".ag-view"), sc = v.querySelector(".ag-scene"); if (!sc) return;
        const P = build(s.tors), pr = project(s, v, P), Q = P.map(pr), SD = [], QS = SD.map(pr);
        while (sc.firstChild) sc.removeChild(sc.firstChild);
        const under = el("g", {}), body = el("g", {}), over = el("g", {}); sc.appendChild(under); sc.appendChild(body); sc.appendChild(over);
        /* planes first */
        if (s.mode === "tor") { plane(under, pr, P[3], P[4], P[5], .2); plane(under, pr, P[6], P[5], P[4], .2); }
        const QUAD = s.mode === "three" ? {phi: [P[2], P[3], P[4], P[5]], psi: [P[3], P[4], P[5], P[6]], omega: [P[4], P[5], P[6], P[7]]} : null;
        if (s.mode === "three") { const sel = s.tsel || "psi", [a, b, c, d] = QUAD[sel]; plane(under, pr, a, b, c, .2, TC[sel]); plane(under, pr, d, c, b, .2, TC[sel]); }
        /* atoms and bonds, deepest first */
        const items = [];
        for (let k = 0; k < P.length; k++) items.push([Q[k][2], 1, k]);
        for (let k = 1; k < P.length; k++) items.push([(Q[k][2] + Q[k - 1][2]) / 2 - .01, 0, k]);
        QS.forEach((q, j) => { items.push([q[2], 2, j]); const pq = j ? QS[j - 1] : Q[4]; items.push([(q[2] + pq[2]) / 2 - .01, 3, j]); });
        items.sort((a, b) => a[0] - b[0]);
        const hot = new Set(s.hot || []);
        for (const [, kind, k] of items) {
          if (kind === 2) { const q = QS[k]; body.appendChild(el("circle", {cx: r1(q[0]), cy: r1(q[1]), r: r1(RADA * .82 * s.scale * q[3]), fill: `url(#ag-g-${k === 4 ? "N" : "S"})`, stroke: "#2b3240", "stroke-opacity": .35, "stroke-width": .8})); continue; }
          if (kind === 3) { const a = k ? QS[k - 1] : Q[4], b = QS[k], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, w = .14 * s.scale * (a[3] + b[3]) / 2;
            body.appendChild(el("path", {d: `M${r1(a[0])} ${r1(a[1])}L${r1(mx)} ${r1(my)}`, stroke: k ? "#9aa1ab" : "#c3c7cf", "stroke-width": r1(w), "stroke-linecap": "round"}));
            body.appendChild(el("path", {d: `M${r1(mx)} ${r1(my)}L${r1(b[0])} ${r1(b[1])}`, stroke: k === 4 ? "#4f86e6" : "#9aa1ab", "stroke-width": r1(w), "stroke-linecap": "round"})); continue; }
          if (kind) { const q = Q[k], rr = RADA * s.scale * q[3] * (s.chain ? 1.1 : 1);
            body.appendChild(el("circle", {cx: r1(q[0]), cy: r1(q[1]), r: r1(rr), fill: `url(#ag-g-${COL[TYPE(k)]})`, stroke: hot.has(k) ? RED : "#2b3240", "stroke-opacity": hot.has(k) ? 1 : .35, "stroke-width": hot.has(k) ? 3 : .8})); continue; }
          const a = Q[k - 1], b = Q[k], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, w = .17 * s.scale * (a[3] + b[3]) / 2;
          const tone = t => t === 0 ? "#4f86e6" : t === 1 ? "#c3c7cf" : "#565b63";
          body.appendChild(el("path", {d: `M${r1(a[0])} ${r1(a[1])}L${r1(mx)} ${r1(my)}`, stroke: tone(TYPE(k - 1)), "stroke-width": r1(w), "stroke-linecap": "round"}));
          body.appendChild(el("path", {d: `M${r1(mx)} ${r1(my)}L${r1(b[0])} ${r1(b[1])}`, stroke: tone(TYPE(k)), "stroke-width": r1(w), "stroke-linecap": "round"})); }
        /* overlays */
        const labs = v.querySelectorAll(".ag-lab");
        /* as in the reference: an atom that sits higher than its neighbours is labelled above, a lower one below */
        /* each label goes where it is farthest from the other atoms, the bonds' middles and the labels already placed */
        if (s.mode === "labels") { const placed = [], mids = Q.slice(1).map((q, i) => [(q[0] + Q[i][0]) / 2, (q[1] + Q[i][1]) / 2]);
          labs.forEach(l => { const k = +l.dataset.a, q = Q[k], off = RADA * s.scale * q[3] + 20; let best = null, bs = -1e9;
            [-90, 90, -40, -140, 40, 140].forEach((ang, n) => { const x = q[0] + Math.cos(rad(ang)) * off * (n > 1 ? 1.15 : 1), y = q[1] + Math.sin(rad(ang)) * off + (ang > 0 ? 6 : 0);
              let sc = 1e9; Q.forEach((p, j) => { if (j !== k) sc = Math.min(sc, Math.hypot(p[0] - x, p[1] - y) - RADA * s.scale * p[3]); });
              mids.forEach(p => { sc = Math.min(sc, Math.hypot(p[0] - x, p[1] - y)); }); placed.forEach(p => { sc = Math.min(sc, Math.hypot(p[0] - x, p[1] - y) * .8); });
              sc -= n * 1.5; if (sc > bs) { bs = sc; best = [x, y]; } });
            placed.push(best); l.setAttribute("transform", `translate(${r1(best[0])} ${r1(best[1])})`); }); }
        else labs.forEach(l => l.setAttribute("transform", "translate(-999 -999)"));
        const tls = v.querySelectorAll(".ag-tl"); tls.forEach(l => l.setAttribute("transform", "translate(-999 -999)"));
        if (s.mode === "len" && s.sel > 0) { const a = Q[s.sel - 1], b = Q[s.sel], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, o = 34, sh = RADA * s.scale * .7;
          const cx = Q.reduce((t, q) => t + q[0], 0) / Q.length, cyy = Q.reduce((t, q) => t + q[1], 0) / Q.length, sg = ((a[0] + b[0]) / 2 - cx) * (-dy / L) + ((a[1] + b[1]) / 2 - cyy) * (dx / L) >= 0 ? 1 : -1;
          const nx = -dy / L * sg, ny = dx / L * sg;
          const x1 = a[0] + nx * o + dx / L * sh, y1 = a[1] + ny * o + dy / L * sh, x2 = b[0] + nx * o - dx / L * sh, y2 = b[1] + ny * o - dy / L * sh;
          over.appendChild(el("path", {d: `M${r1(x1)} ${r1(y1)}L${r1(x2)} ${r1(y2)}`, stroke: RED, "stroke-width": 2.6}));
          arrowHead(over, x2, y2, x1, y1, RED, 11); arrowHead(over, x1, y1, x2, y2, RED, 11);
          const t = el("text", {x: r1((x1 + x2) / 2 + nx * 22), y: r1((y1 + y2) / 2 + ny * 22 + 5), "text-anchor": "middle", style: `font-size:15px;font-weight:750;fill:${RED}`});
          t.textContent = BL[TYPE(s.sel)].toFixed(2) + " Å"; over.appendChild(t); }
        if (s.mode === "ang" && s.sel > 0 && s.sel < P.length - 1) { const c = P[s.sel], u = unit(sub(P[s.sel - 1], c)), w0 = unit(sub(P[s.sel + 1], c)), th = Math.acos(Math.max(-1, Math.min(1, dot(u, w0))));
          const v2 = unit(sub(w0, mul(u, dot(w0, u)))), pts = []; for (let i = 0; i <= 24; i++) { const t = th * i / 24; pts.push(pr(add(c, mul(add(mul(u, Math.cos(t)), mul(v2, Math.sin(t))), .98)))); }
          over.appendChild(el("path", {d: "M" + pts.map(p => `${r1(p[0])} ${r1(p[1])}`).join("L"), fill: "none", stroke: RED, "stroke-width": 2.8, "stroke-linecap": "round"}));
          arrowHead(over, pts[23][0], pts[23][1], pts[24][0], pts[24][1], RED, 10);
          const m = pts[12], q = Q[s.sel], dx = m[0] - q[0], dy = m[1] - q[1], L = Math.hypot(dx, dy) || 1;
          const t = el("text", {x: r1(m[0] + dx / L * 30), y: r1(m[1] + dy / L * 30 + 5), "text-anchor": "middle", style: `font-size:15px;font-weight:750;fill:${RED}`});
          t.textContent = BA[TYPE(s.sel + 1)] ? deg(BA[TYPE(s.sel + 1)]).toFixed(1) + "°" : ""; over.appendChild(t); }
        if (s.mode === "tor") twist(over, pr, P[3], P[4], P[5], P[6], 1.05);
        if (s.mode === "three") { const sel = s.tsel || "psi";
          Object.keys(QUAD).forEach(k => { const [a, b, c, d] = QUAD[k], on = k === sel, m = twist(over, pr, a, b, c, d, on ? .86 : k in CHI ? .55 : .7, TC[k], on ? 1 : .42);
            const l = v.querySelector(`.ag-tl[data-t="${k}"]`), ax = pr(mul(add(b, c), .5)), dx = m[0] - ax[0], dy = m[1] - ax[1], L = Math.hypot(dx, dy) || 1;
            if (l) { l.setAttribute("transform", `translate(${r1(m[0] + dx / L * (on ? 24 : 19))} ${r1(m[1] + dy / L * (on ? 24 : 19))})`); l.style.opacity = on ? 1 : .5; } }); }
        /* the view down the bond (step 4) */
        const nm = st.querySelector(".ag-nm"); if (nm && s.mode === "tor") { const g = nm.querySelector(".ag-nmd"), x = +nm.dataset.x, y = +nm.dataset.y, r = +nm.dataset.r, tq = s.tors[6];
          while (g.firstChild) g.removeChild(g.firstChild);
          const end = a => [x + r * .86 * Math.cos(rad(a)), y + r * .86 * Math.sin(rad(a))], f0 = end(-90), b0 = end(-90 + tq);
          g.appendChild(el("path", {d: `M${x} ${y}L${r1(b0[0])} ${r1(b0[1])}`, stroke: "#3f7be0", "stroke-width": 3, "stroke-dasharray": "5 4", "stroke-linecap": "round"}));
          g.appendChild(el("path", {d: `M${x} ${y}L${r1(f0[0])} ${r1(f0[1])}`, stroke: "#3f7be0", "stroke-width": 3.4, "stroke-linecap": "round"}));
          const pts = []; for (let i = 0; i <= 20; i++) pts.push(end(-90 + tq * i / 20).map((v0, j) => j ? y + (v0 - y) * .5 : x + (v0 - x) * .5));
          g.appendChild(el("path", {d: "M" + pts.map(p => `${r1(p[0])} ${r1(p[1])}`).join("L"), fill: "none", stroke: RED, "stroke-width": 2.4}));
          g.appendChild(el("circle", {cx: x, cy: y, r: 7, fill: "url(#ag-g-A)", stroke: "#2b3240", "stroke-opacity": .4}));
          const lab = (p, s0, dy) => { const t = el("text", {x: r1(p[0]), y: r1(p[1] + dy), "text-anchor": "middle", style: "font-size:12px;font-weight:700;fill:#2b4f8e"}); t.textContent = s0; g.appendChild(t); };
          lab(f0, "N, in front", -8); lab(b0, "N, behind", b0[1] > y ? 16 : -8); } };

      
  window.createAlphaFoldBackboneView = function (svg, assets) {
    svg.setAttribute('viewBox','0 0 760 500');
    svg.setAttribute('aria-label','Interactive backbone geometry. Drag to rotate the molecule.');
    svg.innerHTML = assets.defs;
    const stage=el('g',{}),view=el('g',{'class':'ag-view','data-mode':'labels','data-x':0,'data-y':0,'data-w':760,'data-h':500});
    const background=el('rect',{'class':'ag-drag',x:0,y:0,width:760,height:500,rx:12,fill:'transparent'}),scene=el('g',{'class':'ag-scene','pointer-events':'none'});
    svg.appendChild(stage);stage.appendChild(view);view.appendChild(background);view.appendChild(scene);
    const fragment=document.createElementNS(NS,'g');fragment.innerHTML=assets.labels;view.appendChild(fragment.firstElementChild);
    view.querySelectorAll('.ag-tl').forEach(label=>{const symbol=label.querySelector('svg');if(symbol)symbol.style.color=TC[label.dataset.t];});
    let lastValues={phi:-57,psi:-47,omega:180},lastMode='labels',lastKey='psi',drag=null;
    function fit(s) {
      const P=build(s.tors);s.C=mul(P.reduce((a,p)=>add(a,p),[0,0,0]),1/P.length);s.scale=1;
      const pr=project(s,view,P),Q=P.map(pr),cx=+view.dataset.x+ +view.dataset.w/2,cy=+view.dataset.y+ +view.dataset.h/2-6;
      const ex=Math.max(...Q.map(p=>Math.abs(p[0]-cx)))+.5,ey=Math.max(...Q.map(p=>Math.abs(p[1]-cy)))+.5;
      s.scale=Math.min(92,+view.dataset.w*.40/ex,+view.dataset.h*.38/ey);
    }
    function render(values,mode='three',key='psi') {
      lastValues={...values};lastMode=mode;lastKey=key;view.dataset.mode=mode;
      const s=state(stage);s.tors=torsFor(s.nres,values.phi,values.psi,values.omega);s.tsel=key;
      fit(s);
      draw(stage);
    }
    svg.style.touchAction='none';svg.style.cursor='grab';
    svg.addEventListener('pointerdown',e=>{const s=state(stage);drag={x:e.clientX,y:e.clientY,yaw:s.yaw,pitch:s.pitch};svg.setPointerCapture(e.pointerId);svg.style.cursor='grabbing';});
    svg.addEventListener('pointermove',e=>{if(!drag)return;const s=state(stage);s.yaw=drag.yaw+(e.clientX-drag.x)*.009;s.pitch=Math.max(-1.3,Math.min(1.3,drag.pitch+(e.clientY-drag.y)*.009));fit(s);draw(stage);});
    ['pointerup','pointercancel'].forEach(type=>svg.addEventListener(type,()=>{drag=null;svg.style.cursor='grab';}));
    return {render,reset(){Object.keys(S).forEach(k=>delete S[k]);render(lastValues,lastMode,lastKey);}};
  };
})();
