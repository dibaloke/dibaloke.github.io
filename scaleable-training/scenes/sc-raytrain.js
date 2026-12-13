export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:RAYTRAIN six moves from hand-written set-up to a running Ray Train job. Nothing moves until the viewer asks. */
  (() => {
    const root = document.querySelector("#sc-raytrain .sc-rn");
    if (!root) return;
    const slide = root.closest(".slide"), stage = root.closest(".ddp-stage");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const INK = "#253850", MUTED = "#718198", BLUE = "#426da9", TEAL = "#287a78", PURPLE = "#8565ac", EPS = 2;
    const TONE = [["#edf3fc", "#9fb6d6", "#2f5fa5"], ["#ecf7f5", "#a9d3cf", "#1d6360"], ["#f3eef9", "#c2b2d5", "#6a4a96"], ["#fbf3e9", "#dcc1a1", "#8f6126"]];
    const DUR = [1800, 2400, 2200, 2600, 2000, 2600], END = DUR.map((d, i) => DUR.slice(0, i + 1).reduce((a, b) => a + b, 0)), TOTAL = END[5], NM = 6;
    const cl = x => Math.max(0, Math.min(1, x)), ease = x => 1 - Math.pow(1 - cl(x), 3), f1 = v => v.toFixed(1);
    const sans = (x, y, s, size, fill, extra = "", cls = "ddp-small") => `<text class="${cls}" x="${x}" y="${y}" style="font-size:${size}px;fill:${fill};${extra}">${s}</text>`;
    const R = (m, a, body, more = "") => `<g class="rv" data-m="${m}" data-a="${a}"${more}>${body}</g>`;
    const card = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-rn-sh)"/>`;
    // by hand -> with Ray Train; row k is taken over in move k + 1
    const MAP = [["torchrun", "starts one process per GPU", "ScalingConfig", "8 workers, one GPU each"], ["init_process_group()", "joins the ranks into a group", "TorchTrainer.fit()", "sets ranks, forms the group"],
      ["DDP(model)", "averages the gradients", "prepare_model()", "moves it, wraps it in DDP"], ["DistributedSampler", "a share of the data per rank", "prepare_data_loader()", "adds the sampler, moves data"]];
    let h = `<defs><filter id="sc-rn-sh" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#253a51" flood-opacity=".1"/></filter></defs>`;
    h += card(30, 66, 440, 330) + sans(52, 93, "by hand", 12.5, MUTED, "font-weight:650") + sans(268, 93, "with Ray Train", 12.5, BLUE, "font-weight:650");
    MAP.forEach((r, k) => { const y = 104 + k * 72;
      h += `<g class="sc-bk-btn sc-rn-row" role="button" tabindex="0" data-k="${k}" data-on="0" aria-label="${r[0]} becomes ${r[2]}. Play this move again.">
        <g class="rv" data-m="0" data-a="${(.05 + k * .2).toFixed(2)}"><rect class="l" x="46" y="${y}" width="190" height="60" rx="11"/><g class="lt">${sans(58, y + 25, r[0], 12.5, INK, "font-weight:600", "ddp-mono")}${sans(58, y + 44, r[1], 11.5, MUTED)}</g>
          <path class="strike" d="M56 ${y + 21}H${f1(60 + r[0].length * 7.5)}" stroke="#8796ab" stroke-width="1.4"/>
          <path class="arr" d="M241 ${y + 30}h11m-5 -5l5 5l-5 5" fill="none" stroke="${BLUE}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          <rect class="r" x="262" y="${y}" width="194" height="60" rx="11"/></g>
        <g class="rt">${sans(274, y + 25, r[2], 11.8, "#2f5fa5", "font-weight:700", "ddp-mono")}${sans(274, y + 44, r[3], 11.5, "#5e7290")}</g>
        <g class="ok"><circle cx="442" cy="${y + 14}" r="8" fill="${TEAL}"/><path d="M438 ${y + 14}l3 3l5.500 -6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g></g>`; });
    // the cluster
    h += card(486, 66, 484, 330) + `<rect class="drv" x="506" y="84" width="444" height="54" rx="12" fill="#f8fafd" stroke="#c9d4e3" stroke-width="1.3"/><circle cx="531" cy="111" r="13" fill="#edf3fc" stroke="#9fb6d6" stroke-width="1.2"/><path d="M527 104.500l10 6.500l-10 6.500Z" fill="${BLUE}"/>`
      + sans(554, 105, "driver", 11.5, MUTED, "font-weight:650") + sans(554, 125, "TorchTrainer(train_fn, scaling).fit()", 12.5, INK, "font-weight:600", "ddp-mono");
    const TX = i => (i < 4 ? 506 : 736) + 10 + (i % 2) * 102, TY = i => 190 + (Math.floor(i / 2) % 2) * 92;
    [0, 1].forEach(n => { const x = n ? 736 : 506; h += R(1, .18 + n * .08, `<rect x="${x}" y="158" width="214" height="222" rx="14" fill="#fbfcfe" stroke="#d6deea" stroke-width="1.2"/>` + sans(x + 14, 178, `node ${n}`, 11.5, MUTED, "font-weight:650") + sans(x + 200, 178, "4 GPUs", 11.5, MUTED, "text-anchor:end"));
      h += `<path class="dr" data-m="1" data-a="${.08 + n * .08}" data-d=".14" pathLength="1" d="M${x + 107} 139V155" stroke="${BLUE}" stroke-width="2" stroke-linecap="round"/>` + R(1, .2 + n * .08, `<path d="M${x + 102} 151l5 6l5 -6" fill="none" stroke="${BLUE}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`, ' data-d=".05"'); });
    // links of the process group: inside each node, and across the two
    let links = "";
    for (let i = 0; i < 8; i++) { if (i % 2 === 0) links += `M${TX(i) + 92} ${TY(i) + 41}h10`; if (Math.floor(i / 2) % 2 === 0) links += `M${TX(i) + 46} ${TY(i) + 82}v10`; }
    links += `M710 231h36M710 323h36`;
    h += R(2, .5, `<path class="links" d="${links}" fill="none" stroke="${PURPLE}" stroke-width="2.2" stroke-dasharray="4 4" stroke-linecap="round"/><rect x="709" y="268" width="38" height="18" rx="9" fill="#f3eef9" stroke="#c2b2d5" stroke-width="1.1"/>` + sans(728, 281, "NCCL", 9.5, "#6a4a96", "text-anchor:middle;font-weight:700"), ' data-d=".2"');
    for (let i = 0; i < 8; i++) { const x = TX(i), y = TY(i), t = TONE[i % 4];
      h += `<g class="sc-rn-tile">` + R(1, (.34 + i * .07).toFixed(2), `<rect class="body" x="${x}" y="${y}" width="92" height="82" rx="11" fill="${t[0]}" stroke="${t[1]}" stroke-width="1.4"/>` + sans(x + 84, y + 19, "GPU", 10, t[2], "text-anchor:end;font-weight:650;opacity:.75"))
        + R(2, (.08 + i * .05).toFixed(2), sans(x + 9, y + 21, `r${i}`, 14, t[2], "font-weight:700", "ddp-mono"), ' data-d=".06"')
        + `<g class="fly" data-i="${i}" opacity="0"><rect x="${x + 8}" y="${y + 30}" width="76" height="20" rx="6" fill="#fff" stroke="${t[1]}" stroke-width="1.2"/>${sans(x + 46, y + 44, "train_fn", 10.5, INK, "text-anchor:middle;font-weight:600", "ddp-mono")}</g>`
        + R(3, (.62 + i * .035).toFixed(3), `<rect x="${x + 6}" y="${y + 56}" width="32" height="18" rx="9" fill="${TEAL}"/>` + sans(x + 22, y + 69, "DDP", 9.5, "#fff", "text-anchor:middle;font-weight:700"), ' data-d=".06"')
        + R(4, (.12 + i * .08).toFixed(2), `<rect x="${x + 41}" y="${y + 56}" width="46" height="18" rx="9" fill="#fff" stroke="${t[1]}" stroke-width="1.2"/>` + sans(x + 64, y + 69, "1/8 data", 9.5, t[2], "text-anchor:middle;font-weight:700"), ' data-d=".06"') + `</g>`; }
    // the loop that stays the same
    h += card(30, 408, 940, 76) + sans(52, 434, "Inside train_fn: your training loop", 13, INK, "", "ddp-label")
      + `<text class="ddp-mono loopline" x="52" y="463" style="font-size:12.5px;fill:${MUTED}">for x, y in loader:  loss = loss_fn(model(x), y);  loss.backward();  opt.step()</text>`
      + R(5, .45, `<rect x="664" y="431" width="286" height="30" rx="15" fill="#ecf7f5" stroke="#348b88" stroke-width="1.2"/>` + sans(807, 450.500, "unchanged: PyTorch, DDP and NCCL train", 12, "#1d6360", "text-anchor:middle;font-weight:650"));
    h += card(30, 496, 940, 56) + `<g class="sc-bk-btn sc-rn-nav" role="button" tabindex="0" data-dir="-1" aria-label="Previous move"><rect x="46" y="508" width="66" height="32" rx="10"/><text x="79" y="529">Back</text></g>
      <g class="sc-bk-btn sc-rn-nav is-next" role="button" tabindex="0" data-dir="1" aria-label="Next move"><rect x="120" y="508" width="74" height="32" rx="10"/><text x="157" y="529">Next</text></g>
      <text class="ddp-small say0" x="210" y="529" style="fill:${INK};font-size:14px"></text><text class="ddp-small count" x="902" y="529" text-anchor="end" style="fill:${MUTED};font-size:12.5px"></text>
      <g class="sc-bk-btn sc-bk-play" role="button" tabindex="0" aria-label="Loop the six moves automatically" data-on="0"><title>Loop</title><circle cx="934" cy="524" r="15"/>
        <path data-ic="play" d="M930 517 l10.500 7 l-10.500 7 Z" fill="#fff"/><path data-ic="pause" d="M929.500 518 v12 M938.500 518 v12" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/></g>`;
    root.innerHTML = h;

    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
    const rv = all(".rv"), dr = all(".dr"), rows = all(".sc-rn-row"), fly = all(".fly"), linksEl = q(".links"), loopline = q(".loopline"), drv = q(".drv"), say = q(".say0"), count = q(".count"), playBtn = q(".sc-bk-play"), navs = all(".sc-rn-nav");
    const lines = [...slide.querySelectorAll('.dino-code [data-dino-step="1"] .wsi-code-line')];
    const CODE = [[], [4, 5], [5], [1, 2], [3], [1]];
    const SAY = ["By hand, four pieces of set-up surround the training loop.", "fit() asks the cluster for 8 workers with one GPU each and starts them.", "Ray Train gives every worker its rank and joins them into one process group.",
      "Your train_fn runs in every worker; prepare_model wraps the model in DDP.", "prepare_data_loader gives each worker its own share of the data.", "From here it is plain DDP: your loop runs, NCCL averages the gradients."];
    const st = { u: 0, playing: false, auto: false, raf: 0, last: 0, active: false, stopAt: 0 };
    const phaseOf = u => { let k = 0; while (k < NM - 1 && u >= END[k]) k++; return k; };
    function paint() {
      const u = st.u, ph = phaseOf(u), rest = u <= 0 && !st.playing;
      const p = k => u >= END[k] - 1 - EPS ? 1 : cl((u - (k ? END[k - 1] : 0)) / DUR[k]);
      rv.forEach(e => { e.style.opacity = cl((p(+e.dataset.m) - +e.dataset.a) / (+e.dataset.d || .1)); });
      dr.forEach(e => { const v = ease((p(+e.dataset.m) - +e.dataset.a) / +e.dataset.d); e.style.strokeDashoffset = 1 - v; e.style.opacity = v > 0 ? 1 : 0; });
      // train_fn travels from the driver into every worker
      fly.forEach((g, i) => { const e = ease((p(3) - .05 - i * .04) / .3), x = TX(i) + 46, y = TY(i) + 40; g.setAttribute("opacity", p(3) > .05 + i * .04 ? 1 : 0); g.setAttribute("transform", e >= 1 ? "" : `translate(${f1((728 - x) * (1 - e))} ${f1((111 - y) * (1 - e))})`); });
      // gradients move along the links while the last move plays
      linksEl.style.strokeDashoffset = ph === 5 ? f1(-(u - END[4]) * .03) : 0; linksEl.style.strokeWidth = ph === 5 ? 2.8 : 2.2;
      rows.forEach((g, k) => { g.dataset.on = p(k + 1) >= .7 ? 1 : 0; g.dataset.now = !rest && ph === k + 1 ? 1 : 0; });
      loopline.style.fill = p(5) >= .4 ? INK : MUTED; drv.style.stroke = !rest && (ph === 1 || ph === 3) ? BLUE : "#c9d4e3";
      lines.forEach((l, i) => l.classList.toggle("sc-rn-on", !rest && st.active && CODE[ph].includes(i)));
      say.textContent = rest ? "What does Ray Train take over from hand-written DDP? Press →." : SAY[ph]; count.textContent = rest ? "" : `${ph + 1} of ${NM}`;
      playBtn.dataset.on = st.auto ? "1" : "0";
      navs.forEach(n => { n.dataset.end = !st.auto && !st.playing && (+n.dataset.dir < 0 ? u <= 0 : u >= TOTAL - 1 - EPS) ? 1 : 0; });
    }
    function tick(now) {
      if (!st.playing) return;
      const dt = Math.max(0, Math.min(64, now - st.last)); st.last = now; st.u += dt;
      if (st.auto) { if (st.u >= TOTAL + 1500) st.u = 0; }
      else if (st.u >= st.stopAt) { st.u = st.stopAt; st.playing = false; }
      paint(); if (st.playing) st.raf = requestAnimationFrame(tick);
    }
    function settle(u) { cancelAnimationFrame(st.raf); st.playing = false; st.auto = false; st.u = Math.max(0, Math.min(TOTAL - 1, u)); paint(); }
    function playTo(u) { cancelAnimationFrame(st.raf); st.auto = false; if (still.matches) { settle(u); return; }
      st.stopAt = u; st.playing = true; st.last = performance.now(); st.raf = requestAnimationFrame(tick); paint(); }
    // both return false when there is nothing left to do here, so the deck can move on
    function next() { if (st.auto) { settle(END[phaseOf(st.u)] - 1); return true; }
      if (st.playing) st.u = st.stopAt;
      const k = END.findIndex(e => e - 1 > st.u + EPS);
      if (k < 0) { if (st.playing) { settle(st.u); return true; } return false; }
      playTo(END[k] - 1); return true; }
    function back() { if (st.auto || st.playing) { const ph = phaseOf(st.u); settle(ph > 0 ? END[ph - 1] - 1 : 0); return true; }
      if (st.u <= 0) return false;
      let target = 0; END.forEach(e => { if (e - 1 < st.u - EPS) target = e - 1; });
      settle(target); return true; }
    const loop = () => { if (st.auto) { settle(END[phaseOf(st.u)] - 1); return; } cancelAnimationFrame(st.raf);
      if (st.u >= TOTAL - 1 - EPS) st.u = 0; st.auto = true; st.playing = true; st.last = performance.now(); st.raf = requestAnimationFrame(tick); paint(); };
    const press = (g, fn) => { g.addEventListener("click", e => { e.stopPropagation(); fn(e); });
      g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); fn(e); } }); };
    const deck = dir => { if (typeof stepPresentation === "function") stepPresentation(dir); };
    navs.forEach(g => press(g, () => { const dir = +g.dataset.dir; if (!(dir > 0 ? next() : back())) deck(dir); }));
    press(playBtn, loop);
    // a pair on the left plays the move in which Ray Train takes that piece over
    rows.forEach(g => press(g, () => { const k = +g.dataset.k + 1; cancelAnimationFrame(st.raf); st.playing = false; st.auto = false; st.u = END[k - 1] - 1; playTo(END[k] - 1); }));
    window.addEventListener("keydown", e => {
      if (!st.active || document.querySelector("dialog[open]") || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
      const dir = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
      if (!dir) return;
      const here = st.auto || st.playing || (dir > 0 ? st.u < TOTAL - 1 - EPS : st.u > 0);
      if (!here) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (!e.repeat) { if (dir > 0) next(); else back(); }
    }, true);
    const check = () => { const on = !slide.hidden && !stage.hasAttribute("hidden") && !document.hidden;
      if (on && !st.active) { st.active = true; settle(0); } else if (!on && st.active) { st.active = false; settle(st.u); } };
    settle(still.matches ? TOTAL - 1 : 0);
    new MutationObserver(check).observe(slide, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
    document.addEventListener("visibilitychange", () => { if (document.hidden && (st.auto || st.playing)) settle(st.u); });
    const again = slide.querySelector(".ddp-replay");
    if (again) again.addEventListener("click", () => { if (st.active) settle(0); });
    check();
  })();
  /* /SCALE:RAYTRAIN */
}
