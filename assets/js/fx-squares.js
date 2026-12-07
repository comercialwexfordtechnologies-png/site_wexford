/* ============================================================
   WEXFORD TECHNOLOGIES | fx-squares.js
   Quadrados digitais flutuantes no fundo de todas as páginas.
   - Canvas fixo atrás do conteúdo (não bloqueia cliques).
   - Três camadas de profundidade com paralaxe na rolagem e no mouse.
   - Alguns quadrados "acendem" (pulso neon) e giram levemente em 3D.
   - Respeita "reduzir movimento" (desenha uma vez, sem animar).
   - Em celulares usa menos quadrados; pausa com a aba oculta.
   - Incluir com 1 linha:  <script src="assets/js/fx-squares.js" defer></script>
   ============================================================ */
(function () {
  'use strict';
  if (window.__wxSquares) return;
  window.__wxSquares = 1;

  var d = document, w = window;
  var mq = function (q) { return w.matchMedia ? w.matchMedia(q).matches : false; };
  var RM = mq('(prefers-reduced-motion: reduce)');
  var LITE = mq('(max-width: 760px)') || mq('(pointer: coarse)') || (navigator.hardwareConcurrency || 8) <= 4;

  var cv = d.createElement('canvas');
  cv.className = 'wx-squares';
  cv.setAttribute('aria-hidden', 'true');
  var st = d.createElement('style');
  st.textContent = '.wx-squares{position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;opacity:0;transition:opacity 1.2s ease}.wx-squares.on{opacity:1}@media print{.wx-squares{display:none}}';
  d.head.appendChild(st);
  d.body.insertBefore(cv, d.body.firstChild);
  var cx = cv.getContext('2d');
  if (!cx) return;

  var W = 0, H = 0, dpr = 1, sq = [], scrollY = w.scrollY || 0;
  var mx = 0, my = 0, tmx = 0, tmy = 0, last = performance.now(), running = false;
  var COLORS = ['61,210,255', '47,123,255', '127,220,255'];

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function make(spreadY) {
    var z = Math.random(); /* 0 = longe, 1 = perto */
    return {
      x: Math.random(), y: spreadY ? Math.random() : 1.05,
      z: z, s: 3 + z * 11, v: 0.006 + z * 0.018,
      a: rnd(0, Math.PI * 2), va: rnd(-0.35, 0.35), tilt: rnd(0, Math.PI * 2), vt: rnd(0.3, 1.1),
      c: COLORS[(Math.random() * COLORS.length) | 0],
      fill: Math.random() < 0.28, ph: rnd(0, 10), glow: Math.random() < (LITE ? 0.08 : 0.14)
    };
  }
  function size() {
    dpr = Math.min(w.devicePixelRatio || 1, LITE ? 1.5 : 2);
    W = w.innerWidth; H = w.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var n = Math.round(Math.min(LITE ? 26 : 60, (W * H) / (LITE ? 16000 : 22000)));
    while (sq.length < n) sq.push(make(true));
    sq.length = n;
  }

  function draw(t, dt) {
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, W, H);
    mx += (tmx - mx) * Math.min(1, dt * 3); my += (tmy - my) * Math.min(1, dt * 3);
    var sy = w.scrollY || 0, ds = sy - scrollY; scrollY = sy;
    for (var i = 0; i < sq.length; i++) {
      var p = sq[i];
      p.y -= p.v * dt + ds / H * (0.06 + p.z * 0.22);
      p.a += p.va * dt; p.tilt += p.vt * dt;
      if (p.y < -0.06) { sq[i] = p = make(false); }
      if (p.y > 1.08) { p.y = -0.05; }
      var px = p.x * W + mx * (6 + p.z * 26), py = p.y * H + my * (4 + p.z * 18);
      var tw = 0.55 + 0.45 * Math.sin(t * 0.0012 * (0.6 + p.z) + p.ph);
      var alpha = (0.07 + p.z * 0.3) * tw;
      var sx = Math.max(0.2, Math.abs(Math.cos(p.tilt))); /* giro 3D: achata no eixo X */
      cx.save();
      cx.translate(px, py); cx.rotate(p.a); cx.scale(sx, 1);
      if (p.glow) { cx.shadowColor = 'rgba(' + p.c + ',.9)'; cx.shadowBlur = 8 + p.z * 14; alpha *= 1.5; }
      if (p.fill) { cx.fillStyle = 'rgba(' + p.c + ',' + (alpha * 0.55).toFixed(3) + ')'; cx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s); }
      cx.strokeStyle = 'rgba(' + p.c + ',' + Math.min(0.85, alpha).toFixed(3) + ')';
      cx.lineWidth = 0.8 + p.z * 0.7;
      cx.strokeRect(-p.s / 2, -p.s / 2, p.s, p.s);
      cx.restore();
    }
  }

  function frame(t) {
    if (!running) return;
    var dt = Math.min(0.05, (t - last) / 1000); last = t;
    draw(t, dt);
    requestAnimationFrame(frame);
  }
  function start() {
    if (running || RM || d.hidden) return;
    running = true; last = performance.now(); requestAnimationFrame(frame);
  }

  size();
  w.addEventListener('resize', function () { size(); if (RM) draw(0, 0); }, { passive: true });
  if (!LITE) w.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    tmx = (e.clientX / W - 0.5) * 2; tmy = (e.clientY / H - 0.5) * 2;
  }, { passive: true });
  d.addEventListener('visibilitychange', function () { if (d.hidden) running = false; else start(); });

  draw(0, 0);
  requestAnimationFrame(function () { cv.classList.add('on'); });
  start();
})();
