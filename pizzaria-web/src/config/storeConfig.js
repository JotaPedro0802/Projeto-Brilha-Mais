/**
 * Configurações padrão da Pizzaria Marchellu's.
 * Centraliza informações institucionais e regras de negócio para facilitar
 * futura migração para variáveis de ambiente ou tabela `store_settings` no banco.
 */
export const DEFAULT_STORE_CONFIG = {
  storeName: "Pizzaria Marchellu's",
  brandTitle: "MARCHELLU'S",
  brandSubtitle: "PIZZARIA ARTESANAL",
  whatsappNumber: "5511933261545",
  whatsappDisplay: "(11) 93326-1545",
  landlineDisplay: "(11) 2604-8865",
  instagramHandle: "@pizzariamarchellus",
  instagramUrl: "https://instagram.com",
  address: "Rua do Acre, 293 - Mooca, Vila Bertioga, São Paulo - SP",
  hours: "Segunda a Segunda · 18h00 às 23h45",
  foundedYear: 1989,
  deliveryFee: 8.9,
  freeDeliveryThreshold: 120,
  estimatedDeliveryTime: "35–50 min",
  estimatedPickupTime: "20–30 min",
  halfAndHalfRule: "highest", // "highest" (maior sabor) | "average" (média)
  isOpen: true,
  adminPin: "1234",
};

export const ORDER_TYPES = [
  {
    id: "Delivery",
    label: "Delivery",
    subtitle: "Receba quentinha em casa",
  },
  {
    id: "Retirada",
    label: "Retirada",
    subtitle: "Retire no balcão sem taxa",
  },
];

export const ORDER_STATUS_FLOW = [
  "Novo",
  "Em preparo",
  "Pronto / Em entrega",
  "Concluído",
  "Cancelado",
];

export const PAYMENT_METHODS = [
  "Pix",
  "Cartão de crédito",
  "Cartão de débito",
  "Dinheiro",
];
