export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:STAGE-1 every open goes to one metadata server */
  (() => {
    const K = window.scKit, root = document.querySelector("#sc-staging .sc-sg1"); if (!K || !root) return;
    const { sans, mono, card, R, cl, ease, f1, INK, MUTED, TONE: T, badge, pill, gpu, ico, ICON } = K, ID = "sc-sg1";
    const seg = (cls, x, y, w, lab, aria) => `<g class="sc-bk-btn sc-bk-seg ${cls}" role="button" tabindex="0" aria-pressed="false" aria-label="${aria}"><rect x="${x}" y="${y}" width="${w}" height="26" rx="8"/><text class="ddp-small" x="${x + w / 2}" y="${y + 17.5}" text-anchor="middle">${lab}</text></g>`;
    const MDS = [620, 178], WK = [], DOTS = 24;
    let h = K.defs(ID) + card(ID, 30, 66, 400, 440) + badge("cpu", 46, 78, 32, T.blue) + sans(88, 99, "Two nodes, eight data loaders", 15, INK, "font-weight:700");
    [0, 1].forEach(n => { const y = 118 + n * 186;
      h += `<rect x="46" y="${y}" width="368" height="172" rx="12" fill="#f8fafd" stroke="#e3e9f2" stroke-width="1.1"/>` + sans(60, y + 22, "node " + n, 12.5, INK, "font-weight:700");
      for (let g = 0; g < 4; g++) { const x = 60 + g * 88; h += gpu(x, y + 36, 76, 34, T.blue, "GPU " + (n * 4 + g));
        h += `<rect class="gb" data-g="${n * 4 + g}" x="${x}" y="${y + 78}" width="76" height="8" rx="4" fill="#e9eef5"/><rect class="gu" x="${x}" y="${y + 78}" width="0" height="8" rx="4" fill="#348b88"/>`;
        h += `<rect x="${x}" y="${y + 100}" width="76" height="52" rx="9" fill="#fff" stroke="#d3dce8" stroke-width="1.1"/>` + sans(x + 38, y + 122, "loader", 11.5, "#5e7290", "text-anchor:middle;font-weight:650") + sans(x + 38, y + 139, "workers", 11.5, "#5e7290", "text-anchor:middle");
        WK.push([x + 76, y + 126]); } });
    h += sans(230, 494, "bar under each GPU: time spent computing", 11, MUTED, "text-anchor:middle");
    // requests in flight
    for (let i = 0; i < DOTS; i++) h += `<circle class="rq" data-i="${i}" r="4" fill="#b98343" stroke="#fff" stroke-width="1" style="opacity:0"/>`;
    // Lustre
    h += card(ID, 444, 66, 526, 440) + badge("db", 460, 78, 32, T.teal) + sans(502, 99, "Lustre, shared by every job", 15, INK, "font-weight:700")
      + `<rect x="${MDS[0] - 80}" y="${MDS[1] - 54}" width="230" height="108" rx="12" fill="${T.amber[0]}" stroke="${T.amber[1]}" stroke-width="1.4"/>`
      + sans(MDS[0] - 66, MDS[1] - 32, "metadata server", 13, T.amber[2], "font-weight:700") + sans(MDS[0] - 66, MDS[1] - 15, "names, opens, permissions", 11.5, T.amber[2])
      + `<g class="queue"></g>` + K.chip("qc", MDS[0] + 160, MDS[1] - 46, 104, 24);
    h += sans(470, 280, "storage targets: the file contents", 12.5, INK, "font-weight:700");
    for (let o = 0; o < 4; o++) { const x = 470 + o * 124;
      h += `<rect x="${x}" y="292" width="112" height="70" rx="10" fill="#fff" stroke="#d3dce8" stroke-width="1.2"/>` + sans(x + 12, 312, "target " + o, 11.5, INK, "font-weight:650")
        + `<rect x="${x + 12}" y="328" width="88" height="10" rx="5" fill="#e9eef5"/><rect class="ob" x="${x + 12}" y="328" width="0" height="10" rx="5" fill="#348b88"/>` + sans(x + 12, 354, "bandwidth used", 10.5, MUTED); }
    const row = (y, lab, cls) => `<rect x="460" y="${y}" width="494" height="30" rx="9" fill="#f8fafd" stroke="#e7ecf3" stroke-width="1.1"/>` + sans(472, y + 19.5, lab, 12.5, "#5e7290") + `<text class="ddp-mono ${cls}" x="942" y="${y + 20}" text-anchor="end" style="font-size:13.5px;font-weight:700;fill:${INK}"></text>`;
    h += row(378, "opens asked of the metadata server", "v1") + row(414, "read per open", "v2");
    h += sans(460, 470, "nodes", 12, "#5e7290") + [2, 8, 32].map((n, i) => seg("nd", 508 + i * 48, 452, 42, String(n), n + " nodes").replace('class="sc-bk-btn', `data-n="${n}" class="sc-bk-btn`)).join("")
      + sans(680, 470, "files", 12, "#5e7290") + seg("sm", 716, 452, 112, "one per image", "One file per image") + seg("sh", 832, 452, 122, "tar shards", "Tar shards");
    root.innerHTML = h + K.controls(ID, 518);
    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)], rq = all(".rq"), gu = all(".gu"), ob = all(".ob"), queue = q(".queue"), qc = q(".qc"), v1 = q(".v1"), v2 = q(".v2");
    const nd = all(".nd"), sm = q(".sm"), sh = q(".sh"), st = { nodes: 2, shards: null };
    const fmt = n => n.toLocaleString("en-US");
    let api;
    nd.forEach(b => K.press(b, () => { st.nodes = +b.dataset.n; api.paint(); })); K.press(sm, () => { st.shards = false; api.paint(); }); K.press(sh, () => { st.shards = true; api.paint(); });
    api = K.player({ root, step: 1, dur: [3000, 3000, 3000], code: [[2], [0, 1], [2]], rest: "Eight GPUs want 2,000 images per second each. Press Next",
      say: ["Each loader opens one file per image, and every open is a request to the metadata server", "The requests queue up while the storage targets, which hold the bytes, sit mostly idle",
        "Read tar shards instead: one open brings a thousand images, the queue drains, the GPUs compute"],
      onReset() { st.shards = null; st.nodes = 2; }, onNav() { st.shards = null; },
      paint(a) { const ph = a.rest ? -1 : a.ph, p0 = a.p(0), p1 = a.p(1), p2 = a.p(2), shards = st.shards === null ? ph >= 2 : st.shards, gpus = st.nodes * 4;
        const opens = gpus * 2000 / (shards ? 1000 : 1), load = shards ? .02 : Math.min(1, opens / 20000), flow = st.shards !== null ? 1 : p0;
        rq.forEach((c, i) => { const w = WK[i % 8], t = cl(flow * 2.2 - (i / DOTS) * 1.2), on = !shards || i % 8 === 0; const x = w[0] + (MDS[0] - 80 - w[0]) * ease(t), y = w[1] + (MDS[1] - w[1]) * ease(t);
          c.setAttribute("cx", f1(x)); c.setAttribute("cy", f1(y)); c.style.opacity = on && t > 0 && t < 1 ? 1 : 0; });
        const pile = st.shards !== null ? 1 : Math.max(cl(p1 * 1.4), p2 ? 1 - cl(p2 * 1.6) : 0), n = shards ? (st.shards === null ? Math.round(12 * pile) : 0) : Math.round(12 * load * (ph >= 1 || st.shards !== null ? (st.shards === null ? pile : 1) : 0));
        let qh = ""; for (let k = 0; k < n; k++) qh += `<rect x="${MDS[0] - 66 + k * 17}" y="${MDS[1] + 8}" width="13" height="26" rx="3" fill="#b98343" opacity="${(.45 + .55 * (k + 1) / 12).toFixed(2)}"/>`;
        queue.innerHTML = qh; K.setChip(qc, a.rest ? "idle" : n ? (n >= 11 ? "overloaded" : "queueing") : "keeping up", n >= 11 ? "bad" : n ? "warn" : "good");
        const busy = a.rest ? 0 : shards && (ph >= 2 ? p2 > .5 : true) ? .92 : Math.max(.15, 1 - load * 1.05);
        gu.forEach(b => { b.setAttribute("width", f1(76 * busy)); b.setAttribute("fill", busy > .6 ? "#348b88" : "#a8532f"); });
        const bw = a.rest ? 0 : shards ? .85 : .08; ob.forEach((b, i) => b.setAttribute("width", f1(88 * bw * (1 - i * .04))));
        v1.textContent = fmt(opens) + " per second"; v2.textContent = shards ? "one shard, about 1,000 images" : "one image, about 100 KB";
        nd.forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.n === st.nodes))); sm.setAttribute("aria-pressed", String(!shards)); sh.setAttribute("aria-pressed", String(shards)); } });
  })();
  /* /SCALE:STAGE-1 */

  /* SCALE:STAGE-2 copy once to node-local NVMe, then read locally; and which tier fits a dataset */
  (() => {
    const K = window.scKit, root = document.querySelector("#sc-staging .sc-sg2"); if (!K || !root) return;
    const { sans, mono, card, R, cl, ease, f1, INK, MUTED, TONE: T, badge, pill, arrow, ico, ICON } = K, ID = "sc-sg2";
    const seg = (cls, x, y, w, lab, aria, d) => `<g class="sc-bk-btn sc-bk-seg ${cls}" data-v="${d}" role="button" tabindex="0" aria-pressed="false" aria-label="${aria}"><rect x="${x}" y="${y}" width="${w}" height="26" rx="8"/><text class="ddp-small" x="${x + w / 2}" y="${y + 17.5}" text-anchor="middle">${lab}</text></g>`;
    const XPB = ["<g class=\"sc-sg-xp\" role=\"button\" tabindex=\"0\" data-xs=\"1\" aria-haspopup=\"dialog\" aria-label=\"Explain Lustre\" style=\"--xd:#7a5220;--xa:#b98343\"><rect x=\"328\" y=\"162\" width=\"88\" height=\"24\" rx=\"12\"/><text x=\"372\" y=\"178\" text-anchor=\"middle\">+ expand</text></g>", "<g class=\"sc-sg-xp\" role=\"button\" tabindex=\"0\" data-xs=\"2\" aria-haspopup=\"dialog\" aria-label=\"Explain node-local NVMe\" style=\"--xd:#1d6360;--xa:#348b88\"><rect x=\"328\" y=\"258\" width=\"88\" height=\"24\" rx=\"12\"/><text x=\"372\" y=\"274\" text-anchor=\"middle\">+ expand</text></g>", "<g class=\"sc-sg-xp\" role=\"button\" tabindex=\"0\" data-xs=\"3\" aria-haspopup=\"dialog\" aria-label=\"Explain /dev/shm\" style=\"--xd:#5a3d86;--xa:#8565ac\"><rect x=\"328\" y=\"354\" width=\"88\" height=\"24\" rx=\"12\"/><text x=\"372\" y=\"370\" text-anchor=\"middle\">+ expand</text></g>"];
    const TIER = [["Lustre", "shared by the cluster, over the network", "petabytes", "every open asks the metadata server", T.amber], ["node-local NVMe", "$TMPDIR, only this node, only this job", "a few TB", "a local disk: no network, no queue", T.teal], ["/dev/shm", "RAM, only this node, only this job", "half the RAM", "fastest, but it counts as memory", T.purple]];
    let h = K.defs(ID) + card(ID, 30, 66, 560, 440) + badge("layers", 46, 78, 32, T.teal) + sans(88, 99, "Three places the data can wait", 15, INK, "font-weight:700");
    TIER.forEach((t, i) => { const y = 116 + i * 96, c = t[4];
      h += (`<rect class="tier" data-i="${i}" x="46" y="${y}" width="380" height="80" rx="12" fill="${c[0]}" stroke="${c[1]}" stroke-width="1.3"/>` + mono(60, y + 24, t[0], 13.5, c[2], "font-weight:700") + sans(412, y + 24, t[2], 11.5, c[2], "text-anchor:end;font-weight:650")
        + sans(60, y + 46, t[1], 11.5, c[2]) + sans(60, y + 66, t[3], 11.5, c[2], "font-weight:650")) + XPB[i]; });
    h += R(1, .05, `<path class="dr" data-m="1" data-a=".1" data-d=".5" pathLength="1" d="M436 156C486 156 486 252 436 252" fill="none" stroke="#253850" stroke-width="2"/><path d="M444 246l-8 6l8 6" fill="none" stroke="#253850" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`
      + sans(492, 196, "one copy", 11.5, INK, "font-weight:700") + sans(492, 212, "at job start", 11.5, "#5e7290"));
    h += `<rect x="46" y="410" width="528" height="80" rx="12" fill="#fff" stroke="#d6deea" stroke-width="1.2"/>` + sans(60, 432, "the job’s timeline", 12, INK, "font-weight:700")
      + R(1, .2, `<rect class="si" x="60" y="444" width="0" height="30" rx="7" fill="${T.amber[0]}" stroke="${T.amber[1]}" stroke-width="1.2"/>`) + R(1, .5, sans(68, 463.5, "copy", 11, T.amber[2], "font-weight:700"));
    for (let e = 0; e < 6; e++) h += `<g class="ep" data-e="${e}" style="opacity:0"><rect x="${132 + e * 72}" y="444" width="66" height="30" rx="7" fill="${T.teal[0]}" stroke="${T.teal[1]}" stroke-width="1.2"/>` + sans(165 + e * 72, 463.5, "epoch " + (e + 1), 11, T.teal[2], "text-anchor:middle;font-weight:700") + `</g>`;
    // chooser
    h += card(ID, 604, 66, 366, 440) + badge("search", 620, 78, 32, T.purple) + sans(662, 99, "Where should it go?", 15, INK, "font-weight:700")
      + sans(620, 130, "Example node: 512 GB of RAM and a 3.5 TB NVMe disk.", 11.5, "#5e7290") + sans(620, 160, "dataset", 12, "#5e7290")
      + seg("ds", 680, 143, 82, "40 GB", "A 40 GB dataset", 40) + seg("ds", 768, 143, 90, "400 GB", "A 400 GB dataset", 400) + seg("ds", 864, 143, 90, "4 TB", "A 4 TB dataset", 4000)
      + `<rect x="620" y="186" width="334" height="300" rx="12" fill="#f8fafd" stroke="#e7ecf3" stroke-width="1.1"/><g class="ans"></g>`;
    root.innerHTML = h + K.controls(ID, 518);
    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)], ds = all(".ds"), ans = q(".ans"), tiers = all(".tier"), si = q(".si"), ep = all(".ep"), st = { v: 400 };
    const PICK = { 40: [2, "/dev/shm", ["It fits in RAM with room to spare.", "It counts against the job’s --mem,", "so ask for that much more memory.", "NVMe is the safer default."]],
      400: [1, "node-local NVMe", ["It is too big for /dev/shm here,", "but fits the local disk easily.", "Copy the shards once per node and", "read them every epoch from there."]],
      4000: [0, "Lustre, as shards", ["It is bigger than the local disk.", "Keep it on Lustre as tar shards,", "read each one front to back, and", "let the page cache keep what fits."]] };
    function draw() { const p = PICK[st.v], t = [T.amber, T.teal, T.purple][p[0]];
      ds.forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.v === st.v)));
      ans.innerHTML = sans(636, 214, "put it on", 12, "#5e7290") + `<rect x="636" y="224" width="302" height="40" rx="10" fill="${t[0]}" stroke="${t[1]}" stroke-width="1.4"/>` + mono(652, 249, p[1], 15, t[2], "font-weight:700")
        + p[2].map((s, i) => sans(636, 296 + i * 22, s, 12.5, INK)).join("")
        + sans(636, 420, "/dev/shm here: at most 256 GB", 11.5, MUTED) + sans(636, 440, "NVMe here: 3.5 TB", 11.5, MUTED) + sans(636, 460, "Lustre: the project’s quota", 11.5, MUTED);
      tiers.forEach((r, i) => { r.setAttribute("stroke-width", i === p[0] ? 2.6 : 1.3); }); }
    ds.forEach(b => K.press(b, () => { st.v = +b.dataset.v; draw(); })); draw();
    K.player({ root, step: 2, dur: [2600, 2800, 3200], code: [[0], [1, 2], [3, 4]], rest: "Three tiers, from shared and slow to private and fast. Press Next",
      say: ["Lustre is shared by everyone; NVMe and /dev/shm belong to one node for one job", "At job start each node copies the shards to its NVMe disk in one sequential read",
        "Every epoch then reads the local copy: the copy is paid once, the reads every epoch"],
      onReset() { st.v = 400; draw(); },
      paint(a) { const p1 = a.p(1), p2 = a.p(2); si.setAttribute("width", f1(66 * ease(cl(p1 / .8)))); ep.forEach((g, e) => { g.style.opacity = cl(p2 * 7 - e); }); } });
  })();
  /* /SCALE:STAGE-2 */

  /* SCALE:STAGE-3 what fills a node's memory, and a container's /dev/shm */
  (() => {
    const K = window.scKit, root = document.querySelector("#sc-staging .sc-sg3"); if (!K || !root) return;
    const { sans, mono, card, R, cl, ease, f1, INK, MUTED, TONE: T, badge, pill, ico, ICON } = K, ID = "sc-sg3";
    const seg = (cls, x, y, w, lab, aria, d) => `<g class="sc-bk-btn sc-bk-seg ${cls}" data-v="${d}" role="button" tabindex="0" aria-pressed="false" aria-label="${aria}"><rect x="${x}" y="${y}" width="${w}" height="26" rx="8"/><text class="ddp-small" x="${x + w / 2}" y="${y + 17.5}" text-anchor="middle">${lab}</text></g>`;
    const MEM = 400, X = g => 60 + g / 480 * 500, PARTS = [["processes", 140, T.blue], ["batches", 10, T.teal]];
    let h = K.defs(ID) + card(ID, 30, 66, 590, 440) + badge("bars", 46, 78, 32, T.purple) + sans(88, 99, "One node’s memory, in GB", 15, INK, "font-weight:700")
      + `<rect x="60" y="150" width="500" height="44" rx="9" fill="#f1f4f9" stroke="#e3e9f2" stroke-width="1.1"/><g class="bar"></g>`
      + `<path d="M${X(MEM)} 132V214" stroke="#a8532f" stroke-width="2"/>` + sans(X(MEM) - 6, 140, "--mem=400G: the job’s cgroup limit", 11.5, T.red[2], "text-anchor:end;font-weight:700")
      + [0, 100, 200, 300, 400].map(g => mono(X(g), 226, String(g), 10.5, MUTED, "text-anchor:middle")).join("") + `<g class="legend"></g>`;
    h += `<rect x="46" y="302" width="558" height="92" rx="12" fill="#f8fafd" stroke="#e7ecf3" stroke-width="1.1"/>` + sans(60, 326, "Why batches are in shared memory", 12.5, INK, "font-weight:700")
      + sans(60, 348, "A worker builds a batch, puts its tensors in /dev/shm and hands", 11.5, "#5e7290") + sans(60, 366, "the trainer a handle. 4 ranks × 8 workers × 2 prefetched batches", 11.5, "#5e7290")
      + sans(60, 384, "of 256 × 3 × 224 × 224 floats (154 MB each) come to about 10 GB.", 11.5, "#5e7290");
    h += sans(60, 432, "dataset copied to /dev/shm", 12, "#5e7290") + seg("dv", 250, 415, 70, "none", "No dataset in /dev/shm", 0) + seg("dv", 326, 415, 80, "100 GB", "100 GB in /dev/shm", 100) + seg("dv", 412, 415, 80, "300 GB", "300 GB in /dev/shm", 300)
      + K.chip("verdict", 60, 456, 544, 30);
    // container
    h += card(ID, 634, 66, 336, 440) + badge("box", 650, 78, 32, T.red) + sans(692, 99, "Inside a container", 15, INK, "font-weight:700")
      + R(2, .05, sans(650, 132, "Docker gives /dev/shm 64 MB by default.", 12, INK) + sans(650, 150, "One batch above is 154 MB.", 12, INK)
        + `<rect x="650" y="166" width="304" height="26" rx="7" fill="#f1f4f9" stroke="#e3e9f2"/><rect x="650" y="166" width="${f1(304 * 64 / 160)}" height="26" rx="7" fill="${T.grey[0]}" stroke="${T.grey[1]}"/>` + sans(658, 183.5, "64 MB", 11, INK, "font-weight:700"))
      + R(2, .3, `<rect class="bt" x="650" y="200" width="${f1(304 * 154 / 160)}" height="26" rx="7" fill="${T.teal[0]}" stroke="${T.teal[1]}"/>` + sans(658, 217.5, "one batch, 154 MB", 11, T.teal[2], "font-weight:700"))
      + R(2, .55, `<rect x="650" y="240" width="304" height="62" rx="10" fill="${T.red[0]}" stroke="${T.red[1]}" stroke-width="1.2"/>` + mono(662, 262, "DataLoader worker ... killed", 11.5, T.red[2], "font-weight:700") + mono(662, 280, "by signal: Bus error", 11.5, T.red[2], "font-weight:700") + sans(662, 296, "", 1, INK))
      + R(2, .75, sans(650, 330, "Give the container more shared memory:", 12, INK, "font-weight:650") + `<rect x="650" y="340" width="304" height="52" rx="10" fill="#253850"/>` + mono(662, 361, "docker run --shm-size=16g ...", 11.5, "#e3eaee") + mono(662, 381, "docker run --ipc=host ...", 11.5, "#9fb0c4"));
    h += `<rect x="650" y="408" width="304" height="82" rx="10" fill="#fff" stroke="#d6deea" stroke-width="1.2"/>` + sans(662, 430, "After a crash", 12.5, INK, "font-weight:700")
      + sans(662, 450, "Files left in /dev/shm keep using RAM", 11.5, "#5e7290") + sans(662, 467, "unless the site gives each job its own", 11.5, "#5e7290") + sans(662, 484, "tmpfs, so remove them on exit.", 11.5, "#5e7290");
    root.innerHTML = h + K.controls(ID, 518);
    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)], bar = q(".bar"), legend = q(".legend"), dv = all(".dv"), verdict = q(".verdict"), st = { v: null };
    let api; dv.forEach(b => K.press(b, () => { st.v = +b.dataset.v; api.paint(); }));
    api = K.player({ root, step: 3, dur: [2800, 3000, 3200], code: [[0], [2, 3], [2, 3]], rest: "A node with 4 GPUs and a 400 GB memory request. Press Next",
      say: ["Four trainers and their 32 loader workers take most of the memory; batches add about 10 GB", "A 300 GB dataset copied to /dev/shm counts as memory too, and the job passes its limit",
        "In a container the default shared memory is smaller than one batch"],
      onReset() { st.v = null; }, onNav() { st.v = null; },
      paint(a) { const ph = a.rest ? -1 : a.ph, p0 = a.p(0), p1 = a.p(1), data = st.v !== null ? st.v : ph >= 1 ? 300 * ease(cl(p1 / .7)) : 0, grow = st.v !== null ? 1 : ease(cl(p0 / .8));
        const parts = PARTS.map(p => [p[0], p[1] * grow, p[2]]).concat([["dataset in /dev/shm", data, T.purple]]); let x = 0, s = "", lg = "";
        parts.forEach((p, i) => { if (p[1] <= 0) return; const x0 = X(x), w = Math.max(0, X(Math.min(x + p[1], 480)) - x0); s += `<rect class="mb" x="${f1(x0)}" y="152" width="${f1(w)}" height="40" rx="7" fill="${p[2][0]}" stroke="${p[2][1]}" stroke-width="1.3"/>`; x += p[1]; });
        parts.forEach((p, i) => { lg += `<rect x="${60 + i * 150}" y="246" width="14" height="14" rx="4" fill="${p[2][0]}" stroke="${p[2][1]}"/>` + sans(80 + i * 150, 258, `${p[0]}: ${Math.round(p[1])} GB`, 11.5, "#5e7290"); });
        bar.innerHTML = s; legend.innerHTML = lg; const over = x > MEM + .5;
        K.setChip(verdict, a.rest && st.v === null ? "press Next" : over ? `${Math.round(x)} GB: past the limit, so the job is killed for out-of-memory` : `${Math.round(x)} GB of 400: fits`, over ? "bad" : a.rest && st.v === null ? "" : "good");
        dv.forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.v === Math.round(data) && (st.v !== null || ph >= 1)))); } });
  })();
  /* /SCALE:STAGE-3 */
}
