/* ============================================================
   WEXFORD TECHNOLOGIES | wexford-audio.js
   Botão de som do site (canto inferior direito, acima do WhatsApp)
   com o balão "Clique e escute o som da tecnologia".
   - A música só começa quando o visitante clica (regra dos navegadores).
   - Play/Pause com entrada e saída suaves de volume, em loop.
   - Lembra a escolha entre páginas do site (Home, Cases, 404) e
     continua do mesmo ponto; se o navegador bloquear, retoma no
     primeiro toque/clique do visitante.
   - Se o arquivo de áudio não existir, o botão não aparece.
   - Trilha: assets/audio/trilha-ambiente.mp3 (caminho resolvido a
     partir deste script, funciona em qualquer página/pasta).
   - Incluir com 1 linha:  <script src="assets/js/wexford-audio.js" defer></script>
   ============================================================ */
(function () {
  'use strict';
  if (window.__wxAudio) return;
  window.__wxAudio = 1;

  var d = document, w = window;
  var me = d.currentScript || d.querySelector('script[src*="wexford-audio.js"]');
  var SRC = new URL('../audio/trilha-ambiente.mp3', me ? me.src : location.href).href;
  var VOL = 0.45, KEY = 'wx_snd', KEY_T = 'wx_snd_t', KEY_TIP = 'wx_snd_tip';
  var RM = w.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ss = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
             set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };

  /* Confere se o arquivo existe antes de mostrar o botão */
  fetch(SRC, { method: 'HEAD', cache: 'no-cache' }).then(function (r) {
    if (r.ok) init(); else console.info('[wexford-audio] trilha não encontrada em ' + SRC);
  }).catch(function () { init(); /* ex.: aberto via file:// */ });

  function init() {
    var hasFab = !!d.querySelector('.fab');
    var css =
      '.wx-snd{position:fixed;right:22px;bottom:calc(' + (hasFab ? 92 : 18) + 'px + env(safe-area-inset-bottom,0px));z-index:26;width:52px;height:52px;border-radius:50%;' +
      'display:grid;place-items:center;cursor:pointer;color:#3dd2ff;background:rgba(10,18,34,.82);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);' +
      'border:1px solid rgba(61,210,255,.45);box-shadow:0 8px 26px rgba(0,0,0,.45),0 0 18px rgba(61,210,255,.25);padding:0;transition:transform .2s,box-shadow .25s,border-color .25s;-webkit-tap-highlight-color:transparent}' +
      '.wx-snd:hover{transform:scale(1.07);box-shadow:0 10px 30px rgba(0,0,0,.5),0 0 26px rgba(61,210,255,.45)}' +
      '.wx-snd:focus-visible{outline:3px solid #fff;outline-offset:3px}' +
      '.wx-snd::before{content:"";position:absolute;inset:-6px;border-radius:50%;border:1px solid rgba(61,210,255,.5);opacity:0;pointer-events:none}' +
      '.wx-snd.on::before{animation:wxsndr 2.2s ease-out infinite}@keyframes wxsndr{0%{transform:scale(.85);opacity:.8}100%{transform:scale(1.35);opacity:0}}' +
      '.wx-snd .eq{display:flex;align-items:flex-end;gap:3px;height:18px}.wx-snd .eq i{display:block;width:3px;height:6px;border-radius:2px;background:currentColor;box-shadow:0 0 6px rgba(61,210,255,.8)}' +
      '.wx-snd.on .eq i{animation:wxeq .9s ease-in-out infinite alternate}.wx-snd.on .eq i:nth-child(2){animation-delay:-.3s}.wx-snd.on .eq i:nth-child(3){animation-delay:-.6s}.wx-snd.on .eq i:nth-child(4){animation-delay:-.15s}' +
      '@keyframes wxeq{0%{height:4px}100%{height:18px}}' +
      '.wx-snd .off{position:absolute;width:26px;height:2px;background:#ff6b7a;border-radius:2px;transform:rotate(-45deg);box-shadow:0 0 6px rgba(255,107,122,.7);transition:opacity .2s}.wx-snd.on .off{opacity:0}' +
      '.wx-snd-tip{position:fixed;right:86px;bottom:calc(' + (hasFab ? 98 : 24) + 'px + env(safe-area-inset-bottom,0px));z-index:26;max-width:min(240px,calc(100vw - 110px));padding:10px 14px;border-radius:14px;' +
      'font:600 13px/1.35 Inter,system-ui,sans-serif;color:#f5f8ff;background:rgba(10,18,34,.92);border:1px solid rgba(61,210,255,.45);box-shadow:0 10px 30px rgba(0,0,0,.45),0 0 18px rgba(61,210,255,.2);' +
      'cursor:pointer;opacity:0;transform:translateX(8px);transition:opacity .35s,transform .35s;pointer-events:none}' +
      '.wx-snd-tip::after{content:"";position:absolute;right:-6px;top:50%;width:10px;height:10px;margin-top:-5px;background:inherit;border-right:1px solid rgba(61,210,255,.45);border-top:1px solid rgba(61,210,255,.45);transform:rotate(45deg)}' +
      '.wx-snd-tip.show{opacity:1;transform:none;pointer-events:auto}' +
      '@media(max-width:640px){.wx-snd{right:24px;width:48px;height:48px}.wx-snd-tip{right:80px}}' +
      '@media(prefers-reduced-motion:reduce){.wx-snd.on::before,.wx-snd.on .eq i{animation:none}.wx-snd.on .eq i{height:12px}.wx-snd-tip{transition:none}}' +
      '@media print{.wx-snd,.wx-snd-tip{display:none}}';
    var st = d.createElement('style'); st.textContent = css; d.head.appendChild(st);

    var btn = d.createElement('button');
    btn.type = 'button'; btn.className = 'wx-snd';
    btn.innerHTML = '<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="off" aria-hidden="true"></span>';
    var tip = d.createElement('div');
    tip.className = 'wx-snd-tip'; tip.setAttribute('aria-hidden', 'true');
    tip.textContent = 'Clique e escute o som da tecnologia';
    d.body.appendChild(tip); d.body.appendChild(btn);

    var au = new Audio();
    au.loop = true; au.preload = 'none'; au.volume = 0; au.src = SRC;
    var playing = false, fadeRaf = 0, wantResume = ss.get(KEY) === '1';

    function label() {
      btn.classList.toggle('on', playing);
      btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      btn.setAttribute('aria-label', playing ? 'Pausar a música do site' : 'Tocar a música do site');
      btn.title = playing ? 'Pausar som' : 'Ouvir o som da tecnologia';
    }
    function fade(to, ms, done) {
      cancelAnimationFrame(fadeRaf);
      var from = au.volume, t0 = performance.now();
      if (RM) ms = 150;
      (function step(t) {
        var k = Math.min(1, (t - t0) / ms);
        au.volume = Math.max(0, Math.min(1, from + (to - from) * k));
        if (k < 1) fadeRaf = requestAnimationFrame(step); else if (done) done();
      })(t0);
    }
    function play(resume) {
      if (resume) { var t = parseFloat(ss.get(KEY_T)); if (t > 0) { try { au.currentTime = t; } catch (e) {} } }
      au.preload = 'auto';
      var p = au.play();
      playing = true; label(); ss.set(KEY, '1');
      fade(VOL, 1200);
      if (p && p.catch) p.catch(function () {
        /* bloqueado pelo navegador: volta ao estado pausado e espera um gesto */
        playing = false; label();
        if (resume) armResume();
      });
    }
    function pause() {
      playing = false; label(); ss.set(KEY, '0');
      fade(0, 500, function () { if (!playing) au.pause(); });
    }
    function hideTip() { tip.classList.remove('show'); }
    function armResume() {
      var go = function (e) {
        if (e && e.target && e.target.closest && e.target.closest('.wx-snd')) return clean();
        clean(); if (!playing && ss.get(KEY) === '1') play(true);
      };
      var clean = function () { ['pointerdown', 'keydown'].forEach(function (ev) { d.removeEventListener(ev, go, true); }); };
      ['pointerdown', 'keydown'].forEach(function (ev) { d.addEventListener(ev, go, true); });
    }

    btn.addEventListener('click', function () {
      hideTip(); ss.set(KEY_TIP, '1');
      if (playing) pause(); else play(false);
    });
    tip.addEventListener('click', function () { btn.click(); });
    au.addEventListener('error', function () {
      playing = false; label();
      tip.textContent = 'Não foi possível carregar o som agora.'; tip.classList.add('show');
      setTimeout(hideTip, 4000);
    });

    /* guarda o ponto da música ao trocar de página */
    w.addEventListener('pagehide', function () { if (!isNaN(au.currentTime)) ss.set(KEY_T, String(au.currentTime)); });

    if ('mediaSession' in navigator && w.MediaMetadata) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({ title: 'Som da tecnologia', artist: 'Wexford Technologies' });
        navigator.mediaSession.setActionHandler('play', function () { play(false); });
        navigator.mediaSession.setActionHandler('pause', pause);
      } catch (e) {}
    }

    label();
    if (wantResume) play(true);
    else if (ss.get(KEY_TIP) !== '1') {
      setTimeout(function () { if (!playing) tip.classList.add('show'); }, 2500);
      setTimeout(hideTip, 11500);
    }
  }
})();
