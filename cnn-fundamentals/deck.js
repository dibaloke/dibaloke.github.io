import { startDeck } from "/assets/js/project-deck.js";
import { initialize as initializeMap } from "./scenes/map.js";
import { loadMath } from "./scenes/kit.js";

const slideList = [
  ["cn-map", "Eight axes of block design", "Map"],
  ["cn-conv", "The convolution operation", "Convolution"],
  ["cn-bank", "A filter bank", "Filter bank"],
  ["cn-pw", "1 × 1 convolution", "Point-wise"],
  ["cn-dws", "Depth-wise separable convolution", "Depth-wise separable"],
  ["cn-terms", "Stem, bottleneck, expansion", "Terminology"],
  ["cn-spd", "Stride, padding, dilation", "Kernel placement"],
  ["cn-deform", "Deformable convolution", "Deformable"],
  ["cn-rf", "Receptive field", "Receptive field"],
  ["cn-fmap", "Feature maps of a trained network", "Feature maps"],
  ["cn-group", "Grouped convolution", "Groups"],
  ["cn-shuffle", "Channel shuffle", "Channel shuffle"],
  ["cn-inc", "The Inception block", "Inception"],
  ["cn-res", "The residual add", "Residual"],
  ["cn-bneck", "The bottleneck block", "Bottleneck"],
  ["cn-inv", "The inverted bottleneck", "Inverted bottleneck"],
  ["cn-cnx", "From inverted bottleneck to ConvNeXt", "ConvNeXt"],
  ["cn-ghost", "Ghost module", "Ghost"],
  ["cn-dense", "Dense connectivity", "Dense"],
  ["cn-csp", "Cross-stage partial connections", "Cross-stage"],
  ["cn-up", "Upsampling", "Upsampling"],
  ["cn-ps", "Pixel shuffle and unshuffle", "Pixel shuffle"],
  ["cn-unet", "U-Net", "U-Net"],
  ["cn-unetpp", "U-Net++", "U-Net++"],
  ["cn-fpn", "Feature pyramid", "FPN"],
  ["cn-aspp", "ASPP: atrous spatial pyramid pooling", "ASPP"],
  ["cn-share", "One kernel, every place", "Weight sharing"],
  ["cn-why", "Why convolutions suit images", "Properties"],
  ["cn-head", "Into the classifier", "Classifier head"],
  ["cn-unfold", "Convolution as a matrix product", "Unfold"],
  ["cn-se", "Squeeze-and-excitation", "SE"],
  ["cn-cha", "Channel attention", "Channel attention"],
  ["cn-spa", "Spatial attention", "Spatial attention"],
  ["cn-cbam", "CBAM", "CBAM"],
  ["cn-eca", "Efficient channel attention", "ECA"],
  ["cn-coord", "Coordinate attention", "Coordinate attention"],
  ["cn-stab", "Stabilization", "Stabilization"],
  ["cn-rep", "Structural reparameterization", "Reparameterization"],
  ["cn-cam", "CAM", "Explainability"],
  ["cn-gradcam", "Grad-CAM", ""],
  ["cn-gclayer", "Grad-CAM: which layer?", ""],
  ["cn-guided", "Guided Grad-CAM", ""],
  ["cn-camvar", "Grad-CAM++ and Score-CAM", ""],
  ["cn-sanity", "Sanity check", ""],
  ["cn-delins", "Deletion and insertion", ""],
  ["cn-vgg", "VGG-16, end to end", "VGG"],
  ["cn-resnet", "ResNet-50, end to end", "ResNet"],
  ["cn-googlenet", "GoogLeNet, end to end", "GoogLeNet"],
  ["cn-mobilenetv2", "MobileNetV2, end to end", "MobileNetV2"],
  ["cn-xception", "Xception, end to end", "Xception"],
  ["cn-densenet", "DenseNet-121, end to end", "DenseNet"],
  ["cn-convnext", "ConvNeXt-T, end to end", "ConvNeXt"],
  ["cn-senet", "SENet, end to end", "SENet"],
  ["cn-efficientnet", "EfficientNet, B0 to B7", "EfficientNet"],
];
const availableSlides = new Set(slideList.map(([id]) => id));
const sceneModules = {
  "cn-conv": () => import("./scenes/convolution.js"),
  "cn-bank": () => import("./scenes/filter-bank.js"),
  "cn-pw": () => import("./scenes/pointwise-depthwise.js"), "cn-dws": () => import("./scenes/pointwise-depthwise.js"),
  "cn-terms": () => import("./scenes/block-terms.js"),
  "cn-spd": () => import("./scenes/kernel-settings.js"), "cn-rf": () => import("./scenes/kernel-settings.js"),
  "cn-group": () => import("./scenes/groups-residual.js"), "cn-res": () => import("./scenes/groups-residual.js"),
  "cn-up": () => import("./scenes/upsampling-sharing.js"), "cn-share": () => import("./scenes/upsampling-sharing.js"),
  "cn-head": () => import("./scenes/classifier.js"), "cn-unfold": () => import("./scenes/classifier.js"), "cn-se": () => import("./scenes/classifier.js"),
  "cn-bneck": () => import("./scenes/bottleneck.js"), "cn-inv": () => import("./scenes/bottleneck.js"),
  "cn-cha": () => import("./scenes/attention.js"), "cn-spa": () => import("./scenes/attention.js"), "cn-cbam": () => import("./scenes/attention.js"), "cn-eca": () => import("./scenes/attention.js"), "cn-coord": () => import("./scenes/attention.js"),
  "cn-inc": () => import("./scenes/inception-dense.js"), "cn-dense": () => import("./scenes/inception-dense.js"),
  "cn-unet": () => import("./scenes/unet.js"), "cn-unetpp": () => import("./scenes/unet.js"),
  "cn-ghost": () => import("./scenes/ghost-pyramid.js"), "cn-fpn": () => import("./scenes/ghost-pyramid.js"),
  "cn-why": () => import("./scenes/convolution-properties.js"),
  "cn-ps": () => import("./scenes/pixel-shuffle.js"),
  "cn-shuffle": () => import("./scenes/channel-shuffle.js"),
  "cn-deform": () => import("./scenes/deformable.js"),
  "cn-csp": () => import("./scenes/partial-pyramid.js"), "cn-aspp": () => import("./scenes/partial-pyramid.js"),
  "cn-stab": () => import("./scenes/stabilization.js"),
  "cn-rep": () => import("./scenes/reparameterization.js"),
  "cn-cnx": () => import("./scenes/convnext.js"),
  "cn-fmap": () => import("./scenes/feature-maps.js"),
  "cn-cam": () => import("./scenes/cam.js"),
  "cn-gradcam": () => import("./scenes/gradcam.js"),
  "cn-gclayer": () => import("./scenes/gradcam-layers.js"),
  "cn-guided": () => import("./scenes/guided-gradcam.js"),
  "cn-camvar": () => import("./scenes/cam-variants.js"),
  "cn-sanity": () => import("./scenes/sanity-check.js"),
  "cn-delins": () => import("./scenes/deletion-insertion.js"),
  "cn-vgg": () => import("./scenes/vgg.js"),
  "cn-resnet": () => import("./scenes/resnet.js"),
  "cn-googlenet": () => import("./scenes/googlenet.js"),
  "cn-mobilenetv2": () => import("./scenes/mobilenetv2.js"),
  "cn-xception": () => import("./scenes/xception.js"),
  "cn-densenet": () => import("./scenes/densenet.js"),
  "cn-convnext": () => import("./scenes/convnext-network.js"),
  "cn-senet": () => import("./scenes/senet.js"),
  "cn-efficientnet": () => import("./scenes/efficientnet.js"),
};

function initializeSlide(slide) {
  if (slide.id === "cn-map") {
    initializeMap(slide, availableSlides);
    return;
  }
  const modules = [sceneModules[slide.id]()];
  if (slide.id === "cn-pw") modules.push(import("./scenes/convolution.js"));
  return Promise.all([loadMath(), ...modules]).then(([, ...scenes]) => {
    scenes.forEach(scene => scene.initialize(slide));
  });
}

startDeck({ slideList, baseUrl: import.meta.url, initializeSlide });

/* CN:Z the section bar at the top. The deck has many sections, so the bar is a strip that scrolls: the current section is kept in the middle (it glides there when the slide changes),
   the ends fade where more sections lie beyond, and the wheel or a drag moves the strip by hand. The Contents button still lists everything. */
(() => {
  const nav = document.getElementById("section-progress");
  if (!nav) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const edges = () => { const more = nav.scrollWidth - nav.clientWidth; nav.style.setProperty("--cn-fl", nav.scrollLeft > 6 ? "64px" : "0px"); nav.style.setProperty("--cn-fr", nav.scrollLeft < more - 6 ? "64px" : "0px"); };
  const centre = smooth => { nav.querySelectorAll("a").forEach(a => { if (!a._cn) { a._cn = 1; a.scrollIntoView = () => {}; } });      // the strip does its own scrolling
    const a = nav.querySelector('a[aria-current="location"]'); if (!a) { edges(); return; }
    const x = Math.max(0, Math.min(nav.scrollWidth - nav.clientWidth, a.offsetLeft + a.offsetWidth / 2 - nav.clientWidth / 2));
    nav.scrollTo({left: x, behavior: smooth && !still.matches ? "smooth" : "auto"}); edges(); };
  let last = null;
  new MutationObserver(() => { const a = nav.querySelector('a[aria-current="location"]'); if (a !== last) { const first = last === null; last = a; centre(!first); } })
    .observe(nav, {subtree: true, childList: true, attributes: true, attributeFilter: ["aria-current"]});
  nav.addEventListener("scroll", edges, {passive: true});
  nav.addEventListener("wheel", e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && nav.scrollWidth > nav.clientWidth) { nav.scrollLeft += e.deltaY; e.preventDefault(); } }, {passive: false});
  window.addEventListener("resize", () => centre(false));
  last = nav.querySelector('a[aria-current="location"]'); centre(false); setTimeout(() => centre(false), 60);
})();

(() => {
  // RESP:KIT  scroll a card column only when it overflows, and keep the current card in view
  const mobileView = matchMedia('(max-width: 900px), (hover: none) and (pointer: coarse) and (max-height: 600px)');
  const cols = () => document.querySelectorAll('.slide:not([hidden]) div.dino-side > .dino-eqs');
  const LV = ['rk-t1', 'rk-t2', 'rk-t3', 'rk-compact', 'rk-scroll'];
  const fit = (q) => {
    q.classList.remove(...LV, 'rk-more', 'rk-less');
    const cards = [...q.children].filter(c => c.matches('.dino-eq'));
    cards.forEach(c => c.classList.remove('rk-fold'));
    const over = () => q.scrollHeight - q.clientHeight > 2;
    if (!over()) { q.scrollTop = 0; return; }
    let ok = false;
    for (const lv of ['rk-t1', 'rk-t2']) { q.classList.add(lv); if (!over()) { ok = true; break; } }
    const act = cards.filter(c => !c.hidden).pop();
    if (!ok && act && cards.length > 1) {
      q.classList.add('rk-compact'); const ai = cards.indexOf(act);
      for (const c of [...cards.slice(ai + 1).reverse(), ...cards.slice(0, ai)]) {
        if (!c.getClientRects().length) continue; c.classList.add('rk-fold'); if (!over()) { ok = true; break; } }
    }
    if (!ok) { q.classList.add('rk-t3'); ok = !over(); }
    if (!ok) q.classList.add('rk-scroll');
    if (!q.classList.contains('rk-scroll')) return;
    const cur = cards.filter(c => !c.hidden && c.getClientRects().length).pop();
    if (cur) {
      const qr = q.getBoundingClientRect(), cr = cur.getBoundingClientRect();
      const top = cr.top - qr.top + q.scrollTop, bot = top + cr.height, h = q.clientHeight;
      let t = q.scrollTop;
      if (cr.height > h || top < t) t = top - 2; else if (bot > t + h) t = bot - h + 4;
      q.style.scrollBehavior = 'auto'; q.scrollTop = Math.max(0, t); q.style.scrollBehavior = '';
    }
    more(q);
    if (!q.rkBound) { q.rkBound = 1; q.addEventListener('scroll', () => more(q), { passive: true }); }
  };
  const more = (q) => { const on = q.classList.contains('rk-scroll');
    q.classList.toggle('rk-more', on && q.scrollTop + q.clientHeight < q.scrollHeight - 3); q.classList.toggle('rk-less', on && q.scrollTop > 3); };
  // The figure + text layout must end above the bottom bar (pager, caption). On short screens the figure's fixed
  // chrome can push it lower; then the whole layout is scaled down from its top edge, never below 0.78.
  const bars = () => [...document.querySelectorAll('footer.controls > *, .sc-gist')].filter(b => {
    const cs = getComputedStyle(b); const r = b.getBoundingClientRect();
    return cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > 0.05 && r.width > 4 && r.height > 4 && r.top > innerHeight * 0.55 && b.textContent.trim() !== ''; });
  const fitLayout = () => {
    const s = document.querySelector('.slide:not([hidden])'); if (!s) return;
    // the slide's main block: the figure + text layout, or else its last large block below the heading
    let L = s.querySelector('.dino-layout'), generic = false;
    if (!L) { const kids = [...s.children].filter(c => !/^(H1|H2|H3|HEADER|SCRIPT|STYLE)$/.test(c.tagName) && c.getBoundingClientRect().height > 100); L = kids[kids.length - 1]; generic = true; }
    if (!L) return;
    if (mobileView.matches) {
      // Fit the figure to the available mobile viewport. Add the explanation when
      // the whole card fits in the spare height above the fixed navigation.
      L.style.scale = '';
      const navigation = document.querySelector('.controls .pagination');
      const limit = navigation ? navigation.getBoundingClientRect().top - 16 : innerHeight - 82;
      const figure = L.querySelector('.walk-figure');
      if (figure) {
        figure.style.removeProperty('--cn-mobile-figure-width');
        const svg = [...figure.querySelectorAll('svg.ddp-scene')].find(scene => scene.getClientRects().length);
        if (svg) {
          const box = figure.getBoundingClientRect(), scene = svg.getBoundingClientRect();
          const chrome = box.height - scene.height;
          const room = Math.max(1, limit - box.top - scrollY - chrome);
          if (scene.height > room) {
            const width = scene.width * room / scene.height + box.width - scene.width;
            figure.style.setProperty('--cn-mobile-figure-width', `${Math.max(1, width)}px`);
          }
        }
      }
      const panel = s.querySelector('.dino-side > .dino-eqs');
      s.classList.toggle('cn-mobile-explanations', !!panel && !s.classList.contains('cn-wide'));
      if (panel && !s.classList.contains('cn-wide')) {
        panel.classList.remove(...LV, 'rk-more', 'rk-less');
        panel.querySelectorAll('.rk-fold').forEach(card => card.classList.remove('rk-fold'));
        const card = panel.getBoundingClientRect();
        s.classList.toggle('cn-mobile-explanations', card.height > 0 && card.bottom + scrollY <= limit);
      }
      return;
    }
    const key = innerWidth + 'x' + innerHeight + ':' + s.id;
    if (L.rkKey !== key) { L.rkKey = key; L.rkMin = 1; }
    L.style.scale = '';
    const lr = L.getBoundingClientRect(); if (!lr.height) return;
    const shown = (e) => { const cs = getComputedStyle(e); return cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > 0.05 && cs.position !== 'fixed'; };
    const boxed = (e) => { const cs = getComputedStyle(e); return (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') || parseFloat(cs.borderBottomWidth) > 0 || cs.boxShadow !== 'none'; };
    let bot = generic && !boxed(L) ? lr.top : lr.bottom;
    const parts = generic ? [...L.children].flatMap(c => [c, ...c.children]) : [...L.children];
    for (const c of parts) { if (!shown(c)) continue; const r = c.getBoundingClientRect(); if (r.height) bot = Math.max(bot, r.bottom); }
    let limit = innerHeight - 6;
    for (const b of bars()) { const r = b.getBoundingClientRect(); if (r.right > lr.left + 2 && r.left < lr.right - 2) limit = Math.min(limit, r.top - 8); }
    let k = bot - limit > 1 ? Math.max(0.78, (limit - lr.top) / (bot - lr.top)) : 1;
    k = Math.min(k, L.rkMin); L.rkMin = k;
    if (k < 0.999) { L.style.transformOrigin = '50% 0'; L.style.scale = k.toFixed(4); }
  };
  const step = () => { fitLayout(); if (!mobileView.matches) cols().forEach(fit); };
  let raf = 0; const all = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(step); };
  const later = () => { all(); setTimeout(all, 380); setTimeout(all, 900); };
  addEventListener('resize', all); addEventListener('hashchange', later);
  if (window.visualViewport) visualViewport.addEventListener('resize', all);
  addEventListener('load', later); if (document.fonts) document.fonts.ready.then(later);
  new MutationObserver((ms) => { if (ms.some(m => m.target.closest && m.target.closest('.slide'))) { step(); later(); } })
    .observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden', 'aria-current'] });
  later();
})();
