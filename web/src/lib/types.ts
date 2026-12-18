export type StoreType = "restaurante" | "hamburgueria" | "lanchonete";

export type Category = {
  id: string;
  name: string;
  icon: string;
  visible: boolean;
};

export type Product = {
  id: number;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  image: string;
};

export type DayHours = {
  day: string;
  open: string; // "HH:MM"
  close: string; // "HH:MM" (<= open means after midnight)
  closed: boolean;
};

export type Store = {
  slug: string;
  type: StoreType;
  name: string;
  tagline: string;
  whatsapp: string; // DDI + DDD + number
  primaryColor: string;
  primaryColorDark: string;
  deliveryTime?: string;
  deliveryFee?: string;
  hours: DayHours[]; // Monday first
  categories: Category[];
  products: Product[];
};

export type CartItem = Product & { quantity: number };
