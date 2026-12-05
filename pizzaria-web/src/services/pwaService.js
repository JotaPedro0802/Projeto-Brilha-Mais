/**
 * Utilitários de registro e detecção do Progressive Web App (PWA).
 */

export function registerServiceWorker(onUpdateAvailable) {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return;
  }

  // Em desenvolvimento (vite dev), remove SW antigo para não bloquear HMR/edições
  if (import.meta.env.DEV) {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      registrations.forEach((reg) => reg.unregister());
    });
    if ("caches" in window) {
      caches.keys().then((keys) => {
        keys
          .filter((key) => key.startsWith("marchellus-"))
          .forEach((key) => caches.delete(key));
      });
    }
    return;
  }

  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        registration.addEventListener("updatefound", () => {
          const installingWorker = registration.installing;
          if (!installingWorker) return;
          installingWorker.addEventListener("statechange", () => {
            if (
              installingWorker.state === "installed" &&
              navigator.serviceWorker.controller
            ) {
              if (typeof onUpdateAvailable === "function") {
                onUpdateAvailable(registration);
              }
            }
          });
        });
      })
      .catch(() => {
        // Falha silenciosa caso o ambiente bloqueie Service Workers
      });
  });
}

export function isStandaloneDisplay() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true
  );
}

export function isIosSafari() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(ua);
  const isWebkit = /WebKit/.test(ua);
  const isCriOS = /CriOS|FxiOS/.test(ua);
  return isIos && isWebkit && !isCriOS;
}
