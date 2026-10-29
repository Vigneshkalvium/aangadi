import type { Product, Category } from "./types";
import { additionalSamples } from "./additional-samples";
export const isDemoMode = () => process.env.SHEFITS_DEMO_MODE === "true" && !(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY && process.env.SUPABASE_SECRET_KEY);
export const sampleCategories: Category[] = [
  {
    "id": "trending-churidars",
    "slug": "trending-churidars",
    "name": "Trending Chudithars",
    "audience": "women",
    "image": "/design/c9d6463bd7c4b895.jpg",
    "active": true
  },
  {
    "id": "cotton-nighties",
    "slug": "cotton-nighties",
    "name": "Cotton Nighties",
    "audience": "women",
    "image": "/design/4dbd0c227bcc2045.jpg",
    "active": true
  },
  {
    id: "innerwear", slug: "innerwear", name: "Innerwear", audience: "women",
    image: "/design/eb688aa1a8acc958.jpg", active: true,
  },
  {
    id: "kids-wear", slug: "kids-wear", name: "Kids Wear", audience: "kids",
    image: "/design/6677382ec444bf2a.jpg", active: true,
  },
];
export const sampleProducts: Product[] = [
  {
    "id": "fashion-rose-churidar",
    "name": "Rose Floral Chudithar Set",
    "slug": "rose-churidar-set",
    "categoryId": "trending-churidars",
    "price": 1499,
    "originalPrice": 1899,
    "description": "A dusty rose floral-print kurta paired with matching chudithar bottoms and a light cream dupatta. A coordinated three-piece look for relaxed outings and everyday dressing. AI-illustrated sample style. Confirm fabric, measurements, price and availability with the store before ordering.",
    "images": [
      "/design/c9d6463bd7c4b895.jpg"
    ],
    "cardImage": "/design/c9d6463bd7c4b895.jpg",
    "variants": [
      {
        "id": "size-m",
        "size": "M",
        "color": "Dusty Rose",
        "stock": 5
      },
      {
        "id": "size-l",
        "size": "L",
        "color": "Dusty Rose",
        "stock": 5
      },
      {
        "id": "size-xl",
        "size": "XL",
        "color": "Dusty Rose",
        "stock": 5
      },
      {
        "id": "size-xxl",
        "size": "XXL",
        "color": "Dusty Rose",
        "stock": 5
      }
    ],
    "featured": true,
    "active": true,
    "badge": "Trending",
    "material": "Cotton Print",
    "categoryLabel": "Trending Chudithars"
  },
  {
    "id": "fashion-teal-churidar",
    "name": "Teal Embroidered Chudithar Set",
    "slug": "teal-churidar-set",
    "categoryId": "trending-churidars",
    "price": 1899,
    "originalPrice": 2299,
    "description": "A deep teal three-piece chudithar set with a delicately embroidered neckline, matching fitted bottoms and a light dupatta. An elegant look for festive visits and special evenings. AI-illustrated sample style. Confirm fabric, measurements, price and availability with the store before ordering.",
    "images": [
      "/design/28fee939b253d019.jpg"
    ],
    "cardImage": "/design/28fee939b253d019.jpg",
    "variants": [
      {
        "id": "size-m",
        "size": "M",
        "color": "Deep Teal",
        "stock": 5
      },
      {
        "id": "size-l",
        "size": "L",
        "color": "Deep Teal",
        "stock": 5
      },
      {
        "id": "size-xl",
        "size": "XL",
        "color": "Deep Teal",
        "stock": 5
      },
      {
        "id": "size-xxl",
        "size": "XXL",
        "color": "Deep Teal",
        "stock": 5
      }
    ],
    "featured": true,
    "active": true,
    "badge": "Festive Edit",
    "material": "Embroidered Cotton Blend",
    "categoryLabel": "Trending Chudithars"
  },
  {
    "id": "fashion-indigo-churidar",
    "name": "Indigo Botanical Chudithar Set",
    "slug": "indigo-churidar-set",
    "categoryId": "trending-churidars",
    "price": 1399,
    "originalPrice": 1799,
    "description": "An indigo botanical-print kurta with navy chudithar bottoms and a coordinating white dupatta. A fresh, easy-to-style three-piece outfit for workdays and casual occasions. AI-illustrated sample style. Confirm fabric, measurements, price and availability with the store before ordering.",
    "images": [
      "/design/d918928f3609ac98.jpg"
    ],
    "cardImage": "/design/d918928f3609ac98.jpg",
    "variants": [
      {
        "id": "size-m",
        "size": "M",
        "color": "Indigo",
        "stock": 5
      },
      {
        "id": "size-l",
        "size": "L",
        "color": "Indigo",
        "stock": 5
      },
      {
        "id": "size-xl",
        "size": "XL",
        "color": "Indigo",
        "stock": 5
      },
      {
        "id": "size-xxl",
        "size": "XXL",
        "color": "Indigo",
        "stock": 5
      }
    ],
    "featured": true,
    "active": true,
    "badge": "Everyday Edit",
    "material": "Printed Cotton",
    "categoryLabel": "Trending Chudithars"
  },
  {
    "id": "fashion-sage-nighty",
    "name": "Sage Floral Cotton Nighty",
    "slug": "sage-nighty",
    "categoryId": "cotton-nighties",
    "price": 699,
    "originalPrice": 899,
    "description": "An ankle-length sage green nighty with a delicate floral print, short sleeves and an easy round neckline. A relaxed, full-coverage silhouette for unhurried evenings at home. AI-illustrated sample style. Confirm fabric, measurements, price and availability with the store before ordering.",
    "images": [
      "/design/4dbd0c227bcc2045.jpg"
    ],
    "cardImage": "/design/4dbd0c227bcc2045.jpg",
    "variants": [
      {
        "id": "size-m",
        "size": "M",
        "color": "Sage Green",
        "stock": 5
      },
      {
        "id": "size-l",
        "size": "L",
        "color": "Sage Green",
        "stock": 5
      },
      {
        "id": "size-xl",
        "size": "XL",
        "color": "Sage Green",
        "stock": 5
      },
      {
        "id": "size-xxl",
        "size": "XXL",
        "color": "Sage Green",
        "stock": 5
      }
    ],
    "featured": true,
    "active": true,
    "badge": "Comfort Pick",
    "material": "Printed Cotton",
    "categoryLabel": "Cotton Nighties"
  },
  {
    "id": "fashion-lavender-nighty",
    "name": "Lavender Paisley Nighty",
    "slug": "lavender-nighty",
    "categoryId": "cotton-nighties",
    "price": 749,
    "originalPrice": 949,
    "description": "A lavender paisley-print nighty with short sleeves and a softly gathered yoke. This roomy, ankle-length design brings a gentle touch of colour to your homewear collection. AI-illustrated sample style. Confirm fabric, measurements, price and availability with the store before ordering.",
    "images": [
      "/design/69899137b197e815.jpg"
    ],
    "cardImage": "/design/69899137b197e815.jpg",
    "variants": [
      {
        "id": "size-m",
        "size": "M",
        "color": "Lavender",
        "stock": 5
      },
      {
        "id": "size-l",
        "size": "L",
        "color": "Lavender",
        "stock": 5
      },
      {
        "id": "size-xl",
        "size": "XL",
        "color": "Lavender",
        "stock": 5
      },
      {
        "id": "size-xxl",
        "size": "XXL",
        "color": "Lavender",
        "stock": 5
      }
    ],
    "featured": true,
    "active": true,
    "badge": "New Style",
    "material": "Cotton Paisley",
    "categoryLabel": "Cotton Nighties"
  },
  {
    "id": "fashion-peach-nighty",
    "name": "Peach Blossom Button Nighty",
    "slug": "peach-nighty",
    "categoryId": "cotton-nighties",
    "price": 799,
    "originalPrice": 999,
    "description": "A soft peach nighty with a small botanical print and a short button-front placket. An ankle-length, short-sleeved silhouette for everyday lounging and comfortable nights. AI-illustrated sample style. Confirm fabric, measurements, price and availability with the store before ordering.",
    "images": [
      "/design/37fbe5c8034be2eb.jpg"
    ],
    "cardImage": "/design/37fbe5c8034be2eb.jpg",
    "variants": [
      {
        "id": "size-m",
        "size": "M",
        "color": "Peach",
        "stock": 5
      },
      {
        "id": "size-l",
        "size": "L",
        "color": "Peach",
        "stock": 5
      },
      {
        "id": "size-xl",
        "size": "XL",
        "color": "Peach",
        "stock": 5
      },
      {
        "id": "size-xxl",
        "size": "XXL",
        "color": "Peach",
        "stock": 5
      }
    ],
    "featured": true,
    "active": true,
    "badge": "Homewear Edit",
    "material": "Floral Cotton",
    "categoryLabel": "Cotton Nighties"
  },
  ...additionalSamples,
];
