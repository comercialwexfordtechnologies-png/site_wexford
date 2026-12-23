/* ============================================================
   WEXFORD TECHNOLOGIES | home-v2.js
   1) Encaixa a tela (ilustrativa ou definitiva) nos aparelhos 3D.
   2) Preenche a vitrine com assets/js/produtos.js.
   3) Leva a intenção do visitante (demonstração, proposta...) até o
      formulário e prepara os dados para o CRM (window.WX_LEAD).
   ============================================================ */
(function () {
  'use strict';
  var d = document, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };

  /* cantos da tela em cada render (tools/render3d/quads.json) */
  var Q = /*QUADS*/{"notebook-a":{"w":1299,"h":941,"quad":[[307.79,32.38],[1251.28,51.27],[1267.93,668.37],[375.75,585.29]]},"notebook-b":{"w":1293,"h":904,"quad":[[42.47,35.92],[1007.99,33.98],[947.32,598.53],[30.47,656.59]]},"monitor":{"w":1266,"h":985,"quad":[[21.38,53.51],[1236.48,32.85],[1224.27,784.69],[17.29,733.42]]},"tablet":{"w":1265,"h":969,"quad":[[269.46,27.37],[1224.12,197.79],[997.01,924.18],[24.5,675.67]]},"celular-a":{"w":649,"h":1146,"quad":[[26.29,70.81],[456.83,11.0],[649.12,1036.91],[225.22,1134.74]]},"celular-b":{"w":659,"h":1143,"quad":[[210.38,10.37],[632.94,70.21],[414.27,1131.15],[-2.33,1030.32]]}}/*FIM*/;
  var SIZE = { notebook: [1280, 800, 22], monitor: [1280, 720, 10], tablet: [1160, 805, 35], celular: [390, 865, 62] };

  /* ---------- telas ilustrativas ---------- */
  function n(k, s) { var o = ''; for (var i = 0; i < k; i++) o += typeof s === 'function' ? s(i) : s; return o; }
  function w(p, c) { return '<i' + (c ? ' class="' + c + '"' : '') + ' style="width:' + p + '%"></i>'; }
  var PERSON = '<div class="av"><i></i><div>' + w(90) + '<i></i></div></div>';
  var AREA = '<svg viewBox="0 0 600 220" preserveAspectRatio="none"><path d="M0 190C70 170 100 120 160 132S250 170 310 104 400 84 450 92 540 30 600 22V220H0z" fill="rgba(var(--a),.2)"/><path d="M0 190C70 170 100 120 160 132S250 170 310 104 400 84 450 92 540 30 600 22" fill="none" stroke="rgb(var(--a))" stroke-width="5"/></svg>';
  var RING = '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="44" fill="none" stroke="rgba(150,185,240,.18)" stroke-width="15"/><circle cx="60" cy="60" r="44" fill="none" stroke="rgb(var(--a))" stroke-width="15" stroke-linecap="round" stroke-dasharray="190 277" transform="rotate(-90 60 60)"/></svg>';
  function bars(h) { return '<svg viewBox="0 0 ' + h.length * 40 + ' 200" preserveAspectRatio="none">' + h.map(function (v, i) { return '<rect x="' + (i * 40 + 7) + '" y="' + (200 - v) + '" width="26" height="' + v + '" rx="5" fill="' + (i % 3 === 2 ? 'rgb(var(--a))' : '#2563eb') + '"/>'; }).join('') + '</svg>'; }
  function house(i) { return '<svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMax slice"><rect width="200" height="120" fill="#12264d"/><circle cx="' + (150 - i * 14) + '" cy="30" r="13" fill="rgb(var(--a))" opacity=".55"/>' +
    (i % 2 ? '<path d="M44 120V62l56-32 56 32v58z" fill="#2c4f94"/><path d="M34 68l66-38 66 38" fill="none" stroke="#7fb4ff" stroke-width="6"/><path d="M88 120V86h24v34z" fill="#0b1730"/><path d="M58 76h20v18H58zM122 76h20v18h-20z" fill="#bfe6ff"/>'
           : '<path d="M52 120V26h46v94z" fill="#34589f"/><path d="M98 120V46h50v74z" fill="#24427f"/><path d="M60 38h10v12H60zM80 38h10v12H80zM60 60h10v12H60zM80 60h10v12H80zM60 82h10v12H60zM80 82h10v12H80zM108 58h12v12h-12zM128 58h12v12h-12zM108 80h12v12h-12zM128 80h12v12h-12z" fill="#bfe6ff"/>') + '</svg>'; }
  function side(k) { return '<div class="sd"><b></b><i class="a"></i>' + n(k, '<i></i>') + '</div>'; }
  function desk(t, body, k) { return side(k || 7) + '<div class="mn"><div class="tp"><span>' + t + '</span><i></i><i></i></div>' + body + '</div>'; }
  function grid(c, r, h) { return '<div class="rw" style="grid-template-columns:' + c + ';grid-template-rows:' + (r || '1fr') + '">' + h + '</div>'; }
  function pn(h, st) { return '<div class="pn"' + (st ? ' style="' + st + '"' : '') + '>' + h + '</div>'; }
  var chatB = '<div class="bb">' + w(100) + w(64) + '</div><div class="bb me">' + w(100) + w(80) + '</div><div class="bb" style="width:46%">' + w(100) + '</div><div class="bb me" style="width:52%">' + w(100) + '</div>';
  var UI = {
    conversa: function (t) { return desk(t, grid('290px 1fr 220px', '', pn(n(6, PERSON), 'gap:26px') + pn(chatB + chatB, 'gap:20px') + pn('<div class="orb" style="width:96px;height:96px;margin:6px auto"></div>' + w(100) + w(70) + w(86, 'a') + w(60)))); },
    imoveis: function (t) { return desk(t, grid('1fr 1fr 1fr', '1fr 1fr', n(6, function (i) { return pn('<div style="flex:1;min-height:0;margin:-22px -22px 2px;overflow:hidden">' + house(i) + '</div>' + w(82) + w(46, 'a')); })), 6); },
    funil: function (t) { return desk(t, grid('repeat(4,1fr)', '', [5, 4, 4, 3].map(function (k, i) { return pn('<i class="a" style="width:' + (76 - i * 8) + '%;opacity:' + (1 - i * .18) + '"></i>' + n(k, pn(PERSON + w(80), 'flex:none;padding:16px'))); }).join('')), 8); },
    resultado: function (t) { return desk(t, grid('1.5fr 1fr', '1.2fr 1fr', pn(w(30) + AREA) + pn(w(50) + n(5, function (i) { return '<i class="' + (i % 2 ? '' : 'a') + '" style="height:26px;width:' + (100 - i * 17) + '%;margin:0 auto"></i>'; }), 'gap:16px') + pn(w(30) + bars([60, 90, 80, 110, 100, 140, 130, 160, 180])) + pn(w(50) + RING)), 6); },
    chat: function (t) { return '<div class="tp"><span>' + t + '</span><i style="width:44px"></i></div>' + n(2, chatB) + '<div class="bb" style="width:auto;margin-top:auto;border-radius:40px">' + w(50) + '</div>'; },
    imovel: function (t) { return '<div class="tp"><span>' + t + '</span><i style="width:44px"></i></div>' + n(3, function (i) { return pn('<div style="height:134px;margin:-22px -22px 0;overflow:hidden">' + house(i + 1) + '</div>' + w(78) + w(42, 'a')); }); },
    painel: function (t) { return '<div class="tp"><span>' + t + '</span><i style="width:44px"></i></div>' + pn(w(40) + '<div style="height:150px">' + AREA + '</div>') + pn(n(4, PERSON), 'gap:22px') + pn(w(50) + '<div style="height:120px">' + bars([60, 100, 90, 140, 120, 170]) + '</div>'); }
  };

  /* ---------- encaixe em perspectiva ---------- */
  function homog(W, H, q) { /* retângulo W x H -> quadrilátero q, como matrix3d */
    var x0 = q[0][0], y0 = q[0][1], x1 = q[1][0], y1 = q[1][1], x2 = q[2][0], y2 = q[2][1], x3 = q[3][0], y3 = q[3][1];
    var dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
    var det = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / det, h = (dx1 * dy3 - dx3 * dy1) / det;
    var a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, c = y1 - y0 + g * y1, e = y3 - y0 + h * y3;
    return [a / W, c / W, 0, g / W, b / H, e / H, 0, h / H, 0, 0, 1, 0, x0, y0, 0, 1];
  }
  /* ---------- espelho da Home no notebook e no celular da abertura ----------
     A tela é composta por camadas: fundo e textos são imagens leves da própria Home
     (tools/espelho/capturar.js) e a animação 3D é a mesma cena da página, redesenhada
     no mesmo instante com o enquadramento desktop ou mobile. Nada é carregado de novo. */
  var MIR = /*ESPELHO*/{"desktop":{"w":1440,"h":900,"z":0.88889,"px":0.62,"hero":[85,1440,730],"g":[3.5,1.4,0.96]},"mobile":{"w":390,"h":813,"z":1,"topo":52,"px":0.8,"hero":[69,390,931.7],"g":[0,-1.199,0.5]}}/*FIM*/, ESP = [], espN = 0, espOn = true, espR, espCam, espT = 0, espL = 0, espQ = 0;
  function espelho(s, k) {
    var v = MIR[k], b = d.createElement('div'), c = d.createElement('canvas'), H = window.WX_HERO;
    b.className = 'mir ' + k; b.style.width = v.w + 'px'; b.style.height = v.h + 'px';
    if (v.topo) b.style.top = v.topo + 'px';
    b.style.transform = 'scale(' + v.z + ')';
    ['fundo', 'frente'].forEach(function (n) {
      var im = new Image(); im.alt = ''; im.decoding = 'async'; im.src = 'assets/img/espelho/' + k + '-' + n + '.webp?v=1'; b.appendChild(im);
      if (n === 'fundo') b.appendChild(c);
    });
    s.appendChild(b);
    if (!H) return;
    if (!espR) {
      try { espR = new THREE.WebGLRenderer({ alpha: true, antialias: true }); } catch (e) { return; }
      var lado = function (i) { return Math.max.apply(0, Object.keys(MIR).map(function (n) { return Math.round(MIR[n].hero[i] * MIR[n].px); })); };
      espR.setPixelRatio(1); espR.setSize(lado(1), lado(2), false);
      espCam = new THREE.PerspectiveCamera(50, 1, .1, 100); espCam.position.z = 9;
    }
    c.width = Math.round(v.hero[1] * v.px); c.height = Math.round(v.hero[2] * v.px);
    c.style.cssText = 'top:' + v.hero[0] + 'px;width:' + v.hero[1] + 'px;height:' + v.hero[2] + 'px';
    ESP.push({ v: v, c: c, x: c.getContext('2d') });
    if (!H.espelho) {
      H.espelho = function () { /* um aparelho por quadro: metade do custo e movimento contínuo */
        if (!espOn) return;
        if (RM) return ESP.forEach(espDraw);
        var t = performance.now(); espT += (Math.min(t - espL, 100) - espT) * .05; espL = t; /* média do tempo entre quadros */
        if (espQ-- > 0) return;
        espQ = espT > 22 ? 1 : 0; /* aparelho lento: o espelho atualiza menos e a página continua fluida */
        espDraw(ESP[espN++ % ESP.length]);
      };
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { espOn = es[0].isIntersecting; }, { rootMargin: '80px' }).observe(d.querySelector('.hs'));
    }
    if (RM) H.draw();
  }
  /* a cena é a mesma da página; só o desenho sai numa tela pequena própria, para não copiar a tela cheia */
  function espDraw(e) {
    var H = window.WX_HERO, g = H.g, v = e.v, w = e.c.width, h = e.c.height;
    var x = g.position.x, y = g.position.y, z = g.scale.x, m = H.P.material, sz = m.size, A = espR.domElement;
    espCam.aspect = v.hero[1] / v.hero[2]; espCam.updateProjectionMatrix();
    g.position.set(v.g[0], v.g[1], 0); g.scale.set(v.g[2], v.g[2], v.g[2]); m.size = sz * h / A.height;
    espR.setViewport(0, 0, w, h); espR.render(H.sc, espCam);
    g.position.set(x, y, 0); g.scale.set(z, z, z); m.size = sz;
    e.x.clearRect(0, 0, w, h); e.x.drawImage(A, 0, A.height - h, w, h, 0, 0, w, h);
  }

  var P = window.WX_PRODUTOS || {};
  function mount(dv) {
    var k = dv.getAttribute('data-dv'), m = Q[k], t = SIZE[k.split('-')[0]], s = dv.querySelector('.dv-s');
    if (!m || !s) return;
    s.style.width = t[0] + 'px'; s.style.height = t[1] + 'px'; s.style.borderRadius = t[2] + 'px';
    var card = dv.closest('[data-produto]'), real = '';
    if (card && P[card.id.slice(2)]) real = (P[card.id.slice(2)].telas || [])[$$('.dv', card).indexOf(dv)] || '';
    real = real || dv.getAttribute('data-real') || '';
    var esp = dv.getAttribute('data-espelho');
    if (esp) espelho(s, esp);
    else if (real) { var im = new Image(); im.alt = ''; im.decoding = 'async'; im.src = real; s.appendChild(im); }
    else {
      var u = d.createElement('div'); u.className = 'ui' + (t[0] < 500 ? ' ph' : '');
      u.innerHTML = UI[dv.getAttribute('data-ui')](dv.getAttribute('data-t') || ''); s.appendChild(u);
    }
    var H = homog(t[0], t[1], m.quad).map(function (v) { return +v.toFixed(8); }).join(',');
    function fit() { var z = dv.clientWidth / m.w; if (z) { s.style.transform = 'scale(' + z.toFixed(5) + ') matrix3d(' + H + ')'; s.classList.add('on'); } }
    fit();
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(dv); else addEventListener('resize', fit);
  }
  var dvs = $$('.dv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); mount(e.target); } }); }, { rootMargin: '500px' });
    dvs.forEach(function (e) { io.observe(e); });
  } else dvs.forEach(mount);

  /* ---------- vitrine ---------- */
  var REV = /[?&]homologacao=1/.test(location.search);
  $$('.pd').forEach(function (c) {
    var p = P[c.id.slice(2)], nm = c.getAttribute('data-produto'); if (!p) return;
    var tx = c.querySelector('.pd-d'), a = c.querySelector('.lk');
    if (p.confirmado && p.descricao) {
      tx.textContent = p.descricao;
      a.setAttribute('data-intent', 'Solicitar demonstração'); a.querySelector('span').textContent = 'Solicitar demonstração';
      a.setAttribute('aria-label', 'Solicitar demonstração: ' + nm);
    } else if (REV) {
      tx.innerHTML = '<b class="pd-r">Texto para aprovar</b><br>'; tx.appendChild(d.createTextNode(p.descricao || 'Sem descrição na referência. Informe a finalidade.'));
    }
  });

  /* ---------- apresentação dos produtos (dialog) ---------- */
  function openAp(id) {
    var ap = d.getElementById(id); if (!ap || !ap.showModal) return;
    var im = ap.querySelector('.ap-m img'); if (!im.getAttribute('src')) im.src = im.getAttribute('data-src');
    interest(ap.getAttribute('data-produto')); ap.showModal(); ap.scrollTop = 0;
  }
  $$('[data-ap]').forEach(function (b) { b.addEventListener('click', function () { openAp(b.getAttribute('data-ap')); }); });
  $$('.ap').forEach(function (ap) {
    var m = ap.querySelector('.ap-m'), im = m.querySelector('img'), cap = ap.querySelector('.ap-c span'), th = $$('.ap-t', ap);
    ap.querySelector('.ap-x').addEventListener('click', function () { ap.close(); });
    ap.addEventListener('click', function (e) { if (e.target === ap) ap.close(); });
    ap.addEventListener('close', function () { m.classList.remove('z'); });
    m.addEventListener('click', function (e) {
      var r = m.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      if (m.classList.toggle('z')) { m.scrollLeft = (m.scrollWidth - r.width) * (e.detail ? x : .5); m.scrollTop = (m.scrollHeight - r.height) * (e.detail ? y : .5); }
    });
    function show(b) {
      th.forEach(function (t) { if (t === b) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
      m.classList.remove('z'); m.classList.add('sw'); cap.textContent = b.getAttribute('data-c');
      var n = new Image(), src = 'assets/img/produtos/' + b.getAttribute('data-k') + '.webp';
      n.onload = n.onerror = function () { if (b.hasAttribute('aria-current')) { im.src = src; im.alt = ap.getAttribute('data-produto') + ': ' + b.getAttribute('data-c'); m.classList.remove('sw'); } };
      n.src = src;
    }
    th.forEach(function (b) { b.addEventListener('click', function () { show(b); }); });
    ap.addEventListener('keydown', function (e) {
      if (m.classList.contains('z') || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
      var i = th.findIndex(function (t) { return t.hasAttribute('aria-current'); }), n = th[(i + (e.key === 'ArrowRight' ? 1 : th.length - 1)) % th.length];
      e.preventDefault(); show(n); if (th.indexOf(d.activeElement) >= 0) n.focus();
    });
  });

  /* ---------- produto de interesse -> WhatsApp ---------- */
  function interest(nm) { /* o botão flutuante passa a citar o último produto que o visitante abriu */
    var f = d.querySelector('.fab'); if (!nm || !f) return;
    lead.interesse = nm;
    f.href = 'https://wa.me/5519999643611?text=' + encodeURIComponent('Olá! Vim pelo site da Wexford e tenho interesse em: ' + nm + '.');
  }
  /* campanhas: leva os parâmetros utm_ para as páginas internas */
  if (/[?&]utm_/.test(location.search)) $$('a[href="imobiliarias.html"],a[href="./"]').forEach(function (a) { a.href = a.getAttribute('href') + location.search; });

  /* ---------- intenção -> formulário / CRM ---------- */
  var lead = { intencao: '', interesse: d.body.getAttribute('data-interesse') || '' }, sel = d.getElementById('cf-assunto'), msg = d.getElementById('cf-msg');
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-intent]'); if (!a) return;
    var box = a.closest('[data-produto]');
    lead.intencao = a.getAttribute('data-intent'); var ap = a.closest('.ap'); if (ap) ap.close();
    if (box) interest(box.getAttribute('data-produto')); else lead.interesse = d.body.getAttribute('data-interesse') || '';
    if (sel) { sel.value = lead.intencao; sel.dispatchEvent(new Event('change')); }
    if (msg && (!msg.value || msg.value === msg.__auto)) {
      msg.value = msg.__auto = lead.interesse ? 'Tenho interesse em: ' + lead.interesse + '. ' : '';
      msg.dispatchEvent(new Event('input'));
    }
  }, true);
  if (sel) sel.addEventListener('change', function () { if (sel.value !== lead.intencao) lead.intencao = ''; });
  /* campos extras enviados junto do formulário quando houver endpoint */
  window.WX_LEAD = function () {
    var o = { intencao: lead.intencao, interesse: lead.interesse, canal: 'site' }, q = new URLSearchParams(location.search);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) { if (q.get(k)) o[k] = q.get(k).slice(0, 120); });
    return o;
  };

  /* ---------- entrada suave e profundidade ---------- */
  if (RM) return;
  if ('IntersectionObserver' in window) {
    var it = $$('.pil,.imo,.pd,.emp,.sh,.el li,.eco-c'), ro = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); ro.unobserve(x.target); setTimeout(function () { x.target.classList.remove('rv', 'in'); }, 1300); } }); }, { threshold: .08 });
    it.forEach(function (e) { if (e.getBoundingClientRect().top > innerHeight) { e.classList.add('rv'); ro.observe(e); } });
  }
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) $$('.pd-z').forEach(function (z) {
    z.addEventListener('pointermove', function (e) { var r = z.getBoundingClientRect(); z.style.setProperty('--ty', (((e.clientX - r.left) / r.width - .5) * 5).toFixed(2) + 'deg'); z.style.setProperty('--tx', ((.5 - (e.clientY - r.top) / r.height) * 4).toFixed(2) + 'deg'); });
    z.addEventListener('pointerleave', function () { z.style.setProperty('--tx', '0deg'); z.style.setProperty('--ty', '0deg'); });
  });
  var hs = d.querySelector('.hs');
  if (hs && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    var tk = 0; hs.style.transition = 'translate .5s ease-out';
    addEventListener('pointermove', function (e) { if (tk || scrollY > innerHeight) return; tk = requestAnimationFrame(function () { tk = 0; hs.style.translate = ((.5 - e.clientX / innerWidth) * 16).toFixed(1) + 'px ' + ((.5 - e.clientY / innerHeight) * 9).toFixed(1) + 'px'; }); }, { passive: true });
  }
})();
