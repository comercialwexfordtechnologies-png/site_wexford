/* ============================================================
   WEXFORD TECHNOLOGIES | produtos.js
   Dados da vitrine "Ecossistema Wexford". Edite SOMENTE este arquivo.
   ------------------------------------------------------------
   confirmado : false = o site NÃO mostra a descrição nem oferece
                demonstração; mostra um convite neutro para falar com
                um especialista.
                true  = mostra a descrição e o botão de demonstração.
   descricao  : proposta baseada na arte de referência. Só aparece
                quando confirmado = true (ou, para revisão, abrindo o
                site com ?homologacao=1 no fim do endereço).
   telas      : imagens definitivas do sistema, na ordem dos aparelhos
                do card. Deixe "" para manter a tela ilustrativa.
                Tamanhos: notebook 1280x800 | monitor 1280x720 |
                tablet 1160x805 | celular 390x865 (ou o dobro), .webp
                em assets/img/produtos/. Não use dados reais de clientes.
   ============================================================ */
window.WX_PRODUTOS = {
  "xconnect":    { confirmado: false, descricao: "Atendimento inteligente, automação e relacionamento com seus clientes.", telas: ["", ""] },
  "conect":      { confirmado: false, descricao: "Administração de imóveis, gestão de anúncios e integração com portais.", telas: [""] },
  "weximob":     { confirmado: false, descricao: "CRM completo para imobiliárias, corretores e gestores de vendas.", telas: ["", ""] },
  "nexus":       { confirmado: false, descricao: "Gestão comercial, financeira, projetos e Portal do Cliente em um só lugar.", telas: [""] },
  "ai-agents":   { confirmado: false, descricao: "Agente de atendimento inteligente, 24 horas por dia.", telas: ["", ""] },
  "performance": { confirmado: false, descricao: "", telas: ["", ""] }
};
