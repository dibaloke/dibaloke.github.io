import "../mobile.js";
import { startDeck } from "/assets/js/project-deck.js";

const slideList = [
  ["mo-roadmap","Mixture of Experts","Overview"],
  ["mo-ffn","The feed-forward network","Fundamentals"],
  ["mo-act","The activation",null],
  ["mo-swiglu","SwiGLU",null],
  ["mo-swiglu-cost","SwiGLU: cost and gain",null],
  ["mo-swiglu-code","SwiGLU in code",null],
  ["mo-why","Why experts",null],
  ["mo-dense","Dense MoE","Dense MoE"],
  ["mo-dense-code","Dense MoE in code",null],
  ["mo-sparse","Sparse MoE","Sparse MoE"],
  ["mo-sparse-code","Sparse MoE in code",null],
  ["mo-aux","Auxiliary losses","Auxiliary losses"],
  ["mo-aux-code","Balancing in code",null],
  ["mo-latent","Latent MoE","Latent MoE"],
  ["mo-latent-code","Latent MoE in code",null],
  ["mo-tree","Binary-tree MoE","Binary-tree MoE"],
  ["mo-tree-code","A tree router in code",null],
  ["mo-compare","Side by side","Summary"],
  ["mo-map","How the pieces connect","Map",true]
];

startDeck({
  slideList,
  baseUrl: import.meta.url,
  async initializeSlide(slide, api) {
    const { initializeScenes, initializeMap } = await import("./scenes.js");
    initializeScenes(slide);
    if (slide.id === "mo-map") initializeMap(slide, api);
  },
});
