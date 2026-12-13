import "./tuning.js";

export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:HPO-B4 successive halving: 27 learning curves, three cuts, and the count of epochs trained */
  (() => {
    const K = window.scKit, H = window.scHpo, root = document.querySelector("#sc-hpoprune .sc-hp1"); if (!K || !H || !root) return;
    const { sans, mono, card, R, cl, ease, f1, INK, MUTED, TONE: T, badge, pill } = K, ID = "sc-hp1";
    const S = H.halving(24, 13), TR = S.T, RUNG = H.RUNG, LN = Math.log(28), X = e => 96 + 552 * Math.log(1 + e) / LN, EP = x => Math.exp((x - 96) / 552 * LN) - 1, Y = l => 428 - (l - .28) / .74 * 300;
    const pathOf = (t, e1) => { let d = ""; const x1 = X(e1); for (let i = 0; i <= 70; i++) { const x = 96 + (x1 - 96) * i / 70; d += (i ? "L" : "M") + f1(x) + " " + f1(Y(H.curve(t, EP(x)))); } return d; };
    let h = K.defs(ID) + `<defs><clipPath id="${ID}-cp"><rect class="clip" x="90" y="110" width="0" height="330"/></clipPath></defs>`
      + card(ID, 30, 66, 640, 440) + badge("bars", 46, 78, 32, T.blue) + sans(88, 99, "27 trials, each with its own settings", 15, INK, "font-weight:700")
      + `<rect x="96" y="116" width="552" height="320" rx="9" fill="#fbfcfe" stroke="#d3dce8" stroke-width="1.2"/>`;
    [.4, .6, .8, 1].forEach(l => { h += `<path d="M97 ${f1(Y(l))}H647" stroke="#edf1f6" stroke-width="1"/>` + mono(88, f1(Y(l) + 3.5), l.toFixed(1), 10.5, MUTED, "text-anchor:end"); });
    h += `<text class="ddp-small" transform="translate(50 276) rotate(-90)" text-anchor="middle" style="font-size:11.5px;fill:#5e7290;font-weight:600">validation loss</text>` + mono(96, 453, "0", 10.5, MUTED, "text-anchor:middle");
    RUNG.forEach((e, k) => { h += `<path d="M${f1(X(e))} 117V435" stroke="${k < 3 ? "#a8532f" : "#c3ccd9"}" stroke-width="1.2" stroke-dasharray="5 4" opacity="${k < 3 ? .55 : 1}"/>` + mono(f1(X(e)), 453, String(e), 11, k < 3 ? "#8a4424" : MUTED, "text-anchor:middle;font-weight:700"); });
    h += sans(372, 471, "epochs trained", 11.5, "#5e7290", "text-anchor:middle;font-weight:600")
      + `<path d="M150 491h22" stroke="#6f8fc0" stroke-width="2"/>` + sans(178, 495, "training", 11.5, "#5e7290") + `<path d="M262 491h22" stroke="#c5cedb" stroke-width="2"/>` + sans(290, 495, "stopped at a cut", 11.5, "#5e7290")
      + `<path d="M420 491h22" stroke="#1d6360" stroke-width="3"/>` + sans(448, 495, "trained to the end", 11.5, "#5e7290");
    h += `<g clip-path="url(#${ID}-cp)">` + TR.map((t, i) => `<path class="cv" data-i="${i}" d="${pathOf(t, RUNG[S.stop[i]])}" fill="none" stroke="#6f8fc0" stroke-width="1.6" stroke-linejoin="round"/>`).join("") + `</g>`;
    TR.forEach((t, i) => { const k = S.stop[i]; if (k < 3) { const x = X(RUNG[k]), y = Y(H.curve(t, RUNG[k])); h += `<path class="cut" data-k="${k}" d="M${f1(x - 3.5)} ${f1(y - 3.5)}l7 7m0 -7l-7 7" stroke="#a8532f" stroke-width="1.6" stroke-linecap="round" style="opacity:0"/>`; } });
    h += card(ID, 684, 66, 286, 440) + badge("scissors", 700, 78, 32, T.red) + sans(742, 99, "Three cuts", 15, INK, "font-weight:700") + sans(904, 99, "keep 1 in", 11.5, MUTED, "text-anchor:end") + H.tex("eta3", 910, 99, 13, "#5e7290");
    [["after 1 epoch", "27 trials, ranked by loss", "9 go on"], ["after 3 epochs", "9 trials, ranked by loss", "3 go on"], ["after 9 epochs", "3 trials, ranked by loss", "1 goes on"]].forEach((r, k) => { const y = 116 + k * 50;
      h += R(k + 1, .02, `<rect x="700" y="${y}" width="254" height="44" rx="10" fill="#f8fafd" stroke="#e7ecf3" stroke-width="1.1"/>` + sans(712, y + 19, r[0], 12.5, INK, "font-weight:700") + sans(712, y + 35, r[1], 11.5, "#5e7290") + pill(870, y + 11, 74, 22, r[2], T.teal, 11)); });
    h += `<rect x="700" y="272" width="254" height="66" rx="12" fill="${T.blue[0]}" stroke="${T.blue[1]}" stroke-width="1.2"/>` + sans(714, 295, "epochs trained so far", 12, T.blue[2])
      + `<text class="ddp-label ep" x="714" y="326" style="font-size:24px;font-weight:750;fill:${T.blue[2]}">0</text>` + sans(942, 326, "729 without cuts", 11.5, T.blue[2], "text-anchor:end");
    h += R(4, .05, sans(700, 366, "this search", 12, INK, "font-weight:650") + mono(954, 366, "81 epochs", 12, "#1d6360", "text-anchor:end;font-weight:700") + `<rect x="700" y="374" width="254" height="12" rx="6" fill="#e9eef5"/><rect x="700" y="374" width="28.2" height="12" rx="6" fill="#348b88"/>`
      + sans(700, 414, "every trial to the end", 12, INK, "font-weight:650") + mono(954, 414, "729 epochs", 12, "#5e7290", "text-anchor:end;font-weight:700") + `<rect x="700" y="422" width="254" height="12" rx="6" fill="#aab6c6"/>`
      + pill(700, 452, 254, 28, "one ninth of the cost", T.teal, 12.5));
    root.innerHTML = h + K.controls(ID, 518);
    const cv = [...root.querySelectorAll(".cv")], cuts = [...root.querySelectorAll(".cut")], clip = root.querySelector(".clip"), ep = root.querySelector(".ep"), XR = [96, ...RUNG.map(X)];
    K.player({ root, dur: [2400, 2800, 2800, 3000, 2200], rest: "27 trials at 27 epochs each would cost 729 epochs. Press Next to spend less",
      say: ["All 27 trials train for one epoch", "First cut, or rung: rank them by loss so far and keep the best third. Nine go on, 18 stop", "Second cut, at three epochs: three of the nine go on",
        "Third cut, at nine epochs: one trial is left, and it trains to the end", "81 epochs in place of 729: one ninth of the cost"],
      paint(a) { const p = [0, 1, 2, 3].map(k => a.p(k)), run = k => k ? cl((p[k] - .25) / .75) : p[0]; let x = 96;
        for (let k = 0; k < 4; k++) x += (XR[k + 1] - XR[k]) * run(k);
        clip.setAttribute("width", f1(x - 90 + .5)); const e = EP(x), done = k => p[k + 1] > .1;
        cv.forEach((c, i) => { const k = S.stop[i], out = k < 3 && done(k), win = k === 3 && p[3] >= .999; c.setAttribute("stroke", win ? "#1d6360" : out ? "#c5cedb" : "#6f8fc0"); c.setAttribute("stroke-width", win ? 3 : out ? 1.3 : 1.6); });
        cuts.forEach(c => { c.style.opacity = cl((p[+c.dataset.k + 1] - .05) / .12); });
        ep.textContent = Math.round(TR.reduce((s, t, i) => s + Math.min(e, RUNG[S.stop[i]]), 0)); } });
  })();
  /* /SCALE:HPO-B4 */

  /* SCALE:HPO-B5 Hyperband: the slow starter that the first cut lost, and the brackets of the paper's example */
  (() => {
    const K = window.scKit, H = window.scHpo, root = document.querySelector("#sc-hpoprune .sc-hp2"); if (!K || !H || !root) return;
    const { sans, mono, card, R, cl, ease, f1, INK, MUTED, TONE: T, badge, pill, ico, ICON } = K, ID = "sc-hp2";
    const S = H.halving(24, 13), TR = S.T, B = TR[S.late], WN = TR[S.winner], LN = Math.log(28), X = e => 86 + 384 * Math.log(1 + e) / LN, EP = x => Math.exp((x - 86) / 384 * LN) - 1, Y = l => 420 - (l - .28) / .74 * 262;
    const pathOf = (t, e0, e1) => { let d = ""; const x0 = X(e0), x1 = X(e1); for (let i = 0; i <= 70; i++) { const x = x0 + (x1 - x0) * i / 70; d += (i ? "L" : "M") + f1(x) + " " + f1(Y(H.curve(t, EP(x)))); } return d; };
    const ord = n => n + (n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th"), rk = [1, 3, 9, 27].map(e => S.rank(e).indexOf(B.id) + 1);
    let h = K.defs(ID) + `<defs><clipPath id="${ID}-c1"><rect class="k1" x="80" y="110" width="0" height="330"/></clipPath><clipPath id="${ID}-c2"><rect class="k2" x="80" y="110" width="0" height="330"/></clipPath><clipPath id="${ID}-c3"><rect class="k3" x="80" y="110" width="0" height="330"/></clipPath></defs>`
      + card(ID, 30, 66, 456, 440) + badge("clock", 46, 78, 32, T.purple) + sans(88, 99, "One of the 18 that the first cut stopped", 15, INK, "font-weight:700")
      + `<rect x="86" y="116" width="384" height="312" rx="9" fill="#fbfcfe" stroke="#d3dce8" stroke-width="1.2"/>`;
    [.4, .6, .8, 1].forEach(l => { h += `<path d="M87 ${f1(Y(l))}H469" stroke="#edf1f6" stroke-width="1"/>` + mono(78, f1(Y(l) + 3.5), l.toFixed(1), 10.5, MUTED, "text-anchor:end"); });
    h += `<text class="ddp-small" transform="translate(44 272) rotate(-90)" text-anchor="middle" style="font-size:11.5px;fill:#5e7290;font-weight:600">validation loss</text>` + mono(86, 445, "0", 10.5, MUTED, "text-anchor:middle");
    [1, 3, 9, 27].forEach((e, k) => { h += `<path d="M${f1(X(e))} 117V427" stroke="${k < 3 ? "#a8532f" : "#c3ccd9"}" stroke-width="1.2" stroke-dasharray="5 4" opacity="${k < 3 ? .5 : 1}"/>` + mono(f1(X(e)), 445, String(e), 11, k < 3 ? "#8a4424" : MUTED, "text-anchor:middle;font-weight:700"); });
    h += sans(278, 463, "epochs trained", 11.5, "#5e7290", "text-anchor:middle;font-weight:600")
      + `<path d="M56 487h22" stroke="#426da9" stroke-width="2.4"/>` + sans(84, 491, `halving’s winner, ends at ${H.curve(WN, 27).toFixed(2)}`, 11.5, "#5e7290") + `<path d="M268 487h22" stroke="#8565ac" stroke-width="2.8"/>` + sans(296, 491, `slow starter, ends at ${H.curve(B, 27).toFixed(2)}`, 11.5, "#5e7290");
    h += TR.map(t => `<path d="${pathOf(t, 0, 27)}" fill="none" stroke="#dde3ec" stroke-width="1.1"/>`).join("")
      + `<path clip-path="url(#${ID}-c1)" d="${pathOf(WN, 0, 27)}" fill="none" stroke="#426da9" stroke-width="2.4" stroke-linejoin="round"/>`
      + `<path clip-path="url(#${ID}-c2)" d="${pathOf(B, 0, 1)}" fill="none" stroke="#8565ac" stroke-width="2.8" stroke-linejoin="round"/>`
      + `<path clip-path="url(#${ID}-c3)" d="${pathOf(B, 1, 27)}" fill="none" stroke="#8565ac" stroke-width="2.4" stroke-dasharray="7 4" stroke-linejoin="round"/>`;
    const tag = (e, i, dx, dy, m, a) => { const x = X(e) + dx, y = Y(H.curve(B, e)) + dy, s = ord(rk[i]) + " of 27"; return R(m, a, `<rect x="${f1(x)}" y="${f1(y)}" width="74" height="21" rx="10.5" fill="#fff" stroke="${T.purple[1]}" stroke-width="1.2"/>` + sans(f1(x + 37), f1(y + 14.5), s, 11, T.purple[2], "text-anchor:middle;font-weight:700")); };
    h += R(0, .78, `<path d="M${f1(X(1) - 5)} ${f1(Y(1) - 5)}l10 10m0 -10l-10 10" stroke="#a8532f" stroke-width="2.4" stroke-linecap="round"/>`) + tag(1, 0, 9, -27, 0, .85) + tag(3, 1, 8, -27, 1, .22) + tag(9, 2, 10, -26, 1, .52) + tag(27, 3, -80, -30, 1, .86);
    // the brackets of Table 1 in the Hyperband paper: trials running at each budget
    const BR = [[81, 27, 9, 3, 1], [0, 27, 9, 3, 1], [0, 0, 9, 3, 1], [0, 0, 0, 6, 2], [0, 0, 0, 0, 5]], CUT = ["first cut: 1 epoch", "first cut: 3 epochs", "first cut: 9 epochs", "first cut: 27 epochs", "no cut: random search"], KEEP = [false, false, true, true, true], CX = c => 664 + c * 62;
    h += card(ID, 500, 66, 470, 440) + badge("layers", 516, 78, 32, T.blue) + sans(558, 99, "Hyperband: five rounds of halving", 15, INK, "font-weight:700")
      + R(2, 0, sans(516, 134, "epochs per trial", 11.5, "#5e7290", "font-weight:600") + [1, 3, 9, 27, 81].map((e, c) => mono(CX(c), 134, String(e), 12, INK, "text-anchor:middle;font-weight:700")).join(""));
    BR.forEach((row, r) => { const y = 146 + r * 50, first = row.findIndex(v => v > 0);
      let g = `<rect x="512" y="${y}" width="446" height="42" rx="10" fill="#f8fafd" stroke="#e7ecf3" stroke-width="1.1"/>` + sans(524, y + 18, "bracket " + (r + 1), 12.5, INK, "font-weight:700") + sans(524, y + 33, CUT[r], 11, "#5e7290");
      row.forEach((v, c) => { if (!v) return; const on = c === first;
        g += (c > first ? `<path d="M${CX(c) - 37} ${y + 21}h8m-4 -4l4 4l-4 4" fill="none" stroke="#aab6c6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>` : "")
          + `<rect x="${CX(c) - 23}" y="${y + 7}" width="46" height="28" rx="8" fill="${on ? T.blue[0] : "#fff"}" stroke="${on ? "#426da9" : "#d3dce8"}" stroke-width="${on ? 1.6 : 1.2}"/>` + mono(CX(c), y + 25.5, String(v), 13, on ? T.blue[2] : INK, "text-anchor:middle;font-weight:700"); });
      h += R(2, .06 + r * .17, g);
      const t = KEEP[r] ? T.teal : T.red; h += R(3, .1 + r * .16, `<circle cx="${CX(first) + 23}" cy="${y + 7}" r="8.5" fill="${t[0]}" stroke="${t[1]}" stroke-width="1.3"/>` + ico(KEEP[r] ? ICON.check : ICON.x, CX(first) + 17.5, y + 1.5, 11, t[2])); });
    h += R(2, .9, sans(516, 414, "The brackets of the Hyperband paper’s example, with its 81 units of", 11.5, "#5e7290") + sans(516, 430, "training read as epochs. A third of the trials passes each cut.", 11.5, "#5e7290"));
    h += R(3, .85, `<circle cx="524" cy="462" r="7.5" fill="${T.teal[0]}" stroke="${T.teal[1]}" stroke-width="1.3"/>` + ico(ICON.check, 519, 457, 10, T.teal[2]) + sans(538, 466, "the slow starter is in the best third by then", 11.5, "#5e7290")
      + `<circle cx="812" cy="462" r="7.5" fill="${T.red[0]}" stroke="${T.red[1]}" stroke-width="1.3"/>` + ico(ICON.x, 807, 457, 10, T.red[2]) + sans(826, 466, "it is not yet", 11.5, "#5e7290"));
    h += R(4, .1, `<rect x="508" y="342" width="454" height="50" rx="13" fill="none" stroke="#253850" stroke-width="2"/>`);
    root.innerHTML = h + K.controls(ID, 518);
    const k1 = root.querySelector(".k1"), k2 = root.querySelector(".k2"), k3 = root.querySelector(".k3");
    K.player({ root, dur: [2800, 3000, 3000, 2600, 2200], rest: "One of the 18 trials stopped at the first cut deserves a second look. Press Next",
      say: ["After one epoch this trial ranks last of 27, so the first cut stops it", "Left to run, it would have ended first: a slow start is not a bad trial",
        "Hyperband runs halving several times; each bracket makes its first cut later", "A first cut at 1 or 3 epochs stops this slow starter; by 9 epochs it is in the best third",
        "The last bracket never cuts: it is plain random search, kept as insurance"],
      paint(a) { const p0 = a.p(0), p1 = a.p(1);
        k1.setAttribute("width", f1(396 * cl(p0 / .45))); k2.setAttribute("width", f1((X(1) - 80 + 1.5) * cl((p0 - .5) / .25))); k3.setAttribute("width", f1(X(1) - 80 + (X(27) - X(1) + 3) * cl(p1 / .85))); } });
  })();
  /* /SCALE:HPO-B5 */

  /* SCALE:HPO-B6 ASHA: four GPUs under synchronous halving and under ASHA, on the same stream of trials */
  (() => {
    const K = window.scKit, H = window.scHpo, root = document.querySelector("#sc-hpoprune .sc-hp3"); if (!K || !H || !root) return;
    const { sans, mono, card, R, cl, ease, f1, INK, MUTED, TONE: T, badge, pill } = K, ID = "sc-hp3";
    const A = H.asha(9), X = t => 118 + t / A.T * 822, T3 = [T.blue, T.teal, T.purple];
    const bars = (y0, J) => J.map(j => { const x = X(j.a), w = Math.max(3, X(Math.min(j.b, A.T)) - x - 1.5), y = y0 + j.w * 27, t = T3[j.k];
      return `<rect x="${f1(x)}" y="${y}" width="${f1(w)}" height="21" rx="5" fill="${t[0]}" stroke="${t[1]}" stroke-width="1.2"/>` + (w > 15 ? mono(f1(x + w / 2), y + 14.5, String(j.id + 1), 10.5, t[2], "text-anchor:middle;font-weight:700") : ""); }).join("");
    const idle = y0 => { let s = ""; for (let w = 0; w < A.W; w++) { const J = A.sync.filter(j => j.w === w).sort((a, b) => a.a - b.a); let t = 0;
        J.concat([{ a: A.T, b: A.T }]).forEach(j => { if (j.a - t > .04) s += `<rect x="${f1(X(t))}" y="${y0 + w * 27}" width="${f1(X(j.a) - X(t) - 1.5)}" height="21" rx="5" fill="url(#${ID}-hatch)" stroke="#dde3ec" stroke-width="1"/>`; t = Math.max(t, j.b); }); } return s; };
    const axis = (y, ya) => { let s = ""; for (let t = 0; t <= A.T; t += 2) s += `<path d="M${f1(X(t))} ${ya}v5" stroke="#c3ccd9" stroke-width="1.2"/>` + mono(f1(X(t)), y, String(t), 10.5, MUTED, "text-anchor:middle"); return s; };
    const lab = y0 => [0, 1, 2, 3].map(w => sans(46, y0 + w * 27 + 15, "GPU " + (w + 1), 11.5, "#5e7290", "font-weight:600")).join("");
    let h = K.defs(ID) + `<defs><pattern id="${ID}-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#f6f8fb"/><path d="M0 0V6" stroke="#d6dde8" stroke-width="2"/></pattern>`
      + `<clipPath id="${ID}-c1"><rect class="k1" x="116" y="110" width="0" height="142"/></clipPath><clipPath id="${ID}-c2"><rect class="k2" x="116" y="336" width="0" height="130"/></clipPath></defs>`;
    h += card(ID, 30, 66, 940, 214) + badge("clock", 46, 78, 32, T.amber) + sans(88, 99, "Synchronous halving: nine trials, and every cut waits for its slowest", 15, INK, "font-weight:700") + K.chip("c1", 786, 81, 168, 26)
      + lab(120) + `<g clip-path="url(#${ID}-c1)">` + idle(120) + bars(120, A.sync)
      + A.ends.slice(0, 2).map((e, k) => `<path d="M${f1(X(e))} 114V248" stroke="#a8532f" stroke-width="1.3" stroke-dasharray="4 3"/>` + sans(f1(X(e) + 6), 244, k ? "all 3 have reached three epochs" : "all 9 have trained one epoch", 10.5, "#8a4424", "font-weight:650")).join("") + `</g>`
      + axis(268, 252) + sans(46, 268, "epochs", 10.5, MUTED);
    h += card(ID, 30, 292, 940, 214) + badge("zap", 46, 304, 32, T.teal) + sans(88, 325, "ASHA: promote or start a new trial, never wait", 15, INK, "font-weight:700") + K.chip("c2", 786, 307, 168, 26)
      + lab(346) + `<g clip-path="url(#${ID}-c2)">` + bars(346, A.jobs) + `</g>` + axis(476, 458) + sans(46, 476, "epochs", 10.5, MUTED)
      + [["1 epoch, a new trial", T.blue], ["promoted to 3 epochs", T.teal], ["promoted to 9 epochs", T.purple]].map((l, i) => `<rect x="${250 + i * 196}" y="485" width="20" height="12" rx="4" fill="${l[1][0]}" stroke="${l[1][1]}" stroke-width="1.2"/>` + sans(276 + i * 196, 495.5, l[0], 11.5, "#5e7290")).join("")
      + `<rect x="838" y="485" width="20" height="12" rx="4" fill="url(#${ID}-hatch)" stroke="#dde3ec" stroke-width="1"/>` + sans(864, 495.5, "idle", 11.5, "#5e7290") + sans(46, 495.5, "the number is the trial", 11.5, "#5e7290");
    h += R(2, .1, `<rect x="782" y="77" width="176" height="34" rx="17" fill="none" stroke="#253850" stroke-width="1.8"/><rect x="782" y="303" width="176" height="34" rx="17" fill="none" stroke="#253850" stroke-width="1.8"/>`);
    root.innerHTML = h + K.controls(ID, 518);
    const k1 = root.querySelector(".k1"), k2 = root.querySelector(".k2"), c1 = root.querySelector(".c1"), c2 = root.querySelector(".c2"), pc = v => Math.round(100 * v);
    K.player({ root, dur: [3400, 3400, 2200], rest: "Four GPUs, rungs at 1, 3 and 9 epochs. Press Next",
      say: ["Synchronous halving: nobody is promoted until the whole rung has finished, so GPUs wait", "ASHA: a free GPU promotes a top-third trial of a rung so far, or else starts a new one",
        `Same four GPUs, same time: ${A.tried} trials tried in place of 9, and no GPU waits`],
      paint(a) { const p0 = a.p(0), p1 = a.p(1), p2 = a.p(2);
        k1.setAttribute("width", f1(826 * p0)); k2.setAttribute("width", f1(826 * p1));
        K.setChip(c1, p0 >= .999 ? (p2 > .1 ? `9 trials, idle ${pc(1 - A.busySync)}%` : `idle ${pc(1 - A.busySync)}% of the time`) : "running", p0 >= .999 ? "warn" : "");
        K.setChip(c2, p1 >= .999 ? (p2 > .1 ? `${A.tried} trials, idle ${pc(1 - A.busyAsha)}%` : "no GPU idle") : p1 > 0 ? "running" : "not started", p1 >= .999 ? "good" : ""); } });
  })();
  /* /SCALE:HPO-B6 */
}
