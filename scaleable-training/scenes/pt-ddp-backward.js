export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:SURFACES on the last step the weights travel along the shared update, on every surface at once */
  (() => {
    const slide = document.getElementById("pt-ddp-backward");
    if (!slide) return;
    const stage = slide.querySelector('.ddp-stage[data-dino-step="3"]');
    const items = [...slide.querySelectorAll(".sc-sf-walk")].map(g => { const path = g.querySelector(".sc-sf-walk-path"); return { g, path, len: path.getTotalLength(), dot: g.querySelector(".sc-sf-walker") }; });
    if (!stage || !items.length) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    const set = (e, moving) => items.forEach(it => { const p = it.path.getPointAtLength(it.len * e);
      it.dot.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`); it.g.dataset.moving = moving ? "1" : "0"; });
    function run() {
      cancelAnimationFrame(raf);
      if (still.matches) { set(1, false); return; }
      set(0, true);
      const t0 = performance.now() + 1150, dur = 1300;            // the arrows fade in first, then the dots leave together
      const tick = now => { const u = Math.min(1, Math.max(0, (now - t0) / dur)), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        set(e, u < 1); if (u < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    }
    let on = false;
    const check = () => { const now = !slide.hidden && !stage.hasAttribute("hidden"); if (now && !on) run(); else if (!now) { cancelAnimationFrame(raf); set(1, false); } on = now; };
    new MutationObserver(check).observe(slide, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
    const again = slide.querySelector(".ddp-replay");
    if (again) again.addEventListener("click", () => { if (on) run(); });
    check();
  })();
  /* /SCALE:SURFACES */
}
