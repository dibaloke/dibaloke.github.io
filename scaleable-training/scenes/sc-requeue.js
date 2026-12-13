import "./timeline.js";

export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:REQUEUE job 81234 near its time limit, on a story axis (the last 90 seconds are enlarged):
     without a trap it is killed at the limit; with --signal=B:USR1@90 and a trap it requeues itself and resumes. */
  (() => {
    const root = document.querySelector("#sc-requeue .sc-rq");
    if (!root || !window.scTimeline) return;
    const X0 = 190, PX = 7.5, X = s => X0 + s * PX;
    const SIG = 40, TRAP = 42, STOP = 46, LIMIT = 52, BACK = 66, LOADED = 70, LAST = 36, END = 100;
    const BL = ["#edf3fc", "#426da9", "#1e509e"], TE = ["#ecf7f5", "#348b88", "#1d6360"];
    const bar = (a, b, y, fill, stroke, label, color, cls, dash) => { const x = X(a) + 1.5, w = (b - a) * PX - 3;
      return `<g class="${cls || ""}"><rect x="${x}" y="${y}" width="${w}" height="34" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="1.3"${dash ? ' stroke-dasharray="5 4"' : ""}/>${label ? `<text class="ddp-label" x="${x + w / 2}" y="${y + 22}" text-anchor="middle" style="fill:${color};font-size:13.5px">${label}</text>` : ""}</g>`; };
    const dots = (list, y) => list.map(s => `<circle cx="${X(s)}" cy="${y}" r="3.6" fill="#348b88"/>`).join("");
    const card = (y, title, color, key) => `
      <rect x="30" y="${y}" width="940" height="98" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-rq-sh)"/>
      <text class="ddp-label" x="52" y="${y + 27}" style="fill:${color};font-size:17.5px">${title}</text>
      <g class="sc-rq-state sc-rq-state-${key}"><rect x="768" y="${y + 10}" width="174" height="26" rx="13"/><text class="ddp-mono" x="855" y="${y + 28}" text-anchor="middle" style="font-size:13px"></text></g>
      <rect x="${X0 - 4}" y="${y + 42}" width="758" height="44" rx="10" fill="#f6f8fc" stroke="#e3e9f2"/>`;
    const yA = 127, yB = 237;
    const tick = (s, label, color) => `<path d="M${X(s)} 304 v7" stroke="${color || "#a9b5c6"}" stroke-width="1.6"/><text class="ddp-small" x="${X(s)}" y="326" text-anchor="middle" style="fill:${color || "#718198"};font-size:13.5px">${label}</text>`;
    const brk = s => `<path d="M${X(s) - 5} 310 l5 -12 m1 12 l5 -12" stroke="#8796ab" stroke-width="1.6" stroke-linecap="round"/>`;
    const steps = [["SLURM sends USR1", "90 s before the limit"], ["the trap fires", "it runs scontrol requeue"], ["the job is requeued", "same ID, now PENDING"], ["it starts again", "and loads ckpt/last.pt"]];
    root.innerHTML = `<defs><filter id="sc-rq-sh" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#253a51" flood-opacity=".1"/></filter>
        <clipPath id="sc-rq-clip"><rect x="${X0 - 8}" y="70" width="0" height="240"/></clipPath>
        <pattern id="sc-rq-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#fbf3e9"/><rect width="3" height="8" fill="#b98343" opacity=".6"/></pattern></defs>
      ${card(84, "No trap: killed at the limit", "#a8532f", "a")}${card(194, "USR1 trap and --requeue: the job leaves early", "#287a78", "b")}
      <rect x="${X(38)}" y="120" width="${16 * PX}" height="184" rx="10" fill="#b9834310" stroke="#dcc1a1" stroke-width="1.1" stroke-dasharray="4 5"/>
      <path d="M${X0} 304 H${X(38) - 6} M${X(38) + 8} 304 H${X(54) - 6} M${X(54) + 8} 304 H${X(END)}" stroke="#a9b5c6" stroke-width="1.5"/>${brk(38)}${brk(54)}
      ${tick(0, "start")}${tick(SIG, "limit − 90 s", "#8f6126")}${tick(LIMIT, "time limit", "#a8532f")}${tick(BACK, "starts again")}
      <text class="ddp-small" x="${X(46)}" y="344" text-anchor="middle" style="fill:#8f6126;font-size:12.5px">the last 90 seconds, enlarged</text>
      <g class="sc-tl-ghost"></g><g class="sc-rq-solid" clip-path="url(#sc-rq-clip)"></g><g class="sc-rq-marks"></g>
      <g class="sc-rq-steps">${steps.map((st, i) => { const x = 40 + i * 232;
        return `<g class="sc-rq-step" data-i="${i}"><rect x="${x}" y="356" width="220" height="56" rx="14"/><circle cx="${x + 26}" cy="384" r="13"/><text class="n ddp-label" x="${x + 26}" y="389" text-anchor="middle" style="font-size:13.5px">${i + 1}</text>
          <text class="t ddp-label" x="${x + 48}" y="380" style="font-size:14.5px">${st[0]}</text><text class="s ddp-small" x="${x + 48}" y="399" style="font-size:12.5px">${st[1]}</text></g>`; }).join("")}</g>`;
    const q = s => root.querySelector(s);
    // the two lanes
    let a = bar(0, LIMIT, yA, BL[0], BL[1], "", "") + `<text class="ddp-label" x="${X(19)}" y="${yA + 22}" text-anchor="middle" style="fill:${BL[2]};font-size:13.5px">training</text>` + dots([6, 12, 18, 24, 30, 36], yA - 8);
    a += bar(LIMIT, END, yA, "none", "#c9a79a", "TIMEOUT: nothing runs until someone resubmits", "#a8532f", "", true);
    let b = bar(0, STOP, yB, BL[0], BL[1], "", "") + `<text class="ddp-label" x="${X(19)}" y="${yB + 22}" text-anchor="middle" style="fill:${BL[2]};font-size:13.5px">training</text>` + dots([6, 12, 18, 24, 30, 36], yB - 8);
    b += bar(LAST, STOP, yB, "url(#sc-rq-hatch)", "#b98343", "not saved", "#7a5220", "sc-rq-unsaved");
    b += bar(STOP, BACK, yB, "#eef2f7", "#a9b5c6", "PENDING", "#5e7290") + bar(BACK, LOADED, yB, "#f3eef9", "#8565ac", "", "");
    b += bar(LOADED, END, yB, TE[0], TE[1], "continues from the checkpoint", TE[2]) + dots([78, 86, 94], yB - 8);
    b += `<path d="M${X(SIG)} ${yB - 12} V${yB + 42}" stroke="#b98343" stroke-width="2" stroke-dasharray="4 4"/><text class="ddp-mono" x="${X(SIG) + 6}" y="${yB - 5}" style="fill:#8f6126;font-size:12px">USR1</text>`;
    q(".sc-tl-ghost").innerHTML = a + b; q(".sc-rq-solid").innerHTML = a + b;
    q(".sc-rq-marks").innerHTML = `<path d="M${X(LIMIT)} 116 V304" stroke="#a8532f" stroke-width="2.2" stroke-linecap="round"/>
      <g class="sc-rq-kill"><circle cx="${X(LIMIT)}" cy="${yA - 9}" r="8" fill="#a8532f"/><path d="M${X(LIMIT) - 3} ${yA - 12} l6 6 m0 -6 l-6 6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></g>`;
    const clip = q("#sc-rq-clip rect"), stA = q(".sc-rq-state-a"), stB = q(".sc-rq-state-b"), chips = [...root.querySelectorAll(".sc-rq-step")];
    const setState = (g, text, kind) => { g.dataset.kind = kind; const t = g.querySelector("text"); if (t.textContent !== text) t.textContent = text; };
    const at = [SIG, TRAP, 44.5, BACK, 74];
    window.scTimeline(root, { id: "rq", x0: X0, x1: X(END), top: 78, bottom: 304, cardY: 424, X, T: x => (x - X0) / PX, end: () => END,
      speed: s => (s < 5 ? 3 : s < 37.5 ? 11 : s < SIG ? 1.3 : s < TRAP ? 0.8 : s < 44.5 ? 1 : s < LIMIT ? 2.6 : s < 56 ? 1.6 : s < BACK ? 5 : s < LOADED + 2 ? 2.4 : 9),
      paint: s => {
        clip.setAttribute("width", Math.max(0, X(s) - X0 + 8));
        root.dataset.killed = s >= LIMIT ? "1" : "0"; root.dataset.stopped = s >= STOP ? "1" : "0";
        setState(stA, s < LIMIT ? "RUNNING" : "TIMEOUT", s < LIMIT ? "run" : "dead");
        setState(stB, s < 44.5 ? "RUNNING" : s < BACK ? "PENDING" : "RUNNING, restart 1", s < 44.5 || s >= BACK ? "run" : "wait");
        chips.forEach((g, i) => { g.dataset.state = s < at[i] ? "todo" : s < at[i + 1] ? "now" : "done"; });
      },
      narrate: s => {
        if (s < 5) return "Job 81234 trains under a time limit and saves a checkpoint every hour.";
        if (s < 38) return "Both versions train and checkpoint as usual. The limit is still hours away.";
        if (s < SIG) return "Now the last 90 seconds, enlarged.";
        if (s < TRAP) return "90 s before the limit, SLURM sends USR1 to the batch script that asked for it.";
        if (s < 44.5) return "The script’s trap runs scontrol requeue with its own job ID.";
        if (s < LIMIT) return "SLURM stops the training step and puts job 81234 back in the queue. The other job keeps going.";
        if (s < 56) return "Time limit: the job without a trap is killed and marked TIMEOUT. Nothing brings it back.";
        if (s < BACK) return "The requeued job waits its turn as PENDING, under the same job ID.";
        if (s < LOADED + 2) return "It starts again. The same script runs, finds ckpt/last.pt and loads it.";
        if (s < END - 0.5) return "Training continues from the last checkpoint; only the minutes since that save are repeated.";
        return "One job requeued itself and carried on. The other stays stopped until someone resubmits it.";
      } });
  })();
  /* /SCALE:REQUEUE */
}
