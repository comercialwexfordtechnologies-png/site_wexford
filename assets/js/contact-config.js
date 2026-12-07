/* ============================================================
   WEXFORD TECHNOLOGIES | contact-config.js
   Configuração do formulário de contato (seção Contato da Home).
   ------------------------------------------------------------
   endpoint: endereço que recebe a mensagem (POST). Exemplos:
     - Formspree:   'https://formspree.io/f/SEU_ID'
     - FormSubmit:  'https://formsubmit.co/ajax/seu-email@dominio.com'
     - Make/Zapier/n8n: a URL do webhook
   Enquanto ficar vazio, o formulário NÃO finge que enviou: avisa o
   visitante e oferece o WhatsApp com a mensagem já preenchida.
   ============================================================ */
window.WX_CONTACT = {
  endpoint: '',            /* preencher para ativar o envio */
  format: 'json',          /* 'json' ou 'form' (application/x-www-form-urlencoded) */
  timeoutMs: 15000,
  whatsapp: '5519999643611'
};
