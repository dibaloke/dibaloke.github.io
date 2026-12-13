export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:DS1a an engine wrapped around your model: five moves */
  (() => {
    const K = window.scKit, root = document.querySelector("#sc-dsintro .sc-de"); if (!K || !root) return;
    const { sans, mono, card, R, INK, MUTED, TONE: T, badge, gpu, arrow, pill } = K, ID = "sc-de", PU = "#8565ac", PI = "#6a4a96";
    const OBJ = [["layers", "nn.Module", "your model", T.blue], ["up", "optimizer", "AdamW", T.amber], ["box", "data loader", "your batches", T.teal]];
    const FEAT = [["ZeRO stage 2", T.teal, 116, '"zero_optimization": {"stage": 2,'], ["offload", T.amber, 84, '  "offload_optimizer": {"device": "cpu"}},'], ["bf16", T.blue, 64, '"bf16": {"enabled": true},'], ["AdamW", T.purple, 86, '"optimizer": {"type": "AdamW"}']];
    const STEP = [["engine(x)", "forward"], ["engine.backward(loss)", "backward"], ["engine.step()", "update"]], GT = [T.blue, T.teal, T.purple, T.amber];
    const vars = t => `style="--f:${t[0]};--s:${t[1]};--i:${t[2]}"`;
    let h = K.defs(ID) + card(ID, 30, 66, 600, 440);
    h += R(1, .05, `<rect x="44" y="78" width="572" height="262" rx="16" fill="#f3eef9" opacity=".5"/>`, ' data-d=".3"')
      + `<path class="dr" data-m="1" data-a="0" data-d=".5" pathLength="1" d="M60 78H600a16 16 0 0 1 16 16V324a16 16 0 0 1 -16 16H60a16 16 0 0 1 -16 -16V94a16 16 0 0 1 16 -16Z" stroke="${PU}" stroke-width="1.8"/>`
      + R(0, -1, sans(62, 102, "your PyTorch code", 12.5, MUTED, "font-weight:650"), ' data-out="1"')
      + R(1, .3, sans(62, 103, "DeepSpeed engine", 14.5, PI, "font-weight:700") + pill(394, 87, 208, 22, "open source, PyTorch Foundation", T.purple, 10.5));
    OBJ.forEach((o, i) => { const x = 60 + i * 186;
      h += `<rect x="${x}" y="114" width="170" height="52" rx="11" fill="#fff" stroke="#d6deea" stroke-width="1.3"/>` + badge(o[0], x + 10, 124, 32, o[3]) + mono(x + 52, 137, o[1], 12.5, INK, "font-weight:600") + sans(x + 52, 154, o[2], 11, MUTED); });
    h += R(1, .5, mono(62, 190, 'engine, *_ = deepspeed.initialize(model=model, …, config="ds_config.json")', 11, PI));
    let fx = 62;
    FEAT.forEach((f, k) => { h += R(1, .65 + k * .06, `<g class="sc-de-ft" data-k="${k}" data-on="0" ${vars(f[1])}><rect x="${fx}" y="204" width="${f[2]}" height="26" rx="13"/><circle cx="${fx + 14}" cy="217" r="4"/>${sans(fx + 24, 221, f[0], 11.5, "", "font-weight:650")}</g>`); fx += f[2] + 10; });
    h += R(2, .1, sans(602, 221, "set in ds_config.json", 11, MUTED, "text-anchor:end"));
    STEP.forEach((s, k) => { const x = 62 + k * 188;
      h += R(3, k * .04, `<g class="sc-de-sb" data-k="${k}" data-on="0"><rect x="${x}" y="250" width="160" height="44" rx="11"/>${mono(x + 80, 276, s[0], 11.5, INK, "text-anchor:middle;font-weight:600")}</g>` + sans(x + 80, 314, s[1], 11.5, MUTED, "text-anchor:middle")
        + (k < 2 ? arrow(x + 164, 272, x + 184, 272, PU) : "")); });
    h += `<path class="dr" data-m="4" data-a="0" data-d=".14" pathLength="1" d="M330 340V358" stroke="#8796ab" stroke-width="1.8" stroke-linecap="round"/>`
      + R(4, .12, `<rect x="110" y="358" width="440" height="34" rx="10" fill="#f8fafd" stroke="#c9d4e3" stroke-width="1.3"/>` + mono(330, 380, "torch.distributed and NCCL", 12.5, INK, "text-anchor:middle;font-weight:600"));
    [0, 1].forEach(n => { const x = n ? 340 : 60;
      h += `<path class="dr" data-m="4" data-a="${.26 + n * .06}" data-d=".12" pathLength="1" d="M${x + 130} 392V410" stroke="#8796ab" stroke-width="1.8" stroke-linecap="round"/>`
        + R(4, .36 + n * .08, `<rect x="${x}" y="410" width="260" height="84" rx="13" fill="#fbfcfe" stroke="#d6deea" stroke-width="1.2"/>` + sans(x + 14, 429, `node ${n}`, 11.5, MUTED, "font-weight:650") + sans(x + 246, 429, "4 processes", 11, MUTED, "text-anchor:end")
          + [0, 1, 2, 3].map(g => gpu(x + 14 + g * 60, 438, 52, 40, GT[g], `GPU ${n * 4 + g}`)).join("")); });
    // the config file
    h += card(ID, 646, 66, 324, 262) + badge("code", 662, 80, 30, T.grey) + mono(702, 100, "ds_config.json", 13, INK, "font-weight:650");
    FEAT.forEach((f, k) => { const y = 124 + k * 44;
      h += `<g class="sc-de-cf" data-k="${k}" data-on="0" ${vars(f[1])}><rect x="662" y="${y}" width="292" height="36" rx="9"/><circle cx="678" cy="${y + 18}" r="4"/>${mono(690, y + 22, f[3], 10.5, "")}</g>`; });
    h += R(2, .88, sans(662, 314, "change a stage or a tier here; the loop stays the same", 11, MUTED));
    // the build check
    h += card(ID, 646, 340, 324, 166) + badge("search", 662, 354, 30, T.grey) + mono(702, 374, "ds_report", 13, INK, "font-weight:650") + sans(954, 374, "after pip install", 11, MUTED, "text-anchor:end");
    ["PyTorch version", "CUDA version", "compiled ops ready"].forEach((s, k) => { const y = 396 + k * 34;
      h += R(0, .15 + k * .25, `<rect x="662" y="${y}" width="292" height="26" rx="8" fill="#f8fafd" stroke="#e1e7f0" stroke-width="1.1"/>` + sans(676, y + 17.5, s, 11.5, INK)
        + `<circle cx="938" cy="${y + 13}" r="8" fill="#287a78"/><path d="M934 ${y + 13}l3 3l5.500 -6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`); });
    root.innerHTML = h + K.controls(ID, 518);
    const fts = [...root.querySelectorAll(".sc-de-ft")], cfs = [...root.querySelectorAll(".sc-de-cf")], sbs = [...root.querySelectorAll(".sc-de-sb")], gps = [...root.querySelectorAll(".gp")];
    K.player({ root, step: 1, dur: [1800, 2300, 2400, 2400, 2400], code: [[1, 2], [], [], [], []], rest: "Press Next to wrap this code in the engine",
      say: ["Install it, then ds_report checks the build", "deepspeed.initialize wraps your three objects in one engine", "The config file switches the features on", "Every step goes through the engine: forward, backward, update", "Underneath it is still torch.distributed and NCCL, one process per GPU"],
      paint(api) { const q2 = api.p(2), q3 = api.p(3), q4 = api.p(4), k3 = q3 <= 0 ? -1 : q3 >= 1 ? 3 : Math.floor(q3 * 3);
        fts.forEach((e, k) => { e.dataset.on = q2 > .12 + k * .2 ? 1 : 0; }); cfs.forEach((e, k) => { e.dataset.on = q2 > .12 + k * .2 ? 1 : 0; });
        sbs.forEach((e, k) => { e.dataset.on = k3 === 3 || k < k3 ? 2 : k === k3 ? 1 : 0; });
        gps.forEach((e, i) => { e.style.opacity = q4 > .5 + i * .05 ? 1 : .3; }); } });
  })();

  /* SCALE:DS1b what you get: six features, one per move; a tile jumps to its move */
  (() => {
    const K = window.scKit, root = document.querySelector("#sc-dsintro .sc-df"); if (!K || !root) return;
    const { sans, mono, card, f1, INK, MUTED, TONE: T, badge, gpu, arrow, pill, tex } = K, ID = "sc-df", BODY = "#33455c";
    const LEV = { memory: [T.teal, 70], time: [T.blue, 52], "memory and time": [T.purple, 122], operations: [T.amber, 86] };
    const KIND = { config: "in the config file", code: "in your code", command: "on the command line" };
    const F = [
      { n: "ZeRO stages 1 to 3", ic: "layers", d: ["Shards optimizer states,", "gradients and parameters"], lev: "memory", kind: "config", how: '"zero_optimization": {"stage": 2}', what: ["Each GPU keeps only its own slice of the optimizer", "states, then of the gradients, then of the parameters."], say: "ZeRO: stop copying the same state onto every GPU" },
      { n: "Offload", ic: "cpu", d: ["Moves states to CPU", "memory or NVMe"], lev: "memory", kind: "config", how: '"offload_optimizer": {"device": "cpu"}', what: ["States that do not fit on the GPUs move to CPU", "memory, and from there to NVMe drives."], say: "Offload: spill to CPU memory, then to NVMe" },
      { n: "Mixed precision", ic: "flat", d: ["fp16 with loss scaling,", "or bf16"], lev: "memory and time", kind: "config", how: '"bf16": {"enabled": true}', what: ["The forward and backward passes run in 16-bit", "numbers: fp16 with loss scaling, or bf16."], say: "Mixed precision: 16-bit numbers in the passes" },
      { n: "Pipeline parallel", ic: "branch", d: ["Stages on different GPUs,", "fed by micro-batches"], lev: "memory", kind: "code", how: "PipelineModule(layers=net, num_stages=4)", what: ["The layers are cut into stages on different GPUs,", "and micro-batches keep every stage busy."], say: "Pipeline parallel: the layers in stages" },
      { n: "Fused kernels", ic: "zap", d: ["Fast Adam and LAMB", "optimizer steps"], lev: "time", kind: "config", how: '"optimizer": {"type": "AdamW"}', what: ["The Adam and LAMB updates run as compiled", "kernels that do the whole update in one pass."], say: "Fused kernels: the optimizer step in one pass" },
      { n: "Launcher", ic: "play", d: ["One command starts", "every node"], lev: "operations", kind: "command", how: "deepspeed --hostfile=hosts train.py", what: ["One command reads the hostfile and starts a", "process for every GPU on every host."], say: "Launcher: one command for every node" }];
    const TX = k => 30 + (k % 2) * 226, TY = k => 66 + Math.floor(k / 2) * 151;
    let h = K.defs(ID);
    F.forEach((f, k) => { const x = TX(k), y = TY(k), l = LEV[f.lev];
      h += `<g class="sc-bk-btn sc-pl-pick" role="button" tabindex="0" data-k="${k}" aria-pressed="false" aria-label="${f.n}"><rect class="bg" x="${x}" y="${y}" width="214" height="138" rx="14" filter="url(#${ID}-sh)"/>`
        + badge(f.ic, x + 14, y + 14, 36, l[0]) + sans(x + 60, y + 38, f.n, 14, INK, "font-weight:700") + sans(x + 14, y + 72, f.d[0], 11.5, MUTED) + sans(x + 14, y + 89, f.d[1], 11.5, MUTED) + pill(x + 14, y + 102, l[1], 24, f.lev, l[0], 10.5) + `</g>`; });
    h += card(ID, 486, 66, 484, 440) + sans(728, 492, "Also in DeepSpeed: inference and compression. This deck covers training.", 11, MUTED, "text-anchor:middle");
    // one small picture per feature, drawn in the box x 506..950, y 190..394
    const band = (x, y, w, hh, t, s, v) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="12" fill="${t[0]}" stroke="${t[1]}" stroke-width="1.4"/>` + sans(x + w / 2, y + hh / 2 - 3, s, 12, t[2], "text-anchor:middle;font-weight:650") + sans(x + w / 2, y + hh / 2 + 17, v, 15, t[2], "text-anchor:middle;font-weight:700");
    const bits = (x, y, parts) => { let s = "", i = 0; parts.forEach(([n, t]) => { for (let j = 0; j < n; j++, i++) s += `<rect x="${f1(x + i * 12.4)}" y="${y}" width="10.6" height="26" rx="3" fill="${t[1]}" fill-opacity=".55" stroke="${t[2]}" stroke-opacity=".55" stroke-width="1"/>`; }); return s; };
    const PIC = [
      () => { const GB = [120, 31.4, 16.6, 1.9]; let s = sans(506, 206, "model states per GPU: 7.5B parameters on 64 GPUs", 11.5, MUTED);
        GB.forEach((g, k) => { const y = 222 + k * 40, w = Math.max(5, g * 2.4), t = g > 32 ? T.red : T.teal;
          s += sans(506, y + 17, `stage ${k}`, 12, INK, "font-weight:650") + `<rect x="576" y="${y}" width="${f1(w)}" height="24" rx="6" fill="${t[0]}" stroke="${t[1]}" stroke-width="1.3"/>` + sans(f1(584 + w), y + 17, `${g} GB`, 12, t[2], "font-weight:700"); });
        return s + `<path d="M652.800 216V378" stroke="#a8532f" stroke-width="1.4" stroke-dasharray="4 4"/>` + sans(660, 392, "a 32 GB GPU", 11, "#8a4424", "font-weight:650"); },
      () => band(506, 232, 112, 78, T.blue, "GPU memory", "0.5 TB") + arrow(622, 271, 644, 271, "#8796ab") + band(648, 232, 130, 78, T.amber, "CPU memory", "1.5 TB") + arrow(782, 271, 804, 271, "#8796ab") + band(808, 232, 142, 78, T.purple, "NVMe drives", "30 TB")
        + `<path d="M506 340H944" stroke="#c3cddb" stroke-width="1.4"/>` + arrow(930, 340, 950, 340, "#c3cddb", 1.4) + sans(728, 362, "larger and slower", 11.5, MUTED, "text-anchor:middle") + sans(728, 384, "the three tiers of one DGX-2 node with 16 V100 GPUs", 11.5, MUTED, "text-anchor:middle"),
      () => sans(506, 240, "fp32", 12.5, INK, "font-weight:700", "ddp-mono") + sans(506, 256, "4 bytes", 11, MUTED) + bits(554, 226, [[1, T.red], [8, T.amber], [23, T.blue]])
        + sans(506, 300, "bf16", 12.5, INK, "font-weight:700", "ddp-mono") + sans(506, 316, "2 bytes", 11, MUTED) + bits(554, 286, [[1, T.red], [8, T.amber], [7, T.blue]])
        + sans(554, 346, "sign, exponent and fraction bits: half the bytes", 11.5, MUTED) + sans(554, 366, "for weights and activations", 11.5, MUTED) + sans(554, 386, "fp16 needs a loss scaler; bf16 does not", 11.5, MUTED),
      () => { let s = ""; [0, 1, 2, 3].forEach(i => { const x = 506 + i * 116, t = [T.blue, T.teal, T.purple, T.amber][i];
          s += `<rect x="${x}" y="226" width="96" height="84" rx="12" fill="${t[0]}" stroke="${t[1]}" stroke-width="1.4"/>` + sans(x + 48, 250, `stage ${i}`, 12.5, t[2], "text-anchor:middle;font-weight:700") + sans(x + 48, 267, `GPU ${i}`, 11, t[2], "text-anchor:middle")
            + `<rect x="${x + 33}" y="277" width="30" height="24" rx="6" fill="#fff" stroke="${t[1]}" stroke-width="1.2"/>` + sans(x + 48, 293.500, `${4 - i}`, 11.500, t[2], "text-anchor:middle;font-weight:700") + (i < 3 ? arrow(x + 99, 268, x + 113, 268, "#8796ab") : ""); });
        return s + sans(728, 346, "the numbered boxes are micro-batches", 11.5, MUTED, "text-anchor:middle") + sans(728, 366, "with four in flight, every stage has work", 11.5, MUTED, "text-anchor:middle"); },
      () => { let s = sans(506, 216, "step by step: one kernel per operation, per tensor", 11.5, MUTED);
        for (let i = 0; i < 6; i++) s += `<rect x="${f1(506 + i * 75.600)}" y="226" width="66" height="34" rx="8" fill="${T.grey[0]}" stroke="${T.grey[1]}" stroke-width="1.3"/>` + tex("a" + (i + 1), 539 + i * 75.600, 248, 13, "#33455c", "middle")
          + (i < 5 ? `<path d="M${f1(573 + i * 75.600)} 243h7.600" stroke="#8796ab" stroke-width="1.4"/>` : "");
        return s + sans(506, 298, "fused: one kernel does the whole update", 11.5, MUTED) + `<rect x="506" y="308" width="444" height="34" rx="8" fill="${T.blue[0]}" stroke="${T.blue[1]}" stroke-width="1.4"/>` + tex("all", 728, 330, 14.500, T.blue[2], "middle")
          + sans(506, 378, "ds_report shows whether the compiled ops are ready", 11.5, MUTED); },
      () => { let s = `<rect x="506" y="236" width="176" height="70" rx="11" fill="#253850"/>` + mono(520, 264, "$ deepspeed \\", 11.5, "#e6edf7") + mono(520, 284, "  --hostfile=hosts", 11.5, "#f0c674");
        [0, 1].forEach(n => { const y = 206 + n * 72; s += arrow(686, 271, 726, y + 30, "#8796ab") + `<rect x="730" y="${y}" width="220" height="58" rx="11" fill="#fbfcfe" stroke="#d6deea" stroke-width="1.3"/>` + mono(744, y + 22, `node${n + 1} slots=4`, 11, INK, "font-weight:600")
          + [0, 1, 2, 3].map(g => `<rect x="${744 + g * 30}" y="${y + 32}" width="22" height="16" rx="4" fill="${[T.blue, T.teal, T.purple, T.amber][g][0]}" stroke="${[T.blue, T.teal, T.purple, T.amber][g][1]}" stroke-width="1.2"/>`).join("")
          + sans(936, y + 44, "4 processes", 10.5, MUTED, "text-anchor:end"); });
        return s + sans(728, 370, "one process per GPU on every host in the hostfile", 11.5, MUTED, "text-anchor:middle"); }];
    F.forEach((f, k) => { const l = LEV[f.lev];
      h += `<g class="sc-df-d" data-k="${k}" data-on="0">` + badge(f.ic, 506, 84, 40, l[0]) + sans(558, 111, f.n, 17, INK, "font-weight:700") + pill(950 - l[1] - 8, 92, l[1] + 8, 26, f.lev, l[0], 11)
        + sans(506, 150, f.what[0], 13, BODY) + sans(506, 170, f.what[1], 13, BODY) + PIC[k]() + sans(506, 418, KIND[f.kind], 11.5, MUTED, "font-weight:650")
        + `<rect x="506" y="428" width="444" height="36" rx="10" fill="#253850"/>` + mono(522, 451, f.how, 12.5, "#f0f4fa") + `</g>`; });
    h += `<g class="sc-df-d" data-k="-1" data-on="0">` + sans(506, 111, "Six features, one engine", 17, INK, "font-weight:700") + sans(506, 150, "Four are switched on in the config file, one in", 13, BODY) + sans(506, 170, "your code and one on the command line.", 13, BODY)
      + [["4", "config file", T.teal], ["1", "your code", T.purple], ["1", "command line", T.amber]].map((c, i) => `<rect x="${506 + i * 152}" y="226" width="140" height="96" rx="14" fill="${c[2][0]}" stroke="${c[2][1]}" stroke-width="1.4"/>`
        + sans(576 + i * 152, 274, c[0], 34, c[2][2], "text-anchor:middle;font-weight:700") + sans(576 + i * 152, 302, c[1], 12, c[2][2], "text-anchor:middle;font-weight:650")).join("")
      + sans(506, 360, "Pick a tile, or press Next to go through them.", 12, MUTED) + `</g>`;
    root.innerHTML = h + K.controls(ID, 518);
    const tiles = [...root.querySelectorAll(".sc-pl-pick")], det = [...root.querySelectorAll(".sc-df-d")];
    const api = K.player({ root, step: 2, dur: F.map(() => 900), rest: "Press Next to go through the six features", say: F.map(f => f.say),
      paint(a) { const sel = a.rest ? -1 : a.ph;
        tiles.forEach((t, k) => t.setAttribute("aria-pressed", k === sel)); det.forEach(d => { d.dataset.on = +d.dataset.k === sel ? 1 : 0; });
        return { code: sel >= 0 && F[sel].kind === "config" ? [4] : [] }; } });
    tiles.forEach((t, k) => K.press(t, () => api.jump(k)));
  })();

  /* SCALE:DS1c when to reach for it: four situations, then a model size to drag */
  (() => {
    const K = window.scKit, root = document.querySelector("#sc-dsintro .sc-dw"); if (!K || !root) return;
    const { sans, card, R, cl, ease, f1, INK, MUTED, TONE: T, arrow, pill } = K, ID = "sc-dw", svg = root.ownerSVGElement;
    const ROW = [["Model, gradients and optimizer fit on one GPU", "smallest jobs: every GPU keeps a full copy", "DDP", T.blue], ["They fit once sharded across the GPUs", "memory-bound jobs; FSDP is built into PyTorch", "FSDP or ZeRO-3", T.teal],
      ["They do not fit even when sharded", "very large models; the offload tiers are what DeepSpeed adds", "ZeRO-Offload or Infinity", T.purple], ["Hundreds of GPUs and very wide layers", "largest runs: split the layers, the stages and the replicas", "3D parallelism", T.amber]];
    const BAND = [[T.blue, 2], [T.teal, 2], [T.amber, 12]];
    const stack = (x, y, w, hh, fr) => { let s = `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="5" fill="#fff" stroke="#b9c5d6" stroke-width="1.3"/>`, b = y + hh - 2; const tot = (hh - 4) * fr;
      BAND.forEach(([t, n]) => { const bh = tot * n / 16; b -= bh; s += `<rect x="${x + 2}" y="${f1(b)}" width="${w - 4}" height="${f1(bh)}" fill="${t[1]}"/>`; });
      return s + (fr > 1 ? `<rect x="${x + 1}" y="${f1(b)}" width="${w - 2}" height="${f1(y - b)}" fill="none" stroke="#a8532f" stroke-width="1.4" stroke-dasharray="3 2.500"/>` : ""); };
    const box = (x, y, w, hh, s, t) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="5" fill="${t[0]}" stroke="${t[1]}" stroke-width="1.2"/>` + sans(x + w / 2, y + hh / 2 + 3.500, s, 9.5, t[2], "text-anchor:middle;font-weight:700");
    const PIC = [y => [0, 1, 2].map(i => stack(74 + i * 44, y + 10, 34, 44, .7)).join(""),
      y => stack(74, y + 18, 34, 36, 1.3) + arrow(116, y + 34, 132, y + 34, "#8796ab", 1.6) + [0, 1, 2, 3].map(i => stack(140 + i * 27, y + 10, 21, 44, .34)).join(""),
      y => [0, 1, 2, 3].map(i => stack(74 + i * 25, y + 10, 20, 44, 1)).join("") + arrow(176, y + 32, 190, y + 32, "#8796ab", 1.6) + box(196, y + 8, 46, 21, "CPU", T.amber) + box(196, y + 35, 46, 21, "NVMe", T.purple),
      y => { let s = ""; for (let c = 0; c < 13; c++) for (let r = 0; r < 4; r++) { const t = [T.blue, T.teal, T.purple, T.amber][c % 4]; s += `<rect x="${74 + c * 13}" y="${y + 9 + r * 12}" width="10" height="9" rx="2" fill="${t[0]}" stroke="${t[1]}" stroke-width="1"/>`; } return s; }];
    let h = K.defs(ID) + card(ID, 30, 66, 940, 300);
    ROW.forEach((r, k) => { const y = 76 + k * 72, t = r[3];
      h += `<g class="sc-bk-btn sc-dw-row" role="button" tabindex="0" data-k="${k}" data-on="0" data-hit="0" style="--f:${t[0]};--s:${t[2]}" aria-label="${r[0]}: ${r[2]}. Play this move again."><rect class="bg" x="46" y="${y}" width="908" height="64" rx="12"/>
        <rect x="46" y="${y + 10}" width="4" height="44" rx="2" fill="${t[2]}"/>` + R(k, .08, PIC[k](y), ' data-d=".3"')
        + `<g class="tt">${sans(270, y + 28, r[0], 14, INK, "font-weight:650")}${sans(270, y + 47, r[1], 11.5, MUTED)}</g>`
        + R(k, .5, `<path d="M676 ${y + 32}H712" stroke="${t[1]}" stroke-width="1.6" stroke-dasharray="4 4"/>` + arrow(712, y + 32, 724, y + 32, t[2], 1.6) + pill(732, y + 15, 206, 34, r[2], t, 12.5)) + `</g>`; });
    // a model size to drag: 16 bytes of model states per parameter against what the GPUs hold
    const LO = 8, HI = 12, X0 = 62, X1 = 636, X = lp => X0 + (lp - LO) / (HI - LO) * (X1 - X0), TY = 436;
    h += card(ID, 30, 378, 940, 128) + sans(46, 403, "Try a size", 12.5, INK, "font-weight:700");
    h += R(4, .02, `<text class="ddp-small val" x="130" y="403" style="font-size:12px;fill:#33455c"></text>
      <rect class="rg0" x="${X0}" y="${TY - 4}" height="8" rx="4" fill="${T.blue[1]}"/><rect class="rg1" y="${TY - 4}" height="8" fill="${T.teal[1]}"/><rect class="rg2" y="${TY - 4}" height="8" rx="4" fill="${T.purple[1]}"/>`
      + ["100M", "1B", "10B", "100B", "1T"].map((s, i) => `<path d="M${X(8 + i)} ${TY + 9}v6" stroke="#9aa8bb" stroke-width="1.3"/>` + sans(X(8 + i), TY + 30, s, 11, MUTED, "text-anchor:middle")).join("")
      + sans(X0, 492, "model states only, 16 bytes per parameter; activations need room on the GPU as well", 11, MUTED)
      + `<g class="sc-bk-btn sc-dw-knob" role="slider" tabindex="0" aria-label="Model size in parameters" aria-valuemin="8" aria-valuemax="12"><circle cx="0" cy="${TY}" r="18" fill="transparent" stroke="none" style="filter:none;stroke:none;fill:transparent"/><circle class="k" cx="0" cy="${TY}" r="9"/></g>`
      + sans(668, 408, "each GPU", 11.5, MUTED, "font-weight:650") + sans(668, 440, "GPUs", 11.5, MUTED, "font-weight:650")
      + [[32, "32 GB"], [80, "80 GB"]].map((o, i) => `<g class="sc-bk-btn sc-bk-seg" role="button" tabindex="0" data-m="${o[0]}" aria-pressed="false"><rect x="${744 + i * 72}" y="391" width="66" height="26" rx="8"/><text class="ddp-small" x="${777 + i * 72}" y="408.500" text-anchor="middle" style="font-size:12px">${o[1]}</text></g>`).join("")
      + [8, 64].map((o, i) => `<g class="sc-bk-btn sc-bk-seg" role="button" tabindex="0" data-n="${o}" aria-pressed="false"><rect x="${744 + i * 72}" y="423" width="66" height="26" rx="8"/><text class="ddp-small" x="${777 + i * 72}" y="440.500" text-anchor="middle" style="font-size:12px">${o}</text></g>`).join("")
      + K.chip("res", 668, 460, 286, 30));
    root.innerHTML = h + K.controls(ID, 518);
    const rows = [...root.querySelectorAll(".sc-dw-row")], knob = root.querySelector(".sc-dw-knob"), val = root.querySelector(".val"), res = root.querySelector(".res"), rg = [0, 1, 2].map(i => root.querySelector(".rg" + i));
    const segM = [...root.querySelectorAll("[data-m].sc-bk-seg")], segN = [...root.querySelectorAll("[data-n]")];
    const me = { lp: Math.log10(7.5e9), M: 32, N: 64, touched: false }, TARGET = Math.log10(7.5e9);
    const num = v => v >= 100 ? Math.round(v).toString() : v >= 1 ? f1(v).replace(/\.0$/, "") : (+v.toFixed(2)).toString();
    const big = P => P >= 1e12 ? num(P / 1e12) + "T" : P >= 1e9 ? num(P / 1e9) + "B" : num(P / 1e6) + "M", gb = b => b >= 1e12 ? num(b / 1e12) + " TB" : num(b / 1e9) + " GB";
    const api = K.player({ root, step: 3, dur: [1700, 1900, 1900, 1900, 2400], rest: "Press Next to go through four situations", onReset() { me.lp = TARGET; me.M = 32; me.N = 64; me.touched = false; }, onNav() { me.touched = false; },
      say: ["Everything fits on one GPU: plain DDP is simpler", "It fits only when sharded: FSDP and ZeRO-3 do the same job", "It does not fit even sharded: offload to CPU memory or NVMe", "Hundreds of GPUs: split in three directions at once", "Drag the model along the line to see where it lands"],
      paint(a) { const q = a.p(4), lp = me.touched ? me.lp : 9 + ease(q) * (TARGET - 9), P = Math.pow(10, lp), bytes = 16 * P, cap = me.M * 1e9;
        const l1 = cl((Math.log10(cap / 16) - LO) / (HI - LO)) * (HI - LO) + LO, l2 = cl((Math.log10(me.N * cap / 16) - LO) / (HI - LO)) * (HI - LO) + LO, hit = bytes <= cap ? 0 : bytes / me.N <= cap ? 1 : 2;
        rows.forEach((r, k) => { r.dataset.on = a.p(k) > .05 ? 1 : 0; r.dataset.hit = q > 0 && k === hit ? 1 : 0; });
        rg[0].setAttribute("width", f1(X(l1) - X0)); rg[1].setAttribute("x", f1(X(l1))); rg[1].setAttribute("width", f1(X(l2) - X(l1))); rg[2].setAttribute("x", f1(X(l2))); rg[2].setAttribute("width", f1(X1 - X(l2)));
        knob.setAttribute("transform", `translate(${f1(X(lp))} 0)`); knob.setAttribute("aria-valuenow", lp.toFixed(2)); knob.setAttribute("aria-valuetext", big(P) + " parameters");
        val.textContent = `${big(P)} parameters × 16 bytes = ${gb(bytes)} of model states, ${gb(bytes / me.N)} each over ${me.N} GPUs`;
        K.setChip(res, ["one GPU holds it all: DDP", `fits once sharded over ${me.N} GPUs: ZeRO-3`, "too big even sharded: offload"][hit], ["", "good", "warn"][hit]);
        segM.forEach(s => s.setAttribute("aria-pressed", +s.dataset.m === me.M)); segN.forEach(s => s.setAttribute("aria-pressed", +s.dataset.n === me.N)); } });
    rows.forEach((r, k) => K.press(r, () => api.replay(k)));
    const hold = () => { if (api.p(4) < 1) { me.touched = true; api.jump(4); } else { me.touched = true; api.paint(); } };
    segM.forEach(s => K.press(s, () => { me.M = +s.dataset.m; if (!me.touched) me.lp = TARGET; hold(); })); segN.forEach(s => K.press(s, () => { me.N = +s.dataset.n; if (!me.touched) me.lp = TARGET; hold(); }));
    const at = e => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(root.getScreenCTM().inverse()); me.lp = LO + cl((q.x - X0) / (X1 - X0)) * (HI - LO); hold(); };
    let drag = false;
    knob.addEventListener("pointerdown", e => { e.stopPropagation(); drag = true; knob.setPointerCapture(e.pointerId); at(e); });
    knob.addEventListener("pointermove", e => { if (drag) at(e); }); ["pointerup", "pointercancel"].forEach(n => knob.addEventListener(n, () => { drag = false; }));
    knob.addEventListener("click", e => e.stopPropagation());
    knob.addEventListener("keydown", e => { const d = { ArrowRight: .05, ArrowUp: .05, ArrowLeft: -.05, ArrowDown: -.05 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); me.lp = Math.max(LO, Math.min(HI, (me.touched ? me.lp : TARGET) + d)); hold(); }, true);
  })();
}
