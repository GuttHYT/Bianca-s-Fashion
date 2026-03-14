// pagamentos-config.js - NUNCA suba isso pro GitHub público!
// Coloque valores reais só quando for testar produção

export const PAGAMENTOS = {
  paypal: {
    clientId: "SEU_CLIENT_ID_AQUI",          // do PayPal Developer Dashboard
    modo: "sandbox",                          // mude para "live" quando for real
    emailRecebedor: "sua-conta-paypal@email.com"
  },
  pix: {
    chavePix: "seu-telefone@email.com ou chave-aleatoria",
    nomeRecebedor: "Bianca da Silva",
    cidade: "Brasília",
    banco: "Banco Inter"  // só informativo
    // ou use uma API como Mercado Pago, Efí, PagBrasil para gerar QR dinâmico
  },
  cartao: {
    // Se usar Mercado Pago, Stripe, PagSeguro etc.
    publicKey: "SUA_PUBLIC_KEY",
    provedor: "mercadopago" // ou "stripe", "pagseguro"
  }
};

// Função auxiliar para saber se está em produção
export const isProducao = () => window.location.hostname !== "localhost" && !window.location.hostname.includes("127.0.0.1");