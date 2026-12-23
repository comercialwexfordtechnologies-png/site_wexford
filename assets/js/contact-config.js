/* ============================================================
   WEXFORD TECHNOLOGIES | contact-config.js
   Configuração do formulário de contato (seção Contato da Home).
   ------------------------------------------------------------
   crm: true grava o pedido como lead no CRM Wexford.
   endpoint: endereço que recebe a mensagem (POST). Exemplos:
     - Formspree:   'https://formspree.io/f/SEU_ID'
     - FormSubmit:  'https://formsubmit.co/ajax/seu-email@dominio.com'
     - Make/Zapier/n8n: a URL do webhook
   Sem CRM e sem endpoint, o formulário NÃO finge que enviou: avisa o
   visitante e oferece o WhatsApp com a mensagem já preenchida.
   ============================================================ */
window.WX_CONTACT = {
  crm: true,               /* envia para o CRM Wexford, com os dados de window.WX_CHAT da página */
  endpoint: '',            /* outro serviço, usado só com crm: false */
  format: 'json',          /* 'json' ou 'form' (application/x-www-form-urlencoded) */
  timeoutMs: 15000,
  whatsapp: '5519999643611'
};
