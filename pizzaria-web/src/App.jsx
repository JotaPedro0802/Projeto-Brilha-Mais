import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Header from "./components/Header.jsx";
import HeroSection from "./components/HeroSection.jsx";
import StorySection from "./components/StorySection.jsx";
import MenuSection from "./components/MenuSection.jsx";
import ContactFooter from "./components/ContactFooter.jsx";
import PizzaBuilderModal from "./components/PizzaBuilderModal.jsx";
import CartDrawer from "./components/CartDrawer.jsx";
import CheckoutModal from "./components/CheckoutModal.jsx";
import AdminModal from "./components/AdminModal.jsx";
import PwaStatusBar from "./components/PwaStatusBar.jsx";
import {
  cartStorage,
  orderRepository,
  pizzaOptionsRepository,
  productRepository,
  settingsRepository,
} from "./services/dataService.js";
import { isSupabaseConfigured } from "./services/supabaseClient.js";
import { isIosSafari, isStandaloneDisplay } from "./services/pwaService.js";

/**
 * Componente raiz da Pizzaria Marchellu's.
 * Orquestra o estado da aplicação conectado aos repositórios em `src/services/dataService.js`.
 */
export default function App() {
  const [products, setProducts] = useState(() => productRepository.list());
  const [pizzaOptions, setPizzaOptions] = useState(() =>
    pizzaOptionsRepository.list()
  );
  const [orders, setOrders] = useState(() => orderRepository.list());
  const [settings, setSettings] = useState(() => settingsRepository.get());
  const [cart, setCart] = useState(() => cartStorage.load());

  const [builderOpen, setBuilderOpen] = useState(false);
  const [builderInitialFlavorId, setBuilderInitialFlavorId] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const toastTimerRef = useRef(null);

  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [installPromptEvent, setInstallPromptEvent] = useState(null);
  const [updateRegistration, setUpdateRegistration] = useState(null);
  const [dismissedInstall, setDismissedInstall] = useState(() => {
    try {
      return sessionStorage.getItem("marchellus:pwa-dismissed") === "1";
    } catch {
      return false;
    }
  });
  const showIosHint = useMemo(
    () => !isStandaloneDisplay() && isIosSafari(),
    []
  );

  useEffect(() => {
    cartStorage.save(cart);
  }, [cart]);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let active = true;

    Promise.all([
      settingsRepository.fetchRemote(),
      productRepository.fetchRemote(),
      pizzaOptionsRepository.fetchRemote(),
    ])
      .then(([remoteSettings, remoteProducts, remotePizzaOptions]) => {
        if (!active) return;
        setSettings(remoteSettings);
        setProducts(remoteProducts);
        setPizzaOptions(remotePizzaOptions);
      })
      .catch((err) => {
        console.warn("Usando cache local (Supabase indisponível):", err);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPromptEvent(e);
    };
    const handleAppInstalled = () => {
      setInstallPromptEvent(null);
      showNotice("Aplicativo instalado com sucesso!");
    };
    const handleSwUpdate = (e) => {
      setUpdateRegistration(e.detail);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);
    window.addEventListener("marchellus-sw-update", handleSwUpdate);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
      window.removeEventListener("marchellus-sw-update", handleSwUpdate);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + (item.qty || 1), 0),
    [cart]
  );

  function showNotice(message) {
    setNotice(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setNotice(""), 2400);
  }

  function handleAddProduct(product) {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.productId === product.id && !item.isCustomPizza
      );
      if (existingIndex >= 0) {
        return prev.map((item, idx) =>
          idx === existingIndex ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [
        ...prev,
        {
          key:
            typeof crypto !== "undefined" && crypto.randomUUID
              ? crypto.randomUUID()
              : `${product.id}-${Date.now()}`,
          productId: product.id,
          isCustomPizza: false,
          name: product.name,
          detail: product.description,
          price: product.price,
          qty: 1,
        },
      ];
    });
    showNotice(`${product.name} adicionado ao pedido`);
  }

  function handleAddCustomPizza(pizzaItem) {
    setCart((prev) => [...prev, { ...pizzaItem, isCustomPizza: true }]);
    showNotice("Pizza personalizada adicionada ao pedido");
  }

  function handleChangeQty(key, delta) {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  }

  function handleRemoveCartItem(key) {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }

  function handleClearCart() {
    setCart([]);
    cartStorage.clear();
  }

  function handleOpenBuilder(initialFlavorId = null) {
    setBuilderInitialFlavorId(initialFlavorId);
    setBuilderOpen(true);
  }

  async function handleCreateOrder(orderPayload) {
    const { order, orders: nextOrders } = await orderRepository.create(orderPayload);
    setOrders(nextOrders);
    setCart([]);
    cartStorage.clear();
    return order;
  }

  const handleRefreshOrders = useCallback(async () => {
    const remoteOrders = await orderRepository.fetchRemote();
    setOrders(remoteOrders);
    return remoteOrders;
  }, []);

  async function handleInstallApp() {
    if (!installPromptEvent) return;
    installPromptEvent.prompt();
    const result = await installPromptEvent.userChoice;
    if (result?.outcome === "accepted") {
      setInstallPromptEvent(null);
    }
  }

  function handleDismissInstall() {
    setDismissedInstall(true);
    try {
      sessionStorage.setItem("marchellus:pwa-dismissed", "1");
    } catch {
      // Ignora caso sessionStorage esteja indisponível
    }
  }

  function handleApplyUpdate() {
    if (updateRegistration?.waiting && "serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener(
        "controllerchange",
        () => window.location.reload(),
        { once: true }
      );
      updateRegistration.waiting.postMessage({ type: "SKIP_WAITING" });
    } else {
      window.location.reload();
    }
  }

  return (
    <div className="app">
      <Header
        settings={settings}
        cartCount={cartCount}
        canInstall={Boolean(installPromptEvent)}
        onInstallApp={handleInstallApp}
        onOpenCart={() => setCartOpen(true)}
        onOpenBuilder={() => handleOpenBuilder(null)}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <main>
        <HeroSection
          settings={settings}
          heroImageSrc="/images/hero-marchellus.jpg"
          onOpenBuilder={() => handleOpenBuilder(null)}
        />

        <StorySection
          settings={settings}
          storyImageSrc="/images/story-marchellus.jpg"
        />

        <MenuSection
          products={products}
          onAddProduct={handleAddProduct}
          onOpenBuilder={() => handleOpenBuilder(null)}
          onCustomizeProduct={(product) => handleOpenBuilder(product.id)}
        />

        <ContactFooter
          settings={settings}
          onOpenAdmin={() => setAdminOpen(true)}
        />
      </main>

      {notice && (
        <div className="toast" role="status" aria-live="polite">
          {notice}
        </div>
      )}

      <PwaStatusBar
        isOnline={isOnline}
        canInstall={Boolean(installPromptEvent)}
        showIosHint={showIosHint}
        updateRegistration={updateRegistration}
        dismissedInstall={dismissedInstall}
        onInstall={handleInstallApp}
        onDismissInstall={handleDismissInstall}
        onApplyUpdate={handleApplyUpdate}
      />

      <PizzaBuilderModal
        isOpen={builderOpen}
        products={products}
        pizzaOptions={pizzaOptions}
        initialFlavorId={builderInitialFlavorId}
        halfAndHalfRule={settings.halfAndHalfRule}
        onClose={() => setBuilderOpen(false)}
        onAddPizza={handleAddCustomPizza}
      />

      <CartDrawer
        isOpen={cartOpen}
        cart={cart}
        settings={settings}
        onClose={() => setCartOpen(false)}
        onChangeQty={handleChangeQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onProceedToCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        isOpen={checkoutOpen}
        cart={cart}
        settings={settings}
        onClose={() => setCheckoutOpen(false)}
        onCreateOrder={handleCreateOrder}
      />

      <AdminModal
        isOpen={adminOpen}
        products={products}
        orders={orders}
        settings={settings}
        onClose={() => setAdminOpen(false)}
        onRefreshOrders={handleRefreshOrders}
        onCreateProduct={async (payload) =>
          setProducts(await productRepository.create(payload))
        }
        onUpdateProduct={async (id, patch) =>
          setProducts(await productRepository.update(id, patch))
        }
        onDeleteProduct={async (id) =>
          setProducts(await productRepository.remove(id))
        }
        onResetProducts={async () =>
          setProducts(await productRepository.resetToDefault())
        }
        onUpdateOrderStatus={async (id, status) =>
          setOrders(await orderRepository.updateStatus(id, status))
        }
        onClearOrders={async () => setOrders(await orderRepository.clearAll())}
        onSaveSettings={async (next) =>
          setSettings(await settingsRepository.save(next))
        }
      />
    </div>
  );
}
