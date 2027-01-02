(() => {
  // RESP:KIT  scroll a card column only when it overflows, and keep the current card in view
  const mobileView = matchMedia('(max-width: 900px), (hover: none) and (pointer: coarse) and (max-height: 600px)');
  const panelLabels = {
    'pj-dialog': 'Projection head', 'ntx-dialog': 'Contrastive loss',
    'cs-why-dialog': 'Centering & sharpening', 'kde-why-dialog': 'Kernel density',
    'sk-dialog': 'Sinkhorn–Knopp', 'koleo-dialog': 'KoLeo',
    'rrc-why-dialog': 'Resized crops', 'rg-why-dialog': 'Why registers?',
    'moco-neg-dialog': 'Negative examples', 'vq-dialog': 'VQ-KD tokenizer',
    'dv-dialog': 'dVAE tokenizer', 'mw-dialog': 'Multiway routing',
    'gram-dialog': 'Gram loss', 'sg-dialog': 'Sigmoid loss',
    'ijq-dialog': 'Predictor queries', 'vx-stg': 'Straight-through gradient',
    'vx-cocac': 'Similarity matrix', 'vx-cocav': 'Decoder outputs',
    'vx-contrastive': 'Contrastive learning', 'vx-clustering': 'Clustering & prototypes',
    'vx-redundancy': 'Redundancy reduction', 'vx-masked': 'Masked modeling',
    'vx-distill': 'Self-distillation', 'vx-ijmask': 'Block sampling',
    'vx-ijpred': 'Predictor', 'vx-ijloss': 'Prediction loss', 'vx-sigreg': 'SIGReg', 'vx-ljviews': 'Eight views', 'vx-ljpred': 'Prediction loss', 'vx-ljwhy': 'Why a Gaussian?', 'vx-ljdir': 'Random directions', 'vx-ljcf': 'Characteristic function', 'vx-ljfo': 'Fourier view', 'vx-ljep': 'Epps–Pulley test', 'vx-ljlam': 'Both losses', 'vx-dhead': 'Projection head'
  };
  const panelLabel = (button, id) => {
    if (id.startsWith('vx-ema-')) return 'EMA update';
    if (id === 'vr-dialog') return ['Invariance', 'Variance', 'Covariance'][Number(button.dataset.vrStep) - 1];
    if (id === 'pool-dialog') return button.dataset.mode === 'gen' ? 'Generative pooler' : 'Contrastive pooler';
    if (id === 'vx-ijenc') return button.dataset.vxPage === '1' ? 'Target encoder' : 'Context encoder';
    if (id === 'vx-lin') return button.dataset.vxPage === '2' ? 'Output projection' : 'Patch embedding';
    if (id === 'vx-mpe') return button.dataset.vxPage === '3' ? 'Decoder positions' : 'Positional embeddings';
    return panelLabels[id] || button.getAttribute('aria-label') || button.textContent.trim();
  };
  const syncMobilePanels = (slide, layout) => {
    let bar = layout.querySelector('.ssl-mobile-panels');
    const seen = new Set();
    const sources = [...layout.querySelectorAll('.dino-canvas button[aria-haspopup="dialog"], .dino-canvas button[data-vx-open]')].filter(button => {
      if (button.closest('[hidden]') || button.disabled) return false;
      const id = button.dataset.vxOpen || button.getAttribute('aria-controls');
      const key = JSON.stringify([id, button.dataset.vxPage, button.dataset.vrStep, button.dataset.mode]);
      if (!id || seen.has(key)) return false;
      seen.add(key); return true;
    });
    if (!sources.length) { if (bar && !bar.hidden) bar.hidden = true; return bar; }
    if (!bar) {
      bar = document.createElement('div'); bar.className = 'ssl-mobile-panels';
      bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Explore slide details');
      const canvas = layout.querySelector('.dino-canvas');
      (canvas.closest('.dino-figure') || canvas).after(bar);
    }
    const signature = JSON.stringify(sources.map(button => [...button.attributes].map(a => [a.name, a.value])));
    if (bar.panelSignature !== signature) {
      bar.panelSignature = signature;
      bar.replaceChildren(...sources.map(source => {
        const button = document.createElement('button'); button.type = 'button'; button.className = 'ssl-panel-button';
        for (const name of ['aria-controls', 'data-vx-open', 'data-vx-page', 'data-vr-step', 'data-mode']) {
          if (source.hasAttribute(name)) button.setAttribute(name, source.getAttribute(name));
        }
        const id = source.dataset.vxOpen || source.getAttribute('aria-controls');
        const label = panelLabel(source, id);
        button.setAttribute('aria-haspopup', 'dialog');
        button.setAttribute('aria-label', source.getAttribute('aria-label') || label);
        button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14 4h6v6m0-6-7 7M10 20H4v-6m0 6 7-7"/></svg>';
        const text = document.createElement('span'); text.textContent = label; button.append(text);
        return button;
      }));
    }
    if (bar.hidden) bar.hidden = false;
    return bar;
  };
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
    let L = s.querySelector(mobileView.matches ? '.dino-layout, .ssl-layout' : '.dino-layout'), generic = false;
    if (!L) { const kids = [...s.children].filter(c => !/^(H1|H2|H3|HEADER|SCRIPT|STYLE)$/.test(c.tagName) && c.getBoundingClientRect().height > 100); L = kids[kids.length - 1]; generic = true; }
    if (!L) return;
    if (mobileView.matches) {
      L.style.scale = '';
      const navigation = document.querySelector('.controls .pagination');
      const limit = navigation ? navigation.getBoundingClientRect().top - 16 : innerHeight - 82;
      const actions = syncMobilePanels(s, L);
      const actionSpace = actions && !actions.hidden ? actions.getBoundingClientRect().height + (parseFloat(getComputedStyle(L).rowGap) || 0) : 0;
      const canvas = L.querySelector('.dino-canvas');
      if (canvas) {
        L.style.removeProperty('--ssl-mobile-d');
        const figure = canvas.closest('.dino-figure') || canvas;
        const box = figure.getBoundingClientRect(), art = canvas.getBoundingClientRect();
        const height = parseFloat(getComputedStyle(canvas).getPropertyValue('--ch'));
        const widthScale = (L.clientWidth - box.width + art.width) / 1536;
        const heightScale = (limit - actionSpace - box.top - scrollY - box.height + art.height) / height;
        L.style.setProperty('--ssl-mobile-d', `${Math.max(.01, Math.min(widthScale, heightScale))}px`);
      }
      const panel = s.querySelector('div.dino-side > .dino-eqs');
      s.classList.toggle('ssl-mobile-explanations', !!panel);
      if (panel) {
        panel.classList.remove(...LV, 'rk-more', 'rk-less');
        panel.querySelectorAll('.rk-fold').forEach(card => card.classList.remove('rk-fold'));
        const card = panel.getBoundingClientRect();
        s.classList.toggle('ssl-mobile-explanations', card.height > 0 && card.bottom + scrollY <= limit);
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
  new MutationObserver((ms) => { if (ms.some(m => m.target.closest && m.target.closest('.slide:not([hidden])'))) later(); })
    .observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden', 'aria-current'] });
  later();
})();
