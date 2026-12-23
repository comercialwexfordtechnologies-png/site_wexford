/* ============================================================
   WEXFORD TECHNOLOGIES | analytics.js
   Google Analytics 4, pronto para ligar.
   ------------------------------------------------------------
   Preencha ID com o código de medição (G-XXXXXXXXXX). Enquanto ficar
   vazio, nada é carregado. Com o ID, o Google só é chamado depois que
   o visitante aceita os cookies analíticos, e para se ele mudar de ideia.
   Eventos: generate_lead (formulário), contato_whatsapp e pedido (botões
   de demonstração ou proposta). Nome, e-mail, telefone e mensagem do
   visitante nunca são enviados.
   ============================================================ */
(function () {
  'use strict';
  var ID = '';
  if (!/^G-[A-Z0-9]+$/.test(ID)) return;
  var d = document, w = window, on = false, loaded = false;
  w.dataLayer = w.dataLayer || [];
  function gtag() { w.dataLayer.push(arguments); }
  function sync() {
    on = !!(w.wxConsent && w.wxConsent.has('analiticos'));
    w['ga-disable-' + ID] = !on;
    if (!on || loaded) return;
    loaded = true;
    gtag('js', new Date());
    gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = d.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    d.head.appendChild(s);
  }
  function ev(n, p) { if (on) gtag('event', n, p); }
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me/"],[data-intent]'); if (!a) return;
    var box = a.closest('[data-produto]'), p = { produto: box ? box.getAttribute('data-produto') : '' };
    if (a.hasAttribute('data-intent')) { p.tipo = a.getAttribute('data-intent'); ev('pedido', p); } else ev('contato_whatsapp', p);
  });
  w.addEventListener('wx:lead', function (e) { ev('generate_lead', { canal: e.detail && e.detail.canal }); });
  w.addEventListener('wx:consent', sync);
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', sync); else sync();
})();
