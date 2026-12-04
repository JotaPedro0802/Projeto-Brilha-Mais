import React from "react";
import { Download, RefreshCw, WifiOff, X, Share } from "lucide-react";

/**
 * Barra de status PWA:
 * - Aviso quando o dispositivo está offline
 * - Notificação de nova versão disponível do app
 * - Banner discreto para instalar o app (Android/Desktop e instrução iOS Safari)
 */
export default function PwaStatusBar({
  isOnline,
  canInstall,
  showIosHint,
  updateRegistration,
  dismissedInstall,
  onInstall,
  onDismissInstall,
  onApplyUpdate,
}) {
  return (
    <>
      {!isOnline && (
        <div className="pwa-offline-bar" role="status" aria-live="polite">
          <WifiOff size={15} />
          <span>
            Modo offline ativo — o cardápio salvo continua disponível; o envio
            pelo WhatsApp exige internet.
          </span>
        </div>
      )}

      {updateRegistration && (
        <div className="pwa-floating-banner" role="status" aria-live="polite">
          <div>
            <strong>Nova versão disponível</strong>
            <small>Atualize para carregar as últimas novidades da Marchellu&apos;s.</small>
          </div>
          <button
            type="button"
            className="btn-primary pwa-banner-btn"
            onClick={onApplyUpdate}
          >
            <RefreshCw size={14} /> Atualizar
          </button>
        </div>
      )}

      {!updateRegistration && !dismissedInstall && (canInstall || showIosHint) && (
        <div className="pwa-floating-banner" role="region" aria-label="Instalar aplicativo">
          <img
            src="/icons/icon-192.png"
            alt="Ícone Pizzaria Marchellu's"
            className="pwa-banner-icon"
          />
          <div className="pwa-banner-copy">
            <strong>App Pizzaria Marchellu&apos;s</strong>
            {canInstall ? (
              <small>Instale na tela inicial para pedir mais rápido.</small>
            ) : (
              <small>
                No Safari, toque em <Share size={12} className="inline-share-icon" />{" "}
                Compartilhar e depois em <b>Adicionar à Tela de Início</b>.
              </small>
            )}
          </div>

          <div className="pwa-banner-actions">
            {canInstall && (
              <button
                type="button"
                className="btn-primary pwa-banner-btn"
                onClick={onInstall}
              >
                <Download size={14} /> Instalar
              </button>
            )}
            <button
              type="button"
              className="icon-btn pwa-close-btn"
              onClick={onDismissInstall}
              aria-label="Fechar aviso de instalação"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
