/**
 * Dados iniciais (seed) do cardápio e opções de personalização.
 * Estrutura espelhada em entidades relacionais (`products`, `pizza_sizes`, `pizza_crusts`, `pizza_extras`)
 * para integração direta com Supabase, Firebase ou API REST.
 */

export const PRODUCT_CATEGORIES = [
  "Tradicionais",
  "Especiais",
  "Premium",
  "Doces",
  "Entradas",
  "Bebidas",
];

export const PIZZA_CATEGORIES = ["Tradicionais", "Especiais", "Premium", "Doces"];

export const PIZZA_SIZES = [
  { id: "pequena", name: "Pequena", slices: "4 fatias", price: 0, note: "preço base" },
  { id: "media", name: "Média", slices: "6 fatias", price: 12, note: "+ R$ 12,00" },
  { id: "grande", name: "Grande", slices: "8 fatias", price: 22, note: "+ R$ 22,00" },
  { id: "familia", name: "Família", slices: "12 fatias", price: 32, note: "+ R$ 32,00" },
];

export const PIZZA_CRUSTS = [
  { id: "tradicional", name: "Borda tradicional", price: 0 },
  { id: "catupiry", name: "Borda de Catupiry", price: 10 },
  { id: "cheddar", name: "Borda de Cheddar", price: 10 },
  { id: "cream-cheese", name: "Borda de Cream Cheese", price: 12 },
  { id: "chocolate", name: "Borda de Chocolate", price: 12 },
];

export const PIZZA_EXTRAS = [
  { id: "mucarela-extra", name: "Muçarela extra", price: 7 },
  { id: "bacon", name: "Bacon crocante", price: 8 },
  { id: "azeitona", name: "Azeitonas pretas", price: 4 },
  { id: "cebola-caramelizada", name: "Cebola caramelizada", price: 6 },
  { id: "rucula", name: "Rúcula fresca", price: 5 },
  { id: "catupiry-cobertura", name: "Catupiry extra", price: 9 },
];

export const INITIAL_PRODUCTS = [
  {
    id: 1,
    name: "Margherita Clássica",
    category: "Tradicionais",
    description: "Molho San Marzano, muçarela fior di latte, tomate confit e manjericão fresco.",
    price: 44.9,
    image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=85",
    tag: "Clássica",
    available: true,
    customizable: true,
  },
  {
    id: 2,
    name: "Calabresa Artesanal",
    category: "Tradicionais",
    description: "Calabresa defumada fatiada, cebola roxa laminada, azeitonas pretas e muçarela.",
    price: 46.9,
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=85",
    tag: "Favorita",
    available: true,
    customizable: true,
  },
  {
    id: 3,
    name: "Portuguesa da Casa",
    category: "Tradicionais",
    description: "Presunto italiano, ovos cozidos, cebola roxa, ervilha fresca e muçarela.",
    price: 49.9,
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=85",
    tag: "Tradição",
    available: true,
    customizable: true,
  },
  {
    id: 4,
    name: "Quatro Queijos Nobres",
    category: "Especiais",
    description: "Muçarela, gorgonzola dolce, provolone defumado e parmesão 12 meses.",
    price: 54.9,
    image: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=900&q=85",
    tag: "Especial",
    available: true,
    customizable: true,
  },
  {
    id: 5,
    name: "Pepperoni Imperial",
    category: "Especiais",
    description: "Pepperoni levemente picante crocante, muçarela especial e toque de orégano.",
    price: 56.9,
    image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=900&q=85",
    tag: "Mais pedida",
    available: true,
    customizable: true,
  },
  {
    id: 6,
    name: "Frango com Catupiry",
    category: "Especiais",
    description: "Peito de frango desfiado temperado na casa e autêntico Catupiry cremoso.",
    price: 52.9,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=900&q=85",
    tag: "Cremosa",
    available: true,
    customizable: true,
  },
  {
    id: 7,
    name: "Marchellu's Trufada",
    category: "Premium",
    description: "Creme de trufas negras, cogumelos Paris salteados, fior di latte e grana padano.",
    price: 64.9,
    image: "https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?auto=format&fit=crop&w=900&q=85",
    tag: "Moda da Casa",
    available: true,
    customizable: true,
  },
  {
    id: 8,
    name: "Parma & Rúcula",
    category: "Premium",
    description: "Presunto de Parma maturado, rúcula selvagem, tomate seco e lascas de parmesão.",
    price: 66.9,
    image: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=900&q=85",
    tag: "Chef",
    available: true,
    customizable: true,
  },
  {
    id: 9,
    name: "Chocolate Belga & Morango",
    category: "Doces",
    description: "Ganache de chocolate meio amargo belga, morangos frescos e raspas douradas.",
    price: 49.9,
    image: "https://images.unsplash.com/photo-1548369937-47519962c11a?auto=format&fit=crop&w=900&q=85",
    tag: "Sobremesa",
    available: true,
    customizable: true,
  },
  {
    id: 10,
    name: "Banana Caramelizada",
    category: "Doces",
    description: "Banana prata assada no forno a lenha, doce de leite cremoso e canela.",
    price: 45.9,
    image: "https://images.unsplash.com/photo-1588315029754-2dd089d39a1a?auto=format&fit=crop&w=900&q=85",
    tag: "Doce",
    available: true,
    customizable: true,
  },
  {
    id: 11,
    name: "Corniccione Alho & Parmesão",
    category: "Entradas",
    description: "Massa artesanal crocante assada no forno a lenha com azeite, alho confit e parmesão.",
    price: 26.9,
    image: "https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&w=900&q=85",
    tag: "Entrada",
    available: true,
    customizable: false,
  },
  {
    id: 12,
    name: "Refrigerante 2L",
    category: "Bebidas",
    description: "Coca-Cola, Guaraná Antarctica ou Sprite 2L bem gelado.",
    price: 14.0,
    image: "https://images.unsplash.com/photo-1581636625402-29b2a704ef13?auto=format&fit=crop&w=900&q=85",
    tag: "Gelado",
    available: true,
    customizable: false,
  },
  {
    id: 13,
    name: "Soda Italiana Siciliana",
    category: "Bebidas",
    description: "Água gaseificada com xarope artesanal de limão siciliano e hortelã fresca.",
    price: 13.5,
    image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=85",
    tag: "Artesanal",
    available: true,
    customizable: false,
  },
];

export const FALLBACK_PRODUCT_IMAGE =
  "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=85";
