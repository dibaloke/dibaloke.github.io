import "./tuning.js";

export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:HPO-C1 Optuna, step 1: a study calls the objective; each suggest call is answered by the sampler and grows the space */
  (() => {
    const K = window.scKit, H = window.scHpo, root = document.querySelector("#sc-optuna .sc-ho1"); if (!K || !H || !root) return;
    const { sans, mono, card, R, cl, f1, INK, MUTED, TONE: T, badge, pill } = K, ID = "sc-ho1";
    const ST = H.study(1157), best = H.bestOf(ST), fmt = t => [String(t.n), H.lr(t.u), t.opt, t.mom ? t.mom.toFixed(2) : "–", t.value.toFixed(2)];
    let h = K.defs(ID) + card(ID, 30, 66, 300, 440) + badge("table", 46, 78, 32, T.blue) + sans(88, 99, "The study", 15, INK, "font-weight:700");
    const kv = (y, k, v, m, a) => R(m, a, `<rect x="46" y="${y}" width="268" height="27" rx="8" fill="#f8fafd" stroke="#e7ecf3" stroke-width="1.1"/>` + sans(58, y + 18, k, 12, "#5e7290") + mono(302, y + 18.5, v, 12, INK, "text-anchor:end;font-weight:700"));
    h += kv(116, "direction", "minimize", 0, .1) + kv(149, "sampler", "TPE, the default", 0, .3) + kv(182, "pruner", "median, the default", 0, .5);
    const COLS = [[54, "start", "#"], [80, "start", "lr"], [146, "start", "opt"], [206, "start", "mom."], [304, "end", "loss"]];
    h += R(0, .7, sans(46, 232, "trials", 12.5, INK, "font-weight:700") + COLS.map(c => sans(c[0], 252, c[2], 10.5, MUTED, "text-anchor:" + c[1] + ";font-weight:600")).join("") + `<path d="M46 258H314" stroke="#e3e9f2" stroke-width="1.2"/>`);
    const trow = (t, i, m, a) => { const y = 263 + i * 25, v = fmt(t); return R(m, a, `<rect x="46" y="${y}" width="268" height="22" rx="6" fill="${i % 2 ? "#fff" : "#f8fafd"}"/>` + COLS.map((c, j) => mono(c[0], y + 15, v[j], 11, j === 4 ? INK : "#33455c", "text-anchor:" + c[1] + (j === 4 ? ";font-weight:700" : ""))).join("")); };
    h += trow(ST[0], 0, 3, .55) + trow(ST[1], 1, 4, .85) + [2, 3, 4, 5].map((n, i) => trow(ST[n], n, 5, .05 + i * .12)).join("")
      + R(5, .55, sans(180, 428, "and 44 more", 11.5, MUTED, "text-anchor:middle")) + R(5, .75, pill(46, 456, 268, 26, `50 trials: best ${best.value.toFixed(2)}, at trial ${best.n}`, T.teal, 11.5));
    // one call of the objective
    const O4 = ' data-out="4"';
    h += card(ID, 344, 66, 300, 440) + badge("play", 360, 78, 32, T.teal) + sans(402, 99, "One call of objective", 15, INK, "font-weight:700") + K.chip("tn", 556, 82, 74, 24);
    const ask = (y, call, val, t, m, a, gap, more = "") => R(m, a, `<rect x="358" y="${y}" width="272" height="50" rx="11" fill="#f8fafd" stroke="#e7ecf3" stroke-width="1.1"/>` + mono(370, y + 21, call, 11.5, INK), more)
      + R(m, a + gap, sans(370, y + 39, "the sampler answers", 11, MUTED) + pill(524, y + 25, 94, 20, val, t, 11.5), more);
    const ret = (t, m, a, more = "") => R(m, a, `<rect x="358" y="290" width="272" height="50" rx="11" fill="${T.teal[0]}" stroke="${T.teal[1]}" stroke-width="1.2"/>` + mono(370, 311, "return train(t)", 11.5, T.teal[2], "font-weight:700") + sans(370, 329, "the validation loss after training", 11, T.teal[2]) + mono(618, 321, t.value.toFixed(2), 15, T.teal[2], "text-anchor:end;font-weight:700"), more);
    h += ask(116, 't.suggest_float("lr", …)', H.lr(ST[0].u), T.blue, 1, .1, .4, O4) + ask(174, 't.suggest_categorical("opt", …)', ST[0].opt, T.blue, 2, .05, .35, O4)
      + R(2, .6, `<rect x="358" y="232" width="272" height="50" rx="11" fill="#fff" stroke="#d3dce8" stroke-width="1.2" stroke-dasharray="5 4"/>` + mono(370, 253, 't.suggest_float("momentum", …)', 11.5, MUTED) + sans(370, 271, "never reached: opt is not sgd", 11, MUTED), O4) + ret(ST[0], 3, .05, O4);
    h += ask(116, 't.suggest_float("lr", …)', H.lr(ST[1].u), T.blue, 4, .04, .1) + ask(174, 't.suggest_categorical("opt", …)', ST[1].opt, T.blue, 4, .2, .1) + ask(232, 't.suggest_float("momentum", …)', ST[1].mom.toFixed(2), T.purple, 4, .4, .12) + ret(ST[1], 4, .68);
    h += `<rect x="358" y="362" width="272" height="124" rx="12" fill="#fff" stroke="#d6deea" stroke-width="1.2"/>` + sans(372, 386, "Who does what", 13, INK, "font-weight:700")
      + sans(372, 408, "the study", 11.5, "#2f5fa5", "font-weight:700") + sans(444, 408, "calls the objective, keeps rows", 11.5, "#5e7290")
      + sans(372, 430, "the sampler", 11.5, "#2f5fa5", "font-weight:700") + sans(444, 430, "answers each suggest call", 11.5, "#5e7290")
      + sans(372, 452, "your code", 11.5, "#1d6360", "font-weight:700") + sans(444, 452, "trains and returns one number", 11.5, "#5e7290")
      + sans(372, 474, "the pruner", 11.5, "#8a4424", "font-weight:700") + sans(444, 474, "may stop a trial early: next step", 11.5, "#5e7290");
    // the space, as the calls reveal it
    h += card(ID, 658, 66, 312, 440) + badge("branch", 674, 78, 32, T.purple) + sans(716, 99, "The space, as the code found it", 15, INK, "font-weight:700");
    const node = (x, y, w, name, sub, t, m, a) => R(m, a, `<rect x="${x}" y="${y}" width="${w}" height="46" rx="11" fill="${t[0]}" stroke="${t[1]}" stroke-width="1.2"/>` + mono(x + 12, y + 19, name, 12, t[2], "font-weight:700") + sans(x + 12, y + 36, sub, 11, t[2]));
    h += node(700, 122, 228, "lr", "a number, log scale, 1e-5 to 1e-2", T.blue, 1, .6) + R(2, .5, `<path d="M814 168V192" stroke="#aab6c6" stroke-width="1.5"/>`) + node(700, 192, 228, "opt", "a choice: adamw or sgd", T.blue, 2, .55)
      + R(2, .75, `<path d="M748 238V264M880 238V264" stroke="#aab6c6" stroke-width="1.5"/>` + pill(700, 264, 96, 24, "adamw", T.grey, 11.5) + pill(832, 264, 96, 24, "sgd", T.grey, 11.5) + sans(748, 306, "ends here", 11, MUTED, "text-anchor:middle"))
      + R(4, .5, `<path d="M880 288V316" stroke="#8565ac" stroke-width="1.5"/>`) + node(780, 316, 176, "momentum", "a number, 0.8 to 0.99", T.purple, 4, .55);
    h += `<rect x="674" y="390" width="280" height="96" rx="12" fill="#f8fafd" stroke="#e7ecf3" stroke-width="1.1"/>` + sans(688, 414, "Define-by-run", 13, INK, "font-weight:700") + sans(688, 435, "No space is declared up front. A suggest", 11.5, "#5e7290")
      + sans(688, 452, "call adds its setting the first time a", 11.5, "#5e7290") + sans(688, 469, "trial reaches it.", 11.5, "#5e7290");
    root.innerHTML = h + K.controls(ID, 518);
    const tn = root.querySelector(".tn");
    K.player({ root, step: 1, dur: [2600, 2800, 2800, 2400, 3600, 2800], code: [[6, 7], [0, 1], [2, 3], [5], [2, 3, 4, 5], [7]], rest: "One objective, one study. Press Next to run its first trials",
      say: ["create_study opens an empty study; optimize calls the objective once per trial", "Trial 0 asks for a learning rate: the sampler answers, and the study notes the range",
        "It asks for an optimizer and gets adamw, so the branch for sgd never runs", "The returned loss is stored with the values that produced it: one row of the study",
        "Trial 1 draws sgd, reaches a new suggest call, and the space grows a branch", "Ten random trials, then TPE: after 50 calls the study holds every value and result"],
      paint(a) { const ph = a.rest ? -1 : a.ph; K.setChip(tn, ph < 1 ? "not yet" : ph < 4 ? "trial 0" : "trial 1", ph >= 1 ? "good" : ""); } });
  })();
  /* /SCALE:HPO-C1 */

  /* SCALE:HPO-C2 Optuna, step 2: a trial reports each epoch, and the median pruner stops it when it falls behind */
  (() => {
    const K = window.scKit, H = window.scHpo, root = document.querySelector("#sc-optuna .sc-ho2"); if (!K || !H || !root) return;
    const { sans, mono, card, R, cl, f1, INK, MUTED, TONE: T, badge, pill, ico, ICON } = K, ID = "sc-ho2";
    const ST = H.study(1157), TP = ST.filter(t => t.state === "PRUNED").find(t => t.vals.length >= 5 && t.n >= 5), TC = ST.find(t => t.n > TP.n && t.state === "COMPLETE");
    const DONE = ST.filter(t => t.n < TP.n && t.state === "COMPLETE"), MED = Array.from({ length: 27 }, (_, s) => H.median(DONE.map(t => t.vals[s]))), NP = TP.vals.length;
    const X = s => 96 + s * 19.4, Y = l => 420 - (l - .28) / .74 * 290, line = (v, n = v.length) => v.slice(0, n).map((y, s) => (s ? "L" : "M") + f1(X(s)) + " " + f1(Y(y))).join("");
    let h = K.defs(ID) + `<defs><clipPath id="${ID}-cp"><rect class="clip" x="90" y="110" width="0" height="326"/></clipPath></defs>`
      + card(ID, 30, 66, 610, 440) + badge("bars", 46, 78, 32, T.purple) + sans(88, 99, `Trial ${TP.n} reports, the pruner compares`, 15, INK, "font-weight:700")
      + `<rect x="96" y="116" width="510" height="312" rx="9" fill="#fbfcfe" stroke="#d3dce8" stroke-width="1.2"/>`;
    [.4, .6, .8, 1].forEach(l => { h += `<path d="M97 ${f1(Y(l))}H605" stroke="#edf1f6" stroke-width="1"/>` + mono(88, f1(Y(l) + 3.5), l.toFixed(1), 10.5, MUTED, "text-anchor:end"); });
    [0, 5, 10, 15, 20, 26].forEach(s => { h += mono(f1(X(s)), 445, String(s), 10.5, MUTED, "text-anchor:middle"); });
    h += `<text class="ddp-small" transform="translate(50 272) rotate(-90)" text-anchor="middle" style="font-size:11.5px;fill:#5e7290;font-weight:600">validation loss</text>`
      + sans(351, 463, "step: the epoch number passed to report", 11.5, "#5e7290", "text-anchor:middle;font-weight:600")
      + `<path d="M56 487h20" stroke="#c3ccd9" stroke-width="1.6"/>` + sans(82, 491, `${DONE.length} finished trials`, 11.5, "#5e7290") + `<path d="M196 487h20" stroke="#253850" stroke-width="2.2"/>` + sans(222, 491, "their median", 11.5, "#5e7290")
      + `<path d="M318 487h20" stroke="#8565ac" stroke-width="2.4"/>` + sans(344, 491, `trial ${TP.n}`, 11.5, "#5e7290") + `<path d="M414 487h20" stroke="#348b88" stroke-width="2.4"/>` + sans(440, 491, `trial ${TC.n}`, 11.5, "#5e7290");
    h += DONE.map(t => `<path d="${line(t.vals)}" fill="none" stroke="#cfd6e1" stroke-width="1.3"/>`).join("")
      + `<path class="dr" data-m="1" data-a="0" data-d=".5" pathLength="1" d="${line(MED)}" stroke="#253850" stroke-width="2.2" stroke-linejoin="round"/>`
      + R(1, .5, sans(f1(X(26) - 4), f1(Y(MED[26]) - 9), "median", 11.5, INK, "text-anchor:end;font-weight:700"))
      + `<path class="tp" fill="none" stroke="#8565ac" stroke-width="2.4" stroke-linejoin="round"/>` + TP.vals.map((v, s) => `<circle class="pd" cx="${f1(X(s))}" cy="${f1(Y(v))}" r="4.6" fill="#8565ac" stroke="#fff" stroke-width="1.4" style="opacity:0"/>`).join("")
      + `<g class="cut" style="opacity:0"><circle cx="${f1(X(NP - 1))}" cy="${f1(Y(TP.vals[NP - 1]))}" r="11" fill="#fdf1ea" stroke="#a8532f" stroke-width="1.6"/>` + ico(ICON.scissors, X(NP - 1) - 7, Y(TP.vals[NP - 1]) - 7, 14, "#a8532f") + `</g>`
      + `<g clip-path="url(#${ID}-cp)"><path d="${line(TC.vals)}" fill="none" stroke="#348b88" stroke-width="2.4" stroke-linejoin="round"/></g>`
      + R(3, .9, `<circle cx="${f1(X(26))}" cy="${f1(Y(TC.value))}" r="5" fill="#348b88" stroke="#fff" stroke-width="1.5"/>` + mono(f1(X(26) - 8), f1(Y(TC.value) - 10), TC.value.toFixed(2), 12, "#1d6360", "text-anchor:end;font-weight:700"));
    h += card(ID, 654, 66, 316, 440) + badge("scissors", 670, 78, 32, T.red) + sans(712, 99, "Said and answered", 15, INK, "font-weight:700")
      + `<rect x="668" y="116" width="288" height="74" rx="12" fill="#253850"/><text class="ddp-mono c1" x="682" y="145" style="font-size:12.5px;fill:#e3eaee"></text><text class="ddp-mono c2" x="682" y="171" style="font-size:12.5px;fill:#9fb0c4"></text>`;
    const row = (y, lab, cls) => `<rect x="668" y="${y}" width="288" height="30" rx="9" fill="#f8fafd" stroke="#e7ecf3" stroke-width="1.1"/>` + sans(680, y + 19.5, lab, 12.5, "#5e7290") + K.chip(cls, 806, y + 4, 140, 22);
    h += row(202, `trial ${TP.n}`, "s1") + row(238, "epochs it ran", "s2") + R(3, 0, row(274, `trial ${TC.n}`, "s3"));
    h += `<rect x="668" y="320" width="288" height="170" rx="12" fill="#fff" stroke="#d6deea" stroke-width="1.2"/>` + sans(682, 344, "Pruners to choose from", 13, INK, "font-weight:700");
    [["MedianPruner", "the default: stop a trial behind the median", T.teal], ["SuccessiveHalvingPruner", "the cuts of the last slide, asynchronous", T.grey], ["HyperbandPruner", "several brackets of those cuts", T.grey]].forEach((p, i) => { const y = 356 + i * 43;
      h += `<rect x="678" y="${y}" width="268" height="38" rx="9" fill="${p[2][0]}" stroke="${p[2][1]}" stroke-width="1.1"/>` + mono(688, y + 16, p[0], 11.5, i ? INK : T.teal[2], "font-weight:700") + sans(688, y + 31, p[1], 11, i ? "#5e7290" : T.teal[2]); });
    root.innerHTML = h + K.controls(ID, 518);
    const q = s => root.querySelector(s), tp = q(".tp"), pd = [...root.querySelectorAll(".pd")], cut = q(".cut"), clip = q(".clip"), c1 = q(".c1"), c2 = q(".c2"), s1 = q(".s1"), s2 = q(".s2"), s3 = q(".s3");
    K.player({ root, step: 2, dur: [2800, 2800, 2600, 3200], code: [[1, 2, 3], [4], [4], [1, 5]], rest: `Trial ${TP.n} is about to train. Press Next`,
      say: ["Every epoch the trial reports its loss, and the study stores it under that step", "should_prune asks the pruner: by default, is this trial behind the median?",
        `At step ${NP - 1} it is behind: TrialPruned ends the trial, ${27 - NP} epochs early`, `Trial ${TC.n} stays ahead of the median, runs all 27 epochs and returns its loss`],
      paint(a) { const p0 = a.p(0), p1 = a.p(1), p2 = a.p(2), p3 = a.p(3);
        // reports that are in: all but the last two in the first move, one more once the median is drawn, the last one in the third move
        const n = a.rest ? 0 : p2 > .2 ? NP : p1 > .62 ? NP - 1 : Math.min(NP - 2, Math.floor(p0 * (NP - 2) + .35)), asked = p1 > .78, pruned = p2 > .5;
        pd.forEach((c, s) => { c.style.opacity = s < n ? 1 : 0; c.setAttribute("fill", pruned && s === NP - 1 ? "#a8532f" : "#8565ac"); });
        tp.setAttribute("d", n > 1 ? line(TP.vals, n) : ""); cut.style.opacity = cl((p2 - .5) / .15); clip.setAttribute("width", f1((X(26) - 90 + 6) * p3));
        c1.textContent = p3 > 0 ? `t.report(${TC.vals[Math.min(26, Math.floor(p3 * 27))].toFixed(3)}, step=${Math.min(26, Math.floor(p3 * 27))})` : n ? `t.report(${TP.vals[n - 1].toFixed(3)}, step=${n - 1})` : "t.report(…, step=…)";
        c2.textContent = p3 > 0 ? "t.should_prune()  →  False" : asked ? `t.should_prune()  →  ${pruned ? "True" : "False"}` : "t.should_prune()  →  …"; c2.style.fill = p3 > 0 || !asked ? "#9fb0c4" : pruned ? "#f0a98a" : "#8fd6c4";
        K.setChip(s1, pruned ? "PRUNED" : "RUNNING", pruned ? "bad" : ""); K.setChip(s2, pruned ? `${NP} of 27` : `${n} so far`, pruned ? "warn" : "");
        K.setChip(s3, p3 >= .999 ? "COMPLETE" : "RUNNING", p3 >= .999 ? "good" : ""); } });
  })();
  /* /SCALE:HPO-C2 */

  /* SCALE:HPO-C3 Optuna, step 3: the finished study as a history plot, the best trial, a table and importances */
  (() => {
    const K = window.scKit, H = window.scHpo, root = document.querySelector("#sc-optuna .sc-ho3"); if (!K || !H || !root) return;
    const { sans, mono, card, R, cl, ease, f1, INK, MUTED, TONE: T, badge, pill } = K, ID = "sc-ho3";
    const ST = H.study(1157), best = H.bestOf(ST), IMP = H.importance(ST), C = ST.filter(t => t.state === "COMPLETE"), X = n => 92 + n * 8.8, Y = l => 284 - (l - .28) / .74 * 158;
    let run = 9, bl = ""; C.forEach((t, i) => { if (t.value < run) { bl += (i ? `H${f1(X(t.n))}V` : `M${f1(X(t.n))} `) + f1(Y(t.value)); run = t.value; } }); bl += `H${f1(X(49))}`;
    let h = K.defs(ID) + card(ID, 30, 66, 520, 252) + badge("bars", 46, 78, 32, T.blue) + mono(88, 99, "plot_optimization_history", 13.5, INK, "font-weight:700")
      + `<circle cx="404" cy="94" r="4" fill="#426da9"/>` + sans(413, 98, "a trial", 11.5, "#5e7290") + `<path d="M462 94h18" stroke="#a8532f" stroke-width="2.2"/>` + sans(486, 98, "best so far", 11.5, "#5e7290")
      + `<rect x="86" y="116" width="448" height="176" rx="9" fill="#fbfcfe" stroke="#d3dce8" stroke-width="1.2"/>`;
    [.4, .6, .8].forEach(l => { h += `<path d="M87 ${f1(Y(l))}H533" stroke="#edf1f6" stroke-width="1"/>` + mono(78, f1(Y(l) + 3.5), l.toFixed(1), 10.5, MUTED, "text-anchor:end"); });
    [0, 10, 20, 30, 40].forEach(n => { h += mono(f1(X(n)), 308, String(n), 10.5, MUTED, "text-anchor:middle"); }); h += sans(534, 308, "trial 49", 10.5, MUTED, "text-anchor:end");
    h += `<path class="dr" data-m="0" data-a=".1" data-d=".85" pathLength="1" d="${bl}" stroke="#a8532f" stroke-width="2.2" stroke-linejoin="round"/>`
      + C.map(t => `<circle class="hd" data-n="${t.n}" cx="${f1(X(t.n))}" cy="${f1(Y(t.value))}" r="4" fill="#426da9" stroke="#fff" stroke-width="1.2" style="opacity:0"/>`).join("")
      + R(1, .1, `<circle cx="${f1(X(best.n))}" cy="${f1(Y(best.value))}" r="9" fill="none" stroke="#253850" stroke-width="2"/>` + `<path d="M${f1(X(best.n))} ${f1(Y(best.value) - 10)}V236" stroke="#253850" stroke-width="1.3" stroke-dasharray="3 3"/>`
        + `<rect x="${f1(X(best.n) - 118)}" y="196" width="236" height="40" rx="10" fill="#fff" stroke="#253850" stroke-width="1.4"/>` + sans(f1(X(best.n) - 106), 213, `trial ${best.n}, loss ${best.value.toFixed(2)}`, 12, INK, "font-weight:700")
        + mono(f1(X(best.n) - 106), 229, `{"lr": ${H.lr(best.u)}, "opt": "${best.opt}"}`, 11, "#33455c"));
    // importances
    h += card(ID, 564, 66, 406, 252) + badge("sliders", 580, 78, 32, T.purple) + mono(622, 99, "get_param_importances", 13.5, INK, "font-weight:700");
    IMP.forEach((p, i) => { const y = 124 + i * 48; h += mono(582, y + 23, p[0], 12.5, INK, "font-weight:700") + `<rect x="672" y="${y + 10}" width="224" height="18" rx="9" fill="#ece6f5"/><rect class="ib" data-w="${f1(224 * p[1])}" x="672" y="${y + 10}" width="0" height="18" rx="9" fill="#8565ac"/>` + R(3, .3 + i * .12, mono(952, y + 23.5, p[1].toFixed(2), 13, T.purple[2], "text-anchor:end;font-weight:700")); });
    h += sans(582, 288, "Each setting’s share of the spread of the loss;", 11.5, "#5e7290") + sans(582, 304, "the shares add up to 1.", 11.5, "#5e7290");
    // the dataframe
    const COL = [[60, "number"], [164, "value"], [286, "params_lr"], [432, "params_opt"], [580, "params_momentum"], [776, "state"]], pick = [ST[0], ST[1], ST.find(t => t.state === "PRUNED" && t.vals.length > 1), best];
    const cells = t => [String(t.n), t.value.toFixed(4), Math.pow(10, t.u).toFixed(6), t.opt, t.mom ? t.mom.toFixed(4) : "NaN", t.state];
    h += card(ID, 30, 330, 940, 176) + badge("table", 46, 342, 32, T.teal) + mono(88, 363, "study.trials_dataframe()", 13.5, INK, "font-weight:700") + R(2, .7, pill(742, 346, 212, 24, `50 rows: ${C.length} COMPLETE, ${ST.length - C.length} PRUNED`, T.grey, 11))
      + `<rect x="46" y="382" width="908" height="24" rx="7" fill="#f1f4f9"/>` + COL.map(c => mono(c[0], 398.5, c[1], 11.5, "#5e7290", "font-weight:700")).join("");
    pick.forEach((t, i) => { const y = 410 + i * 23, b = t === best, v = cells(t);
      h += R(2, .12 + i * .14, (b ? `<rect x="46" y="${y - 1}" width="908" height="22" rx="6" fill="${T.teal[0]}" stroke="${T.teal[1]}" stroke-width="1.1"/>` : "") + COL.map((c, j) => mono(c[0], y + 14.5, v[j], 11.5, j === 5 ? (t.state === "PRUNED" ? "#8a4424" : "#1d6360") : v[j] === "NaN" ? MUTED : INK, j === 5 || b ? "font-weight:700" : "")).join("")); });
    root.innerHTML = h + K.controls(ID, 518);
    const hd = [...root.querySelectorAll(".hd")], ib = [...root.querySelectorAll(".ib")];
    K.player({ root, step: 3, dur: [3000, 2400, 2800, 2600], code: [[3], [0], [1], [2]], rest: "Fifty trials are in the study. Press Next to read it",
      say: ["The history plot: a dot for every completed trial, and a line for the best so far", `best_params is the setting of the best trial: here trial ${best.n}`,
        "trials_dataframe has one row per trial; a setting that was never asked for is NaN", "Importances share out the spread of the loss: here two thirds is the learning rate"],
      paint(a) { const p0 = a.p(0), p3 = a.p(3); hd.forEach(c => { c.style.opacity = cl(p0 * 58 - +c.dataset.n); }); ib.forEach((b, i) => { b.setAttribute("width", f1(+b.dataset.w * ease(cl((p3 - .05 - i * .12) / .5)))); }); } });
  })();
  /* /SCALE:HPO-C3 */
}
