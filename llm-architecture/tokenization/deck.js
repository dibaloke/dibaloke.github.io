import "../mobile.js";
import { startDeck } from "/assets/js/project-deck.js";
import { slideList } from "./slide-list.js";
import { initializeInteractive } from "./interactive.js";

const playedSlides = new Set([
  "tk-bpe", "tk-bpe-seg", "tk-pipeline", "tk-embed", "tk-seqtok", "tk-padding",
  "tk-trunc", "tk-sentencepiece", "tk-chat", "tk-wordpiece", "tk-greedy",
  "tk-files", "tk-compare",
]);

async function initializeSlide(slide, api) {
  initializeInteractive(slide);
  if (playedSlides.has(slide.id)) {
    const { initializePlayedScenes } = await import("./played-scenes.js");
    initializePlayedScenes(slide);
  }
  if (slide.id === "tk-map") {
    const { initializeMap } = await import("./lineage-map.js");
    initializeMap(slide, api);
  }
}

startDeck({ slideList, baseUrl: import.meta.url, initializeSlide });
