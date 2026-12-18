import type { Category, StoreType } from "./types";

/**
 * Presets per business type. On signup the owner picks one of these and the
 * store starts with its categories, label and accent color.
 * `lockedCategories`: restaurants only choose among the fixed categories
 * (pratos, bebidas, sobremesas); the other types can create their own.
 */
export type StoreTypePreset = {
  type: StoreType;
  label: string;
  emoji: string;
  description: string;
  primaryColor: string;
  primaryColorDark: string;
  lockedCategories: boolean;
  categories: Category[];
};

export const STORE_TYPES: Record<StoreType, StoreTypePreset> = {
  restaurante: {
    type: "restaurante",
    label: "Restaurante",
    emoji: "🍽️",
    description: "Pratos, bebidas e sobremesas.",
    primaryColor: "#16a34a",
    primaryColorDark: "#15803d",
    lockedCategories: true,
    categories: [
      { id: "pratos", name: "Pratos", icon: "🍛", visible: true },
      { id: "bebidas", name: "Bebidas", icon: "🥤", visible: true },
      { id: "sobremesas", name: "Sobremesas", icon: "🍮", visible: true },
    ],
  },
  hamburgueria: {
    type: "hamburgueria",
    label: "Hamburgueria",
    emoji: "🍔",
    description: "Burgers, acompanhamentos, bebidas e sobremesas.",
    primaryColor: "#f59e0b",
    primaryColorDark: "#d97706",
    lockedCategories: false,
    categories: [
      { id: "burgers", name: "Burgers Artesanais", icon: "🍔", visible: true },
      { id: "sides", name: "Acompanhamentos", icon: "🍟", visible: true },
      { id: "drinks", name: "Bebidas", icon: "🥤", visible: true },
      { id: "desserts", name: "Sobremesas", icon: "🍰", visible: true },
    ],
  },
  lanchonete: {
    type: "lanchonete",
    label: "Lanchonete",
    emoji: "🥪",
    description: "Lanches, porções, bebidas e sobremesas.",
    primaryColor: "#ef4444",
    primaryColorDark: "#dc2626",
    lockedCategories: false,
    categories: [
      { id: "lanches", name: "Lanches", icon: "🥪", visible: true },
      { id: "porcoes", name: "Porções", icon: "🍟", visible: true },
      { id: "drinks", name: "Bebidas", icon: "🥤", visible: true },
      { id: "desserts", name: "Sobremesas", icon: "🍰", visible: true },
    ],
  },
};
