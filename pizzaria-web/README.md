# Pizzaria Marchellu's — Sistema Web de Cardápio & Pedidos

Aplicação web responsiva em React + Vite com identidade visual **preto e dourado** para a **Pizzaria Marchellu's**.

## Funcionalidades implementadas
- **Página inicial sofisticada**: Hero com fotografia profissional, paleta preto & dourado, status em tempo real e chamadas para ação.
- **Nossa história**: Apresentação institucional da pizzaria, métricas de fermentação/forno e diferenciais.
- **Cardápio digital completo**: Filtros por categoria (`Tradicionais`, `Especiais`, `Premium`, `Doces`, `Entradas`, `Bebidas`) e busca em tempo real por sabor ou ingrediente.
- **Personalização de pizzas**: Escolha de tamanho (4 fatias a 12 fatias), até 2 sabores (meio a meio), borda recheada, adicionais opcionais, observações e quantidade.
- **Carrinho de compras persistente**: Controle de quantidade, remoção individual, limpeza e aviso de frete grátis no Delivery.
- **PWA (Progressive Web App)**: Manifesto web (`manifest.webmanifest`), ícones em preto e dourado (`192x192`, `512x512`, `maskable` e `apple-touch-icon`), Service Worker com cache offline (`public/sw.js`), banner de instalação e aviso de modo offline.
- **Pedidos para Delivery, Retirada e Consumo no salão**: Formulário validado com campos específicos por modalidade e envio formatado para o WhatsApp oficial **(11) 93326-1545**.
- **Painel administrativo** (PIN padrão demonstrativo: `1234`):
  - Gestão de pedidos recebidos e atualização de status (`Novo`, `Em preparo`, `Pronto / Em entrega`, `Concluído`, `Cancelado`).
  - Cadastro, edição, pausa (disponibilidade), exclusão e restauração de produtos do cardápio.
  - Configurações da loja (status aberto/fechado, taxa de entrega, WhatsApp, regra de meio a meio, PIN) e exportação JSON para backup/migração.

## Arquitetura preparada para banco de dados
```
src/
├── config/storeConfig.js        # Constantes institucionais e regras padrão
├── data/seedData.js             # Catálogo inicial, tamanhos, bordas e adicionais
├── services/dataService.js      # Repositórios (productRepository, orderRepository, settingsRepository, cartStorage)
├── utils/formatters.js          # Formatação BRL/telefone, cálculo de preços e mensagem WhatsApp
└── components/
    ├── Header.jsx
    ├── HeroSection.jsx
    ├── StorySection.jsx
    ├── MenuSection.jsx
    ├── PizzaBuilderModal.jsx
    ├── CartDrawer.jsx
    ├── CheckoutModal.jsx
    ├── AdminModal.jsx
    └── ContactFooter.jsx
```

Para conectar ao **Supabase, Firebase ou API REST**, basta substituir a implementação dos métodos em `src/services/dataService.js` mantendo as mesmas assinaturas de dados.

## Como executar
```bash
cd pizzaria-web
npm install
npm run dev
```
