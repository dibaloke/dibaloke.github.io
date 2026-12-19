const mobileView = matchMedia('(max-width: 900px), (hover: none) and (pointer: coarse) and (max-height: 600px)');
const actionSelector = '.sc-xp-open, .sc-sg-xp, .sc-lab-open, .sc-hw-open, .sc-map-all, .sc-map-reset';
const actionKey = source => source.dataset.xp || (source.dataset.xs ? `storage-${source.dataset.xs}` : '') || source.dataset.lab || source.dataset.hw || source.classList[0];
const actionSources = layout => {
  const seen = new Set();
  return [...layout.querySelectorAll(actionSelector)].filter(source => {
    const key = actionKey(source);
    if (source.closest('[hidden]') || seen.has(key)) return false;
    seen.add(key); return true;
  });
};
const actionLabel = source => {
  if (source.matches('.sc-lab-open')) return 'Batch sampler';
  if (source.matches('.sc-hw-open')) return 'Hardware photos';
  const text = (source.getAttribute('aria-label') || source.textContent).trim().replace(/^Explain /i, '').replace(/ step by step$/i, '');
  return text.charAt(0).toUpperCase() + text.slice(1);
};
const sourceSignature = sources => JSON.stringify(sources.map(source => [actionKey(source), actionLabel(source)]));
const pressSource = source => {
  source?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  const dialog = document.querySelector('dialog[open]');
  if (dialog && mobileView.matches) {
    // Desktop panels focus their bottom navigation; open mobile panels at the diagram instead.
    dialog.querySelector('.sc-xp-x, .sc-lab-close, .sc-hw .x')?.focus({ preventScroll: true });
    dialog.scrollTop = 0;
  }
};

function syncActions(slide, layout) {
  let bar = layout.querySelector('.training-mobile-actions');
  const sources = actionSources(layout);
  if (!sources.length) { if (bar) { bar.actionSignature = '[]'; if (!bar.hidden) bar.hidden = true; } return bar; }
  if (!bar) {
    bar = document.createElement('div'); bar.className = 'training-mobile-actions';
    bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Explore this slide');
    (layout.querySelector('.dino-figure') || layout.querySelector('.dino-canvas')).after(bar);
  }
  const signature = sourceSignature(sources);
  if (bar.actionSignature !== signature) {
    bar.actionSignature = signature;
    bar.replaceChildren();
    if (slide.id === 'sc-map') {
      const select = document.createElement('select'); select.setAttribute('aria-label', 'Filter map by family');
      select.add(new Option('All families', ''));
      const families = new Map([...slide.querySelectorAll('button[data-fam]')].map(source => [source.dataset.fam, source.textContent.trim()]));
      for (const [value, label] of families) select.add(new Option(label, value));
      select.addEventListener('change', () => {
        const family = select.value;
        if (family) {
          pressSource(slide.querySelector('.sc-map-all'));
          pressSource([...slide.querySelectorAll('button[data-fam]')].find(source => source.dataset.fam === family));
        } else pressSource(slide.querySelector('button[data-fam][aria-pressed="true"]'));
      });
      bar.append(select);
    }
    for (const source of sources) {
      const key = actionKey(source), label = actionLabel(source);
      const button = document.createElement('button'); button.type = 'button';
      button.dataset.mobileAction = key;
      button.setAttribute('aria-label', source.getAttribute('aria-label') || label);
      if (source.hasAttribute('aria-haspopup')) button.setAttribute('aria-haspopup', 'dialog');
      button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14 4h6v6m0-6-7 7M10 20H4v-6m0 6 7-7"/></svg>';
      const text = document.createElement('span'); text.textContent = label; button.append(text);
      // Resolve again on each tap because animated scenes may replace their SVG controls.
      button.addEventListener('click', () => pressSource(actionSources(layout).find(current => actionKey(current) === key)));
      bar.append(button);
    }
  }
  if (bar.hidden) bar.hidden = false;
  const select = bar.querySelector('select');
  if (select) select.value = slide.querySelector('button[data-fam][aria-pressed="true"]')?.dataset.fam || '';
  return bar;
}

function fitMobileSlide() {
  if (!mobileView.matches) return;
  const slide = document.querySelector('.slide:not([hidden])');
  const layout = slide?.querySelector('.dino-layout, .ssl-layout');
  if (!layout) return;
  const navigation = document.querySelector('.controls .pagination');
  const limit = navigation ? navigation.getBoundingClientRect().top - 16 : innerHeight - 82;
  const actions = syncActions(slide, layout);
  const actionSpace = actions && !actions.hidden ? actions.getBoundingClientRect().height + (parseFloat(getComputedStyle(layout).rowGap) || 0) : 0;
  const figure = layout.querySelector('.dino-figure');
  if (figure) {
    figure.style.removeProperty('--training-mobile-figure-width');
    const svg = [...figure.querySelectorAll('svg.ddp-scene')].find(scene => scene.getClientRects().length);
    if (svg) {
      const box = figure.getBoundingClientRect(), scene = svg.getBoundingClientRect();
      const room = Math.max(1, limit - actionSpace - box.top - scrollY - box.height + scene.height);
      if (scene.height > room) {
        figure.style.setProperty('--training-mobile-figure-width', `${Math.max(1, scene.width * room / scene.height + box.width - scene.width)}px`);
      }
    }
  } else {
    // The recap map uses a CSS canvas rather than the SVG figure layout.
    const canvas = layout.querySelector('.dino-canvas');
    if (canvas) {
      layout.style.removeProperty('--training-mobile-d');
      const box = canvas.getBoundingClientRect();
      const unit = parseFloat(getComputedStyle(canvas).getPropertyValue('--d'));
      const width = box.width / unit, height = box.height / unit;
      const scale = Math.min(layout.clientWidth / width, (limit - actionSpace - box.top - scrollY) / height);
      layout.style.setProperty('--training-mobile-d', `${Math.max(.01, scale)}px`);
    }
  }
  const panel = layout.querySelector('div.dino-side > .dino-eqs');
  slide.classList.toggle('training-mobile-explanations', !!panel);
  if (panel) {
    const box = panel.getBoundingClientRect();
    slide.classList.toggle('training-mobile-explanations', box.height > 0 && box.bottom + scrollY <= limit);
  }
}

let frame = 0;
const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(fitMobileSlide); };
addEventListener('resize', schedule);
addEventListener('load', schedule);
addEventListener('hashchange', schedule);
mobileView.addEventListener('change', schedule);
if (window.visualViewport) visualViewport.addEventListener('resize', schedule);
if (document.fonts) document.fonts.ready.then(schedule);
new MutationObserver(records => {
  if (!mobileView.matches) return;
  if (records.some(record => record.type === 'attributes' && record.target.closest?.('.slide'))) { schedule(); return; }
  // Animated scenes replace SVG groups. Refit only if the available actions change,
  // so animation frames with the same controls do not trigger layout measurements.
  if (records.some(record => record.target.closest?.('.slide:not([hidden])'))) {
    const layout = document.querySelector('.slide:not([hidden]) :is(.dino-layout, .ssl-layout)');
    if (layout && sourceSignature(actionSources(layout)) !== (layout.querySelector('.training-mobile-actions')?.actionSignature || '[]')) schedule();
  }
}).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'aria-current', 'aria-pressed'] });
schedule();
