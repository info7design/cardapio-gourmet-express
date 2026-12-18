import type { Store } from "./types";

/**
 * Data access for stores. For now it serves a demo store from memory;
 * this is the single place to swap for a database (Supabase) query.
 */
const DEMO_STORES: Store[] = [
  {
    slug: "fome-de-que",
    name: "Fome de Quê?",
    tagline: "Peça os melhores sabores da cidade agora mesmo.",
    whatsapp: "5511972746345",
    primaryColor: "#f59e0b",
    primaryColorDark: "#d97706",
    deliveryTime: "40-50 min",
    deliveryFee: "R$ 5,00",
    hours: [
      { day: "Segunda", open: "18:00", close: "23:00", closed: false },
      { day: "Terça", open: "18:00", close: "23:00", closed: false },
      { day: "Quarta", open: "18:00", close: "23:00", closed: false },
      { day: "Quinta", open: "18:00", close: "23:00", closed: false },
      { day: "Sexta", open: "18:00", close: "00:00", closed: false },
      { day: "Sábado", open: "12:00", close: "00:00", closed: false },
      { day: "Domingo", open: "12:00", close: "23:00", closed: false },
    ],
    categories: [
      { id: "burgers", name: "Burgers Artesanais", icon: "🍔", visible: true },
      { id: "sides", name: "Acompanhamentos", icon: "🍟", visible: true },
      { id: "drinks", name: "Bebidas", icon: "🥤", visible: true },
      { id: "desserts", name: "Sobremesas", icon: "🍰", visible: true },
    ],
    products: [
      {
        id: 1,
        categoryId: "burgers",
        name: "Double Bacon Cheese",
        description: "Dois blends de 160g, muito bacon crocante e cheddar cremoso.",
        price: 42.0,
        image:
          "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&q=80&w=400",
      },
      {
        id: 2,
        categoryId: "burgers",
        name: "Classic Onion",
        description: "Blend bovino, cebola caramelizada, queijo prato e maionese da casa.",
        price: 34.9,
        image:
          "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=400",
      },
      {
        id: 3,
        categoryId: "sides",
        name: "Batata Rústica",
        description: "Porção individual de batatas fritas com alecrim e páprica.",
        price: 18.0,
        image:
          "https://images.unsplash.com/photo-1630384066252-19e1ed95536a?auto=format&fit=crop&q=80&w=400",
      },
      {
        id: 4,
        categoryId: "drinks",
        name: "Soda Italiana Maçã Verde",
        description: "Refrescante soda artesanal de maçã verde com gelo.",
        price: 14.0,
        image:
          "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&q=80&w=400",
      },
      {
        id: 5,
        categoryId: "desserts",
        name: "Brownie com Sorvete",
        description: "Brownie de chocolate belga morno com sorvete de baunilha.",
        price: 22.0,
        image:
          "https://images.unsplash.com/photo-1624353339560-b42ed99945b3?auto=format&fit=crop&q=80&w=400",
      },
    ],
  },
];

export async function getStoreBySlug(slug: string): Promise<Store | null> {
  return DEMO_STORES.find((s) => s.slug === slug) ?? null;
}

export async function listStoreSlugs(): Promise<string[]> {
  return DEMO_STORES.map((s) => s.slug);
}
