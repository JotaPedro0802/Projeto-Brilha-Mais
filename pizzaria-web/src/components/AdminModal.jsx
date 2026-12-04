import React, { useEffect, useMemo, useState } from "react";
import {
  X,
  Plus,
  Trash2,
  Pencil,
  Eye,
  EyeOff,
  Lock,
  RotateCcw,
  Download,
  ClipboardList,
  Pizza,
  Settings,
  Check,
  LogOut,
  AlertCircle,
} from "lucide-react";
import { ORDER_STATUS_FLOW } from "../config/storeConfig.js";
import { PRODUCT_CATEGORIES } from "../data/seedData.js";
import { buildDatabaseExportSnapshot } from "../services/dataService.js";
import { formatCurrency } from "../utils/formatters.js";

const EMPTY_PRODUCT_FORM = {
  name: "",
  category: "Tradicionais",
  description: "",
  price: "",
  image: "",
  tag: "",
};

/**
 * Painel Administrativo da Pizzaria Marchellu's:
 * - Autenticação por PIN (padrão: 1234, editável em Configurações)
 * - Gestão de Pedidos, Cardápio e Configurações
 */
export default function AdminModal({
  isOpen,
  products,
  orders,
  settings,
  onClose,
  onCreateProduct,
  onUpdateProduct,
  onDeleteProduct,
  onResetProducts,
  onUpdateOrderStatus,
  onClearOrders,
  onSaveSettings,
}) {
  const [authenticated, setAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");

  const [activeTab, setActiveTab] = useState("orders");
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [editingId, setEditingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("Todos");
  const [settingsDraft, setSettingsDraft] = useState(settings);
  const [feedback, setFeedback] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== "Cancelado");
    const revenue = validOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const activeOrders = orders.filter(
      (o) =>
        o.status === "Novo" ||
        o.status === "Em preparo" ||
        o.status === "Pronto / Em entrega"
    ).length;
    return {
      totalOrders: orders.length,
      activeOrders,
      revenue,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === "Todos") return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  if (!isOpen) return null;

  function showToast(msg) {
    setActionError("");
    setFeedback(msg);
    setTimeout(() => setFeedback(""), 2600);
  }

  function showError(err, fallbackMsg) {
    setFeedback("");
    setActionError(err?.message || fallbackMsg);
  }

  function handlePinSubmit(e) {
    e.preventDefault();
    if (pinInput.trim() === String(settings.adminPin || "1234")) {
      setAuthenticated(true);
      setPinError("");
      setPinInput("");
    } else {
      setPinError("PIN incorreto. Tente novamente.");
    }
  }

  async function handleProductSubmit(e) {
    e.preventDefault();
    if (!productForm.name.trim() || busy) return;

    const payload = {
      name: productForm.name.trim(),
      category: productForm.category,
      description: productForm.description.trim(),
      price: Number(productForm.price) || 0,
      image: productForm.image.trim(),
      tag: productForm.tag.trim() || productForm.category,
    };

    setBusy(true);
    try {
      if (editingId) {
        await onUpdateProduct(editingId, payload);
        showToast("Produto atualizado com sucesso.");
        setEditingId(null);
      } else {
        await onCreateProduct(payload);
        showToast("Novo produto cadastrado no cardápio.");
      }
      setProductForm(EMPTY_PRODUCT_FORM);
    } catch (err) {
      showError(err, "Erro ao salvar produto.");
    } finally {
      setBusy(false);
    }
  }

  function startEditProduct(product) {
    setEditingId(product.id);
    setProductForm({
      name: product.name,
      category: product.category,
      description: product.description || "",
      price: String(product.price),
      image: product.image || "",
      tag: product.tag || "",
    });
  }

  async function handleSaveSettingsSubmit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      await onSaveSettings({
        ...settingsDraft,
        deliveryFee: Math.max(0, Number(settingsDraft.deliveryFee) || 0),
        freeDeliveryThreshold: Math.max(
          0,
          Number(settingsDraft.freeDeliveryThreshold) || 0
        ),
      });
      showToast("Configurações da loja salvas.");
    } catch (err) {
      showError(err, "Erro ao salvar configurações.");
    } finally {
      setBusy(false);
    }
  }

  function handleExportJson() {
    const snapshot = buildDatabaseExportSnapshot();
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `marchellus-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("Backup JSON exportado.");
  }

  return (
    <div className="overlay" onClick={onClose} role="presentation">
      <div
        className="modal admin-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-title"
      >
        <div className="modal-head">
          <div>
            <span className="eyebrow">
              <span /> GESTÃO MARCHELLU&apos;S
            </span>
            <h2 id="admin-title">Painel Administrativo</h2>
            {authenticated && (
              <div className="admin-header-meta">
                <button
                  type="button"
                  className="admin-signout-btn"
                  onClick={() => {
                    setAuthenticated(false);
                    setPinError("");
                  }}
                >
                  <LogOut size={12} /> Sair
                </button>
              </div>
            )}
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Fechar painel administrativo"
          >
            <X size={20} />
          </button>
        </div>

        {!authenticated ? (
          <form className="admin-pin-box" onSubmit={handlePinSubmit}>
            <div className="pin-icon-ring">
              <Lock size={26} />
            </div>
            <h3>Acesso da equipe</h3>
            <p>
              Digite o PIN administrativo para gerenciar pedidos, produtos e
              configurações da pizzaria.
            </p>
            <label className="field-label" htmlFor="admin-pin-input">
              PIN de acesso
            </label>
            <input
              id="admin-pin-input"
              type="password"
              inputMode="numeric"
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value);
                setPinError("");
              }}
              placeholder="Digite o PIN"
              autoFocus
            />
            {pinError && <span className="field-error">{pinError}</span>}
            <button type="submit" className="btn-primary full">
              Entrar no painel
            </button>
          </form>
        ) : (
          <>
            {feedback && (
              <div className="admin-feedback">
                <Check size={15} /> {feedback}
              </div>
            )}
            {actionError && (
              <div className="admin-error-banner">
                <AlertCircle size={15} /> {actionError}
              </div>
            )}

            <div className="admin-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "orders"}
                className={activeTab === "orders" ? "active" : ""}
                onClick={() => setActiveTab("orders")}
              >
                <ClipboardList size={15} /> Pedidos ({orders.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "menu"}
                className={activeTab === "menu" ? "active" : ""}
                onClick={() => setActiveTab("menu")}
              >
                <Pizza size={15} /> Cardápio ({products.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "settings"}
                className={activeTab === "settings" ? "active" : ""}
                onClick={() => setActiveTab("settings")}
              >
                <Settings size={15} /> Configurações
              </button>
            </div>

            {activeTab === "orders" && (
              <div className="admin-tab-body">
                <div className="admin-kpi-grid">
                  <div className="kpi-card">
                    <span>Pedidos registrados</span>
                    <strong>{metrics.totalOrders}</strong>
                  </div>
                  <div className="kpi-card">
                    <span>Em andamento</span>
                    <strong>{metrics.activeOrders}</strong>
                  </div>
                  <div className="kpi-card">
                    <span>Faturamento</span>
                    <strong>{formatCurrency(metrics.revenue)}</strong>
                  </div>
                </div>

                <div className="admin-toolbar">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    aria-label="Filtrar pedidos por status"
                  >
                    <option value="Todos">Todos os status</option>
                    {ORDER_STATUS_FLOW.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>

                  {orders.length > 0 && (
                    <button
                      type="button"
                      className="btn-danger-ghost"
                      onClick={() =>
                        Promise.resolve(onClearOrders())
                          .then(() => showToast("Histórico de pedidos limpo."))
                          .catch((err) =>
                            showError(err, "Erro ao limpar pedidos.")
                          )
                      }
                    >
                      <Trash2 size={14} /> Limpar histórico
                    </button>
                  )}
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="admin-empty">
                    Nenhum pedido registrado ainda. Quando um cliente finalizar
                    pelo carrinho, o pedido aparecerá aqui automaticamente.
                  </div>
                ) : (
                  <div className="admin-orders-list">
                    {filteredOrders.map((order) => (
                      <article className="admin-order-card" key={order.id}>
                        <div className="admin-order-top">
                          <div>
                            <strong>
                              #{order.code} · {order.customerName}
                            </strong>
                            <small>
                              {order.type} · {order.customerPhone} ·{" "}
                              {new Date(order.createdAt).toLocaleString("pt-BR", {
                                day: "2-digit",
                                month: "2-digit",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </small>
                          </div>
                          <select
                            value={order.status}
                            onChange={(e) =>
                              Promise.resolve(
                                onUpdateOrderStatus(order.id, e.target.value)
                              )
                                .then(() =>
                                  showToast(`Pedido #${order.code} atualizado.`)
                                )
                                .catch((err) =>
                                  showError(err, "Erro ao atualizar status.")
                                )
                            }
                            aria-label={`Status do pedido ${order.code}`}
                          >
                            {ORDER_STATUS_FLOW.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </div>

                        <ul className="admin-order-items">
                          {order.items.map((item, idx) => (
                            <li key={`${order.id}-${idx}`}>
                              {item.qty}x {item.name} (
                              {formatCurrency(item.price * item.qty)})
                            </li>
                          ))}
                        </ul>

                        <div className="admin-order-bottom">
                          <span>
                            {order.type === "Delivery" && order.address
                              ? `Entrega: ${order.address}`
                              : order.type === "Consumo no salão"
                              ? `Mesa: ${order.tableNumber || "-"}`
                              : "Retirada no balcão"}
                          </span>
                          <strong>
                            {order.payment ? `${order.payment} · ` : ""}
                            {formatCurrency(order.total)}
                          </strong>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "menu" && (
              <div className="admin-tab-body">
                <form className="admin-product-form" onSubmit={handleProductSubmit}>
                  <h3>{editingId ? "Editar produto" : "Adicionar novo produto"}</h3>
                  <div className="checkout-grid-2">
                    <div>
                      <label className="field-label" htmlFor="adm-p-name">
                        Nome *
                      </label>
                      <input
                        id="adm-p-name"
                        required
                        value={productForm.name}
                        onChange={(e) =>
                          setProductForm({ ...productForm, name: e.target.value })
                        }
                        placeholder="Ex.: Pizza Parma Especial"
                      />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="adm-p-cat">
                        Categoria
                      </label>
                      <select
                        id="adm-p-cat"
                        value={productForm.category}
                        onChange={(e) =>
                          setProductForm({ ...productForm, category: e.target.value })
                        }
                      >
                        {PRODUCT_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="checkout-grid-2">
                    <div>
                      <label className="field-label" htmlFor="adm-p-price">
                        Preço (R$) *
                      </label>
                      <input
                        id="adm-p-price"
                        required
                        type="number"
                        step="0.01"
                        min="0"
                        value={productForm.price}
                        onChange={(e) =>
                          setProductForm({ ...productForm, price: e.target.value })
                        }
                        placeholder="49.90"
                      />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="adm-p-tag">
                        Selo / Destaque
                      </label>
                      <input
                        id="adm-p-tag"
                        value={productForm.tag}
                        onChange={(e) =>
                          setProductForm({ ...productForm, tag: e.target.value })
                        }
                        placeholder="Ex.: Mais pedida"
                      />
                    </div>
                  </div>

                  <label className="field-label" htmlFor="adm-p-desc">
                    Descrição dos ingredientes
                  </label>
                  <input
                    id="adm-p-desc"
                    value={productForm.description}
                    onChange={(e) =>
                      setProductForm({ ...productForm, description: e.target.value })
                    }
                    placeholder="Molho artesanal, muçarela..."
                  />

                  <label className="field-label" htmlFor="adm-p-img">
                    URL da foto
                  </label>
                  <input
                    id="adm-p-img"
                    value={productForm.image}
                    onChange={(e) =>
                      setProductForm({ ...productForm, image: e.target.value })
                    }
                    placeholder="https://..."
                  />

                  <div className="admin-form-actions">
                    <button type="submit" className="btn-primary" disabled={busy}>
                      {editingId ? <Check size={16} /> : <Plus size={16} />}
                      {editingId ? "Salvar alterações" : "Cadastrar produto"}
                    </button>
                    {editingId && (
                      <button
                        type="button"
                        className="btn-outline-gold"
                        onClick={() => {
                          setEditingId(null);
                          setProductForm(EMPTY_PRODUCT_FORM);
                        }}
                      >
                        Cancelar edição
                      </button>
                    )}
                  </div>
                </form>

                <div className="admin-toolbar">
                  <h3>Itens do cardápio ({products.length})</h3>
                  <button
                    type="button"
                    className="btn-outline-gold small-btn"
                    onClick={() =>
                      Promise.resolve(onResetProducts())
                        .then(() =>
                          showToast("Cardápio restaurado para os itens padrão.")
                        )
                        .catch((err) =>
                          showError(err, "Erro ao restaurar cardápio.")
                        )
                    }
                  >
                    <RotateCcw size={13} /> Restaurar padrão
                  </button>
                </div>

                <div className="admin-list">
                  {products.map((product) => (
                    <div
                      key={product.id}
                      className={`admin-product-row ${
                        product.available === false ? "paused" : ""
                      }`}
                    >
                      <div className="admin-product-meta">
                        <strong>
                          {product.name}
                          {product.available === false && (
                            <span className="paused-badge">Pausado</span>
                          )}
                        </strong>
                        <small>
                          {product.category} · {formatCurrency(product.price)}
                        </small>
                      </div>

                      <div className="admin-row-actions">
                        <button
                          type="button"
                          onClick={() =>
                            Promise.resolve(
                              onUpdateProduct(product.id, {
                                available: product.available === false,
                              })
                            )
                              .then(() =>
                                showToast(
                                  product.available === false
                                    ? `${product.name} reativado.`
                                    : `${product.name} pausado.`
                                )
                              )
                              .catch((err) =>
                                showError(err, "Erro ao atualizar item.")
                              )
                          }
                          title={
                            product.available === false
                              ? "Ativar no cardápio"
                              : "Pausar item"
                          }
                          aria-label={`Alternar disponibilidade de ${product.name}`}
                        >
                          {product.available === false ? (
                            <Eye size={15} />
                          ) : (
                            <EyeOff size={15} />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => startEditProduct(product)}
                          title="Editar produto"
                          aria-label={`Editar ${product.name}`}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="danger"
                          onClick={() =>
                            Promise.resolve(onDeleteProduct(product.id))
                              .then(() => showToast(`${product.name} removido.`))
                              .catch((err) =>
                                showError(err, "Erro ao excluir item.")
                              )
                          }
                          title="Excluir produto"
                          aria-label={`Excluir ${product.name}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "settings" && (
              <div className="admin-tab-body">
                <form onSubmit={handleSaveSettingsSubmit}>
                  <div className="admin-status-toggle">
                    <div>
                      <strong>Status da pizzaria</strong>
                      <small>Exibido em tempo real no cabeçalho para os clientes.</small>
                    </div>
                    <button
                      type="button"
                      className={`toggle-pill ${
                        settingsDraft.isOpen ? "on" : "off"
                      }`}
                      onClick={() =>
                        setSettingsDraft((prev) => ({ ...prev, isOpen: !prev.isOpen }))
                      }
                    >
                      {settingsDraft.isOpen ? "Aberta" : "Fechada"}
                    </button>
                  </div>

                  <div className="checkout-grid-2">
                    <div>
                      <label className="field-label" htmlFor="cfg-wa">
                        WhatsApp (DDI + DDD + número)
                      </label>
                      <input
                        id="cfg-wa"
                        value={settingsDraft.whatsappNumber}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            whatsappNumber: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="cfg-wa-disp">
                        WhatsApp exibido
                      </label>
                      <input
                        id="cfg-wa-disp"
                        value={settingsDraft.whatsappDisplay}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            whatsappDisplay: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="checkout-grid-2">
                    <div>
                      <label className="field-label" htmlFor="cfg-fee">
                        Taxa de entrega (R$)
                      </label>
                      <input
                        id="cfg-fee"
                        type="number"
                        step="0.5"
                        min="0"
                        value={settingsDraft.deliveryFee}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            deliveryFee: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="cfg-free">
                        Entrega grátis acima de (R$)
                      </label>
                      <input
                        id="cfg-free"
                        type="number"
                        step="1"
                        min="0"
                        value={settingsDraft.freeDeliveryThreshold}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            freeDeliveryThreshold: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="checkout-grid-2">
                    <div>
                      <label className="field-label" htmlFor="cfg-rule">
                        Regra de pizza meio a meio
                      </label>
                      <select
                        id="cfg-rule"
                        value={settingsDraft.halfAndHalfRule}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            halfAndHalfRule: e.target.value,
                          })
                        }
                      >
                        <option value="highest">Cobrar sabor de maior valor</option>
                        <option value="average">Cobrar média dos sabores</option>
                      </select>
                    </div>
                    <div>
                      <label className="field-label" htmlFor="cfg-pin">
                        PIN administrativo
                      </label>
                      <input
                        id="cfg-pin"
                        value={settingsDraft.adminPin}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            adminPin: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>

                  <label className="field-label" htmlFor="cfg-hours">
                    Horário de funcionamento
                  </label>
                  <input
                    id="cfg-hours"
                    value={settingsDraft.hours}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, hours: e.target.value })
                    }
                  />

                  <label className="field-label" htmlFor="cfg-address">
                    Endereço da pizzaria
                  </label>
                  <input
                    id="cfg-address"
                    value={settingsDraft.address}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, address: e.target.value })
                    }
                  />

                  <div className="admin-form-actions">
                    <button type="submit" className="btn-primary" disabled={busy}>
                      Salvar configurações
                    </button>
                    <button
                      type="button"
                      className="btn-outline-gold"
                      onClick={handleExportJson}
                    >
                      <Download size={15} /> Exportar JSON (DB)
                    </button>
                  </div>
                </form>

                <div className="admin-warning">
                  <strong>Arquitetura pronta para banco de dados:</strong> Os
                  repositórios em <code>src/services/dataService.js</code> isolam
                  produtos, pedidos e configurações do armazenamento local,
                  mantendo compatibilidade com o Supabase.
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
