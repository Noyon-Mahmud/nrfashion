export type ProductCategory =
  | "All"
  | "Hijabs"
  | "Khimars"
  | "Abaya & Koti"
  | "3-Piece & Co-ord"
  | "Essentials"
  | "Abaya"
  | "Hijab"
  | "Khimar"
  | "Gown"
  | "Inner Slip"
  | "Undercaps"
  | "Accessories"
  | (string & {});

export interface ProductColorOption {
  name: string;
  hex: string;
  price?: number;
  image?: string;
}

export interface ProductComboOffer {
  enabled: boolean;
  buyQty: number;
  freeQty: number;
  label?: string;
}

export interface CustomCategoryItem {
  id: string;
  name: string;
  subCategories: string[];
  showInMenu: boolean;
}

export interface PromoBannerItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  imageUrl: string;
  linkUrl: string;
  buttonText: string;
  active: boolean;
}

export interface StoreProduct {
  id: string;
  name: string;
  category: ProductCategory;
  subCategory?: string;
  price: number;
  compareAtPrice?: number;
  discountPercent?: number;
  costPrice?: number;
  stock: number;
  fabric: string;
  colors: ProductColorOption[];
  sizes: string[];
  sizePrices?: Record<string, number>;
  lengths?: string[];
  status: "In Stock" | "Low Stock" | "Out of Stock";
  image: string;
  images?: string[];
  description?: string;
  isHot?: boolean;
  isBestSeller?: boolean;
  comboOffer?: ProductComboOffer;
}

export interface StoreCoupon {
  code: string;
  discountPercent: number;
  minOrder: number;
  status: "Active" | "Expired";
}

export interface CartItem {
  cartId: string;
  productId: string;
  name: string;
  image: string;
  color: string;
  size: string;
  length?: string;
  quantity: number;
  price: number;
  tailoringNote?: string;
  comboOffer?: ProductComboOffer;
}

export interface MasterDepartment {
  id: string;
  name: string;
  category: ProductCategory;
  subItems: string[];
}

export const MASTER_DEPARTMENTS: MasterDepartment[] = [
  {
    id: "hijabs",
    name: "Hijabs",
    category: "Hijabs",
    subItems: [
      "Malaysian Readymade",
      "Short Hijab",
      "Salat / Namaj Hijab",
      "Instant Hijab",
      "Readymade Hijab",
      "Orna Scarf",
    ],
  },
  {
    id: "khimars",
    name: "Khimars",
    category: "Khimars",
    subItems: [
      "Slab Cotton Khimar",
      "Jorjet Khimar",
      "Cotton Khimar",
    ],
  },
  {
    id: "abayas",
    name: "Abaya & Koti",
    category: "Abaya & Koti",
    subItems: [
      "Short Abaya",
      "Koti Collection",
      "Cape / Shrug",
    ],
  },
  {
    id: "three-piece",
    name: "3-Piece & Co-ord",
    category: "3-Piece & Co-ord",
    subItems: [
      "Indian 3pcs",
      "Indian Joypuri",
      "Inspired 3pcs",
      "Three Pieces",
      "Maisha Cotton 2ps",
      "Maisha Silk 2ps",
      "2pcs",
      "Cordset",
    ],
  },
  {
    id: "essentials",
    name: "Essentials",
    category: "Essentials",
    subItems: [
      "Inner Cap / Hijab Cap",
    ],
  },
];

export const DEFAULT_STORE_PRODUCTS: StoreProduct[] = [
  // --- FEATURED TOP 12 (All Unique Editorial Photos) ---
  {
    id: "NR-221",
    name: "Indian Joypuri 3pcs",
    category: "3-Piece & Co-ord",
    subCategory: "Indian Joypuri",
    price: 3200,
    costPrice: 1550,
    stock: 40,
    fabric: "Authentic Joypuri Print Cotton",
    colors: [
      { name: "Joypuri Red & Mustard", hex: "#9b2c2c" },
      { name: "Indigo Blue", hex: "#2b4c7e" },
      { name: "Emerald Green", hex: "#234e3a" },
    ],
    sizes: ["M (38-40)", "L (42)", "XL (44)", "XXL (46)"],
    status: "In Stock",
    image: "/products/indian-joypuri-221.jpg",
  },
  {
    id: "NR-201",
    name: "Malaysian Readymade Hijab",
    category: "Hijabs",
    subCategory: "Malaysian Readymade",
    price: 650,
    costPrice: 280,
    stock: 120,
    fabric: "Malaysian Georgette",
    colors: [
      { name: "Dusty Rose", hex: "#c4a49c" },
      { name: "Champagne", hex: "#d9c3a3" },
      { name: "Mocha Brown", hex: "#5d433b" },
      { name: "Jet Black", hex: "#141414" },
    ],
    sizes: ["Standard (185x75cm)"],
    status: "In Stock",
    image: "/products/hijab-drape-201.jpg",
  },
  {
    id: "NR-214",
    name: "Modern Co-ord Set (Cordset 2-Piece)",
    category: "3-Piece & Co-ord",
    subCategory: "Cordset",
    price: 2450,
    costPrice: 1150,
    stock: 55,
    fabric: "Slub Cotton Linen",
    colors: [
      { name: "Earth Sand", hex: "#c4a88b" },
      { name: "Noir Black", hex: "#141414" },
      { name: "Sage Olive", hex: "#68735f" },
    ],
    sizes: ["S (36)", "M (38-40)", "L (42)", "XL (44)"],
    status: "In Stock",
    image: "/products/cordset-214.jpg",
  },
  {
    id: "NR-204",
    name: "Slab Cotton Khimar (Premium Flow)",
    category: "Khimars",
    subCategory: "Slab Cotton Khimar",
    price: 1250,
    costPrice: 580,
    stock: 45,
    fabric: "Pure Slab Cotton",
    colors: [
      { name: "Jet Black", hex: "#0a0a0a" },
      { name: "Dark Green", hex: "#1f2e24" },
      { name: "Mink Taupe", hex: "#8c7462" },
    ],
    sizes: ["Free Size"],
    lengths: ['52"', '54"', '56"'],
    status: "In Stock",
    image: "/products/khimar-103.jpg",
  },
  {
    id: "NR-220",
    name: "Maisha Silk 2ps",
    category: "3-Piece & Co-ord",
    subCategory: "Maisha Silk 2ps",
    price: 2350,
    costPrice: 1100,
    stock: 30,
    fabric: "Maisha Mulberry Silk",
    colors: [
      { name: "Deep Maroon", hex: "#651c23" },
      { name: "Golden Olive", hex: "#8c7e3e" },
      { name: "Royal Navy", hex: "#1a2c4e" },
    ],
    sizes: ["M", "L", "XL"],
    status: "In Stock",
    image: "/products/maisha-silk-220.jpg",
  },
  {
    id: "NR-202",
    name: "Short Hijab (College & Daily Wear)",
    category: "Hijabs",
    subCategory: "Short Hijab",
    price: 450,
    costPrice: 190,
    stock: 95,
    fabric: "Breathable Voile Cotton",
    colors: [
      { name: "Olive Green", hex: "#636d5c" },
      { name: "Soft Sand", hex: "#d5baa1" },
      { name: "Charcoal Black", hex: "#222222" },
    ],
    sizes: ["Short Fit (140x60cm)"],
    status: "In Stock",
    image: "/products/short-hijab-202.jpg",
  },
  {
    id: "NR-213",
    name: "Short Abaya (Casual Open Front)",
    category: "Abaya & Koti",
    subCategory: "Short Abaya",
    price: 2950,
    costPrice: 1400,
    stock: 35,
    fabric: "Korean Nida",
    colors: [
      { name: "Noir Black", hex: "#141414" },
      { name: "Desert Sage", hex: "#636d5c" },
      { name: "Warm Taupe", hex: "#8c6d58" },
    ],
    sizes: ["S", "M", "L", "XL"],
    lengths: ['48"', '50"', '52"'],
    status: "In Stock",
    image: "/products/abaya-101.jpg",
  },
  {
    id: "NR-207",
    name: "Orna Scarf (Designer Stole)",
    category: "Hijabs",
    subCategory: "Orna Scarf",
    price: 550,
    costPrice: 240,
    stock: 80,
    fabric: "Jacquard Silk Chiffon",
    colors: [
      { name: "Champagne Gold", hex: "#d9c3a3" },
      { name: "Mauve Plum", hex: "#855e6e" },
      { name: "Noir Black", hex: "#141414" },
    ],
    sizes: ["Generous (200x80cm)"],
    status: "In Stock",
    image: "/products/scarf-106.jpg",
  },
  {
    id: "NR-203",
    name: "Salat / Namaj Hijab (Full Coverage)",
    category: "Hijabs",
    subCategory: "Salat / Namaj Hijab",
    price: 790,
    costPrice: 340,
    stock: 65,
    fabric: "Soft Breathable Rayon Cotton",
    colors: [
      { name: "Warm Camel", hex: "#c8a986" },
      { name: "Pearl Cream", hex: "#ede7dc" },
      { name: "Midnight Black", hex: "#111111" },
    ],
    sizes: ["Maxi Coverage (Full Floor Drape)"],
    status: "In Stock",
    image: "/products/salat-hijab-203.jpg",
  },
  {
    id: "NR-206",
    name: "Cotton Khimar (Daily Soft Combed)",
    category: "Khimars",
    subCategory: "Cotton Khimar",
    price: 1100,
    costPrice: 490,
    stock: 60,
    fabric: "Combed Egyptian Cotton",
    colors: [
      { name: "Warm Beige", hex: "#d1bfa7" },
      { name: "Jet Black", hex: "#121212" },
      { name: "Coffee Mocha", hex: "#5d433b" },
    ],
    sizes: ["Free Size"],
    lengths: ['52"', '54"'],
    status: "In Stock",
    image: "/products/cotton-khimar-206.jpg",
  },
  {
    id: "NR-212",
    name: "Koti Collection (Artisan Embroidered Vest)",
    category: "Abaya & Koti",
    subCategory: "Koti Collection",
    price: 1850,
    costPrice: 850,
    stock: 25,
    fabric: "Zari Silk Jacquard",
    colors: [
      { name: "Royal Gold Trim", hex: "#b59461" },
      { name: "Black Velvet Zari", hex: "#181818" },
      { name: "Deep Maroon", hex: "#6b242a" },
    ],
    sizes: ["M", "L", "XL"],
    status: "In Stock",
    image: "/products/kaftan-105.jpg",
  },
  {
    id: "NR-217",
    name: "Indian 3pcs (Embroidered Collection)",
    category: "3-Piece & Co-ord",
    subCategory: "Indian 3pcs",
    price: 3450,
    costPrice: 1700,
    stock: 35,
    fabric: "Pure Chanderi Silk",
    colors: [
      { name: "Champagne Cream", hex: "#ede2d1" },
      { name: "Pastel Mint", hex: "#a8c5b5" },
      { name: "Blush Peach", hex: "#e4b4a3" },
    ],
    sizes: ["M (38-40)", "L (42)", "XL (44)"],
    status: "In Stock",
    image: "/products/eid-108.jpg",
  },

  // --- REMAINING CATALOG ITEMS (Pending Next Quota Window for Custom Shoots) ---
  {
    id: "NR-208",
    name: "Instant Hijab (Ready Slip-On)",
    category: "Hijabs",
    subCategory: "Instant Hijab",
    price: 590,
    costPrice: 250,
    stock: 110,
    fabric: "Stretch Lycra Jersey",
    colors: [
      { name: "Jet Black", hex: "#121212" },
      { name: "Desert Sage", hex: "#636d5c" },
      { name: "Warm Taupe", hex: "#8c7462" },
    ],
    sizes: ["Free Size (Instant Fit)"],
    status: "In Stock",
    image: "/products/hijab-102.jpg",
  },
  {
    id: "NR-209",
    name: "Readymade Hijab (Pre-Stitched Wrap)",
    category: "Hijabs",
    subCategory: "Readymade Hijab",
    price: 620,
    costPrice: 260,
    stock: 85,
    fabric: "Korean Bubble Chiffon",
    colors: [
      { name: "Mink Rose", hex: "#c4a49c" },
      { name: "Noir Black", hex: "#141414" },
      { name: "Warm Cocoa", hex: "#6f5248" },
    ],
    sizes: ["Standard Fit"],
    status: "In Stock",
    image: "/products/short-hijab-202.jpg",
  },
  {
    id: "NR-205",
    name: "Jorjet Khimar (Double Layer Georgette)",
    category: "Khimars",
    subCategory: "Jorjet Khimar",
    price: 1450,
    costPrice: 680,
    stock: 50,
    fabric: "Double Layer Georgette Chiffon",
    colors: [
      { name: "Noir Black", hex: "#141414" },
      { name: "Champagne Taupe", hex: "#b89f85" },
      { name: "Navy Blue", hex: "#1e2a38" },
    ],
    sizes: ["Free Size"],
    lengths: ['54"', '56"'],
    status: "In Stock",
    image: "/products/jorjet-khimar-205.jpg",
  },
  {
    id: "NR-211",
    name: "Cape / Shrug (Modest Layering)",
    category: "Abaya & Koti",
    subCategory: "Cape / Shrug",
    price: 1650,
    costPrice: 750,
    stock: 40,
    fabric: "Crepe Georgette",
    colors: [
      { name: "Noir Black", hex: "#141414" },
      { name: "Champagne Gold", hex: "#c9ab78" },
      { name: "Warm Olive", hex: "#5a6351" },
    ],
    sizes: ["Free Size"],
    status: "In Stock",
    image: "/products/kaftan-105.jpg",
  },
  {
    id: "NR-218",
    name: "Inspired 3pcs (Designer Replica)",
    category: "3-Piece & Co-ord",
    subCategory: "Inspired 3pcs",
    price: 2650,
    costPrice: 1250,
    stock: 45,
    fabric: "Swiss Lawn Cotton",
    colors: [
      { name: "Midnight Black", hex: "#111111" },
      { name: "Teal Green", hex: "#1d4e56" },
      { name: "Soft Lavender", hex: "#8e7b9b" },
    ],
    sizes: ["M", "L", "XL"],
    status: "In Stock",
    image: "/products/indian-joypuri-221.jpg",
  },
  {
    id: "NR-219",
    name: "Maisha Cotton 2ps",
    category: "3-Piece & Co-ord",
    subCategory: "Maisha Cotton 2ps",
    price: 1750,
    costPrice: 850,
    stock: 60,
    fabric: "Organic Maisha Cotton",
    colors: [
      { name: "Floral Yellow", hex: "#d69e2e" },
      { name: "Baby Pink", hex: "#e5a7b6" },
      { name: "Sky Blue", hex: "#63b3ed" },
    ],
    sizes: ["Free Size (38-44)"],
    status: "In Stock",
    image: "/products/maisha-cotton-219.jpg",
  },
  {
    id: "NR-215",
    name: "2pcs Designer Kurti & Palazzo Set",
    category: "3-Piece & Co-ord",
    subCategory: "2pcs",
    price: 2150,
    costPrice: 950,
    stock: 40,
    fabric: "Pure Khadi Cotton",
    colors: [
      { name: "Off White", hex: "#f0ece1" },
      { name: "Brick Orange", hex: "#b4533c" },
    ],
    sizes: ["M", "L", "XL"],
    status: "In Stock",
    image: "/products/maisha-silk-220.jpg",
  },
  {
    id: "NR-216",
    name: "Three Pieces Boutique Ensemble",
    category: "3-Piece & Co-ord",
    subCategory: "Three Pieces",
    price: 2950,
    costPrice: 1350,
    stock: 50,
    fabric: "Boutique Cotton Silk with Voile Orna",
    colors: [
      { name: "Rose Gold Shimmer", hex: "#b88a78" },
      { name: "Mustard Gold", hex: "#b7791f" },
      { name: "Charcoal Ash", hex: "#3f3f46" },
    ],
    sizes: ["M", "L", "XL"],
    status: "In Stock",
    image: "/products/eid-108.jpg",
  },
  {
    id: "NR-210",
    name: "Inner Cap / Hijab Cap (Tie-Back & Tube)",
    category: "Essentials",
    subCategory: "Inner Cap / Hijab Cap",
    price: 280,
    costPrice: 90,
    stock: 180,
    fabric: "Cooling Bamboo Cotton Lycra",
    colors: [
      { name: "Warm Nude", hex: "#d5baa1" },
      { name: "Soft Sand", hex: "#e4d4c1" },
      { name: "Jet Black", hex: "#141414" },
      { name: "Snow White", hex: "#f7f7f7" },
    ],
    sizes: ["Free Size (Tie-Back)", "Tube Fit"],
    status: "In Stock",
    image: "/products/inner-cap-studio-210.jpg",
  },
];

export const LENGTH_FIT_GUIDE = [
  { length: '50"', height: "Under 5'0\"", label: "Petite Grace", note: "Ideal for heights 4'9\" – 5'0\" with flat sandals." },
  { length: '52"', height: "5'0\" – 5'2\"", label: "Classic Petite", note: "Perfect ankle-grazing drape for 5'1\" – 5'2\"." },
  { length: '54"', height: "5'2\" – 5'4\"", label: "Signature BD Fit", note: "Most popular length in Bangladesh for everyday & occasion wear." },
  { length: '56"', height: "5'4\" – 5'6\"", label: "Tall Editorial", note: "Flowing floor length for 5'5\" – 5'6\" or wearing heels." },
  { length: '58"', height: "5'7\"+", label: "Extra Tall", note: "Generous full-coverage drape for 5'7\" and above." },
];

export interface FabricSpec {
  id: string;
  name: string;
  origin: string;
  tagline: string;
  description: string;
  opacity: number;
  breathability: number;
  drape: number;
  bestFor: string;
  care: string;
}

export const FABRIC_GUIDE_DATA: FabricSpec[] = [
  {
    id: "nida",
    name: "Korean Nida",
    origin: "Seoul Mill Grade",
    tagline: "Fluid, Cool & Effortlessly Regal",
    description:
      "Woven from ultra-fine polyester crepe filaments, our authentic Korean Nida glides over the silhouette without clinging—keeping you cool even in Dhaka's humid afternoons.",
    opacity: 98,
    breathability: 92,
    drape: 98,
    bestFor: "Signature Open Abayas & Eid Occasions",
    care: "Gentle cold hand wash, steam iron on low",
  },
  {
    id: "chiffon",
    name: "Georgette Chiffon",
    origin: "Fine Textured Weave",
    tagline: "Featherlight with Non-Slip Grip",
    description:
      "Subtle micro-crepe texture gives our chiffon hijabs graceful movement while staying securely in place with minimal pinning.",
    opacity: 75,
    breathability: 96,
    drape: 95,
    bestFor: "Everyday & Formal Layered Hijabs",
    care: "Hand wash separately, hang dry in shade",
  },
  {
    id: "woolpeach",
    name: "Wool Peach",
    origin: "Matte Luxury Finish",
    tagline: "100% Opaque, Zero Shine, Crisp Structure",
    description:
      "A velvety matte modest textile engineered for full-coverage French Khimars and Niqabs—lightweight enough for all-day wear yet completely non-see-through.",
    opacity: 100,
    breathability: 88,
    drape: 90,
    bestFor: "French Khimars, Niqabs & Prayer Wear",
    care: "Machine wash delicate, minimal ironing needed",
  },
  {
    id: "bamboo",
    name: "Bamboo Cotton",
    origin: "Organic Breathable Blend",
    tagline: "Silky Second-Skin Comfort",
    description:
      "Naturally thermoregulating and ultra-soft against the skin, designed specifically as breathable inner slip dresses underneath open abayas.",
    opacity: 96,
    breathability: 99,
    drape: 88,
    bestFor: "Inner Slip Dresses & Summer Daily Wear",
    care: "Cold wash, lay flat or hang dry",
  },
];

export interface ProductReview {
  id: string;
  productId: string;
  reviewerName: string;
  location: string;
  rating: number;
  comment: string;
  isApproved: boolean;
  createdAt?: string;
}

export const CUSTOMER_REVIEWS = [
  {
    name: "Sadia Sultana",
    city: "Dhanmondi, Dhaka",
    item: "Indian Joypuri 3pcs",
    quote:
      "The Joypuri print fabric is 100% pure cotton, super breathable and comfortable. Perfect stitching and prompt delivery.",
  },
  {
    name: "Nusrat Jahan",
    city: "East Nasirabad, Chittagong",
    item: "Malaysian Readymade Hijab",
    quote:
      "The Malaysian Georgette drape is effortless to style without slipping. Love the dusty rose shade!",
  },
  {
    name: "Ayesha Siddiqa",
    city: "Uttara, Dhaka",
    item: "Slab Cotton Khimar",
    quote:
      "Full coverage modest khimar with pure slab cotton. Very light on head and completely non-see-through.",
  },
];

export const STORE_CATEGORIES: Exclude<ProductCategory, "All">[] = [
  "Hijabs",
  "Khimars",
  "Abaya & Koti",
  "3-Piece & Co-ord",
  "Essentials",
];

export const DEFAULT_COUPONS: StoreCoupon[] = [
  { code: "EID2026", discountPercent: 15, minOrder: 3000, status: "Active" },
  { code: "NR10", discountPercent: 10, minOrder: 1500, status: "Active" },
];

export const DEFAULT_CUSTOM_CATEGORIES: CustomCategoryItem[] = MASTER_DEPARTMENTS.map(
  (d) => ({
    id: d.id,
    name: d.name,
    subCategories: [...d.subItems],
    showInMenu: true,
  })
);

/** Calculates total combo (Buy X Get Y Free) discount across cart items grouped by productId. */
export function calculateCartComboDiscount(cart: CartItem[]): {
  totalDiscount: number;
  appliedLabels: string[];
} {
  const groups = new Map<string, CartItem[]>();
  for (const item of cart) {
    if (!item.comboOffer?.enabled || item.comboOffer.buyQty < 1 || item.comboOffer.freeQty < 1) {
      continue;
    }
    const list = groups.get(item.productId) || [];
    list.push(item);
    groups.set(item.productId, list);
  }

  let totalDiscount = 0;
  const appliedLabels: string[] = [];

  for (const [, items] of groups) {
    const combo = items[0].comboOffer!;
    const cycle = combo.buyQty + combo.freeQty;
    const totalQty = items.reduce((s, i) => s + i.quantity, 0);
    const freeUnits = Math.floor(totalQty / cycle) * combo.freeQty;
    if (freeUnits > 0) {
      const unitPrice = Math.min(...items.map((i) => i.price));
      totalDiscount += freeUnits * unitPrice;
      appliedLabels.push(
        `${items[0].name}: ${freeUnits} Free (${combo.label || `Buy ${combo.buyQty} Get ${combo.freeQty} Free`})`
      );
    }
  }

  return { totalDiscount, appliedLabels };
}

/** Formats a Bangladeshi mobile number into a valid wa.me URL (avoids 880017... double-zero). */
export function formatBdWhatsAppUrl(phone: string, message?: string): string {
  const digits = phone.replace(/\D/g, "");
  const normalized = digits.startsWith("880")
    ? digits
    : digits.startsWith("0")
    ? `88${digits}`
    : `880${digits}`;
  const base = `https://wa.me/${normalized}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** Generates a clean, unique, SEO-friendly URL slug ending with the product SKU/ID. */
export function getProductSlug(product: Pick<StoreProduct, "id" | "name">): string {
  const cleanName = (product.name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  const cleanId = (product.id || "").toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  return cleanName ? `${cleanName}-${cleanId}` : cleanId;
}

/** Finds a product by full SEO slug or direct SKU/ID. */
export function findProductBySlug(products: StoreProduct[], slug: string): StoreProduct | undefined {
  const normalized = decodeURIComponent(slug || "").trim().toLowerCase();
  if (!normalized) return undefined;
  return (
    products.find((p) => getProductSlug(p) === normalized) ||
    products.find((p) => p.id.toLowerCase() === normalized) ||
    products.find((p) => normalized.endsWith(`-${p.id.toLowerCase()}`))
  );
}

/** Computes effective selling price, regular (crossed-out) price, discount %, and savings. */
export function resolveProductPricing(
  product: StoreProduct,
  selectedColorName?: string,
  selectedSize?: string
): {
  finalPrice: number;
  regularPrice: number | null;
  discountPercent: number;
  savings: number;
} {
  const sizeOverride =
    selectedSize && product.sizePrices && Number(product.sizePrices[selectedSize]) > 0
      ? Number(product.sizePrices[selectedSize])
      : null;
  const colorObj = selectedColorName
    ? product.colors.find((c) => c.name === selectedColorName)
    : undefined;
  const colorOverride =
    colorObj?.price !== undefined && Number(colorObj.price) > 0 ? Number(colorObj.price) : null;

  const basePrice = sizeOverride ?? colorOverride ?? (Number(product.price) || 0);
  const rawCompare =
    product.compareAtPrice !== undefined && Number(product.compareAtPrice) > 0
      ? Number(product.compareAtPrice)
      : null;
  const rawDisc =
    product.discountPercent !== undefined && Number(product.discountPercent) > 0
      ? Number(product.discountPercent)
      : 0;

  // 1) If Regular Price (compareAtPrice) > Selling Price (basePrice)
  if (rawCompare && rawCompare > basePrice) {
    const pct =
      rawDisc > 0 && rawDisc < 100
        ? Math.round(rawDisc)
        : Math.round(((rawCompare - basePrice) / rawCompare) * 100);
    return {
      finalPrice: basePrice,
      regularPrice: rawCompare,
      discountPercent: pct,
      savings: rawCompare - basePrice,
    };
  }

  // 2) If Discount (%) is between 1 and 99 -> percentage discount
  if (rawDisc > 0 && rawDisc < 100) {
    const reg = Math.max(basePrice, rawCompare || 0);
    const sale = Math.round(reg * (1 - rawDisc / 100));
    return {
      finalPrice: sale,
      regularPrice: reg,
      discountPercent: Math.round(rawDisc),
      savings: reg - sale,
    };
  }

  // 3) If Discount >= 100 and < regular price -> treat as flat Taka discount (e.g. 200 = ৳200 OFF)
  const regCandidate = Math.max(basePrice, rawCompare || 0);
  if (rawDisc >= 100 && rawDisc < regCandidate) {
    const sale = Math.max(1, regCandidate - rawDisc);
    const pct = Math.round((rawDisc / regCandidate) * 100);
    return {
      finalPrice: sale,
      regularPrice: regCandidate,
      discountPercent: pct,
      savings: regCandidate - sale,
    };
  }

  return {
    finalPrice: basePrice,
    regularPrice: null,
    discountPercent: 0,
    savings: 0,
  };
}


