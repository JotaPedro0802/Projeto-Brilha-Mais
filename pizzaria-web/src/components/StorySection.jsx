import React from "react";
import { ChefHat, Flame, Bike, UtensilsCrossed, ArrowUpRight } from "lucide-react";

const STORY_FALLBACK =
  "https://images.unsplash.com/photo-1590947132387-155cc02f3212?auto=format&fit=crop&w=1200&q=85";

/**
 * Seção institucional "Nossa história" + diferenciais da casa.
 */
export default function StorySection({ settings, storyImageSrc }) {
  return (
    <>
      <section className="intro section" id="historia">
        <div className="intro-image">
          <img
            src={storyImageSrc}
            alt="Pizzaiolo preparando massa artesanal na Pizzaria Marchellu's"
            onError={(e) => {
              if (e.currentTarget.src !== STORY_FALLBACK) {
                e.currentTarget.src = STORY_FALLBACK;
              }
            }}
          />
          <div className="image-stamp">
            DESDE
            <br />
            <b>{settings.foundedYear}</b>
          </div>
        </div>

        <div className="intro-copy">
          <div className="eyebrow">
            <span /> NOSSA HISTÓRIA
          </div>
          <h2>
            Mais que uma pizza.
            <br />
            <em>A assinatura Marchellu&apos;s.</em>
          </h2>
          <p>
            A Pizzaria Marchellu&apos;s nasceu do desejo de unir a autenticidade
            das cantinas tradicionais italianas à sofisticação da gastronomia
            contemporânea. Desde {settings.foundedYear}, preparamos cada pizza
            em forno a lenha com ingredientes selecionados para entregar massa
            leve, bordas crocantes e sabor inconfundível.
          </p>
          <p>
            Do molho preparado diariamente com tomates selecionados aos queijos
            nobres e embutidos artesanais, cuidamos de cada detalhe para que o
            seu jantar no salão ou em casa tenha o padrão impecável da nossa
            cozinha.
          </p>

          <div className="story-metrics">
            <div>
              <strong>Forno a lenha</strong>
              <span>Sabor tradicional</span>
            </div>
            <div>
              <strong>Ambiente familiar</strong>
              <span>Aconchego no salão</span>
            </div>
            <div>
              <strong>100%</strong>
              <span>Ingredientes frescos</span>
            </div>
          </div>

          <a className="text-link" href="#cardapio">
            Conhecer sabores do cardápio <ArrowUpRight size={15} />
          </a>
        </div>
      </section>

      <section className="features" aria-label="Diferenciais da pizzaria">
        <div>
          <ChefHat size={24} />
          <b>Massa artesanal</b>
          <span>Leveza, crocância e sabor tradicional</span>
        </div>
        <div>
          <Flame size={24} />
          <b>Assada na hora</b>
          <span>Forno a lenha em cada pedido</span>
        </div>
        <div>
          <UtensilsCrossed size={24} />
          <b>Salão acolhedor</b>
          <span>Ambiente sofisticado para jantares especiais</span>
        </div>
        <div>
          <Bike size={24} />
          <b>Delivery e retirada ágil</b>
          <span>Embalagem térmica para chegar perfeita</span>
        </div>
      </section>
    </>
  );
}
