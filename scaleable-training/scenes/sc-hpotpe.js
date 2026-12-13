import "./tuning.js";

export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:HPO-B1 TPE, step 1: split the finished trials */
  (() => {
    const K = window.scKit, H = window.scHpo, root = document.querySelector("#sc-hpotpe .sc-ht1"); if (!K || !H || !root) return;
    const { sans, mono, card, R, cl, ease, f1, INK, MUTED, TONE: T, badge, pill, ico, ICON } = K, ID = "sc-ht1", tex = H.tex;
    const HIST = H.demo1(23), N = HIST.length, t0 = H.tpe(HIST, -5, -1, H.rng(720)), order = HIST.map((_, i) => i).sort((a, b) => HIST[a][1] - HIST[b][1]), good = new Set(order.slice(0, t0.nG));
    const X = u => 96 + (u + 5) * 138, Y = l => 400 - (l - .28) / .68 * 272, thr = (HIST[order[t0.nG - 1]][1] + HIST[order[t0.nG]][1]) / 2;
    let d = ""; for (let i = 0; i <= 160; i++) { const u = -5 + i / 40; d += (i ? "L" : "M") + f1(X(u)) + " " + f1(Y(H.loss(u))); }
    let h = K.defs(ID) + card(ID, 30, 66, 640, 440) + badge("dice", 46, 78, 32, T.blue) + sans(88, 99, "Thirty trials of random search", 15, INK, "font-weight:700")
      + sans(654, 99, "dashed line: the loss, which the search cannot see", 11.5, MUTED, "text-anchor:end")
      + `<rect x="96" y="116" width="552" height="296" rx="9" fill="#fbfcfe" stroke="#d3dce8" stroke-width="1.2"/>`;
    [-4, -3, -2].forEach(u => { h += `<path d="M${X(u)} 117V411" stroke="#edf1f6" stroke-width="1"/>`; });
    [-5, -4, -3, -2, -1].forEach(u => { h += mono(X(u), 482, "1e" + u, 10.5, MUTED, "text-anchor:middle"); });
    h += sans(372, 498, "learning rate, log scale", 11.5, "#5e7290", "text-anchor:middle;font-weight:600");
    h += `<g class="yax">` + [.4, .6, .8].map(l => `<path d="M97 ${f1(Y(l))}H647" stroke="#edf1f6" stroke-width="1"/>` + mono(88, f1(Y(l) + 3.5), l.toFixed(1), 10.5, MUTED, "text-anchor:end")).join("")
      + `<text class="ddp-small" transform="translate(50 264) rotate(-90)" text-anchor="middle" style="font-size:11.5px;fill:#5e7290;font-weight:600">validation loss</text>`
      + `<path d="${d}" fill="none" stroke="#c3ccd9" stroke-width="1.6" stroke-dasharray="5 4"/></g>`;
    h += R(2, 0, sans(88, 440, "good", 11.5, T.teal[2], "text-anchor:end;font-weight:650") + sans(88, 464, "bad", 11.5, T.amber[2], "text-anchor:end;font-weight:650") + `<path d="M96 436H648M96 460H648" stroke="#e3e9f2" stroke-width="1.2"/>`);
    h += `<g class="thr" style="opacity:0"><path d="M96 0H648" stroke="#1d6360" stroke-width="1.6" stroke-dasharray="7 5"/>` + tex("ystar", 104, -7, 14, "#1d6360") + pill(488, -26, 150, 22, "best tenth: 3 trials", T.teal, 11) + `</g>`;
    HIST.forEach((t, i) => { h += `<circle class="tr" data-i="${i}" cx="${f1(X(t[0]))}" cy="${f1(Y(t[1]))}" r="5.5" fill="#8fa1ba" stroke="#fff" stroke-width="1.3" style="opacity:0"/>`; });
    h += card(ID, 684, 66, 286, 440) + badge("target", 700, 78, 32, T.teal) + sans(742, 99, "Good and bad", 15, INK, "font-weight:700");
    const row = (y, lab, val, t, m, a) => R(m, a, `<rect x="700" y="${y}" width="254" height="32" rx="9" fill="${t ? t[0] : "#f8fafd"}" stroke="${t ? t[1] : "#e7ecf3"}" stroke-width="1.1"/>` + sans(712, y + 20.5, lab, 12.5, t ? t[2] : "#5e7290") + mono(942, y + 21, val, 14.5, t ? t[2] : INK, "text-anchor:end;font-weight:700"));
    h += row(118, "finished trials", String(N), null, 0, .8) + row(158, "good: the best tenth", String(t0.nG), T.teal, 1, .55) + row(198, "bad: all the others", String(N - t0.nG), T.amber, 1, .65);
    h += R(1, .75, `<rect x="700" y="244" width="254" height="56" rx="11" fill="#f8fafd" stroke="#e7ecf3" stroke-width="1.1"/>` + tex("ystar", 716, 278, 18, INK) + sans(748, 268, "the threshold: the loss of", 12, "#5e7290") + sans(748, 286, `the third-best trial, ${HIST[order[t0.nG - 1]][1].toFixed(2)}`, 12, "#5e7290"));
    h += R(2, .5, `<rect x="700" y="314" width="254" height="112" rx="11" fill="#fff" stroke="#d6deea" stroke-width="1.2"/>` + sans(714, 338, "What TPE takes from a trial", 13, INK, "font-weight:700")
      + ico(ICON.check, 714, 351, 16, "#1d6360") + sans(738, 364, "its settings", 12.5, INK) + ico(ICON.check, 714, 375, 16, "#1d6360") + sans(738, 388, "its group: good or bad", 12.5, INK)
      + ico(ICON.x, 714, 399, 16, "#a8532f") + sans(738, 412, "how good or how bad it was", 12.5, MUTED));
    h += R(0, .85, pill(700, 446, 254, 26, "Optuna’s start-up: 10 random trials", T.grey, 11.5));
    root.innerHTML = h + K.controls(ID, 518);
    const dots = [...root.querySelectorAll(".tr")], thrG = root.querySelector(".thr"), yax = root.querySelector(".yax");
    K.player({ root, dur: [2800, 2800, 2600], rest: "Thirty random trials have finished. Press Next to put them to use",
      say: ["Each dot is a finished trial: its learning rate and the loss it reached", "Draw a line under the best tenth: three trials are good, the other 27 are bad",
        "Keep only where each group sits on the axis; the loss values are not used again"],
      paint(a) { const p0 = a.p(0), p1 = a.p(1), p2 = a.p(2), sweep = ease(cl(p1 / .5)), tone = p1 > .5, drop = ease(cl(p2 / .7));
        thrG.style.opacity = p1 > 0 ? 1 - cl(p2 / .35) : 0; thrG.setAttribute("transform", `translate(0 ${f1(412 - (412 - Y(thr)) * sweep)})`); yax.style.opacity = 1 - .75 * drop;
        dots.forEach((c, i) => { const g = good.has(i), y0 = Y(HIST[i][1]); c.style.opacity = cl(p0 * (N + 3) - i);
          c.setAttribute("fill", tone ? (g ? "#348b88" : "#d2a871") : "#8fa1ba"); c.setAttribute("cy", f1(y0 + ((g ? 436 : 460) - y0) * drop)); c.setAttribute("r", f1(5.5 - 1.3 * drop)); }); } });
  })();
  /* /SCALE:HPO-B1 */

  /* SCALE:HPO-B2 TPE, step 2: two densities, 24 candidates, the largest ratio, and a button that runs the next trial */
  (() => {
    const K = window.scKit, H = window.scHpo, root = document.querySelector("#sc-hpotpe .sc-ht2"); if (!K || !H || !root) return;
    const { sans, mono, card, R, cl, ease, f1, INK, MUTED, TONE: T, badge, pill } = K, ID = "sc-ht2", tex = H.tex;
    const X = u => 96 + (u + 5) * 138, Yd = v => 290 - Math.min(v, 1.45) / 1.45 * 164, st = { hist: [], r: null, cur: null, last: null }, MAX = 90;
    const reset = () => { st.hist = H.demo1(23); st.r = H.rng(720); st.cur = H.tpe(st.hist, -5, -1, st.r); st.last = null; };
    let h = K.defs(ID) + card(ID, 30, 66, 640, 440) + badge("search", 46, 78, 32, T.teal) + sans(88, 99, "Where the good trials are, and where the bad", 15, INK, "font-weight:700")
      + `<rect x="96" y="116" width="552" height="180" rx="9" fill="#fbfcfe" stroke="#d3dce8" stroke-width="1.2"/><rect x="96" y="308" width="552" height="104" rx="9" fill="#fbfcfe" stroke="#d3dce8" stroke-width="1.2"/>`;
    [-4, -3, -2].forEach(u => { h += `<path d="M${X(u)} 117V295M${X(u)} 309V411" stroke="#edf1f6" stroke-width="1"/>`; });
    [-5, -4, -3, -2, -1].forEach(u => { h += mono(X(u), 482, "1e" + u, 10.5, MUTED, "text-anchor:middle"); });
    h += sans(372, 498, "learning rate, log scale", 11.5, "#5e7290", "text-anchor:middle;font-weight:600")
      + `<text class="ddp-small" transform="translate(50 206) rotate(-90)" text-anchor="middle" style="font-size:11.5px;fill:#5e7290;font-weight:600">density</text>`
      + `<text class="ddp-small" transform="translate(50 360) rotate(-90)" text-anchor="middle" style="font-size:11.5px;fill:#5e7290;font-weight:600">score</text>`
      + sans(88, 440, "good", 11.5, T.teal[2], "text-anchor:end;font-weight:650") + sans(88, 464, "bad", 11.5, T.amber[2], "text-anchor:end;font-weight:650") + `<path d="M96 436H648M96 460H648" stroke="#e3e9f2" stroke-width="1.2"/><g class="dyn"></g>`;
    h += card(ID, 684, 66, 286, 440) + badge("target", 700, 78, 32, T.purple) + sans(742, 99, "The next trial", 15, INK, "font-weight:700");
    const row = (y, lab, cls, t) => `<rect x="700" y="${y}" width="254" height="28" rx="8" fill="${t ? t[0] : "#f8fafd"}" stroke="${t ? t[1] : "#e7ecf3"}" stroke-width="1.1"/>` + sans(712, y + 18.5, lab, 12, t ? t[2] : "#5e7290") + `<text class="ddp-mono ${cls}" x="942" y="${y + 19}" text-anchor="end" style="font-size:13.5px;font-weight:700;fill:${t ? t[2] : INK}"></text>`;
    h += row(116, "finished trials", "v1") + row(150, "good | bad", "v2") + row(184, "best loss so far", "v4", T.teal);
    h += `<rect x="700" y="220" width="254" height="104" rx="11" fill="#fff" stroke="#d6deea" stroke-width="1.2"/>` + sans(712, 238, "every trial, and the best so far", 11.5, "#5e7290") + `<g class="spark"></g>`;
    h += R(2, 0, `<rect x="700" y="334" width="254" height="56" rx="11" fill="${T.purple[0]}" stroke="${T.purple[1]}" stroke-width="1.2"/>` + tex("ratio", 716, 368, 14.5, "#6a4a96") + sans(768, 358, "the score of a candidate;", 12, "#6a4a96") + sans(768, 376, "the largest one is trained", 12, "#6a4a96", "font-weight:650"));
    h += R(2, .7, row(398, "next learning rate", "v3", T.purple));
    h += R(2, .8, `<g class="sc-bk-btn sc-hs-go one" role="button" tabindex="0" aria-label="Run the next trial"><rect x="700" y="436" width="122" height="32" rx="10" stroke-width="1.3"/><text class="ddp-small" x="761" y="456.5" style="font-size:13px;font-weight:650;fill:#fff;text-anchor:middle">Next trial</text></g>`
      + `<g class="sc-bk-btn sc-bk-seg ten" role="button" tabindex="0" aria-pressed="false" aria-label="Run ten more trials"><rect x="832" y="436" width="122" height="32" rx="10"/><text class="ddp-small" x="893" y="456.5" text-anchor="middle">Ten more</text></g>`);
    h += K.chip("cnt", 700, 476, 254, 24);
    root.innerHTML = h + K.controls(ID, 518);
    const q = s => root.querySelector(s), dyn = q(".dyn"), spark = q(".spark"), v1 = q(".v1"), v2 = q(".v2"), v3 = q(".v3"), v4 = q(".v4"), cnt = q(".cnt"); let E = {}, api;
    function draw() { const c = st.cur, P = 150, n = st.hist.length;
      const path = (f, Yf) => { let s = ""; for (let i = 0; i <= P; i++) { const u = -5 + 4 * i / P; s += (i ? "L" : "M") + f1(X(u)) + " " + f1(Yf(f(u))); } return s; };
      let rmax = 0; for (let i = 0; i <= P; i++) { const u = -5 + 4 * i / P; rmax = Math.max(rmax, c.L.f(u) / c.G.f(u)); }
      const Ys = v => 406 - v / rmax * 86, dl = path(c.L.f, Yd), dg = path(c.G.f, Yd), mode = c.good.reduce((a, b) => a + b, 0) / c.good.length;
      let s = `<g class="gc"><path d="${dg}L648 290L96 290Z" fill="#b98343" opacity=".1"/><path d="${dg}" fill="none" stroke="#b98343" stroke-width="2"/>` + tex("gx", X(-4.72), Yd(c.G.f(-4.72)) - 12, 15, "#8f6126") + `</g>`
        + `<g class="lc"><path d="${dl}L648 290L96 290Z" fill="#348b88" opacity=".13"/><path d="${dl}" fill="none" stroke="#348b88" stroke-width="2.2"/>` + tex("lx", X(mode) + 12, Math.max(136, Yd(c.L.f(mode)) - 9), 15, "#1d6360") + `</g>`;
      c.bad.forEach(u => { s += `<circle cx="${f1(X(u))}" cy="460" r="4.2" fill="#d2a871" stroke="#fff" stroke-width="1.2"/>`; });
      c.good.forEach(u => { s += `<circle cx="${f1(X(u))}" cy="436" r="4.2" fill="#348b88" stroke="#fff" stroke-width="1.2"/>`; });
      if (st.last !== null) s += `<circle cx="${f1(X(st.last))}" cy="${c.good.includes(st.last) ? 436 : 460}" r="8" fill="none" stroke="#253850" stroke-width="1.7"/>`;
      s += `<g class="sc"><path d="${path(u => c.L.f(u) / c.G.f(u), Ys)}" fill="none" stroke="#8565ac" stroke-width="1.6" opacity=".5"/>` + tex("ratio1", 104, 330, 12.5, "#6a4a96") + `</g>`;
      c.cand.forEach((u, j) => { const x = f1(X(u)), y = f1(Ys(c.score[j])); s += `<g class="cd"><path pathLength="1" stroke-dasharray="1" d="M${x} 406V${y}" stroke="#8565ac" stroke-width="1.5" fill="none"/><circle cx="${x}" cy="406" data-y="${y}" r="3.4" fill="#8565ac" stroke="#fff" stroke-width="1"/></g>`; });
      s += `<g class="win"><circle cx="${f1(X(c.pick))}" cy="${f1(Ys(c.score[c.best]))}" r="8.5" fill="none" stroke="#253850" stroke-width="2"/><path d="M${f1(X(c.pick))} 412V472" stroke="#253850" stroke-width="1.4" stroke-dasharray="3 3"/></g>`;
      dyn.innerHTML = s; E = { lc: dyn.querySelector(".lc"), gc: dyn.querySelector(".gc"), sc: dyn.querySelector(".sc"), cd: [...dyn.querySelectorAll(".cd")], win: dyn.querySelector(".win") };
      const best = Math.min(...st.hist.map(t => t[1]));
      v1.textContent = n; v2.textContent = `${c.nG} | ${n - c.nG}`; v3.textContent = H.lr(c.pick); v4.textContent = best.toFixed(2);
      K.setChip(cnt, n > 30 ? `30 random trials, then ${n - 30} chosen by TPE` : "30 random trials, none chosen by TPE yet", n > 30 ? "good" : "");
      // the history: one dot per trial, a step line for the best so far
      const sx = i => 710 + i * 234 / Math.max(59, n - 1), sy = l => 316 - (Math.max(.3, Math.min(.95, l)) - .3) / .65 * 54; let run = 9, line = "", sp = "";
      st.hist.forEach((t, i) => { run = Math.min(run, t[1]); line += (i ? "L" : "M") + f1(sx(i)) + " " + f1(sy(run)); sp += `<circle cx="${f1(sx(i))}" cy="${f1(sy(t[1]))}" r="1.9" fill="${i < 30 ? "#aab6c6" : "#8565ac"}"/>`; });
      spark.innerHTML = `<path d="M${f1(sx(29.5))} 244V319" stroke="#c3ccd9" stroke-width="1.1" stroke-dasharray="3 3"/>` + sans(f1(sx(29.5) - 5), 252, "random", 10, MUTED, "text-anchor:end") + (n > 30 ? sans(f1(sx(29.5) + 5), 252, "TPE", 10, "#6a4a96", "font-weight:650") : "") + sp + `<path d="${line}" fill="none" stroke="#1d6360" stroke-width="1.8" stroke-linejoin="round"/>`; }
    function more(k) { for (let i = 0; i < k && st.hist.length < MAX; i++) { const t = H.trial1(st.cur.pick, st.r); st.hist.push(t); st.last = t[0]; st.cur = H.tpe(st.hist, -5, -1, st.r); } draw(); api.paint(); }
    K.press(q(".one"), () => more(1)); K.press(q(".ten"), () => more(10));
    reset(); draw();
    api = K.player({ root, dur: [2800, 2400, 3000], rest: "Three good trials, 27 bad ones, and where they sit on the axis. Press Next",
      say: ["Fit a density to each group: l(x) over the good trials, g(x) over the bad ones", "Draw 24 candidates from l(x): they land where good trials are dense",
        "Score each one by l(x) / g(x); the largest is trained next. Now press Next trial"],
      onReset() { reset(); draw(); },
      paint(a) { const p0 = a.p(0), p1 = a.p(1), p2 = a.p(2), grow = ease(cl((p2 - .15) / .45));
        E.lc.style.opacity = cl(p0 / .4); E.gc.style.opacity = cl((p0 - .45) / .4); E.sc.style.opacity = cl((p2 - .02) / .25); E.win.style.opacity = cl((p2 - .65) / .2);
        E.cd.forEach((g, j) => { g.style.opacity = cl(p1 * 27 - j); g.firstChild.style.strokeDashoffset = 1 - grow; const c = g.lastChild; c.setAttribute("cy", f1(406 - (406 - +c.dataset.y) * grow)); }); } });
  })();
  /* /SCALE:HPO-B2 */

  /* SCALE:HPO-B3 TPE, step 3: a joint density for settings that depend on each other, and constant liar for workers that ask at once */
  (() => {
    const K = window.scKit, H = window.scHpo, root = document.querySelector("#sc-hpotpe .sc-ht3"); if (!K || !H || !root) return;
    const { sans, mono, card, R, cl, ease, f1, INK, MUTED, TONE: T, badge, pill } = K, ID = "sc-ht3", tex = H.tex;
    // left: learning rate and batch size, with the best learning rate growing in step with the batch
    const ustar = b => -3.3 + (b - 8) * .301, loss2 = (u, b) => .33 + .55 * (1 - Math.exp(-((u - ustar(b)) ** 2) / (2 * .28 ** 2)));
    const r = H.rng(139), TR = Array.from({ length: 40 }, () => { const u = -5 + 4 * r(), b = 5 + 5 * r(); return { u, b, y: loss2(u, b) + .012 * H.norm(r) }; });
    const G = [...TR].sort((a, b) => a.y - b.y).slice(0, 4), Ku = H.kde(G.map(t => t.u), -5, -1), Kb = H.kde(G.map(t => t.b), 5, 10);
    const r2 = H.rng(1139), IND = Array.from({ length: 24 }, () => [Ku.draw(r2), Kb.draw(r2)]);
    const r3 = H.rng(2139), JNT = Array.from({ length: 24 }, () => { for (;;) { const k = Math.floor(r3() * 5), p = k >= 4 ? [-5 + 4 * r3(), 5 + 5 * r3()] : [G[k].u + Ku.s * H.norm(r3), G[k].b + Kb.s * H.norm(r3)]; if (p[0] >= -5 && p[0] <= -1 && p[1] >= 5 && p[1] <= 10) return p; } });
    const inV = P => P.filter(p => Math.abs(p[0] - ustar(p[1])) < .28).length, X2 = u => 92 + (u + 5) * 96, Y2 = b => 432 - (b - 5) * 54.8;
    const seg = (cls, x, y, w, lab, aria) => `<g class="sc-bk-btn sc-bk-seg ${cls}" role="button" tabindex="0" aria-pressed="false" aria-label="${aria}"><rect x="${x}" y="${y}" width="${w}" height="26" rx="8"/><text class="ddp-small" x="${x + w / 2}" y="${y + 17.5}" text-anchor="middle">${lab}</text></g>`;
    let h = K.defs(ID) + `<defs><filter id="${ID}-bl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter><clipPath id="${ID}-cp"><rect x="92" y="158" width="384" height="274" rx="9"/></clipPath></defs>`
      + card(ID, 30, 66, 462, 440) + badge("layers", 46, 78, 32, T.teal) + sans(88, 99, "Two settings that depend on each other", 15, INK, "font-weight:700");
    h += `<rect x="92" y="158" width="384" height="274" rx="9" fill="#fbfcfe" stroke="#d3dce8" stroke-width="1.2"/>`
      + `<path d="M${f1(X2(ustar(5) - .28))} ${Y2(5)}L${f1(X2(ustar(5) + .28))} ${Y2(5)}L${f1(X2(ustar(10) + .28))} ${Y2(10)}L${f1(X2(ustar(10) - .28))} ${Y2(10)}Z" fill="#348b88" opacity=".09"/>`;
    [-5, -4, -3, -2, -1].forEach(u => { h += mono(X2(u), 449, "1e" + u, 10.5, MUTED, "text-anchor:middle"); });
    [5, 6, 7, 8, 9, 10].forEach(b => { h += mono(84, f1(Y2(b) + 3.5), String(2 ** b), 10.5, MUTED, "text-anchor:end"); });
    h += sans(284, 466, "learning rate, log scale", 11.5, "#5e7290", "text-anchor:middle;font-weight:600") + `<text class="ddp-small" transform="translate(44 295) rotate(-90)" text-anchor="middle" style="font-size:11.5px;fill:#5e7290;font-weight:600">batch size</text>`;
    const blob = P => `<g clip-path="url(#${ID}-cp)"><g filter="url(#${ID}-bl)">` + P.map(p => `<ellipse cx="${f1(X2(p[0]))}" cy="${f1(Y2(p[1]))}" rx="${f1(Ku.s * 96 * 1.5)}" ry="${f1(Kb.s * 54.8 * 1.5)}" fill="#348b88" opacity=".2"/>`).join("") + `</g></g>`;
    const props = (P, cls) => P.map((p, j) => `<circle class="${cls}" data-j="${j}" cx="${f1(X2(p[0]))}" cy="${f1(Y2(p[1]))}" r="3.8" fill="#8565ac" stroke="#fff" stroke-width="1.1"/>`).join("");
    // one density per setting: every good learning rate paired with every good batch size, and the two marginals along the axes
    const mu = Math.max(...Array.from({ length: 81 }, (_, i) => Ku.f(-5 + i / 20))), mb = Math.max(...Array.from({ length: 81 }, (_, i) => Kb.f(5 + i / 16)));
    let m1 = `M92 432`, m2 = `M92 432`; for (let i = 0; i <= 80; i++) { m1 += `L${f1(X2(-5 + i / 20))} ${f1(432 - Ku.f(-5 + i / 20) / mu * 30)}`; m2 += `L${f1(92 + Kb.f(5 + i / 16) / mb * 30)} ${f1(Y2(5 + i / 16))}`; }
    h += `<g class="ind" style="opacity:0">` + blob(G.flatMap(a => G.map(b => [a.u, b.b]))) + `<path d="${m1}L476 432Z" fill="#348b88" opacity=".35"/><path d="${m2}L92 158Z" fill="#348b88" opacity=".35"/>` + props(IND, "pi") + tex("lind", 284, 494, 13, INK, "middle") + `</g>`
      + `<g class="jnt" style="opacity:0">` + blob(G.map(t => [t.u, t.b])) + props(JNT, "pj") + tex("ljoint", 284, 494, 13, INK, "middle") + `</g>`;
    const gset = new Set(G);
    TR.forEach(t => { const g = gset.has(t); h += `<circle class="t2" data-g="${g ? 1 : 0}" cx="${f1(X2(t.u))}" cy="${f1(Y2(t.b))}" r="${g ? 5.6 : 3.2}" fill="${g ? "#348b88" : "#c3ccd9"}" stroke="#fff" stroke-width="${g ? 1.5 : 1}" style="opacity:0"/>`; });
    h += R(1, 0, seg("bi", 46, 118, 112, "per setting", "One density per setting") + seg("bj", 162, 118, 118, "joint (default)", "One joint density") + K.chip("vc", 318, 118, 158, 26));
    // right: four workers ask before any of them has reported
    const HIST = H.demo1(23), OFF = [0, 1, 2, 3].map(k => H.tpe(HIST, -5, -1, H.rng(9080 + k))), liar = [], ON = [0, 1, 2, 3].map(k => { const t = H.tpe(HIST, -5, -1, H.rng(9080 + k), liar); liar.push(t.pick); return t; });
    const X3 = u => 548 + (u + 4.3) * 221, Y3 = v => 288 - Math.min(v, 1.45) / 1.45 * 120, span = A => Math.pow(10, Math.max(...A.map(t => t.pick)) - Math.min(...A.map(t => t.pick)));
    const curve = f => { let s = ""; for (let i = 0; i <= 120; i++) { const u = -4.3 + 1.8 * i / 120; s += (i ? "L" : "M") + f1(X3(u)) + " " + f1(Y3(f(u))); } return s; };
    h += card(ID, 506, 66, 464, 440) + badge("users", 522, 78, 32, T.purple) + sans(564, 99, "Four workers ask at once", 15, INK, "font-weight:700");
    let b = `<rect x="548" y="158" width="398" height="136" rx="9" fill="#fbfcfe" stroke="#d3dce8" stroke-width="1.2"/>`;
    [[-4, "1e-4"], [-3.523, "3e-4"], [-3, "1e-3"], [-2.523, "3e-3"]].forEach(t => { b += `<path d="M${f1(X3(t[0]))} 159V293M${f1(X3(t[0]))} 306V430" stroke="#edf1f6" stroke-width="1"/>` + mono(f1(X3(t[0])), 449, t[1], 10.5, MUTED, "text-anchor:middle"); });
    b += sans(747, 466, "learning rate, zoomed in on the valley", 11.5, "#5e7290", "text-anchor:middle;font-weight:600")
      + `<path d="${curve(OFF[0].L.f)}" fill="none" stroke="#348b88" stroke-width="2"/>` + tex("lx", X3(OFF[0].pick) + 40, 184, 14, "#1d6360");
    [0, 1, 2, 3].forEach(k => { b += mono(540, 322 + k * 32, "W" + (k + 1), 11, "#5e7290", "text-anchor:end;font-weight:700") + `<path d="M548 ${318 + k * 32}H946" stroke="#e3e9f2" stroke-width="1.2"/>`; });
    const lane = (A, cls) => A.map((t, k) => { const x = X3(t.pick), y = 318 + k * 32, left = k % 2 === 1; return `<g class="${cls}" data-k="${k}"><path d="M${f1(x)} 294V${y}" stroke="#8565ac" stroke-width="1.1" stroke-dasharray="3 3" opacity=".6"/><circle cx="${f1(x)}" cy="${y}" r="6.2" fill="#8565ac" stroke="#fff" stroke-width="1.5"/>` + mono(f1(x + (left ? -12 : 12)), y + 4, H.lr(t.pick), 11, "#6a4a96", "font-weight:700;text-anchor:" + (left ? "end" : "start")) + `</g>`; }).join("");
    b += `<g class="off" style="opacity:0"><path d="${curve(OFF[0].G.f)}" fill="none" stroke="#b98343" stroke-width="2"/>` + tex("gx", 556, Y3(OFF[0].G.f(-4.26)) - 9, 14, "#8f6126") + lane(OFF, "lo") + `</g>`
      + `<g class="on" style="opacity:0"><path d="${curve(OFF[0].G.f)}" fill="none" stroke="#b98343" stroke-width="1.4" stroke-dasharray="4 4" opacity=".6"/><path class="g2" d="${curve(ON[3].G.f)}" fill="none" stroke="#b98343" stroke-width="2"/>` + tex("gx", 556, Y3(ON[3].G.f(-4.26)) - 9, 14, "#8f6126")
      + ON.slice(0, 3).map((t, k) => `<path class="bump" data-k="${k}" d="M${f1(X3(t.pick) - 5)} 293l5 -9l5 9Z" fill="#a8532f"/>`).join("") + lane(ON, "ln") + `</g>`;
    h += b + R(3, 0, seg("lf", 522, 118, 80, "off", "Constant liar off") + seg("lt", 606, 118, 168, "constant liar (default)", "Constant liar on") + K.chip("sp", 786, 118, 168, 26));
    root.innerHTML = h + K.controls(ID, 518);
    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)], t2 = all(".t2"), ind = q(".ind"), jnt = q(".jnt"), pi = all(".pi"), pj = all(".pj"), off = q(".off"), on = q(".on"), lo = all(".lo"), ln = all(".ln"), bump = all(".bump");
    const bi = q(".bi"), bj = q(".bj"), lf = q(".lf"), lt = q(".lt"), vc = q(".vc"), sp = q(".sp"), st = { joint: null, liar: null }; let api;
    K.press(bi, () => { st.joint = false; api.paint(); }); K.press(bj, () => { st.joint = true; api.paint(); }); K.press(lf, () => { st.liar = false; api.paint(); }); K.press(lt, () => { st.liar = true; api.paint(); });
    api = K.player({ root, dur: [2400, 2800, 2800, 2800, 3000], rest: "Two refinements that Optuna 5 turns on by default. Press Next",
      say: ["The best learning rate grows with the batch size, so the good trials lie on a diagonal", "One density per setting pairs any good learning rate with any good batch size",
        "A joint density keeps each good trial’s settings together: proposals follow the diagonal", "Four workers ask before any result is back: same history, almost the same answer",
        "Constant liar counts running trials as bad, so each new suggestion moves away"],
      onNav() { st.joint = st.liar = null; }, onReset() { st.joint = st.liar = null; },
      paint(a) { const ph = a.rest ? -1 : a.ph, p0 = a.p(0), joint = st.joint === null ? ph >= 2 : st.joint, liar = st.liar === null ? ph >= 4 : st.liar;
        t2.forEach(c => { c.style.opacity = cl(p0 * 2.2 - (c.dataset.g === "1" ? .9 : 0)); });
        const vi = st.joint !== null ? 1 : a.p(1), vj = st.joint !== null ? 1 : a.p(2);
        ind.style.opacity = !joint && (ph >= 1 || st.joint !== null) ? cl(vi / .25) : 0; jnt.style.opacity = joint ? cl(vj / .25) : 0;
        pi.forEach((c, j) => { c.style.opacity = cl((vi - .3) * 40 - j); }); pj.forEach((c, j) => { c.style.opacity = cl((vj - .3) * 40 - j); });
        bi.setAttribute("aria-pressed", String(!joint)); bj.setAttribute("aria-pressed", String(joint)); K.setChip(vc, `${inV(joint ? JNT : IND)} of 24 in the valley`, joint ? "good" : "warn");
        const vo = st.liar !== null ? 1 : a.p(3), vn = st.liar !== null ? 1 : a.p(4);
        off.style.opacity = liar ? 0 : 1; on.style.opacity = liar ? 1 : 0;
        lo.forEach((g, k) => { g.style.opacity = cl(vo * 5.5 - k - .3); }); ln.forEach((g, k) => { g.style.opacity = cl(vn * 5.5 - k - .3); }); bump.forEach((g, k) => { g.style.opacity = cl(vn * 5.5 - k - .8); });
        lf.setAttribute("aria-pressed", String(!liar)); lt.setAttribute("aria-pressed", String(liar));
        K.setChip(sp, liar ? `spread over ×${span(ON).toFixed(1)}` : `all within ×${span(OFF).toFixed(1)}`, liar ? "good" : "warn"); } });
  })();
  /* /SCALE:HPO-B3 */
}
