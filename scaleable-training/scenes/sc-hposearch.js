import "./tuning.js";

export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:HPO-A1 by hand: nine runs, one after another */
  (() => {
    const K = window.scKit, H = window.scHpo, root = document.querySelector("#sc-hposearch .sc-hs1"); if (!K || !H || !root) return;
    const { sans, mono, card, R, cl, f1, INK, MUTED, TONE: T, badge, pill, ico, ICON } = K, ID = "sc-hs1", P = H.P;
    const RUNS = [[-2, .05, "1e-2"], [-3, .05, "1e-3"], [-4, .05, "1e-4"], [-3, .1, "1e-3"], [-3, 0, "1e-3"], [-2.523, .05, "3e-3"], [-3.523, .05, "3e-4"], [-3.301, .05, "5e-4"], [-3.155, .05, "7e-4"]];
    const L = RUNS.map(r => H.loss(r[0], r[1])), MOVE = [0, 0, 0, 1, 1, 2, 2, 2, 2], N = RUNS.length;
    const slot = RUNS.map((_, i) => { const m = MOVE[i], same = MOVE.filter(x => x === m).length, k = MOVE.slice(0, i).filter(x => x === m).length; return [m, k, same]; });
    // a point that sits on top of an earlier one (the same learning rate, another weight decay) is fine: the plane separates them
    let h = K.defs(ID) + card(ID, 30, 66, 580, 440) + badge("sliders", 46, 78, 32, T.amber) + sans(88, 99, "Two settings, tuned by hand", 15, INK, "font-weight:700")
      + sans(594, 99, "each dot is one full training run", 12, MUTED, "text-anchor:end") + H.plane();
    for (let i = 1; i < N; i++) h += `<path class="seg" data-i="${i}" pathLength="1" d="M${f1(P.X(RUNS[i - 1][0]))} ${f1(P.Y(RUNS[i - 1][1]))}L${f1(P.X(RUNS[i][0]))} ${f1(P.Y(RUNS[i][1]))}" fill="none" stroke="#b98343" stroke-width="1.6" stroke-dasharray="1" stroke-dashoffset="1" stroke-linecap="round" style="opacity:0"/>`;
    [0, 1, 2, 3, 4, 5, 6, 8, 7].forEach(i => { const x = P.X(RUNS[i][0]), y = P.Y(RUNS[i][1]);
      h += `<circle class="mk" data-i="${i}" cx="${f1(x)}" cy="${f1(P.M(L[i]))}" r="3.4" fill="#b98343" style="opacity:0"/>`
        + `<g class="sc-hs-pt" data-i="${i}" data-best="0" style="opacity:0"><circle cx="${f1(x)}" cy="${f1(y)}" r="9.5" fill="#fff" stroke="#b98343" stroke-width="1.8"/><text class="ddp-mono" x="${f1(x)}" y="${f1(y + 3.8)}" text-anchor="middle" style="font-size:10.5px;font-weight:700;fill:#8f6126">${i + 1}</text></g>`; });
    // the notebook
    h += card(ID, 624, 66, 346, 300) + badge("file", 640, 78, 32, T.blue) + sans(682, 99, "Lab notebook", 15, INK, "font-weight:700") + K.chip("nb", 838, 81, 116, 26);
    for (let i = 0; i < N; i++) { const y = 118 + i * 26.5, w = 150 * (L[i] - .25) / .7;
      h += `<g class="sc-hs-row" data-i="${i}" data-best="0" style="opacity:0"><rect class="bg" x="636" y="${y}" width="322" height="23" rx="7" fill="#f8fafd" stroke="#e7ecf3" stroke-width="1"/>`
        + mono(646, y + 15.5, "#" + (i + 1), 11, "#8f6126", "font-weight:700") + mono(672, y + 15.5, "lr " + RUNS[i][2], 11, INK) + mono(730, y + 15.5, "wd " + (RUNS[i][1] ? RUNS[i][1].toFixed(2) : "0.00"), 11, INK)
        + `<rect x="792" y="${y + 7.5}" width="120" height="8" rx="4" fill="#e9eef5"/><rect class="bar" x="792" y="${y + 7.5}" width="${f1(w * .8)}" height="8" rx="4" fill="#b9c4d4"/>` + mono(950, y + 15.5, L[i].toFixed(2), 11, INK, "text-anchor:end;font-weight:650") + `</g>`; }
    // the bill
    const KNOB = [["learning rate", 1], ["weight decay", 1], ["warm-up", 0], ["dropout", 0], ["drop path", 0], ["batch size", 0]];
    h += card(ID, 624, 378, 346, 128) + badge("clock", 640, 390, 32, T.red) + sans(682, 411, "What it cost", 15, INK, "font-weight:700") + R(3, .05, pill(838, 394, 116, 25, "1 of 8 GPUs busy", T.red, 11)
      + sans(640, 444, "Nine runs in a row. Settings touched:", 12, "#5e7290")
      + KNOB.map((k, i) => { const x = 640 + (i % 3) * 107, y = 454 + Math.floor(i / 3) * 24, t = k[1] ? T.teal : T.grey; return `<rect x="${x}" y="${y}" width="101" height="20" rx="10" fill="${t[0]}" stroke="${t[1]}" stroke-width="1.1"/>` + sans(x + 50.5, y + 14, k[0], 10.5, t[2], "text-anchor:middle;font-weight:" + (k[1] ? 650 : 500)); }).join(""));
    root.innerHTML = h + K.controls(ID, 518);
    const all = s => [...root.querySelectorAll(s)].sort((a, b) => a.dataset.i - b.dataset.i), seg = all(".seg"), mk = all(".mk"), pt = all(".sc-hs-pt"), row = all(".sc-hs-row"), nb = root.querySelector(".nb");
    K.player({ root, dur: [3200, 2400, 3800, 2200], rest: "Nine training runs to spend. Press Next to tune by hand",
      say: ["Guess a learning rate, train, look at the loss, guess again: three runs, one at a time", "Keep the best one and try the weight decay: two more runs, little change",
        "Back to the learning rate, in smaller steps, until the loss stops falling", "Nine runs in a row on one GPU, two settings of six touched, and no record of why"],
      paint(a) { let shown = 0, best = -1;
        const v = RUNS.map((_, i) => { const s = slot[i]; return cl(a.p(s[0]) * s[2] - s[1]); });
        v.forEach((x, i) => { if (x >= .6) { shown++; if (best < 0 || L[i] < L[best]) best = i; } });
        for (let i = 0; i < N; i++) { const x = v[i]; pt[i].style.opacity = cl(x / .3); mk[i].style.opacity = cl((x - .3) / .3); row[i].style.opacity = cl((x - .35) / .3);
          pt[i].dataset.best = row[i].dataset.best = i === best ? 1 : 0; if (i) { seg[i - 1].style.opacity = x > 0 ? .8 : 0; seg[i - 1].style.strokeDashoffset = 1 - cl(x / .4); } }
        K.setChip(nb, shown ? `${shown} run${shown > 1 ? "s" : ""}, best ${best < 0 ? "" : L[best].toFixed(2)}` : "empty", shown === N ? "good" : ""); } });
  })();
  /* /SCALE:HPO-A1 */

  /* SCALE:HPO-A2 a grid: every combination, all at once, and what one more setting costs */
  (() => {
    const K = window.scKit, H = window.scHpo, root = document.querySelector("#sc-hposearch .sc-hs2"); if (!K || !H || !root) return;
    const { sans, mono, card, R, cl, f1, INK, MUTED, TONE: T, badge, pill } = K, ID = "sc-hs2", P = H.P, tex = H.tex;
    const US = [-4, -3, -2], WS = [0, .05, .1], PTS = US.flatMap(u => WS.map(w => [u, w])), L = PTS.map(p => H.loss(p[0], p[1])), bestI = L.indexOf(Math.min(...L));
    let h = K.defs(ID) + card(ID, 30, 66, 580, 440) + badge("grid", 46, 78, 32, T.blue) + sans(88, 99, "A grid: three values of each setting", 15, INK, "font-weight:700")
      + sans(594, 99, "nine runs, all at once", 12, MUTED, "text-anchor:end") + H.plane();
    US.forEach((u, c) => { h += `<path class="dr" data-m="1" data-a="${.08 + c * .12}" data-d=".4" pathLength="1" d="M${P.X(u)} ${P.Y(.1) - 12}V${f1(P.M(H.loss(u)) + 5)}" stroke="#426da9" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="1"/>`
      + R(1, .4 + c * .12, `<circle cx="${P.X(u)}" cy="${f1(P.M(H.loss(u)))}" r="4.6" fill="#426da9" stroke="#fff" stroke-width="1.4"/>`); });
    PTS.forEach((p, i) => { h += R(0, .1 + Math.floor(i / 3) * .2 + (i % 3) * .05, `<circle cx="${P.X(p[0])}" cy="${f1(P.Y(p[1]))}" r="8.5" fill="${i === bestI ? "#426da9" : "#fff"}" stroke="#426da9" stroke-width="1.8"/>`, ' data-d=".2"'); });
    h += R(1, .75, `<circle cx="${f1(P.X(H.BEST))}" cy="${f1(P.M(.33))}" r="5.5" fill="none" stroke="#1d6360" stroke-width="1.6"/>`);
    // what the nine runs bought
    h += card(ID, 624, 66, 346, 178) + badge("search", 640, 78, 32, T.blue) + sans(682, 99, "What nine runs tested", 15, INK, "font-weight:700");
    [["learning rates tried", "3", "of 9 runs"], ["best loss found", L[bestI].toFixed(2), "at lr 1e-3"], ["bottom of the valley", "0.33", "at lr 5e-4"]].forEach((s, i) => { const y = 122 + i * 38;
      h += R(i === 2 ? 1 : i, i === 2 ? .8 : .7, `<rect x="640" y="${y}" width="314" height="32" rx="9" fill="${i === 2 ? T.teal[0] : "#f8fafd"}" stroke="${i === 2 ? T.teal[1] : "#e7ecf3"}" stroke-width="1.1"/>` + sans(652, y + 20.5, s[0], 12.5, "#5e7290")
        + mono(868, y + 21, s[1], 14.5, i === 2 ? T.teal[2] : INK, "text-anchor:end;font-weight:700") + sans(876, y + 20.5, s[2], 11, MUTED)); });
    // the bill: k values of d settings
    h += card(ID, 624, 256, 346, 250) + badge("layers", 640, 268, 32, T.red) + sans(682, 289, "One more setting multiplies it", 15, INK, "font-weight:700") + R(2, .05, sans(640, 326, "values per setting", 12, "#5e7290") + sans(640, 366, "settings in the grid", 12, "#5e7290")
      + [3, 5].map((k, i) => `<g class="sc-bk-btn sc-bk-seg" role="button" tabindex="0" data-k="${k}" aria-pressed="false" aria-label="${k} values per setting"><rect x="${790 + i * 54}" y="309" width="48" height="26" rx="8"/><text class="ddp-small" x="${814 + i * 54}" y="326.5" text-anchor="middle">${k}</text></g>`).join("")
      + [2, 3, 4, 6].map((d, i) => `<g class="sc-bk-btn sc-bk-seg" role="button" tabindex="0" data-d="${d}" aria-pressed="false" aria-label="${d} settings"><rect x="${790 + i * 42}" y="349" width="36" height="26" rx="8"/><text class="ddp-small" x="${808 + i * 42}" y="366.5" text-anchor="middle">${d}</text></g>`).join("")
      + `<rect x="640" y="390" width="314" height="100" rx="12" fill="#fdf1ea" stroke="#e0a98d" stroke-width="1.2"/><g class="bill"></g>`);
    root.innerHTML = h + K.controls(ID, 518);
    const bill = root.querySelector(".bill"), ks = [...root.querySelectorAll("[data-k]")], ds = [...root.querySelectorAll("[data-d]")], st = { k: 3, d: 2 };
    const fmt = n => n.toLocaleString("en-US");
    function draw() { const runs = Math.pow(st.k, st.d), days = runs * 12 / 24;
      ks.forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.k === st.k))); ds.forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.d === st.d)));
      bill.innerHTML = mono(656, 418, Array(st.d).fill(st.k).join(" × ") + " =", 12.5, "#8a4424") + sans(938, 420, fmt(runs) + " runs", 19, "#8a4424", "text-anchor:end;font-weight:750", "ddp-label")
        + tex("kd", 656, 452, 15, "#8a4424") + sans(678, 452, "runs, each a full training job", 11.5, "#8a4424")
        + sans(656, 476, "at 12 GPU-hours a run", 11.5, "#8a4424") + sans(938, 476, days >= 730 ? fmt(Math.round(days / 365)) + " GPU-years" : fmt(Math.round(days * 10) / 10) + " GPU-days", 13.5, "#8a4424", "text-anchor:end;font-weight:700"); }
    ks.forEach(b => K.press(b, () => { st.k = +b.dataset.k; draw(); })); ds.forEach(b => K.press(b, () => { st.d = +b.dataset.d; draw(); })); draw();
    K.player({ root, dur: [2400, 3000, 2000], rest: "The same nine runs, laid out as a grid. Press Next",
      say: ["Three learning rates times three weight decays: nine runs that can train at the same time", "Seen from the learning-rate axis, nine runs test three values, and the valley is between two",
        "Every new setting multiplies the count: choose the numbers on the right"],
      onReset() { st.k = 3; st.d = 2; draw(); }, paint() {} });
  })();
  /* /SCALE:HPO-A2 */

  /* SCALE:HPO-A3 random search: nine draws, nine learning rates, and a button to draw again */
  (() => {
    const K = window.scKit, H = window.scHpo, root = document.querySelector("#sc-hposearch .sc-hs3"); if (!K || !H || !root) return;
    const { sans, mono, card, R, cl, f1, INK, MUTED, TONE: T, badge, pill } = K, ID = "sc-hs3", P = H.P, tex = H.tex, N = 9, GRID = H.loss(-3, .05);
    const sample = k => { const r = H.rng(7919 * (k + 1)); return Array.from({ length: N }, () => [-5 + 4 * r(), .1 * r()]); };
    // the draw shown first finds the valley, as three draws in four do; the draws that follow it beat the grid at that same long-run rate
    const first = 191;
    const st = { k: first, n: 1, won: 0, pts: sample(first), nn: 60 };
    let h = K.defs(ID) + card(ID, 30, 66, 580, 440) + badge("dice", 46, 78, 32, T.teal) + sans(88, 99, "Nine trials, every setting drawn at random", 15, INK, "font-weight:700") + H.plane();
    for (let i = 0; i < N; i++) h += `<path class="dl" data-i="${i}" stroke="#348b88" stroke-width="1.2" stroke-linecap="round" opacity="0"/><circle class="mk sc-hs-dot" data-i="${i}" r="4" fill="#348b88" stroke="#fff" stroke-width="1.2" opacity="0"/>`;
    for (let i = 0; i < N; i++) h += `<circle class="pt sc-hs-dot" data-i="${i}" r="8.5" fill="#fff" stroke="#348b88" stroke-width="1.8" opacity="0"/>`;
    h += card(ID, 624, 66, 346, 220) + badge("search", 640, 78, 32, T.teal) + sans(682, 99, "What nine trials tested", 15, INK, "font-weight:700");
    [["learning rates tried", "s1", "of 9 trials"], ["best loss in this draw", "s2", ""], ["best loss of the grid", "s3", "at lr 1e-3"]].forEach((s, i) => { const y = 122 + i * 38;
      h += R(i ? 1 : 0, i ? .5 : .75, `<rect x="640" y="${y}" width="314" height="32" rx="9" fill="#f8fafd" stroke="#e7ecf3" stroke-width="1.1"/>` + sans(652, y + 20.5, s[0], 12.5, "#5e7290")
        + `<text class="ddp-mono ${s[1]}" x="868" y="${y + 21}" text-anchor="end" style="font-size:14.5px;font-weight:700;fill:${INK}"></text>` + sans(876, y + 20.5, s[2], 11, MUTED)); });
    h += R(2, .1, `<g class="sc-bk-btn sc-hs-go" role="button" tabindex="0" aria-label="Draw nine new trials"><rect x="640" y="242" width="126" height="30" rx="10" stroke-width="1.3"/><text class="ddp-small" x="703" y="261.5" style="font-size:13px;font-weight:650;fill:#fff;text-anchor:middle">Draw again</text></g>` + K.chip("tally", 776, 243, 178, 28));
    h += card(ID, 624, 298, 346, 208) + badge("up", 640, 310, 32, T.purple) + sans(682, 331, "How many trials are enough?", 15, INK, "font-weight:700") + R(2, .3, sans(640, 362, "Chance that at least one of n random trials", 12, "#5e7290") + sans(640, 379, "lands in the best 5% of the search space:", 12, "#5e7290")
      + [10, 20, 30, 60].map((n, i) => `<g class="sc-bk-btn sc-bk-seg" role="button" tabindex="0" data-n="${n}" aria-pressed="false" aria-label="${n} trials"><rect x="${640 + i * 52}" y="392" width="46" height="26" rx="8"/><text class="ddp-small" x="${663 + i * 52}" y="409.5" text-anchor="middle">${n}</text></g>`).join("")
      + tex("pn", 866, 411, 14, "#6a4a96") + `<rect x="640" y="432" width="314" height="12" rx="6" fill="#ece6f5"/><rect class="pb" x="640" y="432" height="12" rx="6" fill="#8565ac"/>`
      + `<text class="ddp-label pc" x="640" y="476" style="font-size:19px;font-weight:750;fill:#6a4a96"></text>` + sans(954, 492, "Bergstra and Bengio, 2012: few settings matter", 10.5, MUTED, "text-anchor:end"));
    root.innerHTML = h + K.controls(ID, 518);
    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)], pt = all(".pt"), mk = all(".mk"), dl = all(".dl"), s1 = q(".s1"), s2 = q(".s2"), s3 = q(".s3"), tally = q(".tally"), pb = q(".pb"), pc = q(".pc"), ns = all("[data-n]");
    let api;
    function place() { st.pts.forEach((p, i) => { const x = f1(P.X(p[0])), y = f1(P.Y(p[1])), my = P.M(H.loss(p[0]));
      pt[i].setAttribute("cx", x); pt[i].setAttribute("cy", y); mk[i].setAttribute("cx", x); mk[i].setAttribute("cy", f1(my)); dl[i].setAttribute("d", `M${x} ${f1(+y - 10)}V${f1(my + 5)}`); });
      const best = Math.min(...st.pts.map(p => H.loss(p[0], p[1])));
      s1.textContent = "9"; s2.textContent = best.toFixed(2); s2.style.fill = best < GRID ? "#1d6360" : "#8a4424"; s3.textContent = GRID.toFixed(2);
      K.setChip(tally, `${st.n} draw${st.n > 1 ? "s" : ""}: ${st.won} beat the grid`, st.won * 2 > st.n ? "good" : ""); }
    function chance() { const p = 1 - Math.pow(.95, st.nn); ns.forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.n === st.nn)));
      pb.setAttribute("width", f1(314 * p)); pc.textContent = `${Math.round(p * 100)}% with ${st.nn} trials`; }
    const count = () => { st.won += Math.min(...st.pts.map(p => H.loss(p[0], p[1]))) < GRID ? 1 : 0; };
    K.press(q(".sc-hs-go"), () => { st.k++; st.n++; st.pts = sample(st.k); count(); place(); });
    ns.forEach(b => K.press(b, () => { st.nn = +b.dataset.n; chance(); }));
    count(); place(); chance();
    api = K.player({ root, dur: [2600, 2800, 2000], rest: "The same nine runs, placed at random. Press Next",
      say: ["Each trial draws its own learning rate, on a log scale, and its own weight decay", "Seen from the learning-rate axis, nine trials test nine values; some land in the valley",
        "Luck is part of it: draw again to see how often nine random trials beat the grid"],
      onReset() { st.k = first; st.n = 1; st.won = 0; st.pts = sample(first); st.nn = 60; count(); place(); chance(); },
      paint(a) { const p0 = a.p(0), p1 = a.p(1); for (let i = 0; i < N; i++) { pt[i].setAttribute("opacity", cl(p0 * 1.4 - i * .045) > .5 ? 1 : cl(p0 * 1.4 - i * .045) * 2);
          const v = cl(p1 * 1.6 - i * .06); dl[i].setAttribute("opacity", v * .75); mk[i].setAttribute("opacity", cl((v - .5) * 2)); } } });
  })();
  /* /SCALE:HPO-A3 */
}
