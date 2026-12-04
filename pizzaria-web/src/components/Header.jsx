import React, { useState } from "react";
import { Flame, ShoppingBag, Menu, X, Lock, Sparkles, Download } from "lucide-react";

/**
 * Cabeçalho fixo responsivo com navegação desktop, menu mobile e acesso ao carrinho.
 */
export default function Header({
  settings,
  cartCount,
  canInstall,
  onInstallApp,
  onOpenCart,
  onOpenBuilder,
  onOpenAdmin,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "#inicio", label: "Início" },
    { href: "#historia", label: "Nossa história" },
    { href: "#cardapio", label: "Cardápio" },
    { href: "#contato", label: "Contato" },
  ];

  function handleNavClick() {
    setMobileMenuOpen(false);
  }

  return (
    <header className="topbar">
      <a className="brand" href="#inicio" aria-label={settings.storeName}>
        <span className="brand-mark">
          <Flame size={20} />
        </span>
        <span className="brand-text">
          <span>
            PIZZARIA <b>{settings.brandTitle}</b>
          </span>
          <small>{settings.brandSubtitle}</small>
        </span>
      </a>

      <nav className="desktop-nav" aria-label="Navegação principal">
        {navLinks.map((link) => (
          <a key={link.href} href={link.href}>
            {link.label}
          </a>
        ))}
        <button type="button" className="nav-action-link" onClick={onOpenBuilder}>
          <Sparkles size={14} /> Monte sua pizza
        </button>
      </nav>

      <div className="topbar-actions">
        <span
          className={`store-status-pill ${settings.isOpen ? "open" : "closed"}`}
          title={settings.hours}
        >
          <span className="status-dot" />
          {settings.isOpen ? "Aberto" : "Fechado"}
        </span>

        {canInstall && (
          <button
            type="button"
            className="install-chip-btn"
            onClick={onInstallApp}
            title="Instalar aplicativo da Pizzaria Marchellu's"
          >
            <Download size={14} />
            <span>Instalar app</span>
          </button>
        )}

        <button
          type="button"
          className="cart-button"
          onClick={onOpenCart}
          aria-label={`Abrir carrinho com ${cartCount} itens`}
        >
          <ShoppingBag size={18} />
          <span className="cart-label">Meu pedido</span>
          <span className="cart-badge">{cartCount}</span>
        </button>

        <button
          type="button"
          className="mobile-menu-toggle"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="mobile-drawer" role="dialog" aria-label="Menu mobile">
          <div className="mobile-drawer-links">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} onClick={handleNavClick}>
                {link.label}
              </a>
            ))}
            <button
              type="button"
              className="mobile-drawer-btn"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenBuilder();
              }}
            >
              <Sparkles size={16} /> Montar pizza personalizada
            </button>
            {canInstall && (
              <button
                type="button"
                className="mobile-drawer-btn"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onInstallApp();
                }}
              >
                <Download size={16} /> Instalar aplicativo
              </button>
            )}
            <button
              type="button"
              className="mobile-drawer-btn muted"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
            >
              <Lock size={15} /> Painel administrativo
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
