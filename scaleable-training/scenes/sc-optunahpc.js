import "./tuning.js";

export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:HPO-C4 Optuna on a cluster, step 1: array jobs that share one study through a database */
  (() => {
    const K = window.scKit, H = window.scHpo, root = document.querySelector("#sc-optunahpc .sc-hc1"); if (!K || !H || !root) return;
    const { sans, mono, card, R, cl, f1, INK, MUTED, TONE: T, badge, pill, arrow, gpu } = K, ID = "sc-hc1";
    const ST = H.study(1157), ROWS = [[0, 0, 1], [1, 1, 1], [2, 2, 1], [3, 3, 1], [4, 1, 1], [5, 0, 0], [6, 3, 0], [7, 2, 0]], NOW = [5, 4, 7, 6];     // trial, job, finished; and the trial each job is on
    let h = K.defs(ID) + card(ID, 30, 66, 260, 440) + badge("cpu", 46, 78, 32, T.blue) + sans(88, 99, "A SLURM array", 15, INK, "font-weight:700")
      + `<rect x="46" y="114" width="228" height="26" rx="8" fill="#253850"/>` + mono(58, 131.5, "#SBATCH --array=0-15 --gpus=1", 11, "#e3eaee");
    [0, 1, 2, 3].forEach(j => { const y = 152 + j * 60;
      h += R(0, .05 + j * .1, `<rect x="46" y="${y}" width="228" height="50" rx="11" fill="#f8fafd" stroke="#e7ecf3" stroke-width="1.1"/>` + gpu(56, y + 9, 46, 30, T.blue) + sans(114, y + 21, "job " + j, 12.5, INK, "font-weight:700")
        + `<g class="rv" data-m="0" data-a="${.45 + j * .1}" data-out="1">` + sans(114, y + 38, j ? "finds the study, joins" : "creates the study", 11.5, "#5e7290") + `</g>` + R(1, .1 + j * .12, sans(114, y + 38, `trains trial ${NOW[j]}`, 11.5, T.blue[2], "font-weight:650")))
        + R(0, .4 + j * .1, arrow(278, y + 25, 330, y + 25, "#8796ab", 1.6)); });
    h += R(0, .5, sans(160, 408, "and 12 more, on other nodes", 11.5, MUTED, "text-anchor:middle"))
      + `<rect x="46" y="426" width="228" height="64" rx="12" fill="${T.blue[0]}" stroke="${T.blue[1]}" stroke-width="1.2"/>` + mono(60, 449, "n_trials=8", 12.5, T.blue[2], "font-weight:700") + sans(150, 449, "is for one job", 11.5, T.blue[2])
      + R(2, .15, mono(60, 476, "16 × 8 = 128 trials", 14, T.blue[2], "font-weight:700"));
    h += card(ID, 334, 66, 322, 440) + badge("db", 350, 78, 32, T.teal) + sans(392, 99, "One study, in PostgreSQL", 15, INK, "font-weight:700")
      + R(0, .3, `<rect x="350" y="114" width="290" height="26" rx="8" fill="${T.teal[0]}" stroke="${T.teal[1]}" stroke-width="1.2"/>` + mono(362, 131.5, 'study_name="vit-hpo"', 11.5, T.teal[2], "font-weight:700") + sans(628, 131.5, "load_if_exists", 11, T.teal[2], "text-anchor:end"))
      + R(1, 0, [[362, "#"], [398, "asked by"], [478, "state"], [628, "loss"]].map((c, i) => sans(c[0], 162, c[1], 10.5, MUTED, "font-weight:600" + (i === 3 ? ";text-anchor:end" : ""))).join("") + `<path d="M350 168H640" stroke="#e3e9f2" stroke-width="1.2"/>`);
    ROWS.forEach((r, i) => { const y = 174 + i * 29, t = r[2] ? T.teal : T.blue;
      h += R(1, .08 + i * .1, `<rect x="350" y="${y}" width="290" height="25" rx="7" fill="${i % 2 ? "#fff" : "#f8fafd"}"/>` + mono(362, y + 17, String(r[0]), 11.5, INK, "font-weight:700") + sans(398, y + 17, "job " + r[1], 11.5, "#33455c")
        + `<rect x="474" y="${y + 3.5}" width="86" height="18" rx="9" fill="${t[0]}" stroke="${t[1]}" stroke-width="1.1"/>` + sans(517, y + 16.5, r[2] ? "COMPLETE" : "RUNNING", 10, t[2], "text-anchor:middle;font-weight:700")
        + (r[2] ? mono(628, y + 17, ST[r[0]].value.toFixed(2), 11.5, INK, "text-anchor:end;font-weight:700") : "")); });
    h += R(1, .9, `<rect x="350" y="418" width="290" height="72" rx="12" fill="#f8fafd" stroke="#e7ecf3" stroke-width="1.1"/>` + sans(364, 441, "One history for every job", 12.5, INK, "font-weight:700") + sans(364, 461, "A suggestion for job 3 uses the trials", 11.5, "#5e7290") + sans(364, 477, "that jobs 0, 1 and 2 have finished.", 11.5, "#5e7290"));
    h += card(ID, 670, 66, 300, 440) + badge("save", 686, 78, 32, T.purple) + sans(728, 99, "Where a study can live", 15, INK, "font-weight:700");
    [["one process, several threads", "in memory", ""], ["one node, several processes", "a journal file or a database", ""], ["several nodes", "a database server", "PostgreSQL or MySQL"], ["thousands of workers", "a gRPC proxy", "in front of the database"]].forEach((s, i) => { const y = 116 + i * 92, on = i === 2;
      h += `<rect x="686" y="${y}" width="268" height="80" rx="12" fill="#f8fafd" stroke="#e7ecf3" stroke-width="1.1"/>` + sans(700, y + 24, s[0], 12.5, INK, "font-weight:700") + mono(700, y + 46, s[1], 11.5, "#33455c") + (s[2] ? sans(700, y + 65, s[2], 11.5, "#5e7290") : "")
        + (on ? R(3, .1, `<rect x="686" y="${y}" width="268" height="80" rx="12" fill="${T.purple[0]}" stroke="#8565ac" stroke-width="1.8"/>` + sans(700, y + 24, s[0], 12.5, T.purple[2], "font-weight:700") + mono(700, y + 46, s[1], 11.5, T.purple[2], "font-weight:700") + sans(700, y + 65, s[2], 11.5, T.purple[2]) + pill(872, y + 9, 72, 20, "this job", T.purple, 10.5)) : ""); });
    root.innerHTML = h + K.controls(ID, 518);
    K.player({ root, step: 1, dur: [3000, 3200, 2200, 2200], code: [[0, 1, 2], [3], [3], [0]], rest: "Sixteen single-GPU jobs are queued, all with the same script. Press Next",
      say: ["Sixteen array jobs run one script: the first creates the study, the rest join it", "Each job asks for values, trains, and writes the loss back: one history for all",
        "n_trials counts per job: 16 jobs of 8 make 128 trials in the one study", "Across nodes the study has to live in a database server that every job can reach"],
      paint() {} });
  })();
  /* /SCALE:HPO-C4 */

  /* SCALE:HPO-C5 Optuna on a cluster, step 2: one trial run by four DDP ranks */
  (() => {
    const K = window.scKit, H = window.scHpo, root = document.querySelector("#sc-optunahpc .sc-hc2"); if (!K || !H || !root) return;
    const { sans, mono, card, R, cl, f1, INK, MUTED, TONE: T, badge, pill, gpu, ico, ICON } = K, ID = "sc-hc2", LRV = H.lr(H.bestOf(H.study(1157)).u), CX = k => 128 + k * 150, tone = k => k ? T.grey : T.teal;
    let h = K.defs(ID) + card(ID, 30, 66, 650, 440) + badge("cpu", 46, 78, 32, T.teal) + sans(88, 99, "One trial, four processes", 15, INK, "font-weight:700")
      + R(0, .3, `<rect x="262" y="112" width="150" height="30" rx="15" fill="${T.teal[0]}" stroke="${T.teal[1]}" stroke-width="1.2"/>` + ico(ICON.db, 274, 119, 16, T.teal[2]) + sans(298, 131.5, "the shared study", 12, T.teal[2], "font-weight:700")
        + `<path d="M262 127H128V160" fill="none" stroke="#348b88" stroke-width="1.6"/>`);
    [0, 1, 2, 3].forEach(k => { const x = CX(k), t = tone(k);
      h += gpu(x - 46, 162, 92, 44, k ? T.blue : T.teal, "rank " + k)
        + R(0, .5 + k * .08, `<rect x="${x - 66}" y="220" width="132" height="40" rx="10" fill="${t[0]}" stroke="${t[1]}" stroke-width="1.2"/>` + mono(x, 245, k ? "objective(None)" : "objective(trial)", 11.5, t[2], "text-anchor:middle;font-weight:700"))
        + R(1, k ? .62 : .12, `<rect x="${x - 66}" y="286" width="132" height="34" rx="10" fill="${T.purple[0]}" stroke="${T.purple[1]}" stroke-width="1.2"/>` + mono(x, 308, "lr = " + LRV, 12, T.purple[2], "text-anchor:middle;font-weight:700"))
        + [0, 1, 2].map(e => R(2, .06 + e * .14, `<rect x="${x - 66 + e * 45}" y="348" width="41" height="22" rx="7" fill="#f8fafd" stroke="#d3dce8" stroke-width="1.1"/>` + sans(x - 45.5 + e * 45, 363, "ep " + e, 10.5, "#5e7290", "text-anchor:middle;font-weight:650"))).join("")
        + R(2, .8, `<rect x="${x - 66}" y="408" width="132" height="34" rx="10" fill="${T.red[0]}" stroke="${T.red[1]}" stroke-width="1.2"/>` + mono(x, 430, "TrialPruned", 12, T.red[2], "text-anchor:middle;font-weight:700"), ' data-out="3"')
        + R(3, .25 + k * .05, `<rect x="${x - 66}" y="408" width="132" height="34" rx="10" fill="${T.teal[0]}" stroke="${T.teal[1]}" stroke-width="1.2"/>` + sans(x, 429.5, "trial 2 of 8", 12, T.teal[2], "text-anchor:middle;font-weight:700")); });
    h += `<path class="dr" data-m="1" data-a=".3" data-d=".3" pathLength="1" d="M${CX(0)} 286V274H${CX(3)}V286M${CX(1)} 274V286M${CX(2)} 274V286" stroke="#8565ac" stroke-width="1.8" stroke-linejoin="round"/>`
      + R(1, .35, sans(353, 269, "rank 0 asks the sampler, then broadcasts", 11.5, T.purple[2], "text-anchor:middle;font-weight:650"))
      + R(2, .02, sans(353, 339, "every rank reports, at the same step", 11.5, "#5e7290", "text-anchor:middle;font-weight:650"))
      + `<path class="dr" data-m="2" data-a=".62" data-d=".18" pathLength="1" d="M${CX(0)} 408V396H${CX(3)}V408M${CX(1)} 396V408M${CX(2)} 396V408" stroke="#a8532f" stroke-width="1.8" stroke-linejoin="round"/>`
      + R(2, .58, sans(353, 390, "rank 0 asks the pruner, then every rank stops", 11.5, T.red[2], "text-anchor:middle;font-weight:650"), ' data-out="3"')
      + R(3, .05, sans(353, 390, "the followers catch TrialPruned and loop on", 11.5, T.teal[2], "text-anchor:middle;font-weight:650"))
      + sans(353, 474, "The follower loop has to run as many times as n_trials.", 12, "#5e7290", "text-anchor:middle");
    h += card(ID, 694, 66, 276, 440) + badge("layers", 710, 78, 32, T.blue) + sans(752, 99, "Two kinds of parallel", 15, INK, "font-weight:700");
    [["between trials", "array jobs: 16 trials at a time"], ["inside one trial", "DDP ranks: 4 GPUs for one model"]].forEach((s, i) => { const y = 116 + i * 62;
      h += `<rect x="708" y="${y}" width="248" height="52" rx="11" fill="#f8fafd" stroke="#e7ecf3" stroke-width="1.1"/>` + sans(720, y + 21, s[0], 12.5, INK, "font-weight:700") + sans(720, y + 39, s[1], 11.5, "#5e7290"); });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const x = 722 + c * 58, y = 252 + r * 40; h += `<rect x="${x - 5}" y="${y - 5}" width="42" height="34" rx="8" fill="#fff" stroke="#d6deea" stroke-width="1.1"/>`;
      for (let g = 0; g < 4; g++) h += `<rect x="${x + (g % 2) * 17}" y="${y + Math.floor(g / 2) * 13}" width="14" height="10" rx="3" fill="${g ? T.blue[0] : T.teal[0]}" stroke="${g ? T.blue[1] : "#348b88"}" stroke-width="1.1"/>`; }
    h += sans(832, 428, "16 trials × 4 GPUs = 64 GPUs", 12, INK, "text-anchor:middle;font-weight:700") + `<rect x="708" y="442" width="248" height="48" rx="11" fill="#253850"/>` + mono(720, 462, "from optuna_integration import", 11, "#9fb0c4") + mono(720, 480, "    TorchDistributedTrial", 11, "#e3eaee");
    root.innerHTML = h + K.controls(ID, 518);
    K.player({ root, step: 2, dur: [3000, 3000, 3200, 2400], code: [[4, 5, 6, 7, 8], [0, 1, 2], [3], [7, 8, 9]], rest: "One trial now needs four GPUs. Press Next",
      say: ["One DDP trial is four processes: rank 0 runs the study, the rest pass None", "TorchDistributedTrial asks the sampler on rank 0 and sends the answer to every rank",
        "All ranks report together; rank 0 asks the pruner, and every rank gets its verdict", "The followers catch TrialPruned and loop on, in step with rank 0’s next trial"],
      paint() {} });
  })();
  /* /SCALE:HPO-C5 */

  /* SCALE:HPO-C6 Optuna on a cluster, step 3: a job killed at its time limit, the heartbeat, the retry, and the two arguments that prevent it */
  (() => {
    const K = window.scKit, H = window.scHpo, root = document.querySelector("#sc-optunahpc .sc-hc3"); if (!K || !H || !root) return;
    const { sans, mono, card, R, cl, f1, INK, MUTED, TONE: T, badge, pill, arrow, ico, ICON } = K, ID = "sc-hc3", X = t => 120 + t * 30;
    const RUN = [[12, 0, 6.2], [19, 6.2, 11.8], [27, 11.8, 18.1], [41, 18.1, 24]];
    let h = K.defs(ID) + `<defs><clipPath id="${ID}-cp"><rect class="clip" x="116" y="106" width="0" height="80"/></clipPath></defs>`
      + card(ID, 30, 66, 940, 190) + badge("clock", 46, 78, 32, T.amber) + sans(88, 99, "Job 7 and its 24-hour time limit", 15, INK, "font-weight:700") + sans(46, 147, "job 7", 12, "#5e7290", "font-weight:700")
      + `<g clip-path="url(#${ID}-cp)">` + RUN.map((r, i) => { const x = X(r[1]), w = X(r[2]) - x - 2, last = i === 3, t = last ? T.amber : T.blue;
        return `<rect x="${f1(x)}" y="128" width="${f1(w)}" height="30" rx="7" fill="${t[0]}" stroke="${t[1]}" stroke-width="1.3"/>` + mono(f1(x + w / 2), 147.5, "trial " + r[0], 11.5, t[2], "text-anchor:middle;font-weight:700"); }).join("") + `</g>`;
    [0, 6, 12, 18, 24].forEach(t => { h += `<path d="M${X(t)} 162v5" stroke="#c3ccd9" stroke-width="1.2"/>` + mono(X(t), 180, t + " h", 10.5, MUTED, "text-anchor:middle"); });
    h += R(0, .86, `<path d="M${X(24)} 108V166" stroke="#a8532f" stroke-width="2"/>` + sans(X(24) + 8, 121, "the limit:", 11.5, T.red[2], "font-weight:700") + sans(X(24) + 8, 137, "SLURM kills", 11.5, T.red[2], "font-weight:700") + sans(X(24) + 8, 153, "the job", 11.5, T.red[2], "font-weight:700"));
    // heartbeats of the last trial, and the silence after the kill
    let hb = ""; for (let t = 18.4; t < 23.8; t += .5) hb += `<path d="M${f1(X(t))} 208v-7l3 -5l3 10l3 -5v7" fill="none" stroke="#348b88" stroke-width="1.3" stroke-linejoin="round"/>`;
    h += R(1, .05, hb + sans(f1(X(18.1) - 8), 208, "trial 41 sends a heartbeat every 60 s", 11.5, T.teal[2], "text-anchor:end;font-weight:650"), ' data-d=".3"')
      + R(1, .5, `<path d="M${X(24) + 3} 208H${X(24) + 22}" stroke="#a8532f" stroke-width="1.4" stroke-dasharray="3 4"/>` + sans(X(24) + 28, 212, "silent for 120 s", 11.5, T.red[2], "font-weight:700"))
      + R(3, .05, `<path d="M${X(18)} 124V162" stroke="#1d6360" stroke-width="2" stroke-dasharray="5 4"/><path d="M${X(18)} 162V228" stroke="#1d6360" stroke-width="1.2" stroke-dasharray="2 3"/>` + sans(X(18) - 8, 238, "timeout=18 h: no new trial after this, so trial 41 is never started here", 11.5, T.teal[2], "text-anchor:end;font-weight:650"));
    // what the study records
    h += card(ID, 30, 268, 600, 238) + badge("table", 46, 280, 32, T.blue) + sans(88, 301, "What the study records", 15, INK, "font-weight:700");
    const row = (i, num, text, cls, m, a) => { const y = 322 + i * 58, b = `<rect x="46" y="${y}" width="568" height="48" rx="11" fill="#f8fafd" stroke="#e7ecf3" stroke-width="1.1"/>` + mono(60, y + 29, "trial " + num, 12.5, INK, "font-weight:700") + `<text class="ddp-small ${cls}t" x="140" y="${y + 29}" style="font-size:12px;fill:#5e7290">${text}</text>` + K.chip(cls, 478, y + 11, 124, 26); return m === null ? b : R(m, a, b); };
    h += row(0, 41, "", "a", null) + row(1, 57, "the settings of trial 41, queued again", "b", 2, .1) + row(2, 33, "out of memory in job 5; the study goes on", "c", 3, .45);
    // the states
    h += card(ID, 644, 268, 326, 238) + badge("branch", 660, 280, 32, T.purple) + sans(702, 301, "The states of a trial", 15, INK, "font-weight:700");
    const state = (x, y, s, t) => `<rect x="${x}" y="${y}" width="92" height="28" rx="14" fill="${t[0]}" stroke="${t[1]}" stroke-width="1.2"/>` + sans(x + 46, y + 18.5, s, 11, t[2], "text-anchor:middle;font-weight:700");
    h += state(662, 328, "WAITING", T.grey) + state(796, 328, "RUNNING", T.blue) + arrow(756, 342, 792, 342, "#8796ab", 1.6) + state(662, 426, "FAIL", T.red) + state(761, 426, "PRUNED", T.amber) + state(860, 426, "COMPLETE", T.teal)
      + arrow(826, 358, 716, 423, "#8796ab", 1.5) + arrow(842, 358, 810, 423, "#8796ab", 1.5) + arrow(858, 358, 902, 423, "#8796ab", 1.5)
      + R(2, .1, `<path d="M690 424V360" stroke="#8565ac" stroke-width="1.7" stroke-dasharray="5 4"/><path d="M685 367l5 -8l5 8" fill="none" stroke="#8565ac" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>` + sans(700, 396, "queued", 11, T.purple[2], "font-weight:650") + sans(700, 410, "again", 11, T.purple[2], "font-weight:650"))
      + sans(807, 478, "FAIL trials are ignored by the samplers.", 11.5, "#5e7290", "text-anchor:middle");
    root.innerHTML = h + K.controls(ID, 518);
    const q = s => root.querySelector(s), clip = q(".clip"), ca = q(".a"), at = q(".at"), cb = q(".b"), cc = q(".c");
    K.player({ root, step: 3, dur: [3400, 3000, 2600, 3000], code: [[], [0, 1], [], [2, 3]], rest: "A 24-hour job runs trials back to back. Press Next",
      say: ["SLURM kills the job at its time limit. Nobody tells the study: trial 41 stays RUNNING", "With a heartbeat every 60 s, a trial that stays silent for 120 s is marked FAIL",
        "A callback can queue the same settings again as a WAITING trial; a free job runs it", "timeout leaves room to finish the last trial; catch lets the study outlive a failed one"],
      paint(a) { const p0 = a.p(0), p1 = a.p(1), p2 = a.p(2), killed = p0 > .88, failed = p1 > .8;
        clip.setAttribute("width", f1((X(24) - 116) * cl(p0 / .85)));
        const on = !a.rest && p0 >= .64;
        K.setChip(ca, failed ? "FAIL" : on ? "RUNNING" : "not yet", failed ? "bad" : killed ? "warn" : "");
        at.textContent = failed ? "silent for 120 s, so the storage fails it" : killed ? "its process is gone, its state is not" : on ? "training in job 7" : "starts when trial 27 is done";
        K.setChip(cb, p2 > .6 ? "RUNNING" : "WAITING", p2 > .6 ? "good" : ""); K.setChip(cc, "FAIL", "bad"); } });
  })();
  /* /SCALE:HPO-C6 */
}
