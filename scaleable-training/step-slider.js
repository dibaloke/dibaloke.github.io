export function initializeStepSlider(slide) {
  /* SCALE:SLIDER a draggable step slider inside a figure: it moves the knob, updates the step label and
     fades the image cells towards a uniform map for earlier steps */
  (() => {
    slide.querySelectorAll(".sc-slider").forEach(sl => {
      const svg = sl.ownerSVGElement, stage = sl.closest(".ddp-stage");
      const x0 = 64, x1 = 944, min = +sl.dataset.min, max = +sl.dataset.max, inc = +sl.dataset.step;
      const knob = sl.querySelector(".sc-sl-knob"), fill = sl.querySelector(".sc-sl-fill"), label = stage.querySelector(".sc-sl-label");
      const cells = [...stage.querySelectorAll('rect[width="10.8"]')].map(r => [r, +r.getAttribute("fill-opacity")]);
      let value = max, dragging = false;
      function set(v) {
        value = Math.max(min, Math.min(max, Math.round(v / inc) * inc));
        const t = (value - min) / (max - min), x = x0 + t * (x1 - x0);
        knob.setAttribute("cx", x); fill.setAttribute("width", x - x0);
        knob.setAttribute("aria-valuenow", value); knob.setAttribute("aria-valuetext", "step " + value);
        if (label) label.textContent = "step " + value;
        const k = Math.pow(t, 1.4);
        cells.forEach(([r, o]) => r.setAttribute("fill-opacity", (0.3 + (o - 0.3) * k).toFixed(2)));
      }
      const at = e => {
        const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
        const q = p.matrixTransform(svg.getScreenCTM().inverse());
        return min + (q.x - x0) / (x1 - x0) * (max - min);
      };
      sl.addEventListener("pointerdown", e => { dragging = true; sl.setPointerCapture(e.pointerId); set(at(e)); e.preventDefault(); });
      sl.addEventListener("pointermove", e => { if (dragging) set(at(e)); });
      ["pointerup", "pointercancel"].forEach(n => sl.addEventListener(n, () => { dragging = false; }));
      knob.addEventListener("keydown", e => {
        const d = { ArrowLeft: -inc, ArrowDown: -inc, ArrowRight: inc, ArrowUp: inc, Home: -1e9, End: 1e9 }[e.key];
        if (d === undefined) return;
        e.preventDefault(); e.stopPropagation(); set(value + d);
      });
    });
  })();
  /* /SCALE:SLIDER */
}
