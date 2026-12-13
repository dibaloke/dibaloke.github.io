export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:HYDRA step 1: pick an option in each config group and watch the composed config; step 2: choose the values of a sweep */
  (() => {
    const slide = document.getElementById("sc-hydra");
    if (!slide) return;
    const IC = {"file": "<path d=\"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z\"/><path d=\"M14 2v6h6\"/><path d=\"M8 13h8M8 17h5\"/>", "folder": "<path d=\"M3 6a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/>", "layers": "<path d=\"M12 2 2 7l10 5 10-5-10-5z\"/><path d=\"m2 17 10 5 10-5\"/><path d=\"m2 12 10 5 10-5\"/>", "box": "<path d=\"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z\"/><path d=\"m3.3 7 8.7 5 8.7-5\"/><path d=\"M12 22V12\"/>", "check": "<path d=\"M20 6 9 17l-5-5\"/>", "grid": "<rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/>", "play": "<path d=\"m6 3 14 9-14 9V3z\"/>", "cpu": "<rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/><rect x=\"9\" y=\"9\" width=\"6\" height=\"6\" rx=\"1\"/><path d=\"M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2\"/>", "search": "<circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/>"}, INK = "#253850", MUTED = "#718198", SH = "url(#dv-hydra-shadow)";
    const TONE = { purple: ["#f3eef9", "#c2b2d5", "#6a4a96"], teal: ["#ecf7f5", "#a9d3cf", "#287a78"], blue: ["#edf3fc", "#9fb6d6", "#426da9"], amber: ["#fbf3e9", "#dcc1a1", "#8f6126"], grey: ["#f8fafd", "#d6deea", "#253850"] };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const card = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="${SH}"/>`;
    const ico = (name, x, y, size, color, cls = "") => `<g ${cls ? `class="${cls}" ` : ""}transform="translate(${x} ${y}) scale(${size / 24})" fill="none" stroke="${color}" stroke-width="${48 / size}" stroke-linecap="round" stroke-linejoin="round">${IC[name]}</g>`;
    const badge = (name, cx, cy, tone, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${TONE[tone][0]}" stroke="${TONE[tone][1]}" stroke-width="1.3"/>` + ico(name, cx - r * .525, cy - r * .525, r * 1.05, TONE[tone][2]);
    const mono = (x, y, s, size, fill, extra = "") => `<text class="ddp-mono" x="${x}" y="${y}" style="font-size:${size}px;fill:${fill};white-space:pre;${extra}">${s}</text>`;
    const sans = (x, y, s, size, fill, extra = "", cls = "ddp-small") => `<text class="${cls}" x="${x}" y="${y}" style="font-size:${size}px;fill:${fill};${extra}">${s}</text>`;
    const pill = (xr, y, s, tone) => { const w = s.length * 7.1 + 26; return `<rect x="${xr - w}" y="${y}" width="${w}" height="28" rx="14" fill="${TONE[tone][0]}" stroke="${TONE[tone][1]}" stroke-width="1.4"/>` + sans(xr - w / 2, y + 18.500, s, 12.500, TONE[tone][2], "text-anchor:middle;font-weight:600", "ddp-tag"); };
    const press = (g, fn) => { g.addEventListener("click", e => { e.stopPropagation(); fn(); });
      g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); fn(); } }); };
    const pulse = el => { if (el && el.animate && !still.matches) el.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 420, easing: "ease-out" }); };
    const opt = (x, y, w, tone, label, attrs) => `<g class="sc-bk-btn sc-hy-opt" role="button" tabindex="0" ${attrs} style="--f:${TONE[tone][0]};--s:${TONE[tone][1]};--k:${TONE[tone][2]}"><rect x="${x}" y="${y}" width="${w}" height="32" rx="10"/>${ico("check", x + 9, y + 8.500, 15, TONE[tone][2], "ck")}<text class="ddp-mono" x="${x + 30}" y="${y + 20.500}" style="font-size:12.5px">${label}</text></g>`;
    const again = slide.querySelector(".ddp-replay");

    /* ---------- step 1: compose */
    const A = slide.querySelector(".sc-hy-compose");
    if (A) {
      const GROUPS = [
        { key: "model", tone: "purple", def: "vit_l", y: 276, by: 134, bh: 104, opts: { vit_l: [["name", "vit_l"], ["patch", "16"], ["dim", "1024"], ["depth", "24"]], vit_h: [["name", "vit_h"], ["patch", "14"], ["dim", "1280"], ["depth", "32"]] } },
        { key: "data", tone: "teal", def: "tcga", y: 366, by: 248, bh: 104, opts: { tcga: [["root", "/data/tcga"], ["magnification", "20"], ["tile", "256"]], camelyon: [["root", "/data/camelyon16"], ["magnification", "40"], ["tile", "224"]] } }];
      const st = { model: "vit_l", data: "tcga" };
      const yaml = [[["defaults:", INK]], [["  - model: ", "#6a4a96"], ["vit_l", "#6a4a96"]], [["  - data: ", "#287a78"], ["tcga", "#287a78"]], [["  - _self_", "#426da9"]], [["optim: ", "#426da9"], ["{lr: 1.0e-4, weight_decay: 0.05}", "#5e7290"]]];
      let html = card(30, 78, 340, 378) + badge("folder", 62, 108, "amber", 15) + mono(88, 113.500, "conf/", 15.500, INK, "font-weight:650") + pill(354, 94, "click an option", "blue")
        + `<rect x="46" y="134" width="308" height="132" rx="11" fill="#f8fafd" stroke="#e1e7ef" stroke-width="1.2"/>` + ico("file", 58, 144, 18, "#426da9") + mono(84, 158.500, "config.yaml", 13.500, INK, "font-weight:650")
        + `<rect x="270" y="143" width="72" height="22" rx="11" fill="#fff" stroke="#d6deea"/>` + sans(306, 158.500, "primary", 11.500, MUTED, "text-anchor:middle")
        + yaml.map((row, i) => `<text class="ddp-mono" x="62" y="${186 + i * 17.500}" style="font-size:12px;white-space:pre">${row.map(r => `<tspan fill="${r[1]}">${r[0]}</tspan>`).join("")}</text>`).join("");
      GROUPS.forEach(g => { const t = TONE[g.tone], names = Object.keys(g.opts);
        html += `<rect x="46" y="${g.y}" width="308" height="82" rx="11" fill="#fff" stroke="${t[1]}" stroke-width="1.2"/><rect x="46" y="${g.y + 10}" width="4" height="62" rx="2" fill="${t[2]}"/>`
          + ico("folder", 60, g.y + 10, 18, t[2]) + mono(86, g.y + 24.500, g.key + "/", 13.500, t[2], "font-weight:650") + sans(342, g.y + 24, "default: " + g.def, 11.500, MUTED, "text-anchor:end")
          + names.map((nm, i) => opt(58 + i * 146, g.y + 38, 138, g.tone, nm + ".yaml", `data-g="${g.key}" data-o="${nm}" aria-label="${g.key}: ${nm}"`)).join(""); });
      html += [200, 317, 407].map((y, i) => `<path d="M372 ${y} C398 ${y} 386 267 400 267" fill="none" stroke="${["#426da9", "#6a4a96", "#287a78"][i]}" stroke-width="2" stroke-dasharray="4 5" stroke-linecap="round" opacity=".6"/>`).join("")
        + `<path d="M442 267 H464" fill="none" stroke="#5e7290" stroke-width="2" stroke-linecap="round"/><path d="M459 262 l6 5 l-6 5" fill="none" stroke="#5e7290" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`
        + `<circle cx="420" cy="267" r="21" fill="#fff" stroke="#c9d4e3" stroke-width="1.4" filter="${SH}"/>` + ico("layers", 409.500, 256.500, 21, "#287a78")
        + `<rect x="385" y="296" width="70" height="22" rx="11" fill="#fff" stroke="#d6deea"/>` + sans(420, 311, "compose", 11.500, INK, "text-anchor:middle")
        + card(470, 78, 500, 378) + badge("box", 502, 108, "teal", 15) + sans(528, 114, "cfg: the composed config", 17, INK, "", "ddp-label") + pill(954, 94, "one DictConfig", "teal")
        + `<g class="dyn"></g><rect x="30" y="470" width="940" height="58" rx="14" fill="#18222a" stroke="#303d46" stroke-width="1.2" filter="${SH}"/><g class="cmd"></g>`;
      A.innerHTML = html;
      const dyn = A.querySelector(".dyn"), cmd = A.querySelector(".cmd"), opts = [...A.querySelectorAll(".sc-hy-opt")];
      const block = (key, tone, y, h, src, kv) => { const t = TONE[tone], w = src.length * 6.650 + 20;
        return `<g data-b="${key}"><rect x="486" y="${y}" width="468" height="${h}" rx="12" fill="${t[0]}" stroke="${t[1]}" stroke-width="1.2"/><rect x="486" y="${y + 10}" width="4" height="${h - 20}" rx="2" fill="${t[2]}"/>`
          + mono(504, y + 27, key, 14.500, t[2], "font-weight:650") + `<rect x="${942 - w}" y="${y + 11}" width="${w}" height="23" rx="11.500" fill="#fff" stroke="${t[1]}"/>` + mono(942 - w / 2, y + 26.500, src, 11, t[2], "text-anchor:middle")
          + kv.map((p, i) => `<text class="ddp-mono" x="${504 + (i % 2) * 226}" y="${y + 57 + Math.floor(i / 2) * 25}" style="font-size:13px;white-space:pre"><tspan fill="#5e7290">${p[0]}: </tspan><tspan fill="${INK}" font-weight="650">${p[1]}</tspan></text>`).join("") + "</g>"; };
      function paint(changed) {
        opts.forEach(o => o.setAttribute("aria-pressed", String(st[o.dataset.g] === o.dataset.o)));
        dyn.innerHTML = GROUPS.map(g => block(g.key, g.tone, g.by, g.bh, `from ${g.key}/${st[g.key]}.yaml`, g.opts[st[g.key]])).join("")
          + block("optim", "blue", 362, 78, "from config.yaml (_self_)", [["lr", "0.0001"], ["weight_decay", "0.05"]]);
        const over = GROUPS.filter(g => st[g.key] !== g.def).map(g => `${g.key}=${st[g.key]}`);
        cmd.innerHTML = `<text class="ddp-mono" x="54" y="505" style="font-size:15px;white-space:pre"><tspan fill="#7f9199">$ </tspan><tspan fill="#e3eaee">python train.py</tspan><tspan fill="#e8c58d"> ${over.join(" ")}</tspan></text>`
          + sans(946, 504.500, over.length ? `${over.length} group${over.length > 1 ? "s" : ""} swapped from the command line` : "nothing typed: the defaults list decides", 12.500, "#9fb0b8", "text-anchor:end");
        if (changed) { pulse(dyn.querySelector(`[data-b="${changed}"]`)); pulse(cmd); }
      }
      opts.forEach(o => press(o, () => { if (st[o.dataset.g] === o.dataset.o) return; st[o.dataset.g] = o.dataset.o; paint(o.dataset.g); }));
      if (again) again.addEventListener("click", () => { if (!A.closest(".ddp-stage").hasAttribute("hidden")) { GROUPS.forEach(g => st[g.key] = g.def); paint(); } });
      paint();
    }

    /* ---------- step 2: overrides and sweeps */
    const B = slide.querySelector(".sc-hy-sweep");
    if (B) {
      const KEYS = [{ key: "optim.lr", tone: "blue", x: 54, vals: ["1e-4", "3e-4", "1e-3"], note: "one value in the config" }, { key: "model", tone: "purple", x: 520, vals: ["vit_l", "vit_h"], note: "a whole config group" }];
      const st = { "optim.lr": ["1e-4", "3e-4"], model: ["vit_l", "vit_h"] }, first = JSON.stringify(st);
      const who = [["play", "blue", "Basic launcher", "one job after another, on this machine"], ["cpu", "amber", "Submitit launcher", "every job becomes its own Slurm job"], ["search", "purple", "Optuna sweeper", "chooses the values instead of a grid"]];
      let html = `<rect x="30" y="78" width="940" height="58" rx="14" fill="#18222a" stroke="#303d46" stroke-width="1.2" filter="${SH}"/><g class="cmd"></g>` + card(30, 150, 940, 92);
      KEYS.forEach(k => { const t = TONE[k.tone];
        html += mono(k.x, 181, k.key, 14, t[2], "font-weight:650") + sans(k.x + k.key.length * 8.450 + 12, 180.500, k.note, 12.500, MUTED)
          + k.vals.map((v, i) => opt(k.x + i * 106, 196, 98, k.tone, v, `data-k="${k.key}" data-v="${v}" aria-label="${k.key} ${v}"`)).join(""); });
      html += pill(954, 166, "click to add or remove", "blue") + card(30, 256, 940, 228) + badge("grid", 62, 286, "teal", 15) + `<g class="jobs"></g>` + card(30, 498, 940, 66)
        + who.map((w, i) => badge(w[0], 64 + i * 306, 531, w[1], 14) + sans(88 + i * 306, 526, w[2], 14, INK, "font-weight:650", "ddp-label") + sans(88 + i * 306, 545, w[3], 12, MUTED)).join("");
      B.innerHTML = html;
      const cmd = B.querySelector(".cmd"), jobs = B.querySelector(".jobs"), opts = [...B.querySelectorAll(".sc-hy-opt")];
      const chip = (x, y, s, tone) => { const w = s.length * 7.230 + 18; return [`<rect x="${x}" y="${y}" width="${w}" height="25" rx="8" fill="${TONE[tone][0]}" stroke="${TONE[tone][1]}" stroke-width="1.2"/>` + mono(x + 9, y + 17, s, 12, TONE[tone][2]), w]; };
      function paint(touched) {
        opts.forEach(o => o.setAttribute("aria-pressed", String(st[o.dataset.k].includes(o.dataset.v))));
        const a = st["optim.lr"], b = st.model, multi = a.length * b.length > 1, combos = a.flatMap(x => b.map(y => [x, y]));
        cmd.innerHTML = `<text class="ddp-mono" x="54" y="113" style="font-size:15px;white-space:pre"><tspan fill="#7f9199">$ </tspan><tspan fill="#e3eaee">python train.py </tspan>${multi ? '<tspan fill="#a3c4f3" font-weight="650">-m </tspan>' : ""}<tspan fill="#e8c58d">optim.lr=${a.join(",")} model=${b.join(",")}</tspan></text>`
          + `<rect x="${946 - 92}" y="93" width="92" height="28" rx="14" fill="#24323c" stroke="#465761"/>` + sans(946 - 46, 112, multi ? `${combos.length} jobs` : "1 run", 13, "#e3eaee", "text-anchor:middle;font-weight:600");
        let out = sans(88, 292, multi ? `${combos.length} jobs, one per combination` : "One run with both overrides", 17, INK, "", "ddp-label")
          + mono(946, 291.500, multi ? `${a.length} × ${b.length} = ${combos.length}` : "no -m needed", 13.500, "#5e7290", "text-anchor:end");
        for (let i = 0; i < 6; i++) { const x = 46 + (i % 3) * 303, y = 314 + Math.floor(i / 3) * 80, c = combos[i];
          if (!c) { out += `<rect x="${x}" y="${y}" width="295" height="72" rx="12" fill="none" stroke="#d6deea" stroke-width="1.2" stroke-dasharray="4 5"/>`; continue; }
          const c1 = chip(x + 54, y + 11, "optim.lr=" + c[0], "blue"), c2 = chip(x + 54 + c1[1] + 6, y + 11, "model=" + c[1], "purple");
          out += `<g class="job"><rect x="${x}" y="${y}" width="295" height="72" rx="12" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="${SH}"/><circle cx="${x + 28}" cy="${y + 36}" r="15" fill="#ecf7f5" stroke="#a9d3cf" stroke-width="1.3"/>`
            + mono(x + 28, y + 40.500, "#" + i, 12.500, "#287a78", "text-anchor:middle;font-weight:650") + c1[0] + c2[0]
            + mono(x + 54, y + 58, multi ? `multirun/2026-11-26/22-55-40/${i}/` : "outputs/2026-11-26/22-55-40/", 11, MUTED) + "</g>"; }
        jobs.innerHTML = out;
        if (touched) { pulse(jobs); pulse(cmd); }
      }
      opts.forEach(o => press(o, () => { const list = st[o.dataset.k], i = list.indexOf(o.dataset.v), k = KEYS.find(q => q.key === o.dataset.k);
        if (i >= 0) { if (list.length === 1) return; list.splice(i, 1); } else { list.push(o.dataset.v); list.sort((p, q) => k.vals.indexOf(p) - k.vals.indexOf(q)); }
        paint(true); }));
      if (again) again.addEventListener("click", () => { if (!B.closest(".ddp-stage").hasAttribute("hidden")) { Object.assign(st, JSON.parse(first)); paint(); } });
      paint();
    }
  })();
  /* /SCALE:HYDRA */
}
