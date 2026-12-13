import { getKits } from "./kit.js";

/* CN:A the convolution operation, three times with one drawing: a row, a grid, a volume. The kernel block moves onto the feature block; the cubes it covers
   turn green; the row below works that one place out (covered numbers, kernel numbers, products, sum) and the sum lands in the output block.
   All numbers are small integers, so every sum on screen checks by hand. */
export function initialize(slide) {
  const { P, C } = getKits(slide);
  const {K, TONE, cl, ease, f1, sans, mono, INK, MUTED, lerp, seg, mix, head, small, mid, end, shell, host, chips, wireChips, slider, wireSlider, gop} = P;
  const {block, flat, nm, COL, DEFS, DX, DY, LINE, rnd, X3, X4} = C, T = TONE.t, B = TONE.b, G2 = "#23863f";
  const X1 = [[[1, 3, 0, 2, 1, -1, 2, 0, 1]]], W1 = [[[1, 2, -1]]];
  const X2 = [[[0, 0, 1, 3, 3, 3, 3], [0, 1, 1, 3, 3, 2, 3], [0, 0, 1, 3, 3, 3, 3], [1, 0, 0, 3, 2, 3, 3], [0, 0, 1, 3, 3, 3, 3]]], W2 = [[[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]];
  const W3 = [0, 1, 2].map(k => [0, 1, 2].map(j => [0, 1, 2].map(i => Math.floor(rnd(k * 17 + j * 5 + i + 40) * 3) - 1)));
  const W4 = [[[1]], [[-1]], [[2]], [[1]]];
  const scene = (cls, g) => {
    const root = host(g.sid || "cn-conv", cls);
    if (!root) return;
    const {X, W, s, ox, oy, so} = g, nz = X.length, ny = X[0].length, nx = X[0][0].length, ky = W[0].length, kx = W[0][0].length, mx = nx - kx + 1, my = ny - ky + 1, N = mx * my, dx = s * DX, dy = s * DY;
    const pw = kx === 1 && ky === 1 && nz > 1;      // a 1 x 1 kernel: the worked row then runs along the channels of one pixel
    const Ox = ox + nx * s + nz * dx + 86, Oy = oy + (ny * s - my * so) / 2, kf = ny === 1 ? [ox, oy - s - 36] : [ox - kx * s - nz * dx - 56, oy];
    const part = (p, c) => { const pi = p % mx, pj = Math.floor(p / mx); return W[c].map((r, b) => r.map((w, a) => w * X[c][pj + b][pi + a])); }, tot = v => v.reduce((q, r) => q + r.reduce((u, w) => u + w, 0), 0);
    const csum = (p, c) => tot(part(p, c)), out = p => X.reduce((q, _, c) => q + csum(p, c), 0);
    let pos = 0, ch = 0, user = false, prev = -2, sl = null, mC = null;
    /* st: fly 0..1 (kernel on its way), wx, wy (place of the window, in cubes), done (outputs filled), d0 (filled before this move), eN (how far the new ones are in), sp (place worked below), eS (how much of the worked row is out) */
    const fig = st => { const bx = ox + ch * dx, by = oy + ch * dy, wi = Math.round(st.wx), wj = Math.round(st.wy), on = seg(st.fly, .8, 1), inW = (i, j) => on > 0 && i >= wi && i < wi + kx && j >= wj && j < wj + ky;
      let o = DEFS;
      for (let q = 0; q < ch; q++) o += `<rect x="${f1(ox + q * dx)}" y="${f1(oy + q * dy)}" width="${nx * s}" height="${ny * s}" fill="none" stroke="#9aa8bc" stroke-width="1.1" stroke-dasharray="4 4"/>`;
      o += block(bx, by, nx, ny, nz - ch, s, (i, j) => inW(i, j) ? mix(COL.inp, COL.win, on) : COL.inp, {num: (i, j) => nm(X[ch][j][i]), dots: (i, j) => on > .5 && inW(i, j)});
      o += C.cap(ox, oy, nx, nz, s, g.lab[0], B[2]) + C.cap(Ox, Oy, mx, 1, so, g.lab[2], G2);
      // the kernel: on its way, then a green frame on the cubes it covers
      if (st.fly < 1) o += gop(1 - seg(st.fly, .85, 1), block(lerp(kf[0], bx, st.fly), lerp(kf[1], by, st.fly), kx, ky, nz, s, () => COL.ker, {num: (i, j) => nm(W[ch][j][i]), dots: () => true}))
        + gop(1 - seg(st.fly, 0, .3), C.cap(kf[0], kf[1], kx, nz, s, g.lab[1], G2));
      if (on > 0) o += `<rect x="${f1(bx + st.wx * s)}" y="${f1(by + st.wy * s)}" width="${kx * s}" height="${ky * s}" fill="none" stroke="${G2}" stroke-width="2.8" opacity="${f1(on)}"/>`;
      // the output block: a cube per place the kernel fits
      const ax = bx + nx * s + (nz - ch) * dx + 16, ay = oy + ny * s / 2;
      o += `<path d="M${f1(ax)} ${f1(ay)}H${f1(Ox - 22)}" stroke="#7a8799" stroke-width="1.6"/><path d="M${f1(Ox - 14)} ${f1(ay)}l-9 -5v10Z" fill="#7a8799"/>`;
      const fill = q => q >= st.done ? COL.out0 : q >= st.d0 ? mix(COL.out0, q === st.done - 1 ? COL.outN : COL.out1, st.eN) : q === st.d0 - 1 && st.done > st.d0 ? mix(COL.outN, COL.out1, st.eN) : q === st.done - 1 ? COL.outN : COL.out1;
      const isNew = q => q === st.done - 1 && (q < st.d0 || st.eN > .6);
      o += block(Ox, Oy, mx, my, 1, so, (i, j) => fill(j * mx + i), {num: (i, j) => { const q = j * mx + i; return q < st.d0 || (q < st.done && st.eN > .5) ? nm(out(q)) : null; }, ink: (i, j) => isNew(j * mx + i) ? "#fff" : "#1f2937",
        attr: (i, j) => `data-o="${j * mx + i}" style="cursor:pointer"`});
      // the worked row: this one place, number by number
      const cs = 28, y0 = ky === 1 ? 366 : 352, yc = y0 + ky * cs / 2, w = (pw ? nz : kx) * cs, x1 = 96, x2 = x1 + w + 40, x3 = x2 + w + 40, x4 = x3 + w + 62, e = q => st.eS >= 1 ? 1 : seg(st.eS, q * .2, q * .2 + .22), pi = st.sp % mx, pj = Math.floor(st.sp / mx);
      const win = pw ? [X.map(x => x[pj][pi])] : W[ch].map((r, b) => r.map((_, a) => X[ch][pj + b][pi + a])), ker = pw ? [W.map(k => k[0][0])] : W[ch], pr = pw ? [X.map((x, c) => x[pj][pi] * W[c][0][0])] : part(st.sp, ch), lb = (x, t, c) => small(x + w / 2, y0 - 9, t, 12.5, c, mid + ";font-weight:650");
      if (nz > 1 && !pw) {      // a volume: every channel is worked side by side, and the channel sums are added at the end
        const c2 = 20, gy = 358, gw = kx * c2, gh = ky * c2, ym = gy + gh / 2, gx = c => 64 + c * (3 * gw + 56), top = (x, t, c, b) => small(x + gw / 2, gy - 9, t, 12.5, c, mid + ";font-weight:" + (b ? 700 : 650));
        for (let c = 0; c < nz; c++) { const x = gx(c), wn = W[c].map((r, b) => r.map((_, a) => X[c][pj + b][pi + a]));
          o += gop(e(0), top(x, "channel " + (c + 1), B[2], c === ch) + flat(x, gy, wn, c2, COL.inp, {fs: 12}) + (c === ch ? `<rect x="${x}" y="${gy}" width="${gw}" height="${gh}" fill="none" stroke="${G2}" stroke-width="2.4"/>` : ""))
            + gop(e(1), sans(x + gw + 8, ym + 5, "×", 15, INK, mid) + top(x + gw + 16, "kernel", G2) + flat(x + gw + 16, gy, W[c], c2, COL.ker, {dots: true, fs: 12}))
            + gop(e(2), sans(x + 2 * gw + 24, ym + 5, "=", 15, INK, mid) + top(x + 2 * gw + 32, "products", INK) + flat(x + 2 * gw + 32, gy, part(st.sp, c), c2, COL.prod, {fs: 12, ink: u => u < 0 ? "#a8482a" : "#1f2937"})
              + small(x + 2.5 * gw + 32, gy + gh + 17, "added: " + nm(csum(st.sp, c)), 12.5, INK, mid + ";font-weight:650")); }
        const xe = gx(nz - 1) + 3 * gw + 56, xb = xe + nz * 28 + 40;
        for (let c = 0; c < nz; c++) o += gop(e(0), `<path d="M${gx(c) + 3 * gw + 44} ${gy - 22}V${gy + gh + 24}" stroke="#cfd8e6" stroke-width="1.3"/>`);
        o += gop(e(3), small(xe + nz * 14, ym - 23, "every channel", 12.5, INK, mid + ";font-weight:650") + flat(xe, ym - 14, [X.map((_, c) => csum(st.sp, c))], 28, (u, i) => i === ch ? COL.out1 : "#fff")
          + `<path d="M${xe + nz * 28 + 8} ${ym}h16" stroke="#7a8799" stroke-width="1.6"/><path d="M${xb - 8} ${ym}l-9 -5v10Z" fill="#7a8799"/>` + small(xb + 18, ym - 27, "added", 12.5, G2, mid + ";font-weight:650")
          + `<rect x="${xb}" y="${ym - 18}" width="36" height="36" fill="${COL.outN}" stroke="${LINE}"/>` + mono(xb + 18, ym + 5, nm(out(st.sp)), 14, "#fff", mid + ";font-weight:700"));
        return o; }
      o += gop(e(0), lb(x1, pw ? "this pixel's channels" : nz > 1 ? "covered, channel " + (ch + 1) : "covered", B[2]) + flat(x1, y0, win, cs, COL.inp) + `<rect x="${x1}" y="${y0}" width="${w}" height="${ky * cs}" fill="none" stroke="${G2}" stroke-width="2.4"/>`)
        + gop(e(1), sans(x1 + w + 20, yc + 6, "×", 18, INK, mid) + lb(x2, "kernel", G2) + flat(x2, y0, ker, cs, COL.ker, {dots: true}))
        + gop(e(2), sans(x2 + w + 20, yc + 6, "=", 18, INK, mid) + lb(x3, "products", INK) + flat(x3, y0, pr, cs, COL.prod, {ink: u => u < 0 ? "#a8482a" : "#1f2937"}));
      const big = (x, v, dark, t) => small(x + 18, yc - 27, t, 12.5, dark ? G2 : INK, mid + ";font-weight:650") + `<rect x="${x}" y="${yc - 18}" width="36" height="36" fill="${dark ? COL.outN : COL.out1}" stroke="${LINE}"/>` + mono(x + 18, yc + 5, nm(v), 14, dark ? "#fff" : "#1f2937", mid + ";font-weight:700");
      const arr = x => `<path d="M${x} ${yc}h30" stroke="#7a8799" stroke-width="1.6"/><path d="M${x + 38} ${yc}l-9 -5v10Z" fill="#7a8799"/>`;
      if (nz === 1 || pw) o += gop(e(3), arr(x3 + w + 12) + big(x4, out(st.sp), true, "added"));
      else { const x5 = x4 + 36 + 62, x6 = x5 + nz * cs + 62;
        o += gop(e(3), arr(x3 + w + 12) + big(x4, csum(st.sp, ch), false, "added") + arr(x4 + 48) + small(x5 + nz * cs / 2, yc - 27, "every channel", 12.5, INK, mid + ";font-weight:650")
          + flat(x5, yc - cs / 2, [X.map((_, c) => csum(st.sp, c))], cs, (u, i) => i === ch ? COL.out1 : "#fff") + `<rect x="${x5 + ch * cs}" y="${yc - cs / 2}" width="${cs}" height="${cs}" fill="none" stroke="${G2}" stroke-width="2.2"/>` + arr(x5 + nz * cs + 12) + big(x6, out(st.sp), true, "added")); }
      return o; };
    shell(root, cls, K.card(cls, 30, 66, 940, 380) + head(54, 98, g.title) + (nz > 1 && !pw ? chips("ch", X.map((_, c) => [String(c), c ? String(c + 1) : "channel 1"]), 566, 80, 12) : "") + slider(cls + "-p", 590, 70, 356, "Position", 86, "t") + `<g class="h-p"></g>`, []);
    const at = p => [p % mx, Math.floor(p / mx)];
    const api = K.player({root, step: g.step, code: g.code, dur: [2600, 3400, 2800, 2800], rest: g.rest, say: g.say, onReset: () => { pos = 0; ch = 0; user = false; prev = -2; if (sl) sl.set(0, true); if (mC) mC("0"); },
      paint(a) { const k = a.rest ? -1 : a.ph; if (k !== prev) { prev = k; user = false; pos = k <= 1 ? 0 : k === 2 ? 1 : N - 1; if (sl) sl.set(pos, true); }
        let st; const [px, py] = at(pos);
        if (user) st = {fly: 1, wx: px, wy: py, done: pos + 1, d0: pos + 1, eN: 1, sp: pos, eS: 1};
        else if (k < 0) st = {fly: 0, wx: 0, wy: 0, done: 0, d0: 0, eN: 0, sp: 0, eS: 0};
        else if (k === 0) st = {fly: ease(seg(a.p(0), .1, .85)), wx: 0, wy: 0, done: 0, d0: 0, eN: 0, sp: 0, eS: 0};
        else if (k === 1) st = {fly: 1, wx: 0, wy: 0, done: 1, d0: 0, eN: ease(seg(a.p(1), .78, 1)), sp: 0, eS: Math.min(.999, a.p(1))};
        else { const from = at(k === 2 ? 0 : 1), m = ease(seg(a.p(k), .08, .55)); st = {fly: 1, wx: lerp(from[0], px, m), wy: lerp(from[1], py, m), done: pos + 1, d0: k === 2 ? 1 : 2, eN: ease(seg(a.p(k), .6, 1)), sp: a.p(k) < .35 ? (k === 2 ? 0 : 1) : pos, eS: 1}; }
        if (st.eS > 0 && st.eS < 1 && a.p(1) >= 1) st.eS = 1;
        root.querySelector(".h-p").innerHTML = fig(st); }});
    root.addEventListener("click", ev => { const t = ev.target.closest && ev.target.closest("[data-o]"); if (!t || !root.contains(t)) return; pos = +t.dataset.o; user = true; if (sl) sl.set(pos, true); api.paint(); });
    sl = wireSlider(root, cls + "-p", {min: 0, max: N - 1, value: 0, step: 1, fmt: v => (Math.round(v) + 1) + " of " + N, onInput: v => { pos = Math.round(v); user = true; api.paint(); }});
    if (nz > 1 && !pw) { mC = wireChips(root, "ch", v => { ch = +v; api.paint(); }); mC("0"); }
    api.paint();
  };
  scene("cv1", {step: 1, code: [[0, 1], [2], [3], [5]], X: X1, W: W1, s: 44, so: 44, ox: 78, oy: 222, title: "A row of nine numbers and a kernel of three", lab: ["feature: 9 numbers", "kernel: 3 numbers", "output: 7 numbers"],
    rest: "Each cube is one number. A kernel of three slides over a feature of nine.",
    say: ["Lay the kernel over the first three numbers of the feature.", "Multiply the overlapping pairs and add the three products: one output number.", "Slide the kernel one cube to the right and do it again.", "Seven places, seven outputs. Drag Position, or click an output cube."]});
  scene("cv2", {step: 2, code: [[0, 1], [6], [4, 5], [2, 7]], X: X2, W: W2, s: 30, so: 30, ox: 262, oy: 142, title: "A grid and a kernel of 3 × 3", lab: ["feature: $5 \\times 7$", "kernel: $3 \\times 3$", "output: $3 \\times 5$"],
    rest: "Now the feature is a grid, and so is the kernel: three by three.",
    say: ["The kernel covers nine numbers of the grid at once.", "Same rule: multiply the nine overlapping pairs and add them. One output number.", "Slide one cube to the right. At the end of a row, go on with the next row.", "The output is a smaller grid: one cube for every place the kernel fits."]});
  scene("cv3", {step: 3, code: [[1, 2], [5, 6], [0, 3], [3]], X: X3, W: W3, s: 32, so: 32, ox: 262, oy: 162, title: "A volume, and a kernel as deep", lab: ["feature: $3 \\times 4 \\times 5$", "kernel: $3 \\times 3 \\times 3$", "output: $2 \\times 3$"],
    rest: "In a CNN the feature is a volume: channels stacked one behind the other.",
    say: ["The kernel is a volume too, as deep as the feature: it covers every channel.", "Multiply and add inside each channel, then add the channel sums: still one number.", "It slides along height and width only, never along depth: hence Conv2D.", "One kernel gives one flat grid. Pick a channel to bring its numbers to the front."]});
  scene("pw1", {step: 1, code: [[0, 1], [5, 6], [3], [3]], sid: "cn-pw", X: X4, W: W4, s: 32, so: 32, ox: 250, oy: 176, title: "A kernel of 1 × 1, four channels deep", lab: ["feature: $4 \\times 4 \\times 5$", "kernel: $4 \\times 1 \\times 1$", "output: $4 \\times 5$"],
    rest: "Shrink the kernel to one cube of height and width. It is still as deep as the feature.",
    say: ["The kernel covers one pixel: the four numbers that sit behind each other there.", "Multiply the four by the kernel's four weights and add: a weighted sum of the channels.", "It moves on by one pixel. It never looks at what is around a pixel.", "It fits at every pixel, so the output is as high and as wide as the input."]});
}
