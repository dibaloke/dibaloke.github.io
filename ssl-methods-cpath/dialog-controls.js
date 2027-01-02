/* MOCO:NEG open the "why many negatives" panel and switch its two scenarios */
function initializeMocoNeg(d) {
  const n = d.querySelector(".mn-n"), modes = [...d.querySelectorAll(".mneg-modes button")];
  let raf = 0;
  const count = (to) => {
    cancelAnimationFrame(raf);
    if (to === 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) { n.textContent = to.toLocaleString("en-US"); return; }
    const t0 = performance.now();
    const tick = (t) => { const p = Math.min(1, (t - t0) / 1400); n.textContent = Math.round(2 + (to - 2) * (1 - Math.pow(1 - p, 3))).toLocaleString("en-US"); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  };
  const setMode = (m) => {
    d.dataset.mode = m;
    modes.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === m)));
    count(m === "many" ? 65536 : 2);
  };
  modes.forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));
  const open = () => { setMode("few"); d.showModal(); };
  d.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") setMode("many");
    if (e.key === "ArrowLeft") setMode("few");
    if (e.key !== "Escape") e.stopPropagation();
  });
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  return open;
}

/* CS:WHY open the centering and sharpening panel and switch its three scenarios */
function initializeCsWhy(d) {
  const modes = [...d.querySelectorAll(".csd-modes button")], order = modes.map((b) => b.dataset.mode);
  const setMode = (m) => { d.dataset.mode = m; modes.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === m))); };
  modes.forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));
  const open = () => { setMode("center"); d.showModal(); };
  d.addEventListener("keydown", (e) => {
    const i = order.indexOf(d.dataset.mode);
    if (e.key === "ArrowRight") setMode(order[Math.min(order.length - 1, i + 1)]);
    if (e.key === "ArrowLeft") setMode(order[Math.max(0, i - 1)]);
    if (["1", "2", "3"].includes(e.key)) setMode(order[+e.key - 1]);
    if (e.key !== "Escape") e.stopPropagation();
  });
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  return open;
}

/* KDE:WHY KoLeo vs KDE panel: slider over the distance d, live values and tangents */
function initializeKdeWhy(d) {
  const X0 = 48, X1 = 444, Y0 = 214, Y1 = 16, DM = 1.2, YM = 7.0, K = 5;
  const X = (v) => X0 + (X1 - X0) * v / DM, Y = (v) => Y0 - (Y0 - Y1) * v / YM;
  const q = (c) => d.querySelector(c), range = q(".kdd-slider input");
  const toD = (v) => 0.001 * Math.pow(1200, v / 1000);
  const fmt = (v) => { const a = Math.abs(v); const t = a >= 100 ? a.toFixed(0) : a >= 10 ? a.toFixed(1) : a >= 0.1 ? a.toFixed(2) : a.toFixed(3); return (v < 0 ? "−" : "") + t; };
  const set = (dist) => {
    const yk = -Math.log(dist), yd = K * (1 - dist * dist / 2), gk = -1 / dist, gd = -K * dist;
    q(".kd-dval").textContent = "d = " + (dist < 0.01 ? dist.toFixed(3) : dist.toFixed(2));
    q(".kd-vk").textContent = fmt(yk); q(".kd-vd").textContent = fmt(yd);
    q(".kd-gk").textContent = fmt(gk); q(".kd-gd").textContent = fmt(gd);
    const x = X(dist), cyk = Y(Math.min(yk, YM + 0.4)), cyd = Y(yd);
    const c = q(".kd-cursor"); c.setAttribute("x1", x); c.setAttribute("x2", x);
    const dk = q(".kd-dot-k"), dd = q(".kd-dot-d");
    dk.setAttribute("cx", x); dk.setAttribute("cy", cyk); dd.setAttribute("cx", x); dd.setAttribute("cy", cyd);
    const tan = (el, y, g) => { const h = 0.18, sx = (X1 - X0) / DM, sy = (Y0 - Y1) / YM; const ang = Math.atan2(-g * sy, sx); const L = 70;
      el.setAttribute("x1", x - L * Math.cos(ang)); el.setAttribute("y1", y - L * Math.sin(ang)); el.setAttribute("x2", x + L * Math.cos(ang)); el.setAttribute("y2", y + L * Math.sin(ang)); };
    tan(q(".kd-tan-k"), cyk, gk); tan(q(".kd-tan-d"), cyd, gd);
  };
  range.addEventListener("input", () => set(toD(+range.value)));
  let raf = 0;
  const sweep = () => {
    cancelAnimationFrame(raf);
    const from = 878, to = 0;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { range.value = to; set(toD(to)); return; }
    const t0 = performance.now() + 500;
    const tick = (t) => { const p = Math.max(0, Math.min(1, (t - t0) / 2200)); const e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; const v = from + (to - from) * e; range.value = v; set(toD(v)); if (p < 1) raf = requestAnimationFrame(tick); };
    range.value = from; set(toD(from)); raf = requestAnimationFrame(tick);
  };
  const open = () => { d.showModal(); sweep(); };
  range.addEventListener("pointerdown", () => cancelAnimationFrame(raf));
  d.addEventListener("keydown", (e) => { if (e.key !== "Escape") e.stopPropagation(); });
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("close", () => cancelAnimationFrame(raf));
  initializeVmfSphere(d);
  return open;
}

/* KOLEO:DIALOG step-by-step KoLeo regularizer */
function initializeKoleo(d) {
  const MJ = {"one": "<svg style=\"vertical-align: -0.566ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"9.432ex\" height=\"2.262ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -750 4169.1 1000\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mo\"><path data-c=\"2016\" d=\"M133 736Q138 750 153 750Q164 750 170 739Q172 735 172 250T170 -239Q164 -250 152 -250Q144 -250 138 -244L137 -243Q133 -241 133 -179T132 250Q132 731 133 736ZM329 739Q334 750 346 750Q353 750 361 744L362 743Q366 741 366 679T367 250T367 -178T362 -243L361 -244Q355 -250 347 -250Q335 -250 329 -239Q327 -235 327 250T329 739Z\"></path></g><g data-mml-node=\"msub\" transform=\"translate(500,0)\"><g data-mml-node=\"mi\"><path data-c=\"1D465\" d=\"M52 289Q59 331 106 386T222 442Q257 442 286 424T329 379Q371 442 430 442Q467 442 494 420T522 361Q522 332 508 314T481 292T458 288Q439 288 427 299T415 328Q415 374 465 391Q454 404 425 404Q412 404 406 402Q368 386 350 336Q290 115 290 78Q290 50 306 38T341 26Q378 26 414 59T463 140Q466 150 469 151T485 153H489Q504 153 504 145Q504 144 502 134Q486 77 440 33T333 -11Q263 -11 227 52Q186 -10 133 -10H127Q78 -10 57 16T35 71Q35 103 54 123T99 143Q142 143 142 101Q142 81 130 66T107 46T94 41L91 40Q91 39 97 36T113 29T132 26Q168 26 194 71Q203 87 217 139T245 247T261 313Q266 340 266 352Q266 380 251 392T217 404Q177 404 142 372T93 290Q91 281 88 280T72 278H58Q52 284 52 289Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(605,-150) scale(0.707)\"><path data-c=\"1D456\" d=\"M184 600Q184 624 203 642T247 661Q265 661 277 649T290 619Q290 596 270 577T226 557Q211 557 198 567T184 600ZM21 287Q21 295 30 318T54 369T98 420T158 442Q197 442 223 419T250 357Q250 340 236 301T196 196T154 83Q149 61 149 51Q149 26 166 26Q175 26 185 29T208 43T235 78T260 137Q263 149 265 151T282 153Q302 153 302 143Q302 135 293 112T268 61T223 11T161 -11Q129 -11 102 10T74 74Q74 91 79 106T122 220Q160 321 166 341T173 380Q173 404 156 404H154Q124 404 99 371T61 287Q60 286 59 284T58 281T56 279T53 278T49 278T41 278H27Q21 284 21 287Z\"></path></g></g><g data-mml-node=\"msub\" transform=\"translate(1399,0)\"><g data-mml-node=\"mo\"><path data-c=\"2016\" d=\"M133 736Q138 750 153 750Q164 750 170 739Q172 735 172 250T170 -239Q164 -250 152 -250Q144 -250 138 -244L137 -243Q133 -241 133 -179T132 250Q132 731 133 736ZM329 739Q334 750 346 750Q353 750 361 744L362 743Q366 741 366 679T367 250T367 -178T362 -243L361 -244Q355 -250 347 -250Q335 -250 329 -239Q327 -235 327 250T329 739Z\"></path></g><g data-mml-node=\"mn\" transform=\"translate(533,-150) scale(0.707)\"><path data-c=\"32\" d=\"M109 429Q82 429 66 447T50 491Q50 562 103 614T235 666Q326 666 387 610T449 465Q449 422 429 383T381 315T301 241Q265 210 201 149L142 93L218 92Q375 92 385 97Q392 99 409 186V189H449V186Q448 183 436 95T421 3V0H50V19V31Q50 38 56 46T86 81Q115 113 136 137Q145 147 170 174T204 211T233 244T261 278T284 308T305 340T320 369T333 401T340 431T343 464Q343 527 309 573T212 619Q179 619 154 602T119 569T109 550Q109 549 114 549Q132 549 151 535T170 489Q170 464 154 447T109 429Z\"></path></g></g><g data-mml-node=\"mo\" transform=\"translate(2613.3,0)\"><path data-c=\"3D\" d=\"M56 347Q56 360 70 367H707Q722 359 722 347Q722 336 708 328L390 327H72Q56 332 56 347ZM56 153Q56 168 72 173H708Q722 163 722 153Q722 140 707 133H70Q56 140 56 153Z\"></path></g><g data-mml-node=\"mn\" transform=\"translate(3669.1,0)\"><path data-c=\"31\" d=\"M213 578L200 573Q186 568 160 563T102 556H83V602H102Q149 604 189 617T245 641T273 663Q275 666 285 666Q294 666 302 660V361L303 61Q310 54 315 52T339 48T401 46H427V0H416Q395 3 257 3Q121 3 100 0H88V46H114Q136 46 152 46T177 47T193 50T201 52T207 57T213 61V578Z\"></path></g></g></g></svg>", "dn": "<svg style=\"vertical-align: -0.65ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"3.321ex\" height=\"2.22ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -694 1467.8 981.2\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"mi\"><path data-c=\"1D451\" d=\"M366 683Q367 683 438 688T511 694Q523 694 523 686Q523 679 450 384T375 83T374 68Q374 26 402 26Q411 27 422 35Q443 55 463 131Q469 151 473 152Q475 153 483 153H487H491Q506 153 506 145Q506 140 503 129Q490 79 473 48T445 8T417 -8Q409 -10 393 -10Q359 -10 336 5T306 36L300 51Q299 52 296 50Q294 48 292 46Q233 -10 172 -10Q117 -10 75 30T33 157Q33 205 53 255T101 341Q148 398 195 420T280 442Q336 442 364 400Q369 394 369 396Q370 400 396 505T424 616Q424 629 417 632T378 637H357Q351 643 351 645T353 664Q358 683 366 683ZM352 326Q329 405 277 405Q242 405 210 374T160 293Q131 214 119 129Q119 126 119 118T118 106Q118 61 136 44T179 26Q233 26 290 98L298 109L352 326Z\"></path></g><g data-mml-node=\"TeXAtom\" transform=\"translate(553,-150) scale(0.707)\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mi\"><path data-c=\"1D45B\" d=\"M21 287Q22 293 24 303T36 341T56 388T89 425T135 442Q171 442 195 424T225 390T231 369Q231 367 232 367L243 378Q304 442 382 442Q436 442 469 415T503 336T465 179T427 52Q427 26 444 26Q450 26 453 27Q482 32 505 65T540 145Q542 153 560 153Q580 153 580 145Q580 144 576 130Q568 101 554 73T508 17T439 -10Q392 -10 371 17T350 73Q350 92 386 193T423 345Q423 404 379 404H374Q288 404 229 303L222 291L189 157Q156 26 151 16Q138 -11 108 -11Q95 -11 87 -5T76 7T74 17Q74 30 112 180T152 343Q153 348 153 366Q153 405 129 405Q91 405 66 305Q60 285 60 284Q58 278 41 278H27Q21 284 21 287Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(600,0)\"><path data-c=\"2C\" d=\"M78 35T78 60T94 103T137 121Q165 121 187 96T210 8Q210 -27 201 -60T180 -117T154 -158T130 -185T117 -194Q113 -194 104 -185T95 -172Q95 -168 106 -156T131 -126T157 -76T173 -3V9L172 8Q170 7 167 6T161 3T152 1T140 0Q113 0 96 17Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(878,0)\"><path data-c=\"1D456\" d=\"M184 600Q184 624 203 642T247 661Q265 661 277 649T290 619Q290 596 270 577T226 557Q211 557 198 567T184 600ZM21 287Q21 295 30 318T54 369T98 420T158 442Q197 442 223 419T250 357Q250 340 236 301T196 196T154 83Q149 61 149 51Q149 26 166 26Q175 26 185 29T208 43T235 78T260 137Q263 149 265 151T282 153Q302 153 302 143Q302 135 293 112T268 61T223 11T161 -11Q129 -11 102 10T74 74Q74 91 79 106T122 220Q160 321 166 341T173 380Q173 404 156 404H154Q124 404 99 371T61 287Q60 286 59 284T58 281T56 279T53 278T49 278T41 278H27Q21 284 21 287Z\"></path></g></g></g></g></g></svg>", "nl": "<svg style=\"vertical-align: -0.65ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"8.727ex\" height=\"2.22ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -694 3857.1 981.2\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mo\"><path data-c=\"2212\" d=\"M84 237T84 250T98 270H679Q694 262 694 250T679 230H98Q84 237 84 250Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(944.7,0)\"><path data-c=\"6C\" d=\"M42 46H56Q95 46 103 60V68Q103 77 103 91T103 124T104 167T104 217T104 272T104 329Q104 366 104 407T104 482T104 542T103 586T103 603Q100 622 89 628T44 637H26V660Q26 683 28 683L38 684Q48 685 67 686T104 688Q121 689 141 690T171 693T182 694H185V379Q185 62 186 60Q190 52 198 49Q219 46 247 46H263V0H255L232 1Q209 2 183 2T145 3T107 3T57 1L34 0H26V46H42Z\"></path><path data-c=\"6F\" d=\"M28 214Q28 309 93 378T250 448Q340 448 405 380T471 215Q471 120 407 55T250 -10Q153 -10 91 57T28 214ZM250 30Q372 30 372 193V225V250Q372 272 371 288T364 326T348 362T317 390T268 410Q263 411 252 411Q222 411 195 399Q152 377 139 338T126 246V226Q126 130 145 91Q177 30 250 30Z\" transform=\"translate(278,0)\"></path><path data-c=\"67\" d=\"M329 409Q373 453 429 453Q459 453 472 434T485 396Q485 382 476 371T449 360Q416 360 412 390Q410 404 415 411Q415 412 416 414V415Q388 412 363 393Q355 388 355 386Q355 385 359 381T368 369T379 351T388 325T392 292Q392 230 343 187T222 143Q172 143 123 171Q112 153 112 133Q112 98 138 81Q147 75 155 75T227 73Q311 72 335 67Q396 58 431 26Q470 -13 470 -72Q470 -139 392 -175Q332 -206 250 -206Q167 -206 107 -175Q29 -140 29 -75Q29 -39 50 -15T92 18L103 24Q67 55 67 108Q67 155 96 193Q52 237 52 292Q52 355 102 398T223 442Q274 442 318 416L329 409ZM299 343Q294 371 273 387T221 404Q192 404 171 388T145 343Q142 326 142 292Q142 248 149 227T179 192Q196 182 222 182Q244 182 260 189T283 207T294 227T299 242Q302 258 302 292T299 343ZM403 -75Q403 -50 389 -34T348 -11T299 -2T245 0H218Q151 0 138 -6Q118 -15 107 -34T95 -74Q95 -84 101 -97T122 -127T170 -155T250 -167Q319 -167 361 -139T403 -75Z\" transform=\"translate(778,0)\"></path></g><g data-mml-node=\"mo\" transform=\"translate(2222.7,0)\"><path data-c=\"2061\" d=\"\"></path></g><g data-mml-node=\"msub\" transform=\"translate(2389.3,0)\"><g data-mml-node=\"mi\"><path data-c=\"1D451\" d=\"M366 683Q367 683 438 688T511 694Q523 694 523 686Q523 679 450 384T375 83T374 68Q374 26 402 26Q411 27 422 35Q443 55 463 131Q469 151 473 152Q475 153 483 153H487H491Q506 153 506 145Q506 140 503 129Q490 79 473 48T445 8T417 -8Q409 -10 393 -10Q359 -10 336 5T306 36L300 51Q299 52 296 50Q294 48 292 46Q233 -10 172 -10Q117 -10 75 30T33 157Q33 205 53 255T101 341Q148 398 195 420T280 442Q336 442 364 400Q369 394 369 396Q370 400 396 505T424 616Q424 629 417 632T378 637H357Q351 643 351 645T353 664Q358 683 366 683ZM352 326Q329 405 277 405Q242 405 210 374T160 293Q131 214 119 129Q119 126 119 118T118 106Q118 61 136 44T179 26Q233 26 290 98L298 109L352 326Z\"></path></g><g data-mml-node=\"TeXAtom\" transform=\"translate(553,-150) scale(0.707)\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mi\"><path data-c=\"1D45B\" d=\"M21 287Q22 293 24 303T36 341T56 388T89 425T135 442Q171 442 195 424T225 390T231 369Q231 367 232 367L243 378Q304 442 382 442Q436 442 469 415T503 336T465 179T427 52Q427 26 444 26Q450 26 453 27Q482 32 505 65T540 145Q542 153 560 153Q580 153 580 145Q580 144 576 130Q568 101 554 73T508 17T439 -10Q392 -10 371 17T350 73Q350 92 386 193T423 345Q423 404 379 404H374Q288 404 229 303L222 291L189 157Q156 26 151 16Q138 -11 108 -11Q95 -11 87 -5T76 7T74 17Q74 30 112 180T152 343Q153 348 153 366Q153 405 129 405Q91 405 66 305Q60 285 60 284Q58 278 41 278H27Q21 284 21 287Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(600,0)\"><path data-c=\"2C\" d=\"M78 35T78 60T94 103T137 121Q165 121 187 96T210 8Q210 -27 201 -60T180 -117T154 -158T130 -185T117 -194Q113 -194 104 -185T95 -172Q95 -168 106 -156T131 -126T157 -76T173 -3V9L172 8Q170 7 167 6T161 3T152 1T140 0Q113 0 96 17Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(878,0)\"><path data-c=\"1D456\" d=\"M184 600Q184 624 203 642T247 661Q265 661 277 649T290 619Q290 596 270 577T226 557Q211 557 198 567T184 600ZM21 287Q21 295 30 318T54 369T98 420T158 442Q197 442 223 419T250 357Q250 340 236 301T196 196T154 83Q149 61 149 51Q149 26 166 26Q175 26 185 29T208 43T235 78T260 137Q263 149 265 151T282 153Q302 153 302 143Q302 135 293 112T268 61T223 11T161 -11Q129 -11 102 10T74 74Q74 91 79 106T122 220Q160 321 166 341T173 380Q173 404 156 404H154Q124 404 99 371T61 287Q60 286 59 284T58 281T56 279T53 278T49 278T41 278H27Q21 284 21 287Z\"></path></g></g></g></g></g></svg>", "pen": "<svg style=\"vertical-align: -0.466ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"6.582ex\" height=\"2.036ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -694 2909.3 900\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mo\"><path data-c=\"2212\" d=\"M84 237T84 250T98 270H679Q694 262 694 250T679 230H98Q84 237 84 250Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(944.7,0)\"><path data-c=\"6C\" d=\"M42 46H56Q95 46 103 60V68Q103 77 103 91T103 124T104 167T104 217T104 272T104 329Q104 366 104 407T104 482T104 542T103 586T103 603Q100 622 89 628T44 637H26V660Q26 683 28 683L38 684Q48 685 67 686T104 688Q121 689 141 690T171 693T182 694H185V379Q185 62 186 60Q190 52 198 49Q219 46 247 46H263V0H255L232 1Q209 2 183 2T145 3T107 3T57 1L34 0H26V46H42Z\"></path><path data-c=\"6F\" d=\"M28 214Q28 309 93 378T250 448Q340 448 405 380T471 215Q471 120 407 55T250 -10Q153 -10 91 57T28 214ZM250 30Q372 30 372 193V225V250Q372 272 371 288T364 326T348 362T317 390T268 410Q263 411 252 411Q222 411 195 399Q152 377 139 338T126 246V226Q126 130 145 91Q177 30 250 30Z\" transform=\"translate(278,0)\"></path><path data-c=\"67\" d=\"M329 409Q373 453 429 453Q459 453 472 434T485 396Q485 382 476 371T449 360Q416 360 412 390Q410 404 415 411Q415 412 416 414V415Q388 412 363 393Q355 388 355 386Q355 385 359 381T368 369T379 351T388 325T392 292Q392 230 343 187T222 143Q172 143 123 171Q112 153 112 133Q112 98 138 81Q147 75 155 75T227 73Q311 72 335 67Q396 58 431 26Q470 -13 470 -72Q470 -139 392 -175Q332 -206 250 -206Q167 -206 107 -175Q29 -140 29 -75Q29 -39 50 -15T92 18L103 24Q67 55 67 108Q67 155 96 193Q52 237 52 292Q52 355 102 398T223 442Q274 442 318 416L329 409ZM299 343Q294 371 273 387T221 404Q192 404 171 388T145 343Q142 326 142 292Q142 248 149 227T179 192Q196 182 222 182Q244 182 260 189T283 207T294 227T299 242Q302 258 302 292T299 343ZM403 -75Q403 -50 389 -34T348 -11T299 -2T245 0H218Q151 0 138 -6Q118 -15 107 -34T95 -74Q95 -84 101 -97T122 -127T170 -155T250 -167Q319 -167 361 -139T403 -75Z\" transform=\"translate(778,0)\"></path></g><g data-mml-node=\"mo\" transform=\"translate(2222.7,0)\"><path data-c=\"2061\" d=\"\"></path></g><g data-mml-node=\"mi\" transform=\"translate(2389.3,0)\"><path data-c=\"1D451\" d=\"M366 683Q367 683 438 688T511 694Q523 694 523 686Q523 679 450 384T375 83T374 68Q374 26 402 26Q411 27 422 35Q443 55 463 131Q469 151 473 152Q475 153 483 153H487H491Q506 153 506 145Q506 140 503 129Q490 79 473 48T445 8T417 -8Q409 -10 393 -10Q359 -10 336 5T306 36L300 51Q299 52 296 50Q294 48 292 46Q233 -10 172 -10Q117 -10 75 30T33 157Q33 205 53 255T101 341Q148 398 195 420T280 442Q336 442 364 400Q369 394 369 396Q370 400 396 505T424 616Q424 629 417 632T378 637H357Q351 643 351 645T353 664Q358 683 366 683ZM352 326Q329 405 277 405Q242 405 210 374T160 293Q131 214 119 129Q119 126 119 118T118 106Q118 61 136 44T179 26Q233 26 290 98L298 109L352 326Z\"></path></g></g></g></svg>", "d": "<svg style=\"vertical-align: -0.023ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"1.176ex\" height=\"1.593ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -694 520 704\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D451\" d=\"M366 683Q367 683 438 688T511 694Q523 694 523 686Q523 679 450 384T375 83T374 68Q374 26 402 26Q411 27 422 35Q443 55 463 131Q469 151 473 152Q475 153 483 153H487H491Q506 153 506 145Q506 140 503 129Q490 79 473 48T445 8T417 -8Q409 -10 393 -10Q359 -10 336 5T306 36L300 51Q299 52 296 50Q294 48 292 46Q233 -10 172 -10Q117 -10 75 30T33 157Q33 205 53 255T101 341Q148 398 195 420T280 442Q336 442 364 400Q369 394 369 396Q370 400 396 505T424 616Q424 629 417 632T378 637H357Q351 643 351 645T353 664Q358 683 366 683ZM352 326Q329 405 277 405Q242 405 210 374T160 293Q131 214 119 129Q119 126 119 118T118 106Q118 61 136 44T179 26Q233 26 290 98L298 109L352 326Z\"></path></g></g></g></svg>", "L": "<svg style=\"vertical-align: -0.357ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"6.303ex\" height=\"1.952ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -705 2786.1 862.8\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"TeXAtom\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mi\"><path data-c=\"4C\" d=\"M62 -22T47 -22T32 -11Q32 -1 56 24T83 55Q113 96 138 172T180 320T234 473T323 609Q364 649 419 677T531 705Q559 705 578 696T604 671T615 645T618 623V611Q618 582 615 571T598 548Q581 531 558 520T518 509Q503 509 503 520Q503 523 505 536T507 560Q507 590 494 610T452 630Q423 630 410 617Q367 578 333 492T271 301T233 170Q211 123 204 112L198 103L224 102Q281 102 369 79T509 52H523Q535 64 544 87T579 128Q616 152 641 152Q656 152 656 142Q656 101 588 40T433 -22Q381 -22 289 1T156 28L141 29L131 20Q111 0 87 -11Z\"></path></g></g><g data-mml-node=\"TeXAtom\" transform=\"translate(723,-150) scale(0.707)\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mtext\"><path data-c=\"4B\" d=\"M128 622Q121 629 117 631T101 634T58 637H25V683H36Q57 680 180 680Q315 680 324 683H335V637H313Q235 637 233 620Q232 618 232 462L233 307L379 449Q425 494 479 546Q518 584 524 591T531 607V608Q531 630 503 636Q501 636 498 636T493 637H489V683H499Q517 680 630 680Q704 680 716 683H722V637H708Q633 633 589 597Q584 592 495 506T406 419T515 254T631 80Q644 60 662 54T715 46H736V0H728Q719 3 615 3Q493 3 472 0H461V46H469Q515 46 515 72Q515 78 512 84L336 351Q332 348 278 296L232 251V156Q232 62 235 58Q243 47 302 46H335V0H324Q303 3 180 3Q45 3 36 0H25V46H58Q100 47 109 49T128 61V622Z\"></path><path data-c=\"6F\" d=\"M28 214Q28 309 93 378T250 448Q340 448 405 380T471 215Q471 120 407 55T250 -10Q153 -10 91 57T28 214ZM250 30Q372 30 372 193V225V250Q372 272 371 288T364 326T348 362T317 390T268 410Q263 411 252 411Q222 411 195 399Q152 377 139 338T126 246V226Q126 130 145 91Q177 30 250 30Z\" transform=\"translate(778,0)\"></path><path data-c=\"4C\" d=\"M128 622Q121 629 117 631T101 634T58 637H25V683H36Q48 680 182 680Q324 680 348 683H360V637H333Q273 637 258 635T233 622L232 342V129Q232 57 237 52Q243 47 313 47Q384 47 410 53Q470 70 498 110T536 221Q536 226 537 238T540 261T542 272T562 273H582V268Q580 265 568 137T554 5V0H25V46H58Q100 47 109 49T128 61V622Z\" transform=\"translate(1278,0)\"></path><path data-c=\"65\" d=\"M28 218Q28 273 48 318T98 391T163 433T229 448Q282 448 320 430T378 380T406 316T415 245Q415 238 408 231H126V216Q126 68 226 36Q246 30 270 30Q312 30 342 62Q359 79 369 104L379 128Q382 131 395 131H398Q415 131 415 121Q415 117 412 108Q393 53 349 21T250 -11Q155 -11 92 58T28 218ZM333 275Q322 403 238 411H236Q228 411 220 410T195 402T166 381T143 340T127 274V267H333V275Z\" transform=\"translate(1903,0)\"></path><path data-c=\"6F\" d=\"M28 214Q28 309 93 378T250 448Q340 448 405 380T471 215Q471 120 407 55T250 -10Q153 -10 91 57T28 214ZM250 30Q372 30 372 193V225V250Q372 272 371 288T364 326T348 362T317 390T268 410Q263 411 252 411Q222 411 195 399Q152 377 139 338T126 246V226Q126 130 145 91Q177 30 250 30Z\" transform=\"translate(2347,0)\"></path></g></g></g></g></g></svg>", "inf": "<svg style=\"vertical-align: -0.025ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"5.153ex\" height=\"1.181ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -511 2277.8 522\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mo\"><path data-c=\"2192\" d=\"M56 237T56 250T70 270H835Q719 357 692 493Q692 494 692 496T691 499Q691 511 708 511H711Q720 511 723 510T729 506T732 497T735 481T743 456Q765 389 816 336T935 261Q944 258 944 250Q944 244 939 241T915 231T877 212Q836 186 806 152T761 85T740 35T732 4Q730 -6 727 -8T711 -11Q691 -11 691 0Q691 7 696 25Q728 151 835 230H70Q56 237 56 250Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(1277.8,0)\"><path data-c=\"221E\" d=\"M55 217Q55 305 111 373T254 442Q342 442 419 381Q457 350 493 303L507 284L514 294Q618 442 747 442Q833 442 888 374T944 214Q944 128 889 59T743 -11Q657 -11 580 50Q542 81 506 128L492 147L485 137Q381 -11 252 -11Q166 -11 111 57T55 217ZM907 217Q907 285 869 341T761 397Q740 397 720 392T682 378T648 359T619 335T594 310T574 285T559 263T548 246L543 238L574 198Q605 158 622 138T664 94T714 61T765 51Q827 51 867 100T907 217ZM92 214Q92 145 131 89T239 33Q357 33 456 193L425 233Q364 312 334 337Q285 380 233 380Q171 380 132 331T92 214Z\"></path></g></g></g></svg>"};
  const NS = "http://www.w3.org/2000/svg", svg = d.querySelector(".gmd-svg"), read = d.querySelector(".gmd-read");
  const el = (tag, at, par) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); (par || svg).appendChild(e); return e; };
  const txt = (x, y, t, cls, par) => { const e = el("text", { x, y, class: cls || "" }, par); e.textContent = t; return e; };
  const math = (key, x, y, fs, par, anchor, color) => {
    const g0 = el("g", { class: "gmd-mj" }, par); g0.innerHTML = MJ[key]; const m = g0.querySelector("svg");
    const [, my, w, h] = m.getAttribute("viewBox").split(/\s+/).map(Number); const W = w / 1000 * fs, H = h / 1000 * fs;
    m.removeAttribute("style"); m.setAttribute("width", W); m.setAttribute("height", H);
    m.setAttribute("x", anchor === "end" ? x - W : anchor === "middle" ? x - W / 2 : x); m.setAttribute("y", y + my / 1000 * fs);
    if (color) g0.style.color = color; g0.W = W; return g0; };
  const g = (from, to, cls) => el("g", { "data-from": from, "data-to": to || 9, class: cls || "" });
  /* data */
  const A0 = [40, 52, 60, 75, 83, 95, 118, 126, 140, 160].map((a) => a * Math.PI / 180);
  const R0 = [1.25, .7, 1.4, .85, 1.15, .6, 1.3, .9, 1.1, .75];
  const n0 = A0.length, TW = 4;
  const unit = (v) => { const m = Math.hypot(v[0], v[1]) || 1; return [v[0] / m, v[1] / m]; };
  const X0 = A0.map((a) => [Math.cos(a), Math.sin(a)]);
  const nn = (X) => X.map((x, i) => { let b = -1, bd = 1e9; X.forEach((y, j) => { if (j !== i) { const dd = Math.hypot(x[0] - y[0], x[1] - y[1]); if (dd < bd) { bd = dd; b = j; } } }); return [b, bd]; });
  const loss = (N) => N.reduce((s, [, dd]) => s - Math.log(dd), 0) / N.length;
  const step1 = (X) => { const n = X.length, N = nn(X), G = X.map(() => [0, 0]);
    N.forEach(([j, dd], i) => { const v = [(X[i][0] - X[j][0]) / dd / dd, (X[i][1] - X[j][1]) / dd / dd]; G[i][0] += v[0]; G[i][1] += v[1]; G[j][0] -= v[0]; G[j][1] -= v[1]; });
    return X.map((x, i) => { const g2 = Math.hypot(...G[i]) * .03 / n, s = g2 > .012 ? .012 / g2 : 1; return unit([x[0] + s * .03 / n * G[i][0], x[1] + s * .03 / n * G[i][1]]); }); };
  /* precompute the push-apart path, then smooth each dot's angle over time so motion has no sudden jerks */
  const RAWF = [X0.map((v) => v.slice())];
  for (let k = 0; k < 900; k++) { const a = RAWF[RAWF.length - 1], b = step1(a); RAWF.push(b); if (a.reduce((m, v, i) => m + Math.hypot(v[0] - b[i][0], v[1] - b[i][1]), 0) < 1e-5) break; }
  const KF = RAWF.length, TH = X0.map((_, i) => { const t = []; let off = 0, last = null;
    for (let k = 0; k < KF; k++) { let a = Math.atan2(RAWF[k][i][1], RAWF[k][i][0]) + off;
      if (last !== null) { while (a - last > Math.PI) { a -= 2 * Math.PI; off -= 2 * Math.PI; } while (a - last < -Math.PI) { a += 2 * Math.PI; off += 2 * Math.PI; } }
      t.push(a); last = a; } return t; });
  const SIG = 25, RW = Math.ceil(3 * SIG), GW = []; for (let j = -RW; j <= RW; j++) GW.push(Math.exp(-j * j / (2 * SIG * SIG)));
  const SM = TH.map((t) => t.map((_, k) => { let sm = 0, w = 0; for (let j = -RW; j <= RW; j++) { const kk = Math.min(KF - 1, Math.max(0, k + j)); sm += GW[j + RW] * t[kk]; w += GW[j + RW]; } return sm / w; }));
  SM.forEach((t, i) => { const d0 = TH[i][0] - t[0], d1 = TH[i][KF - 1] - t[KF - 1]; for (let k = 0; k < KF; k++) { const f = k / (KF - 1); t[k] += d0 * (1 - f) + d1 * f; } });
  const CUM = [0]; for (let k = 1; k < KF; k++) CUM.push(CUM[k - 1] + SM.reduce((m, t) => m + Math.abs(t[k] - t[k - 1]), 0));
  const frameAt = (u) => { const tg = u * CUM[KF - 1]; let lo = 0, hi = KF - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (CUM[m] <= tg) lo = m; else hi = m; }
    const f = CUM[hi] > CUM[lo] ? (tg - CUM[lo]) / (CUM[hi] - CUM[lo]) : 0; return SM.map((t) => { const a = t[lo] + (t[hi] - t[lo]) * f; return [Math.cos(a), Math.sin(a)]; }); };
  const XS = frameAt(1);
  const ease = (u) => u < .5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
  /* layout */
  const CX = 302, CY = 290, RR = 126, TR = 8.5, ROW0 = 98, RH = 22.5, MDX = 478, DBX = 492, DS = 108, PBX = 616, PS = 24, PMAX = 4.4;
  const PX0 = 492, PX1 = 736, PY0 = 380, PY1 = 492, TX = 20, TY = 84, TS = 50, TG = 8;
  const pos = (v, r) => [CX + v[0] * RR * (r || 1), CY - v[1] * RR * (r || 1)];
  const CROPS = [[20, 20], [170, 30], [320, 20], [40, 170], [190, 180], [330, 170], [30, 320], [180, 330], [330, 320], [100, 100], [196, 186]];
  const HUE = ["#2563eb", "#dc2626", "#16a34a", "#9333ea", "#f59e0b", "#0891b2", "#92400e", "#db2777", "#64748b", "#84cc16", "#f59e0b"];
  const defs = el("defs", {});
  defs.innerHTML = ''
    + '<marker id="kl-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#c2410c"/></marker>'
    + '<radialGradient id="kl-sph" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#eef3f9"/></radialGradient>';
  const dot = (k, r, par) => { const t = el("g", { class: "kl-pt" }, par); el("circle", { r: r + 4, class: "kl-halo" }, t); el("circle", { r, fill: HUE[k], stroke: "#fff", "stroke-width": 2 }, t); return t; };
  const tilePos = (k) => [TX + (k % 2) * (TS + TG), TY + Math.floor(k / 2) * (TS + TG)];
  /* sphere */
  const GT = g(1); txt(TX, 38, "One batch", "lbl", GT); txt(TX, 56, "Images, colour-coded", "sm", GT);
  const tiles = []; for (let k = 0; k < 11; k++) { const [x, y] = tilePos(k), tg = el("g", { class: "kl-tile" }, GT);
    const cp = el("clipPath", { id: `kl-t${k}` }, defs); el("rect", { x, y, width: TS, height: TS, rx: 6 }, cp);
    const cg = el("g", { "clip-path": `url(#kl-t${k})` }, tg);
    const sv = el("svg", { x, y, width: TS, height: TS, viewBox: `${CROPS[k][0]} ${CROPS[k][1]} 140 140`, preserveAspectRatio: "xMidYMid slice", style: "overflow:hidden" }, cg);
    el("image", { href: "dino-wsi-patch.jpg", width: 480, height: 480 }, sv);
    el("rect", { x: x - 1.5, y: y - 1.5, width: TS + 3, height: TS + 3, rx: 7, fill: "none", stroke: HUE[k], "stroke-width": 4, class: "kl-tb" + (k === 10 ? " dup" : "") }, tg);
    const nt = txt(x + TS - 5, y + TS - 6, k + 1, "sm gmd-onimg", tg); nt.setAttribute("text-anchor", "end"); tiles.push(tg); }
  const dupCap = g(6, 6); txt(TX + TS + TG, TY + 5 * (TS + TG) + 22, "≈ tile 5", "sm kl-dupcap", dupCap);
  const GS = g(1);
  txt(170, 38, "Class tokens on the unit sphere", "lbl", GS); txt(170, 56, "Drawn in 2D; each dot is one image", "sm", GS);
  el("circle", { cx: CX, cy: CY, r: RR, fill: "url(#kl-sph)", stroke: "#9fb3cf", "stroke-width": 1.4 }, GS);
  el("ellipse", { cx: CX, cy: CY, rx: RR, ry: RR * .24, fill: "none", stroke: "#c5d2e5", "stroke-dasharray": "4 4" }, GS);
  math("one", CX, CY + 6, 15, GS, "middle", "#7a8396");
  const lines = el("g", { class: "kl-lines" }, GS), arrows = el("g", { class: "kl-arrows" }, GS), ptsG = el("g", {}, GS);
  const P = []; for (let k = 0; k < 11; k++) { const t = dot(k, TR, ptsG); const lab = txt(0, 0, k + 1, "sm mid kl-idx", ptsG); P.push({ t, lab }); }
  const nnL = []; for (let k = 0; k < 11; k++) nnL.push(el("line", { class: "kl-nn" }, lines));
  const arL = []; for (let k = 0; k < 11; k++) arL.push(el("line", { class: "kl-ar", "marker-end": "url(#kl-ar)" }, arrows));
  /* rows: d and -log d */
  const GM = g(4, 6); const meanL = el("line", { class: "kl-mean", y1: ROW0 - 14, y2: ROW0 + 10 * RH + 10 }, GM); const meanT = math("L", 0, ROW0 + 10 * RH + 30, 14, GM, "middle", "#9a3412");
  const GR = g(2); txt(470, 38, "Each token’s nearest neighbour", "lbl", GR);
  math("dn", DBX, 76, 15, GR); const GRP = g(3); math("nl", PBX, 76, 15, GRP);
  const rows = []; for (let k = 0; k < 11; k++) { const y = ROW0 + k * RH, rg = el("g", { class: "kl-row" }, GR);
    const mini = dot(k, 6, rg); mini.setAttribute("transform", `translate(${MDX} ${y})`);
    const db = el("rect", { class: "kl-db", x: DBX, y: y - 6, height: 12, rx: 3, width: 0 }, rg);
    const dv = txt(DBX, y + 4, "", "sm kl-v", rg);
    const pb = el("rect", { class: "kl-pb", x: PBX, y: y - 6, height: 12, rx: 3, width: 0 }, rg);
    const pv = txt(PBX, y + 4, "", "sm kl-v", rg); rows.push({ rg, db, dv, pb, pv }); }
        /* penalty curve */
  const GC = g(3); txt(PX0, PY0 - 16, "Penalty for a distance", "sm", GC);
  const px = (dd) => PX0 + Math.min(dd, 2) / 2 * (PX1 - PX0), py = (v) => PY1 - (Math.max(-.7, Math.min(PMAX, v)) + .7) / (PMAX + .7) * (PY1 - PY0);
  el("path", { class: "gmd-axis", d: `M${PX0} ${PY0 - 6}V${PY1}H${PX1}` }, GC);
  el("path", { class: "kl-zero", d: `M${PX0} ${py(0)}H${PX1}` }, GC);
  let cp = ""; for (let k = 0; k <= 120; k++) { const dd = .012 * Math.pow(2 / .012, k / 120); cp += (k ? "L" : "M") + px(dd).toFixed(1) + " " + py(-Math.log(dd)).toFixed(1); }
  el("path", { class: "kl-curve", d: cp }, GC);
  math("pen", PX0 + 62, PY0 + 22, 14, GC); math("d", PX1, PY1 + 18, 14, GC, "end");
  txt(px(1), PY1 + 16, "1", "sm mid", GC); txt(PX0 - 6, py(0) + 4, "0", "sm", GC).setAttribute("text-anchor", "end");
  const mk = []; for (let k = 0; k < 11; k++) mk.push(el("circle", { r: 5, fill: HUE[k], stroke: "#fff", "stroke-width": 1.5, class: "kl-mk", opacity: 0 }, GC));
  const infG = g(6, 6); const inf = math("inf", 0, 0, 14, infG, null, "#c2410c");
  /* state */
  let timers = [], raf = 0;
  const stop = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); };
  const later = (ms, f) => timers.push(setTimeout(f, ms));
  const place = (X, R) => X.forEach((v, k) => { const [x, y] = pos(v, R ? R[k] : 1); P[k].t.setAttribute("transform", `translate(${x} ${y})`); const [lx, ly] = pos(v, (R ? R[k] : 1) + .2); P[k].lab.setAttribute("x", lx); P[k].lab.setAttribute("y", ly + 4); });
  const showPts = (n) => P.forEach((p, k) => { p.t.style.display = p.lab.style.display = k < n ? "" : "none"; rows[k].rg.style.display = k < n ? "" : "none"; tiles[k].style.display = k < n ? "" : "none"; });
  const drawNN = (X, N, hi, all) => nnL.forEach((l, k) => { if (k >= X.length || (!all && k !== hi)) { l.setAttribute("opacity", 0); return; }
    const [x1, y1] = pos(X[k]), [x2, y2] = pos(X[N[k][0]]); l.setAttribute("x1", x1); l.setAttribute("y1", y1); l.setAttribute("x2", x2); l.setAttribute("y2", y2); l.setAttribute("opacity", 1); l.classList.toggle("on", k === hi); });
  const drawAr = (X, N, on, op) => arL.forEach((l, k) => { if (!on || k >= X.length) { l.setAttribute("opacity", 0); return; }
    const [j, dd] = N[k], dir = unit([X[k][0] - X[j][0], X[k][1] - X[j][1]]), len = 44 * (1 - Math.exp(-.16 / (dd * dd))), [x, y] = pos(X[k]);
    const sx = x + dir[0] * (TR + 2), sy = y - dir[1] * (TR + 2); l.setAttribute("x1", sx); l.setAttribute("y1", sy); l.setAttribute("x2", sx + dir[0] * len); l.setAttribute("y2", sy - dir[1] * len); l.setAttribute("opacity", op === undefined ? 1 : op); });
  const bars = (N, nd, np) => N.forEach(([, dd], k) => { const r = rows[k];
    const on1 = nd === undefined || k < nd, on2 = np !== undefined && k < np, p = -Math.log(dd);
    r.db.setAttribute("width", on1 ? dd * DS : 0); r.dv.textContent = on1 ? dd.toFixed(2) : ""; r.dv.setAttribute("x", DBX + (on1 ? dd * DS : 0) + 5);
    const w = Math.max(0, Math.min(PMAX, p)) * PS; r.pb.setAttribute("width", on2 ? w : 0); r.pb.classList.toggle("hot", on2 && p > PMAX);
    r.pv.textContent = on2 ? (p > PMAX ? "→ ∞" : p.toFixed(2)) : ""; r.pv.setAttribute("x", PBX + (on2 ? w : 0) + 5); });
  const marks = (N, np) => mk.forEach((m, k) => { if (k >= N.length || (np !== undefined && k >= np)) { m.setAttribute("opacity", 0); return; }
    const dd = N[k][1]; m.setAttribute("cx", px(dd)); m.setAttribute("cy", py(-Math.log(dd))); m.setAttribute("opacity", 1); });
  const showMean = (N) => { const L = loss(N), x = PBX + Math.min(PMAX, L) * PS; meanL.setAttribute("x1", x); meanL.setAttribute("x2", x); const m = meanT.querySelector("svg"); m.setAttribute("x", x - (+m.getAttribute("width")) / 2); return L; };
  const hl = (k) => { P.forEach((p, i) => p.t.classList.toggle("on", i === k)); rows.forEach((r, i) => r.rg.classList.toggle("on", i === k)); tiles.forEach((t, i) => t.classList.toggle("on", i === k)); };
  /* readout */
  const I = (s) => `<i>${s}</i>`, sb = (a, b) => `${a}<sub>${b}</sub>`, x_ = (i) => sb(I("x"), i), dn = (i) => `${I("d")}<sub><i>n</i>,${i}</sub>`, nv = (v) => `<b>${v}</b>`, LK = "ℒ<sub>KoLeo</sub>";
  const say = (a, b) => { read.innerHTML = `<span class="gmd-k">${a}</span><span class="gmd-m2">${b}</span>`; };
  const step = (s) => {
    stop(); d.dataset.s = s; d.classList.remove("kl-live");
    d.querySelectorAll(".gmd-steps button").forEach((b) => { b.setAttribute("aria-current", +b.dataset.s === s ? "step" : "false"); b.classList.toggle("done", +b.dataset.s < s); });
    d.style.setProperty("--gmd-p", (s - 1) / 5);
    d.querySelector('[data-a="next"]').textContent = s === 6 ? "Done" : "Next →";
    svg.querySelectorAll("[data-from]").forEach((e) => { e.style.opacity = (s >= +e.dataset.from && s <= +e.dataset.to) ? 1 : 0; });
    hl(-1); showPts(n0); drawAr(X0, nn(X0), false); P.forEach((p) => { p.lab.style.opacity = 1; });
    const N0 = nn(X0);
    if (s === 1) { drawNN(X0, N0, -1, false); bars(N0, 0); marks(N0, 0); const t0 = performance.now();
      const anim = (t) => { const T = t - t0;
        if (T < 1500) { X0.forEach((v, k) => { const q = Math.max(0, Math.min(1, (T - k * 70) / 820)), e = 1 - (1 - q) ** 3, [tx, ty] = tilePos(k), [x, y] = pos(v, R0[k]);
            const sx = tx + TS + 6, sy = ty + TS / 2, cx = sx + (x - sx) * e, cy = sy + (y - sy) * e; P[k].t.setAttribute("transform", `translate(${cx} ${cy})`); P[k].lab.style.opacity = e > .98 ? 1 : 0;
            const [lx, ly] = pos(v, R0[k] + .2); P[k].lab.setAttribute("x", lx); P[k].lab.setAttribute("y", ly + 4); });
          say("Each image gives one class token", "the backbone turns every tile into a vector"); raf = requestAnimationFrame(anim); return; }
        const q = Math.min(1, (T - 1500) / 1300), e = 1 - (1 - q) ** 3; P.forEach((p) => { p.lab.style.opacity = 1; }); place(X0, R0.map((r) => r + (1 - r) * e));
        if (q < 1) { say("ℓ2-normalize every class token", "each token is scaled onto the unit sphere"); raf = requestAnimationFrame(anim); } else { let k = 0; const tick = () => { hl(k); say(`Tile ${k + 1} gives class token ${x_(k + 1)}`, `‖${x_(k + 1)}‖<sub>2</sub> = ${nv("1.00")}, a point on the sphere`); k = (k + 1) % n0; later(800, tick); }; tick(); } };
      raf = requestAnimationFrame(anim); return; }
    place(X0);
    if (s === 2) { bars(N0, 0); marks(N0, 0); let k = 0;
      const tick = () => { hl(k); drawNN(X0, N0, k, false); for (let i = 0; i < k; i++) nnL[i].setAttribute("opacity", 1); bars(N0, k + 1);
        say(`Token ${k + 1}: its nearest neighbour is token ${N0[k][0] + 1}`, `${dn(k + 1)} = ‖${x_(k + 1)} − ${x_(N0[k][0] + 1)}‖ = ${nv(N0[k][1].toFixed(2))}`); k++;
        if (k < n0) later(k < 4 ? 900 : 420, tick); else later(600, () => { hl(-1); drawNN(X0, N0, -1, true); say("All 10 nearest-neighbour distances", `smallest ${nv(Math.min(...N0.map((v) => v[1])).toFixed(2))}, largest ${nv(Math.max(...N0.map((v) => v[1])).toFixed(2))}`); }); };
      tick(); return; }
    drawNN(X0, N0, -1, true); bars(N0);
    if (s === 3) { let k = 0; marks(N0, 0); bars(N0, undefined, 0);
      const tick = () => { hl(k); bars(N0, undefined, k + 1); marks(N0, k + 1); const dd = N0[k][1];
        say(dd < .2 ? `Token ${k + 1} is crowded: a big penalty` : `Token ${k + 1} has room: a small penalty`, `${dn(k + 1)} = ${nv(dd.toFixed(2))} → −log ${dn(k + 1)} = ${nv((-Math.log(dd)).toFixed(2))}`); k++;
        if (k < n0) later(k < 4 ? 900 : 450, tick); else later(500, () => hl(-1)); };
      tick(); return; }
    bars(N0, undefined, n0); marks(N0);
    if (s === 4) { const L = showMean(N0); say("Average the 10 penalties", `${LK} = −(1/<i>n</i>) Σ<sub><i>i</i></sub> log ${dn(I("i"))} = ${nv(L.toFixed(3))}`); return; }
    if (s === 5) { showMean(N0); const T = 5600; let t0 = 0;
      const frame = (t) => { if (!t0) t0 = t; const u = Math.min(1, (t - t0) / T), X = frameAt(ease(u)), N = nn(X);
        place(X); drawNN(X, N, -1, true); drawAr(X, N, true, Math.max(0, 1 - u * 1.15)); bars(N, undefined, n0); marks(N); const L = showMean(N);
        say(u < 1 ? "Pushing every token away from its nearest neighbour" : "Spread evenly over the sphere", `${LK} = ${nv(L.toFixed(3))}, &nbsp; smallest ${I("d")} = ${nv(Math.min(...N.map((v) => v[1])).toFixed(2))}`);
        if (u < 1) raf = requestAnimationFrame(frame); else d.classList.remove("kl-live"); };
      drawAr(X0, N0, true); say("Each token is pushed away from its nearest neighbour", `push size = 1 / ${dn(I("i"))}: closest pairs move most`);
      later(1300, () => { d.classList.add("kl-live"); raf = requestAnimationFrame(frame); }); return; }
    if (s === 6) { showPts(11); d.classList.add("kl-live"); const tw = XS[TW], a = Math.atan2(tw[1], tw[0]); let t0 = performance.now();
      const anim = (t) => { const q = Math.min(1, (t - t0) / 2600), e = 1 - (1 - q) ** 3, da = (.6 - .6 * e) + .0045, rr = 1.45 - .45 * Math.min(1, e * 1.4);
        const nx = [Math.cos(a + da), Math.sin(a + da)], X = XS.concat([nx]), N = nn(X);
        place(XS); const [x, y] = pos(nx, rr); P[10].t.setAttribute("transform", `translate(${x} ${y})`); const [lx, ly] = pos(nx, rr + .36); P[10].lab.setAttribute("x", lx); P[10].lab.setAttribute("y", ly + 4);
        drawNN(X, N, 10, true); bars(N, undefined, 11); marks(N); showMean(N); hl(10);
        const dd = N[10][1], p = -Math.log(dd);
        const m = inf.querySelector("svg"); m.setAttribute("x", px(dd) + 10); m.setAttribute("y", PY0 - 4);
        say(q < 1 ? "A near-duplicate of tile 5 joins the batch" : "Near-duplicate: the penalty and the push blow up", `${dn(11)} = ${nv(dd.toFixed(3))}, &nbsp; −log ${I("d")} = ${nv(p.toFixed(1))}, &nbsp; push 1/${I("d")} = ${nv(Math.round(1 / dd))}`);
        if (q < 1) raf = requestAnimationFrame(anim); };
      raf = requestAnimationFrame(anim); }
  };
  const go = (s) => step(Math.max(1, Math.min(6, s)));
  d.querySelectorAll(".gmd-steps button").forEach((b) => b.addEventListener("click", () => go(+b.dataset.s)));
  d.querySelector('[data-a="prev"]').addEventListener("click", () => go(+d.dataset.s - 1));
  d.querySelector('[data-a="next"]').addEventListener("click", () => { if (+d.dataset.s === 6) d.close(); else go(+d.dataset.s + 1); });
  d.querySelector('[data-a="play"]').addEventListener("click", () => go(+d.dataset.s));
  const open = () => { d.showModal(); go(1); };
  d.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") go(+d.dataset.s + 1); if (e.key === "ArrowLeft") go(+d.dataset.s - 1); if (e.key !== "Escape") e.stopPropagation(); });
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("close", stop);
  return open;
}

/* GRAM:DIALOG step-by-step Gram matrix and Gram anchoring */
function initializeGram(d) {
  const MJ = {"d": "<svg style=\"vertical-align: -0.023ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"1.176ex\" height=\"1.593ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -694 520 704\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D451\" d=\"M366 683Q367 683 438 688T511 694Q523 694 523 686Q523 679 450 384T375 83T374 68Q374 26 402 26Q411 27 422 35Q443 55 463 131Q469 151 473 152Q475 153 483 153H487H491Q506 153 506 145Q506 140 503 129Q490 79 473 48T445 8T417 -8Q409 -10 393 -10Q359 -10 336 5T306 36L300 51Q299 52 296 50Q294 48 292 46Q233 -10 172 -10Q117 -10 75 30T33 157Q33 205 53 255T101 341Q148 398 195 420T280 442Q336 442 364 400Q369 394 369 396Q370 400 396 505T424 616Q424 629 417 632T378 637H357Q351 643 351 645T353 664Q358 683 366 683ZM352 326Q329 405 277 405Q242 405 210 374T160 293Q131 214 119 129Q119 126 119 118T118 106Q118 61 136 44T179 26Q233 26 290 98L298 109L352 326Z\"></path></g></g></g></svg>", "nrm": "<svg style=\"vertical-align: -0.566ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"5.284ex\" height=\"2.262ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -750 2335.5 1000\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mo\"><path data-c=\"2016\" d=\"M133 736Q138 750 153 750Q164 750 170 739Q172 735 172 250T170 -239Q164 -250 152 -250Q144 -250 138 -244L137 -243Q133 -241 133 -179T132 250Q132 731 133 736ZM329 739Q334 750 346 750Q353 750 361 744L362 743Q366 741 366 679T367 250T367 -178T362 -243L361 -244Q355 -250 347 -250Q335 -250 329 -239Q327 -235 327 250T329 739Z\"></path></g><g data-mml-node=\"msub\" transform=\"translate(500,0)\"><g data-mml-node=\"mi\"><path data-c=\"1D465\" d=\"M52 289Q59 331 106 386T222 442Q257 442 286 424T329 379Q371 442 430 442Q467 442 494 420T522 361Q522 332 508 314T481 292T458 288Q439 288 427 299T415 328Q415 374 465 391Q454 404 425 404Q412 404 406 402Q368 386 350 336Q290 115 290 78Q290 50 306 38T341 26Q378 26 414 59T463 140Q466 150 469 151T485 153H489Q504 153 504 145Q504 144 502 134Q486 77 440 33T333 -11Q263 -11 227 52Q186 -10 133 -10H127Q78 -10 57 16T35 71Q35 103 54 123T99 143Q142 143 142 101Q142 81 130 66T107 46T94 41L91 40Q91 39 97 36T113 29T132 26Q168 26 194 71Q203 87 217 139T245 247T261 313Q266 340 266 352Q266 380 251 392T217 404Q177 404 142 372T93 290Q91 281 88 280T72 278H58Q52 284 52 289Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(605,-150) scale(0.707)\"><path data-c=\"1D456\" d=\"M184 600Q184 624 203 642T247 661Q265 661 277 649T290 619Q290 596 270 577T226 557Q211 557 198 567T184 600ZM21 287Q21 295 30 318T54 369T98 420T158 442Q197 442 223 419T250 357Q250 340 236 301T196 196T154 83Q149 61 149 51Q149 26 166 26Q175 26 185 29T208 43T235 78T260 137Q263 149 265 151T282 153Q302 153 302 143Q302 135 293 112T268 61T223 11T161 -11Q129 -11 102 10T74 74Q74 91 79 106T122 220Q160 321 166 341T173 380Q173 404 156 404H154Q124 404 99 371T61 287Q60 286 59 284T58 281T56 279T53 278T49 278T41 278H27Q21 284 21 287Z\"></path></g></g><g data-mml-node=\"msub\" transform=\"translate(1399,0)\"><g data-mml-node=\"mo\"><path data-c=\"2016\" d=\"M133 736Q138 750 153 750Q164 750 170 739Q172 735 172 250T170 -239Q164 -250 152 -250Q144 -250 138 -244L137 -243Q133 -241 133 -179T132 250Q132 731 133 736ZM329 739Q334 750 346 750Q353 750 361 744L362 743Q366 741 366 679T367 250T367 -178T362 -243L361 -244Q355 -250 347 -250Q335 -250 329 -239Q327 -235 327 250T329 739Z\"></path></g><g data-mml-node=\"mn\" transform=\"translate(533,-150) scale(0.707)\"><path data-c=\"32\" d=\"M109 429Q82 429 66 447T50 491Q50 562 103 614T235 666Q326 666 387 610T449 465Q449 422 429 383T381 315T301 241Q265 210 201 149L142 93L218 92Q375 92 385 97Q392 99 409 186V189H449V186Q448 183 436 95T421 3V0H50V19V31Q50 38 56 46T86 81Q115 113 136 137Q145 147 170 174T204 211T233 244T261 278T284 308T305 340T320 369T333 401T340 431T343 464Q343 527 309 573T212 619Q179 619 154 602T119 569T109 550Q109 549 114 549Q132 549 151 535T170 489Q170 464 154 447T109 429Z\"></path></g></g></g></g></svg>", "xs": "<svg style=\"vertical-align: -0.375ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"10.958ex\" height=\"2.306ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -853.7 4843.5 1019.3\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"mi\"><path data-c=\"1D44B\" d=\"M42 0H40Q26 0 26 11Q26 15 29 27Q33 41 36 43T55 46Q141 49 190 98Q200 108 306 224T411 342Q302 620 297 625Q288 636 234 637H206Q200 643 200 645T202 664Q206 677 212 683H226Q260 681 347 681Q380 681 408 681T453 682T473 682Q490 682 490 671Q490 670 488 658Q484 643 481 640T465 637Q434 634 411 620L488 426L541 485Q646 598 646 610Q646 628 622 635Q617 635 609 637Q594 637 594 648Q594 650 596 664Q600 677 606 683H618Q619 683 643 683T697 681T738 680Q828 680 837 683H845Q852 676 852 672Q850 647 840 637H824Q790 636 763 628T722 611T698 593L687 584Q687 585 592 480L505 384Q505 383 536 304T601 142T638 56Q648 47 699 46Q734 46 734 37Q734 35 732 23Q728 7 725 4T711 1Q708 1 678 1T589 2Q528 2 496 2T461 1Q444 1 444 10Q444 11 446 25Q448 35 450 39T455 44T464 46T480 47T506 54Q523 62 523 64Q522 64 476 181L429 299Q241 95 236 84Q232 76 232 72Q232 53 261 47Q262 47 267 47T273 46Q276 46 277 46T280 45T283 42T284 35Q284 26 282 19Q279 6 276 4T261 1Q258 1 243 1T201 2T142 2Q64 2 42 0Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(861,-150) scale(0.707)\"><path data-c=\"1D446\" d=\"M308 24Q367 24 416 76T466 197Q466 260 414 284Q308 311 278 321T236 341Q176 383 176 462Q176 523 208 573T273 648Q302 673 343 688T407 704H418H425Q521 704 564 640Q565 640 577 653T603 682T623 704Q624 704 627 704T632 705Q645 705 645 698T617 577T585 459T569 456Q549 456 549 465Q549 471 550 475Q550 478 551 494T553 520Q553 554 544 579T526 616T501 641Q465 662 419 662Q362 662 313 616T263 510Q263 480 278 458T319 427Q323 425 389 408T456 390Q490 379 522 342T554 242Q554 216 546 186Q541 164 528 137T492 78T426 18T332 -20Q320 -22 298 -22Q199 -22 144 33L134 44L106 13Q83 -14 78 -18T65 -22Q52 -22 52 -14Q52 -11 110 221Q112 227 130 227H143Q149 221 149 216Q149 214 148 207T144 186T142 153Q144 114 160 87T203 47T255 29T308 24Z\"></path></g></g><g data-mml-node=\"mo\" transform=\"translate(1644.9,0)\"><path data-c=\"2208\" d=\"M84 250Q84 372 166 450T360 539Q361 539 377 539T419 540T469 540H568Q583 532 583 520Q583 511 570 501L466 500Q355 499 329 494Q280 482 242 458T183 409T147 354T129 306T124 272V270H568Q583 262 583 250T568 230H124V228Q124 207 134 177T167 112T231 48T328 7Q355 1 466 0H570Q583 -10 583 -20Q583 -32 568 -40H471Q464 -40 446 -40T417 -41Q262 -41 172 45Q84 127 84 250Z\"></path></g><g data-mml-node=\"msup\" transform=\"translate(2589.6,0)\"><g data-mml-node=\"TeXAtom\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mi\"><path data-c=\"211D\" d=\"M17 665Q17 672 28 683H221Q415 681 439 677Q461 673 481 667T516 654T544 639T566 623T584 607T597 592T607 578T614 565T618 554L621 548Q626 530 626 497Q626 447 613 419Q578 348 473 326L455 321Q462 310 473 292T517 226T578 141T637 72T686 35Q705 30 705 16Q705 7 693 -1H510Q503 6 404 159L306 310H268V183Q270 67 271 59Q274 42 291 38Q295 37 319 35Q344 35 353 28Q362 17 353 3L346 -1H28Q16 5 16 16Q16 35 55 35Q96 38 101 52Q106 60 106 341T101 632Q95 645 55 648Q17 648 17 665ZM241 35Q238 42 237 45T235 78T233 163T233 337V621L237 635L244 648H133Q136 641 137 638T139 603T141 517T141 341Q141 131 140 89T134 37Q133 36 133 35H241ZM457 496Q457 540 449 570T425 615T400 634T377 643Q374 643 339 648Q300 648 281 635Q271 628 270 610T268 481V346H284Q327 346 375 352Q421 364 439 392T457 496ZM492 537T492 496T488 427T478 389T469 371T464 361Q464 360 465 360Q469 360 497 370Q593 400 593 495Q593 592 477 630L457 637L461 626Q474 611 488 561Q492 537 492 496ZM464 243Q411 317 410 317Q404 317 401 315Q384 315 370 312H346L526 35H619L606 50Q553 109 464 243Z\"></path></g></g><g data-mml-node=\"TeXAtom\" transform=\"translate(755,363) scale(0.707)\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mi\"><path data-c=\"1D443\" d=\"M287 628Q287 635 230 637Q206 637 199 638T192 648Q192 649 194 659Q200 679 203 681T397 683Q587 682 600 680Q664 669 707 631T751 530Q751 453 685 389Q616 321 507 303Q500 302 402 301H307L277 182Q247 66 247 59Q247 55 248 54T255 50T272 48T305 46H336Q342 37 342 35Q342 19 335 5Q330 0 319 0Q316 0 282 1T182 2Q120 2 87 2T51 1Q33 1 33 11Q33 13 36 25Q40 41 44 43T67 46Q94 46 127 49Q141 52 146 61Q149 65 218 339T287 628ZM645 554Q645 567 643 575T634 597T609 619T560 635Q553 636 480 637Q463 637 445 637T416 636T404 636Q391 635 386 627Q384 621 367 550T332 412T314 344Q314 342 395 342H407H430Q542 342 590 392Q617 419 631 471T645 554Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(751,0)\"><path data-c=\"D7\" d=\"M630 29Q630 9 609 9Q604 9 587 25T493 118L389 222L284 117Q178 13 175 11Q171 9 168 9Q160 9 154 15T147 29Q147 36 161 51T255 146L359 250L255 354Q174 435 161 449T147 471Q147 480 153 485T168 490Q173 490 175 489Q178 487 284 383L389 278L493 382Q570 459 587 475T609 491Q630 491 630 471Q630 464 620 453T522 355L418 250L522 145Q606 61 618 48T630 29Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(1529,0)\"><path data-c=\"1D451\" d=\"M366 683Q367 683 438 688T511 694Q523 694 523 686Q523 679 450 384T375 83T374 68Q374 26 402 26Q411 27 422 35Q443 55 463 131Q469 151 473 152Q475 153 483 153H487H491Q506 153 506 145Q506 140 503 129Q490 79 473 48T445 8T417 -8Q409 -10 393 -10Q359 -10 336 5T306 36L300 51Q299 52 296 50Q294 48 292 46Q233 -10 172 -10Q117 -10 75 30T33 157Q33 205 53 255T101 341Q148 398 195 420T280 442Q336 442 364 400Q369 394 369 396Q370 400 396 505T424 616Q424 629 417 632T378 637H357Q351 643 351 645T353 664Q358 683 366 683ZM352 326Q329 405 277 405Q242 405 210 374T160 293Q131 214 119 129Q119 126 119 118T118 106Q118 61 136 44T179 26Q233 26 290 98L298 109L352 326Z\"></path></g></g></g></g></g></svg>", "xst": "<svg style=\"vertical-align: -0.749ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"3.476ex\" height=\"2.639ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -835.3 1536.3 1166.4\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msubsup\"><g data-mml-node=\"mi\"><path data-c=\"1D44B\" d=\"M42 0H40Q26 0 26 11Q26 15 29 27Q33 41 36 43T55 46Q141 49 190 98Q200 108 306 224T411 342Q302 620 297 625Q288 636 234 637H206Q200 643 200 645T202 664Q206 677 212 683H226Q260 681 347 681Q380 681 408 681T453 682T473 682Q490 682 490 671Q490 670 488 658Q484 643 481 640T465 637Q434 634 411 620L488 426L541 485Q646 598 646 610Q646 628 622 635Q617 635 609 637Q594 637 594 648Q594 650 596 664Q600 677 606 683H618Q619 683 643 683T697 681T738 680Q828 680 837 683H845Q852 676 852 672Q850 647 840 637H824Q790 636 763 628T722 611T698 593L687 584Q687 585 592 480L505 384Q505 383 536 304T601 142T638 56Q648 47 699 46Q734 46 734 37Q734 35 732 23Q728 7 725 4T711 1Q708 1 678 1T589 2Q528 2 496 2T461 1Q444 1 444 10Q444 11 446 25Q448 35 450 39T455 44T464 46T480 47T506 54Q523 62 523 64Q522 64 476 181L429 299Q241 95 236 84Q232 76 232 72Q232 53 261 47Q262 47 267 47T273 46Q276 46 277 46T280 45T283 42T284 35Q284 26 282 19Q279 6 276 4T261 1Q258 1 243 1T201 2T142 2Q64 2 42 0Z\"></path></g><g data-mml-node=\"TeXAtom\" transform=\"translate(936.2,363) scale(0.707)\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mi\"><path data-c=\"22A4\" d=\"M55 642T55 648T59 659T66 666T71 668H708Q723 660 723 648T708 628H409V15Q402 2 391 0Q387 0 384 1T379 3T375 6T373 9T371 13T369 16V628H71Q70 628 67 630T59 637Z\"></path></g></g><g data-mml-node=\"mi\" transform=\"translate(861,-315.5) scale(0.707)\"><path data-c=\"1D446\" d=\"M308 24Q367 24 416 76T466 197Q466 260 414 284Q308 311 278 321T236 341Q176 383 176 462Q176 523 208 573T273 648Q302 673 343 688T407 704H418H425Q521 704 564 640Q565 640 577 653T603 682T623 704Q624 704 627 704T632 705Q645 705 645 698T617 577T585 459T569 456Q549 456 549 465Q549 471 550 475Q550 478 551 494T553 520Q553 554 544 579T526 616T501 641Q465 662 419 662Q362 662 313 616T263 510Q263 480 278 458T319 427Q323 425 389 408T456 390Q490 379 522 342T554 242Q554 216 546 186Q541 164 528 137T492 78T426 18T332 -20Q320 -22 298 -22Q199 -22 144 33L134 44L106 13Q83 -14 78 -18T65 -22Q52 -22 52 -14Q52 -11 110 221Q112 227 130 227H143Q149 221 149 216Q149 214 148 207T144 186T142 153Q144 114 160 87T203 47T255 29T308 24Z\"></path></g></g></g></g></svg>", "gs": "<svg style=\"vertical-align: -0.749ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"12.584ex\" height=\"2.639ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -835.3 5562.1 1166.4\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"mi\"><path data-c=\"1D43A\" d=\"M50 252Q50 367 117 473T286 641T490 704Q580 704 633 653Q642 643 648 636T656 626L657 623Q660 623 684 649Q691 655 699 663T715 679T725 690L740 705H746Q760 705 760 698Q760 694 728 561Q692 422 692 421Q690 416 687 415T669 413H653Q647 419 647 422Q647 423 648 429T650 449T651 481Q651 552 619 605T510 659Q492 659 471 656T418 643T357 615T294 567T236 496T189 394T158 260Q156 242 156 221Q156 173 170 136T206 79T256 45T308 28T353 24Q407 24 452 47T514 106Q517 114 529 161T541 214Q541 222 528 224T468 227H431Q425 233 425 235T427 254Q431 267 437 273H454Q494 271 594 271Q634 271 659 271T695 272T707 272Q721 272 721 263Q721 261 719 249Q714 230 709 228Q706 227 694 227Q674 227 653 224Q646 221 643 215T629 164Q620 131 614 108Q589 6 586 3Q584 1 581 1Q571 1 553 21T530 52Q530 53 528 52T522 47Q448 -22 322 -22Q201 -22 126 55T50 252Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(819,-150) scale(0.707)\"><path data-c=\"1D446\" d=\"M308 24Q367 24 416 76T466 197Q466 260 414 284Q308 311 278 321T236 341Q176 383 176 462Q176 523 208 573T273 648Q302 673 343 688T407 704H418H425Q521 704 564 640Q565 640 577 653T603 682T623 704Q624 704 627 704T632 705Q645 705 645 698T617 577T585 459T569 456Q549 456 549 465Q549 471 550 475Q550 478 551 494T553 520Q553 554 544 579T526 616T501 641Q465 662 419 662Q362 662 313 616T263 510Q263 480 278 458T319 427Q323 425 389 408T456 390Q490 379 522 342T554 242Q554 216 546 186Q541 164 528 137T492 78T426 18T332 -20Q320 -22 298 -22Q199 -22 144 33L134 44L106 13Q83 -14 78 -18T65 -22Q52 -22 52 -14Q52 -11 110 221Q112 227 130 227H143Q149 221 149 216Q149 214 148 207T144 186T142 153Q144 114 160 87T203 47T255 29T308 24Z\"></path></g></g><g data-mml-node=\"mo\" transform=\"translate(1602.9,0)\"><path data-c=\"3D\" d=\"M56 347Q56 360 70 367H707Q722 359 722 347Q722 336 708 328L390 327H72Q56 332 56 347ZM56 153Q56 168 72 173H708Q722 163 722 153Q722 140 707 133H70Q56 140 56 153Z\"></path></g><g data-mml-node=\"msub\" transform=\"translate(2658.6,0)\"><g data-mml-node=\"mi\"><path data-c=\"1D44B\" d=\"M42 0H40Q26 0 26 11Q26 15 29 27Q33 41 36 43T55 46Q141 49 190 98Q200 108 306 224T411 342Q302 620 297 625Q288 636 234 637H206Q200 643 200 645T202 664Q206 677 212 683H226Q260 681 347 681Q380 681 408 681T453 682T473 682Q490 682 490 671Q490 670 488 658Q484 643 481 640T465 637Q434 634 411 620L488 426L541 485Q646 598 646 610Q646 628 622 635Q617 635 609 637Q594 637 594 648Q594 650 596 664Q600 677 606 683H618Q619 683 643 683T697 681T738 680Q828 680 837 683H845Q852 676 852 672Q850 647 840 637H824Q790 636 763 628T722 611T698 593L687 584Q687 585 592 480L505 384Q505 383 536 304T601 142T638 56Q648 47 699 46Q734 46 734 37Q734 35 732 23Q728 7 725 4T711 1Q708 1 678 1T589 2Q528 2 496 2T461 1Q444 1 444 10Q444 11 446 25Q448 35 450 39T455 44T464 46T480 47T506 54Q523 62 523 64Q522 64 476 181L429 299Q241 95 236 84Q232 76 232 72Q232 53 261 47Q262 47 267 47T273 46Q276 46 277 46T280 45T283 42T284 35Q284 26 282 19Q279 6 276 4T261 1Q258 1 243 1T201 2T142 2Q64 2 42 0Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(861,-150) scale(0.707)\"><path data-c=\"1D446\" d=\"M308 24Q367 24 416 76T466 197Q466 260 414 284Q308 311 278 321T236 341Q176 383 176 462Q176 523 208 573T273 648Q302 673 343 688T407 704H418H425Q521 704 564 640Q565 640 577 653T603 682T623 704Q624 704 627 704T632 705Q645 705 645 698T617 577T585 459T569 456Q549 456 549 465Q549 471 550 475Q550 478 551 494T553 520Q553 554 544 579T526 616T501 641Q465 662 419 662Q362 662 313 616T263 510Q263 480 278 458T319 427Q323 425 389 408T456 390Q490 379 522 342T554 242Q554 216 546 186Q541 164 528 137T492 78T426 18T332 -20Q320 -22 298 -22Q199 -22 144 33L134 44L106 13Q83 -14 78 -18T65 -22Q52 -22 52 -14Q52 -11 110 221Q112 227 130 227H143Q149 221 149 216Q149 214 148 207T144 186T142 153Q144 114 160 87T203 47T255 29T308 24Z\"></path></g></g><g data-mml-node=\"msubsup\" transform=\"translate(4025.7,0)\"><g data-mml-node=\"mi\"><path data-c=\"1D44B\" d=\"M42 0H40Q26 0 26 11Q26 15 29 27Q33 41 36 43T55 46Q141 49 190 98Q200 108 306 224T411 342Q302 620 297 625Q288 636 234 637H206Q200 643 200 645T202 664Q206 677 212 683H226Q260 681 347 681Q380 681 408 681T453 682T473 682Q490 682 490 671Q490 670 488 658Q484 643 481 640T465 637Q434 634 411 620L488 426L541 485Q646 598 646 610Q646 628 622 635Q617 635 609 637Q594 637 594 648Q594 650 596 664Q600 677 606 683H618Q619 683 643 683T697 681T738 680Q828 680 837 683H845Q852 676 852 672Q850 647 840 637H824Q790 636 763 628T722 611T698 593L687 584Q687 585 592 480L505 384Q505 383 536 304T601 142T638 56Q648 47 699 46Q734 46 734 37Q734 35 732 23Q728 7 725 4T711 1Q708 1 678 1T589 2Q528 2 496 2T461 1Q444 1 444 10Q444 11 446 25Q448 35 450 39T455 44T464 46T480 47T506 54Q523 62 523 64Q522 64 476 181L429 299Q241 95 236 84Q232 76 232 72Q232 53 261 47Q262 47 267 47T273 46Q276 46 277 46T280 45T283 42T284 35Q284 26 282 19Q279 6 276 4T261 1Q258 1 243 1T201 2T142 2Q64 2 42 0Z\"></path></g><g data-mml-node=\"TeXAtom\" transform=\"translate(936.2,363) scale(0.707)\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mi\"><path data-c=\"22A4\" d=\"M55 642T55 648T59 659T66 666T71 668H708Q723 660 723 648T708 628H409V15Q402 2 391 0Q387 0 384 1T379 3T375 6T373 9T371 13T369 16V628H71Q70 628 67 630T59 637Z\"></path></g></g><g data-mml-node=\"mi\" transform=\"translate(861,-315.5) scale(0.707)\"><path data-c=\"1D446\" d=\"M308 24Q367 24 416 76T466 197Q466 260 414 284Q308 311 278 321T236 341Q176 383 176 462Q176 523 208 573T273 648Q302 673 343 688T407 704H418H425Q521 704 564 640Q565 640 577 653T603 682T623 704Q624 704 627 704T632 705Q645 705 645 698T617 577T585 459T569 456Q549 456 549 465Q549 471 550 475Q550 478 551 494T553 520Q553 554 544 579T526 616T501 641Q465 662 419 662Q362 662 313 616T263 510Q263 480 278 458T319 427Q323 425 389 408T456 390Q490 379 522 342T554 242Q554 216 546 186Q541 164 528 137T492 78T426 18T332 -20Q320 -22 298 -22Q199 -22 144 33L134 44L106 13Q83 -14 78 -18T65 -22Q52 -22 52 -14Q52 -11 110 221Q112 227 130 227H143Q149 221 149 216Q149 214 148 207T144 186T142 153Q144 114 160 87T203 47T255 29T308 24Z\"></path></g></g></g></g></svg>", "gsn": "<svg style=\"vertical-align: -0.566ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"18.626ex\" height=\"2.262ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -750 8232.7 1000\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D443\" d=\"M287 628Q287 635 230 637Q206 637 199 638T192 648Q192 649 194 659Q200 679 203 681T397 683Q587 682 600 680Q664 669 707 631T751 530Q751 453 685 389Q616 321 507 303Q500 302 402 301H307L277 182Q247 66 247 59Q247 55 248 54T255 50T272 48T305 46H336Q342 37 342 35Q342 19 335 5Q330 0 319 0Q316 0 282 1T182 2Q120 2 87 2T51 1Q33 1 33 11Q33 13 36 25Q40 41 44 43T67 46Q94 46 127 49Q141 52 146 61Q149 65 218 339T287 628ZM645 554Q645 567 643 575T634 597T609 619T560 635Q553 636 480 637Q463 637 445 637T416 636T404 636Q391 635 386 627Q384 621 367 550T332 412T314 344Q314 342 395 342H407H430Q542 342 590 392Q617 419 631 471T645 554Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(973.2,0)\"><path data-c=\"D7\" d=\"M630 29Q630 9 609 9Q604 9 587 25T493 118L389 222L284 117Q178 13 175 11Q171 9 168 9Q160 9 154 15T147 29Q147 36 161 51T255 146L359 250L255 354Q174 435 161 449T147 471Q147 480 153 485T168 490Q173 490 175 489Q178 487 284 383L389 278L493 382Q570 459 587 475T609 491Q630 491 630 471Q630 464 620 453T522 355L418 250L522 145Q606 61 618 48T630 29Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(1973.4,0)\"><path data-c=\"1D443\" d=\"M287 628Q287 635 230 637Q206 637 199 638T192 648Q192 649 194 659Q200 679 203 681T397 683Q587 682 600 680Q664 669 707 631T751 530Q751 453 685 389Q616 321 507 303Q500 302 402 301H307L277 182Q247 66 247 59Q247 55 248 54T255 50T272 48T305 46H336Q342 37 342 35Q342 19 335 5Q330 0 319 0Q316 0 282 1T182 2Q120 2 87 2T51 1Q33 1 33 11Q33 13 36 25Q40 41 44 43T67 46Q94 46 127 49Q141 52 146 61Q149 65 218 339T287 628ZM645 554Q645 567 643 575T634 597T609 619T560 635Q553 636 480 637Q463 637 445 637T416 636T404 636Q391 635 386 627Q384 621 367 550T332 412T314 344Q314 342 395 342H407H430Q542 342 590 392Q617 419 631 471T645 554Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(2724.4,0)\"><path data-c=\"2C\" d=\"M78 35T78 60T94 103T137 121Q165 121 187 96T210 8Q210 -27 201 -60T180 -117T154 -158T130 -185T117 -194Q113 -194 104 -185T95 -172Q95 -168 106 -156T131 -126T157 -76T173 -3V9L172 8Q170 7 167 6T161 3T152 1T140 0Q113 0 96 17Z\"></path></g><g data-mml-node=\"mstyle\" transform=\"translate(3002.4,0)\"><g data-mml-node=\"mspace\"></g></g><g data-mml-node=\"mstyle\" transform=\"translate(3280.4,0)\"><g data-mml-node=\"mspace\"></g></g><g data-mml-node=\"mo\" transform=\"translate(3725.1,0)\"><path data-c=\"28\" d=\"M94 250Q94 319 104 381T127 488T164 576T202 643T244 695T277 729T302 750H315H319Q333 750 333 741Q333 738 316 720T275 667T226 581T184 443T167 250T184 58T225 -81T274 -167T316 -220T333 -241Q333 -250 318 -250H315H302L274 -226Q180 -141 137 -14T94 250Z\"></path></g><g data-mml-node=\"msub\" transform=\"translate(4114.1,0)\"><g data-mml-node=\"mi\"><path data-c=\"1D43A\" d=\"M50 252Q50 367 117 473T286 641T490 704Q580 704 633 653Q642 643 648 636T656 626L657 623Q660 623 684 649Q691 655 699 663T715 679T725 690L740 705H746Q760 705 760 698Q760 694 728 561Q692 422 692 421Q690 416 687 415T669 413H653Q647 419 647 422Q647 423 648 429T650 449T651 481Q651 552 619 605T510 659Q492 659 471 656T418 643T357 615T294 567T236 496T189 394T158 260Q156 242 156 221Q156 173 170 136T206 79T256 45T308 28T353 24Q407 24 452 47T514 106Q517 114 529 161T541 214Q541 222 528 224T468 227H431Q425 233 425 235T427 254Q431 267 437 273H454Q494 271 594 271Q634 271 659 271T695 272T707 272Q721 272 721 263Q721 261 719 249Q714 230 709 228Q706 227 694 227Q674 227 653 224Q646 221 643 215T629 164Q620 131 614 108Q589 6 586 3Q584 1 581 1Q571 1 553 21T530 52Q530 53 528 52T522 47Q448 -22 322 -22Q201 -22 126 55T50 252Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(819,-150) scale(0.707)\"><path data-c=\"1D446\" d=\"M308 24Q367 24 416 76T466 197Q466 260 414 284Q308 311 278 321T236 341Q176 383 176 462Q176 523 208 573T273 648Q302 673 343 688T407 704H418H425Q521 704 564 640Q565 640 577 653T603 682T623 704Q624 704 627 704T632 705Q645 705 645 698T617 577T585 459T569 456Q549 456 549 465Q549 471 550 475Q550 478 551 494T553 520Q553 554 544 579T526 616T501 641Q465 662 419 662Q362 662 313 616T263 510Q263 480 278 458T319 427Q323 425 389 408T456 390Q490 379 522 342T554 242Q554 216 546 186Q541 164 528 137T492 78T426 18T332 -20Q320 -22 298 -22Q199 -22 144 33L134 44L106 13Q83 -14 78 -18T65 -22Q52 -22 52 -14Q52 -11 110 221Q112 227 130 227H143Q149 221 149 216Q149 214 148 207T144 186T142 153Q144 114 160 87T203 47T255 29T308 24Z\"></path></g></g><g data-mml-node=\"msub\" transform=\"translate(5439.2,0)\"><g data-mml-node=\"mo\"><path data-c=\"29\" d=\"M60 749L64 750Q69 750 74 750H86L114 726Q208 641 251 514T294 250Q294 182 284 119T261 12T224 -76T186 -143T145 -194T113 -227T90 -246Q87 -249 86 -250H74Q66 -250 63 -250T58 -247T55 -238Q56 -237 66 -225Q221 -64 221 250T66 725Q56 737 55 738Q55 746 60 749Z\"></path></g><g data-mml-node=\"TeXAtom\" transform=\"translate(422,-150) scale(0.707)\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mi\"><path data-c=\"1D456\" d=\"M184 600Q184 624 203 642T247 661Q265 661 277 649T290 619Q290 596 270 577T226 557Q211 557 198 567T184 600ZM21 287Q21 295 30 318T54 369T98 420T158 442Q197 442 223 419T250 357Q250 340 236 301T196 196T154 83Q149 61 149 51Q149 26 166 26Q175 26 185 29T208 43T235 78T260 137Q263 149 265 151T282 153Q302 153 302 143Q302 135 293 112T268 61T223 11T161 -11Q129 -11 102 10T74 74Q74 91 79 106T122 220Q160 321 166 341T173 380Q173 404 156 404H154Q124 404 99 371T61 287Q60 286 59 284T58 281T56 279T53 278T49 278T41 278H27Q21 284 21 287Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(345,0)\"><path data-c=\"1D456\" d=\"M184 600Q184 624 203 642T247 661Q265 661 277 649T290 619Q290 596 270 577T226 557Q211 557 198 567T184 600ZM21 287Q21 295 30 318T54 369T98 420T158 442Q197 442 223 419T250 357Q250 340 236 301T196 196T154 83Q149 61 149 51Q149 26 166 26Q175 26 185 29T208 43T235 78T260 137Q263 149 265 151T282 153Q302 153 302 143Q302 135 293 112T268 61T223 11T161 -11Q129 -11 102 10T74 74Q74 91 79 106T122 220Q160 321 166 341T173 380Q173 404 156 404H154Q124 404 99 371T61 287Q60 286 59 284T58 281T56 279T53 278T49 278T41 278H27Q21 284 21 287Z\"></path></g></g></g><g data-mml-node=\"mo\" transform=\"translate(6676.9,0)\"><path data-c=\"3D\" d=\"M56 347Q56 360 70 367H707Q722 359 722 347Q722 336 708 328L390 327H72Q56 332 56 347ZM56 153Q56 168 72 173H708Q722 163 722 153Q722 140 707 133H70Q56 140 56 153Z\"></path></g><g data-mml-node=\"mn\" transform=\"translate(7732.7,0)\"><path data-c=\"31\" d=\"M213 578L200 573Q186 568 160 563T102 556H83V602H102Q149 604 189 617T245 641T273 663Q275 666 285 666Q294 666 302 660V361L303 61Q310 54 315 52T339 48T401 46H427V0H416Q395 3 257 3Q121 3 100 0H88V46H114Q136 46 152 46T177 47T193 50T201 52T207 57T213 61V578Z\"></path></g></g></g></svg>", "gt": "<svg style=\"vertical-align: -0.749ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"12.904ex\" height=\"2.639ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -835.3 5703.5 1166.4\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"mi\"><path data-c=\"1D43A\" d=\"M50 252Q50 367 117 473T286 641T490 704Q580 704 633 653Q642 643 648 636T656 626L657 623Q660 623 684 649Q691 655 699 663T715 679T725 690L740 705H746Q760 705 760 698Q760 694 728 561Q692 422 692 421Q690 416 687 415T669 413H653Q647 419 647 422Q647 423 648 429T650 449T651 481Q651 552 619 605T510 659Q492 659 471 656T418 643T357 615T294 567T236 496T189 394T158 260Q156 242 156 221Q156 173 170 136T206 79T256 45T308 28T353 24Q407 24 452 47T514 106Q517 114 529 161T541 214Q541 222 528 224T468 227H431Q425 233 425 235T427 254Q431 267 437 273H454Q494 271 594 271Q634 271 659 271T695 272T707 272Q721 272 721 263Q721 261 719 249Q714 230 709 228Q706 227 694 227Q674 227 653 224Q646 221 643 215T629 164Q620 131 614 108Q589 6 586 3Q584 1 581 1Q571 1 553 21T530 52Q530 53 528 52T522 47Q448 -22 322 -22Q201 -22 126 55T50 252Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(819,-150) scale(0.707)\"><path data-c=\"1D447\" d=\"M40 437Q21 437 21 445Q21 450 37 501T71 602L88 651Q93 669 101 677H569H659Q691 677 697 676T704 667Q704 661 687 553T668 444Q668 437 649 437Q640 437 637 437T631 442L629 445Q629 451 635 490T641 551Q641 586 628 604T573 629Q568 630 515 631Q469 631 457 630T439 622Q438 621 368 343T298 60Q298 48 386 46Q418 46 427 45T436 36Q436 31 433 22Q429 4 424 1L422 0Q419 0 415 0Q410 0 363 1T228 2Q99 2 64 0H49Q43 6 43 9T45 27Q49 40 55 46H83H94Q174 46 189 55Q190 56 191 56Q196 59 201 76T241 233Q258 301 269 344Q339 619 339 625Q339 630 310 630H279Q212 630 191 624Q146 614 121 583T67 467Q60 445 57 441T43 437H40Z\"></path></g></g><g data-mml-node=\"mo\" transform=\"translate(1644.6,0)\"><path data-c=\"3D\" d=\"M56 347Q56 360 70 367H707Q722 359 722 347Q722 336 708 328L390 327H72Q56 332 56 347ZM56 153Q56 168 72 173H708Q722 163 722 153Q722 140 707 133H70Q56 140 56 153Z\"></path></g><g data-mml-node=\"msub\" transform=\"translate(2700.4,0)\"><g data-mml-node=\"mi\"><path data-c=\"1D44B\" d=\"M42 0H40Q26 0 26 11Q26 15 29 27Q33 41 36 43T55 46Q141 49 190 98Q200 108 306 224T411 342Q302 620 297 625Q288 636 234 637H206Q200 643 200 645T202 664Q206 677 212 683H226Q260 681 347 681Q380 681 408 681T453 682T473 682Q490 682 490 671Q490 670 488 658Q484 643 481 640T465 637Q434 634 411 620L488 426L541 485Q646 598 646 610Q646 628 622 635Q617 635 609 637Q594 637 594 648Q594 650 596 664Q600 677 606 683H618Q619 683 643 683T697 681T738 680Q828 680 837 683H845Q852 676 852 672Q850 647 840 637H824Q790 636 763 628T722 611T698 593L687 584Q687 585 592 480L505 384Q505 383 536 304T601 142T638 56Q648 47 699 46Q734 46 734 37Q734 35 732 23Q728 7 725 4T711 1Q708 1 678 1T589 2Q528 2 496 2T461 1Q444 1 444 10Q444 11 446 25Q448 35 450 39T455 44T464 46T480 47T506 54Q523 62 523 64Q522 64 476 181L429 299Q241 95 236 84Q232 76 232 72Q232 53 261 47Q262 47 267 47T273 46Q276 46 277 46T280 45T283 42T284 35Q284 26 282 19Q279 6 276 4T261 1Q258 1 243 1T201 2T142 2Q64 2 42 0Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(861,-150) scale(0.707)\"><path data-c=\"1D43A\" d=\"M50 252Q50 367 117 473T286 641T490 704Q580 704 633 653Q642 643 648 636T656 626L657 623Q660 623 684 649Q691 655 699 663T715 679T725 690L740 705H746Q760 705 760 698Q760 694 728 561Q692 422 692 421Q690 416 687 415T669 413H653Q647 419 647 422Q647 423 648 429T650 449T651 481Q651 552 619 605T510 659Q492 659 471 656T418 643T357 615T294 567T236 496T189 394T158 260Q156 242 156 221Q156 173 170 136T206 79T256 45T308 28T353 24Q407 24 452 47T514 106Q517 114 529 161T541 214Q541 222 528 224T468 227H431Q425 233 425 235T427 254Q431 267 437 273H454Q494 271 594 271Q634 271 659 271T695 272T707 272Q721 272 721 263Q721 261 719 249Q714 230 709 228Q706 227 694 227Q674 227 653 224Q646 221 643 215T629 164Q620 131 614 108Q589 6 586 3Q584 1 581 1Q571 1 553 21T530 52Q530 53 528 52T522 47Q448 -22 322 -22Q201 -22 126 55T50 252Z\"></path></g></g><g data-mml-node=\"msubsup\" transform=\"translate(4167.1,0)\"><g data-mml-node=\"mi\"><path data-c=\"1D44B\" d=\"M42 0H40Q26 0 26 11Q26 15 29 27Q33 41 36 43T55 46Q141 49 190 98Q200 108 306 224T411 342Q302 620 297 625Q288 636 234 637H206Q200 643 200 645T202 664Q206 677 212 683H226Q260 681 347 681Q380 681 408 681T453 682T473 682Q490 682 490 671Q490 670 488 658Q484 643 481 640T465 637Q434 634 411 620L488 426L541 485Q646 598 646 610Q646 628 622 635Q617 635 609 637Q594 637 594 648Q594 650 596 664Q600 677 606 683H618Q619 683 643 683T697 681T738 680Q828 680 837 683H845Q852 676 852 672Q850 647 840 637H824Q790 636 763 628T722 611T698 593L687 584Q687 585 592 480L505 384Q505 383 536 304T601 142T638 56Q648 47 699 46Q734 46 734 37Q734 35 732 23Q728 7 725 4T711 1Q708 1 678 1T589 2Q528 2 496 2T461 1Q444 1 444 10Q444 11 446 25Q448 35 450 39T455 44T464 46T480 47T506 54Q523 62 523 64Q522 64 476 181L429 299Q241 95 236 84Q232 76 232 72Q232 53 261 47Q262 47 267 47T273 46Q276 46 277 46T280 45T283 42T284 35Q284 26 282 19Q279 6 276 4T261 1Q258 1 243 1T201 2T142 2Q64 2 42 0Z\"></path></g><g data-mml-node=\"TeXAtom\" transform=\"translate(936.2,363) scale(0.707)\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mi\"><path data-c=\"22A4\" d=\"M55 642T55 648T59 659T66 666T71 668H708Q723 660 723 648T708 628H409V15Q402 2 391 0Q387 0 384 1T379 3T375 6T373 9T371 13T369 16V628H71Q70 628 67 630T59 637Z\"></path></g></g><g data-mml-node=\"mi\" transform=\"translate(861,-315.5) scale(0.707)\"><path data-c=\"1D43A\" d=\"M50 252Q50 367 117 473T286 641T490 704Q580 704 633 653Q642 643 648 636T656 626L657 623Q660 623 684 649Q691 655 699 663T715 679T725 690L740 705H746Q760 705 760 698Q760 694 728 561Q692 422 692 421Q690 416 687 415T669 413H653Q647 419 647 422Q647 423 648 429T650 449T651 481Q651 552 619 605T510 659Q492 659 471 656T418 643T357 615T294 567T236 496T189 394T158 260Q156 242 156 221Q156 173 170 136T206 79T256 45T308 28T353 24Q407 24 452 47T514 106Q517 114 529 161T541 214Q541 222 528 224T468 227H431Q425 233 425 235T427 254Q431 267 437 273H454Q494 271 594 271Q634 271 659 271T695 272T707 272Q721 272 721 263Q721 261 719 249Q714 230 709 228Q706 227 694 227Q674 227 653 224Q646 221 643 215T629 164Q620 131 614 108Q589 6 586 3Q584 1 581 1Q571 1 553 21T530 52Q530 53 528 52T522 47Q448 -22 322 -22Q201 -22 126 55T50 252Z\"></path></g></g></g></g></svg>", "pipe": "<svg style=\"vertical-align: -0.464ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24.347ex\" height=\"3.45ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -1320.1 10761.4 1525.1\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D465\" d=\"M52 289Q59 331 106 386T222 442Q257 442 286 424T329 379Q371 442 430 442Q467 442 494 420T522 361Q522 332 508 314T481 292T458 288Q439 288 427 299T415 328Q415 374 465 391Q454 404 425 404Q412 404 406 402Q368 386 350 336Q290 115 290 78Q290 50 306 38T341 26Q378 26 414 59T463 140Q466 150 469 151T485 153H489Q504 153 504 145Q504 144 502 134Q486 77 440 33T333 -11Q263 -11 227 52Q186 -10 133 -10H127Q78 -10 57 16T35 71Q35 103 54 123T99 143Q142 143 142 101Q142 81 130 66T107 46T94 41L91 40Q91 39 97 36T113 29T132 26Q168 26 194 71Q203 87 217 139T245 247T261 313Q266 340 266 352Q266 380 251 392T217 404Q177 404 142 372T93 290Q91 281 88 280T72 278H58Q52 284 52 289Z\"></path></g><g data-mml-node=\"mover\" transform=\"translate(849.8,0)\"><g data-mml-node=\"mstyle\"><g data-mml-node=\"mo\"><path data-c=\"2192\" d=\"M56 237T56 250T70 270H835Q719 357 692 493Q692 494 692 496T691 499Q691 511 708 511H711Q720 511 723 510T729 506T732 497T735 481T743 456Q765 389 816 336T935 261Q944 258 944 250Q944 244 939 241T915 231T877 212Q836 186 806 152T761 85T740 35T732 4Q730 -6 727 -8T711 -11Q691 -11 691 0Q691 7 696 25Q728 151 835 230H70Q56 237 56 250Z\" transform=\"translate(1809.3,0)\"></path><svg width=\"1909.3\" height=\"865\" x=\"0\" y=\"-182\" viewBox=\"477.3 -182 1909.3 865\"><path data-c=\"2212\" d=\"M84 237T84 250T98 270H679Q694 262 694 250T679 230H98Q84 237 84 250Z\" transform=\"scale(3.681,1)\"></path></svg></g></g><g data-mml-node=\"mpadded\" transform=\"translate(0,870.8) scale(0.707)\"><g transform=\"translate(278,-200)\"><g data-mml-node=\"mtext\"><path data-c=\"A0\" d=\"\"></path><path data-c=\"75\" d=\"M383 58Q327 -10 256 -10H249Q124 -10 105 89Q104 96 103 226Q102 335 102 348T96 369Q86 385 36 385H25V408Q25 431 27 431L38 432Q48 433 67 434T105 436Q122 437 142 438T172 441T184 442H187V261Q188 77 190 64Q193 49 204 40Q224 26 264 26Q290 26 311 35T343 58T363 90T375 120T379 144Q379 145 379 161T380 201T380 248V315Q380 361 370 372T320 385H302V431Q304 431 378 436T457 442H464V264Q464 84 465 81Q468 61 479 55T524 46H542V0Q540 0 467 -5T390 -11H383V58Z\" transform=\"translate(250,0)\"></path><path data-c=\"70\" d=\"M36 -148H50Q89 -148 97 -134V-126Q97 -119 97 -107T97 -77T98 -38T98 6T98 55T98 106Q98 140 98 177T98 243T98 296T97 335T97 351Q94 370 83 376T38 385H20V408Q20 431 22 431L32 432Q42 433 61 434T98 436Q115 437 135 438T165 441T176 442H179V416L180 390L188 397Q247 441 326 441Q407 441 464 377T522 216Q522 115 457 52T310 -11Q242 -11 190 33L182 40V-45V-101Q182 -128 184 -134T195 -145Q216 -148 244 -148H260V-194H252L228 -193Q205 -192 178 -192T140 -191Q37 -191 28 -194H20V-148H36ZM424 218Q424 292 390 347T305 402Q234 402 182 337V98Q222 26 294 26Q345 26 384 80T424 218Z\" transform=\"translate(806,0)\"></path><path data-c=\"A0\" d=\"\" transform=\"translate(1362,0)\"></path></g><g data-mml-node=\"mn\" transform=\"translate(1612,0)\"><path data-c=\"32\" d=\"M109 429Q82 429 66 447T50 491Q50 562 103 614T235 666Q326 666 387 610T449 465Q449 422 429 383T381 315T301 241Q265 210 201 149L142 93L218 92Q375 92 385 97Q392 99 409 186V189H449V186Q448 183 436 95T421 3V0H50V19V31Q50 38 56 46T86 81Q115 113 136 137Q145 147 170 174T204 211T233 244T261 278T284 308T305 340T320 369T333 401T340 431T343 464Q343 527 309 573T212 619Q179 619 154 602T119 569T109 550Q109 549 114 549Q132 549 151 535T170 489Q170 464 154 447T109 429Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(2112,0)\"><path data-c=\"D7\" d=\"M630 29Q630 9 609 9Q604 9 587 25T493 118L389 222L284 117Q178 13 175 11Q171 9 168 9Q160 9 154 15T147 29Q147 36 161 51T255 146L359 250L255 354Q174 435 161 449T147 471Q147 480 153 485T168 490Q173 490 175 489Q178 487 284 383L389 278L493 382Q570 459 587 475T609 491Q630 491 630 471Q630 464 620 453T522 355L418 250L522 145Q606 61 618 48T630 29Z\"></path></g><g data-mml-node=\"mtext\" transform=\"translate(2890,0)\"><path data-c=\"A0\" d=\"\"></path></g><g data-mml-node=\"mspace\" transform=\"translate(3140,0)\"></g></g></g></g><g data-mml-node=\"msub\" transform=\"translate(3936.9,0)\"><g data-mml-node=\"mi\"><path data-c=\"1D453\" d=\"M118 -162Q120 -162 124 -164T135 -167T147 -168Q160 -168 171 -155T187 -126Q197 -99 221 27T267 267T289 382V385H242Q195 385 192 387Q188 390 188 397L195 425Q197 430 203 430T250 431Q298 431 298 432Q298 434 307 482T319 540Q356 705 465 705Q502 703 526 683T550 630Q550 594 529 578T487 561Q443 561 443 603Q443 622 454 636T478 657L487 662Q471 668 457 668Q445 668 434 658T419 630Q412 601 403 552T387 469T380 433Q380 431 435 431Q480 431 487 430T498 424Q499 420 496 407T491 391Q489 386 482 386T428 385H372L349 263Q301 15 282 -47Q255 -132 212 -173Q175 -205 139 -205Q107 -205 81 -186T55 -132Q55 -95 76 -78T118 -61Q162 -61 162 -103Q162 -122 151 -136T127 -157L118 -162Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(523,-150) scale(0.707)\"><path data-c=\"1D43A\" d=\"M50 252Q50 367 117 473T286 641T490 704Q580 704 633 653Q642 643 648 636T656 626L657 623Q660 623 684 649Q691 655 699 663T715 679T725 690L740 705H746Q760 705 760 698Q760 694 728 561Q692 422 692 421Q690 416 687 415T669 413H653Q647 419 647 422Q647 423 648 429T650 449T651 481Q651 552 619 605T510 659Q492 659 471 656T418 643T357 615T294 567T236 496T189 394T158 260Q156 242 156 221Q156 173 170 136T206 79T256 45T308 28T353 24Q407 24 452 47T514 106Q517 114 529 161T541 214Q541 222 528 224T468 227H431Q425 233 425 235T427 254Q431 267 437 273H454Q494 271 594 271Q634 271 659 271T695 272T707 272Q721 272 721 263Q721 261 719 249Q714 230 709 228Q706 227 694 227Q674 227 653 224Q646 221 643 215T629 164Q620 131 614 108Q589 6 586 3Q584 1 581 1Q571 1 553 21T530 52Q530 53 528 52T522 47Q448 -22 322 -22Q201 -22 126 55T50 252Z\"></path></g></g><g data-mml-node=\"mover\" transform=\"translate(5343.5,0)\"><g data-mml-node=\"mstyle\"><g data-mml-node=\"mo\"><path data-c=\"2192\" d=\"M56 237T56 250T70 270H835Q719 357 692 493Q692 494 692 496T691 499Q691 511 708 511H711Q720 511 723 510T729 506T732 497T735 481T743 456Q765 389 816 336T935 261Q944 258 944 250Q944 244 939 241T915 231T877 212Q836 186 806 152T761 85T740 35T732 4Q730 -6 727 -8T711 -11Q691 -11 691 0Q691 7 696 25Q728 151 835 230H70Q56 237 56 250Z\" transform=\"translate(2673.4,0)\"></path><svg width=\"2773.4\" height=\"865\" x=\"0\" y=\"-182\" viewBox=\"693.4 -182 2773.4 865\"><path data-c=\"2212\" d=\"M84 237T84 250T98 270H679Q694 262 694 250T679 230H98Q84 237 84 250Z\" transform=\"scale(5.347,1)\"></path></svg></g></g><g data-mml-node=\"mpadded\" transform=\"translate(0,870.8) scale(0.707)\"><g transform=\"translate(278,-200)\"><g data-mml-node=\"mtext\"><path data-c=\"A0\" d=\"\"></path><path data-c=\"64\" d=\"M376 495Q376 511 376 535T377 568Q377 613 367 624T316 637H298V660Q298 683 300 683L310 684Q320 685 339 686T376 688Q393 689 413 690T443 693T454 694H457V390Q457 84 458 81Q461 61 472 55T517 46H535V0Q533 0 459 -5T380 -11H373V44L365 37Q307 -11 235 -11Q158 -11 96 50T34 215Q34 315 97 378T244 442Q319 442 376 393V495ZM373 342Q328 405 260 405Q211 405 173 369Q146 341 139 305T131 211Q131 155 138 120T173 59Q203 26 251 26Q322 26 373 103V342Z\" transform=\"translate(250,0)\"></path><path data-c=\"6F\" d=\"M28 214Q28 309 93 378T250 448Q340 448 405 380T471 215Q471 120 407 55T250 -10Q153 -10 91 57T28 214ZM250 30Q372 30 372 193V225V250Q372 272 371 288T364 326T348 362T317 390T268 410Q263 411 252 411Q222 411 195 399Q152 377 139 338T126 246V226Q126 130 145 91Q177 30 250 30Z\" transform=\"translate(806,0)\"></path><path data-c=\"77\" d=\"M90 368Q84 378 76 380T40 385H18V431H24L43 430Q62 430 84 429T116 428Q206 428 221 431H229V385H215Q177 383 177 368Q177 367 221 239L265 113L339 328L333 345Q323 374 316 379Q308 384 278 385H258V431H264Q270 428 348 428Q439 428 454 431H461V385H452Q404 385 404 369Q404 366 418 324T449 234T481 143L496 100L537 219Q579 341 579 347Q579 363 564 373T530 385H522V431H529Q541 428 624 428Q692 428 698 431H703V385H697Q696 385 691 385T682 384Q635 377 619 334L559 161Q546 124 528 71Q508 12 503 1T487 -11H479Q460 -11 456 -4Q455 -3 407 133L361 267Q359 263 266 -4Q261 -11 243 -11H238Q225 -11 220 -3L90 368Z\" transform=\"translate(1306,0)\"></path><path data-c=\"6E\" d=\"M41 46H55Q94 46 102 60V68Q102 77 102 91T102 122T103 161T103 203Q103 234 103 269T102 328V351Q99 370 88 376T43 385H25V408Q25 431 27 431L37 432Q47 433 65 434T102 436Q119 437 138 438T167 441T178 442H181V402Q181 364 182 364T187 369T199 384T218 402T247 421T285 437Q305 442 336 442Q450 438 463 329Q464 322 464 190V104Q464 66 466 59T477 49Q498 46 526 46H542V0H534L510 1Q487 2 460 2T422 3Q319 3 310 0H302V46H318Q379 46 379 62Q380 64 380 200Q379 335 378 343Q372 371 358 385T334 402T308 404Q263 404 229 370Q202 343 195 315T187 232V168V108Q187 78 188 68T191 55T200 49Q221 46 249 46H265V0H257L234 1Q210 2 183 2T145 3Q42 3 33 0H25V46H41Z\" transform=\"translate(2028,0)\"></path><path data-c=\"A0\" d=\"\" transform=\"translate(2584,0)\"></path></g><g data-mml-node=\"mn\" transform=\"translate(2834,0)\"><path data-c=\"32\" d=\"M109 429Q82 429 66 447T50 491Q50 562 103 614T235 666Q326 666 387 610T449 465Q449 422 429 383T381 315T301 241Q265 210 201 149L142 93L218 92Q375 92 385 97Q392 99 409 186V189H449V186Q448 183 436 95T421 3V0H50V19V31Q50 38 56 46T86 81Q115 113 136 137Q145 147 170 174T204 211T233 244T261 278T284 308T305 340T320 369T333 401T340 431T343 464Q343 527 309 573T212 619Q179 619 154 602T119 569T109 550Q109 549 114 549Q132 549 151 535T170 489Q170 464 154 447T109 429Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(3334,0)\"><path data-c=\"D7\" d=\"M630 29Q630 9 609 9Q604 9 587 25T493 118L389 222L284 117Q178 13 175 11Q171 9 168 9Q160 9 154 15T147 29Q147 36 161 51T255 146L359 250L255 354Q174 435 161 449T147 471Q147 480 153 485T168 490Q173 490 175 489Q178 487 284 383L389 278L493 382Q570 459 587 475T609 491Q630 491 630 471Q630 464 620 453T522 355L418 250L522 145Q606 61 618 48T630 29Z\"></path></g><g data-mml-node=\"mtext\" transform=\"translate(4112,0)\"><path data-c=\"A0\" d=\"\"></path></g><g data-mml-node=\"mspace\" transform=\"translate(4362,0)\"></g></g></g></g><g data-mml-node=\"msub\" transform=\"translate(9294.7,0)\"><g data-mml-node=\"mi\"><path data-c=\"1D44B\" d=\"M42 0H40Q26 0 26 11Q26 15 29 27Q33 41 36 43T55 46Q141 49 190 98Q200 108 306 224T411 342Q302 620 297 625Q288 636 234 637H206Q200 643 200 645T202 664Q206 677 212 683H226Q260 681 347 681Q380 681 408 681T453 682T473 682Q490 682 490 671Q490 670 488 658Q484 643 481 640T465 637Q434 634 411 620L488 426L541 485Q646 598 646 610Q646 628 622 635Q617 635 609 637Q594 637 594 648Q594 650 596 664Q600 677 606 683H618Q619 683 643 683T697 681T738 680Q828 680 837 683H845Q852 676 852 672Q850 647 840 637H824Q790 636 763 628T722 611T698 593L687 584Q687 585 592 480L505 384Q505 383 536 304T601 142T638 56Q648 47 699 46Q734 46 734 37Q734 35 732 23Q728 7 725 4T711 1Q708 1 678 1T589 2Q528 2 496 2T461 1Q444 1 444 10Q444 11 446 25Q448 35 450 39T455 44T464 46T480 47T506 54Q523 62 523 64Q522 64 476 181L429 299Q241 95 236 84Q232 76 232 72Q232 53 261 47Q262 47 267 47T273 46Q276 46 277 46T280 45T283 42T284 35Q284 26 282 19Q279 6 276 4T261 1Q258 1 243 1T201 2T142 2Q64 2 42 0Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(861,-150) scale(0.707)\"><path data-c=\"1D43A\" d=\"M50 252Q50 367 117 473T286 641T490 704Q580 704 633 653Q642 643 648 636T656 626L657 623Q660 623 684 649Q691 655 699 663T715 679T725 690L740 705H746Q760 705 760 698Q760 694 728 561Q692 422 692 421Q690 416 687 415T669 413H653Q647 419 647 422Q647 423 648 429T650 449T651 481Q651 552 619 605T510 659Q492 659 471 656T418 643T357 615T294 567T236 496T189 394T158 260Q156 242 156 221Q156 173 170 136T206 79T256 45T308 28T353 24Q407 24 452 47T514 106Q517 114 529 161T541 214Q541 222 528 224T468 227H431Q425 233 425 235T427 254Q431 267 437 273H454Q494 271 594 271Q634 271 659 271T695 272T707 272Q721 272 721 263Q721 261 719 249Q714 230 709 228Q706 227 694 227Q674 227 653 224Q646 221 643 215T629 164Q620 131 614 108Q589 6 586 3Q584 1 581 1Q571 1 553 21T530 52Q530 53 528 52T522 47Q448 -22 322 -22Q201 -22 126 55T50 252Z\"></path></g></g></g></g></svg>", "minus": "<svg style=\"vertical-align: -0.186ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"1.76ex\" height=\"1.505ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -583 778 665\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mo\"><path data-c=\"2212\" d=\"M84 237T84 250T98 270H679Q694 262 694 250T679 230H98Q84 237 84 250Z\"></path></g></g></g></svg>", "diff": "<svg style=\"vertical-align: -0.375ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"8.856ex\" height=\"1.97ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -705 3914.3 870.6\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"mi\"><path data-c=\"1D43A\" d=\"M50 252Q50 367 117 473T286 641T490 704Q580 704 633 653Q642 643 648 636T656 626L657 623Q660 623 684 649Q691 655 699 663T715 679T725 690L740 705H746Q760 705 760 698Q760 694 728 561Q692 422 692 421Q690 416 687 415T669 413H653Q647 419 647 422Q647 423 648 429T650 449T651 481Q651 552 619 605T510 659Q492 659 471 656T418 643T357 615T294 567T236 496T189 394T158 260Q156 242 156 221Q156 173 170 136T206 79T256 45T308 28T353 24Q407 24 452 47T514 106Q517 114 529 161T541 214Q541 222 528 224T468 227H431Q425 233 425 235T427 254Q431 267 437 273H454Q494 271 594 271Q634 271 659 271T695 272T707 272Q721 272 721 263Q721 261 719 249Q714 230 709 228Q706 227 694 227Q674 227 653 224Q646 221 643 215T629 164Q620 131 614 108Q589 6 586 3Q584 1 581 1Q571 1 553 21T530 52Q530 53 528 52T522 47Q448 -22 322 -22Q201 -22 126 55T50 252Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(819,-150) scale(0.707)\"><path data-c=\"1D446\" d=\"M308 24Q367 24 416 76T466 197Q466 260 414 284Q308 311 278 321T236 341Q176 383 176 462Q176 523 208 573T273 648Q302 673 343 688T407 704H418H425Q521 704 564 640Q565 640 577 653T603 682T623 704Q624 704 627 704T632 705Q645 705 645 698T617 577T585 459T569 456Q549 456 549 465Q549 471 550 475Q550 478 551 494T553 520Q553 554 544 579T526 616T501 641Q465 662 419 662Q362 662 313 616T263 510Q263 480 278 458T319 427Q323 425 389 408T456 390Q490 379 522 342T554 242Q554 216 546 186Q541 164 528 137T492 78T426 18T332 -20Q320 -22 298 -22Q199 -22 144 33L134 44L106 13Q83 -14 78 -18T65 -22Q52 -22 52 -14Q52 -11 110 221Q112 227 130 227H143Q149 221 149 216Q149 214 148 207T144 186T142 153Q144 114 160 87T203 47T255 29T308 24Z\"></path></g></g><g data-mml-node=\"mo\" transform=\"translate(1547.3,0)\"><path data-c=\"2212\" d=\"M84 237T84 250T98 270H679Q694 262 694 250T679 230H98Q84 237 84 250Z\"></path></g><g data-mml-node=\"msub\" transform=\"translate(2547.5,0)\"><g data-mml-node=\"mi\"><path data-c=\"1D43A\" d=\"M50 252Q50 367 117 473T286 641T490 704Q580 704 633 653Q642 643 648 636T656 626L657 623Q660 623 684 649Q691 655 699 663T715 679T725 690L740 705H746Q760 705 760 698Q760 694 728 561Q692 422 692 421Q690 416 687 415T669 413H653Q647 419 647 422Q647 423 648 429T650 449T651 481Q651 552 619 605T510 659Q492 659 471 656T418 643T357 615T294 567T236 496T189 394T158 260Q156 242 156 221Q156 173 170 136T206 79T256 45T308 28T353 24Q407 24 452 47T514 106Q517 114 529 161T541 214Q541 222 528 224T468 227H431Q425 233 425 235T427 254Q431 267 437 273H454Q494 271 594 271Q634 271 659 271T695 272T707 272Q721 272 721 263Q721 261 719 249Q714 230 709 228Q706 227 694 227Q674 227 653 224Q646 221 643 215T629 164Q620 131 614 108Q589 6 586 3Q584 1 581 1Q571 1 553 21T530 52Q530 53 528 52T522 47Q448 -22 322 -22Q201 -22 126 55T50 252Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(819,-150) scale(0.707)\"><path data-c=\"1D447\" d=\"M40 437Q21 437 21 445Q21 450 37 501T71 602L88 651Q93 669 101 677H569H659Q691 677 697 676T704 667Q704 661 687 553T668 444Q668 437 649 437Q640 437 637 437T631 442L629 445Q629 451 635 490T641 551Q641 586 628 604T573 629Q568 630 515 631Q469 631 457 630T439 622Q438 621 368 343T298 60Q298 48 386 46Q418 46 427 45T436 36Q436 31 433 22Q429 4 424 1L422 0Q419 0 415 0Q410 0 363 1T228 2Q99 2 64 0H49Q43 6 43 9T45 27Q49 40 55 46H83H94Q174 46 189 55Q190 56 191 56Q196 59 201 76T241 233Q258 301 269 344Q339 619 339 625Q339 630 310 630H279Q212 630 191 624Q146 614 121 583T67 467Q60 445 57 441T43 437H40Z\"></path></g></g></g></g></svg>", "fro": "<svg style=\"vertical-align: -0.674ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"4.277ex\" height=\"2.561ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -833.9 1890.6 1131.8\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mo\"><path data-c=\"2016\" d=\"M133 736Q138 750 153 750Q164 750 170 739Q172 735 172 250T170 -239Q164 -250 152 -250Q144 -250 138 -244L137 -243Q133 -241 133 -179T132 250Q132 731 133 736ZM329 739Q334 750 346 750Q353 750 361 744L362 743Q366 741 366 679T367 250T367 -178T362 -243L361 -244Q355 -250 347 -250Q335 -250 329 -239Q327 -235 327 250T329 739Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(500,0)\"><path data-c=\"22C5\" d=\"M78 250Q78 274 95 292T138 310Q162 310 180 294T199 251Q199 226 182 208T139 190T96 207T78 250Z\"></path></g><g data-mml-node=\"msubsup\" transform=\"translate(778,0)\"><g data-mml-node=\"mo\"><path data-c=\"2016\" d=\"M133 736Q138 750 153 750Q164 750 170 739Q172 735 172 250T170 -239Q164 -250 152 -250Q144 -250 138 -244L137 -243Q133 -241 133 -179T132 250Q132 731 133 736ZM329 739Q334 750 346 750Q353 750 361 744L362 743Q366 741 366 679T367 250T367 -178T362 -243L361 -244Q355 -250 347 -250Q335 -250 329 -239Q327 -235 327 250T329 739Z\"></path></g><g data-mml-node=\"mn\" transform=\"translate(533,363) scale(0.707)\"><path data-c=\"32\" d=\"M109 429Q82 429 66 447T50 491Q50 562 103 614T235 666Q326 666 387 610T449 465Q449 422 429 383T381 315T301 241Q265 210 201 149L142 93L218 92Q375 92 385 97Q392 99 409 186V189H449V186Q448 183 436 95T421 3V0H50V19V31Q50 38 56 46T86 81Q115 113 136 137Q145 147 170 174T204 211T233 244T261 278T284 308T305 340T320 369T333 401T340 431T343 464Q343 527 309 573T212 619Q179 619 154 602T119 569T109 550Q109 549 114 549Q132 549 151 535T170 489Q170 464 154 447T109 429Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(533,-297.8) scale(0.707)\"><path data-c=\"1D439\" d=\"M48 1Q31 1 31 11Q31 13 34 25Q38 41 42 43T65 46Q92 46 125 49Q139 52 144 61Q146 66 215 342T285 622Q285 629 281 629Q273 632 228 634H197Q191 640 191 642T193 659Q197 676 203 680H742Q749 676 749 669Q749 664 736 557T722 447Q720 440 702 440H690Q683 445 683 453Q683 454 686 477T689 530Q689 560 682 579T663 610T626 626T575 633T503 634H480Q398 633 393 631Q388 629 386 623Q385 622 352 492L320 363H375Q378 363 398 363T426 364T448 367T472 374T489 386Q502 398 511 419T524 457T529 475Q532 480 548 480H560Q567 475 567 470Q567 467 536 339T502 207Q500 200 482 200H470Q463 206 463 212Q463 215 468 234T473 274Q473 303 453 310T364 317H309L277 190Q245 66 245 60Q245 46 334 46H359Q365 40 365 39T363 19Q359 6 353 0H336Q295 2 185 2Q120 2 86 2T48 1Z\"></path></g></g></g></g></svg>", "loss": "<svg style=\"vertical-align: -0.375ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"5.764ex\" height=\"1.97ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -705 2547.8 870.6\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"TeXAtom\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mi\"><path data-c=\"4C\" d=\"M62 -22T47 -22T32 -11Q32 -1 56 24T83 55Q113 96 138 172T180 320T234 473T323 609Q364 649 419 677T531 705Q559 705 578 696T604 671T615 645T618 623V611Q618 582 615 571T598 548Q581 531 558 520T518 509Q503 509 503 520Q503 523 505 536T507 560Q507 590 494 610T452 630Q423 630 410 617Q367 578 333 492T271 301T233 170Q211 123 204 112L198 103L224 102Q281 102 369 79T509 52H523Q535 64 544 87T579 128Q616 152 641 152Q656 152 656 142Q656 101 588 40T433 -22Q381 -22 289 1T156 28L141 29L131 20Q111 0 87 -11Z\"></path></g></g><g data-mml-node=\"TeXAtom\" transform=\"translate(723,-150) scale(0.707)\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mtext\"><path data-c=\"47\" d=\"M56 342Q56 428 89 500T174 615T283 681T391 705Q394 705 400 705T408 704Q499 704 569 636L582 624L612 663Q639 700 643 704Q644 704 647 704T653 705H657Q660 705 666 699V419L660 413H626Q620 419 619 430Q610 512 571 572T476 651Q457 658 426 658Q401 658 376 654T316 633T254 592T205 519T177 411Q173 369 173 335Q173 259 192 201T238 111T302 58T370 31T431 24Q478 24 513 45T559 100Q562 110 562 160V212Q561 213 557 216T551 220T542 223T526 225T502 226T463 227H437V273H449L609 270Q715 270 727 273H735V227H721Q674 227 668 215Q666 211 666 108V6Q660 0 657 0Q653 0 639 10Q617 25 600 42L587 54Q571 27 524 3T406 -22Q317 -22 238 22T108 151T56 342Z\"></path><path data-c=\"72\" d=\"M36 46H50Q89 46 97 60V68Q97 77 97 91T98 122T98 161T98 203Q98 234 98 269T98 328L97 351Q94 370 83 376T38 385H20V408Q20 431 22 431L32 432Q42 433 60 434T96 436Q112 437 131 438T160 441T171 442H174V373Q213 441 271 441H277Q322 441 343 419T364 373Q364 352 351 337T313 322Q288 322 276 338T263 372Q263 381 265 388T270 400T273 405Q271 407 250 401Q234 393 226 386Q179 341 179 207V154Q179 141 179 127T179 101T180 81T180 66V61Q181 59 183 57T188 54T193 51T200 49T207 48T216 47T225 47T235 46T245 46H276V0H267Q249 3 140 3Q37 3 28 0H20V46H36Z\" transform=\"translate(785,0)\"></path><path data-c=\"61\" d=\"M137 305T115 305T78 320T63 359Q63 394 97 421T218 448Q291 448 336 416T396 340Q401 326 401 309T402 194V124Q402 76 407 58T428 40Q443 40 448 56T453 109V145H493V106Q492 66 490 59Q481 29 455 12T400 -6T353 12T329 54V58L327 55Q325 52 322 49T314 40T302 29T287 17T269 6T247 -2T221 -8T190 -11Q130 -11 82 20T34 107Q34 128 41 147T68 188T116 225T194 253T304 268H318V290Q318 324 312 340Q290 411 215 411Q197 411 181 410T156 406T148 403Q170 388 170 359Q170 334 154 320ZM126 106Q126 75 150 51T209 26Q247 26 276 49T315 109Q317 116 318 175Q318 233 317 233Q309 233 296 232T251 223T193 203T147 166T126 106Z\" transform=\"translate(1177,0)\"></path><path data-c=\"6D\" d=\"M41 46H55Q94 46 102 60V68Q102 77 102 91T102 122T103 161T103 203Q103 234 103 269T102 328V351Q99 370 88 376T43 385H25V408Q25 431 27 431L37 432Q47 433 65 434T102 436Q119 437 138 438T167 441T178 442H181V402Q181 364 182 364T187 369T199 384T218 402T247 421T285 437Q305 442 336 442Q351 442 364 440T387 434T406 426T421 417T432 406T441 395T448 384T452 374T455 366L457 361L460 365Q463 369 466 373T475 384T488 397T503 410T523 422T546 432T572 439T603 442Q729 442 740 329Q741 322 741 190V104Q741 66 743 59T754 49Q775 46 803 46H819V0H811L788 1Q764 2 737 2T699 3Q596 3 587 0H579V46H595Q656 46 656 62Q657 64 657 200Q656 335 655 343Q649 371 635 385T611 402T585 404Q540 404 506 370Q479 343 472 315T464 232V168V108Q464 78 465 68T468 55T477 49Q498 46 526 46H542V0H534L510 1Q487 2 460 2T422 3Q319 3 310 0H302V46H318Q379 46 379 62Q380 64 380 200Q379 335 378 343Q372 371 358 385T334 402T308 404Q263 404 229 370Q202 343 195 315T187 232V168V108Q187 78 188 68T191 55T200 49Q221 46 249 46H265V0H257L234 1Q210 2 183 2T145 3Q42 3 33 0H25V46H41Z\" transform=\"translate(1677,0)\"></path></g></g></g></g></g></svg>"};
  const NS = "http://www.w3.org/2000/svg", svg = d.querySelector(".gmd-svg"), read = d.querySelector(".gmd-read");
  const P = 9, D = 6, TYPES = [0, 0, 1, 0, 2, 1, 2, 2, 1], TCOL = ["#2f6fd0", "#2f8f33", "#7c3aed"], TNAME = ["tumor", "stroma", "immune"];
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; };
  const BASE = [[1, .25, 0, .05, 0, .1], [0, .1, 1, .2, 0, 0], [.05, 0, .1, 0, 1, .3]];
  const norm = (v) => { const n = Math.hypot(...v) || 1; return v.map((x) => x / n); };
  const XT = TYPES.map((t) => norm(BASE[t].map((b) => b + .18 * rnd())));
  const scale = [1.6, .7, 1.3, .9, 1.8, .6, 1.1, 1.4, .8];
  const RAW = TYPES.map((t, i) => BASE[t].map((b, k) => (b + .55 + .35 * rnd()) * scale[i]));
  const gram = (X) => X.map((a) => X.map((b) => a.reduce((s, v, k) => s + v * b[k], 0)));
  const GT = gram(XT);
  /* svg helpers */
  const el = (tag, at, par) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); (par || svg).appendChild(e); return e; };
  const txt = (x, y, t, cls, par) => { const e = el("text", { x, y, class: cls || "" }, par); e.textContent = t; return e; };
  const math = (key, x, y, fs, par, anchor, color) => {
    const g0 = el("g", { class: "gmd-mj" }, par); g0.innerHTML = MJ[key]; const m = g0.querySelector("svg");
    const [, my, w, h] = m.getAttribute("viewBox").split(/\s+/).map(Number); const W = w / 1000 * fs, H = h / 1000 * fs;
    m.removeAttribute("style"); m.setAttribute("width", W); m.setAttribute("height", H);
    m.setAttribute("x", anchor === "end" ? x - W : anchor === "middle" ? x - W / 2 : x); m.setAttribute("y", y + my / 1000 * fs);
    if (color) g0.style.color = color; g0.W = W; return g0; };
  const div = (v) => { const a = Math.max(-1, Math.min(1, v)); return a >= 0 ? `hsl(24 85% ${96 - a * 52}%)` : `hsl(215 70% ${96 + a * 46}%)`; };
  const dif = (v) => { const a = Math.max(-1, Math.min(1, v * 1.6)); return a >= 0 ? `hsl(0 75% ${97 - a * 50}%)` : `hsl(215 75% ${97 + a * 50}%)`; };
  const g = (from, to, cls) => el("g", { "data-from": from, "data-to": to || 9, class: cls || "" });
  const defs = el("defs", {});
  defs.innerHTML = '<marker id="gmd-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#c2410c"/></marker>'
    + '<linearGradient id="gmd-sim" x1="0" x2="1"><stop offset="0" stop-color="hsl(215 70% 50%)"/><stop offset=".5" stop-color="hsl(24 85% 96%)"/><stop offset="1" stop-color="hsl(24 85% 44%)"/></linearGradient>'
    + '<linearGradient id="gmd-dif" x1="0" x2="1"><stop offset="0" stop-color="hsl(215 75% 47%)"/><stop offset=".5" stop-color="hsl(0 0% 98%)"/><stop offset="1" stop-color="hsl(0 75% 47%)"/></linearGradient>'
    + '<filter id="gmd-sh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#7a3b0c" flood-opacity=".12"/></filter>';
  const ch = 16, TX = 20, TY = 156, BX = 182, BS = 16, XX = 272, GSX = 400, GY = 156, XTY = 30, GTX = 584, DY = 392;
  const frame = (x, y, w, h, par, cls) => el("rect", { x: x - 7, y: y - 7, width: w + 14, height: h + 14, rx: 10, class: "gmd-card" + (cls ? " " + cls : ""), filter: "url(#gmd-sh)" }, par);
  const zone = (x, y, w, h, from, cls, label, pw, sub) => { const Z = g(from, 9, "gmd-zone " + cls); el("rect", { x, y, width: w, height: h, rx: 16, class: "gmd-zbg" }, Z);
    el("rect", { x: x + 8, y: y + 8, width: pw, height: 26, rx: 13, class: "gmd-zpill" }, Z); txt(x + 8 + pw / 2, y + 26, label, "gmd-zlab mid", Z);
    if (sub) txt(x + 10, y + 52, sub, "sm gmd-zsub", Z); return Z; };
  zone(252, 4, 308, 348, 1, "stu", "Student", 84, "trained by backprop");
  zone(568, 4, 186, 348, 4, "tea", "Gram teacher", 116, "");
  /* 1. tile */
  const G1 = g(1);
  txt(TX, TY - 12, "Global crop", "lbl", G1);
  frame(TX, TY, 144, 144, G1);
  el("image", { href: "dino-wsi-patch.jpg", x: TX, y: TY, width: 144, height: 144, preserveAspectRatio: "xMidYMid slice" }, G1);
  const tiles = [];
  for (let i = 0; i < P; i++) { const x = TX + (i % 3) * 48, y = TY + Math.floor(i / 3) * 48;
    tiles.push(el("rect", { x: x + 1, y: y + 1, width: 46, height: 46, rx: 3, fill: "none", stroke: "#fff", "stroke-width": 2, class: "gmd-tile" }, G1));
    el("circle", { cx: x + 10, cy: y + 10, r: 5.5, fill: TCOL[TYPES[i]], stroke: "#fff", "stroke-width": 1.5 }, G1);
    const n = txt(x + 41, y + 42, i + 1, "sm gmd-onimg", G1); n.setAttribute("text-anchor", "end"); }
  [[0, TX], [1, TX + 52], [2, TX + 106]].forEach(([t, x]) => { el("circle", { cx: x + 5, cy: 318, r: 5, fill: TCOL[t] }, G1); txt(x + 13, 322, TNAME[t], "sm", G1); });
  txt(TX, 340, "Tissue types are illustrative", "sm", G1);
  /* feature matrix X_S, norm bars, X_S^T */
  const GX = g(1);
  frame(XX, GY, D * ch, P * ch, GX, "stu");
  const xc = [], nb = [];
  for (let i = 0; i < P; i++) { xc.push([]); const r = txt(XX - 8, GY + i * ch + 12, i + 1, "sm", GX); r.setAttribute("text-anchor", "end");
    for (let k = 0; k < D; k++) xc[i].push(el("rect", { x: XX + k * ch, y: GY + i * ch, width: ch - 1.5, height: ch - 1.5, rx: 2.5 }, GX));
    nb.push(el("rect", { x: BX, y: GY + i * ch + 3, height: ch - 7, rx: 3, class: "gmd-bar" }, GX)); }
  const GK = g(1, 1); const link = el("path", { class: "gmd-link", d: "", opacity: 0 }, GK); const linkDot = el("circle", { r: 4, fill: "#c2410c", stroke: "#fff", "stroke-width": 1.5, opacity: 0 }, GK);
  el("path", { d: `M${XX} ${GY - 12}v-5h${D * ch - 1.5}v5`, class: "gmd-brace" }, GX); math("d", XX + D * ch / 2, GY - 22, 13, GX, "middle");
  math("nrm", BX, GY - 10, 14, GX);
  math("xs", XX - 4, 324, 15, GX, null, "#1f6b2a");
  const unit = g(2, 2); el("path", { d: `M${BX + BS} ${GY - 6}V${GY + P * ch + 2}`, class: "gmd-unit" }, unit); txt(BX + BS, GY + P * ch + 16, "1", "sm mid", unit);
  const GXT = g(3);
  frame(GSX, XTY, P * ch, D * ch, GXT, "stu");
  const xtc = []; for (let k = 0; k < D; k++) { xtc.push([]); for (let j = 0; j < P; j++) xtc[k].push(el("rect", { x: GSX + j * ch, y: XTY + k * ch, width: ch - 1.5, height: ch - 1.5, rx: 2.5 }, GXT)); }
  for (let j = 0; j < P; j++) txt(GSX + j * ch + 7, XTY - 12, j + 1, "sm mid", GXT);
  math("xst", GSX - 12, XTY + 54, 16, GXT, "end", "#1f6b2a");
  /* Gram matrices */
  const mat = (x0, y0, from, cls) => { const G = g(from); frame(x0, y0, P * ch, P * ch, G, cls); const c = [];
    for (let i = 0; i < P; i++) { c.push([]); for (let j = 0; j < P; j++) c[i].push(el("rect", { x: x0 + j * ch, y: y0 + i * ch, width: ch - 1.5, height: ch - 1.5, rx: 2.5, fill: "#f3f4f6" }, G)); }
    return { G, c, x0, y0 }; };
  const bandR = el("rect", { class: "gmd-band", x: XX - 4, height: ch + 2, width: GSX + P * ch - XX + 6, rx: 4, opacity: 0 });
  const bandC = el("rect", { class: "gmd-band", y: XTY - 4, width: ch + 2, height: GY + P * ch - XTY + 6, rx: 4, opacity: 0 });
  const MS = mat(GSX, GY, 3, "stu"), MT = mat(GTX, GY, 4, "tea"), MD = mat(GSX, DY, 5);
  math("gs", GSX, 324, 15, MS.G, null, "#1f6b2a"); math("gsn", GSX, 342, 12.5, MS.G, null, "#6b7489");
  math("gt", GTX, 324, 15, MT.G, null, "#9a3412"); txt(GTX, 342, "Blocks = same tissue", "sm", MT.G);
  const GTp = g(4); math("pipe", GTX, XTY + 52, 15, GTp); txt(GTX, XTY + 80, "An earlier EMA snapshot,", "sm", GTp); txt(GTX, XTY + 96, "fed a 2× larger image", "sm", GTp);
  const cellHL = el("rect", { class: "hl", width: ch + 1.5, height: ch + 1.5, rx: 3.5, opacity: 0 }, MS.G);
  const xRow = el("rect", { class: "hl2", x: XX - 2.5, width: D * ch + 3.5, height: ch + 1.5, rx: 3.5, opacity: 0 }, GX);
  const xCol = el("rect", { class: "hl", y: XTY - 2.5, width: ch + 1.5, height: D * ch + 3.5, rx: 3.5, opacity: 0 }, GXT);
  const ring = (m) => el("rect", { class: "gmd-ring", x: m.x0 + 2 * ch - 2.5, y: m.y0 - 2.5, width: ch + 3.5, height: ch + 3.5, rx: 4 }, m.G);
  const ringS = ring(MS), ringT = ring(MT), ringD = ring(MD); ringS.style.opacity = 0;
  /* compare: bracket, minus, difference */
  const GC = g(5);
  el("path", { d: `M${GSX + 72} 354V370H${GTX + 72}V354`, class: "gmd-wire" }, GC);
  el("path", { d: `M${GSX + 72} 370V${DY - 8}`, class: "gmd-wire", "marker-end": "url(#gmd-ar)" }, GC);
  el("circle", { cx: (GSX + GTX) / 2 + 72, cy: 370, r: 10, class: "gmd-op" }, GC); el("rect", { x: (GSX + GTX) / 2 + 66, y: 368.8, width: 12, height: 2.4, rx: 1.2, fill: "#fff" }, GC);
  math("diff", GSX - 14, DY + 14, 15, MD.G, "end");
  /* similarity colour bar (from step 3) and difference bar (from step 5) */
  const GB = g(3); txt(GTX, 418, "Cosine similarity", "sm", GB); el("rect", { x: GTX, y: 424, width: 144, height: 10, rx: 3, fill: "url(#gmd-sim)" }, GB);
  [["−1", 0], ["0", 72], ["1", 144]].forEach(([t, x]) => txt(GTX + x, 448, t, "sm mid", GB));
  const GDB = g(5); txt(GTX, 480, "Student minus teacher", "sm", GDB); el("rect", { x: GTX, y: 486, width: 144, height: 10, rx: 3, fill: "url(#gmd-dif)" }, GDB);
  [["lower", 0], ["same", 72], ["higher", 144]].forEach(([t, x]) => txt(GTX + x, 510, t, "sm mid", GDB));
  /* loss plot */
  const GL = g(5), LX = 44, LY0 = 416, LY1 = 520, LX1 = 262;
  const lt = math("loss", LX, 406, 16, GL); const lossTxt = txt(LX + lt.W + 6, 406, "", "lbl", GL);
  el("path", { d: `M${LX} ${LY0}V${LY1}H${LX1}`, class: "gmd-axis" }, GL);
  const lossArea = el("path", { d: "", fill: "url(#gmd-sim)", opacity: .12 }, GL);
  const lossLine = el("polyline", { fill: "none", stroke: "#c2410c", "stroke-width": 3, "stroke-linejoin": "round", "stroke-linecap": "round", points: "" }, GL);
  const lossDot = el("circle", { r: 4.5, fill: "#c2410c", stroke: "#fff", "stroke-width": 2 }, GL);
  const st = txt(LX1, 536, "gradient steps", "sm", GL); st.setAttribute("text-anchor", "end");
  el("path", { d: `M${GSX - 8} 476H${LX1 + 10}`, class: "gmd-wire", "marker-end": "url(#gmd-ar)" }, GL);
  const fro = math("fro", (GSX + LX1) / 2, 468, 14, GL, "middle");
  const done = g(6, 6, "gmd-done"); el("rect", { x: GSX + 22, y: DY + 58, width: 100, height: 28, rx: 14 }, done); txt(GSX + 72, DY + 77, "✓ matched", "mid", done);
  const ghostG = el("g", { class: "gmd-ghost", style: "display:none" }), ghost = [];
  for (let i = 0; i < P; i++) { ghost.push([]); for (let k = 0; k < D; k++) ghost[i].push(el("rect", { width: ch - 1.5, height: ch - 1.5, rx: 2.5 }, ghostG)); }
  const ghostRow = el("rect", { class: "hl2", width: D * ch + 3.5, height: ch + 1.5, rx: 3.5, opacity: 0 }, ghostG);
  /* state */
  let X = RAW.map((r) => r.slice()), losses = [], timers = [], raf = 0;
  const stop = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); };
  const later = (ms, f) => timers.push(setTimeout(f, ms));
  const paintX = (M) => M.forEach((r, i) => { r.forEach((v, k) => { xc[i][k].setAttribute("fill", div(v / 1.6)); xtc[k][i].setAttribute("fill", div(v / 1.6)); }); nb[i].setAttribute("width", Math.hypot(...r) * BS); });
  const pop = (e) => { e.classList.remove("pop"); void e.getBBox(); e.classList.add("pop"); };
  const paintG = (m, G, n) => { for (let i = 0; i < P; i++) for (let j = 0; j < P; j++) m.c[i][j].setAttribute("fill", (n === undefined || i * P + j < n) ? div(G[i][j]) : "#f3f4f6"); };
  const paintD = (G) => { for (let i = 0; i < P; i++) for (let j = 0; j < P; j++) MD.c[i][j].setAttribute("fill", dif(G[i][j] - GT[i][j])); };
  const L = (G) => G.reduce((s, r, i) => s + r.reduce((t, v, j) => t + (v - GT[i][j]) ** 2, 0), 0);
  const drawLoss = () => { const m = Math.max(...losses, 1e-6), pts = losses.map((v, i) => [LX + 3 + i * (LX1 - LX - 6) / 59, LY1 - 3 - v / m * (LY1 - LY0 - 10)]);
    lossLine.setAttribute("points", pts.map((p) => p.join(",")).join(" ")); const [lx, ly] = pts[pts.length - 1]; lossDot.setAttribute("cx", lx); lossDot.setAttribute("cy", ly);
    lossArea.setAttribute("d", `M${pts[0][0]} ${LY1}` + pts.map((p) => `L${p[0]} ${p[1]}`).join("") + `L${lx} ${LY1}Z`); lossTxt.textContent = "= " + losses[losses.length - 1].toFixed(3); };
  const XS = () => X.map(norm);
  const show = (s) => svg.querySelectorAll("[data-from]").forEach((e) => { e.style.opacity = (s >= +e.dataset.from && s <= +e.dataset.to) ? 1 : 0; });
  /* readout: real typeset-looking math in HTML */
  const I = (s) => `<i>${s}</i>`, sb = (a, b) => `${a}<sub>${b}</sub>`, x_ = (i) => sb(I("x"), i), GS_ = (i, j) => `<span class="stu">(${sb(I("G"), I("S"))})<sub>${i},${j}</sub></span>`, GT_ = (i, j) => `<span class="tea">(${sb(I("G"), I("T"))})<sub>${i},${j}</sub></span>`;
  const LG = `ℒ<sub>Gram</sub>`, nv = (v) => `<b>${v}</b>`;
  const say = (a, b) => { read.innerHTML = `<span class="gmd-k">${a}</span><span class="gmd-m2">${b}</span>`; };
  const mk = (x0, y0, i, j) => { bandR.setAttribute("y", y0 + i * ch - 2.5); bandC.setAttribute("x", x0 + j * ch - 2.5); };
  const step = (s) => {
    stop(); d.dataset.s = s;
    d.querySelectorAll(".gmd-steps button").forEach((b) => { b.setAttribute("aria-current", +b.dataset.s === s ? "step" : "false"); b.classList.toggle("done", +b.dataset.s < s); });
    d.style.setProperty("--gmd-p", (s - 1) / 5);
    const nx = d.querySelector('[data-a="next"]'); nx.textContent = s === 6 ? "Done" : "Next →";
    show(s); [xRow, xCol, cellHL, bandR, bandC, link, linkDot].forEach((e) => e.setAttribute("opacity", 0)); tiles.forEach((t) => t.classList.remove("on"));
    ghostG.style.display = "none"; xtc.forEach((r) => r.forEach((c) => { c.style.opacity = 1; }));
    ringS.style.opacity = s >= 4 ? 1 : 0;
    if (s <= 1) { X = RAW.map((r) => r.slice()); paintX(X);
      let i = 0; const tick = () => { tiles.forEach((t, k) => t.classList.toggle("on", k === i)); xRow.setAttribute("opacity", 1); xRow.setAttribute("y", GY + i * ch - 1.5);
        const cx = TX + (i % 3) * 48 + 24, cy = TY + Math.floor(i / 3) * 48 + 24, ry = GY + i * ch + 7;
        link.setAttribute("d", `M${cx} ${cy}C${cx + 80} ${cy}, ${XX - 110} ${ry}, ${XX - 22} ${ry}`); link.setAttribute("opacity", 1); linkDot.setAttribute("cx", XX - 22); linkDot.setAttribute("cy", ry); linkDot.setAttribute("opacity", 1);
        say(`Patch ${i + 1} (${TNAME[TYPES[i]]}) becomes row ${i + 1}`, `${x_(i + 1)} ∈ ℝ<sup>6</sup>, ‖${x_(i + 1)}‖<sub>2</sub> = ${nv(Math.hypot(...RAW[i]).toFixed(2))}`);
        i = (i + 1) % P; later(800, tick); }; tick(); return; }
    if (s === 2) { const A = RAW, B = XS(), t0 = performance.now();
      const anim = (t) => { const q = Math.min(1, (t - t0) / 1400), e = 1 - (1 - q) ** 3; X = A.map((r, i) => r.map((v, k) => v + (B[i][k] - v) * e)); paintX(X);
        say("Every row is rescaled to length 1", `‖${x_(5)}‖<sub>2</sub>: ${nv(Math.hypot(...A[4]).toFixed(2))} → ${nv(Math.hypot(...X[4]).toFixed(2))}`); if (q < 1) raf = requestAnimationFrame(anim); };
      raf = requestAnimationFrame(anim); return; }
    X = XS(); paintX(X);
    const GS = gram(X);
    if (s === 3) { let n = 0;
      const transpose = (done) => { const T0 = performance.now(), ST = 150, FL = 950;
        xtc.forEach((r) => r.forEach((c) => { c.style.opacity = 0; })); ghostG.style.display = "";
        for (let i = 0; i < P; i++) for (let k = 0; k < D; k++) { const gr = ghost[i][k]; gr.setAttribute("fill", xc[i][k].getAttribute("fill")); gr.setAttribute("x", XX + k * ch); gr.setAttribute("y", GY + i * ch); gr.setAttribute("opacity", 0); }
        const ez = (q) => q < .5 ? 4 * q * q * q : 1 - (-2 * q + 2) ** 3 / 2;
        const anim = (t) => { let all = true, cur = -1;
          for (let i = 0; i < P; i++) { const q = Math.max(0, Math.min(1, (t - T0 - i * ST) / FL)), e = ez(q), lift = -22 * Math.sin(Math.PI * e);
            if (q > 0 && q < 1) cur = i; if (q < 1) all = false;
            for (let k = 0; k < D; k++) { const gr = ghost[i][k], sx = XX + k * ch, sy = GY + i * ch, tx = GSX + i * ch, ty = XTY + k * ch;
              gr.setAttribute("x", sx + (tx - sx) * e + lift * .35); gr.setAttribute("y", sy + (ty - sy) * e + lift); gr.setAttribute("opacity", q > 0 && q < 1 ? 1 : 0);
              if (q >= 1) xtc[k][i].style.opacity = 1; } }
          if (cur >= 0) { xRow.setAttribute("opacity", 1); xRow.setAttribute("y", GY + cur * ch - 1.5); xCol.setAttribute("opacity", 1); xCol.setAttribute("x", GSX + cur * ch - 1.5);
            say(`Transpose: row ${cur + 1} of ${sb(I("X"), I("S"))} becomes column ${cur + 1} of ${sb(I("X"), I("S"))}<sup>⊤</sup>`, `${sb(I("X"), I("S"))} is ${I("P")} × ${I("d")}, so ${sb(I("X"), I("S"))}<sup>⊤</sup> is ${I("d")} × ${I("P")}`); }
          if (!all) raf = requestAnimationFrame(anim); else { ghostG.style.display = "none"; xRow.setAttribute("opacity", 0); xCol.setAttribute("opacity", 0); done(); } };
        raf = requestAnimationFrame(anim); };
      const tick = () => { const i = Math.floor(n / P), j = n % P; paintG(MS, GS, n + 1); pop(MS.c[i][j]);
        cellHL.setAttribute("opacity", 1); cellHL.setAttribute("x", MS.x0 + j * ch - 1.5); cellHL.setAttribute("y", MS.y0 + i * ch - 1.5);
        xRow.setAttribute("opacity", 1); xRow.setAttribute("y", GY + i * ch - 1.5); xCol.setAttribute("opacity", 1); xCol.setAttribute("x", GSX + j * ch - 1.5);
        mk(GSX, GY, i, j); bandR.setAttribute("opacity", 1); bandC.setAttribute("opacity", 1);
        say(`Row ${i + 1} of ${sb(I("X"), I("S"))} times column ${j + 1} of ${sb(I("X"), I("S"))}<sup>⊤</sup>`, `${GS_(i + 1, j + 1)} = ${x_(i + 1)} · ${x_(j + 1)} = ${nv(GS[i][j].toFixed(2))}`); n++;
        if (n < P * P) later(n < 12 ? 420 : 55, tick); else { [cellHL, xRow, xCol, bandR, bandC].forEach((e) => e.setAttribute("opacity", 0));
          say("All 81 entries filled", `The drifted student scores even different tissues as similar: ${GS_(1, 3)} = ${nv(GS[0][2].toFixed(2))}`); } };
      paintG(MS, GS, 0); transpose(() => later(350, tick)); return; }
    paintG(MS, GS);
    if (s === 4) { let n = 0; const tick = () => { paintG(MT, GT, n + 1); for (let k = Math.max(0, n - 2); k <= n && k < P * P; k++) pop(MT.c[Math.floor(k / P)][k % P]); n += 3; if (n < P * P) later(35, tick); else paintG(MT, GT); }; tick();
      say("Patches 1 and 3 (tumor vs stroma): student vs teacher", `${GS_(1, 3)} = ${nv(GS[0][2].toFixed(2))}, &nbsp; ${GT_(1, 3)} = ${nv(GT[0][2].toFixed(2))}`); return; }
    paintG(MT, GT);
    if (s === 5) { let n = 0; const tick = () => { for (let i = 0; i < P; i++) for (let j = 0; j < P; j++) MD.c[i][j].setAttribute("fill", i * P + j <= n ? dif(GS[i][j] - GT[i][j]) : "#f3f4f6"); n += 3; if (n < P * P) later(35, tick); }; tick();
      losses = [L(GS)]; drawLoss(); say("Sum of the 81 squared differences", `${LG} = ‖${sb(I("G"), I("S"))} − ${sb(I("G"), I("T"))}‖<sub><i>F</i></sub><sup>2</sup> = ${nv(losses[0].toFixed(3))}`); return; }
    if (s === 6) { X = XS(); losses = [L(gram(X))]; paintD(gram(X)); drawLoss(); let it = 0;
      say("Gradient descent on the student only", `${LG} = ${nv(losses[0].toFixed(3))}`);
      const tick = () => { const G = gram(X); const E = G.map((r, i) => r.map((v, j) => v - GT[i][j]));
        const grad = X.map((r, i) => r.map((_, k) => 4 * E[i].reduce((s, e, j) => s + e * X[j][k], 0)));
        X = X.map((r, i) => norm(r.map((v, k) => v - .006 * grad[i][k]))); const G2 = gram(X);
        paintX(X); paintG(MS, G2); paintD(G2); losses.push(L(G2)); drawLoss(); it++;
        const last = it >= 59;
        say(last ? "Converged: the student keeps the teacher’s patch structure" : `Step ${it} of 59`, `${LG} = ${nv(losses[losses.length - 1].toFixed(3))}, &nbsp; ${GS_(1, 3)} = ${nv(G2[0][2].toFixed(2))} ${last ? "≈" : "→"} ${GT_(1, 3)} = ${nv(GT[0][2].toFixed(2))}`);
        if (!last) later(75, tick); else done.style.opacity = 1; };
      done.style.opacity = 0; later(500, tick); }
  };
  const go = (s) => step(Math.max(1, Math.min(6, s)));
  d.querySelectorAll(".gmd-steps button").forEach((b) => b.addEventListener("click", () => go(+b.dataset.s)));
  d.querySelector('[data-a="prev"]').addEventListener("click", () => go(+d.dataset.s - 1));
  d.querySelector('[data-a="next"]').addEventListener("click", () => { if (+d.dataset.s === 6) d.close(); else go(+d.dataset.s + 1); });
  d.querySelector('[data-a="play"]').addEventListener("click", () => go(+d.dataset.s));
  const open = () => { d.showModal(); go(1); };
  d.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") go(+d.dataset.s + 1); if (e.key === "ArrowLeft") go(+d.dataset.s - 1); if (e.key !== "Escape") e.stopPropagation(); });
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("close", stop);
  return open;
}

/* POOL:DIALOG CoCa attentional poolers, step by step */
function initializePool(d) {
  const MJ = {"sQ": "<svg style=\"vertical-align: -0.439ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"1.79ex\" height=\"2.032ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -704 791 898\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D444\" d=\"M399 -80Q399 -47 400 -30T402 -11V-7L387 -11Q341 -22 303 -22Q208 -22 138 35T51 201Q50 209 50 244Q50 346 98 438T227 601Q351 704 476 704Q514 704 524 703Q621 689 680 617T740 435Q740 255 592 107Q529 47 461 16L444 8V3Q444 2 449 -24T470 -66T516 -82Q551 -82 583 -60T625 -3Q631 11 638 11Q647 11 649 2Q649 -6 639 -34T611 -100T557 -165T481 -194Q399 -194 399 -87V-80ZM636 468Q636 523 621 564T580 625T530 655T477 665Q429 665 379 640Q277 591 215 464T153 216Q153 110 207 59Q231 38 236 38V46Q236 86 269 120T347 155Q372 155 390 144T417 114T429 82T435 55L448 64Q512 108 557 185T619 334T636 468ZM314 18Q362 18 404 39L403 49Q399 104 366 115Q354 117 347 117Q344 117 341 117T337 118Q317 118 296 98T274 52Q274 18 314 18Z\"></path></g></g></g></svg>", "sLN": "<svg style=\"vertical-align: 0;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"3.111ex\" height=\"1.545ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -683 1375 683\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"TeXAtom\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mi\"><path data-c=\"4C\" d=\"M128 622Q121 629 117 631T101 634T58 637H25V683H36Q48 680 182 680Q324 680 348 683H360V637H333Q273 637 258 635T233 622L232 342V129Q232 57 237 52Q243 47 313 47Q384 47 410 53Q470 70 498 110T536 221Q536 226 537 238T540 261T542 272T562 273H582V268Q580 265 568 137T554 5V0H25V46H58Q100 47 109 49T128 61V622Z\"></path><path data-c=\"4E\" d=\"M42 46Q74 48 94 56T118 69T128 86V634H124Q114 637 52 637H25V683H232L235 680Q237 679 322 554T493 303L578 178V598Q572 608 568 613T544 627T492 637H475V683H483Q498 680 600 680Q706 680 715 683H724V637H707Q634 633 622 598L621 302V6L614 0H600Q585 0 582 3T481 150T282 443T171 605V345L172 86Q183 50 257 46H274V0H265Q250 3 150 3Q48 3 33 0H25V46H42Z\" transform=\"translate(625,0)\"></path></g></g></g></g></svg>", "sWQ": "<svg style=\"vertical-align: -0.65ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"3.589ex\" height=\"2.195ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -683 1586.3 970.2\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"mi\"><path data-c=\"1D44A\" d=\"M436 683Q450 683 486 682T553 680Q604 680 638 681T677 682Q695 682 695 674Q695 670 692 659Q687 641 683 639T661 637Q636 636 621 632T600 624T597 615Q597 603 613 377T629 138L631 141Q633 144 637 151T649 170T666 200T690 241T720 295T759 362Q863 546 877 572T892 604Q892 619 873 628T831 637Q817 637 817 647Q817 650 819 660Q823 676 825 679T839 682Q842 682 856 682T895 682T949 681Q1015 681 1034 683Q1048 683 1048 672Q1048 666 1045 655T1038 640T1028 637Q1006 637 988 631T958 617T939 600T927 584L923 578L754 282Q586 -14 585 -15Q579 -22 561 -22Q546 -22 542 -17Q539 -14 523 229T506 480L494 462Q472 425 366 239Q222 -13 220 -15T215 -19Q210 -22 197 -22Q178 -22 176 -15Q176 -12 154 304T131 622Q129 631 121 633T82 637H58Q51 644 51 648Q52 671 64 683H76Q118 680 176 680Q301 680 313 683H323Q329 677 329 674T327 656Q322 641 318 637H297Q236 634 232 620Q262 160 266 136L501 550L499 587Q496 629 489 632Q483 636 447 637Q428 637 422 639T416 648Q416 650 418 660Q419 664 420 669T421 676T424 680T428 682T436 683Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(977,-150) scale(0.707)\"><path data-c=\"1D444\" d=\"M399 -80Q399 -47 400 -30T402 -11V-7L387 -11Q341 -22 303 -22Q208 -22 138 35T51 201Q50 209 50 244Q50 346 98 438T227 601Q351 704 476 704Q514 704 524 703Q621 689 680 617T740 435Q740 255 592 107Q529 47 461 16L444 8V3Q444 2 449 -24T470 -66T516 -82Q551 -82 583 -60T625 -3Q631 11 638 11Q647 11 649 2Q649 -6 639 -34T611 -100T557 -165T481 -194Q399 -194 399 -87V-80ZM636 468Q636 523 621 564T580 625T530 655T477 665Q429 665 379 640Q277 591 215 464T153 216Q153 110 207 59Q231 38 236 38V46Q236 86 269 120T347 155Q372 155 390 144T417 114T429 82T435 55L448 64Q512 108 557 185T619 334T636 468ZM314 18Q362 18 404 39L403 49Q399 104 366 115Q354 117 347 117Q344 117 341 117T337 118Q317 118 296 98T274 52Q274 18 314 18Z\"></path></g></g></g></g></svg>", "sX": "<svg style=\"vertical-align: 0;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"1.928ex\" height=\"1.545ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -683 852 683\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D44B\" d=\"M42 0H40Q26 0 26 11Q26 15 29 27Q33 41 36 43T55 46Q141 49 190 98Q200 108 306 224T411 342Q302 620 297 625Q288 636 234 637H206Q200 643 200 645T202 664Q206 677 212 683H226Q260 681 347 681Q380 681 408 681T453 682T473 682Q490 682 490 671Q490 670 488 658Q484 643 481 640T465 637Q434 634 411 620L488 426L541 485Q646 598 646 610Q646 628 622 635Q617 635 609 637Q594 637 594 648Q594 650 596 664Q600 677 606 683H618Q619 683 643 683T697 681T738 680Q828 680 837 683H845Q852 676 852 672Q850 647 840 637H824Q790 636 763 628T722 611T698 593L687 584Q687 585 592 480L505 384Q505 383 536 304T601 142T638 56Q648 47 699 46Q734 46 734 37Q734 35 732 23Q728 7 725 4T711 1Q708 1 678 1T589 2Q528 2 496 2T461 1Q444 1 444 10Q444 11 446 25Q448 35 450 39T455 44T464 46T480 47T506 54Q523 62 523 64Q522 64 476 181L429 299Q241 95 236 84Q232 76 232 72Q232 53 261 47Q262 47 267 47T273 46Q276 46 277 46T280 45T283 42T284 35Q284 26 282 19Q279 6 276 4T261 1Q258 1 243 1T201 2T142 2Q64 2 42 0Z\"></path></g></g></g></svg>", "sWKV": "<svg style=\"vertical-align: -0.439ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"8.871ex\" height=\"1.984ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -683 3921 877\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"mi\"><path data-c=\"1D44A\" d=\"M436 683Q450 683 486 682T553 680Q604 680 638 681T677 682Q695 682 695 674Q695 670 692 659Q687 641 683 639T661 637Q636 636 621 632T600 624T597 615Q597 603 613 377T629 138L631 141Q633 144 637 151T649 170T666 200T690 241T720 295T759 362Q863 546 877 572T892 604Q892 619 873 628T831 637Q817 637 817 647Q817 650 819 660Q823 676 825 679T839 682Q842 682 856 682T895 682T949 681Q1015 681 1034 683Q1048 683 1048 672Q1048 666 1045 655T1038 640T1028 637Q1006 637 988 631T958 617T939 600T927 584L923 578L754 282Q586 -14 585 -15Q579 -22 561 -22Q546 -22 542 -17Q539 -14 523 229T506 480L494 462Q472 425 366 239Q222 -13 220 -15T215 -19Q210 -22 197 -22Q178 -22 176 -15Q176 -12 154 304T131 622Q129 631 121 633T82 637H58Q51 644 51 648Q52 671 64 683H76Q118 680 176 680Q301 680 313 683H323Q329 677 329 674T327 656Q322 641 318 637H297Q236 634 232 620Q262 160 266 136L501 550L499 587Q496 629 489 632Q483 636 447 637Q428 637 422 639T416 648Q416 650 418 660Q419 664 420 669T421 676T424 680T428 682T436 683Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(977,-150) scale(0.707)\"><path data-c=\"1D43E\" d=\"M285 628Q285 635 228 637Q205 637 198 638T191 647Q191 649 193 661Q199 681 203 682Q205 683 214 683H219Q260 681 355 681Q389 681 418 681T463 682T483 682Q500 682 500 674Q500 669 497 660Q496 658 496 654T495 648T493 644T490 641T486 639T479 638T470 637T456 637Q416 636 405 634T387 623L306 305Q307 305 490 449T678 597Q692 611 692 620Q692 635 667 637Q651 637 651 648Q651 650 654 662T659 677Q662 682 676 682Q680 682 711 681T791 680Q814 680 839 681T869 682Q889 682 889 672Q889 650 881 642Q878 637 862 637Q787 632 726 586Q710 576 656 534T556 455L509 418L518 396Q527 374 546 329T581 244Q656 67 661 61Q663 59 666 57Q680 47 717 46H738Q744 38 744 37T741 19Q737 6 731 0H720Q680 3 625 3Q503 3 488 0H478Q472 6 472 9T474 27Q478 40 480 43T491 46H494Q544 46 544 71Q544 75 517 141T485 216L427 354L359 301L291 248L268 155Q245 63 245 58Q245 51 253 49T303 46H334Q340 37 340 35Q340 19 333 5Q328 0 317 0Q314 0 280 1T180 2Q118 2 85 2T49 1Q31 1 31 11Q31 13 34 25Q38 41 42 43T65 46Q92 46 125 49Q139 52 144 61Q147 65 216 339T285 628Z\"></path></g></g><g data-mml-node=\"mo\" transform=\"translate(1655.6,0)\"><path data-c=\"2C\" d=\"M78 35T78 60T94 103T137 121Q165 121 187 96T210 8Q210 -27 201 -60T180 -117T154 -158T130 -185T117 -194Q113 -194 104 -185T95 -172Q95 -168 106 -156T131 -126T157 -76T173 -3V9L172 8Q170 7 167 6T161 3T152 1T140 0Q113 0 96 17Z\"></path></g><g data-mml-node=\"mtext\" transform=\"translate(2100.3,0)\"><path data-c=\"A0\" d=\"\"></path></g><g data-mml-node=\"msub\" transform=\"translate(2350.3,0)\"><g data-mml-node=\"mi\"><path data-c=\"1D44A\" d=\"M436 683Q450 683 486 682T553 680Q604 680 638 681T677 682Q695 682 695 674Q695 670 692 659Q687 641 683 639T661 637Q636 636 621 632T600 624T597 615Q597 603 613 377T629 138L631 141Q633 144 637 151T649 170T666 200T690 241T720 295T759 362Q863 546 877 572T892 604Q892 619 873 628T831 637Q817 637 817 647Q817 650 819 660Q823 676 825 679T839 682Q842 682 856 682T895 682T949 681Q1015 681 1034 683Q1048 683 1048 672Q1048 666 1045 655T1038 640T1028 637Q1006 637 988 631T958 617T939 600T927 584L923 578L754 282Q586 -14 585 -15Q579 -22 561 -22Q546 -22 542 -17Q539 -14 523 229T506 480L494 462Q472 425 366 239Q222 -13 220 -15T215 -19Q210 -22 197 -22Q178 -22 176 -15Q176 -12 154 304T131 622Q129 631 121 633T82 637H58Q51 644 51 648Q52 671 64 683H76Q118 680 176 680Q301 680 313 683H323Q329 677 329 674T327 656Q322 641 318 637H297Q236 634 232 620Q262 160 266 136L501 550L499 587Q496 629 489 632Q483 636 447 637Q428 637 422 639T416 648Q416 650 418 660Q419 664 420 669T421 676T424 680T428 682T436 683Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(977,-150) scale(0.707)\"><path data-c=\"1D449\" d=\"M52 648Q52 670 65 683H76Q118 680 181 680Q299 680 320 683H330Q336 677 336 674T334 656Q329 641 325 637H304Q282 635 274 635Q245 630 242 620Q242 618 271 369T301 118L374 235Q447 352 520 471T595 594Q599 601 599 609Q599 633 555 637Q537 637 537 648Q537 649 539 661Q542 675 545 679T558 683Q560 683 570 683T604 682T668 681Q737 681 755 683H762Q769 676 769 672Q769 655 760 640Q757 637 743 637Q730 636 719 635T698 630T682 623T670 615T660 608T652 599T645 592L452 282Q272 -9 266 -16Q263 -18 259 -21L241 -22H234Q216 -22 216 -15Q213 -9 177 305Q139 623 138 626Q133 637 76 637H59Q52 642 52 648Z\"></path></g></g></g></g></svg>", "sQK": "<svg style=\"vertical-align: -0.566ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"9.211ex\" height=\"2.759ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -969.5 4071.1 1219.5\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D444\" d=\"M399 -80Q399 -47 400 -30T402 -11V-7L387 -11Q341 -22 303 -22Q208 -22 138 35T51 201Q50 209 50 244Q50 346 98 438T227 601Q351 704 476 704Q514 704 524 703Q621 689 680 617T740 435Q740 255 592 107Q529 47 461 16L444 8V3Q444 2 449 -24T470 -66T516 -82Q551 -82 583 -60T625 -3Q631 11 638 11Q647 11 649 2Q649 -6 639 -34T611 -100T557 -165T481 -194Q399 -194 399 -87V-80ZM636 468Q636 523 621 564T580 625T530 655T477 665Q429 665 379 640Q277 591 215 464T153 216Q153 110 207 59Q231 38 236 38V46Q236 86 269 120T347 155Q372 155 390 144T417 114T429 82T435 55L448 64Q512 108 557 185T619 334T636 468ZM314 18Q362 18 404 39L403 49Q399 104 366 115Q354 117 347 117Q344 117 341 117T337 118Q317 118 296 98T274 52Q274 18 314 18Z\"></path></g><g data-mml-node=\"msup\" transform=\"translate(791,0)\"><g data-mml-node=\"mi\"><path data-c=\"1D43E\" d=\"M285 628Q285 635 228 637Q205 637 198 638T191 647Q191 649 193 661Q199 681 203 682Q205 683 214 683H219Q260 681 355 681Q389 681 418 681T463 682T483 682Q500 682 500 674Q500 669 497 660Q496 658 496 654T495 648T493 644T490 641T486 639T479 638T470 637T456 637Q416 636 405 634T387 623L306 305Q307 305 490 449T678 597Q692 611 692 620Q692 635 667 637Q651 637 651 648Q651 650 654 662T659 677Q662 682 676 682Q680 682 711 681T791 680Q814 680 839 681T869 682Q889 682 889 672Q889 650 881 642Q878 637 862 637Q787 632 726 586Q710 576 656 534T556 455L509 418L518 396Q527 374 546 329T581 244Q656 67 661 61Q663 59 666 57Q680 47 717 46H738Q744 38 744 37T741 19Q737 6 731 0H720Q680 3 625 3Q503 3 488 0H478Q472 6 472 9T474 27Q478 40 480 43T491 46H494Q544 46 544 71Q544 75 517 141T485 216L427 354L359 301L291 248L268 155Q245 63 245 58Q245 51 253 49T303 46H334Q340 37 340 35Q340 19 333 5Q328 0 317 0Q314 0 280 1T180 2Q118 2 85 2T49 1Q31 1 31 11Q31 13 34 25Q38 41 42 43T65 46Q92 46 125 49Q139 52 144 61Q147 65 216 339T285 628Z\"></path></g><g data-mml-node=\"TeXAtom\" transform=\"translate(974,363) scale(0.707)\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mi\"><path data-c=\"22A4\" d=\"M55 642T55 648T59 659T66 666T71 668H708Q723 660 723 648T708 628H409V15Q402 2 391 0Q387 0 384 1T379 3T375 6T373 9T371 13T369 16V628H71Q70 628 67 630T59 637Z\"></path></g></g></g><g data-mml-node=\"mstyle\" transform=\"translate(2365.1,0)\"><g data-mml-node=\"mspace\"></g></g><g data-mml-node=\"TeXAtom\" data-mjx-texclass=\"ORD\" transform=\"translate(2198.1,0)\"><g data-mml-node=\"mo\"><path data-c=\"2F\" d=\"M423 750Q432 750 438 744T444 730Q444 725 271 248T92 -240Q85 -250 75 -250Q68 -250 62 -245T56 -231Q56 -221 230 257T407 740Q411 750 423 750Z\"></path></g></g><g data-mml-node=\"msqrt\" transform=\"translate(2698.1,0)\"><g transform=\"translate(853,0)\"><g data-mml-node=\"mi\"><path data-c=\"1D451\" d=\"M366 683Q367 683 438 688T511 694Q523 694 523 686Q523 679 450 384T375 83T374 68Q374 26 402 26Q411 27 422 35Q443 55 463 131Q469 151 473 152Q475 153 483 153H487H491Q506 153 506 145Q506 140 503 129Q490 79 473 48T445 8T417 -8Q409 -10 393 -10Q359 -10 336 5T306 36L300 51Q299 52 296 50Q294 48 292 46Q233 -10 172 -10Q117 -10 75 30T33 157Q33 205 53 255T101 341Q148 398 195 420T280 442Q336 442 364 400Q369 394 369 396Q370 400 396 505T424 616Q424 629 417 632T378 637H357Q351 643 351 645T353 664Q358 683 366 683ZM352 326Q329 405 277 405Q242 405 210 374T160 293Q131 214 119 129Q119 126 119 118T118 106Q118 61 136 44T179 26Q233 26 290 98L298 109L352 326Z\"></path></g></g><g data-mml-node=\"mo\" transform=\"translate(0,109.5)\"><path data-c=\"221A\" d=\"M95 178Q89 178 81 186T72 200T103 230T169 280T207 309Q209 311 212 311H213Q219 311 227 294T281 177Q300 134 312 108L397 -77Q398 -77 501 136T707 565T814 786Q820 800 834 800Q841 800 846 794T853 782V776L620 293L385 -193Q381 -200 366 -200Q357 -200 354 -197Q352 -195 256 15L160 225L144 214Q129 202 113 190T95 178Z\"></path></g><rect width=\"520\" height=\"60\" x=\"853\" y=\"849.5\"></rect></g></g></g></svg>", "sV": "<svg style=\"vertical-align: -0.05ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"2.747ex\" height=\"1.595ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -683 1214 705\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mo\"><path data-c=\"22C5\" d=\"M78 250Q78 274 95 292T138 310Q162 310 180 294T199 251Q199 226 182 208T139 190T96 207T78 250Z\"></path></g><g data-mml-node=\"mstyle\" transform=\"translate(278,0)\"><g data-mml-node=\"mspace\"></g></g><g data-mml-node=\"mi\" transform=\"translate(445,0)\"><path data-c=\"1D449\" d=\"M52 648Q52 670 65 683H76Q118 680 181 680Q299 680 320 683H330Q336 677 336 674T334 656Q329 641 325 637H304Q282 635 274 635Q245 630 242 620Q242 618 271 369T301 118L374 235Q447 352 520 471T595 594Q599 601 599 609Q599 633 555 637Q537 637 537 648Q537 649 539 661Q542 675 545 679T558 683Q560 683 570 683T604 682T668 681Q737 681 755 683H762Q769 676 769 672Q769 655 760 640Q757 637 743 637Q730 636 719 635T698 630T682 623T670 615T660 608T652 599T645 592L452 282Q272 -9 266 -16Q263 -18 259 -21L241 -22H234Q216 -22 216 -15Q213 -9 177 305Q139 623 138 626Q133 637 76 637H59Q52 642 52 648Z\"></path></g></g></g></svg>", "sWO": "<svg style=\"vertical-align: -0.375ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"3.544ex\" height=\"1.92ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -683 1566.5 848.6\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"mi\"><path data-c=\"1D44A\" d=\"M436 683Q450 683 486 682T553 680Q604 680 638 681T677 682Q695 682 695 674Q695 670 692 659Q687 641 683 639T661 637Q636 636 621 632T600 624T597 615Q597 603 613 377T629 138L631 141Q633 144 637 151T649 170T666 200T690 241T720 295T759 362Q863 546 877 572T892 604Q892 619 873 628T831 637Q817 637 817 647Q817 650 819 660Q823 676 825 679T839 682Q842 682 856 682T895 682T949 681Q1015 681 1034 683Q1048 683 1048 672Q1048 666 1045 655T1038 640T1028 637Q1006 637 988 631T958 617T939 600T927 584L923 578L754 282Q586 -14 585 -15Q579 -22 561 -22Q546 -22 542 -17Q539 -14 523 229T506 480L494 462Q472 425 366 239Q222 -13 220 -15T215 -19Q210 -22 197 -22Q178 -22 176 -15Q176 -12 154 304T131 622Q129 631 121 633T82 637H58Q51 644 51 648Q52 671 64 683H76Q118 680 176 680Q301 680 313 683H323Q329 677 329 674T327 656Q322 641 318 637H297Q236 634 232 620Q262 160 266 136L501 550L499 587Q496 629 489 632Q483 636 447 637Q428 637 422 639T416 648Q416 650 418 660Q419 664 420 669T421 676T424 680T428 682T436 683Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(977,-150) scale(0.707)\"><path data-c=\"1D442\" d=\"M740 435Q740 320 676 213T511 42T304 -22Q207 -22 138 35T51 201Q50 209 50 244Q50 346 98 438T227 601Q351 704 476 704Q514 704 524 703Q621 689 680 617T740 435ZM637 476Q637 565 591 615T476 665Q396 665 322 605Q242 542 200 428T157 216Q157 126 200 73T314 19Q404 19 485 98T608 313Q637 408 637 476Z\"></path></g></g></g></g></svg>", "sH": "<svg style=\"vertical-align: -0.439ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"20.495ex\" height=\"2.009ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -694 9059 888\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mo\"><path data-c=\"D7\" d=\"M630 29Q630 9 609 9Q604 9 587 25T493 118L389 222L284 117Q178 13 175 11Q171 9 168 9Q160 9 154 15T147 29Q147 36 161 51T255 146L359 250L255 354Q174 435 161 449T147 471Q147 480 153 485T168 490Q173 490 175 489Q178 487 284 383L389 278L493 382Q570 459 587 475T609 491Q630 491 630 471Q630 464 620 453T522 355L418 250L522 145Q606 61 618 48T630 29Z\"></path></g><g data-mml-node=\"mstyle\" transform=\"translate(778,0)\"><g data-mml-node=\"mspace\"></g></g><g data-mml-node=\"mi\" transform=\"translate(945,0)\"><path data-c=\"210E\" d=\"M137 683Q138 683 209 688T282 694Q294 694 294 685Q294 674 258 534Q220 386 220 383Q220 381 227 388Q288 442 357 442Q411 442 444 415T478 336Q478 285 440 178T402 50Q403 36 407 31T422 26Q450 26 474 56T513 138Q516 149 519 151T535 153Q555 153 555 145Q555 144 551 130Q535 71 500 33Q466 -10 419 -10H414Q367 -10 346 17T325 74Q325 90 361 192T398 345Q398 404 354 404H349Q266 404 205 306L198 293L164 158Q132 28 127 16Q114 -11 83 -11Q69 -11 59 -2T48 16Q48 30 121 320L195 616Q195 629 188 632T149 637H128Q122 643 122 645T124 664Q129 683 137 683Z\"></path></g><g data-mml-node=\"mtext\" transform=\"translate(1521,0)\"><path data-c=\"A0\" d=\"\"></path><path data-c=\"68\" d=\"M41 46H55Q94 46 102 60V68Q102 77 102 91T102 124T102 167T103 217T103 272T103 329Q103 366 103 407T103 482T102 542T102 586T102 603Q99 622 88 628T43 637H25V660Q25 683 27 683L37 684Q47 685 66 686T103 688Q120 689 140 690T170 693T181 694H184V367Q244 442 328 442Q451 442 463 329Q464 322 464 190V104Q464 66 466 59T477 49Q498 46 526 46H542V0H534L510 1Q487 2 460 2T422 3Q319 3 310 0H302V46H318Q379 46 379 62Q380 64 380 200Q379 335 378 343Q372 371 358 385T334 402T308 404Q263 404 229 370Q202 343 195 315T187 232V168V108Q187 78 188 68T191 55T200 49Q221 46 249 46H265V0H257L234 1Q210 2 183 2T145 3Q42 3 33 0H25V46H41Z\" transform=\"translate(250,0)\"></path><path data-c=\"65\" d=\"M28 218Q28 273 48 318T98 391T163 433T229 448Q282 448 320 430T378 380T406 316T415 245Q415 238 408 231H126V216Q126 68 226 36Q246 30 270 30Q312 30 342 62Q359 79 369 104L379 128Q382 131 395 131H398Q415 131 415 121Q415 117 412 108Q393 53 349 21T250 -11Q155 -11 92 58T28 218ZM333 275Q322 403 238 411H236Q228 411 220 410T195 402T166 381T143 340T127 274V267H333V275Z\" transform=\"translate(806,0)\"></path><path data-c=\"61\" d=\"M137 305T115 305T78 320T63 359Q63 394 97 421T218 448Q291 448 336 416T396 340Q401 326 401 309T402 194V124Q402 76 407 58T428 40Q443 40 448 56T453 109V145H493V106Q492 66 490 59Q481 29 455 12T400 -6T353 12T329 54V58L327 55Q325 52 322 49T314 40T302 29T287 17T269 6T247 -2T221 -8T190 -11Q130 -11 82 20T34 107Q34 128 41 147T68 188T116 225T194 253T304 268H318V290Q318 324 312 340Q290 411 215 411Q197 411 181 410T156 406T148 403Q170 388 170 359Q170 334 154 320ZM126 106Q126 75 150 51T209 26Q247 26 276 49T315 109Q317 116 318 175Q318 233 317 233Q309 233 296 232T251 223T193 203T147 166T126 106Z\" transform=\"translate(1250,0)\"></path><path data-c=\"64\" d=\"M376 495Q376 511 376 535T377 568Q377 613 367 624T316 637H298V660Q298 683 300 683L310 684Q320 685 339 686T376 688Q393 689 413 690T443 693T454 694H457V390Q457 84 458 81Q461 61 472 55T517 46H535V0Q533 0 459 -5T380 -11H373V44L365 37Q307 -11 235 -11Q158 -11 96 50T34 215Q34 315 97 378T244 442Q319 442 376 393V495ZM373 342Q328 405 260 405Q211 405 173 369Q146 341 139 305T131 211Q131 155 138 120T173 59Q203 26 251 26Q322 26 373 103V342Z\" transform=\"translate(1750,0)\"></path><path data-c=\"73\" d=\"M295 316Q295 356 268 385T190 414Q154 414 128 401Q98 382 98 349Q97 344 98 336T114 312T157 287Q175 282 201 278T245 269T277 256Q294 248 310 236T342 195T359 133Q359 71 321 31T198 -10H190Q138 -10 94 26L86 19L77 10Q71 4 65 -1L54 -11H46H42Q39 -11 33 -5V74V132Q33 153 35 157T45 162H54Q66 162 70 158T75 146T82 119T101 77Q136 26 198 26Q295 26 295 104Q295 133 277 151Q257 175 194 187T111 210Q75 227 54 256T33 318Q33 357 50 384T93 424T143 442T187 447H198Q238 447 268 432L283 424L292 431Q302 440 314 448H322H326Q329 448 335 442V310L329 304H301Q295 310 295 316Z\" transform=\"translate(2306,0)\"></path><path data-c=\"2C\" d=\"M78 35T78 60T94 103T137 121Q165 121 187 96T210 8Q210 -27 201 -60T180 -117T154 -158T130 -185T117 -194Q113 -194 104 -185T95 -172Q95 -168 106 -156T131 -126T157 -76T173 -3V9L172 8Q170 7 167 6T161 3T152 1T140 0Q113 0 96 17Z\" transform=\"translate(2700,0)\"></path><path data-c=\"20\" d=\"\" transform=\"translate(2978,0)\"></path><path data-c=\"69\" d=\"M69 609Q69 637 87 653T131 669Q154 667 171 652T188 609Q188 579 171 564T129 549Q104 549 87 564T69 609ZM247 0Q232 3 143 3Q132 3 106 3T56 1L34 0H26V46H42Q70 46 91 49Q100 53 102 60T104 102V205V293Q104 345 102 359T88 378Q74 385 41 385H30V408Q30 431 32 431L42 432Q52 433 70 434T106 436Q123 437 142 438T171 441T182 442H185V62Q190 52 197 50T232 46H255V0H247Z\" transform=\"translate(3228,0)\"></path><path data-c=\"6E\" d=\"M41 46H55Q94 46 102 60V68Q102 77 102 91T102 122T103 161T103 203Q103 234 103 269T102 328V351Q99 370 88 376T43 385H25V408Q25 431 27 431L37 432Q47 433 65 434T102 436Q119 437 138 438T167 441T178 442H181V402Q181 364 182 364T187 369T199 384T218 402T247 421T285 437Q305 442 336 442Q450 438 463 329Q464 322 464 190V104Q464 66 466 59T477 49Q498 46 526 46H542V0H534L510 1Q487 2 460 2T422 3Q319 3 310 0H302V46H318Q379 46 379 62Q380 64 380 200Q379 335 378 343Q372 371 358 385T334 402T308 404Q263 404 229 370Q202 343 195 315T187 232V168V108Q187 78 188 68T191 55T200 49Q221 46 249 46H265V0H257L234 1Q210 2 183 2T145 3Q42 3 33 0H25V46H41Z\" transform=\"translate(3506,0)\"></path><path data-c=\"20\" d=\"\" transform=\"translate(4062,0)\"></path><path data-c=\"70\" d=\"M36 -148H50Q89 -148 97 -134V-126Q97 -119 97 -107T97 -77T98 -38T98 6T98 55T98 106Q98 140 98 177T98 243T98 296T97 335T97 351Q94 370 83 376T38 385H20V408Q20 431 22 431L32 432Q42 433 61 434T98 436Q115 437 135 438T165 441T176 442H179V416L180 390L188 397Q247 441 326 441Q407 441 464 377T522 216Q522 115 457 52T310 -11Q242 -11 190 33L182 40V-45V-101Q182 -128 184 -134T195 -145Q216 -148 244 -148H260V-194H252L228 -193Q205 -192 178 -192T140 -191Q37 -191 28 -194H20V-148H36ZM424 218Q424 292 390 347T305 402Q234 402 182 337V98Q222 26 294 26Q345 26 384 80T424 218Z\" transform=\"translate(4312,0)\"></path><path data-c=\"61\" d=\"M137 305T115 305T78 320T63 359Q63 394 97 421T218 448Q291 448 336 416T396 340Q401 326 401 309T402 194V124Q402 76 407 58T428 40Q443 40 448 56T453 109V145H493V106Q492 66 490 59Q481 29 455 12T400 -6T353 12T329 54V58L327 55Q325 52 322 49T314 40T302 29T287 17T269 6T247 -2T221 -8T190 -11Q130 -11 82 20T34 107Q34 128 41 147T68 188T116 225T194 253T304 268H318V290Q318 324 312 340Q290 411 215 411Q197 411 181 410T156 406T148 403Q170 388 170 359Q170 334 154 320ZM126 106Q126 75 150 51T209 26Q247 26 276 49T315 109Q317 116 318 175Q318 233 317 233Q309 233 296 232T251 223T193 203T147 166T126 106Z\" transform=\"translate(4868,0)\"></path><path data-c=\"72\" d=\"M36 46H50Q89 46 97 60V68Q97 77 97 91T98 122T98 161T98 203Q98 234 98 269T98 328L97 351Q94 370 83 376T38 385H20V408Q20 431 22 431L32 432Q42 433 60 434T96 436Q112 437 131 438T160 441T171 442H174V373Q213 441 271 441H277Q322 441 343 419T364 373Q364 352 351 337T313 322Q288 322 276 338T263 372Q263 381 265 388T270 400T273 405Q271 407 250 401Q234 393 226 386Q179 341 179 207V154Q179 141 179 127T179 101T180 81T180 66V61Q181 59 183 57T188 54T193 51T200 49T207 48T216 47T225 47T235 46T245 46H276V0H267Q249 3 140 3Q37 3 28 0H20V46H36Z\" transform=\"translate(5368,0)\"></path><path data-c=\"61\" d=\"M137 305T115 305T78 320T63 359Q63 394 97 421T218 448Q291 448 336 416T396 340Q401 326 401 309T402 194V124Q402 76 407 58T428 40Q443 40 448 56T453 109V145H493V106Q492 66 490 59Q481 29 455 12T400 -6T353 12T329 54V58L327 55Q325 52 322 49T314 40T302 29T287 17T269 6T247 -2T221 -8T190 -11Q130 -11 82 20T34 107Q34 128 41 147T68 188T116 225T194 253T304 268H318V290Q318 324 312 340Q290 411 215 411Q197 411 181 410T156 406T148 403Q170 388 170 359Q170 334 154 320ZM126 106Q126 75 150 51T209 26Q247 26 276 49T315 109Q317 116 318 175Q318 233 317 233Q309 233 296 232T251 223T193 203T147 166T126 106Z\" transform=\"translate(5760,0)\"></path><path data-c=\"6C\" d=\"M42 46H56Q95 46 103 60V68Q103 77 103 91T103 124T104 167T104 217T104 272T104 329Q104 366 104 407T104 482T104 542T103 586T103 603Q100 622 89 628T44 637H26V660Q26 683 28 683L38 684Q48 685 67 686T104 688Q121 689 141 690T171 693T182 694H185V379Q185 62 186 60Q190 52 198 49Q219 46 247 46H263V0H255L232 1Q209 2 183 2T145 3T107 3T57 1L34 0H26V46H42Z\" transform=\"translate(6260,0)\"></path><path data-c=\"6C\" d=\"M42 46H56Q95 46 103 60V68Q103 77 103 91T103 124T104 167T104 217T104 272T104 329Q104 366 104 407T104 482T104 542T103 586T103 603Q100 622 89 628T44 637H26V660Q26 683 28 683L38 684Q48 685 67 686T104 688Q121 689 141 690T171 693T182 694H185V379Q185 62 186 60Q190 52 198 49Q219 46 247 46H263V0H255L232 1Q209 2 183 2T145 3T107 3T57 1L34 0H26V46H42Z\" transform=\"translate(6538,0)\"></path><path data-c=\"65\" d=\"M28 218Q28 273 48 318T98 391T163 433T229 448Q282 448 320 430T378 380T406 316T415 245Q415 238 408 231H126V216Q126 68 226 36Q246 30 270 30Q312 30 342 62Q359 79 369 104L379 128Q382 131 395 131H398Q415 131 415 121Q415 117 412 108Q393 53 349 21T250 -11Q155 -11 92 58T28 218ZM333 275Q322 403 238 411H236Q228 411 220 410T195 402T166 381T143 340T127 274V267H333V275Z\" transform=\"translate(6816,0)\"></path><path data-c=\"6C\" d=\"M42 46H56Q95 46 103 60V68Q103 77 103 91T103 124T104 167T104 217T104 272T104 329Q104 366 104 407T104 482T104 542T103 586T103 603Q100 622 89 628T44 637H26V660Q26 683 28 683L38 684Q48 685 67 686T104 688Q121 689 141 690T171 693T182 694H185V379Q185 62 186 60Q190 52 198 49Q219 46 247 46H263V0H255L232 1Q209 2 183 2T145 3T107 3T57 1L34 0H26V46H42Z\" transform=\"translate(7260,0)\"></path></g></g></g></svg>", "shQ": "<svg style=\"vertical-align: -0.025ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"5.996ex\" height=\"1.57ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -683 2650.4 694\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D45B\" d=\"M21 287Q22 293 24 303T36 341T56 388T89 425T135 442Q171 442 195 424T225 390T231 369Q231 367 232 367L243 378Q304 442 382 442Q436 442 469 415T503 336T465 179T427 52Q427 26 444 26Q450 26 453 27Q482 32 505 65T540 145Q542 153 560 153Q580 153 580 145Q580 144 576 130Q568 101 554 73T508 17T439 -10Q392 -10 371 17T350 73Q350 92 386 193T423 345Q423 404 379 404H374Q288 404 229 303L222 291L189 157Q156 26 151 16Q138 -11 108 -11Q95 -11 87 -5T76 7T74 17Q74 30 112 180T152 343Q153 348 153 366Q153 405 129 405Q91 405 66 305Q60 285 60 284Q58 278 41 278H27Q21 284 21 287Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(822.2,0)\"><path data-c=\"D7\" d=\"M630 29Q630 9 609 9Q604 9 587 25T493 118L389 222L284 117Q178 13 175 11Q171 9 168 9Q160 9 154 15T147 29Q147 36 161 51T255 146L359 250L255 354Q174 435 161 449T147 471Q147 480 153 485T168 490Q173 490 175 489Q178 487 284 383L389 278L493 382Q570 459 587 475T609 491Q630 491 630 471Q630 464 620 453T522 355L418 250L522 145Q606 61 618 48T630 29Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(1822.4,0)\"><path data-c=\"1D437\" d=\"M287 628Q287 635 230 637Q207 637 200 638T193 647Q193 655 197 667T204 682Q206 683 403 683Q570 682 590 682T630 676Q702 659 752 597T803 431Q803 275 696 151T444 3L430 1L236 0H125H72Q48 0 41 2T33 11Q33 13 36 25Q40 41 44 43T67 46Q94 46 127 49Q141 52 146 61Q149 65 218 339T287 628ZM703 469Q703 507 692 537T666 584T629 613T590 629T555 636Q553 636 541 636T512 636T479 637H436Q392 637 386 627Q384 623 313 339T242 52Q242 48 253 48T330 47Q335 47 349 47T373 46Q499 46 581 128Q617 164 640 212T683 339T703 469Z\"></path></g></g></g></svg>", "shK": "<svg style=\"vertical-align: -0.05ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"8.033ex\" height=\"1.595ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -683 3550.4 705\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mn\"><path data-c=\"32\" d=\"M109 429Q82 429 66 447T50 491Q50 562 103 614T235 666Q326 666 387 610T449 465Q449 422 429 383T381 315T301 241Q265 210 201 149L142 93L218 92Q375 92 385 97Q392 99 409 186V189H449V186Q448 183 436 95T421 3V0H50V19V31Q50 38 56 46T86 81Q115 113 136 137Q145 147 170 174T204 211T233 244T261 278T284 308T305 340T320 369T333 401T340 431T343 464Q343 527 309 573T212 619Q179 619 154 602T119 569T109 550Q109 549 114 549Q132 549 151 535T170 489Q170 464 154 447T109 429Z\"></path><path data-c=\"35\" d=\"M164 157Q164 133 148 117T109 101H102Q148 22 224 22Q294 22 326 82Q345 115 345 210Q345 313 318 349Q292 382 260 382H254Q176 382 136 314Q132 307 129 306T114 304Q97 304 95 310Q93 314 93 485V614Q93 664 98 664Q100 666 102 666Q103 666 123 658T178 642T253 634Q324 634 389 662Q397 666 402 666Q410 666 410 648V635Q328 538 205 538Q174 538 149 544L139 546V374Q158 388 169 396T205 412T256 420Q337 420 393 355T449 201Q449 109 385 44T229 -22Q148 -22 99 32T50 154Q50 178 61 192T84 210T107 214Q132 214 148 197T164 157Z\" transform=\"translate(500,0)\"></path><path data-c=\"36\" d=\"M42 313Q42 476 123 571T303 666Q372 666 402 630T432 550Q432 525 418 510T379 495Q356 495 341 509T326 548Q326 592 373 601Q351 623 311 626Q240 626 194 566Q147 500 147 364L148 360Q153 366 156 373Q197 433 263 433H267Q313 433 348 414Q372 400 396 374T435 317Q456 268 456 210V192Q456 169 451 149Q440 90 387 34T253 -22Q225 -22 199 -14T143 16T92 75T56 172T42 313ZM257 397Q227 397 205 380T171 335T154 278T148 216Q148 133 160 97T198 39Q222 21 251 21Q302 21 329 59Q342 77 347 104T352 209Q352 289 347 316T329 361Q302 397 257 397Z\" transform=\"translate(1000,0)\"></path></g><g data-mml-node=\"mo\" transform=\"translate(1722.2,0)\"><path data-c=\"D7\" d=\"M630 29Q630 9 609 9Q604 9 587 25T493 118L389 222L284 117Q178 13 175 11Q171 9 168 9Q160 9 154 15T147 29Q147 36 161 51T255 146L359 250L255 354Q174 435 161 449T147 471Q147 480 153 485T168 490Q173 490 175 489Q178 487 284 383L389 278L493 382Q570 459 587 475T609 491Q630 491 630 471Q630 464 620 453T522 355L418 250L522 145Q606 61 618 48T630 29Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(2722.4,0)\"><path data-c=\"1D437\" d=\"M287 628Q287 635 230 637Q207 637 200 638T193 647Q193 655 197 667T204 682Q206 683 403 683Q570 682 590 682T630 676Q702 659 752 597T803 431Q803 275 696 151T444 3L430 1L236 0H125H72Q48 0 41 2T33 11Q33 13 36 25Q40 41 44 43T67 46Q94 46 127 49Q141 52 146 61Q149 65 218 339T287 628ZM703 469Q703 507 692 537T666 584T629 613T590 629T555 636Q553 636 541 636T512 636T479 637H436Q392 637 386 627Q384 623 313 339T242 52Q242 48 253 48T330 47Q335 47 349 47T373 46Q499 46 581 128Q617 164 640 212T683 339T703 469Z\"></path></g></g></g></svg>", "shA": "<svg style=\"vertical-align: -0.05ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"7.517ex\" height=\"1.557ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -666 3322.4 688\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D45B\" d=\"M21 287Q22 293 24 303T36 341T56 388T89 425T135 442Q171 442 195 424T225 390T231 369Q231 367 232 367L243 378Q304 442 382 442Q436 442 469 415T503 336T465 179T427 52Q427 26 444 26Q450 26 453 27Q482 32 505 65T540 145Q542 153 560 153Q580 153 580 145Q580 144 576 130Q568 101 554 73T508 17T439 -10Q392 -10 371 17T350 73Q350 92 386 193T423 345Q423 404 379 404H374Q288 404 229 303L222 291L189 157Q156 26 151 16Q138 -11 108 -11Q95 -11 87 -5T76 7T74 17Q74 30 112 180T152 343Q153 348 153 366Q153 405 129 405Q91 405 66 305Q60 285 60 284Q58 278 41 278H27Q21 284 21 287Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(822.2,0)\"><path data-c=\"D7\" d=\"M630 29Q630 9 609 9Q604 9 587 25T493 118L389 222L284 117Q178 13 175 11Q171 9 168 9Q160 9 154 15T147 29Q147 36 161 51T255 146L359 250L255 354Q174 435 161 449T147 471Q147 480 153 485T168 490Q173 490 175 489Q178 487 284 383L389 278L493 382Q570 459 587 475T609 491Q630 491 630 471Q630 464 620 453T522 355L418 250L522 145Q606 61 618 48T630 29Z\"></path></g><g data-mml-node=\"mn\" transform=\"translate(1822.4,0)\"><path data-c=\"32\" d=\"M109 429Q82 429 66 447T50 491Q50 562 103 614T235 666Q326 666 387 610T449 465Q449 422 429 383T381 315T301 241Q265 210 201 149L142 93L218 92Q375 92 385 97Q392 99 409 186V189H449V186Q448 183 436 95T421 3V0H50V19V31Q50 38 56 46T86 81Q115 113 136 137Q145 147 170 174T204 211T233 244T261 278T284 308T305 340T320 369T333 401T340 431T343 464Q343 527 309 573T212 619Q179 619 154 602T119 569T109 550Q109 549 114 549Q132 549 151 535T170 489Q170 464 154 447T109 429Z\"></path><path data-c=\"35\" d=\"M164 157Q164 133 148 117T109 101H102Q148 22 224 22Q294 22 326 82Q345 115 345 210Q345 313 318 349Q292 382 260 382H254Q176 382 136 314Q132 307 129 306T114 304Q97 304 95 310Q93 314 93 485V614Q93 664 98 664Q100 666 102 666Q103 666 123 658T178 642T253 634Q324 634 389 662Q397 666 402 666Q410 666 410 648V635Q328 538 205 538Q174 538 149 544L139 546V374Q158 388 169 396T205 412T256 420Q337 420 393 355T449 201Q449 109 385 44T229 -22Q148 -22 99 32T50 154Q50 178 61 192T84 210T107 214Q132 214 148 197T164 157Z\" transform=\"translate(500,0)\"></path><path data-c=\"36\" d=\"M42 313Q42 476 123 571T303 666Q372 666 402 630T432 550Q432 525 418 510T379 495Q356 495 341 509T326 548Q326 592 373 601Q351 623 311 626Q240 626 194 566Q147 500 147 364L148 360Q153 366 156 373Q197 433 263 433H267Q313 433 348 414Q372 400 396 374T435 317Q456 268 456 210V192Q456 169 451 149Q440 90 387 34T253 -22Q225 -22 199 -14T143 16T92 75T56 172T42 313ZM257 397Q227 397 205 380T171 335T154 278T148 216Q148 133 160 97T198 39Q222 21 251 21Q302 21 329 59Q342 77 347 104T352 209Q352 289 347 316T329 361Q302 397 257 397Z\" transform=\"translate(1000,0)\"></path></g></g></g></svg>", "shO": "<svg style=\"vertical-align: -0.025ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"5.996ex\" height=\"1.57ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -683 2650.4 694\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D45B\" d=\"M21 287Q22 293 24 303T36 341T56 388T89 425T135 442Q171 442 195 424T225 390T231 369Q231 367 232 367L243 378Q304 442 382 442Q436 442 469 415T503 336T465 179T427 52Q427 26 444 26Q450 26 453 27Q482 32 505 65T540 145Q542 153 560 153Q580 153 580 145Q580 144 576 130Q568 101 554 73T508 17T439 -10Q392 -10 371 17T350 73Q350 92 386 193T423 345Q423 404 379 404H374Q288 404 229 303L222 291L189 157Q156 26 151 16Q138 -11 108 -11Q95 -11 87 -5T76 7T74 17Q74 30 112 180T152 343Q153 348 153 366Q153 405 129 405Q91 405 66 305Q60 285 60 284Q58 278 41 278H27Q21 284 21 287Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(822.2,0)\"><path data-c=\"D7\" d=\"M630 29Q630 9 609 9Q604 9 587 25T493 118L389 222L284 117Q178 13 175 11Q171 9 168 9Q160 9 154 15T147 29Q147 36 161 51T255 146L359 250L255 354Q174 435 161 449T147 471Q147 480 153 485T168 490Q173 490 175 489Q178 487 284 383L389 278L493 382Q570 459 587 475T609 491Q630 491 630 471Q630 464 620 453T522 355L418 250L522 145Q606 61 618 48T630 29Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(1822.4,0)\"><path data-c=\"1D437\" d=\"M287 628Q287 635 230 637Q207 637 200 638T193 647Q193 655 197 667T204 682Q206 683 403 683Q570 682 590 682T630 676Q702 659 752 597T803 431Q803 275 696 151T444 3L430 1L236 0H125H72Q48 0 41 2T33 11Q33 13 36 25Q40 41 44 43T67 46Q94 46 127 49Q141 52 146 61Q149 65 218 339T287 628ZM703 469Q703 507 692 537T666 584T629 613T590 629T555 636Q553 636 541 636T512 636T479 637H436Q392 637 386 627Q384 623 313 339T242 52Q242 48 253 48T330 47Q335 47 349 47T373 46Q499 46 581 128Q617 164 640 212T683 339T703 469Z\"></path></g></g></g></svg>", "shO2": "<svg style=\"vertical-align: -0.025ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"5.996ex\" height=\"1.57ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -683 2650.4 694\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D45B\" d=\"M21 287Q22 293 24 303T36 341T56 388T89 425T135 442Q171 442 195 424T225 390T231 369Q231 367 232 367L243 378Q304 442 382 442Q436 442 469 415T503 336T465 179T427 52Q427 26 444 26Q450 26 453 27Q482 32 505 65T540 145Q542 153 560 153Q580 153 580 145Q580 144 576 130Q568 101 554 73T508 17T439 -10Q392 -10 371 17T350 73Q350 92 386 193T423 345Q423 404 379 404H374Q288 404 229 303L222 291L189 157Q156 26 151 16Q138 -11 108 -11Q95 -11 87 -5T76 7T74 17Q74 30 112 180T152 343Q153 348 153 366Q153 405 129 405Q91 405 66 305Q60 285 60 284Q58 278 41 278H27Q21 284 21 287Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(822.2,0)\"><path data-c=\"D7\" d=\"M630 29Q630 9 609 9Q604 9 587 25T493 118L389 222L284 117Q178 13 175 11Q171 9 168 9Q160 9 154 15T147 29Q147 36 161 51T255 146L359 250L255 354Q174 435 161 449T147 471Q147 480 153 485T168 490Q173 490 175 489Q178 487 284 383L389 278L493 382Q570 459 587 475T609 491Q630 491 630 471Q630 464 620 453T522 355L418 250L522 145Q606 61 618 48T630 29Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(1822.4,0)\"><path data-c=\"1D437\" d=\"M287 628Q287 635 230 637Q207 637 200 638T193 647Q193 655 197 667T204 682Q206 683 403 683Q570 682 590 682T630 676Q702 659 752 597T803 431Q803 275 696 151T444 3L430 1L236 0H125H72Q48 0 41 2T33 11Q33 13 36 25Q40 41 44 43T67 46Q94 46 127 49Q141 52 146 61Q149 65 218 339T287 628ZM703 469Q703 507 692 537T666 584T629 613T590 629T555 636Q553 636 541 636T512 636T479 637H436Q392 637 386 627Q384 623 313 339T242 52Q242 48 253 48T330 47Q335 47 349 47T373 46Q499 46 581 128Q617 164 640 212T683 339T703 469Z\"></path></g></g></g></svg>", "shN": "<svg style=\"vertical-align: -0.566ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"62.12ex\" height=\"2.262ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -750 27457.1 1000\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mtext\"><path data-c=\"73\" d=\"M295 316Q295 356 268 385T190 414Q154 414 128 401Q98 382 98 349Q97 344 98 336T114 312T157 287Q175 282 201 278T245 269T277 256Q294 248 310 236T342 195T359 133Q359 71 321 31T198 -10H190Q138 -10 94 26L86 19L77 10Q71 4 65 -1L54 -11H46H42Q39 -11 33 -5V74V132Q33 153 35 157T45 162H54Q66 162 70 158T75 146T82 119T101 77Q136 26 198 26Q295 26 295 104Q295 133 277 151Q257 175 194 187T111 210Q75 227 54 256T33 318Q33 357 50 384T93 424T143 442T187 447H198Q238 447 268 432L283 424L292 431Q302 440 314 448H322H326Q329 448 335 442V310L329 304H301Q295 310 295 316Z\"></path><path data-c=\"68\" d=\"M41 46H55Q94 46 102 60V68Q102 77 102 91T102 124T102 167T103 217T103 272T103 329Q103 366 103 407T103 482T102 542T102 586T102 603Q99 622 88 628T43 637H25V660Q25 683 27 683L37 684Q47 685 66 686T103 688Q120 689 140 690T170 693T181 694H184V367Q244 442 328 442Q451 442 463 329Q464 322 464 190V104Q464 66 466 59T477 49Q498 46 526 46H542V0H534L510 1Q487 2 460 2T422 3Q319 3 310 0H302V46H318Q379 46 379 62Q380 64 380 200Q379 335 378 343Q372 371 358 385T334 402T308 404Q263 404 229 370Q202 343 195 315T187 232V168V108Q187 78 188 68T191 55T200 49Q221 46 249 46H265V0H257L234 1Q210 2 183 2T145 3Q42 3 33 0H25V46H41Z\" transform=\"translate(394,0)\"></path><path data-c=\"61\" d=\"M137 305T115 305T78 320T63 359Q63 394 97 421T218 448Q291 448 336 416T396 340Q401 326 401 309T402 194V124Q402 76 407 58T428 40Q443 40 448 56T453 109V145H493V106Q492 66 490 59Q481 29 455 12T400 -6T353 12T329 54V58L327 55Q325 52 322 49T314 40T302 29T287 17T269 6T247 -2T221 -8T190 -11Q130 -11 82 20T34 107Q34 128 41 147T68 188T116 225T194 253T304 268H318V290Q318 324 312 340Q290 411 215 411Q197 411 181 410T156 406T148 403Q170 388 170 359Q170 334 154 320ZM126 106Q126 75 150 51T209 26Q247 26 276 49T315 109Q317 116 318 175Q318 233 317 233Q309 233 296 232T251 223T193 203T147 166T126 106Z\" transform=\"translate(950,0)\"></path><path data-c=\"70\" d=\"M36 -148H50Q89 -148 97 -134V-126Q97 -119 97 -107T97 -77T98 -38T98 6T98 55T98 106Q98 140 98 177T98 243T98 296T97 335T97 351Q94 370 83 376T38 385H20V408Q20 431 22 431L32 432Q42 433 61 434T98 436Q115 437 135 438T165 441T176 442H179V416L180 390L188 397Q247 441 326 441Q407 441 464 377T522 216Q522 115 457 52T310 -11Q242 -11 190 33L182 40V-45V-101Q182 -128 184 -134T195 -145Q216 -148 244 -148H260V-194H252L228 -193Q205 -192 178 -192T140 -191Q37 -191 28 -194H20V-148H36ZM424 218Q424 292 390 347T305 402Q234 402 182 337V98Q222 26 294 26Q345 26 384 80T424 218Z\" transform=\"translate(1450,0)\"></path><path data-c=\"65\" d=\"M28 218Q28 273 48 318T98 391T163 433T229 448Q282 448 320 430T378 380T406 316T415 245Q415 238 408 231H126V216Q126 68 226 36Q246 30 270 30Q312 30 342 62Q359 79 369 104L379 128Q382 131 395 131H398Q415 131 415 121Q415 117 412 108Q393 53 349 21T250 -11Q155 -11 92 58T28 218ZM333 275Q322 403 238 411H236Q228 411 220 410T195 402T166 381T143 340T127 274V267H333V275Z\" transform=\"translate(2006,0)\"></path><path data-c=\"73\" d=\"M295 316Q295 356 268 385T190 414Q154 414 128 401Q98 382 98 349Q97 344 98 336T114 312T157 287Q175 282 201 278T245 269T277 256Q294 248 310 236T342 195T359 133Q359 71 321 31T198 -10H190Q138 -10 94 26L86 19L77 10Q71 4 65 -1L54 -11H46H42Q39 -11 33 -5V74V132Q33 153 35 157T45 162H54Q66 162 70 158T75 146T82 119T101 77Q136 26 198 26Q295 26 295 104Q295 133 277 151Q257 175 194 187T111 210Q75 227 54 256T33 318Q33 357 50 384T93 424T143 442T187 447H198Q238 447 268 432L283 424L292 431Q302 440 314 448H322H326Q329 448 335 442V310L329 304H301Q295 310 295 316Z\" transform=\"translate(2450,0)\"></path><path data-c=\"2C\" d=\"M78 35T78 60T94 103T137 121Q165 121 187 96T210 8Q210 -27 201 -60T180 -117T154 -158T130 -185T117 -194Q113 -194 104 -185T95 -172Q95 -168 106 -156T131 -126T157 -76T173 -3V9L172 8Q170 7 167 6T161 3T152 1T140 0Q113 0 96 17Z\" transform=\"translate(2844,0)\"></path><path data-c=\"20\" d=\"\" transform=\"translate(3122,0)\"></path><path data-c=\"77\" d=\"M90 368Q84 378 76 380T40 385H18V431H24L43 430Q62 430 84 429T116 428Q206 428 221 431H229V385H215Q177 383 177 368Q177 367 221 239L265 113L339 328L333 345Q323 374 316 379Q308 384 278 385H258V431H264Q270 428 348 428Q439 428 454 431H461V385H452Q404 385 404 369Q404 366 418 324T449 234T481 143L496 100L537 219Q579 341 579 347Q579 363 564 373T530 385H522V431H529Q541 428 624 428Q692 428 698 431H703V385H697Q696 385 691 385T682 384Q635 377 619 334L559 161Q546 124 528 71Q508 12 503 1T487 -11H479Q460 -11 456 -4Q455 -3 407 133L361 267Q359 263 266 -4Q261 -11 243 -11H238Q225 -11 220 -3L90 368Z\" transform=\"translate(3372,0)\"></path><path data-c=\"69\" d=\"M69 609Q69 637 87 653T131 669Q154 667 171 652T188 609Q188 579 171 564T129 549Q104 549 87 564T69 609ZM247 0Q232 3 143 3Q132 3 106 3T56 1L34 0H26V46H42Q70 46 91 49Q100 53 102 60T104 102V205V293Q104 345 102 359T88 378Q74 385 41 385H30V408Q30 431 32 431L42 432Q52 433 70 434T106 436Q123 437 142 438T171 441T182 442H185V62Q190 52 197 50T232 46H255V0H247Z\" transform=\"translate(4094,0)\"></path><path data-c=\"74\" d=\"M27 422Q80 426 109 478T141 600V615H181V431H316V385H181V241Q182 116 182 100T189 68Q203 29 238 29Q282 29 292 100Q293 108 293 146V181H333V146V134Q333 57 291 17Q264 -10 221 -10Q187 -10 162 2T124 33T105 68T98 100Q97 107 97 248V385H18V422H27Z\" transform=\"translate(4372,0)\"></path><path data-c=\"68\" d=\"M41 46H55Q94 46 102 60V68Q102 77 102 91T102 124T102 167T103 217T103 272T103 329Q103 366 103 407T103 482T102 542T102 586T102 603Q99 622 88 628T43 637H25V660Q25 683 27 683L37 684Q47 685 66 686T103 688Q120 689 140 690T170 693T181 694H184V367Q244 442 328 442Q451 442 463 329Q464 322 464 190V104Q464 66 466 59T477 49Q498 46 526 46H542V0H534L510 1Q487 2 460 2T422 3Q319 3 310 0H302V46H318Q379 46 379 62Q380 64 380 200Q379 335 378 343Q372 371 358 385T334 402T308 404Q263 404 229 370Q202 343 195 315T187 232V168V108Q187 78 188 68T191 55T200 49Q221 46 249 46H265V0H257L234 1Q210 2 183 2T145 3Q42 3 33 0H25V46H41Z\" transform=\"translate(4761,0)\"></path><path data-c=\"A0\" d=\"\" transform=\"translate(5317,0)\"></path></g><g data-mml-node=\"mi\" transform=\"translate(5567,0)\"><path data-c=\"1D45B\" d=\"M21 287Q22 293 24 303T36 341T56 388T89 425T135 442Q171 442 195 424T225 390T231 369Q231 367 232 367L243 378Q304 442 382 442Q436 442 469 415T503 336T465 179T427 52Q427 26 444 26Q450 26 453 27Q482 32 505 65T540 145Q542 153 560 153Q580 153 580 145Q580 144 576 130Q568 101 554 73T508 17T439 -10Q392 -10 371 17T350 73Q350 92 386 193T423 345Q423 404 379 404H374Q288 404 229 303L222 291L189 157Q156 26 151 16Q138 -11 108 -11Q95 -11 87 -5T76 7T74 17Q74 30 112 180T152 343Q153 348 153 366Q153 405 129 405Q91 405 66 305Q60 285 60 284Q58 278 41 278H27Q21 284 21 287Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(6444.8,0)\"><path data-c=\"3D\" d=\"M56 347Q56 360 70 367H707Q722 359 722 347Q722 336 708 328L390 327H72Q56 332 56 347ZM56 153Q56 168 72 173H708Q722 163 722 153Q722 140 707 133H70Q56 140 56 153Z\"></path></g><g data-mml-node=\"mn\" transform=\"translate(7500.6,0)\"><path data-c=\"32\" d=\"M109 429Q82 429 66 447T50 491Q50 562 103 614T235 666Q326 666 387 610T449 465Q449 422 429 383T381 315T301 241Q265 210 201 149L142 93L218 92Q375 92 385 97Q392 99 409 186V189H449V186Q448 183 436 95T421 3V0H50V19V31Q50 38 56 46T86 81Q115 113 136 137Q145 147 170 174T204 211T233 244T261 278T284 308T305 340T320 369T333 401T340 431T343 464Q343 527 309 573T212 619Q179 619 154 602T119 569T109 550Q109 549 114 549Q132 549 151 535T170 489Q170 464 154 447T109 429Z\"></path><path data-c=\"35\" d=\"M164 157Q164 133 148 117T109 101H102Q148 22 224 22Q294 22 326 82Q345 115 345 210Q345 313 318 349Q292 382 260 382H254Q176 382 136 314Q132 307 129 306T114 304Q97 304 95 310Q93 314 93 485V614Q93 664 98 664Q100 666 102 666Q103 666 123 658T178 642T253 634Q324 634 389 662Q397 666 402 666Q410 666 410 648V635Q328 538 205 538Q174 538 149 544L139 546V374Q158 388 169 396T205 412T256 420Q337 420 393 355T449 201Q449 109 385 44T229 -22Q148 -22 99 32T50 154Q50 178 61 192T84 210T107 214Q132 214 148 197T164 157Z\" transform=\"translate(500,0)\"></path><path data-c=\"36\" d=\"M42 313Q42 476 123 571T303 666Q372 666 402 630T432 550Q432 525 418 510T379 495Q356 495 341 509T326 548Q326 592 373 601Q351 623 311 626Q240 626 194 566Q147 500 147 364L148 360Q153 366 156 373Q197 433 263 433H267Q313 433 348 414Q372 400 396 374T435 317Q456 268 456 210V192Q456 169 451 149Q440 90 387 34T253 -22Q225 -22 199 -14T143 16T92 75T56 172T42 313ZM257 397Q227 397 205 380T171 335T154 278T148 216Q148 133 160 97T198 39Q222 21 251 21Q302 21 329 59Q342 77 347 104T352 209Q352 289 347 316T329 361Q302 397 257 397Z\" transform=\"translate(1000,0)\"></path></g><g data-mml-node=\"mtext\" transform=\"translate(9000.6,0)\"><path data-c=\"A0\" d=\"\"></path><path data-c=\"71\" d=\"M33 218Q33 308 95 374T236 441H246Q330 441 381 372L387 364Q388 364 404 403L420 442H457V156Q457 -132 458 -134Q462 -142 470 -145Q491 -148 519 -148H535V-194H527L504 -193Q480 -192 453 -192T415 -191Q312 -191 303 -194H295V-148H311Q339 -148 360 -145Q369 -141 371 -135T373 -106V-41V49Q313 -11 236 -11Q154 -11 94 53T33 218ZM376 300Q346 389 278 401Q275 401 269 401T261 402Q211 400 171 350T131 214Q131 137 165 82T253 27Q296 27 328 54T376 118V300Z\" transform=\"translate(250,0)\"></path><path data-c=\"75\" d=\"M383 58Q327 -10 256 -10H249Q124 -10 105 89Q104 96 103 226Q102 335 102 348T96 369Q86 385 36 385H25V408Q25 431 27 431L38 432Q48 433 67 434T105 436Q122 437 142 438T172 441T184 442H187V261Q188 77 190 64Q193 49 204 40Q224 26 264 26Q290 26 311 35T343 58T363 90T375 120T379 144Q379 145 379 161T380 201T380 248V315Q380 361 370 372T320 385H302V431Q304 431 378 436T457 442H464V264Q464 84 465 81Q468 61 479 55T524 46H542V0Q540 0 467 -5T390 -11H383V58Z\" transform=\"translate(778,0)\"></path><path data-c=\"65\" d=\"M28 218Q28 273 48 318T98 391T163 433T229 448Q282 448 320 430T378 380T406 316T415 245Q415 238 408 231H126V216Q126 68 226 36Q246 30 270 30Q312 30 342 62Q359 79 369 104L379 128Q382 131 395 131H398Q415 131 415 121Q415 117 412 108Q393 53 349 21T250 -11Q155 -11 92 58T28 218ZM333 275Q322 403 238 411H236Q228 411 220 410T195 402T166 381T143 340T127 274V267H333V275Z\" transform=\"translate(1334,0)\"></path><path data-c=\"72\" d=\"M36 46H50Q89 46 97 60V68Q97 77 97 91T98 122T98 161T98 203Q98 234 98 269T98 328L97 351Q94 370 83 376T38 385H20V408Q20 431 22 431L32 432Q42 433 60 434T96 436Q112 437 131 438T160 441T171 442H174V373Q213 441 271 441H277Q322 441 343 419T364 373Q364 352 351 337T313 322Q288 322 276 338T263 372Q263 381 265 388T270 400T273 405Q271 407 250 401Q234 393 226 386Q179 341 179 207V154Q179 141 179 127T179 101T180 81T180 66V61Q181 59 183 57T188 54T193 51T200 49T207 48T216 47T225 47T235 46T245 46H276V0H267Q249 3 140 3Q37 3 28 0H20V46H36Z\" transform=\"translate(1778,0)\"></path><path data-c=\"69\" d=\"M69 609Q69 637 87 653T131 669Q154 667 171 652T188 609Q188 579 171 564T129 549Q104 549 87 564T69 609ZM247 0Q232 3 143 3Q132 3 106 3T56 1L34 0H26V46H42Q70 46 91 49Q100 53 102 60T104 102V205V293Q104 345 102 359T88 378Q74 385 41 385H30V408Q30 431 32 431L42 432Q52 433 70 434T106 436Q123 437 142 438T171 441T182 442H185V62Q190 52 197 50T232 46H255V0H247Z\" transform=\"translate(2170,0)\"></path><path data-c=\"65\" d=\"M28 218Q28 273 48 318T98 391T163 433T229 448Q282 448 320 430T378 380T406 316T415 245Q415 238 408 231H126V216Q126 68 226 36Q246 30 270 30Q312 30 342 62Q359 79 369 104L379 128Q382 131 395 131H398Q415 131 415 121Q415 117 412 108Q393 53 349 21T250 -11Q155 -11 92 58T28 218ZM333 275Q322 403 238 411H236Q228 411 220 410T195 402T166 381T143 340T127 274V267H333V275Z\" transform=\"translate(2448,0)\"></path><path data-c=\"73\" d=\"M295 316Q295 356 268 385T190 414Q154 414 128 401Q98 382 98 349Q97 344 98 336T114 312T157 287Q175 282 201 278T245 269T277 256Q294 248 310 236T342 195T359 133Q359 71 321 31T198 -10H190Q138 -10 94 26L86 19L77 10Q71 4 65 -1L54 -11H46H42Q39 -11 33 -5V74V132Q33 153 35 157T45 162H54Q66 162 70 158T75 146T82 119T101 77Q136 26 198 26Q295 26 295 104Q295 133 277 151Q257 175 194 187T111 210Q75 227 54 256T33 318Q33 357 50 384T93 424T143 442T187 447H198Q238 447 268 432L283 424L292 431Q302 440 314 448H322H326Q329 448 335 442V310L329 304H301Q295 310 295 316Z\" transform=\"translate(2892,0)\"></path><path data-c=\"20\" d=\"\" transform=\"translate(3286,0)\"></path><path data-c=\"28\" d=\"M94 250Q94 319 104 381T127 488T164 576T202 643T244 695T277 729T302 750H315H319Q333 750 333 741Q333 738 316 720T275 667T226 581T184 443T167 250T184 58T225 -81T274 -167T316 -220T333 -241Q333 -250 318 -250H315H302L274 -226Q180 -141 137 -14T94 250Z\" transform=\"translate(3536,0)\"></path><path data-c=\"67\" d=\"M329 409Q373 453 429 453Q459 453 472 434T485 396Q485 382 476 371T449 360Q416 360 412 390Q410 404 415 411Q415 412 416 414V415Q388 412 363 393Q355 388 355 386Q355 385 359 381T368 369T379 351T388 325T392 292Q392 230 343 187T222 143Q172 143 123 171Q112 153 112 133Q112 98 138 81Q147 75 155 75T227 73Q311 72 335 67Q396 58 431 26Q470 -13 470 -72Q470 -139 392 -175Q332 -206 250 -206Q167 -206 107 -175Q29 -140 29 -75Q29 -39 50 -15T92 18L103 24Q67 55 67 108Q67 155 96 193Q52 237 52 292Q52 355 102 398T223 442Q274 442 318 416L329 409ZM299 343Q294 371 273 387T221 404Q192 404 171 388T145 343Q142 326 142 292Q142 248 149 227T179 192Q196 182 222 182Q244 182 260 189T283 207T294 227T299 242Q302 258 302 292T299 343ZM403 -75Q403 -50 389 -34T348 -11T299 -2T245 0H218Q151 0 138 -6Q118 -15 107 -34T95 -74Q95 -84 101 -97T122 -127T170 -155T250 -167Q319 -167 361 -139T403 -75Z\" transform=\"translate(3925,0)\"></path><path data-c=\"65\" d=\"M28 218Q28 273 48 318T98 391T163 433T229 448Q282 448 320 430T378 380T406 316T415 245Q415 238 408 231H126V216Q126 68 226 36Q246 30 270 30Q312 30 342 62Q359 79 369 104L379 128Q382 131 395 131H398Q415 131 415 121Q415 117 412 108Q393 53 349 21T250 -11Q155 -11 92 58T28 218ZM333 275Q322 403 238 411H236Q228 411 220 410T195 402T166 381T143 340T127 274V267H333V275Z\" transform=\"translate(4425,0)\"></path><path data-c=\"6E\" d=\"M41 46H55Q94 46 102 60V68Q102 77 102 91T102 122T103 161T103 203Q103 234 103 269T102 328V351Q99 370 88 376T43 385H25V408Q25 431 27 431L37 432Q47 433 65 434T102 436Q119 437 138 438T167 441T178 442H181V402Q181 364 182 364T187 369T199 384T218 402T247 421T285 437Q305 442 336 442Q450 438 463 329Q464 322 464 190V104Q464 66 466 59T477 49Q498 46 526 46H542V0H534L510 1Q487 2 460 2T422 3Q319 3 310 0H302V46H318Q379 46 379 62Q380 64 380 200Q379 335 378 343Q372 371 358 385T334 402T308 404Q263 404 229 370Q202 343 195 315T187 232V168V108Q187 78 188 68T191 55T200 49Q221 46 249 46H265V0H257L234 1Q210 2 183 2T145 3Q42 3 33 0H25V46H41Z\" transform=\"translate(4869,0)\"></path><path data-c=\"65\" d=\"M28 218Q28 273 48 318T98 391T163 433T229 448Q282 448 320 430T378 380T406 316T415 245Q415 238 408 231H126V216Q126 68 226 36Q246 30 270 30Q312 30 342 62Q359 79 369 104L379 128Q382 131 395 131H398Q415 131 415 121Q415 117 412 108Q393 53 349 21T250 -11Q155 -11 92 58T28 218ZM333 275Q322 403 238 411H236Q228 411 220 410T195 402T166 381T143 340T127 274V267H333V275Z\" transform=\"translate(5425,0)\"></path><path data-c=\"72\" d=\"M36 46H50Q89 46 97 60V68Q97 77 97 91T98 122T98 161T98 203Q98 234 98 269T98 328L97 351Q94 370 83 376T38 385H20V408Q20 431 22 431L32 432Q42 433 60 434T96 436Q112 437 131 438T160 441T171 442H174V373Q213 441 271 441H277Q322 441 343 419T364 373Q364 352 351 337T313 322Q288 322 276 338T263 372Q263 381 265 388T270 400T273 405Q271 407 250 401Q234 393 226 386Q179 341 179 207V154Q179 141 179 127T179 101T180 81T180 66V61Q181 59 183 57T188 54T193 51T200 49T207 48T216 47T225 47T235 46T245 46H276V0H267Q249 3 140 3Q37 3 28 0H20V46H36Z\" transform=\"translate(5869,0)\"></path><path data-c=\"61\" d=\"M137 305T115 305T78 320T63 359Q63 394 97 421T218 448Q291 448 336 416T396 340Q401 326 401 309T402 194V124Q402 76 407 58T428 40Q443 40 448 56T453 109V145H493V106Q492 66 490 59Q481 29 455 12T400 -6T353 12T329 54V58L327 55Q325 52 322 49T314 40T302 29T287 17T269 6T247 -2T221 -8T190 -11Q130 -11 82 20T34 107Q34 128 41 147T68 188T116 225T194 253T304 268H318V290Q318 324 312 340Q290 411 215 411Q197 411 181 410T156 406T148 403Q170 388 170 359Q170 334 154 320ZM126 106Q126 75 150 51T209 26Q247 26 276 49T315 109Q317 116 318 175Q318 233 317 233Q309 233 296 232T251 223T193 203T147 166T126 106Z\" transform=\"translate(6261,0)\"></path><path data-c=\"74\" d=\"M27 422Q80 426 109 478T141 600V615H181V431H316V385H181V241Q182 116 182 100T189 68Q203 29 238 29Q282 29 292 100Q293 108 293 146V181H333V146V134Q333 57 291 17Q264 -10 221 -10Q187 -10 162 2T124 33T105 68T98 100Q97 107 97 248V385H18V422H27Z\" transform=\"translate(6761,0)\"></path><path data-c=\"69\" d=\"M69 609Q69 637 87 653T131 669Q154 667 171 652T188 609Q188 579 171 564T129 549Q104 549 87 564T69 609ZM247 0Q232 3 143 3Q132 3 106 3T56 1L34 0H26V46H42Q70 46 91 49Q100 53 102 60T104 102V205V293Q104 345 102 359T88 378Q74 385 41 385H30V408Q30 431 32 431L42 432Q52 433 70 434T106 436Q123 437 142 438T171 441T182 442H185V62Q190 52 197 50T232 46H255V0H247Z\" transform=\"translate(7150,0)\"></path><path data-c=\"76\" d=\"M338 431Q344 429 422 429Q479 429 503 431H508V385H497Q439 381 423 345Q421 341 356 172T288 -2Q283 -11 263 -11Q244 -11 239 -2Q99 359 98 364Q93 378 82 381T43 385H19V431H25L33 430Q41 430 53 430T79 430T104 429T122 428Q217 428 232 431H240V385H226Q187 384 184 370Q184 366 235 234L286 102L377 341V349Q377 363 367 372T349 383T335 385H331V431H338Z\" transform=\"translate(7428,0)\"></path><path data-c=\"65\" d=\"M28 218Q28 273 48 318T98 391T163 433T229 448Q282 448 320 430T378 380T406 316T415 245Q415 238 408 231H126V216Q126 68 226 36Q246 30 270 30Q312 30 342 62Q359 79 369 104L379 128Q382 131 395 131H398Q415 131 415 121Q415 117 412 108Q393 53 349 21T250 -11Q155 -11 92 58T28 218ZM333 275Q322 403 238 411H236Q228 411 220 410T195 402T166 381T143 340T127 274V267H333V275Z\" transform=\"translate(7956,0)\"></path><path data-c=\"29\" d=\"M60 749L64 750Q69 750 74 750H86L114 726Q208 641 251 514T294 250Q294 182 284 119T261 12T224 -76T186 -143T145 -194T113 -227T90 -246Q87 -249 86 -250H74Q66 -250 63 -250T58 -247T55 -238Q56 -237 66 -225Q221 -64 221 250T66 725Q56 737 55 738Q55 746 60 749Z\" transform=\"translate(8400,0)\"></path><path data-c=\"20\" d=\"\" transform=\"translate(8789,0)\"></path><path data-c=\"6F\" d=\"M28 214Q28 309 93 378T250 448Q340 448 405 380T471 215Q471 120 407 55T250 -10Q153 -10 91 57T28 214ZM250 30Q372 30 372 193V225V250Q372 272 371 288T364 326T348 362T317 390T268 410Q263 411 252 411Q222 411 195 399Q152 377 139 338T126 246V226Q126 130 145 91Q177 30 250 30Z\" transform=\"translate(9039,0)\"></path><path data-c=\"72\" d=\"M36 46H50Q89 46 97 60V68Q97 77 97 91T98 122T98 161T98 203Q98 234 98 269T98 328L97 351Q94 370 83 376T38 385H20V408Q20 431 22 431L32 432Q42 433 60 434T96 436Q112 437 131 438T160 441T171 442H174V373Q213 441 271 441H277Q322 441 343 419T364 373Q364 352 351 337T313 322Q288 322 276 338T263 372Q263 381 265 388T270 400T273 405Q271 407 250 401Q234 393 226 386Q179 341 179 207V154Q179 141 179 127T179 101T180 81T180 66V61Q181 59 183 57T188 54T193 51T200 49T207 48T216 47T225 47T235 46T245 46H276V0H267Q249 3 140 3Q37 3 28 0H20V46H36Z\" transform=\"translate(9539,0)\"></path><path data-c=\"A0\" d=\"\" transform=\"translate(9931,0)\"></path></g><g data-mml-node=\"mi\" transform=\"translate(19181.6,0)\"><path data-c=\"1D45B\" d=\"M21 287Q22 293 24 303T36 341T56 388T89 425T135 442Q171 442 195 424T225 390T231 369Q231 367 232 367L243 378Q304 442 382 442Q436 442 469 415T503 336T465 179T427 52Q427 26 444 26Q450 26 453 27Q482 32 505 65T540 145Q542 153 560 153Q580 153 580 145Q580 144 576 130Q568 101 554 73T508 17T439 -10Q392 -10 371 17T350 73Q350 92 386 193T423 345Q423 404 379 404H374Q288 404 229 303L222 291L189 157Q156 26 151 16Q138 -11 108 -11Q95 -11 87 -5T76 7T74 17Q74 30 112 180T152 343Q153 348 153 366Q153 405 129 405Q91 405 66 305Q60 285 60 284Q58 278 41 278H27Q21 284 21 287Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(20059.3,0)\"><path data-c=\"3D\" d=\"M56 347Q56 360 70 367H707Q722 359 722 347Q722 336 708 328L390 327H72Q56 332 56 347ZM56 153Q56 168 72 173H708Q722 163 722 153Q722 140 707 133H70Q56 140 56 153Z\"></path></g><g data-mml-node=\"mn\" transform=\"translate(21115.1,0)\"><path data-c=\"31\" d=\"M213 578L200 573Q186 568 160 563T102 556H83V602H102Q149 604 189 617T245 641T273 663Q275 666 285 666Q294 666 302 660V361L303 61Q310 54 315 52T339 48T401 46H427V0H416Q395 3 257 3Q121 3 100 0H88V46H114Q136 46 152 46T177 47T193 50T201 52T207 57T213 61V578Z\"></path></g><g data-mml-node=\"mtext\" transform=\"translate(21615.1,0)\"><path data-c=\"A0\" d=\"\"></path><path data-c=\"28\" d=\"M94 250Q94 319 104 381T127 488T164 576T202 643T244 695T277 729T302 750H315H319Q333 750 333 741Q333 738 316 720T275 667T226 581T184 443T167 250T184 58T225 -81T274 -167T316 -220T333 -241Q333 -250 318 -250H315H302L274 -226Q180 -141 137 -14T94 250Z\" transform=\"translate(250,0)\"></path><path data-c=\"63\" d=\"M370 305T349 305T313 320T297 358Q297 381 312 396Q317 401 317 402T307 404Q281 408 258 408Q209 408 178 376Q131 329 131 219Q131 137 162 90Q203 29 272 29Q313 29 338 55T374 117Q376 125 379 127T395 129H409Q415 123 415 120Q415 116 411 104T395 71T366 33T318 2T249 -11Q163 -11 99 53T34 214Q34 318 99 383T250 448T370 421T404 357Q404 334 387 320Z\" transform=\"translate(639,0)\"></path><path data-c=\"6F\" d=\"M28 214Q28 309 93 378T250 448Q340 448 405 380T471 215Q471 120 407 55T250 -10Q153 -10 91 57T28 214ZM250 30Q372 30 372 193V225V250Q372 272 371 288T364 326T348 362T317 390T268 410Q263 411 252 411Q222 411 195 399Q152 377 139 338T126 246V226Q126 130 145 91Q177 30 250 30Z\" transform=\"translate(1083,0)\"></path><path data-c=\"6E\" d=\"M41 46H55Q94 46 102 60V68Q102 77 102 91T102 122T103 161T103 203Q103 234 103 269T102 328V351Q99 370 88 376T43 385H25V408Q25 431 27 431L37 432Q47 433 65 434T102 436Q119 437 138 438T167 441T178 442H181V402Q181 364 182 364T187 369T199 384T218 402T247 421T285 437Q305 442 336 442Q450 438 463 329Q464 322 464 190V104Q464 66 466 59T477 49Q498 46 526 46H542V0H534L510 1Q487 2 460 2T422 3Q319 3 310 0H302V46H318Q379 46 379 62Q380 64 380 200Q379 335 378 343Q372 371 358 385T334 402T308 404Q263 404 229 370Q202 343 195 315T187 232V168V108Q187 78 188 68T191 55T200 49Q221 46 249 46H265V0H257L234 1Q210 2 183 2T145 3Q42 3 33 0H25V46H41Z\" transform=\"translate(1583,0)\"></path><path data-c=\"74\" d=\"M27 422Q80 426 109 478T141 600V615H181V431H316V385H181V241Q182 116 182 100T189 68Q203 29 238 29Q282 29 292 100Q293 108 293 146V181H333V146V134Q333 57 291 17Q264 -10 221 -10Q187 -10 162 2T124 33T105 68T98 100Q97 107 97 248V385H18V422H27Z\" transform=\"translate(2139,0)\"></path><path data-c=\"72\" d=\"M36 46H50Q89 46 97 60V68Q97 77 97 91T98 122T98 161T98 203Q98 234 98 269T98 328L97 351Q94 370 83 376T38 385H20V408Q20 431 22 431L32 432Q42 433 60 434T96 436Q112 437 131 438T160 441T171 442H174V373Q213 441 271 441H277Q322 441 343 419T364 373Q364 352 351 337T313 322Q288 322 276 338T263 372Q263 381 265 388T270 400T273 405Q271 407 250 401Q234 393 226 386Q179 341 179 207V154Q179 141 179 127T179 101T180 81T180 66V61Q181 59 183 57T188 54T193 51T200 49T207 48T216 47T225 47T235 46T245 46H276V0H267Q249 3 140 3Q37 3 28 0H20V46H36Z\" transform=\"translate(2528,0)\"></path><path data-c=\"61\" d=\"M137 305T115 305T78 320T63 359Q63 394 97 421T218 448Q291 448 336 416T396 340Q401 326 401 309T402 194V124Q402 76 407 58T428 40Q443 40 448 56T453 109V145H493V106Q492 66 490 59Q481 29 455 12T400 -6T353 12T329 54V58L327 55Q325 52 322 49T314 40T302 29T287 17T269 6T247 -2T221 -8T190 -11Q130 -11 82 20T34 107Q34 128 41 147T68 188T116 225T194 253T304 268H318V290Q318 324 312 340Q290 411 215 411Q197 411 181 410T156 406T148 403Q170 388 170 359Q170 334 154 320ZM126 106Q126 75 150 51T209 26Q247 26 276 49T315 109Q317 116 318 175Q318 233 317 233Q309 233 296 232T251 223T193 203T147 166T126 106Z\" transform=\"translate(2920,0)\"></path><path data-c=\"73\" d=\"M295 316Q295 356 268 385T190 414Q154 414 128 401Q98 382 98 349Q97 344 98 336T114 312T157 287Q175 282 201 278T245 269T277 256Q294 248 310 236T342 195T359 133Q359 71 321 31T198 -10H190Q138 -10 94 26L86 19L77 10Q71 4 65 -1L54 -11H46H42Q39 -11 33 -5V74V132Q33 153 35 157T45 162H54Q66 162 70 158T75 146T82 119T101 77Q136 26 198 26Q295 26 295 104Q295 133 277 151Q257 175 194 187T111 210Q75 227 54 256T33 318Q33 357 50 384T93 424T143 442T187 447H198Q238 447 268 432L283 424L292 431Q302 440 314 448H322H326Q329 448 335 442V310L329 304H301Q295 310 295 316Z\" transform=\"translate(3420,0)\"></path><path data-c=\"74\" d=\"M27 422Q80 426 109 478T141 600V615H181V431H316V385H181V241Q182 116 182 100T189 68Q203 29 238 29Q282 29 292 100Q293 108 293 146V181H333V146V134Q333 57 291 17Q264 -10 221 -10Q187 -10 162 2T124 33T105 68T98 100Q97 107 97 248V385H18V422H27Z\" transform=\"translate(3814,0)\"></path><path data-c=\"69\" d=\"M69 609Q69 637 87 653T131 669Q154 667 171 652T188 609Q188 579 171 564T129 549Q104 549 87 564T69 609ZM247 0Q232 3 143 3Q132 3 106 3T56 1L34 0H26V46H42Q70 46 91 49Q100 53 102 60T104 102V205V293Q104 345 102 359T88 378Q74 385 41 385H30V408Q30 431 32 431L42 432Q52 433 70 434T106 436Q123 437 142 438T171 441T182 442H185V62Q190 52 197 50T232 46H255V0H247Z\" transform=\"translate(4203,0)\"></path><path data-c=\"76\" d=\"M338 431Q344 429 422 429Q479 429 503 431H508V385H497Q439 381 423 345Q421 341 356 172T288 -2Q283 -11 263 -11Q244 -11 239 -2Q99 359 98 364Q93 378 82 381T43 385H19V431H25L33 430Q41 430 53 430T79 430T104 429T122 428Q217 428 232 431H240V385H226Q187 384 184 370Q184 366 235 234L286 102L377 341V349Q377 363 367 372T349 383T335 385H331V431H338Z\" transform=\"translate(4481,0)\"></path><path data-c=\"65\" d=\"M28 218Q28 273 48 318T98 391T163 433T229 448Q282 448 320 430T378 380T406 316T415 245Q415 238 408 231H126V216Q126 68 226 36Q246 30 270 30Q312 30 342 62Q359 79 369 104L379 128Q382 131 395 131H398Q415 131 415 121Q415 117 412 108Q393 53 349 21T250 -11Q155 -11 92 58T28 218ZM333 275Q322 403 238 411H236Q228 411 220 410T195 402T166 381T143 340T127 274V267H333V275Z\" transform=\"translate(5009,0)\"></path><path data-c=\"29\" d=\"M60 749L64 750Q69 750 74 750H86L114 726Q208 641 251 514T294 250Q294 182 284 119T261 12T224 -76T186 -143T145 -194T113 -227T90 -246Q87 -249 86 -250H74Q66 -250 63 -250T58 -247T55 -238Q56 -237 66 -225Q221 -64 221 250T66 725Q56 737 55 738Q55 746 60 749Z\" transform=\"translate(5453,0)\"></path></g></g></g></svg>", "X": "<svg style=\"vertical-align: -0.09ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"11.484ex\" height=\"2.004ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -846 5075.8 886\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D44B\" d=\"M42 0H40Q26 0 26 11Q26 15 29 27Q33 41 36 43T55 46Q141 49 190 98Q200 108 306 224T411 342Q302 620 297 625Q288 636 234 637H206Q200 643 200 645T202 664Q206 677 212 683H226Q260 681 347 681Q380 681 408 681T453 682T473 682Q490 682 490 671Q490 670 488 658Q484 643 481 640T465 637Q434 634 411 620L488 426L541 485Q646 598 646 610Q646 628 622 635Q617 635 609 637Q594 637 594 648Q594 650 596 664Q600 677 606 683H618Q619 683 643 683T697 681T738 680Q828 680 837 683H845Q852 676 852 672Q850 647 840 637H824Q790 636 763 628T722 611T698 593L687 584Q687 585 592 480L505 384Q505 383 536 304T601 142T638 56Q648 47 699 46Q734 46 734 37Q734 35 732 23Q728 7 725 4T711 1Q708 1 678 1T589 2Q528 2 496 2T461 1Q444 1 444 10Q444 11 446 25Q448 35 450 39T455 44T464 46T480 47T506 54Q523 62 523 64Q522 64 476 181L429 299Q241 95 236 84Q232 76 232 72Q232 53 261 47Q262 47 267 47T273 46Q276 46 277 46T280 45T283 42T284 35Q284 26 282 19Q279 6 276 4T261 1Q258 1 243 1T201 2T142 2Q64 2 42 0Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(1129.8,0)\"><path data-c=\"2208\" d=\"M84 250Q84 372 166 450T360 539Q361 539 377 539T419 540T469 540H568Q583 532 583 520Q583 511 570 501L466 500Q355 499 329 494Q280 482 242 458T183 409T147 354T129 306T124 272V270H568Q583 262 583 250T568 230H124V228Q124 207 134 177T167 112T231 48T328 7Q355 1 466 0H570Q583 -10 583 -20Q583 -32 568 -40H471Q464 -40 446 -40T417 -41Q262 -41 172 45Q84 127 84 250Z\"></path></g><g data-mml-node=\"msup\" transform=\"translate(2074.6,0)\"><g data-mml-node=\"TeXAtom\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mi\"><path data-c=\"211D\" d=\"M17 665Q17 672 28 683H221Q415 681 439 677Q461 673 481 667T516 654T544 639T566 623T584 607T597 592T607 578T614 565T618 554L621 548Q626 530 626 497Q626 447 613 419Q578 348 473 326L455 321Q462 310 473 292T517 226T578 141T637 72T686 35Q705 30 705 16Q705 7 693 -1H510Q503 6 404 159L306 310H268V183Q270 67 271 59Q274 42 291 38Q295 37 319 35Q344 35 353 28Q362 17 353 3L346 -1H28Q16 5 16 16Q16 35 55 35Q96 38 101 52Q106 60 106 341T101 632Q95 645 55 648Q17 648 17 665ZM241 35Q238 42 237 45T235 78T233 163T233 337V621L237 635L244 648H133Q136 641 137 638T139 603T141 517T141 341Q141 131 140 89T134 37Q133 36 133 35H241ZM457 496Q457 540 449 570T425 615T400 634T377 643Q374 643 339 648Q300 648 281 635Q271 628 270 610T268 481V346H284Q327 346 375 352Q421 364 439 392T457 496ZM492 537T492 496T488 427T478 389T469 371T464 361Q464 360 465 360Q469 360 497 370Q593 400 593 495Q593 592 477 630L457 637L461 626Q474 611 488 561Q492 537 492 496ZM464 243Q411 317 410 317Q404 317 401 315Q384 315 370 312H346L526 35H619L606 50Q553 109 464 243Z\"></path></g></g><g data-mml-node=\"TeXAtom\" transform=\"translate(755,363) scale(0.707)\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mn\"><path data-c=\"32\" d=\"M109 429Q82 429 66 447T50 491Q50 562 103 614T235 666Q326 666 387 610T449 465Q449 422 429 383T381 315T301 241Q265 210 201 149L142 93L218 92Q375 92 385 97Q392 99 409 186V189H449V186Q448 183 436 95T421 3V0H50V19V31Q50 38 56 46T86 81Q115 113 136 137Q145 147 170 174T204 211T233 244T261 278T284 308T305 340T320 369T333 401T340 431T343 464Q343 527 309 573T212 619Q179 619 154 602T119 569T109 550Q109 549 114 549Q132 549 151 535T170 489Q170 464 154 447T109 429Z\"></path><path data-c=\"35\" d=\"M164 157Q164 133 148 117T109 101H102Q148 22 224 22Q294 22 326 82Q345 115 345 210Q345 313 318 349Q292 382 260 382H254Q176 382 136 314Q132 307 129 306T114 304Q97 304 95 310Q93 314 93 485V614Q93 664 98 664Q100 666 102 666Q103 666 123 658T178 642T253 634Q324 634 389 662Q397 666 402 666Q410 666 410 648V635Q328 538 205 538Q174 538 149 544L139 546V374Q158 388 169 396T205 412T256 420Q337 420 393 355T449 201Q449 109 385 44T229 -22Q148 -22 99 32T50 154Q50 178 61 192T84 210T107 214Q132 214 148 197T164 157Z\" transform=\"translate(500,0)\"></path><path data-c=\"36\" d=\"M42 313Q42 476 123 571T303 666Q372 666 402 630T432 550Q432 525 418 510T379 495Q356 495 341 509T326 548Q326 592 373 601Q351 623 311 626Q240 626 194 566Q147 500 147 364L148 360Q153 366 156 373Q197 433 263 433H267Q313 433 348 414Q372 400 396 374T435 317Q456 268 456 210V192Q456 169 451 149Q440 90 387 34T253 -22Q225 -22 199 -14T143 16T92 75T56 172T42 313ZM257 397Q227 397 205 380T171 335T154 278T148 216Q148 133 160 97T198 39Q222 21 251 21Q302 21 329 59Q342 77 347 104T352 209Q352 289 347 316T329 361Q302 397 257 397Z\" transform=\"translate(1000,0)\"></path></g><g data-mml-node=\"mo\" transform=\"translate(1500,0)\"><path data-c=\"D7\" d=\"M630 29Q630 9 609 9Q604 9 587 25T493 118L389 222L284 117Q178 13 175 11Q171 9 168 9Q160 9 154 15T147 29Q147 36 161 51T255 146L359 250L255 354Q174 435 161 449T147 471Q147 480 153 485T168 490Q173 490 175 489Q178 487 284 383L389 278L493 382Q570 459 587 475T609 491Q630 491 630 471Q630 464 620 453T522 355L418 250L522 145Q606 61 618 48T630 29Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(2278,0)\"><path data-c=\"1D437\" d=\"M287 628Q287 635 230 637Q207 637 200 638T193 647Q193 655 197 667T204 682Q206 683 403 683Q570 682 590 682T630 676Q702 659 752 597T803 431Q803 275 696 151T444 3L430 1L236 0H125H72Q48 0 41 2T33 11Q33 13 36 25Q40 41 44 43T67 46Q94 46 127 49Q141 52 146 61Q149 65 218 339T287 628ZM703 469Q703 507 692 537T666 584T629 613T590 629T555 636Q553 636 541 636T512 636T479 637H436Q392 637 386 627Q384 623 313 339T242 52Q242 48 253 48T330 47Q335 47 349 47T373 46Q499 46 581 128Q617 164 640 212T683 339T703 469Z\"></path></g></g></g></g></g></svg>", "QG": "<svg style=\"vertical-align: -0.439ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"11.346ex\" height=\"2.353ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -846 5014.8 1040\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D444\" d=\"M399 -80Q399 -47 400 -30T402 -11V-7L387 -11Q341 -22 303 -22Q208 -22 138 35T51 201Q50 209 50 244Q50 346 98 438T227 601Q351 704 476 704Q514 704 524 703Q621 689 680 617T740 435Q740 255 592 107Q529 47 461 16L444 8V3Q444 2 449 -24T470 -66T516 -82Q551 -82 583 -60T625 -3Q631 11 638 11Q647 11 649 2Q649 -6 639 -34T611 -100T557 -165T481 -194Q399 -194 399 -87V-80ZM636 468Q636 523 621 564T580 625T530 655T477 665Q429 665 379 640Q277 591 215 464T153 216Q153 110 207 59Q231 38 236 38V46Q236 86 269 120T347 155Q372 155 390 144T417 114T429 82T435 55L448 64Q512 108 557 185T619 334T636 468ZM314 18Q362 18 404 39L403 49Q399 104 366 115Q354 117 347 117Q344 117 341 117T337 118Q317 118 296 98T274 52Q274 18 314 18Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(1068.8,0)\"><path data-c=\"2208\" d=\"M84 250Q84 372 166 450T360 539Q361 539 377 539T419 540T469 540H568Q583 532 583 520Q583 511 570 501L466 500Q355 499 329 494Q280 482 242 458T183 409T147 354T129 306T124 272V270H568Q583 262 583 250T568 230H124V228Q124 207 134 177T167 112T231 48T328 7Q355 1 466 0H570Q583 -10 583 -20Q583 -32 568 -40H471Q464 -40 446 -40T417 -41Q262 -41 172 45Q84 127 84 250Z\"></path></g><g data-mml-node=\"msup\" transform=\"translate(2013.6,0)\"><g data-mml-node=\"TeXAtom\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mi\"><path data-c=\"211D\" d=\"M17 665Q17 672 28 683H221Q415 681 439 677Q461 673 481 667T516 654T544 639T566 623T584 607T597 592T607 578T614 565T618 554L621 548Q626 530 626 497Q626 447 613 419Q578 348 473 326L455 321Q462 310 473 292T517 226T578 141T637 72T686 35Q705 30 705 16Q705 7 693 -1H510Q503 6 404 159L306 310H268V183Q270 67 271 59Q274 42 291 38Q295 37 319 35Q344 35 353 28Q362 17 353 3L346 -1H28Q16 5 16 16Q16 35 55 35Q96 38 101 52Q106 60 106 341T101 632Q95 645 55 648Q17 648 17 665ZM241 35Q238 42 237 45T235 78T233 163T233 337V621L237 635L244 648H133Q136 641 137 638T139 603T141 517T141 341Q141 131 140 89T134 37Q133 36 133 35H241ZM457 496Q457 540 449 570T425 615T400 634T377 643Q374 643 339 648Q300 648 281 635Q271 628 270 610T268 481V346H284Q327 346 375 352Q421 364 439 392T457 496ZM492 537T492 496T488 427T478 389T469 371T464 361Q464 360 465 360Q469 360 497 370Q593 400 593 495Q593 592 477 630L457 637L461 626Q474 611 488 561Q492 537 492 496ZM464 243Q411 317 410 317Q404 317 401 315Q384 315 370 312H346L526 35H619L606 50Q553 109 464 243Z\"></path></g></g><g data-mml-node=\"TeXAtom\" transform=\"translate(755,363) scale(0.707)\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mn\"><path data-c=\"32\" d=\"M109 429Q82 429 66 447T50 491Q50 562 103 614T235 666Q326 666 387 610T449 465Q449 422 429 383T381 315T301 241Q265 210 201 149L142 93L218 92Q375 92 385 97Q392 99 409 186V189H449V186Q448 183 436 95T421 3V0H50V19V31Q50 38 56 46T86 81Q115 113 136 137Q145 147 170 174T204 211T233 244T261 278T284 308T305 340T320 369T333 401T340 431T343 464Q343 527 309 573T212 619Q179 619 154 602T119 569T109 550Q109 549 114 549Q132 549 151 535T170 489Q170 464 154 447T109 429Z\"></path><path data-c=\"35\" d=\"M164 157Q164 133 148 117T109 101H102Q148 22 224 22Q294 22 326 82Q345 115 345 210Q345 313 318 349Q292 382 260 382H254Q176 382 136 314Q132 307 129 306T114 304Q97 304 95 310Q93 314 93 485V614Q93 664 98 664Q100 666 102 666Q103 666 123 658T178 642T253 634Q324 634 389 662Q397 666 402 666Q410 666 410 648V635Q328 538 205 538Q174 538 149 544L139 546V374Q158 388 169 396T205 412T256 420Q337 420 393 355T449 201Q449 109 385 44T229 -22Q148 -22 99 32T50 154Q50 178 61 192T84 210T107 214Q132 214 148 197T164 157Z\" transform=\"translate(500,0)\"></path><path data-c=\"36\" d=\"M42 313Q42 476 123 571T303 666Q372 666 402 630T432 550Q432 525 418 510T379 495Q356 495 341 509T326 548Q326 592 373 601Q351 623 311 626Q240 626 194 566Q147 500 147 364L148 360Q153 366 156 373Q197 433 263 433H267Q313 433 348 414Q372 400 396 374T435 317Q456 268 456 210V192Q456 169 451 149Q440 90 387 34T253 -22Q225 -22 199 -14T143 16T92 75T56 172T42 313ZM257 397Q227 397 205 380T171 335T154 278T148 216Q148 133 160 97T198 39Q222 21 251 21Q302 21 329 59Q342 77 347 104T352 209Q352 289 347 316T329 361Q302 397 257 397Z\" transform=\"translate(1000,0)\"></path></g><g data-mml-node=\"mo\" transform=\"translate(1500,0)\"><path data-c=\"D7\" d=\"M630 29Q630 9 609 9Q604 9 587 25T493 118L389 222L284 117Q178 13 175 11Q171 9 168 9Q160 9 154 15T147 29Q147 36 161 51T255 146L359 250L255 354Q174 435 161 449T147 471Q147 480 153 485T168 490Q173 490 175 489Q178 487 284 383L389 278L493 382Q570 459 587 475T609 491Q630 491 630 471Q630 464 620 453T522 355L418 250L522 145Q606 61 618 48T630 29Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(2278,0)\"><path data-c=\"1D437\" d=\"M287 628Q287 635 230 637Q207 637 200 638T193 647Q193 655 197 667T204 682Q206 683 403 683Q570 682 590 682T630 676Q702 659 752 597T803 431Q803 275 696 151T444 3L430 1L236 0H125H72Q48 0 41 2T33 11Q33 13 36 25Q40 41 44 43T67 46Q94 46 127 49Q141 52 146 61Q149 65 218 339T287 628ZM703 469Q703 507 692 537T666 584T629 613T590 629T555 636Q553 636 541 636T512 636T479 637H436Q392 637 386 627Q384 623 313 339T242 52Q242 48 253 48T330 47Q335 47 349 47T373 46Q499 46 581 128Q617 164 640 212T683 339T703 469Z\"></path></g></g></g></g></g></svg>", "QC": "<svg style=\"vertical-align: -0.439ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"8.997ex\" height=\"2.353ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -846 3976.7 1040\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D45E\" d=\"M33 157Q33 258 109 349T280 441Q340 441 372 389Q373 390 377 395T388 406T404 418Q438 442 450 442Q454 442 457 439T460 434Q460 425 391 149Q320 -135 320 -139Q320 -147 365 -148H390Q396 -156 396 -157T393 -175Q389 -188 383 -194H370Q339 -192 262 -192Q234 -192 211 -192T174 -192T157 -193Q143 -193 143 -185Q143 -182 145 -170Q149 -154 152 -151T172 -148Q220 -148 230 -141Q238 -136 258 -53T279 32Q279 33 272 29Q224 -10 172 -10Q117 -10 75 30T33 157ZM352 326Q329 405 277 405Q242 405 210 374T160 293Q131 214 119 129Q119 126 119 118T118 106Q118 61 136 44T179 26Q233 26 290 98L298 109L352 326Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(737.8,0)\"><path data-c=\"2208\" d=\"M84 250Q84 372 166 450T360 539Q361 539 377 539T419 540T469 540H568Q583 532 583 520Q583 511 570 501L466 500Q355 499 329 494Q280 482 242 458T183 409T147 354T129 306T124 272V270H568Q583 262 583 250T568 230H124V228Q124 207 134 177T167 112T231 48T328 7Q355 1 466 0H570Q583 -10 583 -20Q583 -32 568 -40H471Q464 -40 446 -40T417 -41Q262 -41 172 45Q84 127 84 250Z\"></path></g><g data-mml-node=\"msup\" transform=\"translate(1682.6,0)\"><g data-mml-node=\"TeXAtom\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mi\"><path data-c=\"211D\" d=\"M17 665Q17 672 28 683H221Q415 681 439 677Q461 673 481 667T516 654T544 639T566 623T584 607T597 592T607 578T614 565T618 554L621 548Q626 530 626 497Q626 447 613 419Q578 348 473 326L455 321Q462 310 473 292T517 226T578 141T637 72T686 35Q705 30 705 16Q705 7 693 -1H510Q503 6 404 159L306 310H268V183Q270 67 271 59Q274 42 291 38Q295 37 319 35Q344 35 353 28Q362 17 353 3L346 -1H28Q16 5 16 16Q16 35 55 35Q96 38 101 52Q106 60 106 341T101 632Q95 645 55 648Q17 648 17 665ZM241 35Q238 42 237 45T235 78T233 163T233 337V621L237 635L244 648H133Q136 641 137 638T139 603T141 517T141 341Q141 131 140 89T134 37Q133 36 133 35H241ZM457 496Q457 540 449 570T425 615T400 634T377 643Q374 643 339 648Q300 648 281 635Q271 628 270 610T268 481V346H284Q327 346 375 352Q421 364 439 392T457 496ZM492 537T492 496T488 427T478 389T469 371T464 361Q464 360 465 360Q469 360 497 370Q593 400 593 495Q593 592 477 630L457 637L461 626Q474 611 488 561Q492 537 492 496ZM464 243Q411 317 410 317Q404 317 401 315Q384 315 370 312H346L526 35H619L606 50Q553 109 464 243Z\"></path></g></g><g data-mml-node=\"TeXAtom\" transform=\"translate(755,363) scale(0.707)\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mn\"><path data-c=\"31\" d=\"M213 578L200 573Q186 568 160 563T102 556H83V602H102Q149 604 189 617T245 641T273 663Q275 666 285 666Q294 666 302 660V361L303 61Q310 54 315 52T339 48T401 46H427V0H416Q395 3 257 3Q121 3 100 0H88V46H114Q136 46 152 46T177 47T193 50T201 52T207 57T213 61V578Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(500,0)\"><path data-c=\"D7\" d=\"M630 29Q630 9 609 9Q604 9 587 25T493 118L389 222L284 117Q178 13 175 11Q171 9 168 9Q160 9 154 15T147 29Q147 36 161 51T255 146L359 250L255 354Q174 435 161 449T147 471Q147 480 153 485T168 490Q173 490 175 489Q178 487 284 383L389 278L493 382Q570 459 587 475T609 491Q630 491 630 471Q630 464 620 453T522 355L418 250L522 145Q606 61 618 48T630 29Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(1278,0)\"><path data-c=\"1D437\" d=\"M287 628Q287 635 230 637Q207 637 200 638T193 647Q193 655 197 667T204 682Q206 683 403 683Q570 682 590 682T630 676Q702 659 752 597T803 431Q803 275 696 151T444 3L430 1L236 0H125H72Q48 0 41 2T33 11Q33 13 36 25Q40 41 44 43T67 46Q94 46 127 49Q141 52 146 61Q149 65 218 339T287 628ZM703 469Q703 507 692 537T666 584T629 613T590 629T555 636Q553 636 541 636T512 636T479 637H436Q392 637 386 627Q384 623 313 339T242 52Q242 48 253 48T330 47Q335 47 349 47T373 46Q499 46 581 128Q617 164 640 212T683 339T703 469Z\"></path></g></g></g></g></g></svg>", "OG": "<svg style=\"vertical-align: -0.09ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"11.282ex\" height=\"2.004ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -846 4986.8 886\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D442\" d=\"M740 435Q740 320 676 213T511 42T304 -22Q207 -22 138 35T51 201Q50 209 50 244Q50 346 98 438T227 601Q351 704 476 704Q514 704 524 703Q621 689 680 617T740 435ZM637 476Q637 565 591 615T476 665Q396 665 322 605Q242 542 200 428T157 216Q157 126 200 73T314 19Q404 19 485 98T608 313Q637 408 637 476Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(1040.8,0)\"><path data-c=\"2208\" d=\"M84 250Q84 372 166 450T360 539Q361 539 377 539T419 540T469 540H568Q583 532 583 520Q583 511 570 501L466 500Q355 499 329 494Q280 482 242 458T183 409T147 354T129 306T124 272V270H568Q583 262 583 250T568 230H124V228Q124 207 134 177T167 112T231 48T328 7Q355 1 466 0H570Q583 -10 583 -20Q583 -32 568 -40H471Q464 -40 446 -40T417 -41Q262 -41 172 45Q84 127 84 250Z\"></path></g><g data-mml-node=\"msup\" transform=\"translate(1985.6,0)\"><g data-mml-node=\"TeXAtom\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mi\"><path data-c=\"211D\" d=\"M17 665Q17 672 28 683H221Q415 681 439 677Q461 673 481 667T516 654T544 639T566 623T584 607T597 592T607 578T614 565T618 554L621 548Q626 530 626 497Q626 447 613 419Q578 348 473 326L455 321Q462 310 473 292T517 226T578 141T637 72T686 35Q705 30 705 16Q705 7 693 -1H510Q503 6 404 159L306 310H268V183Q270 67 271 59Q274 42 291 38Q295 37 319 35Q344 35 353 28Q362 17 353 3L346 -1H28Q16 5 16 16Q16 35 55 35Q96 38 101 52Q106 60 106 341T101 632Q95 645 55 648Q17 648 17 665ZM241 35Q238 42 237 45T235 78T233 163T233 337V621L237 635L244 648H133Q136 641 137 638T139 603T141 517T141 341Q141 131 140 89T134 37Q133 36 133 35H241ZM457 496Q457 540 449 570T425 615T400 634T377 643Q374 643 339 648Q300 648 281 635Q271 628 270 610T268 481V346H284Q327 346 375 352Q421 364 439 392T457 496ZM492 537T492 496T488 427T478 389T469 371T464 361Q464 360 465 360Q469 360 497 370Q593 400 593 495Q593 592 477 630L457 637L461 626Q474 611 488 561Q492 537 492 496ZM464 243Q411 317 410 317Q404 317 401 315Q384 315 370 312H346L526 35H619L606 50Q553 109 464 243Z\"></path></g></g><g data-mml-node=\"TeXAtom\" transform=\"translate(755,363) scale(0.707)\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mn\"><path data-c=\"32\" d=\"M109 429Q82 429 66 447T50 491Q50 562 103 614T235 666Q326 666 387 610T449 465Q449 422 429 383T381 315T301 241Q265 210 201 149L142 93L218 92Q375 92 385 97Q392 99 409 186V189H449V186Q448 183 436 95T421 3V0H50V19V31Q50 38 56 46T86 81Q115 113 136 137Q145 147 170 174T204 211T233 244T261 278T284 308T305 340T320 369T333 401T340 431T343 464Q343 527 309 573T212 619Q179 619 154 602T119 569T109 550Q109 549 114 549Q132 549 151 535T170 489Q170 464 154 447T109 429Z\"></path><path data-c=\"35\" d=\"M164 157Q164 133 148 117T109 101H102Q148 22 224 22Q294 22 326 82Q345 115 345 210Q345 313 318 349Q292 382 260 382H254Q176 382 136 314Q132 307 129 306T114 304Q97 304 95 310Q93 314 93 485V614Q93 664 98 664Q100 666 102 666Q103 666 123 658T178 642T253 634Q324 634 389 662Q397 666 402 666Q410 666 410 648V635Q328 538 205 538Q174 538 149 544L139 546V374Q158 388 169 396T205 412T256 420Q337 420 393 355T449 201Q449 109 385 44T229 -22Q148 -22 99 32T50 154Q50 178 61 192T84 210T107 214Q132 214 148 197T164 157Z\" transform=\"translate(500,0)\"></path><path data-c=\"36\" d=\"M42 313Q42 476 123 571T303 666Q372 666 402 630T432 550Q432 525 418 510T379 495Q356 495 341 509T326 548Q326 592 373 601Q351 623 311 626Q240 626 194 566Q147 500 147 364L148 360Q153 366 156 373Q197 433 263 433H267Q313 433 348 414Q372 400 396 374T435 317Q456 268 456 210V192Q456 169 451 149Q440 90 387 34T253 -22Q225 -22 199 -14T143 16T92 75T56 172T42 313ZM257 397Q227 397 205 380T171 335T154 278T148 216Q148 133 160 97T198 39Q222 21 251 21Q302 21 329 59Q342 77 347 104T352 209Q352 289 347 316T329 361Q302 397 257 397Z\" transform=\"translate(1000,0)\"></path></g><g data-mml-node=\"mo\" transform=\"translate(1500,0)\"><path data-c=\"D7\" d=\"M630 29Q630 9 609 9Q604 9 587 25T493 118L389 222L284 117Q178 13 175 11Q171 9 168 9Q160 9 154 15T147 29Q147 36 161 51T255 146L359 250L255 354Q174 435 161 449T147 471Q147 480 153 485T168 490Q173 490 175 489Q178 487 284 383L389 278L493 382Q570 459 587 475T609 491Q630 491 630 471Q630 464 620 453T522 355L418 250L522 145Q606 61 618 48T630 29Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(2278,0)\"><path data-c=\"1D437\" d=\"M287 628Q287 635 230 637Q207 637 200 638T193 647Q193 655 197 667T204 682Q206 683 403 683Q570 682 590 682T630 676Q702 659 752 597T803 431Q803 275 696 151T444 3L430 1L236 0H125H72Q48 0 41 2T33 11Q33 13 36 25Q40 41 44 43T67 46Q94 46 127 49Q141 52 146 61Q149 65 218 339T287 628ZM703 469Q703 507 692 537T666 584T629 613T590 629T555 636Q553 636 541 636T512 636T479 637H436Q392 637 386 627Q384 623 313 339T242 52Q242 48 253 48T330 47Q335 47 349 47T373 46Q499 46 581 128Q617 164 640 212T683 339T703 469Z\"></path></g></g></g></g></g></svg>", "OC": "<svg style=\"vertical-align: -0.09ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"9.054ex\" height=\"2.004ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -846 4001.7 886\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D45C\" d=\"M201 -11Q126 -11 80 38T34 156Q34 221 64 279T146 380Q222 441 301 441Q333 441 341 440Q354 437 367 433T402 417T438 387T464 338T476 268Q476 161 390 75T201 -11ZM121 120Q121 70 147 48T206 26Q250 26 289 58T351 142Q360 163 374 216T388 308Q388 352 370 375Q346 405 306 405Q243 405 195 347Q158 303 140 230T121 120Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(762.8,0)\"><path data-c=\"2208\" d=\"M84 250Q84 372 166 450T360 539Q361 539 377 539T419 540T469 540H568Q583 532 583 520Q583 511 570 501L466 500Q355 499 329 494Q280 482 242 458T183 409T147 354T129 306T124 272V270H568Q583 262 583 250T568 230H124V228Q124 207 134 177T167 112T231 48T328 7Q355 1 466 0H570Q583 -10 583 -20Q583 -32 568 -40H471Q464 -40 446 -40T417 -41Q262 -41 172 45Q84 127 84 250Z\"></path></g><g data-mml-node=\"msup\" transform=\"translate(1707.6,0)\"><g data-mml-node=\"TeXAtom\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mi\"><path data-c=\"211D\" d=\"M17 665Q17 672 28 683H221Q415 681 439 677Q461 673 481 667T516 654T544 639T566 623T584 607T597 592T607 578T614 565T618 554L621 548Q626 530 626 497Q626 447 613 419Q578 348 473 326L455 321Q462 310 473 292T517 226T578 141T637 72T686 35Q705 30 705 16Q705 7 693 -1H510Q503 6 404 159L306 310H268V183Q270 67 271 59Q274 42 291 38Q295 37 319 35Q344 35 353 28Q362 17 353 3L346 -1H28Q16 5 16 16Q16 35 55 35Q96 38 101 52Q106 60 106 341T101 632Q95 645 55 648Q17 648 17 665ZM241 35Q238 42 237 45T235 78T233 163T233 337V621L237 635L244 648H133Q136 641 137 638T139 603T141 517T141 341Q141 131 140 89T134 37Q133 36 133 35H241ZM457 496Q457 540 449 570T425 615T400 634T377 643Q374 643 339 648Q300 648 281 635Q271 628 270 610T268 481V346H284Q327 346 375 352Q421 364 439 392T457 496ZM492 537T492 496T488 427T478 389T469 371T464 361Q464 360 465 360Q469 360 497 370Q593 400 593 495Q593 592 477 630L457 637L461 626Q474 611 488 561Q492 537 492 496ZM464 243Q411 317 410 317Q404 317 401 315Q384 315 370 312H346L526 35H619L606 50Q553 109 464 243Z\"></path></g></g><g data-mml-node=\"TeXAtom\" transform=\"translate(755,363) scale(0.707)\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mn\"><path data-c=\"31\" d=\"M213 578L200 573Q186 568 160 563T102 556H83V602H102Q149 604 189 617T245 641T273 663Q275 666 285 666Q294 666 302 660V361L303 61Q310 54 315 52T339 48T401 46H427V0H416Q395 3 257 3Q121 3 100 0H88V46H114Q136 46 152 46T177 47T193 50T201 52T207 57T213 61V578Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(500,0)\"><path data-c=\"D7\" d=\"M630 29Q630 9 609 9Q604 9 587 25T493 118L389 222L284 117Q178 13 175 11Q171 9 168 9Q160 9 154 15T147 29Q147 36 161 51T255 146L359 250L255 354Q174 435 161 449T147 471Q147 480 153 485T168 490Q173 490 175 489Q178 487 284 383L389 278L493 382Q570 459 587 475T609 491Q630 491 630 471Q630 464 620 453T522 355L418 250L522 145Q606 61 618 48T630 29Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(1278,0)\"><path data-c=\"1D437\" d=\"M287 628Q287 635 230 637Q207 637 200 638T193 647Q193 655 197 667T204 682Q206 683 403 683Q570 682 590 682T630 676Q702 659 752 597T803 431Q803 275 696 151T444 3L430 1L236 0H125H72Q48 0 41 2T33 11Q33 13 36 25Q40 41 44 43T67 46Q94 46 127 49Q141 52 146 61Q149 65 218 339T287 628ZM703 469Q703 507 692 537T666 584T629 613T590 629T555 636Q553 636 541 636T512 636T479 637H436Q392 637 386 627Q384 623 313 339T242 52Q242 48 253 48T330 47Q335 47 349 47T373 46Q499 46 581 128Q617 164 640 212T683 339T703 469Z\"></path></g></g></g></g></g></svg>"};
  const NS = "http://www.w3.org/2000/svg", svg = d.querySelector(".gmd-svg"), read = d.querySelector(".gmd-read");
  const el = (tag, at, par) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); (par || svg).appendChild(e); return e; };
  const txt = (x, y, t, cls, par) => { const e = el("text", { x, y, class: cls || "" }, par); e.textContent = t; return e; };
  const math = (key, x, y, fs, par, anchor, color) => {
    const g0 = el("g", { class: "gmd-mj" }, par); g0.innerHTML = MJ[key]; const m = g0.querySelector("svg");
    const [, my, w, h] = m.getAttribute("viewBox").split(/\s+/).map(Number); const W = w / 1000 * fs, H = h / 1000 * fs;
    m.removeAttribute("style"); m.setAttribute("width", W); m.setAttribute("height", H);
    m.setAttribute("x", anchor === "end" ? x - W : anchor === "middle" ? x - W / 2 : x); m.setAttribute("y", y + my / 1000 * fs);
    if (color) g0.style.color = color; g0.W = W; return g0; };
  const g = (from, to, mode, cls) => { const e = el("g", { "data-from": from + 1, "data-to": (to || 9) + 1, class: cls || "" }); if (mode) e.dataset.m = mode; return e; };
  const N = 16, NT = N * N, KX = 24, KY = 84, KP = 14, KS = 13, QX = 300, QY = 112, QP = 10, OX = 520, OY = 84, HX = 24, HY = 430, HH = 56;
  let seed = 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const defs = el("defs", {});
  defs.innerHTML = '<marker id="pl-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#c2410c"/></marker>'
    + '<marker id="pl-ar2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#64748b"/></marker>'
    + '<clipPath id="pl-kclip"><rect x="24" y="84" width="224" height="224" rx="8"/></clipPath>';
  /* attention weights */
  const field = (r, c) => Math.sin(r * .55 + 1.3) * Math.cos(c * .42 - .4) + .6 * Math.sin((r + c) * .3) + .4 * Math.cos(r * .9 - c * .7);
  const WCON = (() => { const w = []; for (let k = 0; k < NT; k++) w.push(Math.exp(.85 * field(Math.floor(k / N), k % N))); const sm = w.reduce((a, b) => a + b, 0); return w.map((v) => v / sm); })();
  const wGen = (j) => { const r0 = Math.floor(j / N) + (Math.sin(j * 1.7) * .6), c0 = j % N + (Math.cos(j * 2.3) * .6), w = [];
    for (let k = 0; k < NT; k++) { const dr = Math.floor(k / N) - r0, dc = k % N - c0; w.push(Math.exp(-(dr * dr + dc * dc) / (2 * 1.35 * 1.35)) + .004); }
    const sm = w.reduce((a, b) => a + b, 0); return w.map((v) => v / sm); };
  const top = (w) => { let b = 0; w.forEach((v, k) => { if (v > w[b]) b = k; }); return b; };
  const kpos = (k) => [KX + (k % N) * KP + KS / 2, KY + Math.floor(k / N) * KP + KS / 2];
  /* 1. keys and values */
  const GK = g(1); txt(KX, 40, "Keys and values", "lbl", GK);
  const subG = g(1, 9, "gen"); txt(KX, 58, "256 image tokens from the ViT", "sm", subG);
  const subC = g(1, 9, "con"); txt(KX, 58, "256 outputs of the generative pooler", "sm", subC);
  const KG = g(1, 9, "gen"); el("image", { href: "dino-wsi-patch.jpg", x: KX, y: KY, width: 224, height: 224, preserveAspectRatio: "xMidYMid slice", "clip-path": "url(#pl-kclip)" }, KG);
  const KC = g(1, 9, "con"); const kcells = [];
  const kbase = []; for (let k = 0; k < NT; k++) { const x = KX + (k % N) * KP, y = KY + Math.floor(k / N) * KP;
    kbase.push(el("rect", { x, y, width: KS, height: KS, rx: 2, class: "pl-kg" }, KG));
    const h = 200 + rnd() * 60, l = 72 + rnd() * 18; kcells.push(el("rect", { x, y, width: KS, height: KS, rx: 2, fill: `hsl(${h} 55% ${l}%)` }, KC)); }
  const heat = []; const GH = g(3, 4); for (let k = 0; k < NT; k++) { const x = KX + (k % N) * KP, y = KY + Math.floor(k / N) * KP; heat.push(el("rect", { x, y, width: KS, height: KS, rx: 2, class: "pl-heat", opacity: 0 }, GH)); }
  math("X", KX, 332, 15, GK, null, "#3d4656");
  /* 2. learned queries */
  const GQ = g(2); txt(QX, 40, "Learned queries", "lbl", GQ);
  const qsG = g(2, 9, "gen"); txt(QX, 58, "256 vectors, same for every image", "sm", qsG);
  const qsC = g(2, 9, "con"); txt(QX, 58, "1 vector, same for every image", "sm", qsC);
  const QG = g(2, 9, "gen"), qd = []; for (let j = 0; j < NT; j++) qd.push(el("circle", { cx: QX + (j % N) * QP + 4, cy: QY + Math.floor(j / N) * QP + 4, r: 3.4, class: "pl-q" }, QG));
  math("QG", QX, 332, 15, QG, null, "#5b21b6");
  const QC = g(2, 9, "con"); const qOne = el("rect", { x: QX + 50, y: QY + 52, width: 60, height: 60, rx: 12, class: "pl-q1" }, QC);
  for (let i = 0; i < 6; i++) el("rect", { x: QX + 58 + i * 7.6, y: QY + 66, width: 6, height: 32, rx: 2, fill: `hsl(265 60% ${55 + (i * 37) % 30}%)` }, QC);
  math("QC", QX, 332, 15, QC, null, "#5b21b6");
  const link = el("path", { class: "pl-link", d: "", opacity: 0 });
  /* outputs */
  const GO = g(2); txt(OX, 40, "Outputs", "lbl", GO);
  const osG = g(2, 9, "gen"); txt(OX, 58, "one token per query", "sm", osG);
  const osC = g(2, 9, "con"); txt(OX, 58, "one vector for the whole image", "sm", osC);
  const OG = g(2, 9, "gen"), oc = []; for (let j = 0; j < NT; j++) oc.push(el("rect", { x: OX + (j % N) * KP, y: OY + Math.floor(j / N) * KP, width: KS, height: KS, rx: 2, class: "pl-o" }, OG));
  const ocol = []; for (let j = 0; j < NT; j++) ocol.push(`hsl(${20 + rnd() * 30} 80% ${48 + rnd() * 30}%)`);
  math("OG", OX, 332, 15, OG, null, "#9a3412");
  const OC = g(2, 9, "con"), ov = []; for (let i = 0; i < 8; i++) ov.push(el("rect", { x: OX + 40 + i * 19, y: OY + 82, width: 17, height: 40, rx: 3, class: "pl-o" }, OC));
  const ovc = ["#f8b26a", "#c2410c", "#fde0c2", "#e0701a", "#fbc590", "#9a3412", "#f59e0b", "#fdd8b0"];
  math("OC", OX, 332, 15, OC, null, "#9a3412");
  const flows = el("g", { class: "pl-flows" }); const fl = []; for (let i = 0; i < 24; i++) fl.push(el("path", { class: "pl-flow", d: "", opacity: 0, pathLength: 1 }, flows));
  const fdot = el("circle", { r: 4.5, fill: "#c2410c", stroke: "#fff", "stroke-width": 1.5, opacity: 0 });
  /* histogram of the current query's weights */
  const GW = g(3, 4); txt(HX, HY - HH - 14, "Weights of this query over the 256 tokens", "sm", GW);
  el("path", { d: `M${HX} ${HY - HH - 2}V${HY}H${HX + 224}`, class: "gmd-axis" }, GW);
  const bars = []; for (let k = 0; k < NT; k++) bars.push(el("rect", { x: HX + 1 + k * .87, y: HY, width: .7, height: 0, class: "pl-bar" }, GW));
  const uni = el("path", { class: "pl-uni", d: "" }, GW); const uniT = txt(HX + 226, 0, "uniform", "sm", GW);
  const histo = (w) => { const m = Math.max(...w), sc = (HH - 6) / m; w.forEach((v, k) => { bars[k].setAttribute("y", HY - v * sc); bars[k].setAttribute("height", v * sc); });
    const uy = HY - sc / NT; uni.setAttribute("d", `M${HX} ${uy}H${HX + 224}`); uniT.setAttribute("y", uy + 4); };
  /* 5. where it goes */
  const box = (x, y, w, h, b, sm, cls, par) => { el("rect", { x, y, width: w, height: h, rx: 10, class: "pl-box " + cls }, par); txt(x + w / 2, y + (sm ? h / 2 - 2 : h / 2 + 5), b, "pl-bt mid", par); if (sm) txt(x + w / 2, y + h / 2 + 14, sm, "sm mid", par); };
  const arrow = (dd, par) => el("path", { d: dd, class: "gmd-wire", "marker-end": "url(#pl-ar)" }, par);
  const DG = g(5, 5, "gen");
  arrow(`M${OX + 112} 336V344H560V352`, DG); box(420, 352, 200, 46, "Multimodal decoder", "text queries; outputs as K, V", "dec", DG);
  box(300, 359, 100, 32, "caption", "", "txt", DG); arrow("M400 375H414", DG);
  arrow("M620 375H632", DG); box(636, 359, 108, 32, "Captioning loss", "", "loss", DG);
  const DC = g(5, 5, "con");
  arrow(`M${OX + 116} 336V350`, DC); box(578, 352, 166, 44, "image embedding", "ℓ2-normalized output", "img", DC);
  box(300, 352, 132, 44, "text embedding", "the [CLS] output", "txt", DC);
  arrow("M432 374H442", DC); arrow("M578 374H568", DC); box(446, 356, 120, 36, "Contrastive loss", "", "loss", DC);
  /* the attention block: a strip that is centred in step 1 and docks at the bottom afterwards */
  const SB = el("g", { class: "pl-strip" }), SY = 448;
  const SF = el("g", { transform: `translate(0 ${SY})` }, SB);
  const parts = {};
  const sbox = (key, x, y, w, label, isMath, part) => { const G = el("g", { class: "pl-sb", "data-part": part }, SF); el("rect", { x, y, width: w, height: 24, rx: 7 }, G);
    if (isMath) math(label, x + w / 2, y + 17, 13.5, G, "middle"); else txt(x + w / 2, y + 16.5, label, "pl-sbt mid", G); (parts[part] = parts[part] || []).push(G); return G; };
  const sedge = (dd, part) => { const e = el("path", { d: dd, class: "pl-se", "data-part": part, "marker-end": "url(#pl-ar2)" }, SF); (parts[part] = parts[part] || []).push(e); return e; };
  el("rect", { x: 126, y: -6, width: 346, height: 78, rx: 12, class: "pl-heads" }, SF);
  math("sH", 468, -11, 13, SF, "end", "#64748b");
  sbox("sQ", 24, 4, 40, "sQ", true, "q"); sbox("sLN", 74, 4, 48, "sLN", true, "q"); sbox("sWQ", 132, 4, 46, "sWQ", true, "q");
  sbox("sX", 24, 42, 40, "sX", true, "x"); sbox("sLN", 74, 42, 48, "sLN", true, "x"); sbox("sWKV", 132, 42, 72, "sWKV", true, "x");
  sbox("sQK", 236, 23, 82, "sQK", true, "attn"); sbox("", 330, 23, 70, "softmax", false, "attn"); sbox("sV", 412, 23, 52, "sV", true, "sum");
  sbox("", 476, 23, 96, "concat heads", false, "sum"); sbox("sWO", 584, 23, 46, "sWO", true, "sum");
  const outG = sbox("", 642, 23, 102, "256 outputs", false, "out"); const outT = outG.querySelector("text");
  sedge("M64 16H72", "q"); sedge("M122 16H130", "q"); sedge("M64 54H72", "x"); sedge("M122 54H130", "x");
  sedge("M178 16H218V29H234", "q"); sedge("M204 51H218V41H234", "x"); sedge("M204 57H438V49", "x");
  sedge("M318 35H328", "attn"); sedge("M400 35H410", "attn"); sedge("M464 35H474", "sum"); sedge("M572 35H582", "sum"); sedge("M630 35H640", "out");
  /* step-1 annotations, in the strip's own coordinates */
  const AN = el("g", { class: "pl-ann" }, SF);
  const ann = (x, y, t, anchor, lx1, ly1, lx2, ly2) => { const e = txt(x, y, t, "sm pl-annt", AN); if (anchor) e.setAttribute("text-anchor", anchor); if (lx1 !== undefined) el("path", { d: `M${lx1} ${ly1}L${lx2} ${ly2}`, class: "pl-lead" }, AN); return e; };
  txt(24, -112, "One attention block", "lbl", AN);
  ann(24, -72, "Learned queries: parameters, not computed from the image", null, 44, -66, 44, 2);
  const annX = ann(24, 150, "", null, 44, 68, 44, 138);
  ann(300, -36, "Each head has its own query, key and value projections", "middle", 300, -30, 300, -8);
  const annO = ann(744, -72, "", "end", 693, -66, 693, 21);
  ann(384, 192, "No residual connection and no MLP: just attention, plus a LayerNorm on each input", "middle");
  math("shQ", 72, -12, 13, AN, null, "#64748b");
  [["shK", 168, 68], ["shA", 365, 49], ["shO2", 693, 49]].forEach(([k, x, y0]) => { math(k, x, 102, 13, AN, "middle", "#64748b"); el("path", { d: `M${x} ${y0}V86`, class: "pl-lead" }, AN); });
  math("shN", 384, 130, 13.5, AN, "middle", "#475569");
  const pulses = ["M24 16H218V29H236H330H412H476H584H642H744", "M24 54H218V41H236H330H412H476H584H642H744", "M24 54H438V35H476H584H642H744"].map((dd) => { const pth = el("path", { d: dd, fill: "none", stroke: "none" }, AN); const c = el("circle", { r: 5, class: "pl-pulse" }, AN); return [pth, c]; });
  const lit = (on) => Object.entries(parts).forEach(([k, arr]) => arr.forEach((e) => { e.classList.toggle("on", !!on && on.includes(k)); e.classList.toggle("dim", !!on && !on.includes(k)); }));
  /* state */
  let timers = [], raf = 0, mode = "gen", cur = 1;
  const stop = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); };
  const later = (ms, f) => timers.push(setTimeout(f, ms));
  const show = (s) => svg.querySelectorAll("[data-from]").forEach((e) => { const on = s >= +e.dataset.from && s <= +e.dataset.to && (!e.dataset.m || e.dataset.m === mode); e.style.opacity = on ? 1 : 0; e.style.visibility = on ? "" : "hidden"; });
  const paintHeat = (w) => { const m = Math.max(...w); w.forEach((v, k) => heat[k].setAttribute("opacity", (v / m) * .88)); };
  const clearHeat = () => heat.forEach((h) => h.setAttribute("opacity", 0));
  const qHi = (j) => qd.forEach((c, i) => c.classList.toggle("on", i === j));
  const fillOut = (n) => { oc.forEach((r, j) => r.setAttribute("fill", j < n ? ocol[j] : "#f1f2f5")); ov.forEach((r, i) => r.setAttribute("fill", n > 0 ? ovc[i] : "#f1f2f5")); };
  const qCenter = (j) => mode === "gen" ? [QX + (j % N) * QP + 4, QY + Math.floor(j / N) * QP + 4] : [QX + 80, QY + 82];
  const linkTo = (j, k) => { const [x1, y1] = qCenter(j), [x2, y2] = kpos(k); link.setAttribute("d", `M${x1} ${y1}C${x1 - 40} ${y1}, ${x2 + 60} ${y2}, ${x2 + 8} ${y2}`); link.setAttribute("opacity", 1); };
  const I = (s) => `<i>${s}</i>`, sb = (a, b) => `${a}<sub>${b}</sub>`, nv = (v) => `<b>${v}</b>`;
  const say = (a, b) => { read.innerHTML = `<span class="gmd-k">${a}</span><span class="gmd-m2">${b}</span>`; };
  const rc = (k) => `row ${Math.floor(k / N) + 1}, col ${k % N + 1}`;
  const SAMPLE = [0, 37, 90, 141, 203, 255];
  const step = (s) => {
    stop(); cur = s; d.dataset.s = s; d.dataset.mode = mode;
    outT.textContent = mode === "gen" ? "256 outputs" : "1 output";
    annX.textContent = mode === "gen" ? "Keys and values: the 256 image tokens from the ViT" : "Keys and values: the 256 outputs of the generative pooler";
    annO.textContent = mode === "gen" ? "256 queries give 256 outputs" : "1 query gives 1 output";
    d.querySelectorAll(".gmd-steps button").forEach((b) => { b.setAttribute("aria-current", +b.dataset.s === s ? "step" : "false"); b.classList.toggle("done", +b.dataset.s < s); });
    d.querySelectorAll(".pl-modes button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === mode ? "true" : "false"));
    d.style.setProperty("--gmd-p", (s - 1) / 5);
    d.querySelector('[data-a="next"]').textContent = s === 6 ? "Done" : "Next →";
    SB.classList.toggle("big", s === 1); AN.style.display = s === 1 ? "" : "none"; lit(s === 1 ? null : [[null, null, "x", "q", "attn", "sum", "out"][s]]);
    show(s); clearHeat(); qHi(-1); link.setAttribute("opacity", 0); fdot.setAttribute("opacity", 0); fl.forEach((f) => f.setAttribute("opacity", 0));
    kbase.forEach((r) => r.style.opacity = 1); kcells.forEach((r) => r.style.opacity = 1); qd.forEach((c) => c.style.opacity = 1); qOne.style.opacity = 1;
    fillOut(s >= 6 ? NT : 0);
    const gen = mode === "gen";
    if (s === 1) { const L = pulses.map(([pth]) => pth.getTotalLength()), T0 = performance.now();
      const frame = (t) => { pulses.forEach(([pth, c], i) => { const u = (((t - T0) / 2600) + i * .18) % 1, pt = pth.getPointAtLength(u * L[i]); c.setAttribute("cx", pt.x); c.setAttribute("cy", pt.y); c.setAttribute("opacity", u < .96 ? 1 : 0); }); raf = requestAnimationFrame(frame); };
      raf = requestAnimationFrame(frame);
      say(gen ? "The generative pooler: one multi-head cross-attention layer" : "The contrastive pooler: the same layer, with a single query", gen ? `<span class="pl-plain">queries: 256 learned vectors; keys and values: the image tokens</span>` : `<span class="pl-plain">query: 1 learned vector; keys and values: the generative pooler’s outputs</span>`); return; }
    s = s - 1;
    if (s === 1) { const cells = gen ? kbase : kcells; cells.forEach((r) => r.style.opacity = 0); let r0 = 0;
      const tick = () => { for (let c = 0; c < N; c++) cells[r0 * N + c].style.opacity = 1; r0++;
        say(gen ? "The ViT turns the image into a 16 × 16 grid of tokens" : "The contrastive pooler reads the generative pooler’s outputs", `${I("X")} ∈ ℝ<sup>256 × <i>D</i></sup>: tokens so far ${nv(r0 * N)}`);
        if (r0 < N) later(110, tick); };
      tick(); return; }
    if (s === 2) { if (gen) { qd.forEach((c) => c.style.opacity = 0); let j = 0; const tick = () => { for (let i = 0; i < 16 && j < NT; i++, j++) qd[j].style.opacity = 1; if (j < NT) later(45, tick); }; tick();
        say("256 learned queries, one per output token", `${I("Q")} ∈ ℝ<sup>256 × <i>D</i></sup>, trained with the rest of CoCa`); }
      else say("One learned query for the whole image", `${I("q")} ∈ ℝ<sup>1 × <i>D</i></sup>, trained with the rest of CoCa`);
      return; }
    if (s === 3) { if (gen) { let i = 0; const tick = () => { const j = SAMPLE[i % SAMPLE.length], w = wGen(j), t = top(w); qHi(j); paintHeat(w); histo(w); linkTo(j, t);
          say(`Query ${j + 1} looks at one region`, `top weight ${nv(w[t].toFixed(3))} at ${rc(t)} &nbsp; (uniform: ${nv((1 / NT).toFixed(4))})`); i++; later(1500, tick); }; tick(); }
      else { const t = top(WCON); paintHeat(WCON); histo(WCON); linkTo(0, t);
        say("The single query spreads its attention over the whole image", `top weight ${nv(WCON[t].toFixed(4))} &nbsp; (uniform: ${nv((1 / NT).toFixed(4))})`); }
      return; }
    if (s === 4) { if (gen) { const T0 = performance.now(), T = 5200;
        const frame = (t) => { const u = Math.min(1, (t - T0) / T), j = Math.min(NT - 1, Math.floor(u * NT)), w = wGen(j), tk = top(w);
          qHi(j); paintHeat(w); histo(w); fillOut(j + 1); linkTo(j, tk);
          const [x1, y1] = kpos(tk), x2 = OX + (j % N) * KP + KS / 2, y2 = OY + Math.floor(j / N) * KP + KS / 2, f = (u * NT) % 1, e = f * f * (3 - 2 * f);
          fdot.setAttribute("cx", x1 + (x2 - x1) * e); fdot.setAttribute("cy", y1 + (y2 - y1) * e - 40 * Math.sin(Math.PI * e)); fdot.setAttribute("opacity", u < 1 ? 1 : 0);
          say(u < 1 ? `Output ${j + 1} = weighted average of the values` : "256 outputs, whatever the number of image tokens", `${sb(I("o"), j + 1)} = Σ<sub><i>k</i></sub> ${sb(I("a"), `${j + 1},<i>k</i>`)} ${sb(I("v"), I("k"))}`);
          if (u < 1) raf = requestAnimationFrame(frame); else { link.setAttribute("opacity", 0); qHi(-1); } };
        raf = requestAnimationFrame(frame); }
      else { paintHeat(WCON); histo(WCON); const order = WCON.map((v, k) => [v, k]).sort((a, b) => b[0] - a[0]).slice(0, 24), m = order[0][0];
        order.forEach(([v, k], i) => { const [x1, y1] = kpos(k), x2 = OX + 40, y2 = OY + 102; fl[i].setAttribute("d", `M${x1} ${y1}C${x1 + 120} ${y1}, ${x2 - 160} ${y2}, ${x2 - 4} ${y2}`);
          fl[i].style.strokeWidth = (.6 + 4 * v / m).toFixed(2); fl[i].style.animationDelay = `${i * 70}ms`; fl[i].setAttribute("opacity", 1); fl[i].classList.remove("go"); void fl[i].getBBox(); fl[i].classList.add("go"); });
        later(24 * 70 + 900, () => { fillOut(1); say("One output: the weighted average of all 256 values", `${I("o")} = Σ<sub><i>k</i></sub> ${sb(I("a"), I("k"))} ${sb(I("v"), I("k"))}, &nbsp; Σ<sub><i>k</i></sub> ${sb(I("a"), I("k"))} = 1`); });
        say("Every token contributes, weighted by its attention", `<span class="pl-plain">line width = attention weight (top 24 shown)</span>`); }
      return; }
    if (s === 5) { if (gen) say("The 256 outputs feed the multimodal decoder", `<span class="pl-plain">each text position cross-attends to them; trained by the captioning loss</span>`);
      else say("The one output becomes the image embedding", `<span class="pl-plain">matched with the text [CLS] embedding by the contrastive loss</span>`); }
  };
  const go = (s) => step(Math.max(1, Math.min(6, s)));
  d.querySelectorAll(".gmd-steps button").forEach((b) => b.addEventListener("click", () => go(+b.dataset.s)));
  d.querySelectorAll(".pl-modes button").forEach((b) => b.addEventListener("click", () => { mode = b.dataset.mode; go(cur); }));
  d.querySelector('[data-a="prev"]').addEventListener("click", () => go(cur - 1));
  d.querySelector('[data-a="next"]').addEventListener("click", () => { if (cur === 6) d.close(); else go(cur + 1); });
  d.querySelector('[data-a="play"]').addEventListener("click", () => go(cur));
  const open = (b) => { mode = b.dataset.mode; d.showModal(); go(1); };
  d.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") go(cur + 1); if (e.key === "ArrowLeft") go(cur - 1); if (e.key !== "Escape") e.stopPropagation(); });
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("close", stop);
  return open;
}

/* NTX:DIALOG Understanding NT-Xent, step by step */
function initializeNtx(d) {
  const MJ = {"pij": "<svg style=\"vertical-align: -0.65ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"3.37ex\" height=\"1.65ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -442 1489.7 729.2\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"mi\"><path data-c=\"1D45D\" d=\"M23 287Q24 290 25 295T30 317T40 348T55 381T75 411T101 433T134 442Q209 442 230 378L240 387Q302 442 358 442Q423 442 460 395T497 281Q497 173 421 82T249 -10Q227 -10 210 -4Q199 1 187 11T168 28L161 36Q160 35 139 -51T118 -138Q118 -144 126 -145T163 -148H188Q194 -155 194 -157T191 -175Q188 -187 185 -190T172 -194Q170 -194 161 -194T127 -193T65 -192Q-5 -192 -24 -194H-32Q-39 -187 -39 -183Q-37 -156 -26 -148H-6Q28 -147 33 -136Q36 -130 94 103T155 350Q156 355 156 364Q156 405 131 405Q109 405 94 377T71 316T59 280Q57 278 43 278H29Q23 284 23 287ZM178 102Q200 26 252 26Q282 26 310 49T356 107Q374 141 392 215T411 325V331Q411 405 350 405Q339 405 328 402T306 393T286 380T269 365T254 350T243 336T235 326L232 322Q232 321 229 308T218 264T204 212Q178 106 178 102Z\"></path></g><g data-mml-node=\"TeXAtom\" transform=\"translate(536,-150) scale(0.707)\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mn\"><path data-c=\"31\" d=\"M213 578L200 573Q186 568 160 563T102 556H83V602H102Q149 604 189 617T245 641T273 663Q275 666 285 666Q294 666 302 660V361L303 61Q310 54 315 52T339 48T401 46H427V0H416Q395 3 257 3Q121 3 100 0H88V46H114Q136 46 152 46T177 47T193 50T201 52T207 57T213 61V578Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(500,0)\"><path data-c=\"2C\" d=\"M78 35T78 60T94 103T137 121Q165 121 187 96T210 8Q210 -27 201 -60T180 -117T154 -158T130 -185T117 -194Q113 -194 104 -185T95 -172Q95 -168 106 -156T131 -126T157 -76T173 -3V9L172 8Q170 7 167 6T161 3T152 1T140 0Q113 0 96 17Z\"></path></g><g data-mml-node=\"mn\" transform=\"translate(778,0)\"><path data-c=\"32\" d=\"M109 429Q82 429 66 447T50 491Q50 562 103 614T235 666Q326 666 387 610T449 465Q449 422 429 383T381 315T301 241Q265 210 201 149L142 93L218 92Q375 92 385 97Q392 99 409 186V189H449V186Q448 183 436 95T421 3V0H50V19V31Q50 38 56 46T86 81Q115 113 136 137Q145 147 170 174T204 211T233 244T261 278T284 308T305 340T320 369T333 401T340 431T343 464Q343 527 309 573T212 619Q179 619 154 602T119 569T109 550Q109 549 114 549Q132 549 151 535T170 489Q170 464 154 447T109 429Z\"></path></g></g></g></g></g></svg>", "nlog": "<svg style=\"vertical-align: -0.65ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"14.969ex\" height=\"2.245ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -705 6616.3 992.2\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"mi\"><path data-c=\"2113\" d=\"M345 104T349 104T361 95T369 80T352 59Q268 -20 206 -20Q170 -20 146 3T113 53T99 104L94 129Q94 130 79 116T48 86T28 70Q22 70 15 79T7 94Q7 98 12 103T58 147L91 179V185Q91 186 91 191T92 200Q92 282 128 400T223 612T336 705Q397 705 397 636V627Q397 453 194 233Q185 223 180 218T174 211T171 208T165 201L163 186Q159 142 159 123Q159 17 208 17Q228 17 253 30T293 56T335 94Q345 104 349 104ZM360 634Q360 655 354 661T336 668Q328 668 322 666T302 645T272 592Q252 547 229 467T192 330L179 273Q179 272 186 280T204 300T221 322Q327 453 355 590Q360 612 360 634Z\"></path></g><g data-mml-node=\"TeXAtom\" transform=\"translate(450,-150) scale(0.707)\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mn\"><path data-c=\"31\" d=\"M213 578L200 573Q186 568 160 563T102 556H83V602H102Q149 604 189 617T245 641T273 663Q275 666 285 666Q294 666 302 660V361L303 61Q310 54 315 52T339 48T401 46H427V0H416Q395 3 257 3Q121 3 100 0H88V46H114Q136 46 152 46T177 47T193 50T201 52T207 57T213 61V578Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(500,0)\"><path data-c=\"2C\" d=\"M78 35T78 60T94 103T137 121Q165 121 187 96T210 8Q210 -27 201 -60T180 -117T154 -158T130 -185T117 -194Q113 -194 104 -185T95 -172Q95 -168 106 -156T131 -126T157 -76T173 -3V9L172 8Q170 7 167 6T161 3T152 1T140 0Q113 0 96 17Z\"></path></g><g data-mml-node=\"mn\" transform=\"translate(778,0)\"><path data-c=\"32\" d=\"M109 429Q82 429 66 447T50 491Q50 562 103 614T235 666Q326 666 387 610T449 465Q449 422 429 383T381 315T301 241Q265 210 201 149L142 93L218 92Q375 92 385 97Q392 99 409 186V189H449V186Q448 183 436 95T421 3V0H50V19V31Q50 38 56 46T86 81Q115 113 136 137Q145 147 170 174T204 211T233 244T261 278T284 308T305 340T320 369T333 401T340 431T343 464Q343 527 309 573T212 619Q179 619 154 602T119 569T109 550Q109 549 114 549Q132 549 151 535T170 489Q170 464 154 447T109 429Z\"></path></g></g></g><g data-mml-node=\"mo\" transform=\"translate(1681.5,0)\"><path data-c=\"3D\" d=\"M56 347Q56 360 70 367H707Q722 359 722 347Q722 336 708 328L390 327H72Q56 332 56 347ZM56 153Q56 168 72 173H708Q722 163 722 153Q722 140 707 133H70Q56 140 56 153Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(2737.2,0)\"><path data-c=\"2212\" d=\"M84 237T84 250T98 270H679Q694 262 694 250T679 230H98Q84 237 84 250Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(3681.9,0)\"><path data-c=\"6C\" d=\"M42 46H56Q95 46 103 60V68Q103 77 103 91T103 124T104 167T104 217T104 272T104 329Q104 366 104 407T104 482T104 542T103 586T103 603Q100 622 89 628T44 637H26V660Q26 683 28 683L38 684Q48 685 67 686T104 688Q121 689 141 690T171 693T182 694H185V379Q185 62 186 60Q190 52 198 49Q219 46 247 46H263V0H255L232 1Q209 2 183 2T145 3T107 3T57 1L34 0H26V46H42Z\"></path><path data-c=\"6F\" d=\"M28 214Q28 309 93 378T250 448Q340 448 405 380T471 215Q471 120 407 55T250 -10Q153 -10 91 57T28 214ZM250 30Q372 30 372 193V225V250Q372 272 371 288T364 326T348 362T317 390T268 410Q263 411 252 411Q222 411 195 399Q152 377 139 338T126 246V226Q126 130 145 91Q177 30 250 30Z\" transform=\"translate(278,0)\"></path><path data-c=\"67\" d=\"M329 409Q373 453 429 453Q459 453 472 434T485 396Q485 382 476 371T449 360Q416 360 412 390Q410 404 415 411Q415 412 416 414V415Q388 412 363 393Q355 388 355 386Q355 385 359 381T368 369T379 351T388 325T392 292Q392 230 343 187T222 143Q172 143 123 171Q112 153 112 133Q112 98 138 81Q147 75 155 75T227 73Q311 72 335 67Q396 58 431 26Q470 -13 470 -72Q470 -139 392 -175Q332 -206 250 -206Q167 -206 107 -175Q29 -140 29 -75Q29 -39 50 -15T92 18L103 24Q67 55 67 108Q67 155 96 193Q52 237 52 292Q52 355 102 398T223 442Q274 442 318 416L329 409ZM299 343Q294 371 273 387T221 404Q192 404 171 388T145 343Q142 326 142 292Q142 248 149 227T179 192Q196 182 222 182Q244 182 260 189T283 207T294 227T299 242Q302 258 302 292T299 343ZM403 -75Q403 -50 389 -34T348 -11T299 -2T245 0H218Q151 0 138 -6Q118 -15 107 -34T95 -74Q95 -84 101 -97T122 -127T170 -155T250 -167Q319 -167 361 -139T403 -75Z\" transform=\"translate(778,0)\"></path></g><g data-mml-node=\"mo\" transform=\"translate(4959.9,0)\"><path data-c=\"2061\" d=\"\"></path></g><g data-mml-node=\"msub\" transform=\"translate(5126.6,0)\"><g data-mml-node=\"mi\"><path data-c=\"1D45D\" d=\"M23 287Q24 290 25 295T30 317T40 348T55 381T75 411T101 433T134 442Q209 442 230 378L240 387Q302 442 358 442Q423 442 460 395T497 281Q497 173 421 82T249 -10Q227 -10 210 -4Q199 1 187 11T168 28L161 36Q160 35 139 -51T118 -138Q118 -144 126 -145T163 -148H188Q194 -155 194 -157T191 -175Q188 -187 185 -190T172 -194Q170 -194 161 -194T127 -193T65 -192Q-5 -192 -24 -194H-32Q-39 -187 -39 -183Q-37 -156 -26 -148H-6Q28 -147 33 -136Q36 -130 94 103T155 350Q156 355 156 364Q156 405 131 405Q109 405 94 377T71 316T59 280Q57 278 43 278H29Q23 284 23 287ZM178 102Q200 26 252 26Q282 26 310 49T356 107Q374 141 392 215T411 325V331Q411 405 350 405Q339 405 328 402T306 393T286 380T269 365T254 350T243 336T235 326L232 322Q232 321 229 308T218 264T204 212Q178 106 178 102Z\"></path></g><g data-mml-node=\"TeXAtom\" transform=\"translate(536,-150) scale(0.707)\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mn\"><path data-c=\"31\" d=\"M213 578L200 573Q186 568 160 563T102 556H83V602H102Q149 604 189 617T245 641T273 663Q275 666 285 666Q294 666 302 660V361L303 61Q310 54 315 52T339 48T401 46H427V0H416Q395 3 257 3Q121 3 100 0H88V46H114Q136 46 152 46T177 47T193 50T201 52T207 57T213 61V578Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(500,0)\"><path data-c=\"2C\" d=\"M78 35T78 60T94 103T137 121Q165 121 187 96T210 8Q210 -27 201 -60T180 -117T154 -158T130 -185T117 -194Q113 -194 104 -185T95 -172Q95 -168 106 -156T131 -126T157 -76T173 -3V9L172 8Q170 7 167 6T161 3T152 1T140 0Q113 0 96 17Z\"></path></g><g data-mml-node=\"mn\" transform=\"translate(778,0)\"><path data-c=\"32\" d=\"M109 429Q82 429 66 447T50 491Q50 562 103 614T235 666Q326 666 387 610T449 465Q449 422 429 383T381 315T301 241Q265 210 201 149L142 93L218 92Q375 92 385 97Q392 99 409 186V189H449V186Q448 183 436 95T421 3V0H50V19V31Q50 38 56 46T86 81Q115 113 136 137Q145 147 170 174T204 211T233 244T261 278T284 308T305 340T320 369T333 401T340 431T343 464Q343 527 309 573T212 619Q179 619 154 602T119 569T109 550Q109 549 114 549Q132 549 151 535T170 489Q170 464 154 447T109 429Z\"></path></g></g></g></g></g></svg>", "pax": "<svg style=\"vertical-align: -0.65ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"3.37ex\" height=\"1.65ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -442 1489.7 729.2\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"mi\"><path data-c=\"1D45D\" d=\"M23 287Q24 290 25 295T30 317T40 348T55 381T75 411T101 433T134 442Q209 442 230 378L240 387Q302 442 358 442Q423 442 460 395T497 281Q497 173 421 82T249 -10Q227 -10 210 -4Q199 1 187 11T168 28L161 36Q160 35 139 -51T118 -138Q118 -144 126 -145T163 -148H188Q194 -155 194 -157T191 -175Q188 -187 185 -190T172 -194Q170 -194 161 -194T127 -193T65 -192Q-5 -192 -24 -194H-32Q-39 -187 -39 -183Q-37 -156 -26 -148H-6Q28 -147 33 -136Q36 -130 94 103T155 350Q156 355 156 364Q156 405 131 405Q109 405 94 377T71 316T59 280Q57 278 43 278H29Q23 284 23 287ZM178 102Q200 26 252 26Q282 26 310 49T356 107Q374 141 392 215T411 325V331Q411 405 350 405Q339 405 328 402T306 393T286 380T269 365T254 350T243 336T235 326L232 322Q232 321 229 308T218 264T204 212Q178 106 178 102Z\"></path></g><g data-mml-node=\"TeXAtom\" transform=\"translate(536,-150) scale(0.707)\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mn\"><path data-c=\"31\" d=\"M213 578L200 573Q186 568 160 563T102 556H83V602H102Q149 604 189 617T245 641T273 663Q275 666 285 666Q294 666 302 660V361L303 61Q310 54 315 52T339 48T401 46H427V0H416Q395 3 257 3Q121 3 100 0H88V46H114Q136 46 152 46T177 47T193 50T201 52T207 57T213 61V578Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(500,0)\"><path data-c=\"2C\" d=\"M78 35T78 60T94 103T137 121Q165 121 187 96T210 8Q210 -27 201 -60T180 -117T154 -158T130 -185T117 -194Q113 -194 104 -185T95 -172Q95 -168 106 -156T131 -126T157 -76T173 -3V9L172 8Q170 7 167 6T161 3T152 1T140 0Q113 0 96 17Z\"></path></g><g data-mml-node=\"mn\" transform=\"translate(778,0)\"><path data-c=\"32\" d=\"M109 429Q82 429 66 447T50 491Q50 562 103 614T235 666Q326 666 387 610T449 465Q449 422 429 383T381 315T301 241Q265 210 201 149L142 93L218 92Q375 92 385 97Q392 99 409 186V189H449V186Q448 183 436 95T421 3V0H50V19V31Q50 38 56 46T86 81Q115 113 136 137Q145 147 170 174T204 211T233 244T261 278T284 308T305 340T320 369T333 401T340 431T343 464Q343 527 309 573T212 619Q179 619 154 602T119 569T109 550Q109 549 114 549Q132 549 151 535T170 489Q170 464 154 447T109 429Z\"></path></g></g></g></g></g></svg>", "Lmean": "<svg style=\"vertical-align: -0.566ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"22.075ex\" height=\"2.262ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -750 9757 1000\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"TeXAtom\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mi\"><path data-c=\"4C\" d=\"M62 -22T47 -22T32 -11Q32 -1 56 24T83 55Q113 96 138 172T180 320T234 473T323 609Q364 649 419 677T531 705Q559 705 578 696T604 671T615 645T618 623V611Q618 582 615 571T598 548Q581 531 558 520T518 509Q503 509 503 520Q503 523 505 536T507 560Q507 590 494 610T452 630Q423 630 410 617Q367 578 333 492T271 301T233 170Q211 123 204 112L198 103L224 102Q281 102 369 79T509 52H523Q535 64 544 87T579 128Q616 152 641 152Q656 152 656 142Q656 101 588 40T433 -22Q381 -22 289 1T156 28L141 29L131 20Q111 0 87 -11Z\"></path></g></g><g data-mml-node=\"mtext\" transform=\"translate(690,0)\"><path data-c=\"A0\" d=\"\"></path></g><g data-mml-node=\"mtext\" transform=\"translate(940,0)\"><path data-c=\"28\" d=\"M94 250Q94 319 104 381T127 488T164 576T202 643T244 695T277 729T302 750H315H319Q333 750 333 741Q333 738 316 720T275 667T226 581T184 443T167 250T184 58T225 -81T274 -167T316 -220T333 -241Q333 -250 318 -250H315H302L274 -226Q180 -141 137 -14T94 250Z\"></path><path data-c=\"6D\" d=\"M41 46H55Q94 46 102 60V68Q102 77 102 91T102 122T103 161T103 203Q103 234 103 269T102 328V351Q99 370 88 376T43 385H25V408Q25 431 27 431L37 432Q47 433 65 434T102 436Q119 437 138 438T167 441T178 442H181V402Q181 364 182 364T187 369T199 384T218 402T247 421T285 437Q305 442 336 442Q351 442 364 440T387 434T406 426T421 417T432 406T441 395T448 384T452 374T455 366L457 361L460 365Q463 369 466 373T475 384T488 397T503 410T523 422T546 432T572 439T603 442Q729 442 740 329Q741 322 741 190V104Q741 66 743 59T754 49Q775 46 803 46H819V0H811L788 1Q764 2 737 2T699 3Q596 3 587 0H579V46H595Q656 46 656 62Q657 64 657 200Q656 335 655 343Q649 371 635 385T611 402T585 404Q540 404 506 370Q479 343 472 315T464 232V168V108Q464 78 465 68T468 55T477 49Q498 46 526 46H542V0H534L510 1Q487 2 460 2T422 3Q319 3 310 0H302V46H318Q379 46 379 62Q380 64 380 200Q379 335 378 343Q372 371 358 385T334 402T308 404Q263 404 229 370Q202 343 195 315T187 232V168V108Q187 78 188 68T191 55T200 49Q221 46 249 46H265V0H257L234 1Q210 2 183 2T145 3Q42 3 33 0H25V46H41Z\" transform=\"translate(389,0)\"></path><path data-c=\"65\" d=\"M28 218Q28 273 48 318T98 391T163 433T229 448Q282 448 320 430T378 380T406 316T415 245Q415 238 408 231H126V216Q126 68 226 36Q246 30 270 30Q312 30 342 62Q359 79 369 104L379 128Q382 131 395 131H398Q415 131 415 121Q415 117 412 108Q393 53 349 21T250 -11Q155 -11 92 58T28 218ZM333 275Q322 403 238 411H236Q228 411 220 410T195 402T166 381T143 340T127 274V267H333V275Z\" transform=\"translate(1222,0)\"></path><path data-c=\"61\" d=\"M137 305T115 305T78 320T63 359Q63 394 97 421T218 448Q291 448 336 416T396 340Q401 326 401 309T402 194V124Q402 76 407 58T428 40Q443 40 448 56T453 109V145H493V106Q492 66 490 59Q481 29 455 12T400 -6T353 12T329 54V58L327 55Q325 52 322 49T314 40T302 29T287 17T269 6T247 -2T221 -8T190 -11Q130 -11 82 20T34 107Q34 128 41 147T68 188T116 225T194 253T304 268H318V290Q318 324 312 340Q290 411 215 411Q197 411 181 410T156 406T148 403Q170 388 170 359Q170 334 154 320ZM126 106Q126 75 150 51T209 26Q247 26 276 49T315 109Q317 116 318 175Q318 233 317 233Q309 233 296 232T251 223T193 203T147 166T126 106Z\" transform=\"translate(1666,0)\"></path><path data-c=\"6E\" d=\"M41 46H55Q94 46 102 60V68Q102 77 102 91T102 122T103 161T103 203Q103 234 103 269T102 328V351Q99 370 88 376T43 385H25V408Q25 431 27 431L37 432Q47 433 65 434T102 436Q119 437 138 438T167 441T178 442H181V402Q181 364 182 364T187 369T199 384T218 402T247 421T285 437Q305 442 336 442Q450 438 463 329Q464 322 464 190V104Q464 66 466 59T477 49Q498 46 526 46H542V0H534L510 1Q487 2 460 2T422 3Q319 3 310 0H302V46H318Q379 46 379 62Q380 64 380 200Q379 335 378 343Q372 371 358 385T334 402T308 404Q263 404 229 370Q202 343 195 315T187 232V168V108Q187 78 188 68T191 55T200 49Q221 46 249 46H265V0H257L234 1Q210 2 183 2T145 3Q42 3 33 0H25V46H41Z\" transform=\"translate(2166,0)\"></path><path data-c=\"20\" d=\"\" transform=\"translate(2722,0)\"></path><path data-c=\"6F\" d=\"M28 214Q28 309 93 378T250 448Q340 448 405 380T471 215Q471 120 407 55T250 -10Q153 -10 91 57T28 214ZM250 30Q372 30 372 193V225V250Q372 272 371 288T364 326T348 362T317 390T268 410Q263 411 252 411Q222 411 195 399Q152 377 139 338T126 246V226Q126 130 145 91Q177 30 250 30Z\" transform=\"translate(2972,0)\"></path><path data-c=\"76\" d=\"M338 431Q344 429 422 429Q479 429 503 431H508V385H497Q439 381 423 345Q421 341 356 172T288 -2Q283 -11 263 -11Q244 -11 239 -2Q99 359 98 364Q93 378 82 381T43 385H19V431H25L33 430Q41 430 53 430T79 430T104 429T122 428Q217 428 232 431H240V385H226Q187 384 184 370Q184 366 235 234L286 102L377 341V349Q377 363 367 372T349 383T335 385H331V431H338Z\" transform=\"translate(3472,0)\"></path><path data-c=\"65\" d=\"M28 218Q28 273 48 318T98 391T163 433T229 448Q282 448 320 430T378 380T406 316T415 245Q415 238 408 231H126V216Q126 68 226 36Q246 30 270 30Q312 30 342 62Q359 79 369 104L379 128Q382 131 395 131H398Q415 131 415 121Q415 117 412 108Q393 53 349 21T250 -11Q155 -11 92 58T28 218ZM333 275Q322 403 238 411H236Q228 411 220 410T195 402T166 381T143 340T127 274V267H333V275Z\" transform=\"translate(4000,0)\"></path><path data-c=\"72\" d=\"M36 46H50Q89 46 97 60V68Q97 77 97 91T98 122T98 161T98 203Q98 234 98 269T98 328L97 351Q94 370 83 376T38 385H20V408Q20 431 22 431L32 432Q42 433 60 434T96 436Q112 437 131 438T160 441T171 442H174V373Q213 441 271 441H277Q322 441 343 419T364 373Q364 352 351 337T313 322Q288 322 276 338T263 372Q263 381 265 388T270 400T273 405Q271 407 250 401Q234 393 226 386Q179 341 179 207V154Q179 141 179 127T179 101T180 81T180 66V61Q181 59 183 57T188 54T193 51T200 49T207 48T216 47T225 47T235 46T245 46H276V0H267Q249 3 140 3Q37 3 28 0H20V46H36Z\" transform=\"translate(4444,0)\"></path><path data-c=\"20\" d=\"\" transform=\"translate(4836,0)\"></path><path data-c=\"61\" d=\"M137 305T115 305T78 320T63 359Q63 394 97 421T218 448Q291 448 336 416T396 340Q401 326 401 309T402 194V124Q402 76 407 58T428 40Q443 40 448 56T453 109V145H493V106Q492 66 490 59Q481 29 455 12T400 -6T353 12T329 54V58L327 55Q325 52 322 49T314 40T302 29T287 17T269 6T247 -2T221 -8T190 -11Q130 -11 82 20T34 107Q34 128 41 147T68 188T116 225T194 253T304 268H318V290Q318 324 312 340Q290 411 215 411Q197 411 181 410T156 406T148 403Q170 388 170 359Q170 334 154 320ZM126 106Q126 75 150 51T209 26Q247 26 276 49T315 109Q317 116 318 175Q318 233 317 233Q309 233 296 232T251 223T193 203T147 166T126 106Z\" transform=\"translate(5086,0)\"></path><path data-c=\"6E\" d=\"M41 46H55Q94 46 102 60V68Q102 77 102 91T102 122T103 161T103 203Q103 234 103 269T102 328V351Q99 370 88 376T43 385H25V408Q25 431 27 431L37 432Q47 433 65 434T102 436Q119 437 138 438T167 441T178 442H181V402Q181 364 182 364T187 369T199 384T218 402T247 421T285 437Q305 442 336 442Q450 438 463 329Q464 322 464 190V104Q464 66 466 59T477 49Q498 46 526 46H542V0H534L510 1Q487 2 460 2T422 3Q319 3 310 0H302V46H318Q379 46 379 62Q380 64 380 200Q379 335 378 343Q372 371 358 385T334 402T308 404Q263 404 229 370Q202 343 195 315T187 232V168V108Q187 78 188 68T191 55T200 49Q221 46 249 46H265V0H257L234 1Q210 2 183 2T145 3Q42 3 33 0H25V46H41Z\" transform=\"translate(5586,0)\"></path><path data-c=\"63\" d=\"M370 305T349 305T313 320T297 358Q297 381 312 396Q317 401 317 402T307 404Q281 408 258 408Q209 408 178 376Q131 329 131 219Q131 137 162 90Q203 29 272 29Q313 29 338 55T374 117Q376 125 379 127T395 129H409Q415 123 415 120Q415 116 411 104T395 71T366 33T318 2T249 -11Q163 -11 99 53T34 214Q34 318 99 383T250 448T370 421T404 357Q404 334 387 320Z\" transform=\"translate(6142,0)\"></path><path data-c=\"68\" d=\"M41 46H55Q94 46 102 60V68Q102 77 102 91T102 124T102 167T103 217T103 272T103 329Q103 366 103 407T103 482T102 542T102 586T102 603Q99 622 88 628T43 637H25V660Q25 683 27 683L37 684Q47 685 66 686T103 688Q120 689 140 690T170 693T181 694H184V367Q244 442 328 442Q451 442 463 329Q464 322 464 190V104Q464 66 466 59T477 49Q498 46 526 46H542V0H534L510 1Q487 2 460 2T422 3Q319 3 310 0H302V46H318Q379 46 379 62Q380 64 380 200Q379 335 378 343Q372 371 358 385T334 402T308 404Q263 404 229 370Q202 343 195 315T187 232V168V108Q187 78 188 68T191 55T200 49Q221 46 249 46H265V0H257L234 1Q210 2 183 2T145 3Q42 3 33 0H25V46H41Z\" transform=\"translate(6586,0)\"></path><path data-c=\"6F\" d=\"M28 214Q28 309 93 378T250 448Q340 448 405 380T471 215Q471 120 407 55T250 -10Q153 -10 91 57T28 214ZM250 30Q372 30 372 193V225V250Q372 272 371 288T364 326T348 362T317 390T268 410Q263 411 252 411Q222 411 195 399Q152 377 139 338T126 246V226Q126 130 145 91Q177 30 250 30Z\" transform=\"translate(7142,0)\"></path><path data-c=\"72\" d=\"M36 46H50Q89 46 97 60V68Q97 77 97 91T98 122T98 161T98 203Q98 234 98 269T98 328L97 351Q94 370 83 376T38 385H20V408Q20 431 22 431L32 432Q42 433 60 434T96 436Q112 437 131 438T160 441T171 442H174V373Q213 441 271 441H277Q322 441 343 419T364 373Q364 352 351 337T313 322Q288 322 276 338T263 372Q263 381 265 388T270 400T273 405Q271 407 250 401Q234 393 226 386Q179 341 179 207V154Q179 141 179 127T179 101T180 81T180 66V61Q181 59 183 57T188 54T193 51T200 49T207 48T216 47T225 47T235 46T245 46H276V0H267Q249 3 140 3Q37 3 28 0H20V46H36Z\" transform=\"translate(7642,0)\"></path><path data-c=\"73\" d=\"M295 316Q295 356 268 385T190 414Q154 414 128 401Q98 382 98 349Q97 344 98 336T114 312T157 287Q175 282 201 278T245 269T277 256Q294 248 310 236T342 195T359 133Q359 71 321 31T198 -10H190Q138 -10 94 26L86 19L77 10Q71 4 65 -1L54 -11H46H42Q39 -11 33 -5V74V132Q33 153 35 157T45 162H54Q66 162 70 158T75 146T82 119T101 77Q136 26 198 26Q295 26 295 104Q295 133 277 151Q257 175 194 187T111 210Q75 227 54 256T33 318Q33 357 50 384T93 424T143 442T187 447H198Q238 447 268 432L283 424L292 431Q302 440 314 448H322H326Q329 448 335 442V310L329 304H301Q295 310 295 316Z\" transform=\"translate(8034,0)\"></path><path data-c=\"29\" d=\"M60 749L64 750Q69 750 74 750H86L114 726Q208 641 251 514T294 250Q294 182 284 119T261 12T224 -76T186 -143T145 -194T113 -227T90 -246Q87 -249 86 -250H74Q66 -250 63 -250T58 -247T55 -238Q56 -237 66 -225Q221 -64 221 250T66 725Q56 737 55 738Q55 746 60 749Z\" transform=\"translate(8428,0)\"></path></g></g></g></svg>"};
  const NS = "http://www.w3.org/2000/svg", svg = d.querySelector(".gmd-svg"), read = d.querySelector(".gmd-read"), slider = d.querySelector(".nx-temp input"), tauOut = d.querySelector(".nx-temp output");
  const el = (tag, at, par) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); (par || svg).appendChild(e); return e; };
  const txt = (x, y, t, cls, par) => { const e = el("text", { x, y, class: cls || "" }, par); e.textContent = t; return e; };
  const math = (key, x, y, fs, par, anchor, color) => {
    const g0 = el("g", { class: "gmd-mj" }, par); g0.innerHTML = MJ[key]; const m = g0.querySelector("svg");
    const [, my, w, h] = m.getAttribute("viewBox").split(/\s+/).map(Number); const W = w / 1000 * fs, H = h / 1000 * fs;
    m.removeAttribute("style"); m.setAttribute("width", W); m.setAttribute("height", H);
    m.setAttribute("x", anchor === "end" ? x - W : anchor === "middle" ? x - W / 2 : x); m.setAttribute("y", y + my / 1000 * fs);
    if (color) g0.style.color = color; g0.W = W; return g0; };
  const g = (from, to, cls) => el("g", { "data-from": from, "data-to": to || 9, class: cls || "" });
  /* data: 4 images, 2 views each */
  const V = 8, COL = ["#2563eb", "#dc2626", "#16a34a", "#9333ea"], img = (i) => i >> 1, pos = (i) => i ^ 1, AN = 0;
  const A0 = [20, 58, 105, 170, 140, 235, 280, 338], A1 = [20, 32, 110, 122, 200, 212, 290, 302];
  const CROPS = [[40, 40], [250, 60], [60, 260], [280, 290]];
  const rad = (a) => a * Math.PI / 180;
  const sims = (A) => A.map((a) => A.map((b) => Math.cos(rad(a - b))));
  const probs = (S, i, tau) => { const e = S[i].map((v, k) => k === i ? 0 : Math.exp(v / tau)), z = e.reduce((a, b) => a + b, 0); return e.map((v) => v / z); };
  const lossAll = (S, tau) => [...Array(V).keys()].map((i) => -Math.log(probs(S, i, tau)[pos(i)]));
  let tau = .1, A = A0.slice();
  /* defs */
  const defs = el("defs", {});
  defs.innerHTML = '<filter id="nx-aug1"><feColorMatrix type="hueRotate" values="28"/><feComponentTransfer><feFuncR type="linear" slope="1.12"/><feFuncG type="linear" slope="1.05"/></feComponentTransfer></filter>'
    + '<filter id="nx-aug2"><feColorMatrix type="saturate" values=".25"/></filter>'
    + '<pattern id="nx-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#eef0f4"/><path d="M0 0V6" stroke="#c9ced8" stroke-width="2.4"/></pattern>'
    + '<linearGradient id="nx-cos" x1="0" x2="1"><stop offset="0" stop-color="hsl(215 70% 50%)"/><stop offset=".5" stop-color="#fbfbfd"/><stop offset="1" stop-color="hsl(24 85% 46%)"/></linearGradient>'
    + '<marker id="nx-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#64748b"/></marker>';
  const cmap = (v) => v >= 0 ? `hsl(24 85% ${97 - v * 52}%)` : `hsl(215 70% ${97 + v * 47}%)`;
  /* 1. tiles */
  const TX = 20, TY = 68, TS = 48, G1 = g(1);
  txt(TX, 36, "Batch", "lbl", G1); txt(TX, 54, "N = 4 images", "sm", G1);
  const tiles = [];
  for (let i = 0; i < V; i++) { const r = img(i), c = i & 1, x = TX + c * 56, y = TY + r * 58, tg = el("g", { class: "nx-tile" }, G1);
    const cp = el("clipPath", { id: `nx-t${i}` }, defs); el("rect", { x, y, width: TS, height: TS, rx: 6 }, cp);
    const cg = el("g", { "clip-path": `url(#nx-t${i})` }, tg);
    const sv = el("svg", { x, y, width: TS, height: TS, viewBox: `${CROPS[r][0] + (c ? 18 : 0)} ${CROPS[r][1] + (c ? 10 : 0)} ${c ? 120 : 150} ${c ? 120 : 150}`, preserveAspectRatio: "xMidYMid slice", style: "overflow:hidden" }, cg);
    el("image", { href: "dino-wsi-patch.jpg", width: 480, height: 480, filter: c ? `url(#nx-aug${1 + (r & 1)})` : "" }, sv);
    el("rect", { x: x - 1.5, y: y - 1.5, width: TS + 3, height: TS + 3, rx: 7, fill: "none", stroke: COL[r], "stroke-width": 3.5, "stroke-dasharray": c ? "6 4" : "none", class: "nx-tb" }, tg);
    const n = txt(x + TS - 5, y + TS - 6, i + 1, "sm gmd-onimg", tg); n.setAttribute("text-anchor", "end"); tiles.push(tg); }
  /* sphere */
  const CX = 238, CY = 176, R = 82, GS = g(1);
  txt(162, 36, "Embeddings z", "lbl", GS); txt(162, 54, "filled: view 1, ring: view 2", "sm", GS);
  el("circle", { cx: CX, cy: CY, r: R, class: "nx-sph" }, GS); el("ellipse", { cx: CX, cy: CY, rx: R, ry: R * .24, class: "nx-eq" }, GS);
  const spokes = el("g", {}, GS), sp = []; for (let k = 0; k < V; k++) { const l = el("line", { class: "nx-spoke" }, spokes); l.style.opacity = 0; sp.push(l); }
  const pts = [], labs = [];
  for (let i = 0; i < V; i++) { const c = COL[img(i)]; const pg = el("g", { class: "nx-pt" }, GS);
    el("circle", { r: 10, class: "nx-halo" }, pg); el("circle", { r: 6, fill: i & 1 ? "#fff" : c, stroke: c, "stroke-width": i & 1 ? 2.6 : 1.5 }, pg); pts.push(pg); labs.push(txt(0, 0, i + 1, "sm mid nx-lab", GS)); }
  const place = (Ang, fly) => Ang.forEach((a, i) => { let x = CX + R * Math.cos(rad(a)), y = CY - R * Math.sin(rad(a));
    if (fly !== undefined) { const r = img(i), c = i & 1, sx = TX + c * 56 + TS / 2, sy = TY + r * 58 + TS / 2, q = Math.max(0, Math.min(1, fly * 1.6 - i * .08)), e = 1 - (1 - q) ** 3; x = sx + (x - sx) * e; y = sy + (y - sy) * e; labs[i].style.opacity = q >= 1 ? 1 : 0; }
    pts[i].setAttribute("transform", `translate(${x} ${y})`); labs[i].setAttribute("x", CX + (R + 16) * Math.cos(rad(a))); labs[i].setAttribute("y", CY - (R + 16) * Math.sin(rad(a)) + 4); });
  /* 2. similarity matrix */
  const MX = 398, MY = 72, C = 22, GM = g(2);
  txt(MX, 36, "Cosine similarity", "lbl", GM); txt(MX, 54, "row: anchor; column: candidate", "sm", GM);
  const cells = [];
  for (let i = 0; i < V; i++) { cells.push([]); const c = COL[img(i)];
    el("circle", { cx: MX - 11, cy: MY + i * C + C / 2 - 1, r: 4.5, fill: i & 1 ? "#fff" : c, stroke: c, "stroke-width": i & 1 ? 2 : 1 }, GM);
    el("circle", { cx: MX + i * C + C / 2 - 1, cy: MY - 10, r: 4.5, fill: i & 1 ? "#fff" : c, stroke: c, "stroke-width": i & 1 ? 2 : 1 }, GM);
    for (let k = 0; k < V; k++) cells[i].push(el("rect", { x: MX + k * C, y: MY + i * C, width: C - 2, height: C - 2, rx: 3, fill: i === k ? "url(#nx-hatch)" : "#f3f4f6", class: "nx-cell" }, GM)); }
  for (let i = 0; i < V; i++) el("rect", { x: MX + pos(i) * C - 1.5, y: MY + i * C - 1.5, width: C + 1, height: C + 1, rx: 4, class: "nx-posring" }, GM);
  const rowHL = el("rect", { x: MX - 20, y: MY - 3, width: V * C + 23, height: C + 2, rx: 6, class: "nx-row", opacity: 0 }, GM);
  const cellHL = el("rect", { width: C + 1, height: C + 1, rx: 4, class: "nx-cellhl", opacity: 0 }, GM);
  /* legend + colour bar (right column) */
  const LX = 604, GL = g(2);
  el("rect", { x: LX, y: MY, width: 16, height: 16, rx: 4, fill: "#fff", class: "nx-posring" }, GL); txt(LX + 24, MY + 13, "positive: same image", "sm", GL);
  el("rect", { x: LX, y: MY + 26, width: 16, height: 16, rx: 4, fill: cmap(.4) }, GL); txt(LX + 24, MY + 39, "negative: other image", "sm", GL);
  el("rect", { x: LX, y: MY + 52, width: 16, height: 16, rx: 4, fill: "url(#nx-hatch)" }, GL); txt(LX + 24, MY + 65, "self: excluded", "sm", GL);
  txt(LX, MY + 104, "cosine", "sm", GL); el("rect", { x: LX, y: MY + 110, width: 136, height: 10, rx: 3, fill: "url(#nx-cos)" }, GL);
  [["−1", 0], ["0", 68], ["1", 136]].forEach(([t, x]) => txt(LX + x, MY + 134, t, "sm mid", GL));
  /* 4. softmax bars under the matrix */
  const BY = 396, BH = 100, GB = g(4);
  txt(MX, BY - BH - 14, "Softmax over row 1, anchor excluded", "sm", GB);
  el("path", { d: `M${MX - 4} ${BY}H${MX + V * C}`, class: "gmd-axis" }, GB);
  const bars = [], bv = [];
  for (let k = 0; k < V; k++) { bars.push(el("rect", { x: MX + k * C + 3, y: BY, width: C - 8, height: 0, rx: 3, class: "nx-bar" + (k === pos(AN) ? " pos" : "") }, GB)); bv.push(txt(MX + k * C + C / 2 - 1, BY - 4, "", "sm mid nx-bv", GB)); }
  txt(MX + AN * C + C / 2 - 1, BY - 6, "×", "sm mid", GB);
  const pBig = txt(LX, BY - 50, "", "nx-big", GB); math("pij", LX, BY - 80, 15, GB, null, "#166534");
  /* 5. -log curve (bottom left) */
  const PX0 = 56, PX1 = 352, PY0 = 330, PY1 = 492, LMAX = 5, GC = g(5, 5);
  const px = (p) => PX0 + p * (PX1 - PX0), py = (l) => PY1 - Math.min(l, LMAX) / LMAX * (PY1 - PY0);
  el("path", { d: `M${PX0} ${PY0 - 6}V${PY1}H${PX1}`, class: "gmd-axis" }, GC);
  let cv = ""; for (let k = 1; k <= 160; k++) { const p = .005 + .995 * k / 160; cv += (k === 1 ? "M" : "L") + px(p).toFixed(1) + " " + py(-Math.log(p)).toFixed(1); }
  el("path", { d: cv, class: "nx-curve" }, GC);
  [0, .5, 1].forEach((p) => txt(px(p), PY1 + 16, p, "sm mid", GC)); [0, 1, 2, 3, 4, 5].forEach((l) => txt(PX0 - 8, py(l) + 4, l, "sm", GC).setAttribute("text-anchor", "end"));
  math("nlog", PX0 + 10, PY0 + 6, 15, GC); math("pax", PX1 + 8, PY1 + 4, 14, GC);
  const guideV = el("path", { class: "nx-guide" }, GC), guideH = el("path", { class: "nx-guide" }, GC), cdot = el("circle", { r: 6.5, class: "nx-cdot" }, GC);
  /* 6. mean loss during training (bottom left) */
  const GA = g(6, 6); el("path", { d: `M${PX0} ${PY0 - 6}V${PY1}H${PX1}`, class: "gmd-axis" }, GA);
  math("Lmean", PX0 + 10, PY0 + 6, 15, GA); txt(PX1, PY1 + 16, "training", "sm", GA).setAttribute("text-anchor", "end");
  const tCurve = el("polyline", { class: "nx-tcurve", points: "" }, GA), tDot = el("circle", { r: 6, class: "nx-cdot" }, GA);
  const t0Lab = txt(PX0 + 8, 0, "", "sm nx-tl", GA), t1Lab = txt(0, 0, "", "sm nx-tl", GA);
  const Lat = (e) => { const Ae = A0.map((a, i) => a + (A1[i] - a) * e), Ls = lossAll(sims(Ae), tau); return Ls.reduce((x, y) => x + y, 0) / V; };
  let eNow = 0;
  const drawTrain = (eMax) => { const L0 = Lat(0), top = Math.max(L0 * 1.12, .5), pts = [];
    for (let k = 0; k <= 60; k++) { const e = eMax * k / 60; pts.push([PX0 + 4 + (PX1 - PX0 - 10) * e, PY1 - Lat(e) / top * (PY1 - PY0 - 14)]); }
    tCurve.setAttribute("points", pts.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" ")); const [x, y] = pts[pts.length - 1]; tDot.setAttribute("cx", x); tDot.setAttribute("cy", y);
    t0Lab.setAttribute("y", pts[0][1] - 8); t0Lab.textContent = L0.toFixed(2); t1Lab.setAttribute("x", Math.min(x + 8, PX1 - 30)); t1Lab.setAttribute("y", y - 10); t1Lab.textContent = eMax > .02 ? Lat(eMax).toFixed(2) : ""; return Lat(eMax); };
  /* state */
  let timers = [], raf = 0, cur = 1;
  const stop = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); };
  const later = (ms, f) => timers.push(setTimeout(f, ms));
  const show = (s) => svg.querySelectorAll("[data-from]").forEach((e) => { e.style.opacity = (s >= +e.dataset.from && s <= +e.dataset.to) ? 1 : 0; });
  const paintM = (S, n) => { for (let i = 0; i < V; i++) for (let k = 0; k < V; k++) if (i !== k) cells[i][k].setAttribute("fill", n === undefined || i * V + k < n ? cmap(S[i][k]) : "#f3f4f6"); };
  const drawBars = (S) => { const P = probs(S, AN, tau), m = Math.max(...P), hn = P.reduce((b, v, k) => (k !== AN && k !== pos(AN) && v > P[b] ? k : b), pos(AN) === 1 ? 2 : 1);
    P.forEach((v, k) => { if (k === AN) { bars[k].setAttribute("height", 0); bv[k].textContent = ""; return; } const h = v * BH; bars[k].setAttribute("y", BY - h); bars[k].setAttribute("height", h);
      bv[k].setAttribute("y", BY - h - 5); bv[k].textContent = k === pos(AN) ? (v >= .995 ? "1.00" : v < .01 ? "<.01" : v.toFixed(2)) : k === hn && v >= .01 ? v.toFixed(2) : ""; });
    pBig.textContent = "= " + P[pos(AN)].toFixed(2); return P[pos(AN)]; };
  const drawCurve = (p) => { const x = px(p), y = py(-Math.log(p)); cdot.setAttribute("cx", x); cdot.setAttribute("cy", y); guideV.setAttribute("d", `M${x} ${PY1}V${y}`); guideH.setAttribute("d", `M${PX0} ${y}H${x}`); };
  const drawLoss = (S) => { const Ls = lossAll(S, tau), mx = Math.max(LMAX, ...Ls);
    Ls.forEach((l, i) => { const h = Math.min(l, LMAX) / LMAX * (PY1 - PY0); lb[i].setAttribute("y", PY1 - h); lb[i].setAttribute("height", h); });
    const L = Ls.reduce((a, b) => a + b, 0) / V, y = py(L); meanL.setAttribute("d", `M${PX0} ${y}H${PX1}`); const m = meanT.querySelector("svg"); m.setAttribute("x", PX1 - (+m.getAttribute("width"))); m.setAttribute("y", y - 22); return L; };
  const spokesOn = (Ang, on) => sp.forEach((l, k) => { if (!on || k === AN) { l.style.opacity = 0; return; }
    const a = Ang[AN], b = Ang[k]; l.setAttribute("x1", CX + R * Math.cos(rad(a))); l.setAttribute("y1", CY - R * Math.sin(rad(a))); l.setAttribute("x2", CX + R * Math.cos(rad(b))); l.setAttribute("y2", CY - R * Math.sin(rad(b)));
    l.style.opacity = ""; l.classList.toggle("pos", k === pos(AN)); });
  const hiRow = (on) => { rowHL.setAttribute("opacity", on ? 1 : 0); rowHL.setAttribute("y", MY + AN * C - 3); pts.forEach((p, i) => p.classList.toggle("on", on && i === AN)); };
  const I = (s) => `<i>${s}</i>`, sb = (a, b) => `${a}<sub>${b}</sub>`, nv = (v) => `<b>${v}</b>`, T = `<i>τ</i>`;
  const say = (a, b) => { read.innerHTML = `<span class="gmd-k">${a}</span><span class="gmd-m2">${b}</span>`; };
  const sayP = (S) => { const P = probs(S, AN, tau)[pos(AN)];
    if (cur === 4) say(`Softmax over the 7 candidates, ${T} = ${tau.toFixed(2)}`, `${sb(I("p"), "1,2")} = exp(${sb(I("s"), "1,2")}/${T}) / Σ<sub><i>k</i>≠1</sub> exp(${sb(I("s"), "1,<i>k</i>")}/${T}) = ${nv(P.toFixed(3))}`);
    if (cur === 5) say(`The pair loss, ${T} = ${tau.toFixed(2)}`, `${sb("ℓ", "1,2")} = −log ${sb(I("p"), "1,2")} = −log ${P.toFixed(3)} = ${nv((-Math.log(P)).toFixed(2))}`); };
  const refresh = () => { tauOut.textContent = tau.toFixed(2); if (cur === 4 || cur === 5) { const S = sims(A); const p = drawBars(S); drawCurve(p); sayP(S); } if (cur === 6) { const S = sims(A); drawBars(S); const L = drawTrain(eNow); say(`Mean loss at ${T} = ${tau.toFixed(2)}`, `ℒ: ${Lat(0).toFixed(2)} → ${nv(L.toFixed(2))}`); } };
  slider.addEventListener("input", () => { tau = +slider.value; refresh(); });
  const step = (s) => {
    stop(); cur = s; d.dataset.s = s;
    d.querySelectorAll(".gmd-steps button").forEach((b) => { b.setAttribute("aria-current", +b.dataset.s === s ? "step" : "false"); b.classList.toggle("done", +b.dataset.s < s); });
    d.style.setProperty("--gmd-p", (s - 1) / 5);
    d.querySelector('[data-a="next"]').textContent = s === 6 ? "Done" : "Next →";
    show(s); A = A0.slice(); place(A); labs.forEach((l) => l.style.opacity = 1); cellHL.setAttribute("opacity", 0); hiRow(s >= 3); spokesOn(A, s >= 3); eNow = 0;
    tiles.forEach((t) => t.classList.remove("on"));
    const S = sims(A);
    if (s === 1) { paintM(S, 0); const T0 = performance.now();
      const frame = (t) => { const u = Math.min(1, (t - T0) / 2200); place(A, u); if (u < 1) raf = requestAnimationFrame(frame); else { let i = 0; const tick = () => { tiles.forEach((tg, k) => tg.classList.toggle("on", img(k) === i)); pts.forEach((p, k) => p.classList.toggle("on", img(k) === i));
          say(`Image ${i + 1} gives views ${2 * i + 1} and ${2 * i + 2}`, `two random augmentations, one encoder: ${sb(I("z"), 2 * i + 1)}, ${sb(I("z"), 2 * i + 2)}`); i = (i + 1) % 4; later(1300, tick); }; tick(); } };
      say("Encode both views of every image", "each embedding is ℓ2-normalized onto the sphere"); raf = requestAnimationFrame(frame); return; }
    if (s === 2) { paintM(S, 0); let n = 0; const tick = () => { const i = Math.floor(n / V), k = n % V; paintM(S, n + 1);
        cellHL.setAttribute("opacity", 1); cellHL.setAttribute("x", MX + k * C - 1.5); cellHL.setAttribute("y", MY + i * C - 1.5);
        say(i === k ? `Row ${i + 1}, column ${k + 1}: the view itself` : `Row ${i + 1}, column ${k + 1}${pos(i) === k ? ": the positive" : ""}`, i === k ? "excluded from the softmax" : `${sb(I("s"), `${i + 1},${k + 1}`)} = ${sb(I("z"), i + 1)}<sup>⊤</sup>${sb(I("z"), k + 1)} = ${nv(S[i][k].toFixed(2).replace("-", "−"))}`);
        n++; if (n < V * V) later(n < 10 ? 520 : 60, tick); else { cellHL.setAttribute("opacity", 0); say("All 8 × 8 similarities", "the diagonal is excluded; positives are outlined"); } };
      tick(); return; }
    paintM(S);
    if (s === 3) { say("Anchor 1: one positive, six negatives", `positive: view 2 (${sb(I("s"), "1,2")} = ${nv(S[0][1].toFixed(2))}); hardest negative: view 8 (${sb(I("s"), "1,8")} = ${nv(S[0][7].toFixed(2))})`); return; }
    if (s === 4 || s === 5) { refresh(); return; }
    if (s === 6) { drawBars(S); const L0 = drawTrain(0); say("Average over all 8 anchors", `ℒ = (1/2<i>N</i>) Σ<sub><i>i</i></sub> ${sb("ℓ", "<i>i</i>,<i>j</i>(<i>i</i>)")} = ${nv(L0.toFixed(2))}`);
      later(1400, () => { const T0 = performance.now(), TT = 4200;
        const frame = (t) => { const u = Math.min(1, (t - T0) / TT), e = u < .5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2; eNow = e; A = A0.map((a, i) => a + (A1[i] - a) * e); place(A); spokesOn(A, true); const S2 = sims(A); paintM(S2); drawBars(S2); const L = drawTrain(e);
          say(u < 1 ? "Training: pull positives together, push other images apart" : "Each view now finds its own pair", `ℒ: ${L0.toFixed(2)} → ${nv(L.toFixed(2))} &nbsp; at ${T} = ${tau.toFixed(2)}`);
          if (u < 1) raf = requestAnimationFrame(frame); };
        raf = requestAnimationFrame(frame); }); }
  };
  const go = (s) => step(Math.max(1, Math.min(6, s)));
  d.querySelectorAll(".gmd-steps button").forEach((b) => b.addEventListener("click", () => go(+b.dataset.s)));
  d.querySelector('[data-a="prev"]').addEventListener("click", () => go(cur - 1));
  d.querySelector('[data-a="next"]').addEventListener("click", () => { if (cur === 6) d.close(); else go(cur + 1); });
  d.querySelector('[data-a="play"]').addEventListener("click", () => go(cur));
  const open = () => { tau = .1; slider.value = tau; tauOut.textContent = tau.toFixed(2); d.showModal(); go(1); };
  d.addEventListener("keydown", (e) => { if (e.target === slider) { if (e.key !== "Escape") e.stopPropagation(); return; } if (e.key === "ArrowRight") go(cur + 1); if (e.key === "ArrowLeft") go(cur - 1); if (e.key !== "Escape") e.stopPropagation(); });
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("close", stop);
  return open;
}

/* IJQ:DIALOG I-JEPA predictor queries, step by step */
function initializeIjq(d) {
  const MJ = {"pk": "<svg style=\"vertical-align: -0.666ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"1.985ex\" height=\"1.666ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -442 877.3 736.2\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"mi\"><path data-c=\"1D45D\" d=\"M23 287Q24 290 25 295T30 317T40 348T55 381T75 411T101 433T134 442Q209 442 230 378L240 387Q302 442 358 442Q423 442 460 395T497 281Q497 173 421 82T249 -10Q227 -10 210 -4Q199 1 187 11T168 28L161 36Q160 35 139 -51T118 -138Q118 -144 126 -145T163 -148H188Q194 -155 194 -157T191 -175Q188 -187 185 -190T172 -194Q170 -194 161 -194T127 -193T65 -192Q-5 -192 -24 -194H-32Q-39 -187 -39 -183Q-37 -156 -26 -148H-6Q28 -147 33 -136Q36 -130 94 103T155 350Q156 355 156 364Q156 405 131 405Q109 405 94 377T71 316T59 280Q57 278 43 278H29Q23 284 23 287ZM178 102Q200 26 252 26Q282 26 310 49T356 107Q374 141 392 215T411 325V331Q411 405 350 405Q339 405 328 402T306 393T286 380T269 365T254 350T243 336T235 326L232 322Q232 321 229 308T218 264T204 212Q178 106 178 102Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(536,-150) scale(0.707)\"><path data-c=\"1D457\" d=\"M297 596Q297 627 318 644T361 661Q378 661 389 651T403 623Q403 595 384 576T340 557Q322 557 310 567T297 596ZM288 376Q288 405 262 405Q240 405 220 393T185 362T161 325T144 293L137 279Q135 278 121 278H107Q101 284 101 286T105 299Q126 348 164 391T252 441Q253 441 260 441T272 442Q296 441 316 432Q341 418 354 401T367 348V332L318 133Q267 -67 264 -75Q246 -125 194 -164T75 -204Q25 -204 7 -183T-12 -137Q-12 -110 7 -91T53 -71Q70 -71 82 -81T95 -112Q95 -148 63 -167Q69 -168 77 -168Q111 -168 139 -140T182 -74L193 -32Q204 11 219 72T251 197T278 308T289 365Q289 372 288 376Z\"></path></g></g></g></g></svg>", "M": "<svg style=\"vertical-align: -0.025ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"1.986ex\" height=\"1.025ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -442 878 453\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D45A\" d=\"M21 287Q22 293 24 303T36 341T56 388T88 425T132 442T175 435T205 417T221 395T229 376L231 369Q231 367 232 367L243 378Q303 442 384 442Q401 442 415 440T441 433T460 423T475 411T485 398T493 385T497 373T500 364T502 357L510 367Q573 442 659 442Q713 442 746 415T780 336Q780 285 742 178T704 50Q705 36 709 31T724 26Q752 26 776 56T815 138Q818 149 821 151T837 153Q857 153 857 145Q857 144 853 130Q845 101 831 73T785 17T716 -10Q669 -10 648 17T627 73Q627 92 663 193T700 345Q700 404 656 404H651Q565 404 506 303L499 291L466 157Q433 26 428 16Q415 -11 385 -11Q372 -11 364 -4T353 8T350 18Q350 29 384 161L420 307Q423 322 423 345Q423 404 379 404H374Q288 404 229 303L222 291L189 157Q156 26 151 16Q138 -11 108 -11Q95 -11 87 -5T76 7T74 17Q74 30 112 181Q151 335 151 342Q154 357 154 369Q154 405 129 405Q107 405 92 377T69 316T57 280Q55 278 41 278H27Q21 284 21 287Z\"></path></g></g></g></svg>", "qk": "<svg style=\"vertical-align: -0.666ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"1.856ex\" height=\"1.666ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -442 820.3 736.2\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"mi\"><path data-c=\"1D45E\" d=\"M33 157Q33 258 109 349T280 441Q340 441 372 389Q373 390 377 395T388 406T404 418Q438 442 450 442Q454 442 457 439T460 434Q460 425 391 149Q320 -135 320 -139Q320 -147 365 -148H390Q396 -156 396 -157T393 -175Q389 -188 383 -194H370Q339 -192 262 -192Q234 -192 211 -192T174 -192T157 -193Q143 -193 143 -185Q143 -182 145 -170Q149 -154 152 -151T172 -148Q220 -148 230 -141Q238 -136 258 -53T279 32Q279 33 272 29Q224 -10 172 -10Q117 -10 75 30T33 157ZM352 326Q329 405 277 405Q242 405 210 374T160 293Q131 214 119 129Q119 126 119 118T118 106Q118 61 136 44T179 26Q233 26 290 98L298 109L352 326Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(479,-150) scale(0.707)\"><path data-c=\"1D457\" d=\"M297 596Q297 627 318 644T361 661Q378 661 389 651T403 623Q403 595 384 576T340 557Q322 557 310 567T297 596ZM288 376Q288 405 262 405Q240 405 220 393T185 362T161 325T144 293L137 279Q135 278 121 278H107Q101 284 101 286T105 299Q126 348 164 391T252 441Q253 441 260 441T272 442Q296 441 316 432Q341 418 354 401T367 348V332L318 133Q267 -67 264 -75Q246 -125 194 -164T75 -204Q25 -204 7 -183T-12 -137Q-12 -110 7 -91T53 -71Q70 -71 82 -81T95 -112Q95 -148 63 -167Q69 -168 77 -168Q111 -168 139 -140T182 -74L193 -32Q204 11 219 72T251 197T278 308T289 365Q289 372 288 376Z\"></path></g></g></g></g></svg>", "sx": "<svg style=\"vertical-align: -0.566ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"20.021ex\" height=\"2.262ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -750 8849.4 1000\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"mi\"><path data-c=\"1D467\" d=\"M347 338Q337 338 294 349T231 360Q211 360 197 356T174 346T162 335T155 324L153 320Q150 317 138 317Q117 317 117 325Q117 330 120 339Q133 378 163 406T229 440Q241 442 246 442Q271 442 291 425T329 392T367 375Q389 375 411 408T434 441Q435 442 449 442H462Q468 436 468 434Q468 430 463 420T449 399T432 377T418 358L411 349Q368 298 275 214T160 106L148 94L163 93Q185 93 227 82T290 71Q328 71 360 90T402 140Q406 149 409 151T424 153Q443 153 443 143Q443 138 442 134Q425 72 376 31T278 -11Q252 -11 232 6T193 40T155 57Q111 57 76 -3Q70 -11 59 -11H54H41Q35 -5 35 -2Q35 13 93 84Q132 129 225 214T340 322Q352 338 347 338Z\"></path></g><g data-mml-node=\"TeXAtom\" transform=\"translate(498,-150) scale(0.707)\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mtext\"><path data-c=\"63\" d=\"M370 305T349 305T313 320T297 358Q297 381 312 396Q317 401 317 402T307 404Q281 408 258 408Q209 408 178 376Q131 329 131 219Q131 137 162 90Q203 29 272 29Q313 29 338 55T374 117Q376 125 379 127T395 129H409Q415 123 415 120Q415 116 411 104T395 71T366 33T318 2T249 -11Q163 -11 99 53T34 214Q34 318 99 383T250 448T370 421T404 357Q404 334 387 320Z\"></path><path data-c=\"74\" d=\"M27 422Q80 426 109 478T141 600V615H181V431H316V385H181V241Q182 116 182 100T189 68Q203 29 238 29Q282 29 292 100Q293 108 293 146V181H333V146V134Q333 57 291 17Q264 -10 221 -10Q187 -10 162 2T124 33T105 68T98 100Q97 107 97 248V385H18V422H27Z\" transform=\"translate(444,0)\"></path><path data-c=\"78\" d=\"M201 0Q189 3 102 3Q26 3 17 0H11V46H25Q48 47 67 52T96 61T121 78T139 96T160 122T180 150L226 210L168 288Q159 301 149 315T133 336T122 351T113 363T107 370T100 376T94 379T88 381T80 383Q74 383 44 385H16V431H23Q59 429 126 429Q219 429 229 431H237V385Q201 381 201 369Q201 367 211 353T239 315T268 274L272 270L297 304Q329 345 329 358Q329 364 327 369T322 376T317 380T310 384L307 385H302V431H309Q324 428 408 428Q487 428 493 431H499V385H492Q443 385 411 368Q394 360 377 341T312 257L296 236L358 151Q424 61 429 57T446 50Q464 46 499 46H516V0H510H502Q494 1 482 1T457 2T432 2T414 3Q403 3 377 3T327 1L304 0H295V46H298Q309 46 320 51T331 63Q331 65 291 120L250 175Q249 174 219 133T185 88Q181 83 181 74Q181 63 188 55T206 46Q208 46 208 23V0H201Z\" transform=\"translate(833,0)\"></path></g></g></g><g data-mml-node=\"mtext\" transform=\"translate(1510.4,0)\"><path data-c=\"A0\" d=\"\"></path></g><g data-mml-node=\"mtext\" transform=\"translate(1760.4,0)\"><path data-c=\"28\" d=\"M94 250Q94 319 104 381T127 488T164 576T202 643T244 695T277 729T302 750H315H319Q333 750 333 741Q333 738 316 720T275 667T226 581T184 443T167 250T184 58T225 -81T274 -167T316 -220T333 -241Q333 -250 318 -250H315H302L274 -226Q180 -141 137 -14T94 250Z\"></path><path data-c=\"63\" d=\"M370 305T349 305T313 320T297 358Q297 381 312 396Q317 401 317 402T307 404Q281 408 258 408Q209 408 178 376Q131 329 131 219Q131 137 162 90Q203 29 272 29Q313 29 338 55T374 117Q376 125 379 127T395 129H409Q415 123 415 120Q415 116 411 104T395 71T366 33T318 2T249 -11Q163 -11 99 53T34 214Q34 318 99 383T250 448T370 421T404 357Q404 334 387 320Z\" transform=\"translate(389,0)\"></path><path data-c=\"6F\" d=\"M28 214Q28 309 93 378T250 448Q340 448 405 380T471 215Q471 120 407 55T250 -10Q153 -10 91 57T28 214ZM250 30Q372 30 372 193V225V250Q372 272 371 288T364 326T348 362T317 390T268 410Q263 411 252 411Q222 411 195 399Q152 377 139 338T126 246V226Q126 130 145 91Q177 30 250 30Z\" transform=\"translate(833,0)\"></path><path data-c=\"6E\" d=\"M41 46H55Q94 46 102 60V68Q102 77 102 91T102 122T103 161T103 203Q103 234 103 269T102 328V351Q99 370 88 376T43 385H25V408Q25 431 27 431L37 432Q47 433 65 434T102 436Q119 437 138 438T167 441T178 442H181V402Q181 364 182 364T187 369T199 384T218 402T247 421T285 437Q305 442 336 442Q450 438 463 329Q464 322 464 190V104Q464 66 466 59T477 49Q498 46 526 46H542V0H534L510 1Q487 2 460 2T422 3Q319 3 310 0H302V46H318Q379 46 379 62Q380 64 380 200Q379 335 378 343Q372 371 358 385T334 402T308 404Q263 404 229 370Q202 343 195 315T187 232V168V108Q187 78 188 68T191 55T200 49Q221 46 249 46H265V0H257L234 1Q210 2 183 2T145 3Q42 3 33 0H25V46H41Z\" transform=\"translate(1333,0)\"></path><path data-c=\"74\" d=\"M27 422Q80 426 109 478T141 600V615H181V431H316V385H181V241Q182 116 182 100T189 68Q203 29 238 29Q282 29 292 100Q293 108 293 146V181H333V146V134Q333 57 291 17Q264 -10 221 -10Q187 -10 162 2T124 33T105 68T98 100Q97 107 97 248V385H18V422H27Z\" transform=\"translate(1889,0)\"></path><path data-c=\"65\" d=\"M28 218Q28 273 48 318T98 391T163 433T229 448Q282 448 320 430T378 380T406 316T415 245Q415 238 408 231H126V216Q126 68 226 36Q246 30 270 30Q312 30 342 62Q359 79 369 104L379 128Q382 131 395 131H398Q415 131 415 121Q415 117 412 108Q393 53 349 21T250 -11Q155 -11 92 58T28 218ZM333 275Q322 403 238 411H236Q228 411 220 410T195 402T166 381T143 340T127 274V267H333V275Z\" transform=\"translate(2278,0)\"></path><path data-c=\"78\" d=\"M201 0Q189 3 102 3Q26 3 17 0H11V46H25Q48 47 67 52T96 61T121 78T139 96T160 122T180 150L226 210L168 288Q159 301 149 315T133 336T122 351T113 363T107 370T100 376T94 379T88 381T80 383Q74 383 44 385H16V431H23Q59 429 126 429Q219 429 229 431H237V385Q201 381 201 369Q201 367 211 353T239 315T268 274L272 270L297 304Q329 345 329 358Q329 364 327 369T322 376T317 380T310 384L307 385H302V431H309Q324 428 408 428Q487 428 493 431H499V385H492Q443 385 411 368Q394 360 377 341T312 257L296 236L358 151Q424 61 429 57T446 50Q464 46 499 46H516V0H510H502Q494 1 482 1T457 2T432 2T414 3Q403 3 377 3T327 1L304 0H295V46H298Q309 46 320 51T331 63Q331 65 291 120L250 175Q249 174 219 133T185 88Q181 83 181 74Q181 63 188 55T206 46Q208 46 208 23V0H201Z\" transform=\"translate(2722,0)\"></path><path data-c=\"74\" d=\"M27 422Q80 426 109 478T141 600V615H181V431H316V385H181V241Q182 116 182 100T189 68Q203 29 238 29Q282 29 292 100Q293 108 293 146V181H333V146V134Q333 57 291 17Q264 -10 221 -10Q187 -10 162 2T124 33T105 68T98 100Q97 107 97 248V385H18V422H27Z\" transform=\"translate(3250,0)\"></path><path data-c=\"20\" d=\"\" transform=\"translate(3639,0)\"></path><path data-c=\"74\" d=\"M27 422Q80 426 109 478T141 600V615H181V431H316V385H181V241Q182 116 182 100T189 68Q203 29 238 29Q282 29 292 100Q293 108 293 146V181H333V146V134Q333 57 291 17Q264 -10 221 -10Q187 -10 162 2T124 33T105 68T98 100Q97 107 97 248V385H18V422H27Z\" transform=\"translate(3889,0)\"></path><path data-c=\"6F\" d=\"M28 214Q28 309 93 378T250 448Q340 448 405 380T471 215Q471 120 407 55T250 -10Q153 -10 91 57T28 214ZM250 30Q372 30 372 193V225V250Q372 272 371 288T364 326T348 362T317 390T268 410Q263 411 252 411Q222 411 195 399Q152 377 139 338T126 246V226Q126 130 145 91Q177 30 250 30Z\" transform=\"translate(4278,0)\"></path><path data-c=\"6B\" d=\"M36 46H50Q89 46 97 60V68Q97 77 97 91T97 124T98 167T98 217T98 272T98 329Q98 366 98 407T98 482T98 542T97 586T97 603Q94 622 83 628T38 637H20V660Q20 683 22 683L32 684Q42 685 61 686T98 688Q115 689 135 690T165 693T176 694H179V463L180 233L240 287Q300 341 304 347Q310 356 310 364Q310 383 289 385H284V431H293Q308 428 412 428Q475 428 484 431H489V385H476Q407 380 360 341Q286 278 286 274Q286 273 349 181T420 79Q434 60 451 53T500 46H511V0H505Q496 3 418 3Q322 3 307 0H299V46H306Q330 48 330 65Q330 72 326 79Q323 84 276 153T228 222L176 176V120V84Q176 65 178 59T189 49Q210 46 238 46H254V0H246Q231 3 137 3T28 0H20V46H36Z\" transform=\"translate(4778,0)\"></path><path data-c=\"65\" d=\"M28 218Q28 273 48 318T98 391T163 433T229 448Q282 448 320 430T378 380T406 316T415 245Q415 238 408 231H126V216Q126 68 226 36Q246 30 270 30Q312 30 342 62Q359 79 369 104L379 128Q382 131 395 131H398Q415 131 415 121Q415 117 412 108Q393 53 349 21T250 -11Q155 -11 92 58T28 218ZM333 275Q322 403 238 411H236Q228 411 220 410T195 402T166 381T143 340T127 274V267H333V275Z\" transform=\"translate(5306,0)\"></path><path data-c=\"6E\" d=\"M41 46H55Q94 46 102 60V68Q102 77 102 91T102 122T103 161T103 203Q103 234 103 269T102 328V351Q99 370 88 376T43 385H25V408Q25 431 27 431L37 432Q47 433 65 434T102 436Q119 437 138 438T167 441T178 442H181V402Q181 364 182 364T187 369T199 384T218 402T247 421T285 437Q305 442 336 442Q450 438 463 329Q464 322 464 190V104Q464 66 466 59T477 49Q498 46 526 46H542V0H534L510 1Q487 2 460 2T422 3Q319 3 310 0H302V46H318Q379 46 379 62Q380 64 380 200Q379 335 378 343Q372 371 358 385T334 402T308 404Q263 404 229 370Q202 343 195 315T187 232V168V108Q187 78 188 68T191 55T200 49Q221 46 249 46H265V0H257L234 1Q210 2 183 2T145 3Q42 3 33 0H25V46H41Z\" transform=\"translate(5750,0)\"></path><path data-c=\"73\" d=\"M295 316Q295 356 268 385T190 414Q154 414 128 401Q98 382 98 349Q97 344 98 336T114 312T157 287Q175 282 201 278T245 269T277 256Q294 248 310 236T342 195T359 133Q359 71 321 31T198 -10H190Q138 -10 94 26L86 19L77 10Q71 4 65 -1L54 -11H46H42Q39 -11 33 -5V74V132Q33 153 35 157T45 162H54Q66 162 70 158T75 146T82 119T101 77Q136 26 198 26Q295 26 295 104Q295 133 277 151Q257 175 194 187T111 210Q75 227 54 256T33 318Q33 357 50 384T93 424T143 442T187 447H198Q238 447 268 432L283 424L292 431Q302 440 314 448H322H326Q329 448 335 442V310L329 304H301Q295 310 295 316Z\" transform=\"translate(6306,0)\"></path><path data-c=\"29\" d=\"M60 749L64 750Q69 750 74 750H86L114 726Q208 641 251 514T294 250Q294 182 284 119T261 12T224 -76T186 -143T145 -194T113 -227T90 -246Q87 -249 86 -250H74Q66 -250 63 -250T58 -247T55 -238Q56 -237 66 -225Q221 -64 221 250T66 725Q56 737 55 738Q55 746 60 749Z\" transform=\"translate(6700,0)\"></path></g></g></g></svg>", "qs": "<svg style=\"vertical-align: -0.439ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"9.034ex\" height=\"1.439ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -442 3993.1 636\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"mi\"><path data-c=\"1D45E\" d=\"M33 157Q33 258 109 349T280 441Q340 441 372 389Q373 390 377 395T388 406T404 418Q438 442 450 442Q454 442 457 439T460 434Q460 425 391 149Q320 -135 320 -139Q320 -147 365 -148H390Q396 -156 396 -157T393 -175Q389 -188 383 -194H370Q339 -192 262 -192Q234 -192 211 -192T174 -192T157 -193Q143 -193 143 -185Q143 -182 145 -170Q149 -154 152 -151T172 -148Q220 -148 230 -141Q238 -136 258 -53T279 32Q279 33 272 29Q224 -10 172 -10Q117 -10 75 30T33 157ZM352 326Q329 405 277 405Q242 405 210 374T160 293Q131 214 119 129Q119 126 119 118T118 106Q118 61 136 44T179 26Q233 26 290 98L298 109L352 326Z\"></path></g><g data-mml-node=\"mn\" transform=\"translate(479,-150) scale(0.707)\"><path data-c=\"31\" d=\"M213 578L200 573Q186 568 160 563T102 556H83V602H102Q149 604 189 617T245 641T273 663Q275 666 285 666Q294 666 302 660V361L303 61Q310 54 315 52T339 48T401 46H427V0H416Q395 3 257 3Q121 3 100 0H88V46H114Q136 46 152 46T177 47T193 50T201 52T207 57T213 61V578Z\"></path></g></g><g data-mml-node=\"mo\" transform=\"translate(882.6,0)\"><path data-c=\"2C\" d=\"M78 35T78 60T94 103T137 121Q165 121 187 96T210 8Q210 -27 201 -60T180 -117T154 -158T130 -185T117 -194Q113 -194 104 -185T95 -172Q95 -168 106 -156T131 -126T157 -76T173 -3V9L172 8Q170 7 167 6T161 3T152 1T140 0Q113 0 96 17Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(1327.2,0)\"><path data-c=\"2026\" d=\"M78 60Q78 84 95 102T138 120Q162 120 180 104T199 61Q199 36 182 18T139 0T96 17T78 60ZM525 60Q525 84 542 102T585 120Q609 120 627 104T646 61Q646 36 629 18T586 0T543 17T525 60ZM972 60Q972 84 989 102T1032 120Q1056 120 1074 104T1093 61Q1093 36 1076 18T1033 0T990 17T972 60Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(2665.9,0)\"><path data-c=\"2C\" d=\"M78 35T78 60T94 103T137 121Q165 121 187 96T210 8Q210 -27 201 -60T180 -117T154 -158T130 -185T117 -194Q113 -194 104 -185T95 -172Q95 -168 106 -156T131 -126T157 -76T173 -3V9L172 8Q170 7 167 6T161 3T152 1T140 0Q113 0 96 17Z\"></path></g><g data-mml-node=\"msub\" transform=\"translate(3110.6,0)\"><g data-mml-node=\"mi\"><path data-c=\"1D45E\" d=\"M33 157Q33 258 109 349T280 441Q340 441 372 389Q373 390 377 395T388 406T404 418Q438 442 450 442Q454 442 457 439T460 434Q460 425 391 149Q320 -135 320 -139Q320 -147 365 -148H390Q396 -156 396 -157T393 -175Q389 -188 383 -194H370Q339 -192 262 -192Q234 -192 211 -192T174 -192T157 -193Q143 -193 143 -185Q143 -182 145 -170Q149 -154 152 -151T172 -148Q220 -148 230 -141Q238 -136 258 -53T279 32Q279 33 272 29Q224 -10 172 -10Q117 -10 75 30T33 157ZM352 326Q329 405 277 405Q242 405 210 374T160 293Q131 214 119 129Q119 126 119 118T118 106Q118 61 136 44T179 26Q233 26 290 98L298 109L352 326Z\"></path></g><g data-mml-node=\"mn\" transform=\"translate(479,-150) scale(0.707)\"><path data-c=\"36\" d=\"M42 313Q42 476 123 571T303 666Q372 666 402 630T432 550Q432 525 418 510T379 495Q356 495 341 509T326 548Q326 592 373 601Q351 623 311 626Q240 626 194 566Q147 500 147 364L148 360Q153 366 156 373Q197 433 263 433H267Q313 433 348 414Q372 400 396 374T435 317Q456 268 456 210V192Q456 169 451 149Q440 90 387 34T253 -22Q225 -22 199 -14T143 16T92 75T56 172T42 313ZM257 397Q227 397 205 380T171 335T154 278T148 216Q148 133 160 97T198 39Q222 21 251 21Q302 21 329 59Q342 77 347 104T352 209Q352 289 347 316T329 361Q302 397 257 397Z\"></path></g></g></g></g></svg>", "shat": "<svg style=\"vertical-align: -0.667ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"4.573ex\" height=\"2.5ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -810 2021.5 1105\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"TeXAtom\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mover\"><g data-mml-node=\"mi\"><path data-c=\"1D460\" d=\"M131 289Q131 321 147 354T203 415T300 442Q362 442 390 415T419 355Q419 323 402 308T364 292Q351 292 340 300T328 326Q328 342 337 354T354 372T367 378Q368 378 368 379Q368 382 361 388T336 399T297 405Q249 405 227 379T204 326Q204 301 223 291T278 274T330 259Q396 230 396 163Q396 135 385 107T352 51T289 7T195 -10Q118 -10 86 19T53 87Q53 126 74 143T118 160Q133 160 146 151T160 120Q160 94 142 76T111 58Q109 57 108 57T107 55Q108 52 115 47T146 34T201 27Q237 27 263 38T301 66T318 97T323 122Q323 150 302 164T254 181T195 196T148 231Q131 256 131 289Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(290.1,16) translate(-250 0)\"><path data-c=\"5E\" d=\"M112 560L249 694L257 686Q387 562 387 560L361 531Q359 532 303 581L250 627L195 580Q182 569 169 557T148 538L140 532Q138 530 125 546L112 560Z\"></path></g></g></g><g data-mml-node=\"mi\" transform=\"translate(502,-150) scale(0.707)\"><path data-c=\"1D466\" d=\"M21 287Q21 301 36 335T84 406T158 442Q199 442 224 419T250 355Q248 336 247 334Q247 331 231 288T198 191T182 105Q182 62 196 45T238 27Q261 27 281 38T312 61T339 94Q339 95 344 114T358 173T377 247Q415 397 419 404Q432 431 462 431Q475 431 483 424T494 412T496 403Q496 390 447 193T391 -23Q363 -106 294 -155T156 -205Q111 -205 77 -183T43 -117Q43 -95 50 -80T69 -58T89 -48T106 -45Q150 -45 150 -87Q150 -107 138 -122T115 -142T102 -147L99 -148Q101 -153 118 -160T152 -167H160Q177 -167 186 -165Q219 -156 247 -127T290 -65T313 -9T321 21L315 17Q309 13 296 6T270 -6Q250 -11 231 -11Q185 -11 150 11T104 82Q103 89 103 113Q103 170 138 262T173 379Q173 380 173 381Q173 390 173 393T169 400T158 404H154Q131 404 112 385T82 344T65 302T57 280Q55 278 41 278H27Q21 284 21 287Z\"></path></g></g><g data-mml-node=\"mo\" transform=\"translate(898.5,0)\"><path data-c=\"28\" d=\"M94 250Q94 319 104 381T127 488T164 576T202 643T244 695T277 729T302 750H315H319Q333 750 333 741Q333 738 316 720T275 667T226 581T184 443T167 250T184 58T225 -81T274 -167T316 -220T333 -241Q333 -250 318 -250H315H302L274 -226Q180 -141 137 -14T94 250Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(1287.5,0)\"><path data-c=\"1D456\" d=\"M184 600Q184 624 203 642T247 661Q265 661 277 649T290 619Q290 596 270 577T226 557Q211 557 198 567T184 600ZM21 287Q21 295 30 318T54 369T98 420T158 442Q197 442 223 419T250 357Q250 340 236 301T196 196T154 83Q149 61 149 51Q149 26 166 26Q175 26 185 29T208 43T235 78T260 137Q263 149 265 151T282 153Q302 153 302 143Q302 135 293 112T268 61T223 11T161 -11Q129 -11 102 10T74 74Q74 91 79 106T122 220Q160 321 166 341T173 380Q173 404 156 404H154Q124 404 99 371T61 287Q60 286 59 284T58 281T56 279T53 278T49 278T41 278H27Q21 284 21 287Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(1632.5,0)\"><path data-c=\"29\" d=\"M60 749L64 750Q69 750 74 750H86L114 726Q208 641 251 514T294 250Q294 182 284 119T261 12T224 -76T186 -143T145 -194T113 -227T90 -246Q87 -249 86 -250H74Q66 -250 63 -250T58 -247T55 -238Q56 -237 66 -225Q221 -64 221 250T66 725Q56 737 55 738Q55 746 60 749Z\"></path></g></g></g></svg>", "sy": "<svg style=\"vertical-align: -0.667ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"11.053ex\" height=\"2.364ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -750 4885.5 1045\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"mi\"><path data-c=\"1D460\" d=\"M131 289Q131 321 147 354T203 415T300 442Q362 442 390 415T419 355Q419 323 402 308T364 292Q351 292 340 300T328 326Q328 342 337 354T354 372T367 378Q368 378 368 379Q368 382 361 388T336 399T297 405Q249 405 227 379T204 326Q204 301 223 291T278 274T330 259Q396 230 396 163Q396 135 385 107T352 51T289 7T195 -10Q118 -10 86 19T53 87Q53 126 74 143T118 160Q133 160 146 151T160 120Q160 94 142 76T111 58Q109 57 108 57T107 55Q108 52 115 47T146 34T201 27Q237 27 263 38T301 66T318 97T323 122Q323 150 302 164T254 181T195 196T148 231Q131 256 131 289Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(502,-150) scale(0.707)\"><path data-c=\"1D466\" d=\"M21 287Q21 301 36 335T84 406T158 442Q199 442 224 419T250 355Q248 336 247 334Q247 331 231 288T198 191T182 105Q182 62 196 45T238 27Q261 27 281 38T312 61T339 94Q339 95 344 114T358 173T377 247Q415 397 419 404Q432 431 462 431Q475 431 483 424T494 412T496 403Q496 390 447 193T391 -23Q363 -106 294 -155T156 -205Q111 -205 77 -183T43 -117Q43 -95 50 -80T69 -58T89 -48T106 -45Q150 -45 150 -87Q150 -107 138 -122T115 -142T102 -147L99 -148Q101 -153 118 -160T152 -167H160Q177 -167 186 -165Q219 -156 247 -127T290 -65T313 -9T321 21L315 17Q309 13 296 6T270 -6Q250 -11 231 -11Q185 -11 150 11T104 82Q103 89 103 113Q103 170 138 262T173 379Q173 380 173 381Q173 390 173 393T169 400T158 404H154Q131 404 112 385T82 344T65 302T57 280Q55 278 41 278H27Q21 284 21 287Z\"></path></g></g><g data-mml-node=\"mo\" transform=\"translate(898.5,0)\"><path data-c=\"28\" d=\"M94 250Q94 319 104 381T127 488T164 576T202 643T244 695T277 729T302 750H315H319Q333 750 333 741Q333 738 316 720T275 667T226 581T184 443T167 250T184 58T225 -81T274 -167T316 -220T333 -241Q333 -250 318 -250H315H302L274 -226Q180 -141 137 -14T94 250Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(1287.5,0)\"><path data-c=\"1D456\" d=\"M184 600Q184 624 203 642T247 661Q265 661 277 649T290 619Q290 596 270 577T226 557Q211 557 198 567T184 600ZM21 287Q21 295 30 318T54 369T98 420T158 442Q197 442 223 419T250 357Q250 340 236 301T196 196T154 83Q149 61 149 51Q149 26 166 26Q175 26 185 29T208 43T235 78T260 137Q263 149 265 151T282 153Q302 153 302 143Q302 135 293 112T268 61T223 11T161 -11Q129 -11 102 10T74 74Q74 91 79 106T122 220Q160 321 166 341T173 380Q173 404 156 404H154Q124 404 99 371T61 287Q60 286 59 284T58 281T56 279T53 278T49 278T41 278H27Q21 284 21 287Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(1632.5,0)\"><path data-c=\"29\" d=\"M60 749L64 750Q69 750 74 750H86L114 726Q208 641 251 514T294 250Q294 182 284 119T261 12T224 -76T186 -143T145 -194T113 -227T90 -246Q87 -249 86 -250H74Q66 -250 63 -250T58 -247T55 -238Q56 -237 66 -225Q221 -64 221 250T66 725Q56 737 55 738Q55 746 60 749Z\"></path></g><g data-mml-node=\"mtext\" transform=\"translate(2021.5,0)\"><path data-c=\"A0\" d=\"\"></path></g><g data-mml-node=\"mtext\" transform=\"translate(2271.5,0)\"><path data-c=\"74\" d=\"M27 422Q80 426 109 478T141 600V615H181V431H316V385H181V241Q182 116 182 100T189 68Q203 29 238 29Q282 29 292 100Q293 108 293 146V181H333V146V134Q333 57 291 17Q264 -10 221 -10Q187 -10 162 2T124 33T105 68T98 100Q97 107 97 248V385H18V422H27Z\"></path><path data-c=\"61\" d=\"M137 305T115 305T78 320T63 359Q63 394 97 421T218 448Q291 448 336 416T396 340Q401 326 401 309T402 194V124Q402 76 407 58T428 40Q443 40 448 56T453 109V145H493V106Q492 66 490 59Q481 29 455 12T400 -6T353 12T329 54V58L327 55Q325 52 322 49T314 40T302 29T287 17T269 6T247 -2T221 -8T190 -11Q130 -11 82 20T34 107Q34 128 41 147T68 188T116 225T194 253T304 268H318V290Q318 324 312 340Q290 411 215 411Q197 411 181 410T156 406T148 403Q170 388 170 359Q170 334 154 320ZM126 106Q126 75 150 51T209 26Q247 26 276 49T315 109Q317 116 318 175Q318 233 317 233Q309 233 296 232T251 223T193 203T147 166T126 106Z\" transform=\"translate(389,0)\"></path><path data-c=\"72\" d=\"M36 46H50Q89 46 97 60V68Q97 77 97 91T98 122T98 161T98 203Q98 234 98 269T98 328L97 351Q94 370 83 376T38 385H20V408Q20 431 22 431L32 432Q42 433 60 434T96 436Q112 437 131 438T160 441T171 442H174V373Q213 441 271 441H277Q322 441 343 419T364 373Q364 352 351 337T313 322Q288 322 276 338T263 372Q263 381 265 388T270 400T273 405Q271 407 250 401Q234 393 226 386Q179 341 179 207V154Q179 141 179 127T179 101T180 81T180 66V61Q181 59 183 57T188 54T193 51T200 49T207 48T216 47T225 47T235 46T245 46H276V0H267Q249 3 140 3Q37 3 28 0H20V46H36Z\" transform=\"translate(889,0)\"></path><path data-c=\"67\" d=\"M329 409Q373 453 429 453Q459 453 472 434T485 396Q485 382 476 371T449 360Q416 360 412 390Q410 404 415 411Q415 412 416 414V415Q388 412 363 393Q355 388 355 386Q355 385 359 381T368 369T379 351T388 325T392 292Q392 230 343 187T222 143Q172 143 123 171Q112 153 112 133Q112 98 138 81Q147 75 155 75T227 73Q311 72 335 67Q396 58 431 26Q470 -13 470 -72Q470 -139 392 -175Q332 -206 250 -206Q167 -206 107 -175Q29 -140 29 -75Q29 -39 50 -15T92 18L103 24Q67 55 67 108Q67 155 96 193Q52 237 52 292Q52 355 102 398T223 442Q274 442 318 416L329 409ZM299 343Q294 371 273 387T221 404Q192 404 171 388T145 343Q142 326 142 292Q142 248 149 227T179 192Q196 182 222 182Q244 182 260 189T283 207T294 227T299 242Q302 258 302 292T299 343ZM403 -75Q403 -50 389 -34T348 -11T299 -2T245 0H218Q151 0 138 -6Q118 -15 107 -34T95 -74Q95 -84 101 -97T122 -127T170 -155T250 -167Q319 -167 361 -139T403 -75Z\" transform=\"translate(1281,0)\"></path><path data-c=\"65\" d=\"M28 218Q28 273 48 318T98 391T163 433T229 448Q282 448 320 430T378 380T406 316T415 245Q415 238 408 231H126V216Q126 68 226 36Q246 30 270 30Q312 30 342 62Q359 79 369 104L379 128Q382 131 395 131H398Q415 131 415 121Q415 117 412 108Q393 53 349 21T250 -11Q155 -11 92 58T28 218ZM333 275Q322 403 238 411H236Q228 411 220 410T195 402T166 381T143 340T127 274V267H333V275Z\" transform=\"translate(1781,0)\"></path><path data-c=\"74\" d=\"M27 422Q80 426 109 478T141 600V615H181V431H316V385H181V241Q182 116 182 100T189 68Q203 29 238 29Q282 29 292 100Q293 108 293 146V181H333V146V134Q333 57 291 17Q264 -10 221 -10Q187 -10 162 2T124 33T105 68T98 100Q97 107 97 248V385H18V422H27Z\" transform=\"translate(2225,0)\"></path></g></g></g></svg>"};
  const NS = "http://www.w3.org/2000/svg", svg = d.querySelector(".gmd-svg"), read = d.querySelector(".gmd-read");
  const el = (tag, at, par) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); (par || svg).appendChild(e); return e; };
  const txt = (x, y, t, cls, par) => { const e = el("text", { x, y, class: cls || "" }, par); e.textContent = t; return e; };
  const math = (key, x, y, fs, par, anchor, color) => {
    const g0 = el("g", { class: "gmd-mj" }, par); g0.innerHTML = MJ[key]; const m = g0.querySelector("svg");
    const [, my, w, h] = m.getAttribute("viewBox").split(/\s+/).map(Number); const W = w / 1000 * fs, H = h / 1000 * fs;
    m.removeAttribute("style"); m.setAttribute("width", W); m.setAttribute("height", H);
    m.setAttribute("x", anchor === "end" ? x - W : anchor === "middle" ? x - W / 2 : x); m.setAttribute("y", y + my / 1000 * fs);
    if (color) g0.style.color = color; g0.W = W; return g0; };
  const g = (from, to, cls) => el("g", { "data-from": from, "data-to": to || 9, class: cls || "" });
  /* data */
  const GN = 8, D = 8, BCOL = ["#2563eb", "#c2185b", "#0f766e", "#b45309"];
  const BLOCKS = [[[1, 4], [1, 5], [1, 6], [2, 4], [2, 5], [2, 6]], [[4, 1], [4, 2], [5, 1], [5, 2], [6, 1], [6, 2]], [[5, 5], [5, 6], [5, 7], [6, 5], [6, 6], [6, 7]], [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]]];
  const inT = new Set(BLOCKS.flat().map(([r, c]) => r * GN + c));
  const CTX = []; for (let k = 0; k < GN * GN; k++) if (!inT.has(k)) CTX.push(k);
  const pe = (r, c) => [Math.sin(r / 1.3), Math.cos(r / 1.3), Math.sin(r / 4), Math.cos(r / 4), Math.sin(c / 1.3), Math.cos(c / 1.3), Math.sin(c / 4), Math.cos(c / 4)];
  const MT = [.35, -.55, .2, .6, -.3, .15, -.5, .4];
  const cmap = (v) => { const a = Math.max(-1, Math.min(1, v)); return a >= 0 ? `hsl(24 85% ${96 - a * 50}%)` : `hsl(215 70% ${96 + a * 46}%)`; };
  const defs = el("defs", {});
  defs.innerHTML = '<marker id="ijq-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#64748b"/></marker>'
    + '<clipPath id="ijq-gclip"><rect x="24" y="74" width="176" height="176" rx="8"/></clipPath>';
  /* 1. patch grid */
  const GX = 24, GY = 74, GC = 22, GG = g(1);
  txt(GX, 38, "Patch grid", "lbl", GG); txt(GX, 56, "green: context; outlined: target blocks", "sm", GG);
  el("rect", { x: GX - 4, y: GY - 4, width: 184, height: 184, rx: 10, class: "gmd-card" }, GG);
  const cellR = []; for (let k = 0; k < GN * GN; k++) { const r = Math.floor(k / GN), c = k % GN;
    cellR.push(el("rect", { x: GX + c * GC + 1, y: GY + r * GC + 1, width: GC - 2, height: GC - 2, rx: 3, class: inT.has(k) ? "ijq-tc" : "ijq-cc" }, GG)); }
  const heat = []; CTX.forEach((k) => { const r = Math.floor(k / GN), c = k % GN; heat.push(el("rect", { x: GX + c * GC + 1, y: GY + r * GC + 1, width: GC - 2, height: GC - 2, rx: 3, class: "ijq-heat", opacity: 0 }, GG)); });
  const bOut = BLOCKS.map((B, i) => { const rs = B.map((p) => p[0]), cs = B.map((p) => p[1]), r0 = Math.min(...rs), c0 = Math.min(...cs), r1 = Math.max(...rs), c1 = Math.max(...cs);
    return el("rect", { x: GX + c0 * GC, y: GY + r0 * GC, width: (c1 - c0 + 1) * GC, height: (r1 - r0 + 1) * GC, rx: 4, fill: "none", stroke: BCOL[i], class: "ijq-bo" }, GG); });
  const cellHL = el("rect", { width: GC + 2, height: GC + 2, rx: 4, class: "ijq-chl", opacity: 0 }, GG);
  /* 2–4. the table: p_j + m = q_j */
  const TX = 248, TY = 92, RH = 27, CW = 11, PX = 300, MX = 420, QX = 554, GT = g(2);
  math("pk", PX + 44, 64, 15, GT, "middle"); txt(PX + 44, 80, "position of the patch", "sm mid", GT);
  const GMh = g(3); math("M", MX + 44, 64, 15, GMh, "middle", "#6d28d9"); txt(MX + 44, 80, "shared mask token", "sm mid", GMh);
  const GQh = g(4); math("qk", QX + 44, 64, 15, GQh, "middle", "#1d4ed8"); txt(QX + 44, 80, "query for the patch", "sm mid", GQh);
  const mkBars = (x, y, par) => { const a = []; for (let j = 0; j < D; j++) a.push(el("rect", { x: x + j * CW, y, width: CW - 1.5, height: RH - 7, rx: 2, fill: "#f1f3f7" }, par)); return a; };
  const rows = []; for (let k = 0; k < 6; k++) { const y = TY + k * RH;
    const lab = txt(TX, y + 15, "", "sm ijq-rl", GT); const p = mkBars(PX, y, GT);
    const plus = txt(PX + 8 * CW + 9, y + 15, "+", "ijq-op mid", GMh); const m = mkBars(MX, y, GMh);
    const eq = txt(MX + 8 * CW + 12, y + 15, "=", "ijq-op mid", GQh); const q = mkBars(QX, y, GQh);
    rows.push({ y, lab, p, m, q }); }
  const rowHL = el("rect", { x: TX - 6, width: QX + 8 * CW - TX + 14, height: RH - 1, rx: 6, class: "ijq-rowhl", opacity: 0 }, GT);
  const GM1 = g(3, 3); const mOne = mkBars(MX, 260, GM1); el("rect", { x: MX - 4, y: 256, width: 8 * CW + 6, height: RH, rx: 6, class: "ijq-mbox" }, GM1); GM1.insertBefore(GM1.lastChild, GM1.firstChild);
  txt(MX + 8 * CW + 12, 275, "learned, one vector", "sm", GM1);
  /* 5. predictor lane */
  const SY = 330, CWs = 6.2, QW = 13, SX = 24, QSX = 24 + CTX.length * CWs + 18, GS = g(1);
  const GSl = g(1, 4); txt(SX, SY - 12, "Predictor input sequence", "sm", GSl);
  const ctxChips = CTX.map((k, i) => el("rect", { x: SX + i * CWs, y: SY, width: CWs - 1.4, height: 28, rx: 1.6, class: "ijq-cx" }, GS));
  const GQs = g(4); const qChips = []; for (let k = 0; k < 6; k++) qChips.push(el("rect", { x: QSX + k * (QW + 3), y: SY, width: QW, height: 28, rx: 3, class: "ijq-qx" }, GQs));
  math("sx", SX, SY + 46, 14, GS, null, "#166534"); const qlab = math("qs", QSX, SY + 46, 14, GQs, null, "#1d4ed8");
  const arcs = el("g", { class: "ijq-arcs" }); const arc = CTX.map(() => el("path", { class: "ijq-arc", opacity: 0 }, arcs));
  const GP = g(5); el("rect", { x: SX - 4, y: 392, width: QSX + 6 * (QW + 3) - SX + 4, height: 38, rx: 10, class: "ijq-pred" }, GP);
  txt(SX + 10, 416, "Predictor: narrow ViT, self-attention over all tokens", "ijq-pt", GP);
  el("path", { d: `M${(SX + QSX) / 2} ${SY + 50}V390`, class: "ijq-w", "marker-end": "url(#ijq-ar)" }, GP);
  const OY = 452; const outC = CTX.map((k, i) => el("rect", { x: SX + i * CWs, y: OY, width: CWs - 1.4, height: 22, rx: 1.6, class: "ijq-cxo" }, GP));
  el("path", { d: `M${SX} ${OY + 11}H${SX + CTX.length * CWs - 2}`, class: "ijq-strike" }, GP);
  txt(SX, OY + 40, "context outputs: dropped", "sm", GP);
  const outQ = []; for (let k = 0; k < 6; k++) outQ.push(el("rect", { x: QSX + k * (QW + 3), y: OY, width: QW, height: 22, rx: 3, class: "ijq-qo" }, GP));
  el("path", { d: `M${(SX + QSX) / 2} 430V${OY - 4}`, class: "ijq-w", "marker-end": "url(#ijq-ar)" }, GP);
  txt(QSX + 48, OY + 40, "kept", "sm mid", GP);
  /* comparison on the right */
  const CX0 = 560, GCmp = g(5); el("path", { d: `M${QSX + 6 * (QW + 3) + 4} ${OY + 11}H${CX0 - 8}`, class: "ijq-w", "marker-end": "url(#ijq-ar)" }, GCmp);
  const predC = [], tgtC = [];
  math("shat", CX0, OY - 26, 14, GCmp, null, "#1d4ed8"); for (let k = 0; k < 6; k++) predC.push(el("rect", { x: CX0 + k * 20, y: OY, width: 17, height: 22, rx: 3, class: "ijq-pc" }, GCmp));
  math("sy", CX0, OY + 38, 14, GCmp, null, "#9a3412"); for (let k = 0; k < 6; k++) tgtC.push(el("rect", { x: CX0 + k * 20, y: OY + 44, width: 17, height: 22, rx: 3, class: "ijq-tg" }, GCmp));
  txt(CX0 + 126, OY + 40, "L2", "ijq-l2", GCmp); el("path", { d: `M${CX0 + 122} ${OY + 4}V${OY + 62}`, class: "ijq-brk" }, GCmp);
  txt(CX0 + 44, OY - 12, "prediction", "sm", GCmp);
  /* state */
  let timers = [], raf = 0, cur = 1, bi = 0;
  const stop = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); };
  const later = (ms, f) => timers.push(setTimeout(f, ms));
  const show = (s) => svg.querySelectorAll("[data-from]").forEach((e) => { const on = s >= +e.dataset.from && s <= +e.dataset.to; e.style.opacity = on ? 1 : 0; });
  const paint = (bars, v) => bars.forEach((b, j) => b.setAttribute("fill", v ? cmap(v[j]) : "#f1f3f7"));
  const setBlock = (i) => { bi = i; bOut.forEach((o, j) => o.classList.toggle("on", j === i)); const col = BCOL[i];
    d.style.setProperty("--ijq-b", col); BLOCKS[i].forEach(([r, c], k) => { rows[k].lab.textContent = `(${r + 1}, ${c + 1})`; }); };
  const fillRow = (k, what) => { const [r, c] = BLOCKS[bi][k], p = pe(r, c);
    if (what.includes("p")) paint(rows[k].p, p); if (what.includes("m")) paint(rows[k].m, MT); if (what.includes("q")) paint(rows[k].q, p.map((v, j) => (v + MT[j]) / 1.6)); };
  const clearRows = () => rows.forEach((r) => { paint(r.p); paint(r.m); paint(r.q); });
  const hiCell = (k) => { if (k < 0) { cellHL.setAttribute("opacity", 0); rowHL.setAttribute("opacity", 0); return; } const [r, c] = BLOCKS[bi][k];
    cellHL.setAttribute("x", GX + c * GC - 1); cellHL.setAttribute("y", GY + r * GC - 1); cellHL.setAttribute("opacity", 1); rowHL.setAttribute("y", rows[k].y - 3); rowHL.setAttribute("opacity", 1); };
  const attn = (k) => { const [r, c] = BLOCKS[bi][k], w = CTX.map((cell) => { const rr = Math.floor(cell / GN), cc = cell % GN; return Math.exp(-((rr - r) ** 2 + (cc - c) ** 2) / 5); }), m = Math.max(...w), sum = w.reduce((a, b) => a + b, 0);
    const qx = QSX + k * (QW + 3) + QW / 2;
    CTX.forEach((cell, i) => { const x = SX + i * CWs + CWs / 2, h = 14 + Math.abs(qx - x) * .16; arc[i].setAttribute("d", `M${qx} ${SY}C${qx} ${SY - h}, ${x} ${SY - h}, ${x} ${SY}`);
      arc[i].style.strokeWidth = (.3 + 3.2 * w[i] / m).toFixed(2); arc[i].setAttribute("opacity", (.15 + .85 * w[i] / m).toFixed(2)); heat[i].setAttribute("opacity", (.85 * w[i] / m).toFixed(2)); });
    qChips.forEach((q, j) => q.classList.toggle("on", j === k)); return w.map((v) => v / sum); };
  const clearAttn = () => { arc.forEach((a) => a.setAttribute("opacity", 0)); heat.forEach((h) => h.setAttribute("opacity", 0)); qChips.forEach((q) => q.classList.remove("on")); };
  const I = (s) => `<i>${s}</i>`, sb = (a, b) => `${a}<sub>${b}</sub>`, nv = (v) => `<b>${v}</b>`;
  const say = (a, b) => { read.innerHTML = `<span class="gmd-k">${a}</span><span class="gmd-m2">${b}</span>`; };
  const step = (s) => {
    stop(); cur = s; d.dataset.s = s;
    d.querySelectorAll(".gmd-steps button").forEach((b) => { b.setAttribute("aria-current", +b.dataset.s === s ? "step" : "false"); b.classList.toggle("done", +b.dataset.s < s); });
    d.style.setProperty("--gmd-p", (s - 1) / 5);
    d.querySelector('[data-a="next"]').textContent = s === 6 ? "Done" : "Next →";
    show(s); setBlock(0); clearRows(); clearAttn(); hiCell(-1); paint(mOne, MT);
    ctxChips.forEach((c) => c.style.opacity = 1); qChips.forEach((q) => q.style.opacity = 1);
    if (s === 1) { ctxChips.forEach((c) => c.style.opacity = 0); let i = 0; const tick = () => { for (let j = 0; j < 4 && i < CTX.length; j++, i++) ctxChips[i].style.opacity = 1;
        say("Context tokens enter the predictor", `${nv(Math.min(i, CTX.length))} of ${CTX.length} context tokens: ${sb(I("s"), I("x"))}, projected to the predictor width, plus their positions`); if (i < CTX.length) later(70, tick); }; tick(); return; }
    if (s === 2) { let k = 0; const tick = () => { hiCell(k); fillRow(k, "p"); const [r, c] = BLOCKS[0][k];
        say(`Target patch ${k + 1} of block 1 sits at row ${r + 1}, column ${c + 1}`, `${sb(I("p"), `(${r + 1}, ${c + 1})`)}: fixed 2D sine–cosine embedding of its row and column`); k++; if (k < 6) later(900, tick); else later(900, () => hiCell(-1)); }; tick(); return; }
    for (let k = 0; k < 6; k++) fillRow(k, "p");
    if (s === 3) { let k = 0; const tick = () => { hiCell(k); fillRow(k, "m"); say(`Copy ${k + 1} of the mask token`, `${I("m")} is one learned vector: every copy is identical`); k++; if (k < 6) later(520, tick); else later(500, () => hiCell(-1)); }; tick(); return; }
    for (let k = 0; k < 6; k++) fillRow(k, "m");
    if (s === 4) { qChips.forEach((q) => q.style.opacity = 0); let k = 0; const tick = () => { hiCell(k); fillRow(k, "q"); qChips[k].style.opacity = 1;
        say(`Query ${k + 1} = mask token + its position`, `${sb(I("q"), k + 1)} = ${I("m")} + ${sb(I("p"), k + 1)}: the queries differ only in where they point`); k++; if (k < 6) later(750, tick); else later(500, () => hiCell(-1)); }; tick(); return; }
    for (let k = 0; k < 6; k++) fillRow(k, "q");
    if (s === 5) { let k = 0; const tick = () => { hiCell(k); const w = attn(k), top = Math.max(...w);
        say(`Query ${k + 1} attends mostly to nearby context`, `the queries carry no content: the predictor must fill it in from ${sb(I("s"), I("x"))} &nbsp; (largest weight ${nv(top.toFixed(2))})`); k = (k + 1) % 6; later(1500, tick); }; tick(); return; }
    if (s === 6) { let i = 0; const tick = () => { setBlock(i); clearRows(); clearAttn(); let k = 0;
        const fill = () => { fillRow(k, "pmq"); hiCell(k); k++; if (k < 6) later(140, fill); else { hiCell(-1); attn(2); } }; fill();
        say(`Block ${i + 1}: same mask token, new positions`, `one predictor pass per block; ℒ averages the L2 error over all ${BLOCKS.length} blocks`); i = (i + 1) % BLOCKS.length; later(2400, tick); }; tick(); }
  };
  const go = (s) => step(Math.max(1, Math.min(6, s)));
  d.querySelectorAll(".gmd-steps button").forEach((b) => b.addEventListener("click", () => go(+b.dataset.s)));
  d.querySelector('[data-a="prev"]').addEventListener("click", () => go(cur - 1));
  d.querySelector('[data-a="next"]').addEventListener("click", () => { if (cur === 6) d.close(); else go(cur + 1); });
  d.querySelector('[data-a="play"]').addEventListener("click", () => go(cur));
  const open = () => { d.showModal(); go(1); };
  d.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") go(cur + 1); if (e.key === "ArrowLeft") go(cur - 1); if (e.key !== "Escape") e.stopPropagation(); });
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("close", stop);
  return open;
}

/* SK:DIALOG Sinkhorn-Knopp and the Birkhoff polytope */
function initializeSk(d) {
  const MJ = {"u": "<svg style=\"vertical-align: -0.025ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"1.294ex\" height=\"1.025ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -442 572 453\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D462\" d=\"M21 287Q21 295 30 318T55 370T99 420T158 442Q204 442 227 417T250 358Q250 340 216 246T182 105Q182 62 196 45T238 27T291 44T328 78L339 95Q341 99 377 247Q407 367 413 387T427 416Q444 431 463 431Q480 431 488 421T496 402L420 84Q419 79 419 68Q419 43 426 35T447 26Q469 29 482 57T512 145Q514 153 532 153Q551 153 551 144Q550 139 549 130T540 98T523 55T498 17T462 -8Q454 -10 438 -10Q372 -10 347 46Q345 45 336 36T318 21T296 6T267 -6T233 -11Q189 -11 155 7Q103 38 103 113Q103 170 138 262T173 379Q173 380 173 381Q173 390 173 393T169 400T158 404H154Q131 404 112 385T82 344T65 302T57 280Q55 278 41 278H27Q21 284 21 287Z\"></path></g></g></g></svg>", "v": "<svg style=\"vertical-align: -0.025ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"1.097ex\" height=\"1.027ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -443 485 454\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D463\" d=\"M173 380Q173 405 154 405Q130 405 104 376T61 287Q60 286 59 284T58 281T56 279T53 278T49 278T41 278H27Q21 284 21 287Q21 294 29 316T53 368T97 419T160 441Q202 441 225 417T249 361Q249 344 246 335Q246 329 231 291T200 202T182 113Q182 86 187 69Q200 26 250 26Q287 26 319 60T369 139T398 222T409 277Q409 300 401 317T383 343T365 361T357 383Q357 405 376 424T417 443Q436 443 451 425T467 367Q467 340 455 284T418 159T347 40T241 -11Q177 -11 139 22Q102 54 102 117Q102 148 110 181T151 298Q173 362 173 380Z\"></path></g></g></g></svg>", "Qd": "<svg style=\"vertical-align: -0.566ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"23.794ex\" height=\"2.587ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -893.3 10516.9 1143.3\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D444\" d=\"M399 -80Q399 -47 400 -30T402 -11V-7L387 -11Q341 -22 303 -22Q208 -22 138 35T51 201Q50 209 50 244Q50 346 98 438T227 601Q351 704 476 704Q514 704 524 703Q621 689 680 617T740 435Q740 255 592 107Q529 47 461 16L444 8V3Q444 2 449 -24T470 -66T516 -82Q551 -82 583 -60T625 -3Q631 11 638 11Q647 11 649 2Q649 -6 639 -34T611 -100T557 -165T481 -194Q399 -194 399 -87V-80ZM636 468Q636 523 621 564T580 625T530 655T477 665Q429 665 379 640Q277 591 215 464T153 216Q153 110 207 59Q231 38 236 38V46Q236 86 269 120T347 155Q372 155 390 144T417 114T429 82T435 55L448 64Q512 108 557 185T619 334T636 468ZM314 18Q362 18 404 39L403 49Q399 104 366 115Q354 117 347 117Q344 117 341 117T337 118Q317 118 296 98T274 52Q274 18 314 18Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(1068.8,0)\"><path data-c=\"3D\" d=\"M56 347Q56 360 70 367H707Q722 359 722 347Q722 336 708 328L390 327H72Q56 332 56 347ZM56 153Q56 168 72 173H708Q722 163 722 153Q722 140 707 133H70Q56 140 56 153Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(2124.6,0)\"><path data-c=\"64\" d=\"M376 495Q376 511 376 535T377 568Q377 613 367 624T316 637H298V660Q298 683 300 683L310 684Q320 685 339 686T376 688Q393 689 413 690T443 693T454 694H457V390Q457 84 458 81Q461 61 472 55T517 46H535V0Q533 0 459 -5T380 -11H373V44L365 37Q307 -11 235 -11Q158 -11 96 50T34 215Q34 315 97 378T244 442Q319 442 376 393V495ZM373 342Q328 405 260 405Q211 405 173 369Q146 341 139 305T131 211Q131 155 138 120T173 59Q203 26 251 26Q322 26 373 103V342Z\"></path><path data-c=\"69\" d=\"M69 609Q69 637 87 653T131 669Q154 667 171 652T188 609Q188 579 171 564T129 549Q104 549 87 564T69 609ZM247 0Q232 3 143 3Q132 3 106 3T56 1L34 0H26V46H42Q70 46 91 49Q100 53 102 60T104 102V205V293Q104 345 102 359T88 378Q74 385 41 385H30V408Q30 431 32 431L42 432Q52 433 70 434T106 436Q123 437 142 438T171 441T182 442H185V62Q190 52 197 50T232 46H255V0H247Z\" transform=\"translate(556,0)\"></path><path data-c=\"61\" d=\"M137 305T115 305T78 320T63 359Q63 394 97 421T218 448Q291 448 336 416T396 340Q401 326 401 309T402 194V124Q402 76 407 58T428 40Q443 40 448 56T453 109V145H493V106Q492 66 490 59Q481 29 455 12T400 -6T353 12T329 54V58L327 55Q325 52 322 49T314 40T302 29T287 17T269 6T247 -2T221 -8T190 -11Q130 -11 82 20T34 107Q34 128 41 147T68 188T116 225T194 253T304 268H318V290Q318 324 312 340Q290 411 215 411Q197 411 181 410T156 406T148 403Q170 388 170 359Q170 334 154 320ZM126 106Q126 75 150 51T209 26Q247 26 276 49T315 109Q317 116 318 175Q318 233 317 233Q309 233 296 232T251 223T193 203T147 166T126 106Z\" transform=\"translate(834,0)\"></path><path data-c=\"67\" d=\"M329 409Q373 453 429 453Q459 453 472 434T485 396Q485 382 476 371T449 360Q416 360 412 390Q410 404 415 411Q415 412 416 414V415Q388 412 363 393Q355 388 355 386Q355 385 359 381T368 369T379 351T388 325T392 292Q392 230 343 187T222 143Q172 143 123 171Q112 153 112 133Q112 98 138 81Q147 75 155 75T227 73Q311 72 335 67Q396 58 431 26Q470 -13 470 -72Q470 -139 392 -175Q332 -206 250 -206Q167 -206 107 -175Q29 -140 29 -75Q29 -39 50 -15T92 18L103 24Q67 55 67 108Q67 155 96 193Q52 237 52 292Q52 355 102 398T223 442Q274 442 318 416L329 409ZM299 343Q294 371 273 387T221 404Q192 404 171 388T145 343Q142 326 142 292Q142 248 149 227T179 192Q196 182 222 182Q244 182 260 189T283 207T294 227T299 242Q302 258 302 292T299 343ZM403 -75Q403 -50 389 -34T348 -11T299 -2T245 0H218Q151 0 138 -6Q118 -15 107 -34T95 -74Q95 -84 101 -97T122 -127T170 -155T250 -167Q319 -167 361 -139T403 -75Z\" transform=\"translate(1334,0)\"></path></g><g data-mml-node=\"mo\" transform=\"translate(3958.6,0)\"><path data-c=\"28\" d=\"M94 250Q94 319 104 381T127 488T164 576T202 643T244 695T277 729T302 750H315H319Q333 750 333 741Q333 738 316 720T275 667T226 581T184 443T167 250T184 58T225 -81T274 -167T316 -220T333 -241Q333 -250 318 -250H315H302L274 -226Q180 -141 137 -14T94 250Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(4347.6,0)\"><path data-c=\"1D462\" d=\"M21 287Q21 295 30 318T55 370T99 420T158 442Q204 442 227 417T250 358Q250 340 216 246T182 105Q182 62 196 45T238 27T291 44T328 78L339 95Q341 99 377 247Q407 367 413 387T427 416Q444 431 463 431Q480 431 488 421T496 402L420 84Q419 79 419 68Q419 43 426 35T447 26Q469 29 482 57T512 145Q514 153 532 153Q551 153 551 144Q550 139 549 130T540 98T523 55T498 17T462 -8Q454 -10 438 -10Q372 -10 347 46Q345 45 336 36T318 21T296 6T267 -6T233 -11Q189 -11 155 7Q103 38 103 113Q103 170 138 262T173 379Q173 380 173 381Q173 390 173 393T169 400T158 404H154Q131 404 112 385T82 344T65 302T57 280Q55 278 41 278H27Q21 284 21 287Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(4919.6,0)\"><path data-c=\"29\" d=\"M60 749L64 750Q69 750 74 750H86L114 726Q208 641 251 514T294 250Q294 182 284 119T261 12T224 -76T186 -143T145 -194T113 -227T90 -246Q87 -249 86 -250H74Q66 -250 63 -250T58 -247T55 -238Q56 -237 66 -225Q221 -64 221 250T66 725Q56 737 55 738Q55 746 60 749Z\"></path></g><g data-mml-node=\"mstyle\" transform=\"translate(5308.6,0)\"><g data-mml-node=\"mspace\"></g></g><g data-mml-node=\"msup\" transform=\"translate(5475.6,0)\"><g data-mml-node=\"mi\"><path data-c=\"1D444\" d=\"M399 -80Q399 -47 400 -30T402 -11V-7L387 -11Q341 -22 303 -22Q208 -22 138 35T51 201Q50 209 50 244Q50 346 98 438T227 601Q351 704 476 704Q514 704 524 703Q621 689 680 617T740 435Q740 255 592 107Q529 47 461 16L444 8V3Q444 2 449 -24T470 -66T516 -82Q551 -82 583 -60T625 -3Q631 11 638 11Q647 11 649 2Q649 -6 639 -34T611 -100T557 -165T481 -194Q399 -194 399 -87V-80ZM636 468Q636 523 621 564T580 625T530 655T477 665Q429 665 379 640Q277 591 215 464T153 216Q153 110 207 59Q231 38 236 38V46Q236 86 269 120T347 155Q372 155 390 144T417 114T429 82T435 55L448 64Q512 108 557 185T619 334T636 468ZM314 18Q362 18 404 39L403 49Q399 104 366 115Q354 117 347 117Q344 117 341 117T337 118Q317 118 296 98T274 52Q274 18 314 18Z\"></path></g><g data-mml-node=\"TeXAtom\" transform=\"translate(824,363) scale(0.707)\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mo\"><path data-c=\"28\" d=\"M94 250Q94 319 104 381T127 488T164 576T202 643T244 695T277 729T302 750H315H319Q333 750 333 741Q333 738 316 720T275 667T226 581T184 443T167 250T184 58T225 -81T274 -167T316 -220T333 -241Q333 -250 318 -250H315H302L274 -226Q180 -141 137 -14T94 250Z\"></path></g><g data-mml-node=\"mn\" transform=\"translate(389,0)\"><path data-c=\"30\" d=\"M96 585Q152 666 249 666Q297 666 345 640T423 548Q460 465 460 320Q460 165 417 83Q397 41 362 16T301 -15T250 -22Q224 -22 198 -16T137 16T82 83Q39 165 39 320Q39 494 96 585ZM321 597Q291 629 250 629Q208 629 178 597Q153 571 145 525T137 333Q137 175 145 125T181 46Q209 16 250 16Q290 16 318 46Q347 76 354 130T362 333Q362 478 354 524T321 597Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(889,0)\"><path data-c=\"29\" d=\"M60 749L64 750Q69 750 74 750H86L114 726Q208 641 251 514T294 250Q294 182 284 119T261 12T224 -76T186 -143T145 -194T113 -227T90 -246Q87 -249 86 -250H74Q66 -250 63 -250T58 -247T55 -238Q56 -237 66 -225Q221 -64 221 250T66 725Q56 737 55 738Q55 746 60 749Z\"></path></g></g></g><g data-mml-node=\"mi\" transform=\"translate(7419.9,0)\"><path data-c=\"64\" d=\"M376 495Q376 511 376 535T377 568Q377 613 367 624T316 637H298V660Q298 683 300 683L310 684Q320 685 339 686T376 688Q393 689 413 690T443 693T454 694H457V390Q457 84 458 81Q461 61 472 55T517 46H535V0Q533 0 459 -5T380 -11H373V44L365 37Q307 -11 235 -11Q158 -11 96 50T34 215Q34 315 97 378T244 442Q319 442 376 393V495ZM373 342Q328 405 260 405Q211 405 173 369Q146 341 139 305T131 211Q131 155 138 120T173 59Q203 26 251 26Q322 26 373 103V342Z\"></path><path data-c=\"69\" d=\"M69 609Q69 637 87 653T131 669Q154 667 171 652T188 609Q188 579 171 564T129 549Q104 549 87 564T69 609ZM247 0Q232 3 143 3Q132 3 106 3T56 1L34 0H26V46H42Q70 46 91 49Q100 53 102 60T104 102V205V293Q104 345 102 359T88 378Q74 385 41 385H30V408Q30 431 32 431L42 432Q52 433 70 434T106 436Q123 437 142 438T171 441T182 442H185V62Q190 52 197 50T232 46H255V0H247Z\" transform=\"translate(556,0)\"></path><path data-c=\"61\" d=\"M137 305T115 305T78 320T63 359Q63 394 97 421T218 448Q291 448 336 416T396 340Q401 326 401 309T402 194V124Q402 76 407 58T428 40Q443 40 448 56T453 109V145H493V106Q492 66 490 59Q481 29 455 12T400 -6T353 12T329 54V58L327 55Q325 52 322 49T314 40T302 29T287 17T269 6T247 -2T221 -8T190 -11Q130 -11 82 20T34 107Q34 128 41 147T68 188T116 225T194 253T304 268H318V290Q318 324 312 340Q290 411 215 411Q197 411 181 410T156 406T148 403Q170 388 170 359Q170 334 154 320ZM126 106Q126 75 150 51T209 26Q247 26 276 49T315 109Q317 116 318 175Q318 233 317 233Q309 233 296 232T251 223T193 203T147 166T126 106Z\" transform=\"translate(834,0)\"></path><path data-c=\"67\" d=\"M329 409Q373 453 429 453Q459 453 472 434T485 396Q485 382 476 371T449 360Q416 360 412 390Q410 404 415 411Q415 412 416 414V415Q388 412 363 393Q355 388 355 386Q355 385 359 381T368 369T379 351T388 325T392 292Q392 230 343 187T222 143Q172 143 123 171Q112 153 112 133Q112 98 138 81Q147 75 155 75T227 73Q311 72 335 67Q396 58 431 26Q470 -13 470 -72Q470 -139 392 -175Q332 -206 250 -206Q167 -206 107 -175Q29 -140 29 -75Q29 -39 50 -15T92 18L103 24Q67 55 67 108Q67 155 96 193Q52 237 52 292Q52 355 102 398T223 442Q274 442 318 416L329 409ZM299 343Q294 371 273 387T221 404Q192 404 171 388T145 343Q142 326 142 292Q142 248 149 227T179 192Q196 182 222 182Q244 182 260 189T283 207T294 227T299 242Q302 258 302 292T299 343ZM403 -75Q403 -50 389 -34T348 -11T299 -2T245 0H218Q151 0 138 -6Q118 -15 107 -34T95 -74Q95 -84 101 -97T122 -127T170 -155T250 -167Q319 -167 361 -139T403 -75Z\" transform=\"translate(1334,0)\"></path></g><g data-mml-node=\"mo\" transform=\"translate(9253.9,0)\"><path data-c=\"28\" d=\"M94 250Q94 319 104 381T127 488T164 576T202 643T244 695T277 729T302 750H315H319Q333 750 333 741Q333 738 316 720T275 667T226 581T184 443T167 250T184 58T225 -81T274 -167T316 -220T333 -241Q333 -250 318 -250H315H302L274 -226Q180 -141 137 -14T94 250Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(9642.9,0)\"><path data-c=\"1D463\" d=\"M173 380Q173 405 154 405Q130 405 104 376T61 287Q60 286 59 284T58 281T56 279T53 278T49 278T41 278H27Q21 284 21 287Q21 294 29 316T53 368T97 419T160 441Q202 441 225 417T249 361Q249 344 246 335Q246 329 231 291T200 202T182 113Q182 86 187 69Q200 26 250 26Q287 26 319 60T369 139T398 222T409 277Q409 300 401 317T383 343T365 361T357 383Q357 405 376 424T417 443Q436 443 451 425T467 367Q467 340 455 284T418 159T347 40T241 -11Q177 -11 139 22Q102 54 102 117Q102 148 110 181T151 298Q173 362 173 380Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(10127.9,0)\"><path data-c=\"29\" d=\"M60 749L64 750Q69 750 74 750H86L114 726Q208 641 251 514T294 250Q294 182 284 119T261 12T224 -76T186 -143T145 -194T113 -227T90 -246Q87 -249 86 -250H74Q66 -250 63 -250T58 -247T55 -238Q56 -237 66 -225Q221 -64 221 250T66 725Q56 737 55 738Q55 746 60 749Z\"></path></g></g></g></svg>", "Qs": "<svg style=\"vertical-align: -0.439ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"2.777ex\" height=\"2.038ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -706.7 1227.6 900.7\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msup\"><g data-mml-node=\"mi\"><path data-c=\"1D444\" d=\"M399 -80Q399 -47 400 -30T402 -11V-7L387 -11Q341 -22 303 -22Q208 -22 138 35T51 201Q50 209 50 244Q50 346 98 438T227 601Q351 704 476 704Q514 704 524 703Q621 689 680 617T740 435Q740 255 592 107Q529 47 461 16L444 8V3Q444 2 449 -24T470 -66T516 -82Q551 -82 583 -60T625 -3Q631 11 638 11Q647 11 649 2Q649 -6 639 -34T611 -100T557 -165T481 -194Q399 -194 399 -87V-80ZM636 468Q636 523 621 564T580 625T530 655T477 665Q429 665 379 640Q277 591 215 464T153 216Q153 110 207 59Q231 38 236 38V46Q236 86 269 120T347 155Q372 155 390 144T417 114T429 82T435 55L448 64Q512 108 557 185T619 334T636 468ZM314 18Q362 18 404 39L403 49Q399 104 366 115Q354 117 347 117Q344 117 341 117T337 118Q317 118 296 98T274 52Q274 18 314 18Z\"></path></g><g data-mml-node=\"TeXAtom\" transform=\"translate(824,363) scale(0.707)\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mo\"><path data-c=\"22C6\" d=\"M210 282Q210 284 225 381T241 480Q241 484 245 484Q249 486 251 486Q258 486 260 477T272 406Q275 390 276 380Q290 286 290 282L388 299Q484 314 487 314H488Q497 314 497 302Q497 297 434 266Q416 257 404 251L315 206L361 118Q372 98 383 75T401 40L407 28Q407 16 395 16Q394 16 392 16L390 17L250 159L110 17L108 16Q106 16 105 16Q93 16 93 28L99 40Q105 52 116 75T139 118L185 206L96 251Q6 296 4 300Q3 301 3 302Q3 314 12 314H13Q16 314 112 299L210 282Z\"></path></g></g></g></g></g></svg>", "Jc": "<svg style=\"vertical-align: -0.566ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"3.695ex\" height=\"2.262ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -750 1633 1000\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D43D\" d=\"M447 625Q447 637 354 637H329Q323 642 323 645T325 664Q329 677 335 683H352Q393 681 498 681Q541 681 568 681T605 682T619 682Q633 682 633 672Q633 670 630 658Q626 642 623 640T604 637Q552 637 545 623Q541 610 483 376Q420 128 419 127Q397 64 333 21T195 -22Q137 -22 97 8T57 88Q57 130 80 152T132 174Q177 174 182 130Q182 98 164 80T123 56Q115 54 115 53T122 44Q148 15 197 15Q235 15 271 47T324 130Q328 142 387 380T447 625Z\"></path></g><g data-mml-node=\"TeXAtom\" data-mjx-texclass=\"ORD\" transform=\"translate(633,0)\"><g data-mml-node=\"mo\"><path data-c=\"2F\" d=\"M423 750Q432 750 438 744T444 730Q444 725 271 248T92 -240Q85 -250 75 -250Q68 -250 62 -245T56 -231Q56 -221 230 257T407 740Q411 750 423 750Z\"></path></g></g><g data-mml-node=\"mn\" transform=\"translate(1133,0)\"><path data-c=\"33\" d=\"M127 463Q100 463 85 480T69 524Q69 579 117 622T233 665Q268 665 277 664Q351 652 390 611T430 522Q430 470 396 421T302 350L299 348Q299 347 308 345T337 336T375 315Q457 262 457 175Q457 96 395 37T238 -22Q158 -22 100 21T42 130Q42 158 60 175T105 193Q133 193 151 175T169 130Q169 119 166 110T159 94T148 82T136 74T126 70T118 67L114 66Q165 21 238 21Q293 21 321 74Q338 107 338 175V195Q338 290 274 322Q259 328 213 329L171 330L168 332Q166 335 166 348Q166 366 174 366Q202 366 232 371Q266 376 294 413T322 525V533Q322 590 287 612Q265 626 240 626Q208 626 181 615T143 592T132 580H135Q138 579 143 578T153 573T165 566T175 555T183 540T186 520Q186 498 172 481T127 463Z\"></path></g></g></g></svg>", "Q0": "<svg style=\"vertical-align: -0.439ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"4.022ex\" height=\"2.46ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -893.3 1777.7 1087.3\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msup\"><g data-mml-node=\"mi\"><path data-c=\"1D444\" d=\"M399 -80Q399 -47 400 -30T402 -11V-7L387 -11Q341 -22 303 -22Q208 -22 138 35T51 201Q50 209 50 244Q50 346 98 438T227 601Q351 704 476 704Q514 704 524 703Q621 689 680 617T740 435Q740 255 592 107Q529 47 461 16L444 8V3Q444 2 449 -24T470 -66T516 -82Q551 -82 583 -60T625 -3Q631 11 638 11Q647 11 649 2Q649 -6 639 -34T611 -100T557 -165T481 -194Q399 -194 399 -87V-80ZM636 468Q636 523 621 564T580 625T530 655T477 665Q429 665 379 640Q277 591 215 464T153 216Q153 110 207 59Q231 38 236 38V46Q236 86 269 120T347 155Q372 155 390 144T417 114T429 82T435 55L448 64Q512 108 557 185T619 334T636 468ZM314 18Q362 18 404 39L403 49Q399 104 366 115Q354 117 347 117Q344 117 341 117T337 118Q317 118 296 98T274 52Q274 18 314 18Z\"></path></g><g data-mml-node=\"TeXAtom\" transform=\"translate(824,363) scale(0.707)\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mo\"><path data-c=\"28\" d=\"M94 250Q94 319 104 381T127 488T164 576T202 643T244 695T277 729T302 750H315H319Q333 750 333 741Q333 738 316 720T275 667T226 581T184 443T167 250T184 58T225 -81T274 -167T316 -220T333 -241Q333 -250 318 -250H315H302L274 -226Q180 -141 137 -14T94 250Z\"></path></g><g data-mml-node=\"mn\" transform=\"translate(389,0)\"><path data-c=\"30\" d=\"M96 585Q152 666 249 666Q297 666 345 640T423 548Q460 465 460 320Q460 165 417 83Q397 41 362 16T301 -15T250 -22Q224 -22 198 -16T137 16T82 83Q39 165 39 320Q39 494 96 585ZM321 597Q291 629 250 629Q208 629 178 597Q153 571 145 525T137 333Q137 175 145 125T181 46Q209 16 250 16Q290 16 318 46Q347 76 354 130T362 333Q362 478 354 524T321 597Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(889,0)\"><path data-c=\"29\" d=\"M60 749L64 750Q69 750 74 750H86L114 726Q208 641 251 514T294 250Q294 182 284 119T261 12T224 -76T186 -143T145 -194T113 -227T90 -246Q87 -249 86 -250H74Q66 -250 63 -250T58 -247T55 -238Q56 -237 66 -225Q221 -64 221 250T66 725Q56 737 55 738Q55 746 60 749Z\"></path></g></g></g></g></g></svg>"};
  const NS = "http://www.w3.org/2000/svg", svg = d.querySelector(".gmd-svg"), read = d.querySelector(".gmd-read");
  const el = (tag, at, par) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); (par || svg).appendChild(e); return e; };
  const txt = (x, y, t, cls, par) => { const e = el("text", { x, y, class: cls || "" }, par); e.textContent = t; return e; };
  const math = (key, x, y, fs, par, anchor, color) => {
    const g0 = el("g", { class: "gmd-mj" }, par); g0.innerHTML = MJ[key]; const m = g0.querySelector("svg");
    const [, my, w, h] = m.getAttribute("viewBox").split(/\s+/).map(Number); const W = w / 1000 * fs, H = h / 1000 * fs;
    m.removeAttribute("style"); m.setAttribute("width", W); m.setAttribute("height", H);
    m.setAttribute("x", anchor === "end" ? x - W : anchor === "middle" ? x - W / 2 : x); m.setAttribute("y", y + my / 1000 * fs);
    if (color) g0.style.color = color; g0.W = W; return g0; };
  const g = (from, to, cls) => el("g", { "data-from": from, "data-to": to || 9, class: cls || "" });
  /* data */
  const N = 3, K0 = [[.90, .06, .04], [.60, .05, .35], [.75, .20, .05]];
  const PC = ["#7c3aed", "#0891b2", "#d97706"], CROPS = [[40, 50], [250, 80], [120, 280]];
  const rowS = (X) => X.map((r) => r.reduce((a, b) => a + b, 0)), colS = (X) => [0, 1, 2].map((j) => X.reduce((a, r) => a + r[j], 0));
  const scaled = (u, v) => K0.map((r, i) => r.map((x, j) => u[i] * x * v[j]));
  /* precompute the half-steps */
  const HS = [{ u: [1, 1, 1], v: [1, 1, 1], kind: "start" }];
  for (let t = 0; t < 24; t++) { const p = HS[HS.length - 1], X = scaled(p.u, p.v);
    if (t % 2 === 0) { const c = colS(X); HS.push({ u: p.u.slice(), v: p.v.map((x, j) => x / c[j]), kind: "col" }); }
    else { const r = rowS(X); HS.push({ u: p.u.map((x, i) => x / r[i]), v: p.v.slice(), kind: "row" }); } }
  const errOf = (h) => { const X = scaled(h.u, h.v); return Math.max(...rowS(X).map((x) => Math.abs(x - 1)), ...colS(X).map((x) => Math.abs(x - 1))); };
  const QS = scaled(HS[HS.length - 1].u, HS[HS.length - 1].v);
  /* Birkhoff decomposition of Q* (greedy) */
  const PERMS = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [0, 2, 1], [2, 1, 0], [1, 0, 2]];
  const decomp = (() => { const R = QS.map((r) => r.slice()), w = Array(6).fill(0);
    for (let it = 0; it < 6; it++) { let best = -1, bv = 0; PERMS.forEach((p, k) => { const m = Math.min(...p.map((c, r) => R[r][c])); if (m > bv + 1e-9) { bv = m; best = k; } });
      if (best < 0 || bv < 1e-6) break; w[best] += bv; PERMS[best].forEach((c, r) => { R[r][c] -= bv; }); } return w; })();
  /* B3 geometry: coordinates in the 4D affine hull, then a linear map to 3D */
  const flat = (X) => X.flat(), Cn = Array(9).fill(1 / 3);
  const sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), sc = (a, k) => a.map((x) => x * k);
  const pm = (p) => { const m = Array(9).fill(0); p.forEach((c, r) => { m[r * 3 + c] = 1; }); return m; };
  const E = []; [1, 2, 3, 4].forEach((k) => { let w = sub(pm(PERMS[k]), Cn); E.forEach((e) => { w = sub(w, sc(e, dot(w, e))); }); const n = Math.hypot(...w); if (n > 1e-9) E.push(sc(w, 1 / n)); });
  const to3 = (m9) => { const c = E.map((e) => dot(sub(m9, Cn), e)); return [c[0] - c[3], c[1], c[2]]; };
  const V3 = PERMS.map((p) => to3(pm(p)));
  const FACES = []; for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) for (let c = b + 1; c < 6; c++) {
    const u = sub(V3[b], V3[a]), v = sub(V3[c], V3[a]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const sd = V3.map((p, k) => (k === a || k === b || k === c) ? 0 : dot(sub(p, V3[a]), n)); if (sd.every((x) => x <= 1e-9) || sd.every((x) => x >= -1e-9)) FACES.push([a, b, c]); }
  const HULLE = new Set(); FACES.forEach(([a, b, c]) => [[a, b], [b, c], [a, c]].forEach(([x, y]) => HULLE.add(x * 6 + y)));
  const norm3 = (X) => { const s = X.flat().reduce((a, b) => a + b, 0); return X.flat().map((x) => x * 3 / s); };
  const PATH = HS.slice(0, 13).map((h) => to3(norm3(scaled(h.u, h.v))));
  const QS3 = to3(flat(QS)), CEN3 = [0, 0, 0];
  /* defs */
  const defs = el("defs", {});
  defs.innerHTML = '<marker id="sk-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#64748b"/></marker>';
  CROPS.forEach((c, i) => { const cp = el("clipPath", { id: `sk-t${i}` }, defs); el("rect", { x: 20, y: 92 + i * 66 + 5, width: 52, height: 52, rx: 6 }, cp); });
  /* left: matrix */
  const MX = 152, MY = 92, CS = 62, CP = 66, GM = g(1);
  txt(20, 36, "Batch × prototypes", "lbl", GM); txt(20, 54, "rows: images; columns: prototypes", "sm", GM);
  for (let i = 0; i < N; i++) { const tg = el("g", { "clip-path": `url(#sk-t${i})` }, GM);
    const sv = el("svg", { x: 20, y: MY + i * CP + 5, width: 52, height: 52, viewBox: `${CROPS[i][0]} ${CROPS[i][1]} 150 150`, preserveAspectRatio: "xMidYMid slice", style: "overflow:hidden" }, tg);
    el("image", { href: "dino-wsi-patch.jpg", width: 480, height: 480 }, sv); }
  for (let j = 0; j < N; j++) { el("rect", { x: MX + j * CP + 3, y: 64, width: CS - 6, height: 20, rx: 10, fill: PC[j] }, GM); txt(MX + j * CP + CS / 2, 78, `proto ${j + 1}`, "sm mid sk-ph", GM); }
  const cells = [], vals = [];
  for (let i = 0; i < N; i++) { cells.push([]); vals.push([]); for (let j = 0; j < N; j++) {
    cells[i].push(el("rect", { x: MX + j * CP, y: MY + i * CP, width: CS, height: CS, rx: 8, class: "sk-cell" }, GM)); vals[i].push(txt(MX + j * CP + CS / 2, MY + i * CP + CS / 2 + 6, "", "sk-v mid", GM)); } }
  const GU = g(2); math("u", 96, 80, 15, GU, "middle", "#9a3412"); const uT = []; for (let i = 0; i < N; i++) { el("rect", { x: 78, y: MY + i * CP + 18, width: 66, height: 26, rx: 7, class: "sk-sc" }, GU); uT.push(txt(111, MY + i * CP + 36, "", "sm mid sk-sct", GU)); }
  const GV = g(2); math("v", MX - 14, MY + 3 * CP + 20, 15, GV, "end", "#9a3412"); const vT = []; for (let j = 0; j < N; j++) { el("rect", { x: MX + j * CP + 2, y: MY + 3 * CP + 4, width: CS - 4, height: 26, rx: 7, class: "sk-sc" }, GV); vT.push(txt(MX + j * CP + CS / 2, MY + 3 * CP + 22, "", "sm mid sk-sct", GV)); }
  const GF = g(4); math("Qd", 20, 360, 15, GF); txt(20, 396, "only the two scaling vectors change", "sm", GF);
  const flash = el("rect", { class: "sk-flash", rx: 10, opacity: 0 }, GM);
  /* right (steps 1-4): marginal bars and error plot */
  const BX = 470, BS = 130, GB = g(1, 4);
  txt(380, 36, "Row sums (one per image)", "lbl", GB);
  const rb = [], rbt = []; for (let i = 0; i < N; i++) { txt(380, 66 + i * 30, `image ${i + 1}`, "sm", GB); el("rect", { x: BX, y: 54 + i * 30, width: 260, height: 16, rx: 8, class: "sk-track" }, GB);
    rb.push(el("rect", { x: BX, y: 54 + i * 30, height: 16, rx: 8, class: "sk-rb" }, GB)); rbt.push(txt(0, 67 + i * 30, "", "sm sk-bt", GB)); }
  txt(380, 168, "Column sums (one per prototype)", "lbl", GB);
  const cb = [], cbt = []; for (let j = 0; j < N; j++) { txt(380, 198 + j * 30, `proto ${j + 1}`, "sm", GB); el("rect", { x: BX, y: 186 + j * 30, width: 260, height: 16, rx: 8, class: "sk-track" }, GB);
    cb.push(el("rect", { x: BX, y: 186 + j * 30, height: 16, rx: 8, fill: PC[j] }, GB)); cbt.push(txt(0, 199 + j * 30, "", "sm sk-bt", GB)); }
  el("path", { d: `M${BX + BS} 48V138M${BX + BS} 180V270`, class: "sk-one" }, GB); txt(BX + BS, 286, "target: 1", "sm mid sk-onet", GB);
  const GE = g(4, 4), EX0 = 430, EX1 = 730, EY0 = 330, EY1 = 486;
  txt(380, 318, "Largest marginal error, log scale", "lbl", GE);
  el("path", { d: `M${EX0} ${EY0}V${EY1}H${EX1}`, class: "gmd-axis" }, GE);
  const ey = (e) => EY0 + (0 - Math.log10(Math.max(e, 1e-8))) / 8 * (EY1 - EY0), ex = (k) => EX0 + 6 + k * (EX1 - EX0 - 12) / 12;
  [1, 1e-2, 1e-4, 1e-6, 1e-8].forEach((e, i) => { txt(EX0 - 6, ey(e) + 4, ["1", "10⁻²", "10⁻⁴", "10⁻⁶", "10⁻⁸"][i], "sm", GE).setAttribute("text-anchor", "end"); });
  for (let it = 1; it <= 6; it++) txt(ex(2 * it), EY1 + 16, it, "sm mid", GE);
  txt(EX1, EY1 + 32, "iteration", "sm", GE).setAttribute("text-anchor", "end");
  el("path", { d: `M${ex(6)} ${EY0}V${EY1}`, class: "sk-stop" }, GE); txt(ex(6) + 6, EY0 + 12, "DINOv2 stops here", "sm sk-stopt", GE);
  const eLine = el("polyline", { class: "sk-eline", points: "" }, GE), eDots = el("g", {}, GE);
  /* right (steps 5-6): Birkhoff polytope */
  const PX = 560, PY = 262, PS = 116, GP = g(5);
  txt(372, 36, "Birkhoff polytope", "lbl", GP); txt(372, 54, "3 × 3 doubly stochastic matrices; drag to rotate", "sm", GP);
  const hit = el("rect", { x: 360, y: 64, width: 392, height: 396, fill: "transparent", class: "sk-hit" }, GP);
  const faceG = el("g", {}, GP), edgeG = el("g", {}, GP), decG = el("g", {}, GP), pathG = el("g", {}, GP), vtxG = el("g", {}, GP);
  const faces = FACES.map(() => el("path", { class: "sk-face" }, faceG));
  const edges = []; for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) edges.push({ a, b, hull: HULLE.has(a * 6 + b), e: el("line", { class: HULLE.has(a * 6 + b) ? "sk-edge" : "sk-edge in" }, edgeG) });
  const decL = PERMS.map(() => el("line", { class: "sk-dec", opacity: 0 }, decG)), decT = PERMS.map(() => txt(0, 0, "", "sk-dect mid", decG));
  const pathL = el("polyline", { class: "sk-path", points: "" }, pathG), pathD = PATH.map((_, k) => el("circle", { r: k === 0 ? 4.5 : 2.6, class: k === 0 ? "sk-p0" : "sk-pd" }, pathG));
  const cenD = el("circle", { r: 3.5, class: "sk-cen" }, pathG), qsD = el("circle", { r: 7, class: "sk-qs" }, pathG);
  const qsL = math("Qs", 0, 0, 15, pathG, null, "#166534"), cenL = math("Jc", 0, 0, 13, pathG, null, "#64748b"), p0L = math("Q0", 0, 0, 13, pathG, null, "#475569");
  const vtx = PERMS.map((p, k) => { const G = el("g", { class: "sk-vtx " + (k < 3 ? "ev" : "od") }, vtxG); el("rect", { x: -17, y: -17, width: 34, height: 34, rx: 6 }, G);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) el("rect", { x: -13 + c * 9, y: -13 + r * 9, width: 8, height: 8, rx: 1.5, class: p[r] === c ? "on" : "off" }, G); return G; });
  const GKey = g(5); el("rect", { x: 372, y: 466, width: 12, height: 12, rx: 3, class: "sk-kev" }, GKey); txt(390, 476, "even permutations", "sm", GKey);
  el("rect", { x: 520, y: 466, width: 12, height: 12, rx: 3, class: "sk-kod" }, GKey); txt(538, 476, "odd permutations", "sm", GKey);
  txt(372, 496, "B₃ is 4-dimensional; this is a 3D projection.", "sm", GKey); txt(372, 512, "Dashed edges pass through its inside in this view.", "sm", GKey);
  let yaw = .6, pitch = .38, drag = null, spin = 0, pathN = 0, showDec = false;
  const rot = ([x, y, z]) => { const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch); const x1 = cy * x + sy * z, z1 = -sy * x + cy * z, y1 = cp * y - sp * z1, z2 = sp * y + cp * z1; return [x1, y1, z2]; };
  const prj = (p) => { const [x, y, z] = rot(p), f = 1 / (1 + z * .08); return [PX + x * PS * f, PY - y * PS * f, z]; };
  const render = () => { const P2 = V3.map(prj);
    FACES.map((f, k) => [k, f.reduce((s, i) => s + P2[i][2], 0)]).sort((a, b) => b[1] - a[1]).forEach(([k]) => { const f = FACES[k]; faces[k].setAttribute("d", "M" + f.map((i) => P2[i][0].toFixed(1) + " " + P2[i][1].toFixed(1)).join("L") + "Z"); faceG.appendChild(faces[k]); });
    edges.forEach(({ a, b, e }) => { e.setAttribute("x1", P2[a][0]); e.setAttribute("y1", P2[a][1]); e.setAttribute("x2", P2[b][0]); e.setAttribute("y2", P2[b][1]); e.style.opacity = (.55 + .45 * (1 - (P2[a][2] + P2[b][2] + 3) / 6)).toFixed(2); });
    PERMS.map((_, k) => [k, P2[k][2]]).sort((a, b) => b[1] - a[1]).forEach(([k]) => { vtx[k].setAttribute("transform", `translate(${P2[k][0].toFixed(1)} ${P2[k][1].toFixed(1)}) scale(${(1.05 - P2[k][2] * .08).toFixed(3)})`); vtxG.appendChild(vtx[k]); });
    const pp = PATH.slice(0, pathN + 1).map(prj); pathL.setAttribute("points", pp.map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" "));
    pathD.forEach((c, k) => { const q = prj(PATH[k]); c.setAttribute("cx", q[0]); c.setAttribute("cy", q[1]); c.style.opacity = k <= pathN ? 1 : 0; });
    const q0 = prj(PATH[0]), qs = prj(QS3), ce = prj(CEN3);
    cenD.setAttribute("cx", ce[0]); cenD.setAttribute("cy", ce[1]); const cm = cenL.querySelector("svg"); cm.setAttribute("x", ce[0] - 10); cm.setAttribute("y", ce[1] + 8); cenL.style.opacity = showDec ? 0 : 1; p0L.style.opacity = showDec ? 0 : 1;
    qsD.setAttribute("cx", qs[0]); qsD.setAttribute("cy", qs[1]); qsD.style.opacity = pathN >= PATH.length - 1 ? 1 : 0; const qm = qsL.querySelector("svg"); qm.setAttribute("x", qs[0] + 10); qm.setAttribute("y", qs[1] - 22); qsL.style.opacity = qsD.style.opacity;
    const pm0 = p0L.querySelector("svg"); pm0.setAttribute("x", q0[0] - 36); pm0.setAttribute("y", q0[1] - 18);
    decL.forEach((l, k) => { const on = showDec && decomp[k] > .004, v = P2[k]; l.setAttribute("x1", qs[0]); l.setAttribute("y1", qs[1]); l.setAttribute("x2", v[0]); l.setAttribute("y2", v[1]); l.style.strokeWidth = (1 + 14 * decomp[k]).toFixed(1); l.setAttribute("opacity", on ? .75 : 0);
      decT[k].setAttribute("x", (qs[0] + v[0]) / 2); decT[k].setAttribute("y", (qs[1] + v[1]) / 2 - 6); decT[k].textContent = on ? decomp[k].toFixed(2) : ""; }); };
  hit.addEventListener("pointerdown", (e) => { drag = [e.clientX, e.clientY, yaw, pitch]; hit.setPointerCapture(e.pointerId); });
  hit.addEventListener("pointermove", (e) => { if (!drag) return; const r = svg.getBoundingClientRect(), k = 760 / r.width; yaw = drag[2] + (e.clientX - drag[0]) * k * .012; pitch = Math.max(-1.3, Math.min(1.3, drag[3] + (e.clientY - drag[1]) * k * .012)); render(); });
  hit.addEventListener("pointerup", () => { drag = null; });
  /* state */
  let timers = [], raf = 0, cur = 1;
  const stop = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); cancelAnimationFrame(spin); };
  const later = (ms, f) => timers.push(setTimeout(f, ms));
  const show = (s) => svg.querySelectorAll("[data-from]").forEach((e) => { const on = s >= +e.dataset.from && s <= +e.dataset.to; e.style.opacity = on ? 1 : 0; e.style.pointerEvents = on ? "" : "none"; });
  const ccol = (v) => `hsl(265 70% ${Math.max(40, 97 - v * 62)}%)`;
  const paint = (u, v, alpha) => { const X = scaled(u, v);
    X.forEach((r, i) => r.forEach((x, j) => { const a = alpha === undefined ? 1 : Math.max(0, Math.min(1, alpha * 3 - (i * 3 + j) * .2)); cells[i][j].setAttribute("fill", ccol(x * a)); vals[i][j].textContent = a > .02 ? (x * a).toFixed(2) : ""; vals[i][j].classList.toggle("lt", x * a > .55); }));
    const R = rowS(X), Cc = colS(X), A = alpha === undefined ? 1 : Math.max(0, Math.min(1, alpha));
    R.forEach((x, i) => { const w = Math.min(2, x * A) * BS; rb[i].setAttribute("width", w); rbt[i].setAttribute("x", BX + w + 6); rbt[i].textContent = (x * A).toFixed(2); rb[i].classList.toggle("ok", Math.abs(x - 1) < .005 && A === 1); });
    Cc.forEach((x, j) => { const w = Math.min(2, x * A) * BS; cb[j].setAttribute("width", w); cbt[j].setAttribute("x", BX + w + 6); cbt[j].textContent = (x * A).toFixed(2); });
    u.forEach((x, i) => { uT[i].textContent = "× " + x.toFixed(2); }); v.forEach((x, j) => { vT[j].textContent = "× " + x.toFixed(2); }); return X; };
  const tween = (h0, h1, ms, done) => { const T0 = performance.now(); const fr = (t) => { const q = Math.min(1, (t - T0) / ms), e = q < .5 ? 2 * q * q : 1 - (-2 * q + 2) ** 2 / 2;
      paint(h0.u.map((x, i) => x + (h1.u[i] - x) * e), h0.v.map((x, j) => x + (h1.v[j] - x) * e)); if (q < 1) raf = requestAnimationFrame(fr); else if (done) done(); }; raf = requestAnimationFrame(fr); };
  const flashCols = () => { flash.setAttribute("x", MX - 4); flash.setAttribute("y", MY - 4); flash.setAttribute("width", 3 * CP + 4); flash.setAttribute("height", 3 * CP + 4); flash.setAttribute("opacity", 1); flash.classList.remove("go"); void flash.getBBox(); flash.classList.add("go"); };
  const I = (s) => `<i>${s}</i>`, nv = (v) => `<b>${v}</b>`;
  const say = (a, b) => { read.innerHTML = `<span class="gmd-k">${a}</span><span class="gmd-m2">${b}</span>`; };
  const plotErr = (n) => { const pts = []; eDots.innerHTML = ""; for (let k = 1; k <= n; k++) { const x = ex(k), y = ey(errOf(HS[k])); pts.push(x.toFixed(1) + "," + y.toFixed(1)); el("circle", { cx: x, cy: y, r: 3.6, class: HS[k].kind === "col" ? "sk-ec" : "sk-er" }, eDots); } eLine.setAttribute("points", pts.join(" ")); };
  const spinLoop = () => { const fr = () => { if (!drag) yaw += .004; render(); spin = requestAnimationFrame(fr); }; spin = requestAnimationFrame(fr); };
  const step = (s) => {
    stop(); cur = s; d.dataset.s = s;
    d.querySelectorAll(".gmd-steps button").forEach((b) => { b.setAttribute("aria-current", +b.dataset.s === s ? "step" : "false"); b.classList.toggle("done", +b.dataset.s < s); });
    d.style.setProperty("--gmd-p", (s - 1) / 5);
    d.querySelector('[data-a="next"]').textContent = s === 6 ? "Done" : "Next →";
    show(s); flash.setAttribute("opacity", 0); showDec = false;
    if (s === 1) { const T0 = performance.now(); const fr = (t) => { const q = Math.min(1, (t - T0) / 1600); paint(HS[0].u, HS[0].v, q); if (q < 1) raf = requestAnimationFrame(fr); }; raf = requestAnimationFrame(fr);
      const c = colS(K0); say("Rows sum to 1 (a softmax per image), columns do not", `prototype 1 takes ${nv(c[0].toFixed(2))} of the batch, prototype 2 only ${nv(c[1].toFixed(2))}`); return; }
    if (s === 2) { paint(HS[0].u, HS[0].v); later(500, () => tween(HS[0], HS[1], 1300, () => { const r = rowS(scaled(HS[1].u, HS[1].v)); say("Every prototype now gets total mass 1", `but the row sums are ${nv(r.map((x) => x.toFixed(2)).join(", "))}`); }));
      say("Divide each column by its sum", `${I("v")}<sub><i>k</i></sub> ← ${I("v")}<sub><i>k</i></sub> / (column sum)<sub><i>k</i></sub>`); return; }
    if (s === 3) { paint(HS[1].u, HS[1].v); later(500, () => tween(HS[1], HS[2], 1300, () => { const c = colS(scaled(HS[2].u, HS[2].v)); say("Each image is a distribution again", `the column sums drift to ${nv(c.map((x) => x.toFixed(2)).join(", "))}, much closer to 1`); }));
      say("Divide each row by its sum", `${I("u")}<sub><i>b</i></sub> ← ${I("u")}<sub><i>b</i></sub> / (row sum)<sub><i>b</i></sub>`); return; }
    if (s === 4) { paint(HS[2].u, HS[2].v); plotErr(2); let k = 2; const go1 = () => { if (k >= 12) { say("After 6 iterations every sum reads 1.00", `largest error ${nv(errOf(HS[12]).toExponential(1))}; each further iteration shrinks it again`); return; }
        tween(HS[k], HS[k + 1], 420, () => { k++; plotErr(k); say(`Iteration ${Math.ceil(k / 2)}: normalize ${HS[k].kind === "col" ? "columns" : "rows"}`, `largest marginal error ${nv(errOf(HS[k]).toExponential(1))}`); later(140, go1); }); };
      say("Alternate the two normalizations", "the error shrinks by a constant factor each iteration"); later(600, go1); return; }
    paint(HS[HS.length - 1].u, HS[HS.length - 1].v);
    if (s === 5) { pathN = 0; render(); spinLoop(); let k = 0; const adv = () => { k++; pathN = k; if (k < PATH.length - 1) later(k < 4 ? 520 : 200, adv);
          say(k < PATH.length - 1 ? `Sinkhorn iterate ${k} (half-step), projected` : "Q★ lies inside the polytope", k < PATH.length - 1 ? "each step satisfies one set of sums; the path closes in on the polytope" : `rows and columns all sum to 1; the centre is the uniform matrix ${I("J")}/3`); };
      say("Vertices are the 6 permutation matrices", "each vertex: every image sent to exactly one prototype"); later(900, adv); return; }
    if (s === 6) { pathN = PATH.length - 1; showDec = true; render(); spinLoop();
      const terms = PERMS.map((_, k) => [decomp[k], k]).filter((x) => x[0] > .004).sort((a, b) => b[0] - a[0]);
      say(`Q★ mixes ${terms.length} permutation matrices`, `weights on the lines: ${terms.map(([w]) => nv(w.toFixed(2))).join(" + ")} = 1`); }
  };
  const go = (s) => step(Math.max(1, Math.min(6, s)));
  d.querySelectorAll(".gmd-steps button").forEach((b) => b.addEventListener("click", () => go(+b.dataset.s)));
  d.querySelector('[data-a="prev"]').addEventListener("click", () => go(cur - 1));
  d.querySelector('[data-a="next"]').addEventListener("click", () => { if (cur === 6) d.close(); else go(cur + 1); });
  d.querySelector('[data-a="play"]').addEventListener("click", () => go(cur));
  const open = () => { d.showModal(); go(1); };
  d.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") go(cur + 1); if (e.key === "ArrowLeft") go(cur - 1); if (e.key !== "Escape") e.stopPropagation(); });
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("close", stop);
  return open;
}

/* DV:DIALOG The DALL-E dVAE tokenizer */
function initializeDv(d) {
  const MJ = {"x": "<svg style=\"vertical-align: -0.025ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"1.294ex\" height=\"1.025ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -442 572 453\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D465\" d=\"M52 289Q59 331 106 386T222 442Q257 442 286 424T329 379Q371 442 430 442Q467 442 494 420T522 361Q522 332 508 314T481 292T458 288Q439 288 427 299T415 328Q415 374 465 391Q454 404 425 404Q412 404 406 402Q368 386 350 336Q290 115 290 78Q290 50 306 38T341 26Q378 26 414 59T463 140Q466 150 469 151T485 153H489Q504 153 504 145Q504 144 502 134Q486 77 440 33T333 -11Q263 -11 227 52Q186 -10 133 -10H127Q78 -10 57 16T35 71Q35 103 54 123T99 143Q142 143 142 101Q142 81 130 66T107 46T94 41L91 40Q91 39 97 36T113 29T132 26Q168 26 194 71Q203 87 217 139T245 247T261 313Q266 340 266 352Q266 380 251 392T217 404Q177 404 142 372T93 290Q91 281 88 280T72 278H58Q52 284 52 289Z\"></path></g></g></g></svg>", "l": "<svg style=\"vertical-align: -0.045ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"0.943ex\" height=\"1.64ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -705 417 725\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"2113\" d=\"M345 104T349 104T361 95T369 80T352 59Q268 -20 206 -20Q170 -20 146 3T113 53T99 104L94 129Q94 130 79 116T48 86T28 70Q22 70 15 79T7 94Q7 98 12 103T58 147L91 179V185Q91 186 91 191T92 200Q92 282 128 400T223 612T336 705Q397 705 397 636V627Q397 453 194 233Q185 223 180 218T174 211T171 208T165 201L163 186Q159 142 159 123Q159 17 208 17Q228 17 253 30T293 56T335 94Q345 104 349 104ZM360 634Q360 655 354 661T336 668Q328 668 322 666T302 645T272 592Q252 547 229 467T192 330L179 273Q179 272 186 280T204 300T221 322Q327 453 355 590Q360 612 360 634Z\"></path></g></g></g></svg>", "xh": "<svg style=\"vertical-align: -0.025ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"1.294ex\" height=\"1.857ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -810 572 821\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"TeXAtom\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mover\"><g data-mml-node=\"mi\"><path data-c=\"1D465\" d=\"M52 289Q59 331 106 386T222 442Q257 442 286 424T329 379Q371 442 430 442Q467 442 494 420T522 361Q522 332 508 314T481 292T458 288Q439 288 427 299T415 328Q415 374 465 391Q454 404 425 404Q412 404 406 402Q368 386 350 336Q290 115 290 78Q290 50 306 38T341 26Q378 26 414 59T463 140Q466 150 469 151T485 153H489Q504 153 504 145Q504 144 502 134Q486 77 440 33T333 -11Q263 -11 227 52Q186 -10 133 -10H127Q78 -10 57 16T35 71Q35 103 54 123T99 143Q142 143 142 101Q142 81 130 66T107 46T94 41L91 40Q91 39 97 36T113 29T132 26Q168 26 194 71Q203 87 217 139T245 247T261 313Q266 340 266 352Q266 380 251 392T217 404Q177 404 142 372T93 290Q91 281 88 280T72 278H58Q52 284 52 289Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(313.8,16) translate(-250 0)\"><path data-c=\"5E\" d=\"M112 560L249 694L257 686Q387 562 387 560L361 531Q359 532 303 581L250 627L195 580Q182 569 169 557T148 538L140 532Q138 530 125 546L112 560Z\"></path></g></g></g></g></g></svg>", "lk": "<svg style=\"vertical-align: -0.357ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"1.965ex\" height=\"1.952ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -705 868.4 862.8\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"mi\"><path data-c=\"2113\" d=\"M345 104T349 104T361 95T369 80T352 59Q268 -20 206 -20Q170 -20 146 3T113 53T99 104L94 129Q94 130 79 116T48 86T28 70Q22 70 15 79T7 94Q7 98 12 103T58 147L91 179V185Q91 186 91 191T92 200Q92 282 128 400T223 612T336 705Q397 705 397 636V627Q397 453 194 233Q185 223 180 218T174 211T171 208T165 201L163 186Q159 142 159 123Q159 17 208 17Q228 17 253 30T293 56T335 94Q345 104 349 104ZM360 634Q360 655 354 661T336 668Q328 668 322 666T302 645T272 592Q252 547 229 467T192 330L179 273Q179 272 186 280T204 300T221 322Q327 453 355 590Q360 612 360 634Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(450,-150) scale(0.707)\"><path data-c=\"1D458\" d=\"M121 647Q121 657 125 670T137 683Q138 683 209 688T282 694Q294 694 294 686Q294 679 244 477Q194 279 194 272Q213 282 223 291Q247 309 292 354T362 415Q402 442 438 442Q468 442 485 423T503 369Q503 344 496 327T477 302T456 291T438 288Q418 288 406 299T394 328Q394 353 410 369T442 390L458 393Q446 405 434 405H430Q398 402 367 380T294 316T228 255Q230 254 243 252T267 246T293 238T320 224T342 206T359 180T365 147Q365 130 360 106T354 66Q354 26 381 26Q429 26 459 145Q461 153 479 153H483Q499 153 499 144Q499 139 496 130Q455 -11 378 -11Q333 -11 305 15T277 90Q277 108 280 121T283 145Q283 167 269 183T234 206T200 217T182 220H180Q168 178 159 139T145 81T136 44T129 20T122 7T111 -2Q98 -11 83 -11Q66 -11 57 -1T48 16Q48 26 85 176T158 471L195 616Q196 629 188 632T149 637H144Q134 637 131 637T124 640T121 647Z\"></path></g></g></g></g></svg>", "gk": "<svg style=\"vertical-align: -0.464ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"2.1ex\" height=\"1.464ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -442 928.4 647\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"mi\"><path data-c=\"1D454\" d=\"M311 43Q296 30 267 15T206 0Q143 0 105 45T66 160Q66 265 143 353T314 442Q361 442 401 394L404 398Q406 401 409 404T418 412T431 419T447 422Q461 422 470 413T480 394Q480 379 423 152T363 -80Q345 -134 286 -169T151 -205Q10 -205 10 -137Q10 -111 28 -91T74 -71Q89 -71 102 -80T116 -111Q116 -121 114 -130T107 -144T99 -154T92 -162L90 -164H91Q101 -167 151 -167Q189 -167 211 -155Q234 -144 254 -122T282 -75Q288 -56 298 -13Q311 35 311 43ZM384 328L380 339Q377 350 375 354T369 368T359 382T346 393T328 402T306 405Q262 405 221 352Q191 313 171 233T151 117Q151 38 213 38Q269 38 323 108L331 118L384 328Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(510,-150) scale(0.707)\"><path data-c=\"1D458\" d=\"M121 647Q121 657 125 670T137 683Q138 683 209 688T282 694Q294 694 294 686Q294 679 244 477Q194 279 194 272Q213 282 223 291Q247 309 292 354T362 415Q402 442 438 442Q468 442 485 423T503 369Q503 344 496 327T477 302T456 291T438 288Q418 288 406 299T394 328Q394 353 410 369T442 390L458 393Q446 405 434 405H430Q398 402 367 380T294 316T228 255Q230 254 243 252T267 246T293 238T320 224T342 206T359 180T365 147Q365 130 360 106T354 66Q354 26 381 26Q429 26 459 145Q461 153 479 153H483Q499 153 499 144Q499 139 496 130Q455 -11 378 -11Q333 -11 305 15T277 90Q277 108 280 121T283 145Q283 167 269 183T234 206T200 217T182 220H180Q168 178 159 139T145 81T136 44T129 20T122 7T111 -2Q98 -11 83 -11Q66 -11 57 -1T48 16Q48 26 85 176T158 471L195 616Q196 629 188 632T149 637H144Q134 637 131 637T124 640T121 647Z\"></path></g></g></g></g></svg>", "yk": "<svg style=\"vertical-align: -0.464ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"2.13ex\" height=\"1.464ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -442 941.4 647\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"mi\"><path data-c=\"1D466\" d=\"M21 287Q21 301 36 335T84 406T158 442Q199 442 224 419T250 355Q248 336 247 334Q247 331 231 288T198 191T182 105Q182 62 196 45T238 27Q261 27 281 38T312 61T339 94Q339 95 344 114T358 173T377 247Q415 397 419 404Q432 431 462 431Q475 431 483 424T494 412T496 403Q496 390 447 193T391 -23Q363 -106 294 -155T156 -205Q111 -205 77 -183T43 -117Q43 -95 50 -80T69 -58T89 -48T106 -45Q150 -45 150 -87Q150 -107 138 -122T115 -142T102 -147L99 -148Q101 -153 118 -160T152 -167H160Q177 -167 186 -165Q219 -156 247 -127T290 -65T313 -9T321 21L315 17Q309 13 296 6T270 -6Q250 -11 231 -11Q185 -11 150 11T104 82Q103 89 103 113Q103 170 138 262T173 379Q173 380 173 381Q173 390 173 393T169 400T158 404H154Q131 404 112 385T82 344T65 302T57 280Q55 278 41 278H27Q21 284 21 287Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(523,-150) scale(0.707)\"><path data-c=\"1D458\" d=\"M121 647Q121 657 125 670T137 683Q138 683 209 688T282 694Q294 694 294 686Q294 679 244 477Q194 279 194 272Q213 282 223 291Q247 309 292 354T362 415Q402 442 438 442Q468 442 485 423T503 369Q503 344 496 327T477 302T456 291T438 288Q418 288 406 299T394 328Q394 353 410 369T442 390L458 393Q446 405 434 405H430Q398 402 367 380T294 316T228 255Q230 254 243 252T267 246T293 238T320 224T342 206T359 180T365 147Q365 130 360 106T354 66Q354 26 381 26Q429 26 459 145Q461 153 479 153H483Q499 153 499 144Q499 139 496 130Q455 -11 378 -11Q333 -11 305 15T277 90Q277 108 280 121T283 145Q283 167 269 183T234 206T200 217T182 220H180Q168 178 159 139T145 81T136 44T129 20T122 7T111 -2Q98 -11 83 -11Q66 -11 57 -1T48 16Q48 26 85 176T158 471L195 616Q196 629 188 632T149 637H144Q134 637 131 637T124 640T121 647Z\"></path></g></g></g></g></svg>", "ck": "<svg style=\"vertical-align: -0.357ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"2.001ex\" height=\"1.357ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -442 884.4 599.8\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"mi\"><path data-c=\"1D450\" d=\"M34 159Q34 268 120 355T306 442Q362 442 394 418T427 355Q427 326 408 306T360 285Q341 285 330 295T319 325T330 359T352 380T366 386H367Q367 388 361 392T340 400T306 404Q276 404 249 390Q228 381 206 359Q162 315 142 235T121 119Q121 73 147 50Q169 26 205 26H209Q321 26 394 111Q403 121 406 121Q410 121 419 112T429 98T420 83T391 55T346 25T282 0T202 -11Q127 -11 81 37T34 159Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(466,-150) scale(0.707)\"><path data-c=\"1D458\" d=\"M121 647Q121 657 125 670T137 683Q138 683 209 688T282 694Q294 694 294 686Q294 679 244 477Q194 279 194 272Q213 282 223 291Q247 309 292 354T362 415Q402 442 438 442Q468 442 485 423T503 369Q503 344 496 327T477 302T456 291T438 288Q418 288 406 299T394 328Q394 353 410 369T442 390L458 393Q446 405 434 405H430Q398 402 367 380T294 316T228 255Q230 254 243 252T267 246T293 238T320 224T342 206T359 180T365 147Q365 130 360 106T354 66Q354 26 381 26Q429 26 459 145Q461 153 479 153H483Q499 153 499 144Q499 139 496 130Q455 -11 378 -11Q333 -11 305 15T277 90Q277 108 280 121T283 145Q283 167 269 183T234 206T200 217T182 220H180Q168 178 159 139T145 81T136 44T129 20T122 7T111 -2Q98 -11 83 -11Q66 -11 57 -1T48 16Q48 26 85 176T158 471L195 616Q196 629 188 632T149 637H144Q134 637 131 637T124 640T121 647Z\"></path></g></g></g></g></svg>", "ei": "<svg style=\"vertical-align: -0.357ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"1.794ex\" height=\"1.357ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -442 793 599.8\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"mi\"><path data-c=\"1D452\" d=\"M39 168Q39 225 58 272T107 350T174 402T244 433T307 442H310Q355 442 388 420T421 355Q421 265 310 237Q261 224 176 223Q139 223 138 221Q138 219 132 186T125 128Q125 81 146 54T209 26T302 45T394 111Q403 121 406 121Q410 121 419 112T429 98T420 82T390 55T344 24T281 -1T205 -11Q126 -11 83 42T39 168ZM373 353Q367 405 305 405Q272 405 244 391T199 357T170 316T154 280T149 261Q149 260 169 260Q282 260 327 284T373 353Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(499,-150) scale(0.707)\"><path data-c=\"1D456\" d=\"M184 600Q184 624 203 642T247 661Q265 661 277 649T290 619Q290 596 270 577T226 557Q211 557 198 567T184 600ZM21 287Q21 295 30 318T54 369T98 420T158 442Q197 442 223 419T250 357Q250 340 236 301T196 196T154 83Q149 61 149 51Q149 26 166 26Q175 26 185 29T208 43T235 78T260 137Q263 149 265 151T282 153Q302 153 302 143Q302 135 293 112T268 61T223 11T161 -11Q129 -11 102 10T74 74Q74 91 79 106T122 220Q160 321 166 341T173 380Q173 404 156 404H154Q124 404 99 371T61 287Q60 286 59 284T58 281T56 279T53 278T49 278T41 278H27Q21 284 21 287Z\"></path></g></g></g></g></svg>", "zi": "<svg style=\"vertical-align: -0.357ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"1.792ex\" height=\"1.357ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -442 792 599.8\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"msub\"><g data-mml-node=\"mi\"><path data-c=\"1D467\" d=\"M347 338Q337 338 294 349T231 360Q211 360 197 356T174 346T162 335T155 324L153 320Q150 317 138 317Q117 317 117 325Q117 330 120 339Q133 378 163 406T229 440Q241 442 246 442Q271 442 291 425T329 392T367 375Q389 375 411 408T434 441Q435 442 449 442H462Q468 436 468 434Q468 430 463 420T449 399T432 377T418 358L411 349Q368 298 275 214T160 106L148 94L163 93Q185 93 227 82T290 71Q328 71 360 90T402 140Q406 149 409 151T424 153Q443 153 443 143Q443 138 442 134Q425 72 376 31T278 -11Q252 -11 232 6T193 40T155 57Q111 57 76 -3Q70 -11 59 -11H54H41Q35 -5 35 -2Q35 13 93 84Q132 129 225 214T340 322Q352 338 347 338Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(498,-150) scale(0.707)\"><path data-c=\"1D456\" d=\"M184 600Q184 624 203 642T247 661Q265 661 277 649T290 619Q290 596 270 577T226 557Q211 557 198 567T184 600ZM21 287Q21 295 30 318T54 369T98 420T158 442Q197 442 223 419T250 357Q250 340 236 301T196 196T154 83Q149 61 149 51Q149 26 166 26Q175 26 185 29T208 43T235 78T260 137Q263 149 265 151T282 153Q302 153 302 143Q302 135 293 112T268 61T223 11T161 -11Q129 -11 102 10T74 74Q74 91 79 106T122 220Q160 321 166 341T173 380Q173 404 156 404H154Q124 404 99 371T61 287Q60 286 59 284T58 281T56 279T53 278T49 278T41 278H27Q21 284 21 287Z\"></path></g></g></g></g></svg>", "rec": "<svg style=\"vertical-align: -0.566ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"10.332ex\" height=\"2.262ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -750 4566.9 1000\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"6C\" d=\"M42 46H56Q95 46 103 60V68Q103 77 103 91T103 124T104 167T104 217T104 272T104 329Q104 366 104 407T104 482T104 542T103 586T103 603Q100 622 89 628T44 637H26V660Q26 683 28 683L38 684Q48 685 67 686T104 688Q121 689 141 690T171 693T182 694H185V379Q185 62 186 60Q190 52 198 49Q219 46 247 46H263V0H255L232 1Q209 2 183 2T145 3T107 3T57 1L34 0H26V46H42Z\"></path><path data-c=\"6E\" d=\"M41 46H55Q94 46 102 60V68Q102 77 102 91T102 122T103 161T103 203Q103 234 103 269T102 328V351Q99 370 88 376T43 385H25V408Q25 431 27 431L37 432Q47 433 65 434T102 436Q119 437 138 438T167 441T178 442H181V402Q181 364 182 364T187 369T199 384T218 402T247 421T285 437Q305 442 336 442Q450 438 463 329Q464 322 464 190V104Q464 66 466 59T477 49Q498 46 526 46H542V0H534L510 1Q487 2 460 2T422 3Q319 3 310 0H302V46H318Q379 46 379 62Q380 64 380 200Q379 335 378 343Q372 371 358 385T334 402T308 404Q263 404 229 370Q202 343 195 315T187 232V168V108Q187 78 188 68T191 55T200 49Q221 46 249 46H265V0H257L234 1Q210 2 183 2T145 3Q42 3 33 0H25V46H41Z\" transform=\"translate(278,0)\"></path></g><g data-mml-node=\"mo\" transform=\"translate(834,0)\"><path data-c=\"2061\" d=\"\"></path></g><g data-mml-node=\"msub\" transform=\"translate(1000.7,0)\"><g data-mml-node=\"mi\"><path data-c=\"1D45D\" d=\"M23 287Q24 290 25 295T30 317T40 348T55 381T75 411T101 433T134 442Q209 442 230 378L240 387Q302 442 358 442Q423 442 460 395T497 281Q497 173 421 82T249 -10Q227 -10 210 -4Q199 1 187 11T168 28L161 36Q160 35 139 -51T118 -138Q118 -144 126 -145T163 -148H188Q194 -155 194 -157T191 -175Q188 -187 185 -190T172 -194Q170 -194 161 -194T127 -193T65 -192Q-5 -192 -24 -194H-32Q-39 -187 -39 -183Q-37 -156 -26 -148H-6Q28 -147 33 -136Q36 -130 94 103T155 350Q156 355 156 364Q156 405 131 405Q109 405 94 377T71 316T59 280Q57 278 43 278H29Q23 284 23 287ZM178 102Q200 26 252 26Q282 26 310 49T356 107Q374 141 392 215T411 325V331Q411 405 350 405Q339 405 328 402T306 393T286 380T269 365T254 350T243 336T235 326L232 322Q232 321 229 308T218 264T204 212Q178 106 178 102Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(536,-150) scale(0.707)\"><path data-c=\"1D703\" d=\"M35 200Q35 302 74 415T180 610T319 704Q320 704 327 704T339 705Q393 701 423 656Q462 596 462 495Q462 380 417 261T302 66T168 -10H161Q125 -10 99 10T60 63T41 130T35 200ZM383 566Q383 668 330 668Q294 668 260 623T204 521T170 421T157 371Q206 370 254 370L351 371Q352 372 359 404T375 484T383 566ZM113 132Q113 26 166 26Q181 26 198 36T239 74T287 161T335 307L340 324H145Q145 321 136 286T120 208T113 132Z\"></path></g></g><g data-mml-node=\"mo\" transform=\"translate(1918.3,0)\"><path data-c=\"28\" d=\"M94 250Q94 319 104 381T127 488T164 576T202 643T244 695T277 729T302 750H315H319Q333 750 333 741Q333 738 316 720T275 667T226 581T184 443T167 250T184 58T225 -81T274 -167T316 -220T333 -241Q333 -250 318 -250H315H302L274 -226Q180 -141 137 -14T94 250Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(2307.3,0)\"><path data-c=\"1D465\" d=\"M52 289Q59 331 106 386T222 442Q257 442 286 424T329 379Q371 442 430 442Q467 442 494 420T522 361Q522 332 508 314T481 292T458 288Q439 288 427 299T415 328Q415 374 465 391Q454 404 425 404Q412 404 406 402Q368 386 350 336Q290 115 290 78Q290 50 306 38T341 26Q378 26 414 59T463 140Q466 150 469 151T485 153H489Q504 153 504 145Q504 144 502 134Q486 77 440 33T333 -11Q263 -11 227 52Q186 -10 133 -10H127Q78 -10 57 16T35 71Q35 103 54 123T99 143Q142 143 142 101Q142 81 130 66T107 46T94 41L91 40Q91 39 97 36T113 29T132 26Q168 26 194 71Q203 87 217 139T245 247T261 313Q266 340 266 352Q266 380 251 392T217 404Q177 404 142 372T93 290Q91 281 88 280T72 278H58Q52 284 52 289Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(3157.1,0)\"><path data-c=\"2223\" d=\"M139 -249H137Q125 -249 119 -235V251L120 737Q130 750 139 750Q152 750 159 735V-235Q151 -249 141 -249H139Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(3712.9,0)\"><path data-c=\"1D467\" d=\"M347 338Q337 338 294 349T231 360Q211 360 197 356T174 346T162 335T155 324L153 320Q150 317 138 317Q117 317 117 325Q117 330 120 339Q133 378 163 406T229 440Q241 442 246 442Q271 442 291 425T329 392T367 375Q389 375 411 408T434 441Q435 442 449 442H462Q468 436 468 434Q468 430 463 420T449 399T432 377T418 358L411 349Q368 298 275 214T160 106L148 94L163 93Q185 93 227 82T290 71Q328 71 360 90T402 140Q406 149 409 151T424 153Q443 153 443 143Q443 138 442 134Q425 72 376 31T278 -11Q252 -11 232 6T193 40T155 57Q111 57 76 -3Q70 -11 59 -11H54H41Q35 -5 35 -2Q35 13 93 84Q132 129 225 214T340 322Q352 338 347 338Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(4177.9,0)\"><path data-c=\"29\" d=\"M60 749L64 750Q69 750 74 750H86L114 726Q208 641 251 514T294 250Q294 182 284 119T261 12T224 -76T186 -143T145 -194T113 -227T90 -246Q87 -249 86 -250H74Q66 -250 63 -250T58 -247T55 -238Q56 -237 66 -225Q221 -64 221 250T66 725Q56 737 55 738Q55 746 60 749Z\"></path></g></g></g></svg>", "kl": "<svg style=\"vertical-align: -0.791ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"13.628ex\" height=\"2.713ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -849.5 6023.5 1199\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D6FD\" d=\"M29 -194Q23 -188 23 -186Q23 -183 102 134T186 465Q208 533 243 584T309 658Q365 705 429 705H431Q493 705 533 667T573 570Q573 465 469 396L482 383Q533 332 533 252Q533 139 448 65T257 -10Q227 -10 203 -2T165 17T143 40T131 59T126 65L62 -188Q60 -194 42 -194H29ZM353 431Q392 431 427 419L432 422Q436 426 439 429T449 439T461 453T472 471T484 495T493 524T501 560Q503 569 503 593Q503 611 502 616Q487 667 426 667Q384 667 347 643T286 582T247 514T224 455Q219 439 186 308T152 168Q151 163 151 147Q151 99 173 68Q204 26 260 26Q302 26 349 51T425 137Q441 171 449 214T457 279Q457 337 422 372Q380 358 347 358H337Q258 358 258 389Q258 396 261 403Q275 431 353 431Z\"></path></g><g data-mml-node=\"mstyle\" transform=\"translate(566,0)\"><g data-mml-node=\"mspace\"></g></g><g data-mml-node=\"msub\" transform=\"translate(733,0)\"><g data-mml-node=\"mi\"><path data-c=\"1D437\" d=\"M287 628Q287 635 230 637Q207 637 200 638T193 647Q193 655 197 667T204 682Q206 683 403 683Q570 682 590 682T630 676Q702 659 752 597T803 431Q803 275 696 151T444 3L430 1L236 0H125H72Q48 0 41 2T33 11Q33 13 36 25Q40 41 44 43T67 46Q94 46 127 49Q141 52 146 61Q149 65 218 339T287 628ZM703 469Q703 507 692 537T666 584T629 613T590 629T555 636Q553 636 541 636T512 636T479 637H436Q392 637 386 627Q384 623 313 339T242 52Q242 48 253 48T330 47Q335 47 349 47T373 46Q499 46 581 128Q617 164 640 212T683 339T703 469Z\"></path></g><g data-mml-node=\"TeXAtom\" transform=\"translate(861,-150) scale(0.707)\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"TeXAtom\" data-mjx-texclass=\"ORD\"><g data-mml-node=\"mi\"><path data-c=\"4B\" d=\"M128 622Q121 629 117 631T101 634T58 637H25V683H36Q57 680 180 680Q315 680 324 683H335V637H313Q235 637 233 620Q232 618 232 462L233 307L379 449Q425 494 479 546Q518 584 524 591T531 607V608Q531 630 503 636Q501 636 498 636T493 637H489V683H499Q517 680 630 680Q704 680 716 683H722V637H708Q633 633 589 597Q584 592 495 506T406 419T515 254T631 80Q644 60 662 54T715 46H736V0H728Q719 3 615 3Q493 3 472 0H461V46H469Q515 46 515 72Q515 78 512 84L336 351Q332 348 278 296L232 251V156Q232 62 235 58Q243 47 302 46H335V0H324Q303 3 180 3Q45 3 36 0H25V46H58Q100 47 109 49T128 61V622Z\"></path><path data-c=\"4C\" d=\"M128 622Q121 629 117 631T101 634T58 637H25V683H36Q48 680 182 680Q324 680 348 683H360V637H333Q273 637 258 635T233 622L232 342V129Q232 57 237 52Q243 47 313 47Q384 47 410 53Q470 70 498 110T536 221Q536 226 537 238T540 261T542 272T562 273H582V268Q580 265 568 137T554 5V0H25V46H58Q100 47 109 49T128 61V622Z\" transform=\"translate(778,0)\"></path></g></g></g></g><g data-mml-node=\"TeXAtom\" data-mjx-texclass=\"ORD\" transform=\"translate(2636.1,0)\"><g data-mml-node=\"mo\" transform=\"translate(0 -0.5)\"><path data-c=\"28\" d=\"M152 251Q152 646 388 850H416Q422 844 422 841Q422 837 403 816T357 753T302 649T255 482T236 250Q236 124 255 19T301 -147T356 -251T403 -315T422 -340Q422 -343 416 -349H388Q359 -325 332 -296T271 -213T212 -97T170 56T152 251Z\"></path></g></g><g data-mml-node=\"msub\" transform=\"translate(3094.1,0)\"><g data-mml-node=\"mi\"><path data-c=\"1D45E\" d=\"M33 157Q33 258 109 349T280 441Q340 441 372 389Q373 390 377 395T388 406T404 418Q438 442 450 442Q454 442 457 439T460 434Q460 425 391 149Q320 -135 320 -139Q320 -147 365 -148H390Q396 -156 396 -157T393 -175Q389 -188 383 -194H370Q339 -192 262 -192Q234 -192 211 -192T174 -192T157 -193Q143 -193 143 -185Q143 -182 145 -170Q149 -154 152 -151T172 -148Q220 -148 230 -141Q238 -136 258 -53T279 32Q279 33 272 29Q224 -10 172 -10Q117 -10 75 30T33 157ZM352 326Q329 405 277 405Q242 405 210 374T160 293Q131 214 119 129Q119 126 119 118T118 106Q118 61 136 44T179 26Q233 26 290 98L298 109L352 326Z\"></path></g><g data-mml-node=\"mi\" transform=\"translate(479,-150) scale(0.707)\"><path data-c=\"1D719\" d=\"M409 688Q413 694 421 694H429H442Q448 688 448 686Q448 679 418 563Q411 535 404 504T392 458L388 442Q388 441 397 441T429 435T477 418Q521 397 550 357T579 260T548 151T471 65T374 11T279 -10H275L251 -105Q245 -128 238 -160Q230 -192 227 -198T215 -205H209Q189 -205 189 -198Q189 -193 211 -103L234 -11Q234 -10 226 -10Q221 -10 206 -8T161 6T107 36T62 89T43 171Q43 231 76 284T157 370T254 422T342 441Q347 441 348 445L378 567Q409 686 409 688ZM122 150Q122 116 134 91T167 53T203 35T237 27H244L337 404Q333 404 326 403T297 395T255 379T211 350T170 304Q152 276 137 237Q122 191 122 150ZM500 282Q500 320 484 347T444 385T405 400T381 404H378L332 217L284 29Q284 27 285 27Q293 27 317 33T357 47Q400 66 431 100T475 170T494 234T500 282Z\"></path></g></g><g data-mml-node=\"mstyle\" transform=\"translate(4044.5,0)\"><g data-mml-node=\"mspace\"></g></g><g data-mml-node=\"mo\" transform=\"translate(4211.5,0)\"><path data-c=\"2225\" d=\"M133 736Q138 750 153 750Q164 750 170 739Q172 735 172 250T170 -239Q164 -250 152 -250Q144 -250 138 -244L137 -243Q133 -241 133 -179T132 250Q132 731 133 736ZM329 739Q334 750 346 750Q353 750 361 744L362 743Q366 741 366 679T367 250T367 -178T362 -243L361 -244Q355 -250 347 -250Q335 -250 329 -239Q327 -235 327 250T329 739Z\"></path></g><g data-mml-node=\"mstyle\" transform=\"translate(4711.5,0)\"><g data-mml-node=\"mspace\"></g></g><g data-mml-node=\"TeXAtom\" data-mjx-texclass=\"ORD\" transform=\"translate(4878.5,0)\"><g data-mml-node=\"mi\"><path data-c=\"55\" d=\"M8 592Q8 616 70 649T193 683Q246 683 246 631Q246 587 205 492T124 297T83 143Q83 101 100 75T154 48Q202 48 287 135T450 342T560 553Q589 635 593 640Q603 656 626 668T669 683H670Q687 683 687 672T670 616T617 463T547 220Q525 137 521 68Q521 54 522 50T533 42L543 47Q573 61 588 61Q604 61 604 47Q599 16 506 -22Q486 -28 468 -28T436 -18T421 18Q421 92 468 258Q468 259 467 257T459 248Q426 206 391 167T303 81T194 6T83 -22Q66 -22 58 -20Q25 -11 4 19T-17 99Q-17 146 8 220T64 358T120 488T146 586Q146 604 141 608T123 613H120Q99 613 72 597T25 580Q8 580 8 592Z\"></path></g></g><g data-mml-node=\"TeXAtom\" data-mjx-texclass=\"ORD\" transform=\"translate(5565.5,0)\"><g data-mml-node=\"mo\" transform=\"translate(0 -0.5)\"><path data-c=\"29\" d=\"M305 251Q305 -145 69 -349H56Q43 -349 39 -347T35 -338Q37 -333 60 -307T108 -239T160 -136T204 27T221 250T204 473T160 636T108 740T60 807T35 839Q35 850 50 850H56H69Q197 743 256 566Q305 425 305 251Z\"></path></g></g></g></g></svg>", "approx": "<svg style=\"vertical-align: 0.124ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"1.76ex\" height=\"0.968ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -483 778 428\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mo\"><path data-c=\"2248\" d=\"M55 319Q55 360 72 393T114 444T163 472T205 482Q207 482 213 482T223 483Q262 483 296 468T393 413L443 381Q502 346 553 346Q609 346 649 375T694 454Q694 465 698 474T708 483Q722 483 722 452Q722 386 675 338T555 289Q514 289 468 310T388 357T308 404T224 426Q164 426 125 393T83 318Q81 289 69 289Q55 289 55 319ZM55 85Q55 126 72 159T114 210T163 238T205 248Q207 248 213 248T223 249Q262 249 296 234T393 179L443 147Q502 112 553 112Q609 112 649 141T694 220Q694 249 708 249T722 217Q722 153 675 104T555 55Q514 55 468 76T388 123T308 170T224 192Q164 192 125 159T83 84Q80 55 69 55Q55 55 55 85Z\"></path></g></g></g></svg>", "b1": "<svg style=\"vertical-align: -0.439ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"5.429ex\" height=\"2.034ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -705 2399.6 899\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D6FD\" d=\"M29 -194Q23 -188 23 -186Q23 -183 102 134T186 465Q208 533 243 584T309 658Q365 705 429 705H431Q493 705 533 667T573 570Q573 465 469 396L482 383Q533 332 533 252Q533 139 448 65T257 -10Q227 -10 203 -2T165 17T143 40T131 59T126 65L62 -188Q60 -194 42 -194H29ZM353 431Q392 431 427 419L432 422Q436 426 439 429T449 439T461 453T472 471T484 495T493 524T501 560Q503 569 503 593Q503 611 502 616Q487 667 426 667Q384 667 347 643T286 582T247 514T224 455Q219 439 186 308T152 168Q151 163 151 147Q151 99 173 68Q204 26 260 26Q302 26 349 51T425 137Q441 171 449 214T457 279Q457 337 422 372Q380 358 347 358H337Q258 358 258 389Q258 396 261 403Q275 431 353 431Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(843.8,0)\"><path data-c=\"3D\" d=\"M56 347Q56 360 70 367H707Q722 359 722 347Q722 336 708 328L390 327H72Q56 332 56 347ZM56 153Q56 168 72 173H708Q722 163 722 153Q722 140 707 133H70Q56 140 56 153Z\"></path></g><g data-mml-node=\"mn\" transform=\"translate(1899.6,0)\"><path data-c=\"31\" d=\"M213 578L200 573Q186 568 160 563T102 556H83V602H102Q149 604 189 617T245 641T273 663Q275 666 285 666Q294 666 302 660V361L303 61Q310 54 315 52T339 48T401 46H427V0H416Q395 3 257 3Q121 3 100 0H88V46H114Q136 46 152 46T177 47T193 50T201 52T207 57T213 61V578Z\"></path></g></g></g></svg>", "b66": "<svg style=\"vertical-align: -0.439ex;\" xmlns=\"http://www.w3.org/2000/svg\" width=\"7.189ex\" height=\"2.034ex\" role=\"img\" focusable=\"false\" viewBox=\"0 -705 3177.6 899\" aria-hidden=\"true\"><g stroke=\"currentColor\" fill=\"currentColor\" stroke-width=\"0\" transform=\"scale(1,-1)\"><g data-mml-node=\"math\"><g data-mml-node=\"mi\"><path data-c=\"1D6FD\" d=\"M29 -194Q23 -188 23 -186Q23 -183 102 134T186 465Q208 533 243 584T309 658Q365 705 429 705H431Q493 705 533 667T573 570Q573 465 469 396L482 383Q533 332 533 252Q533 139 448 65T257 -10Q227 -10 203 -2T165 17T143 40T131 59T126 65L62 -188Q60 -194 42 -194H29ZM353 431Q392 431 427 419L432 422Q436 426 439 429T449 439T461 453T472 471T484 495T493 524T501 560Q503 569 503 593Q503 611 502 616Q487 667 426 667Q384 667 347 643T286 582T247 514T224 455Q219 439 186 308T152 168Q151 163 151 147Q151 99 173 68Q204 26 260 26Q302 26 349 51T425 137Q441 171 449 214T457 279Q457 337 422 372Q380 358 347 358H337Q258 358 258 389Q258 396 261 403Q275 431 353 431Z\"></path></g><g data-mml-node=\"mo\" transform=\"translate(843.8,0)\"><path data-c=\"3D\" d=\"M56 347Q56 360 70 367H707Q722 359 722 347Q722 336 708 328L390 327H72Q56 332 56 347ZM56 153Q56 168 72 173H708Q722 163 722 153Q722 140 707 133H70Q56 140 56 153Z\"></path></g><g data-mml-node=\"mn\" transform=\"translate(1899.6,0)\"><path data-c=\"36\" d=\"M42 313Q42 476 123 571T303 666Q372 666 402 630T432 550Q432 525 418 510T379 495Q356 495 341 509T326 548Q326 592 373 601Q351 623 311 626Q240 626 194 566Q147 500 147 364L148 360Q153 366 156 373Q197 433 263 433H267Q313 433 348 414Q372 400 396 374T435 317Q456 268 456 210V192Q456 169 451 149Q440 90 387 34T253 -22Q225 -22 199 -14T143 16T92 75T56 172T42 313ZM257 397Q227 397 205 380T171 335T154 278T148 216Q148 133 160 97T198 39Q222 21 251 21Q302 21 329 59Q342 77 347 104T352 209Q352 289 347 316T329 361Q302 397 257 397Z\"></path><path data-c=\"2E\" d=\"M78 60Q78 84 95 102T138 120Q162 120 180 104T199 61Q199 36 182 18T139 0T96 17T78 60Z\" transform=\"translate(500,0)\"></path><path data-c=\"36\" d=\"M42 313Q42 476 123 571T303 666Q372 666 402 630T432 550Q432 525 418 510T379 495Q356 495 341 509T326 548Q326 592 373 601Q351 623 311 626Q240 626 194 566Q147 500 147 364L148 360Q153 366 156 373Q197 433 263 433H267Q313 433 348 414Q372 400 396 374T435 317Q456 268 456 210V192Q456 169 451 149Q440 90 387 34T253 -22Q225 -22 199 -14T143 16T92 75T56 172T42 313ZM257 397Q227 397 205 380T171 335T154 278T148 216Q148 133 160 97T198 39Q222 21 251 21Q302 21 329 59Q342 77 347 104T352 209Q352 289 347 316T329 361Q302 397 257 397Z\" transform=\"translate(778,0)\"></path></g></g></g></svg>"}, DATA = {"ids": [343, 982, 166, 416, 678, 61, 86, 852, 560, 108, 386, 608, 71, 943, 531, 231, 50, 100, 456, 440, 83, 258, 104, 576, 446, 72, 858, 591, 138, 982, 240, 657, 654, 608, 982, 75, 602, 611, 418, 62, 238, 59, 582, 891, 148, 308, 441, 159, 565], "foc": 12, "codes": [50, 71, 83, 148, 159, 166, 238, 240, 343, 446, 560, 608], "logits": [1.3, 3.4, 0.9, 0.6, 1.1, 0.4, 0.8, 0.2, 1.0, 0.5, 0.7, 2.6]};
  const NS = "http://www.w3.org/2000/svg", svg = d.querySelector(".gmd-svg"), read = d.querySelector(".gmd-read");
  const slider = d.querySelector(".dv-temp input"), tauOut = d.querySelector(".dv-temp output"), noiseBtn = d.querySelector(".dv-noise");
  const el = (tag, at, par) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); (par || svg).appendChild(e); return e; };
  const txt = (x, y, t, cls, par) => { const e = el("text", { x, y, class: cls || "" }, par); e.textContent = t; return e; };
  const math = (key, x, y, fs, par, anchor, color) => {
    const g0 = el("g", { class: "gmd-mj" }, par); g0.innerHTML = MJ[key]; const m = g0.querySelector("svg");
    const [, my, w, h] = m.getAttribute("viewBox").split(/\s+/).map(Number); const W = w / 1000 * fs, H = h / 1000 * fs;
    m.removeAttribute("style"); m.setAttribute("width", W); m.setAttribute("height", H);
    m.setAttribute("x", anchor === "end" ? x - W : anchor === "middle" ? x - W / 2 : x); m.setAttribute("y", y + my / 1000 * fs);
    if (color) g0.style.color = color; g0.W = W; return g0; };
  const g = (from, to, cls) => el("g", { "data-from": from, "data-to": to || 9, class: cls || "" });
  const arrow = (x1, y1, x2, y2, par, cls) => el("path", { d: `M${x1} ${y1}L${x2} ${y2}`, class: "dv-arr " + (cls || ""), "marker-end": "url(#dv-ar)" }, par);
  /* data */
  const IDS = DATA.ids, FOC = DATA.foc, CODES = DATA.codes, LOG = DATA.logits, AM = CODES.indexOf(IDS[FOC]);
  const hue = (id) => (id * 137.508) % 360, ccol = (id) => `hsl(${hue(id).toFixed(0)} 52% 62%)`, cdark = (id) => `hsl(${hue(id).toFixed(0)} 55% 32%)`;
  const rng = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gumbel = (r) => CODES.map(() => -Math.log(-Math.log(Math.min(1 - 1e-9, Math.max(1e-9, r())))));
  const argmax = (a) => a.reduce((b, x, i) => x > a[b] ? i : b, 0);
  const softmax = (a) => { const m = Math.max(...a), e = a.map((x) => Math.exp(x - m)), s = e.reduce((p, q) => p + q, 0); return e.map((x) => x / s); };
  let seed = 1; let G = gumbel(rng(seed)); while (argmax(LOG.map((l, k) => l + G[k])) !== AM) { seed++; G = gumbel(rng(seed)); }
  const P = softmax(LOG);
  const r0 = rng(77), CB = CODES.map(() => Array.from({ length: 8 }, () => r0() * 2 - 1));
  const tauOf = (v) => .05 * Math.pow(40, v / 100), vOf = (t) => 100 * Math.log(t / .05) / Math.log(40);
  let tau = 1, cur = 1, timers = [], raf = 0;
  /* defs */
  const defs = el("defs", {});
  defs.innerHTML = '<marker id="dv-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#64748b"/></marker>'
    + '<filter id="dv-blur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="6"/><feColorMatrix type="saturate" values=".82"/></filter>';
  const tile = (x, y, w, vb, blur, par) => { const sv = el("svg", { x, y, width: w, height: w, viewBox: vb || "0 0 480 480", preserveAspectRatio: "xMidYMid slice" }, par);
    el("image", { href: "dino-wsi-patch.jpg", width: 480, height: 480, filter: blur ? "url(#dv-blur)" : "" }, sv); el("rect", { x: 0, y: 0, width: 480, height: 480, class: "dv-tframe" }, sv); return sv; };
  const gridLines = (x, y, w, n, par, cls) => { let p = ""; for (let i = 1; i < n; i++) { const t = (w * i / n).toFixed(1); p += `M${x + +t} ${y}v${w}M${x} ${y + +t}h${w}`; } return el("path", { d: p, class: cls || "dv-gl" }, par); };
  /* ---------- top pipeline ---------- */
  const TY = 50, TS = 120, GT = g(1);
  txt(14, 38, "Image", "lbl", GT); math("x", 66, 38, 17, GT);
  tile(14, TY, TS, null, false, GT); gridLines(14, TY, TS, 7, GT);
  txt(74, 188, "112 × 112 px", "sm mid", GT);
  arrow(138, 110, 155, 110, GT);
  el("path", { d: "M160 52L236 80V140L160 168Z", class: "dv-net" }, GT); txt(198, 108, "Encoder", "mid dv-nt", GT); txt(198, 126, "↓ 8×", "sm mid", GT);
  arrow(240, 110, 257, 110, GT);
  txt(262, 38, "Logits", "lbl", GT); math("l", 314, 38, 17, GT); txt(330, 38, "per cell", "sm", GT);
  const GX = 262, CW = TS / 7, cells = [], ids = [];
  for (let k = 0; k < 49; k++) { const r = Math.floor(k / 7), c = k % 7;
    cells.push(el("rect", { x: GX + c * CW + .8, y: TY + r * CW + .8, width: CW - 1.6, height: CW - 1.6, rx: 2.5, fill: ccol(IDS[k]), class: "dv-cell" }, GT)); }
  const GI = g(5, 5); for (let k = 0; k < 49; k++) { const r = Math.floor(k / 7), c = k % 7; ids.push(txt(GX + c * CW + CW / 2, TY + r * CW + CW / 2 + 3, IDS[k], "mid dv-id", GI)); }
  const ring = el("rect", { x: GX + (FOC % 7) * CW - 1.5, y: TY + Math.floor(FOC / 7) * CW - 1.5, width: CW + 3, height: CW + 3, rx: 4, class: "dv-ring" }, GT);
  txt(322, 188, "14 × 14 cells (7 × 7 shown)", "sm mid", GT);
  const GD = g(3, 5, "dv-train");
  arrow(386, 110, 403, 110, GD);
  txt(408, 38, "Codebook", "lbl", GD);
  CODES.slice(0, 8).forEach((id, i) => el("rect", { x: 410, y: 54 + i * 13, width: 66, height: 10, rx: 3, fill: ccol(id) }, GD)); txt(443, 166, "⋮", "mid dv-nt", GD);
  txt(443, 188, "8,192 vectors", "sm mid", GD);
  arrow(482, 110, 499, 110, GD);
  el("path", { d: "M504 80L580 52V168L504 140Z", class: "dv-net" }, GD); txt(542, 108, "Decoder", "mid dv-nt", GD); txt(542, 126, "↑ 8×", "sm mid", GD);
  arrow(584, 110, 601, 110, GD);
  txt(606, 38, "Reconstruction", "lbl", GD); math("xh", 722, 38, 17, GD);
  tile(606, TY, TS, null, true, GD); txt(666, 188, "fine texture lost", "sm mid", GD);
  const GU = g(5, 5);
  el("rect", { x: 478, y: 98, width: 150, height: 26, rx: 13, class: "dv-tag" }, GU); txt(553, 115, "not used by BEiT", "mid dv-tagt", GU);
  el("path", { d: "M14 206H746", class: "dv-sep" });
  /* ---------- chart helper ---------- */
  const CX0 = 44, CYB = 462, BW = 28, BG = 9, CH = 190;
  const chart = (par, ghost) => { el("path", { d: `M${CX0 - 8} ${CYB - CH - 10}V${CYB}H${CX0 + 12 * (BW + BG)}`, class: "gmd-axis" }, par);
    [[0, "0"], [.5, "0.5"], [1, "1"]].forEach(([v, t]) => { txt(CX0 - 13, CYB - v * CH + 4, t, "sm", par).setAttribute("text-anchor", "end"); if (v) el("path", { d: `M${CX0 - 8} ${CYB - v * CH}H${CX0 + 12 * (BW + BG)}`, class: "dv-grid" }, par); });
    const bars = CODES.map((id, k) => el("rect", { x: CX0 + k * (BW + BG), y: CYB, width: BW, height: 0, rx: 4, fill: ccol(id), class: "dv-bar" + (k === AM ? " am" : "") }, par));
    const vals = CODES.map((_, k) => txt(CX0 + k * (BW + BG) + BW / 2, CYB - 6, "", "sm mid dv-bv", par));
    CODES.forEach((id, k) => txt(CX0 + k * (BW + BG) + BW / 2, CYB + 16, id, "sm mid" + (k === AM ? " dv-amt" : ""), par));
    txt(CX0 + 6 * (BW + BG) - BG / 2, CYB + 34, "code index k", "sm mid", par);
    return (w) => w.forEach((v, k) => { const h = Math.max(0, v) * CH; bars[k].setAttribute("y", CYB - h); bars[k].setAttribute("height", h); vals[k].setAttribute("y", CYB - h - 6); vals[k].textContent = v >= .05 ? v.toFixed(2) : ""; }); };
  /* D1: logits -> probabilities */
  const D1 = g(1, 1);
  txt(20, 232, "Probabilities at the ringed cell", "lbl", D1); txt(20, 250, "12 of the 8,192 codes shown (schematic)", "sm", D1);
  const set1 = chart(D1);
  txt(524, 232, "Other cells", "lbl", D1); txt(524, 250, "each cell peaks on its own code", "sm", D1);
  [[0, 2], [24, 5], [36, 1]].forEach(([k, pk], i) => { const y = 276 + i * 66;
    el("rect", { x: 524, y, width: 40, height: 40, rx: 6, fill: ccol(IDS[k]) }, D1); txt(544, y + 56, `cell ${Math.floor(k / 7) + 1},${k % 7 + 1}`, "sm mid", D1);
    for (let j = 0; j < 8; j++) { const h = j === pk ? 38 : 4 + ((j * 7 + i * 3) % 5) * 3; el("rect", { x: 584 + j * 11, y: y + 40 - h, width: 8, height: h, rx: 1.5, fill: j === pk ? ccol(IDS[k]) : "#cbd2dc" }, D1); }
    txt(686, y + 26, `→ ${IDS[k]}`, "dv-pk", D1); });
  /* D2: Gumbel-softmax */
  const D2 = g(2, 2);
  txt(20, 232, "Relaxed sample at the ringed cell", "lbl", D2); txt(20, 250, "add Gumbel noise, divide by the temperature, softmax", "sm", D2);
  const set2 = chart(D2);
  txt(524, 232, "Logits plus noise", "lbl", D2);
  el("rect", { x: 524, y: 243, width: 10, height: 10, rx: 2, class: "dv-lb" }, D2); math("lk", 539, 253, 14, D2); el("rect", { x: 580, y: 243, width: 10, height: 10, rx: 2, class: "dv-gb" }, D2); math("gk", 595, 253, 14, D2);
  const ZX = 606, US = 18, RY = 266, RH = 16.6, lnb = [], gnb = [], tot = [], rid = [];
  el("path", { d: `M${ZX} ${RY - 4}V${RY + 12 * RH}`, class: "gmd-axis" }, D2);
  CODES.forEach((id, k) => { const y = RY + k * RH; rid.push(txt(ZX - 44, y + 11, id, "sm" + (k === AM ? " dv-amt" : ""), D2));
    lnb.push(el("rect", { x: ZX, y: y + 2, height: 11, width: 0, rx: 2, class: "dv-lb" }, D2)); gnb.push(el("rect", { y: y + 2, height: 11, width: 0, rx: 2, class: "dv-gb" }, D2));
    tot.push(el("path", { class: "dv-tot" }, D2)); });
  const drawNoise = () => { const S = LOG.map((l, k) => l + G[k]), w = argmax(S);
    CODES.forEach((_, k) => { const y = RY + k * RH, l = LOG[k] * US, gg = G[k] * US; lnb[k].setAttribute("width", l);
      gnb[k].setAttribute("x", ZX + Math.min(l, l + gg)); gnb[k].setAttribute("width", Math.abs(gg)); gnb[k].classList.toggle("neg", gg < 0);
      tot[k].setAttribute("d", `M${ZX + l + gg} ${y}v15`); tot[k].classList.toggle("win", k === w); rid[k].classList.toggle("dv-win", k === w); }); };
  /* D3: lookup and decode */
  const D3 = g(3, 3);
  txt(20, 232, "Look up and mix codebook vectors", "lbl", D3); math("yk", 20, 252, 14, D3); txt(40, 252, "weights", "sm", D3); math("ck", 196, 252, 14, D3); txt(216, 252, "code vectors (8 of d dims)", "sm", D3);
  const LY = 266, LH = 16.6, wb = [], rows = [];
  CODES.forEach((id, k) => { const y = LY + k * LH, G0 = el("g", {}, D3); rows.push(G0);
    txt(20, y + 11, id, "sm" + (k === AM ? " dv-amt" : ""), G0); el("rect", { x: 64, y: y + 2, width: 100, height: 11, rx: 2, class: "dv-track" }, G0);
    wb.push(el("rect", { x: 64, y: y + 2, width: 0, height: 11, rx: 2, fill: ccol(id) }, G0));
    CB[k].forEach((v, j) => el("rect", { x: 196 + j * 15, y: y + 1, width: 13, height: 13, rx: 2, fill: v >= 0 ? `rgba(194,65,12,${(.12 + .8 * v).toFixed(2)})` : `rgba(37,99,235,${(.12 - .8 * v).toFixed(2)})` }, G0)); });
  el("path", { d: `M322 ${LY}C346 ${LY} 344 360 360 368C344 376 346 ${LY + 12 * LH} 322 ${LY + 12 * LH}`, class: "dv-brace" }, D3);
  math("ei", 376, 350, 17, D3); txt(398, 350, "one embedding", "sm", D3);
  const eSq = Array.from({ length: 8 }, (_, j) => el("rect", { x: 376 + j * 17, y: 360, width: 15, height: 15, rx: 2.5 }, D3));
  el("path", { d: "M516 367C552 360 548 262 542 178", class: "dv-flow", "marker-end": "url(#dv-ar)" }, D3); txt(532, 290, "to the decoder", "sm", D3).setAttribute("text-anchor", "end");
  txt(560, 300, "Zoom", "lbl", D3);
  tile(560, 312, 82, "190 150 120 120", false, D3); tile(656, 312, 82, "190 150 120 120", true, D3);
  txt(601, 410, "original", "sm mid", D3); txt(697, 410, "reconstruction", "sm mid", D3);
  txt(560, 438, "Coarse color and layout survive;", "sm", D3); txt(560, 454, "fine texture does not.", "sm", D3);
  const drawMix = (y) => { y.forEach((v, k) => { wb[k].setAttribute("width", 100 * v); rows[k].style.opacity = (.3 + .7 * Math.min(1, v * 2.2)).toFixed(2); });
    for (let j = 0; j < 8; j++) { const v = y.reduce((s, w, k) => s + w * CB[k][j], 0); eSq[j].setAttribute("fill", v >= 0 ? `rgba(194,65,12,${(.12 + .8 * v).toFixed(2)})` : `rgba(37,99,235,${(.12 - .8 * v).toFixed(2)})`); } };
  /* D4: objective */
  const D4 = g(4, 4);
  el("rect", { x: 14, y: 220, width: 352, height: 286, rx: 14, class: "gmd-card" }, D4);
  txt(30, 248, "Reconstruct the pixels", "lbl", D4); math("rec", 30, 276, 16, D4);
  tile(40, 300, 120, null, false, D4); tile(224, 300, 120, null, true, D4); math("approx", 192, 352, 22, D4, "middle");
  txt(100, 438, "image", "sm mid", D4); math("x", 122, 438, 14, D4); txt(276, 438, "decoded", "sm mid", D4); math("xh", 304, 438, 14, D4);
  txt(30, 470, "Logit-Laplace likelihood on pixels;", "sm", D4); txt(30, 486, "gradients flow through the relaxed sample.", "sm", D4);
  el("rect", { x: 380, y: 220, width: 366, height: 286, rx: 14, class: "gmd-card" }, D4);
  txt(396, 248, "Stay close to a uniform prior", "lbl", D4); math("kl", 396, 276, 16, D4);
  const UG = [], ur = rng(5), ORD = Array.from({ length: 128 }, (_, i) => i).sort(() => ur() - .5);
  for (let i = 0; i < 128; i++) UG.push(el("rect", { x: 398 + (i % 16) * 20.5, y: 300 + Math.floor(i / 16) * 20.5, width: 17, height: 17, rx: 3, class: "dv-u" }, D4));
  const bLab = el("g", {}, D4); const b1 = math("b1", 398, 484, 15, bLab), b66 = math("b66", 398, 484, 15, bLab);
  const uCnt = txt(470, 484, "", "sm", D4); txt(396, 500, "codebook usage, schematic: 128 codes stand for 8,192", "sm", D4);
  const usage = (n) => { UG.forEach((r, i) => { const on = ORD.indexOf(i) < n; r.classList.toggle("on", on); r.setAttribute("fill", on ? ccol(i * 61 + 7) : "#e5e9f0"); }); };
  /* D5: BEiT */
  const D5 = g(5, 5);
  txt(20, 232, "ViT input, 224 px", "lbl", D5); tile(20, 246, 176, null, false, D5); gridLines(20, 246, 176, 7, D5, "dv-gl2"); txt(108, 440, "16 × 16 px patches", "sm mid", D5);
  arrow(202, 334, 236, 334, D5); txt(219, 324, "÷2", "sm mid", D5);
  txt(240, 286, "Tokenizer input", "sm", D5); tile(240, 296, 88, null, false, D5); gridLines(240, 296, 88, 7, D5, "dv-gl2"); txt(284, 400, "112 px", "sm mid", D5);
  arrow(334, 334, 368, 334, D5); txt(351, 324, "argmax", "sm mid", D5);
  txt(374, 232, "Visual tokens", "lbl", D5); math("zi", 480, 232, 16, D5);
  const ZG = 374, ZS = 176 / 7, zc = [];
  for (let k = 0; k < 49; k++) { const r = Math.floor(k / 7), c = k % 7; zc.push(el("rect", { x: ZG + c * ZS + 1, y: 246 + r * ZS + 1, width: ZS - 2, height: ZS - 2, rx: 3, class: "dv-zc" }, D5));
    txt(ZG + c * ZS + ZS / 2, 246 + r * ZS + ZS / 2 + 3.5, IDS[k], "mid dv-zid", D5); }
  txt(462, 440, "one token per patch", "sm mid", D5);
  const cur5 = [el("rect", { width: 176 / 7, height: 176 / 7, class: "dv-cur" }, D5), el("rect", { width: 88 / 7, height: 88 / 7, class: "dv-cur" }, D5), el("rect", { width: ZS, height: ZS, class: "dv-cur" }, D5)];
  [["Frozen", "no gradient reaches it"], ["Argmax", "no noise, no sampling"], ["Decoder", "never used"], ["Trained on web images", "not on H&E"]].forEach(([a, b], i) => {
    const y = 240 + i * 58; el("rect", { x: 572, y, width: 174, height: 48, rx: 10, class: "dv-badge" }, D5); txt(586, y + 20, a, "dv-bt", D5); txt(586, y + 37, b, "sm", D5); });
  const place5 = (k) => { const r = Math.floor(k / 7), c = k % 7;
    [[20, 246, 176], [240, 296, 88], [ZG, 246, 176]].forEach(([x, y, w], i) => { cur5[i].setAttribute("x", x + c * w / 7); cur5[i].setAttribute("y", y + r * w / 7); });
    zc.forEach((z, j) => z.classList.toggle("on", j === k)); };
  /* ---------- state ---------- */
  const stop = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); };
  const later = (ms, f) => timers.push(setTimeout(f, ms));
  const show = (s) => svg.querySelectorAll("[data-from]").forEach((e) => { const on = s >= +e.dataset.from && s <= +e.dataset.to; e.style.opacity = on ? 1 : 0; e.style.pointerEvents = on ? "" : "none"; });
  const say = (a, b) => { read.innerHTML = `<span class="gmd-k">${a}</span><span class="gmd-m2">${b}</span>`; };
  const nv = (v) => `<b>${v}</b>`, I = (v) => `<i>${v}</i>`;
  const ysamp = () => softmax(LOG.map((l, k) => (l + G[k]) / tau));
  const setTau = (t) => { tau = t; slider.value = vOf(t).toFixed(1); tauOut.textContent = t < .1 ? t.toFixed(3) : t.toFixed(2); };
  const refresh = () => { const y = ysamp(), w = argmax(y);
    if (cur === 2) { set2(y); say(`${I("τ")} = ${tau < .1 ? tau.toFixed(3) : tau.toFixed(2)}: ${tau > .6 ? "a soft mix of codes" : tau > .15 ? "sharpening" : "nearly one-hot"}`, `largest weight ${nv(y[w].toFixed(2))} on code ${nv(CODES[w])}`); }
    if (cur === 3) { drawMix(y); say(`${I("e")}<sub><i>i</i></sub> mixes ${y.filter((v) => v > .05).length} code vector${y.filter((v) => v > .05).length > 1 ? "s" : ""}`, `code ${nv(CODES[w])} contributes ${nv(y[w].toFixed(2))} at ${I("τ")} = ${tau.toFixed(2)}`); } };
  const anneal = (t0, t1, ms, done) => { const T0 = performance.now(); const fr = (t) => { const q = Math.min(1, (t - T0) / ms), e = q < .5 ? 2 * q * q : 1 - (-2 * q + 2) ** 2 / 2;
      setTau(Math.exp(Math.log(t0) + (Math.log(t1) - Math.log(t0)) * e)); refresh(); if (q < 1) raf = requestAnimationFrame(fr); else if (done) done(); }; raf = requestAnimationFrame(fr); };
  const grow = (set, w, ms) => { const T0 = performance.now(); const fr = (t) => { const q = Math.max(0, Math.min(1, (t - T0) / ms)), e = 1 - (1 - q) ** 3; set(w.map((v) => v * e)); if (q < 1) raf = requestAnimationFrame(fr); }; raf = requestAnimationFrame(fr); };
  const step = (s) => {
    stop(); cur = s; d.dataset.s = s;
    d.querySelectorAll(".gmd-steps button").forEach((b) => { b.setAttribute("aria-current", +b.dataset.s === s ? "step" : "false"); b.classList.toggle("done", +b.dataset.s < s); });
    d.style.setProperty("--gmd-p", (s - 1) / 4);
    d.querySelector('[data-a="next"]').textContent = s === 5 ? "Done" : "Next →";
    show(s); GD.classList.toggle("dim", s === 5);
    cells.forEach((c) => { c.style.opacity = 1; }); ring.style.opacity = s === 5 ? 0 : 1;
    if (s === 1) { set1(P.map(() => 0)); cells.forEach((c) => { c.style.opacity = 0; }); ring.style.opacity = 0;
      cells.forEach((c, k) => later(120 + k * 22, () => { c.style.opacity = 1; }));
      later(120 + 49 * 22, () => { ring.style.opacity = 1; grow(set1, P, 800); });
      say("The encoder scans the image", "one categorical over 8,192 codes per cell");
      later(1300 + 49 * 22, () => { const o = P.map((p, k) => [p, k]).sort((a, b) => b[0] - a[0]); say("Ringed cell: code " + CODES[AM] + " is most likely", `${nv(o[0][0].toFixed(2))} for ${nv(CODES[o[0][1]])}, then ${nv(o[1][0].toFixed(2))} for ${nv(CODES[o[1][1]])}`); });
      return; }
    if (s === 2) { drawNoise(); setTau(2); refresh(); later(500, () => anneal(2, .05, 2600)); return; }
    if (s === 3) { if (tau < .2) setTau(.5); refresh(); return; }
    if (s === 4) { const nb = 22, nh = 104; usage(0); b1.style.opacity = 1; b66.style.opacity = 0; uCnt.textContent = "";
      say("Two terms pull against each other", "reconstruct the image, but don’t commit every cell to a handful of codes");
      let n = 0; const up = (lim, done) => { n = Math.min(lim, n + 2); usage(n); uCnt.textContent = `${n} of 128 codes in use`; if (n < lim) later(24, () => up(lim, done)); else if (done) done(); };
      later(500, () => up(nb, () => later(900, () => { b1.style.opacity = 0; b66.style.opacity = 1; say(`Raise the KL weight to ${I("β")} = 6.6`, "usage spreads over much more of the codebook"); up(nh, () => say(`${I("β")} = 6.6 in DALL-E`, `better codebook usage and, in the end, lower reconstruction error`)); })));
      return; }
    if (s === 5) { const path = [FOC, 10, 24, 32, 46, 3]; let i = 0; const go5 = () => { const k = path[i % path.length]; place5(k);
        say(`Patch (row ${Math.floor(k / 7) + 1}, col ${k % 7 + 1})`, `${I("z")}<sub><i>i</i></sub> = ${nv(IDS[k])}, the argmax over 8,192 codes`); i++; later(1300, go5); }; go5(); }
  };
  const go = (s) => step(Math.max(1, Math.min(5, s)));
  slider.addEventListener("input", () => { stop(); setTau(tauOf(+slider.value)); refresh(); });
  noiseBtn.addEventListener("click", () => { stop(); seed += 17; G = gumbel(rng(seed)); drawNoise(); if (cur === 2) { setTau(2); refresh(); later(200, () => anneal(2, .05, 2200)); } else refresh(); });
  d.querySelectorAll(".gmd-steps button").forEach((b) => b.addEventListener("click", () => go(+b.dataset.s)));
  d.querySelector('[data-a="prev"]').addEventListener("click", () => go(cur - 1));
  d.querySelector('[data-a="next"]').addEventListener("click", () => { if (cur === 5) d.close(); else go(cur + 1); });
  d.querySelector('[data-a="play"]').addEventListener("click", () => go(cur));
  const open = () => { d.showModal(); go(1); };
  d.addEventListener("keydown", (e) => { if (e.target === slider) { if (e.key !== "Escape") e.stopPropagation(); return; } if (e.key === "ArrowRight") go(cur + 1); if (e.key === "ArrowLeft") go(cur - 1); if (e.key !== "Escape") e.stopPropagation(); });
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("close", stop);
  return open;
}

/* VQ:SPHERE VQ-KD on the unit sphere */
function initializeVq(d) {
  const cv = d.querySelector(".vq-canvas"), ctx = cv.getContext("2d"), read = d.querySelector(".gmd-read"), spinBtn = d.querySelector(".vq-spin");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const W0 = 760, H0 = 520, CX = 330, CY = 262, R = 196, YAW0 = -.5, PITCH0 = .38;
  let yaw = YAW0, pitch = PITCH0, spin = !motion.matches, drag = null, vy = 0, vp = 0, frame = 0, last = 0;
  let cur = 1, t0 = 0, timers = [];
  /* ---------- deterministic data ---------- */
  let seed = 7; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
  const randDir = () => { const z = rnd() * 2 - 1, t = rnd() * Math.PI * 2, r = Math.sqrt(1 - z * z); return [r * Math.cos(t), z, r * Math.sin(t)]; };
  const gauss = () => { let u = 0, v = 0; while (u === 0) u = rnd(); while (v === 0) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const CL = [[.15, .62, .77], [.85, .38, .36], [-.42, .78, .46], [.55, -.1, .83], [-.15, .1, .99], [.7, .68, -.2], [-.8, .35, -.48], [.25, -.7, .67], [-.55, -.55, .63]].map(norm);
  const FEAT = [];
  CL.forEach((c, ci) => { for (let k = 0; k < 8; k++) { const f = norm(add(c, [gauss() * .16, gauss() * .16, gauss() * .16])); FEAT.push({ u: f, r: .5 + rnd() * .95, cl: ci }); } });
  const COLS = ["#b0571d", "#6c4fae", "#2b62a8", "#1b7570", "#b4386e", "#8a6d1f", "#2f8f33", "#c2410c", "#0e7490", "#7c3aed", "#64748b", "#be123c"];
  const C0 = CL.map((c, i) => norm(add(c, [Math.sin(i * 2.1) * .55, Math.cos(i * 1.7) * .5, Math.sin(i * 3.3) * .45])));
  C0.push(norm([-.2, -.95, -.25]), norm([.1, .2, -.97]), norm([-.97, -.2, .1]));
  const K = C0.length;
  const assign = (codes) => FEAT.map((f) => { let b = 0, bv = -2; codes.forEach((c, j) => { const v = dot(f.u, c); if (v > bv) { bv = v; b = j; } }); return b; });
  const ITERS = [C0.map((c) => c.slice())];
  for (let it = 0; it < 7; it++) {
    const cs = ITERS[ITERS.length - 1], a = assign(cs);
    ITERS.push(cs.map((c, j) => { const mine = FEAT.filter((_, i) => a[i] === j); if (!mine.length) return c.slice();
      const m = norm(mine.reduce((s, f) => add(s, f.u), [0, 0, 0])); return norm(add(c.map((x) => x * .45), m, .55)); }));
  }
  const USED = ITERS.map((cs) => new Set(assign(cs)).size);
  const LAT = []; { const n = 1500, g = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), t = i * g; LAT.push([r * Math.cos(t), y, r * Math.sin(t)]); } }
  const HI = 3;
  /* ---------- view ---------- */
  const rot = ([x, y, z]) => { const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x1 = cy * x + sy * z, z1 = -sy * x + cy * z; return [x1, cp * y - sp * z1, sp * y + cp * z1]; };
  const scr = (p, r = 1) => [CX + R * r * p[0], CY - R * r * p[1]];
  const slerp = (a, b, t) => { const om = Math.acos(Math.max(-1, Math.min(1, dot(a, b)))); if (om < 1e-4) return a; const s = Math.sin(om);
    return add(a.map((x) => x * Math.sin((1 - t) * om) / s), b, Math.sin(t * om) / s); };
  const ease = (t) => t < 0 ? 0 : t > 1 ? 1 : t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  let normT = 0, emaT = 0, stPulse = 0;
  const codesAt = (t) => { const k = Math.min(ITERS.length - 1, Math.floor(t)), f = t - k; if (k >= ITERS.length - 1) return ITERS[ITERS.length - 1];
    return ITERS[k].map((c, j) => norm(slerp(c, ITERS[k + 1][j], ease(f)))); };
  function diamond(x, y, s, fill, alpha) { ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillStyle = fill; ctx.fillRect(-s, -s, 2 * s, 2 * s); ctx.lineWidth = 2; ctx.strokeStyle = "#fff"; ctx.strokeRect(-s, -s, 2 * s, 2 * s); ctx.restore(); }
  function halo(t, x, y, col) { ctx.lineJoin = "round"; ctx.lineWidth = 4.5; ctx.strokeStyle = "rgba(255,255,255,.92)"; ctx.strokeText(t, x, y); ctx.fillStyle = col; ctx.fillText(t, x, y); }
  function arrow2(x1, y1, x2, y2, col, w) { const h = Math.atan2(y2 - y1, x2 - x1); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - 7 * Math.cos(h), y2 - 7 * Math.sin(h)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - 12 * Math.cos(h - .42), y2 - 12 * Math.sin(h - .42)); ctx.lineTo(x2 - 12 * Math.cos(h + .42), y2 - 12 * Math.sin(h + .42)); ctx.closePath(); ctx.fill(); }
  function draw() {
    const cw = Math.max(1, cv.clientWidth), ch = Math.max(1, cv.clientHeight), ratio = devicePixelRatio || 1;
    if (cv.width !== Math.round(cw * ratio) || cv.height !== Math.round(ch * ratio)) { cv.width = Math.round(cw * ratio); cv.height = Math.round(ch * ratio); }
    const sc = Math.min(cw / W0, ch / H0), ox = (cw - W0 * sc) / 2, oy = (ch - H0 * sc) / 2;
    ctx.setTransform(sc * ratio, 0, 0, sc * ratio, ox * ratio, oy * ratio); ctx.clearRect(-ox / sc, -oy / sc, cw / sc, ch / sc);
    const codes = cur >= 5 ? codesAt(emaT) : ITERS[0];
    const showCodes = cur >= 3, regions = cur >= 3, a = assign(codes), used = new Set(a);
    const fr = (f) => { const r = cur === 1 ? f.r : cur === 2 ? f.r + (1 - f.r) * ease(normT) : 1; return r; };
    /* shadow + body */
    ctx.beginPath(); ctx.ellipse(CX, CY + R + 14, R * .74, 12, 0, 0, Math.PI * 2); ctx.fillStyle = "rgba(60, 35, 15, .08)"; ctx.fill();
    const body = ctx.createRadialGradient(CX - R * .38, CY - R * .42, R * .1, CX, CY, R);
    body.addColorStop(0, "#ffffff"); body.addColorStop(.62, "#fbf4ee"); body.addColorStop(1, "#efdfd1");
    ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2); ctx.fillStyle = body; ctx.globalAlpha = cur === 1 ? .55 : 1; ctx.fill(); ctx.globalAlpha = 1;
    const P = FEAT.map((f, i) => ({ f, i, p: rot(f.u), r: fr(f) }));
    /* back features */
    P.forEach(({ p, r, i }) => { if (p[2] >= 0) return; const [X, Y] = scr(p, r); ctx.beginPath(); ctx.arc(X, Y, 3, 0, Math.PI * 2); ctx.fillStyle = regions ? COLS[a[i]] : "#a08d7d"; ctx.globalAlpha = .35; ctx.fill(); ctx.globalAlpha = 1; });
    if (showCodes) codes.forEach((c, j) => { const p = rot(c); if (p[2] >= 0) return; const [X, Y] = scr(p); diamond(X, Y, 5, COLS[j], .35); });
    /* glass */
    ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2); ctx.fillStyle = "rgba(255, 250, 246, .55)"; ctx.fill();
    /* region lattice */
    if (regions) LAT.forEach((u) => { const p = rot(u); if (p[2] < .02) return; let b = 0, bv = -2; codes.forEach((c, j) => { const v = dot(u, c); if (v > bv) { bv = v; b = j; } });
      const [X, Y] = scr(p); ctx.fillStyle = COLS[b]; ctx.globalAlpha = .16 + .2 * p[2]; ctx.fillRect(X - 2.2, Y - 2.2, 4.4, 4.4); });
    ctx.globalAlpha = 1;
    /* rim */
    ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2); ctx.strokeStyle = cur === 1 ? "#d9b89c" : "#b0571d"; ctx.setLineDash(cur === 1 ? [6, 6] : []); ctx.lineWidth = 1.8; ctx.stroke(); ctx.setLineDash([]);
    /* raw vectors (steps 1-2) */
    if (cur <= 2) P.forEach(({ p, r }) => { if (p[2] < 0) return; const [X, Y] = scr(p, r); ctx.beginPath(); ctx.moveTo(CX, CY); ctx.lineTo(X, Y); ctx.strokeStyle = "rgba(140, 115, 95, .28)"; ctx.lineWidth = 1; ctx.stroke(); });
    /* snap arcs */
    if (regions) P.forEach(({ p, i, f }) => { if (p[2] < 0) return; const c = codes[a[i]]; ctx.beginPath(); for (let t = 0; t <= 1.0001; t += .1) { const q = rot(slerp(f.u, c, t)); const [X, Y] = scr(q); t === 0 ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y); }
      ctx.strokeStyle = COLS[a[i]]; ctx.globalAlpha = .55; ctx.lineWidth = 1.4; ctx.stroke(); ctx.globalAlpha = 1; });
    /* front features */
    P.forEach(({ p, r, i }) => { if (p[2] < 0) return; const [X, Y] = scr(p, r); ctx.beginPath(); ctx.arc(X, Y, 4.2 + 1.2 * p[2], 0, Math.PI * 2); ctx.fillStyle = regions ? COLS[a[i]] : "#8d7c6e"; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = "#fff"; ctx.stroke(); });
    /* codes */
    if (showCodes) codes.forEach((c, j) => { const p = rot(c); if (p[2] < 0) return; const [X, Y] = scr(p); const dead = !used.has(j); diamond(X, Y, 7.5 + 1.5 * p[2], COLS[j], dead && cur >= 5 ? .45 : 1);
      if (dead && cur >= 5) { ctx.font = "600 12px Inter, system-ui, sans-serif"; ctx.textAlign = "center"; halo("unused", X, Y - 15, "#7a6a5c"); } });
    /* straight-through (step 4) */
    if (cur === 4) { const fi = FEAT.findIndex((f) => rot(f.u)[2] > .35 && f.cl === HI) >= 0 ? FEAT.findIndex((f) => rot(f.u)[2] > .35 && f.cl === HI) : FEAT.findIndex((f) => rot(f.u)[2] > .3);
      if (fi >= 0) { const f = FEAT[fi].u, c = codes[a[fi]], tdir = norm(add([.3, .9, .1], c, -dot([.3, .9, .1], c))), puls = .26 + .05 * Math.sin(stPulse);
        const q1 = norm(add(c, tdir, puls)), q2 = norm(add(f, tdir, puls));
        const [cx1, cy1] = scr(rot(c)), [cx2, cy2] = scr(rot(q1)), [fx1, fy1] = scr(rot(f)), [fx2, fy2] = scr(rot(q2));
        arrow2(cx1, cy1, cx2, cy2, "#1d2a3a", 3); ctx.setLineDash([5, 4]); arrow2(fx1, fy1, fx2, fy2, "#c2410c", 3); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(fx1, fy1, 11, 0, Math.PI * 2); ctx.strokeStyle = "#c2410c"; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.font = "700 14px Inter, system-ui, sans-serif"; ctx.textAlign = "start"; halo("gradient at the code", cx2 + 8, cy2 - 6, "#1d2a3a");
        halo("copied to the feature", fx2 + 8, fy2 + 16, "#c2410c"); } }
    /* panel legend */
    ctx.textAlign = "start"; ctx.font = "700 14px Inter, system-ui, sans-serif"; ctx.fillStyle = "#4a2a14";
    const lx = 584; let ly = 70;
    const legend = [["#8d7c6e", "patch feature", "dot"], ["#b0571d", "code vector", "dia"]];
    if (cur >= 1) legend.forEach(([c, t, k], j) => { const y = ly + j * 26; if (k === "dot") { ctx.beginPath(); ctx.arc(lx + 7, y - 5, 5.5, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); } else if (cur >= 3) diamond(lx + 7, y - 5, 6, c, 1); else return;
      ctx.fillStyle = "#4a2a14"; ctx.fillText(t, lx + 22, y); });
    ly = 140;
    if (cur >= 3) { ctx.font = "800 30px Inter, system-ui, sans-serif"; ctx.fillStyle = "#1d2a3a"; const u = cur >= 5 ? USED[Math.min(USED.length - 1, Math.round(emaT))] : USED[0];
      ctx.fillText(`${u} / ${K}`, lx, ly + 34); ctx.font = "600 13px Inter, system-ui, sans-serif"; ctx.fillStyle = "#7a6a5c"; ctx.fillText("codes in use", lx, ly + 54); }
    if (cur >= 5) { ctx.font = "800 30px Inter, system-ui, sans-serif"; ctx.fillStyle = "#1d2a3a"; ctx.fillText(String(Math.min(ITERS.length - 1, Math.floor(emaT + .001))), lx, ly + 104);
      ctx.font = "600 13px Inter, system-ui, sans-serif"; ctx.fillStyle = "#7a6a5c"; ctx.fillText("EMA updates", lx, ly + 124); }
    ctx.font = "600 12.5px Inter, system-ui, sans-serif"; ctx.fillStyle = "#9a8a7c"; ctx.fillText("3-D for intuition;", lx, 460); ctx.fillText("the real lookup uses 32-D", lx, 478);
    ctx.fillText(spin ? "drag to rotate" : "drag to rotate, double-click to reset", lx, 500);
  }
  /* ---------- loop ---------- */
  function active() { return d.open && !document.hidden; }
  function tick(t) {
    frame = 0; if (!active()) { last = 0; return; }
    const dt = last ? Math.min(50, t - last) : 16; last = t;
    if (!drag) { if (Math.abs(vy) > 1e-5 || Math.abs(vp) > 1e-5) { yaw += vy * dt; pitch = Math.max(-1.4, Math.min(1.4, pitch + vp * dt)); const f = Math.exp(-dt / 420); vy *= f; vp *= f; }
      else if (spin && !motion.matches) yaw += dt * .00012; }
    const el = t - t0;
    if (cur === 2) normT = motion.matches ? 1 : Math.min(1, el / 1400);
    if (cur === 5) emaT = motion.matches ? ITERS.length - 1 : Math.min(ITERS.length - 1, Math.max(0, (el - 400) / 750));
    if (cur === 4) stPulse = el / 260;
    draw(); sayLive();
    frame = requestAnimationFrame(tick);
  }
  function wake() { if (active() && !frame) frame = requestAnimationFrame(tick); }
  let lastSay = "";
  function sayLive() {
    let a = "", b = "";
    if (cur === 1) { a = "Raw encoder outputs"; b = "different lengths and directions"; }
    if (cur === 2) { a = "Normalizing"; b = `every vector moves onto the sphere (${Math.round(normT * 100)}%)`; }
    if (cur === 3) { a = `${USED[0]} of ${K} codes own at least one patch`; b = "each colored region is one token id"; }
    if (cur === 4) { a = "The argmax has no gradient"; b = "so the code’s gradient is copied to the feature"; }
    if (cur === 5) { const k = Math.min(ITERS.length - 1, Math.floor(emaT + .001)); a = `EMA update ${k} of ${ITERS.length - 1}`; b = `${USED[Math.min(USED.length - 1, Math.round(emaT))]} of ${K} codes in use; the rest are left unused`; }
    if (cur === 6) { a = "Codes sit on clusters of meaning"; b = "patches that share a code show the same part"; }
    const key = a + b; if (key === lastSay) return; lastSay = key;
    read.innerHTML = `<span class="gmd-k">${a}</span><span class="gmd-m2">${b}</span>`;
  }
  function step(s) {
    cur = s; t0 = performance.now(); d.dataset.s = s;
    if (s === 2) normT = 0; if (s >= 3) normT = 1; if (s === 5) emaT = 0; if (s === 6) emaT = ITERS.length - 1; if (s < 5) emaT = 0;
    d.querySelectorAll(".gmd-steps button").forEach((b) => { b.setAttribute("aria-current", +b.dataset.s === s ? "step" : "false"); b.classList.toggle("done", +b.dataset.s < s); });
    d.style.setProperty("--gmd-p", (s - 1) / 5);
    d.querySelector('[data-a="next"]').textContent = s === 6 ? "Done" : "Next →";
    lastSay = ""; wake(); draw(); sayLive();
  }
  const go = (s) => step(Math.max(1, Math.min(6, s)));
  cv.style.touchAction = "none"; cv.style.cursor = "grab";
  cv.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, t: performance.now() }; vy = vp = 0; cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; });
  cv.addEventListener("pointermove", (e) => { if (!drag) return; const k = W0 / Math.max(1, cv.clientWidth) * 1.1, now = performance.now(), dx = (e.clientX - drag.x) * k, dy = (e.clientY - drag.y) * k, dt = Math.max(8, now - drag.t);
    yaw += dx * .011; pitch = Math.max(-1.4, Math.min(1.4, pitch + dy * .011)); vy = dx * .011 / dt; vp = dy * .011 / dt; drag = { x: e.clientX, y: e.clientY, t: now }; draw(); });
  const end = () => { if (!drag) return; if (performance.now() - drag.t > 90) vy = vp = 0; drag = null; cv.style.cursor = "grab"; wake(); };
  cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  cv.addEventListener("dblclick", () => { yaw = YAW0; pitch = PITCH0; vy = vp = 0; draw(); });
  cv.addEventListener("keydown", (e) => { const k = .12; let used = true;
    if (e.key === "ArrowLeft") yaw -= k; else if (e.key === "ArrowRight") yaw += k; else if (e.key === "ArrowUp") pitch = Math.max(-1.4, pitch - k); else if (e.key === "ArrowDown") pitch = Math.min(1.4, pitch + k); else used = false;
    if (used) { e.preventDefault(); e.stopPropagation(); draw(); } });
  const spinState = () => { spinBtn.textContent = spin ? "Pause spin" : "Auto-spin"; spinBtn.setAttribute("aria-pressed", String(spin)); };
  spinBtn.addEventListener("click", () => { spin = !spin; spinState(); wake(); });
  d.querySelectorAll(".gmd-steps button").forEach((b) => b.addEventListener("click", () => go(+b.dataset.s)));
  d.querySelector('[data-a="prev"]').addEventListener("click", () => go(cur - 1));
  d.querySelector('[data-a="next"]').addEventListener("click", () => { if (cur === 6) d.close(); else go(cur + 1); });
  d.querySelector('[data-a="play"]').addEventListener("click", () => go(cur));
  const open = () => { d.showModal(); go(1); };
  d.addEventListener("keydown", (e) => { if (e.target === cv) return; if (e.key === "ArrowRight") go(cur + 1); if (e.key === "ArrowLeft") go(cur - 1); if (e.key !== "Escape") e.stopPropagation(); });
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("close", () => { if (frame) cancelAnimationFrame(frame); frame = 0; last = 0; });
  new ResizeObserver(() => { if (d.open) draw(); }).observe(cv);
  document.addEventListener("visibilitychange", wake);
  motion.addEventListener("change", () => { spin = !motion.matches; spinState(); });
  spinState();
  return open;
}

/* MW:DIALOG BEiT-3 Multiway routing */
function initializeMw(d) {
  const NS = "http://www.w3.org/2000/svg", svg = d.querySelector(".gmd-svg"), read = d.querySelector(".gmd-read");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const el = (tag, at, par) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); (par || svg).appendChild(e); return e; };
  const txt = (x, y, t, cls, par, at) => { const e = el("text", Object.assign({ x, y, class: cls || "" }, at || {}), par); e.textContent = t; return e; };
  const COL = { V: "#b0571d", L: "#2b62a8", X: "#b4386e" }, GHOST = "#eef1f5";
  const NL = 40, TOP = 37, CW = 40, RH = 6.5, P = 8.75, Y0 = 420;
  const WORDS = ["Nests", "of", "clear", "cells"], CROPS = [[30, 50], [250, 30], [110, 250], [300, 290]];
  const NAMES = ["Patch 1", "Patch 2", "Patch 3", "Patch 4"].concat(WORDS.map((w) => "“" + w + "”"));
  const colX = (k) => (k < 4 ? 90 + 47 * k : 292 + 47 * (k - 4));
  const rowY = (L) => Y0 - L * P + (P - RH) - (L > TOP ? 10 : 0);
  const MODES = [null, "img", "txt", "pair", "dual", "pair"], FOC = [null, 1, 6, 1, 1, 1];
  const present = (m, k) => (m === "img" ? k < 4 : m === "txt" ? k >= 4 : true);
  const expert = (m, k, L) => (m === "img" ? "V" : m === "txt" ? "L" : m === "dual" ? (k < 4 ? "V" : "L") : L > TOP ? "X" : k < 4 ? "V" : "L");
  const attFill = (m, i, j) => { const a = i < 4, b = j < 4; if (m === "img") return a && b ? COL.V : null; if (m === "txt") return !a && !b ? COL.L : null;
    if (a && b) return COL.V; if (!a && !b) return COL.L; return m === "dual" ? null : COL.X; };
  let cur = 1, timers = [];
  const stop = () => { timers.forEach(clearTimeout); timers = []; };
  const later = (ms, f) => timers.push(setTimeout(f, motion.matches ? 0 : ms));
  const say = (a, b) => { read.innerHTML = `<span class="gmd-k">${a}</span><span class="gmd-m2">${b}</span>`; };
  /* ---------- left: token × layer routing grid ---------- */
  const defs = el("defs", {});
  txt(30, 28, "Expert used by each token, layer by layer", "mw-h");
  txt(30, 45, "Attention is shared by every token in every layer", "mw-sub");
  el("path", { d: `M58 ${rowY(40)}V${rowY(38) + RH}`, class: "mw-br is-x" });
  txt(52, rowY(39) + RH / 2 + 4, "top 3", "mw-brt is-x", null, { "text-anchor": "end" });
  el("path", { d: `M58 ${rowY(37)}V${rowY(1) + RH}`, class: "mw-br" });
  const midY = ((rowY(37) + rowY(1) + RH) / 2).toFixed(1);
  txt(46, midY, "layers 1–37", "mw-brt", null, { transform: `rotate(-90 46 ${midY})`, "text-anchor": "middle" });
  [1, 37, 38, 40].forEach((L) => txt(82, (rowY(L) + RH / 2 + 3.6).toFixed(1), String(L), "mw-ln", null, { "text-anchor": "end" }));
  el("path", { d: `M281.5 ${rowY(40) - 4}V474`, class: "mw-sep" });
  const cells = [];
  for (let k = 0; k < 8; k++) { cells.push([]); for (let L = 1; L <= NL; L++) cells[k].push(el("rect", { x: colX(k), y: rowY(L).toFixed(2), width: CW, height: RH, rx: 1.8, class: "mw-c", fill: GHOST, style: `--dl:${L * 22}ms` })); }
  const focus = el("rect", { x: colX(1) - 3.5, y: (rowY(40) - 3.5).toFixed(2), width: CW + 7, height: (Y0 - rowY(40) + 7).toFixed(2), rx: 6, class: "mw-focus" });
  const scan = el("rect", { x: 84, y: rowY(1) - 2, width: 396, height: RH + 4, rx: 3, class: "mw-scan" });
  const toks = [];
  for (let k = 0; k < 8; k++) {
    const g = el("g", { class: "mw-tok" }), x = colX(k);
    if (k < 4) {
      const cp = el("clipPath", { id: "mw-cp" + k }, defs); el("rect", { x, y: 430, width: CW, height: CW, rx: 7 }, cp);
      const gc = el("g", { "clip-path": `url(#mw-cp${k})` }, g);
      const sv = el("svg", { x, y: 430, width: CW, height: CW, viewBox: `${CROPS[k][0]} ${CROPS[k][1]} 130 130`, preserveAspectRatio: "xMidYMid slice" }, gc);
      el("image", { href: "dino-wsi-patch.jpg", width: 480, height: 480 }, sv);
      el("rect", { x, y: 430, width: CW, height: CW, rx: 7, class: "mw-tokr" }, g);
    } else {
      el("rect", { x, y: 436, width: CW, height: 28, rx: 7, class: "mw-word" }, g);
      txt(x + CW / 2, 454.5, WORDS[k - 4], "mw-wt", g, { "text-anchor": "middle" });
    }
    toks.push(g);
  }
  const capI = txt(180.5, 494, "image patches", "mw-cap", null, { "text-anchor": "middle" }), capT = txt(382.5, 494, "caption tokens", "mw-cap", null, { "text-anchor": "middle" });
  /* ---------- right: attention, experts, parameters ---------- */
  el("path", { d: "M497 18V502", class: "mw-div" });
  txt(514, 28, "Attention: who sees whom", "mw-h");
  txt(590.5, 45, "image", "mw-ax", null, { "text-anchor": "middle" }); txt(678.5, 45, "text", "mw-ax", null, { "text-anchor": "middle" });
  el("rect", { x: 548, y: 50, width: 85, height: 3.5, rx: 1.75, fill: COL.V }); el("rect", { x: 636, y: 50, width: 85, height: 3.5, rx: 1.75, fill: COL.L });
  el("rect", { x: 540, y: 58, width: 3.5, height: 85, rx: 1.75, fill: COL.V }); el("rect", { x: 540, y: 146, width: 3.5, height: 85, rx: 1.75, fill: COL.L });
  txt(532, 100.5, "image", "mw-ax", null, { transform: "rotate(-90 532 100.5)", "text-anchor": "middle" });
  txt(532, 188.5, "text", "mw-ax", null, { transform: "rotate(-90 532 188.5)", "text-anchor": "middle" });
  const att = [];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) att.push({ i, j, r: el("rect", { x: 548 + j * 22, y: 58 + i * 22, width: 19, height: 19, rx: 3.5, class: "mw-a", fill: GHOST }) });
  const attCap = txt(634.5, 252, "", "mw-cap", null, { "text-anchor": "middle" });
  txt(514, 282, "Feed-forward experts", "mw-h");
  const chips = [["V", "Vision FFN", "692M"], ["L", "Language FFN", "692M"], ["X", "Vision–language FFN", "52M"]].map(([m, name, par], i) => {
    const y = 292 + i * 34, g = el("g", { class: "mw-ex", style: `--c:${COL[m]}` });
    el("rect", { x: 514, y, width: 230, height: 28, rx: 8, class: "mw-exb" }, g);
    el("rect", { x: 523, y: y + 8, width: 12, height: 12, rx: 3, fill: COL[m] }, g);
    txt(543, y + 18.5, name, "mw-en", g); txt(735, y + 18.5, par, "mw-ep", g, { "text-anchor": "end" }); g.dataset.m = m; return g; });
  txt(514, 416, "Parameters per token", "mw-h");
  const TW = 230, sc = TW / 1900, wA = 317 * sc, wE = 692 * sc;
  const tcp = el("clipPath", { id: "mw-tcp" }, defs); el("rect", { x: 514, y: 426, width: TW, height: 16, rx: 8 }, tcp);
  el("rect", { x: 514, y: 426, width: TW, height: 16, rx: 8, class: "mw-track" });
  const gb = el("g", { "clip-path": "url(#mw-tcp)" });
  const segA = el("rect", { x: 514, y: 426, width: wA.toFixed(2), height: 16, class: "mw-sa" }, gb);
  const segE = el("rect", { x: (514 + wA).toFixed(2), y: 426, width: (wE * 37 / 40).toFixed(2), height: 16, fill: COL.V }, gb);
  const segX = el("rect", { x: (514 + wA + wE * 37 / 40 - .6).toFixed(2), y: 426, width: (wE * 3 / 40 + .6).toFixed(2), height: 16, fill: COL.V }, gb);
  txt(514, 464, "≈ 1.0B per token", "mw-big"); txt(744, 464, "of 1.9B total", "mw-ax", null, { "text-anchor": "end" });
  el("rect", { x: 514, y: 476, width: 10, height: 10, rx: 2.5, class: "mw-sa" }); txt(530, 485, "shared attention, 317M", "mw-lg");
  const lgE = el("rect", { x: 514, y: 492, width: 10, height: 10, rx: 2.5, fill: COL.V }); txt(530, 501, "one expert per layer, 692M", "mw-lg");
  /* ---------- behaviour ---------- */
  const regrow = () => [segA, segE, segX].forEach((r, i) => { r.classList.remove("mw-grow", "mw-seg0"); void r.getBoundingClientRect(); r.style.animationDelay = i * 140 + "ms"; r.classList.add("mw-grow"); });
  const setFocus = (k, m) => {
    focus.setAttribute("x", colX(k) - 3.5); toks.forEach((g, j) => g.classList.toggle("is-f", j === k));
    const own = k < 4 ? COL.V : COL.L; segE.setAttribute("fill", own); segX.setAttribute("fill", m === "pair" ? COL.X : own); lgE.setAttribute("fill", own);
  };
  const layerSay = (m, L, k) => (m === "img" ? "image tokens: vision expert" : m === "txt" ? "text tokens: language expert" : m === "dual" ? (k < 4 ? "pass 1, image tokens: vision expert" : "pass 2, text tokens: language expert")
    : L > TOP ? "every token: vision–language expert" : "image: vision expert, text: language expert");
  const sweep = (ks, m, t0, done) => {
    const x0 = colX(ks[0]) - 6, x1 = colX(ks[ks.length - 1]) + CW + 6; scan.setAttribute("x", x0); scan.setAttribute("width", x1 - x0);
    later(t0, () => scan.classList.add("on"));
    for (let L = 1; L <= NL; L++) later(t0 + L * 32, () => {
      scan.setAttribute("y", (rowY(L) - 2).toFixed(2)); ks.forEach((k) => cells[k][L - 1].setAttribute("fill", COL[expert(m, k, L)]));
      say(`Layer ${L} of 40`, layerSay(m, L, ks[0]));
      if (L === NL) later(260, () => { scan.classList.remove("on"); if (done) done(); });
    });
  };
  const fillAtt = (m) => {
    att.forEach(({ i, j, r }) => later((i + j) * 28, () => r.setAttribute("fill", attFill(m, i, j) || GHOST)));
    attCap.textContent = m === "img" ? "image tokens attend to image tokens" : m === "txt" ? "text tokens attend to text tokens" : m === "dual" ? "no attention across image and text" : "every token attends to every token";
  };
  const FINAL = { 1: ["Image only: the vision expert in all 40 layers", "language and vision–language experts stay idle"], 2: ["Text only: the language expert in all 40 layers", "vision and vision–language experts stay idle"],
    3: ["Pair: own expert in layers 1–37, then the VL expert", "image and text tokens attend to each other in every layer"], 4: ["Dual encoder: two passes, no cross-attention", "image and text vectors are compared by cosine similarity"] };
  const costSay = (k) => say(`${NAMES[k]}: 37 ${k < 4 ? "vision" : "language"} + 3 vision–language experts`, "317M attention + 692M experts ≈ 1.0B of 1.9B");
  const step = (s) => {
    stop(); cur = s; d.dataset.s = s; const m = MODES[s];
    d.querySelectorAll(".gmd-steps button").forEach((b) => { b.setAttribute("aria-current", +b.dataset.s === s ? "step" : "false"); b.classList.toggle("done", +b.dataset.s < s); });
    d.style.setProperty("--gmd-p", (s - 1) / 4);
    d.querySelector('[data-a="next"]').textContent = s === 5 ? "Done" : "Next →";
    d.classList.toggle("is-dual", m === "dual");
    capI.textContent = m === "dual" ? "pass 1: image patches" : "image patches"; capT.textContent = m === "dual" ? "pass 2: caption tokens" : "caption tokens";
    for (let k = 0; k < 8; k++) { const on = present(m, k); toks[k].classList.toggle("off", !on); cells[k].forEach((c) => { c.classList.remove("pulse"); c.classList.toggle("off", !on); c.setAttribute("fill", GHOST); }); }
    att.forEach(({ r }) => r.setAttribute("fill", GHOST)); attCap.textContent = "";
    const use = m === "img" ? "V" : m === "txt" ? "L" : m === "dual" ? "VL" : "VLX";
    chips.forEach((g) => g.classList.toggle("on", use.includes(g.dataset.m)));
    setFocus(FOC[s], m); [segA, segE, segX].forEach((r) => { r.classList.remove("mw-grow"); r.classList.add("mw-seg0"); });
    const all = [0, 1, 2, 3, 4, 5, 6, 7].filter((k) => present(m, k));
    const end = () => { fillAtt(m); later(300, () => { regrow(); if (s < 5) say(...FINAL[s]); else cycle(0); }); };
    if (m === "dual") sweep([0, 1, 2, 3], m, 150, () => sweep([4, 5, 6, 7], m, 120, end)); else sweep(all, m, 150, end);
  };
  const ORDER = [1, 6, 3, 4];
  const cycle = (n) => {
    const k = ORDER[n % ORDER.length]; setFocus(k, "pair"); regrow(); costSay(k);
    cells[k].forEach((c) => { c.classList.remove("pulse"); void c.getBoundingClientRect(); c.classList.add("pulse"); });
    if (!motion.matches) timers.push(setTimeout(() => { cells[k].forEach((c) => c.classList.remove("pulse")); cycle(n + 1); }, 2800));
  };
  const go = (s) => step(Math.max(1, Math.min(5, s)));
  d.querySelectorAll(".gmd-steps button").forEach((b) => b.addEventListener("click", () => go(+b.dataset.s)));
  d.querySelector('[data-a="prev"]').addEventListener("click", () => go(cur - 1));
  d.querySelector('[data-a="next"]').addEventListener("click", () => { if (cur === 5) d.close(); else go(cur + 1); });
  d.querySelector('[data-a="play"]').addEventListener("click", () => go(cur));
  const open = () => { d.showModal(); go(1); };
  d.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") go(cur + 1); if (e.key === "ArrowLeft") go(cur - 1); if (e.key !== "Escape") e.stopPropagation(); });
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("close", stop);
  return open;
}

/* SG:DIALOG The sigmoid loss, hands-on */
function initializeSg(d) {
  const NS = "http://www.w3.org/2000/svg", svg = d.querySelector(".gmd-svg"), read = d.querySelector(".gmd-read");
  const slider = d.querySelector(".sg-ctl input"), sOut = d.querySelector(".sg-ctl output"), sLab = d.querySelector(".sg-ctl label span");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const el = (tag, at, par) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); (par || svg).appendChild(e); return e; };
  const txt = (x, y, t, cls, par, at) => { const e = el("text", Object.assign({ x, y, class: cls || "" }, at || {}), par); e.textContent = t; return e; };
  const sig = (u) => 1 / (1 + Math.exp(-u)), sp = (u) => Math.log1p(Math.exp(u));
  const f2 = (v) => v.toFixed(2), fl = (v) => (v < 0 ? "−" : "") + Math.abs(v).toFixed(1);
  const PC = ["#c0398a", "#1b7570", "#b58500", "#6c4fae"], BLUE = "#2b62a8", ROSE = "#b4386e", GREEN = "#1f8a4c";
  const CAP = [["dense sheet", "of tumor cells"], ["irregular glands", "in pink stroma"], ["fibrous stroma,", "spindle nuclei"], ["gland lumen lined", "by tall cells"]];
  const L0 = [2.0, -1.5, -0.5, -2.5], N = 32768;
  let cur = 1, timers = [], raf = 0, v13 = -0.5, bias = -10;
  const stop = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); };
  const later = (ms, f) => timers.push(setTimeout(f, motion.matches ? 0 : ms));
  const say = (a, b) => { read.innerHTML = `<span class="gmd-k">${a}</span><span class="gmd-m2">${b}</span>`; };
  const tween = (a, b, ms, set, done) => { if (motion.matches) { set(b); if (done) done(); return; } const T0 = performance.now();
    const fr = (t) => { const q = Math.min(1, (t - T0) / ms), e = q < .5 ? 2 * q * q : 1 - (-2 * q + 2) ** 2 / 2; set(a + (b - a) * e); if (q < 1) raf = requestAnimationFrame(fr); else if (done) done(); }; raf = requestAnimationFrame(fr); };
  /* ---------- scene 1: one row, two losses ---------- */
  const g1 = el("g", { class: "sg-scene" });
  txt(30, 30, "Image 1 against each caption", "sg-h", g1);
  const defs = el("defs", {});
  const cp = el("clipPath", { id: "sg-cp1" }, defs); el("rect", { x: 30, y: 46, width: 72, height: 72, rx: 10 }, cp);
  el("image", { href: "clip-pair-1.jpg", x: 30, y: 46, width: 72, height: 72, preserveAspectRatio: "xMidYMid slice", "clip-path": "url(#sg-cp1)" }, g1);
  el("rect", { x: 30, y: 46, width: 72, height: 72, rx: 10, class: "sg-thumb" }, g1);
  const CX = [196, 344, 492, 640], logT = [];
  CX.forEach((cx, j) => {
    el("rect", { x: cx - 68, y: 46, width: 136, height: 50, rx: 10, class: "sg-chip" + (j === 2 ? " is-adj" : ""), style: `--pc:${PC[j]}` }, g1);
    el("circle", { cx: cx - 54, cy: 59, r: 5, class: "sg-mk", stroke: PC[j] }, g1);
    txt(cx - 44, 63, CAP[j][0], "sg-ct", g1); txt(cx - 56, 82, CAP[j][1], "sg-ct", g1);
    logT.push(txt(cx, 122, "", "sg-lv" + (j === 2 ? " is-adj" : ""), g1, { "text-anchor": "middle" }));
  });
  const Y0 = 430, H = 230;
  el("path", { d: `M120 ${Y0 - H}H720M120 ${Y0 - H / 2}H720`, class: "sg-grid" }, g1);
  el("path", { d: `M120 ${Y0}H720`, class: "sg-axl" }, g1);
  txt(112, Y0 - H + 4, "1", "sg-ax", g1, { "text-anchor": "end" }); txt(112, Y0 - H / 2 + 4, ".5", "sg-ax", g1, { "text-anchor": "end" }); txt(112, Y0 + 4, "0", "sg-ax", g1, { "text-anchor": "end" });
  const bS = [], bG = [], tS = [], tG = [];
  CX.forEach((cx, j) => {
    bS.push(el("rect", { x: cx - 32, y: Y0, width: 28, height: 0, rx: 4, class: "sg-bs" + (j === 0 ? " is-pos" : "") }, g1));
    bG.push(el("rect", { x: cx + 4, y: Y0, width: 28, height: 0, rx: 4, class: "sg-bg" + (j === 0 ? " is-pos" : "") }, g1));
    tS.push(txt(cx - 18, Y0, "", "sg-bv is-s", g1, { "text-anchor": "middle" })); tG.push(txt(cx + 18, Y0, "", "sg-bv is-g", g1, { "text-anchor": "middle" }));
    el("circle", { cx: cx - 36, cy: Y0 + 20, r: 4.5, class: "sg-mk", stroke: PC[j] }, g1); txt(cx - 26, Y0 + 24, "caption " + (j + 1), "sg-ax", g1);
  });
  const lgS = el("g", { class: "sg-lg is-s" }, g1); el("rect", { x: 130, y: 484, width: 14, height: 14, rx: 3, fill: BLUE }, lgS); const totS = txt(152, 496, "", "sg-lt", lgS);
  const lgG = el("g", { class: "sg-lg is-g" }, g1); el("rect", { x: 440, y: 484, width: 14, height: 14, rx: 3, fill: ROSE }, lgG); const totG = txt(462, 496, "", "sg-lt", lgG);
  const draw1 = () => {
    const L = L0.slice(); L[2] = v13; const ex = L.map(Math.exp), Z = ex.reduce((a, b) => a + b, 0), ps = ex.map((e) => e / Z), pg = L.map(sig);
    L.forEach((l, j) => {
      logT[j].textContent = "ℓ = " + fl(l);
      const hs = ps[j] * H, hg = pg[j] * H;
      bS[j].setAttribute("y", Y0 - hs); bS[j].setAttribute("height", hs); tS[j].setAttribute("y", Y0 - hs - 6); tS[j].textContent = f2(ps[j]);
      bG[j].setAttribute("y", Y0 - hg); bG[j].setAttribute("height", hg); tG[j].setAttribute("y", Y0 - hg - 6); tG[j].textContent = f2(pg[j]);
    });
    totS.textContent = `softmax (CLIP): total ${f2(ps.reduce((a, b) => a + b, 0))}`; totG.textContent = `sigmoid (SigLIP): total ${f2(pg.reduce((a, b) => a + b, 0))}`;
    sOut.textContent = fl(v13);
    if (cur === 1) say(`True caption: ${f2(ps[0])} (started at 0.89)`, `caption 3 at ℓ = ${fl(v13)}; the four still add up to 1`);
    if (cur === 2) say(`True caption: sigmoid ${f2(pg[0])}, softmax ${f2(ps[0])}`, `raising caption 3 moves only caption 3’s sigmoid`);
  };
  /* ---------- scene 2: the bias ---------- */
  const g2 = el("g", { class: "sg-scene" });
  txt(30, 30, "p(match) against cosine at the start, t = 10", "sg-h", g2);
  const PX0 = 70, PX1 = 450, PY0 = 400, PY1 = 100, px = (c) => PX0 + (c + 1) / 2 * (PX1 - PX0), py = (p) => PY0 - p * (PY0 - PY1);
  el("path", { d: `M${PX0} ${py(.5)}H${PX1}M${PX0} ${PY1}H${PX1}M${px(0)} ${PY1}V${PY0}`, class: "sg-grid" }, g2);
  el("path", { d: `M${PX0} ${PY1}V${PY0}H${PX1}`, class: "sg-axl" }, g2);
  [[-1, "−1"], [-.5, "−.5"], [0, "0"], [.5, ".5"], [1, "1"]].forEach(([c, t]) => txt(px(c), PY0 + 20, t, "sg-ax", g2, { "text-anchor": "middle" }));
  [[0, "0"], [.5, ".5"], [1, "1"]].forEach(([p, t]) => txt(PX0 - 8, py(p) + 4, t, "sg-ax", g2, { "text-anchor": "end" }));
  txt((PX0 + PX1) / 2, PY0 + 42, "cosine of the pair", "sg-ax", g2, { "text-anchor": "middle" });
  const cpath = (b) => { let s = ""; for (let k = 0; k <= 160; k++) { const c = -1 + 2 * k / 160; s += (k ? "L" : "M") + px(c).toFixed(1) + " " + py(sig(10 * c + b)).toFixed(1); } return s; };
  el("path", { d: cpath(0), class: "sg-c0" }, g2); txt(px(-.08), py(.62), "b = 0", "sg-cl0", g2, { "text-anchor": "end" });
  const cur2 = el("path", { d: cpath(-10), class: "sg-c1" }, g2);
  const dot0 = el("rect", { x: px(0) - 5, y: py(sig(-10)) - 5, width: 10, height: 10, rx: 2, class: "sg-mk0", transform: "" }, g2);
  const bLab = txt(px(.62), py(.2), "", "sg-cl1", g2, { "text-anchor": "middle" });
  el("rect", { x: 488, y: 96, width: 252, height: 300, rx: 14, class: "sg-card" }, g2);
  txt(508, 126, "Starting loss", "sg-h", g2); txt(508, 146, "n = 32,768; every cosine 0", "sg-ax", g2);
  const big = txt(508, 200, "", "sg-big", g2);
  txt(508, 240, "true pairs", "sg-ax", g2); const vPos = txt(728, 240, "", "sg-val is-pos", g2, { "text-anchor": "end" });
  txt(508, 266, "all other pairs", "sg-ax", g2); const vNeg = txt(728, 266, "", "sg-val is-neg", g2, { "text-anchor": "end" });
  el("path", { d: "M508 284H728", class: "sg-grid" }, g2);
  txt(508, 310, "p(match) at cosine 0", "sg-ax", g2); const vP = txt(728, 310, "", "sg-val", g2, { "text-anchor": "end" });
  const w1 = txt(508, 352, "", "sg-warn", g2), w2 = txt(508, 372, "", "sg-warn", g2);
  const fmt = (v) => (v >= 100 ? Math.round(v).toLocaleString("en-US") : v.toFixed(v >= 10 ? 1 : 2));
  const draw2 = () => {
    cur2.setAttribute("d", cpath(bias)); const p0 = sig(bias); dot0.setAttribute("y", (py(p0) - 5).toFixed(1));
    bLab.textContent = `b = ${fl(bias)}`; bLab.setAttribute("y", bias > -3 ? py(.9) : py(.22));
    const pos = sp(-bias), neg = (N - 1) * sp(bias); big.textContent = fmt(pos + neg); vPos.textContent = fmt(pos); vNeg.textContent = fmt(neg); vP.textContent = p0 < .001 ? p0.toExponential(1) : f2(p0);
    const neg_heavy = neg > pos; w1.textContent = neg_heavy ? "Mismatches dominate:" : "Close to the prior:"; w2.textContent = neg_heavy ? "every one starts at a large error" : "only the true pairs start wrong";
    w1.classList.toggle("is-bad", neg_heavy); w2.classList.toggle("is-bad", neg_heavy);
    sOut.textContent = fl(bias);
    if (cur === 3) say(`b = ${fl(bias)}: starting loss ${fmt(pos + neg)}`, neg_heavy ? "the n² − n mismatches swamp the n true pairs" : "every pair starts near “no match”, right for all but n of them");
  };
  /* ---------- scene 3: devices ---------- */
  const g3 = el("g", { class: "sg-scene" });
  txt(30, 30, "3 devices, a batch of 12 (the paper’s example)", "sg-h sg-t3", g3);
  const CC = ["#c2410c", "#0f766e", "#6d28d9"], GX = 360, GY = 86, P = 26, gp = (k) => k * P + Math.floor(k / 4) * 8;
  const cells = [];
  for (let i = 0; i < 12; i++) { cells.push([]); for (let j = 0; j < 12; j++) cells[i].push(el("rect", { x: GX + gp(j), y: GY + gp(i), width: 23, height: 23, rx: 3.5, class: "sg-gc" + (i === j ? " is-pos" : "") }, g3)); }
  [0, 1, 2].forEach((c) => { txt(GX + gp(4 * c) + 49, GY - 10, `captions ${4 * c + 1}–${4 * c + 4}`, "sg-ax sg-chh", g3, { "text-anchor": "middle", style: `fill:${CC[c]}` }); });
  const devs = [0, 1, 2].map((dv) => { const y = GY + gp(4 * dv), g = el("g", { class: "sg-dev" }, g3);
    el("rect", { x: 40, y, width: 214, height: 101, rx: 12, class: "sg-devb" }, g); txt(56, y + 24, `Device ${dv + 1}`, "sg-dt", g); txt(56, y + 44, `images ${4 * dv + 1}–${4 * dv + 4}`, "sg-ax", g);
    txt(56, y + 76, "holds", "sg-ax", g); return { g, y }; });
  const chips = [0, 1, 2].map((c) => { const g = el("g", { class: "sg-tok" }, g3); el("rect", { x: 0, y: 0, width: 132, height: 28, rx: 8, fill: CC[c] }, g); txt(66, 19, `captions ${4 * c + 1}–${4 * c + 4}`, "sg-tokt", g, { "text-anchor": "middle" }); return g; });
  const placeChip = (c, dv, anim) => { chips[c].style.transition = anim ? "transform .7s cubic-bezier(.3,.8,.3,1)" : "none"; chips[c].style.transform = `translate(102px, ${devs[dv].y + 58}px)`; };
  el("path", { d: `M262 ${GY + gp(8) + 60}C300 ${GY + gp(8) + 60} 300 ${GY + gp(4) + 60} 262 ${GY + gp(4) + 60}`, class: "sg-ring" }, g3);
  el("path", { d: `M262 ${GY + gp(4) + 40}C300 ${GY + gp(4) + 40} 300 ${GY + 40} 262 ${GY + 40}`, class: "sg-ring" }, g3);
  el("path", { d: `M40 ${GY + 30}C4 ${GY + 30} 4 ${GY + gp(8) + 70} 40 ${GY + gp(8) + 70}`, class: "sg-ring" }, g3);
  el("path", { d: "M0 0L8 4L0 8Z", class: "sg-ringh" }, el("marker", { id: "sg-ah", viewBox: "0 0 8 8", refX: 7, refY: 4, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs));
  svg.querySelectorAll(".sg-ring").forEach((r) => r.setAttribute("marker-end", "url(#sg-ah)"));
  const roundT = txt(GX + 165, 470, "", "sg-round", g3, { "text-anchor": "middle" });
  const clearGrid = () => cells.forEach((r) => r.forEach((c) => c.classList.remove("on")));
  const round = (r) => { [0, 1, 2].forEach((dv) => placeChip((dv + r) % 3, dv, r > 0)); roundT.textContent = `Round ${r + 1} of 3`;
    [0, 1, 2].forEach((dv) => { const c = (dv + r) % 3; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) later(700 + (a * 4 + b) * 28, () => cells[4 * dv + a][4 * c + b].classList.add("on")); });
    say(`Round ${r + 1} of 3`, r === 0 ? "each device scores its own pairs: the true pairs sit here" : "captions moved one device up; every pair in these blocks is a mismatch"); };
  /* ---------- scene 4: memory ---------- */
  const g4 = el("g", { class: "sg-scene" });
  txt(30, 30, "Scores held at any moment, for a batch of 32,768", "sg-h", g4);
  el("rect", { x: 40, y: 86, width: 300, height: 300, rx: 6, class: "sg-sq0" }, g4); el("rect", { x: 40, y: 86, width: 300 / 16, height: 300 / 16, rx: 2, class: "sg-sq1" }, g4);
  txt(40, 412, "n² = 32,768² ≈ 1.07 billion scores", "sg-lt", g4); txt(40, 432, "if one device held the whole batch", "sg-ax", g4);
  txt(76, 102, "(n/D)² = 2,048² ≈ 4.2 million", "sg-lt is-r", g4); txt(76, 120, "per device, per round, with D = 16", "sg-ax", g4);
  /* ---------- steps ---------- */
  const scenes = [g1, g2, g3, g4];
  const showScene = (k) => scenes.forEach((g, i) => g.classList.toggle("on", Array.isArray(k) ? k.includes(i) : i === k));
  const setSlider = (min, max, step, val, label) => { slider.min = min; slider.max = max; slider.step = step; slider.value = val; sLab.textContent = label; };
  const step = (s) => {
    stop(); cur = s; d.dataset.s = s;
    d.querySelectorAll(".gmd-steps button").forEach((b) => { b.setAttribute("aria-current", +b.dataset.s === s ? "step" : "false"); b.classList.toggle("done", +b.dataset.s < s); });
    d.style.setProperty("--gmd-p", (s - 1) / 4);
    d.querySelector('[data-a="next"]').textContent = s === 5 ? "Done" : "Next →";
    if (s <= 2) { showScene(0); g1.classList.toggle("is-sig", s === 2); setSlider(-3, 3, .1, -.5, "Score of caption 3"); v13 = -.5; draw1(); later(700, () => tween(-.5, 2, 1600, (v) => { v13 = v; slider.value = v.toFixed(1); draw1(); })); return; }
    if (s === 3) { showScene(1); setSlider(-12, 2, .5, 0, "Bias b"); bias = 0; draw2(); later(600, () => tween(0, -10, 2200, (v) => { bias = Math.round(v * 2) / 2; slider.value = bias; draw2(); })); return; }
    if (s === 4) { showScene(2); clearGrid(); [0, 1, 2].forEach((dv) => placeChip(dv, dv, false)); round(0); later(2600, () => round(1)); later(5000, () => { round(2); later(1500, () => say("All 144 pairs scored", "no device ever held all 12 captions at once")); }); return; }
    showScene([2, 3]); g3.classList.add("is-dim"); cells.forEach((r) => r.forEach((c) => c.classList.add("on"))); [0, 1, 2].forEach((dv) => placeChip((dv + 2) % 3, dv, false)); roundT.textContent = "";
    say("Memory per device: (n/D)², not n²", "and D neighbor swaps instead of all-gathers");
  };
  const go = (s) => { g3.classList.remove("is-dim"); step(Math.max(1, Math.min(5, s))); };
  slider.addEventListener("input", () => { stop(); if (cur <= 2) { v13 = +slider.value; draw1(); } else if (cur === 3) { bias = +slider.value; draw2(); } });
  d.querySelectorAll(".gmd-steps button").forEach((b) => b.addEventListener("click", () => go(+b.dataset.s)));
  d.querySelector('[data-a="prev"]').addEventListener("click", () => go(cur - 1));
  d.querySelector('[data-a="next"]').addEventListener("click", () => { if (cur === 5) d.close(); else go(cur + 1); });
  d.querySelector('[data-a="play"]').addEventListener("click", () => go(cur));
  const open = () => { d.showModal(); go(1); };
  d.addEventListener("keydown", (e) => { if (e.target === slider) { if (e.key !== "Escape") e.stopPropagation(); return; } if (e.key === "ArrowRight") go(cur + 1); if (e.key === "ArrowLeft") go(cur - 1); if (e.key !== "Escape") e.stopPropagation(); });
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("close", stop);
  return open;
}

/* MATHML:HELPER tiny TeX subset to MathML, rendered natively with the embedded Latin Modern Math subset */
function initializeVr(d) {
  const NS = "http://www.w3.org/2000/svg", XH = "http://www.w3.org/1999/xhtml", svg = d.querySelector(".gmd-svg"), read = d.querySelector(".gmd-read"), tryB = d.querySelector(".vr-try");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const M = (t, disp) => texToMathML(t, disp);
  const layer = document.createElementNS(NS, "g"); svg.appendChild(layer);
  const el = (tag, at, par) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); (par || layer).appendChild(e); return e; };
  const txt = (x, y, t, cls, at, par) => { const e = el("text", Object.assign({ x, y, class: cls || "" }, at || {}), par); e.textContent = t; return e; };
  const fo = (x, y, w, h, html, cls) => { const f = el("foreignObject", { x, y, width: w, height: h }); const div = document.createElementNS(XH, "div"); div.className = "vr-fo " + (cls || ""); div.innerHTML = html; f.appendChild(div); return div; };
  const INV = "#2b62a8", VAR = "#1b7a5a", COV = "#6c4fae", PC = ["#c0398a", "#1b7570", "#b58500", "#6c4fae"];
  const Z0 = [[1.2, -0.4, 0.9, 0.3], [-0.8, 0.6, -1.1, 0.2], [0.5, 1.4, 0.4, -0.1], [-1.1, -1.5, -0.6, 0.4]];
  const P0 = [[1.0, -0.2, 1.1, 0.2], [-0.6, 0.8, -0.9, 0.3], [0.7, 1.1, 0.2, -0.2], [-1.2, -1.3, -0.8, 0.5]];
  const opt = { push: false, collapse: false, copy: false };
  const data = () => {
    const Z = Z0.map((r) => r.slice()); let P = P0.map((r) => r.slice());
    if (opt.collapse) [0.10, 0.12, 0.09, 0.11].forEach((v, i) => { Z[i][1] = v; P[i][1] = v + [0.01, -0.01, 0, 0.01][i]; });
    if (opt.copy) { Z.forEach((r) => { r[2] = r[0]; }); P.forEach((r) => { r[2] = r[0]; }); }
    if (opt.push) P = P.map((r, i) => r.map((v, j) => Z[i][j] + 3 * (v - Z[i][j])));
    return { Z, P };
  };
  const J = [0, 1, 2, 3], mean = (a) => a.reduce((s, x) => s + x, 0) / a.length, col = (M, j) => M.map((r) => r[j]);
  const vr = (a) => { const m = mean(a); return a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1); };
  const S = (a) => Math.sqrt(vr(a) + 1e-4), vterm = (M) => mean(J.map((j) => Math.max(0, 1 - S(col(M, j)))));
  const centre = (M) => { const mu = J.map((j) => mean(col(M, j))); return M.map((r) => r.map((v, j) => v - mu[j])); };
  const cov = (M) => { const C = centre(M); return J.map((a) => J.map((b) => C.reduce((s, r) => s + r[a] * r[b], 0) / 3)); };
  const offsq = (C) => { let s = 0; J.forEach((a) => J.forEach((b) => { if (a !== b) s += C[a][b] ** 2; })); return s; };
  const cterm = (M) => offsq(cov(M)) / 4, sterm = (Z, P) => mean(Z.map((r, i) => r.reduce((s, v, j) => s + (v - P[i][j]) ** 2, 0)));
  const fm = (v) => (v < -0.0005 ? "−" : "") + Math.abs(v).toFixed(2), f3 = (v) => (v < -0.0005 ? "−" : "") + Math.abs(v).toFixed(3);
  const t2 = (v) => (v < -0.0005 ? `{-${Math.abs(v).toFixed(2)}}` : Math.abs(v).toFixed(2)), t3 = (v) => (v < -0.0005 ? `{-${Math.abs(v).toFixed(3)}}` : Math.abs(v).toFixed(3));
  const tp = (v) => (v < -0.0005 ? `(${t2(v)})` : t2(v)), tup = (a, f = t2) => `(${a.map(f).join(", ")})`;
  let cur = 1, view = "num", timers = [], raf = 0;
  const stop = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); };
  const later = (ms, f) => timers.push(setTimeout(f, ms));
  const say = (a, b) => { read.innerHTML = `<span class="gmd-k">${a}</span><span class="gmd-m2 vr-rd">${b}</span>`; };
  const tint = (c, a) => `color-mix(in srgb, ${c} ${Math.round(a * 100)}%, #fff)`;
  const hide = (e) => e.classList.add("vr-hide"), show = (e) => e.classList.remove("vr-hide");
  /* ---------- numbers view: shared ---------- */
  const PX = 57, PY = 39, CW = 52, CH = 34, Y0 = 92, cx = (x0, j) => x0 + PX * j, cy = (i) => Y0 + PY * i;
  const title = (t) => txt(30, 30, t, "vr-h");
  const grid = (x0, Mx, name, rows = true) => {
    fo(x0 - 10, 46, 4 * PX + 15, 26, name, "is-c vr-mt");
    J.forEach((j) => txt(cx(x0, j) + CW / 2, 84, `dim ${j + 1}`, "vr-ax", { "text-anchor": "middle" }));
    if (rows) J.forEach((i) => txt(x0 - 8, cy(i) + 22, `image ${i + 1}`, "vr-ax", { "text-anchor": "end" }));
    return Mx.map((r, i) => r.map((v, j) => ({ r: el("rect", { x: cx(x0, j), y: cy(i), width: CW, height: CH, rx: 6, class: "vr-cell" }), t: txt(cx(x0, j) + CW / 2, cy(i) + 22, fm(v), "vr-num", { "text-anchor": "middle" }) })));
  };
  const callout = (y, h = 74) => { el("rect", { x: 30, y, width: 700, height: h, rx: 12, class: "vr-call" }); const box = fo(44, y + 6, 672, h - 12, "", "vr-cl"); return (a, b) => { box.innerHTML = `<p>${a}</p>${b ? `<p>${b}</p>` : ""}`; }; };
  /* ---------- 1: invariance ---------- */
  const n1 = (anim) => {
    const { Z, P } = data(), rows = Z.map((r, i) => r.reduce((s, v, j) => s + (v - P[i][j]) ** 2, 0)), sv = mean(rows);
    title("Invariance: compare each image’s two views");
    const band = el("rect", { x: 34, y: cy(0) - 2, width: 696, height: CH + 4, rx: 9, class: "vr-band", fill: tint(INV, .12) });
    grid(100, Z, `${M("Z")}<span>view 1</span>`); const g2 = grid(360, P, `${M("Z'")}<span>view 2</span>`, false);
    fo(612, 44, 120, 30, M("\\lVert z_i - z'_i \\rVert_2^2"), "is-c vr-mt");
    const rv = rows.map((v, i) => txt(672, cy(i) + 22, f3(v), "vr-res", { "text-anchor": "middle", fill: INV }));
    const setC = callout(270);
    const res = fo(30, 354, 700, 58, M(`s(Z, Z') = \\frac{${rows.map(t3).join(" + ")}}{4} = ${t3(sv)}`, true), "vr-big is-inv");
    const note = fo(30, 418, 700, 26, `The official code’s <code>mse_loss</code> also divides by ${M("d = 4")}, giving ${M(t3(sv / 4))}; only the scale differs.`, "vr-note");
    const step1 = (i) => {
      band.setAttribute("y", cy(i) - 2); show(rv[i]);
      g2[i].forEach((c, j) => { c.r.style.fill = tint(INV, Math.min(.85, Math.abs(Z[i][j] - P[i][j]) * 2.2)); });
      const df = Z[i].map((v, j) => v - P[i][j]), k = i + 1;
      setC(M(`z_{${k}} - z'_{${k}} = ${tup(df)}`), M(`\\lVert z_{${k}} - z'_{${k}} \\rVert_2^2 = ${df.map((x) => `${tp(x)}^{2}`).join(" + ")} = ${t3(rows[i])}`));
      say(`Image ${k}: ${f3(rows[i])}`, `sum of squared differences over the ${M("d = 4")} dimensions`);
    };
    const end = () => { band.style.opacity = 0; show(res.parentNode); show(note.parentNode); say(M(`s(Z, Z') = ${t3(sv)}`), `the average over the ${M("n = 4")} images`); };
    if (!anim) { J.forEach(step1); end(); return; }
    rv.forEach(hide); hide(res.parentNode); hide(note.parentNode);
    J.forEach((i) => later(350 + 1100 * i, () => step1(i))); later(350 + 4400, end);
  };
  /* ---------- 2: variance ---------- */
  const n2 = (anim) => {
    const { Z, P } = data(), Sd = J.map((j) => S(col(Z, j))), H = Sd.map((s) => Math.max(0, 1 - s)), v = mean(H), vP = vterm(P);
    title("Variance: one dimension at a time, across the batch");
    const band = el("rect", { x: 96, y: 66, width: CW + 8, height: 4 * PY + 24, rx: 9, class: "vr-band", fill: tint(VAR, .12) });
    grid(100, Z, `${M("Z")}<span>view 1</span>`);
    const HX0 = 430, HX1 = 706, HY0 = 252, HY1 = 118, hx = (v) => HX0 + Math.min(v, 1.5) / 1.5 * (HX1 - HX0), hy = (q) => HY0 - q * (HY0 - HY1);
    fo(384, 40, 346, 32, `penalty per dimension: ${M("\\max(0, \\gamma - S)")}`, "is-c vr-mt");
    el("path", { d: `M${hx(0)} ${hy(0)}L${hx(0)} ${hy(1)}L${hx(1)} ${hy(0)}Z`, class: "vr-hfill" });
    [.5, 1].forEach((q) => el("path", { d: `M${HX0} ${hy(q)}H${HX1}`, class: "vr-hgrid" }));
    el("path", { d: `M${HX0} ${HY1 - 12}V${HY0}H${HX1 + 6}`, class: "vr-axl" });
    el("path", { d: `M${hx(1)} ${HY1 - 6}V${HY0}`, class: "vr-gam" });
    el("path", { d: `M${hx(0)} ${hy(1)}L${hx(1)} ${hy(0)}L${hx(1.5)} ${hy(0)}`, class: "vr-hinge" });
    [[0, "0"], [.5, ".5"], [1.5, "1.5"]].forEach(([v, t]) => txt(hx(v), HY0 + 16, t, "vr-ax", { "text-anchor": "middle" }));
    [[0, "0"], [.5, ".5"], [1, "1"]].forEach(([q, t]) => txt(HX0 - 8, hy(q) + 4, t, "vr-ax", { "text-anchor": "end" }));
    fo(hx(1) - 32, HY1 - 36, 64, 24, M("\\gamma = 1"), "is-c vr-gl"); fo(HX1 + 2, HY0 - 12, 24, 24, M("S"), "is-c"); txt(HX0 + 4, HY1 - 16, "penalty", "vr-ax");
    txt(hx(.5) + 6, hy(.5) - 6, "slope −1", "vr-ax is-it", { "text-anchor": "start" });
    const parts = Sd.map((s0, k) => {
      const g = el("g", {}), x = hx(s0), y = hy(H[k]), low = H[k] > 0;
      el("path", { d: `M${x} ${y}V${HY0}`, class: "vr-drop" }, g);
      el("rect", { x: x - 9, y: y - 9, width: 18, height: 18, rx: 4.5, fill: low ? "#d08a2b" : VAR, class: "vr-hm" }, g);
      txt(x, y + 4.5, String(k + 1), "vr-hn", { "text-anchor": "middle" }, g);
      if (low) txt(x + 13, y - 9, `+${f3(H[k])}`, "vr-pen is-on", {}, g);
      return g;
    });
    fo(384, 276, 346, 24, `squares: dims 1 to 4, placed at their ${M("S")}`, "is-c vr-note");
    const setC = callout(312);
    const res = fo(30, 394, 700, 58, M(`v(Z) = \\frac{${H.map(t3).join(" + ")}}{4} = ${t3(v)}`, true), "vr-big is-var");
    const note = fo(30, 456, 700, 26, `On view 2, the same steps give ${M(`v(Z') = ${t3(vP)}`)}. A shortfall below ${M("\\gamma")} is penalized; spread above it earns nothing.`, "vr-note");
    const step2 = (j) => {
      band.setAttribute("x", cx(100, j) - 4); show(parts[j]);
      const c = col(Z, j), m = mean(c), va = vr(c), k = j + 1;
      setC(M(`z^{${k}} = ${tup(c)}, \\quad \\text{mean } ${t2(m)}, \\quad \\mathrm{Var}(z^{${k}}) = ${t3(va)}`),
           M(`S(z^{${k}}, \\epsilon) = \\sqrt{${t3(va)} + 0.0001} = ${t3(Sd[j])}, \\qquad \\max(0, \\gamma - S) = \\max(0, 1 - ${t3(Sd[j])}) = ${t3(H[j])}`));
      say(`Dim ${k}: ${M(`S = ${t3(Sd[j])}`)}`, H[j] > 0 ? `below ${M("\\gamma = 1")}, so it adds ${M(t3(H[j]))}` : `at or above ${M("\\gamma = 1")}, so it adds nothing`);
    };
    const end = () => { band.style.opacity = 0; show(res.parentNode); show(note.parentNode); say(M(`v(Z) = ${t3(v)}`), `the average penalty over the 4 dimensions; ${M(`v(Z') = ${t3(vP)}`)}`); };
    if (!anim) { J.forEach(step2); end(); return; }
    parts.forEach(hide); hide(res.parentNode); hide(note.parentNode);
    J.forEach((j) => later(350 + 1200 * j, () => step2(j))); later(350 + 4800, end);
  };
  /* ---------- 3: centering ---------- */
  const n3 = (anim) => {
    const { Z } = data(), mu = J.map((j) => mean(col(Z, j))), Zc = centre(Z);
    title("Covariance, step 1: center each dimension");
    const band = el("rect", { x: 96, y: 66, width: CW + 8, height: 4 * PY + 24, rx: 9, class: "vr-band", fill: tint(COV, .12) });
    const g = grid(100, Z, `${M("Z")}<span>then</span>${M("z_{ij} - \\bar{z}_j")}`);
    fo(40, Y0 + 4 * PY + 4, 52, 26, M("\\bar{z}"), "is-r vr-mt");
    const mt = mu.map((m, j) => txt(cx(100, j) + CW / 2, Y0 + 4 * PY + 20, fm(m), "vr-mean", { "text-anchor": "middle" }));
    const PL = 440, PR = 720, PT = 80, PB = 240, ox = (PL + PR) / 2, oy = (PT + PB) / 2, k = 52;
    el("path", { d: `M${PL} ${oy}H${PR}M${ox} ${PT}V${PB}`, class: "vr-axl" });
    txt(PR, oy + 18, "dim 1", "vr-ax", { "text-anchor": "end" }); txt(ox + 8, PT + 10, "dim 3", "vr-ax");
    txt(580, 62, "dim 1 against dim 3, after centering", "vr-mt2", { "text-anchor": "middle" });
    const pts = Zc.map((r, i) => el("rect", { x: ox + r[0] * k - 5.5, y: oy - r[2] * k - 5.5, width: 11, height: 11, rx: 2.5, fill: PC[i], class: "vr-pt" }));
    const setC = callout(292);
    setC(M(`\\bar{z} = ${tup(mu)}`), `Every entry has its column’s mean subtracted: ${M("z_{ij} - \\bar{z}_j")}. What remains is how each image sits around the average.`);
    const note = fo(30, 378, 700, 44, `Dims 1 and 3 rise and fall together across the 4 images: that shared movement is what the covariance matrix measures.`, "vr-note");
    const step3 = (j) => { band.setAttribute("x", cx(100, j) - 4); mt[j].classList.add("is-hit"); J.forEach((i) => { g[i][j].t.textContent = fm(Zc[i][j]); g[i][j].r.style.fill = tint(COV, .1); }); };
    const end = () => { band.style.opacity = 0; pts.forEach(show); show(note.parentNode); say("Centered: every column now averages 0", `next, multiply columns pairwise to get ${M("C(Z)")}`); };
    if (!anim) { J.forEach(step3); end(); return; }
    pts.forEach(hide); hide(note.parentNode); say(`Batch mean of each dimension, ${M("\\bar{z}")}`, "subtracted column by column");
    J.forEach((j) => later(700 + 650 * j, () => step3(j))); later(700 + 2700, end);
  };
  /* ---------- 4: covariance matrix ---------- */
  const n4 = (anim) => {
    const { Z, P } = data(), Zc = centre(Z), C = cov(Z), sq = offsq(C), c = sq / 4, cP = cterm(P);
    let a = 0, b = 1; J.forEach((x) => J.forEach((y) => { if (x < y && Math.abs(C[x][y]) > Math.abs(C[a][b])) { a = x; b = y; } }));
    title("Covariance, step 2: the matrix and its off-diagonal");
    const g = grid(100, Zc, `${M("\\bar{Z}")}<span>centered</span>`);
    [a, b].forEach((j) => J.forEach((i) => { g[i][j].r.style.fill = tint(COV, .16); }));
    const X0 = 430;
    fo(X0 - 10, 24, 4 * PX + 15, 52, M("C(Z) = \\frac{1}{n - 1} \\bar{Z}^{\\top} \\bar{Z}", true), "is-c vr-mt is-tall");
    J.forEach((j) => { txt(cx(X0, j) + CW / 2, 84, `dim ${j + 1}`, "vr-ax", { "text-anchor": "middle" }); txt(X0 - 8, cy(j) + 22, `dim ${j + 1}`, "vr-ax", { "text-anchor": "end" }); });
    const cells = [];
    J.forEach((i) => J.forEach((j) => {
      const diag = i === j, e = el("g", {});
      el("rect", { x: cx(X0, j), y: cy(i), width: CW, height: CH, rx: 6, fill: diag ? "#eef0f4" : tint(COV, Math.min(.9, Math.abs(C[i][j]) * .85)), class: (i === a && j === b) || (i === b && j === a) ? "vr-hit" : "" }, e);
      txt(cx(X0, j) + CW / 2, cy(i) + 22, f3(C[i][j]), "vr-num" + (diag ? " is-diag" : Math.abs(C[i][j]) > .45 ? " is-inv" : ""), { "text-anchor": "middle" }, e);
      cells.push(e);
    }));
    txt(X0 + 4 * PX + 2, cy(3) + 52, "grey diagonal: variances, left out", "vr-ax", { "text-anchor": "end" });
    const setC = callout(290, 102);
    const num = J.map((i) => `${tp(Zc[i][a])} \\times ${tp(Zc[i][b])}`).join(" + ");
    setC(M(`C_{${a + 1}${b + 1}} = \\frac{${num}}{n - 1} = ${t3(C[a][b])}`, true),
         M(`\\sum_{i \\neq j} C_{ij}^{2} = ${t3(sq)}, \\quad \\text{of which } 2 C_{${a + 1}${b + 1}}^{2} = ${t3(2 * C[a][b] ** 2)}`));
    const res = fo(30, 400, 700, 58, M(`c(Z) = \\frac{1}{d} \\sum_{i \\neq j} C_{ij}^{2} = \\frac{${t3(sq)}}{4} = ${t3(c)}`, true), "vr-big is-cov");
    const note = fo(30, 462, 700, 26, `On view 2: ${M(`c(Z') = ${t3(cP)}`)}. Dims ${a + 1} and ${b + 1} are the most redundant pair.`, "vr-note");
    const end = () => { show(res.parentNode); show(note.parentNode); say(M(`c(Z) = ${t3(c)}`), `dims ${a + 1} and ${b + 1} are the most redundant pair`); };
    if (!anim) { end(); return; }
    cells.forEach((e, k) => { hide(e); later(300 + 110 * k, () => show(e)); });
    hide(res.parentNode); hide(note.parentNode); say("Each entry: two centered columns, multiplied and averaged", `divided by ${M("n - 1 = 3")}`); later(300 + 110 * 16 + 300, end);
  };
  /* ---------- 5: total ---------- */
  const n5 = (anim) => {
    const { Z, P } = data(), sv = sterm(Z, P), v = vterm(Z), vP = vterm(P), c = cterm(Z), cP = cterm(P);
    const R = [["Invariance", INV, `\\lambda\\, s(Z, Z') = 25 \\times ${t3(sv)}`, 25 * sv], ["Variance", VAR, `\\mu\\, [v(Z) + v(Z')] = 25 \\times (${t3(v)} + ${t3(vP)})`, 25 * (v + vP)], ["Covariance", COV, `\\nu\\, [c(Z) + c(Z')] = 1 \\times (${t3(c)} + ${t3(cP)})`, c + cP]];
    const tot = R.reduce((s, r) => s + r[3], 0), mx = Math.max(...R.map((r) => r[3]));
    fo(30, 12, 700, 28, `Total loss with ${M("\\lambda = \\mu = 25")} and ${M("\\nu = 1")}`, "vr-h");
    R.forEach(([n, colr, f, val], k) => {
      const y = 76 + 74 * k, w = Math.max(3, val / mx * 300);
      txt(30, y + 4, n, "vr-rn", { fill: colr }); fo(30, y + 10, 330, 28, M(f), "vr-fx");
      const bar = el("rect", { x: 380, y: y - 10, width: w, height: 34, rx: 7, fill: colr, class: "vr-bar" });
      txt(380 + w + 10, y + 13, val.toFixed(2), "vr-bv"); if (anim) bar.style.animationDelay = 200 + 250 * k + "ms"; else bar.style.animation = "none";
    });
    const res = fo(30, 300, 700, 44, M(`\\ell(Z, Z') = ${R.map((r) => r[3].toFixed(2)).join(" + ")} = ${tot.toFixed(2)}`, true), "vr-big");
    fo(30, 352, 700, 26, "Variance and covariance look inside each view; only invariance connects the two.", "vr-note");
    fo(30, 376, 700, 26, `Real training uses ${M("d = 8,192")}, so ${M("C(Z)")} has about 67 million entries; the arithmetic is the same.`, "vr-note");
    if (anim) { hide(res.parentNode); later(1000, () => show(res.parentNode)); }
    say(M(`\\ell = ${tot.toFixed(2)}`), opt.push || opt.collapse || opt.copy ? "with your changes applied" : "for this toy batch");
  };
  /* ---------- representation-space view ---------- */
  const SP = { PL: 70, PT: 64, W: 336 }, R0 = 2.2, kk = SP.W / (2 * R0);
  const sx = (v) => SP.PL + (v + R0) * kk, sy = (v) => SP.PT + SP.W - (v + R0) * kk;
  const lerpM = (A, B, t) => A.map((r, i) => r.map((v, j) => v + (B[i][j] - v) * t));
  const plot = (da, db, ttl) => {
    title(ttl);
    for (let g = -2; g <= 2; g++) { el("path", { d: `M${sx(g)} ${SP.PT}V${SP.PT + SP.W}M${SP.PL} ${sy(g)}H${SP.PL + SP.W}`, class: g ? "vr-sg" : "vr-sa" });
      txt(sx(g), SP.PT + SP.W + 16, String(g).replace("-", "−"), "vr-ax", { "text-anchor": "middle" }); txt(SP.PL - 8, sy(g) + 4, String(g).replace("-", "−"), "vr-ax", { "text-anchor": "end" }); }
    el("rect", { x: SP.PL, y: SP.PT, width: SP.W, height: SP.W, class: "vr-frame" });
    txt(SP.PL + SP.W / 2, SP.PT + SP.W + 36, `dim ${da + 1}`, "vr-mt2", { "text-anchor": "middle" });
    txt(SP.PL - 34, SP.PT + SP.W / 2, `dim ${db + 1}`, "vr-mt2", { "text-anchor": "middle", transform: `rotate(-90 ${SP.PL - 34} ${SP.PT + SP.W / 2})` });
  };
  const marks = (both) => {
    const links = J.map((i) => el("path", { class: "vr-link", stroke: PC[i], d: "" }));
    const v2pre = null; const v1 = J.map((i) => el("rect", { width: 12, height: 12, rx: 3, fill: PC[i], class: "vr-m1" }));
    const v2 = both ? J.map((i) => el("rect", { width: 19, height: 19, rx: 4.5, stroke: PC[i], class: "vr-m2" })) : [];
    if (!both) links.forEach((l) => l.remove());
    return (Z, P, da, db) => J.forEach((i) => {
      const x1 = sx(Z[i][da]), y1 = sy(Z[i][db]); v1[i].setAttribute("x", x1 - 6); v1[i].setAttribute("y", y1 - 6);
      if (both) { const x2 = sx(P[i][da]), y2 = sy(P[i][db]); v2[i].setAttribute("x", x2 - 9.5); v2[i].setAttribute("y", y2 - 9.5); links[i].setAttribute("d", `M${x1} ${y1}L${x2} ${y2}`); }
    });
  };
  const legend = (both, extra = "") => fo(440, 452, 300, 56, `<span class="vr-lg"><i class="is-f"></i>view 1, ${M("z_i")}</span>` + (both ? `<span class="vr-lg"><i class="is-h"></i>view 2, ${M("z'_i")}</span><span class="vr-lg"><i class="is-l"></i>same image</span>` : "") + extra, "vr-legend");
  const panel = () => ({ live: fo(440, 60, 300, 128, "", "vr-live"), desc: fo(440, 194, 300, 160, "", "vr-desc"), btns: fo(440, 362, 300, 84, "", "vr-btns") });
  const buttons = (box, list) => { box.innerHTML = list.map(([id, label]) => `<button type="button" data-k="${id}">${label}</button>`).join(""); return (fn) => box.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => fn(b.dataset.k))); };
  const tween = (ms, f, done) => { cancelAnimationFrame(raf); if (motion.matches) { f(1); if (done) done(); return; } const T0 = performance.now();
    const fr = (t) => { const q = Math.min(1, (t - T0) / ms), e = q < .5 ? 2 * q * q : 1 - (-2 * q + 2) ** 2 / 2; f(e); if (q < 1) raf = requestAnimationFrame(fr); else if (done) done(); }; raf = requestAnimationFrame(fr); };
  const ellipse = (C2, cxv, cyv) => { // 1.5-sigma contour of a 2x2 covariance, in plot units
    const [a, b, d2] = C2, tr = (a + d2) / 2, df = Math.sqrt(((a - d2) / 2) ** 2 + b * b), l1 = Math.max(1e-6, tr + df), l2 = Math.max(1e-6, tr - df), th = 0.5 * Math.atan2(2 * b, a - d2);
    return { rx: 1.5 * Math.sqrt(l1) * kk, ry: 1.5 * Math.sqrt(l2) * kk, deg: -th * 180 / Math.PI, x: sx(cxv), y: sy(cyv) };
  };
  const s1 = () => {
    const base = data(); let st = base;
    plot(0, 1, "Invariance in representation space: dims 1 and 2"); const put = marks(true); legend(true); const pn = panel();
    const live = (Z, P) => { pn.live.innerHTML = `<p>${M(`s(Z, Z') = ${t3(sterm(Z, P))}`)}</p><p class="is-sub">${M(`v(Z) = ${t3(vterm(Z))}`)}</p>`; };
    const draw = (Z, P) => { put(Z, P, 0, 1); live(Z, P); st = { Z, P }; };
    const mid = { Z: base.Z.map((r, i) => r.map((v, j) => (v + base.P[i][j]) / 2)), P: base.Z.map((r, i) => r.map((v, j) => (v + base.P[i][j]) / 2)) };
    const allm = J.map((j) => mean([...col(base.Z, j), ...col(base.P, j)])), pt = { Z: J.map(() => allm.slice()), P: J.map(() => allm.slice()) };
    const go2 = (target, txtA, txtB) => { const A = st; tween(1500, (e) => draw(lerpM(A.Z, target.Z, e), lerpM(A.P, target.P, e))); pn.desc.innerHTML = `<p>${txtA}</p>` + (txtB ? `<p class="is-warn">${txtB}</p>` : ""); };
    buttons(pn.btns, [["pull", "Pull each pair together"], ["alone", "Invariance alone"], ["reset", "Reset"]])((k) => {
      if (k === "pull") go2(mid, `Minimizing ${M("s")} moves the two views of each image onto the same point, while different images stay apart.`);
      else if (k === "alone") go2(pt, `Taken alone, ${M("s")} is also minimized by sending every image to one point.`, `That is collapse: ${M("s = 0")}, but every dimension loses its spread, so ${M("v(Z)")} rises to 1. The variance term forbids it.`);
      else { tween(700, (e) => draw(lerpM(st.Z, base.Z, e), lerpM(st.P, base.P, e))); pn.desc.innerHTML = `<p>Each colour is one image; the line joins its two augmented views. Invariance shortens every line.</p>`; }
    });
    draw(base.Z, base.P); pn.desc.innerHTML = `<p>Each colour is one image; the line joins its two augmented views. Invariance shortens every line.</p>`;
    say(M(`s(Z, Z') = ${t3(sterm(base.Z, base.P))}`), "press a button to see the term at work");
    later(900, () => pn.btns.querySelector('[data-k="pull"]').click());
  };
  const s2 = () => {
    const base = data(); let Z = base.Z;
    plot(0, 3, "Variance in representation space: dims 1 and 4"); const put = marks(false); legend(false, `<span class="vr-lg"><i class="is-s"></i>spread, ${M("\\pm S")}</span><span class="vr-lg"><i class="is-t"></i>target, ${M("\\pm \\gamma")}</span>`); const pn = panel();
    const brk = (axis) => { const g = el("g", {}); return { g, tgt: el("path", { class: "vr-bt" }, g), cur: el("path", { class: "vr-bc" }, g) }; };
    const bx = brk("x"), by = brk("y");
    const draw = (M2) => {
      Z = M2; put(M2, null, 0, 3);
      const m1 = mean(col(M2, 0)), m4 = mean(col(M2, 3)), S1 = S(col(M2, 0)), S4 = S(col(M2, 3)), yb = SP.PT + SP.W + 50, xb = SP.PL - 52;
      bx.tgt.setAttribute("d", `M${sx(m1 - 1)} ${yb}h${2 * kk}`); bx.cur.setAttribute("d", `M${sx(m1 - S1)} ${yb}H${sx(m1 + S1)}`); bx.cur.classList.toggle("is-low", S1 < 1);
      by.tgt.setAttribute("d", `M${xb} ${sy(m4 - 1)}v${-2 * kk}`); by.cur.setAttribute("d", `M${xb} ${sy(m4 - S4)}V${sy(m4 + S4)}`); by.cur.classList.toggle("is-low", S4 < 1);
      pn.live.innerHTML = `<p>${M(`S(z^{1}) = ${t3(S1)}, \\quad S(z^{4}) = ${t3(S4)}`)}</p><p>${M(`v(Z) = ${t3(vterm(M2))}`)}</p>`;
    };
    const scaled = (j, f) => { const m = mean(col(Z, j)); return Z.map((r) => r.map((v, k) => (k === j ? m + (v - m) * f : v))); };
    buttons(pn.btns, [["spread", "Spread dimension 4"], ["point", "Collapse to a point"], ["reset", "Reset"]])((k) => {
      const A = Z;
      if (k === "spread") { const B = scaled(3, 1.02 / Math.max(.05, S(col(Z, 3)))); tween(1500, (e) => draw(lerpM(A, B, e))); pn.desc.innerHTML = `<p>Stretching dim 4 until its standard deviation reaches ${M("\\gamma = 1")} removes its penalty; nothing is gained by spreading further.</p>`; }
      else if (k === "point") { const mu = J.map((j) => mean(col(Z, j))), B = Z.map(() => mu.slice()); tween(1500, (e) => draw(lerpM(A, B, e))); pn.desc.innerHTML = `<p class="is-warn">Every image at the same point: all four standard deviations drop to almost 0, and ${M("v(Z)")} approaches its maximum of 1.</p>`; }
      else { tween(700, (e) => draw(lerpM(A, base.Z, e))); pn.desc.innerHTML = desc0; }
    });
    const desc0 = `<p>The bars show each dimension’s spread, ${M("\\pm S")} around the mean; dashed bars mark ${M("\\pm\\gamma")}. Dim 4 is squeezed: its spread falls short, so it pays a penalty.</p>`;
    draw(base.Z); pn.desc.innerHTML = desc0; say(M(`v(Z) = ${t3(vterm(base.Z))}`), "only view 1 is shown; view 2 is treated the same way");
    later(900, () => pn.btns.querySelector('[data-k="spread"]').click());
  };
  const s3 = () => {
    const base = data(), mu = J.map((j) => mean(col(base.Z, j)));
    plot(0, 2, "Centering in representation space: dims 1 and 3"); const put = marks(false); legend(false); const pn = panel();
    const cross = el("path", { class: "vr-cross" });
    const draw = (t) => { const Zt = base.Z.map((r) => r.map((v, j) => v - t * mu[j])); put(Zt, null, 0, 2); const mx = sx(mu[0] * (1 - t)), my = sy(mu[2] * (1 - t));
      cross.setAttribute("d", `M${mx - 9} ${my}h18M${mx} ${my - 9}v18`);
      pn.live.innerHTML = `<p>${M(`\\bar{z} = ${tup(J.map((j) => mu[j] * (1 - t)))}`)}</p>`; };
    buttons(pn.btns, [["center", "Center the cloud"], ["reset", "Reset"]])((k) => { const a = k === "center" ? [0, 1] : [1, 0]; tween(1200, (e) => draw(a[0] + (a[1] - a[0]) * e)); });
    draw(0); pn.desc.innerHTML = `<p>The cross marks the batch mean. Centering slides the whole cloud so the mean sits at the origin; the shape, and so the covariance, is unchanged.</p>`;
    say(`Batch mean ${M("\\bar{z}")}`, "moved to the origin"); later(900, () => pn.btns.querySelector('[data-k="center"]').click());
  };
  const s4 = () => {
    const base = data(), Zc0 = centre(base.Z); let Zc = Zc0;
    plot(0, 2, "Covariance in representation space: dims 1 and 3"); const ell = el("ellipse", { class: "vr-ell" }); const put = marks(false); legend(false); const pn = panel();
    const draw = (M2) => { Zc = M2; put(M2, null, 0, 2); const C = cov(M2), E = ellipse([C[0][0], C[0][2], C[2][2]], 0, 0);
      ell.setAttribute("cx", E.x); ell.setAttribute("cy", E.y); ell.setAttribute("rx", E.rx); ell.setAttribute("ry", E.ry); ell.setAttribute("transform", `rotate(${E.deg} ${E.x} ${E.y})`);
      pn.live.innerHTML = `<p>${M(`C_{13} = ${t3(C[0][2])}`)}</p><p>${M(`c(Z) = ${t3(cterm(M2))}`)}</p>`; };
    const decor = () => { const C = cov(Zc), beta = C[0][2] / C[0][0], r = Zc.map((row) => row[2] - beta * row[0]), sd = Math.sqrt(C[2][2] / Math.max(1e-9, vr(r)));
      return Zc.map((row, i) => row.map((v, j) => (j === 2 ? r[i] * sd : v))); };
    buttons(pn.btns, [["decor", "Decorrelate dims 1 and 3"], ["copy", "Make dim 3 copy dim 1"], ["reset", "Reset"]])((k) => {
      const A = Zc, B = k === "decor" ? decor() : k === "copy" ? Zc.map((row) => row.map((v, j) => (j === 2 ? row[0] : v))) : Zc0;
      tween(1500, (e) => draw(lerpM(A, B, e)));
      pn.desc.innerHTML = k === "decor" ? `<p>With ${M("C_{13} = 0")} the cloud’s axes line up with the dimensions: knowing dim 1 no longer tells you dim 3, so each carries its own information.</p>`
        : k === "copy" ? `<p class="is-warn">A copied dimension squeezes the cloud onto a line: dim 3 adds nothing new, and ${M("C_{13}^{2}")} drives ${M("c(Z)")} up.</p>` : desc0;
    });
    const desc0 = `<p>The ellipse summarizes the centered cloud. Tilted means the two dimensions move together; the covariance term pushes it toward the axes.</p>`;
    draw(Zc0); pn.desc.innerHTML = desc0; say(M(`c(Z) = ${t3(cterm(Zc0))}`), "only view 1 is shown"); later(900, () => pn.btns.querySelector('[data-k="decor"]').click());
  };
  const s5 = () => {
    const base = data(); let st = { Z: base.Z, P: base.P };
    plot(0, 3, "All three terms at once: dims 1 and 4"); const ell = el("ellipse", { class: "vr-ell is-soft" }); const trails = J.map((i) => [el("path", { class: "vr-trail", stroke: PC[i] }), el("path", { class: "vr-trail is-2", stroke: PC[i] })]);
    const put = marks(true); legend(true); const pn = panel();
    const parts = (Z, P) => [25 * sterm(Z, P), 25 * (vterm(Z) + vterm(P)), cterm(Z) + cterm(P)];
    const live = (Z, P) => { const [a, b, c] = parts(Z, P);
      pn.live.innerHTML = `<p>${M(`\\lambda s = ${a.toFixed(2)}, \\quad \\mu [v + v'] = ${b.toFixed(2)}`)}</p><p>${M(`\\nu [c + c'] = ${c.toFixed(2)}, \\quad \\ell = ${(a + b + c).toFixed(2)}`)}</p>`; };
    const draw = (Z, P) => { st = { Z, P }; put(Z, P, 0, 3); live(Z, P); const C = cov(Z), mu = J.map((j) => mean(col(Z, j))), E = ellipse([C[0][0], C[0][3], C[3][3]], mu[0], mu[3]);
      ell.setAttribute("cx", E.x); ell.setAttribute("cy", E.y); ell.setAttribute("rx", E.rx); ell.setAttribute("ry", E.ry); ell.setAttribute("transform", `rotate(${E.deg} ${E.x} ${E.y})`); };
    const L = (x) => { const Z = [x.slice(0, 4), x.slice(4, 8), x.slice(8, 12), x.slice(12, 16)], P = [x.slice(16, 20), x.slice(20, 24), x.slice(24, 28), x.slice(28, 32)]; return parts(Z, P).reduce((a, b) => a + b, 0); };
    const unpack = (x) => ({ Z: [0, 1, 2, 3].map((i) => x.slice(4 * i, 4 * i + 4)), P: [0, 1, 2, 3].map((i) => x.slice(16 + 4 * i, 20 + 4 * i)) });
    const path = () => { // gradient descent on all 32 embedding coordinates, central differences
      let x = [...base.Z.flat(), ...base.P.flat()]; const frames = [unpack(x)];
      for (let t = 0; t < 400; t++) { const g = x.map((_, k) => { const a = x.slice(), b = x.slice(); a[k] += 1e-5; b[k] -= 1e-5; return (L(a) - L(b)) / 2e-5; }); x = x.map((v, k) => v - 0.01 * g[k]); if (t % 4 === 3) frames.push(unpack(x)); }
      return frames; };
    let frames = null;
    const train = () => { frames = frames || path(); const n = frames.length - 1, tr = J.map(() => ["", ""]);
      pn.desc.innerHTML = `<p>Each embedding moves downhill on the full loss: the views of each image meet (<b class="is-inv">invariance</b>), dim 4 spreads until its standard deviation reaches 1 (<b class="is-var">variance</b>), and the tilt between dimensions shrinks (<b class="is-cov">covariance</b>).</p>`;
      tween(4200, (e) => { const k = Math.round(e * n), F = frames[k]; draw(F.Z, F.P);
        J.forEach((i) => { tr[i][0] = frames.slice(0, k + 1).map((f, q) => `${q ? "L" : "M"}${sx(f.Z[i][0]).toFixed(1)} ${sy(f.Z[i][3]).toFixed(1)}`).join(""); tr[i][1] = frames.slice(0, k + 1).map((f, q) => `${q ? "L" : "M"}${sx(f.P[i][0]).toFixed(1)} ${sy(f.P[i][3]).toFixed(1)}`).join("");
          trails[i][0].setAttribute("d", tr[i][0]); trails[i][1].setAttribute("d", tr[i][1]); }); },
        () => say(M(`\\ell = ${L([...st.Z.flat(), ...st.P.flat()]).toFixed(2)}`), "after 400 gradient steps; with only 4 images the dimensions can’t be fully decorrelated, so the covariance term stays a little above 0"));
    };
    buttons(pn.btns, [["train", "Train on the full loss"], ["reset", "Reset"]])((k) => { stop(); if (k === "train") train(); else { trails.forEach((t) => { t[0].setAttribute("d", ""); t[1].setAttribute("d", ""); }); const A = st; tween(700, (e) => draw(lerpM(A.Z, base.Z, e), lerpM(A.P, base.P, e))); pn.desc.innerHTML = `<p>The dashed ellipse summarizes view 1’s spread in these two dimensions.</p>`; } });
    draw(base.Z, base.P); pn.desc.innerHTML = `<p>The dashed ellipse summarizes view 1’s spread in these two dimensions.</p>`;
    say(M(`\\ell = ${parts(base.Z, base.P).reduce((a, b) => a + b, 0).toFixed(2)}`), "press Train to follow the gradient");
    later(900, () => train());
  };
  /* ---------- controls ---------- */
  const NUM = [null, n1, n2, n3, n4, n5], SPACE = [null, s1, s2, s3, s4, s5];
  const TRY = { 1: ["push", "Push view 2 away from view 1"], 2: ["collapse", "Collapse dimension 2"], 3: ["copy", "Make dimension 3 copy dimension 1"], 4: ["copy", "Make dimension 3 copy dimension 1"], 5: [null, "Reset the example"] };
  const syncTry = () => {
    const [k, label] = TRY[cur]; tryB.hidden = view === "space";
    if (k) { tryB.textContent = (opt[k] ? "Undo: " : "Try: ") + label.charAt(0).toLowerCase() + label.slice(1); tryB.setAttribute("aria-pressed", String(opt[k])); tryB.disabled = false; }
    else { tryB.textContent = label; tryB.removeAttribute("aria-pressed"); tryB.disabled = !(opt.push || opt.collapse || opt.copy); }
  };
  const draw = (s, anim) => { stop(); layer.replaceChildren(); (view === "num" ? NUM : SPACE)[s](anim && !motion.matches); syncTry(); };
  const step = (s) => {
    cur = s; d.dataset.s = s;
    d.querySelectorAll(".gmd-steps button").forEach((b) => { b.setAttribute("aria-current", +b.dataset.s === s ? "step" : "false"); b.classList.toggle("done", +b.dataset.s < s); });
    d.style.setProperty("--gmd-p", (s - 1) / 4);
    d.querySelector('[data-a="next"]').textContent = s === 5 ? "Done" : "Next →";
    draw(s, true);
  };
  const setView = (v) => { view = v; d.dataset.view = v; d.querySelectorAll(".vr-view button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === v))); draw(cur, true); };
  const go = (s) => step(Math.max(1, Math.min(5, s)));
  d.querySelectorAll(".vr-view button").forEach((b) => b.addEventListener("click", () => setView(b.dataset.v)));
  tryB.addEventListener("click", () => { const [k] = TRY[cur]; if (k) opt[k] = !opt[k]; else { opt.push = opt.collapse = opt.copy = false; } draw(cur, false); });
  d.querySelectorAll(".gmd-steps button").forEach((b) => b.addEventListener("click", () => go(+b.dataset.s)));
  d.querySelector('[data-a="prev"]').addEventListener("click", () => go(cur - 1));
  d.querySelector('[data-a="next"]').addEventListener("click", () => { if (cur === 5) d.close(); else go(cur + 1); });
  d.querySelector('[data-a="play"]').addEventListener("click", () => go(cur));
  const open = (b) => { d.showModal(); view = "num"; d.dataset.view = "num"; d.querySelectorAll(".vr-view button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.v === "num"))); go(+b.dataset.vrStep || 1); };
  d.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") go(cur + 1); if (e.key === "ArrowLeft") go(cur - 1); if (e.key !== "Escape") e.stopPropagation(); });
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("close", stop);
  return open;
}

/* MATHML:HELPER tiny TeX subset to MathML, rendered natively with the embedded Latin Modern Math subset */
function initializePj(d) {
  const NS = "http://www.w3.org/2000/svg", XH = "http://www.w3.org/1999/xhtml", svg = d.querySelector(".gmd-svg"), read = d.querySelector(".gmd-read");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const M = (t, disp) => texToMathML(t, disp);
  const defs = document.createElementNS(NS, "defs"); svg.appendChild(defs);
  const mk = (id, c) => `<marker id="${id}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8Z" fill="${c}"/></marker>`;
  defs.innerHTML = mk("pj-ah", "#64748b") + mk("pj-ahg", "#b45309") + mk("pj-ahk", "#1b7a5a")
    + '<filter id="pj-jit" color-interpolation-filters="sRGB"><feColorMatrix type="hueRotate" values="78"/><feColorMatrix type="saturate" values="0.5"/></filter>';
  const layer = document.createElementNS(NS, "g"); svg.appendChild(layer); let root = layer;
  const el = (tag, at, par) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); (par || root).appendChild(e); return e; };
  const txt = (x, y, t, cls, at, par) => { const e = el("text", Object.assign({ x, y, class: cls || "" }, at || {}), par); e.textContent = t; return e; };
  const fo = (x, y, w, h, html, cls, par) => { const f = el("foreignObject", { x, y, width: w, height: h }, par); const div = document.createElementNS(XH, "div"); div.className = "pj-fo " + (cls || ""); div.innerHTML = html; f.appendChild(div); return div; };
  const arrow = (x1, y1, x2, y2, cls = "pj-arr", par) => el("path", { d: `M${x1} ${y1}L${x2} ${y2}`, class: cls, "marker-end": "url(#pj-ah)" }, par);
  const title = (html) => fo(30, 12, 700, 30, html, "pj-ttl", layer);
  let cur = 1, timers = [], raf = 0, noHead = false, cpN = 0;
  const stop = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); };
  const later = (ms, f) => timers.push(setTimeout(f, motion.matches ? 0 : ms));
  const say = (a, b) => { read.innerHTML = `<span class="gmd-k">${a}</span><span class="gmd-m2 pj-rd">${b}</span>`; };
  const tween = (ms, f, done) => { cancelAnimationFrame(raf); if (motion.matches) { f(1); if (done) done(); return; } const T0 = performance.now();
    const fr = (t) => { const q = Math.min(1, (t - T0) / ms), e = q < .5 ? 2 * q * q : 1 - (-2 * q + 2) ** 2 / 2; f(e); if (q < 1) raf = requestAnimationFrame(fr); else if (done) done(); }; raf = requestAnimationFrame(fr); };
  /* an H&E tile in a rounded square; the second view is color-jittered and rotated */
  const patch = (x, y, w, jitter) => {
    const id = "pj-cp" + (++cpN), cp = el("clipPath", { id }); el("rect", { x, y, width: w, height: w, rx: w / 8 }, cp);
    const g = el("g", { "clip-path": `url(#${id})` });
    const im = el("image", { href: "dino-wsi-patch.jpg", x, y, width: w, height: w, preserveAspectRatio: "xMidYMid slice" }, g);
    if (jitter) { im.setAttribute("filter", "url(#pj-jit)"); im.setAttribute("transform", `rotate(90 ${x + w / 2} ${y + w / 2})`); }
    el("rect", { x, y, width: w, height: w, rx: w / 8, class: "pj-frame" }); return g; };
  /* ---------- 1: where it sits ---------- */
  const s1 = (anim) => {
    title("Where the projection head sits");
    const Y = 226, LY = Y + 130;
    patch(22, Y - 44, 88, false); txt(66, Y + 64, "augmented view", "pj-ax", { "text-anchor": "middle" });
    arrow(114, Y, 136, Y);
    const fB = el("rect", { x: 140, y: Y - 56, width: 120, height: 112, rx: 12, class: "pj-box is-f" });
    fo(140, Y - 56, 120, 112, `<span class="pj-bl">Encoder</span>${M("f")}<span class="pj-sl">ResNet-50</span>`, "pj-m pj-in is-col");
    arrow(264, Y, 286, Y);
    const vec = (x, n, cols) => { const H = n * 15 - 2.5, y0 = Y - H / 2; for (let k = 0; k < n; k++) el("rect", { x, y: y0 + k * 15, width: 24, height: 12.5, rx: 2.5, fill: cols[k % cols.length] }); return [y0, y0 + H]; };
    const [ht, hb] = vec(290, 11, ["#cfe6db", "#8fc4ab", "#e6f2ec", "#5aa585", "#b7dcc9", "#e6f2ec"]);
    fo(278, ht - 34, 48, 30, M("h"), "is-c pj-m"); txt(302, hb + 20, "2,048-d", "pj-ax", { "text-anchor": "middle" });
    arrow(318, Y, 340, Y);
    const gB = el("rect", { x: 344, y: Y - 68, width: 156, height: 136, rx: 12, class: "pj-box is-g" }); txt(422, Y - 46, "Projection head", "pj-bt", { "text-anchor": "middle" });
    const colsX = [378, 422, 466], nodes = [6, 6, 3], ny = (c, k) => Y - 36 + (nodes[c] === 3 ? 18 : 0) + k * 12;
    const net = el("g", {});
    for (let c = 0; c < 2; c++) for (let a = 0; a < nodes[c]; a++) for (let b = 0; b < nodes[c + 1]; b++) el("path", { d: `M${colsX[c] + 4} ${ny(c, a) + 4}L${colsX[c + 1] - 4} ${ny(c + 1, b) + 4}`, class: "pj-wire" }, net);
    colsX.forEach((x, c) => { for (let k = 0; k < nodes[c]; k++) el("rect", { x: x - 4, y: ny(c, k), width: 8, height: 8, rx: 2, class: c === 1 ? "pj-node is-r" : "pj-node" }, net); });
    fo(398, Y + 32, 48, 30, M("g"), "is-c pj-m");
    arrow(504, Y, 526, Y);
    const [zt, zb] = vec(530, 5, ["#d9cff0", "#a48fd6", "#ece6f7", "#8c72c8", "#c4b5e6"]);
    fo(518, zt - 34, 48, 30, M("z"), "is-c pj-m"); txt(542, zb + 20, "128-d", "pj-ax", { "text-anchor": "middle" });
    arrow(558, Y, 580, Y);
    const loss = el("rect", { x: 584, y: Y - 22, width: 154, height: 44, rx: 22, class: "pj-loss" }); txt(661, Y + 5, "Contrastive loss", "pj-lt", { "text-anchor": "middle" });
    const grad = el("path", { d: `M661 ${Y + 26}V${LY}H200V${Y + 59}`, class: "pj-grad", "marker-end": "url(#pj-ahg)" });
    const br = el("path", { d: `M422 ${LY}V${Y + 71}`, class: "pj-grad", "marker-end": "url(#pj-ahg)" });
    fo(190, LY + 6, 480, 26, `Gradients flow back through ${M("g")} and into ${M("f")}`, "is-c pj-gl");
    el("path", { d: `M140 ${LY + 62}H318`, class: "pj-tag is-keep" }); txt(229, LY + 84, "kept after pretraining", "pj-tt is-keep", { "text-anchor": "middle" });
    el("path", { d: `M344 ${LY + 62}H558`, class: "pj-tag is-drop" }); txt(451, LY + 84, "used only by the loss, then dropped", "pj-tt is-drop", { "text-anchor": "middle" });
    const pulse = el("rect", { width: 14, height: 14, rx: 4, class: "pj-pulse", x: 100, y: Y - 7 });
    const bp = el("rect", { width: 12, height: 12, rx: 3, class: "pj-bpulse" }), bq = el("rect", { width: 12, height: 12, rx: 3, class: "pj-bpulse" });
    const L = grad.getTotalLength(), Lb = br.getTotalLength(), qb = (LY - (Y + 26) + (661 - 422)) / L;
    const fwd = (q) => { pulse.setAttribute("x", 100 + q * 478); pulse.style.opacity = q < .99 ? 1 : 0; };
    const back = (q) => {
      const p = grad.getPointAtLength(q * L); bp.setAttribute("x", p.x - 6); bp.setAttribute("y", p.y - 6); bp.style.opacity = q < .99 ? 1 : 0;
      const b = Math.max(0, Math.min(1, (q - qb) / .2)), pb = br.getPointAtLength(b * Lb);
      bq.setAttribute("x", pb.x - 6); bq.setAttribute("y", pb.y - 6); bq.style.opacity = b > 0 && b < .99 ? 1 : 0;
      gB.classList.toggle("is-hot", b >= .99); fB.classList.toggle("is-hot", q >= .99);
    };
    const fin = () => say("Two roles", `the loss sees ${M("z")}; downstream tasks see ${M("h")}`);
    if (!anim) { fwd(1); back(1); fin(); return; }
    fwd(0); bp.style.opacity = bq.style.opacity = 0;
    say("Forward pass", `a view becomes ${M("h")}, then ${M("z")}`);
    later(350, () => tween(1500, fwd, () => { loss.classList.add("is-fire"); say("Backward pass", `the gradient flows through ${M("g")} into ${M("f")}`);
      later(450, () => tween(2200, back, () => later(500, fin))); }));
  };
  /* ---------- 2: what z must ignore ---------- */
  const s2 = (anim) => {
    title(`What the loss asks of ${M("z")}`);
    patch(40, 84, 112, false); patch(40, 252, 112, true);
    txt(96, 214, "view 1", "pj-ax", { "text-anchor": "middle" }); txt(96, 382, "view 2: color jitter, rotated", "pj-ax", { "text-anchor": "middle" });
    el("path", { d: "M156 140C190 140 190 210 214 214", class: "pj-arr", "marker-end": "url(#pj-ah)" }); el("path", { d: "M156 308C190 308 190 236 214 232", class: "pj-arr", "marker-end": "url(#pj-ah)" });
    el("rect", { x: 218, y: 192, width: 112, height: 64, rx: 12, class: "pj-box is-g" }); fo(218, 192, 112, 64, `${M("f")}<span>then</span>${M("g")}`, "pj-m pj-in");
    arrow(334, 224, 372, 224);
    const CX = 556, CY = 224, R = 150;
    el("circle", { cx: CX, cy: CY, r: R, class: "pj-sphere" }); fo(380, 44, 352, 26, `${M("z")} space: the unit sphere, since ${M("z")} is normalized`, "is-c pj-note");
    const pos = (a) => [CX + R * Math.cos(a * Math.PI / 180), CY - R * Math.sin(a * Math.PI / 180)];
    const others = [20, 70, 115, 300, 340].map((a) => ({ a, m: el("rect", { width: 12, height: 12, rx: 3, class: "pj-neg" }) }));
    const lk = el("path", { class: "pj-link" });
    const v1 = el("rect", { width: 15, height: 15, rx: 3.5, class: "pj-v1" }), v2 = el("rect", { width: 15, height: 15, rx: 3.5, class: "pj-v2" });
    const place = (q) => {
      const a1 = 196 + q * 26, a2 = 258 - q * 26;
      const [x1, y1] = pos(a1), [x2, y2] = pos(a2); v1.setAttribute("x", x1 - 7.5); v1.setAttribute("y", y1 - 7.5); v2.setAttribute("x", x2 - 7.5); v2.setAttribute("y", y2 - 7.5);
      lk.setAttribute("d", `M${x1} ${y1}A${R} ${R} 0 0 1 ${x2} ${y2}`);
      others.forEach((o) => { const a = o.a + (o.a > 180 ? 1 : -1) * q * 10, [x, y] = pos(a); o.m.setAttribute("x", x - 6); o.m.setAttribute("y", y - 6); });
    };
    fo(380, 384, 352, 28, `<span class="pj-lg"><i class="is-1"></i>view 1</span><span class="pj-lg"><i class="is-2"></i>view 2</span><span class="pj-lg"><i class="is-n"></i>other tiles in the batch</span>`, "pj-legend is-mid");
    fo(30, 432, 700, 50, `Color and orientation differ between the two views, so any trace of them in ${M("z")} lowers the views’ similarity. The loss pushes ${M("z")} to ignore both.`, "is-c pj-note pj-wide");
    const fin = () => say("Views pulled together", `${M("z")} becomes invariant to color and rotation`);
    if (!anim) { place(1); fin(); return; }
    place(0); say("Two views, one tile", `the loss pulls their ${M("z")} together`);
    later(500, () => tween(2000, place, fin));
  };
  /* ---------- 3: h keeps, z drops ---------- */
  const s3 = (anim) => {
    title(`${M("h")} keeps what ${M("z")} throws away`);
    const TIS = [["tumor", "#c0398a"], ["stroma", "#b58500"], ["immune", "#2b62a8"]];
    const P = (x0) => ({ x0, y0: 64, w: 280, h: 284, X: (v) => x0 + 140 + v * 110, Y: (v) => 206 - v * 110 });
    const A = P(35), B = P(445);
    const frame = (p, name, eqn) => { const g = el("g", {}); el("rect", { x: p.x0, y: p.y0, width: p.w, height: p.h, rx: 14, class: "pj-pl" }, g);
      el("path", { d: `M${p.x0 + 18} ${p.Y(0)}H${p.x0 + p.w - 18}M${p.X(-1.15)} ${p.y0 + 16}V${p.y0 + p.h - 34}`, class: "pj-axl" }, g);
      txt(p.X(-1.15) + 8, p.y0 + 30, "stain color", "pj-ax", {}, g);
      fo(p.x0, p.y0 + p.h + 6, p.w, 30, `${M(eqn)}<span>${name}</span>`, "is-c pj-m pj-row", g); return g; };
    frame(A, "the representation you keep", "h"); const gz = frame(B, "what the loss sees", "z = g(h)");
    const gbox = el("g", {}); el("rect", { x: 330, y: 172, width: 100, height: 68, rx: 12, class: "pj-box is-g" }, gbox); fo(330, 172, 100, 68, `${M("g")}<span class="pj-sm">squeezes stain</span>`, "pj-m pj-in is-col", gbox);
    el("path", { d: "M317 206H327", class: "pj-arr" }, gbox); el("path", { d: "M433 206H441", class: "pj-arr", "marker-end": "url(#pj-ah)" }, gbox);
    const pts = [], TX = (t) => -0.9 + 0.9 * t;
    TIS.forEach(([n, c], t) => [1, -1].forEach((sg) => {
      const cls = sg > 0 ? "pj-pt" : "pj-pt is-light";
      pts.push({ x: TX(t), sg, a: el("rect", { width: 14, height: 14, rx: 3.5, fill: c, class: cls }), b: el("rect", { width: 14, height: 14, rx: 3.5, fill: c, class: cls }) }); }));
    TIS.forEach(([n], t) => { txt(A.X(TX(t)), A.y0 + A.h - 14, n, "pj-ax", { "text-anchor": "middle" }); txt(B.X(TX(t)), B.y0 + B.h - 14, n, "pj-ax", { "text-anchor": "middle" }, gz); });
    const brA = el("path", { class: "pj-br" }), brB = el("path", { class: "pj-br is-z" });
    const brk = (p, s) => { const x = p.x0 + p.w - 18, y1 = p.Y(s) - 7, y2 = p.Y(-s) + 7; return `M${x - 6} ${y1}H${x}V${y2}H${x - 6}`; };
    const draw = (sh, sz) => {
      pts.forEach((p) => { p.a.setAttribute("x", A.X(p.x) - 7); p.a.setAttribute("y", A.Y(p.sg * sh) - 7); p.b.setAttribute("x", B.X(p.x) - 7); p.b.setAttribute("y", B.Y(p.sg * sz) - 7); });
      brA.setAttribute("d", brk(A, sh)); brB.setAttribute("d", brk(B, sz));
    };
    const btn = fo(240, 404, 280, 46, `<button type="button">${noHead ? "Put the head back" : "Remove the projection head"}</button>`, "is-c pj-btn");
    const cap = fo(30, 456, 700, 44, "", "is-c pj-note pj-wide");
    const setCap = () => {
      cap.innerHTML = noHead ? `No head: the loss acts on ${M("h")} itself, so stain and color are squeezed out of the representation you keep.` : `With the head, ${M("g")} does the squeezing: ${M("z")} loses stain, ${M("h")} keeps it.`;
      [gz, gbox, brB].forEach((e) => e.classList.toggle("is-off", noHead)); pts.forEach((p) => p.b.classList.toggle("is-off", noHead));
      say(noHead ? `No head: ${M("h")} gets squeezed` : `${M("g")} squeezes the stain axis`, noHead ? `stain information is lost from ${M("h")}` : `${M("h")} keeps it for the tasks that need it`); };
    const shT = () => (noHead ? 0.05 : 0.55);
    draw(shT(), 0.05); setCap();
    btn.querySelector("button").addEventListener("click", (e) => { const from = shT(); noHead = !noHead; e.currentTarget.textContent = noHead ? "Put the head back" : "Remove the projection head"; setCap(); const to = shT(); tween(1300, (q) => draw(from + (to - from) * q, 0.05)); });
    if (anim && !noHead) { draw(0.55, 0.55); later(500, () => tween(1500, (q) => draw(0.55, 0.55 - 0.5 * q))); }
  };
  /* ---------- 4: evidence (SimCLR Table 3) ---------- */
  const s4 = (anim) => {
    title("Can an MLP tell which augmentation was applied?");
    fo(470, 14, 262, 28, `<span class="pj-lg"><i class="is-h"></i>from ${M("h")}</span><span class="pj-lg"><i class="is-z"></i>from ${M("g(h)")}</span><span class="pj-lg"><i class="is-c"></i>chance</span>`, "pj-legend is-r", layer);
    const ROWS = [["Color vs grayscale", 80, 99.3, 97.4], ["Rotation", 25, 67.6, 25.6], ["Original vs corrupted", 50, 99.5, 59.6], ["Original vs Sobel filtered", 50, 96.6, 56.3]];
    const X0 = 260, W = 440, xp = (v) => X0 + v / 100 * W;
    [0, 25, 50, 75, 100].forEach((v) => { el("path", { d: `M${xp(v)} 66V430`, class: "pj-vg" }); txt(xp(v), 448, `${v}%`, "pj-ax", { "text-anchor": "middle" }); });
    ROWS.forEach(([n, ch, h, z], k) => {
      const y = 76 + 90 * k;
      if (n === "Rotation") el("rect", { x: 24, y: y - 8, width: 712, height: 74, rx: 12, class: "pj-band" });
      txt(30, y + 30, n, "pj-rn");
      const bh = el("rect", { x: X0, y, width: xp(h) - X0, height: 22, rx: 5, class: "pj-bar is-h" }), bz = el("rect", { x: X0, y: y + 30, width: xp(z) - X0, height: 22, rx: 5, class: "pj-bar is-z" });
      txt(xp(h) + 8, y + 16, `${h}%`, "pj-bv"); txt(xp(z) + 8, y + 46, `${z}%`, "pj-bv");
      el("path", { d: `M${xp(ch)} ${y - 6}V${y + 58}`, class: "pj-chance" });
      if (anim) { bh.style.animationDelay = 150 + 260 * k + "ms"; bz.style.animationDelay = 280 + 260 * k + "ms"; } else { bh.style.animation = bz.style.animation = "none"; }
    });
    fo(30, 462, 700, 44, `From ${M("g(h)")}, rotation is lost entirely and corruption and Sobel filtering nearly so. Only color vs grayscale stays easy to read from both.`, "is-c pj-note pj-wide");
    say(`Rotation from ${M("g(h)")}: 25.6%`, `chance is 25%; from ${M("h")} it is 67.6%`);
  };
  /* ---------- 5: payoff ---------- */
  const s5 = (anim) => {
    title("The payoff, in SimCLR’s linear evaluation");
    const CARDS = [["+3%", "nonlinear head over a linear head"], [">10%", "nonlinear head over no head at all"], [">10%", `${M("h")} over ${M("z")} from the same trained network`]];
    CARDS.forEach(([big, cap], k) => { const x = 30 + 240 * k, g = el("g", { class: "pj-card" });
      el("rect", { x, y: 54, width: 220, height: 108, rx: 14, class: "pj-cardb" }, g); fo(x, 54, 220, 108, `<b class="pj-cnum">${big}</b><span class="pj-ctx">${cap}</span>`, "pj-in is-col pj-card", g);
      if (anim) { g.classList.add("pj-hide"); later(150 + 220 * k, () => g.classList.remove("pj-hide")); } });
    const Y = 304;
    patch(24, Y - 40, 80, false);
    arrow(108, Y, 132, Y);
    el("rect", { x: 136, y: Y - 36, width: 104, height: 72, rx: 12, class: "pj-box is-f" }); fo(136, Y - 36, 104, 72, `<span class="pj-bl">Encoder</span>${M("f")}`, "pj-m pj-in is-col");
    arrow(244, Y, 266, Y);
    el("rect", { x: 270, y: Y - 30, width: 60, height: 60, rx: 12, class: "pj-keep" }); fo(270, Y - 30, 60, 60, M("h"), "pj-m pj-in");
    el("path", { d: `M334 ${Y}H466`, class: "pj-arr is-keep", "marker-end": "url(#pj-ahk)" });
    el("rect", { x: 470, y: Y - 22, width: 266, height: 44, rx: 22, class: "pj-down" }); txt(603, Y + 5, "Downstream: linear probe, MIL", "pj-dt", { "text-anchor": "middle" });
    const drop = el("g", { class: "pj-dropg" });
    el("path", { d: `M300 ${Y - 30}V${Y - 96}H370`, class: "pj-arr", "marker-end": "url(#pj-ah)" }, drop);
    el("rect", { x: 374, y: Y - 120, width: 112, height: 48, rx: 12, class: "pj-box is-g" }, drop); fo(374, Y - 120, 112, 48, M("g \\to z"), "pj-m pj-in", drop);
    const strike = el("path", { d: `M366 ${Y - 128}L494 ${Y - 64}`, class: "pj-strike" });
    txt(504, Y - 91, "dropped after pretraining", "pj-tt is-drop");
    const dot = el("rect", { width: 12, height: 12, rx: 3, class: "pj-kpulse", x: 334, y: Y - 6 });
    fo(30, 372, 700, 26, `With a head, the size of ${M("z")} barely matters: SimCLR saw similar results across output dimensions.`, "is-c pj-note");
    fo(30, 408, 700, 50, `For H&amp;E tiles, color jitter stands in for stain variation: the head can absorb stain invariance for the loss while ${M("h")} keeps stain information for the tasks that need it.`, "is-c pj-note pj-wide is-path");
    const SL = strike.getTotalLength(); strike.style.strokeDasharray = SL;
    const cut = () => { drop.classList.add("is-dropped"); strike.style.strokeDashoffset = 0; };
    const fin = () => say(`Keep ${M("h")}, drop ${M("g")}`, "+3% over a linear head, more than 10% over none");
    if (!anim) { cut(); dot.style.opacity = 0; fin(); return; }
    strike.style.strokeDashoffset = SL; dot.style.opacity = 0;
    say("Three gains", "all measured by linear evaluation on ImageNet");
    later(1100, () => { cut(); say("After pretraining", `${M("g")} is dropped and ${M("h")} goes downstream`); });
    later(1900, () => { dot.style.opacity = 1; tween(900, (e) => dot.setAttribute("x", 334 + e * 122), () => { dot.style.opacity = 0; later(300, fin); }); });
  };
  /* ---------- controls ---------- */
  const SC = [null, s1, s2, s3, s4, s5];
  /* centre each scene's content in the stage area under its title (pulses and clip paths do not count) */
  const centre = () => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const c of root.children) {
      if (typeof c.getBBox !== "function" || c.matches(".pj-pulse, .pj-bpulse, .pj-kpulse")) continue;
      const b = c.getBBox(); if (!b.width && !b.height) continue;
      x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
    }
    if (x0 > x1) return;
    const T = 50, B = 514, L = 14, R = 746;
    const dy = Math.max(T - y0, Math.min(B - y1, (T + B) / 2 - (y0 + y1) / 2)), dx = Math.max(L - x0, Math.min(R - x1, (L + R) / 2 - (x0 + x1) / 2));
    root.setAttribute("transform", `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
  };
  const draw = (s, anim) => { stop(); layer.replaceChildren(); root = el("g", { class: "pj-root" }, layer); SC[s](anim && !motion.matches); centre(); };
  const step = (s) => {
    cur = s; d.dataset.s = s;
    d.querySelectorAll(".gmd-steps button").forEach((b) => { b.setAttribute("aria-current", +b.dataset.s === s ? "step" : "false"); b.classList.toggle("done", +b.dataset.s < s); });
    d.style.setProperty("--gmd-p", (s - 1) / 4);
    d.querySelector('[data-a="next"]').textContent = s === 5 ? "Done" : "Next →";
    draw(s, true);
  };
  const go = (s) => step(Math.max(1, Math.min(5, s)));
  d.querySelectorAll(".gmd-steps button").forEach((b) => b.addEventListener("click", () => go(+b.dataset.s)));
  d.querySelector('[data-a="prev"]').addEventListener("click", () => go(cur - 1));
  d.querySelector('[data-a="next"]').addEventListener("click", () => { if (cur === 5) d.close(); else go(cur + 1); });
  d.querySelector('[data-a="play"]').addEventListener("click", () => go(cur));
  const open = () => { noHead = false; d.showModal(); go(1); };
  d.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") go(cur + 1); if (e.key === "ArrowLeft") go(cur - 1); if (e.key !== "Escape") e.stopPropagation(); });
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("close", stop);
  return open;
}

/* RRC:WHY open the random-resized-crop panel */
function initializeRrcWhy(d) {
  const replay = () => d.querySelectorAll(".rrc-box, .rrc-link, .rrc-fly, .rrc-out").forEach((el) => { el.style.animation = "none"; void el.getBoundingClientRect(); el.style.animation = ""; });
  const open = () => { d.showModal(); replay(); };
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("keydown", (e) => { if (e.key !== "Escape") e.stopPropagation(); });
  return open;
}

/* REG:WHY open the register-token panel at step 1; the step buttons and the arrow keys move between its four steps */
function initializeRgWhy(d) {
  const pages = [...d.querySelectorAll(".rgw-page")], tabs = [...d.querySelectorAll("[data-rgw-go]")];
  let cur = 0;
  const go = (k) => { cur = Math.max(0, Math.min(pages.length - 1, k)); pages.forEach((p, i) => { p.hidden = i !== cur; }); tabs.forEach((t, i) => { if (i === cur) t.setAttribute("aria-current", "step"); else t.removeAttribute("aria-current"); }); };
  const open = () => { go(0); d.showModal(); };
  tabs.forEach((t, i) => t.addEventListener("click", () => go(i)));
  d.querySelectorAll("[data-rgw-step]").forEach((b) => b.addEventListener("click", () => go(cur + Number(b.dataset.rgwStep))));
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("keydown", (e) => {
    if (e.key === "Escape") return;
    if (e.key === "ArrowRight" || e.key === "PageDown") { go(cur + 1); e.preventDefault(); }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { go(cur - 1); e.preventDefault(); }
    e.stopPropagation();
  });
  return open;
}

function initializeVmfSphere(dialog) {
  /* VMF:SPHERE draggable 3D vMF sphere */
  const canvas = dialog.querySelector("#vmf-sphere"), ctx = canvas.getContext("2d");
  const slider = dialog.querySelector("#vmf-kappa"), output = dialog.querySelector("#vmf-kappa-value");
  const button = dialog.querySelector("#vmf-rotate");
  const panel = canvas.closest(".vmf-expander");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const W0 = 520, H0 = 440, R = 168, CX = 260, CY = 214, YAW0 = -.35, PITCH0 = .32;
  let kappa = 5, target = 5, yaw = YAW0, pitch = PITCH0, spin = !motion.matches, frame = 0, last = 0, inView = false;
  let drag = null, vy = 0, vp = 0, hint = 1;
  const count = 360, golden = Math.PI * (3 - Math.sqrt(5));
  const mu = [.6, .48, .64], u = [.8, -.36, -.48], v = [0, .8, -.6];
  const rot = ([x, y, z]) => { const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x1 = cy * x + sy * z, z1 = -sy * x + cy * z; return [x1, cp * y - sp * z1, sp * y + cp * z1]; };
  const scr = (p) => [CX + R * p[0], CY - R * p[1]];
  /* quantile of w = cos(angle to mu) for vMF on S2 */
  const wq = (q, k) => k < 1e-5 ? 2 * q - 1 : 1 + Math.log(q + (1 - q) * Math.exp(-2 * k)) / k;
  const onSphere = (w, phi) => { const r = Math.sqrt(Math.max(0, 1 - w * w)); return mu.map((m, j) => w * m + r * (Math.cos(phi) * u[j] + Math.sin(phi) * v[j])); };
  const shade = (w) => { const t = (w + 1) / 2; return `hsl(${158 - 18 * t} ${45 + 20 * t}% ${74 - 46 * t}%)`; };
  function strokeCurve(pts, front, style) {
    ctx.beginPath(); let pen = false;
    for (let i = 0; i < pts.length; i++) { const p = rot(pts[i]), vis = front ? p[2] >= 0 : p[2] < 0; const [X, Y] = scr(p);
      if (vis) { pen ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); pen = true; } else pen = false; }
    Object.assign(ctx, style); ctx.stroke(); ctx.setLineDash([]); }
  const circles = [];
  for (let lat = -2; lat <= 2; lat++) { const y = Math.sin(lat * Math.PI / 6), r = Math.sqrt(1 - y * y); circles.push(Array.from({ length: 121 }, (_, i) => [r * Math.cos(i * Math.PI / 60), y, r * Math.sin(i * Math.PI / 60)])); }
  for (let lon = 0; lon < 6; lon++) { const a = lon * Math.PI / 6; circles.push(Array.from({ length: 121 }, (_, i) => { const t = i * Math.PI / 60; return [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)]; })); }
  function arrow(front) {
    const m = rot(mu); if ((m[2] >= 0) !== front) return;
    const [ex, ey] = scr(m.map((c) => c * 1.13)), h = Math.atan2(ey - CY, ex - CX);
    ctx.strokeStyle = "#76529d"; ctx.fillStyle = "#76529d"; ctx.lineWidth = 2.8; ctx.setLineDash(front ? [] : [5, 4]);
    ctx.beginPath(); ctx.moveTo(CX, CY); ctx.lineTo(ex - 6 * Math.cos(h), ey - 6 * Math.sin(h)); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex - 13 * Math.cos(h - .4), ey - 13 * Math.sin(h - .4)); ctx.lineTo(ex - 13 * Math.cos(h + .4), ey - 13 * Math.sin(h + .4)); ctx.closePath(); ctx.fill();
    ctx.font = "italic 23px Cambria, 'Cambria Math', serif"; ctx.fillText("μ", ex + 8 * Math.cos(h) + (Math.cos(h) < 0 ? -14 : 2), ey + 8 * Math.sin(h) + 7); }
  function draw() {
    const ratio = devicePixelRatio || 1, width = Math.max(1, canvas.clientWidth), height = width * H0 / W0;
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) { canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio); }
    ctx.setTransform(canvas.width / W0, 0, 0, canvas.height / H0, 0, 0); ctx.clearRect(0, 0, W0, H0);
    /* shadow and sphere body */
    ctx.beginPath(); ctx.ellipse(CX, CY + R + 10, R * .72, 11, 0, 0, Math.PI * 2); ctx.fillStyle = "rgba(30, 70, 55, .08)"; ctx.fill();
    const body = ctx.createRadialGradient(CX - R * .38, CY - R * .42, R * .1, CX, CY, R);
    body.addColorStop(0, "#ffffff"); body.addColorStop(.6, "#eef6f2"); body.addColorStop(1, "#d6e8e0");
    ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2); ctx.fillStyle = body; ctx.fill();
    /* samples */
    const pts = []; for (let i = 0; i < count; i++) { const w = wq((i + .5) / count, kappa); pts.push([rot(onSphere(w, i * golden)), w]); }
    pts.sort((a, b) => a[0][2] - b[0][2]);
    /* 90% cap boundary */
    const w90 = kappa < 1e-5 ? -.8 : Math.log(.1 * Math.exp(kappa) + .9 * Math.exp(-kappa)) / kappa;
    const cap = Array.from({ length: 145 }, (_, i) => onSphere(w90, i * Math.PI / 72));
    /* back half */
    circles.forEach((c) => strokeCurve(c, false, { strokeStyle: "#c3d6cd", lineWidth: 1, lineDash: [] }));
    ctx.setLineDash([4, 4]); strokeCurve(cap, false, { strokeStyle: "#b08a2f", lineWidth: 1.6 });
    pts.forEach(([p, w]) => { if (p[2] >= 0) return; const [X, Y] = scr(p); ctx.beginPath(); ctx.arc(X, Y, 2.2, 0, Math.PI * 2); ctx.fillStyle = shade(w); ctx.fill(); });
    arrow(false);
    /* glass: dims everything behind */
    ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2); ctx.fillStyle = "rgba(246, 251, 248, .62)"; ctx.fill();
    /* front half */
    circles.forEach((c) => strokeCurve(c, true, { strokeStyle: "#b5cdc2", lineWidth: 1.1, lineDash: [] }));
    pts.forEach(([p, w]) => { if (p[2] < 0) return; const [X, Y] = scr(p), r = 2.4 + 1.4 * p[2];
      ctx.beginPath(); ctx.arc(X, Y, r, 0, Math.PI * 2); ctx.fillStyle = shade(w); ctx.fill(); ctx.lineWidth = .8; ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.stroke(); });
    strokeCurve(cap, true, { strokeStyle: "#b07a12", lineWidth: 2.4, lineDash: [] });
    arrow(true);
    /* rim and highlight */
    ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2); ctx.strokeStyle = "#8fb3a3"; ctx.lineWidth = 1.6; ctx.stroke();
    const hl = ctx.createRadialGradient(CX - R * .45, CY - R * .5, 2, CX - R * .45, CY - R * .5, R * .5);
    hl.addColorStop(0, "rgba(255,255,255,.55)"); hl.addColorStop(1, "rgba(255,255,255,0)"); ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2); ctx.fillStyle = hl; ctx.fill();
    /* captions */
    const ang = Math.acos(Math.max(-1, Math.min(1, w90))) * 180 / Math.PI;
    ctx.font = "600 13px system-ui, sans-serif"; ctx.fillStyle = "#8a5a06"; ctx.textAlign = "start";
    ctx.fillRect(14, 16, 18, 3); ctx.fillText(`90% of samples within ${ang.toFixed(0)}° of μ`, 38, 21);
    ctx.fillStyle = "#62766b"; ctx.font = "14px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText("κ = " + target.toFixed(1) + (target === 0 ? " · uniform" : " · concentrated around μ"), CX, H0 - 8);
    if (hint > .01) { ctx.globalAlpha = hint; ctx.textAlign = "end"; ctx.fillStyle = "#4f7a68"; ctx.font = "600 13px system-ui, sans-serif"; ctx.fillText("⟲ drag to rotate", W0 - 14, 21); ctx.globalAlpha = 1; }
    ctx.textAlign = "start"; }
  function active() { return dialog.open && panel.open && inView && !document.hidden; }
  function tick(t) {
    frame = 0; if (!active()) { last = 0; return; }
    const dt = last ? Math.min(50, t - last) : 16; last = t;
    kappa = motion.matches ? target : kappa + (target - kappa) * (1 - Math.exp(-dt / 140)); if (Math.abs(target - kappa) < .002) kappa = target;
    if (!drag) { if (Math.abs(vy) > 1e-5 || Math.abs(vp) > 1e-5) { yaw += vy * dt; pitch = Math.max(-1.45, Math.min(1.45, pitch + vp * dt)); const f = Math.exp(-dt / 420); vy *= f; vp *= f; }
      else if (spin && !motion.matches) yaw += dt * .00013; }
    draw();
    const moving = drag || Math.abs(vy) > 1e-5 || Math.abs(vp) > 1e-5 || (spin && !motion.matches) || kappa !== target;
    if (moving) frame = requestAnimationFrame(tick); else last = 0; }
  function wake() { if (active() && !frame) frame = requestAnimationFrame(tick); }
  function buttonState() { button.textContent = spin ? "Pause auto-spin" : "Auto-spin"; button.setAttribute("aria-pressed", String(spin)); }
  canvas.style.touchAction = "none"; canvas.style.cursor = "grab";
  canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, t: performance.now() }; vy = vp = 0; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = "grabbing"; hint = 0; wake(); });
  canvas.addEventListener("pointermove", (e) => { if (!drag) return; const k = W0 / canvas.clientWidth, now = performance.now(), dx = (e.clientX - drag.x) * k, dy = (e.clientY - drag.y) * k, dt = Math.max(8, now - drag.t);
    yaw += dx * .011; pitch = Math.max(-1.45, Math.min(1.45, pitch + dy * .011)); vy = dx * .011 / dt; vp = dy * .011 / dt; drag = { x: e.clientX, y: e.clientY, t: now }; draw(); });
  const end = () => { if (!drag) return; if (performance.now() - drag.t > 90) vy = vp = 0; drag = null; canvas.style.cursor = "grab"; wake(); };
  canvas.addEventListener("pointerup", end); canvas.addEventListener("pointercancel", end);
  canvas.addEventListener("dblclick", () => { yaw = YAW0; pitch = PITCH0; vy = vp = 0; draw(); wake(); });
  canvas.addEventListener("keydown", (e) => { const s = .12; if (e.key === "ArrowLeft") yaw -= s; else if (e.key === "ArrowRight") yaw += s; else if (e.key === "ArrowUp") pitch = Math.max(-1.45, pitch - s); else if (e.key === "ArrowDown") pitch = Math.min(1.45, pitch + s); else return; e.preventDefault(); e.stopPropagation(); hint = 0; draw(); });
  slider.addEventListener("input", () => { target = Number(slider.value); output.value = target.toFixed(1); slider.setAttribute("aria-valuetext", "Kappa " + target.toFixed(1)); wake(); });
  button.addEventListener("click", () => { spin = !spin; buttonState(); wake(); });
  panel.addEventListener("toggle", wake);
  new MutationObserver(wake).observe(dialog, { attributes: true, attributeFilter: ["open"] });
  new IntersectionObserver((entries) => { inView = entries[0].isIntersecting; wake(); }).observe(canvas);
  new ResizeObserver(() => { draw(); wake(); }).observe(canvas);
  document.addEventListener("visibilitychange", wake);
  motion.addEventListener("change", () => { spin = !motion.matches; buttonState(); wake(); });
  buttonState(); draw();
}

/* MATHML:HELPER tiny TeX subset to MathML, rendered natively with the embedded Latin Modern Math subset */
const texToMathML = (() => {
  const GREEK = { alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ϵ", varepsilon: "ε", lambda: "λ", mu: "μ", nu: "ν", sigma: "σ", theta: "θ", ell: "ℓ", Sigma: "Σ" };
  const OPS = { times: "×", cdot: "⋅", neq: "≠", approx: "≈", le: "≤", ge: "≥", pm: "±", to: "→", sum: "∑", ldots: "…" };
  const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const parse = (src) => {
    let i = 0;
    const ws = () => { while (src[i] === " ") i++; };
    const raw = () => { ws(); if (src[i] !== "{") throw new Error("TeXML: expected {"); let depth = 0; const st = ++i;
      for (; i < src.length; i++) { if (src[i] === "{") depth++; else if (src[i] === "}") { if (!depth) break; depth--; } } const t = src.slice(st, i); i++; return t; };
    const group = () => { ws(); if (src[i] === "{") { i++; const r = seq("}"); i++; return `<mrow>${r}</mrow>`; } return atom(); };
    const atom = () => {
      ws(); const c = src[i];
      if (c === "{") return group();
      if (c === "\\") {
        const m = /^\\([a-zA-Z]+|.)/.exec(src.slice(i)); i += m[0].length; const n = m[1];
        if (n === "frac") { const a = group(), b = group(); return `<mfrac>${a}${b}</mfrac>`; }
        if (n === "dfrac") { const a = group(), b = group(); return `<mstyle displaystyle="true"><mfrac>${a}${b}</mfrac></mstyle>`; }
        if (n === "sqrt") return `<msqrt>${group()}</msqrt>`;
        if (n === "bar") return `<mover accent="true">${group()}<mo stretchy="false">¯</mo></mover>`;
        if (n === "text") return `<mtext>${esc(raw()).replace(/ /g, "&#160;")}</mtext>`;
        if (n === "mathrm" || n === "operatorname") return `<mi>${esc(raw())}</mi>`;
        if (["max", "min", "log", "exp", "cos"].includes(n)) return `<mi>${n}</mi>`;
        if (n in GREEK) return `<mi>${GREEK[n]}</mi>`;
        if (n in OPS) return `<mo>${OPS[n]}</mo>`;
        if (n === "top") return '<mi mathvariant="normal">⊤</mi>';
        if (n === "lVert" || n === "rVert" || n === "|") return '<mo stretchy="false" lspace="0" rspace="0">‖</mo>';
        if (n === "quad") return '<mspace width="1em"></mspace>';
        if (n === "qquad") return '<mspace width="2em"></mspace>';
        if (n === ",") return '<mspace width="0.1667em"></mspace>';
        if (n === ";") return '<mspace width="0.2778em"></mspace>';
        if (n === "{" || n === "}") return `<mo stretchy="false">${n}</mo>`;
        throw new Error("TeXML: unknown \\" + n);
      }
      if (/[0-9.]/.test(c)) { const m = /^[0-9,]*[0-9](\.[0-9]+)?|^\.[0-9]+/.exec(src.slice(i)); i += m[0].length; return `<mn>${m[0]}</mn>`; }
      if (/[A-Za-z]/.test(c)) { i++; return `<mi>${c}</mi>`; }
      i++;
      if (c === "-" || c === "−") return "<mo>−</mo>";
      if ("()[]|".includes(c)) return `<mo stretchy="false">${c}</mo>`;
      if (c === ",") return '<mo separator="true">,</mo>';
      if (c === ";") return '<mo separator="true">;</mo>';
      if (c === "'") return "<mi>′</mi>";
      return `<mo>${esc(c)}</mo>`;
    };
    const scripted = () => {
      let base = atom();
      while (src[i] === "'") { i++; base = `<mrow>${base}<mi>′</mi></mrow>`; }
      let sub = null, sup = null;
      for (;;) { if (src[i] === "_") { i++; sub = group(); } else if (src[i] === "^") { i++; sup = group(); } else break; }
      if (base === "<mo>∑</mo>" && (sub || sup)) return sub && sup ? `<munderover>${base}${sub}${sup}</munderover>` : sub ? `<munder>${base}${sub}</munder>` : `<mover>${base}${sup}</mover>`;
      return sub && sup ? `<msubsup>${base}${sub}${sup}</msubsup>` : sub ? `<msub>${base}${sub}</msub>` : sup ? `<msup>${base}${sup}</msup>` : base;
    };
    const seq = (end) => { let out = ""; for (;;) { ws(); if (i >= src.length || src[i] === end) return out; out += scripted(); } };
    return seq(undefined);
  };
  return (src, display) => `<math${display ? ' displaystyle="true"' : ""}>${parse(src)}</math>`;
})();
/* VR:DIALOG VICReg terms, computed, with a representation-space view */

/* VX: open a family's panel at step 1; the step buttons and the arrow keys move between its three steps */
function initializeVx(d) {
  const pages = [...d.querySelectorAll(".vx-page")], tabs = [...d.querySelectorAll("[data-vx-go]")];
  let cur = 0;
  const go = (k) => { cur = Math.max(0, Math.min(pages.length - 1, k)); pages.forEach((p, i) => { p.hidden = i !== cur; }); tabs.forEach((t, i) => { if (i === cur) t.setAttribute("aria-current", "step"); else t.removeAttribute("aria-current"); }); };
  d.vxGo = go;
  tabs.forEach((t, i) => t.addEventListener("click", () => go(i)));
  d.querySelectorAll("[data-vx-step]").forEach((b) => b.addEventListener("click", () => go(cur + Number(b.dataset.vxStep))));
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("keydown", (e) => {
    if (e.key === "Escape") return;
    if (e.target.closest && e.target.closest("input, select, textarea")) { e.stopPropagation(); return; }  // sliders keep their arrow keys
    if (e.key === "ArrowRight" || e.key === "PageDown") { go(cur + 1); e.preventDefault(); }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { go(cur - 1); e.preventDefault(); }
    e.stopPropagation();
  });
}

/* EMA: one panel per method with an EMA chip. Step 1 maps symbols to the picture; steps 2 and 3 share one momentum value. */
function initializeEma(d) {
  const Q = (k) => d.querySelector('[data-k="' + k + '"]');
  const pages = [...d.querySelectorAll(".vx-page")];
  const T = d.dataset.tname, O = d.dataset.oname, BASE = +d.dataset.base, KIND = d.dataset.sched;
  const SCHED = KIND === "const" ? BASE + " at every step" : BASE + " at the start of training, rising " + (KIND === "lin" ? "linearly " : "") + "to 1";
  // 1. the equation
  const CAP = {
    xinew: ["the new " + T + " weights", "what the " + T + " holds after this update"],
    arrow: ["replace, once per training step", "no gradient ever reaches the " + T + "; only this update moves it"],
    tau: ["momentum: keep this much of the old " + T, SCHED],
    xiold: ["the old " + T + " weights", "what the " + T + " held before this update"],
    omt: ["one minus the momentum: " + +(1 - BASE).toFixed(4) + (KIND === "const" ? "" : " at the start"), "how far the " + T + " moves toward the " + O + " in one step"],
    theta: ["the " + O + " weights", "just updated by the gradient step"],
  };
  const terms = [...d.querySelectorAll(".ema1-term")], els = [...d.querySelectorAll(".ema1-el")];
  const cap = Q("ema1-cap"), cap2 = Q("ema1-cap2");
  const show1 = (t) => {
    terms.forEach((e) => e.classList.toggle("is-on", e.dataset.term === t));
    els.forEach((e) => e.classList.toggle("is-on", e.dataset.on.split(" ").includes(t)));
    cap.textContent = CAP[t][0]; cap2.textContent = CAP[t][1];
  };
  let touched = false, ci = 0;
  const ORDER = ["theta", "omt", "xiold", "tau", "arrow", "xinew"];
  terms.forEach((e) => { const go = () => { touched = true; show1(e.dataset.term); };
    e.addEventListener("pointerenter", go); e.addEventListener("click", go); e.addEventListener("focus", go); });
  setInterval(() => { if (d.open && !pages[0].hidden && !touched) { show1(ORDER[ci % ORDER.length]); ci++; } }, 1500);
  d.addEventListener("close", () => { touched = false; ci = 0; });
  show1("theta");

  // shared momentum: slider position s in [0, 100] gives 1 - tau from 0.1 down to 0.001, on a log scale
  let s = 50;
  const S0 = +d.dataset.s0, omt = () => s === S0 ? 1 - BASE : Math.pow(10, -1 - 2 * s / 100), tauV = () => 1 - omt();
  const sliders = [...d.querySelectorAll(".ema-tau")], tvs = [...d.querySelectorAll(".ema-tauv")];

  // 2. one weight over training
  let seed = 7; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const N = 400, TH = [];
  for (let t = 0; t <= N; t++) TH.push(0.22 + 0.55 * (1 - Math.exp(-t / 140)) + 0.07 * Math.sin(t / 23) + 0.11 * (rnd() - 0.5) + 0.06 * (rnd() - 0.5));
  const p2 = Q("ema2-plot"), thP = Q("ema2-th"), xiP = Q("ema2-xi"), cur2 = Q("ema2-cur");
  const dth = Q("ema2-dth"), dxi = Q("ema2-dxi"), eq2 = Q("ema2-eq"), win2 = Q("ema2-win"), words2 = Q("ema2-words"), st2 = Q("ema2-step");
  const X2 = (t) => +p2.dataset.x0 + (+p2.dataset.x1 - +p2.dataset.x0) * t / N, Y2 = (v) => +p2.dataset.y1 - (+p2.dataset.y1 - +p2.dataset.y0) * v;
  let XI = [], upto = N, at = 260;
  const calc = () => { const a = tauV(); XI = [TH[0]]; for (let t = 1; t <= N; t++) XI.push(a * XI[t - 1] + (1 - a) * TH[t]); };
  const path = (arr, n) => arr.slice(0, n + 1).map((v, t) => (t ? "L" : "M") + X2(t).toFixed(1) + " " + Y2(v).toFixed(1)).join("");
  const f3 = (v) => v.toFixed(3);
  const draw2 = () => {
    thP.setAttribute("d", path(TH, upto)); xiP.setAttribute("d", path(XI, upto));
    const t = Math.min(at, upto), a = tauV();
    cur2.setAttribute("d", "M" + X2(t) + " " + (+p2.dataset.y0 - 8) + "V" + p2.dataset.y1);
    dth.setAttribute("cx", X2(t)); dth.setAttribute("cy", Y2(TH[t])); dxi.setAttribute("cx", X2(t)); dxi.setAttribute("cy", Y2(XI[t]));
    st2.textContent = "step " + t;
    const prev = t ? XI[t - 1] : XI[0];
    eq2.innerHTML = '<tspan class="t-xi">' + f3(XI[t]) + '</tspan> = <tspan class="t-tau">' + a.toFixed(3) + '</tspan> × <tspan class="t-xi">' + f3(prev) +
      '</tspan> + <tspan class="t-omt">' + (1 - a).toFixed(3) + '</tspan> × <tspan class="t-th">' + f3(TH[t]) + "</tspan>";
    words2.textContent = "new " + T + " = momentum × old + (1 − momentum) × " + O;
    win2.textContent = "the " + T + " averages about the last " + Math.round(1 / (1 - a)) + " steps";
  };
  Q("ema2-hit").addEventListener("pointermove", (e) => {
    const r = e.currentTarget.getBoundingClientRect(); at = Math.max(0, Math.min(N, Math.round(N * (e.clientX - r.left) / r.width))); upto = N; draw2();
  });

  // 3. the target as a weighted average of past online weights
  const p3 = Q("ema3-plot"), bars = [...d.querySelectorAll(".ema3-b")], tks = [...d.querySelectorAll(".ema3-tk")];
  const half = Q("ema3-half"), halft = Q("ema3-halft"), r3 = Q("ema3-read"), r3b = Q("ema3-read2");
  let span = 300, bin = 5;
  const draw3 = () => {
    const a = tauV(), x0 = +p3.dataset.x0, x1 = +p3.dataset.x1, y0 = +p3.dataset.y0, y1 = +p3.dataset.y1;
    span = 5 / (1 - a); bin = span / 60;
    const w = (i) => Math.pow(a, i * bin) * (1 - Math.pow(a, bin));
    const top = w(0);
    bars.forEach((b, i) => { const hh = (y1 - y0) * w(i) / top; b.setAttribute("y", y1 - hh); b.setAttribute("height", hh); });
    tks.forEach((t, j) => { t.textContent = Math.round(span * j / 5); });
    const kh = Math.log(2) / -Math.log(a), xh = x0 + (x1 - x0) * kh / span;
    half.setAttribute("d", "M" + xh + " " + (y0 - 6) + "V" + y1); halft.setAttribute("x", xh + 6); halft.setAttribute("y", y0 + 8);
    halft.textContent = "half the weight is newer than " + Math.round(kh) + " steps";
    r3.textContent = "the newest " + O + " weights make up " + ((1 - a) * 100).toFixed(1) + "% of the " + T;
    r3b.textContent = "each step back counts " + a.toFixed(3) + " times as much · point at a bar";
  };
  bars.forEach((b) => b.addEventListener("pointerenter", () => {
    const a = tauV(), i = +b.dataset.i, w = Math.pow(a, i * bin) * (1 - Math.pow(a, bin));
    bars.forEach((x) => x.classList.toggle("is-on", x === b));
    r3b.textContent = O + " weights from " + Math.round(i * bin) + " to " + Math.round((i + 1) * bin) + " steps ago: " + (w * 100).toFixed(1) + "% of the " + T;
  }));

  const setS = (v) => { s = v; sliders.forEach((x) => { x.value = v; }); tvs.forEach((x) => { x.textContent = tauV().toFixed(3); }); calc(); draw2(); draw3(); };
  sliders.forEach((x) => x.addEventListener("input", () => setS(+x.value)));

  // 4. the cosine schedule
  const p4 = Q("ema4-plot"), cur4 = Q("ema4-cur"), dot4 = Q("ema4-dot"), r4 = Q("ema4-read"), r4b = Q("ema4-read2"), r4c = Q("ema4-read3");
  const tauAt = (p) => KIND === "cos" ? 1 - (1 - BASE) * (Math.cos(Math.PI * p) + 1) / 2 : KIND === "lin" ? BASE + (1 - BASE) * p : BASE;
  const draw4 = (p) => {
    const x0 = +p4.dataset.x0, x1 = +p4.dataset.x1, y0 = +p4.dataset.y0, y1 = +p4.dataset.y1, lo = +p4.dataset.lo, hi = +p4.dataset.hi, t = tauAt(p);
    const x = x0 + (x1 - x0) * p, y = y1 - (y1 - y0) * (t - lo) / (hi - lo);
    cur4.setAttribute("d", "M" + x + " " + (y0 - 8) + "V" + y1); dot4.setAttribute("cx", x); dot4.setAttribute("cy", y);
    r4.textContent = "at " + Math.round(p * 100) + "% of training: momentum " + t.toFixed(4);
    const still = KIND !== "const" && p > 0.995;
    r4b.textContent = still ? "the " + T + " no longer moves: momentum has reached 1" : "each step the " + T + " moves " + ((1 - t) * 100).toFixed(2) + "% of the way to the " + O;
    r4c.textContent = still ? "" : "it averages about the last " + Math.round(1 / (1 - t)) + " steps";
  };
  Q("ema4-hit").addEventListener("pointermove", (e) => { const r = e.currentTarget.getBoundingClientRect(); draw4(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))); });

  // play buttons
  let anim = 0;
  const play = (which, btn) => {
    cancelAnimationFrame(anim); const t0 = performance.now(), dur = 4500;
    const tick = (now) => { const f = Math.min(1, (now - t0) / dur);
      if (which === "2") { upto = Math.round(N * f); at = upto; draw2(); } else draw4(f);
      if (f < 1 && d.open) anim = requestAnimationFrame(tick); else if (which === "2") { upto = N; draw2(); } };
    anim = requestAnimationFrame(tick);
  };
  d.querySelectorAll(".ema-play").forEach((b) => b.addEventListener("click", () => play(b.dataset.plot, b)));
  setS(+d.dataset.s0); draw4(0.1);
}

/* IJ: the I-JEPA panels (masking, encoders, predictor, loss). */
function initializeIjepa(d) {
  const INFO = { ijc: [["Input image: 224 × 224 × 3", "the whole H&E patch; nothing is masked yet"], ["Patchify into 16 × 16 patches", "14 × 14 = 196 patches, each 16 × 16 × 3 = 768 numbers"], ["Linear patch projection, 768 → 1024", "one learned matrix for every patch; a strided convolution in the code"], ["Add fixed 2-D sine–cosine positions", "not learned; added before any token is dropped"], ["Keep only the context tokens", "the block minus the targets: these are the only tokens the encoder sees"], ["24 Transformer blocks (ViT-L/16)", "self-attention among the context tokens only"], ["Final LayerNorm", "the ViT's own norm at the end"], ["Context representations", "one 1024-d vector per context patch; there is no [CLS] token"]], ijt: [["Full image: 224 × 224 × 3", "the target encoder's input is never masked"], ["Patch embedding, 768 → 1024", "the same layer as the context encoder, an EMA copy of it"], ["Add fixed 2-D sine–cosine positions", "the same table as the context encoder"], ["24 Transformer blocks + LayerNorm", "every token attends to all 196 tokens of the image"], ["LayerNorm again, per token", "no learned scale or shift; F.layer_norm in the official code"], ["Select the patches of block i", "the rows at the positions in that block, for each of the 4 blocks"], ["Targets", "each target saw the whole image before it was picked"]], ijp: [["Context representations", "one 1024-d vector per context patch, from the context encoder"], ["Input projection, 1024 → 384", "a linear layer into the narrow predictor width"], ["Add the predictor's positions", "fixed 2-D sine–cosine codes of the context patches"], ["Mask token", "one learned 384-d vector, copied once per target patch"], ["Add the target positions", "the same position table, at the patches of block i"], ["Concatenate", "context tokens followed by the queries of block i"], ["12 Transformer blocks", "bidirectional self-attention, 384 wide, 16 heads"], ["LayerNorm", "the predictor's own final norm"], ["Keep the target slots", "drop the outputs at the context positions"], ["Output projection, 384 → 1024", "back to the encoder width, to compare with the targets"], ["Prediction for block i", "one 1024-d vector per target patch"]] };
  const BC = ["#2563c9", "#c23a8a", "#127c74", "#b8860b"];
  const Q = (k) => d.querySelector('[data-k="' + k + '"]'), pages = [...d.querySelectorAll(".vx-page")];
  // pipelines: point at a stage, auto-cycle until touched, or step through
  d.querySelectorAll("g[data-pipe]").forEach((P) => {
    const key = P.dataset.pipe, els = [...P.querySelectorAll(".ijp-el")], cap = Q(key + "-cap"), cap2 = Q(key + "-cap2"), page = P.closest(".vx-page");
    const show = (i) => { els.forEach((e) => e.classList.toggle("is-on", +e.dataset.i === i)); cap.textContent = INFO[key][i][0]; cap2.textContent = INFO[key][i][1]; };
    let touched = false, ci = 0, run = 0;
    els.forEach((e) => { const go = () => { touched = true; clearTimeout(run); show(+e.dataset.i); };
      e.addEventListener("pointerenter", go); e.addEventListener("focus", go); e.addEventListener("click", go); });
    setInterval(() => { if (d.open && !page.hidden && !touched) { show(ci % els.length); ci++; } }, 1600);
    d.addEventListener("close", () => { touched = false; ci = 0; clearTimeout(run); });
    const btn = d.querySelector('.ij-play[data-pipe="' + key + '"]');
    if (btn) btn.addEventListener("click", () => { touched = true; clearTimeout(run); let i = 0; const nx = () => { show(i); i++; if (i < els.length && d.open) run = setTimeout(nx, 1100); }; nx(); });
    show(0);
  });

  // masking sampler
  if (Q("ijm-grid")) {
    const G = 14, rm = d.querySelector(".ij-rm");
    let S = null;
    const rnd = (a, b) => a + Math.random() * (b - a);
    const block = (scale, ar) => { let h = Math.round(Math.sqrt(scale * G * G * ar)), w = Math.round(Math.sqrt(scale * G * G / ar)); h = Math.max(1, Math.min(G - 1, h)); w = Math.max(1, Math.min(G - 1, w));
      const r = Math.floor(Math.random() * (G - h + 1)), c = Math.floor(Math.random() * (G - w + 1)); return { r, c, h, w }; };
    const sample = () => {
      const T = [0, 1, 2, 3].map(() => block(rnd(0.15, 0.2), Math.exp(rnd(Math.log(0.75), Math.log(1.5)))));
      const cs = rnd(0.85, 1.0); let n = Math.min(G, Math.round(Math.sqrt(cs * G * G)));
      const r = Math.floor(Math.random() * (G - n + 1)), c = Math.floor(Math.random() * (G - n + 1));
      S = { T, C: { r, c, h: n, w: n } }; draw();
    };
    const inB = (b, r, c) => r >= b.r && r < b.r + b.h && c >= b.c && c < b.c + b.w;
    const draw = () => {
      const T = S.T, C = S.C, remove = rm.checked; let kept = 0;
      for (let r = 0; r < G; r++) for (let c = 0; c < G; c++) {
        const e = Q("ijm-" + r + "-" + c), inC = inB(C, r, c), tIdx = T.findIndex((b) => inB(b, r, c));
        const k = inC && (tIdx < 0 || !remove); if (k) kept++;
        e.setAttribute("class", "ijm-c" + (k ? " is-ctx" : "") + (tIdx >= 0 ? " is-tgt" : "") + (inC && tIdx >= 0 && remove ? " is-cut" : ""));
        e.style.setProperty("--bc", tIdx >= 0 ? BC[tIdx] : "transparent");
      }
      T.forEach((b, i) => { const e = Q("ijm-t" + i); e.setAttribute("x", 30 + b.c * 24 - 2); e.setAttribute("y", 40 + b.r * 24 - 2); e.setAttribute("width", b.w * 24 + 2); e.setAttribute("height", b.h * 24 + 2);
        e.style.animationDelay = (0.15 + i * 0.18) + "s"; e.classList.remove("is-in"); void e.getBBox(); e.classList.add("is-in");
        Q("ijm-tl" + i).textContent = b.h + " × " + b.w + " = " + b.h * b.w + " patches (" + Math.round(100 * b.h * b.w / 196) + "%)"; });
      const ce = Q("ijm-ctx"); ce.setAttribute("x", 30 + C.c * 24 - 4); ce.setAttribute("y", 40 + C.r * 24 - 4); ce.setAttribute("width", C.w * 24 + 6); ce.setAttribute("height", C.h * 24 + 6);
      Q("ijm-c0").textContent = "initial: " + C.h + " × " + C.w + " = " + C.h * C.w + " patches (" + Math.round(100 * C.h * C.w / 196) + "%)";
      Q("ijm-c1").textContent = remove ? "after removing the targets:" : "targets not removed yet:";
      Q("ijm-c2").textContent = kept + " patches (" + Math.round(100 * kept / 196) + "%)";
    };
    d.querySelector(".ij-resample").addEventListener("click", sample); rm.addEventListener("change", draw);
    sample();
  }

  // predictor: one copy per block
  if (Q("ijb-cap")) {
    const copies = [...d.querySelectorAll(".ijb-copy")], bt = [...d.querySelectorAll(".ij-blk")], page = copies[0].closest(".vx-page");
    const sel = (i) => { copies.forEach((c) => c.classList.toggle("is-on", +c.dataset.i === i)); bt.forEach((b) => b.setAttribute("aria-pressed", +b.dataset.b === i));
      d.querySelectorAll(".ijb-a.is-q").forEach((a) => a.style.fill = BC[i]);
      Q("ijb-cap").textContent = "copy " + (i + 1) + ": the context tokens and the queries of block " + (i + 1) + " attend to each other";
      Q("ijb-cap2").textContent = "the queries of the other three blocks live in other copies, so they never see these"; };
    let touched = false, ci = 0;
    copies.forEach((c) => { const go = () => { touched = true; sel(+c.dataset.i); }; c.addEventListener("pointerenter", go); c.addEventListener("click", go); c.addEventListener("focus", go); });
    bt.forEach((b) => b.addEventListener("click", () => { touched = true; sel(+b.dataset.b); }));
    setInterval(() => { if (d.open && !page.hidden && !touched) { ci = (ci + 1) % 4; sel(ci); } }, 1700);
    d.addEventListener("close", () => { touched = false; });
    sel(0);
  }

  // loss: squared L2 against Smooth L1
  if (Q("ijl-plot")) {
    const P = Q("ijl-plot"), x0 = +P.dataset.x0, x1 = +P.dataset.x1, y0 = +P.dataset.y0, y1 = +P.dataset.y1, sl = d.querySelector(".ij-err"), ev = d.querySelector(".ij-errv");
    const X = (e) => x0 + (x1 - x0) * (e + 3) / 6, Y = (v) => y1 - (y1 - y0) * Math.min(v, 4.6) / 4.5;
    const f = (v) => (v < 0 ? "−" : "") + Math.abs(v).toFixed(2);
    const draw = () => { const e = +sl.value / 100, a = Math.abs(e), l2 = e * e, s1 = a < 1 ? 0.5 * e * e : a - 0.5, g2 = 2 * e, g1 = Math.max(-1, Math.min(1, e));
      ev.textContent = f(e); Q("ijl-cur").setAttribute("d", "M" + X(e) + " " + (y0 - 6) + "V" + y1);
      Q("ijl-d1").setAttribute("cx", X(e)); Q("ijl-d1").setAttribute("cy", Y(l2)); Q("ijl-d2").setAttribute("cx", X(e)); Q("ijl-d2").setAttribute("cy", Y(s1));
      Q("ijl-r0").textContent = "error " + f(e);
      Q("ijl-r1").textContent = "squared L2: " + l2.toFixed(2);
      Q("ijl-r2").textContent = "Smooth L1: " + s1.toFixed(2) + (a < 1 ? ", quadratic part" : ", linear part");
      Q("ijl-r3").textContent = "L2 gradient: " + f(g2);
      Q("ijl-r4").textContent = "Smooth L1 gradient: " + f(g1) + (a >= 1 ? ", capped" : ""); };
    sl.addEventListener("input", draw); draw();
  }

  // loss: the extra per-token LayerNorm
  if (Q("ijn-0-0")) {
    const tok = () => { const mu = (Math.random() - 0.3) * 1.6, sd = 0.4 + Math.random() * 1.2;
      const v = Array.from({ length: 16 }, () => mu + sd * (Math.random() * 2 - 1) * 1.4);
      const m = v.reduce((a, b) => a + b, 0) / 16, s = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / 16), n = v.map((x) => (x - m) / s);
      const put = (side, arr) => arr.forEach((x, k) => { const e = Q("ijn-" + side + "-" + k), hgt = Math.min(140, Math.abs(x) * 55); e.setAttribute("y", x >= 0 ? 210 - hgt : 210); e.setAttribute("height", hgt); });
      put(0, v); put(1, n);
      Q("ijn-r0").textContent = "mean " + m.toFixed(2) + ", std " + s.toFixed(2);
      Q("ijn-r1").textContent = "mean 0.00, std 1.00"; };
    d.querySelector(".ij-tok").addEventListener("click", tok); tok();
  }
}

/* MPE: interactive figures in the MAE positional-embedding panel. The table is MAE's 2D sine-cosine one at D = 1,024:
       each axis gets 256 sine-cosine pairs with omega_k = 10000^(-k/256). */
function initializePositionEmbedding(d) {
  const NK = 256, OM = [];
  for (let k = 0; k < NK; k++) OM.push(Math.pow(10000, -k / NK));
  const col = (v) => { v = Math.max(-1, Math.min(1, v)); const a = Math.abs(v), c = v >= 0 ? [176, 87, 29] : [43, 98, 168];
    return "rgb(" + c.map((x) => Math.round(255 + (x - 255) * a)).join(",") + ")"; };
  const place = (el, r, c) => { const x0 = +el.dataset.x0, y0 = +el.dataset.y0, cs = +el.dataset.cs; el.setAttribute("x", x0 + c * cs); el.setAttribute("y", y0 + r * cs); };
  const f2 = (v) => (v < 0 ? "−" : "") + Math.abs(v).toFixed(2);

  // 1. one patch: its embedding, its position vector, their sum
  const FK = [0, 19, 38, 64];
  const hash = (r, c, k) => { const x = Math.sin(r * 12.9898 + c * 78.233 + k * 37.719) * 43758.5453; return (x - Math.floor(x)) * 1.4 - 0.7; };
  const hits = d.querySelector(".mpe-hits"), hi1 = d.querySelector("#mpe1-hi"), th = d.querySelector("#mpe1-th"), lab1 = d.querySelector("#mpe1-lab");
  const show1 = (r, c) => {
    hi1.dataset.x0 = hits.dataset.x0; hi1.dataset.y0 = hits.dataset.y0; hi1.dataset.cs = hits.dataset.cs; place(hi1, r, c);
    const u = 480 / 14; th.setAttribute("viewBox", [c * u, r * u, u, u].join(" "));
    lab1.textContent = "row " + r + ", column " + c;
    const p = []; for (const t of [r, c]) for (const k of FK) p.push(Math.sin(OM[k] * t), Math.cos(OM[k] * t));
    for (let k = 0; k < 16; k++) { const x = hash(r, c, k), z = Math.max(-1, Math.min(1, x + 0.8 * p[k]));
      d.querySelector("#mpe1-x" + k).setAttribute("fill", col(x)); d.querySelector("#mpe1-p" + k).setAttribute("fill", col(p[k])); d.querySelector("#mpe1-z" + k).setAttribute("fill", col(z)); }
  };
  d.querySelectorAll(".mpe1-hit").forEach((e) => { const go = () => show1(+e.dataset.r, +e.dataset.c); e.addEventListener("pointerenter", go); e.addEventListener("click", go); });
  show1(3, 9);

  // 2. four maps at one frequency; the slider moves through the 256 frequencies, a click picks the patch
  const cells2 = [...d.querySelectorAll(".mpe2-c")], his2 = [...d.querySelectorAll(".mpe2-hi")], slider = d.querySelector(".mpe2-k");
  const w2 = d.querySelector("#mpe2-w"), read2 = d.querySelector("#mpe2-read");
  const plot = d.querySelector("#mpe2-plot"), sinP = d.querySelector("#mpe2-sin"), cosP = d.querySelector("#mpe2-cos"), dots = [...d.querySelectorAll(".mpe2-dot")];
  const mr = d.querySelector("#mpe2-mr"), mc = d.querySelector("#mpe2-mc");
  let sel = [3, 9];
  const val2 = (m, r, c, w) => [Math.sin(w * r), Math.cos(w * r), Math.sin(w * c), Math.cos(w * c)][m];
  const draw2 = () => {
    const k = +slider.value, w = OM[k];
    cells2.forEach((e) => e.setAttribute("fill", col(val2(+e.dataset.m, +e.dataset.r, +e.dataset.c, w))));
    his2.forEach((e) => place(e, sel[0], sel[1]));
    w2.textContent = "ω = " + w.toFixed(w < 0.1 ? 3 : 2) + ": one cycle every " + (2 * Math.PI / w).toFixed(1) + " patches (pair " + k + " of 256)";
    read2.textContent = "patch (" + sel[0] + ", " + sel[1] + ") reads " + [0, 1, 2, 3].map((m) => f2(val2(m, sel[0], sel[1], w))).join(" · ");
    const X = (t) => +plot.dataset.x0 + (+plot.dataset.x1 - +plot.dataset.x0) * t / 13, Y = (v) => +plot.dataset.y - +plot.dataset.a * v;
    const curve = (f) => { let p = ""; for (let i = 0; i <= 260; i++) { const t = i * 13 / 260; p += (i ? "L" : "M") + X(t).toFixed(1) + " " + Y(f(w * t)).toFixed(1); } return p; };
    sinP.setAttribute("d", curve(Math.sin)); cosP.setAttribute("d", curve(Math.cos));
    dots.forEach((e) => { const t = +e.dataset.t, v = Math.sin(w * t); e.setAttribute("cy", Y(v)); e.setAttribute("fill", col(v)); });
    for (const [mk, t, name] of [[mr, sel[0], "row "], [mc, sel[1], "column "]]) {
      const x = X(t); mk.querySelector("path").setAttribute("d", "M" + x + " " + (+plot.dataset.y - +plot.dataset.a - 8) + "V" + (+plot.dataset.y + +plot.dataset.a + 6));
      const lab = mk.querySelector("text"); lab.setAttribute("x", x); lab.setAttribute("y", +plot.dataset.y - +plot.dataset.a - 12); lab.textContent = name + t;
    }
    if (Math.abs(sel[0] - sel[1]) < 2) mc.querySelector("text").setAttribute("y", +plot.dataset.y - +plot.dataset.a - 28);
  };
  slider.addEventListener("input", draw2);
  cells2.forEach((e) => e.addEventListener("click", () => { sel = [+e.dataset.r, +e.dataset.c]; draw2(); }));
  draw2();

  // 3. similarity to the chosen patch; with the identity sin a sin b + cos a cos b = cos(a - b) it needs only the offsets
  const S = {};
  for (let t = -13; t <= 13; t++) { let s = 0; for (let k = 0; k < NK; k++) s += Math.cos(OM[k] * t); S[t] = s; }
  const cells3 = [...d.querySelectorAll(".mpe3-c")], hi3 = d.querySelector("#mpe3-hi"), line = d.querySelector("#mpe3-line"), dot = d.querySelector("#mpe3-dot"), lab3 = d.querySelector("#mpe3-lab");
  const show3 = (r0, c0) => {
    const sim = (r, c) => (S[r - r0] + S[c - c0]) / (2 * NK);
    let lo = 1; for (let r = 0; r < 14; r++) for (let c = 0; c < 14; c++) lo = Math.min(lo, sim(r, c));
    cells3.forEach((e) => e.setAttribute("fill", col((sim(+e.dataset.r, +e.dataset.c) - lo) / (1 - lo))));
    place(hi3, r0, c0);
    const x0 = +line.dataset.x0, x1 = +line.dataset.x1, y0 = +line.dataset.y0, y1 = +line.dataset.y1;
    const X = (c) => x0 + (x1 - x0) * c / 13, Y = (v) => y1 - (y1 - y0) * v;
    line.setAttribute("points", Array.from({ length: 14 }, (_, c) => X(c).toFixed(1) + "," + Y(sim(r0, c)).toFixed(1)).join(" "));
    dot.setAttribute("cx", X(c0)); dot.setAttribute("cy", Y(1));
    lab3.textContent = "patch (" + r0 + ", " + c0 + ")";
  };
  cells3.forEach((e) => { const go = () => show3(+e.dataset.r, +e.dataset.c); e.addEventListener("pointerenter", go); e.addEventListener("click", go); });
  show3(7, 7);

  // 4. without the decoder positions every mask token is the same vector; with them each one points to its own cell
  const fig4 = d.querySelector(".mpe4-tg").closest(".vx-figbox"), tg = d.querySelector(".mpe4-tg"), toks = [...d.querySelectorAll(".mpe4-t")], hls = [...d.querySelectorAll(".mpe4-hl")];
  const t1 = d.querySelector("#mpe4-t1"), t2 = d.querySelector("#mpe4-t2"), t3 = d.querySelector("#mpe4-t3");
  let on = false, cur = 3;
  const nMask = toks.filter((t) => t.dataset.m === "1").length;
  const show4 = (i) => {
    cur = i; const t = toks[i], m = t.dataset.m === "1";
    toks.forEach((e) => e.classList.toggle("is-cur", e === t));
    hls.forEach((h) => h.classList.toggle("is-on", m && !on ? toks[+h.dataset.c].dataset.m === "1" : +h.dataset.c === i));
    if (!m) { t1.textContent = "visible token, position " + i; t2.textContent = "an encoded patch: it already carries what the encoder saw there"; t3.textContent = ""; }
    else if (!on) { t1.textContent = "mask token: could be any of " + nMask + " places"; t2.textContent = "every mask token is the same vector m,"; t3.textContent = "so the decoder cannot tell them apart"; }
    else { t1.textContent = "mask token: position " + i + " in row 0"; t2.textContent = "with its decoder position added it is a unique vector,"; t3.textContent = "so the decoder knows which patch to rebuild"; }
  };
  const setOn = (v) => { on = v; tg.setAttribute("aria-pressed", String(v)); tg.querySelector("b").textContent = v ? "on" : "off"; fig4.classList.toggle("is-pos", v); show4(cur); };
  tg.addEventListener("click", () => setOn(!on));
  toks.forEach((e) => { const go = () => show4(+e.dataset.i); e.addEventListener("pointerenter", go); e.addEventListener("click", go); e.addEventListener("focus", go); });
  d.addEventListener("close", () => setOn(false));
  setOn(false);
}

/* LIN: interactive parts of the MAE linear-layers panel (schematic values) */
function initializeLinearLayers(d) {
  const hash = (a, b, k) => { const x = Math.sin(a * 12.9898 + b * 78.233 + k * 37.719) * 43758.5453; return x - Math.floor(x); };
  const sh = (v, c) => "rgb(" + c.map((x) => Math.round(255 + (x - 255) * Math.max(0, Math.min(1, v)))).join(",") + ")";
  // 1. a patch, enlarged and unrolled
  const hits = d.querySelector(".lin-hits"), hi = d.querySelector("#lin1-hi"), big = d.querySelector("#lin1-big");
  const CH = { R: [205, 60, 60], G: [70, 150, 80], B: [60, 90, 200] }, LV = { R: .78, G: .45, B: .62 };
  const show1 = (r, c) => {
    const x0 = +hits.dataset.x0, y0 = +hits.dataset.y0, cs = +hits.dataset.cs, u = 480 / 14;
    hi.setAttribute("x", x0 + c * cs); hi.setAttribute("y", y0 + r * cs);
    big.setAttribute("viewBox", [c * u, r * u, u, u].join(" "));
    for (const ch of ["R", "G", "B"]) for (let k = 0; k < 30; k++)
      d.querySelector("#lin1-" + ch + k).setAttribute("fill", sh(LV[ch] * (.55 + .45 * hash(r * 3 + ch.charCodeAt(0), c, k)), CH[ch]));
  };
  d.querySelectorAll(".lin1-hit").forEach((e) => { const go = () => show1(+e.dataset.r, +e.dataset.c); e.addEventListener("pointerenter", go); e.addEventListener("click", go); });
  show1(6, 5);
  // 2. a row of E is a filter; it gives one value of the token
  const row = d.querySelector("#lin2-row"), toks = [...d.querySelectorAll(".lin2-t")], filt = [...d.querySelectorAll("#lin2-filter rect")], lab = d.querySelector("#lin2-k");
  const y0 = +row.getAttribute("y"), rh = +d.querySelector(".lin2-e[data-k='1']").getAttribute("y") - +d.querySelector(".lin2-e[data-k='0']").getAttribute("y");
  const show2 = (k) => {
    row.setAttribute("y", y0 + k * rh);
    toks.forEach((t) => t.classList.toggle("is-on", +t.dataset.k === k));
    filt.forEach((f, i) => { const a = hash(k, i % 12, i); const b = hash(i, k, 7); f.setAttribute("fill", b > .7 ? sh(a, [43, 98, 168]) : sh(a, [176, 87, 29])); });
    lab.textContent = "output dimension " + (k + 1) + " of D";
  };
  d.querySelectorAll(".lin2-e").forEach((e) => { const go = () => show2(+e.dataset.k); e.addEventListener("pointerenter", go); e.addEventListener("click", go); });
  show2(0);
  // 3. a projected token, its product with W, and where it lands in the decoder input
  const VIS = [2, 8, 11, 17, 22, 26, 31, 35, 39, 42, 45, 47];
  const zs = [...d.querySelectorAll(".lin3-z")], ts = [...d.querySelectorAll(".lin3-t")];
  const read = d.querySelector("#lin3-read"), read2 = d.querySelector("#lin3-read2");
  const col3 = (v) => v > .78 ? sh((v - .78) * 4, [43, 98, 168]) : sh(.12 + v * .8, [176, 87, 29]);
  const show3 = (i) => {
    d.querySelectorAll(".lin3-a, .lin3-s, .lin3-wire").forEach((e) => e.classList.toggle("is-on", e.dataset.i === String(i)));
    zs.forEach((e, k) => e.setAttribute("fill", col3(hash(i + 3, k, 1))));
    ts.forEach((e, k) => e.setAttribute("fill", col3(hash(i + 3, k, 2))));
    if (i < 0) { read.textContent = "[CLS] goes through W too"; read2.textContent = "and stays first in the decoder input"; }
    else { const p = VIS[i]; read.textContent = "token " + (i + 1) + " → position " + p; read2.textContent = "row " + Math.floor(p / 7) + ", column " + (p % 7) + " of the 7 × 7 grid"; }
  };
  d.querySelectorAll(".lin3-a, .lin3-s:not(.is-mask)").forEach((e) => { const go = () => show3(+e.dataset.i); e.addEventListener("pointerenter", go); e.addEventListener("click", go); });
  show3(0);
}

/* DH: the DINO projection head panel. Steps 3 and 4 share the direction of the embedding. */
function initializeDinoHead(d) {
  const Q = (k) => d.querySelector('[data-k="' + k + '"]'), pages = [...d.querySelectorAll(".vx-page")];
  // 1. the chain
  const INFO = [
    ["[CLS] embedding: 768 numbers", "the output of the last ViT block for the [CLS] token"],
    ["Linear 768 → 2048, then GELU", "1.57 M parameters · first hidden layer"],
    ["Linear 2048 → 2048, then GELU", "4.20 M parameters · second hidden layer"],
    ["Linear 2048 → 256, no GELU", "0.52 M parameters · the last MLP layer is the bottleneck"],
    ["Normalize to unit length", "no parameters · divides the 256 numbers by their length"],
    ["Weight-normalized linear 256 → 65,536, no bias", "16.8 M parameters · one unit-length prototype per output"],
    ["Softmax with a temperature", "no parameters · student 0.1; teacher centers, then 0.04 to 0.07"],
  ];
  const els = [...d.querySelectorAll(".dh1-el")], pulse = Q("dh1-pulse"), cap = Q("dh1-cap"), cap2 = Q("dh1-cap2");
  const show1 = (i) => { els.forEach((e) => e.classList.toggle("is-on", +e.dataset.i === i));
    pulse.style.transform = "translateX(" + els[i].dataset.px + "px)"; cap.textContent = INFO[i][0]; cap2.textContent = INFO[i][1]; };
  let touched = false, ci = 0;
  els.forEach((e) => { const go = () => { touched = true; show1(+e.dataset.i); };
    e.addEventListener("pointerenter", go); e.addEventListener("focus", go); e.addEventListener("click", go); });
  setInterval(() => { if (d.open && !pages[0].hidden && !touched) { show1(ci % els.length); ci++; } }, 1300);
  d.addEventListener("close", () => { touched = false; ci = 0; });
  let run1 = 0;
  const play1 = () => { touched = true; clearTimeout(run1); let i = 0; const nx = () => { show1(i); i++; if (i < els.length && d.open) run1 = setTimeout(nx, 900); }; nx(); };

  // 2. the l2 bottleneck
  const V = [[-150, 100], [-100, 190], [-40, 120], [20, 215], [80, 80], [150, 150]], R = 130, vs = [...d.querySelectorAll(".dh2-v")], lb = [...d.querySelectorAll(".dh2-lb")], lt = [...d.querySelectorAll(".dh2-lt")];
  const nrm = d.querySelector(".dh-norm"), cap2b = Q("dh2-cap");
  const draw2 = (t) => {
    vs.forEach((g, i) => { const L = V[i][1] + (R - V[i][1]) * t;
      g.querySelector("path").setAttribute("d", "M0 0H" + (L - 12)); g.querySelector("polygon").setAttribute("points", L + ",0 " + (L - 13) + ",-6 " + (L - 13) + ",6");
      lb[i].setAttribute("width", L * 0.6); lt[i].textContent = (L / R).toFixed(2); });
    cap2b.textContent = t > 0.995 ? "after normalization every vector has length 1: only its direction is left" : t < 0.005 ? "raw outputs of the MLP: the lengths differ" : "dividing each vector by its length";
  };
  nrm.addEventListener("input", () => draw2(nrm.value / 100));
  let anim = 0;
  const play2 = () => { cancelAnimationFrame(anim); const t0 = performance.now();
    const tick = (now) => { const f = Math.min(1, (now - t0) / 1800), e = f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2; nrm.value = Math.round(e * 100); draw2(e);
      if (f < 1 && d.open) anim = requestAnimationFrame(tick); };
    nrm.value = 0; draw2(0); anim = requestAnimationFrame(tick); };

  // 3. prototypes: scores are cosines
  const PR = [-165, -118, -70, -28, 18, 64, 112, 150], CX = 190, CY = 230, RR = 150;
  const ang = d.querySelector(".dh-ang"), zg = Q("dh3-z"), zl = Q("dh3-zl"), c3 = Q("dh3-cap"), c3b = Q("dh3-cap2");
  let phi = 40;
  const cosd = (a) => Math.cos(a * Math.PI / 180);
  const scores = () => PR.map((a) => cosd(phi - a));
  const draw3 = () => {
    zg.setAttribute("transform", "translate(" + CX + " " + CY + ") rotate(" + phi + ")");
    zl.setAttribute("transform", "translate(" + (CX + (RR * 0.55) * cosd(phi) + 16 * cosd(phi + 90)) + " " + (CY + (RR * 0.55) * Math.sin(phi * Math.PI / 180) + 16 * Math.sin((phi + 90) * Math.PI / 180) + 8) + ")");
    const S = scores(); let best = 0; S.forEach((v, k) => { if (v > S[best]) best = k; });
    S.forEach((v, k) => { const b = Q("dh3-b" + k), h = Math.abs(v) * 120; b.setAttribute("y", v >= 0 ? 230 - h : 230); b.setAttribute("height", h);
      b.classList.toggle("is-on", k === best); b.classList.toggle("is-neg", v < 0); Q("dh3-p" + k).classList.toggle("is-on", k === best); });
    let dd = Math.abs(((phi - PR[best]) % 360 + 540) % 360 - 180);
    c3.textContent = "closest prototype: " + (best + 1) + " · score " + S[best].toFixed(2);
    c3b.textContent = "the score is the cosine of the angle: cos " + Math.round(dd) + "° = " + S[best].toFixed(2);
    draw4();
  };
  ang.addEventListener("input", () => { phi = +ang.value; draw3(); });
  Q("dh3-hit").addEventListener("pointermove", (e) => {
    const svgEl = e.currentTarget.ownerSVGElement, pt = svgEl.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svgEl.getScreenCTM().inverse()); phi = Math.round((Math.atan2(p.y - CY, p.x - CX) * 180 / Math.PI + 360) % 360); ang.value = phi; draw3(); });

  // 4. temperature and the teacher's center
  const C = [0.32, 0.12, -0.05, 0.22, -0.18, 0.08, 0.27, -0.12];
  let mode = "s", tau = 0.1;
  const temp = d.querySelector(".dh-temp"), tv = d.querySelector(".dh-tempv"), modes = [...d.querySelectorAll(".dh-mode")];
  const tauOf = (v) => 0.02 * Math.pow(50, v / 100), vOf = (t) => Math.round(100 * Math.log(t / 0.02) / Math.log(50));
  function draw4() {
    const S = scores(), L = S.map((v, k) => mode === "t" ? v - C[k] : v);
    const ex = L.map((v) => Math.exp(v / tau)), Z = ex.reduce((a, b) => a + b, 0), P = ex.map((v) => v / Z);
    let best = 0; P.forEach((v, k) => { if (v > P[best]) best = k; });
    L.forEach((v, k) => { const b = Q("dh4-l" + k), h = Math.min(1.12, Math.abs(v)) * 100; b.setAttribute("y", v >= 0 ? 210 - h : 210); b.setAttribute("height", h);
      b.classList.toggle("is-neg", v < 0); b.classList.toggle("is-on", k === best);
      const cx = 50 + 6 + k * 32, cy = 210 - C[k] * 100;
      Q("dh4-c" + k).setAttribute("d", mode === "t" ? "M" + (cx - 3) + " " + cy + "h28" : "");
      const p = Q("dh4-p" + k); p.setAttribute("y", 330 - P[k] * 250); p.setAttribute("height", P[k] * 250); p.classList.toggle("is-on", k === best); });
    Q("dh4-lt").textContent = mode === "t" ? "scores minus the center c" : "scores";
    Q("dh4-tt").textContent = "÷ " + (+tau.toFixed(3));
    const H = -P.reduce((a, p) => a + (p > 0 ? p * Math.log2(p) : 0), 0);
    Q("dh4-cap").textContent = (mode === "t" ? "teacher" : "student") + ": largest probability " + P[best].toFixed(2) + " (prototype " + (best + 1) + ") · entropy " + H.toFixed(2) + " bits";
    Q("dh4-cap2").textContent = "divided by " + (+tau.toFixed(3)) + ", scores in [−1, 1] span −" + (1 / tau).toFixed(0) + " to " + (1 / tau).toFixed(0) + (mode === "t" ? " · grey ticks: the center c" : "");
  }
  const setTau = (t) => { tau = t; temp.value = vOf(t); tv.textContent = t < 0.1 ? t.toFixed(3) : t.toFixed(2); draw4(); };
  temp.addEventListener("input", () => { tau = tauOf(+temp.value); tv.textContent = tau < 0.1 ? tau.toFixed(3) : tau.toFixed(2); draw4(); });
  modes.forEach((b) => b.addEventListener("click", () => { mode = b.dataset.m; modes.forEach((x) => x.setAttribute("aria-pressed", x === b));
    setTau(mode === "t" ? 0.04 : 0.1); }));

  // 5. replay the discard animation
  const play5 = () => { pages[4].querySelectorAll(".vx-in, .dh5-gone").forEach((e) => { e.style.animation = "none"; void e.getBoundingClientRect(); e.style.animation = ""; }); };
  d.querySelectorAll(".dh-play").forEach((b) => b.addEventListener("click", () => ({ 1: play1, 2: play2, 5: play5 })[b.dataset.p]()));
  show1(0); draw2(0); draw3(); setTau(0.1);
}

/* CC: the CoCa panels (vocabulary projection; contrastive loss). */
function initializeCoca(dialog) {
  const TG = ["irregular", "glands", "in", "pink", "stroma", "[EOS]"], IN = ["[BOS]", "irregular", "glands", "in", "pink", "stroma"], PR = [0.58, 0.74, 0.9, 0.63, 0.71, 0.94], CA = [["irregular", "small", "atypical", "dense", "crowded", "large", "normal", "benign"], ["glands", "nests", "cells", "tubules", "nuclei", "acini", "clusters", "borders"], ["in", "with", "and", "within", "of", "invading", "surrounded", "lined"], ["pink", "dense", "loose", "fibrous", "desmoplastic", "eosinophilic", "the", "pale"], ["stroma", "tissue", "matrix", "background", "cytoplasm", "fibers", "mucin", "collagen"], ["[EOS]", ".", "with", "and", ",", "showing", "near", "of"]], VI = [[-125, 90], [-35, 190], [35, 140], [150, 105]], VT = [[-108, 175], [-50, 95], [55, 200], [132, 125]], R = 130, C0 = [[0.6, 0.2, 0.4], [0.2, 0.8, 0.4], [0.4, 0.2, 0.6]];
  const v = dialog.id === "vx-cocav" ? dialog : null;
  if (v) {
    const Q = (k) => v.querySelector('[data-k="' + k + '"]'), bt = [...v.querySelectorAll(".cc-pos")];
    const show = (t) => {
      bt.forEach((b) => b.setAttribute("aria-pressed", +b.dataset.t === t));
      const p = PR[t], rest = 1 - p, sh = [0.3, 0.2, 0.13, 0.09, 0.06, 0.04, 0.03], tot = sh.reduce((a, b) => a + b, 0) + 0.15;
      const P = [p, ...sh.map((x) => rest * x / tot), rest * 0.15 / tot];
      const W = [...CA[t], "other 63,992"];
      P.forEach((q, k) => { Q("ccp-w" + k).textContent = W[k]; Q("ccp-w" + k).classList.toggle("is-t", k === 0);
        const b = Q("ccp-b" + k); b.setAttribute("width", Math.max(2, q * 210)); b.classList.toggle("is-t", k === 0); b.classList.toggle("is-o", k === 8);
        const vv = Q("ccp-v" + k); vv.setAttribute("x", 486 + Math.max(2, q * 210)); vv.textContent = q.toFixed(2); });
      Q("ccp-cap").textContent = "true next token “" + TG[t] + "”: p = " + p.toFixed(2) + ", so its loss is −log " + p.toFixed(2) + " = " + (-Math.log(p)).toFixed(2);
      Q("ccp-cap2").textContent = "position " + (t + 1) + ": the decoder has read “" + IN.slice(0, t + 1).join(" ") + "” and the image";
    };
    bt.forEach((b) => b.addEventListener("click", () => show(+b.dataset.t)));
    show(0);
    // shapes: one row of Z gives one row of the logits
    const zr = [0, 1, 2, 3].map((r) => Q("ccZ-r" + r)), lr = [0, 1, 2, 3].map((r) => Q("ccLg-r" + r)), page2 = zr[0].closest(".vx-page");
    const row = (r) => { zr.forEach((e, k) => e.classList.toggle("is-on", k === r)); lr.forEach((e, k) => e.classList.toggle("is-on", k === r));
      Q("ccZ-cap").textContent = "row " + (r + 1) + " of Z, times W, is row " + (r + 1) + " of the logits: position " + (r + 1) + "’s 64,000 scores"; };
    let zt = false, zi = 0;
    zr.forEach((e, k) => e.addEventListener("pointerenter", () => { zt = true; row(k); }));
    lr.forEach((e, k) => e.addEventListener("pointerenter", () => { zt = true; row(k); }));
    setInterval(() => { if (v.open && !page2.hidden && !zt) { zi = (zi + 1) % 4; row(zi); } }, 1500);
    v.addEventListener("close", () => { zt = false; });
    row(0);
  }
  const c = dialog.id === "vx-cocac" ? dialog : null;
  if (c) {
    const Q = (k) => c.querySelector('[data-k="' + k + '"]');
    // 1. normalization
    const vs = [...c.querySelectorAll(".cc-v")], nrm = c.querySelector(".cc-norm");
    const draw1 = (t) => {
      vs.forEach((g) => { const L0 = +g.dataset.l, L = L0 + (R - L0) * t, a = +g.dataset.a;
        g.querySelector("path").setAttribute("d", "M0 0H" + (L - 12)); g.querySelector("polygon").setAttribute("points", L + ",0 " + (L - 13) + ",-6 " + (L - 13) + ",6");
        const tx = g.querySelector("text"); tx.setAttribute("x", L + 12); tx.setAttribute("transform", "rotate(" + (-a) + " " + (L + 12) + " -8)"); });
      for (let i = 0; i < 4; i++) {
        const a = VI[i], b = VT[i], cs = Math.cos((a[0] - b[0]) * Math.PI / 180), li = a[1] + (R - a[1]) * t, lt = b[1] + (R - b[1]) * t;
        Q("ccn-r" + i).textContent = "pair " + (i + 1) + ": " + (li / R * lt / R * cs).toFixed(2) + (t > 0.995 ? " = cos " + Math.round(Math.abs(a[0] - b[0])) + "°" : "");
      }
      Q("ccn-cap").textContent = t > 0.995 ? "unit length: each similarity is a cosine, between −1 and 1" : t < 0.005 ? "raw embeddings: long vectors would score high whatever their direction" : "dividing each embedding by its length";
    };
    nrm.addEventListener("input", () => draw1(nrm.value / 100));
    let anim = 0;
    c.querySelector(".cc-play").addEventListener("click", () => { cancelAnimationFrame(anim); const t0 = performance.now();
      const tick = (now) => { const f = Math.min(1, (now - t0) / 1800), e = f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2; nrm.value = Math.round(e * 100); draw1(e);
        if (f < 1 && c.open) anim = requestAnimationFrame(tick); }; anim = requestAnimationFrame(tick); });
    draw1(0);
    // 2. one S, two independent softmaxes
    let tau = 0.2, hi = [0, 0];
    const sl = c.querySelector(".cc-sig"), sv = c.querySelector(".cc-sigv");
    const tauOf = (x) => 0.05 * Math.pow(20, x / 100), xOf = (t) => Math.round(100 * Math.log(t / 0.05) / Math.log(20));
    const soft = (v) => { const m = Math.max(...v), e = v.map((x) => Math.exp(x - m)), z = e.reduce((a, b) => a + b, 0); return e.map((x) => x / z); };
    const f2 = (v) => Math.abs(v - Math.round(v)) < 0.005 ? String(Math.round(v)) : v.toFixed(1);
    const box = (k, x0, y0, cw, ch, i, j, row) => { const e = Q(k); if (row) { e.setAttribute("x", x0 - 3); e.setAttribute("y", y0 + i * ch - 3); e.setAttribute("width", 3 * cw + 1); e.setAttribute("height", ch + 1); }
      else { e.setAttribute("x", x0 + j * cw - 3); e.setAttribute("y", y0 - 3); e.setAttribute("width", cw + 1); e.setAttribute("height", 3 * ch + 1); } };
    const draw2 = () => {
      const S = C0.map((r) => r.map((x) => x / tau));
      const A = S.map(soft), Bc = [0, 1, 2].map((j) => soft(S.map((r) => r[j]))), B = [0, 1, 2].map((i) => [0, 1, 2].map((j) => Bc[j][i]));
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        Q("ccS-t" + i + "-" + j).textContent = f2(S[i][j]);
        Q("ccS-" + i + "-" + j).style.setProperty("--p", (S[i][j] / Math.max(...S.flat())).toFixed(3));
        Q("ccA-t" + i + "-" + j).textContent = A[i][j].toFixed(3); Q("ccA-" + i + "-" + j).style.setProperty("--p", A[i][j].toFixed(3));
        Q("ccB-t" + i + "-" + j).textContent = B[i][j].toFixed(3); Q("ccB-" + i + "-" + j).style.setProperty("--p", B[i][j].toFixed(3));
      }
      const la = -[0, 1, 2].reduce((a, i) => a + Math.log(A[i][i]), 0) / 3, lb = -[0, 1, 2].reduce((a, i) => a + Math.log(B[i][i]), 0) / 3;
      Q("ccL-a").textContent = "= " + la.toFixed(3); Q("ccL-b").textContent = "= " + lb.toFixed(3); Q("ccL-t").textContent = (la + lb).toFixed(3);
      const [i, j] = hi;
      box("ccA-hl", 24, 226, 64, 38, i, j, true); box("ccB-hl", 504, 226, 64, 38, i, j, false);
      const sS = Q("ccS-hl"); sS.setAttribute("x", 264 + j * 64 - 3); sS.setAttribute("y", 40 + i * 36 - 3); sS.setAttribute("width", 64 - 3); sS.setAttribute("height", 36 - 3);
    };
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) Q("ccS-" + i + "-" + j).addEventListener("pointerenter", () => { hi = [i, j]; draw2(); });
    const setTau = (t) => { tau = t; sv.textContent = t.toFixed(2); draw2(); };
    sl.addEventListener("input", () => setTau(tauOf(+sl.value)));
    c.querySelector(".cc-reset").addEventListener("click", () => { sl.value = xOf(0.2); setTau(0.2); });
    setTau(0.2);
  }
}

/* SIGREG: the LeJEPA SIGReg panel. Every score is the paper's Algorithm 1 (17 points on [-5, 5], Gaussian weight) on a 2-D toy batch. */
let sigregKitCache;
function sigregKit() {
  if (sigregKitCache) return sigregKitCache;
  const NS = "http://www.w3.org/2000/svg", B = 96;
  const T17 = Array.from({ length: 17 }, (_, i) => -5 + i * 0.625), G = T17.map((t) => Math.exp(-t * t / 2)), W = T17.map((_, i) => 0.625 * (i % 16 ? 1 : 0.5));
  const ecf = (p, t) => { let c = 0, s = 0; for (const x of p) { c += Math.cos(t * x); s += Math.sin(t * x); } return [c / p.length, s / p.length]; };
  const score = (p) => p.length * T17.reduce((a, t, j) => { const [c, s] = ecf(p, t); return a + W[j] * G[j] * ((c - G[j]) ** 2 + s * s); }, 0);
  const project = (Z, th) => Z.map(([x, y]) => x * Math.cos(th) + y * Math.sin(th));
  const sigreg = (Z) => { let a = 0; for (let m = 0; m < 24; m++) a += score(project(Z, Math.PI * m / 24)); return a / 24; };
  const fmt = (v) => v < 0.05 ? "0.0" : v.toFixed(1);
  const pdf = (x) => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);

  // one fixed batch, standardized to mean 0 and identity covariance
  let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const gauss = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());
  const standardize = (Z) => {
    const mx = Z.reduce((a, z) => a + z[0], 0) / B, my = Z.reduce((a, z) => a + z[1], 0) / B, C = Z.map(([x, y]) => [x - mx, y - my]);
    const sx = Math.sqrt(C.reduce((a, z) => a + z[0] ** 2, 0) / B), r = C.reduce((a, z) => a + z[0] * z[1], 0) / B / sx;
    const D = C.map(([x, y]) => [x / sx, y - r * x / sx]), sy = Math.sqrt(D.reduce((a, z) => a + z[1] ** 2, 0) / B);
    return D.map(([x, y]) => [x, y / sy]);
  };
  const turn = (Z, th) => Z.map(([x, y]) => [x * Math.cos(th) - y * Math.sin(th), x * Math.sin(th) + y * Math.cos(th)]);
  const ISO = standardize(Array.from({ length: B }, () => [gauss(), gauss()])), TH = 28 * Math.PI / 180;
  const TWO = turn(standardize(Array.from({ length: B }, (_, i) => [(i % 2 ? 1 : -1) * 0.95 + 0.25 * gauss(), ISO[i][1]])), TH);
  const SHAPES = {
    point: [ISO.map(([x, y]) => [0.5 + x * 0.03, 0.3 + y * 0.03]), "Collapsed", "every patch gets the same embedding,", "so the views agree but say nothing"],
    line: [turn(ISO.map(([x, y]) => [x * 1.15, y * 0.1]), TH), "Stretched", "almost all of the variation lies on one line;", "the other direction is wasted"],
    two: [TWO, "Two clusters", "mean 0 and identity covariance, yet not Gaussian:", "matching two moments is not enough"],
    iso: [ISO, "Isotropic Gaussian", "the target: same spread in every direction,", "no gaps and no preferred axis"],
  };
  const dots = (host, n, r) => Array.from({ length: n }, () => { const c = document.createElementNS(NS, "circle"); c.setAttribute("r", r); c.setAttribute("class", "sgr-pt"); host.append(c); return c; });
  const place = (els, Z, cx, cy, s) => els.forEach((e, i) => { e.style.transform = "translate(" + (cx + s * Z[i][0]).toFixed(1) + "px," + (cy - s * Z[i][1]).toFixed(1) + "px)"; });
  // 96 evenly spaced Gaussian quantiles, scaled to standard deviation 1
  const QN = (() => { const o = []; let x = -5, c = 0; for (let i = 0; i < B; i++) { const q = (i + 0.5) / B; while (c < q) { c += pdf(x + 0.0005) * 0.001; x += 0.001; } o.push(x); } return o; })();
  const sdQ = Math.sqrt(QN.reduce((a, x) => a + x * x, 0) / B), base = QN.map((x) => x / sdQ), curve = (X, Y, from, to, f, n = 121) => "M" + Array.from({ length: n }, (_, i) => { const t = from + (to - from) * i / (n - 1); return X(t).toFixed(1) + " " + Y(f(t)).toFixed(1); }).join("L");
  // "$…$" inside a label is set as math in the deck's math font: letters italic, "quoted" words upright, _{…} and ^{…} as scripts, φ̂ with its hat
  const MI = (c) => (c === "h" ? "ℎ" : /[a-z]/.test(c) ? String.fromCodePoint(0x1d44e + c.charCodeAt(0) - 97) : /[A-Z]/.test(c) ? String.fromCodePoint(0x1d434 + c.charCodeAt(0) - 65) : { φ: "𝜙", λ: "𝜆", π: "𝜋" }[c] || c);
  const math = (el, str) => {
    const svg = el.namespaceURI === NS, add = (s, cls, shift = 0, k = 1) => { if (!s) return; const e = document.createElementNS(svg ? NS : "http://www.w3.org/1999/xhtml", svg ? "tspan" : "span"); e.textContent = s; if (cls) e.setAttribute("class", cls); if (svg && shift) e.setAttribute("dy", shift.toFixed(2) + "em"); el.append(e); };
    el.replaceChildren();
    String(str).split("$").forEach((part, i) => {
      if (!(i % 2)) { if (part) el.append(part); return; }
      let back = 0; for (const m of part.matchAll(/"([^"]*)"|([_^])\{([^}]*)\}|φ̂|[^_^"φ]+|./gu)) {
        if (m[2]) { const s = (m[2] === "^" ? -0.5 : 0.28) + back / 0.7; add([...m[3]].map(MI).join(""), "lj-m is-s is-" + (m[2] === "^" ? "up" : "dn"), s, 0.7); back = m[2] === "^" ? 0.35 : -0.196; continue; }
        if (m[0] === "φ̂") { add("𝜙", "lj-m", back); back = 0; add("^", "lj-m is-hat"); if (svg) el.lastChild.setAttribute("dx", "-.55em"); continue; }
        add(m[1] != null ? m[1] : [...m[0]].map(MI).join(""), "lj-m", back); back = 0;
      }
      if (back && svg) add("\u200b", "lj-m", back);
    });
    return el;
  };
  return (sigregKitCache = { math, B, NS, T17, G, W, ecf, score, project, sigreg, fmt, pdf, ISO, TWO, SHAPES, dots, place, base, curve, standardize, turn });
}

function initializeSigreg(d) {
  const Q = (k) => d.querySelector('[data-k="' + k + '"]'), { math, B, NS, T17, G, W, ecf, score, project, sigreg, fmt, pdf, ISO, TWO, SHAPES, dots, place, base, curve } = sigregKit();
  // 1. four shapes, one score
  if (Q("sg1-pts")) {
    const p1 = dots(Q("sg1-pts"), B, 5), modes = [...d.querySelectorAll(".sg-shape")];
    const show1 = (k) => { const [Z, name, l1, l2] = SHAPES[k]; place(p1, Z, 200, 235, 62); modes.forEach((b) => b.setAttribute("aria-pressed", b.dataset.shape === k));
      Q("sg1-name").textContent = name; Q("sg1-v").textContent = fmt(sigreg(Z)); Q("sg1-l1").textContent = l1; Q("sg1-l2").textContent = l2; };
    modes.forEach((b) => b.addEventListener("click", () => show1(b.dataset.shape)));
    show1("point");
  }

  // 2. turn the direction, watch the projection
  if (Q("sg2-pts")) {
    const p2 = dots(Q("sg2-pts"), B, 4.5), NB = 20, bars = Array.from({ length: NB }, (_, i) => { const r = document.createElementNS(NS, "rect"); r.setAttribute("class", "sgr-bar"); r.setAttribute("x", 410 + i * 14 + 1); r.setAttribute("width", 12); Q("sg2-bars").append(r); return r; });
    const Y2 = (v) => 330 - v * 270, s2 = d.querySelector(".sg-angle");
    Q("sg2-curve").setAttribute("d", "M" + Array.from({ length: 71 }, (_, i) => { const x = -3.5 + i * 0.1; return (410 + (x + 3.5) * 40).toFixed(1) + " " + Y2(pdf(x)).toFixed(1); }).join("L"));
    const draw2 = () => { const deg = +s2.value, th = deg * Math.PI / 180, p = project(TWO, th), h = new Array(NB).fill(0);
      p.forEach((x) => { const i = Math.floor((x + 3.5) / 0.35); if (i >= 0 && i < NB) h[i]++; });
      bars.forEach((b, i) => { const v = h[i] / B / 0.35; b.setAttribute("y", Y2(v)); b.setAttribute("height", 330 - Y2(v)); });
      const dx = 165 * Math.cos(th), dy = -165 * Math.sin(th), a = Q("sg2-dir"); a.setAttribute("d", "M" + (190 - dx) + " " + (235 - dy) + "L" + (190 + dx) + " " + (235 + dy));
      const t = score(p); d.querySelector(".sg-anglev").textContent = deg + "°"; math(Q("sg2-t"), "$T(a) = " + fmt(t) + "$");
      Q("sg2-n").textContent = t > 3 ? "this direction exposes the two clusters" : t > 1.2 ? "the projection starts to look wrong" : "from here the batch passes as Gaussian"; };
    place(p2, TWO, 190, 235, 56); s2.addEventListener("input", draw2); draw2();
  }

  // 3. one characteristic function, one frequency at a time
  if (Q("sg3-pts")) {
    const ONE = base.reduce((a, x, i) => Math.abs(x - 1) < Math.abs(base[a] - 1) ? i : a, 0), p3 = dots(Q("sg3-pts"), B, 5), rug = dots(Q("sg3-rug"), B, 4.5), s3 = d.querySelector(".sg-freq");
    rug.forEach((e, i) => { e.style.transform = "translate(" + (170 + 45 * base[i]).toFixed(1) + "px,372px)"; });
    for (const l of [p3, rug]) { l[ONE].classList.add("is-one"); l[ONE].setAttribute("r", 7); l[ONE].parentNode.append(l[ONE]); }
    const X3 = (t) => 400 + t * 56, Y3 = (v) => 290 - v * 220;
    Q("sg3-rest").setAttribute("d", curve(X3, Y3, 0, 5, (t) => ecf(base, t)[0]));
    const draw3 = () => { const t = +s3.value / 100, v = ecf(base, t)[0];
      p3.forEach((e, i) => { e.style.transform = "translate(" + (170 + 120 * Math.cos(t * base[i])).toFixed(1) + "px," + (170 - 120 * Math.sin(t * base[i])).toFixed(1) + "px)"; });
      Q("sg3-arm").setAttribute("d", "M170 170L" + (170 + 120 * Math.cos(t * base[ONE])).toFixed(1) + " " + (170 - 120 * Math.sin(t * base[ONE])).toFixed(1));
      Q("sg3-mean").setAttribute("d", "M170 170H" + (170 + 120 * v).toFixed(1)); Q("sg3-tip").setAttribute("cx", 170 + 120 * v); Q("sg3-tip").setAttribute("cy", 170);
      Q("sg3-line").setAttribute("d", curve(X3, Y3, 0, t, (u) => ecf(base, u)[0])); Q("sg3-dot").setAttribute("cx", X3(t)); Q("sg3-dot").setAttribute("cy", Y3(v));
      d.querySelector(".sg-freqv").textContent = t.toFixed(2); math(Q("sg3-v"), "$φ̂(t) = " + Math.abs(v).toFixed(2) + "$");
      Q("sg3-n").textContent = t < 0.05 ? "every point is at 1" : v > 0.5 ? "the points still lean the same way" : v > 0.05 ? "the points spread around the circle" : "the points cancel out"; };
    s3.addEventListener("input", draw3); draw3();
  }

  // 4. what four sets of values do to the curve
  if (Q("sg4-bars")) {
    const DIST = {
      const: [base.map(() => 0), "Constant", "no spread: the curve never leaves 1"],
      shift: [base.map((x) => x + 1), "Shifted to mean 1", "right spread, wrong mean: an imaginary part appears"],
      two: [base.map((x, i) => (i % 2 ? 1 : -1) * 0.95 + 0.31 * x), "Two clusters", "the curve swings below 0, where the Gaussian one never goes"],
      iso: [base, "Gaussian", "the curves coincide and the imaginary part is 0"],
    };
    const bars4 = Array.from({ length: 20 }, (_, i) => { const r = document.createElementNS(NS, "rect"); r.setAttribute("class", "sgr-bar"); r.setAttribute("x", 35 + i * 14); r.setAttribute("width", 12); Q("sg4-bars").append(r); return r; });
    const X4c = (t) => 545 + t * 30, Y4c = (v) => 210 - v * 110, dist = [...d.querySelectorAll(".sg-dist")];
    Q("sg4-tgt").setAttribute("d", curve(X4c, Y4c, -5, 5, (t) => Math.exp(-t * t / 2)));
    const show4 = (k) => { const [p, name, note] = DIST[k], h = new Array(20).fill(0); p.forEach((x) => { const i = Math.floor((x + 3.5) / 0.35 + 1e-6); if (i >= 0 && i < 20) h[i]++; });
      const top = Math.max(...h); bars4.forEach((b, i) => { b.setAttribute("y", 330 - h[i] / top * 220); b.setAttribute("height", h[i] / top * 220); });
      Q("sg4-re").setAttribute("d", curve(X4c, Y4c, -5, 5, (t) => ecf(p, t)[0])); Q("sg4-im").setAttribute("d", curve(X4c, Y4c, -5, 5, (t) => ecf(p, t)[1]));
      dist.forEach((b) => b.setAttribute("aria-pressed", b.dataset.dist === k)); Q("sg4-t").textContent = name; Q("sg4-n").textContent = note; };
    dist.forEach((b) => b.addEventListener("click", () => show4(b.dataset.dist))); show4("two");
  }

  // 5. Epps-Pulley: the weighted squared gap between the two curves
  if (Q("sg5-knots")) {
    const s5 = d.querySelector(".sg-spread"), X5 = (t) => 70 + (t + 5) * 58, Y5 = (v) => 215 - v * 165, E5 = (v) => 372 - v * 650, g = (t) => Math.exp(-t * t / 2);
    Q("sg5-target").setAttribute("d", curve(X5, Y5, -5, 5, g)); Q("sg5-w").setAttribute("d", curve(X5, (v) => 372 - v * 100, -5, 5, g));
    const k5 = T17.map(() => { const c = document.createElementNS(NS, "circle"); c.setAttribute("r", 5); c.setAttribute("class", "sgr-knot"); Q("sg5-knots").append(c); return c; });
    const draw5 = () => { const s = +s5.value / 100, p = base.map((x) => x * s), f = (t) => ecf(p, t)[0];
      Q("sg5-ecf").setAttribute("d", curve(X5, Y5, -5, 5, f)); Q("sg5-err").setAttribute("d", curve(X5, E5, -5, 5, (t) => (f(t) - g(t)) ** 2 * g(t)) + "Z");
      Q("sg5-gap").setAttribute("d", T17.map((t) => "M" + X5(t) + " " + Y5(f(t)).toFixed(1) + "V" + Y5(g(t)).toFixed(1)).join(""));
      k5.forEach((c, j) => { c.setAttribute("cx", X5(T17[j])); c.setAttribute("cy", Y5(f(T17[j]))); });
      d.querySelector(".sg-spreadv").textContent = s.toFixed(2); math(Q("sg5-t"), "$T(a) = B × \"shaded area\" = " + B + " × " + (score(p) / B).toFixed(4) + " = " + fmt(score(p)) + "$");
      Q("sg5-n").textContent = s < 0.05 ? "collapsed: the batch curve is flat at 1" : s < 0.85 ? "too narrow: the batch curve decays too slowly" : s <= 1.2 ? "spread near 1: the curves meet" : "too wide: the batch curve decays too fast"; };
    s5.addEventListener("input", draw5); draw5();
  }
}

/* LEJEPA: the slow walkthrough panels. Each page is one small idea; the figures are drawn here from toy data. */
function initializeLejepa(d) {
  const { math, B, NS, T17, G, W, ecf, score, project, sigreg, fmt, ISO, TWO, SHAPES, place, base, curve, turn } = sigregKit(), rad = Math.PI / 180;
  const mk = (h, tag, a = {}, text) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (text != null) math(e, text); h.append(e); return e; };
  const set = (e, a) => { for (const k in a) e.setAttribute(k, a[k]); return e; };
  const txt = (h, x, y, s = "", cls = "vx-cap", anchor = "middle") => mk(h, "text", { x, y, class: cls, style: "text-anchor:" + anchor }, s);
  const head = (h, x, y) => { const a = txt(h, x, y, "", "vx-lab is-b lj-say"), b = txt(h, x, y + 26, "", "vx-cap lj-say"); return (s, t) => { math(a, s); math(b, t); }; };
  const pts = (h, n, r, cls = "") => Array.from({ length: n }, () => mk(h, "circle", { r, class: "sgr-pt " + cls }));
  const cplx = (x, y) => num(x.toFixed(2)) + (Math.abs(y) < 0.005 ? "" : (y < 0 ? " − " : " + ") + Math.abs(y).toFixed(2) + " i");
  const num = (v) => String(v).replace("-", "−"), gt = (t) => Math.exp(-t * t / 2);
  // a small set of axes: ranges in data units, the box in viewBox units
  const plot = (h, x0, y0, w, ht, [xa, xb], [ya, yb], xt = [], yt = [], label = "") => {
    const X = (x) => x0 + (x - xa) / (xb - xa) * w, Y = (y) => y0 + ht - (y - ya) / (yb - ya) * ht, zero = Y(Math.max(ya, Math.min(yb, 0)));
    mk(h, "path", { class: "vx-axis", d: `M${x0} ${y0 - 8}V${y0 + ht}M${x0} ${zero}H${x0 + w + 8}` });
    xt.forEach((v) => txt(h, X(v), y0 + ht + 22, num(v), "vx-tick")); yt.forEach((v) => txt(h, x0 - 9, Y(v) + 5, num(v), "vx-tick", "end"));
    if (label) txt(h, x0 + w / 2, y0 + ht + 46, label);
    return { X, Y, lo: xa, hi: xb, path: (cls) => mk(h, "path", { class: cls }), line: (e, f, a = xa, b = xb, n = 121) => e.setAttribute("d", curve(X, (v) => Y(Math.max(ya, Math.min(yb, v))), a, b, f, n)) };
  };
  const SMALL = matchMedia("(max-width: 600px), (max-height: 480px)"), CW = SMALL.matches ? 10.6 : 8.3;  // small screens: larger figure labels, readouts below the figure
  const key = (h, items, y = 30) => { const wide = (c) => items.list.reduce((a, [, t]) => a + 62 + t.replace(/\$/g, "").length * c, -26), x0 = items.x || 40; let x = Math.max(4, Math.min(716 - wide(CW), x0 + (wide(8.3) - wide(CW)) / 2)); for (const [cls, t] of items.list) { mk(h, "path", { class: cls, d: `M${x} ${y - 5}h28` }); txt(h, x + 36, y, t, "vx-cap", "start"); x += 62 + t.replace(/\$/g, "").length * CW; } };
  const rings = (h, x, y, s) => { for (const r of [s, 2 * s]) mk(h, "circle", { class: "vx-sph", cx: x, cy: y, r }); };
  let seed = 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const gauss = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());
  const HUES = ["#2b62a8", "#d9661a", "#2f8f33", "#8b4fc4", "#c2413a", "#0f8a94", "#a8780a", "#c43d86"];

  // two equal Gaussian clusters at ±d with spread s: the density and its Fourier transform; d = 0 is one Gaussian
  const densMix = (d, s) => (x) => (Math.exp(-((x - d) ** 2) / 2 / s / s) + Math.exp(-((x + d) ** 2) / 2 / s / s)) / 2 / s / Math.sqrt(2 * Math.PI), phiMix = (d, s) => (t) => Math.cos(d * t) * Math.exp(-s * s * t * t / 2);
  const fill = (e, p, f) => { let o = ""; for (let i = 0; i <= 240; i++) { const x = p.lo + (p.hi - p.lo) * i / 240; o += (i ? "L" : "M" + p.X(p.lo).toFixed(1) + " " + p.Y(0).toFixed(1) + "L") + p.X(x).toFixed(1) + " " + p.Y(f(x)).toFixed(1); } e.setAttribute("d", o + "L" + p.X(p.hi).toFixed(1) + " " + p.Y(0).toFixed(1) + "Z"); };

  const PAGES = {
    // ---- views
    crops(f, c, api) {
      const box = mk(f, "g"), zoom = api.page.querySelector('[data-k="zoom"]'), say = head(f, 545, 360), s = c("view"), one = (loc) => { const w = loc ? 0.22 + 0.1 * rnd() : 0.66 + 0.2 * rnd(); return [rnd() * (1 - w), rnd() * (1 - w), w]; };
      let V, R;
      const fresh = () => { V = Array.from({ length: 8 }, (_, i) => one(i > 1)); box.replaceChildren(); R = V.map(([x, y, w], i) => mk(box, "rect", { x: 40 + 330 * x, y: 50 + 330 * y, width: 330 * w, height: 330 * w, rx: 5, class: "lj-box " + (i < 2 ? "is-g" : "is-l") })); draw(); };
      const draw = () => { const i = +s.value - 1, [x, y, w] = V[i]; R.forEach((r, j) => r.classList.toggle("is-on", i === j)); box.append(R[i]); set(zoom, { viewBox: [x, y, w, w].map((v) => v * 100).join(" ") });
        c.out("view", s.value + " of 8"); say(i < 2 ? "Global view" : "Local view", i < 2 ? "most of the patch, resized to 224 px" : "a small part of it, resized to 96 px"); };
      s.addEventListener("input", draw); c("new").addEventListener("click", fresh); fresh();
    },
    size(f, c, api) {
      const r = mk(f, "rect", { rx: 5, class: "lj-box is-on" }), zoom = api.page.querySelector('[data-k="zoom"]'), say = head(f, 545, 360), s = c("size");
      const draw = () => { const w = +s.value / 100, x = 0.46 - w * 0.46, y = 0.55 - w * 0.55; set(r, { x: 40 + 330 * x, y: 50 + 330 * y, width: 330 * w, height: 330 * w }); set(zoom, { viewBox: [x, y, w, w].map((v) => v * 100).join(" ") });
        c.out("size", s.value + "%"); say("sees " + Math.round(w * w * 100) + "% of the patch area", w < 0.35 ? "like a local view: a few cells, no architecture" : w < 0.62 ? "in between" : "like a global view: the tissue layout is visible"); };
      s.addEventListener("input", draw); draw();
    },
    augment(f, c, api) {
      const zoom = api.page.querySelector('[data-k="zoom"]'), say = head(f, 545, 360), on = new Set(["flip"]), F = { color: "hue-rotate(28deg) saturate(1.5)", gray: "grayscale(1)", blur: "blur(1.6px)" };
      const draw = () => { const g = zoom.parentNode; g.style.filter = [...on].map((k) => F[k] || "").join(" ") || "none"; g.setAttribute("transform", on.has("flip") ? "translate(1090 0) scale(-1 1)" : ""); c.all("aug").forEach((b) => b.setAttribute("aria-pressed", on.has(b.dataset.v)));
        say(on.size ? on.size + (on.size > 1 ? " changes" : " change") + ", same tissue" : "no change", on.size ? "the embedding should stay where it was" : "the two pictures are identical"); };
      c.all("aug").forEach((b) => b.addEventListener("click", () => { const k = b.dataset.v; on.has(k) ? on.delete(k) : on.add(k); draw(); })); draw();
    },
    // ---- prediction loss
    dots(f, c, api) {
      const V = [[0.05, 0.04, 0.8], [0.18, 0.2, 0.78], [0.08, 0.1, 0.27], [0.62, 0.08, 0.28], [0.36, 0.38, 0.25], [0.1, 0.66, 0.26], [0.66, 0.62, 0.3], [0.4, 0.7, 0.24]], D = [[505, 165], [580, 235], [455, 110], [640, 130], [520, 270], [440, 250], [665, 265], [585, 320]], X = (v) => 30 + 290 * v, Y = (v) => 70 + 290 * v, s = c("view");
      mk(f, "rect", { x: 400, y: 70, width: 300, height: 290, rx: 14, class: "lj-track" }); txt(f, 175, 52, "one patch, 8 crops"); txt(f, 550, 52, "embedding space"); const say = head(f, 360, 400);
      const box = V.map(([x, y, w], i) => mk(f, "rect", { x: X(x), y: Y(y), width: 290 * w, height: 290 * w, rx: 5, class: "lj-box " + (i < 2 ? "is-g" : "is-l") })), ln = mk(f, "path", { class: "lj-seg" }), P = D.map(([x, y], i) => mk(f, "circle", { cx: x, cy: y, r: i < 2 ? 12 : 10, class: "sgr-pt lj-in " + (i < 2 ? "is-vg" : "is-vl") })), ring = mk(f, "circle", { r: 18, class: "lj-ring" });
      const draw = () => { const i = Math.round(+s.value) - 1, [x, y, w] = V[i]; box.forEach((b, k) => { b.classList.toggle("is-on", k === i); b.style.display = k > i ? "none" : ""; }); P.forEach((p, k) => { p.style.opacity = k > i ? 0 : 1; }); set(ln, { d: `M${X(x + w)} ${Y(y + w / 2)}L${D[i]}`, style: "stroke:" + (i < 2 ? "#2f8f33" : "#e0701a") }); set(ring, { cx: D[i][0], cy: D[i][1] }); c.out("view", i + 1 + " of 8"); say((i < 2 ? "Global view" : "Local view") + " → one dot", i < 7 ? "the line joins the crop to its embedding" : "8 views, 8 dots, still far apart"); };
      s.addEventListener("input", draw); draw();
    },
    center(f, c, api) { views(f, c, api, false); },
    dsq(f, c, api) {
      const U = 84, x0 = 60, y0 = 320, grid = mk(f, "path", { class: "lj-unit" }), sq = mk(f, "rect", { x: x0, class: "lj-sq" }), side = mk(f, "path", { class: "lj-side" }); f.insertBefore(sq, grid);
      mk(f, "path", { class: "lj-mu", d: "M0-13l13 13l-13 13l-13-13Z", transform: `translate(${x0} ${y0})` }); const p = mk(f, "circle", { cy: y0, r: 10, class: "sgr-pt is-vl" }); txt(f, x0, y0 + 36, "center"); const lab = txt(f, 0, y0 + 36, "view"), s = c("d"), pl = plot(f, 440, 90, 240, 230, [0, 2.5], [0, 6.25], [0, 1, 2], [0, 1, 4], "distance"), ln = pl.path("sgr-curve"), dot = mk(f, "circle", { r: 7, class: "sgr-tip" }), say = head(f, 360, 408); pl.line(ln, (v) => v * v); txt(f, 560, 64, "what the view pays");
      const draw = () => { const d = Math.round(+s.value * 10) / 10, w = d * U; set(sq, { y: y0 - w, width: w, height: w }); let g = ""; for (let k = 1; k < d - 1e-6; k++) g += `M${x0 + k * U} ${y0}V${y0 - w}M${x0} ${y0 - k * U}H${x0 + w}`; grid.setAttribute("d", g); set(side, { d: `M${x0} ${y0}H${x0 + w}` }); set(p, { cx: x0 + w }); lab.setAttribute("x", x0 + Math.max(w, 62)); set(dot, { cx: pl.X(d), cy: pl.Y(d * d) }); c.out("d", d.toFixed(1));
        say("$\"distance\"^{2} = " + d.toFixed(1) + "^{2} = " + (d * d).toFixed(2) + "$", d === 0 ? "on the center: nothing to pay" : d === 1 ? "one small square" : d === 2 ? "twice as far, four small squares" : "the area of the square"); };
      s.addEventListener("input", draw); draw();
    },
    distance(f, c, api) { views(f, c, api, true); },
    pull(f, c, api) {
      const P = 4, STEPS = 240, S = 68, X = (z) => 205 + S * z[0], Y = (z) => 220 - S * z[1], C0 = [[-1.5, 1.25], [1.45, 1.35], [-1.4, -1.35], [1.5, -1.25]], n = P * 8, col = (i) => HUES[i >> 3], s = c("u");
      const gh = Array.from({ length: n }, () => mk(f, "circle", { r: 3.5, class: "lj-ghost" })), tl = Array.from({ length: n }, (_, i) => mk(f, "path", { class: "lj-trail", style: "stroke:" + col(i) })), L = Array.from({ length: n }, () => mk(f, "path", { class: "lj-link" })), mus = C0.map(() => mk(f, "path", { class: "lj-mu", d: "M0-13l13 13l-13 13l-13-13Z" })), els = Array.from({ length: n }, (_, i) => mk(f, "circle", { r: i % 8 < 2 ? 8 : 6, class: "sgr-pt", style: "fill:" + col(i) }));
      const pl = plot(f, 450, 90, 230, 220, [0, STEPS], [0, 1], [0, 120, 240], [0, 1], "training step"), faint = pl.path("sgr-rest"), ln = pl.path("sgr-ecf"), dot = mk(f, "circle", { r: 7, class: "sgr-tip" }), say = head(f, 565, 396); txt(f, 565, 64, "prediction loss"); txt(f, 205, 424, "4 patches, 8 views each; large dots are global");
      const mu = (Z, p) => [0, 1].map((a) => (Z[p * 8][a] + Z[p * 8 + 1][a]) / 2), loss = (Z) => { let t = 0; for (let p = 0; p < P; p++) { const m = mu(Z, p); for (let v = 0; v < 8; v++) t += (Z[p * 8 + v][0] - m[0]) ** 2 + (Z[p * 8 + v][1] - m[1]) ** 2; } return t / n; };
      seed = 5; const H = [C0.flatMap(([x, y]) => Array.from({ length: 8 }, () => [x + 0.6 * gauss(), y + 0.6 * gauss()]))], A = [0];
      for (let k = 0; k < STEPS; k++) { const Z = H[k], g = Z.map(() => [0, 0]); for (let p = 0; p < P; p++) { const m = mu(Z, p); for (let v = 0; v < 8; v++) for (const a of [0, 1]) { const e = (Z[p * 8 + v][a] - m[a]) / 4; g[p * 8 + v][a] += e; g[p * 8][a] -= e / 2; g[p * 8 + 1][a] -= e / 2; } } const Q = Z.map((z, i) => [z[0] - 0.07 * g[i][0], z[1] - 0.07 * g[i][1]]); A.push(A[k] + Q.reduce((t, z, i) => t + Math.hypot(z[0] - Z[i][0], z[1] - Z[i][1]), 0)); H.push(Q); }
      const LS = H.map(loss), pace = A.map((a, k) => 0.8 * a / A[STEPS] + 0.2 * k / STEPS), pts2 = (m) => "M" + LS.slice(0, m + 1).map((v, k) => pl.X(k).toFixed(1) + " " + pl.Y(v).toFixed(1)).join("L"); faint.setAttribute("d", pts2(STEPS)); gh.forEach((e, i) => set(e, { cx: X(H[0][i]), cy: Y(H[0][i]) }));
      const draw = () => { const u = +s.value / 1000; let k = pace.findIndex((v) => v >= u - 1e-9); if (k < 0 || u >= 1) k = STEPS; const Z = H[k]; place(els, Z, 205, 220, S); tl.forEach((e, i) => e.setAttribute("d", "M" + Array.from({ length: 13 }, (_, q) => { const z = H[Math.round(k * q / 12)][i]; return X(z).toFixed(1) + " " + Y(z).toFixed(1); }).join("L")));
        mus.forEach((e, p) => { const m = mu(Z, p); e.style.transform = `translate(${X(m)}px,${Y(m)}px)`; for (let v = 0; v < 8; v++) L[p * 8 + v].setAttribute("d", `M${X(Z[p * 8 + v])} ${Y(Z[p * 8 + v])}L${X(m)} ${Y(m)}`); });
        ln.setAttribute("d", pts2(k)); set(dot, { cx: pl.X(k), cy: pl.Y(LS[k]) }); c.out("u", k); api.page.dataset.state = JSON.stringify([k, +LS[k].toFixed(4)]); say("$\"loss\" = " + LS[k].toFixed(2) + "$", k === 0 ? "the views of each patch are scattered" : u < 0.5 ? "far views are pulled hardest" : u < 0.97 ? "the last bit is slow: small pulls" : "each patch is almost one dot"); };
      c("run").addEventListener("click", () => { if (+s.value >= 1000) s.value = 0; const from = +s.value; let t0; api.loop((t) => { t0 ??= t; const v = from + (t - t0) / 9; s.value = Math.min(1000, v); draw(); return v < 1000; }); }); s.addEventListener("input", () => { api.stop(); draw(); }); api.reset = () => { api.stop(); s.value = 0; draw(); }; draw();
    },
    trap(f, c, api) {
      rings(f, 200, 215, 66); const C = [[-1.2, 0.9], [0.4, 1.6], [1.5, 0.2], [0.6, -1.2], [-0.8, -1.4], [-1.7, -0.3], [-0.2, 0.1], [1.2, 1.2]], O = [0.3, 0.1], ghost = C.map((z, i) => mk(f, "circle", { cx: 200 + 66 * z[0], cy: 215 - 66 * z[1], r: 11, class: "lj-ghost" })), tr = HUES.map((h) => mk(f, "path", { class: "lj-trail", style: "stroke:" + h })), s = c("q");
      const els = HUES.map((h) => mk(f, "circle", { r: 12, class: "sgr-pt", style: "fill:" + h })); txt(f, 200, 404, "8 patches; each dot is 8 views that agree");
      const num2 = [["prediction loss", 110], ["SIGReg", 220]].map(([n, y]) => { txt(f, 430, y, n, "vx-cap", "start"); mk(f, "rect", { x: 430, y: y + 50, width: 250, height: 14, rx: 5, class: "lj-track" }); return [txt(f, 430, y + 40, "", "lj-num", "start"), mk(f, "rect", { x: 430, y: y + 50, width: 0, height: 14, rx: 5, class: "sgr-err" })]; }), say = head(f, 555, 350);
      const sq = (Z, k) => Z.map((z) => [0, 1].map((a) => O[a] + k * (z[a] - O[a]))), full = sigreg(sq(ISO, 0));
      const draw = () => { const k = 1 - +s.value / 100, Z = sq(C, k), G2 = sigreg(sq(ISO, k)); els.forEach((e, i) => { const x = 200 + 66 * Z[i][0], y = 215 - 66 * Z[i][1]; e.style.transform = `translate(${x}px,${y}px)`; tr[i].setAttribute("d", `M${200 + 66 * C[i][0]} ${215 - 66 * C[i][1]}L${x} ${y}`); }); num2[0][0].textContent = "0.0"; num2[1][0].textContent = fmt(G2); num2[1][0].classList.toggle("is-bad", k < 0.5); num2[1][1].setAttribute("width", (250 * Math.min(1, G2 / full)).toFixed(1)); c.out("q", s.value + "%"); api.page.dataset.state = JSON.stringify([+s.value, +G2.toFixed(2)]);
        say(k === 1 ? "every patch has its own place" : k > 0 ? "the patches move together" : "collapsed: one point for all tissue", "the prediction loss is 0 either way"); };
      s.addEventListener("input", draw); draw();
    },
    // ---- why a Gaussian
    worst(f, c) {
      rings(f, 180, 215, 46); const P = pts(f, B, 4.5), dir = mk(f, "path", { class: "sgr-dir" }), cap = txt(f, 180, 404, "the embeddings, and the hardest direction"), s = c("st"), pl = plot(f, 430, 90, 250, 220, [0, 180], [0, 1], [0, 90, 180], [0, 1], "direction of the task, degrees"), iso = pl.path("sgr-curve"), ln = pl.path("sgr-ecf"), dot = mk(f, "circle", { r: 7, class: "sgr-tip" }), say = head(f, 555, 400);
      key(f, { x: 408, list: [["sgr-ecf", "this cloud"], ["sgr-curve", "equal spread"]] }, 52);
      const A = 0.3, V = 0.05, err = (l, th) => { const b = [Math.cos(th) ** 2, Math.sin(th) ** 2]; return l.reduce((a, x, i) => a + b[i] * (A / (x + A)) ** 2 + V * x / (x + A) ** 2, 0); };
      pl.line(iso, (x) => err([1, 1], x * rad));
      const draw = () => { const q = +s.value / 100, l = [1 + q, 1 - q]; place(P, ISO.map(([x, y]) => [x * Math.sqrt(l[0]), y * Math.sqrt(l[1])]), 180, 215, 46); pl.line(ln, (x) => err(l, x * rad)); const w = err(l, Math.PI / 2); set(dot, { cx: pl.X(90), cy: pl.Y(w) }); set(dir, { d: q ? "M180 70V360" : "" });
        cap.textContent = q ? "the embeddings, and the hardest direction" : "the embeddings: no direction is special"; c.out("st", q.toFixed(2)); say("$\"worst error\" = " + w.toFixed(2) + "$", q < 0.05 ? "every task is equally easy" : q < 0.85 ? "tasks along the thin direction get harder" : "the thin direction is almost unreadable"); };
      s.addEventListener("input", draw); draw();
    },
    refit(f, c) {
      rings(f, 180, 215, 46); const P = pts(f, B, 4.5), s = c("st"), X = (x) => 545 + 150 * x, Y = (y) => 215 - 150 * y, say = head(f, 545, 408); txt(f, 180, 404, "the embeddings");
      mk(f, "path", { class: "vx-axis", d: "M400 215H690M545 70V360" }); const Q = pts(f, B, 4, "is-o"); mk(f, "path", { class: "lj-cross", d: "M535 215h20M545 205v20" }); txt(f, 545, 50, "weights learned by 96 probes");
      const draw = () => { const q = +s.value / 100, l = [1 + q, 1 - q], e = 1 / Math.sqrt(40); place(P, ISO.map(([x, y]) => [x * Math.sqrt(l[0]), y * Math.sqrt(l[1])]), 180, 215, 46); Q.forEach((o, i) => { const [a, b] = ISO[(i * 37) % B]; o.style.transform = `translate(${X(e * a / Math.sqrt(l[0]))}px,${Math.max(66, Math.min(364, Y(e * b / Math.sqrt(l[1]))))}px)`; });
        c.out("st", q.toFixed(2)); say("$\"mean squared error\" = " + (e * e * (1 / l[0] + 1 / l[1])).toFixed(2) + "$", q < 0.05 ? "the smallest it can be for this total spread" : "the thin direction makes the probes disagree"); };
      s.addEventListener("input", draw); draw();
    },
    moments(f, c) {
      rings(f, 200, 215, 62); const P = pts(f, B, 5, "lj-glide"), ring = Array.from({ length: B }, (_, i) => [Math.SQRT2 * Math.cos(2 * Math.PI * i / B), Math.SQRT2 * Math.sin(2 * Math.PI * i / B)]), S = { ring, two: TWO, iso: ISO };
      const R = [["mean", 120], ["covariance, $I$ is the identity", 205], ["SIGReg", 290]].map(([s, y]) => { txt(f, 420, y, s, "vx-cap", "start"); return txt(f, 420, y + 40, "", "lj-num", "start"); }), cap = txt(f, 200, 410);
      const draw = (k) => { const Z = S[k]; place(P, Z, 200, 215, 62); math(R[0], "$(0, 0)$"); math(R[1], "$I$"); R[2].textContent = fmt(sigreg(Z)); R[2].classList.toggle("is-bad", k !== "iso"); cap.textContent = { ring: "a ring: nothing in the middle", two: "two clusters with a gap", iso: "a Gaussian cloud" }[k]; c.all("sh").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === k)); };
      c.all("sh").forEach((b) => b.addEventListener("click", () => draw(b.dataset.v))); draw("ring");
    },
    // ---- random directions
    shadow(f, c) {
      const Z = ISO.filter((z) => Math.hypot(...z) < 2.1).slice(0, 14).map(([x, y]) => [x * 1.05, y * 0.9]), s = c("an"), ax = mk(f, "path", { class: "sgr-dir" }), L = Z.map(() => mk(f, "path", { class: "lj-link" })), P = pts(f, 14, 7), S = pts(f, 14, 6, "is-o"), say = head(f, 360, 424), K = 64;
      mk(f, "path", { class: "vx-axis", d: "M490 215H700" }); const F = pts(f, 14, 6, "is-o"); txt(f, 595, 262, "the line alone: 14 numbers"); [-2, 0, 2].forEach((v) => txt(f, 595 + v * 40, 240, num(v), "vx-tick"));
      place(P, Z, 220, 200, K);
      const draw = () => { const th = +s.value * rad, a = [Math.cos(th), Math.sin(th)], p = project(Z, th), sh = p.map((v) => [v * a[0], v * a[1]]); set(ax, { d: `M${220 - 185 * a[0]} ${200 + 185 * a[1]}L${220 + 185 * a[0]} ${200 - 185 * a[1]}` }); place(S, sh, 220, 200, K);
        L.forEach((e, i) => set(e, { d: `M${220 + K * Z[i][0]} ${200 - K * Z[i][1]}L${220 + K * sh[i][0]} ${200 - K * sh[i][1]}` })); F.forEach((e, i) => { e.style.transform = `translate(${595 + 40 * p[i]}px,215px)`; }); c.out("an", s.value + "°"); say("each point drops straight onto the line", "its position along the line is the projected value"); };
      s.addEventListener("input", draw); draw();
    },
    dims(f, c) {
      const s = c("k"), rows = [["cells to fill in $K$ dimensions", 110], ["embeddings in the batch", 210], ["cells to fill along one direction", 310]].map(([t, y], i) => { txt(f, 40, y - 14, t, "vx-cap", "start"); return [mk(f, "rect", { x: 40, y, height: 30, rx: 5, class: i === 1 ? "sgr-bar" : i ? "lj-ok" : "sgr-err" }), txt(f, 0, y + 21, "", "vx-lab is-b", "start")]; }), say = head(f, 360, 400);
      const put = ([r, t], e, lab) => { const w = Math.max(4, e * 46); r.setAttribute("width", w); t.setAttribute("x", 52 + w); math(t, lab); };
      const draw = () => { const k = +s.value; put(rows[0], k, k < 4 ? (10 ** k).toLocaleString("en-US") : "$10^{" + k + "}$"); put(rows[1], 3, "1,000"); put(rows[2], 1, "10"); c.out("k", k); say(k < 3 ? "enough points to see the shape" : k === 3 ? "one point per cell" : "most cells stay empty", "bars on a logarithmic scale, 10 cells per axis"); };
      s.addEventListener("input", draw); draw();
    },
    sweep(f, c) {
      rings(f, 180, 215, 56); const P = pts(f, B, 4.5, "lj-glide"), dir = mk(f, "path", { class: "sgr-dir" }), s = c("an"), pl = plot(f, 430, 70, 250, 240, [0, 180], [0, 16], [0, 90, 180], [0, 8, 16], "direction, degrees"), ln = pl.path("sgr-ecf"), av = pl.path("sgr-rest"), dot = mk(f, "circle", { r: 8, class: "sgr-tip" }), say = head(f, 555, 400); key(f, { x: 440, list: [["sgr-ecf", "$T(a)$"], ["sgr-rest", "average"]] }, 40);
      const S = { two: TWO, line: turn(ISO.map(([x, y]) => [x * 1.25, y * 0.5]), 28 * rad), iso: ISO }; let k = "two";
      const shape = () => { const Z = S[k]; place(P, Z, 180, 215, 56); pl.line(ln, (x) => score(project(Z, x * rad)), 0, 180, 91); const m = sigreg(Z); pl.line(av, () => m, 0, 180, 2); c.all("sh").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === k)); draw(); };
      const draw = () => { const th = +s.value * rad, t = score(project(S[k], th)), dx = 165 * Math.cos(th), dy = -165 * Math.sin(th); set(dir, { d: `M${180 - dx} ${215 - dy}L${180 + dx} ${215 + dy}` }); set(dot, { cx: pl.X(+s.value), cy: pl.Y(Math.min(16, t)) }); c.out("an", s.value + "°"); say("$T(a) = " + fmt(t) + "$", t > 3 ? "this direction sees a problem" : k === "iso" ? "no direction sees a problem" : "this direction alone would be fooled"); };
      s.addEventListener("input", draw); c.all("sh").forEach((b) => b.addEventListener("click", () => { k = b.dataset.v; shape(); })); shape();
    },
    many(f, c) {
      const s = c("m"), rays = mk(f, "g"), P = pts(f, B, 4), M = [1, 2, 4, 8, 16, 32, 64], T = Array.from({ length: 180 }, (_, i) => score(project(TWO, i * rad))), exact = T.reduce((a, b) => a + b, 0) / 180; place(P, TWO, 180, 215, 56);
      const pl = plot(f, 430, 90, 250, 210, [0, 8], [0, 1], [0, 2, 4, 6, 8], [], "SIGReg estimate"), D = Array.from({ length: 80 }, () => mk(f, "circle", { r: 4.5, class: "sgr-pt is-o", style: "opacity:.6" })), say = head(f, 555, 400); mk(f, "path", { class: "sgr-ecf", d: `M${pl.X(exact)} 84V300` }); txt(f, pl.X(exact), 72, "all directions");
      const draw = () => { const m = M[+s.value]; rays.replaceChildren(); let w = 0; const E = D.map((e, j) => { let a = 0; for (let i = 0; i < m; i++) { const q = Math.floor(rnd() * 180); a += T[q]; if (!j) mk(rays, "path", { class: "lj-ray", d: `M${180 - 160 * Math.cos(q * rad)} ${215 + 160 * Math.sin(q * rad)}L${180 + 160 * Math.cos(q * rad)} ${215 - 160 * Math.sin(q * rad)}` }); } a /= m; w += (a - exact) ** 2; set(e, { cx: pl.X(Math.min(8, a)), cy: 106 + (j * 47) % 186 }); return a; });
        c.out("m", m); say("typical miss: $±" + Math.sqrt(w / E.length).toFixed(1) + "$", "each dot is one fresh draw of " + m + (m > 1 ? " directions" : " direction")); };
      s.addEventListener("input", draw); c("new").addEventListener("click", draw); draw();
    },
    // ---- the sketch in 3-D: an orthographic view, a direction on the sphere, and the score of every direction on the far half of that sphere
    sketch3(f, c, api) {
      const CX = 195, CY = 205, S = 52, RB = 3.15, dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (az, el) => [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)];
      seed = 23; const white = (Z) => { const Q = []; for (let k = 0; k < 3; k++) { let v = Z.map((z) => z[k]); const mean = v.reduce((a, b) => a + b, 0) / B; v = v.map((x) => x - mean); for (const q of Q) { const r = v.reduce((a, x, i) => a + x * q[i], 0) / B; v = v.map((x, i) => x - r * q[i]); } const sd = Math.sqrt(v.reduce((a, x) => a + x * x, 0) / B); Q.push(v.map((x) => x / sd)); } return Z.map((_, i) => Q.map((q) => q[i])); };
      const n0 = unit(35 * rad, 20 * rad), e1 = unit(125 * rad, 0), e2 = unit(215 * rad, 70 * rad), lay = (Z) => Z.map(([x, y, z]) => [0, 1, 2].map((k) => x * n0[k] + y * e1[k] + z * e2[k]));
      const I3 = white(ISO.map(([x, y]) => [x, y, gauss()])), SH = { iso: I3, flat: lay(I3.map(([x, y, z]) => [0.12 * x, y, z])), two: lay(white(I3.map(([, y, z], i) => [(i % 2 ? 1 : -1) * 0.95 + 0.25 * gauss(), y, z]))) }, NAME = { two: "the two clusters", flat: "the flat sheet", iso: "" };
      const ALL = Array.from({ length: 420 }, (_, i) => { const z = 1 - (2 * i + 1) / 420, r = Math.sqrt(1 - z * z), t = i * 2.399963; return [r * Math.cos(t), r * Math.sin(t), z]; }), T3 = {}, scores = (k) => (T3[k] ||= ALL.map((a) => score(SH[k].map((z) => dot3(z, a)))));
      const bowl = mk(f, "g"), rim = mk(f, "circle", { class: "vx-sph", cx: CX, cy: CY, r: S * RB, style: "fill:none" }), BD = ALL.map(() => mk(bowl, "circle", { r: 9.5 })), back = mk(f, "path", { class: "sgr-dir lj-back" }), P = SH.iso.map(() => mk(f, "circle", { class: "sgr-pt" })), front = mk(f, "path", { class: "sgr-dir" }), tip = mk(f, "circle", { r: 7, class: "sgr-tip" });
      const hit = mk(f, "circle", { cx: CX, cy: CY, r: S * RB, class: "lj-orbit", tabindex: 0, role: "button", "aria-label": "3-D view, drag or use the arrow keys to look around" }), say = head(f, 555, 76), cap = txt(f, CX, 404), sub = txt(f, 555, 388, SMALL.matches ? "values against a Gaussian" : "projected values against a Gaussian");
      const N = 20, X = (v) => 415 + (v + 3.5) * 40, bars = Array.from({ length: N }, (_, i) => mk(f, "rect", { class: "sgr-bar", x: 416 + i * 14, width: 12 })); mk(f, "path", { class: "sgr-curve", d: curve(X, (v) => 334 - 260 * v, -3.5, 3.5, (x) => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI)) }); mk(f, "path", { class: "vx-axis", d: "M409 334H701" }); [-2, 0, 2].forEach((v) => txt(f, X(v), 356, num(v), "vx-tick"));
      const az = c("az"), el = c("el"); let k = "two", yaw = 118 * rad, pit = 14 * rad, spin = false, last;
      const cam = () => { const s = Math.sin(yaw), q = Math.cos(yaw), v = Math.sin(pit), w = Math.cos(pit); return [[-s, q, 0], [-v * q, -v * s, w], [w * q, w * s, v]]; };
      const look = () => { const [R, U, V] = cam(), T = scores(k), a = unit(+az.value * rad, +el.value * rad), at = (p, r = 1) => [CX + S * r * dot3(p, R), CY - S * r * dot3(p, U)];
        ALL.forEach((p, i) => { const dp = dot3(p, V), e = BD[i]; if (dp > 0) { e.style.display = "none"; return; } const [x, y] = at(p, RB); e.style.display = ""; set(e, { cx: x.toFixed(1), cy: y.toFixed(1) }); e.style.fill = `color-mix(in srgb, #e0701a ${Math.round(70 * Math.min(1, Math.max(0, T[i] - 1) / 5))}%, #edf1f7)`; });
        SH[k].map((z, i) => [dot3(z, V), z, i]).sort((p, q) => p[0] - q[0]).forEach(([dp, z, j], i) => { const [x, y] = at(z), q = Math.max(0, Math.min(1, (dp + 2.5) / 5)); set(P[i], { cx: x.toFixed(1), cy: y.toFixed(1), r: (3.2 + 2.6 * q).toFixed(2) }); P[i].style.fill = `color-mix(in srgb, ${k === "two" && j % 2 ? "#0f8a94" : "var(--fam)"} ${Math.round(45 + 55 * q)}%, #fff)`; });
        const g = dot3(a, V) > 0 ? a : a.map((x) => -x), o = [CX, CY], e1_ = at(g, RB), e2_ = at(g, -RB); set(front, { d: `M${o}L${e1_}` }); set(back, { d: `M${o}L${e2_}` }); set(tip, { cx: e2_[0], cy: e2_[1] }); };
      const draw = () => { const a = unit(+az.value * rad, +el.value * rad), p = SH[k].map((z) => dot3(z, a)), t = score(p), H = Array(N).fill(0), T = scores(k), see = T.filter((v) => v > 3).length / T.length; p.forEach((v) => { const i = Math.floor((v + 3.5) / 0.35); if (i >= 0 && i < N) H[i]++; }); bars.forEach((b, i) => { const h = Math.min(214, H[i] / B / 0.35 * 260); set(b, { y: 334 - h, height: h }); });
        c.out("az", az.value + "°"); c.out("el", num(el.value) + "°"); say("$T(a) = " + fmt(t) + "$", t > 3 ? "this direction exposes " + (NAME[k] || "a problem") : t > 1.2 && k !== "iso" ? "the projection starts to look wrong" : "from here the batch passes as Gaussian"); cap.textContent = k === "iso" ? "no direction sees a problem" : Math.round(see * 100) + "% of directions see the problem"; api.page.dataset.state = JSON.stringify([k, +t.toFixed(3), +see.toFixed(3), +Math.max(...T).toFixed(2), +yaw.toFixed(3)]); look(); };
      const shape = (q) => { k = q; c.all("sh").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === k)); draw(); }, halt = () => { spin = false; api.stop(); c("spin").setAttribute("aria-pressed", "false"); c("spin").textContent = "↻ Spin view"; };
      c("spin").addEventListener("click", () => { if (spin) return halt(); spin = true; last = null; c("spin").setAttribute("aria-pressed", "true"); c("spin").textContent = "❚❚ Stop"; api.loop((t) => { yaw += last == null ? 0 : Math.min(60, t - last) * 0.00045; last = t; look(); return spin; }); });
      let q0; hit.addEventListener("pointerdown", (ev) => { halt(); hit.setPointerCapture(ev.pointerId); q0 = [ev.clientX, ev.clientY, yaw, pit]; }); hit.addEventListener("pointermove", (ev) => { if (!hit.hasPointerCapture(ev.pointerId)) return; yaw = q0[2] - (ev.clientX - q0[0]) * 0.01; pit = Math.max(-1.4, Math.min(1.4, q0[3] + (ev.clientY - q0[1]) * 0.01)); look(); });
      hit.addEventListener("keydown", (ev) => { const m = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] }[ev.key]; if (!m) return; ev.preventDefault(); ev.stopPropagation(); halt(); yaw += m[0]; pit = Math.max(-1.4, Math.min(1.4, pit + m[1])); look(); });
      [az, el].forEach((e) => e.addEventListener("input", draw)); c.all("sh").forEach((b) => b.addEventListener("click", () => shape(b.dataset.v))); api.reset = halt; shape("two");
    },
    // ---- the Fourier view: densities and their characteristic functions in closed form
    fmix(f, c, api) {
      const K = [1, 2, 3, 5], A = Object.fromEntries(K.map((k) => [k, phiMix(1.2, 0.35)(k)])), on = new Set([1]), COL = { 1: HUES[0], 2: HUES[2], 3: HUES[3], 5: HUES[5] };
      const top = plot(f, 50, 62, 290, 110, [-3.14, 3.14], [-0.7, 0.7]), pl = plot(f, 50, 212, 290, 140, [-3.14, 3.14], [-0.2, 0.65], [-2, 0, 2], [], "position $p$"), goal = pl.path("sgr-rest"), sum = pl.path("sgr-dir lj-nofill"), W4 = K.map((k) => { const e = top.path("lj-wave"); e.style.stroke = COL[k]; top.line(e, (x) => A[k] * Math.cos(k * x), -3.14, 3.14, 160); return e; });
      txt(f, 195, 44, "the waves that are on"); txt(f, 195, 200, "their sum"); txt(f, 560, 44, "the same thing, in the Fourier domain"); const sp = plot(f, 430, 75, 260, 240, [0, 5.6], [-0.8, 0.8], [1, 2, 3, 4, 5], [], "frequency $t$"), B4 = K.map((k) => mk(f, "rect", { x: sp.X(k) - 13, width: 26, rx: 3, style: "fill:" + COL[k] })), say = head(f, 360, 424); pl.line(goal, densMix(1.2, 0.35));
      const draw = () => { const L = K.filter((k) => on.has(k)), F = (x) => (1 + 2 * L.reduce((a, k) => a + A[k] * Math.cos(k * x), 0)) / 2 / Math.PI; pl.line(sum, F, -3.14, 3.14, 160); K.forEach((k, i) => { W4[i].style.display = on.has(k) ? "" : "none"; const h = on.has(k) ? sp.Y(0) - sp.Y(A[k]) : 0; set(B4[i], { y: h >= 0 ? sp.Y(0) - h : sp.Y(0), height: Math.abs(h) }); }); c.all("k").forEach((b) => b.setAttribute("aria-pressed", on.has(+b.dataset.v)));
        say(L.length + (L.length === 1 ? " wave" : " waves") + " in the mix", L.length === 0 ? "a flat line: no structure at all" : L.length === 4 ? "almost the two clusters (dashed)" : "dashed: the shape we are building"); };
      c.all("k").forEach((b) => b.addEventListener("click", () => { const k = +b.dataset.v; on.has(k) ? on.delete(k) : on.add(k); draw(); })); draw();
    },
    fmeas(f, c, api) {
      const DD = { two: [densMix(1.2, 0.35), phiMix(1.2, 0.35)], iso: [densMix(0, 1), phiMix(0, 1)] }, s = c("t"); let k = "two"; const pl = plot(f, 40, 75, 310, 250, [-3.5, 3.5], [-0.62, 0.62], [-2, 0, 2], [], "values $p$"), pos = pl.path("lj-plus"), neg = pl.path("sgr-err"), wv = pl.path("sgr-rest"), dn = pl.path("sgr-ecf");
      const pr = plot(f, 430, 75, 255, 250, [0, 5], [-1, 1], [0, 1, 2, 3, 4, 5], [-1, 0, 1], "frequency $t$"), rest = pr.path("sgr-rest"), ln = pr.path("sgr-dir lj-nofill"), dot = mk(f, "circle", { r: 8, class: "sgr-tip" }), say = head(f, 360, 424); key(f, { x: 40, list: [["sgr-ecf", "density"], ["sgr-rest", "wave"]] }, 46); txt(f, 557, 46, "the area, for every $t$");
      const draw = () => { const t = +s.value / 100, [D, F] = DD[k], g = (x) => D(x) * Math.cos(t * x), v = F(t); fill(pos, pl, (x) => Math.max(0, g(x))); fill(neg, pl, (x) => Math.min(0, g(x))); pl.line(wv, (x) => 0.5 * Math.cos(t * x), -3.5, 3.5, 240); pl.line(dn, D, -3.5, 3.5, 160); pr.line(rest, F); pr.line(ln, F, 0, Math.max(t, 0.001)); set(dot, { cx: pr.X(t), cy: pr.Y(v) }); c.out("t", t.toFixed(2)); c.all("sh").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === k)); api.page.dataset.state = JSON.stringify([k, t, +v.toFixed(4)]);
        say("$φ(t) = " + num(Math.abs(v) < 0.005 ? "0.00" : v.toFixed(2)) + "$", t < 0.02 ? "no wave yet: the whole area, which is 1" : v < -0.25 ? "the humps sit in the valleys of the wave" : v > 0.15 ? (k === "two" && t > 3 ? "the humps sit on the next crests" : "mostly plus: a slow wave fits") : "plus and minus nearly cancel"); };
      s.addEventListener("input", draw); c.all("sh").forEach((b) => b.addEventListener("click", () => { k = b.dataset.v; draw(); })); draw();
    },
    fbatch(f, c, api) {
      seed = 77; const V = Array.from({ length: 400 }, gauss), s = c("n"), pl = plot(f, 40, 90, 290, 190, [-3.5, 3.5], [0, 0.45], [-2, 0, 2], [], "values $p$"), dn = pl.path("sgr-curve"), rug = mk(f, "path", { class: "lj-spike" }), pr = plot(f, 420, 75, 270, 230, [0, 8], [-1, 1], [0, 2, 4, 6, 8], [-1, 0, 1], "frequency $t$"), band = mk(f, "rect", { x: pr.X(0), width: 270, class: "lj-band" }), tr = pr.path("sgr-curve"), ln = pr.path("sgr-ecf"), say = head(f, 360, 412);
      pl.line(dn, densMix(0, 1)); pr.line(tr, phiMix(0, 1)); txt(f, 185, 64, "each value is a spike"); key(f, { x: 420, list: [["sgr-ecf", "batch"], ["sgr-curve", "true curve"]] }, 46);
      const draw = () => { const n = +s.value, v = V.slice(0, n), e = 1 / Math.sqrt(n), h = Math.max(22, 90 / Math.sqrt(n)); rug.setAttribute("d", v.map((x) => { const X = pl.X(Math.max(-3.5, Math.min(3.5, x))).toFixed(1); return `M${X} 280V${(280 - h).toFixed(1)}`; }).join("")); rug.style.opacity = Math.max(0.25, Math.min(1, 6 / Math.sqrt(n))); pr.line(ln, (t) => ecf(v, t)[0], 0, 8, 170); set(band, { y: pr.Y(Math.min(1, e)), height: pr.Y(-Math.min(1, e)) - pr.Y(Math.min(1, e)) }); c.out("n", n);
        say(n + (n === 1 ? " value" : " values"), "shaded: noise of size about 1/√$B$ = " + e.toFixed(2)); }; s.addEventListener("input", draw); draw();
    },
    fwidth(f, c) {
      const s = c("s"), one = (x0, lab, t) => { txt(f, x0 + 140, 56, t); const p = plot(f, x0, 80, 280, 220, [-5, 5], [0, 1], [-4, -2, 0, 2, 4], [], lab); return [p, p.path("lj-plus"), p.path("sgr-rest"), p.path("sgr-ecf"), mk(f, "path", { class: "lj-gap" })]; }, L = one(50, "values $p$", "the density"), R = one(400, "frequency $t$", "its characteristic function"), say = head(f, 360, 412), G0 = (w) => (x) => Math.exp(-x * x / 2 / w / w);
      const draw = () => { const w = +s.value / 100; [[L, w], [R, 1 / w]].forEach(([[p, ar, rest, ln, bar], q]) => { fill(ar, p, G0(q)); p.line(rest, G0(1)); p.line(ln, G0(q), -5, 5, 200); const y = p.Y(Math.exp(-0.5)), b = Math.min(5, q); bar.setAttribute("d", `M${p.X(-b)} ${y}H${p.X(b)}`); }); c.out("s", w.toFixed(2)); say("spread " + w.toFixed(2) + "  →  spread $1/" + w.toFixed(2) + " = " + (1 / w).toFixed(2) + "$", Math.abs(w - 1) < 0.03 ? "both curves have the same shape" : w < 1 ? "narrow on the left, wide on the right" : "wide on the left, narrow on the right"); };
      s.addEventListener("input", draw); draw();
    },
    fgap(f, c, api) {
      const s = c("d"), pl = plot(f, 40, 90, 290, 200, [-3.5, 3.5], [0, 1.2], [-2, 0, 2], [], "values $p$"), ar = pl.path("lj-plus"), dn = pl.path("sgr-ecf"), span = mk(f, "path", { class: "lj-gap" }), pr = plot(f, 420, 75, 270, 230, [0, 6], [-1, 1], [0, 2, 4, 6], [-1, 0, 1], "frequency $t$"), g = pr.path("sgr-curve"), ln = pr.path("sgr-ecf"), z = mk(f, "circle", { r: 8, class: "sgr-tip" }), say = head(f, 360, 412); txt(f, 185, 56, "two clusters"); key(f, { x: 400, list: [["sgr-ecf", "clusters"], ["sgr-curve", "standard Gaussian"]] }, 46); pr.line(g, phiMix(0, 1));
      const draw = () => { const q = +s.value / 100, d = q / 2, D = densMix(d, 0.35), t0 = q ? Math.PI / q : 99; fill(ar, pl, D); pl.line(dn, D, -3.5, 3.5, 200); pr.line(ln, phiMix(d, 0.35), 0, 6, 200); span.setAttribute("d", q > 0.1 ? `M${pl.X(-d)} 76H${pl.X(d)}` : ""); z.style.display = t0 <= 6 ? "" : "none"; set(z, { cx: pr.X(Math.min(6, t0)), cy: pr.Y(0) }); c.out("d", q.toFixed(2)); api.page.dataset.state = JSON.stringify([q, +t0.toFixed(3)]);
        t0 <= 6 ? say("first zero at $t = π / " + q.toFixed(2) + " = " + t0.toFixed(2) + "$", q < 0.95 ? "the two humps still overlap" : "a larger gap moves the zero to the left") : say("one hump, no ripple", "the curve fades without crossing 0"); };
      s.addEventListener("input", draw); draw();
    },
    fback(f, c, api) {
      const s = c("c"), D = densMix(1.2, 0.35), F = phiMix(1.2, 0.35), pl = plot(f, 40, 75, 290, 230, [-10, 10], [-1, 1], [-10, -5, 0, 5, 10], [], "frequency $t$"), win = mk(f, "rect", { y: 75, height: 230, class: "lj-band" }), rest = pl.path("sgr-rest"), ln = pl.path("sgr-ecf"), pr = plot(f, 410, 75, 285, 230, [-3.5, 3.5], [-0.15, 0.75], [-2, 0, 2], [], "values $p$"), goal = pr.path("sgr-rest"), re = pr.path("sgr-dir lj-nofill"), say = head(f, 360, 412); txt(f, 185, 50, "the waves we keep"); txt(f, 552, 50, "the density they rebuild"); pl.line(rest, F, -10, 10, 240); pr.line(goal, D, -3.5, 3.5, 160);
      const N = 200, draw = () => { const T = +s.value / 10, h = T / N, back = (x) => { let a = 0; for (let i = 0; i <= N; i++) a += (i % N ? 1 : 0.5) * F(i * h) * Math.cos(i * h * x); return a * h / Math.PI; }; pr.line(re, back, -3.5, 3.5, 160); pl.line(ln, F, -T, T, 200); set(win, { x: pl.X(-T), width: pl.X(T) - pl.X(-T) }); let e = 0; for (let x = -3.5; x <= 3.5; x += 0.05) e = Math.max(e, Math.abs(back(x) - D(x))); c.out("c", T.toFixed(1)); api.page.dataset.state = JSON.stringify([T, +e.toFixed(4)]);
        say("frequencies up to " + T.toFixed(1), T < 0.05 ? "nothing kept, nothing rebuilt" : back(0) > 0.9 * back(1.2) ? "one broad bump, the gap is missing" : e > 0.02 ? "the two clusters are back, with small wiggles" : "rebuilt almost exactly"); };
      s.addEventListener("input", draw); draw();
    },
    fsame(f, c, api) {
      const s = c("d"), a1 = plot(f, 40, 62, 290, 100, [-5, 5], [0, 0.42]), a2 = plot(f, 400, 62, 290, 100, [-5, 5], [-1, 1]), H = 0.7, b1 = plot(f, 40, 210, 290, 110, [-5, 5], [0, H], [-4, -2, 0, 2, 4], [], "values $p$"), b2 = plot(f, 400, 210, 290, 110, [-5, 5], [0, H], [-4, -2, 0, 2, 4], [], "frequency $t$");
      const g1 = a1.path("sgr-curve"), l1 = a1.path("sgr-ecf"), g2 = a2.path("sgr-curve"), l2 = a2.path("sgr-ecf"), e1 = b1.path("sgr-err"), e2 = b2.path("sgr-err"), say = head(f, 360, 412); txt(f, 185, 44, "blurred densities"); txt(f, 545, 44, "characteristic functions"); txt(f, 185, 196, "squared gap"); txt(f, 545, 196, "squared gap × weight"); const R = Math.SQRT1_2, N01 = densMix(0, Math.sqrt(1.5)), E = phiMix(0, 1); a1.line(g1, N01); a2.line(g2, E);
      const area = (F) => { let a = 0; for (let i = 0; i <= 1600; i++) a += F(-8 + i * 0.01) * 0.01; return a; };
      const draw = () => { const d = +s.value / 200, v = 0.35, D = densMix(d, Math.hypot(v, R)), F = phiMix(d, v), q1 = (x) => 2 * Math.PI * (D(x) - N01(x)) ** 2, q2 = (t) => (F(t) - E(t)) ** 2 * gt(t), A = area(q1), C = area(q2); a1.line(l1, D); a2.line(l2, F); fill(e1, b1, q1); fill(e2, b2, q2); c.out("d", (2 * d).toFixed(2)); api.page.dataset.state = JSON.stringify([d, A, C, Math.max(...Array.from({ length: 101 }, (_, i) => Math.max(q1(i / 20), q2(i / 20))))]); say("area " + A.toFixed(3) + "  =  area " + C.toFixed(3), A < 0.06 ? "closest to the Gaussian, yet not equal" : "the same number in both domains"); };
      s.addEventListener("input", draw); draw();
    },
    // ---- characteristic function
    wave(f, c) {
      const sp = c("p"), st = c("t"), cx = 170, cy = 190, R = 115; mk(f, "circle", { class: "vx-sph", cx, cy, r: R }); mk(f, "path", { class: "vx-axis", d: `M${cx - 135} ${cy}H${cx + 135}M${cx} ${cy - 135}V${cy + 135}` }); const arc = mk(f, "path", { class: "sgr-ecf" }), arm = mk(f, "path", { class: "sgr-arm" }), drop = mk(f, "path", { class: "lj-link" }), sh = mk(f, "path", { class: "sgr-dir" }), dot = mk(f, "circle", { r: 9, class: "sgr-pt is-one" });
      const pl = plot(f, 410, 75, 270, 230, [0, 5], [-1, 1], [0, 1, 2, 3, 4, 5], [-1, 0, 1], "frequency $t$"), rest = pl.path("sgr-rest"), ln = pl.path("sgr-curve"), tip = mk(f, "circle", { r: 8, class: "sgr-tip" }), a = txt(f, 170, 356, "", "vx-lab is-b"), b = txt(f, 170, 384), say = head(f, 545, 388);
      const draw = () => { const p = +sp.value / 10, t = +st.value / 100, q = p * t, x = cx + R * Math.cos(q), y = cy - R * Math.sin(q); set(arm, { d: `M${cx} ${cy}L${x} ${y}` }); set(dot, { cx: x, cy: y }); set(drop, { d: `M${x} ${y}V${cy}` }); set(sh, { d: `M${cx} ${cy}H${x}` });
        set(arc, { d: "M" + Array.from({ length: 80 }, (_, i) => { const u = q * i / 79, r = 26 + Math.abs(u) * 1.6; return (cx + r * Math.cos(u)).toFixed(1) + " " + (cy - r * Math.sin(u)).toFixed(1); }).join("L") }); pl.line(rest, (u) => Math.cos(p * u), 0, 5, 200); pl.line(ln, (u) => Math.cos(p * u), 0, t, 200); set(tip, { cx: pl.X(t), cy: pl.Y(Math.cos(q)) });
        c.out("p", num(p.toFixed(1))); c.out("t", t.toFixed(2)); math(a, "angle $tp = " + t.toFixed(2) + " × " + (p < 0 ? "(" + num(p.toFixed(1)) + ")" : p.toFixed(1)) + " = " + num(+q.toFixed(3)) + "$"); math(b, "in radians; a full turn is $2π ≈ 6.28$"); say("$\"cos\"(tp) = " + num(Math.cos(q).toFixed(2)) + "$", Math.abs(p) < 0.05 ? "a value of 0 never turns" : "larger values turn faster"); };
      sp.addEventListener("input", draw); st.addEventListener("input", draw); draw();
    },
    average(f, c) {
      const st = c("t"), cx = 170, cy = 190, R = 115, N = { 2: [5, 75], 5: [4, 22, 48, 70, 90], 20: Array.from({ length: 20 }, (_, i) => Math.round(2 + i * 4.8)), 96: base.map((_, i) => i) }; let n = 2;
      mk(f, "circle", { class: "vx-sph", cx, cy, r: R }); mk(f, "path", { class: "vx-axis", d: `M${cx - 135} ${cy}H${cx + 135}M${cx} ${cy - 135}V${cy + 135}` }); const arms = mk(f, "g"), P = pts(f, B, 6), m = mk(f, "path", { class: "sgr-dir" }), tip = mk(f, "circle", { r: 9, class: "sgr-tip" }); txt(f, 170, 360, "blue: the wrapped values"); txt(f, 170, 384, "orange: their average $φ̂(t)$");
      const pl = plot(f, 410, 75, 270, 230, [0, 5], [-1, 1], [0, 1, 2, 3, 4, 5], [-1, 0, 1], "frequency $t$"), faint = mk(f, "g"), ln = pl.path("sgr-dir lj-nofill"), dot = mk(f, "circle", { r: 8, class: "sgr-tip" }), say = head(f, 545, 388); txt(f, 545, 50, "real part of the average");
      const vals = () => N[n].map((i) => base[i]);
      const shape = () => { const v = vals(); faint.replaceChildren(); v.slice(0, 20).forEach((p) => pl.line(mk(faint, "path", { class: "lj-faint" }), (u) => Math.cos(p * u), 0, 5, 160)); pl.line(ln, (u) => ecf(v, u)[0], 0, 5, 200); P.forEach((e, i) => { e.style.display = i < v.length ? "" : "none"; }); c.all("n").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.v === n)); draw(); };
      const draw = () => { const v = vals(), t = +st.value / 100, [x, y] = ecf(v, t); arms.replaceChildren(); v.forEach((p, i) => { const X = cx + R * Math.cos(p * t), Y = cy - R * Math.sin(p * t); P[i].style.transform = `translate(${X}px,${Y}px)`; if (n < 20) mk(arms, "path", { class: "sgr-arm", d: `M${cx} ${cy}L${X} ${Y}` }); });
        set(m, { d: `M${cx} ${cy}L${cx + R * x} ${cy - R * y}` }); set(tip, { cx: cx + R * x, cy: cy - R * y }); set(dot, { cx: pl.X(t), cy: pl.Y(x) }); c.out("t", t.toFixed(2)); say("$φ̂(t) = " + cplx(x, y) + "$", n < 20 ? "few values: the waves do not cancel for good" : "many values: the waves cancel, a smooth bump remains"); };
      st.addEventListener("input", draw); c.all("n").forEach((b) => b.addEventListener("click", () => { n = +b.dataset.v; shape(); })); shape();
    },
    shift(f, c) {
      const s = c("m"), cx = 170, cy = 190, R = 115; mk(f, "circle", { class: "vx-sph", cx, cy, r: R }); mk(f, "path", { class: "vx-axis", d: `M${cx - 135} ${cy}H${cx + 135}M${cx} ${cy - 135}V${cy + 135}` }); const P = pts(f, B, 5), m = mk(f, "path", { class: "sgr-dir" }), tip = mk(f, "circle", { r: 9, class: "sgr-tip" }); txt(f, 326, 195, "real"); txt(f, 170, 44, "imaginary"); txt(f, 170, 356, "the values wrapped at $t = 1$");
      key(f, { x: 420, list: [["sgr-ecf", "real"], ["sgr-ecf is-im", "imaginary"]] }, 46); const pl = plot(f, 410, 80, 270, 225, [-5, 5], [-1, 1], [-5, 0, 5], [-1, 0, 1], "frequency $t$"), a = pl.path("sgr-ecf"), b = pl.path("sgr-ecf is-im"), say = head(f, 360, 412);
      const draw = () => { const q = +s.value / 100, v = base.map((x) => x + q), [x, y] = ecf(v, 1); P.forEach((e, i) => { e.style.transform = `translate(${cx + R * Math.cos(v[i])}px,${cy - R * Math.sin(v[i])}px)`; }); set(m, { d: `M${cx} ${cy}L${cx + R * x} ${cy - R * y}` }); set(tip, { cx: cx + R * x, cy: cy - R * y }); pl.line(a, (t) => ecf(v, t)[0]); pl.line(b, (t) => ecf(v, t)[1]);
        c.out("m", num(q.toFixed(2))); say("$φ̂(1) = " + cplx(x, y) + "$", Math.abs(q) < 0.05 ? "centered at 0: up and down cancel, no imaginary part" : "the arrow turns with the mean, its length stays the same"); };
      s.addEventListener("input", draw); draw();
    },
    smooth(f, c) {
      const s = c("x"), V = [-1.75, -1.2, -0.85, -0.5, -0.3, 0.1, 0.25, 0.55, 0.9, 1.25, 1.6], ax = plot(f, 50, 80, 270, 200, [-2.8, 2.8], [0, 4], [-2, 0, 2], [0, 2, 4], "the values"), bars = Array.from({ length: 8 }, (_, i) => mk(f, "rect", { class: "sgr-bar", x: ax.X(-2.8 + i * 0.7) + 1, width: 270 / 8 - 2 })), rug = pts(f, 12, 5); rug[11].classList.add("is-one"); set(rug[11], { r: 8 });
      txt(f, 185, 56, "histogram of 12 values"); txt(f, 555, 56, "as the black value moves"); const pl = plot(f, 430, 80, 250, 200, [-2.8, 2.8], [0, 1], [-2, 0, 2], [], "its position"), h = pl.path("sgr-curve"), g = pl.path("sgr-ecf"), d1 = mk(f, "circle", { r: 7, class: "sgr-tip" }), d2 = mk(f, "circle", { r: 7, class: "sgr-knot" }); key(f, { x: 90, list: [["sgr-curve", "height of the bar from 0 to 0.7"], ["sgr-ecf", "real part at $t = 1$"]] }, 372); const say = head(f, 360, 412);
      const inb = (x) => (x >= 0 && x < 0.7 ? 1 : 0), H = (x) => (V.filter(inb).length + inb(x)) / 5, C = (x) => ecf([...V, x], 1)[0]; pl.line(h, H, -2.8, 2.8, 561); pl.line(g, C);
      const draw = () => { const x = +s.value / 100, v = [...V, x], n = new Array(8).fill(0); v.forEach((u) => { n[Math.min(7, Math.floor((u + 2.8) / 0.7 + 1e-9))]++; }); bars.forEach((b, i) => set(b, { y: ax.Y(n[i]), height: 280 - ax.Y(n[i]) })); rug.forEach((e, i) => { e.style.transform = `translate(${ax.X(v[i])}px,280px)`; }); set(d1, { cx: pl.X(x), cy: pl.Y(H(x)) }); set(d2, { cx: pl.X(x), cy: pl.Y(C(x)) }); c.out("x", num(x.toFixed(2))); say("the bar jumps, the wave glides", "a jump has no useful gradient; a glide has one almost everywhere"); };
      s.addEventListener("input", draw); draw();
    },
    // ---- Epps-Pulley
    gap(f, c) {
      const s = c("t"), v = base.map((x) => x * 0.45), pl = plot(f, 70, 70, 590, 250, [-5, 5], [0, 1], [-5, -2.5, 0, 2.5, 5], [0, 1], "frequency $t$"), a = pl.path("sgr-curve"), b = pl.path("sgr-ecf"), m = mk(f, "path", { class: "lj-gap" }), p = mk(f, "circle", { r: 7, class: "sgr-knot" }), q = mk(f, "circle", { r: 7, class: "sgr-tip" }), say = head(f, 365, 404); key(f, { x: 180, list: [["sgr-ecf", "the batch"], ["sgr-curve", "standard Gaussian"]] }); pl.line(a, gt); pl.line(b, (t) => ecf(v, t)[0]);
      const draw = () => { const t = +s.value / 100, x = ecf(v, t)[0]; set(m, { d: `M${pl.X(t)} ${pl.Y(x)}V${pl.Y(gt(t))}` }); set(p, { cx: pl.X(t), cy: pl.Y(x) }); set(q, { cx: pl.X(t), cy: pl.Y(gt(t)) }); c.out("t", num(t.toFixed(2))); const u = x.toFixed(2), w = gt(t).toFixed(2); say("$φ̂(t) − e^{−t²/2} = " + num(u) + " − " + w + " = " + num((u - w).toFixed(2)) + "$", Math.abs(t) < 0.3 ? "near 0 every curve starts at 1, so there is no gap" : "the gap at this frequency"); }; s.addEventListener("input", draw); draw();
    },
    square(f, c) {
      const s = c("t"), v = base.map((x) => x * 1.1 + 0.5), pl = plot(f, 70, 70, 590, 250, [-5, 5], [-0.4, 0.4], [-5, -2.5, 0, 2.5, 5], [-0.4, 0, 0.4], "frequency $t$"), E = (t) => { const [x, y] = ecf(v, t); return [x - gt(t), y]; }, sq = pl.path("sgr-err"), a = pl.path("sgr-ecf"), b = pl.path("sgr-ecf is-im"), m = mk(f, "path", { class: "lj-gap" }), say = head(f, 365, 404); key(f, { x: 96, list: [["sgr-ecf", "real gap"], ["sgr-ecf is-im", "imaginary gap"], ["lj-thick", "squared size"]] });
      pl.line(a, (t) => E(t)[0]); pl.line(b, (t) => E(t)[1]); pl.line(sq, (t) => { const e = E(t); return e[0] ** 2 + e[1] ** 2; });
      const draw = () => { const t = +s.value / 100, [x, y] = E(t), r = x * x + y * y; set(m, { d: `M${pl.X(t)} ${pl.Y(0)}V${pl.Y(r)}` }); c.out("t", num(t.toFixed(2))); const u = +x.toFixed(2), w = +y.toFixed(2); say("$(" + num(u.toFixed(2)) + ")^{2} + (" + num(w.toFixed(2)) + ")^{2} = " + (u * u + w * w).toFixed(2) + "$", "never negative, so gaps cannot cancel each other"); }; s.addEventListener("input", draw); draw();
    },
    weight(f, c) {
      const pl = plot(f, 70, 70, 590, 250, [-5, 5], [0, 0.06], [-5, -2.5, 0, 2.5, 5], [], "frequency $t$"), L = Array.from({ length: 12 }, () => pl.path("lj-faint is-strong")), w = pl.path("sgr-rest"), say = head(f, 365, 404); key(f, { x: 130, list: [["lj-faint is-strong", "squared gap of 12 Gaussian batches"], ["sgr-rest", "weight"]] }); let on = false, D;
      const fresh = () => { D = L.map(() => Array.from({ length: 64 }, gauss)); draw(); };
      const draw = () => { L.forEach((e, i) => pl.line(e, (t) => { const [x, y] = ecf(D[i], t); return ((x - gt(t)) ** 2 + y * y) * (on ? gt(t) : 1); }, -5, 5, 101)); pl.line(w, (t) => 0.055 * gt(t)); w.style.opacity = on ? 1 : 0.25; c.all("w").forEach((b) => b.setAttribute("aria-pressed", (b.dataset.v === "on") === on)); say(on ? "with the weight, the edges go quiet" : "without a weight, noise at every high frequency", "all 12 batches really are Gaussian, 64 values each"); };
      c.all("w").forEach((b) => b.addEventListener("click", () => { on = b.dataset.v === "on"; draw(); })); c("new").addEventListener("click", fresh); fresh();
    },
    sum(f, c) {
      const s = c("n"), v = base.map((x) => x * 0.45), E = (t) => { const [x, y] = ecf(v, t); return ((x - gt(t)) ** 2 + y * y) * gt(t); }, pl = plot(f, 70, 70, 590, 250, [-5, 5], [0, 0.11], [-5, -2.5, 0, 2.5, 5], [], "frequency $t$"), tr = mk(f, "g"), ln = pl.path("sgr-curve"), kn = mk(f, "g"), say = head(f, 365, 404); key(f, { x: 130, list: [["sgr-curve", "squared gap × weight"], ["lj-thick", "the slices that are added"]] }); pl.line(ln, E, -5, 5, 241);
      const area = (n) => { let a = 0; for (let i = 0; i < n; i++) a += E(-5 + 10 * i / (n - 1)) * (i % (n - 1) ? 1 : 0.5); return a * 10 / (n - 1); }, ref = area(401);
      const draw = () => { const n = +s.value, x = (i) => -5 + 10 * i / (n - 1); tr.replaceChildren(); kn.replaceChildren(); for (let i = 0; i < n; i++) { if (i) mk(tr, "path", { class: "lj-trap", d: `M${pl.X(x(i - 1))} ${pl.Y(0)}V${pl.Y(E(x(i - 1)))}L${pl.X(x(i))} ${pl.Y(E(x(i)))}V${pl.Y(0)}Z` }); mk(kn, "circle", { class: "sgr-knot", r: 5, cx: pl.X(x(i)), cy: pl.Y(E(x(i))) }); } const a = area(n); c.out("n", n); say("$\"area\" = " + a.toFixed(3) + "$, exact $" + ref.toFixed(3) + "$", n === 17 ? "the 17 points LeJEPA uses are enough" : Math.abs(a - ref) > 0.02 * ref ? "too few slices: the area is off" : "more points barely change it"); }; s.addEventListener("input", draw); draw();
    },
    batch(f, c) {
      const s = c("b"), pl = plot(f, 90, 70, 560, 250, [0, 1024], [0, 90], [0, 256, 512, 768, 1024], [0, 30, 60, 90], "batch size $B$"), a = pl.path("sgr-curve"), b = pl.path("sgr-ecf"), p = mk(f, "circle", { r: 8, class: "sgr-knot" }), q = mk(f, "circle", { r: 8, class: "sgr-tip" }), say = head(f, 370, 404); key(f, { x: 180, list: [["sgr-ecf", "two clusters"], ["sgr-curve", "true Gaussian"]] });
      // expected score of a sample of size n: n ∫|φ−g|²w + ∫(1−|φ|²)w
      const N = Array.from({ length: 201 }, (_, i) => -5 + i * 0.05), phi = (t) => Math.cos(0.95 * t) * Math.exp(-0.04875 * t * t), I = (h) => N.reduce((u, t) => u + h(t) * gt(t) * 0.05, 0), D2 = I((t) => (phi(t) - gt(t)) ** 2), K2 = I((t) => 1 - phi(t) ** 2), K1 = I((t) => 1 - gt(t) ** 2);
      pl.line(a, () => K1, 0, 1024, 2); pl.line(b, (n) => n * D2 + K2, 0, 1024, 2);
      const draw = () => { const n = 2 ** +s.value, t = n * D2 + K2; set(p, { cx: pl.X(n), cy: pl.Y(t) }); set(q, { cx: pl.X(n), cy: pl.Y(K1) }); c.out("b", n); say("two clusters $T = " + t.toFixed(1) + "$, Gaussian $T = " + K1.toFixed(1) + "$", n < 40 ? "a small batch: the two are hard to tell apart" : "average scores; the evidence grows with the batch"); }; s.addEventListener("input", draw); draw();
    },
    // ---- gradient descent on SIGReg itself. The whole run is computed once with a small step size; playback moves at an even pace for the eye
    descend(f, c, api) {
      const N = 72, STEPS = 320, LR = 0.1, M = 8, S = 62, CX = 190, CY = 215, runs = {}, start = { point: (i) => [1.35 + 0.1 * ISO[i][0], 1.05 + 0.1 * ISO[i][1]], line: (i) => { const x = 1.5 * (2 * (i + 0.5) / N - 1), y = 0.06 * ISO[i][1]; return [x * 0.88 - y * 0.47, x * 0.47 + y * 0.88]; }, two: (i) => [(i < N / 2 ? -1.55 : 1.55) + 0.17 * ISO[i][0], (i < N / 2 ? -0.5 : 0.5) + 0.17 * ISO[i][1]] };
      const mean = (Z) => { let a = 0; for (let m = 0; m < 24; m++) a += score(project(Z, Math.PI * m / 24)); return a / 24; };
      const solve = (k) => { if (runs[k]) return runs[k]; seed = 21; let Z = Array.from({ length: N }, (_, i) => start[k](i)); const H = [Z], L = [mean(Z)], A = [0], D = [];
        for (let n = 1; n <= STEPS; n++) { const g = Z.map(() => [0, 0]), dirs = []; for (let m = 0; m < M; m++) { const th = rnd() * Math.PI, ca = Math.cos(th), sa = Math.sin(th), p = project(Z, th); dirs.push(th);
            T17.forEach((t, j) => { if (!t) return; const cs = p.map((x) => Math.cos(t * x)), sn = p.map((x) => Math.sin(t * x)), C = cs.reduce((a, b) => a + b, 0) / N, Q = sn.reduce((a, b) => a + b, 0) / N, w = W[j] * G[j] * 2 * t / M; for (let i = 0; i < N; i++) { const q = w * (Q * cs[i] - (C - G[j]) * sn[i]); g[i][0] += q * ca; g[i][1] += q * sa; } }); }
          const Y = Z.map((z, i) => [z[0] - LR * g[i][0], z[1] - LR * g[i][1]]); A.push(A[n - 1] + Y.reduce((a, z, i) => a + Math.hypot(z[0] - Z[i][0], z[1] - Z[i][1]), 0) / N); Z = Y; H.push(Z); D.push(dirs); L.push(mean(Z)); }
        const end = A[STEPS]; return (runs[k] = { H, L, D, pace: A.map((a, n) => 0.75 * a / end + 0.25 * n / STEPS) }); };
      rings(f, CX, CY, S); const rays = mk(f, "g"), ghost = Array.from({ length: N }, () => mk(f, "circle", { r: 3.5, class: "lj-ghost" })), trail = Array.from({ length: N }, () => mk(f, "path", { class: "lj-trail" })), P = pts(f, N, 5.5), s = c("u");
      for (let i = 0; i < N; i++) { const col = `color-mix(in oklab, #2b62a8 ${100 - 100 * i / (N - 1)}%, #e0701a)`; P[i].style.fill = col; trail[i].style.stroke = col; }
      const LG = Math.log10, pl = plot(f, 450, 90, 232, 220, [0, STEPS], [-1, 2], [0, 160, 320], [], "training step"), ln = pl.path("sgr-ecf"), faint = pl.path("sgr-rest"), dot = mk(f, "circle", { r: 7, class: "sgr-tip" }), say = head(f, 566, 396); [[2, "100"], [1, "10"], [0, "1"], [-1, "0.1"]].forEach(([v, t]) => txt(f, 441, pl.Y(v) + 5, t, "vx-tick", "end")); txt(f, 566, 62, "$\"SIGReg\"$, log scale"); txt(f, CX, 404, "gray: where each embedding started");
      let k = "point", R, order; const y = (v) => pl.Y(Math.max(-1, LG(Math.max(v, 1e-3))));
      const draw = () => { const u = +s.value / 1000; let n = R.pace.findIndex((v) => v >= u - 1e-9); if (n < 0 || u >= 1) n = STEPS; const Z = R.H[n]; P.forEach((e, i) => { e.style.transform = `translate(${(CX + S * Z[order[i]][0]).toFixed(1)}px,${(CY - S * Z[order[i]][1]).toFixed(1)}px)`; });
        const J = Array.from({ length: 25 }, (_, q) => Math.round(n * (q / 24) ** 1.6)); trail.forEach((e, i) => e.setAttribute("d", "M" + J.map((j) => (CX + S * R.H[j][order[i]][0]).toFixed(1) + " " + (CY - S * R.H[j][order[i]][1]).toFixed(1)).join("L")));
        rays.replaceChildren(); if (n < STEPS) R.D[n].forEach((th) => mk(rays, "path", { class: "lj-ray is-soft", d: `M${CX - 170 * Math.cos(th)} ${CY + 170 * Math.sin(th)}L${CX + 170 * Math.cos(th)} ${CY - 170 * Math.sin(th)}` }));
        ln.setAttribute("d", "M" + R.L.slice(0, n + 1).map((v, j) => pl.X(j).toFixed(1) + " " + y(v).toFixed(1)).join("L")); set(dot, { cx: pl.X(n), cy: y(R.L[n]) }); c.out("u", n); api.page.dataset.state = JSON.stringify([k, n, +R.L[n].toFixed(3)]);
        say("$\"SIGReg\" = " + (R.L[n] < 1 ? R.L[n].toFixed(2) : R.L[n].toFixed(1)) + "$", n === 0 ? { point: "collapsed: almost one point", line: "stretched: almost a line", two: "two clusters with a gap" }[k] : u < 0.45 ? { point: "the points push apart", line: "the line opens up", two: "the gap starts to fill" }[k] : u < 0.97 ? "the cloud becomes round" : "spread evenly, like the target"); };
      const shape = (q) => { api.stop(); k = q; R = solve(k); order = R.H[0].map((z, i) => i).sort((a, b) => R.H[STEPS][a][0] - R.H[STEPS][b][0]); if (k !== "point") order.sort((a, b) => R.H[0][a][0] - R.H[0][b][0]); R.H[0].forEach((z, i) => set(ghost[i], { cx: CX + S * z[0], cy: CY - S * z[1] })); faint.setAttribute("d", "M" + R.L.map((v, j) => pl.X(j).toFixed(1) + " " + y(v).toFixed(1)).join("L")); c.all("s0").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === k)); s.value = 0; draw(); };
      const play = () => { let t0; if (+s.value >= 1000) s.value = 0; const from = +s.value; api.loop((t) => { t0 ??= t; const v = from + (t - t0) / 10; s.value = Math.min(1000, v); draw(); return v < 1000; }); };
      c.all("s0").forEach((b) => b.addEventListener("click", () => { shape(b.dataset.v); play(); })); c("run").addEventListener("click", play); s.addEventListener("input", () => { api.stop(); draw(); }); api.reset = () => { api.stop(); if (R) { s.value = 0; draw(); } }; shape("point");
    },
    // ---- trade-off: a tiny linear encoder trained with the LeJEPA loss
    train0(f, c, api) { tiny(f, c, api, 0); },
    train1(f, c, api) { tiny(f, c, api, 1); },
    trainl(f, c, api) { tiny(f, c, api, null); },
  };

  // eight draggable views of one patch
  function views(f, c, api, bars) {
    let who = "g", raf = 0;
    const svg = f.ownerSVGElement, Z = [[150, 120], [250, 210], [70, 90], [110, 300], [200, 60], [330, 100], [350, 260], [240, 330]], L = Z.map(() => mk(f, "path", { class: "lj-link" })), seg = mk(f, "path", { class: "lj-seg" }), mu = mk(f, "path", { class: "lj-mu", d: "M0-13l13 13l-13 13l-13-13Z" });
    const P = Z.map((z, i) => mk(f, "circle", { r: i < 2 ? 12 : 10, class: "sgr-pt lj-drag " + (i < 2 ? "is-vg" : "is-vl"), tabindex: 0, role: "button", "aria-label": (i < 2 ? "global" : "local") + " view " + (i + 1) + ", drag or use the arrow keys" }));
    const Z0 = Z.map((z) => [...z]); txt(f, 210, 400, "drag any view"); const say = head(f, 560, bars ? 388 : 170); let R = [];
    if (bars) { txt(f, 560, 46, "squared distance to the center"); R = Z.map((_, i) => mk(f, "rect", { x: 440, y: 66 + i * 32, height: 20, rx: 4, class: i < 2 ? "lj-vg" : "lj-vl" })); mk(f, "path", { class: "vx-axis", d: "M440 58V324" }); }
    else { txt(f, 560, 250, "green: global views"); txt(f, 560, 276, "orange: local views"); txt(f, 560, 302, "purple: the center"); }
    const draw = (moved) => { const N = who === "g" ? Z.slice(0, 2) : Z, m = [0, 1].map((a) => N.reduce((t, z) => t + z[a], 0) / N.length), D = Z.map((z) => ((z[0] - m[0]) ** 2 + (z[1] - m[1]) ** 2) / 10000); P.forEach((e, i) => set(e, { cx: Z[i][0], cy: Z[i][1] })); mu.style.transform = `translate(${m[0]}px,${m[1]}px)`; set(seg, { d: `M${Z[0]}L${Z[1]}` }); L.forEach((e, i) => set(e, { d: `M${Z[i]}L${m}`, style: bars || who === "all" ? "" : "display:none" })); seg.style.display = bars || who === "all" ? "none" : ""; R.forEach((r, i) => r.setAttribute("width", Math.min(250, 4 + D[i] * 50)));
      if (bars) say("$\"loss\" = " + (D.reduce((a, b) => a + b, 0) / 8).toFixed(2) + "$", typeof moved === "string" ? moved : "the mean of the 8 bars"); else if (who === "all") say("all 8 views pull the center", moved > 1 ? "a small crop just moved the target" : "not what LeJEPA does"); else say(moved == null ? "the center is halfway" : moved < 2 ? "the center follows" : "the center stays", moved == null ? "between the 2 global views" : moved < 2 ? "a global view defines it" : "a local view has no say in it"); };
    P.forEach((e, i) => { const to = (x, y) => { Z[i] = [Math.max(20, Math.min(400, x)), Math.max(20, Math.min(370, y))]; draw(i); };
      e.addEventListener("pointerdown", (ev) => { e.setPointerCapture(ev.pointerId); ev.preventDefault(); e.focus(); });
      e.addEventListener("pointermove", (ev) => { if (!e.hasPointerCapture(ev.pointerId)) return; const q = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(svg.getScreenCTM().inverse()); to(q.x, q.y); });
      e.addEventListener("keydown", (ev) => { const k = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[ev.key]; if (k) { to(Z[i][0] + k[0], Z[i][1] + k[1]); ev.preventDefault(); ev.stopPropagation(); } }); });
    if (bars) { const go = (to, note) => { cancelAnimationFrame(raf); const from = Z.map((z) => [...z]); let t0; const tick = (t) => { t0 ??= t; const u = Math.min(1, (t - t0) / 900), e = u * u * (3 - 2 * u); Z.forEach((z, i) => { Z[i] = [0, 1].map((a) => from[i][a] + (to[i][a] - from[i][a]) * e); }); draw(u < 1 ? null : note); if (u < 1) raf = requestAnimationFrame(tick); else raf = 0; }; raf = requestAnimationFrame(tick); };
      c("half").addEventListener("click", () => { if (raf) return; const m = [0, 1].map((a) => (Z[0][a] + Z[1][a]) / 2); go(Z.map((z) => [0, 1].map((a) => (z[a] + m[a]) / 2)), "half the distance, a quarter of the loss"); }); c("scatter").addEventListener("click", () => go(Z0)); P.forEach((e) => e.addEventListener("pointerdown", () => { cancelAnimationFrame(raf); raf = 0; })); }
    else { const pick = (v) => { who = v; c.all("who").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === v)); draw(); }; c.all("who").forEach((b) => b.addEventListener("click", () => pick(b.dataset.v))); return pick("g"); }
    draw();
  }

  // z = W x with x = (2 tissue features shared by the views, 2 stain features that change per view); Adam on (1−λ) prediction + λ SIGReg
  function tiny(f, c, api, fixed) {
    const P = 48, V = 8, STEPS = 480, LAM = [0, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 0.8, 1], s = fixed == null ? c("l") : null, lam = () => (fixed == null ? LAM[+s.value] : fixed);
    rings(f, 190, 205, 58); const els = Array.from({ length: P * V }, (_, i) => mk(f, "circle", { r: 3.6, class: "sgr-pt", style: (i / V | 0) < 8 ? "fill:" + HUES[i / V | 0] : "fill:#c3ccda" })); els.slice(0, 8 * V).forEach((e) => f.append(e));
    txt(f, 190, 394, "48 patches × 8 views; 8 patches in color"); const B2 = [["prediction loss", 76], ["SIGReg", 142]].map(([n, y]) => { txt(f, 430, y, n, "vx-cap", "start"); return txt(f, 690, y, "", "vx-lab is-b", "end"); });
    const bar = [["reads the tissue", 212, "lj-ok"], ["reads the stain", 278, "sgr-err"]].map(([n, y, k]) => { txt(f, 430, y, n, "vx-cap", "start"); mk(f, "rect", { x: 430, y: y + 10, width: 260, height: 16, rx: 5, class: "lj-track" }); return mk(f, "rect", { x: 430, y: y + 10, width: 0, height: 16, rx: 5, class: k }); }), say = head(f, 560, 360);
    let test, A, m1, m2, k;
    const fresh = () => Array.from({ length: P }, () => [gauss(), gauss()]), batch = (S) => S.flatMap(([a, b]) => Array.from({ length: V }, () => [a + 0.15 * gauss(), b + 0.15 * gauss(), gauss(), gauss()])), fwd = (X) => X.map((x) => [0, 1].map((r) => A[r].reduce((q, w, j) => q + w * x[j], 0)));
    const pred = (Z, g, w) => { let L = 0; for (let p = 0; p < P; p++) for (const a of [0, 1]) { const o = p * V, m = (Z[o][a] + Z[o + 1][a]) / 2; for (let v = 0; v < V; v++) { const e = Z[o + v][a] - m; L += e * e; if (g) { const q = 2 * w * e / P / V; g[o + v][a] += q; g[o][a] -= q / 2; g[o + 1][a] -= q / 2; } } } return L / P / V; };
    const sig = (Z, g, w, M = 6) => { let L = 0; for (let v = 0; v < V; v++) for (let m = 0; m < M; m++) { const th = (g ? rnd() : m / M) * Math.PI, ca = Math.cos(th), sa = Math.sin(th), p = []; for (let n = 0; n < P; n++) { const z = Z[n * V + v]; p.push(z[0] * ca + z[1] * sa); }
      for (let j = 0; j < 17; j++) { const t = T17[j], cs = p.map((x) => Math.cos(t * x)), sn = p.map((x) => Math.sin(t * x)), C = cs.reduce((a, b) => a + b, 0) / P, Sn = sn.reduce((a, b) => a + b, 0) / P; L += P * W[j] * G[j] * ((C - G[j]) ** 2 + Sn * Sn); if (g) { const q = w * W[j] * G[j] * 2 * t / M / V; for (let n = 0; n < P; n++) { const e = q * (Sn * cs[n] - (C - G[j]) * sn[n]); g[n * V + v][0] += e * ca; g[n * V + v][1] += e * sa; } } } } return L / M / V; };
    const step = () => { const X = batch(fresh()), Z = fwd(X), g = Z.map(() => [0, 0]), l = lam(); if (l < 1) pred(Z, g, 1 - l); if (l > 0) sig(Z, g, l); k++; const lr = 0.012 * (1 - 0.7 * k / STEPS);
      for (const r of [0, 1]) for (let j = 0; j < 4; j++) { let q = 0; for (let i = 0; i < X.length; i++) q += g[i][r] * X[i][j]; m1[r][j] = 0.9 * m1[r][j] + 0.1 * q; m2[r][j] = 0.99 * m2[r][j] + 0.01 * q * q; A[r][j] -= lr * (m1[r][j] / (1 - 0.9 ** k)) / (Math.sqrt(m2[r][j] / (1 - 0.99 ** k)) + 1e-8); } };
    const draw = () => { const Z = fwd(test), q = [0, 1].map((u) => Math.hypot(A[0][2 * u], A[1][2 * u], A[0][2 * u + 1], A[1][2 * u + 1])), L = pred(Z), G2 = sig(Z); place(els, Z, 190, 205, 58); B2[0].textContent = L.toFixed(2); B2[1].textContent = fmt(G2); bar.forEach((b, i) => b.setAttribute("width", Math.min(260, q[i] * 160).toFixed(1)));
      api.page.dataset.state = JSON.stringify([lam(), k, L, G2, ...q].map((v) => +v.toFixed(3)));
      say("step " + k + " of " + STEPS, k < STEPS ? (k ? "training the encoder" : "an untrained encoder mixes both") : q[0] + q[1] < 0.2 ? "collapsed: the encoder reads nothing" : q[1] > 0.35 * q[0] ? "spread out, but the views of a patch disagree" : "views agree, and the cloud is spread out"); };
    const reset = () => { api.stop(); seed = 9; test = batch(fresh()); A = [[0.34, 0.12, 0.42, -0.22], [-0.12, 0.3, 0.2, 0.42]]; m1 = A.map((r) => r.map(() => 0)); m2 = A.map((r) => r.map(() => 0)); k = 0; draw(); };
    c("run").addEventListener("click", () => { reset(); api.loop(() => { step(); draw(); return k < STEPS; }); }); if (s) { s.addEventListener("input", () => { c.out("l", lam()); reset(); }); c.out("l", lam()); } api.reset = reset; reset();
  }

  d.querySelectorAll(".vx-figbox text, .mpe-ctl span, .mpe-ctl button, .vx-steps button").forEach((e) => { if (!e.childElementCount && e.textContent.includes("$")) math(e, e.textContent); });
  const pages = [];
  d.querySelectorAll("[data-pg]").forEach((f) => {
    const page = f.closest(".vx-page"), c = (k) => page.querySelector('[data-c="' + k + '"]'); let raf = 0;
    c.all = (k) => [...page.querySelectorAll('[data-c="' + k + '"]')]; c.out = (k, v) => { page.querySelector('[data-o="' + k + '"]').textContent = v; };
    const api = { page, stop: () => cancelAnimationFrame(raf), loop: (fn) => { cancelAnimationFrame(raf); const tick = (now) => { if (d.open && !page.hidden && fn(now)) raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); } };
    PAGES[f.dataset.pg](f, c, api); pages.push(api);
  });
  // small screens: the readout moves out of the figure into normal text, and the figure is cropped to what is left
  d.querySelectorAll(".vx-page").forEach((page) => {
    const svg = page.querySelector(".vx-figbox > svg"), say = [...svg.querySelectorAll(".lj-say")], out = document.createElement("p"); out.className = "lj-read"; svg.after(out);
    const copy = () => out.replaceChildren(...say.filter((e) => e.textContent).flatMap((e) => { const t = document.createElement(e.classList.contains("is-b") ? "b" : "span"); t.append(...[...e.childNodes].map((n) => { if (n.nodeType === 3) return n.data; const q = document.createElement("span"); q.className = n.getAttribute("class"); q.textContent = n.textContent; return q; })); return [t, " "]; }));
    const low = Math.max(0, ...[...svg.querySelectorAll("text:not(.lj-say)")].map((t) => +t.getAttribute("y"))), fit = () => svg.setAttribute("viewBox", "0 0 720 " + (SMALL.matches ? (low > 300 ? low + 14 : 392) : 470));
    if (say.length) { copy(); const ob = new MutationObserver(copy); say.forEach((e) => ob.observe(e, { childList: true })); } else out.remove();
    fit(); SMALL.addEventListener("change", fit);
  });
  // ▶ sweeps the last slider of a page from end to end, for presenting hands-free
  d.querySelectorAll(".vx-page").forEach((page) => {
    const s = [...page.querySelectorAll('input[type="range"]')].pop(); if (!s || page.querySelector(".sgr-noplay, [data-c='run']")) return;
    const b = document.createElement("button"); let raf = 0; b.type = "button"; b.className = "lj-play"; s.before(b);
    const say = (on) => { b.textContent = on ? "❚❚" : "▶"; b.setAttribute("aria-label", on ? "Pause" : "Play the slider"); }, stop = () => { cancelAnimationFrame(raf); raf = 0; say(false); }; say(false);
    b.addEventListener("click", () => { if (raf) return stop(); const lo = +s.min, hi = +s.max, T = Math.max(4000, Math.min(7000, (hi - lo) / s.step * 500)); let t0, from = +s.value >= hi ? lo : +s.value; say(true);
      const tick = (t) => { t0 ??= t; const v = from + (hi - lo) * (t - t0) / T; if (!d.open || page.hidden || v >= hi) { if (v >= hi) { s.value = hi; s.dispatchEvent(new Event("input")); } return stop(); } s.value = v; s.dispatchEvent(new Event("input")); raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); });
    s.addEventListener("pointerdown", stop); s.addEventListener("keydown", stop);
  });
  d.addEventListener("close", () => pages.forEach((p) => { p.stop(); if (p.reset) p.reset(); }));
}

(() => { // soft edges on a panel text column only while there is more to scroll to
  const upd = (t) => { const on = t.scrollHeight - t.clientHeight > 2;
    t.classList.toggle('rk-more', on && t.scrollTop + t.clientHeight < t.scrollHeight - 3); t.classList.toggle('rk-less', on && t.scrollTop > 3); };
  const all = () => document.querySelectorAll('dialog.vx[open] .vx-page:not([hidden]) .vx-text').forEach(t => {
    if (!t.rkB) { t.rkB = 1; t.addEventListener('scroll', () => upd(t), { passive: true }); } t.scrollTop = 0; upd(t); });
  const later = () => { requestAnimationFrame(all); setTimeout(all, 600); setTimeout(all, 1700); };
  addEventListener('resize', later);
  new MutationObserver((ms) => { if (ms.some(m => m.target.closest && m.target.closest('dialog.vx'))) later(); })
    .observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden', 'open'] });
})();

const dialogInitializers = {
  "moco-neg-dialog": initializeMocoNeg,
  "cs-why-dialog": initializeCsWhy,
  "kde-why-dialog": initializeKdeWhy,
  "koleo-dialog": initializeKoleo,
  "gram-dialog": initializeGram,
  "pool-dialog": initializePool,
  "ntx-dialog": initializeNtx,
  "ijq-dialog": initializeIjq,
  "sk-dialog": initializeSk,
  "dv-dialog": initializeDv,
  "vq-dialog": initializeVq,
  "mw-dialog": initializeMw,
  "sg-dialog": initializeSg,
  "vr-dialog": initializeVr,
  "pj-dialog": initializePj,
  "rrc-why-dialog": initializeRrcWhy,
  "rg-why-dialog": initializeRgWhy
};

export function initializeDialog(dialog) {
  if (Object.hasOwn(dialogInitializers, dialog.id)) return dialogInitializers[dialog.id](dialog);

  initializeVx(dialog);
  if (dialog.matches(".vx-emad")) initializeEma(dialog);
  if (dialog.matches(".vx-ij")) initializeIjepa(dialog);
  if (dialog.matches(".vx-sgr")) { initializeSigreg(dialog); initializeLejepa(dialog); }
  if (dialog.id === "vx-mpe") initializePositionEmbedding(dialog);
  if (dialog.id === "vx-lin") initializeLinearLayers(dialog);
  if (dialog.id === "vx-dhead") initializeDinoHead(dialog);
  if (dialog.id === "vx-cocav" || dialog.id === "vx-cocac") initializeCoca(dialog);
  return button => {
    dialog.vxGo(Number(button.dataset.vxPage || 0));
    dialog.showModal();
  };
}
