/* ============================================================
   WEXFORD TECHNOLOGIES | contact-form.js
   Formulário de contato da seção Contato (#cf / #contactForm).
   - Validação em tempo real com mensagens em português.
   - Máscara de telefone brasileiro e contador de caracteres.
   - Campo-isca (honeypot) contra robôs.
   - Envio para o CRM Wexford (ou para o endpoint de contact-config.js).
   - Consentimento obrigatório, limite de links, tempo mínimo e bloqueio
     de pedido repetido por 24 horas.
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

  /* ---------- destino: CRM Wexford ou endpoint próprio ---------- */
  var CHAT = window.WX_CHAT || {}, T0 = Date.now();
  var CRM = !!(CFG.crm && CHAT.supabaseUrl && CHAT.supabaseKey && CHAT.form);
  var ONLINE = !!window.fetch && (CRM || !!CFG.endpoint);
  var SERVICO = { 'Sites profissionais': 'Site', 'Chatbots': 'Chatbot', 'Inteligência artificial': 'Chatbot', 'CRMs personalizados': 'CRM', 'Sistemas empresariais': 'CRM', 'Soluções imobiliárias': 'CRM', 'Integrações': 'Automação', 'Automações empresariais': 'Automação' };

  function crmBody(o, repetido) {
    var l = window.WX_LEAD ? window.WX_LEAD() : {};
    var utm = Object.keys(l).filter(function (k) { return k.indexOf('utm_') === 0; }).map(function (k) { return k.slice(4) + '=' + l[k]; }).join(', ');
    var ref = ''; try { ref = d.referrer && new URL(d.referrer).host !== location.host ? new URL(d.referrer).host : ''; } catch (e) {}
    var topo = ['Origem: formulário do site (' + (d.body.classList.contains('lp') ? 'página Imobiliárias' : 'Home') + ')', 'Assunto: ' + o.assunto];
    if (l.interesse) topo.push('Interesse: ' + l.interesse);
    if (utm) topo.push('Campanha: ' + utm.slice(0, 200));
    if (ref) topo.push('Veio de: ' + ref.slice(0, 80));
    if (repetido) topo.push('Atenção: este contato já enviou outro pedido nas últimas 24 horas.');
    return { p_form: CHAT.form, p_nome: o.nome, p_whats: o.telefone, p_email: o.email, p_empresa: o.empresa, p_cidade: '',
      p_interesse: SERVICO[o.assunto] ? [SERVICO[o.assunto]] : [], p_mensagem: (topo.join('\n') + '\n\n' + o.mensagem).slice(0, 1500), p_consent: $('cf-lgpd').checked };
  }

  /* ---------- pedido repetido: guarda só códigos, por 24 horas ---------- */
  var DIA = 864e5;
  function cod(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
  function envios() { try { return (JSON.parse(localStorage.getItem('wx_envios')) || []).filter(function (e) { return e && Date.now() - e.t < DIA; }); } catch (e) { return []; } }
  function chaves(o) { var c = cod(o.telefone.replace(/\D/g, '')); return { c: c, p: cod(c + o.assunto + o.mensagem.toLowerCase().replace(/\s+/g, ' ')) }; }
  function registrar(k) { try { localStorage.setItem('wx_envios', JSON.stringify(envios().concat({ c: k.c, p: k.p, t: Date.now() }).slice(-10))); } catch (e) {} }

  var LABEL = ONLINE ? 'ENVIAR MENSAGEM' : 'ENVIAR PELO WHATSAPP';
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
    },
    'cf-lgpd': function (v) { return v ? '' : 'Marque a autorização para enviarmos a sua mensagem.'; }
  };
  function val(el) { return el.type === 'checkbox' ? (el.checked ? '1' : '') : el.value.trim(); }
  var touched = {};
  function check(id, show) {
    var el = $(id); if (!el) return true;
    var err = RULES[id](val(el));
    var f = el.closest('.cf-field'), m = $(id + '-m');
    if (show) {
      f.classList.toggle('err', !!err);
      f.classList.toggle('ok', !err && !!val(el));
      el.setAttribute('aria-invalid', err ? 'true' : 'false');
      if (m) m.textContent = err;
    }
    return !err;
  }
  Object.keys(RULES).forEach(function (id) {
    var el = $(id); if (!el) return;
    el.addEventListener('blur', function () { if (val(el) || touched[id]) { touched[id] = 1; check(id, true); } });
    el.addEventListener(el.tagName === 'SELECT' || el.type === 'checkbox' ? 'change' : 'input', function () { if (touched[id]) check(id, true); });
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
    if ((o.mensagem.match(/https?:\/\/|www\./gi) || []).length > 2) return showAlert('error', 'Para evitar spam, a mensagem aceita no máximo dois links.');
    if (Date.now() - T0 < 3000) return showAlert('info', 'Só um instante: aguarde alguns segundos e toque em enviar de novo.');
    if (!ONLINE) {
      /* sem endpoint: abre o WhatsApp com tudo preenchido (nunca simula envio) */
      window.open(waLink(o), '_blank', 'noopener');
      window.dispatchEvent(new CustomEvent('wx:lead', { detail: { canal: 'whatsapp' } }));
      showAlert('info', 'Abrimos o WhatsApp com a sua mensagem pronta. Falta só tocar em enviar por lá. Se ele não abriu, use o botão abaixo.', true);
      return;
    }

    var k = chaves(o), antes = envios();
    if (antes.some(function (e) { return e.p === k.p; })) return showAlert('info', 'Já recebemos este mesmo pedido e vamos responder em breve. Se for urgente, fale pelo WhatsApp.', true);
    var repetido = antes.some(function (e) { return e.c === k.c; });

    busy(true);
    var ctl = 'AbortController' in window ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, CFG.timeoutMs || 15000);
    if (window.WX_LEAD) Object.assign(o, window.WX_LEAD()); /* intenção, interesse e UTMs para o CRM */
    o.origem = location.href; o._subject = 'Novo contato pelo site: ' + o.assunto;
    var json = CFG.format !== 'form';
    (CRM ? fetch(CHAT.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/crm_capturar_lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: CHAT.supabaseKey, Authorization: 'Bearer ' + CHAT.supabaseKey },
      body: JSON.stringify(crmBody(o, repetido)),
      signal: ctl ? ctl.signal : undefined
    }) : fetch(CFG.endpoint, {
      method: 'POST',
      headers: json ? { 'Content-Type': 'application/json', 'Accept': 'application/json' }
                    : { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/json' },
      body: json ? JSON.stringify(o) : new URLSearchParams(o).toString(),
      signal: ctl ? ctl.signal : undefined
    })).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return CRM ? r.json() : { ok: true };
    }).then(function (r) {
      clearTimeout(to);
      if (!r || !r.ok) throw new Error((r && r.erro) || 'recusado');
      registrar(k);
      busy(false);
      window.dispatchEvent(new CustomEvent('wx:lead', { detail: { canal: 'formulario' } }));
      form.hidden = true;
      ok.hidden = false;
      requestAnimationFrame(function () { ok.classList.add('show'); });
      ok.focus({ preventScroll: true });
    }).catch(function (e) {
      clearTimeout(to);
      busy(false);
      if (e && e.message === 'muitos_envios') return showAlert('info', 'Recebemos vários pedidos seguidos desta conexão. Aguarde uma hora ou fale agora pelo WhatsApp.', true);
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
