import React, { useMemo, useState } from "react";
import { Plus, Search, SlidersHorizontal, Sparkles, ArrowUpRight } from "lucide-react";
import { FALLBACK_PRODUCT_IMAGE } from "../data/seedData.js";
import { formatCurrency } from "../utils/formatters.js";

/**
 * Cardápio digital com filtros por categoria, busca em tempo real,
 * adição rápida ao carrinho e personalização direta de pizza.
 */
export default function MenuSection({
  products,
  onAddProduct,
  onOpenBuilder,
  onCustomizeProduct,
}) {
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [searchQuery, setSearchQuery] = useState("");

  const availableProducts = useMemo(
    () => products.filter((p) => p.available !== false),
    [products]
  );

  const categories = useMemo(
    () => ["Todos", ...new Set(availableProducts.map((p) => p.category))],
    [availableProducts]
  );

  const visibleProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return availableProducts.filter((product) => {
      const matchesCategory =
        selectedCategory === "Todos" || product.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        (product.tag || "").toLowerCase().includes(query)
      );
    });
  }, [availableProducts, selectedCategory, searchQuery]);

  return (
    <section className="menu-section section" id="cardapio">
      <div className="section-heading">
        <div>
          <div className="eyebrow">
            <span /> CARDÁPIO DIGITAL
          </div>
          <h2>
            Sabores <em>inesquecíveis</em>
          </h2>
        </div>
        <p>
          Escolha diretamente nossos sabores prontos ou personalize tamanho,
          meio a meio, borda recheada e adicionais exclusivos.
        </p>
      </div>

      <div className="menu-controls">
        <div className="category-row" role="tablist" aria-label="Categorias do cardápio">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat}
              className={selectedCategory === cat ? "active" : ""}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="menu-search">
          <Search size={16} />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar sabor ou ingrediente..."
            aria-label="Buscar no cardápio"
          />
        </div>
      </div>

      {visibleProducts.length === 0 ? (
        <div className="empty-menu">
          <p>Nenhum item encontrado para &ldquo;{searchQuery}&rdquo;.</p>
          <button
            type="button"
            className="btn-outline-gold"
            onClick={() => {
              setSelectedCategory("Todos");
              setSearchQuery("");
            }}
          >
            Limpar filtros
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {visibleProducts.map((product) => (
            <article className="product-card" key={product.id}>
              <div className="product-photo">
                <img
                  src={product.image || FALLBACK_PRODUCT_IMAGE}
                  alt={product.name}
                  loading="lazy"
                  onError={(e) => {
                    if (e.currentTarget.src !== FALLBACK_PRODUCT_IMAGE) {
                      e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                    }
                  }}
                />
                <span className="product-tag">{product.tag || product.category}</span>
                {product.customizable && (
                  <button
                    type="button"
                    className="customize-chip"
                    onClick={() => onCustomizeProduct(product)}
                    title="Escolher tamanho, 2 sabores e borda"
                  >
                    <SlidersHorizontal size={12} /> Personalizar
                  </button>
                )}
              </div>

              <div className="product-info">
                <div>
                  <span className="product-cat-label">{product.category}</span>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                </div>

                <div className="product-buy">
                  <div>
                    <small>{product.customizable ? "A partir de" : "Valor"}</small>
                    <b>{formatCurrency(product.price)}</b>
                  </div>
                  <button
                    type="button"
                    className="add-btn"
                    aria-label={`Adicionar ${product.name}`}
                    onClick={() => onAddProduct(product)}
                  >
                    <Plus size={18} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="custom-pizza">
        <div>
          <span className="eyebrow">
            <span /> DO SEU JEITO
          </span>
          <h3>
            <Sparkles size={20} className="gold-inline-icon" /> Monte sua pizza
            meio a meio
          </h3>
          <p>
            Escolha entre 4 tamanhos, combine até 2 sabores do cardápio, selecione
            a borda recheada e adicione ingredientes extras.
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={onOpenBuilder}>
          Personalizar agora <ArrowUpRight size={17} />
        </button>
      </div>
    </section>
  );
}
