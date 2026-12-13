export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:DS2a one config file: 16 x 4 x 8 = 512, the start-up check with values to try, and the other three keys */
  (() => {
    const K = window.scKit, root = document.querySelector("#sc-dscode .sc-dc"); if (!K || !root) return;
    const { sans, mono, card, R, f1, INK, MUTED, TONE: T, badge, gpu, tex, texRow } = K, ID = "sc-dc", GT = [T.blue, T.teal, T.purple, T.amber], NG = 8, FILE = 512;
    const me = { mb: 16, acc: 4 }, EQX = [656, 700, 738, 776, 812, 850, 908];
    let h = K.defs(ID) + card(ID, 30, 66, 940, 250);
    for (let c = 0; c < NG; c++) h += gpu(52 + c * 70, 82, 60, 36, GT[c % 4], `GPU ${c}`) + `<g class="col" data-c="${c}"></g>`;
    h += sans(640, 104, "samples per update", 12.5, INK, "font-weight:700") + `<g class="eq"></g>`
      + R(0, .3, sans(EQX[0], 216, "micro-batch", 11, MUTED, "text-anchor:middle")) + R(1, .3, sans(EQX[2], 216, "accumulation", 11, MUTED, "text-anchor:middle"))
      + R(2, .3, sans(EQX[4], 216, "GPUs", 11, MUTED, "text-anchor:middle") + sans(EQX[6], 216, "per update", 11, MUTED, "text-anchor:middle"))
      + R(2, .6, `<rect x="640" y="246" width="314" height="40" rx="11" fill="#f8fafd" stroke="#d6deea" stroke-width="1.2"/>` + mono(656, 271, '"train_batch_size": 512', 12, INK, "font-weight:600") + sans(940, 271, "in the file", 11, MUTED, "text-anchor:end"));
    // the start-up check
    h += card(ID, 30, 328, 560, 178) + sans(46, 352, "Start-up check", 12.5, INK, "font-weight:700");
    const seg = (attr, v, x, y) => `<g class="sc-bk-btn sc-bk-seg" role="button" tabindex="0" data-${attr}="${v}" aria-pressed="false"><rect x="${x}" y="${y}" width="52" height="26" rx="8"/><text class="ddp-small" x="${x + 26}" y="${y + 17.500}" text-anchor="middle" style="font-size:12px">${v}</text></g>`;
    h += R(3, .05, sans(46, 386, "micro-batch", 11.5, MUTED, "font-weight:650") + [8, 16, 32].map((v, i) => seg("mb", v, 150 + i * 58, 368)).join("")
      + sans(46, 422, "accumulation", 11.5, MUTED, "font-weight:650") + [2, 4, 8].map((v, i) => seg("acc", v, 150 + i * 58, 404)).join("")
      + sans(46, 458, "GPUs", 11.5, MUTED, "font-weight:650") + sans(150, 458, "8, from the launcher", 11.5, "#33455c")
      + `<g class="sc-dc-ver" data-ok="1"><rect x="334" y="362" width="244" height="78" rx="13"/><g class="l1"></g><text class="ddp-small l2" x="456" y="424" text-anchor="middle" style="font-size:12px;font-weight:650"></text></g>`
      + sans(336, 462, "Give two of the three and DeepSpeed", 11.5, MUTED) + sans(336, 479, "works out the third.", 11.5, MUTED));
    // the other keys
    h += card(ID, 606, 328, 364, 178);
    [["flat", "bf16", "mixed precision without a loss scaler", T.blue], ["layers", "ZeRO stage 2", "optimizer states and gradients sharded", T.teal], ["up", "AdamW", "built by DeepSpeed from the config", T.amber]].forEach((r, k) => { const y = 342 + k * 52;
      h += `<g class="sc-dc-key" data-k="${k}" data-on="0"><rect x="620" y="${y}" width="336" height="44" rx="11" fill="${r[3][0]}" stroke="${r[3][1]}" stroke-width="1.3"/>` + badge(r[0], 630, y + 8, 28, [ "#fff", r[3][1], r[3][2] ])
        + sans(668, y + 19, r[1], 12.5, r[3][2], "font-weight:700") + sans(668, y + 35, r[2], 11, r[3][2]) + `</g>`; });
    root.innerHTML = h + K.controls(ID, 518);
    const cols = [...root.querySelectorAll(".col")], gps = [...root.querySelectorAll(".gp")], eq = root.querySelector(".eq"), ver = root.querySelector(".sc-dc-ver"), keys = [...root.querySelectorAll(".sc-dc-key")];
    const segs = [...root.querySelectorAll(".sc-bk-seg")], slide = root.closest(".slide"), lines = [...slide.querySelectorAll('.dino-code [data-dino-step="1"] .wsi-code-line')];
    const codeVal = (i, v) => { const s = lines[i] && lines[i].querySelectorAll(".wsi-code-value")[1]; if (s && s.textContent !== String(v)) s.textContent = v; };
    let drawn = "";
    const draw = () => { const key = me.mb + "/" + me.acc; if (key === drawn) return; drawn = key;
      const n = me.acc, bh = Math.min(36, (176 - (n - 1) * 4) / n);
      cols.forEach((g, c) => { let s = ""; const t = GT[c % 4];
        for (let b = 0; b < n; b++) { const y = 128 + b * (bh + 4); s += `<g class="blk" data-b="${b}" style="opacity:0"><rect x="${52 + c * 70}" y="${f1(y)}" width="60" height="${f1(bh)}" rx="6" fill="${t[0]}" stroke="${t[1]}" stroke-width="1.2"/>${mono(82 + c * 70, f1(y + bh / 2 + 4), me.mb, bh < 22 ? 10.5 : 11.5, t[2], "text-anchor:middle;font-weight:600")}</g>`; }
        g.innerHTML = s; });
      const tot = me.mb * me.acc * NG;
      eq.innerHTML = `<g class="e0">${tex("n" + me.mb, EQX[0], 190, 30, INK, "middle")}</g><g class="e1">${tex("times", EQX[1], 190, 24, MUTED, "middle")}${tex("n" + me.acc, EQX[2], 190, 30, INK, "middle")}</g>`
        + `<g class="e2">${tex("times", EQX[3], 190, 24, MUTED, "middle")}${tex("n8", EQX[4], 190, 30, INK, "middle")}${tex("eq", EQX[5], 190, 24, MUTED, "middle")}${tex("n" + tot, EQX[6], 190, 30, tot === FILE ? "#1d6360" : "#a8532f", "middle")}</g>`;
      const ok = tot === FILE; ver.dataset.ok = ok ? 1 : 0;
      ver.querySelector(".l1").innerHTML = texRow(ok ? ["n512", "eq", "n" + me.mb, "times", "n" + me.acc, "times", "n8"] : ["n512", "neq", "n" + me.mb, "times", "n" + me.acc, "times", "n8"], 456, 398, 19, ok ? "#1d6360" : "#8a4424");
      ver.querySelector(".l2").textContent = ok ? "they agree: the run starts" : `the product is ${tot}: DeepSpeed stops`; };
    const api = K.player({ root, step: 1, dur: [1700, 2100, 2400, 2000, 1900], rest: "Press Next to build one update from its micro-batches", onReset() { me.mb = 16; me.acc = 4; }, onLeave() { me.mb = 16; me.acc = 4; },
      code: [[2], [3], [1], [1, 2, 3], [4, 5, 6]],
      say: ph => [`Each GPU takes ${me.mb} samples at a time`, `Gradients add up over ${me.acc} micro-batches before an update`, `Eight GPUs do this side by side: ${me.mb * me.acc * NG} samples per update`, "DeepSpeed checks the three numbers when it starts: try other values", "The other keys pick precision, ZeRO stage and optimizer"][ph],
      paint(a) { draw(); const q0 = a.p(0), q1 = a.p(1), q2 = a.p(2), n = me.acc;
        cols.forEach((g, c) => { const on = c === 0 ? q0 > .05 : q2 > .08 + (c - 1) * .1; gps[c].style.opacity = on ? 1 : .3;
          [...g.children].forEach((e, b) => { e.style.opacity = c === 0 ? (b === 0 ? +(q0 > .3) : +(q1 > .12 + (b - 1) / Math.max(1, n - 1) * .62)) : +on; }); });
        eq.querySelector(".e0").style.opacity = +(q0 > .3); eq.querySelector(".e1").style.opacity = +(q1 > .3); eq.querySelector(".e2").style.opacity = +(q2 > .3);
        keys.forEach((e, k) => { e.dataset.on = a.p(4) > .1 + k * .25 ? 1 : 0; });
        segs.forEach(s => s.setAttribute("aria-pressed", s.dataset.mb ? +s.dataset.mb === me.mb : +s.dataset.acc === me.acc));
        codeVal(2, me.mb); codeVal(3, me.acc); } });
    segs.forEach(s => K.press(s, () => { if (s.dataset.mb) me.mb = +s.dataset.mb; else me.acc = +s.dataset.acc; if (api.p(3) < 1) api.jump(3); else api.paint(); }));
  })();

  /* SCALE:DS2b the engine loop: what initialize returns, then four calls that make one update */
  (() => {
    const K = window.scKit, root = document.querySelector("#sc-dscode .sc-dl"); if (!K || !root) return;
    const { sans, mono, card, R, cl, INK, MUTED, TONE: T, arrow, pill } = K, ID = "sc-dl";
    const RET = [["engine", "model + ZeRO-2 + bf16", 1, T.purple], ["optimizer", "AdamW, from the config", 0, T.amber], ["loader", "built from training_data", 1, T.teal], ["LR scheduler", "none set in this config", 0, T.grey]];
    const OPS = [["engine(x)", "bf16 forward"], ["backward(loss)", "reduce-scatter"], ["step()", ""]];
    let h = K.defs(ID) + card(ID, 30, 66, 940, 92) + mono(46, 106, "engine, _, loader, _ =", 11.5, INK, "font-weight:600") + mono(46, 126, "    deepspeed.initialize(…)", 11.5, INK, "font-weight:600");
    RET.forEach((r, i) => { const x = 262 + i * 174;
      h += R(0, .1 + i * .2, `<rect x="${x}" y="80" width="164" height="64" rx="12" fill="${r[3][0]}" stroke="${r[3][1]}" stroke-width="1.3"${r[2] ? "" : ' stroke-dasharray="4 4"'}/>` + sans(x + 12, 101, r[0], 12.5, r[3][2], "font-weight:700") + sans(x + 12, 118, r[1], 10.5, r[3][2]) + sans(x + 12, 135, r[2] ? "kept" : "ignored with _", 10.5, r[3][2], "font-weight:700")); });
    h += card(ID, 30, 170, 940, 196) + sans(46, 193, "One update is four calls, on each of the 8 ranks", 12.5, INK, "font-weight:700");
    for (let c = 0; c < 4; c++) { const x = 46 + c * 228;
      h += `<g class="sc-dl-col" data-c="${c}" data-seen="0" data-now="0"><rect x="${x}" y="204" width="212" height="148" rx="12"/>` + sans(x + 12, 224, `micro-batch ${c + 1}`, 12, INK, "font-weight:650") + sans(x + 200, 224, "16 samples", 11, MUTED, "text-anchor:end")
        + OPS.map((o, k) => `<g class="sc-dl-op" data-k="${k}" data-on="0"><rect x="${x + 10}" y="${234 + k * 37}" width="192" height="31" rx="8"/>${mono(x + 19, 254 + k * 37, o[0], 10.5, INK, "font-weight:600")}<text class="ddp-small r" x="${x + 194}" y="${254 + k * 37}" text-anchor="end" style="font-size:10.5px;font-weight:650">${k < 2 ? o[1] : c < 3 ? `counts ${c + 1} of 4` : "updates"}</text></g>`).join("") + `</g>`; }
    // one rank
    h += card(ID, 30, 378, 940, 128) + sans(46, 401, "On one rank", 12.5, INK, "font-weight:700") + sans(46, 424, "gradient slice kept here", 11.5, MUTED)
      + [0, 1, 2, 3].map(i => `<rect class="sc-dl-seg" data-i="${i}" data-on="0" x="${46 + i * 70}" y="434" width="64" height="28" rx="7"/>`).join("") + `<text class="ddp-small gsum" x="46" y="484" style="font-size:11.5px;fill:#33455c"></text>`
      + arrow(336, 448, 362, 448, "#8796ab")
      + `<g class="sc-dl-tile opt" data-on="0"><rect x="370" y="394" width="262" height="98" rx="13"/>${sans(386, 420, "AdamW on this rank's slice", 12.5, INK, "font-weight:700")}${sans(386, 440, "fp32 weights, momentum and variance", 11, MUTED)}</g>` + K.chip("ost", 386, 452, 230, 28)
      + arrow(638, 448, 664, 448, "#8796ab")
      + `<g class="sc-dl-tile wts" data-on="0"><rect x="672" y="394" width="282" height="98" rx="13"/>${sans(688, 420, "bf16 weights, a full copy per rank", 12.5, INK, "font-weight:700")}${sans(688, 440, "all-gather hands every rank the new slices", 11, MUTED)}</g>` + K.chip("wst", 688, 452, 250, 28);
    root.innerHTML = h + K.controls(ID, 518);
    const colsE = [...root.querySelectorAll(".sc-dl-col")], segE = [...root.querySelectorAll(".sc-dl-seg")], gsum = root.querySelector(".gsum"), opt = root.querySelector(".opt"), wts = root.querySelector(".wts"), ost = root.querySelector(".ost"), wst = root.querySelector(".wst");
    K.player({ root, step: 2, dur: [2000, 2600, 3400, 3000, 2200], rest: "Press Next to see what initialize hands back",
      say: ["initialize returns the engine, the optimizer, a loader and the LR scheduler", "Call 1: forward, backward, and step only counts", "Calls 2 and 3: the gradients keep adding up", "Call 4: the optimizer updates its slice and the gradients are cleared", "All-gather gives every rank the new weights; the next update begins"],
      paint(a) { const cp = [a.p(1), cl(a.p(2) * 2), cl(a.p(2) * 2 - 1), a.p(3)], q4 = a.p(4); let now = -1, op = -1;
        colsE.forEach((g, c) => { const v = cp[c], k = v <= 0 ? -1 : v >= 1 ? 3 : Math.floor(v * 3); g.dataset.seen = v > 0 ? 1 : 0; g.dataset.now = k >= 0 && k < 3 ? 1 : 0; if (k >= 0 && k < 3) { now = c; op = k; }
          [...g.querySelectorAll(".sc-dl-op")].forEach((e, j) => { e.dataset.on = k === 3 || j < k ? 2 : j === k ? 1 : 0; }); });
        const upd = cp[3] > .72, done = cp[3] >= .93; let n = 0; segE.forEach((e, i) => { const on = cp[i] > .6 && !done; e.dataset.on = on ? 1 : 0; n += on; });
        gsum.textContent = done ? "cleared for the next update" : n ? `sum of ${n} micro-batch${n > 1 ? "es" : ""}: ${n * 16} samples` : "empty";
        opt.dataset.on = upd && !done ? 1 : 0; K.setChip(ost, done ? "updated its slice" : upd ? "updating" : "waits for call 4", done ? "good" : upd ? "warn" : "");
        wts.dataset.on = q4 > .15 && q4 < 1 ? 2 : 0; K.setChip(wst, q4 > .6 ? "after update 1" : done ? "stale until the all-gather" : "before update 1", q4 > .6 ? "good" : done ? "warn" : "");
        return { code: a.ph === 0 ? [1, 2, 3] : a.ph === 4 ? [4] : now >= 0 ? [5 + op] : [7] }; } });
  })();
}
