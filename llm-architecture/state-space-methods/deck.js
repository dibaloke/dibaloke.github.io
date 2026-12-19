import "../mobile.js";
import { startDeck } from "/assets/js/project-deck.js";

const slideList = [
  ["ss-block","State space models","Overview"],
  ["ss-roadmap","From one layer to Mamba",null],
  ["ss-state","What a state is","Fundamentals"],
  ["ss-ode","A state that evolves",null],
  ["ss-eig","Eigenvalues",null],
  ["ss-disc","From time to steps",null],
  ["ss-rec","The recurrence",null],
  ["ss-views","One model, two computations",null],
  ["ss-ssm-code","An SSM in code",null],
  ["ss-hippo-map","HiPPO in one picture","HiPPO"],
  ["ss-hippo","HiPPO",null],
  ["ss-s4-map","S4 in one picture","S4"],
  ["ss-s4","S4",null],
  ["ss-s4-code","S4 in code",null],
  ["ss-mamba-map","Mamba in one picture","Mamba"],
  ["ss-sel","Selection",null],
  ["ss-mamba","Mamba",null],
  ["ss-mamba-code","Mamba in code",null],
  ["ss-compare","Where it stands",null],
  ["ss-summary","Side by side","Summary"],
  ["ss-map","How the pieces connect","Map",true]
];

startDeck({
  slideList,
  baseUrl: import.meta.url,
  async initializeSlide(slide, api) {
    const { initializeScenes, initializeMap } = await import("./scenes.js");
    initializeScenes(slide);
    if (slide.id === "ss-map") initializeMap(slide, api);
  },
});
