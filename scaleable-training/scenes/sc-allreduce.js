export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:BUCKETS gradient buckets: backward runs last layer first; a bucket's all-reduce starts when its
     last gradient exists. A playhead sweeps the timeline; the bucket size is a control.
     Cost model for one all-reduce: a fixed cost per call plus a cost per layer in the bucket. */
  (() => {
    const root = document.querySelector("#sc-allreduce .sc-bk");
    if (!root) return;
    const slide = root.closest(".slide"), stage = root.closest(".ddp-stage"), svg = root.ownerSVGElement;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const L = 8, U = 56, X0 = 160, FIXED = 0.8, PER = 0.45, SPEED = 1.5, OPTIONS = [1, 2, 3, 4, 8];
    const PAL = [["#426da9", "#edf3fc", "#a0b6d4"], ["#348b88", "#ecf7f5", "#99c5c3"], ["#8565ac", "#f3eef9", "#c2b2d5"], ["#b98343", "#fbf3e9", "#dcc1a1"]];
    const st = { per: 3, t: 0, playing: false, raf: 0, last: 0, active: false, drag: false };
    const X = t => X0 + t * U, f1 = v => (Math.round(v * 10) / 10).toString();
    let plan, refs = {};

    function schedule(per) {
      const buckets = [];
      for (let hi = L; hi >= 1; hi -= per) { const lo = Math.max(1, hi - per + 1); buckets.push({ lo, hi, n: hi - lo + 1 }); }
      let prev = 0;
      buckets.forEach((b, k) => { b.k = k; b.ready = L - b.lo + 1; b.start = Math.max(b.ready, prev); b.end = b.start + FIXED + PER * b.n; prev = b.end; });
      const stepStart = Math.max(L, prev);
      const comm = buckets.reduce((s, b) => s + b.end - b.start, 0);
      const hidden = buckets.reduce((s, b) => s + Math.max(0, Math.min(b.end, L) - b.start), 0);
      return { buckets, commEnd: prev, stepStart, end: stepStart + 1.5, hidden: hidden / comm, extra: (stepStart - L) / L };
    }
    const bucketOf = i => plan.buckets.find(b => i >= b.lo && i <= b.hi);

    // the frame: drawn once
    root.innerHTML = `
      <g class="sc-bk-top"></g>
      <text x="140" y="243" class="ddp-small" text-anchor="end" style="fill:#253850;font-size:18px">backward</text>
      <text x="140" y="313" class="ddp-small" text-anchor="end" style="fill:#253850;font-size:18px">all-reduce</text>
      <rect x="150" y="204" width="800" height="64" rx="12" fill="#f6f8fc" stroke="#e3e9f2"/>
      <rect x="150" y="274" width="800" height="64" rx="12" fill="#f6f8fc" stroke="#e3e9f2"/>
      <clipPath id="sc-bk-clip"><rect x="140" y="190" width="0" height="190"/></clipPath>
      <g class="sc-bk-ghost"></g>
      <g class="sc-bk-solid" clip-path="url(#sc-bk-clip)"></g>
      <text x="950" y="364" class="ddp-small" text-anchor="end" style="fill:#718198;font-size:15px">time</text>
      <g class="sc-bk-head"><path d="M0 196 V346" stroke="#253850" stroke-width="2" stroke-linecap="round"/><circle cy="346" r="8" fill="#fff" stroke="#253850" stroke-width="2.4"/></g>
      <rect class="sc-bk-scrub" x="140" y="192" width="820" height="166" fill="transparent"/>
      <rect x="60" y="384" width="880" height="56" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-bk-shadow)"/>
      <g class="sc-bk-btn sc-bk-play" role="button" tabindex="0" aria-label="Play or pause" data-on="0"><circle cx="92" cy="412" r="18"/>
        <path data-ic="play" d="M87 403 L100 412 L87 421 Z" fill="#fff"/><path data-ic="pause" d="M86.500 404 v16 M97.500 404 v16" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>
      <text class="sc-bk-say ddp-small" x="124" y="418" style="fill:#253850;font-size:16.5px"></text>
      <rect x="60" y="456" width="392" height="88" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-bk-shadow)"/>
      <text x="82" y="484" class="ddp-label" style="fill:#253850;font-size:16px">layers per bucket</text>
      <text x="430" y="484" class="ddp-mono" text-anchor="end" style="fill:#718198;font-size:13px">bucket_cap_mb</text>
      <g class="sc-bk-segs"></g>
      <g class="sc-bk-stats"></g>`;
    const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
    defs.innerHTML = '<filter id="sc-bk-shadow" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#253a51" flood-opacity=".1"/></filter>';
    root.prepend(defs);
    const q = s => root.querySelector(s);
    refs = { top: q(".sc-bk-top"), ghost: q(".sc-bk-ghost"), solid: q(".sc-bk-solid"), clip: q("#sc-bk-clip rect"), head: q(".sc-bk-head"),
             say: q(".sc-bk-say"), play: q(".sc-bk-play"), segs: q(".sc-bk-segs"), stats: q(".sc-bk-stats"), scrub: q(".sc-bk-scrub") };
    refs.segs.innerHTML = OPTIONS.map((v, i) => { const x = 82 + i * 70;
      return `<g class="sc-bk-btn sc-bk-seg" role="button" tabindex="0" data-per="${v}" aria-label="${v} layers per bucket"><rect x="${x}" y="498" width="62" height="32" rx="10"/><text x="${x + 31}" y="519.500" text-anchor="middle">${v === L ? "all 8" : v}</text></g>`; }).join("");

    // everything that depends on the bucket size
    function build() {
      plan = schedule(st.per);
      let chips = "", brackets = "", boxes = "", regions = "";
      for (let i = 1; i <= L; i++) {
        const b = bucketOf(i), c = PAL[b.k % 4], x = 155 + (i - 1) * 88, bx = X(L - i) + 2;
        chips += `<g class="sc-bk-chip" data-b="${b.k}" style="--c:${c[0]};--f:${c[1]};--s:${c[2]}"><rect x="${x}" y="84" width="74" height="44" rx="10"/><text x="${x + 37}" y="112" class="ddp-tag" text-anchor="middle">layer ${i}</text></g>`;
        boxes += `<g data-b="${b.k}"><rect x="${bx}" y="214" width="${U - 4}" height="44" rx="9" fill="${c[1]}" stroke="${c[0]}" stroke-width="1.2"/><text x="${bx + U / 2 - 2}" y="242" class="ddp-mono" text-anchor="middle" style="fill:${c[0]};font-size:18px">${i}</text></g>`;
      }
      plan.buckets.forEach(b => {
        const c = PAL[b.k % 4], x1 = 155 + (b.lo - 1) * 88 + 4, x2 = 155 + (b.hi - 1) * 88 + 70, bx = X(b.start) + 2, bw = (b.end - b.start) * U - 4;
        brackets += `<g class="sc-bk-br" data-b="${b.k}" data-bucket="${b.k}"><path d="M${x1} 138 v8 H${x2} v-8" fill="none" stroke="${c[0]}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><text x="${(x1 + x2) / 2}" y="168" class="ddp-tag" text-anchor="middle" style="fill:${c[0]};font-size:${st.per === 1 ? 14.5 : 17}px">bucket ${b.k}</text><rect x="${x1 - 4}" y="132" width="${x2 - x1 + 8}" height="44" fill="transparent"/></g>`;
        boxes += `<g class="sc-bk-bar" data-b="${b.k}" data-bucket="${b.k}"><rect x="${bx}" y="284" width="${bw}" height="44" rx="9" fill="${c[0]}"/><text x="${bx + bw / 2}" y="312" class="ddp-tag" text-anchor="middle" style="fill:#fff;font-size:${bw > 100 ? 17 : 15}px">${bw > 86 ? "bucket " + b.k : "b" + b.k}</text></g>`;
      });
      const sx = X(plan.stepStart) + 6;
      boxes += `<g><rect x="${sx}" y="214" width="72" height="44" rx="9" fill="#fff" stroke="#9fb0c8" stroke-width="1.3"/><text x="${sx + 36}" y="242" class="ddp-tag" text-anchor="middle" style="fill:#253850">step</text></g>`;
      const over = plan.buckets.filter(b => b.start < L - 0.01);
      if (over.length) {
        const a = X(over[0].start), z = X(Math.min(L, over[over.length - 1].end));
        regions += `<rect x="${a}" y="198" width="${z - a}" height="146" rx="12" fill="#eef7f1" stroke="#bfe0cc" stroke-width="1.2" stroke-dasharray="5 6"/><text x="${(a + z) / 2}" y="364" class="ddp-small" text-anchor="middle" style="fill:#3f8a5a;font-size:15px">overlap</text>`;
      }
      if (plan.commEnd > L + 0.01) {
        const a = X(L) + 2, z = X(plan.commEnd);
        regions += `<rect x="${a}" y="198" width="${z - a}" height="146" rx="12" fill="#fdf1ea" stroke="#e7c2b0" stroke-width="1.2" stroke-dasharray="5 6"/><text x="${(a + z) / 2}" y="364" class="ddp-small" text-anchor="middle" style="fill:#a8532f;font-size:15px">wait</text>`;
      }
      refs.top.innerHTML = chips + brackets;
      refs.ghost.innerHTML = boxes;
      refs.solid.innerHTML = regions + boxes;
      refs.chips = [...refs.top.querySelectorAll(".sc-bk-chip")];
      refs.brs = [...refs.top.querySelectorAll(".sc-bk-br")];
      refs.segs.querySelectorAll(".sc-bk-seg").forEach(g => g.setAttribute("aria-pressed", String(+g.dataset.per === st.per)));
      const tiles = [["all-reduce calls", String(plan.buckets.length), "each has a fixed cost", "#253850"],
                     ["overlapped", Math.round(plan.hidden * 100) + "%", "runs during backward", "#3f8a5a"],
                     ["added to the step", "+" + Math.round(plan.extra * 100) + "%", "wait after backward", "#a8532f"]];
      refs.stats.innerHTML = tiles.map((tl, i) => { const x = 466 + i * 162;
        return `<rect x="${x}" y="456" width="150" height="88" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-bk-shadow)"/><text x="${x + 16}" y="480" class="ddp-small" style="fill:#718198;font-size:13.5px">${tl[0]}</text><text x="${x + 16}" y="514" class="ddp-label" style="fill:${tl[3]};font-size:28px">${tl[1]}</text><text x="${x + 16}" y="533" class="ddp-small" style="fill:#718198;font-size:12px">${tl[2]}</text>`; }).join("");
    }

    function narrate(t) {
      if (t >= plan.stepStart) return "Every bucket is averaged: each rank now runs optimizer.step().";
      if (t >= L) { const left = plan.buckets.filter(b => b.end > t).length;
        return "Backward is done. The step waits for " + (left === 1 ? "the last all-reduce" : left + " all-reduces") + " to finish."; }
      const just = plan.buckets.find(b => t >= b.ready && t < b.ready + 0.72);
      if (just) {
        const who = just.n === 1 ? "Layer " + just.lo + " is done" : "Layers " + just.lo + " to " + just.hi + " are done";
        return just.start > just.ready + 0.01 ? "Bucket " + just.k + " is complete, but the previous all-reduce is still running, so it queues."
                                              : who + ": bucket " + just.k + " is complete and its all-reduce starts.";
      }
      if (t < 0.72) return "Backward starts at the last layer, so layer " + L + " gets its gradient first.";
      const i = L - Math.floor(t);
      return "Backward computes layer " + i + "; its gradient goes into bucket " + bucketOf(i).k + ".";
    }

    function paint() {
      const t = st.t;
      refs.clip.setAttribute("width", Math.max(0, X(t) - 140));
      refs.head.setAttribute("transform", "translate(" + X(t) + " 0)");
      refs.chips.forEach((g, k) => { const s = L - (k + 1); g.dataset.state = t >= s + 1 ? "ready" : t >= s && t > 0 ? "busy" : "wait"; });
      refs.brs.forEach(g => { g.dataset.state = t >= plan.buckets[+g.dataset.bucket].ready ? "ready" : "wait"; });
      const line = narrate(t);
      if (refs.say.textContent !== line) refs.say.textContent = line;
      refs.play.dataset.on = st.playing ? "1" : "0";
    }
    function tick(now) {
      if (!st.playing) return;
      st.t = Math.min(plan.end, st.t + (now - st.last) / 1000 * SPEED); st.last = now;
      if (st.t >= plan.end) st.playing = false;
      paint();
      if (st.playing) st.raf = requestAnimationFrame(tick);
    }
    function pause() { st.playing = false; cancelAnimationFrame(st.raf); paint(); }
    function play() { if (st.t >= plan.end - 0.01) st.t = 0; st.playing = true; st.last = performance.now(); cancelAnimationFrame(st.raf); st.raf = requestAnimationFrame(tick); paint(); }
    function restart() { cancelAnimationFrame(st.raf); st.t = 0; if (reduced.matches) { st.t = plan.end; st.playing = false; paint(); } else play(); }

    const press = (el, fn) => {
      el.addEventListener("click", e => { e.stopPropagation(); fn(e); });
      el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); fn(e); } });
    };
    press(refs.play, () => (st.playing ? pause() : play()));
    refs.segs.querySelectorAll(".sc-bk-seg").forEach(g => press(g, () => { st.per = +g.dataset.per; build(); restart(); }));
    const at = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return (p.matrixTransform(svg.getScreenCTM().inverse()).x - X0) / U; };
    refs.scrub.addEventListener("pointerdown", e => { st.drag = true; refs.scrub.setPointerCapture(e.pointerId); pause(); st.t = Math.max(0, Math.min(plan.end, at(e))); paint(); e.preventDefault(); });
    refs.scrub.addEventListener("pointermove", e => { if (st.drag) { st.t = Math.max(0, Math.min(plan.end, at(e))); paint(); } });
    ["pointerup", "pointercancel"].forEach(n => refs.scrub.addEventListener(n, () => { st.drag = false; }));
    refs.scrub.addEventListener("click", e => e.stopPropagation());
    root.addEventListener("pointerover", e => { const g = e.target.closest("[data-bucket]"); if (g) root.dataset.hot = g.dataset.bucket; else delete root.dataset.hot; });
    root.addEventListener("pointerleave", () => { delete root.dataset.hot; });

    const check = () => {
      const on = !slide.hidden && !stage.hasAttribute("hidden") && !document.hidden;
      if (on && !st.active) { st.active = true; restart(); } else if (!on && st.active) { st.active = false; pause(); }
    };
    build(); paint();
    new MutationObserver(check).observe(slide, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
    document.addEventListener("visibilitychange", check);
    const again = slide.querySelector(".ddp-replay");
    if (again) again.addEventListener("click", () => { if (st.active) restart(); });
    check();
  })();
  /* /SCALE:BUCKETS */
}
