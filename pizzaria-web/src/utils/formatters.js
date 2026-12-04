/**
 * Formatadores, cálculos de preço e gerador da mensagem de pedido para WhatsApp.
 */

export function formatCurrency(value) {
  const num = Number(value) || 0;
  return num.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function formatPhoneBR(value) {
  const digits = String(value || "").replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function sanitizeWhatsappNumber(rawNumber) {
  const digits = String(rawNumber || "").replace(/\D/g, "");
  if (!digits) return "5511933261545";
  return digits.startsWith("55") ? digits : `55${digits}`;
}

export function calculatePizzaPricing({
  size,
  flavorProducts = [],
  crust,
  extras = [],
  halfAndHalfRule = "highest",
}) {
  if (!flavorProducts.length) {
    return { basePrice: 0, crustPrice: 0, extrasPrice: 0, unitPrice: 0 };
  }

  const prices = flavorProducts.map((p) => Number(p.price) || 0);
  const flavorBase =
    halfAndHalfRule === "average" && prices.length > 1
      ? prices.reduce((sum, p) => sum + p, 0) / prices.length
      : Math.max(...prices);

  const sizeDelta = Number(size?.price) || 0;
  const crustPrice = Number(crust?.price) || 0;
  const extrasPrice = extras.reduce((sum, extra) => sum + (Number(extra.price) || 0), 0);
  const basePrice = Math.max(0, flavorBase + sizeDelta);

  return {
    basePrice,
    crustPrice,
    extrasPrice,
    unitPrice: basePrice + crustPrice + extrasPrice,
  };
}

export function calculateOrderTotals({ cart = [], orderType = "Delivery", settings }) {
  const itemCount = cart.reduce((sum, item) => sum + (item.qty || 1), 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (item.qty || 1),
    0
  );

  const feeConfig = Number(settings?.deliveryFee) || 0;
  const freeThreshold = Number(settings?.freeDeliveryThreshold) || 0;

  let deliveryFee = 0;
  if (orderType === "Delivery" && subtotal > 0) {
    deliveryFee = freeThreshold > 0 && subtotal >= freeThreshold ? 0 : feeConfig;
  }

  const freeDeliveryRemaining =
    orderType === "Delivery" && freeThreshold > 0 && subtotal < freeThreshold
      ? Math.max(0, freeThreshold - subtotal)
      : 0;

  return {
    itemCount,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    freeDeliveryRemaining,
  };
}

export function buildWhatsAppOrderMessage({ order, storeName }) {
  const itemsBlock = order.items
    .map((item) => {
      const lineTotal = formatCurrency(item.price * item.qty);
      const detailLine = item.detail ? `\n   _${item.detail}_` : "";
      return `• *${item.qty}x ${item.name}* — ${lineTotal}${detailLine}`;
    })
    .join("\n");

  const fulfillmentLines = [`*Modalidade:* ${order.type}`];

  if (order.type === "Delivery") {
    fulfillmentLines.push(`*Endereço:* ${order.address}`);
    if (order.neighborhood) fulfillmentLines.push(`*Bairro:* ${order.neighborhood}`);
    if (order.reference) fulfillmentLines.push(`*Referência:* ${order.reference}`);
  } else if (order.type === "Consumo no salão") {
    fulfillmentLines.push(`*Mesa:* ${order.tableNumber || "A definir na chegada"}`);
    if (order.guests) fulfillmentLines.push(`*Pessoas:* ${order.guests}`);
  } else if (order.type === "Retirada") {
    if (order.pickupNote) fulfillmentLines.push(`*Obs. retirada:* ${order.pickupNote}`);
  }

  const totalsLines = [`*Subtotal:* ${formatCurrency(order.subtotal)}`];
  if (order.type === "Delivery") {
    totalsLines.push(
      `*Taxa de entrega:* ${
        order.deliveryFee > 0 ? formatCurrency(order.deliveryFee) : "Grátis"
      }`
    );
  }
  totalsLines.push(`*Total:* ${formatCurrency(order.total)}`);

  const paymentLines = [];
  if (order.type === "Delivery" && order.payment) {
    paymentLines.push(`*Pagamento:* ${order.payment}`);
    if (order.payment === "Dinheiro" && order.change) {
      paymentLines.push(`*Troco para:* ${order.change}`);
    }
  }
  if (order.notes) {
    paymentLines.push(`*Observações gerais:* ${order.notes}`);
  }

  return [
    `Olá! Gostaria de confirmar meu pedido na *${storeName}*.`,
    `*Pedido:* #${order.code}`,
    "",
    "*Itens do pedido:*",
    itemsBlock,
    "",
    ...totalsLines,
    "",
    `*Cliente:* ${order.customerName}`,
    `*Telefone:* ${order.customerPhone}`,
    ...fulfillmentLines,
    ...paymentLines,
  ].join("\n");
}
