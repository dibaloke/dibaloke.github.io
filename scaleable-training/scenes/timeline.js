/* SCALE:TIMELINE shared driver: playhead, play and pause, scrubbing, a narration line, and
   starting or stopping with the slide step. A scene supplies X(t), T(x), end(), speed(t), paint(t), narrate(t). */
window.scTimeline = (root, o) => {
  const slide = root.closest(".slide"), stage = root.closest(".ddp-stage"), svg = root.ownerSVGElement, NS = "http://www.w3.org/2000/svg";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const st = { t: 0, playing: false, raf: 0, last: 0, active: false, drag: false };
  const ui = document.createElementNS(NS, "g");
  const cy = o.cardY + 28;
  ui.innerHTML = `<defs><filter id="sc-tl-sh-${o.id}" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#253a51" flood-opacity=".1"/></filter></defs>
    <g class="sc-tl-head"><path d="M0 ${o.top} V${o.bottom}" stroke="#253850" stroke-width="2" stroke-linecap="round"/><circle cy="${o.bottom}" r="8" fill="#fff" stroke="#253850" stroke-width="2.4"/></g>
    <rect class="sc-bk-scrub" x="${o.x0 - 14}" y="${o.top - 4}" width="${o.x1 - o.x0 + 28}" height="${o.bottom - o.top + 20}" fill="transparent"/>
    <rect x="40" y="${o.cardY}" width="920" height="56" rx="16" fill="#fff" stroke="#d6deea" stroke-width="1.3" filter="url(#sc-tl-sh-${o.id})"/>
    <g class="sc-bk-btn sc-bk-play" role="button" tabindex="0" aria-label="Play or pause" data-on="0"><circle cx="72" cy="${cy}" r="18"/>
      <path data-ic="play" d="M67 ${cy - 9} l13 9 l-13 9 Z" fill="#fff"/><path data-ic="pause" d="M66.500 ${cy - 8} v16 M77.500 ${cy - 8} v16" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>
    <text class="ddp-small" x="104" y="${cy + 6}" style="fill:#253850;font-size:16.5px"></text>`;
  root.append(ui);
  const head = ui.querySelector(".sc-tl-head"), say = ui.querySelector("text"), playBtn = ui.querySelector(".sc-bk-play"), scrub = ui.querySelector(".sc-bk-scrub");
  const clamp = t => Math.max(0, Math.min(o.end(), t));
  function paint() {
    head.setAttribute("transform", "translate(" + o.X(st.t) + " 0)");
    o.paint(st.t);
    const line = o.narrate(st.t);
    if (say.textContent !== line) say.textContent = line;
    playBtn.dataset.on = st.playing ? "1" : "0";
  }
  function tick(now) {
    if (!st.playing) return;
    const dt = Math.min(0.1, (now - st.last) / 1000); st.last = now;
    st.t = clamp(st.t + dt * o.speed(st.t));
    if (st.t >= o.end()) st.playing = false;
    paint();
    if (st.playing) st.raf = requestAnimationFrame(tick);
  }
  const pause = () => { st.playing = false; cancelAnimationFrame(st.raf); paint(); };
  const play = () => { if (st.t >= o.end() - 1e-6) st.t = 0; st.playing = true; st.last = performance.now(); cancelAnimationFrame(st.raf); st.raf = requestAnimationFrame(tick); paint(); };
  const restart = () => { cancelAnimationFrame(st.raf); st.t = 0; if (reduced.matches) { st.t = o.end(); st.playing = false; paint(); } else play(); };
  const press = (el, fn) => {
    el.addEventListener("click", e => { e.stopPropagation(); fn(e); });
    el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); fn(e); } });
  };
  press(playBtn, () => (st.playing ? pause() : play()));
  const at = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return clamp(o.T(p.matrixTransform(svg.getScreenCTM().inverse()).x)); };
  scrub.addEventListener("pointerdown", e => { st.drag = true; scrub.setPointerCapture(e.pointerId); pause(); st.t = at(e); paint(); e.preventDefault(); });
  scrub.addEventListener("pointermove", e => { if (st.drag) { st.t = at(e); paint(); } });
  ["pointerup", "pointercancel"].forEach(n => scrub.addEventListener(n, () => { st.drag = false; }));
  scrub.addEventListener("click", e => e.stopPropagation());
  const check = () => {
    const on = !slide.hidden && !stage.hasAttribute("hidden") && !document.hidden;
    if (on && !st.active) { st.active = true; restart(); } else if (!on && st.active) { st.active = false; pause(); }
  };
  new MutationObserver(check).observe(slide, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
  document.addEventListener("visibilitychange", check);
  const again = slide.querySelector(".ddp-replay");
  if (again) again.addEventListener("click", () => { if (st.active) restart(); });
  paint();
  check();
  return { restart, paint, pause, press, st };
};
/* /SCALE:TIMELINE */
