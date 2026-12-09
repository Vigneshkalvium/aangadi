import type { Catalogue, Option, Product, ShopInfo } from "./model";
import { womensWearName } from "./shefits-content";

function choice(id: string, label: string, values: string[], supplements: number[] = []): Option {
  return { id, label, kind: "select", required: true, choices: values.map((value, index) => ({
    value, extra: supplements[index] ?? 0,
  })) };
}

const size = choice("size", "Size", ["S", "M", "L", "XL"]);
const fit = choice("fit", "Fit", ["Regular", "Relaxed"]);
const age = choice("gift-wrap", "Gift wrap", ["Without gift wrap", "Gift wrapped"], [0, 60]);
const pot = choice("pot", "Pot size", ["4 inch", "6 inch"], [0, 180]);
const cakeOptions: Option[] = [
  choice("flavour", "Flavour", ["Signature", "Dark chocolate"]),
  choice("weight", "Weight", ["500 g", "1 kg", "1.5 kg"], [0, 550, 1050]),
  choice("egg", "Egg preference", ["Regular", "Eggless"]),
  { id: "inscription", label: "Cake inscription", kind: "text", required: false },
  { id: "pickup-date", label: "Requested pickup date", kind: "date", required: true },
];
const hamperOptions: Option[] = [
  { id: "note", label: "Gift message", kind: "text", required: false },
  { id: "delivery", label: "Requested delivery date", kind: "date", required: false },
];

function product(id: string, categoryId: string, name: string, description: string, detail: string, price: number, options: Option[] = []): Product {
  return { id, categoryId, name, description, detail, price, options, stock: 12, active: true, image: `/angaadi/${id}.webp` };
}

function shop(info: Omit<ShopInfo, "hero">, categories: Catalogue["categories"], products: Product[]): Catalogue {
  return { shop: { ...info, hero: products[0].image }, categories, products };
}

export const demoCatalogues: Catalogue[] = [
  shop({
    slug: "toys", name: "Little Timber", industry: "Toys", headline: "Small toys. Big imaginations.",
    description: "Playful wooden favourites for little hands and curious minds.", accent: "#234b39", surface: "#e8eddf",
  }, [{ id: "wooden-toys", name: "Wooden toys" }, { id: "puzzles", name: "Puzzles" }], [
    product("wooden-train", "wooden-toys", "Woodland Train", "A classic pull-along train with colourful, removable wooden blocks.", "Ages 3+", 899, [age]),
    product("shape-puzzle", "puzzles", "First Shapes Puzzle", "Bright chunky pieces that are easy for little hands to pick up and place.", "Ages 3+", 549, [age]),
    product("rainbow-stacker", "wooden-toys", "Rainbow Stacker", "Six wooden arches for stacking, sorting and building little play scenes.", "Ages 3+", 749, [age]),
    product("animal-puzzle", "puzzles", "Forest Friends Puzzle", "A wooden animal puzzle with easy-to-lift pieces and familiar shapes.", "Ages 3+", 649, [age]),
  ]),
  shop({
    slug: "bakery", name: "Butter & Bloom", industry: "Bakeries", headline: "A little more cake, please.",
    description: "Small-batch cakes for birthdays, celebrations, and everything in between.", accent: "#723947", surface: "#f4e2e1",
  }, [{ id: "chocolate-cakes", name: "Chocolate cakes" }, { id: "celebration-cakes", name: "Celebration cakes" }], [
    product("truffle-cake", "chocolate-cakes", "Chocolate Truffle Cake", "Soft chocolate sponge layered with silky truffle ganache and finished with curls.", "Custom inscription available", 799, cakeOptions),
    product("strawberry-cake", "celebration-cakes", "Strawberry Cream Cake", "Vanilla sponge, strawberry compote, and soft buttercream.", "Pickup date requested at checkout", 849, cakeOptions),
    product("mocha-cake", "chocolate-cakes", "Mocha Ganache Cake", "Coffee sponge with dark chocolate ganache and a clean, lightly sweet finish.", "Custom inscription available", 899, cakeOptions),
    product("blueberry-cake", "celebration-cakes", "Lemon Blueberry Cake", "Lemon sponge layered with blueberry compote and vanilla buttercream.", "Pickup date requested at checkout", 949, cakeOptions),
  ]),
  shop({
    slug: "plants", name: "The Green Corner", industry: "Plants", headline: "Make room for something green.",
    description: "Easy-to-love plants for your windowsill, work desk, and favourite corner.", accent: "#255244", surface: "#e0ebdf",
  }, [{ id: "indoor", name: "Indoor plants" }, { id: "low-light", name: "Low light" }], [
    product("monstera", "indoor", "Monstera Deliciosa", "A broad, sculptural foliage plant in a classic terracotta planter.", "Bright indirect light", 649, [pot]),
    product("snake-plant", "low-light", "Sansevieria", "An upright, easy-care snake plant that works well in a quiet corner.", "Tolerates lower light", 449, [pot]),
    product("pothos", "indoor", "Golden Pothos", "Trailing green leaves with a soft golden pattern for a shelf or window ledge.", "Medium indirect light", 399, [pot]),
    product("zz-plant", "low-light", "ZZ Plant", "Glossy upright leaves and a simple planter for a desk or shaded shelf.", "Tolerates lower light", 599, [pot]),
  ]),
  shop({
    slug: "mens-wear", name: "Thread & Coast", industry: "Men’s wear", headline: "Well dressed, every day.",
    description: "Easy shirts in breathable fabrics, made for getting on with your day.", accent: "#254458", surface: "#e2e9ed",
  }, [{ id: "cotton", name: "Cotton shirts" }, { id: "linen", name: "Linen shirts" }], [
    product("navy-shirt", "cotton", "Harbour Cotton Shirt", "A crisp, breathable button-down with a clean everyday silhouette.", "Cotton · long sleeves", 1199, [size, fit, choice("colour", "Colour", ["Navy"])]),
    product("linen-shirt", "linen", "Weekend Linen Shirt", "Airy linen with a soft finish for long, unhurried weekends.", "Linen · long sleeves", 1499, [size, fit, choice("colour", "Colour", ["Off-white"])]),
    product("olive-shirt", "cotton", "Olive Cotton Shirt", "A soft open-collar cotton shirt with an easy shape for everyday wear.", "Cotton · long sleeves", 1299, [size, fit, choice("colour", "Colour", ["Olive"])]),
    product("blue-linen", "linen", "Sky Linen Shirt", "A short-sleeved linen shirt with a clean hem and breathable weave.", "Linen · short sleeves", 1399, [size, fit, choice("colour", "Colour", ["Sky blue"])]),
  ]),
  shop({
    slug: "womens-wear", name: womensWearName, industry: "Women’s clothing", headline: "Everyday fashion, effortlessly.",
    description: "Easy cotton kurtas and embroidered sets for days that take you everywhere.", accent: "#613658", surface: "#efe3eb",
  }, [{ id: "kurtas", name: "Kurtas" }, { id: "sets", name: "Co-ord sets" }], [
    product("plum-kurta", "kurtas", "Plum Block-Print Kurta", "A light cotton kurta with a printed pattern and an easy straight cut.", "Printed cotton", 1099, [size, choice("colour", "Colour", ["Plum"])]),
    product("rose-coord", "sets", "Rose Embroidered Set", "A coordinated kurta and trouser set with soft embroidery.", "Two-piece set", 1699, [size, choice("colour", "Colour", ["Blush pink"])]),
    product("teal-kurta", "kurtas", "Teal Garden Kurta", "A cotton kurta with a botanical print, round neckline and straight fit.", "Printed cotton", 1199, [size, choice("colour", "Colour", ["Teal"])]),
    product("sand-coord", "sets", "Sand Everyday Set", "A relaxed shirt and straight-leg trouser set in a warm neutral tone.", "Two-piece set", 1599, [size, choice("colour", "Colour", ["Sand"])]),
  ]),
  shop({
    slug: "hampers", name: "Wrapped With Care", industry: "Gifts & hampers", headline: "Good things come wrapped.",
    description: "Thoughtful boxes and baskets for thank-yous, celebrations, and little surprises.", accent: "#664633", surface: "#f1e7d8",
  }, [{ id: "baskets", name: "Gift baskets" }, { id: "boxes", name: "Gift boxes" }], [
    product("tea-hamper", "baskets", "Slow Morning Hamper", "Tea and a scented candle, arranged in a reusable wicker basket.", "Add a personal gift note", 1399, hamperOptions),
    product("festive-box", "boxes", "Festive Treat Box", "A ribbon-wrapped box of assorted sweets and nuts to send someone special.", "Add a personal gift note", 1099, hamperOptions),
    product("lavender-hamper", "baskets", "Lavender Wind-Down Hamper", "Lavender soap, a cotton towel and a candle packed in a reusable basket.", "Add a personal gift note", 1499, hamperOptions),
    product("coffee-box", "boxes", "Coffee Break Gift Box", "A ceramic cup and a selection of biscuits in a ribbon-wrapped gift box.", "Add a personal gift note", 999, hamperOptions),
  ]),
];
