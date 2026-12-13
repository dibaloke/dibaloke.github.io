export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:MLFLOW the first MLflow slide: follow a logging call to where it is stored; pick where the server runs */
  (() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const press = (g, fn) => { g.addEventListener("click", e => { e.stopPropagation(); fn(); });
      g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); fn(); } }); };
    const again = slide.querySelector(".ddp-replay");
    const A = slide.querySelector(".sc-ml-what");
    if (A) {
      const ROUTE = { params: ["sc-ml-p2a", "params → backend store"], metric: ["sc-ml-p2a", "metric → backend store"], model: ["sc-ml-p2b", "model files → artifact store"] };
      const calls = [...A.querySelectorAll(".sc-ml-call")], marks = [...A.querySelectorAll("[data-for]")], status = A.querySelector(".sc-ml-status"), tok = A.querySelector(".sc-ml-tok");
      let raf = 0;
      const show = kind => marks.forEach(m => { m.dataset.on = kind && m.dataset.for === kind ? 1 : 0; });
      function fire(kind) {
        cancelAnimationFrame(raf); show(null); calls.forEach(c => c.setAttribute("aria-pressed", String(c.dataset.kind === kind)));
        const legs = [slide.querySelector("#sc-ml-p1"), slide.querySelector("#" + ROUTE[kind][0])], color = getComputedStyle(calls.find(c => c.dataset.kind === kind)).getPropertyValue("--k");
        status.textContent = "request on its way"; tok.setAttribute("fill", color);
        const done = () => { tok.setAttribute("opacity", 0); status.textContent = ROUTE[kind][1]; show(kind); };
        if (still.matches) { done(); return; }
        const t0 = performance.now(), D = 520;
        const step = now => { const u = (now - t0) / D, i = Math.min(1, Math.floor(u)), p = legs[i], e = Math.min(1, u - i), q = p.getPointAtLength(p.getTotalLength() * (1 - Math.pow(1 - e, 2)));
          tok.setAttribute("cx", q.x); tok.setAttribute("cy", q.y); tok.setAttribute("opacity", 1);
          if (u >= 2) done(); else raf = requestAnimationFrame(step); };
        raf = requestAnimationFrame(step);
      }
      calls.forEach(c => press(c, () => fire(c.dataset.kind)));
      if (again) again.addEventListener("click", () => { cancelAnimationFrame(raf); tok.setAttribute("opacity", 0); show(null); calls.forEach(c => c.setAttribute("aria-pressed", "false")); status.textContent = "waiting for a call"; });
    }
    const B = slide.querySelector(".sc-ml-where");
    if (B) {
      const L = {"laptop": {"uri": "http://localhost:5000", "sees": ["Only you,", "on this machine."], "care": ["Nothing: the runs live", "in one file on your disk."]}, "team": {"uri": "http://mlflow:5000", "sees": ["Everyone who can reach", "the cluster network."], "care": ["The server, PostgreSQL, the artifact", "store, backups and access control."]}, "managed": {"uri": "databricks", "sees": ["Everyone in the workspace,", "with access control built in."], "care": ["Nothing to run, but the run", "data leaves your cluster."]}}, lv = [...B.querySelectorAll(".sc-ml-lvl")], uri = B.querySelector(".sc-ml-uri");
      const pick = key => { lv.forEach(g => g.setAttribute("aria-pressed", String(g.dataset.l === key))); uri.textContent = L[key].uri;
        ["sees", "care"].forEach(k => B.querySelectorAll(".sc-ml-" + k).forEach(t => { t.textContent = L[key][k][+t.dataset.j]; }));
        if (!still.matches && uri.animate) [uri, ...B.querySelectorAll(".sc-ml-sees, .sc-ml-care")].forEach(el => el.animate([{ opacity: .2 }, { opacity: 1 }], { duration: 320, easing: "ease-out" })); };
      lv.forEach(g => press(g, () => pick(g.dataset.l)));
      if (again) again.addEventListener("click", () => { if (!B.closest(".ddp-stage").hasAttribute("hidden")) pick("team"); });
    }
    const C = slide.querySelector(".sc-ml-cluster");
    if (C) {
      const F = {"host": {"flag": "--host 0.0.0.0", "title": "Listen on every interface", "lines": ["Compute nodes reach the server by name.", "Also set --allowed-hosts to the names", "that clients use."]}, "db": {"flag": "--backend-store-uri", "title": "Where the metadata goes", "lines": ["Runs, params, metrics and the registry", "live in PostgreSQL. SQLite is fine alone;", "a team needs a real database."]}, "art": {"flag": "--artifacts-destination", "title": "Where the files go", "lines": ["The server passes uploads on to S3 or", "MinIO, so the compute nodes need no", "storage keys."]}}, flags = [...C.querySelectorAll(".sc-ml-flag")], wires = [...C.querySelectorAll(".sc-ml-wire")], title = C.querySelector(".sc-ml-ft"), lines = [...C.querySelectorAll(".sc-ml-fl")];
      const pick = (key, flash) => { flags.forEach(g => g.setAttribute("aria-pressed", String(g.dataset.k === key))); wires.forEach(w => { w.dataset.on = w.dataset.k === key ? 1 : 0; });
        title.textContent = F[key].title; lines.forEach(l => { l.textContent = F[key].lines[+l.dataset.j]; });
        if (flash && !still.matches && title.animate) [title, ...lines].forEach(el => el.animate([{ opacity: .2 }, { opacity: 1 }], { duration: 320, easing: "ease-out" })); };
      flags.forEach(g => press(g, () => pick(g.dataset.k, true)));
      const again2 = slide.querySelector(".ddp-replay");
      if (again2) again2.addEventListener("click", () => { if (!C.closest(".ddp-stage").hasAttribute("hidden")) pick("host"); });
      pick("host");
    }
  })();
  /* /SCALE:MLFLOW */
}
