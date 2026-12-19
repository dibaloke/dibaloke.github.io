const mobileView = matchMedia('(max-width: 900px), (hover: none) and (pointer: coarse) and (max-height: 600px)');
const sourceInputs = new Map();
const press = source => source?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));

function restoreInputs() {
  for (const [source, attributes] of sourceInputs) {
    for (const [name, value] of Object.entries(attributes)) {
      if (value === null) source.removeAttribute(name); else source.setAttribute(name, value);
    }
  }
  sourceInputs.clear();
}

function syncInputValues(slide) {
  slide.querySelectorAll('.llm-mobile-field input').forEach(input => {
    const source = document.getElementById(input.dataset.sourceId);
    if (source && input.value !== source.value) input.value = source.value;
  });
}

function syncControls(slide, layout) {
  let bar = layout.querySelector('.llm-mobile-controls');
  const inputs = [...layout.querySelectorAll('input.tkv-input')].filter(source => !source.closest('[hidden]'));
  const map = !!slide.querySelector('.sc-map-all');
  if (!map && !inputs.length) { if (bar && !bar.hidden) bar.hidden = true; return bar; }
  if (!bar) {
    bar = document.createElement('div'); bar.className = 'llm-mobile-controls';
    bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Interactive slide controls');
    (layout.querySelector('.dino-figure') || layout.querySelector('.dino-canvas')).after(bar);
  }
  // Keep the small fields as visual references; the editors below are accessible on phones.
  for (const source of inputs) {
    if (!sourceInputs.has(source)) sourceInputs.set(source, { tabindex: source.getAttribute('tabindex'), 'aria-hidden': source.getAttribute('aria-hidden') });
    source.tabIndex = -1; source.setAttribute('aria-hidden', 'true');
  }
  const signature = JSON.stringify([map, inputs.map(source => source.id)]);
  if (bar.controlSignature !== signature) {
    bar.controlSignature = signature; bar.replaceChildren();
    for (const source of inputs) {
      const label = document.createElement('label'); label.className = 'llm-mobile-field';
      const caption = document.createElement('span'); caption.textContent = source.getAttribute('aria-label') || 'Text to try';
      const input = document.createElement('input'); input.type = 'text'; input.dataset.sourceId = source.id;
      input.value = source.value; input.spellcheck = false; input.autocomplete = 'off';
      if (source.hasAttribute('maxlength')) input.maxLength = source.maxLength;
      input.addEventListener('input', () => { source.value = input.value; source.dispatchEvent(new Event('input', { bubbles: true })); });
      label.append(caption, input); bar.append(label);
    }
    if (map) {
      const select = document.createElement('select'); select.setAttribute('aria-label', 'Filter map by family');
      select.add(new Option('All families', ''));
      const families = new Map([...slide.querySelectorAll('button[data-fam]')].map(source => [source.dataset.fam, source.textContent.trim()]));
      for (const [value, label] of families) select.add(new Option(label, value));
      select.addEventListener('change', () => {
        const family = select.value;
        if (family) {
          press(slide.querySelector('.sc-map-all'));
          press([...slide.querySelectorAll('button[data-fam]')].find(source => source.dataset.fam === family));
        } else press(slide.querySelector('button[data-fam][aria-pressed="true"]'));
      });
      bar.append(select);
      for (const className of ['sc-map-all', 'sc-map-reset']) {
        const source = slide.querySelector(`.${className}`);
        const button = document.createElement('button'); button.type = 'button'; button.dataset.mapAction = className;
        button.textContent = source.textContent.trim();
        button.addEventListener('click', () => press(source)); bar.append(button);
      }
    }
  }
  if (bar.hidden) bar.hidden = false;
  syncInputValues(slide);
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
  const controls = syncControls(slide, layout);
  const controlSpace = controls && !controls.hidden ? controls.getBoundingClientRect().height + (parseFloat(getComputedStyle(layout).rowGap) || 0) : 0;
  const figure = layout.querySelector('.dino-figure');
  if (figure) {
    figure.style.removeProperty('--llm-mobile-figure-width');
    const svg = [...figure.querySelectorAll('svg.ddp-scene')].find(scene => scene.getClientRects().length);
    if (svg) {
      const box = figure.getBoundingClientRect(), scene = svg.getBoundingClientRect();
      const room = Math.max(1, limit - controlSpace - box.top - scrollY - box.height + scene.height);
      if (scene.height > room) figure.style.setProperty('--llm-mobile-figure-width', `${Math.max(1, scene.width * room / scene.height + box.width - scene.width)}px`);
    }
  } else {
    const canvas = layout.querySelector('.dino-canvas');
    if (canvas) {
      layout.style.removeProperty('--llm-mobile-d');
      const box = canvas.getBoundingClientRect();
      const unit = parseFloat(getComputedStyle(canvas).getPropertyValue('--d'));
      const scale = Math.min(layout.clientWidth / (box.width / unit), (limit - controlSpace - box.top - scrollY) / (box.height / unit));
      layout.style.setProperty('--llm-mobile-d', `${Math.max(.01, scale)}px`);
    }
  }
  const panel = layout.querySelector('div.dino-side > .dino-eqs');
  slide.classList.toggle('llm-mobile-explanations', !!panel);
  if (panel) {
    const box = panel.getBoundingClientRect();
    slide.classList.toggle('llm-mobile-explanations', box.height > 0 && box.bottom + scrollY <= limit);
  }
}

let frame = 0;
const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(fitMobileSlide); };
const resize = () => { if (!mobileView.matches) restoreInputs(); schedule(); };
addEventListener('resize', resize);
addEventListener('load', schedule);
addEventListener('hashchange', schedule);
mobileView.addEventListener('change', resize);
if (window.visualViewport) visualViewport.addEventListener('resize', schedule);
if (document.fonts) document.fonts.ready.then(schedule);
new MutationObserver(records => {
  if (!mobileView.matches) return;
  if (records.some(record => record.type === 'attributes' && record.target.closest?.('.slide'))) { schedule(); return; }
  // Tokenizer presets update the original field and SVG without firing an input event.
  const slide = document.querySelector('.slide:not([hidden])');
  if (slide && records.some(record => record.target.closest?.('.slide:not([hidden])'))) syncInputValues(slide);
}).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'aria-current', 'aria-pressed'] });
schedule();
