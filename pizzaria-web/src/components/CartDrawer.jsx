import React, { useEffect } from "react";
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowUpRight } from "lucide-react";
import { formatCurrency } from "../utils/formatters.js";

/**
 * Gaveta lateral do carrinho de compras com controle de quantidades,
 * remoção individual, limpeza total e resumo de valores.
 */
export default function CartDrawer({
  isOpen,
  cart,
  settings,
  onClose,
  onChangeQty,
  onRemoveItem,
  onClearCart,
  onProceedToCheckout,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const freeThreshold = Number(settings.freeDeliveryThreshold) || 0;
  const remainingForFree =
    freeThreshold > 0 && subtotal < freeThreshold
      ? freeThreshold - subtotal
      : 0;

  return (
    <div className="overlay drawer-overlay" onClick={onClose} role="presentation">
      <aside
        className="side-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Seu pedido"
      >
        <div className="modal-head">
          <div>
            <span className="eyebrow">
              <span /> CARRINHO
            </span>
            <h2>Seu pedido</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Fechar carrinho"
          >
            <X size={20} />
          </button>
        </div>

        {!cart.length ? (
          <div className="empty">
            <div className="empty-icon-wrap">
              <ShoppingBag size={30} />
            </div>
            <h3>Seu carrinho está vazio</h3>
            <p>
              Explore nosso cardápio artesanal ou monte uma pizza personalizada
              para começar seu pedido.
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                onClose();
                document
                  .querySelector("#cardapio")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Ver cardápio <ArrowUpRight size={16} />
            </button>
          </div>
        ) : (
          <>
            {freeThreshold > 0 && (
              <div className="delivery-perk-banner">
                {remainingForFree > 0 ? (
                  <>
                    Faltam <strong>{formatCurrency(remainingForFree)}</strong> para
                    entrega grátis no Delivery!
                  </>
                ) : (
                  <>Parabéns! Você garantiu <strong>entrega grátis</strong> no Delivery.</>
                )}
              </div>
            )}

            <div className="cart-items">
              {cart.map((item) => (
                <div className="cart-item" key={item.key}>
                  <div className="cart-item-info">
                    <b>{item.name}</b>
                    {item.detail && <small>{item.detail}</small>}
                    <strong>{formatCurrency(item.price * item.qty)}</strong>
                  </div>

                  <div className="cart-item-controls">
                    <div className="qty">
                      <button
                        type="button"
                        onClick={() => onChangeQty(item.key, -1)}
                        aria-label={`Diminuir quantidade de ${item.name}`}
                      >
                        <Minus size={13} />
                      </button>
                      <span>{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => onChangeQty(item.key, 1)}
                        aria-label={`Aumentar quantidade de ${item.name}`}
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                    <button
                      type="button"
                      className="cart-remove-btn"
                      onClick={() => onRemoveItem(item.key)}
                      aria-label={`Remover ${item.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-footer">
              <div className="cart-total">
                <span>Subtotal</span>
                <b>{formatCurrency(subtotal)}</b>
              </div>
              <small className="cart-fee-hint">
                Taxa de entrega ({formatCurrency(settings.deliveryFee)}) calculada
                apenas para pedidos via Delivery.
              </small>

              <button
                type="button"
                className="btn-primary full"
                onClick={onProceedToCheckout}
              >
                Continuar pedido <ArrowUpRight size={17} />
              </button>

              <button
                type="button"
                className="clear-cart-btn"
                onClick={onClearCart}
              >
                Limpar carrinho
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
