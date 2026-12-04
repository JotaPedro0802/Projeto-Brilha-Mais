import React from "react";
import {
  Clock3,
  MapPin,
  MessageCircle,
  Phone,
  Instagram,
  Flame,
  Lock,
  ArrowUpRight,
} from "lucide-react";
import { sanitizeWhatsappNumber } from "../utils/formatters.js";

/**
 * Seção de citação institucional, contato e rodapé com acesso administrativo.
 */
export default function ContactFooter({ settings, onOpenAdmin }) {
  const whatsappHref = `https://wa.me/${sanitizeWhatsappNumber(settings.whatsappNumber)}`;

  return (
    <>
      <section className="quote">
        <span>“</span>
        <p>
          Os melhores encontros têm um ritual em comum:
          <br />
          <em>uma mesa posta e uma pizza Marchellu&apos;s saindo do forno.</em>
        </p>
        <small>
          {settings.storeName.toUpperCase()} · TRADIÇÃO E SOFISTICAÇÃO
        </small>
      </section>

      <section className="contact section" id="contato">
        <div className="contact-copy">
          <div className="eyebrow">
            <span /> ATENDIMENTO E LOCALIZAÇÃO
          </div>
          <h2>
            Sua próxima noite
            <br />
            <em>especial</em> começa aqui.
          </h2>
          <p className="contact-sub">
            Faça seu pedido pelo cardápio digital ou fale diretamente com nossa
            equipe pelo WhatsApp para reservas no salão e eventos.
          </p>
        </div>

        <div className="contact-card">
          <div className="contact-details">
            <p>
              <Clock3 size={18} />
              <span>
                <strong>Horário de funcionamento</strong>
                {settings.hours}
              </span>
            </p>
            <p>
              <MapPin size={18} />
              <span>
                <strong>Nosso endereço</strong>
                {settings.address}
              </span>
            </p>
            <p>
              <MessageCircle size={18} />
              <span>
                <strong>WhatsApp oficial</strong>
                {settings.whatsappDisplay}
              </span>
            </p>
            <p>
              <Phone size={18} />
              <span>
                <strong>Telefone fixo</strong>
                {settings.landlineDisplay}
              </span>
            </p>
          </div>

          <a
            className="btn-primary full"
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
          >
            Falar pelo WhatsApp <ArrowUpRight size={17} />
          </a>
        </div>
      </section>

      <footer className="site-footer">
        <a className="brand" href="#inicio">
          <span className="brand-mark">
            <Flame size={19} />
          </span>
          <span className="brand-text">
            <span>
              PIZZARIA <b>{settings.brandTitle}</b>
            </span>
            <small>{settings.brandSubtitle}</small>
          </span>
        </a>

        <span className="footer-copy">
          © {new Date().getFullYear()} {settings.storeName}. Todos os direitos
          reservados.
        </span>

        <div className="footer-actions">
          <a
            href={settings.instagramUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram"
            title={settings.instagramHandle}
          >
            <Instagram size={18} />
          </a>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            aria-label="WhatsApp"
            title={settings.whatsappDisplay}
          >
            <MessageCircle size={18} />
          </a>
          <button
            type="button"
            className="admin-link"
            onClick={onOpenAdmin}
          >
            <Lock size={12} /> Painel administrativo
          </button>
        </div>
      </footer>
    </>
  );
}
