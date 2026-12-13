export function initializeScene(slide, { stepSlides, showDiagramStep, updateNavigation, stepPresentation }) {
  /* SCALE:MAP explore the map: click a label for its card, see the lineage of the shown card, show one family alone, or show everything at once */
  (() => {
    const slide = document.getElementById("sc-map");
    if (!slide) return;
    const E = [[2, "root", "dp"], [3, "dp", "ddp"], [4, "ddp", "bucket"], [5, "ddp", "slurm"], [6, "slurm", "ckpt"], [6, "slurm", "tmux"], [7, "ddp", "batch"], [8, "root", "amp"], [9, "amp", "actckpt"], [9, "amp", "accum"], [10, "ddp", "fsdp"], [11, "ddp", "zero"], [12, "zero", "offload"], [12, "zero", "p3d"], [13, "root", "prof"], [14, "prof", "loader"], [15, "loader", "shards"], [16, "prof", "compile"], [17, "compile", "cudag"], [18, "shards", "raydata"], [18, "ckpt", "raytrain"], [26, "root", "tb"], [27, "tb", "mlflow"], [27, "tb", "wandb"], [28, "wandb", "sweeps"], [19, "root", "argparse"], [20, "argparse", "omega"], [21, "omega", "hydra"], [22, "root", "random"], [23, "random", "tpe"], [24, "tpe", "prune"], [25, "prune", "optuna"]], G = [[29, "bucket", "fsdp"], [30, "fsdp", "zero"], [31, "sweeps", "raytrain"], [32, "hydra", "mlflow"]];                      // [step, from, to] for the solid links and for the dashed ones
    const parent = {}; E.forEach((e, k) => { parent[e[2]] = [e[1], k]; });
    const chain = n => { const out = []; while (parent[n]) { out.push(parent[n][1]); n = parent[n][0]; } return out; };
    const cards = [...slide.querySelectorAll(".lin-cards")], wires = [...slide.querySelectorAll(".lin-wires g[data-e]")], gwires = [...slide.querySelectorAll(".lin-wires g[data-g]")];
    const chipOf = sel => slide.querySelector(sel).closest(".lin-chip");
    const chips = E.map((e, k) => chipOf(`.lin-pill[data-e="${k}"]`)), gchips = G.map((g, k) => chipOf(`.lin-pill[data-g="${k}"]`));
    const nodes = [...slide.querySelectorAll(".lin-node[data-n]")], fams = [...slide.querySelectorAll("button[data-fam]")];
    const state = () => stepSlides.get(slide);
    let only = "", last = 0, raf = 0;
    function mark() {
      const st = state(); if (st && st.step !== last) { last = st.step; only = ""; }
      const shown = cards.find(c => !c.hidden), s = shown ? +shown.dataset.dinoEq : 1;
      const on = new Set(), gon = new Set(), non = new Set();
      E.forEach(e => { if (e[0] === s) chain(e[2]).forEach(i => on.add(i)); });
      G.forEach((g, k) => { if (g[0] === s) { gon.add(k); [g[1], g[2]].forEach(n => { non.add(n); chain(n).forEach(i => on.add(i)); }); } });
      on.forEach(i => { non.add(E[i][1]); non.add(E[i][2]); });
      const path = on.size > 0;
      wires.forEach(g => g.classList.toggle("is-dim", only ? g.dataset.family !== only : path && !on.has(+g.dataset.e)));
      chips.forEach((c, k) => c.classList.toggle("is-dim", only ? c.dataset.family !== only : path && !on.has(k)));
      gwires.forEach(g => g.classList.toggle("is-dim", only ? true : path && !gon.has(+g.dataset.g)));
      gchips.forEach((c, k) => c.classList.toggle("is-dim", only ? true : path && !gon.has(k)));
      nodes.forEach(a => a.classList.toggle("is-dim", only ? a.dataset.family !== only : path && !non.has(a.dataset.n)));
      fams.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.fam === only)));
    }
    const showCard = step => { only = ""; cards.forEach(c => { c.hidden = +c.dataset.dinoEq !== step; }); mark(); };
    slide.querySelectorAll(".lin-pill").forEach(p => { const step = +p.closest(".lin-chip").dataset.dinoStep;
      p.addEventListener("click", e => { e.stopPropagation(); showCard(step); });
      p.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); showCard(step); } }); });
    slide.querySelector(".sc-map-all").addEventListener("click", e => { e.stopPropagation(); showDiagramStep(slide, state().count); updateNavigation(); last = state().step; showCard(0); });
    slide.querySelector(".sc-map-reset").addEventListener("click", e => { e.stopPropagation(); only = ""; showDiagramStep(slide, 1); updateNavigation(); mark(); });
    // a family shown alone brings up the overview card; switching it off returns the card of the current step
    fams.forEach(b => b.addEventListener("click", e => { e.stopPropagation(); only = only === b.dataset.fam ? "" : b.dataset.fam;
      const want = only ? 0 : state().step; cards.forEach(c => { c.hidden = +c.dataset.dinoEq !== want; }); mark(); }));
    new MutationObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(mark); }).observe(slide, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
    mark();
  })();
  /* /SCALE:MAP */
}
