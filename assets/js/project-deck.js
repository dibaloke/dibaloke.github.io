import { initializeDiagram, createSceneKit, initializeGist } from "./project-deck-scenes.js";

export function startDeck({ slideList, baseUrl, initializeSlide }) {
  const presentation = document.getElementById("presentation");
  const stage = presentation.querySelector(".stage");
  const status = document.getElementById("deck-status");
  const mountedSlides = new Map();
  const stagedMarkup = new Map();
  const initialization = new WeakMap();
  const contents = document.getElementById("contents");
  const contentsButton = document.getElementById("contents-button");
  const popover = document.getElementById("contents-popover");
  const contentsList = document.getElementById("contents-list");
  const previous = document.getElementById("previous");
  const next = document.getElementById("next");
  const counter = document.getElementById("counter");
  const sectionProgress = document.getElementById("section-progress");
  const fullscreen = document.getElementById("fullscreen");
  let activeIndex = 0;
  let navigationRequest = 0;
  let loadingSlide = false;
  // Stepped diagram slides (.dino-slide). An element with data-dino-step="n"
  // appears from step n on; data-dino-eq="n" shows only at step n.
  const stepSlides = new Map();
  const api = { stepSlides, showDiagramStep, updateNavigation, goToSlide, currentSlide, stepPresentation };

  function currentSlide() {
    return mountedSlides.get(slideList[activeIndex][0]);
  }

  function registerSlide(slide) {
    initializeDiagram(slide);
    mountedSlides.set(slide.id, slide);
    if (!slide.classList.contains("dino-slide")) return;
    const parts = Array.from(slide.querySelectorAll("[data-dino-step]"));
    stepSlides.set(slide, {
      parts,
      equations: slide.querySelectorAll("[data-dino-eq]"),
      count: Math.max(1, ...parts.map(part => Number(part.dataset.dinoStep))),
      step: 1,
    });
    // Follow the highlighted code lines only for slides that have been mounted.
    slide.querySelectorAll(".dino-code pre").forEach(pre => {
      const follow = () => {
        const current = pre.querySelector('[aria-current="step"]');
        if (!current || pre.scrollHeight <= pre.clientHeight + 1) return;
        const frame = pre.getBoundingClientRect();
        const line = current.getBoundingClientRect();
        if (line.bottom > frame.bottom - 6) pre.scrollTop += line.bottom - frame.bottom + 12;
        else if (line.top < frame.top + 6) pre.scrollTop -= frame.top - line.top + 12;
      };
      new MutationObserver(() => requestAnimationFrame(follow))
        .observe(pre, { subtree: true, attributes: true, attributeFilter: ["aria-current", "hidden"] });
    });
  }

  function loadMarkup(folder, id, priority = "auto") {
    const key = `${folder}/${id}`;
    if (!stagedMarkup.has(key)) {
      // These fragments are rendered inside the deck, so their relative links
      // resolve against the deck URL.
      const request = fetch(new URL(`${key}.fragment`, baseUrl), { priority })
        .then(response => {
          if (!response.ok) throw new Error(`Unable to load ${key}: ${response.status}`);
          return response.text();
        })
        .catch(error => {
          stagedMarkup.delete(key);
          throw error;
        });
      stagedMarkup.set(key, request);
    }
    return stagedMarkup.get(key);
  }

  function unpack(markup, tag, id) {
    const template = document.createElement("template");
    template.innerHTML = markup;
    const element = template.content.firstElementChild;
    if (template.content.childElementCount !== 1 || element.localName !== tag || element.id !== id) {
      throw new Error(`Invalid ${tag} fragment for ${id}`);
    }
    return element;
  }

  function preloadNextSlide(index) {
    const following = slideList[index + 1];
    if (!following) return;
    const [id] = following;
    // Give the current slide a paint before fetching its neighbor. Keep this as
    // text until it is needed so background fetching cannot trigger DOM work.
    requestAnimationFrame(() => setTimeout(() => {
      if (activeIndex === index && !mountedSlides.has(id)) {
        loadMarkup("slides", id, "low").catch(() => {});
      }
    }, 0));
  }

  const number = (value) => String(value).padStart(2, "0");
  function prepareSlide(slide) {
    if (!initializeSlide) return;
    if (!initialization.has(slide)) {
      const pending = Promise.resolve().then(() => initializeSlide(slide, api)).catch(error => {
        initialization.delete(slide);
        throw error;
      });
      initialization.set(slide, pending);
    }
    return initialization.get(slide);
  }

  const slideHash = index => "#" + encodeURIComponent(slideList[index][0]);

  function connectSlideLink(link, index) {
    link.href = slideHash(index);
    link.addEventListener("click", async (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (await goToSlide(index)) currentSlide().focus({ preventScroll: true });
    });
  }

  const contentsLinks = slideList.map(([, title], index) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    const label = document.createElement("span");
    label.textContent = number(index + 1);
    label.setAttribute("aria-hidden", "true");
    connectSlideLink(link, index);
    link.append(label, title);
    item.append(link);
    contentsList.append(item);
    return link;
  });

  const sectionLinks = slideList.flatMap(([, , section], start) => {
    if (!section) return [];
    const link = document.createElement("a");
    const label = document.createElement("span");
    const count = document.createElement("span");
    count.className = "section-progress-count";
    label.append(section, " ", count);
    link.append(label);
    connectSlideLink(link, start);
    sectionProgress.append(link);
    return [{ link, count, start }];
  });

  function updateSectionProgress(index) {
    sectionLinks.forEach(({ link, count, start }, position) => {
      const end = sectionLinks[position + 1]?.start ?? slideList.length;
      const current = index >= start && index < end;
      const total = end - start;
      const completed = Math.max(0, Math.min(end, index + 1) - start);
      count.textContent = "(" + completed + "/" + total + ")";
      link.style.setProperty("--section-progress", completed / total * 100 + "%");
      if (current) {
        link.setAttribute("aria-current", "location");
        link.scrollIntoView({ block: "nearest", inline: "nearest" });
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function showDiagramStep(slide, step) {
    const state = stepSlides.get(slide);
    state.step = step;
    state.parts.forEach(part => {
      const number = Number(part.dataset.dinoStep);
      part.toggleAttribute("hidden", number > step);
      if (part.closest(".dino-code")) {
        if (number === step) part.setAttribute("aria-current", "step");
        else part.removeAttribute("aria-current");
      }
    });
    state.equations.forEach(equation => {
      equation.hidden = Number(equation.dataset.dinoEq) !== step;
    });
  }

  function updateNavigation() {
    const diagram = stepSlides.get(currentSlide());
    const hasPreviousDiagram = Boolean(diagram) && diagram.step > 1;
    const hasNextDiagram = Boolean(diagram) && diagram.step < diagram.count;
    previous.disabled = activeIndex === 0 && !hasPreviousDiagram;
    next.disabled = activeIndex === slideList.length - 1 && !hasNextDiagram;
    previous.setAttribute("aria-label", hasPreviousDiagram ? "Previous diagram step" : "Previous slide");
    next.setAttribute("aria-label", hasNextDiagram ? "Next diagram step" : "Next slide");
    previous.title = previous.getAttribute("aria-label") + " (Left arrow)";
    next.title = next.getAttribute("aria-label") + " (Right arrow)";
    counter.value = number(activeIndex + 1) + " / " + number(slideList.length);
    counter.setAttribute("aria-label", "Slide " + (activeIndex + 1) + " of " + slideList.length);
    updateSectionProgress(activeIndex);
  }

  function showSlide(index, enteringBackward = false) {
    currentSlide().hidden = true;
    contentsLinks[activeIndex].removeAttribute("aria-current");
    activeIndex = index;
    const slide = currentSlide();
    const diagram = stepSlides.get(slide);
    if (diagram) showDiagramStep(slide, enteringBackward ? diagram.count : 1);
    slide.hidden = false;
    contentsLinks[index].setAttribute("aria-current", "page");
    updateNavigation();
    window.scrollTo(0, 0);
    preloadNextSlide(index);
  }

  function syncLocation() {
    const index = slideList.findIndex((_, position) => slideHash(position) === location.hash);
    goToSlide(Math.max(0, index), false, false);
  }

  async function goToSlide(index, enteringBackward = false, updateHash = true) {
    if (index < 0 || index >= slideList.length) return false;
    closeContents();
    const request = ++navigationRequest;
    loadingSlide = true;
    const [id, title, , outsideStage] = slideList[index];
    status.textContent = "";

    try {
      if (!mountedSlides.has(id)) {
        status.textContent = `Loading ${title}…`;
        const markup = await loadMarkup("slides", id);
        if (request !== navigationRequest) return false;
        stagedMarkup.delete(`slides/${id}`);
        const slide = unpack(markup, "section", id);
        slide.hidden = true;
        if (outsideStage) stage.after(slide);
        else stage.append(slide);
        registerSlide(slide);
      }
      const slide = mountedSlides.get(id);
      const ready = prepareSlide(slide);
      if (ready) await ready;
      if (request !== navigationRequest) return false;
    } catch (error) {
      if (request !== navigationRequest) return false;
      loadingSlide = false;
      status.textContent = `Could not load ${title}. Choose the slide again to retry.`;
      console.error(error);
      return false;
    }
    loadingSlide = false;
    status.textContent = "";
    if (updateHash && location.hash !== slideHash(index)) history.pushState(null, "", slideHash(index));
    showSlide(index, enteringBackward);
    return true;
  }

  function stepPresentation(direction) {
    if (loadingSlide) return;
    const slide = currentSlide();
    const diagram = stepSlides.get(slide);
    if (diagram && diagram.step + direction >= 1 && diagram.step + direction <= diagram.count) {
      closeContents();
      status.textContent = "";
      showDiagramStep(slide, diagram.step + direction);
      updateNavigation();
      return;
    }
    goToSlide(activeIndex + direction, direction < 0);
  }

  function closeContents() {
    popover.hidden = true;
    contentsButton.setAttribute("aria-expanded", "false");
  }

  contentsButton.addEventListener("click", (event) => {
    if (!popover.hidden) {
      closeContents();
      return;
    }
    popover.hidden = false;
    contentsButton.setAttribute("aria-expanded", "true");
    const currentLink = contentsLinks[activeIndex];
    currentLink.scrollIntoView({ block: "nearest" });
    if (event.detail === 0) currentLink.focus({ preventScroll: true });
  });
  contents.addEventListener("focusout", (event) => {
    if (!contents.contains(event.relatedTarget) && event.relatedTarget) closeContents();
  });
  document.addEventListener("pointerdown", (event) => {
    if (!contents.contains(event.target)) closeContents();
  });

  function toggleFullscreen() {
    const transition = document.fullscreenElement
      ? document.exitFullscreen()
      : presentation.requestFullscreen();
    transition.catch(() => {});
  }

  fullscreen.hidden = !document.fullscreenEnabled;
  fullscreen.addEventListener("click", toggleFullscreen);
  document.addEventListener("fullscreenchange", () => {
    fullscreen.setAttribute("aria-label", document.fullscreenElement ? "Exit full screen" : "Enter full screen");
  });

  previous.addEventListener("click", () => stepPresentation(-1));
  next.addEventListener("click", () => stepPresentation(1));
  window.addEventListener("hashchange", syncLocation);
  document.addEventListener("keydown", (event) => {
    if (document.querySelector("dialog[open]")) return;
    if (event.key === "Escape" && !popover.hidden) {
      closeContents();
      contentsButton.focus();
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
        event.target.closest("input, textarea, select, [contenteditable]")) return;
    const steps = { ArrowLeft: -1, PageUp: -1, ArrowRight: 1, PageDown: 1 };
    if (Object.hasOwn(steps, event.key)) {
      event.preventDefault();
      if (!event.repeat) {
        stepPresentation(steps[event.key]);
      }
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      goToSlide(event.key === "Home" ? 0 : slideList.length - 1);
    } else if (event.key.toLowerCase() === "f" && document.fullscreenEnabled && !event.repeat) {
      toggleFullscreen();
    }
  });

  window.scKit = createSceneKit(stepPresentation);
  initializeGist(currentSlide);
  const firstSlide = stage.querySelector(".slide");
  registerSlide(firstSlide);
  showSlide(0);

  if (!location.hash || location.hash === slideHash(0)) {
    const ready = prepareSlide(firstSlide);
    ready?.catch(error => {
      if (currentSlide() === firstSlide) status.textContent = "Could not load the slide controls. Choose the slide again to retry.";
      console.error(error);
    });
  } else {
    syncLocation();
  }
  return api;
}
