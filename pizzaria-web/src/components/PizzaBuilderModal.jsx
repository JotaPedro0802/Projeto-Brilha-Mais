import React, { useEffect, useMemo, useState } from "react";
import { X, Plus, Minus, Check, ArrowUpRight } from "lucide-react";
import {
  PIZZA_CATEGORIES,
  PIZZA_CRUSTS,
  PIZZA_EXTRAS,
  PIZZA_SIZES,
} from "../data/seedData.js";
import { calculatePizzaPricing, formatCurrency } from "../utils/formatters.js";

/**
 * Modal de personalização de pizza:
 * tamanho, 1 ou 2 sabores, borda recheada, adicionais, observações e quantidade.
 */
export default function PizzaBuilderModal({
  isOpen,
  products,
  pizzaOptions,
  initialFlavorId,
  halfAndHalfRule,
  onClose,
  onAddPizza,
}) {
  const sizes = pizzaOptions?.sizes?.length ? pizzaOptions.sizes : PIZZA_SIZES;
  const crusts = pizzaOptions?.crusts?.length ? pizzaOptions.crusts : PIZZA_CRUSTS;
  const extras = pizzaOptions?.extras?.length ? pizzaOptions.extras : PIZZA_EXTRAS;

  const [sizeId, setSizeId] = useState("grande");
  const [flavorIds, setFlavorIds] = useState([]);
  const [crustId, setCrustId] = useState("tradicional");
  const [extraIds, setExtraIds] = useState([]);
  const [notes, setNotes] = useState("");
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!isOpen) return;
    setSizeId(sizes[2]?.id || sizes[0]?.id || "grande");
    setFlavorIds(initialFlavorId ? [initialFlavorId] : []);
    setCrustId(crusts[0]?.id || "tradicional");
    setExtraIds([]);
    setNotes("");
    setQty(1);
  }, [isOpen, initialFlavorId, sizes, crusts]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const flavorOptions = useMemo(
    () =>
      products.filter(
        (p) => p.available !== false && PIZZA_CATEGORIES.includes(p.category)
      ),
    [products]
  );

  const selectedSize = useMemo(
    () => sizes.find((s) => s.id === sizeId) || sizes[2] || sizes[0],
    [sizeId, sizes]
  );

  const selectedFlavors = useMemo(
    () =>
      flavorIds
        .map((id) => flavorOptions.find((p) => p.id === id))
        .filter(Boolean),
    [flavorIds, flavorOptions]
  );

  const selectedCrust = useMemo(
    () => crusts.find((c) => c.id === crustId) || crusts[0],
    [crustId, crusts]
  );

  const selectedExtras = useMemo(
    () => extras.filter((extra) => extraIds.includes(extra.id)),
    [extraIds, extras]
  );

  const pricing = useMemo(
    () =>
      calculatePizzaPricing({
        size: selectedSize,
        flavorProducts: selectedFlavors,
        crust: selectedCrust,
        extras: selectedExtras,
        halfAndHalfRule,
      }),
    [selectedSize, selectedFlavors, selectedCrust, selectedExtras, halfAndHalfRule]
  );

  if (!isOpen) return null;

  function toggleFlavor(id) {
    setFlavorIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 2) return prev;
      return [...prev, id];
    });
  }

  function toggleExtra(id) {
    setExtraIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleSubmit() {
    if (!selectedFlavors.length) return;
    const flavorNames = selectedFlavors.map((f) => f.name);
    const title =
      flavorNames.length === 1
        ? `Pizza ${selectedSize.name} — ${flavorNames[0]}`
        : `Pizza ${selectedSize.name} — ½ ${flavorNames[0]} / ½ ${flavorNames[1]}`;

    const detailParts = [
      selectedCrust.price > 0 ? selectedCrust.name : "Borda tradicional",
      ...selectedExtras.map((e) => e.name),
      notes.trim() ? `Obs: ${notes.trim()}` : "",
    ].filter(Boolean);

    onAddPizza({
      key:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`,
      productId: selectedFlavors.length === 1 ? selectedFlavors[0].id : null,
      name: title,
      detail: detailParts.join(" • "),
      price: pricing.unitPrice,
      qty,
    });
    onClose();
  }

  return (
    <div className="overlay" onClick={onClose} role="presentation">
      <div
        className="modal builder-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="builder-title"
      >
        <div className="modal-head">
          <div>
            <span className="eyebrow">
              <span /> PERSONALIZE SUA PIZZA
            </span>
            <h2 id="builder-title">Monte do seu jeito</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Fechar personalização"
          >
            <X size={20} />
          </button>
        </div>

        <div className="builder-body">
          <div className="builder-step">
            <label className="field-label">1. Escolha o tamanho</label>
            <div className="size-options">
              {sizes.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={sizeId === s.id ? "selected" : ""}
                  onClick={() => setSizeId(s.id)}
                >
                  <strong>{s.name}</strong>
                  <span className="size-slices">{s.slices}</span>
                  <small>{s.price ? `+ ${formatCurrency(s.price)}` : "Preço base"}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="builder-step">
            <div className="label-row">
              <label className="field-label">2. Escolha até dois sabores</label>
              <span className="selection-counter">
                {selectedFlavors.length}/2 selecionados
              </span>
            </div>
            <div className="flavor-options">
              {flavorOptions.map((flavor) => {
                const checked = flavorIds.includes(flavor.id);
                const disabled = !checked && flavorIds.length >= 2;
                return (
                  <label
                    key={flavor.id}
                    className={`${checked ? "checked" : ""} ${disabled ? "disabled" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => toggleFlavor(flavor.id)}
                    />
                    <span className="flavor-check-box">
                      {checked && <Check size={12} />}
                    </span>
                    <span className="flavor-meta">
                      <strong>{flavor.name}</strong>
                      <small>{flavor.category}</small>
                    </span>
                    <span className="flavor-price">{formatCurrency(flavor.price)}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="builder-step">
            <label className="field-label">3. Escolha a borda</label>
            <div className="crust-options">
              {crusts.map((crust) => (
                <button
                  key={crust.id}
                  type="button"
                  className={crustId === crust.id ? "selected" : ""}
                  onClick={() => setCrustId(crust.id)}
                >
                  <span>{crust.name}</span>
                  <small>
                    {crust.price > 0 ? `+ ${formatCurrency(crust.price)}` : "Inclusa"}
                  </small>
                </button>
              ))}
            </div>
          </div>

          <div className="builder-step">
            <label className="field-label">4. Adicionais opcionais</label>
            <div className="extra-options">
              {extras.map((extra) => {
                const checked = extraIds.includes(extra.id);
                return (
                  <label key={extra.id} className={checked ? "checked" : ""}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleExtra(extra.id)}
                    />
                    <span className="flavor-check-box">
                      {checked && <Check size={12} />}
                    </span>
                    <span>{extra.name}</span>
                    <small>+ {formatCurrency(extra.price)}</small>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="builder-step">
            <label className="field-label" htmlFor="pizza-notes">
              5. Observações da pizza
            </label>
            <textarea
              id="pizza-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex.: tirar cebola, massa bem assada, pouco orégano..."
            />
          </div>
        </div>

        <div className="modal-total builder-footer">
          <div>
            <span>Total ({qty}x)</span>
            <b>{formatCurrency(pricing.unitPrice * qty)}</b>
          </div>

          <div className="qty builder-qty">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Diminuir quantidade"
            >
              <Minus size={14} />
            </button>
            <span>{qty}</span>
            <button
              type="button"
              onClick={() => setQty((q) => q + 1)}
              aria-label="Aumentar quantidade"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>

        <button
          type="button"
          className="btn-primary full"
          disabled={!selectedFlavors.length}
          onClick={handleSubmit}
        >
          Adicionar ao pedido <ArrowUpRight size={17} />
        </button>

        <small className="rule-note">
          {halfAndHalfRule === "average"
            ? "Regra de meio a meio ativa: calcula a média dos dois sabores escolhidos."
            : "Regra de meio a meio ativa: considera o sabor de maior valor entre os escolhidos."}
        </small>
      </div>
    </div>
  );
}
