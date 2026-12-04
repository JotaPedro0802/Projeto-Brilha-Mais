import React from "react";
import { ArrowUpRight, Sparkles, Clock3, ShieldCheck } from "lucide-react";

const HERO_FALLBACK =
  "https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=2000&q=90";

/**
 * Seção inicial com fotografia profissional, proposta de valor e chamadas para ação.
 */
export default function HeroSection({ settings, heroImageSrc, onOpenBuilder }) {
  return (
    <section className="hero" id="inicio">
      <img
        className="hero-bg-img"
        src={heroImageSrc}
        alt="Pizza artesanal da Pizzaria Marchellu's assada no forno a lenha"
        onError={(e) => {
          if (e.currentTarget.src !== HERO_FALLBACK) {
            e.currentTarget.src = HERO_FALLBACK;
          }
        }}
      />
      <div className="hero-shade" />

      <div className="hero-content">
        <div className="eyebrow">
          <span /> TRADIÇÃO ITALIANA · ALMA CONTEMPORÂNEA
        </div>

        <h1>
          A arte da pizza
          <br />
          <em>elevada ao ouro.</em>
        </h1>

        <p>
          Ingredientes nobres selecionados e forno a lenha para entregar uma experiência inesquecível —
          no salão, na retirada ou no seu endereço.
        </p>

        <div className="hero-actions">
          <a className="btn-primary" href="#cardapio">
            Explorar cardápio <ArrowUpRight size={17} />
          </a>
          <button type="button" className="btn-outline-gold" onClick={onOpenBuilder}>
            <Sparkles size={15} /> Montar minha pizza
          </button>
          <a className="btn-ghost" href="#historia">
            Nossa história
          </a>
        </div>

        <div className="hero-highlights">
          <div>
            <Clock3 size={15} />
            <span>Delivery em {settings.estimatedDeliveryTime}</span>
          </div>
          <div>
            <ShieldCheck size={15} />
            <span>Delivery, Retirada e Salão</span>
          </div>
        </div>
      </div>

      <div className="hero-bottom">
        <span>DESDE {settings.foundedYear} · {settings.storeName.toUpperCase()}</span>
        <span>ROLE PARA DESCOBRIR ↓</span>
      </div>
    </section>
  );
}
