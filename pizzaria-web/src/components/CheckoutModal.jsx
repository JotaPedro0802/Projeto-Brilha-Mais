import React, { useEffect, useMemo, useState } from "react";
import {
  X,
  MessageCircle,
  Bike,
  Store,
  CheckCircle2,
  Copy,
  Check,
} from "lucide-react";
import { ORDER_TYPES, PAYMENT_METHODS } from "../config/storeConfig.js";
import {
  buildWhatsAppOrderMessage,
  calculateOrderTotals,
  formatCurrency,
  formatPhoneBR,
  sanitizeWhatsappNumber,
} from "../utils/formatters.js";

const TYPE_ICONS = {
  Delivery: Bike,
  Retirada: Store,
};

const INITIAL_FORM = {
  customerName: "",
  customerPhone: "",
  type: "Delivery",
  address: "",
  neighborhood: "",
  reference: "",
  pickupNote: "",
  payment: "Pix",
  change: "",
  notes: "",
};

/**
 * Modal de finalização de pedido para Delivery e Retirada,
 * com registro no repositório local e envio formatado para o WhatsApp oficial.
 */
export default function CheckoutModal({
  isOpen,
  cart,
  settings,
  onClose,
  onCreateOrder,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    setSubmitting(false);
    setSubmittedOrder(null);
    setCopied(false);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const totals = useMemo(
    () => calculateOrderTotals({ cart, orderType: form.type, settings }),
    [cart, form.type, settings]
  );

  if (!isOpen) return null;

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  }

  function validateForm() {
    const nextErrors = {};
    if (!form.customerName.trim()) {
      nextErrors.customerName = "Informe seu nome completo.";
    }
    const phoneDigits = form.customerPhone.replace(/\D/g, "");
    if (phoneDigits.length < 10) {
      nextErrors.customerPhone = "Informe um WhatsApp válido com DDD.";
    }
    if (form.type === "Delivery" && !form.address.trim()) {
      nextErrors.address = "Informe rua e número para entrega.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleFinishOrder(e) {
    e.preventDefault();
    if (!cart.length || submitting || !validateForm()) return;

    setSubmitting(true);
    try {
      const orderPayload = {
        customerName: form.customerName.trim(),
        customerPhone: form.customerPhone.trim(),
        type: form.type,
        address: form.address.trim(),
        neighborhood: form.neighborhood.trim(),
        reference: form.reference.trim(),
        pickupNote: form.pickupNote.trim(),
        payment: form.type === "Delivery" ? form.payment : "",
        change:
          form.type === "Delivery" && form.payment === "Dinheiro"
            ? form.change.trim()
            : "",
        notes: form.notes.trim(),
        items: cart.map((item) => ({
          productId: item.productId ?? null,
          isCustomPizza: Boolean(item.isCustomPizza),
          name: item.name,
          detail: item.detail,
          price: item.price,
          qty: item.qty,
        })),
        subtotal: totals.subtotal,
        deliveryFee: totals.deliveryFee,
        total: totals.total,
      };

      const createdOrder = await onCreateOrder(orderPayload);
      const whatsappText = buildWhatsAppOrderMessage({
        order: createdOrder,
        storeName: settings.storeName,
      });
      const whatsappUrl = `https://wa.me/${sanitizeWhatsappNumber(
        settings.whatsappNumber
      )}?text=${encodeURIComponent(whatsappText)}`;

      setSubmittedOrder({
        order: createdOrder,
        whatsappText,
        whatsappUrl,
      });

      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopySummary() {
    if (!submittedOrder) return;
    try {
      await navigator.clipboard.writeText(submittedOrder.whatsappText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard indisponível em contextos sem permissão
    }
  }

  return (
    <div className="overlay" onClick={onClose} role="presentation">
      <div
        className="modal checkout"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-title"
      >
        <div className="modal-head">
          <div>
            <span className="eyebrow">
              <span /> {submittedOrder ? "PEDIDO REGISTRADO" : "FINALIZAÇÃO"}
            </span>
            <h2 id="checkout-title">
              {submittedOrder ? `Pedido #${submittedOrder.order.code}` : "Finalizar pedido"}
            </h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Fechar checkout"
          >
            <X size={20} />
          </button>
        </div>

        {submittedOrder ? (
          <div className="order-success-box">
            <div className="success-icon-ring">
              <CheckCircle2 size={36} />
            </div>
            <h3>Resumo pronto para o WhatsApp!</h3>
            <p>
              Registramos o pedido <strong>#{submittedOrder.order.code}</strong> na
              modalidade <strong>{submittedOrder.order.type}</strong> no valor de{" "}
              <strong>{formatCurrency(submittedOrder.order.total)}</strong>.
            </p>
            <p className="success-sub">
              Caso a janela do WhatsApp não tenha aberto automaticamente, clique no
              botão abaixo ou copie o resumo para enviar para{" "}
              <strong>{settings.whatsappDisplay}</strong>.
            </p>

            <div className="success-actions">
              <a
                className="btn-primary full"
                href={submittedOrder.whatsappUrl}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={18} /> Abrir WhatsApp agora
              </a>
              <button
                type="button"
                className="btn-outline-gold full"
                onClick={handleCopySummary}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? "Resumo copiado!" : "Copiar resumo do pedido"}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleFinishOrder} noValidate>
            <div className="checkout-grid-2">
              <div>
                <label className="field-label" htmlFor="ck-name">
                  Seu nome *
                </label>
                <input
                  id="ck-name"
                  value={form.customerName}
                  onChange={(e) => updateField("customerName", e.target.value)}
                  placeholder="Nome completo"
                />
                {errors.customerName && (
                  <span className="field-error">{errors.customerName}</span>
                )}
              </div>

              <div>
                <label className="field-label" htmlFor="ck-phone">
                  WhatsApp / Telefone *
                </label>
                <input
                  id="ck-phone"
                  value={form.customerPhone}
                  onChange={(e) =>
                    updateField("customerPhone", formatPhoneBR(e.target.value))
                  }
                  placeholder="(11) 99999-9999"
                />
                {errors.customerPhone && (
                  <span className="field-error">{errors.customerPhone}</span>
                )}
              </div>
            </div>

            <label className="field-label">Modalidade do pedido</label>
            <div className="order-type-grid">
              {ORDER_TYPES.map((opt) => {
                const Icon = TYPE_ICONS[opt.id];
                const selected = form.type === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`order-type-card ${selected ? "selected" : ""}`}
                    onClick={() => updateField("type", opt.id)}
                  >
                    <Icon size={18} />
                    <strong>{opt.label}</strong>
                    <small>{opt.subtitle}</small>
                  </button>
                );
              })}
            </div>

            {form.type === "Delivery" && (
              <div className="fulfillment-box">
                <label className="field-label" htmlFor="ck-address">
                  Endereço de entrega (Rua, número e complemento) *
                </label>
                <input
                  id="ck-address"
                  value={form.address}
                  onChange={(e) => updateField("address", e.target.value)}
                  placeholder="Ex.: Rua Augusta, 850 - Apto 42"
                />
                {errors.address && (
                  <span className="field-error">{errors.address}</span>
                )}

                <div className="checkout-grid-2">
                  <div>
                    <label className="field-label" htmlFor="ck-neighborhood">
                      Bairro
                    </label>
                    <input
                      id="ck-neighborhood"
                      value={form.neighborhood}
                      onChange={(e) => updateField("neighborhood", e.target.value)}
                      placeholder="Ex.: Bela Vista"
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="ck-reference">
                      Ponto de referência
                    </label>
                    <input
                      id="ck-reference"
                      value={form.reference}
                      onChange={(e) => updateField("reference", e.target.value)}
                      placeholder="Opcional"
                    />
                  </div>
                </div>
              </div>
            )}

            {form.type === "Retirada" && (
              <div className="fulfillment-box">
                <p className="fulfillment-info">
                  Retirada no endereço <strong>{settings.address}</strong> (previsão:{" "}
                  {settings.estimatedPickupTime}). Sem taxa de entrega.
                </p>
                <label className="field-label" htmlFor="ck-pickup">
                  Horário previsto ou observação para retirada
                </label>
                <input
                  id="ck-pickup"
                  value={form.pickupNote}
                  onChange={(e) => updateField("pickupNote", e.target.value)}
                  placeholder="Ex.: Retiro em 25 minutos"
                />
              </div>
            )}

            {form.type === "Delivery" && (
              <div className="checkout-grid-2">
                <div>
                  <label className="field-label" htmlFor="ck-payment">
                    Forma de pagamento
                  </label>
                  <select
                    id="ck-payment"
                    value={form.payment}
                    onChange={(e) => updateField("payment", e.target.value)}
                  >
                    {PAYMENT_METHODS.map((method) => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                  </select>
                </div>

                {form.payment === "Dinheiro" && (
                  <div>
                    <label className="field-label" htmlFor="ck-change">
                      Troco para (opcional)
                    </label>
                    <input
                      id="ck-change"
                      value={form.change}
                      onChange={(e) => updateField("change", e.target.value)}
                      placeholder="Ex.: R$ 100,00"
                    />
                  </div>
                )}
              </div>
            )}

            <label className="field-label" htmlFor="ck-notes">
              Observações gerais (opcional)
            </label>
            <textarea
              id="ck-notes"
              value={form.notes}
              onChange={(e) => updateField("notes", e.target.value)}
              placeholder="Ex.: Enviar sachês de azeite e guardanapos."
            />

            <div className="checkout-summary-box">
              <div>
                <span>Subtotal ({totals.itemCount} itens)</span>
                <span>{formatCurrency(totals.subtotal)}</span>
              </div>
              {form.type === "Delivery" && (
                <div>
                  <span>Taxa de entrega</span>
                  <span>
                    {totals.deliveryFee > 0
                      ? formatCurrency(totals.deliveryFee)
                      : "Grátis"}
                  </span>
                </div>
              )}
              <div className="checkout-grand-total">
                <strong>Total do pedido</strong>
                <b>{formatCurrency(totals.total)}</b>
              </div>
            </div>

            <button type="submit" className="btn-primary full" disabled={submitting}>
              <MessageCircle size={18} />{" "}
              {submitting ? "Registrando pedido..." : "Enviar pedido pelo WhatsApp"}
            </button>

            <small className="rule-note">
              Ao confirmar, o pedido é registrado e enviado para o WhatsApp oficial
              da {settings.storeName} ({settings.whatsappDisplay}).
            </small>
          </form>
        )}
      </div>
    </div>
  );
}
