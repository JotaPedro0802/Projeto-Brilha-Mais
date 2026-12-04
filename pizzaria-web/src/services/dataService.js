import { DEFAULT_STORE_CONFIG } from "../config/storeConfig.js";
import { INITIAL_PRODUCTS, PIZZA_CATEGORIES } from "../data/seedData.js";

/**
 * Chaves versionadas no localStorage para evitar conflitos e permitir migrações limpas.
 */
const STORAGE_KEYS = {
  PRODUCTS: "marchellus:products:v1",
  ORDERS: "marchellus:orders:v1",
  SETTINGS: "marchellus:settings:v1",
  CART: "marchellus:cart:v1",
  LEGACY_PRODUCTS: "pizzaria-products",
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function normalizeProduct(product) {
  const category = product.category || "Tradicionais";
  return {
    id: product.id ?? Date.now(),
    name: String(product.name || "").trim(),
    category,
    description: String(product.description || "").trim(),
    price: Math.max(0, Number(product.price) || 0),
    image: String(product.image || "").trim(),
    tag: String(product.tag || category).trim(),
    available: product.available !== false,
    customizable:
      typeof product.customizable === "boolean"
        ? product.customizable
        : PIZZA_CATEGORIES.includes(category),
  };
}

/**
 * Repositório de Produtos.
 * Para integrar com Supabase/Firebase/API REST, substitua os métodos abaixo
 * mantendo a mesma assinatura de entrada e saída.
 */
export const productRepository = {
  list() {
    const current = readStorage(STORAGE_KEYS.PRODUCTS, null);
    if (Array.isArray(current) && current.length > 0) {
      return current.map(normalizeProduct);
    }
    const legacy = readStorage(STORAGE_KEYS.LEGACY_PRODUCTS, null);
    if (Array.isArray(legacy) && legacy.length > 0) {
      const migrated = legacy.map(normalizeProduct);
      writeStorage(STORAGE_KEYS.PRODUCTS, migrated);
      return migrated;
    }
    writeStorage(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    return INITIAL_PRODUCTS;
  },

  saveAll(products) {
    const normalized = products.map(normalizeProduct);
    writeStorage(STORAGE_KEYS.PRODUCTS, normalized);
    return normalized;
  },

  create(payload) {
    const current = this.list();
    const created = normalizeProduct({ ...payload, id: Date.now() });
    const updated = [created, ...current];
    writeStorage(STORAGE_KEYS.PRODUCTS, updated);
    return updated;
  },

  update(id, patch) {
    const current = this.list();
    const updated = current.map((item) =>
      item.id === id ? normalizeProduct({ ...item, ...patch, id }) : item
    );
    writeStorage(STORAGE_KEYS.PRODUCTS, updated);
    return updated;
  },

  remove(id) {
    const current = this.list();
    const updated = current.filter((item) => item.id !== id);
    writeStorage(STORAGE_KEYS.PRODUCTS, updated);
    return updated;
  },

  resetToDefault() {
    writeStorage(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    return INITIAL_PRODUCTS;
  },
};

/**
 * Repositório de Pedidos.
 * Registra histórico local de pedidos enviados pelo site, pronto para sincronização
 * com uma tabela `orders` no banco de dados.
 */
export const orderRepository = {
  list() {
    const orders = readStorage(STORAGE_KEYS.ORDERS, []);
    return Array.isArray(orders) ? orders : [];
  },

  create(orderPayload) {
    const current = this.list();
    const code = `MC-${String(Date.now()).slice(-4)}`;
    const newOrder = {
      id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      code,
      status: "Novo",
      createdAt: new Date().toISOString(),
      ...orderPayload,
    };
    const updated = [newOrder, ...current];
    writeStorage(STORAGE_KEYS.ORDERS, updated);
    return { order: newOrder, orders: updated };
  },

  updateStatus(orderId, status) {
    const current = this.list();
    const updated = current.map((order) =>
      order.id === orderId ? { ...order, status } : order
    );
    writeStorage(STORAGE_KEYS.ORDERS, updated);
    return updated;
  },

  clearAll() {
    writeStorage(STORAGE_KEYS.ORDERS, []);
    return [];
  },
};

/**
 * Repositório de Configurações da Loja.
 */
export const settingsRepository = {
  get() {
    const saved = readStorage(STORAGE_KEYS.SETTINGS, null);
    if (!saved || typeof saved !== "object") {
      return { ...DEFAULT_STORE_CONFIG };
    }
    return { ...DEFAULT_STORE_CONFIG, ...saved };
  },

  save(nextSettings) {
    const merged = { ...DEFAULT_STORE_CONFIG, ...nextSettings };
    writeStorage(STORAGE_KEYS.SETTINGS, merged);
    return merged;
  },

  reset() {
    writeStorage(STORAGE_KEYS.SETTINGS, DEFAULT_STORE_CONFIG);
    return { ...DEFAULT_STORE_CONFIG };
  },
};

/**
 * Persistência do Carrinho no navegador.
 */
export const cartStorage = {
  load() {
    const items = readStorage(STORAGE_KEYS.CART, []);
    return Array.isArray(items) ? items : [];
  },

  save(items) {
    writeStorage(STORAGE_KEYS.CART, items);
  },

  clear() {
    writeStorage(STORAGE_KEYS.CART, []);
  },
};

/**
 * Exporta um snapshot JSON completo para backup ou importação em banco de dados.
 */
export function buildDatabaseExportSnapshot() {
  return {
    exportedAt: new Date().toISOString(),
    schemaVersion: 1,
    settings: settingsRepository.get(),
    products: productRepository.list(),
    orders: orderRepository.list(),
  };
}
