/* Wexford Technologies — aviso e preferências de cookies (LGPD)
 *
 * Categorias: necessarios (sempre ativos), analiticos, marketing.
 * Nada opcional roda antes do consentimento. Para incluir um script opcional no futuro
 * (ex.: Google Analytics, Meta Pixel), escreva-o assim e ele só será ativado após o "sim":
 *
 *   <script type="text/plain" data-cookie-category="analiticos" data-src="https://..."></script>
 *   <script type="text/plain" data-cookie-category="marketing"> ...código inline... </script>
 *
 * API: window.wxConsent.get(), .has('analiticos'), .open() (abre as preferências),
 *      .onChange(fn). Também dispara o evento "wx:consent" em window.
 * A escolha fica salva por 12 meses (localStorage "wx_consent", com cookie de reserva).
 */
(function () {
  'use strict';
  if (window.wxConsent) return;

  var KEY = 'wx_consent', VERSION = 1, MAX_AGE = 365 * 24 * 3600 * 1000;
  var POLICY = '/privacidade.html';
  var CATS = ['analiticos', 'marketing'];
  var listeners = [], state = read(), banner = null, modal = null, lastFocus = null;

  /* ---------- armazenamento ---------- */
  function read() {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) {}
    if (!raw) {
      var m = document.cookie.match(/(?:^|;\s*)wx_consent=([^;]+)/);
      if (m) try { raw = decodeURIComponent(m[1]); } catch (e) {}
    }
    if (!raw) return null;
    try {
      var s = JSON.parse(raw);
      if (!s || s.v !== VERSION || !s.ts || Date.now() - s.ts > MAX_AGE) return null;
      return { v: VERSION, necessarios: true, analiticos: !!s.analiticos, marketing: !!s.marketing, ts: s.ts };
    } catch (e) { return null; }
  }
  function save(analiticos, marketing) {
    state = { v: VERSION, necessarios: true, analiticos: !!analiticos, marketing: !!marketing, ts: Date.now() };
    var raw = JSON.stringify(state);
    try { localStorage.setItem(KEY, raw); } catch (e) {}
    try {
      document.cookie = 'wx_consent=' + encodeURIComponent(raw) + ';max-age=' + (MAX_AGE / 1000) +
        ';path=/;SameSite=Lax' + (location.protocol === 'https:' ? ';Secure' : '');
    } catch (e) {}
    apply();
    listeners.forEach(function (fn) { try { fn(state); } catch (e) {} });
    try { window.dispatchEvent(new CustomEvent('wx:consent', { detail: state })); } catch (e) {}
  }

  /* ---------- ativa scripts bloqueados ---------- */
  function apply() {
    if (!state) return;
    var list = document.querySelectorAll('script[type="text/plain"][data-cookie-category]');
    for (var i = 0; i < list.length; i++) {
      var old = list[i], cat = old.getAttribute('data-cookie-category');
      if (!state[cat] || old.getAttribute('data-cookie-on')) continue;
      old.setAttribute('data-cookie-on', '1');
      var s = document.createElement('script');
      for (var j = 0; j < old.attributes.length; j++) {
        var a = old.attributes[j];
        if (a.name === 'type' || a.name === 'data-src' || a.name === 'data-cookie-on') continue;
        s.setAttribute(a.name, a.value);
      }
      if (old.getAttribute('data-src')) s.src = old.getAttribute('data-src');
      else s.text = old.text;
      old.parentNode.insertBefore(s, old.nextSibling);
    }
  }

  /* ---------- interface ---------- */
  var CSS =
    '.wxc,.wxc *{box-sizing:border-box}' +
    '.wxc{font:400 15px/1.55 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#f5f8ff;-webkit-font-smoothing:antialiased}' +
    '.wxc-bar{position:fixed;left:22px;bottom:calc(22px + env(safe-area-inset-bottom,0px));z-index:2147482500;width:min(460px,calc(100vw - 44px));padding:22px 22px 20px;border-radius:20px;' +
      'background:linear-gradient(160deg,rgba(18,28,52,.97),rgba(8,13,28,.97));border:1px solid rgba(61,210,255,.28);' +
      'box-shadow:0 24px 60px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.03) inset,0 0 40px rgba(47,123,255,.12);' +
      'opacity:0;transform:translateY(16px);transition:opacity .45s ease,transform .45s cubic-bezier(.2,.7,.2,1)}' +
    '.wxc-bar.on{opacity:1;transform:none}' +
    '.wxc h2{margin:0 0 6px;font-size:17px;font-weight:700;letter-spacing:-.01em;display:flex;align-items:center;gap:10px}' +
    '.wxc h2 svg{width:22px;height:22px;flex:none;color:#3dd2ff}' +
    '.wxc p{margin:0;color:#b4c2d8;font-size:14px}' +
    '.wxc a.wxc-link{color:#3dd2ff;text-decoration:underline;text-underline-offset:3px}' +
    '.wxc-btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}' +
    '.wxc button{font:inherit;font-size:14px;font-weight:700;border-radius:999px;padding:11px 18px;cursor:pointer;border:1px solid #22304a;background:transparent;color:#f5f8ff;transition:border-color .2s,background .2s,transform .2s;min-height:44px}' +
    '.wxc button:hover{border-color:#3dd2ff}' +
    '.wxc button:focus-visible,.wxc a:focus-visible,.wxc input:focus-visible+span{outline:2px solid #3dd2ff;outline-offset:3px}' +
    '.wxc button.wxc-pri{background:#3dd2ff;border-color:#3dd2ff;color:#04101c}' +
    '.wxc button.wxc-pri:hover{transform:translateY(-1px);box-shadow:0 8px 24px rgba(61,210,255,.3)}' +
    '.wxc-btns .wxc-pri{flex:1 1 100%}.wxc-btns button:not(.wxc-pri){flex:1 1 0}' +
    '.wxc-ov{position:fixed;inset:0;z-index:2147482600;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(2,6,14,.68);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);opacity:0;transition:opacity .3s}' +
    '.wxc-ov.on{opacity:1}' +
    '.wxc-dlg{width:min(560px,100%);max-height:calc(100vh - 36px);max-height:calc(100dvh - 36px);overflow:auto;padding:26px;border-radius:22px;background:linear-gradient(160deg,#121c34,#080d1c);border:1px solid rgba(61,210,255,.28);box-shadow:0 30px 80px rgba(0,0,0,.6);transform:translateY(12px) scale(.98);transition:transform .35s cubic-bezier(.2,.7,.2,1)}' +
    '.wxc-ov.on .wxc-dlg{transform:none}' +
    '.wxc-dlg h2{font-size:20px;margin-bottom:8px}' +
    '.wxc-cat{display:flex;gap:16px;align-items:flex-start;justify-content:space-between;padding:16px 0;border-top:1px solid #1b2840}' +
    '.wxc-cat:first-of-type{margin-top:14px}' +
    '.wxc-cat b{display:block;font-size:15px;margin-bottom:2px}' +
    '.wxc-cat p{font-size:13.5px}' +
    '.wxc-sw{position:relative;display:inline-block;vertical-align:top;flex:none;width:50px;height:28px;margin-top:2px}' +
    '.wxc-sw input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;z-index:1}' +
    '.wxc-sw span{position:absolute;inset:0;border-radius:999px;background:#22304a;transition:background .2s}' +
    '.wxc-sw span::after{content:"";position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#d7e2f3;transition:transform .2s}' +
    '.wxc-sw input:checked+span{background:#3dd2ff}.wxc-sw input:checked+span::after{transform:translateX(22px);background:#04101c}' +
    '.wxc-sw input:disabled{cursor:not-allowed}.wxc-sw input:disabled+span{opacity:.6}' +
    '.wxc-fix{font-size:12px;font-weight:700;color:#3dd2ff;white-space:nowrap;margin-top:5px}' +
    '.wxc-dlg .wxc-btns{border-top:1px solid #1b2840;padding-top:18px;margin-top:4px}' +
    '.wxc-dlg .wxc-btns button{flex:1 1 auto}' +
    '@media(max-width:640px){.wxc-bar{left:10px;right:10px;width:auto;bottom:calc(10px + env(safe-area-inset-bottom,0px));padding:18px 16px 16px;border-radius:18px}' +
      '.wxc h2{font-size:16px}.wxc p{font-size:13.5px}.wxc-btns{gap:8px;margin-top:14px}.wxc button{padding:10px 12px;font-size:13.5px}' +
      '.wxc-ov{align-items:flex-end;padding:0}.wxc-dlg{border-radius:22px 22px 0 0;padding:22px 18px calc(18px + env(safe-area-inset-bottom,0px));max-height:92vh;max-height:92dvh}}' +
    '@media(prefers-reduced-motion:reduce){.wxc-bar,.wxc-ov,.wxc-dlg{transition:none}}' +
    '@media print{.wxc{display:none}}';

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.4A9 9 0 1 1 11.6 3a3.2 3.2 0 0 0 4 4 3.2 3.2 0 0 0 4 4 3 3 0 0 0 1.4 1.4z"/><circle cx="8.5" cy="10.5" r=".6" fill="currentColor"/><circle cx="13" cy="15.5" r=".6" fill="currentColor"/><circle cx="8" cy="15" r=".6" fill="currentColor"/></svg>';

  function css() {
    if (document.getElementById('wxc-css')) return;
    var st = document.createElement('style');
    st.id = 'wxc-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function showBanner() {
    if (banner) return;
    css();
    banner = document.createElement('div');
    banner.className = 'wxc wxc-bar';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Aviso de cookies');
    banner.innerHTML =
      '<h2>' + ICON + 'Sua privacidade importa</h2>' +
      '<p>Usamos cookies necessários para o site funcionar. Com a sua permissão, também usaremos cookies analíticos e de marketing para entender como o site é usado e melhorar nossas campanhas. Saiba mais na <a class="wxc-link" href="' + POLICY + '">Política de Privacidade</a>.</p>' +
      '<div class="wxc-btns">' +
        '<button type="button" class="wxc-pri" data-a="all">Aceitar todos</button>' +
        '<button type="button" data-a="none">Recusar opcionais</button>' +
        '<button type="button" data-a="custom">Personalizar</button>' +
      '</div>';
    banner.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'all') { save(true, true); hideBanner(); }
      else if (a === 'none') { save(false, false); hideBanner(); }
      else openPrefs();
    });
    document.body.appendChild(banner);
    requestAnimationFrame(function () { requestAnimationFrame(function () { banner && banner.classList.add('on'); }); });
  }
  function hideBanner() {
    if (!banner) return;
    var b = banner; banner = null;
    b.classList.remove('on');
    setTimeout(function () { b.remove(); }, 450);
  }

  function row(id, title, text, checked, fixed) {
    return '<div class="wxc-cat"><div><b id="wxc-l-' + id + '">' + title + '</b><p id="wxc-d-' + id + '">' + text + '</p></div>' +
      (fixed ? '<div style="text-align:right"><label class="wxc-sw"><input type="checkbox" checked disabled aria-labelledby="wxc-l-' + id + '" aria-describedby="wxc-d-' + id + '"><span></span></label><div class="wxc-fix">Sempre ativos</div></div>'
             : '<label class="wxc-sw"><input type="checkbox" data-cat="' + id + '"' + (checked ? ' checked' : '') + ' aria-labelledby="wxc-l-' + id + '" aria-describedby="wxc-d-' + id + '"><span></span></label>') +
      '</div>';
  }

  function openPrefs() {
    if (modal) return;
    css();
    lastFocus = document.activeElement;
    var cur = state || { analiticos: false, marketing: false };
    modal = document.createElement('div');
    modal.className = 'wxc wxc-ov';
    modal.innerHTML =
      '<div class="wxc-dlg" role="dialog" aria-modal="true" aria-labelledby="wxc-t">' +
        '<h2 id="wxc-t">' + ICON + 'Preferências de cookies</h2>' +
        '<p>Escolha quais cookies você permite. Você pode mudar isso quando quiser pelo link “Preferências de cookies” no rodapé. Detalhes na <a class="wxc-link" href="' + POLICY + '">Política de Privacidade</a>.</p>' +
        row('necessarios', 'Necessários', 'Essenciais para o site funcionar: navegação, segurança e para lembrar esta sua escolha. Não podem ser desativados.', true, true) +
        row('analiticos', 'Analíticos', 'Ajudam a entender, de forma agregada, quantas pessoas visitam o site e quais páginas são mais vistas.', cur.analiticos) +
        row('marketing', 'Marketing', 'Permitem medir campanhas e mostrar anúncios mais relevantes em outras plataformas.', cur.marketing) +
        '<div class="wxc-btns">' +
          '<button type="button" data-a="save">Salvar preferências</button>' +
          '<button type="button" class="wxc-pri" data-a="all">Aceitar todos</button>' +
        '</div>' +
      '</div>';
    modal.addEventListener('click', function (e) {
      if (e.target === modal) { closePrefs(); return; }
      var b = e.target.closest('button');
      if (!b) return;
      if (b.getAttribute('data-a') === 'all') save(true, true);
      else {
        var v = {};
        CATS.forEach(function (c) { var i = modal.querySelector('input[data-cat="' + c + '"]'); v[c] = i && i.checked; });
        save(v.analiticos, v.marketing);
      }
      hideBanner();
      closePrefs();
    });
    modal.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closePrefs(); return; }
      if (e.key !== 'Tab') return;
      var f = modal.querySelectorAll('a[href],button,input:not([disabled])');
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    document.body.appendChild(modal);
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function () { requestAnimationFrame(function () { modal && modal.classList.add('on'); }); });
    var firstInput = modal.querySelector('input[data-cat]');
    setTimeout(function () { firstInput && firstInput.focus({ preventScroll: true }); }, 50);
  }
  function closePrefs() {
    if (!modal) return;
    var m = modal; modal = null;
    m.classList.remove('on');
    document.documentElement.style.overflow = '';
    setTimeout(function () { m.remove(); }, 300);
    var back = lastFocus && document.contains(lastFocus) ? lastFocus : (banner && banner.querySelector('button'));
    if (back && back.focus) back.focus({ preventScroll: true });
  }

  /* links "Preferências de cookies" em qualquer página */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-cookie-settings]');
    if (!a) return;
    e.preventDefault();
    openPrefs();
  });

  window.wxConsent = {
    get: function () { return state ? JSON.parse(JSON.stringify(state)) : null; },
    has: function (cat) { return cat === 'necessarios' || !!(state && state[cat]); },
    open: openPrefs,
    onChange: function (fn) { if (typeof fn === 'function') listeners.push(fn); }
  };

  function init() {
    if (state) apply();
    else showBanner();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
