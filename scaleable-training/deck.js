import "./mobile.js";
import { startDeck } from "/assets/js/project-deck.js";
import { slideList } from "./slide-list.js";
import { initializeStepSlider } from "./step-slider.js";

const interactiveSlides = new Set([
  "sc-parallel",
  "sc-ddpwhy",
  "pt-ddp-backward",
  "sc-descent",
  "sc-allreduce",
  "sc-fsdp",
  "sc-memory",
  "sc-profile",
  "sc-gpu",
  "sc-loader",
  "sc-shards",
  "sc-staging",
  "sc-compile",
  "sc-cudagraph",
  "sc-ckpt",
  "sc-requeue",
  "sc-batch",
  "sc-dsintro",
  "sc-offload",
  "sc-dscode",
  "sc-raycore",
  "sc-raydata",
  "sc-raytrain",
  "sc-hydra",
  "sc-hposearch",
  "sc-hpotpe",
  "sc-hpoprune",
  "sc-optuna",
  "sc-optunahpc",
  "sc-mlintro",
  "sc-mlcluster",
  "sc-tbhparams",
  "sc-tbembed",
  "sc-map"
]);

async function initializeSlide(slide, api) {
  initializeStepSlider(slide);
  const pending = [];
  if (interactiveSlides.has(slide.id)) {
    pending.push(import(`./scenes/${slide.id}.js`).then(({ initializeScene }) => initializeScene(slide, api)));
  }
  if (slide.id === "sc-staging" || slide.querySelector(".sc-xp-open, .sc-sg-xp, .sc-lab-open, .sc-hw-open")) {
    pending.push(import("./panels.js").then(({ initializeDialogs }) => initializeDialogs(slide)));
  }
  await Promise.all(pending);
}

startDeck({ slideList, baseUrl: import.meta.url, initializeSlide });
