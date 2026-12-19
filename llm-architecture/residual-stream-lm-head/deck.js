import "../mobile.js";
import { startDeck } from "/assets/js/project-deck.js";

const slideList = [
  ["lm-roadmap","From tokens to the next token","Overview"],
  ["lm-head","The LM head","LM head"],
  ["lm-head-code","The LM head in code",null],
  ["lm-loss","The autoregressive loss","Loss"],
  ["lm-loss-code","Training and generation in code",null],
  ["lm-res","The residual stream","Residual stream"],
  ["lm-res-code","The residual stream in code",null],
  ["lm-streams","One working memory, or several","Multi-stream"],
  ["lm-mhc","mHC: stable hyper-connections","mHC"],
  ["lm-mhc-code","mHC in code",null]
];

startDeck({
  slideList,
  baseUrl: import.meta.url,
  async initializeSlide(slide) {
    const { initializeScenes } = await import("./scenes.js");
    initializeScenes(slide);
  },
});
