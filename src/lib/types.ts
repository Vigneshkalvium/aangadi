export type Variant = {
  id: string;
  size: string;
  color: string;
  colorHex?: string;
  stock: number;
};
export type Product = {
  cardImage?: string;
  badge?: string;
  material?: string;
  categoryLabel?: string;
  id: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  price: number;
  originalPrice?: number;
  images: string[];
  variants: Variant[];
  featured: boolean;
  active: boolean;
  createdAt?: number;
  updatedAt?: number;
};
export type Category = {
  audience?: "women" | "kids" | "all";
  id: string;
  name: string;
  slug: string;
  image?: string;
  active: boolean;
};
export type Settings = {
  tagline?: string;
  proprietor?: string;
  secondaryPhone?: string;
  storeName: string;
  whatsapp: string;
  email: string;
  phone: string;
  address: string;
  announcement: string;
  instagram: string;
};
export type CartItem = {
  productId: string;
  variantId: string;
  name: string;
  image: string;
  size: string;
  color: string;
  price: number;
  quantity: number;
};
export const money = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(n);
