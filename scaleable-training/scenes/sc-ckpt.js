import "./timeline.js";

export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:CKPT a 24-hour job whose node fails at hour 19.5, run twice on one wall clock:
     without checkpoints, and with one every `I` hours. Saving takes one minute; a requeue takes half an hour. */
  (() => {
    const root = document.querySelector("#sc-ckpt .sc-ck");
    if (!root || !window.scTimeline) return;
    const WORK = 24, FAIL = 19.5, WAIT = 0.5, SAVE = 1 / 60, X0 = 190, PX = 15.6, END_A = FAIL + WAIT + WORK;
    const OPTS = [["5 min", 1 / 12], ["1 h", 1], ["4 h", 4]];
    const X = t => X0 + t * PX;
    const dur = h => (h < 0.02 ? "nothing" : h < 0.99 ? Math.round(h * 60) + " min" : (Math.round(h * 10) / 10) + " h");
    const at = h => "hour " + (Math.round(h * 10) / 10);
    let pick = 1, plan, refs;

    function make(I) {
      const cyc = I + SAVE, n = Math.floor((FAIL + 1e-9) / cyc), into = FAIL - n * cyc;
      const saved = n * I, pF = saved + Math.min(I, Math.max(0, into)), left = WORK - saved;
      const more = Math.max(0, Math.ceil(left / I - 1e-9) - 1);
      return { I, cyc, n, saved, pF, lost: pF - saved, lastSave: n * cyc, left, more, end: FAIL + WAIT + left + more * SAVE, saving: (n + more) * SAVE };
    }
    const pA = t => (t < FAIL ? t : t < FAIL + WAIT ? 0 : Math.min(WORK, t - FAIL - WAIT));
    const prog = (u, cyc, I) => { const k = Math.floor(u / cyc); return k * I + Math.min(I, u - k * cyc); };
    const pB = t => (t < FAIL ? prog(t, plan.cyc, plan.I) : t < FAIL + WAIT ? plan.saved : Math.min(WORK, plan.saved + prog(t - FAIL - WAIT, plan.cyc, plan.I)));

    const card = (y, title, color, key) => `
      <rect x="30" y="${y}" width="940" height="116" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-ck-sh)"/>
      <text class="ddp-label sc-ck-title-${key}" x="52" y="${y + 29}" style="fill:${color};font-size:18px">${title}</text>
      <text class="ddp-mono sc-ck-num-${key}" x="702" y="${y + 28}" text-anchor="end" style="fill:#5e7290;font-size:13.5px"></text>
      <rect x="716" y="${y + 17}" width="224" height="12" rx="6" fill="#eef2f7"/><rect class="sc-ck-fill sc-ck-fill-${key}" x="716" y="${y + 17}" height="12" rx="6" fill="${color}" style="width:0px"/>
      <rect x="${X0 - 4}" y="${y + 46}" width="758" height="44" rx="10" fill="#f6f8fc" stroke="#e3e9f2"/>`;
    let ticks = "";
    for (let h = 0; h <= 48; h += 6) ticks += `<path d="M${X(h)} 336 v7" stroke="#a9b5c6" stroke-width="1.5"/><text class="ddp-small" x="${X(h)}" y="360" text-anchor="middle" style="fill:#718198;font-size:13.5px">${h === 0 ? "0" : h + " h"}</text>`;
    root.innerHTML = `<defs><filter id="sc-ck-sh" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#253a51" flood-opacity=".1"/></filter>
        <clipPath id="sc-ck-clip"><rect x="${X0 - 8}" y="70" width="0" height="270"/></clipPath>
        <pattern id="sc-ck-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#fbe9df"/><rect width="3" height="8" fill="#a8532f" opacity=".55"/></pattern>
        <pattern id="sc-ck-stripe" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#edf3fc"/><rect width="1.6" height="6" fill="#348b88"/></pattern></defs>
      ${card(80, "No checkpoints", "#a8532f", "a")}${card(208, "", "#287a78", "b")}
      <path d="M${X0} 336 H${X(48)}" stroke="#a9b5c6" stroke-width="1.5"/>${ticks}
      <text class="ddp-small" x="${X0 - 14}" y="360" text-anchor="end" style="fill:#718198;font-size:13.5px">wall clock</text>
      <g class="sc-tl-ghost"></g><g class="sc-ck-solid" clip-path="url(#sc-ck-clip)"></g><g class="sc-ck-marks"></g>
      <rect x="40" y="446" width="332" height="88" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-ck-sh)"/>
      <text class="ddp-label" x="62" y="474" style="fill:#253850;font-size:16px">checkpoint every</text>
      <g class="sc-ck-segs"></g><g class="sc-ck-stats"></g>`;
    const q = s => root.querySelector(s);
    refs = { ghost: q(".sc-tl-ghost"), solid: q(".sc-ck-solid"), marks: q(".sc-ck-marks"), clip: q("#sc-ck-clip rect"), segs: q(".sc-ck-segs"), stats: q(".sc-ck-stats"),
             titleB: q(".sc-ck-title-b"), numA: q(".sc-ck-num-a"), numB: q(".sc-ck-num-b"), fillA: q(".sc-ck-fill-a"), fillB: q(".sc-ck-fill-b") };
    refs.segs.innerHTML = OPTS.map((o, i) => { const x = 62 + i * 98;
      return `<g class="sc-bk-btn sc-bk-seg" role="button" tabindex="0" data-i="${i}" aria-label="Checkpoint every ${o[0]}"><rect x="${x}" y="488" width="90" height="32" rx="10"/><text x="${x + 45}" y="509.500" text-anchor="middle">${o[0]}</text></g>`; }).join("");

    function build() {
      plan = make(OPTS[pick][1]);
      const bar = (a, b, y, cls, fill, stroke, label, color) => { const x = X(a) + 1.5, w = Math.max(2, (b - a) * PX - 3);
        return `<g class="${cls}"><rect x="${x}" y="${y}" width="${w}" height="34" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>${label && w > label.length * 7.2 + 16 ? `<text class="ddp-label" x="${x + w / 2}" y="${y + 22}" text-anchor="middle" style="fill:${color};font-size:14px">${label}</text>` : ""}</g>`; };
      const yA = 131, yB = 259, BL = ["#edf3fc", "#426da9", "#1e509e"];
      // no checkpoints
      let a = bar(0, FAIL, yA, "sc-ck-ok", BL[0], BL[1], "", BL[2]) + `<text class="ddp-label sc-ck-oklabel" x="${X(FAIL / 2)}" y="${yA + 22}" text-anchor="middle" style="fill:${BL[2]};font-size:14px">run 1</text>`;
      a += bar(0, FAIL, yA, "sc-ck-lost", "url(#sc-ck-hatch)", "#a8532f", "19.5 hours of work lost", "#8a3f1f");
      a += bar(FAIL, FAIL + WAIT, yA, "", "#e8edf4", "#b6c2d2", "", "");
      a += bar(FAIL + WAIT, END_A, yA, "", BL[0], BL[1], "run 2 starts at step 0: all 24 hours again", BL[2]);
      // with checkpoints
      const fine = plan.I < 0.5, fillB = fine ? "url(#sc-ck-stripe)" : BL[0];
      let b = bar(0, FAIL, yB, "sc-ck-ok", fillB, BL[1], fine ? "" : "run 1", BL[2]);
      if (plan.lost > 0.01) b += bar(plan.lastSave, FAIL, yB, "sc-ck-lost", "url(#sc-ck-hatch)", "#a8532f", "", "");
      b += bar(FAIL, FAIL + WAIT, yB, "", "#e8edf4", "#b6c2d2", "", "");
      b += bar(FAIL + WAIT, plan.end, yB, "", fillB, BL[1], fine ? "" : "run 2", BL[2]);
      if (!fine) {
        for (let k = 1; k <= plan.n; k++) b += `<circle cx="${X(k * plan.cyc)}" cy="${yB - 8}" r="3.6" fill="#348b88"/>`;
        for (let k = 1; k <= plan.more; k++) b += `<circle cx="${X(FAIL + WAIT + k * plan.cyc)}" cy="${yB - 8}" r="3.6" fill="#348b88"/>`;
      }
      refs.ghost.innerHTML = a + b;
      refs.solid.innerHTML = a + b;
      const fail = (y, text) => `<g class="sc-ck-fail"><path d="M${X(FAIL)} ${y - 9} V${y + 41}" stroke="#a8532f" stroke-width="2.2" stroke-linecap="round"/><circle cx="${X(FAIL)}" cy="${y - 12}" r="8" fill="#a8532f"/><path d="M${X(FAIL) - 3} ${y - 15} l6 6 m0 -6 l-6 6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>
        <text class="ddp-label" x="${X(FAIL)}" y="${y + 57}" text-anchor="middle" style="fill:#a8532f;font-size:14.5px">${text}</text></g>`;
      const done = (cls, x, y, anchor, text) => `<text class="ddp-label ${cls}" x="${x}" y="${y + 57}" text-anchor="${anchor}" style="fill:#287a78;font-size:14.5px">${text}</text>`;
      refs.marks.innerHTML = fail(yA, "node fails: all 19.5 h are lost") + fail(yB, "node fails: " + (plan.lost < 0.02 ? "nothing is lost" : dur(plan.lost) + " lost"))
        + done("sc-ck-done-a", X(END_A), yA, "end", "done after " + END_A + " h")
        + done("sc-ck-done-b", X(plan.end) + 10, yB, "start", "done after " + plan.end.toFixed(1) + " h")
        + `<text class="ddp-small sc-ck-run2" x="${X(plan.end) + 10}" y="${yB + 22}" style="fill:#5e7290;font-size:13.5px">reloads ${at(plan.saved)}, ${dur(plan.left)} to go</text>`;
      refs.titleB.textContent = "A checkpoint every " + OPTS[pick][0];
      refs.segs.querySelectorAll(".sc-bk-seg").forEach(g => g.setAttribute("aria-pressed", String(+g.dataset.i === pick)));
      const tiles = [["work lost", dur(plan.lost), "without: 19.5 h", "#a8532f"], ["spent saving", dur(plan.saving), (plan.n + plan.more) + " saves of 1 min", "#8f6126"], ["finished after", plan.end.toFixed(1) + " h", "without: " + END_A + " h", "#287a78"]];
      refs.stats.innerHTML = tiles.map((tl, i) => { const x = 386 + i * 195;
        return `<rect x="${x}" y="446" width="184" height="88" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-ck-sh)"/><text x="${x + 18}" y="470" class="ddp-small" style="fill:#718198;font-size:13.5px">${tl[0]}</text><text x="${x + 18}" y="504" class="ddp-label" style="fill:${tl[3]};font-size:27px">${tl[1]}</text><text x="${x + 18}" y="523" class="ddp-small" style="fill:#718198;font-size:12px">${tl[2]}</text>`; }).join("");
    }

    build();
    const tl = window.scTimeline(root, { id: "ck", x0: X0, x1: X(48), top: 76, bottom: 336, cardY: 376, X, T: x => (x - X0) / PX, end: () => END_A + 1.6,
      speed: t => (t < 2 ? 1.5 : t > 18.8 && t < 21.6 ? 1.1 : t > plan.end + 0.6 && t < END_A - 1.5 ? 8 : 4.6),
      paint: t => {
        refs.clip.setAttribute("width", Math.max(0, X(t) - X0 + 8));
        root.dataset.failed = t >= FAIL ? "1" : "0"; root.dataset.back = t >= FAIL + WAIT + 0.4 ? "1" : "0";
        root.dataset.doneA = t >= END_A ? "1" : "0"; root.dataset.doneB = t >= plan.end ? "1" : "0";
        const a = pA(t), b = pB(t);
        refs.fillA.style.width = (224 * a / WORK) + "px"; refs.fillB.style.width = (224 * b / WORK) + "px";
        refs.numA.textContent = "trained " + a.toFixed(1) + " of 24 h"; refs.numB.textContent = "trained " + b.toFixed(1) + " of 24 h";
      },
      narrate: t => {
        const every = OPTS[pick][0];
        if (t < 2) return "Two copies of the same 24-hour job start together.";
        if (t < FAIL) return "Both train. The second one stops for a minute every " + every + " to save a checkpoint.";
        if (t < FAIL + WAIT) return "Hour 19.5: the node fails. Everything that was only in memory is gone.";
        if (t < FAIL + WAIT + 1.6) return "Both are requeued. One starts again at step 0; the other reloads its checkpoint from " + at(plan.saved) + ".";
        if (t < plan.end) return plan.lost < 0.02 ? "The checkpointed job repeats nothing, but it has been pausing to save all along." : "The checkpointed job repeats only the " + dur(plan.lost) + " since its last save.";
        if (t < END_A) return "It is done after " + plan.end.toFixed(1) + " hours. The other is still redoing work it had already finished.";
        return "Finished after " + END_A + " hours without checkpoints, and after " + plan.end.toFixed(1) + " with one every " + every + ".";
      } });
    refs.segs.querySelectorAll(".sc-bk-seg").forEach(g => tl.press(g, () => { pick = +g.dataset.i; build(); tl.restart(); }));
    tl.paint();
  })();
  /* /SCALE:CKPT */
}
