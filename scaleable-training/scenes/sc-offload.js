export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:DS2c ZeRO-Offload: one step between the GPU and the CPU, then what it bought and what it costs */
  (() => {
    const K = window.scKit, root = document.querySelector("#sc-offload .sc-do"); if (!K || !root) return;
    const { sans, mono, card, R, cl, ease, f1, INK, MUTED, TONE: T, badge, gpu, arrow, pill, tex } = K, ID = "sc-do";
    const tile = (cls, x, y, w, hh, t, s, key, sub = "") => `<g class="sc-do-t ${cls}" data-on="0"><rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="10" fill="${t[0]}" stroke="${t[1]}" stroke-width="1.3"/>${sans(x + 12, y + (sub ? hh / 2 - 2 : hh / 2 + 4), s, 12, t[2], "font-weight:650")}${sub ? sans(x + 12, y + hh / 2 + 13, sub, 10.5, t[2]) : ""}${key ? tex(key, x + w - 12, y + hh / 2 + 5, 14, t[2], "end") : ""}</g>`;
    let h = K.defs(ID);
    // the GPU
    h += card(ID, 30, 66, 370, 290) + gpu(46, 82, 56, 38, T.blue) + sans(114, 100, "GPU", 15, INK, "font-weight:700") + sans(114, 117, "runs the two passes", 11, MUTED)
      + tile("gw", 46, 134, 338, 44, T.blue, "fp16 parameters", "P2") + `<text class="ddp-small gver" x="${46 + 150}" y="160" style="font-size:11px;fill:#2f5fa5;font-weight:650"></text>`
      + `<g class="sc-do-t gp2" data-on="0"><rect x="46" y="188" width="338" height="58" rx="10" fill="#fff" stroke="#d6deea" stroke-width="1.3"/>${sans(58, 208, "forward", 11.5, INK, "font-weight:650")}${sans(372, 208, "backward", 11.5, INK, "text-anchor:end;font-weight:650")}
        <rect x="58" y="218" width="314" height="14" rx="7" fill="#eef2f7"/><rect class="fw" x="58" y="218" width="0" height="14" rx="7" fill="#9fb6d6"/><rect class="bw" x="372" y="218" width="0" height="14" rx="7" fill="#348b88" opacity=".8"/></g>`
      + `<rect class="sc-do-ghost" x="46" y="256" width="338" height="44" rx="10"/><g class="gsent" style="opacity:0">${sans(58, 283, "fp16 gradients: sent to the CPU", 11.5, "#8796ab")}</g><g class="gg">${tile("", 46, 256, 338, 44, T.teal, "fp16 gradients", "P2")}</g>`
      + K.chip("gch", 46, 312, 338, 30);
    // the CPU
    h += card(ID, 600, 66, 370, 290) + badge("cpu", 616, 82, 38, T.amber) + sans(666, 100, "CPU", 15, INK, "font-weight:700") + sans(666, 117, "runs the optimizer", 11, MUTED) + pill(858, 88, 96, 24, "pinned memory", T.amber, 10.5)
      + `<rect class="sc-do-ghost" x="616" y="134" width="338" height="40" rx="10"/><g class="cg">${tile("", 616, 134, 338, 40, T.teal, "fp16 gradients", "P2")}</g>`
      + [["fp32 parameters", "P4"], ["momentum", "P4"], ["variance", "P4"]].map((s, i) => `<g class="sc-do-t st" data-on="0"><rect x="${616 + i * 115}" y="184" width="108" height="54" rx="10" fill="${T.amber[0]}" stroke="${T.amber[1]}" stroke-width="1.3"/>${sans(626 + i * 115, 206, s[0], 11, T.amber[2], "font-weight:650")}${tex(s[1], 626 + i * 115, 228, 13.500, T.amber[2])}</g>`).join("")
      + `<g class="sc-do-t ad" data-on="0"><rect x="616" y="248" width="338" height="52" rx="10" fill="#fff" stroke="#d6deea" stroke-width="1.3"/>${sans(628, 271, "Adam step", 12, INK, "font-weight:650")}${sans(628, 288, "on the CPU cores", 10.5, MUTED)}`
      + Array.from({ length: 12 }, (_, i) => `<rect class="sc-do-core" data-on="0" x="${742 + i * 17}" y="265" width="13" height="18" rx="3"/>`).join("") + `</g>` + K.chip("cch", 616, 312, 338, 30);
    // the PCIe lane
    const W = ["#fff", "#d6deea", "#5e7290"];
    h += `<path d="M410 156H582" stroke="#a9d3cf" stroke-width="2" stroke-dasharray="5 5"/>` + arrow(582, 156, 592, 156, "#348b88", 2) + `<path d="M590 264H418" stroke="#9fb6d6" stroke-width="2" stroke-dasharray="5 5"/>` + arrow(418, 264, 408, 264, "#426da9", 2)
      + [0, 1, 2, 3].map(i => `<rect class="tk up" data-i="${i}" x="-7" y="149" width="14" height="14" rx="4" fill="#348b88" style="opacity:0"/><rect class="tk dn" data-i="${i}" x="-7" y="257" width="14" height="14" rx="4" fill="#426da9" style="opacity:0"/>`).join("")
      + pill(470, 92, 60, 24, "PCIe", W, 11.5) + pill(440, 124, 120, 22, "fp16 gradients", ["#ecf7f5", "#a9d3cf", "#1d6360"], 11) + pill(426, 276, 148, 22, "new fp16 parameters", ["#edf3fc", "#9fb6d6", "#2f5fa5"], 11);
    // what it bought, and where a step's time goes
    h += card(ID, 30, 368, 940, 138) + sans(46, 392, "What it bought", 12.5, INK, "font-weight:700") + sans(490, 392, "Ren et al., 2021; builds on ZeRO-2", 11, MUTED, "text-anchor:end");
    [["over 13B", "parameters trained", "on one V100", T.teal], ["about 10×", "the size PyTorch", "alone fits there", T.blue], ["40 TFLOPS", "on a 10B-parameter", "model", T.purple]].forEach((s, i) => { const x = 46 + i * 150;
      h += R(4, .1 + i * .22, `<rect x="${x}" y="402" width="140" height="90" rx="12" fill="${s[3][0]}" stroke="${s[3][1]}" stroke-width="1.3"/>` + sans(x + 12, 430, s[0], 17, s[3][2], "font-weight:700") + sans(x + 12, 452, s[1], 11, s[3][2]) + sans(x + 12, 468, s[2], 11, s[3][2])); });
    h += `<path d="M508 384V490" stroke="#e1e7f0" stroke-width="1.4"/>` + sans(526, 392, "Where a step's time goes", 12.5, INK, "font-weight:700");
    [["large batch", 250], ["small batch", 62]].forEach((r, i) => { const y = 408 + i * 34;
      h += R(5, .1 + i * .3, sans(526, y + 15, r[0], 11.5, "#33455c", "font-weight:650") + `<rect class="tb" data-w="${r[1]}" x="612" y="${y}" width="0" height="22" rx="6" fill="${T.blue[0]}" stroke="${T.blue[1]}" stroke-width="1.3"/><rect class="tc" data-x="${612 + r[1] + 4}" x="${612 + r[1] + 4}" y="${y}" width="74" height="22" rx="6" fill="${T.amber[0]}" stroke="${T.amber[1]}" stroke-width="1.3"/>`); });
    h += R(5, .75, `<rect x="526" y="479" width="11" height="11" rx="3" fill="${T.blue[0]}" stroke="${T.blue[1]}" stroke-width="1.2"/>` + sans(543, 489, "GPU passes: grow with the batch", 11, MUTED)
      + `<rect x="742" y="479" width="11" height="11" rx="3" fill="${T.amber[0]}" stroke="${T.amber[1]}" stroke-width="1.2"/>` + sans(759, 489, "CPU Adam: set by the model size", 11, MUTED));
    root.innerHTML = h + K.controls(ID, 518);
    const q = s => root.querySelector(s), fw = q(".fw"), bw = q(".bw"), gg = q(".gg"), cg = q(".cg"), gw = q(".gw"), gp2 = q(".gp2"), ad = q(".ad"), gver = q(".gver"), gch = q(".gch"), cch = q(".cch"), gsent = q(".gsent");
    const sts = [...root.querySelectorAll(".st")], cores = [...root.querySelectorAll(".sc-do-core")], ups = [...root.querySelectorAll(".tk.up")], dns = [...root.querySelectorAll(".tk.dn")], tb = [...root.querySelectorAll(".tb")];
    K.player({ root, step: 1, dur: [2400, 2000, 2400, 2000, 1800, 2200], code: [[1], [0, 2], [2], [], [], []], rest: "Press Next to follow one training step",
      say: ["The GPU keeps the fp16 weights and runs forward and backward", "The fp16 gradients move to pinned CPU memory", "Adam updates the fp32 weights, momentum and variance on the CPU", "The new fp16 weights go back to the GPU for the next step", "On one V100 this trained a model of over 13B parameters", "The Adam step does not shrink with the batch, so small batches wait on the CPU"],
      paint(a) { const q0 = a.p(0), q1 = a.p(1), q2 = a.p(2), q3 = a.p(3), q5 = a.p(5), f = cl(q0 / .45), b = cl((q0 - .5) / .42);
        fw.setAttribute("width", f1(314 * f)); bw.setAttribute("x", f1(372 - 314 * b)); bw.setAttribute("width", f1(314 * b)); gp2.dataset.on = q0 > 0 && q0 < 1 ? 1 : 0;
        gg.style.opacity = q0 > .9 ? 1 - cl(q1 / .5) : 0; cg.style.opacity = cl((q1 - .55) / .3); gsent.style.opacity = cl((q1 - .5) / .2);
        ups.forEach((e, i) => { const v = q1 * 1.7 - i * .17, on = v > 0 && v < 1 && q1 < 1; e.style.opacity = +on; e.setAttribute("transform", `translate(${f1(412 + cl(v) * 176)} 0)`); });
        dns.forEach((e, i) => { const v = q3 * 1.7 - i * .17, on = v > 0 && v < 1 && q3 < 1; e.style.opacity = +on; e.setAttribute("transform", `translate(${f1(588 - cl(v) * 176)} 0)`); });
        const run = q2 > 0 && q2 < 1; ad.dataset.on = run ? 1 : 0; sts.forEach((e, i) => { e.dataset.on = run && Math.floor(q2 * 6) % 3 === i ? 1 : 0; });
        cores.forEach((e, i) => { e.dataset.on = run && (i + Math.floor(q2 * 30)) % 4 < 2 ? 1 : 0; });
        gw.dataset.on = q3 > .75 && q3 < 1 ? 1 : 0; gver.textContent = q0 <= 0 ? "" : q3 > .8 ? "step t + 1" : "step t";
        K.setChip(gch, q1 > .6 ? "only the fp16 weights stay on the GPU" : q0 > .9 ? "weights plus fresh gradients" : "holds the fp16 weights", q1 > .6 ? "good" : "");
        K.setChip(cch, q2 >= 1 ? "optimizer states updated here" : q1 > .7 ? "gradients arrived" : "holds the fp32 optimizer states", q2 >= 1 ? "good" : "");
        tb.forEach(e => { e.setAttribute("width", f1(+e.dataset.w * ease(cl(q5 / .7)))); });
        root.querySelectorAll(".tc").forEach((e, i) => { const w = +tb[i].dataset.w * ease(cl(q5 / .7)); e.setAttribute("x", f1(612 + w + 4)); }); } });
  })();

  /* SCALE:DS3 five options, one per move, then the estimator's example */
  (() => {
    const K = window.scKit, root = document.querySelector("#sc-offload .sc-ol"); if (!K || !root) return;
    const { sans, mono, card, R, cl, ease, f1, INK, MUTED, TONE: T, arrow } = K, ID = "sc-ol";
    const FULL = ["a full copy per GPU", T.grey], SL = ["one slice per GPU", T.teal], CPU = ["in CPU memory", T.amber], OFF = ["CPU memory or NVMe", T.amber];
    const OPT = [["ZeRO-1", "#287a78", [SL, FULL, FULL]], ["ZeRO-2", "#3c7f8f", [SL, SL, FULL]], ["ZeRO-2 + offload", "#426da9", [CPU, CPU, FULL]], ["ZeRO-3", "#7062a6", [SL, SL, SL]], ["ZeRO-3 + offload", "#b98343", [OFF, OFF, OFF]]];
    const ROWS = ["optimizer states", "gradients", "parameters"];
    let h = K.defs(ID) + card(ID, 30, 66, 940, 262) + sans(46, 91, "faster", 12.5, "#287a78", "font-weight:700") + `<path d="M104 87H430" stroke="#287a78" stroke-width="1.8" stroke-linecap="round"/>` + arrow(110, 87, 98, 87, "#287a78")
      + sans(954, 91, "less GPU memory", 12.5, "#b98343", "text-anchor:end;font-weight:700") + `<path d="M520 87H836" stroke="#b98343" stroke-width="1.8" stroke-linecap="round"/>` + arrow(830, 87, 842, 87, "#b98343");
    OPT.forEach((o, i) => { const x = 46 + i * 183;
      h += `<g class="sc-bk-btn sc-ol-opt" role="button" tabindex="0" data-k="${i}" data-on="0" data-now="0" style="--s:${o[1]}" aria-label="${o[0]}. Play this move again."><rect class="bg" x="${x}" y="104" width="174" height="180" rx="13"/><rect x="${x + 12}" y="104" width="150" height="5" rx="2.500" fill="${o[1]}"/>`
        + sans(x + 87, 131, o[0], 13.5, o[1], "text-anchor:middle;font-weight:700")
        + o[2].map((r, k) => `<rect x="${x + 9}" y="${142 + k * 46}" width="156" height="40" rx="9" fill="${r[1][0]}" stroke="${r[1][1]}" stroke-width="1.1"/>` + sans(x + 18, 157 + k * 46, ROWS[k], 10, MUTED) + sans(x + 18, 173 + k * 46, r[0], 11.5, r[1][2], "font-weight:650")).join("") + `</g>`; });
    h += sans(46, 310, "Order from the Hugging Face Transformers DeepSpeed guide", 11, MUTED) + K.chip("hint", 600, 292, 354, 26);
    // the estimator's example
    const EST = [["nothing offloaded", 46.91, .37], ["optimizer offloaded", 5.43, 62.23], ["optimizer and parameters offloaded", .25, 70]], SC = 2.9;
    h += card(ID, 30, 340, 940, 166) + sans(46, 364, "Estimate first", 12.5, INK, "font-weight:700") + sans(954, 364, "the guide's example: T0_3B, 2,783M parameters, ZeRO-3 on one GPU", 11, MUTED, "text-anchor:end")
      + R(5, .02, sans(300, 388, "needed per GPU", 11, "#2f5fa5", "font-weight:650") + sans(640, 388, "needed in CPU memory", 11, "#8f6126", "font-weight:650"));
    EST.forEach((e, k) => { const y = 398 + k * 34;
      h += R(5, .1 + k * .22, sans(46, y + 16, e[0], 12, "#33455c", "font-weight:650") + `<rect class="eb" data-w="${f1(Math.max(3, e[1] * SC))}" x="300" y="${y}" width="0" height="24" rx="6" fill="${T.blue[0]}" stroke="${T.blue[1]}" stroke-width="1.3"/>`
        + `<text class="ddp-small ev" data-x="${f1(308 + Math.max(3, e[1] * SC))}" y="${y + 16.500}" style="font-size:12px;fill:#2f5fa5;font-weight:700">${e[1].toFixed(2)} GB</text>`
        + `<rect class="eb" data-w="${f1(Math.max(3, e[2] * SC))}" x="640" y="${y}" width="0" height="24" rx="6" fill="${T.amber[0]}" stroke="${T.amber[1]}" stroke-width="1.3"/>`
        + `<text class="ddp-small ev" data-x="${f1(648 + Math.max(3, e[2] * SC))}" y="${y + 16.500}" style="font-size:12px;fill:#8f6126;font-weight:700">${e[2].toFixed(2)} GB</text>`); });
    root.innerHTML = h + K.controls(ID, 518);
    const opts = [...root.querySelectorAll(".sc-ol-opt")], hint = root.querySelector(".hint"), eb = [...root.querySelectorAll(".eb")], ev = [...root.querySelectorAll(".ev")];
    const HINT = ["start here", "next if it runs out of memory", "the optimizer leaves the GPU", "the parameters are sharded too", "everything can leave the GPU", "if it fits, leave offload off: it only costs speed"];
    const api = K.player({ root, step: 3, dur: [1500, 1500, 1700, 1500, 1700, 2400], code: [[], [], [], [], [], [0, 1, 2, 3]], rest: "Press Next to walk the options from the fastest",
      say: ["Start with ZeRO-1: only the optimizer states are sharded", "Out of memory? ZeRO-2 shards the gradients too", "Still too big: move the optimizer and its states to the CPU", "Or shard the parameters as well with ZeRO-3", "Last, let parameters and optimizer states leave the GPU", "The estimator prints what each option needs before you launch"],
      paint(a) { opts.forEach((e, i) => { e.dataset.on = a.p(i) > .05 ? 1 : 0; e.dataset.now = !a.rest && a.ph === i ? 1 : 0; });
        K.setChip(hint, a.rest ? "move right only when it does not fit" : HINT[a.ph], a.ph === 5 && !a.rest ? "good" : "");
        const g = ease(cl((a.p(5) - .1) / .7)); eb.forEach((e, i) => { const w = +e.dataset.w * g; e.setAttribute("width", f1(w)); ev[i].setAttribute("x", f1(+ev[i].dataset.x - +e.dataset.w + w)); }); } });
    opts.forEach((e, i) => K.press(e, () => api.replay(i)));
  })();
  /* /SCALE:DS3 */
}
