/* Molecular coordinate viewer for browsers without a WebGL context. */
(function () {
  'use strict';
  window.createEGFRSoftwareViewer = function (box, pdb, cfg, colorOf, onPick) {
    var atoms = [], backbone = [], bonds = [], projected = [], selection = [];
    var center = [0, 0, 0], radius = 1, zoom = 1, yaw = -.35, pitch = -.25;
    var canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas rendering is unavailable.');
    canvas.setAttribute('aria-label', 'Interactive molecular structure: drag to rotate, scroll to zoom, click to select a residue');
    canvas.setAttribute('role', 'img');
    canvas.style.cssText = 'width:100%;height:100%;touch-action:none;cursor:grab';
    box.querySelectorAll('canvas').forEach(function (old) { old.remove(); });
    box.prepend(canvas);
    var hint = box.querySelector('.svh');
    hint.textContent = 'backbone + atoms · drag to turn · scroll to zoom';
    hint.style.maxWidth = 'calc(100% - 24px)';
    hint.style.lineHeight = '1.4';
    var lastCA = null;
    pdb.split(/\r?\n/).forEach(function (line) {
      var record = line.slice(0, 6).trim();
      if (record !== 'ATOM' && record !== 'HETATM') return;
      if (line[16] !== ' ' && line[16] !== 'A') return;
      var a = {x: +line.slice(30, 38), y: +line.slice(38, 46), z: +line.slice(46, 54),
        chain: line[21], resi: +line.slice(22, 26), resn: line.slice(17, 20).trim(),
        atom: line.slice(12, 16).trim(), elem: line.slice(76, 78).trim(),
        hetflag: record === 'HETATM', b: +line.slice(60, 66)};
      if (!a.elem) a.elem = a.atom.replace(/^[0-9]/, '')[0];
      if (a.elem === 'H' || a.elem === 'D' || a.resn === 'HOH') return;
      if (![a.x, a.y, a.z, a.resi].every(Number.isFinite)) return;
      a.index = atoms.length; atoms.push(a);
      if (a.atom === 'CA' && !a.hetflag) {
        if (lastCA && lastCA.chain === a.chain && a.resi === lastCA.resi + 1 && distance(a, lastCA) < 5) {
          backbone.push([lastCA, a]);
        }
        lastCA = a;
      }
    });
    if (!atoms.length) throw new Error('No molecular coordinates were found.');
    function distance(a, b) { return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z); }
    function matches(a, selectors) {
      return selectors.some(function (q) {
        if (q.chain !== a.chain) return false;
        if (q.resi === undefined) return !a.hetflag;
        var range = String(q.resi).split('-');
        return a.resi >= +range[0] && a.resi <= +range[range.length - 1];
      });
    }
    function selectors(place) {
      return String(place || '').split(',').filter(function (v) { return v.trim(); }).map(function (v) {
        var p = v.trim().split(':'); return {chain: p[0], resi: p[1]};
      });
    }
    // Infer covalent sticks using neighboring spatial cells, never a distance cutoff
    // intended for noncovalent contacts. This also keeps the full receptor responsive.
    var cells = {}, radii = {C: .76, N: .71, O: .66, S: 1.05, P: 1.07, F: .57, CL: 1.02};
    atoms.forEach(function (a) {
      var cell = [Math.floor(a.x / 3), Math.floor(a.y / 3), Math.floor(a.z / 3)];
      for (var x = -1; x <= 1; x++) for (var y = -1; y <= 1; y++) for (var z = -1; z <= 1; z++) {
        (cells[[cell[0] + x, cell[1] + y, cell[2] + z].join(',')] || []).forEach(function (b) {
          if (a.chain !== b.chain || a.hetflag !== b.hetflag) return;
          if (a.hetflag ? a.resi !== b.resi : Math.abs(a.resi - b.resi) > 1) return;
          var d = distance(a, b), cutoff = (radii[a.elem.toUpperCase()] || .76) + (radii[b.elem.toUpperCase()] || .76) + .4;
          if (d > .4 && d < cutoff) bonds.push([b, a]);
        });
      }
      var key = cell.join(','); (cells[key] || (cells[key] = [])).push(a);
    });
    function fit(place) {
      selection = selectors(place);
      var chosen = selection.length ? atoms.filter(function (a) { return matches(a, selection); }) : atoms;
      if (!chosen.length) chosen = atoms;
      var min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
      chosen.forEach(function (a) { [a.x, a.y, a.z].forEach(function (n, i) { min[i] = Math.min(min[i], n); max[i] = Math.max(max[i], n); }); });
      center = min.map(function (n, i) { return (n + max[i]) / 2; });
      radius = Math.max(10, Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2 + (selection.length ? 6 : 0));
      zoom = 1; draw();
    }
    function draw() {
      var w = box.clientWidth, h = box.clientHeight;
      if (!w || !h) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
      var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      var scale = Math.min(w, h) * .41 / radius * zoom;
      projected = atoms.map(function (a) {
        var x = a.x - center[0], y = a.y - center[1], z = a.z - center[2];
        var rx = x * cy + z * sy, rz = z * cy - x * sy;
        return {x: w / 2 + rx * scale, y: h / 2 - (y * cp - rz * sp) * scale, z: y * sp + rz * cp, a: a};
      });
      var sticks = selectors(cfg.sticks).concat(selection), commands = [];
      function line(a, b, width) {
        var p = projected[a.index], q = projected[b.index];
        commands.push({p: p, q: q, z: (p.z + q.z) / 2, width: width, color: colorOf(a)});
      }
      backbone.forEach(function (b) { line(b[0], b[1], Math.max(2.4, Math.min(10, scale * .65))); });
      bonds.forEach(function (b) {
        if (b[0].hetflag || matches(b[0], sticks) || matches(b[1], sticks)) line(b[0], b[1], Math.max(1.7, Math.min(5, scale * .19)));
      });
      commands.sort(function (a, b) { return a.z - b.z; });
      ctx.lineCap = 'round';
      commands.forEach(function (c) {
        ctx.beginPath(); ctx.moveTo(c.p.x, c.p.y); ctx.lineTo(c.q.x, c.q.y);
        ctx.lineWidth = c.width + 1.4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
        ctx.lineWidth = c.width; ctx.strokeStyle = c.color; ctx.stroke();
      });
      projected.filter(function (p) { return p.a.hetflag || matches(p.a, sticks); }).sort(function (a, b) { return a.z - b.z; }).forEach(function (p) {
        ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.8, Math.min(5, scale * .25)), 0, Math.PI * 2);
        ctx.fillStyle = colorOf(p.a); ctx.fill();
      });
      ctx.font = '12px system-ui'; ctx.textBaseline = 'middle';
      (cfg.labels || []).forEach(function (label) {
        var q = selectors(label.at), candidates = projected.filter(function (p) { return matches(p.a, q); });
        var p = candidates.find(function (p) { return p.a.atom === 'CA'; }) || candidates[0];
        if (!p || p.x < 0 || p.y < 0 || p.x > w || p.y > h - 40) return;
        var width = ctx.measureText(label.text).width + 10, x = Math.max(3, Math.min(w - width - 3, p.x + 9)), y = Math.max(12, p.y - 12);
        ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(x, y - 10, width, 20);
        ctx.fillStyle = '#10102e'; ctx.fillText(label.text, x + 5, y);
      });
    }
    var drag = null, frame = null;
    function schedule() { if (frame === null) frame = requestAnimationFrame(function () { frame = null; draw(); }); }
    canvas.addEventListener('pointerdown', function (e) {
      drag = {x: e.clientX, y: e.clientY, moved: false}; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing';
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 2) drag.moved = true;
      yaw += dx * .01; pitch += dy * .01; drag.x = e.clientX; drag.y = e.clientY; schedule();
    });
    canvas.addEventListener('pointerup', function (e) {
      if (drag && !drag.moved) {
        var rect = canvas.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top;
        var nearest = null, d = 14;
        projected.forEach(function (p) { var next = Math.hypot(p.x - x, p.y - y); if (next < d) { d = next; nearest = p.a; } });
        if (nearest) { selection = [{chain: nearest.chain, resi: nearest.resi}]; onPick(nearest); draw(); }
      }
      drag = null; canvas.style.cursor = 'grab';
    });
    canvas.addEventListener('pointercancel', function () { drag = null; canvas.style.cursor = 'grab'; });
    canvas.addEventListener('wheel', function (e) { e.preventDefault(); zoom = Math.max(.2, Math.min(15, zoom * Math.exp(-Math.max(-100, Math.min(100, e.deltaY)) * .002))); schedule(); }, {passive: false});
    if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(box);
    else window.addEventListener('resize', schedule);
    fit(cfg.start || '');
    return {show: fit, reset: function () { fit(cfg.start || ''); }};
  };
})();
