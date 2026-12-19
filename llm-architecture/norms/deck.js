import "../mobile.js";
import { startDeck } from "/assets/js/project-deck.js";
import { slideList } from "./slide-list.js";

startDeck({
  slideList,
  baseUrl: import.meta.url,
  async initializeSlide(slide, api) {
    const scenes = await import("./scenes.js");
    scenes.initializeScenes(slide);
    if (slide.id === "nm-map") scenes.initializeMap(slide, api);
  },
});
