export function initializeMap(slide, { stepSlides, showDiagramStep, updateNavigation }) {
  const E = [[2, "root", "chars"], [3, "chars", "words"], [4, "words", "sub"], [5, "sub", "size"], [6, "sub", "bpe"], [7, "bpe", "seg"], [8, "bpe", "files"], [9, "bpe", "bytes"], [10, "bytes", "openai"], [11, "sub", "wp"], [12, "wp", "sp"], [13, "root", "norm"], [14, "norm", "pre"], [15, "pre", "post"], [16, "post", "pad"], [17, "pad", "trunc"], [18, "post", "special"], [19, "special", "bert"], [20, "special", "chat"], [21, "files", "embed"]], G = [[22, "pad", "special"], [23, "special", "embed"]];                      // [step, from, to] for the solid links and for the dashed ones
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
}
