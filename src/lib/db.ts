import mysql, { Pool, RowDataPacket } from "mysql2/promise";
import {
  DEFAULT_COUPONS,
  DEFAULT_STORE_PRODUCTS,
  StoreCoupon,
  StoreProduct,
} from "@/lib/storeData";

declare global {
  var __nrMysqlPool: Pool | undefined;
  var __nrDbInitPromise: Promise<void> | undefined;
}

function getPool(): Pool {
  if (!globalThis.__nrMysqlPool) {
    globalThis.__nrMysqlPool = mysql.createPool({
      host: process.env.MYSQL_HOST || "127.0.0.1",
      port: Number(process.env.MYSQL_PORT || 3306),
      user: process.env.MYSQL_USER || "root",
      password: process.env.MYSQL_PASSWORD ?? "",
      database: process.env.MYSQL_DATABASE || "nr fashion bd",
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      charset: "utf8mb4",
    });
  }
  return globalThis.__nrMysqlPool;
}

const DEFAULT_SETTINGS: Record<string, string> = {
  delivery_inside: "80",
  delivery_outside: "150",
  support_phone: "+880 1679-352270",
  steadfast_key: "",
  steadfast_secret: "",
};

const SEED_MATRIX = [
  { id: "NR-213-BLK-S-48", productId: "NR-213", color: "Noir Black", size: "S", length: '48"', stock: 4, preOrderAllowed: true, minThreshold: 3 },
  { id: "NR-213-BLK-S-50", productId: "NR-213", color: "Noir Black", size: "S", length: '50"', stock: 6, preOrderAllowed: true, minThreshold: 3 },
  { id: "NR-213-BLK-M-50", productId: "NR-213", color: "Noir Black", size: "M", length: '50"', stock: 7, preOrderAllowed: true, minThreshold: 3 },
  { id: "NR-213-BLK-M-52", productId: "NR-213", color: "Noir Black", size: "M", length: '52"', stock: 2, preOrderAllowed: true, minThreshold: 5 },
  { id: "NR-213-BLK-L-50", productId: "NR-213", color: "Noir Black", size: "L", length: '50"', stock: 5, preOrderAllowed: true, minThreshold: 3 },
  { id: "NR-213-BLK-L-52", productId: "NR-213", color: "Noir Black", size: "L", length: '52"', stock: 4, preOrderAllowed: true, minThreshold: 3 },
  { id: "NR-204-BLK-FS-54", productId: "NR-204", color: "Jet Black", size: "Free Size", length: '54"', stock: 8, preOrderAllowed: true, minThreshold: 4 },
  { id: "NR-204-BLK-FS-56", productId: "NR-204", color: "Jet Black", size: "Free Size", length: '56"', stock: 3, preOrderAllowed: true, minThreshold: 3 },
];

const SEED_ORDERS = [
  {
    id: "ORD-901",
    customerName: "Sadia Sultana",
    phone: "01712-345678",
    address: "House 12, Road 4, Dhanmondi, Dhaka",
    city: "Inside Dhaka",
    item: "Indian Joypuri 3pcs",
    variant: "Size: M (38-40) • Joypuri Red & Mustard",
    quantity: 1,
    price: 3200,
    deliveryCharge: 80,
    advancePaid: 200,
    paymentMethod: "Cash on Delivery",
    trxId: "9X8829A1",
    status: "Pending",
    courier: "Steadfast Courier",
    source: "WhatsApp",
    riskScore: "Trusted",
    date: "Today, 4:20 PM",
  },
  {
    id: "ORD-902",
    customerName: "Nusrat Jahan",
    phone: "01823-456789",
    address: "GEC Circle, East Nasirabad, Chittagong",
    city: "Outside Dhaka",
    item: "Malaysian Readymade Hijab (Set of 3)",
    variant: "Dusty Rose, Champagne, Jet Black",
    quantity: 3,
    price: 1950,
    deliveryCharge: 150,
    advancePaid: 2100,
    paymentMethod: "bKash",
    trxId: "BK77301K",
    status: "Confirmed",
    courier: "Pathao Courier",
    trackingId: "PTH-88301",
    source: "Facebook",
    riskScore: "Trusted",
    date: "Today, 2:15 PM",
  },
  {
    id: "ORD-903",
    customerName: "Ayesha Siddiqa",
    phone: "01911-223344",
    address: "Sector 7, Road 11, Uttara, Dhaka",
    city: "Inside Dhaka",
    item: "Slab Cotton Khimar (Premium Flow)",
    variant: 'Free Size • Length: 56" • Jet Black',
    quantity: 1,
    price: 1250,
    deliveryCharge: 80,
    advancePaid: 0,
    paymentMethod: "Cash on Delivery",
    status: "Shipped",
    courier: "Steadfast Courier",
    trackingId: "ST-49921",
    consignmentId: "CID-94812",
    source: "Website",
    riskScore: "First Timer",
    date: "Yesterday",
  },
  {
    id: "ORD-904",
    customerName: "Tahmina Akter",
    phone: "01755-998877",
    address: "Zindabazar, Amberkhana Point, Sylhet",
    city: "Outside Dhaka",
    item: "Indian 3pcs (Embroidered Collection)",
    variant: "Size: L (42) • Champagne Cream",
    quantity: 1,
    price: 3450,
    deliveryCharge: 150,
    advancePaid: 0,
    paymentMethod: "Cash on Delivery",
    status: "Pending",
    courier: "Steadfast Courier",
    source: "WhatsApp",
    riskScore: "High COD Risk",
    customerNotes: "Outside Dhaka without courier advance - Call for ৳150 bKash confirmation",
    date: "Today, 11:30 AM",
  },
];

const SEED_CUSTOMERS = [
  {
    id: "CUST-101",
    name: "Sadia Sultana",
    phone: "01712-345678",
    email: "sadia.sultana@gmail.com",
    address: "House 12, Road 4, Dhanmondi, Dhaka",
    city: "Inside Dhaka",
    tier: "VIP Platinum",
    totalOrders: 3,
    totalSpent: 12400,
    lastOrderDate: "Today",
    preferredSize: "Size M",
    preferredLength: '54"',
    notes: "VIP Client. Loves Joypuri 3pcs and Korean Nida abayas. Highly responsive.",
  },
  {
    id: "CUST-102",
    name: "Nusrat Jahan",
    phone: "01823-456789",
    email: "nusrat.jahan@yahoo.com",
    address: "GEC Circle, East Nasirabad, Chittagong",
    city: "Outside Dhaka",
    tier: "Gold Loyal",
    totalOrders: 2,
    totalSpent: 6800,
    lastOrderDate: "Today",
    preferredSize: "Standard",
    preferredLength: '52"',
    notes: "Always pays 100% advance via bKash.",
  },
  {
    id: "CUST-103",
    name: "Ayesha Siddiqa",
    phone: "01911-223344",
    email: "ayesha.s@outlook.com",
    address: "Sector 7, Road 11, Uttara, Dhaka",
    city: "Inside Dhaka",
    tier: "Regular",
    totalOrders: 1,
    totalSpent: 1330,
    lastOrderDate: "Yesterday",
    preferredSize: "Free Size",
    preferredLength: '56"',
    notes: "Khimar buyer.",
  },
];

const SEED_EXPENSES = [
  { id: "EXP-101", category: "Facebook Ads", amount: 3660, usdAmount: 30, note: "Meta Conversion Campaign - Indian Joypuri 3pcs", date: "Today" },
  { id: "EXP-102", category: "Packaging & Box", amount: 1850, note: "100 pcs Luxury Gold-Stamped Mailer Boxes + Tissue", date: "Yesterday" },
  { id: "EXP-103", category: "Karigor / Tailor", amount: 4500, note: "Rahim Master - Stitching advance for Batch #NR-14", date: "2 days ago" },
];

const SEED_FABRICS = [
  { id: "FAB-1", name: "Korean Nida (Premium Silk)", color: "Noir Black", yards: 115, costPerYard: 280 },
  { id: "FAB-2", name: "Joypuri Print Cotton", color: "Crimson & Mustard", yards: 95, costPerYard: 220 },
  { id: "FAB-3", name: "Georgette Chiffon", color: "Mink Rose / Champagne", yards: 180, costPerYard: 140 },
  { id: "FAB-4", name: "Pure Slab Cotton", color: "Jet Black", yards: 60, costPerYard: 240 },
];

const SEED_BATCHES = [
  { id: "B-14", batchCode: "BATCH-NR-14", productId: "NR-213", productName: "Short Abaya (Casual Open Front)", masterTailor: "Rahim Master", quantity: 30, dueDate: "Tomorrow, 5:00 PM", status: "Stitching" },
  { id: "B-15", batchCode: "BATCH-NR-15", productId: "NR-204", productName: "Slab Cotton Khimar (Premium Flow)", masterTailor: "Kamal Tailor", quantity: 20, dueDate: "Monday", status: "Cutting" },
];

const SEED_LOGS = [
  { id: "LOG-1", actorRole: "Owner", action: "Connected MySQL database (nr fashion bd)", time: "Today, 10:00 AM" },
  { id: "LOG-2", actorRole: "Order Moderator", action: "Confirmed ORD-902 (bKash ৳2,100 verified)", time: "Today, 2:15 PM" },
  { id: "LOG-3", actorRole: "Dispatch Staff", action: "Booked ORD-903 with Steadfast (ST-49921)", time: "Yesterday" },
];

async function createTables(pool: Pool): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id VARCHAR(32) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      category VARCHAR(80) NOT NULL,
      sub_category VARCHAR(120) NULL,
      price INT NOT NULL,
      cost_price INT NULL,
      stock INT NOT NULL DEFAULT 0,
      fabric VARCHAR(180) NOT NULL,
      colors_json JSON NOT NULL,
      sizes_json JSON NOT NULL,
      lengths_json JSON NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'In Stock',
      image LONGTEXT NOT NULL,
      sort_order INT NOT NULL DEFAULT 0,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS matrix_stock (
      id VARCHAR(96) PRIMARY KEY,
      product_id VARCHAR(32) NOT NULL,
      color VARCHAR(80) NOT NULL,
      size VARCHAR(64) NOT NULL,
      length_val VARCHAR(32) NOT NULL,
      stock INT NOT NULL DEFAULT 0,
      pre_order_allowed TINYINT(1) NOT NULL DEFAULT 1,
      min_threshold INT NOT NULL DEFAULT 3
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id VARCHAR(32) PRIMARY KEY,
      customer_name VARCHAR(180) NOT NULL,
      phone VARCHAR(40) NOT NULL,
      address TEXT NOT NULL,
      city VARCHAR(40) NOT NULL,
      item VARCHAR(255) NOT NULL,
      variant TEXT NOT NULL,
      quantity INT NOT NULL DEFAULT 1,
      line_items_json JSON NULL,
      tailoring_note TEXT NULL,
      tailoring_fee INT NULL,
      price INT NOT NULL,
      delivery_charge INT NOT NULL DEFAULT 80,
      advance_paid INT NOT NULL DEFAULT 0,
      payment_method VARCHAR(40) NOT NULL DEFAULT 'Cash on Delivery',
      trx_id VARCHAR(80) NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'Pending',
      courier VARCHAR(80) NOT NULL DEFAULT 'Steadfast Courier',
      tracking_id VARCHAR(80) NULL,
      consignment_id VARCHAR(80) NULL,
      source VARCHAR(40) NULL,
      customer_notes TEXT NULL,
      risk_score VARCHAR(40) NULL,
      courier_settled TINYINT(1) NOT NULL DEFAULT 0,
      date_label VARCHAR(80) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS customers (
      id VARCHAR(32) PRIMARY KEY,
      name VARCHAR(180) NOT NULL,
      phone VARCHAR(40) NOT NULL,
      email VARCHAR(180) NULL,
      address TEXT NOT NULL,
      city VARCHAR(40) NOT NULL,
      tier VARCHAR(40) NOT NULL DEFAULT 'New Customer',
      total_orders INT NOT NULL DEFAULT 0,
      total_spent INT NOT NULL DEFAULT 0,
      last_order_date VARCHAR(64) NOT NULL,
      notes TEXT NULL,
      preferred_size VARCHAR(64) NULL,
      preferred_length VARCHAR(32) NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS coupons (
      code VARCHAR(40) PRIMARY KEY,
      discount_percent INT NOT NULL,
      min_order INT NOT NULL DEFAULT 0,
      status VARCHAR(24) NOT NULL DEFAULT 'Active'
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS expenses (
      id VARCHAR(32) PRIMARY KEY,
      category VARCHAR(80) NOT NULL,
      amount INT NOT NULL,
      usd_amount DECIMAL(10,2) NULL,
      note TEXT NOT NULL,
      date_label VARCHAR(64) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS fabrics (
      id VARCHAR(32) PRIMARY KEY,
      name VARCHAR(180) NOT NULL,
      color VARCHAR(80) NOT NULL,
      yards INT NOT NULL DEFAULT 0,
      cost_per_yard INT NOT NULL DEFAULT 0
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS karigor_batches (
      id VARCHAR(32) PRIMARY KEY,
      batch_code VARCHAR(64) NOT NULL,
      product_id VARCHAR(32) NOT NULL,
      product_name VARCHAR(255) NOT NULL,
      master_tailor VARCHAR(120) NOT NULL,
      quantity INT NOT NULL,
      due_date VARCHAR(80) NOT NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'Cutting'
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS activity_logs (
      id VARCHAR(32) PRIMARY KEY,
      actor_role VARCHAR(64) NOT NULL,
      action TEXT NOT NULL,
      time_label VARCHAR(64) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS store_settings (
      setting_key VARCHAR(64) PRIMARY KEY,
      setting_value TEXT NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS customer_accounts (
      id VARCHAR(32) PRIMARY KEY,
      name VARCHAR(180) NOT NULL,
      phone VARCHAR(40) NOT NULL UNIQUE,
      email VARCHAR(180) NULL,
      password_hash VARCHAR(255) NOT NULL,
      address TEXT NULL,
      city VARCHAR(40) NOT NULL DEFAULT 'Inside Dhaka',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS product_reviews (
      id VARCHAR(32) PRIMARY KEY,
      product_id VARCHAR(32) NOT NULL,
      reviewer_name VARCHAR(120) NOT NULL,
      location VARCHAR(120) NOT NULL DEFAULT 'Dhaka',
      rating INT NOT NULL DEFAULT 5,
      comment TEXT NOT NULL,
      is_approved TINYINT(1) NOT NULL DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id VARCHAR(32) PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(180) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(40) NOT NULL DEFAULT 'Order Moderator',
      permissions_json JSON NULL,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      last_login VARCHAR(64) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  const productCols: [string, string][] = [
    ["compare_at_price", "INT NULL"],
    ["discount_percent", "INT NULL"],
    ["size_prices_json", "JSON NULL"],
    ["images_json", "JSON NULL"],
    ["description", "LONGTEXT NULL"],
    ["is_hot", "TINYINT(1) NOT NULL DEFAULT 0"],
    ["is_best_seller", "TINYINT(1) NOT NULL DEFAULT 0"],
    ["combo_offer_json", "JSON NULL"],
  ];
  for (const [col, def] of productCols) {
    const [existing] = await pool.query<RowDataPacket[]>(
      "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'products' AND COLUMN_NAME = ?",
      [col]
    );
    if (existing.length === 0) {
      await pool.query(`ALTER TABLE products ADD COLUMN ${col} ${def}`);
    }
  }
}

export async function seedInitialData(pool: Pool, forceReset = false): Promise<void> {
  if (forceReset) {
    await pool.query("DELETE FROM products");
    await pool.query("DELETE FROM matrix_stock");
    await pool.query("DELETE FROM orders");
    await pool.query("DELETE FROM customers");
    await pool.query("DELETE FROM coupons");
    await pool.query("DELETE FROM expenses");
    await pool.query("DELETE FROM fabrics");
    await pool.query("DELETE FROM karigor_batches");
    await pool.query("DELETE FROM activity_logs");
    await pool.query("DELETE FROM store_settings");
  }

  const [prodCountRows] = await pool.query<RowDataPacket[]>("SELECT COUNT(*) AS cnt FROM products");
  if ((prodCountRows[0]?.cnt ?? 0) === 0) {
    for (let i = 0; i < DEFAULT_STORE_PRODUCTS.length; i++) {
      const p = DEFAULT_STORE_PRODUCTS[i];
      await pool.query(
        `INSERT INTO products (id, name, category, sub_category, price, cost_price, stock, fabric, colors_json, sizes_json, lengths_json, status, image, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.id,
          p.name,
          p.category,
          p.subCategory ?? null,
          p.price,
          p.costPrice ?? null,
          p.stock,
          p.fabric,
          JSON.stringify(p.colors),
          JSON.stringify(p.sizes),
          p.lengths ? JSON.stringify(p.lengths) : null,
          p.status,
          p.image,
          i,
        ]
      );
    }
  }

  const [couponRows] = await pool.query<RowDataPacket[]>("SELECT COUNT(*) AS cnt FROM coupons");
  if ((couponRows[0]?.cnt ?? 0) === 0) {
    for (const c of DEFAULT_COUPONS) {
      await pool.query(
        "INSERT INTO coupons (code, discount_percent, min_order, status) VALUES (?, ?, ?, ?)",
        [c.code, c.discountPercent, c.minOrder, c.status]
      );
    }
  }

  const [matrixRows] = await pool.query<RowDataPacket[]>("SELECT COUNT(*) AS cnt FROM matrix_stock");
  if ((matrixRows[0]?.cnt ?? 0) === 0) {
    for (const m of SEED_MATRIX) {
      await pool.query(
        "INSERT INTO matrix_stock (id, product_id, color, size, length_val, stock, pre_order_allowed, min_threshold) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [m.id, m.productId, m.color, m.size, m.length, m.stock, m.preOrderAllowed ? 1 : 0, m.minThreshold]
      );
    }
  }

  const [ordRows] = await pool.query<RowDataPacket[]>("SELECT COUNT(*) AS cnt FROM orders");
  if ((ordRows[0]?.cnt ?? 0) === 0) {
    for (const o of SEED_ORDERS) {
      await pool.query(
        `INSERT INTO orders (id, customer_name, phone, address, city, item, variant, quantity, price, delivery_charge, advance_paid, payment_method, trx_id, status, courier, tracking_id, consignment_id, source, customer_notes, risk_score, date_label)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          o.id, o.customerName, o.phone, o.address, o.city, o.item, o.variant,
          o.quantity ?? 1, o.price, o.deliveryCharge, o.advancePaid, o.paymentMethod,
          o.trxId ?? null, o.status, o.courier, o.trackingId ?? null, o.consignmentId ?? null,
          o.source ?? null, o.customerNotes ?? null, o.riskScore ?? null, o.date,
        ]
      );
    }
  }

  const [custRows] = await pool.query<RowDataPacket[]>("SELECT COUNT(*) AS cnt FROM customers");
  if ((custRows[0]?.cnt ?? 0) === 0) {
    for (const c of SEED_CUSTOMERS) {
      await pool.query(
        `INSERT INTO customers (id, name, phone, email, address, city, tier, total_orders, total_spent, last_order_date, notes, preferred_size, preferred_length)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          c.id, c.name, c.phone, c.email ?? null, c.address, c.city, c.tier,
          c.totalOrders, c.totalSpent, c.lastOrderDate, c.notes ?? null,
          c.preferredSize ?? null, c.preferredLength ?? null,
        ]
      );
    }
  }

  const [expRows] = await pool.query<RowDataPacket[]>("SELECT COUNT(*) AS cnt FROM expenses");
  if ((expRows[0]?.cnt ?? 0) === 0) {
    for (const e of SEED_EXPENSES) {
      await pool.query(
        "INSERT INTO expenses (id, category, amount, usd_amount, note, date_label) VALUES (?, ?, ?, ?, ?, ?)",
        [e.id, e.category, e.amount, e.usdAmount ?? null, e.note, e.date]
      );
    }
  }

  const [fabRows] = await pool.query<RowDataPacket[]>("SELECT COUNT(*) AS cnt FROM fabrics");
  if ((fabRows[0]?.cnt ?? 0) === 0) {
    for (const f of SEED_FABRICS) {
      await pool.query(
        "INSERT INTO fabrics (id, name, color, yards, cost_per_yard) VALUES (?, ?, ?, ?, ?)",
        [f.id, f.name, f.color, f.yards, f.costPerYard]
      );
    }
  }

  const [batchRows] = await pool.query<RowDataPacket[]>("SELECT COUNT(*) AS cnt FROM karigor_batches");
  if ((batchRows[0]?.cnt ?? 0) === 0) {
    for (const b of SEED_BATCHES) {
      await pool.query(
        "INSERT INTO karigor_batches (id, batch_code, product_id, product_name, master_tailor, quantity, due_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [b.id, b.batchCode, b.productId, b.productName, b.masterTailor, b.quantity, b.dueDate, b.status]
      );
    }
  }

  const [logRows] = await pool.query<RowDataPacket[]>("SELECT COUNT(*) AS cnt FROM activity_logs");
  if ((logRows[0]?.cnt ?? 0) === 0) {
    for (const l of SEED_LOGS) {
      await pool.query(
        "INSERT INTO activity_logs (id, actor_role, action, time_label) VALUES (?, ?, ?, ?)",
        [l.id, l.actorRole, l.action, l.time]
      );
    }
  }

  const [setRows] = await pool.query<RowDataPacket[]>("SELECT COUNT(*) AS cnt FROM store_settings");
  if ((setRows[0]?.cnt ?? 0) === 0) {
    for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
      await pool.query(
        "INSERT INTO store_settings (setting_key, setting_value) VALUES (?, ?)",
        [k, v]
      );
    }
  }

  const [revRows] = await pool.query<RowDataPacket[]>("SELECT COUNT(*) AS cnt FROM product_reviews");
  if ((revRows[0]?.cnt ?? 0) === 0) {
    const seedReviews = [
      ["REV-101", "NR-221", "Sadia Sultana", "Dhanmondi, Dhaka", 5, "The Joypuri print fabric is 100% pure cotton, super breathable and comfortable. Perfect stitching and prompt delivery.", 1],
      ["REV-102", "NR-201", "Nusrat Jahan", "Chittagong", 5, "The Malaysian Georgette drape is effortless to style without slipping. Love the dusty rose shade!", 1],
      ["REV-103", "NR-204", "Ayesha Siddiqa", "Uttara, Dhaka", 5, "Full coverage modest khimar with pure slab cotton. Very light on head and completely non-see-through.", 1],
    ];
    for (const r of seedReviews) {
      await pool.query(
        "INSERT INTO product_reviews (id, product_id, reviewer_name, location, rating, comment, is_approved) VALUES (?, ?, ?, ?, ?, ?, ?)",
        r
      );
    }
  }
}

export async function ensureDbReady(): Promise<Pool> {
  const pool = getPool();
  if (!globalThis.__nrDbInitPromise) {
    globalThis.__nrDbInitPromise = (async () => {
      await createTables(pool);
      await seedInitialData(pool, false);
    })();
  }
  await globalThis.__nrDbInitPromise;
  return pool;
}

function parseJson<T>(val: unknown, fallback: T): T {
  if (val === null || val === undefined) return fallback;
  if (typeof val === "string") {
    try { return JSON.parse(val) as T; } catch { return fallback; }
  }
  return val as T;
}

export function mapProductRow(r: RowDataPacket): StoreProduct {
  return {
    id: r.id,
    name: r.name,
    category: r.category,
    subCategory: r.sub_category || undefined,
    price: Number(r.price),
    compareAtPrice: r.compare_at_price !== null && r.compare_at_price !== undefined ? Number(r.compare_at_price) : undefined,
    discountPercent: r.discount_percent !== null && r.discount_percent !== undefined ? Number(r.discount_percent) : undefined,
    costPrice: r.cost_price !== null ? Number(r.cost_price) : undefined,
    stock: Number(r.stock),
    fabric: r.fabric,
    colors: parseJson(r.colors_json, []),
    sizes: parseJson(r.sizes_json, []),
    sizePrices: r.size_prices_json ? parseJson(r.size_prices_json, undefined) : undefined,
    lengths: r.lengths_json ? parseJson(r.lengths_json, undefined) : undefined,
    status: r.status,
    image: r.image,
    images: r.images_json ? parseJson(r.images_json, undefined) : undefined,
    description: r.description || undefined,
    isHot: Boolean(r.is_hot),
    isBestSeller: Boolean(r.is_best_seller),
    comboOffer: r.combo_offer_json ? parseJson(r.combo_offer_json, undefined) : undefined,
  };
}

export function mapCouponRow(r: RowDataPacket): StoreCoupon {
  return {
    code: r.code,
    discountPercent: Number(r.discount_percent),
    minOrder: Number(r.min_order),
    status: r.status,
  };
}

export function mapOrderRow(r: RowDataPacket) {
  return {
    id: r.id,
    customerName: r.customer_name,
    phone: r.phone,
    address: r.address,
    city: r.city,
    item: r.item,
    variant: r.variant,
    quantity: Number(r.quantity || 1),
    lineItems: r.line_items_json ? parseJson(r.line_items_json, undefined) : undefined,
    tailoringNote: r.tailoring_note || undefined,
    tailoringFee: r.tailoring_fee !== null ? Number(r.tailoring_fee) : undefined,
    price: Number(r.price),
    deliveryCharge: Number(r.delivery_charge),
    advancePaid: Number(r.advance_paid),
    paymentMethod: r.payment_method,
    trxId: r.trx_id || undefined,
    status: r.status,
    courier: r.courier,
    trackingId: r.tracking_id || undefined,
    consignmentId: r.consignment_id || undefined,
    source: r.source || undefined,
    customerNotes: r.customer_notes || undefined,
    riskScore: r.risk_score || undefined,
    courierSettled: Boolean(r.courier_settled),
    date: r.date_label,
  };
}

export async function getSettingsMap(pool: Pool): Promise<Record<string, string>> {
  const [rows] = await pool.query<RowDataPacket[]>("SELECT setting_key, setting_value FROM store_settings");
  const out: Record<string, string> = { ...DEFAULT_SETTINGS };
  for (const r of rows) {
    out[r.setting_key] = r.setting_value;
  }
  return out;
}
