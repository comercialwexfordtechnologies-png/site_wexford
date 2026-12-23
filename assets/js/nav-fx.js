/* ============================================================
   WEXFORD TECHNOLOGIES | nav-fx.js
   Navegação do site: menu (desktop e celular), rolagem suave com
   compensação do cabeçalho, destaque do item ativo e transições
   tecnológicas entre seções e entre páginas.
   ------------------------------------------------------------
   - Sem bibliotecas: Canvas 2D + Web Animations API (nativos).
   - Respeita "reduzir movimento" do aparelho (sem efeitos, rolagem direta).
   - Em celulares/aparelhos modestos usa menos partículas e sem desfoque.
   - Incluir com 1 linha:  <script src="assets/js/nav-fx.js" defer></script>
   ============================================================ */
(function () {
  'use strict';
  if (window.__wxNavFx) return;
  window.__wxNavFx = 1;

  var d = document, de = d.documentElement, w = window;
  var mm = function (q) { return w.matchMedia ? w.matchMedia(q) : { matches: false, addEventListener: function () {} }; };
  var rmQ = mm('(prefers-reduced-motion: reduce)');
  var RM = rmQ.matches;
  if (rmQ.addEventListener) rmQ.addEventListener('change', function (e) { RM = e.matches; });
  var conn = navigator.connection || {};
  var LITE = mm('(max-width: 760px)').matches || mm('(pointer: coarse)').matches ||
             (navigator.hardwareConcurrency || 8) <= 4 || !!conn.saveData;
  var MOBILE_BP = 1100; /* mesmo ponto de quebra do CSS do site */

  var header = d.querySelector('header');
  var nav = d.getElementById('menu');
  var burger = d.getElementById('bg');
  var main = d.querySelector('main');

  /* ---------- estilos (somente navegação e transições) ---------- */
  var css = '' +
    'html{scroll-padding-top:calc(var(--wx-hh,69px) + var(--mq,0px) + 8px)}' +
    /* barra de energia (progresso de rolagem) na base do cabeçalho */
    '.wx-prog{position:absolute;left:0;right:0;bottom:-1px;height:2px;pointer-events:none;transform-origin:0 50%;transform:scaleX(var(--wx-p,0));background:linear-gradient(90deg,rgba(47,123,255,0),#2f7bff 45%,#3dd2ff);box-shadow:0 0 10px rgba(61,210,255,.65);opacity:.9}' +
    /* desktop: indicador luminoso que desliza entre os itens */
    '.wx-bar{position:absolute;display:block}' +
    '@media(min-width:' + (MOBILE_BP + 1) + 'px){' +
      'nav#menu{position:relative}' +
      'nav#menu .nav-m-cta{display:none}' +
      'nav#menu a{white-space:nowrap}' +
      'nav#menu.wx-ind a.on{border-bottom-color:transparent}' +
      'nav#menu.wx-ind a:hover:not(.on){border-bottom-color:rgba(61,210,255,.28)}' +
      '.wx-bar{left:0;top:0;height:2px;width:1px;pointer-events:none;border-radius:2px;opacity:0;background:linear-gradient(90deg,rgba(61,210,255,.15),#3dd2ff 35%,#fff 50%,#3dd2ff 65%,rgba(61,210,255,.15));box-shadow:0 0 12px rgba(61,210,255,.85),0 0 26px rgba(47,123,255,.55);transition:transform .55s cubic-bezier(.2,.8,.2,1),width .55s cubic-bezier(.2,.8,.2,1),opacity .3s}' +
      '.wx-bar.on{opacity:1}' +
      '.wx-bar::after{content:"";position:absolute;top:-3px;right:-2px;width:8px;height:8px;border-radius:50%;background:#e9fbff;box-shadow:0 0 10px #3dd2ff,0 0 22px #3dd2ff;opacity:0;transition:opacity .25s}' +
      '.wx-bar.mv::after{opacity:1}' +
    '}' +
    /* tablet: só o botão do cabeçalho; celular: item "Pedir orçamento" dentro do menu */
    '@media(min-width:641px){nav#menu .nav-m-cta{display:none}}' +
    /* menu do celular/tablet */
    '@media(max-width:' + MOBILE_BP + 'px){' +
      'nav#menu{display:flex;visibility:hidden;pointer-events:none;max-height:calc(100vh - var(--wx-hh,69px));max-height:calc(100dvh - var(--wx-hh,69px));overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;' +
        'background:linear-gradient(180deg,#0a162c,var(--bg) 60%);box-shadow:0 28px 60px rgba(0,0,0,.55);clip-path:inset(0 0 100% 0);' +
        'transition:clip-path .42s cubic-bezier(.7,0,.25,1),visibility 0s linear .42s;padding-bottom:calc(16px + env(safe-area-inset-bottom,0px))}' +
      '.wx-bar{display:none!important}' +
      'nav#menu.open{visibility:visible;pointer-events:auto;clip-path:inset(0 0 0 0);transition:clip-path .55s cubic-bezier(.2,.8,.2,1),visibility 0s}' +
      'nav#menu::before{content:"";position:sticky;top:0;display:block;flex:none;height:2px;margin:-6px -22px 4px;background:linear-gradient(90deg,transparent,#3dd2ff 40%,#fff 50%,#3dd2ff 60%,transparent);box-shadow:0 0 14px #3dd2ff;transform:scaleX(0);opacity:0}' +
      'nav#menu.open::before{animation:wxsweep .9s .05s cubic-bezier(.2,.8,.2,1) forwards}' +
      'nav#menu a{position:relative;opacity:0;transform:translate3d(0,-8px,0) perspective(600px) rotateX(-18deg);transform-origin:50% 0;transition:opacity .25s,transform .25s,color .15s,border-color .15s}' +
      'nav#menu.open a{opacity:1;transform:none;transition:opacity .45s cubic-bezier(.2,.8,.2,1),transform .5s cubic-bezier(.2,.8,.2,1),color .15s,border-color .15s;transition-delay:calc(var(--i,0)*45ms + 90ms),calc(var(--i,0)*45ms + 90ms),0s,0s}' +
      'nav#menu a.on{color:var(--text)}' +
      'nav#menu a.on::before{content:"";position:absolute;left:-22px;top:50%;width:3px;height:24px;margin-top:-12px;border-radius:0 3px 3px 0;background:#3dd2ff;box-shadow:0 0 12px #3dd2ff}' +
      'nav#menu .nav-m-cta{align-self:flex-start;margin-top:16px;padding:12px 24px!important;border:0!important;border-radius:999px;background:var(--cy);color:#04101c!important;font-weight:700;font-size:16px!important}' +
      'nav#menu .nav-m-cta::before{display:none}' +
      '.wx-scrim{position:fixed;inset:0;z-index:19;background:rgba(2,6,14,.6);opacity:0;visibility:hidden;transition:opacity .35s,visibility 0s linear .35s;-webkit-tap-highlight-color:transparent}' +
      '.wx-menu-open .wx-scrim{opacity:1;visibility:visible;transition:opacity .35s,visibility 0s}' +
    '}' +
    '@keyframes wxsweep{0%{transform:scaleX(0);opacity:1}60%{transform:scaleX(1);opacity:1}100%{transform:scaleX(1);opacity:.35}}' +
    /* camada das transições */
    '.wx-cv{position:fixed;inset:0;width:100%;height:100%;z-index:15;pointer-events:none}' +
    '.wx-fx{position:fixed;inset:0;z-index:2147483000;pointer-events:none;overflow:hidden;contain:strict}' +
    '.wx-fx.lock{pointer-events:auto;cursor:progress}' +
    '.wx-fx .wx-dk,.wx-fx .wx-hf{position:absolute;left:0;right:0;background:#060a14}' +
    '.wx-fx .wx-dk{top:0;bottom:0;opacity:0;background:radial-gradient(ellipse at 50% 50%,#0b1a36 0,#060a14 62%)}' +
    '.wx-fx .wx-hf{height:50.5%;will-change:transform}.wx-fx .wx-t{top:0;background:linear-gradient(180deg,#060a14 60%,#0a1730)}.wx-fx .wx-b{bottom:0;background:linear-gradient(0deg,#060a14 60%,#0a1730)}' +
    '.wx-fx canvas{position:absolute;inset:0;width:100%;height:100%}' +
    '.wx-fx .wx-sm{position:absolute;left:0;right:0;top:50%;height:2px;margin-top:-1px;background:linear-gradient(90deg,transparent,#3dd2ff 28%,#fff 50%,#3dd2ff 72%,transparent);box-shadow:0 0 16px #3dd2ff,0 0 48px rgba(47,123,255,.9);transform:scaleX(0);opacity:0;will-change:transform,opacity}' +
    '[data-wx-t]:focus{outline:none}' +
    '@media(prefers-reduced-motion:reduce){.wx-bar,nav#menu,nav#menu a,.wx-scrim{transition:none!important}nav#menu.open::before{animation:none}.wx-cv,.wx-fx{display:none!important}}';
  var st = d.createElement('style');
  st.id = 'wx-nav-css';
  st.textContent = css;
  d.head.appendChild(st);

  /* ---------- utilidades ---------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eio(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function eo(t) { return 1 - Math.pow(1 - t, 4); }
  function anim(el, kf, o) { try { return el && el.animate ? el.animate(kf, o) : null; } catch (e) { return null; } }
  function vh() { return w.innerHeight || de.clientHeight; }
  function vw() { return w.innerWidth || de.clientWidth; }
  function isMobile() { return vw() <= MOBILE_BP; }

  var hh = 69;
  function measure() {
    if (!header) { hh = 0; return; }
    var top = parseFloat(getComputedStyle(header).top) || 0;
    hh = Math.round(header.offsetHeight + top);
    de.style.setProperty('--wx-hh', hh + 'px');
    /* faixa de serviços fixa abaixo do cabeçalho: entra na conta da rolagem */
    var mq = d.querySelector('.wx-mq'), mh = mq && getComputedStyle(mq).position === 'sticky' ? mq.offsetHeight : 0;
    de.style.setProperty('--mq', mh + 'px'); hh += mh;
  }
  measure();

  function normPath(p) { return (p || '/').replace(/index\.html?$/i, '').replace(/\/+$/, '/') || '/'; }
  function samePage(u) { return u.origin === location.origin && normPath(u.pathname) === normPath(location.pathname) && u.search === location.search; }
  function hashTarget(hash) {
    if (!hash || hash === '#') return null;
    var id = decodeURIComponent(hash.slice(1));
    return d.getElementById(id);
  }
  /* posição no documento sem influência de transformações (efeito 3D em andamento) */
  function docTop(el) { var y = 0; while (el) { y += el.offsetTop || 0; el = el.offsetParent; } return y; }
  function targetY(el) {
    if (!el || el === main && el.id === 'topo') return 0;
    var y = docTop(el) - hh;
    var max = Math.max(0, de.scrollHeight - vh());
    return clamp(Math.round(y), 0, max);
  }

  /* ============================================================
     CAMADA DE EFEITOS (canvas compartilhado, só roda quando ativo)
     ============================================================ */
  var DPR = Math.min(w.devicePixelRatio || 1, LITE ? 1.25 : 1.75);
  var cv = null, cx = null, cw = 0, ch = 0, running = false, fx = null, last = 0;
  var COLORS = ['61,210,255', '47,123,255', '190,240,255'];

  function ensureCanvas() {
    if (cv) return;
    cv = d.createElement('canvas');
    cv.className = 'wx-cv';
    cv.setAttribute('aria-hidden', 'true');
    d.body.appendChild(cv);
    cx = cv.getContext('2d');
    sizeCanvas();
  }
  function sizeCanvas() {
    if (!cv) return;
    cw = vw(); ch = vh();
    cv.width = Math.round(cw * DPR); cv.height = Math.round(ch * DPR);
    if (cx) cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  /* efeito de seção: rastros de energia verticais + feixe de conexão + linha de varredura */
  function sectionFx(opts) {
    ensureCanvas();
    var n = LITE ? 34 : 80, P = [];
    for (var i = 0; i < n; i++) {
      var z = Math.random();
      P.push({ x: Math.random() * cw, y: Math.random() * ch, z: z, len: 40 + z * 180, sp: 900 + z * 2200,
               wd: .6 + z * 1.6, c: COLORS[(Math.random() * 3) | 0], a: .18 + z * .55 });
    }
    var dots = [];
    for (i = 0; i < (LITE ? 10 : 26); i++) dots.push({ x: Math.random() * cw, y: Math.random() * ch, r: .6 + Math.random() * 1.6, sp: 120 + Math.random() * 300, ph: Math.random() * 6 });
    fx = { kind: 'sec', t0: performance.now(), dur: opts.dur, dir: opts.dir, P: P, dots: dots, x0: opts.x0,
           beam: opts.beam, scanAt: opts.scanAt, scanY: hh + 1, sparks: [] };
    start();
  }

  /* efeito de página: túnel de partículas em profundidade (entrada/saída) */
  function tunnelFx(mode, host) {
    var c = d.createElement('canvas');
    host.appendChild(c);
    var ctx = c.getContext('2d');
    var W = vw(), H = vh();
    c.width = Math.round(W * DPR); c.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var n = LITE ? 90 : 230, S = [];
    for (var i = 0; i < n; i++) S.push(newStar(true));
    function newStar(any) {
      return { x: (Math.random() - .5) * 2, y: (Math.random() - .5) * 2, z: any ? Math.random() * 1 + .05 : 1,
               pz: 0, c: COLORS[(Math.random() * 3) | 0] };
    }
    var t0 = performance.now(), lt = t0, alive = true;
    function frame(now) {
      if (!alive) return;
      var t = (now - t0) / 1000, dt = Math.min(.05, (now - lt) / 1000); lt = now;
      /* saída: acelera; entrada: começa rápido e desacelera */
      var spd = mode === 'out' ? (0.25 + Math.min(t / .55, 1) * 2.6) : (2.6 * Math.max(0, 1 - t / .9) + .08);
      var fade = mode === 'out' ? Math.min(1, t / .25) : Math.max(0, 1 - Math.max(0, t - .35) / .6);
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      var fl = Math.min(W, H) * .9, cxm = W / 2, cym = H / 2;
      for (var i = 0; i < S.length; i++) {
        var s = S[i];
        s.pz = s.z;
        s.z -= spd * dt * .55;
        if (s.z <= .02) { S[i] = newStar(false); continue; }
        var x1 = cxm + s.x / s.z * fl * .5, y1 = cym + s.y / s.z * fl * .5;
        var x0 = cxm + s.x / s.pz * fl * .5, y0 = cym + s.y / s.pz * fl * .5;
        if (x1 < -50 || x1 > W + 50 || y1 < -50 || y1 > H + 50) { S[i] = newStar(false); continue; }
        var k = 1 - s.z, a = clamp(k * 1.2, 0, 1) * fade;
        ctx.strokeStyle = 'rgba(' + s.c + ',' + a.toFixed(3) + ')';
        ctx.lineWidth = .4 + k * 2.2;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
      /* anéis de energia (profundidade) */
      var rings = mode === 'out' ? 3 : 2;
      for (var r = 0; r < rings; r++) {
        var ph = ((t * (mode === 'out' ? 1.6 : .9)) + r / rings) % 1;
        var rad = Math.pow(ph, 2.2) * Math.max(W, H) * .8;
        ctx.strokeStyle = 'rgba(61,210,255,' + ((1 - ph) * .22 * fade).toFixed(3) + ')';
        ctx.lineWidth = 1 + ph * 2;
        ctx.beginPath(); ctx.ellipse(cxm, cym, rad, rad * .42, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-over';
      if (mode === 'in' && t > 1.4) { alive = false; return; }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return { stop: function () { alive = false; } };
  }

  function start() {
    if (running) return;
    running = true; last = performance.now();
    requestAnimationFrame(loop);
  }
  function loop(now) {
    if (!fx) { running = false; if (cx) cx.clearRect(0, 0, cw, ch); return; }
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    var t = (now - fx.t0) / fx.dur;
    if (t >= 1) { fx = null; cx.clearRect(0, 0, cw, ch); running = false; return; }
    drawSection(fx, t, dt, now);
    requestAnimationFrame(loop);
  }

  function drawSection(f, t, dt, now) {
    var g = cx;
    g.clearRect(0, 0, cw, ch);
    g.globalCompositeOperation = 'lighter';
    /* intensidade: sobe rápido, mantém, desce suave */
    var I = t < .18 ? eo(t / .18) : t < .55 ? 1 : Math.max(0, 1 - eio((t - .55) / .45));
    var dir = f.dir;
    /* rastros de energia (paralaxe por profundidade = sensação 3D) */
    for (var i = 0; i < f.P.length; i++) {
      var p = f.P[i];
      p.y -= dir * p.sp * dt * (.25 + I);
      if (p.y < -p.len * 2) { p.y = ch + p.len; p.x = Math.random() * cw; }
      if (p.y > ch + p.len * 2) { p.y = -p.len; p.x = Math.random() * cw; }
      var L = p.len * (.3 + I * 1.4), a = p.a * I;
      if (a < .01) continue;
      var y2 = p.y + dir * L;
      var gr = g.createLinearGradient(p.x, p.y, p.x, y2);
      gr.addColorStop(0, 'rgba(' + p.c + ',' + a.toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(' + p.c + ',0)');
      g.strokeStyle = gr; g.lineWidth = p.wd;
      g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x, y2); g.stroke();
    }
    /* partículas sutis */
    for (i = 0; i < f.dots.length; i++) {
      var q = f.dots[i];
      q.y -= dir * q.sp * dt * I; if (q.y < -4) q.y = ch + 4; if (q.y > ch + 4) q.y = -4;
      var al = (.25 + .35 * Math.sin(now / 180 + q.ph)) * I;
      if (al <= .01) continue;
      g.fillStyle = 'rgba(190,240,255,' + al.toFixed(3) + ')';
      g.beginPath(); g.arc(q.x, q.y, q.r, 0, 6.283); g.fill();
    }
    /* feixe de conexão: desce a partir do item clicado */
    if (f.beam && t < .5) {
      var bt = t / .5, head = hh + eo(Math.min(1, bt * 1.4)) * (ch - hh), ba = 1 - eio(bt);
      var gb = g.createLinearGradient(0, hh, 0, head);
      gb.addColorStop(0, 'rgba(61,210,255,0)');
      gb.addColorStop(1, 'rgba(61,210,255,' + (.85 * ba).toFixed(3) + ')');
      g.strokeStyle = gb; g.lineWidth = 2;
      g.beginPath(); g.moveTo(f.x0, hh); g.lineTo(f.x0, head); g.stroke();
      g.fillStyle = 'rgba(233,251,255,' + ba.toFixed(3) + ')';
      g.beginPath(); g.arc(f.x0, head, 3, 0, 6.283); g.fill();
      glow(g, f.x0, head, 26, ba * .7);
    }
    /* varredura de chegada: linha luminosa que se abre a partir do ponto de origem */
    if (t >= f.scanAt) {
      var s = clamp((t - f.scanAt) / (1 - f.scanAt), 0, 1), e = eo(Math.min(1, s * 1.5));
      var sa = s < .6 ? 1 : 1 - (s - .6) / .4, y = f.scanY;
      var xl = f.x0 - e * (f.x0 + 40), xr = f.x0 + e * (cw - f.x0 + 40);
      var gs = g.createLinearGradient(xl, 0, xr, 0);
      gs.addColorStop(0, 'rgba(61,210,255,0)');
      gs.addColorStop(.5, 'rgba(200,245,255,' + (.9 * sa).toFixed(3) + ')');
      gs.addColorStop(1, 'rgba(61,210,255,0)');
      g.fillStyle = gs; g.fillRect(xl, y, xr - xl, 2);
      var gv = g.createLinearGradient(0, y, 0, y + 90);
      gv.addColorStop(0, 'rgba(47,123,255,' + (.16 * sa).toFixed(3) + ')');
      gv.addColorStop(1, 'rgba(47,123,255,0)');
      g.fillStyle = gv; g.fillRect(xl, y, xr - xl, 90);
      glow(g, xl, y + 1, 18, sa * .8); glow(g, xr, y + 1, 18, sa * .8);
    }
    g.globalCompositeOperation = 'source-over';
  }
  function glow(g, x, y, r, a) {
    if (a <= .01) return;
    var rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, 'rgba(160,235,255,' + a.toFixed(3) + ')');
    rg.addColorStop(1, 'rgba(61,210,255,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
  }

  /* ============================================================
     ROLAGEM SUAVE COM COMPENSAÇÃO DO CABEÇALHO
     ============================================================ */
  var scrollRun = null, spyLock = 0;
  function cancelScroll() {
    if (!scrollRun) return;
    scrollRun.cancelled = true;
    scrollRun = null;
    spyLock = 0;
    de.style.scrollBehavior = '';
    restoreMain();
  }
  ['wheel', 'touchstart', 'keydown'].forEach(function (ev) {
    w.addEventListener(ev, function (e) {
      if (!scrollRun || scrollRun.started > performance.now() - 120) return;
      if (ev === 'keydown' && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].indexOf(e.key) < 0) return;
      cancelScroll();
    }, { passive: true });
  });

  /* "to" pode ser uma função: o destino é recalculado a cada quadro
     (imagens que carregam durante a rolagem não desalinham a chegada) */
  function tween(from, to, ms, ease, done) {
    var dest = typeof to === 'function' ? to : function () { return to; };
    var run = { cancelled: false, started: performance.now() };
    scrollRun = run;
    de.style.scrollBehavior = 'auto';
    var t0 = performance.now();
    (function step(now) {
      if (run.cancelled) return;
      var t = clamp((now - t0) / ms, 0, 1);
      w.scrollTo(0, Math.round(from + (dest() - from) * ease(t)));
      if (t < 1) requestAnimationFrame(step);
      else { if (scrollRun === run) scrollRun = null; de.style.scrollBehavior = ''; if (done) done(); }
    })(t0);
    return run;
  }

  var mainAnim = null;
  function depth(on, ms) {
    if (!main || !main.animate) return null;
    var oy = (w.pageYOffset + vh() / 2 - (main.getBoundingClientRect().top + w.pageYOffset));
    main.style.transformOrigin = '50% ' + Math.round(oy) + 'px';
    var far = LITE
      ? { transform: 'scale(.975)', opacity: .55 }
      : { transform: 'perspective(1400px) translate3d(0,0,-90px) rotateX(1.4deg)', opacity: .5, filter: 'blur(3px) brightness(.75)' };
    var near = LITE ? { transform: 'none', opacity: 1 } : { transform: 'none', opacity: 1, filter: 'none' };
    if (mainAnim) mainAnim.cancel();
    mainAnim = anim(main, on ? [near, far] : [far, near], { duration: ms, easing: on ? 'cubic-bezier(.5,0,.75,0)' : 'cubic-bezier(.2,.8,.2,1)', fill: on ? 'forwards' : 'none' });
    return mainAnim;
  }
  function restoreMain() { if (mainAnim) { mainAnim.cancel(); mainAnim = null; } if (main) main.style.transformOrigin = ''; }

  function focusTarget(el) {
    if (!el) return;
    try {
      if (!el.hasAttribute('tabindex')) { el.setAttribute('tabindex', '-1'); el.setAttribute('data-wx-t', ''); }
      el.focus({ preventScroll: true });
    } catch (e) {}
  }

  function glowTitle(el) {
    if (!el || RM) return;
    var h = el.querySelector && el.querySelector('h1,h2');
    if (!h) return;
    anim(h, [
      { textShadow: '0 0 0 rgba(61,210,255,0)' },
      { textShadow: '0 0 22px rgba(61,210,255,.75), 0 0 60px rgba(47,123,255,.45)', offset: .3 },
      { textShadow: '0 0 0 rgba(61,210,255,0)' }
    ], { duration: 1300, easing: 'ease-out' });
  }

  function goSection(el, hash, srcLink) {
    var to = targetY(el), from = w.pageYOffset, dist = to - from;
    setActiveByHash(hash, true);
    try { history.replaceState(history.state, '', hash === '#topo' ? location.pathname + location.search : hash); } catch (e) {}
    cancelScroll();
    if (RM || Math.abs(dist) < 2) {
      de.style.scrollBehavior = 'auto'; w.scrollTo(0, to); de.style.scrollBehavior = '';
      focusTarget(el); spyLock = 0; return;
    }
    var dir = dist > 0 ? 1 : -1, H = vh();
    var x0 = vw() / 2;
    if (srcLink && !isMobile()) { var r = srcLink.getBoundingClientRect(); x0 = r.left + r.width / 2; }
    var finish = function () { spyLock = 0; focusTarget(el); spy(); };
    if (Math.abs(dist) < H * 0.9) {
      /* deslize curto */
      var ms = clamp(420 + Math.abs(dist) * .35, 450, 700);
      sectionFx({ dur: ms + 350, dir: dir, x0: x0, beam: !isMobile(), scanAt: ms / (ms + 350) * .85 });
      tween(from, function () { return targetY(el); }, ms, eio, function () { glowTitle(el); finish(); });
      return;
    }
    /* salto em profundidade: o conteúdo recua, atravessa o "túnel" e chega à seção */
    var pre = 260, post = LITE ? 520 : 620, total = pre + post;
    sectionFx({ dur: total + 380, dir: dir, x0: x0, beam: !isMobile(), scanAt: (pre + post * .62) / (total + 380) });
    var near = to - dir * Math.min(Math.abs(dist), H * .55);
    tween(from, from + dir * Math.min(H * .25, Math.abs(dist) * .2), pre, function (t) { return t * t; });
    depth(true, pre);
    setTimeout(function () {
      if (!scrollRun && !mainAnim) return; /* usuário interrompeu */
      to = targetY(el); near = to - dir * Math.min(Math.abs(to - w.pageYOffset), H * .55);
      cancelScrollSilently();
      de.style.scrollBehavior = 'auto';
      w.scrollTo(0, Math.round(near));
      depth(false, post + 80);
      tween(near, function () { return targetY(el); }, post, eo, function () { glowTitle(el); finish(); });
    }, pre);
  }
  function cancelScrollSilently() { if (scrollRun) { scrollRun.cancelled = true; scrollRun = null; } }

  /* ============================================================
     DESTAQUE DO ITEM ATIVO + INDICADOR LUMINOSO (desktop)
     ============================================================ */
  var links = nav ? [].slice.call(nav.querySelectorAll('a')) : [];
  var secLinks = [], bar = null;
  links.forEach(function (a, i) {
    a.style.setProperty('--i', i);
    var u; try { u = new URL(a.getAttribute('href'), location.href); } catch (e) { return; }
    if (samePage(u) && u.hash && !a.classList.contains('nav-m-cta')) { var t = hashTarget(u.hash); if (t) secLinks.push({ a: a, el: t, hash: u.hash }); }
  });
  var pageOn = nav ? nav.querySelector('a.on') : null; /* página atual marcada no HTML (ex.: Cases) */

  if (nav) {
    bar = d.createElement('i');
    bar.className = 'wx-bar'; bar.setAttribute('aria-hidden', 'true');
    nav.appendChild(bar);
    nav.classList.add('wx-ind');
  }
  var barTimer = 0;
  function placeBar() {
    if (!bar) return;
    var a = nav.querySelector('a.on');
    if (!a || isMobile() || a.offsetParent === null) { bar.classList.remove('on'); return; }
    var x = a.offsetLeft, y = a.offsetTop + a.offsetHeight - 2;
    bar.style.width = a.offsetWidth + 'px';
    bar.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    if (!bar.classList.contains('on')) {
      bar.style.transition = 'none'; void bar.offsetWidth; bar.style.transition = '';
      bar.classList.add('on');
    } else if (!RM) {
      bar.classList.add('mv'); clearTimeout(barTimer);
      barTimer = setTimeout(function () { bar.classList.remove('mv'); }, 560);
    }
  }
  function setActive(a) {
    links.forEach(function (l) {
      var on = l === a;
      if (l.classList.contains('on') !== on) l.classList.toggle('on', on);
      if (on) l.setAttribute('aria-current', l === pageOn ? 'page' : 'location');
      else if (l.getAttribute('aria-current')) l.removeAttribute('aria-current');
    });
    placeBar();
  }
  function setActiveByHash(hash, lock) {
    for (var i = 0; i < secLinks.length; i++) if (secLinks[i].hash === hash) { if (lock) spyLock = 1; setActive(secLinks[i].a); return; }
  }
  var lastActive = null;
  function spy() {
    if (!secLinks.length || spyLock) return;
    var line = hh + vh() * .35, cur = null;
    if (w.pageYOffset + vh() >= de.scrollHeight - 4) cur = secLinks[secLinks.length - 1];
    else for (var i = 0; i < secLinks.length; i++) {
      if (secLinks[i].el.getBoundingClientRect().top <= line) {
        if (!cur || secLinks[i].el.getBoundingClientRect().top >= cur.el.getBoundingClientRect().top) cur = secLinks[i];
      }
    }
    if (!cur) cur = secLinks[0];
    if (cur.a !== lastActive) { lastActive = cur.a; setActive(cur.a); }
  }

  /* barra de progresso no cabeçalho */
  var prog = null;
  if (header) {
    prog = d.createElement('i');
    prog.className = 'wx-prog'; prog.setAttribute('aria-hidden', 'true');
    header.appendChild(prog);
  }
  function progress() {
    if (!prog) return;
    var max = de.scrollHeight - vh();
    header.style.setProperty('--wx-p', max > 0 ? clamp(w.pageYOffset / max, 0, 1).toFixed(4) : 0);
  }

  var tick = 0;
  w.addEventListener('scroll', function () {
    if (tick) return;
    tick = requestAnimationFrame(function () { tick = 0; progress(); spy(); });
  }, { passive: true });

  /* ============================================================
     MENU DO CELULAR / TABLET
     ============================================================ */
  var scrim = null, menuOpen = false;
  function openMenu() {
    if (!nav || !burger || menuOpen) return;
    menuOpen = true;
    measure();
    if (!scrim) {
      scrim = d.createElement('div'); scrim.className = 'wx-scrim'; scrim.setAttribute('aria-hidden', 'true');
      scrim.addEventListener('click', function () { closeMenu(); });
      scrim.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
      d.body.appendChild(scrim);
      void scrim.offsetWidth;
    }
    nav.classList.add('open');
    de.classList.add('wx-menu-open');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Fechar menu');
    d.body.style.overflow = 'hidden';
    var first = nav.querySelector('a.on') || nav.querySelector('a');
    if (first) setTimeout(function () { try { first.focus({ preventScroll: true }); } catch (e) {} }, RM ? 0 : 120);
  }
  function closeMenu(keepFocus) {
    if (!nav || !burger || !menuOpen) return;
    menuOpen = false;
    nav.classList.remove('open');
    de.classList.remove('wx-menu-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Abrir menu');
    d.body.style.overflow = '';
    if (keepFocus) { try { burger.focus(); } catch (e) {} }
  }
  if (burger && nav) {
    burger.addEventListener('click', function (e) {
      e.preventDefault();
      if (menuOpen) closeMenu(); else openMenu();
    });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuOpen) closeMenu(true); });
    if (header) header.addEventListener('focusout', function (e) {
      if (menuOpen && e.relatedTarget && !header.contains(e.relatedTarget)) closeMenu();
    });
  }

  /* ============================================================
     TRANSIÇÃO ENTRE PÁGINAS
     ============================================================ */
  var leaving = false, layer = null, tun = null;
  function buildLayer() {
    var o = d.createElement('div');
    o.className = 'wx-fx'; o.setAttribute('aria-hidden', 'true');
    o.innerHTML = '<div class="wx-dk"></div><div class="wx-hf wx-t"></div><div class="wx-hf wx-b"></div><div class="wx-sm"></div>';
    d.body.appendChild(o);
    return o;
  }
  function leave(url) {
    if (leaving) return;
    leaving = true;
    try { sessionStorage.setItem('wx_nav', '1'); } catch (e) {}
    closeMenu();
    if (RM) { location.href = url; return; }
    layer = buildLayer();
    layer.classList.add('lock');
    var dk = layer.querySelector('.wx-dk'), t = layer.querySelector('.wx-t'), b = layer.querySelector('.wx-b'), sm = layer.querySelector('.wx-sm');
    t.style.transform = 'translateY(-101%)'; b.style.transform = 'translateY(101%)';
    tun = tunnelFx('out', layer);
    anim(dk, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-in', fill: 'forwards' });
    anim(sm, [{ transform: 'scaleX(0)', opacity: 0 }, { transform: 'scaleX(.35)', opacity: 1, offset: .4 }, { transform: 'scaleX(1)', opacity: 1 }], { duration: 460, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
    anim(t, [{ transform: 'translateY(-101%)' }, { transform: 'translateY(0)' }], { duration: 380, delay: 230, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' });
    anim(b, [{ transform: 'translateY(101%)' }, { transform: 'translateY(0)' }], { duration: 380, delay: 230, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' });
    if (main) {
      main.style.transformOrigin = '50% ' + Math.round(w.pageYOffset + vh() / 2 - (main.getBoundingClientRect().top + w.pageYOffset)) + 'px';
      mainAnim = anim(main, [{ transform: 'none', opacity: 1 }, { transform: LITE ? 'scale(.94)' : 'perspective(1200px) translate3d(0,0,-160px)', opacity: .2 }], { duration: 520, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
    }
    setTimeout(function () { location.href = url; }, 600);
  }

  function arrive() {
    var hadCover = de.classList.contains('wx-arr');
    if (!hadCover) return;
    /* se o carregamento demorou, a capa do <head> já está sumindo: não repetir o efeito */
    var late = performance.now() > 1350;
    if (RM || late) { de.classList.remove('wx-arr'); return; }
    layer = buildLayer();
    var dk = layer.querySelector('.wx-dk'), t = layer.querySelector('.wx-t'), b = layer.querySelector('.wx-b'), sm = layer.querySelector('.wx-sm');
    dk.style.opacity = '1';
    sm.style.opacity = '1'; sm.style.transform = 'scaleX(1)';
    de.classList.remove('wx-arr');
    tun = tunnelFx('in', layer);
    var D = LITE ? 620 : 720;
    anim(sm, [{ transform: 'scaleX(1) scaleY(1)', opacity: 1 }, { transform: 'scaleX(1) scaleY(3)', opacity: 1, offset: .25 }, { transform: 'scaleX(1.2) scaleY(.5)', opacity: 0 }], { duration: D, easing: 'ease-out', fill: 'forwards' });
    anim(t, [{ transform: 'translateY(0)' }, { transform: 'translateY(-101%)' }], { duration: D, delay: 90, easing: 'cubic-bezier(.75,0,.2,1)', fill: 'forwards' });
    anim(b, [{ transform: 'translateY(0)' }, { transform: 'translateY(101%)' }], { duration: D, delay: 90, easing: 'cubic-bezier(.75,0,.2,1)', fill: 'forwards' });
    anim(dk, [{ opacity: 1 }, { opacity: 0 }], { duration: D * .9, delay: 160, easing: 'ease-in-out', fill: 'forwards' });
    if (main) {
      main.style.transformOrigin = '50% ' + Math.round(vh() / 2 + w.pageYOffset) + 'px';
      anim(main, LITE
        ? [{ transform: 'scale(1.03)', opacity: .4 }, { transform: 'none', opacity: 1 }]
        : [{ transform: 'perspective(1200px) translate3d(0,0,120px)', opacity: .3, filter: 'blur(6px)' }, { transform: 'none', opacity: 1, filter: 'none' }],
        { duration: D + 260, delay: 60, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
    setTimeout(function () {
      if (tun) tun.stop();
      if (layer && layer.parentNode) layer.parentNode.removeChild(layer);
      layer = null; if (main) main.style.transformOrigin = '';
      if (location.hash && !RM) { var el = hashTarget(location.hash); if (el) glowTitle(el); }
    }, D + 420);
  }

  /* voltar pelo botão do navegador (cache de página): limpa a transição */
  w.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    leaving = false;
    if (tun) tun.stop();
    if (layer && layer.parentNode) layer.parentNode.removeChild(layer);
    layer = null; restoreMain();
    try { sessionStorage.removeItem('wx_nav'); } catch (er) {}
    de.classList.remove('wx-arr');
  });

  /* pré-carrega a próxima página ao passar o mouse/tocar (navegação mais rápida) */
  var pref = {};
  function prefetch(url) {
    if (pref[url] || conn.saveData) return;
    pref[url] = 1;
    var l = d.createElement('link'); l.rel = 'prefetch'; l.href = url; d.head.appendChild(l);
  }

  /* ============================================================
     CLIQUES EM LINKS
     ============================================================ */
  function linkInfo(a) {
    if (!a || !a.getAttribute) return null;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' && href.length === 1) return null;
    if (a.target && a.target !== '_self') return null;
    if (a.hasAttribute('download') || /^(mailto|tel|javascript|whatsapp):/i.test(href)) return null;
    var u; try { u = new URL(href, location.href); } catch (e) { return null; }
    if (u.origin !== location.origin || !/^https?:|^file:/.test(u.protocol)) return null;
    if (samePage(u)) return { type: 'sec', hash: u.hash || '#topo', el: hashTarget(u.hash) || main };
    return { type: 'page', url: u.href };
  }

  d.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    var info = linkInfo(a);
    if (!info) { if (a && menuOpen && nav.contains(a)) closeMenu(); return; }
    e.preventDefault();
    var inMenu = nav && nav.contains(a);
    if (info.type === 'page') { leave(info.url); return; }
    if (!info.el) return;
    if (menuOpen) {
      closeMenu();
      setTimeout(function () { goSection(info.el, info.hash, null); }, RM ? 0 : 140);
    } else goSection(info.el, info.hash, inMenu ? a : null);
  });

  ['pointerover', 'touchstart', 'focusin'].forEach(function (ev) {
    d.addEventListener(ev, function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      var info = linkInfo(a);
      if (info && info.type === 'page') prefetch(info.url);
    }, { passive: true });
  });

  /* ============================================================
     INICIALIZAÇÃO
     ============================================================ */
  function realignHash() {
    if (!location.hash) return;
    var el = hashTarget(location.hash);
    if (!el || scrollRun) return;
    var y = targetY(el);
    if (Math.abs(w.pageYOffset - y) > 3) { de.style.scrollBehavior = 'auto'; w.scrollTo(0, y); de.style.scrollBehavior = ''; }
    setActiveByHash(location.hash, false);
  }

  var rz = 0;
  w.addEventListener('resize', function () {
    clearTimeout(rz);
    rz = setTimeout(function () {
      measure(); sizeCanvas(); placeBar(); progress();
      if (menuOpen && !isMobile()) closeMenu();
    }, 120);
  });
  w.addEventListener('popstate', function () {
    var el = hashTarget(location.hash);
    if (el) goSection(el, location.hash, null);
  });

  arrive();
  progress();
  if (pageOn && !secLinks.length) setActive(pageOn); else spy();
  if (location.hash) {
    var userMoved = false;
    var mark = function () { userMoved = true; };
    w.addEventListener('wheel', mark, { passive: true, once: true });
    w.addEventListener('touchstart', mark, { passive: true, once: true });
    var re = function () { if (!userMoved) realignHash(); };
    setTimeout(re, 60);
    w.addEventListener('load', function () { setTimeout(re, 30); });
  }
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { measure(); placeBar(); });
  w.addEventListener('load', function () { measure(); placeBar(); progress(); });
})();
