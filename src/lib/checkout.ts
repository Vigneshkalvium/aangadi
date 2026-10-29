import type { CartItem, Product } from "./types";
import { cartRequestSchema } from "./validation";
export function validateCart(
  input: unknown,
  products: Map<string, Product | undefined>,
  activeCategories: Set<string>,
): CartItem[] {
  const items = cartRequestSchema.parse(input);
  return items.map((item) => {
    const product = products.get(item.productId);
    const variant = product?.variants.find((v) => v.id === item.variantId);
    if (
      !product?.active ||
      !activeCategories.has(product.categoryId) ||
      !variant ||
      variant.stock < item.quantity
    ) {
      throw new Error(
        `${product?.name || "An item"} is no longer available in the requested quantity. Update your bag.`,
      );
    }
    return {
      ...item,
      name: product.name,
      image: product.images[0] || "",
      size: variant.size,
      color: variant.color,
      price: product.price,
    };
  });
}

export function cartChanged(items: CartItem[], input: unknown): boolean {
  if (!Array.isArray(input)) return true;
  return items.some((item, index) => {
    const previous = input[index];
    return (
      item.price !== previous?.price ||
      (previous?.size !== undefined && item.size !== previous.size) ||
      (previous?.color !== undefined && item.color !== previous.color)
    );
  });
}
