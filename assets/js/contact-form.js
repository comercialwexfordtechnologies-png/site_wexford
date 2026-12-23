/* ============================================================
   WEXFORD TECHNOLOGIES | contact-form.js
   Formulário de contato da seção Contato (#cf / #contactForm).
   - Validação em tempo real com mensagens em português.
   - Máscara de telefone brasileiro e contador de caracteres.
   - Campo-isca (honeypot) contra robôs.
   - Envio para o endpoint de assets/js/contact-config.js.
   - Nunca simula sucesso: sem endpoint (ou se o envio falhar) avisa
     o visitante e oferece o WhatsApp com a mensagem já preenchida.
   ============================================================ */
(function () {
  'use strict';
  var d = document;
  var box = d.getElementById('cf'), form = d.getElementById('contactForm');
  if (!box || !form || form.__wx) return;
  form.__wx = 1;

  var CFG = window.WX_CONTACT || {};
  var WA = CFG.whatsapp || '5519999643611';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return d.getElementById(id); };
  var alertEl = $('cf-alert'), btn = $('cf-btn'), ok = $('cf-ok'), again = $('cf-again');
  var msg = $('cf-msg'), count = $('cf-count'), tel = $('cf-tel'), hp = $('cf-site');

  /* ---------- entrada suave ao aparecer na tela ---------- */
  if (!RM && 'IntersectionObserver' in window) {
    box.classList.add('cf-pre');
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { box.classList.add('cf-in'); io.disconnect(); }
    }, { rootMargin: '0px 0px -8% 0px' });
    io.observe(box);
  }

  var LABEL = CFG.endpoint ? 'ENVIAR MENSAGEM' : 'ENVIAR PELO WHATSAPP';
  if (btn && btn.querySelector('.cf-bt')) btn.querySelector('.cf-bt').textContent = LABEL;

  /* ---------- contador ---------- */
  function upCount() {
    if (!count || !msg) return;
    var n = msg.value.length, max = +msg.getAttribute('maxlength') || 1000;
    count.textContent = n + ' / ' + max;
    count.style.color = n > max * 0.9 ? '#ffc45c' : '';
  }
  if (msg) msg.addEventListener('input', upCount);
  upCount();

  /* ---------- máscara de telefone ---------- */
  function maskTel(v) {
    v = v.replace(/\D/g, '');
    if (v.length > 11 && v.indexOf('55') === 0) v = v.slice(2);
    v = v.slice(0, 11);
    if (v.length <= 2) return v.length ? '(' + v : '';
    if (v.length <= 6) return '(' + v.slice(0, 2) + ') ' + v.slice(2);
    if (v.length <= 10) return '(' + v.slice(0, 2) + ') ' + v.slice(2, 6) + '-' + v.slice(6);
    return '(' + v.slice(0, 2) + ') ' + v.slice(2, 7) + '-' + v.slice(7);
  }
  if (tel) tel.addEventListener('input', function (e) {
    if (e.inputType && e.inputType.indexOf('delete') === 0) return;
    tel.value = maskTel(tel.value);
  });

  /* ---------- validação ---------- */
  var RULES = {
    'cf-nome': function (v) {
      if (!v) return 'Informe seu nome.';
      if (v.length < 3 || !/\S+\s+\S+/.test(v)) return 'Digite nome e sobrenome.';
      return '';
    },
    'cf-empresa': function () { return ''; },
    'cf-email': function (v) {
      if (!v) return 'Informe seu e-mail.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Confira o e-mail (exemplo: nome@empresa.com.br).';
      return '';
    },
    'cf-tel': function (v) {
      var n = v.replace(/\D/g, '');
      if (!n) return 'Informe seu WhatsApp ou telefone.';
      if (n.length < 10 || n.length > 13) return 'Digite o número com DDD, ex.: (19) 99999-9999.';
      return '';
    },
    'cf-assunto': function (v) { return v ? '' : 'Escolha um assunto.'; },
    'cf-msg': function (v) {
      if (!v) return 'Escreva sua mensagem.';
      if (v.length < 10) return 'Conte um pouco mais (mínimo de 10 caracteres).';
      return '';
    }
  };
  var touched = {};
  function check(id, show) {
    var el = $(id); if (!el) return true;
    var err = RULES[id](el.value.trim());
    var f = el.closest('.cf-field'), m = $(id + '-m');
    if (show) {
      f.classList.toggle('err', !!err);
      f.classList.toggle('ok', !err && !!el.value.trim());
      el.setAttribute('aria-invalid', err ? 'true' : 'false');
      if (m) m.textContent = err;
    }
    return !err;
  }
  Object.keys(RULES).forEach(function (id) {
    var el = $(id); if (!el) return;
    el.addEventListener('blur', function () { if (el.value.trim() || touched[id]) { touched[id] = 1; check(id, true); } });
    el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', function () { if (touched[id]) check(id, true); });
  });

  /* ---------- avisos ---------- */
  function data() {
    var o = {};
    ['nome', 'empresa', 'email', 'telefone', 'assunto', 'mensagem'].forEach(function (k) {
      var el = form.elements[k]; o[k] = el ? el.value.trim() : '';
    });
    return o;
  }
  function waLink(o) {
    var t = 'Olá! Vim pelo site da Wexford.\n\n' +
      'Nome: ' + o.nome + (o.empresa ? '\nEmpresa: ' + o.empresa : '') +
      '\nE-mail: ' + o.email + '\nTelefone: ' + o.telefone +
      '\nAssunto: ' + o.assunto + (window.WX_LEAD && window.WX_LEAD().interesse ? '\nInteresse: ' + window.WX_LEAD().interesse : '') + '\n\n' + o.mensagem;
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t);
  }
  var WA_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-4.1A8.5 8.5 0 1 1 8.3 18.8z"/></svg>';
  function showAlert(kind, text, withWa) {
    if (!alertEl) return;
    alertEl.className = 'cf-alert ' + kind;
    alertEl.innerHTML = '';
    var p = d.createElement('div'); p.textContent = text; alertEl.appendChild(p);
    if (withWa) {
      var alt = d.createElement('div'); alt.className = 'cf-alt';
      alt.innerHTML = '<a class="cf-wa" target="_blank" rel="noopener" href="' + waLink(data()) + '">' + WA_ICON + 'Enviar pelo WhatsApp</a>';
      alertEl.appendChild(alt);
    }
    alertEl.hidden = false;
  }
  function hideAlert() { if (alertEl) { alertEl.hidden = true; alertEl.innerHTML = ''; } }
  function busy(on) {
    btn.disabled = on; btn.classList.toggle('load', on);
    btn.setAttribute('aria-busy', on ? 'true' : 'false');
    var t = btn.querySelector('.cf-bt'); if (t) t.textContent = on ? 'ENVIANDO...' : LABEL;
  }

  /* ---------- envio ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    hideAlert();
    var first = null;
    Object.keys(RULES).forEach(function (id) { touched[id] = 1; if (!check(id, true) && !first) first = $(id); });
    if (first) {
      showAlert('error', 'Confira os campos destacados antes de enviar.');
      first.focus({ preventScroll: true });
      first.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
      return;
    }
    if (hp && hp.value) return; /* robô: ignora em silêncio */

    var o = data();
    if (!CFG.endpoint) {
      /* sem endpoint: abre o WhatsApp com tudo preenchido (nunca simula envio) */
      window.open(waLink(o), '_blank', 'noopener');
      window.dispatchEvent(new CustomEvent('wx:lead', { detail: { canal: 'whatsapp' } }));
      showAlert('info', 'Abrimos o WhatsApp com a sua mensagem pronta. Falta só tocar em enviar por lá. Se ele não abriu, use o botão abaixo.', true);
      return;
    }

    busy(true);
    var ctl = 'AbortController' in window ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, CFG.timeoutMs || 15000);
    if (window.WX_LEAD) Object.assign(o, window.WX_LEAD()); /* intenção, interesse e UTMs para o CRM */
    o.origem = location.href; o._subject = 'Novo contato pelo site: ' + o.assunto;
    var json = CFG.format !== 'form';
    fetch(CFG.endpoint, {
      method: 'POST',
      headers: json ? { 'Content-Type': 'application/json', 'Accept': 'application/json' }
                    : { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/json' },
      body: json ? JSON.stringify(o) : new URLSearchParams(o).toString(),
      signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      clearTimeout(to);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      busy(false);
      window.dispatchEvent(new CustomEvent('wx:lead', { detail: { canal: 'formulario' } }));
      form.hidden = true;
      ok.hidden = false;
      requestAnimationFrame(function () { ok.classList.add('show'); });
      ok.focus({ preventScroll: true });
    }).catch(function () {
      clearTimeout(to);
      busy(false);
      showAlert('error', 'Não conseguimos enviar sua mensagem agora. Verifique sua conexão e tente de novo, ou envie pelo WhatsApp.', true);
    });
  });

  if (again) again.addEventListener('click', function () {
    form.reset(); touched = {};
    Array.prototype.forEach.call(form.querySelectorAll('.cf-field'), function (f) { f.classList.remove('err', 'ok'); });
    Array.prototype.forEach.call(form.querySelectorAll('.cf-msg'), function (m) { m.textContent = ''; });
    hideAlert(); upCount();
    ok.classList.remove('show'); ok.hidden = true; form.hidden = false;
    var n = $('cf-nome'); if (n) n.focus();
  });
})();
