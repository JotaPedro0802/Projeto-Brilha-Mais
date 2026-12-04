import { DEFAULT_STORE_CONFIG } from "../config/storeConfig.js";
import {
  INITIAL_PRODUCTS,
  PIZZA_CATEGORIES,
  PIZZA_CRUSTS,
  PIZZA_EXTRAS,
  PIZZA_SIZES,
} from "../data/seedData.js";
import { isSupabaseConfigured, supabase } from "./supabaseClient.js";

/**
 * Chaves versionadas no localStorage (usadas como cache offline do PWA e fallback local).
 */
const STORAGE_KEYS = {
  PRODUCTS: "marchellus:products:v1",
  PIZZA_OPTIONS: "marchellus:pizza-options:v1",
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
    image: String(product.image_url ?? product.image ?? "").trim(),
    tag: String(product.tag || category).trim(),
    available: product.available !== false,
    customizable:
      typeof product.customizable === "boolean"
        ? product.customizable
        : PIZZA_CATEGORIES.includes(category),
    sortOrder: Number(product.sort_order ?? product.sortOrder ?? 0),
  };
}

function mapRemoteOrder(row) {
  return {
    id: row.id,
    code: row.code,
    status: row.status,
    type: row.order_type,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    address: row.address || "",
    neighborhood: row.neighborhood || "",
    reference: row.reference || "",
    pickupNote: row.pickup_note || "",
    tableNumber: row.table_number || "",
    payment: row.payment_method || "",
    change: row.change_for || "",
    notes: row.notes || "",
    subtotal: Number(row.subtotal) || 0,
    deliveryFee: Number(row.delivery_fee) || 0,
    total: Number(row.total) || 0,
    createdAt: row.created_at,
    items: Array.isArray(row.order_items)
      ? row.order_items.map((item) => ({
          id: item.id,
          productId: item.product_id,
          name: item.item_name,
          detail: item.item_detail || "",
          isCustomPizza: Boolean(item.is_custom_pizza),
          price: Number(item.unit_price) || 0,
          qty: Number(item.quantity) || 1,
        }))
      : [],
  };
}

function mapRemoteSettings(row, currentLocal) {
  if (!row) return currentLocal;
  return {
    ...DEFAULT_STORE_CONFIG,
    ...currentLocal,
    storeName: row.store_name || DEFAULT_STORE_CONFIG.storeName,
    whatsappNumber: row.whatsapp_number || DEFAULT_STORE_CONFIG.whatsappNumber,
    whatsappDisplay: row.whatsapp_display || DEFAULT_STORE_CONFIG.whatsappDisplay,
    landlineDisplay: row.landline_display ?? DEFAULT_STORE_CONFIG.landlineDisplay,
    address: row.address || DEFAULT_STORE_CONFIG.address,
    hours: row.hours || DEFAULT_STORE_CONFIG.hours,
    deliveryFee: Number(row.delivery_fee ?? DEFAULT_STORE_CONFIG.deliveryFee),
    freeDeliveryThreshold: Number(
      row.free_delivery_threshold ?? DEFAULT_STORE_CONFIG.freeDeliveryThreshold
    ),
    halfAndHalfRule: row.half_and_half_rule || DEFAULT_STORE_CONFIG.halfAndHalfRule,
    isOpen: typeof row.is_open === "boolean" ? row.is_open : DEFAULT_STORE_CONFIG.isOpen,
  };
}

async function hasRemoteAdminSession() {
  if (!supabase) return false;
  try {
    const { data } = await supabase.auth.getSession();
    return data?.session?.user?.app_metadata?.role === "admin";
  } catch {
    return false;
  }
}

/**
 * Serviço de autenticação administrativa via Supabase Auth.
 */
export const authService = {
  isRemoteAuthEnabled() {
    return isSupabaseConfigured();
  },

  async getSessionInfo() {
    if (!supabase) return { session: null, user: null, isAdmin: false };
    const { data, error } = await supabase.auth.getSession();
    if (error || !data?.session) {
      return { session: null, user: null, isAdmin: false };
    }
    const user = data.session.user;
    return {
      session: data.session,
      user,
      isAdmin: user?.app_metadata?.role === "admin",
    };
  },

  async signIn(email, password) {
    if (!supabase) throw new Error("Supabase não configurado.");
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;
    const user = data.user;
    return {
      session: data.session,
      user,
      isAdmin: user?.app_metadata?.role === "admin",
    };
  },

  async signOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
  },

  onAuthStateChange(callback) {
    if (!supabase) return () => {};
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user || null;
      callback({
        session,
        user,
        isAdmin: user?.app_metadata?.role === "admin",
      });
    });
    return () => data.subscription.unsubscribe();
  },
};

/**
 * Repositório de Produtos (Supabase + cache local para PWA offline).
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

  async fetchRemote() {
    if (!supabase) return this.list();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true });

    if (error || !Array.isArray(data)) {
      return this.list();
    }
    const normalized = data.map(normalizeProduct);
    writeStorage(STORAGE_KEYS.PRODUCTS, normalized);
    return normalized;
  },

  async create(payload) {
    const current = this.list();
    const normalizedInput = normalizeProduct(payload);

    if (await hasRemoteAdminSession()) {
      const { data, error } = await supabase
        .from("products")
        .insert({
          name: normalizedInput.name,
          category: normalizedInput.category,
          description: normalizedInput.description,
          price: normalizedInput.price,
          image_url: normalizedInput.image,
          tag: normalizedInput.tag,
          available: normalizedInput.available,
          customizable: normalizedInput.customizable,
          sort_order: normalizedInput.sortOrder,
        })
        .select("*")
        .single();

      if (error) throw error;
      const created = normalizeProduct(data);
      const updated = [created, ...current];
      writeStorage(STORAGE_KEYS.PRODUCTS, updated);
      return updated;
    }

    const created = normalizeProduct({ ...normalizedInput, id: Date.now() });
    const updated = [created, ...current];
    writeStorage(STORAGE_KEYS.PRODUCTS, updated);
    return updated;
  },

  async update(id, patch) {
    const current = this.list();
    const target = current.find((item) => item.id === id);
    const merged = normalizeProduct({ ...(target || {}), ...patch, id });

    if (await hasRemoteAdminSession()) {
      const dbPatch = {};
      if ("name" in patch) dbPatch.name = merged.name;
      if ("category" in patch) {
        dbPatch.category = merged.category;
        dbPatch.customizable = merged.customizable;
      }
      if ("description" in patch) dbPatch.description = merged.description;
      if ("price" in patch) dbPatch.price = merged.price;
      if ("image" in patch) dbPatch.image_url = merged.image;
      if ("tag" in patch) dbPatch.tag = merged.tag;
      if ("available" in patch) dbPatch.available = merged.available;
      if ("customizable" in patch) dbPatch.customizable = merged.customizable;

      const { data, error } = await supabase
        .from("products")
        .update(dbPatch)
        .eq("id", id)
        .select("*")
        .single();

      if (error) throw error;
      const updatedRow = normalizeProduct(data);
      const updated = current.map((item) => (item.id === id ? updatedRow : item));
      writeStorage(STORAGE_KEYS.PRODUCTS, updated);
      return updated;
    }

    const updated = current.map((item) => (item.id === id ? merged : item));
    writeStorage(STORAGE_KEYS.PRODUCTS, updated);
    return updated;
  },

  async remove(id) {
    const current = this.list();

    if (await hasRemoteAdminSession()) {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw error;
    }

    const updated = current.filter((item) => item.id !== id);
    writeStorage(STORAGE_KEYS.PRODUCTS, updated);
    return updated;
  },

  async resetToDefault() {
    if (await hasRemoteAdminSession()) {
      const current = await this.fetchRemote();
      const existingNames = new Set(current.map((p) => p.name.toLowerCase()));
      const missing = INITIAL_PRODUCTS.filter(
        (p) => !existingNames.has(p.name.toLowerCase())
      );

      if (missing.length > 0) {
        const { error } = await supabase.from("products").insert(
          missing.map((p, idx) => ({
            name: p.name,
            category: p.category,
            description: p.description,
            price: p.price,
            image_url: p.image,
            tag: p.tag,
            available: p.available !== false,
            customizable: Boolean(p.customizable),
            sort_order: idx + 1,
          }))
        );
        if (error) throw error;
      }
      return this.fetchRemote();
    }

    writeStorage(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    return INITIAL_PRODUCTS;
  },
};

/**
 * Repositório de Opções de Personalização de Pizza (`pizza_options`).
 */
export const pizzaOptionsRepository = {
  list() {
    const cached = readStorage(STORAGE_KEYS.PIZZA_OPTIONS, null);
    if (
      cached &&
      Array.isArray(cached.sizes) &&
      Array.isArray(cached.crusts) &&
      Array.isArray(cached.extras)
    ) {
      return cached;
    }
    return {
      sizes: PIZZA_SIZES,
      crusts: PIZZA_CRUSTS,
      extras: PIZZA_EXTRAS,
    };
  },

  async fetchRemote() {
    if (!supabase) return this.list();
    const { data, error } = await supabase
      .from("pizza_options")
      .select("*")
      .eq("available", true)
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true });

    if (error || !Array.isArray(data) || data.length === 0) {
      return this.list();
    }

    const grouped = {
      sizes: data
        .filter((o) => o.option_type === "size")
        .map((o) => ({
          id: o.slug,
          name: o.name,
          slices: o.meta_label || "",
          price: Number(o.price_delta) || 0,
        })),
      crusts: data
        .filter((o) => o.option_type === "crust")
        .map((o) => ({
          id: o.slug,
          name: o.name,
          price: Number(o.price_delta) || 0,
        })),
      extras: data
        .filter((o) => o.option_type === "extra")
        .map((o) => ({
          id: o.slug,
          name: o.name,
          price: Number(o.price_delta) || 0,
        })),
    };

    const result = {
      sizes: grouped.sizes.length ? grouped.sizes : PIZZA_SIZES,
      crusts: grouped.crusts.length ? grouped.crusts : PIZZA_CRUSTS,
      extras: grouped.extras.length ? grouped.extras : PIZZA_EXTRAS,
    };

    writeStorage(STORAGE_KEYS.PIZZA_OPTIONS, result);
    return result;
  },
};

/**
 * Repositório de Pedidos (`orders` + `order_items`).
 */
export const orderRepository = {
  list() {
    const orders = readStorage(STORAGE_KEYS.ORDERS, []);
    return Array.isArray(orders) ? orders : [];
  },

  async fetchRemote() {
    if (!(await hasRemoteAdminSession())) return this.list();
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false });

    if (error) throw error;
    const mapped = Array.isArray(data) ? data.map(mapRemoteOrder) : [];
    writeStorage(STORAGE_KEYS.ORDERS, mapped);
    return mapped;
  },

  async create(orderPayload) {
    const id =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const code = `MC-${String(Date.now()).slice(-4)}`;
    const createdAt = new Date().toISOString();

    const newOrder = {
      id,
      code,
      status: "Novo",
      createdAt,
      ...orderPayload,
    };

    if (supabase) {
      try {
        // Insert sem .select() porque clientes anônimos têm política INSERT sem SELECT (LGPD)
        const { error: orderError } = await supabase.from("orders").insert({
          id,
          code,
          status: "Novo",
          order_type: orderPayload.type,
          customer_name: orderPayload.customerName,
          customer_phone: orderPayload.customerPhone,
          address: orderPayload.address || "",
          neighborhood: orderPayload.neighborhood || "",
          reference: orderPayload.reference || "",
          pickup_note: orderPayload.pickupNote || "",
          table_number: orderPayload.tableNumber || "",
          payment_method: orderPayload.payment || "",
          change_for: orderPayload.change || "",
          notes: orderPayload.notes || "",
          subtotal: orderPayload.subtotal,
          delivery_fee: orderPayload.deliveryFee || 0,
          total: orderPayload.total,
        });

        if (orderError) throw orderError;

        if (Array.isArray(orderPayload.items) && orderPayload.items.length > 0) {
          const itemRows = orderPayload.items.map((item) => ({
            order_id: id,
            product_id: Number.isInteger(item.productId) ? item.productId : null,
            item_name: item.name,
            item_detail: item.detail || "",
            is_custom_pizza: Boolean(item.isCustomPizza),
            unit_price: item.price,
            quantity: item.qty,
          }));

          const { error: itemsError } = await supabase
            .from("order_items")
            .insert(itemRows);

          if (itemsError) throw itemsError;
        }
      } catch (err) {
        console.warn("Falha ao sincronizar pedido no Supabase, mantendo cópia local:", err);
      }
    }

    const current = this.list();
    const updated = [newOrder, ...current];
    writeStorage(STORAGE_KEYS.ORDERS, updated);
    return { order: newOrder, orders: updated };
  },

  async updateStatus(orderId, status) {
    if (await hasRemoteAdminSession()) {
      const { error } = await supabase
        .from("orders")
        .update({ status })
        .eq("id", orderId);
      if (error) throw error;
    }

    const current = this.list();
    const updated = current.map((order) =>
      order.id === orderId ? { ...order, status } : order
    );
    writeStorage(STORAGE_KEYS.ORDERS, updated);
    return updated;
  },

  async clearAll() {
    if (await hasRemoteAdminSession()) {
      const { error } = await supabase
        .from("orders")
        .delete()
        .neq("id", "00000000-0000-0000-0000-000000000000");
      if (error) throw error;
    }
    writeStorage(STORAGE_KEYS.ORDERS, []);
    return [];
  },
};

/**
 * Repositório de Configurações da Loja (`store_settings`).
 */
export const settingsRepository = {
  get() {
    const saved = readStorage(STORAGE_KEYS.SETTINGS, null);
    if (!saved || typeof saved !== "object") {
      return { ...DEFAULT_STORE_CONFIG };
    }
    return { ...DEFAULT_STORE_CONFIG, ...saved };
  },

  async fetchRemote() {
    const local = this.get();
    if (!supabase) return local;

    const { data, error } = await supabase
      .from("store_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) return local;
    const merged = mapRemoteSettings(data, local);
    writeStorage(STORAGE_KEYS.SETTINGS, merged);
    return merged;
  },

  async save(nextSettings) {
    const merged = { ...DEFAULT_STORE_CONFIG, ...nextSettings };

    if (await hasRemoteAdminSession()) {
      const { data, error } = await supabase
        .from("store_settings")
        .update({
          store_name: merged.storeName,
          whatsapp_number: merged.whatsappNumber,
          whatsapp_display: merged.whatsappDisplay,
          landline_display: merged.landlineDisplay || null,
          address: merged.address,
          hours: merged.hours,
          delivery_fee: Number(merged.deliveryFee) || 0,
          free_delivery_threshold: Number(merged.freeDeliveryThreshold) || 0,
          half_and_half_rule: merged.halfAndHalfRule,
          is_open: Boolean(merged.isOpen),
        })
        .eq("id", 1)
        .select("*")
        .single();

      if (error) throw error;
      const synced = mapRemoteSettings(data, merged);
      writeStorage(STORAGE_KEYS.SETTINGS, synced);
      return synced;
    }

    writeStorage(STORAGE_KEYS.SETTINGS, merged);
    return merged;
  },

  reset() {
    writeStorage(STORAGE_KEYS.SETTINGS, DEFAULT_STORE_CONFIG);
    return { ...DEFAULT_STORE_CONFIG };
  },
};

/**
 * Persistência local do Carrinho no navegador (suporte offline PWA).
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
    pizzaOptions: pizzaOptionsRepository.list(),
    products: productRepository.list(),
    orders: orderRepository.list(),
  };
}
