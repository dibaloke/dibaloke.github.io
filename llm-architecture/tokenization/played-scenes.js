export function initializePlayedScenes(slide) {
  const K = window.scKit;
  if (!K) return;
  const TONE = {b: ["#edf3fc", "#9fb6d6", "#2f4f7f", "#426da9"], t: ["#ecf7f5", "#a9d3cf", "#287a78", "#348b88"], a: ["#fbf3e9", "#dcc1a1", "#8f6126", "#b98343"],
                p: ["#f3eef9", "#c2b2d5", "#6a4a96", "#8565ac"], r: ["#fbe9df", "#e0b8a4", "#a8532f", "#a8532f"], n: ["#f4f7fb", "#d6deea", "#253850", "#718198"]};
  const {cl, ease, f1, sans, mono, INK, MUTED} = K;
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (p, a, b) => cl((p - a) / (b - a));              // the share of a move spent between a and b
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  /* a token drawn as a tile; ring: 0..1 marks it as part of the pair being merged */
  const tile = (x, y, w, h, s, tone, size, op = 1, ring = 0) => {
    const [light, edge, dark] = TONE[tone], A = TONE.a;
    return `<g opacity="${f1(op * 100) / 100}"><rect x="${f1(x)}" y="${f1(y + 2)}" width="${f1(w)}" height="${h}" rx="9" fill="${TONE[tone][3]}" opacity=".12"/>`
      + `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${h}" rx="9" fill="${light}" stroke="${edge}" stroke-width="1.4"/>`
      + (ring > 0 ? `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${h}" rx="9" fill="${A[0]}" stroke="${A[3]}" stroke-width="2.2" opacity="${f1(ring * 100) / 100}"/>` : "")
      + `<text class="ddp-mono" x="${f1(x + w / 2)}" y="${f1(y + h / 2 + size * .35)}" text-anchor="middle" style="font-size:${size}px;font-weight:600;fill:${ring > .5 ? A[2] : dark}">${esc(s)}</text></g>`;
  };
  /* one word as a row of token tiles, on its way from the segmentation tb to ta (e: 0..1); pair is the merge in hand */
  const wordRow = (x0, y, tb, ta, e, pair, hi, U = 32, G = 6, h = 40, size = 20) => {
    const wide = s => s.length * U + (s.length - 1) * G;
    let o = "", xb = x0, xa = x0, i = 0;
    ta.forEach(tok => {
      const joined = pair && i + 1 < tb.length && tb[i] === pair.a && tb[i + 1] === pair.b && tok === pair.a + pair.b && tok !== tb[i];
      if (joined) {
        const wa = wide(tb[i]), wb = wide(tb[i + 1]), x = lerp(xb, xa, e);
        if (e < 1) o += tile(x, y, wa, h, tb[i], tb[i].length > 1 ? "t" : "b", size, 1 - e, hi) + tile(x + wa + G, y, wb, h, tb[i + 1], tb[i + 1].length > 1 ? "t" : "b", size, 1 - e, hi);
        if (e > 0) o += tile(x, y, wide(tok), h, tok, "t", size, e);
        xb += wa + wb + 2 * G; i += 2;
      } else {
        o += tile(lerp(xb, xa, e), y, wide(tok), h, tok, tok.length > 1 ? "t" : "b", size);
        xb += wide(tok) + G; i += 1;
      }
      xa += wide(tok) + G;
    });
    return o;
  };
  const mergeWord = (w, p) => { const out = []; for (let i = 0; i < w.length; i++) { if (i + 1 < w.length && w[i] === p.a && w[i + 1] === p.b) { out.push(p.a + p.b); i++; } else out.push(w[i]); } return out; };
  const statTile = (id, x, y, w, cap) => K.card(id, x, y, w, 104) + sans(x + 18, y + 27, cap, 13, MUTED)
    + `<text class="ddp-label big" x="${x + 18}" y="${y + 70}" style="font-size:36px;fill:${INK}"></text><text class="ddp-small sub" x="${x + 18}" y="${y + 92}" style="font-size:12.5px;fill:${MUTED}"></text>`;

  /* ---------- tk-bpe: the token learner on three words ---------- */
  (() => {
    const fig = slide.querySelector('[data-ddp-scene="tk-bpe"]');
    if (!fig) return;
    const WORDS = ["low", "lower", "lowest"];
    const pairs = state => {                                   // adjacent pairs in order of first appearance, with their counts
      const seen = new Map();
      state.forEach(w => { for (let i = 0; i + 1 < w.length; i++) { const key = w[i] + " " + w[i + 1]; if (!seen.has(key)) seen.set(key, {a: w[i], b: w[i + 1], n: 0}); seen.get(key).n++; } });
      return [...seen.values()];
    };
    const top = list => list.reduce((best, p) => (!best || p.n > best.n ? p : best), null);   // the first of the most frequent
    const mergeIn = (state, p) => state.map(w => mergeWord(w, p));
    const S = [WORDS.map(w => [...w])], C = [], M = [];
    for (;;) { const c = pairs(S[S.length - 1]); C.push(c); const m = top(c); if (!m) break; M.push(m); S.push(mergeIn(S[S.length - 1], m)); }
    const BASE = [...new Set(WORDS.join(""))], NTOK = S.map(s => s.reduce((n, w) => n + w.length, 0));
    const U = 32, G = 6, wide = s => s.length * U + (s.length - 1) * G;
    const ROWY = [118, 186, 254], X0 = 168;

    function corpus(v) {
      let o = "";
      WORDS.forEach((word, r) => {
        const y = ROWY[r], tb = v.sA[r], ta = v.sB ? v.sB[r] : tb, e = v.sB ? v.e : 0;
        o += mono(54, y + 26, word, 17, MUTED);
        if (v.split < 1) {                                      // step 1: the word comes apart into characters
          [...word].forEach((ch, i) => {
            const xa = X0 + i * 13.4, xb = X0 + i * (U + G), x = lerp(xa, xb, v.split);
            o += tile(x, y, U, 40, "", "b", 20, v.split) + `<text class="ddp-mono" x="${f1(lerp(xa + 6.7, xb + U / 2, v.split))}" y="${y + 27}" text-anchor="middle" style="font-size:20px;font-weight:600;fill:${v.split > .5 ? TONE.b[2] : INK}">${ch}</text>`;
          });
          return;
        }
        o += wordRow(X0, y, tb, ta, e, v.pair, v.hi);
      });
      return o;
    }
    function counts(list, grow, op, hi, best) {
      if (op <= 0) return "";
      if (!list.length) return `<g opacity="${f1(op * 100) / 100}">` + sans(741, 196, "No pairs are left.", 16, INK, "font-weight:650;text-anchor:middle") + sans(741, 222, "Every word is one token.", 14, MUTED, "text-anchor:middle") + "</g>";
      let o = `<g opacity="${f1(op * 100) / 100}">`;
      list.slice(0, 6).forEach((p, i) => {
        const y = 112 + i * 34, on = best && p === best, tie = best && !on && p.n === best.n, tone = on && hi > 0 ? "a" : "b";
        if (on && hi > 0) o += `<rect x="524" y="${y - 3}" width="434" height="30" rx="9" fill="${TONE.a[0]}" stroke="${TONE.a[1]}" stroke-width="1.3" opacity="${f1(hi * 100) / 100}"/>`;
        o += mono(540, y + 17, esc(p.a) + "  " + esc(p.b), 16, on && hi > .5 ? TONE.a[2] : INK, "font-weight:600")
          + `<rect x="650" y="${y + 4}" width="216" height="16" rx="5" fill="#eef2f7"/><rect x="650" y="${y + 4}" width="${f1(Math.max(2, 216 * p.n / 3 * grow))}" height="16" rx="5" fill="${TONE[tone][3]}"/>`
          + sans(880, y + 17, Math.round(p.n * grow), 15, on && hi > .5 ? TONE.a[2] : INK, "font-weight:700")
          + (tie && hi > 0 ? sans(946, y + 17, "tie", 12.5, MUTED, `text-anchor:end;opacity:${f1(hi * 100) / 100}`) : "")
          + (on && hi > 0 ? sans(946, y + 17, "top", 12.5, TONE.a[2], `text-anchor:end;font-weight:700;opacity:${f1(hi * 100) / 100}`) : "");
      });
      return o + "</g>";
    }
    function vocab(n) {                                         // n entries shown; a fraction fades the next one in
      let o = "", x = 54;
      const item = (s, tone, i, cap) => {
        const w = 20 + 12 * s.length, op = cl(n - i);
        if (op > 0) o += `<g transform="translate(0 ${f1(8 * (1 - op))})">` + tile(x, 376, w, 36, s, tone, 16, op) + (cap ? `<text class="ddp-mono" x="${x + w / 2}" y="428" text-anchor="middle" style="font-size:11.5px;fill:${MUTED};opacity:${f1(op * 100) / 100}">${esc(cap)}</text>` : "") + "</g>";
        x += w + 6;
      };
      BASE.forEach((c, i) => item(c, "b", i));
      x += 12;
      M.forEach((m, j) => item(m.a + m.b, "t", BASE.length + j, m.a + "+" + m.b));
      if (n <= 0) o += sans(54, 400, "empty", 14.5, MUTED);
      return o;
    }

    fig.querySelectorAll(".tkb").forEach(root => {
      const part = +root.dataset.part;
      root.classList.add("sc-pl");
      root.innerHTML = K.defs("tkb")
        + K.card("tkb", 30, 66, 470, 262) + sans(54, 98, "The text", 16.5, INK, "font-weight:650") + `<text class="ddp-small ntok" x="476" y="98" text-anchor="end" style="font-size:13px;fill:${MUTED}"></text>`
        + K.card("tkb", 512, 66, 458, 262) + sans(536, 98, "Adjacent pairs", 16.5, INK, "font-weight:650") + sans(946, 98, "counted across the text", 13, MUTED, "text-anchor:end")
        + K.card("tkb", 30, 338, 940, 108) + sans(54, 366, "Vocabulary V", 15, TONE.t[2], "font-weight:650") + `<text class="ddp-small vcap" x="946" y="366" text-anchor="end" style="font-size:13px;fill:${MUTED}"></text>`
        + `<g class="h-corpus"></g><g class="h-counts"></g><g class="h-vocab"></g>`
        + K.controls("tkb", 456)
        + statTile("tkb", 30, 522, 226, "merges learned") + statTile("tkb", 268, 522, 226, "vocabulary size") + statTile("tkb", 506, 522, 226, "tokens in the text") + statTile("tkb", 744, 522, 226, "tokens per word");
      const H = name => root.querySelector(".h-" + name), big = [...root.querySelectorAll(".big")], sub = [...root.querySelectorAll(".sub")];
      const name = m => m.a + " + " + m.b + " → " + m.a + m.b;
      /* each part of the slide is one list of moves over the same picture */
      const PART = {
        1: {dur: [1300, 1500], rest: "Three words of text. Press → or Next to begin.",
            say: ["The text is split into single characters: " + NTOK[0] + " tokens.", "The " + BASE.length + " different characters become the starting vocabulary."],
            view: p => ({sA: S[0], split: ease(p(0)), counts: null, vocab: BASE.length * ease(p(1)) * 1.02, k: 0, v: p(1) >= 1 ? BASE.length : Math.round(BASE.length * ease(p(1))), tok: p(0) > 0 ? NTOK[0] : null})},
        2: {dur: [1100, 1000, 1300, 1000], rest: "Fourteen characters and a vocabulary of seven. Press → or Next to learn the first merge.",
            say: ["Every pair of neighbouring tokens is counted across the three words.",
                  "l o and o w both appear 3 times. This BPE breaks the tie with the pair seen first: l + o.",
                  "Every \u201Cl\u201D that is followed by \u201Co\u201D becomes the single token \u201Clo\u201D.",
                  "lo joins the vocabulary, which now holds " + (BASE.length + 1) + " tokens."],
            view: p => ({sA: S[0], sB: S[1], pair: M[0], hi: ease(p(1)) * (1 - seg(p(2), .7, 1)), e: ease(p(2)), split: 1,
                         counts: C[0], grow: ease(p(0)), cop: p(0) > 0 ? 1 : 0, chi: ease(p(1)), best: M[0],
                         vocab: BASE.length + ease(p(3)), k: p(3) >= 1 ? 1 : 0, v: BASE.length + (p(3) >= 1 ? 1 : 0), tok: p(2) >= 1 ? NTOK[1] : NTOK[0]})},
        3: {dur: M.slice(1).map(() => 2600), rest: "One merge is learned. Press → or Next to learn the next one; each press is one more merge.",
            say: k => { const m = M[k + 1], last = k + 2 === M.length; return "Merge " + (k + 2) + ": " + name(m) + ", found " + m.n + (m.n === 1 ? " time." : " times.") + (last ? " Every word is now one token." : ""); },
            view: (p, ph, rest) => {
              const j = rest ? 0 : ph, q = rest ? 0 : p(j), done = !rest && q >= 1;      // merge j + 2 is the one in hand
              return {sA: S[j + 1], sB: S[j + 2], pair: M[j + 1], hi: seg(q, 0, .22) * (1 - seg(q, .55, .68)), e: ease(seg(q, .24, .62)), split: 1,
                      counts: C[j + 1], grow: 1, cop: 1 - seg(q, .78, .88), chi: seg(q, 0, .22), best: M[j + 1],
                      counts2: C[j + 2], cop2: seg(q, .88, 1),
                      vocab: BASE.length + 1 + j + ease(seg(q, .62, .8)), k: j + 1 + (done ? 1 : 0), v: BASE.length + j + 1 + (done ? 1 : 0), tok: q >= .62 ? NTOK[j + 2] : NTOK[j + 1]};
            }},
      }[part];
      K.player({root, dur: PART.dur, rest: PART.rest, say: PART.say, paint(api) {
        const v = PART.view(api.p, api.ph, api.rest);
        H("corpus").innerHTML = corpus(v);
        H("counts").innerHTML = v.counts ? counts(v.counts, v.grow, v.cop, v.chi, v.best) + (v.counts2 ? counts(v.counts2, 1, v.cop2, 0, null) : "")
          : sans(741, 204, "not counted yet", 14.5, MUTED, "text-anchor:middle");
        H("vocab").innerHTML = vocab(v.vocab);
        root.querySelector(".ntok").textContent = v.tok ? v.tok + " tokens" : "3 words";
        root.querySelector(".vcap").textContent = v.v ? v.v + " tokens" : "";
        const tok = v.tok || 0;
        [[v.k, "of " + M.length + " that this text allows"], [v.v, v.v ? BASE.length + " characters + " + v.k + (v.k === 1 ? " merge" : " merges") : "nothing yet"],
         [tok || "–", "it was " + NTOK[0] + " as characters"], [tok ? f1(tok / WORDS.length) : "–", "across " + WORDS.length + " words"]].forEach(([n, s], i) => { big[i].textContent = n; sub[i].textContent = s; });
      }});
    });
  })();

  /* ---------- tk-bpe-seg, step 2: the segmenter replays the learned merges on a word of the viewer's choice ---------- */
  (() => {
    const root = slide.querySelector('[data-ddp-scene="tk-bpe-seg"] .tks');
    if (!root) return;
    const RULES = [["l", "o"], ["lo", "w"], ["low", "e"], ["lowe", "r"]].map(([a, b]) => ({a, b})), PICKS = ["slower", "lowest", "west"];
    let word = PICKS[0], ST = [];
    const prepare = () => { ST = [[...word]]; RULES.forEach(r => ST.push(mergeWord(ST[ST.length - 1], r))); };
    prepare();
    const hit = k => ST[k + 1].length < ST[k].length;           // did rule k change the word?
    root.classList.add("sc-pl");
    let x = 946;
    const picks = [...PICKS].reverse().map(w => { const ww = w.length * 8.4 + 30; x -= ww; const g = `<g class="tkl-opt" data-word="${w}" role="button" tabindex="0"><rect x="${f1(x)}" y="80" width="${f1(ww)}" height="28" rx="14"/><text class="ddp-tag" x="${f1(x + ww / 2)}" y="99" text-anchor="middle" style="font-size:13.5px;font-weight:700">${w}</text></g>`; x -= 8; return g; }).join("");
    root.innerHTML = K.defs("tks")
      + K.card("tks", 30, 66, 940, 172) + sans(54, 99, "The merges learned in training, tried in this order", 16.5, INK, "font-weight:650") + sans(x - 4, 99, "word", 13, MUTED, "text-anchor:end") + picks
      + `<g class="h-rules"></g>`
      + K.card("tks", 30, 248, 940, 166) + sans(54, 281, "The word", 16.5, INK, "font-weight:650") + `<text class="ddp-small cap" x="946" y="281" text-anchor="end" style="font-size:13px;fill:${MUTED}"></text><g class="h-word"></g>`
      + K.controls("tks", 424)
      + statTile("tks", 30, 490, 226, "merges tried") + statTile("tks", 268, 490, 226, "merges that applied") + statTile("tks", 506, 490, 226, "tokens") + statTile("tks", 744, 490, 226, "unknown tokens");
    const H = name => root.querySelector(".h-" + name), big = [...root.querySelectorAll(".big")], sub = [...root.querySelectorAll(".sub")];
    const q = s => "“" + s + "”";
    const api = K.player({root, dur: [1200, 1500, 1500, 1500, 1500],
      rest: "A word to tokenize. Press → or Next to replay the merges on it, one at a time.",
      say: k => k === 0 ? q(word) + " is split into characters: " + ST[0].length + " tokens."
        : "Merge " + k + ", " + RULES[k - 1].a + " + " + RULES[k - 1].b + ": " + (hit(k - 1) ? "the pair is there, so it becomes " + q(RULES[k - 1].a + RULES[k - 1].b) + "." : "the pair is not in this word, so nothing changes."),
      paint(a) {
        const ph = a.ph, rest = a.rest, p0 = rest ? 0 : a.p(0);
        const k = rest || ph === 0 ? -1 : ph - 1, pk = k < 0 ? 0 : a.p(ph);       // k: the rule in hand
        let o = "";
        RULES.forEach((r, i) => {                                // the four rule cards; the one in hand is lit
          const cx = 54 + i * 225, done = !rest && (i < k || (i === k && pk >= 1)), on = i === k && pk < 1, ok = hit(i), A = TONE.a, T = TONE.t;
          o += `<rect x="${cx}" y="122" width="213" height="100" rx="12" fill="${on ? A[0] : "#fbfcfe"}" stroke="${on ? A[3] : done && ok ? T[1] : "#d6deea"}" stroke-width="${on ? 2.2 : 1.3}"/>`
            + `<circle cx="${cx + 24}" cy="146" r="12" fill="${on ? A[3] : done && ok ? T[3] : "#c3cedd"}"/>` + sans(cx + 24, 151, i + 1, 13.5, "#fff", "font-weight:700;text-anchor:middle")
            + mono(cx + 46, 152, esc(r.a) + " + " + esc(r.b), 17, on ? A[2] : INK, "font-weight:600") + mono(cx + 24, 186, "→ " + esc(r.a + r.b), 17, done && !ok ? MUTED : T[2], "font-weight:600")
            + (done ? sans(cx + 197, 207, ok ? "applied" : "not found", 12.5, ok ? T[2] : MUTED, "text-anchor:end;font-weight:" + (ok ? 700 : 500)) : "");
          if (i < 3) o += `<path d="M${cx + 215} 172h8" stroke="#b9c5d6" stroke-width="1.6" stroke-linecap="round"/>`;
        });
        H("rules").innerHTML = o;
        const U = 44, G = 8;
        if (rest || (ph === 0 && p0 < 1)) {                      // the word comes apart into characters
          const sp = ease(p0);
          H("word").innerHTML = [...word].map((ch, i) => { const xa = 54 + i * 17.5, xb = 54 + i * (U + G);
            return tile(lerp(xa, xb, sp), 316, U, 56, "", "b", 26, sp) + `<text class="ddp-mono" x="${f1(lerp(xa + 8.7, xb + U / 2, sp))}" y="353" text-anchor="middle" style="font-size:27px;font-weight:600;fill:${sp > .5 ? TONE.b[2] : INK}">${ch}</text>`; }).join("");
        } else {
          const i = Math.max(0, k);
          H("word").innerHTML = wordRow(54, 316, ST[i], k < 0 ? ST[0] : ST[i + 1], k < 0 ? 0 : ease(seg(pk, .35, .85)), k < 0 ? null : RULES[i], k < 0 ? 0 : seg(pk, 0, .3) * (1 - seg(pk, .75, .9)), U, G, 56, 26);
        }
        const tried = rest ? 0 : k < 0 ? 0 : k + (pk >= 1 ? 1 : 0), used = RULES.slice(0, tried).filter((_, i) => hit(i)).length;
        const ntok = rest || (ph === 0 && p0 < 1) ? null : ST[k < 0 ? 0 : pk >= .85 ? k + 1 : k].length;
        root.querySelector(".cap").textContent = ntok ? ntok + (ntok === 1 ? " token" : " tokens") : "not split yet";
        [[tried, "of " + RULES.length + " learned"], [used, !tried ? "none tried yet" : used === tried ? "every one so far" : used ? "the others do not occur" : "the pairs do not occur"], [ntok || "–", "from " + word.length + " characters"], [0, "every piece is in V"]]
          .forEach(([n, t], i) => { big[i].textContent = n; sub[i].textContent = t; });
        root.querySelectorAll("[data-word]").forEach(g => g.classList.toggle("is-on", g.dataset.word === word));
      }});
    root.querySelectorAll("[data-word]").forEach(g => K.press(g, () => { word = g.dataset.word; prepare(); api.settle(0); }));
  })();

  const bigs = root => { const big = [...root.querySelectorAll(".big")], sub = [...root.querySelectorAll(".sub")]; return rows => rows.forEach(([n, t], i) => { big[i].textContent = n; sub[i].textContent = t; }); };
  const tiles4 = (id, y, caps) => caps.map((c, i) => statTile(id, 30 + i * 238, y, 226, c)).join("");
  const op = v => f1(cl(v) * 100) / 100;

  /* ---------- tk-pipeline: one sentence through the four stages, a stage per move, across the three steps ---------- */
  (() => {
    const fig = slide.querySelector('[data-ddp-scene="tk-pipeline"]');
    if (!fig) return;
    const STAGES = [["Normalizer", ".normalizer", "lowercase"], ["Pre-tokenizer", ".pre_tokenizer", "cut at spaces, punctuation"], ["Model", ".model", "WordPiece subwords"], ["Post-processor", ".post_processor", "add [CLS] and [SEP]"]];
    const LABEL = ["raw text", "normalized", "rough words", "subwords", "model input"];
    const WORDS = ["hello", "how", "are", "u", "tday", "?"], SUB = ["hello", "how", "are", "u", "td", "##ay", "?"], FULL = ["[CLS]", ...SUB, "[SEP]"];
    const Y = [212, 258, 304, 350, 396];
    const strip = (y, html) => `<rect x="210" y="${y}" width="330" height="36" rx="9" fill="#f4f7fb" stroke="#d6deea" stroke-width="1.3"/><text class="ddp-mono" x="226" y="${y + 24}" xml:space="preserve" style="font-size:18px;font-weight:600;fill:${INK}">${html}</text>`;
    const hot = c => `<tspan style="fill:${TONE.a[2]};font-weight:700">${c}</tspan>`;
    const cut = (y, list, tone) => { let x = 210, o = ""; list.forEach(t => { const w = 22 + 11 * t.length; o += tile(x, y, w, 36, t, tone(t), 17); x += w + 7; }); return o; };
    const ROW = [y => strip(y, "Hello how are U tday?"), y => strip(y, hot("h") + "ello how are " + hot("u") + " tday?"), y => cut(y, WORDS, () => "b"),
                 y => cut(y, SUB, t => t === "td" || t === "##ay" ? "t" : "b"), y => cut(y, FULL, t => t[0] === "[" ? "p" : t === "td" || t === "##ay" ? "t" : "b")];
    /* which rows each part of the slide starts with, and which row each of its moves adds */
    const PART = {1: {have: 0, add: [0, 1], dur: [1000, 1500], rest: "A sentence somebody typed. Press → or Next to send it through the tokenizer.",
                      say: ["The raw text arrives: 21 characters, with capitals and a typing slip.", "The normalizer lowercases it: H becomes h and U becomes u."]},
                  2: {have: 2, add: [2], dur: [1600], rest: "The text is normalized. Press → or Next to cut it into rough words.",
                      say: ["The pre-tokenizer cuts at spaces and at punctuation: 6 rough words."]},
                  3: {have: 3, add: [3, 4], dur: [1700, 1500], rest: "Six rough words. Press → or Next to run the subword model.",
                      say: ["The model looks each piece up. “tday” is not in its vocabulary, so it becomes td and ##ay.", "The post-processor adds [CLS] at the start and [SEP] at the end: 9 tokens for the model."]}};
    fig.querySelectorAll(".tkq").forEach(root => {
      const P = PART[+root.dataset.part];
      root.classList.add("sc-pl");
      root.innerHTML = K.defs("tkq") + K.card("tkq", 30, 66, 940, 118) + `<g class="h-stages"></g>`
        + K.card("tkq", 30, 194, 940, 252) + LABEL.map((l, r) => sans(54, Y[r] + 23, l, 13.5, MUTED)).join("") + `<g class="h-rows"></g>`
        + K.controls("tkq", 456) + tiles4("tkq", 522, ["characters", "rough words", "tokens", "special tokens"]);
      const put = bigs(root);
      K.player({root, dur: P.dur, rest: P.rest, say: P.say, paint(a) {
        const prog = r => r < P.have ? 1 : a.rest ? 0 : P.add.includes(r) ? a.p(P.add.indexOf(r)) : 0;      // how far row r has arrived
        const live = a.rest ? -1 : P.add[a.ph] - 1;                                                       // the stage at work (row r is made by stage r - 1)
        root.querySelector(".h-stages").innerHTML = STAGES.map(([name, attr, cap], i) => {
          const x = 54 + i * 225, done = prog(i + 1) >= 1, on = i === live && !done, A = TONE.a, T = TONE.t;
          return `<rect x="${x}" y="80" width="213" height="90" rx="12" fill="${on ? A[0] : "#fbfcfe"}" stroke="${on ? A[3] : done ? T[1] : "#d6deea"}" stroke-width="${on ? 2.2 : 1.3}"/>`
            + `<circle cx="${x + 22}" cy="104" r="11.5" fill="${on ? A[3] : done ? T[3] : "#c3cedd"}"/>`
            + (done ? `<path d="M${x + 16.5} 104.3l3.8 3.9l7-7.6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` : sans(x + 22, 108.7, i + 1, 13, "#fff", "font-weight:700;text-anchor:middle"))
            + sans(x + 42, 109.5, name, 15.5, on ? A[2] : INK, "font-weight:650") + mono(x + 18, 136, attr, 12.5, MUTED) + sans(x + 18, 157, cap, 12.5, on ? A[2] : MUTED)
            + (i < 3 ? `<path d="M${x + 215} 125h8" stroke="#b9c5d6" stroke-width="1.6" stroke-linecap="round"/>` : "");
        }).join("");
        root.querySelector(".h-rows").innerHTML = ROW.map((draw, r) => { const e = ease(prog(r)); return e > 0 ? `<g opacity="${op(e)}" transform="translate(0 ${f1(-16 * (1 - e))})">${draw(Y[r])}</g>` : ""; }).join("");
        const d = r => prog(r) >= 1;
        put([[d(0) ? 21 : "–", "in the raw text"], [d(2) ? 6 : "–", "after pre-tokenization"], [d(4) ? 9 : d(3) ? 7 : "–", d(4) ? "7 pieces + 2 special tokens" : "after the model"], [d(4) ? 2 : 0, "[CLS] and [SEP]"]]);
      }});
    });
  })();

  /* ---------- tk-embed, step 1: three IDs, three rows of W, one look-up per move (GPT-2 small: "I love music" is 40, 1842, 2647) ---------- */
  (() => {
    const root = slide.querySelector('[data-ddp-scene="tk-embed"] .tkm');
    if (!root) return;
    const IDS = [[40, "b", 3], [1842, "t", 5], [2647, "p", 7]], LAB = ["0", "1", "⋮", "40", "⋮", "1842", "⋮", "2647", "⋮", "50256"], SHADE = [.95, .6, .8, .45, .9, .55, .7, .85];
    const ry = i => 122 + i * 31;
    const cells = (x, y, w, h, pitch, fill, alpha = 1) => SHADE.map((sh, c) => `<rect x="${f1(x + c * pitch)}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill}" opacity="${op((fill === "#dfe6f0" ? 1 : sh) * alpha)}"/>`).join("");
    root.classList.add("sc-pl");
    root.innerHTML = K.defs("tkm")
      + K.card("tkm", 30, 66, 250, 380) + sans(54, 98, "Token IDs", 16.5, INK, "font-weight:650") + sans(256, 98, "I love music", 12.5, MUTED, "text-anchor:end")
      + K.card("tkm", 292, 66, 330, 380) + sans(316, 98, "Embedding matrix W", 16.5, INK, "font-weight:650") + sans(598, 98, "50,257 × 768", 13, MUTED, "text-anchor:end")
      + K.card("tkm", 634, 66, 336, 380) + sans(658, 98, "Output", 16.5, INK, "font-weight:650") + `<text class="ddp-small shape" x="946" y="98" text-anchor="end" style="font-size:13px;fill:${MUTED}"></text>`
      + `<g class="h-scene"></g>` + K.controls("tkm", 456) + tiles4("tkm", 522, ["rows in W", "numbers per row", "rows read", "arithmetic on the ID"]);
    const put = bigs(root);
    K.player({root, dur: [1900, 1900, 1900], rest: "Three token IDs. Press → or Next to look each one up.",
      say: k => k < 2 ? "ID " + IDS[k][0] + " is an address: row " + IDS[k][0] + " of W is read out as the token's vector." : "Row 9901 is read out. Three rows make a 3 × 768 matrix for the model.",
      paint(a) {
        const prog = k => a.rest ? 0 : a.p(k);
        let o = "";
        LAB.forEach((lb, i) => {                                 // the matrix: plain rows, and the three that get read
          const y = ry(i), k = IDS.findIndex(d => d[2] === i);
          if (lb === "⋮") { o += sans(470, y + 17, lb, 17, MUTED, "text-anchor:middle"); return; }
          const lit = k < 0 ? 0 : seg(prog(k), .25, .5), tone = k < 0 ? null : TONE[IDS[k][1]];
          o += mono(366, y + 15, lb, 13, lit > .5 ? tone[2] : MUTED, "text-anchor:end" + (lit > .5 ? ";font-weight:700" : ""))
            + cells(378, y, 22, 20, 27, "#dfe6f0") + (lit > 0 ? cells(378, y, 22, 20, 27, tone[3], lit) : "");
        });
        IDS.forEach(([id, tn, i], k) => {
          const y = ry(i), t = TONE[tn], p = prog(k), line = ease(seg(p, 0, .32)), copy = ease(seg(p, .5, 1));
          o += tile(74, y - 12, 120, 44, String(id), tn, 20, 1, 0);
          if (line > 0) o += `<path d="M200 ${y + 10}H${f1(lerp(200, 330, line))}" stroke="${t[3]}" stroke-width="2" stroke-linecap="round"/>` + (line >= 1 ? `<path d="M324 ${y + 5}l7 5l-7 5" fill="none" stroke="${t[3]}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` : "");
          if (copy > 0) o += cells(lerp(378, 672, copy), y - 2, lerp(22, 26, copy), 24, lerp(27, 31, copy), t[3]) + (copy >= 1 ? mono(672, y - 10, "W[" + id + "]", 12.5, t[2], "font-weight:600") : "");
        });
        root.querySelector(".h-scene").innerHTML = o;
        const read = IDS.filter((_, k) => prog(k) >= 1).length;
        root.querySelector(".shape").textContent = read ? read + " × 768" : "empty";
        put([["50,257", "one per token in GPT-2"], [768, "GPT-2 small's hidden size"], [read, "of 3 token IDs"], ["none", "the ID is only an address"]]);
      }});
  })();

  /* ---------- tk-seqtok, step 2: generation, one token per move, until <EOS> ---------- */
  (() => {
    const root = slide.querySelector('[data-ddp-scene="tk-seqtok"] .tkg');
    if (!root) return;
    const TOK = ["The", "cat", "sat", "on", "the", "mat", "<EOS>"], wide = t => 30 + 13 * t.length;
    const BOX = [[54, "read the whole sequence"], [354, "predict the next token"], [654, "is it &lt;EOS&gt;?"]];
    root.classList.add("sc-pl");
    root.innerHTML = K.defs("tkg") + K.card("tkg", 30, 66, 940, 170) + sans(54, 98, "The reply so far", 16.5, INK, "font-weight:650") + `<text class="ddp-small cap" x="946" y="98" text-anchor="end" style="font-size:13px;fill:${MUTED}"></text><g class="h-seq"></g>`
      + K.card("tkg", 30, 246, 940, 200) + sans(54, 278, "The generation loop", 16.5, INK, "font-weight:650") + `<g class="h-loop"></g>`
      + K.controls("tkg", 456) + tiles4("tkg", 522, ["tokens generated", "model calls", "&lt;EOS&gt; seen", "other spelling"]);
    const put = bigs(root);
    K.player({root, dur: TOK.map(() => 1500), rest: "An empty reply. Press → or Next to generate one token at a time.",
      say: k => k < 6 ? "Step " + (k + 1) + ": the model adds “" + TOK[k] + "”. It is not <EOS>, so the loop goes round again."
                      : "Step 7: the model produces <EOS>. That is the signal to stop, so nothing more is generated.",
      paint(a) {
        const k = a.rest ? -1 : a.ph, p = k < 0 ? 0 : a.p(k), shown = k < 0 ? 0 : k + (p >= .6 ? 1 : 0), stopped = k === 6 && p >= .6;
        let x = 54, o = "";
        TOK.slice(0, shown).forEach((t, i) => { const w = wide(t), fresh = i === k ? ease(seg(p, .6, .9)) : 1; o += `<g transform="translate(0 ${f1(10 * (1 - fresh))})">` + tile(x, 126, w, 50, t, t === "<EOS>" ? "r" : "b", 20, fresh) + "</g>"; x += w + 8; });
        if (stopped) o += `<circle cx="${x + 30}" cy="151" r="19" fill="${TONE.r[3]}" opacity="${op(seg(p, .75, 1))}"/><rect x="${x + 19.5}" y="148" width="21" height="6" rx="2" fill="#fff" opacity="${op(seg(p, .75, 1))}"/>` + sans(x + 58, 156.5, "stop", 15, TONE.r[2], `font-weight:700;opacity:${op(seg(p, .75, 1))}`);
        else { const think = k >= 0 && p < .6 ? .5 + .5 * Math.sin(p * 26) : 0;      // the empty place for the next token
          o += `<rect x="${x}" y="126" width="52" height="50" rx="9" fill="${think ? TONE.a[0] : "none"}" stroke="${think ? TONE.a[3] : "#b9c5d6"}" stroke-width="1.6" stroke-dasharray="5 5" opacity="${op(.55 + .45 * think)}"/>` + mono(x + 26, 158, "?", 20, think ? TONE.a[2] : MUTED, "text-anchor:middle;font-weight:600"); }
        root.querySelector(".h-seq").innerHTML = o;
        const at = k < 0 ? -1 : p < .3 ? 0 : p < .6 ? 1 : 2;       // the box of the loop that is working
        let l = "";
        BOX.forEach(([bx, txt], i) => { const on = i === at, bad = on && i === 2 && k === 6, C = bad ? TONE.r : TONE.a;
          l += `<rect x="${bx}" y="298" width="260" height="56" rx="12" fill="${on ? C[0] : "#fbfcfe"}" stroke="${on ? C[3] : "#d6deea"}" stroke-width="${on ? 2.2 : 1.3}"/>` + sans(bx + 130, 331.5, txt, 15, on ? C[2] : INK, "text-anchor:middle;font-weight:650")
            + (i < 2 ? `<path d="M${bx + 266} 326h26m-7-5l7 5l-7 5" fill="none" stroke="#9fb0c8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>` : ""); });
        const end = stopped || (k === 6 && p >= .3);
        l += `<path d="M784 360v26H184v-22m-6 7l6-7l6 7" fill="none" stroke="${end ? "#d6deea" : "#9fb0c8"}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${end ? "4 6" : "none"}"/>`
          + sans(484, 414, end ? "yes: generation stops here" : "no: append the token and go round again", 14, end ? TONE.r[2] : MUTED, "text-anchor:middle" + (end ? ";font-weight:700" : ""));
        root.querySelector(".h-loop").innerHTML = l;
        root.querySelector(".cap").textContent = shown ? shown + (shown === 1 ? " token" : " tokens") : "nothing yet";
        const calls = k < 0 ? 0 : k + (p >= .3 ? 1 : 0);
        put([[shown, "one per step"], [calls, "one forward pass for each token"], [stopped ? "yes" : "no", stopped ? "the reply is complete" : "so the loop continues"], ["</s>", "same role, other vocabularies"]]);
      }});
  })();

  /* ---------- tk-padding, step 3: the attention mask at work inside one attention layer ----------
     One query token, five positions. The scores are example values; everything after them is computed here:
     the bias from the mask, the sum, the softmax, and the same for all five queries. */
  (() => {
    const root = slide.querySelector('[data-ddp-scene="tk-padding"] .tka');
    if (!root) return;
    const TOK = ["I", "love", "NLP", "[PAD]", "[PAD]"], MASK = [1, 1, 1, 0, 0], Q = 1;
    const SCORE = [[1.8, .9, .4, .6, .7], [2.1, .3, 1.2, .8, .5], [.5, 1.1, 2, .9, .4], [.6, .5, .7, 1, .9], [.4, .8, .6, .9, 1.1]];
    let masked = true;
    const softmax = row => { const e = row.map((v, j) => masked && !MASK[j] ? 0 : Math.exp(v)), z = e.reduce((x, y) => x + y, 0); return e.map(v => v / z); };
    const round2 = w => {                                     // two decimals that still add up to 1.00
      const fl = w.map(v => Math.floor(v * 100)), order = w.map((v, i) => [v * 100 - fl[i], i]).sort((x, y) => y[0] - x[0]);
      for (let k = 0, left = 100 - fl.reduce((x, y) => x + y, 0); k < left; k++) fl[order[k][1]]++;
      return fl.map(v => v / 100);
    };
    const CX = [262, 344, 426, 508, 590], RY = [108, 154, 200, 246, 292], BASE = 436, R = TONE.r, T = TONE.t, A = TONE.a;
    const cell = (j, y, txt, ink, fill = "#f4f7fb", edge = "#d6deea", bold = 600) => `<rect x="${CX[j] - 36}" y="${y}" width="72" height="34" rx="8" fill="${fill}" stroke="${edge}" stroke-width="1.3"/>`
      + mono(CX[j], y + 22.5, txt, 16, ink, `text-anchor:middle;font-weight:${bold}`);
    const rowIn = (e, body) => e > 0 ? `<g opacity="${op(e)}" transform="translate(0 ${f1(-12 * (1 - e))})">${body}</g>` : "";
    const label = (y, main, small) => sans(54, y + 17, main, 14, INK, "font-weight:650") + (small ? mono(54, y + 31, small, 10.5, MUTED) : "");
    root.classList.add("sc-pl");
    root.innerHTML = K.defs("tka")
      + K.card("tka", 30, 66, 612, 380) + sans(54, 96, "One token looks at the row", 16.5, INK, "font-weight:650") + sans(520, 96, "mask", 13, MUTED, "text-anchor:end")
      + ["on", "off"].map((v, i) => `<g class="tkl-opt" data-mask="${v}" role="button" tabindex="0"><rect x="${528 + i * 50}" y="77" width="44" height="28" rx="14"/><text class="ddp-tag" x="${550 + i * 50}" y="96" text-anchor="middle" style="font-size:13.5px;font-weight:700">${v}</text></g>`).join("")
      + `<path d="M246 ${BASE}H626" stroke="#c3cedd" stroke-width="1.3"/><g class="h-rows"></g>`
      + K.card("tka", 654, 66, 316, 380) + sans(678, 96, "All five tokens", 16.5, INK, "font-weight:650") + sans(946, 96, "who looks at whom", 13, MUTED, "text-anchor:end") + `<g class="h-grid"></g>`
      + K.controls("tka", 456) + tiles4("tka", 522, ["positions", "bias on padding", "attention on padding", "attention on real tokens"]);
    const put = bigs(root);
    const api = K.player({root, dur: [1200, 1300, 1300, 1700, 1700], step: 3, code: [[4], [5, 6], [7], [7], [1, 2]],
      rest: "One padded row of the batch. Press → or Next to follow the mask through one attention layer.",
      say: k => [
        "For the token “love”, attention computes one score for each of the five positions.",
        masked ? "The attention mask 1 1 1 0 0 becomes a bias: 0 for a real token, −∞ for padding." : "With the mask switched off, the bias is 0 at every position.",
        masked ? "The bias is added to the scores, so the two padding positions fall to −∞." : "Adding 0 changes nothing, so the padding positions keep their scores.",
        masked ? "Softmax turns scores into weights. e to the −∞ is 0, so padding gets exactly 0." : "Softmax now gives padding 23% of the attention, taken from the real tokens.",
        masked ? "The same bias reaches every query, so the padding columns are empty in every row." : "Every token now spends part of its attention on padding, in every layer."][k],
      paint(a) {
        const p = k => a.rest ? 0 : a.p(k), w = softmax(SCORE[Q]), shown = round2(w), pad = j => !MASK[j];
        let o = label(RY[0], "tokens") + TOK.map((t, j) => tile(CX[j] - 36, RY[0], 72, 34, t, pad(j) ? "a" : "b", 15, 1, 0)).join("")
          + `<rect x="${CX[Q] - 40}" y="${RY[0] - 4}" width="80" height="42" rx="11" fill="none" stroke="${TONE.p[3]}" stroke-width="2" stroke-dasharray="4 4"/>` + sans(CX[Q], RY[0] - 9, "the query", 11.5, TONE.p[2], "text-anchor:middle;font-weight:700");
        o += rowIn(ease(p(0)), label(RY[1], "scores", "q · k / √d") + SCORE[Q].map((v, j) => cell(j, RY[1], v.toFixed(1), INK)).join(""));
        o += rowIn(ease(p(1)), label(RY[2], "+ bias", "(1 − mask) × −∞") + MASK.map((m, j) => masked && !m ? cell(j, RY[2], "−∞", R[2], R[0], R[1], 700) : cell(j, RY[2], "0", MUTED)).join(""));
        o += rowIn(ease(p(2)), label(RY[3], "= sum") + SCORE[Q].map((v, j) => masked && pad(j) ? cell(j, RY[3], "−∞", R[2], R[0], R[1], 700) : cell(j, RY[3], v.toFixed(1), INK)).join(""));
        const g = ease(seg(p(3), .25, 1));
        o += rowIn(ease(seg(p(3), 0, .4)), label(RY[4], "weights", "softmax") + shown.map((v, j) => pad(j) ? (v ? cell(j, RY[4], v.toFixed(2), A[2], A[0], A[1], 700) : cell(j, RY[4], "0", MUTED)) : cell(j, RY[4], v.toFixed(2), T[2], T[0], T[1], 700)).join(""));
        if (g > 0) o += w.map((v, j) => v > 0 ? `<rect x="${CX[j] - 22}" y="${f1(BASE - 150 * v * g)}" width="44" height="${f1(150 * v * g)}" rx="5" fill="${pad(j) ? A[3] : T[3]}"/>` : `<rect x="${CX[j] - 22}" y="${BASE - 2.5}" width="44" height="2.5" rx="1.2" fill="#c3cedd"/>`).join("");
        root.querySelector(".h-rows").innerHTML = o;
        /* the 5 x 5 picture: one row per query; the row of "love" fills with move 4, the others with move 5 */
        const X0 = 738, Y0 = 156, PIT = 42, all = ease(p(4));
        let m = TOK.map((t, j) => mono(X0 + j * PIT + 19, Y0 - 10, t.replace(/[\[\]]/g, ""), 11, pad(j) ? A[2] : MUTED, "text-anchor:middle")).join("");
        SCORE.forEach((row, i) => {
          const wr = softmax(row), vis = i === Q ? g : all;
          m += mono(X0 - 8, Y0 + i * PIT + 24, TOK[i].replace(/[\[\]]/g, ""), 11, i === Q ? TONE.p[2] : MUTED, "text-anchor:end" + (i === Q ? ";font-weight:700" : ""));
          wr.forEach((v, j) => {
            const x = X0 + j * PIT, y = Y0 + i * PIT, blocked = masked && pad(j);
            m += `<rect x="${x}" y="${y}" width="38" height="38" rx="7" fill="#f4f7fb" stroke="${blocked && vis > 0 ? R[1] : "#e1e7ef"}" stroke-width="1.2"${blocked && vis > 0 ? ' stroke-dasharray="3 3"' : ""}/>`
              + (v > 0 && vis > 0 ? `<rect x="${x}" y="${y}" width="38" height="38" rx="7" fill="${pad(j) ? A[3] : T[3]}" opacity="${op((.18 + .82 * v / .7) * vis)}"/>` : "");
          });
        });
        m += `<rect x="${X0 - 4}" y="${Y0 + Q * PIT - 4}" width="${5 * PIT + 4}" height="46" rx="10" fill="none" stroke="${TONE.p[3]}" stroke-width="1.8" stroke-dasharray="4 4" opacity="${op(g)}"/>`
          + `<rect x="678" y="392" width="14" height="14" rx="4" fill="${T[3]}" opacity=".75"/>` + sans(700, 404, "attention weight", 12.5, MUTED)
          + (masked ? `<rect x="678" y="414" width="14" height="14" rx="4" fill="#f4f7fb" stroke="${R[1]}" stroke-dasharray="3 3"/>` + sans(700, 426, "blocked by the mask", 12.5, MUTED)
                    : `<rect x="678" y="414" width="14" height="14" rx="4" fill="${A[3]}" opacity=".75"/>` + sans(700, 426, "attention spent on padding", 12.5, MUTED));
        root.querySelector(".h-grid").innerHTML = m;
        const done = p(3) >= 1, leak = Math.round(100 * (shown[3] + shown[4]));
        put([[5, "3 real tokens + 2 padding"], [masked ? "−∞" : "0", masked ? "in code: the lowest float" : "the mask is switched off"],
             [done ? leak + "%" : "–", !done ? "after the softmax" : leak ? "taken from the real tokens" : "exactly zero"], [done ? (100 - leak) + "%" : "–", "for the query “love”"]]);
        root.querySelectorAll("[data-mask]").forEach(c => c.classList.toggle("is-on", (c.dataset.mask === "on") === masked));
      }});
    root.querySelectorAll("[data-mask]").forEach(c => K.press(c, () => { masked = c.dataset.mask === "on"; api.paint(); }));
  })();

  const phaseRow = (y, names, live, doneTo) => names.map((name, i) => {      // a row of four step cards; one is lit, the finished ones are ticked
    const x = 54 + i * 225, on = i === live, done = i < doneTo, A = TONE.a, T = TONE.t;
    return `<rect x="${x}" y="${y}" width="213" height="42" rx="11" fill="${on ? A[0] : "#fbfcfe"}" stroke="${on ? A[3] : done ? T[1] : "#d6deea"}" stroke-width="${on ? 2.2 : 1.3}"/>`
      + `<circle cx="${x + 22}" cy="${y + 21}" r="11" fill="${on ? A[3] : done ? T[3] : "#c3cedd"}"/>`
      + (done ? `<path d="M${x + 16.5} ${y + 21.3}l3.8 3.9l7-7.6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` : sans(x + 22, y + 25.6, i + 1, 12.5, "#fff", "font-weight:700;text-anchor:middle"))
      + sans(x + 42, y + 26, name, 14.5, on ? A[2] : INK, "font-weight:650") + (i < 3 ? `<path d="M${x + 215} ${y + 21}h8" stroke="#b9c5d6" stroke-width="1.6" stroke-linecap="round"/>` : "");
  }).join("");
  const optChips = (attr, x, y, items, w) => items.map((v, i) => `<g class="tkl-opt" data-${attr}="${v}" role="button" tabindex="0"><rect x="${x + i * (w + 6)}" y="${y}" width="${w}" height="28" rx="14"/><text class="ddp-tag" x="${x + i * (w + 6) + w / 2}" y="${y + 19}" text-anchor="middle" style="font-size:13.5px;font-weight:700">${v}</text></g>`).join("");

  /* ---------- tk-trunc, step 2: tokenize, truncate, pad, stack: three texts against one max_length ---------- */
  (() => {
    const root = slide.querySelector('[data-ddp-scene="tk-trunc"] .tkt2');
    if (!root) return;
    const TOTAL = [12, 8, 5], RY = [146, 212, 278], X0 = 190, PIT = 56, W = 50;
    let L = 8;
    root.classList.add("sc-pl");
    root.innerHTML = K.defs("tkt") + K.card("tkt", 30, 66, 940, 286) + sans(54, 98, "A batch of three texts", 16.5, INK, "font-weight:650") + sans(796, 98, "max_length", 13, MUTED, "text-anchor:end") + optChips("len", 804, 79, [6, 8, 10], 42)
      + `<g class="h-rows"></g>` + K.card("tkt", 30, 362, 940, 84) + `<g class="h-phase"></g>` + K.controls("tkt", 456) + tiles4("tkt", 522, ["max_length", "tokens removed", "padding added", "batch shape"]);
    const put = bigs(root), small = (x, y, txt, tone, o = 1, dy = 0) => `<g opacity="${op(o)}" transform="translate(0 ${f1(dy)})">` + tile(x, y, W, 38, txt, tone, 11.5) + "</g>";
    const api = K.player({root, dur: [1500, 1600, 1400, 1500], rest: "Three texts and one limit. Press → or Next to tokenize them.",
      say: k => { const cut = TOTAL.reduce((n, t) => n + Math.max(0, t - L), 0), pads = TOTAL.reduce((n, t) => n + Math.max(0, L - t), 0);
        return ["The three texts become sequences of 12, 8 and 5 tokens, special tokens included.",
                "Rows longer than " + L + " are cut from the right. [SEP] is kept, so " + cut + " ordinary tokens go.",
                "Rows shorter than " + L + " are filled with [PAD] on the right: " + pads + " padding tokens.",
                "Every row now has " + L + " tokens, so the batch stacks into a 3 × " + L + " tensor with its mask."][k]; },
      paint(a) {
        const p = k => a.rest ? 0 : a.p(k), cutE = ease(seg(p(1), .25, 1)), padE = ease(p(2)), stackE = ease(p(3));
        let o = "";
        TOTAL.forEach((total, r) => {
          const y = RY[r], keep = Math.min(total, L), slot = i => X0 + i * PIT;
          o += sans(54, y + 17, "text " + (r + 1), 14, INK, "font-weight:650") + sans(54, y + 33, (p(1) >= 1 ? keep : total) + " tokens", 12, MUTED);
          for (let i = 0; i < total; i++) {
            const seen = cl(p(0) * total * 1.15 - i), last = i === total - 1, gone = !last && i >= keep - 1 && total > L;
            if (seen <= 0) continue;
            if (last) o += small(lerp(slot(total - 1), slot(keep - 1), total > L ? cutE : 0), y, "[SEP]", "p", seen);
            else if (gone) { if (cutE < 1) o += small(slot(i), y, "t" + i, p(1) > 0 ? "r" : "b", seen * (1 - cutE), 12 * cutE); }
            else o += small(slot(i), y, i ? "t" + i : "[CLS]", i ? "b" : "p", seen);
          }
          for (let i = total; i < L; i++) { const e = cl(padE * (L - total) * 1.1 - (i - total)); if (e > 0) o += small(slot(i), y, "[PAD]", "a", e, -8 * (1 - e)); }
          if (stackE > 0) o += sans(176, y + 54, "mask", 11.5, MUTED, `text-anchor:end;opacity:${op(stackE)}`);
          if (stackE > 0) for (let i = 0; i < L; i++) o += mono(slot(i) + W / 2, y + 54, i < keep ? "1" : "0", 12.5, i < keep ? TONE.t[2] : TONE.a[2], `text-anchor:middle;font-weight:700;opacity:${op(stackE)}`);
        });
        const mx = X0 + L * PIT - 3, line = seg(p(1), 0, .25);              // the limit, drawn when truncation starts
        if (line > 0) o += `<path d="M${mx} 126V334" stroke="${TONE.r[3]}" stroke-width="1.8" stroke-dasharray="5 5" opacity="${op(line)}"/>` + sans(mx + 8, 136, "max_length = " + L, 12.5, TONE.r[2], `font-weight:700;opacity:${op(line)}`);
        if (stackE > 0) o += `<rect x="${X0 - 7}" y="${RY[0] - 8}" width="${L * PIT + 8}" height="${RY[2] - RY[0] + 74}" rx="12" fill="none" stroke="${TONE.t[3]}" stroke-width="2" opacity="${op(stackE)}"/>`;
        root.querySelector(".h-rows").innerHTML = o;
        const live = a.rest ? -1 : a.ph, doneTo = a.rest ? 0 : a.ph + (p(a.ph) >= 1 ? 1 : 0);
        root.querySelector(".h-phase").innerHTML = phaseRow(383, ["Tokenize", "Truncate", "Pad", "Stack"], p(live) >= 1 ? -1 : live, doneTo);
        const cut = TOTAL.reduce((n, t) => n + Math.max(0, t - L), 0), pads = TOTAL.reduce((n, t) => n + Math.max(0, L - t), 0);
        put([[L, "special tokens included"], [p(1) >= 1 ? cut : 0, "from the right, before [SEP]"], [p(2) >= 1 ? pads : 0, "[PAD] tokens"], [p(3) >= 1 ? "3 × " + L : "ragged", "rows × tokens"]]);
        root.querySelectorAll("[data-len]").forEach(c => c.classList.toggle("is-on", +c.dataset.len === L));
      }});
    root.querySelectorAll("[data-len]").forEach(c => K.press(c, () => { L = +c.dataset.len; api.paint(); }));
  })();

  /* ---------- tk-trunc, step 3: a sentence pair cut to max_length, one token per move, under each strategy ---------- */
  (() => {
    const root = slide.querySelector('[data-ddp-scene="tk-trunc"] .tkt3');
    if (!root) return;
    const NA = 10, NB = 7, MAX = 14, NEED = NA + NB + 3 - MAX, MODES = ["longest_first", "only_first", "only_second"];
    let mode = MODES[0], CUT = [];
    const plan = () => { let a = NA, b = NB; CUT = [];               // which sentence loses a token at each move
      for (let i = 0; i < NEED; i++) { const first = mode === "only_first" || (mode === "longest_first" && a > b); CUT.push({first, a, b}); if (first) a--; else b--; } };
    plan();
    root.classList.add("sc-pl");
    root.innerHTML = K.defs("tku") + K.card("tku", 30, 66, 940, 380) + sans(54, 98, "A sentence pair and a limit of " + MAX + " tokens", 16.5, INK, "font-weight:650")
      + MODES.map((m, i) => `<g class="tkl-opt" data-mode="${m}" role="button" tabindex="0"><rect x="${566 + i * 128}" y="79" width="122" height="28" rx="14"/><text class="ddp-mono" x="${627 + i * 128}" y="98" text-anchor="middle" style="font-size:12.5px;font-weight:700">${m}</text></g>`).join("")
      + `<g class="h-pair"></g>` + K.controls("tku", 456) + tiles4("tku", 522, ["max_length", "still to remove", "sentence A", "sentence B"]);
    const put = bigs(root);
    const api = K.player({root, dur: [1500, ...Array(NEED).fill(1300)], rest: "Two sentences for one input. Press → or Next to join them and count.",
      say: k => { if (k === 0) return "[CLS] A [SEP] B [SEP] is " + (NA + NB + 3) + " tokens long. The limit is " + MAX + ", so " + NEED + " tokens must go.";
        const c = CUT[k - 1];
        if (mode === "only_first") return "only_first always cuts sentence A: " + c.a + " tokens become " + (c.a - 1) + ".";
        if (mode === "only_second") return "only_second always cuts sentence B: " + c.b + " tokens become " + (c.b - 1) + ".";
        return c.a === c.b ? "A and B both have " + c.a + " tokens. On a tie, the Python rule cuts the second, B."
          : "A has " + c.a + " tokens and B has " + c.b + ". " + (c.first ? "A" : "B") + " is longer, so it loses its last token."; },
      paint(a) {
        const p = k => a.rest ? 0 : a.p(k), join = ease(p(0));
        let ka = NA, kb = NB, fa = 0, fb = 0, done = 0;              // tokens kept, and how far the token in hand has gone
        CUT.forEach((c, i) => { const e = p(i + 1); if (e >= 1) { done++; if (c.first) ka--; else kb--; } else if (e > 0) { if (c.first) fa = e; else fb = e; } });
        const R = TONE.r, row = (y, name, n, keep, frac, tone, tag) => {
          let o = sans(54, y + 17, name, 14, INK, "font-weight:650") + sans(54, y + 33, keep + " of " + n + " tokens", 12, MUTED);
          for (let i = 0; i < n; i++) { const x = 190 + i * 50, out = i >= keep, going = i === keep - 1 && frac > 0;
            o += out ? `<rect x="${x}" y="${y}" width="44" height="38" rx="9" fill="none" stroke="${R[1]}" stroke-width="1.3" stroke-dasharray="4 4"/>` + mono(x + 22, y + 24, tag + (i + 1), 11.5, R[1], "text-anchor:middle")
                     : tile(x, y, 44, 38, tag + (i + 1), going ? "r" : tone, 11.5, 1, going ? Math.sin(frac * Math.PI) * .9 : 0); }
          return o;
        };
        let o = row(126, "sentence A", NA, ka, fa, "b", "a") + row(190, "sentence B", NB, kb, fb, "t", "b");
        if (join > 0) {                                           // what the model would receive, against the limit
          const wa = ka - ease(fa), wb = kb - ease(fb), PIT = 37, X = 190, y = 306;
          let x = X, m = sans(54, y + 17, "model input", 14, INK, "font-weight:650") + sans(54, y + 33, Math.round(wa + wb + 3) + " tokens", 12, MUTED);
          const block = (w, fill, edge, lab) => { const px = w * PIT - 4; if (px > 1) m += `<rect x="${f1(x)}" y="${y}" width="${f1(px)}" height="38" rx="8" fill="${fill}" stroke="${edge}" stroke-width="1.3"/>` + (lab && px > 40 ? mono(x + px / 2, y + 24, lab, lab.length === 3 ? 10.5 : 13, edge === TONE.p[1] ? TONE.p[2] : edge === TONE.b[1] ? TONE.b[2] : TONE.t[2], "text-anchor:middle;font-weight:700") : ""); x += w * PIT; };
          block(1, TONE.p[0], TONE.p[1], "CLS"); block(wa, TONE.b[0], TONE.b[1], "A: " + ka + " tokens"); block(1, TONE.p[0], TONE.p[1], "SEP"); block(wb, TONE.t[0], TONE.t[1], "B: " + kb + " tokens"); block(1, TONE.p[0], TONE.p[1], "SEP");
          const lim = X + MAX * PIT - 2, over = x - 2 - lim;
          if (over > 2) m += `<rect x="${lim}" y="${y - 6}" width="${f1(over + 4)}" height="50" rx="8" fill="${R[0]}" opacity=".55"/>` + sans(lim + over / 2 + 2, y + 62, "over the limit", 12, R[2], "text-anchor:middle;font-weight:700");
          const tot = ka + kb + 3, fits = tot <= MAX;
          m += sans(54, 419, "count", 14, INK, "font-weight:650") + mono(190, 420, "1 + " + ka + " + 1 + " + kb + " + 1 = " + tot, 16, INK, "font-weight:600")
            + `<rect x="430" y="400" width="${fits ? 150 : 170}" height="30" rx="15" fill="${fits ? TONE.t[0] : R[0]}" stroke="${fits ? TONE.t[1] : R[1]}" stroke-width="1.3"/>`
            + sans(430 + (fits ? 75 : 85), 420, fits ? "fits the limit" : (tot - MAX) + " over the limit", 13.5, fits ? TONE.t[2] : R[2], "text-anchor:middle;font-weight:700");
          m += `<path d="M${lim} ${y - 22}V${y + 50}" stroke="${R[3]}" stroke-width="1.8" stroke-dasharray="5 5"/>` + sans(lim - 6, y - 12, "max_length = " + MAX, 12.5, R[2], "text-anchor:end;font-weight:700");
          o += `<path d="M54 270H946" stroke="#e3e9f2" stroke-width="1.2"/><g opacity="${op(join)}" transform="translate(0 ${f1(-10 * (1 - join))})">${m}</g>`;
        }
        root.querySelector(".h-pair").innerHTML = o;
        put([[MAX, "special tokens included"], [p(0) >= 1 ? NEED - done : "–", "of " + NEED], [ka, "of " + NA + " tokens kept"], [kb, "of " + NB + " tokens kept"]]);
        root.querySelectorAll("[data-mode]").forEach(c => c.classList.toggle("is-on", c.dataset.mode === mode));
      }});
    root.querySelectorAll("[data-mode]").forEach(c => K.press(c, () => { mode = c.dataset.mode; plan(); api.settle(0); }));
  })();

  /* ---------- tk-sentencepiece, step 1: a round trip. Spaces become the symbol U+2581, pieces are cut, and decoding undoes it ---------- */
  (() => {
    const root = slide.querySelector('[data-ddp-scene="tk-sentencepiece"] .tksp1');
    if (!root) return;
    const BAR = "▁", RAW = "Hello tokenization.", PIECES = [BAR + "Hello", BAR + "token", "ization", "."], LABEL = ["raw text", "spaces escaped", "pieces", "joined again", "text back"], Y = [182, 236, 290, 344, 398];
    const mark = t => esc(t).replace(/▁/g, `<tspan style="fill:${TONE.a[2]};font-weight:700">${BAR}</tspan>`);
    const strip = (y, html, tone) => `<rect x="210" y="${y}" width="330" height="38" rx="9" fill="${tone ? TONE[tone][0] : "#f4f7fb"}" stroke="${tone ? TONE[tone][1] : "#d6deea"}" stroke-width="1.3"/>`
      + `<text class="ddp-mono" x="226" y="${y + 25}" xml:space="preserve" style="font-size:18px;font-weight:600;fill:${tone ? TONE[tone][2] : INK}">${html}</text>`;
    const ROW = [y => strip(y, esc(RAW)), y => strip(y, mark(BAR + RAW.replace(/ /g, BAR))),
                 y => { let x = 210, o = ""; PIECES.forEach(t => { const w = 22 + 11 * t.length; o += tile(x, y, w, 38, t, t[0] === BAR ? "b" : "t", 17); x += w + 7; }); return o; },
                 y => strip(y, mark(PIECES.join(""))),
                 y => strip(y, esc(RAW), "t") + `<circle cx="566" cy="${y + 19}" r="11" fill="${TONE.t[3]}"/><path d="M560.5 ${y + 19.3}l3.8 3.9l7-7.6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` + sans(586, y + 24, "the same as the raw text", 13.5, TONE.t[2], "font-weight:650")];
    root.classList.add("sc-pl");
    root.innerHTML = K.defs("tkz") + K.card("tkz", 30, 66, 940, 84) + `<g class="h-phase"></g>` + K.card("tkz", 30, 160, 940, 286) + LABEL.map((l, r) => sans(54, Y[r] + 24, l, 13.5, MUTED)).join("") + `<g class="h-rows"></g>`
      + K.controls("tkz", 456) + tiles4("tkz", 522, ["characters", "pieces", "spaces lost", "word splitter needed"]);
    const put = bigs(root);
    K.player({root, dur: [1500, 1600, 1400, 1500], rest: "A sentence as it was typed. Press → or Next to tokenize it with SentencePiece.",
      say: ["No word splitter runs. Each space becomes the symbol " + BAR + ", and one more " + BAR + " is put in front.",
            "The string is cut into pieces from the vocabulary. A " + BAR + " stays with the piece after it.",
            "To decode, the pieces are simply joined. No rule about spaces or languages is needed.",
            "Every " + BAR + " becomes a space again and the leading one is dropped. The text is back."],
      paint(a) {
        const prog = r => r === 0 ? 1 : a.rest ? 0 : a.p(r - 1), live = a.rest ? -1 : a.ph, done = k => !a.rest && a.p(k) >= 1;
        root.querySelector(".h-phase").innerHTML = phaseRow(87, ["Escape spaces", "Cut into pieces", "Join", "Unescape"], live >= 0 && !done(live) ? live : -1, a.rest ? 0 : live + (done(live) ? 1 : 0));
        root.querySelector(".h-rows").innerHTML = ROW.map((draw, r) => { const e = ease(prog(r)); return e > 0 ? `<g opacity="${op(e)}" transform="translate(0 ${f1(-16 * (1 - e))})">${draw(Y[r])}</g>` : ""; }).join("");
        put([[RAW.length, "in the raw text"], [done(1) ? PIECES.length : "–", "from the vocabulary"], [done(3) ? 0 : "–", "after the round trip"], ["none", "it works on raw characters"]]);
      }});
  })();

  /* ---------- tk-sentencepiece, step 2: BPE grows to the target size, the unigram model prunes down to it (a sketch of sizes) ---------- */
  (() => {
    const root = slide.querySelector('[data-ddp-scene="tk-sentencepiece"] .tksp2');
    if (!root) return;
    const X0 = 250, W = 680, KEEP = .75, TARGET = Math.pow(KEEP, 4), xt = X0 + W * TARGET, B = TONE.b, P = TONE.p, R = TONE.r;
    root.classList.add("sc-pl");
    root.innerHTML = K.defs("tky") + K.card("tky", 30, 66, 940, 380) + sans(54, 98, "Two learners, one target size", 16.5, INK, "font-weight:650") + sans(946, 98, "bar length = vocabulary size", 13, MUTED, "text-anchor:end")
      + sans(54, 190, "BPE", 15, B[2], "font-weight:700") + sans(54, 210, "merges upwards", 12.5, MUTED) + sans(54, 318, "Unigram", 15, P[2], "font-weight:700") + sans(54, 338, "prunes downwards", 12.5, MUTED)
      + `<path d="M${f1(xt)} 132V350" stroke="${TONE.t[3]}" stroke-width="1.8" stroke-dasharray="5 5"/>` + sans(xt, 126, "target size", 12.5, TONE.t[2], "text-anchor:middle;font-weight:700")
      + `<g class="h-lanes"></g>` + K.controls("tky", 456) + tiles4("tky", 522, ["default learner", "kept per round", "unigram size", "BPE adds"]);
    const put = bigs(root);
    K.player({root, dur: [1700, 1300, 1600, 2200, 1600], rest: "The same text and the same target size. Press → or Next to watch each learner get there.",
      say: ["BPE starts with the single characters and grows: every merge adds one piece.",
            "The unigram model starts from the other side: a large set of candidate pieces.",
            "Each piece is scored by how much the likelihood falls without it. The best 75% stay.",
            "Score, prune, repeat. Every round keeps 75% of what is left.",
            "It stops at the target size: the same size as BPE, reached from the other side."],
      paint(a) {
        const p = k => a.rest ? 0 : a.p(k), bpe = lerp(.035, TARGET, ease(p(0))), seed = ease(p(1));
        const stepTo = (from, to, e) => lerp(from, to, ease(e));                       // one prune
        let size = 1, was = 1, fade = 0;
        [[p(2), 1], [seg(p(3), 0, .5), 2], [seg(p(3), .5, 1), 3], [p(4), 4]].forEach(([e, n]) => { if (e > 0) { const from = Math.pow(KEEP, n - 1), to = Math.pow(KEEP, n); size = stepTo(from, to, e); if (e < 1) { was = from; fade = 1 - e; } } });
        let o = `<rect x="${X0}" y="170" width="${W}" height="46" rx="10" fill="#f4f7fb" stroke="#e1e7ef"/><rect x="${X0}" y="170" width="${f1(W * bpe)}" height="46" rx="10" fill="${B[3]}"/>`
          + sans(X0 + W * bpe + 12, 199, a.rest ? "characters only" : p(0) < 1 ? "+1 piece per merge" : "merging stops here", 13, B[2], "font-weight:650")
          + `<rect x="${X0}" y="298" width="${W}" height="46" rx="10" fill="#f4f7fb" stroke="#e1e7ef"/>`;
        if (seed > 0) {
          if (fade > 0) o += `<rect x="${f1(X0 + W * size)}" y="298" width="${f1(W * (was - size))}" height="46" rx="10" fill="${R[0]}" stroke="${R[1]}" stroke-width="1.3" stroke-dasharray="5 5" opacity="${op(fade)}"/>`;
          o += `<rect x="${X0}" y="298" width="${f1(W * size)}" height="46" rx="10" fill="${P[3]}" opacity="${op(seed)}"/>`
            + [1, 2, 3, 4].map(n => { const x = X0 + W * Math.pow(KEEP, n), hit = size <= Math.pow(KEEP, n) + .002; return `<path d="M${f1(x)} 348v8" stroke="${hit ? P[3] : "#c3cedd"}" stroke-width="1.6" stroke-linecap="round"/>` + sans(x, 372, Math.round(100 * Math.pow(KEEP, n)) + "%", 12, hit ? P[2] : MUTED, "text-anchor:middle" + (hit ? ";font-weight:700" : "")); }).join("")
            + sans(X0 + W, 372, "seed", 12, MUTED, "text-anchor:end") + (size > .99 ? sans(X0 + W / 2, 327, "many candidate pieces", 13, "#fff", `text-anchor:middle;font-weight:650;opacity:${op(seed)}`) : "");
        } else o += sans(X0 + 14, 327, "not started", 13, MUTED);
        root.querySelector(".h-lanes").innerHTML = o;
        put([["unigram", "--model_type"], ["75%", "--shrinking_factor 0.75"], [seed >= 1 ? Math.round(size * 100) + "%" : "–", "of its seed vocabulary"], ["+1", "piece per merge"]]);
      }});
  })();

  const textChips = (attr, items, right, y) => {              // option chips with text labels, laid out right to left from x = right
    let x = right; return [...items].reverse().map(([v, lab]) => { const w = lab.length * 7.6 + 26; x -= w;
      const g = `<g class="tkl-opt" data-${attr}="${v}" role="button" tabindex="0"><rect x="${f1(x)}" y="${y}" width="${f1(w)}" height="28" rx="14"/><text class="ddp-tag" x="${f1(x + w / 2)}" y="${y + 19}" text-anchor="middle" style="font-size:13px;font-weight:700">${esc(lab)}</text></g>`;
      x -= 6; return g; }).join("");
  };
  const tick = (x, y, tone = "t") => `<circle cx="${x}" cy="${y}" r="10" fill="${TONE[tone][3]}"/><path d="M${x - 5} ${y + .3}l3.5 3.6l6.4-7" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`;

  /* ---------- tk-chat, step 3: a chat template renders two messages, one per move, then the generation prompt ---------- */
  (() => {
    const root = slide.querySelector('[data-ddp-scene="tk-chat"] .tkc');
    if (!root) return;
    const P = "p", R = "r", T = "t", A = "a", B = "b", M = "m";
    const F = {
      chatml: {chip: "ChatML", big: "ChatML", who: "OpenAI and Qwen", gen: [[["<|im_start|>", P], ["assistant", T]]],
               msgs: [[[["<|im_start|>", P], ["system"]], [["You are helpful."]], [["<|im_end|>", R]]], [[["<|im_start|>", P], ["user"]], [["Hello!"]], [["<|im_end|>", R]]]],
               say: ["The system message becomes <|im_start|>system, its text, then <|im_end|>.", "The user message is wrapped the same way, under the role name user.",
                     "add_generation_prompt opens an assistant turn: the model writes from here."]},
      zephyr: {chip: "role tokens", big: "roles", who: "Zephyr", gen: [[["<|assistant|>", T]]],
               msgs: [[[["<|system|>", P]], [["You are helpful."], ["</s>", R]]], [[["<|user|>", B]], [["Hello!"], ["</s>", R]]]],
               say: ["The system message follows <|system|> and ends with </s>.", "The user message follows <|user|> and also ends with </s>.",
                     "add_generation_prompt appends <|assistant|>: the model writes from here."]},
      llama2: {chip: "[INST]", big: "[INST]", who: "Llama 2 chat", gen: null,
               msgs: [[[["<s>", M], ["[INST] ", P], ["<<SYS>>", A]], [["You are helpful."]], [["<</SYS>>", A]], []], [[["Hello! "], ["[/INST]", P]]]],
               say: ["Llama 2 puts the system prompt in <<SYS>> … <</SYS>>, inside [INST].", "The user message follows, and [/INST] closes the instruction.",
                     "Nothing is added: the model's reply simply follows [/INST]."]},
      alpaca: {chip: "### headers", big: "###", who: "Alpaca style", gen: [[["### Response:", T]]],
               msgs: [[[["You are helpful."]], []], [[["### Instruction:", P]], [["Hello!"]], []]],
               say: ["Alpaca-style prompts use no special tokens: the system text comes first.", "The user message goes under the plain header ### Instruction:.",
                     "add_generation_prompt appends ### Response:, and the model writes from there."]},
    };
    let key = "chatml";
    const LH = 33, LX = 396, LY = 136, GROUP = [P, B, T];
    const line = (segs, shown, y) => {                       // one rendered line, typed up to `shown` characters
      let left = shown, sp = "", marks = 0;
      segs.forEach(([txt, tone]) => { if (left <= 0) return; const part = txt.slice(0, left); left -= txt.length; if (part.length === txt.length && tone && txt.trim()) marks++;
        const fill = !tone ? INK : tone === M ? MUTED : TONE[tone][2];
        sp += `<tspan style="fill:${fill};${tone && tone !== M ? "font-weight:700" : ""}">${esc(part)}</tspan>`; });
      return {svg: `<text class="ddp-mono" x="${LX}" y="${y}" xml:space="preserve" style="font-size:16px">${sp}</text>`, marks};
    };
    const card = (y, role, tone, text, on, ghost) => `<rect x="54" y="${y}" width="252" height="92" rx="12" fill="${ghost ? "none" : on ? TONE.a[0] : "#fbfcfe"}" stroke="${on ? TONE.a[3] : ghost ? "#b9c5d6" : "#d6deea"}" stroke-width="${on ? 2.2 : 1.3}"${ghost ? ' stroke-dasharray="5 5"' : ""}/>`
      + `<rect x="70" y="${y + 14}" width="${role.length * 7.6 + 50}" height="24" rx="12" fill="${TONE[tone][0]}" stroke="${TONE[tone][1]}"/>` + sans(82, y + 30.5, "role: " + role, 12.5, TONE[tone][2], "font-weight:700")
      + mono(72, y + 68, text, 15, ghost ? MUTED : INK, "font-weight:600");
    root.classList.add("sc-pl");
    root.innerHTML = K.defs("tkc") + K.card("tkc", 30, 66, 300, 380) + sans(54, 98, "Messages", 16.5, INK, "font-weight:650")
      + K.card("tkc", 342, 66, 628, 380) + sans(366, 98, "Rendered prompt", 16.5, INK, "font-weight:650")
      + textChips("fmt", Object.keys(F).map(k => [k, F[k].chip]), 946, 79) + `<g class="h-scene"></g>`
      + K.controls("tkc", 456) + tiles4("tkc", 522, ["template", "messages rendered", "markers written", "generation prompt"]);
    const put = bigs(root);
    const api = K.player({root, dur: [2000, 1800, 1700], rest: "Two messages, stored as data. Press → or Next to render them with the template.",
      say: k => F[key].say[k],
      paint(a) {
        const f = F[key], prog = g => a.rest ? 0 : a.p(g), live = a.rest ? -1 : a.ph;
        const groups = [...f.msgs, f.gen || []];
        let o = card(118, "system", P, '"You are helpful."', live === 0 && prog(0) < 1) + card(224, "user", B, '"Hello!"', live === 1 && prog(1) < 1)
          + `<g opacity="${op(seg(prog(2), 0, .4))}">` + card(330, "assistant", T, "written by the model", false, true) + "</g>";
        let y = LY, marks = 0, genRow = -1, lastRow = 0;
        groups.forEach((lines, g) => {
          const pg = prog(g), n = Math.max(1, lines.length), y0 = y;
          lines.forEach((segs, j) => {
            const len = segs.reduce((m, [txt]) => m + txt.length, 0), shown = Math.round(len * cl(pg * n * 1.15 - j));
            if (pg > 0 && (shown > 0 || !len)) { const r = line(segs, shown, y); o += r.svg; marks += r.marks; lastRow = y; }
            if (g === 2) genRow = y;
            y += LH;
          });
          if (pg > 0 && lines.length) {                      // a coloured bar groups the lines of one message, joined to the message card
            o += `<rect x="366" y="${y0 - 21}" width="5" height="${f1(Math.min(1, pg * 1.3) * (y - y0 - 6))}" rx="2.5" fill="${TONE[GROUP[g]][3]}" opacity=".8"/>`;
            if (g < 2 && pg < 1) o += `<path d="M306 ${164 + g * 106}C336 ${164 + g * 106} 336 ${y0 - 8} 362 ${y0 - 8}" fill="none" stroke="${TONE.a[3]}" stroke-width="1.8" stroke-dasharray="4 4" opacity="${op(seg(pg, 0, .2) * (1 - seg(pg, .85, 1)))}"/>`;
          }
        });
        const done = seg(prog(2), .55, 1);
        if (done > 0) {
          const row = f.gen ? genRow : lastRow;
          o += `<rect x="380" y="${row - 23}" width="566" height="32" rx="8" fill="${TONE.t[0]}" stroke="${TONE.t[1]}" stroke-width="1.4" opacity="${op(done * (f.gen ? 1 : .6))}"/>`;
          const r = line(f.gen ? f.gen[0] : groups[1][groups[1].length - 1], 99, row); o += r.svg.replace("<text ", `<text opacity="${op(f.gen ? 1 : 1)}" `);
          o += `<g opacity="${op(done)}"><rect x="${f.gen ? 700 : 640}" y="${row + 16}" width="${f.gen ? 240 : 300}" height="26" rx="13" fill="${TONE.t[0]}" stroke="${TONE.t[1]}"/>`
            + sans(f.gen ? 820 : 790, row + 33.5, f.gen ? "the model continues from here" : "nothing added: the reply follows", 12.5, TONE.t[2], "text-anchor:middle;font-weight:700") + "</g>";
        }
        root.querySelector(".h-scene").innerHTML = o;
        const rendered = a.rest ? 0 : [0, 1].filter(g => prog(g) >= 1).length;
        put([[f.big, f.who], [rendered, "of 2, one per move"], [marks, "special tokens and headers"],
             [prog(2) >= 1 ? (f.gen ? "added" : "none") : "–", f.gen ? "add_generation_prompt=True" : "this format needs none"]]);
        root.querySelectorAll("[data-fmt]").forEach(c => c.classList.toggle("is-on", c.dataset.fmt === key));
      }});
    root.querySelectorAll("[data-fmt]").forEach(c => K.press(c, () => { key = c.dataset.fmt; api.paint(); }));
  })();

  /* ---------- tk-wordpiece, step 2: longest match first on a toy vocabulary, one piece per move ---------- */
  (() => {
    const root = slide.querySelector('[data-ddp-scene="tk-wordpiece"] .tkw');
    if (!root) return;
    // every piece of bert-base-uncased that these three words reach; all the longer candidates tried before them are not in its vocabulary
    const VOCAB = ["un", "unto", "token", "##break", "##able", "##ken", "##ized", "##izer", "##s"], HAS = new Set(VOCAB);
    const WORDS = ["unbreakable", "untokenized", "tokenizers"], CW = 44;
    let word = WORDS[0], PLAN = [];
    const prepare = () => { PLAN = []; let i = 0;
      while (i < word.length) { const tries = []; let hit = 0;
        for (let j = word.length; j > i; j--) { const c = (i ? "##" : "") + word.slice(i, j); tries.push(c); if (HAS.has(c)) { hit = j; break; } }
        PLAN.push({i, j: hit, piece: tries[tries.length - 1], tries}); i = hit; } };
    prepare();
    const vx = []; { let x = 54; VOCAB.forEach(v => { const w = v.length * 8.6 + 20; vx.push([x, w]); x += w + 6; }); }
    root.classList.add("sc-pl");
    root.innerHTML = K.defs("tkw") + K.card("tkw", 30, 66, 940, 100) + sans(54, 96, "Pieces of BERT's vocabulary", 16.5, INK, "font-weight:650") + sans(946, 96, "bert-base-uncased has 30,522", 13, MUTED, "text-anchor:end")
      + K.card("tkw", 30, 176, 940, 270) + sans(54, 206, "The word", 16.5, INK, "font-weight:650") + textChips("word", WORDS.map(w => [w, w]), 946, 187) + `<g class="h-scene"></g>`
      + K.controls("tkw", 456) + tiles4("tkw", 522, ["position", "lookups", "pieces", "[UNK] needed"]);
    const put = bigs(root);
    const q = s => "“" + s + "”";
    const api = K.player({root, dur: [2600, 2200, 1800, 1500], rest: "A word that is not in the vocabulary. Press → or Next to find its pieces.",
      say: k => { if (k === 3) return q(word) + " = " + PLAN.map(x => x.piece).join(" ") + ": " + PLAN.reduce((n, x) => n + x.tries.length, 0) + " lookups, and no [UNK].";
        const P = PLAN[k], n = P.tries.length;
        return n === 1 ? "Position " + P.i + ": " + q(P.piece) + " is in V at the first lookup." : "Position " + P.i + ": " + n + " lookups, from " + q(P.tries[0]) + " down to " + q(P.piece) + "."; },
      paint(a) {
        const x0 = 500 - word.length * CW / 2, k = a.rest ? -1 : a.ph, p = k < 0 ? 0 : a.p(k);
        const found = i => k > i || (k === i && p >= .82) || k === 3;
        let o = "", lookups = 0, at = 0, cand = null, ok = false;
        PLAN.forEach((P, i) => { if (found(i)) lookups += P.tries.length; });
        if (k >= 0 && k < 3) { const P = PLAN[k], t = Math.min(P.tries.length - 1, Math.floor(seg(p, 0, .78) * P.tries.length)); cand = P.tries[t]; ok = t === P.tries.length - 1 && seg(p, 0, .78) > 0;
          at = P.i; if (p < .82) lookups += t + 1; }
        VOCAB.forEach((v, i) => { const [x, w] = vx[i], lit = PLAN.some((P, j) => P.piece === v && found(j)), now = ok && cand === v;
          o += tile(x, 112, w, 34, v, now ? "a" : lit ? "t" : "n", 14, lit || now ? 1 : .75); });
        [...word].forEach((ch, i) => { const used = PLAN.some((P, j) => found(j) && i >= P.i && i < P.j);
          o += `<rect x="${f1(x0 + i * CW + 2)}" y="228" width="${CW - 4}" height="44" rx="8" fill="${used ? "#eef2f7" : "#fff"}" stroke="#d6deea" stroke-width="1.3"/>`
            + mono(x0 + i * CW + CW / 2, 257, ch, 20, used ? MUTED : INK, "text-anchor:middle;font-weight:600"); });
        if (cand && p < .82) {                                // the window being looked up
          const P = PLAN[k], len = cand.replace("##", "").length, C = ok ? TONE.t : TONE.a;
          o += `<rect x="${f1(x0 + P.i * CW - 2)}" y="222" width="${f1(len * CW + 4)}" height="56" rx="11" fill="none" stroke="${C[3]}" stroke-width="2.4"/>`
            + mono(500, 322, cand, 22, C[2], "text-anchor:middle;font-weight:700")
            + `<rect x="${ok ? 410 : 400}" y="334" width="${ok ? 180 : 200}" height="26" rx="13" fill="${ok ? TONE.t[0] : TONE.r[0]}" stroke="${ok ? TONE.t[1] : TONE.r[1]}"/>`
            + sans(500, 351.5, ok ? "in the vocabulary" : "not in the vocabulary", 13, ok ? TONE.t[2] : TONE.r[2], "text-anchor:middle;font-weight:700");
        }
        PLAN.forEach((P, i) => {                              // the pieces found, each under the characters it covers
          const e = k === i ? ease(seg(p, .8, 1)) : found(i) ? 1 : 0; if (e <= 0) return;
          o += `<g transform="translate(0 ${f1(-14 * (1 - e))})">` + tile(x0 + P.i * CW + 2, 384, (P.j - P.i) * CW - 4, 42, P.piece, P.i ? "t" : "b", 19, e, k === 3 ? .0 : 0) + "</g>";
        });
        root.querySelector(".h-scene").innerHTML = o;
        const pieces = PLAN.filter((_, i) => found(i)).length;
        put([[k === 3 ? word.length : at, "of " + word.length + " characters"], [lookups, "vocabulary checks"], [pieces, PLAN.map(x => x.piece).slice(0, pieces).join(" ") || "none yet"], ["no", "every position found a piece"]]);
        root.querySelectorAll("[data-word]").forEach(c => c.classList.toggle("is-on", c.dataset.word === word));
      }});
    root.querySelectorAll("[data-word]").forEach(c => K.press(c, () => { word = c.dataset.word; prepare(); api.settle(0); }));
  })();

  /* ---------- tk-greedy, step 2: a tie, a choice, and the pair that the choice destroys ---------- */
  (() => {
    const root = slide.querySelector('[data-ddp-scene="tk-greedy"] .tkgr');
    if (!root) return;
    const WORDS = ["low", "lower", "lowest"], ROWY = [120, 186, 252];
    const count = state => { const m = new Map(); state.forEach(w => { for (let i = 0; i + 1 < w.length; i++) { const k = w[i] + " " + w[i + 1]; m.set(k, (m.get(k) || 0) + 1); } }); return [...m.entries()]; };
    const S0 = WORDS.map(w => [...w]), C0 = count(S0);
    let pick = "l o";
    root.classList.add("sc-pl");
    root.innerHTML = K.defs("tkr") + K.card("tkr", 30, 66, 470, 262) + sans(54, 98, "The text", 16.5, INK, "font-weight:650")
      + K.card("tkr", 512, 66, 458, 262) + sans(536, 98, "Pair counts", 16.5, INK, "font-weight:650") + sans(796, 98, "commit to", 13, MUTED, "text-anchor:end") + textChips("pick", [["l o", "l + o"], ["o w", "o + w"]], 946, 79)
      + K.card("tkr", 30, 338, 940, 108) + sans(54, 368, "Vocabulary V", 15, TONE.t[2], "font-weight:650") + `<g class="h-scene"></g>`
      + K.controls("tkr", 456) + tiles4("tkr", 522, ["tied at the top", "chosen", "the other pair now", "added to V"]);
    const put = bigs(root);
    const other = () => pick === "l o" ? "o w" : "l o";
    const api = K.player({root, dur: [1400, 1500, 1700, 1800], rest: "Three words, split into characters. Press → or Next to count the pairs.",
      say: k => { const [a, b] = pick.split(" "), [c, d] = other().split(" ");
        return ["Two pairs share the top count: " + "l o and o w both appear 3 times.",
                pick === "l o" ? "This BPE breaks the tie with the pair it saw first, l + o, and commits." : "Suppose BPE takes o + w instead. It commits at once either way.",
                "Every " + a + " followed by " + b + " becomes " + a + b + ", and " + a + b + " joins the vocabulary.",
                "Recount: " + c + " " + d + " has gone to 0, because every o is now inside " + a + b + ". It can never be merged."][k]; },
      paint(a) {
        const p = k => a.rest ? 0 : a.p(k), [pa, pb] = pick.split(" "), pair = {a: pa, b: pb};
        const S1 = S0.map(w => mergeWord(w, pair)), C1 = count(S1), e = ease(p(2)), hi = seg(p(1), 0, .3) * (1 - seg(p(2), .6, .8));
        let o = "";
        WORDS.forEach((w, r) => { o += mono(54, ROWY[r] + 26, w, 17, MUTED) + wordRow(160, ROWY[r], S0[r], S1[r], e, pair, hi); });
        const after = p(3) > 0, list = after ? C1 : C0, fade = after ? ease(seg(p(3), 0, .5)) : 1;
        list.forEach(([key, n], i) => {
          const y = 116 + i * 33, top = !after && n === 3, chosen = !after && key === pick && p(1) > 0, G = chosen ? TONE.a : top && p(0) > 0 ? TONE.a : TONE.b;
          const grow = after ? 1 : ease(p(0));
          if (chosen) o += `<rect x="524" y="${y - 4}" width="434" height="30" rx="9" fill="${TONE.a[0]}" stroke="${TONE.a[1]}" stroke-width="1.3"/>`;
          o += `<g opacity="${op(fade)}">` + mono(540, y + 16, key.replace(" ", "  "), 16, chosen ? TONE.a[2] : INK, "font-weight:600")
            + `<rect x="650" y="${y + 3}" width="216" height="16" rx="5" fill="#eef2f7"/><rect x="650" y="${y + 3}" width="${f1(Math.max(2, 216 * n / 3 * grow))}" height="16" rx="5" fill="${G[3]}"/>`
            + sans(880, y + 16, p(0) > 0 || after ? n : "", 15, INK, "font-weight:700")
            + (top && p(0) > 0 ? sans(946, y + 16, chosen ? "chosen" : "tie", 12.5, chosen ? TONE.a[2] : MUTED, "text-anchor:end;font-weight:700") : "") + "</g>";
        });
        if (after) {                                          // the pair the choice destroyed
          const y = 116 + list.length * 33, g = ease(seg(p(3), .4, 1));
          o += `<g opacity="${op(g)}">` + mono(540, y + 16, other().replace(" ", "  "), 16, TONE.r[2], "font-weight:600;text-decoration:line-through")
            + `<rect x="650" y="${y + 3}" width="216" height="16" rx="5" fill="${TONE.r[0]}" stroke="${TONE.r[1]}" stroke-dasharray="4 4"/>` + sans(880, y + 16, "0", 15, TONE.r[2], "font-weight:700")
            + sans(946, y + 16, "gone", 12.5, TONE.r[2], "text-anchor:end;font-weight:700") + "</g>";
        }
        let x = 54;
        ["l", "o", "w", "e", "r", "s", "t"].forEach(c => { o += tile(x, 384, 38, 36, c, "b", 16); x += 44; });
        const v = ease(seg(p(2), .6, 1)); if (v > 0) o += `<g transform="translate(0 ${f1(8 * (1 - v))})">` + tile(x + 12, 384, 56, 36, pa + pb, "t", 16, v) + "</g>";
        root.querySelector(".h-scene").innerHTML = o;
        put([[p(0) > 0 ? 2 : "–", "l o and o w, 3 each"], [p(1) > 0 ? pa + " + " + pb : "–", "no look at what follows"], [p(3) >= .4 ? 0 : 3, p(3) >= .4 ? other() + " no longer exists" : other() + " before the merge"],
             [p(2) >= 1 ? pa + pb : "–", "and never removed"]]);
        root.querySelectorAll("[data-pick]").forEach(c => c.classList.toggle("is-on", c.dataset.pick === pick));
      }});
    root.querySelectorAll("[data-pick]").forEach(c => K.press(c, () => { pick = c.dataset.pick; api.settle(0); }));
  })();

  /* ---------- tk-files, step 3: Hello world through GPT-2's two files and back ---------- */
  (() => {
    const root = slide.querySelector('[data-ddp-scene="tk-files"] .tkf');
    if (!root) return;
    const G = "Ġ", WORDS = [["Hello", 15496], [G + "world", 995]], LABEL = ["text", "pre-tokenized", "characters", "after merges.txt", "after vocab.json", "decoded"];
    const Y = [86, 142, 198, 254, 310, 366], X0 = 210, CW = 34;
    const strip = (y, txt, tone) => `<rect x="${X0}" y="${y}" width="250" height="40" rx="9" fill="${tone ? TONE[tone][0] : "#f4f7fb"}" stroke="${tone ? TONE[tone][1] : "#d6deea"}" stroke-width="1.3"/>`
      + mono(X0 + 16, y + 26, txt, 18, tone ? TONE[tone][2] : INK, "font-weight:600");
    const spots = []; { let x = X0; WORDS.forEach(([w]) => { const chars = [...w]; spots.push({x, chars, w: chars.length * CW - 4}); x += chars.length * CW + 26; }); }
    const file = (y, name, on, done) => `<rect x="770" y="${y + 4}" width="176" height="32" rx="8" fill="${on ? TONE.a[0] : done ? TONE.t[0] : "#fbfcfe"}" stroke="${on ? TONE.a[3] : done ? TONE.t[1] : "#d6deea"}" stroke-width="${on ? 2 : 1.3}"/>`
      + `<path d="M784 ${y + 11}h10l5 5v13h-15z" fill="#fff" stroke="${on ? TONE.a[3] : "#9fb0c8"}" stroke-width="1.3" stroke-linejoin="round"/>` + mono(808, y + 25, name, 14, on ? TONE.a[2] : INK, "font-weight:700");
    root.classList.add("sc-pl");
    root.innerHTML = K.defs("tkf") + K.card("tkf", 30, 66, 940, 380) + LABEL.map((l, r) => sans(54, Y[r] + 25, l, 13.5, MUTED)).join("") + `<g class="h-scene"></g>`
      + K.controls("tkf", 456) + tiles4("tkf", 522, ["tokens", "merges in GPT-2", "entries in GPT-2", "IDs"]);
    const put = bigs(root);
    K.player({root, dur: [1500, 1400, 1900, 1700, 1700], rest: "Plain text. Press → or Next to tokenize it with GPT-2's two files.",
      say: ["Pre-tokenization cuts the text into Hello and Ġworld; the space travels as Ġ.", "Each piece is split into characters, the starting point for the merges.",
            "merges.txt is replayed, best rank first, and rebuilds each piece into one token.", "vocab.json maps each token to its ID: Hello is 15496 and Ġworld is 995.",
            "Decoding reads vocab.json backwards and turns Ġ into a space. The text is back."],
      paint(a) {
        const p = k => a.rest ? 0 : a.p(k), live = a.rest ? -1 : a.ph, inn = (e, body) => e > 0 ? `<g opacity="${op(e)}" transform="translate(0 ${f1(-12 * (1 - e))})">${body}</g>` : "";
        let o = strip(Y[0], "Hello world");
        o += inn(ease(p(0)), WORDS.map(([w], i) => tile(spots[i].x, Y[1], spots[i].w, 40, w, w[0] === G ? "t" : "b", 18)).join(""));
        o += inn(ease(p(1)), spots.map(sp => sp.chars.map((c, j) => tile(sp.x + j * CW, Y[2], CW - 4, 40, c, c === G ? "t" : "n", 17)).join("")).join(""));
        const m = ease(seg(p(2), .1, .75)), whole = ease(seg(p(2), .6, 1));
        if (p(2) > 0) spots.forEach((sp, i) => {               // the characters close up, and the whole token takes their place
          const cx = sp.x + sp.w / 2;
          if (whole < 1) sp.chars.forEach((c, j) => { const x = lerp(sp.x + j * CW, cx - (CW - 4) / 2, m); o += tile(x, Y[3], CW - 4, 40, c, "n", 17, 1 - whole); });
          if (whole > 0) o += tile(sp.x, Y[3], sp.w, 40, WORDS[i][0], "t", 18, whole);
        });
        o += inn(ease(p(3)), WORDS.map(([w, id], i) => `<path d="M${spots[i].x + spots[i].w / 2} ${Y[3] + 42}v12" stroke="#9fb0c8" stroke-width="1.6"/>` + tile(spots[i].x, Y[4], spots[i].w, 40, String(id), "p", 18)).join(""));
        o += inn(ease(p(4)), strip(Y[5], "Hello world", "t") + tick(484, Y[5] + 20) + sans(502, Y[5] + 25, "the same text", 13.5, TONE.t[2], "font-weight:650"));
        o += file(Y[3], "merges.txt", live === 2 && p(2) < 1, p(2) >= 1) + file(Y[4], "vocab.json", (live === 3 && p(3) < 1) || (live === 4 && p(4) < 1), p(3) >= 1);
        root.querySelector(".h-scene").innerHTML = o;
        put([[p(0) >= 1 ? 2 : "–", "Hello and Ġworld"], ["50,000", "one rule per line"], ["50,257", "256 bytes, the merges, one more"], [p(3) >= 1 ? 2 : "–", p(3) >= 1 ? "15496 and 995" : "after the lookup"]]);
      }});
  })();

  /* ---------- tk-compare, step 2: one word through OpenAI's four vocabularies, one per move ---------- */
  (() => {
    const root = slide.querySelector('[data-ddp-scene="tk-compare"] .tkv4');
    if (!root) return;
    const WORD = "antidisestablishmentarianism", CW = 22, X0 = 290;
    const V = [["r50k_base", "b", "50,257", ["ant", "idis", "establishment", "arian", "ism"], [415, 29207, 44390, 3699, 1042]],
               ["p50k_base", "t", "50,281", ["ant", "idis", "establishment", "arian", "ism"], [415, 29207, 44390, 3699, 1042]],
               ["cl100k_base", "p", "100,277", ["ant", "idis", "establish", "ment", "arian", "ism"], [519, 85342, 34500, 479, 8997, 2191]],
               ["o200k_base", "a", "200,019", ["ant", "idis", "est", "ablishment", "arian", "ism"], [493, 129901, 376, 160388, 21203, 2367]]];
    const RY = [124, 204, 284, 364];
    root.classList.add("sc-pl");
    root.innerHTML = K.defs("tkv") + K.card("tkv", 30, 66, 940, 380) + [...WORD].map((c, i) => mono(X0 + i * CW + CW / 2, 102, c, 16, INK, "text-anchor:middle;font-weight:600")).join("")
      + `<g class="h-scene"></g>` + K.controls("tkv", 456) + tiles4("tkv", 522, ["vocabulary", "tokens for the word", "same split as before", "characters per token"]);
    const put = bigs(root);
    K.player({root, dur: [1600, 1600, 1800, 1800], rest: "One long word. Press → or Next to encode it with each vocabulary in turn.",
      say: ["r50k_base, used by GPT-2 and GPT-3: 5 tokens, with establishment as one piece.", "p50k_base: the same 5 tokens and the same IDs. It only added whitespace tokens.",
            "cl100k_base cuts establishment into establish + ment: 6 tokens, all with new IDs.", "o200k_base cuts it again, as est + ablishment: 6 tokens. Larger is not always shorter."],
      paint(a) {
        const p = k => a.rest ? 0 : a.p(k), k = a.rest ? -1 : a.ph;
        let o = "";
        V.forEach(([name, tone, size, toks, ids], r) => {
          const e = ease(p(r)); if (e <= 0) return;
          const prev = r ? V[r - 1][3] : null, now = r === k;
          let x = X0, body = sans(54, RY[r] + 18, name, 15, TONE[tone][2], "font-weight:700") + sans(54, RY[r] + 37, toks.length + " tokens", 12.5, MUTED);
          toks.forEach((t, i) => { const w = t.length * CW - 4, fresh = prev && !prev.includes(t) && now;
            body += tile(x, RY[r], w, 38, t, tone, 15, 1, fresh ? Math.sin(seg(p(r), .3, 1) * Math.PI) * .9 : 0) + mono(x + w / 2, RY[r] + 56, ids[i], 11.5, MUTED, "text-anchor:middle");
            x += t.length * CW; });
          o += `<g opacity="${op(e)}" transform="translate(${f1(-16 * (1 - e))} 0)">${body}</g>`;
          if (now) o += `<rect x="40" y="${RY[r] - 10}" width="920" height="74" rx="12" fill="none" stroke="${TONE[tone][1]}" stroke-width="1.6" opacity="${op(e)}"/>`;
        });
        root.querySelector(".h-scene").innerHTML = o;
        const cur = k >= 0 ? V[k] : null, same = k > 0 && V[k][3].join() === V[k - 1][3].join();
        put([[cur ? cur[0].split("_")[0] : "–", cur ? cur[2] + " tokens" : "none yet"], [cur ? cur[3].length : "–", WORD.length + " characters"],
             [k > 0 ? (same ? "yes" : "no") : "–", k > 0 ? "compared with " + V[k - 1][0] : "nothing to compare"], [cur ? f1(WORD.length / cur[3].length) : "–", "higher means better compression"]]);
      }});
  })();
}
