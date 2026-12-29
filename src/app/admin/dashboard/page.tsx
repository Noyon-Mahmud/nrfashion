"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Crown,
  LayoutDashboard,
  ShoppingBag,
  Package,
  Layers,
  Users,
  Tag,
  Settings,
  LogOut,
  Plus,
  Minus,
  Search,
  CheckCircle2,
  Clock,
  Truck,
  X,
  Phone,
  MapPin,
  ChevronRight,
  TrendingUp,
  DollarSign,
  Check,
  AlertTriangle,
  Printer,
  Trash2,
  Send,
  Menu,
  MessageCircle,
  ExternalLink,
  Eye,
  BarChart3,
  ArrowUpRight,
  Wallet,
  Scissors,
  ShieldCheck,
  ShieldAlert,
  History,
  Copy,
  UserCheck,
  Star,
  Flame,
  Award,
  FolderTree,
  Sparkles,
  Sun,
  Moon
} from "lucide-react";
import {
  CustomCategoryItem,
  DEFAULT_COUPONS,
  DEFAULT_CUSTOM_CATEGORIES,
  DEFAULT_STORE_PRODUCTS,
  formatBdWhatsAppUrl,
  getProductSlug,
  ProductCategory,
  ProductColorOption,
  ProductReview,
  PromoBannerItem,
  STORE_CATEGORIES,
  StoreProduct,
} from "@/lib/storeData";
import { SummernoteEditor } from "@/components/admin/SummernoteEditor";
import { ProductImagesBuilder } from "@/components/admin/ProductImagesBuilder";

function makeRandomId(prefix: string, min: number, range: number): string {
  return `${prefix}-${Math.floor(min + Math.random() * range)}`;
}

function makeTimeLabel(): string {
  return "Today, " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function makeLogId(): string {
  return `LOG-${Date.now().toString().slice(-5)}`;
}

type AdminRole = "Super Admin" | "Owner" | "Order Moderator" | "Dispatch Staff";

interface AdminSession {
  id?: string;
  user: string;
  email: string;
  role: string;
  permissions?: string[];
}

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  permissions?: string[];
  isActive: boolean;
  lastLogin?: string;
}

// 1. PRODUCT
type Product = StoreProduct;

// 2. MATRIX VARIANT ITEM
interface VariantMatrixItem {
  id: string;
  productId: string;
  color: string;
  size: string;
  length: string;
  stock: number;
  preOrderAllowed: boolean;
  minThreshold: number;
}

// 3. ORDER
interface OrderLineItem {
  productId: string;
  name: string;
  color: string;
  colorHex?: string;
  image?: string;
  size: string;
  length?: string;
  quantity: number;
  price: number;
}

interface Order {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  city: "Inside Dhaka" | "Outside Dhaka";
  item: string;
  variant: string;
  quantity?: number;
  lineItems?: OrderLineItem[];
  tailoringNote?: string;
  tailoringFee?: number;
  price: number;
  deliveryCharge: number;
  advancePaid: number;
  paymentMethod: "Cash on Delivery" | "bKash" | "Nagad";
  trxId?: string;
  status: "Pending" | "Confirmed" | "Shipped" | "Delivered" | "Cancelled" | "Returned" | "Exchange";
  courier: string;
  trackingId?: string;
  consignmentId?: string;
  source?: "Website" | "WhatsApp" | "Facebook" | "Phone";
  customerNotes?: string;
  riskScore?: "Trusted" | "First Timer" | "High COD Risk";
  courierSettled?: boolean;
  date: string;
}

// 6. EXPENSE & AD SPEND
interface ExpenseItem {
  id: string;
  category: "Facebook Ads" | "Karigor / Tailor" | "Packaging & Box" | "Fabric Purchase" | "Other";
  amount: number;
  usdAmount?: number;
  note: string;
  date: string;
}

// 7. FABRIC ROLL & KARIGOR BATCH
interface FabricRoll {
  id: string;
  name: string;
  color: string;
  yards: number;
  costPerYard: number;
}

interface KarigorBatch {
  id: string;
  batchCode: string;
  productId: string;
  productName: string;
  masterTailor: string;
  quantity: number;
  dueDate: string;
  status: "Cutting" | "Stitching" | "Finishing" | "Ready";
}

// 4. COUPON
interface Coupon {
  code: string;
  discountPercent: number;
  minOrder: number;
  status: "Active" | "Expired";
}

// 5. CUSTOMER
interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address: string;
  city: "Inside Dhaka" | "Outside Dhaka";
  tier: "VIP Platinum" | "Gold Loyal" | "Regular" | "New Customer";
  totalOrders: number;
  totalSpent: number;
  lastOrderDate: string;
  notes?: string;
  preferredSize?: string;
  preferredLength?: string;
}

// INITIAL PRODUCTS (Synced with Storefront 21-item catalog)
const INITIAL_PRODUCTS: Product[] = DEFAULT_STORE_PRODUCTS;

// INITIAL MATRIX STOCK
const INITIAL_MATRIX_STOCK: VariantMatrixItem[] = [
  { id: "NR-213-BLK-S-48", productId: "NR-213", color: "Noir Black", size: "S", length: '48"', stock: 4, preOrderAllowed: true, minThreshold: 3 },
  { id: "NR-213-BLK-S-50", productId: "NR-213", color: "Noir Black", size: "S", length: '50"', stock: 6, preOrderAllowed: true, minThreshold: 3 },
  { id: "NR-213-BLK-M-50", productId: "NR-213", color: "Noir Black", size: "M", length: '50"', stock: 7, preOrderAllowed: true, minThreshold: 3 },
  { id: "NR-213-BLK-M-52", productId: "NR-213", color: "Noir Black", size: "M", length: '52"', stock: 2, preOrderAllowed: true, minThreshold: 5 },
  { id: "NR-213-BLK-L-50", productId: "NR-213", color: "Noir Black", size: "L", length: '50"', stock: 5, preOrderAllowed: true, minThreshold: 3 },
  { id: "NR-213-BLK-L-52", productId: "NR-213", color: "Noir Black", size: "L", length: '52"', stock: 4, preOrderAllowed: true, minThreshold: 3 },
  { id: "NR-204-BLK-FS-54", productId: "NR-204", color: "Jet Black", size: "Free Size", length: '54"', stock: 8, preOrderAllowed: true, minThreshold: 4 },
  { id: "NR-204-BLK-FS-56", productId: "NR-204", color: "Jet Black", size: "Free Size", length: '56"', stock: 3, preOrderAllowed: true, minThreshold: 3 },
];

const INITIAL_ORDERS: Order[] = [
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
    variant: "Free Size • Length: 56\" • Jet Black",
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

// INITIAL CUSTOMERS
const INITIAL_CUSTOMERS: Customer[] = [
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
    preferredLength: "54\"",
    notes: "VIP Client. Loves Korean Nida black abayas. Highly responsive.",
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
    preferredLength: "52\"",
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
    totalSpent: 2280,
    lastOrderDate: "Yesterday",
    preferredSize: "Free Size",
    preferredLength: "56\"",
    notes: "Niqab Khimar buyer.",
  },
  {
    id: "CUST-104",
    name: "Farhana Rahman",
    phone: "01688-990011",
    email: "farhana.r@gmail.com",
    address: "Banani DOHS, Road 2, Dhaka",
    city: "Inside Dhaka",
    tier: "VIP Platinum",
    totalOrders: 4,
    totalSpent: 18500,
    lastOrderDate: "3 days ago",
    preferredSize: "Size L",
    preferredLength: "56\"",
    notes: "Eid festival regular customer. Very loyal.",
  },
];

// INITIAL EXPENSES
const INITIAL_EXPENSES: ExpenseItem[] = [
  {
    id: "EXP-101",
    category: "Facebook Ads",
    amount: 3660,
    usdAmount: 30,
    note: "Meta Conversion Campaign - Classic Silk Abaya Video",
    date: "Today",
  },
  {
    id: "EXP-102",
    category: "Packaging & Box",
    amount: 1850,
    note: "100 pcs Luxury Gold-Stamped Mailer Boxes + Tissue",
    date: "Yesterday",
  },
  {
    id: "EXP-103",
    category: "Karigor / Tailor",
    amount: 4500,
    note: "Rahim Master - Stitching advance for Batch #NR-14",
    date: "2 days ago",
  },
];

// INITIAL FABRIC ROLLS
const INITIAL_FABRICS: FabricRoll[] = [
  { id: "FAB-1", name: "Korean Nida (Premium Silk)", color: "Noir Black", yards: 115, costPerYard: 280 },
  { id: "FAB-2", name: "Dubai Cherry", color: "Warm Taupe", yards: 64, costPerYard: 310 },
  { id: "FAB-3", name: "Georgette Chiffon", color: "Mink Rose / Champagne", yards: 180, costPerYard: 140 },
  { id: "FAB-4", name: "Wool Peach", color: "Jet Black", yards: 42, costPerYard: 240 },
];

// INITIAL KARIGOR BATCHES
const INITIAL_BATCHES: KarigorBatch[] = [
  {
    id: "B-14",
    batchCode: "BATCH-NR-14",
    productId: "NR-213",
    productName: "Short Abaya (Casual Open Front)",
    masterTailor: "Rahim Master",
    quantity: 30,
    dueDate: "Tomorrow, 5:00 PM",
    status: "Stitching",
  },
  {
    id: "B-15",
    batchCode: "BATCH-NR-15",
    productId: "NR-204",
    productName: "Slab Cotton Khimar (Premium Flow)",
    masterTailor: "Kamal Tailor",
    quantity: 20,
    dueDate: "Monday",
    status: "Cutting",
  },
];

interface ActivityLogEntry {
  id: string;
  actorRole: string;
  action: string;
  time: string;
}

export default function StandardAdminDashboard() {
  const router = useRouter();
  const [session, setSession] = useState<AdminSession | null>(null);
  const [activeTab, setActiveTab] = useState<
    "overview" | "best_sellers" | "inventory" | "products" | "categories" | "promo_banners" | "orders" | "customers" | "finance" | "production" | "coupons" | "reviews" | "team" | "settings"
  >("overview");
  const [adminTheme, setAdminTheme] = useState<"light" | "night">(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("nr_admin_theme") === "night" ? "night" : "light";
    }
    return "light";
  });
  const toggleAdminTheme = () => {
    const next = adminTheme === "light" ? "night" : "light";
    setAdminTheme(next);
    if (typeof window !== "undefined") {
      localStorage.setItem("nr_admin_theme", next);
    }
  };

  // Staff Role Permission Switcher, Team Access Management & Activity Audit Log
  const [staffRole, setStaffRole] = useState<AdminRole>("Super Admin");
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [teamLoading, setTeamLoading] = useState(false);
  const [newStaffName, setNewStaffName] = useState("");
  const [newStaffEmail, setNewStaffEmail] = useState("");
  const [newStaffPassword, setNewStaffPassword] = useState("");
  const [newStaffRole, setNewStaffRole] = useState<AdminRole>("Order Moderator");
  const [newStaffPerms, setNewStaffPerms] = useState<string[]>([]);
  const [resetPassMemberId, setResetPassMemberId] = useState<string | null>(null);
  const [resetPassValue, setResetPassValue] = useState("");
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [activityLogs, setActivityLogs] = useState<ActivityLogEntry[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("nr_activity_logs");
      if (saved) {
        try { return JSON.parse(saved); } catch {}
      }
    }
    return [
      { id: "LOG-1", actorRole: "Owner", action: "Initialized NR Fashion Admin Workspace", time: "Today, 10:00 AM" },
      { id: "LOG-2", actorRole: "Order Moderator", action: "Confirmed ORD-902 (bKash ৳2,100 verified)", time: "Today, 2:15 PM" },
      { id: "LOG-3", actorRole: "Dispatch Staff", action: "Booked ORD-903 with Steadfast (ST-49921)", time: "Yesterday" },
    ];
  });

  const dbHydrated = useRef(false);

  const syncToMysql = (type: string, data: unknown) => {
    if (!dbHydrated.current) return;
    fetch("/api/admin/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, data }),
    }).catch(() => {});
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("nr_activity_logs", JSON.stringify(activityLogs));
    }
    syncToMysql("activityLogs", activityLogs);
  }, [activityLogs]);

  const logActivity = (action: string) => {
    const entry: ActivityLogEntry = {
      id: makeLogId(),
      actorRole: staffRole,
      action,
      time: makeTimeLabel(),
    };
    setActivityLogs((prev) => [entry, ...prev].slice(0, 40));
  };

  // Mobile menu drawer
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Core Data States (Always hydrated from live MySQL — never overwrite DB from stale localStorage!)
  const [products, setProducts] = useState<Product[]>([]);

  const [matrixStock, setMatrixStock] = useState<VariantMatrixItem[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("nr_matrix_stock");
      if (saved) {
        try { return JSON.parse(saved); } catch {}
      }
    }
    return INITIAL_MATRIX_STOCK;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("nr_orders");
      if (saved) {
        try {
          const parsed: Order[] = JSON.parse(saved);
          if (!localStorage.getItem("nr_orders_migrated_v2")) {
            localStorage.setItem("nr_orders_migrated_v2", "1");
            const sample904 = INITIAL_ORDERS.find((o) => o.id === "ORD-904");
            if (sample904 && !parsed.some((o) => o.id === "ORD-904")) {
              return [sample904, ...parsed];
            }
          }
          return parsed;
        } catch {}
      }
    }
    return INITIAL_ORDERS;
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("nr_customers");
      if (saved) {
        try { return JSON.parse(saved); } catch {}
      }
    }
    return INITIAL_CUSTOMERS;
  });

  const [coupons, setCoupons] = useState<Coupon[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("nr_coupons");
      if (saved) {
        try { return JSON.parse(saved); } catch {}
      }
    }
    return DEFAULT_COUPONS;
  });

  // Finance & Expenses State
  const [expenses, setExpenses] = useState<ExpenseItem[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("nr_expenses");
      if (saved) {
        try { return JSON.parse(saved); } catch {}
      }
    }
    return INITIAL_EXPENSES;
  });
  const [expCategory, setExpCategory] = useState<ExpenseItem["category"]>("Facebook Ads");
  const [expAmount, setExpAmount] = useState<string>("");
  const [expUsd, setExpUsd] = useState<string>("");
  const [expNote, setExpNote] = useState<string>("");

  // Karigor & Fabric Production State
  const [fabrics, setFabrics] = useState<FabricRoll[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("nr_fabrics");
      if (saved) {
        try { return JSON.parse(saved); } catch {}
      }
    }
    return INITIAL_FABRICS;
  });

  const [batches, setBatches] = useState<KarigorBatch[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("nr_batches");
      if (saved) {
        try { return JSON.parse(saved); } catch {}
      }
    }
    return INITIAL_BATCHES;
  });
  const [newBatchProdId, setNewBatchProdId] = useState<string>("NR-213");
  const [newBatchTailor, setNewBatchTailor] = useState<string>("Rahim Master");
  const [newBatchQty, setNewBatchQty] = useState<string>("25");
  const [newBatchDue, setNewBatchDue] = useState<string>("Next Friday");

  // Sync to MySQL & LocalStorage whenever state changes
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("nr_products", JSON.stringify(products));
    }
    syncToMysql("products", products);
  }, [products]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("nr_matrix_stock", JSON.stringify(matrixStock));
    }
    syncToMysql("matrixStock", matrixStock);
  }, [matrixStock]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("nr_orders", JSON.stringify(orders));
    }
    syncToMysql("orders", orders);
  }, [orders]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("nr_customers", JSON.stringify(customers));
    }
    syncToMysql("customers", customers);
  }, [customers]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("nr_coupons", JSON.stringify(coupons));
    }
    syncToMysql("coupons", coupons);
  }, [coupons]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("nr_expenses", JSON.stringify(expenses));
    }
    syncToMysql("expenses", expenses);
  }, [expenses]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("nr_fabrics", JSON.stringify(fabrics));
    }
    syncToMysql("fabrics", fabrics);
  }, [fabrics]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("nr_batches", JSON.stringify(batches));
    }
    syncToMysql("batches", batches);
  }, [batches]);

  // Finance & Production Handlers
  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const bdtVal = expUsd ? Math.round(Number(expUsd) * 122) : Number(expAmount);
    if (!bdtVal || bdtVal <= 0) {
      showToast("Please enter a valid expense amount");
      return;
    }
    const newExp: ExpenseItem = {
      id: makeRandomId("EXP", 100, 900),
      category: expCategory,
      amount: bdtVal,
      usdAmount: expUsd ? Number(expUsd) : undefined,
      note: expNote.trim() || expCategory,
      date: "Today",
    };
    setExpenses([newExp, ...expenses]);
    setExpAmount("");
    setExpUsd("");
    setExpNote("");
    showToast(`Logged ৳${bdtVal.toLocaleString()} under ${expCategory}`);
    logActivity(`Logged ৳${bdtVal.toLocaleString()} expense (${expCategory})`);
  };

  const handleToggleOrderSettled = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, courierSettled: !o.courierSettled } : o))
    );
    showToast(`Updated settlement status for #${orderId}`);
  };

  const handleAdjustFabricYards = (id: string, delta: number) => {
    setFabrics((prev) =>
      prev.map((f) => (f.id === id ? { ...f, yards: Math.max(0, f.yards + delta) } : f))
    );
  };

  const handleAddKarigorBatch = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === newBatchProdId) || products[0];
    const qty = Math.max(1, parseInt(newBatchQty) || 20);
    const newB: KarigorBatch = {
      id: makeRandomId("B", 10, 90),
      batchCode: makeRandomId("BATCH-NR", 16, 80),
      productId: prod.id,
      productName: prod.name,
      masterTailor: newBatchTailor.trim() || "Rahim Master",
      quantity: qty,
      dueDate: newBatchDue.trim() || "Friday",
      status: "Cutting",
    };
    setBatches([newB, ...batches]);
    showToast(`Assigned ${qty} pcs to ${newB.masterTailor}`);
  };

  const handleUpdateBatchStatus = (batchId: string, nextStatus: KarigorBatch["status"]) => {
    const target = batches.find((b) => b.id === batchId);
    setBatches((prev) =>
      prev.map((b) => (b.id === batchId ? { ...b, status: nextStatus } : b))
    );

    if (target && target.status !== "Ready" && nextStatus === "Ready") {
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id === target.productId) {
            const updatedStock = p.stock + target.quantity;
            return {
              ...p,
              stock: updatedStock,
              status: updatedStock > 10 ? "In Stock" : "Low Stock",
            };
          }
          return p;
        })
      );
      showToast(`${target.batchCode} Ready! +${target.quantity} pcs added to ${target.productName} stock!`);
      logActivity(`Karigor ${target.batchCode} finished (+${target.quantity} pcs added to stock)`);
    } else {
      showToast(`Batch updated to "${nextStatus}"`);
    }
  };

  // Delete Handlers (Strict RBAC: Only Super Admin / Owner can delete live products)
  const handleDeleteProduct = (id: string, name: string) => {
    if (staffRole !== "Super Admin" && staffRole !== "Owner") {
      showToast("Permission denied: Only Super Admin or Owner can delete products.");
      return;
    }
    if (confirm(`Are you sure you want to delete "${name}" from catalog?`)) {
      setProducts(products.filter((p) => p.id !== id));
      showToast(`Deleted "${name}"`);
      logActivity(`Deleted product "${name}" (${id})`);
    }
  };

  const handleDeleteOrder = (id: string) => {
    if (confirm(`Delete Order #${id}?`)) {
      setOrders(orders.filter((o) => o.id !== id));
      setSelectedOrderIds((prev) => prev.filter((item) => item !== id));
      if (selectedOrder && selectedOrder.id === id) setSelectedOrder(null);
      showToast(`Order #${id} deleted`);
      logActivity(`Deleted order #${id}`);
    }
  };

  const handleDeleteCoupon = (code: string) => {
    setCoupons(coupons.filter((c) => c.code !== code));
    showToast(`Coupon ${code} removed`);
  };

  const handleDeleteCustomer = (id: string, name: string) => {
    if (confirm(`Remove customer "${name}" from database?`)) {
      setCustomers(customers.filter((c) => c.id !== id));
      if (selectedCustomer && selectedCustomer.id === id) setSelectedCustomer(null);
      showToast(`Customer "${name}" removed`);
    }
  };

  // Export Customers to CSV
  const handleExportCustomersCSV = () => {
    const headers = "Customer ID,Name,Phone,Email,Address,City,Tier,Total Orders,Total Spent,Preferred Size,Preferred Length,Notes\n";
    const rows = customers
      .map(
        (c) =>
          `"${c.id}","${c.name}","${c.phone}","${c.email || ""}","${c.address.replace(/"/g, '""')}","${c.city}","${c.tier}","${c.totalOrders}","${c.totalSpent}","${c.preferredSize || ""}","${c.preferredLength || ""}","${(c.notes || "").replace(/"/g, '""')}"`
      )
      .join("\n");

    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `NR_Fashion_Customers_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Customer database exported to CSV!");
  };

  // Export Orders to CSV
  const handleExportOrdersCSV = () => {
    const headers =
      "Order ID,Customer,Phone,Address,City,Item,Variant,Price,Delivery Charge,Advance Paid,COD Due,Payment Method,TrxID,Source,Risk Score,Status,Courier,Tracking ID,Date\n";
    const rows = orders
      .map((o) => {
        const codDue = o.price + o.deliveryCharge - o.advancePaid;
        return `"${o.id}","${o.customerName}","${o.phone}","${o.address.replace(/"/g, '""')}","${o.city}","${o.item}","${o.variant}","${o.price}","${o.deliveryCharge}","${o.advancePaid}","${codDue}","${o.paymentMethod}","${o.trxId || ""}","${o.source || ""}","${o.riskScore || ""}","${o.status}","${o.courier}","${o.trackingId || ""}","${o.date}"`;
      })
      .join("\n");

    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `NR_Fashion_Orders_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Orders exported to CSV!");
  };

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Inventory Selection
  const [selectedProductId, setSelectedProductId] = useState<string>("NR-213");
  const [selectedColor, setSelectedColor] = useState<string>("Noir Black");

  // Order Details Modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderFilterStatus, setOrderFilterStatus] = useState<string>("All");
  const [orderSearch, setOrderSearch] = useState<string>("");
  const [printSlipMode, setPrintSlipMode] = useState<"thermal" | "invoice">("thermal");
  const [selectedCourierBooking, setSelectedCourierBooking] = useState<string>("Steadfast Courier");

  // Bulk Order Selection & Batch Operations
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
  const [isBulkSlipModalOpen, setIsBulkSlipModalOpen] = useState(false);

  const handleToggleSelectOrder = (id: string) => {
    setSelectedOrderIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAll = (allIds: string[]) => {
    if (selectedOrderIds.length === allIds.length && allIds.length > 0) {
      setSelectedOrderIds([]);
    } else {
      setSelectedOrderIds(allIds);
    }
  };

  const handleBulkBookCourier = () => {
    if (selectedOrderIds.length === 0) return;
    setOrders((prev) =>
      prev.map((o) => {
        if (selectedOrderIds.includes(o.id)) {
          const track = o.trackingId || makeRandomId("ST", 100000, 900000);
          const consign = o.consignmentId || makeRandomId("CID", 10000, 90000);
          return {
            ...o,
            status: "Shipped",
            courier: "Steadfast Courier",
            trackingId: track,
            consignmentId: consign,
          };
        }
        return o;
      })
    );
    showToast(`Bulk booked ${selectedOrderIds.length} orders with Steadfast Courier!`);
    logActivity(`Bulk booked ${selectedOrderIds.length} orders with Steadfast Courier`);
    setSelectedOrderIds([]);
  };

  const handleBulkUpdateStatus = (newStatus: Order["status"]) => {
    if (selectedOrderIds.length === 0) return;
    setOrders((prev) =>
      prev.map((o) => {
        if (selectedOrderIds.includes(o.id)) {
          const track = o.trackingId || (newStatus === "Shipped" ? makeRandomId("ST", 100000, 900000) : o.trackingId);
          const consign = o.consignmentId || (newStatus === "Shipped" ? makeRandomId("CID", 10000, 90000) : o.consignmentId);
          return { ...o, status: newStatus, trackingId: track, consignmentId: consign };
        }
        return o;
      })
    );
    showToast(`Marked ${selectedOrderIds.length} orders as "${newStatus}"!`);
    setSelectedOrderIds([]);
  };

  // Manual Order Creation State (Multi-Item + Custom Tailoring)
  const [isCreateOrderModalOpen, setIsCreateOrderModalOpen] = useState(false);
  const [newOrdCustomer, setNewOrdCustomer] = useState("");
  const [newOrdPhone, setNewOrdPhone] = useState("");
  const [newOrdAddress, setNewOrdAddress] = useState("");
  const [newOrdCity, setNewOrdCity] = useState<"Inside Dhaka" | "Outside Dhaka">("Inside Dhaka");
  const [newOrdSource, setNewOrdSource] = useState<"Website" | "WhatsApp" | "Facebook" | "Phone">("WhatsApp");
  const [newOrdItems, setNewOrdItems] = useState<OrderLineItem[]>([
    {
      productId: "NR-221",
      name: "Indian Joypuri 3pcs",
      color: "Joypuri Red & Mustard",
      size: "M (38-40)",
      quantity: 1,
      price: 3200,
    },
  ]);
  const [newOrdTailoringNote, setNewOrdTailoringNote] = useState<string>("");
  const [newOrdTailoringFee, setNewOrdTailoringFee] = useState<number>(0);
  const [newOrdDeliveryCharge, setNewOrdDeliveryCharge] = useState<number>(80);
  const [newOrdAdvancePaid, setNewOrdAdvancePaid] = useState<number>(0);
  const [newOrdPaymentMethod, setNewOrdPaymentMethod] = useState<"Cash on Delivery" | "bKash" | "Nagad">("Cash on Delivery");
  const [newOrdTrxId, setNewOrdTrxId] = useState<string>("");
  const [newOrdCustomerNotes, setNewOrdCustomerNotes] = useState<string>("");

  // Courier Trust / Fraud History Checker Modal
  const [fraudCheckOrder, setFraudCheckOrder] = useState<Order | null>(null);

  // Customer Management States
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerFilterTier, setCustomerFilterTier] = useState<string>("All");
  const [customerSearch, setCustomerSearch] = useState<string>("");
  const [isAddCustomerModalOpen, setIsAddCustomerModalOpen] = useState(false);
  const [newCustName, setNewCustName] = useState("");
  const [newCustPhone, setNewCustPhone] = useState("");
  const [newCustEmail, setNewCustEmail] = useState("");
  const [newCustAddress, setNewCustAddress] = useState("");
  const [newCustCity, setNewCustCity] = useState<"Inside Dhaka" | "Outside Dhaka">("Inside Dhaka");
  const [newCustPreferredSize, setNewCustPreferredSize] = useState("Size M");
  const [newCustPreferredLength, setNewCustPreferredLength] = useState("54\"");
  const [newCustNotes, setNewCustNotes] = useState("");

  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName.trim() || !newCustPhone.trim()) {
      showToast("Customer Name and Phone are required");
      return;
    }

    const newC: Customer = {
      id: makeRandomId("CUST", 100, 900),
      name: newCustName.trim(),
      phone: newCustPhone.trim(),
      email: newCustEmail.trim() || undefined,
      address: newCustAddress.trim() || "Delivery address on request",
      city: newCustCity,
      tier: "New Customer",
      totalOrders: 0,
      totalSpent: 0,
      lastOrderDate: "Just added",
      preferredSize: newCustPreferredSize,
      preferredLength: newCustPreferredLength,
      notes: newCustNotes.trim() || undefined,
    };

    setCustomers([newC, ...customers]);
    setIsAddCustomerModalOpen(false);
    setNewCustName("");
    setNewCustPhone("");
    setNewCustEmail("");
    setNewCustAddress("");
    setNewCustNotes("");
    showToast(`Registered "${newC.name}" in customer directory!`);
  };

  // Overview Timeframe
  const [overviewTimeframe, setOverviewTimeframe] = useState<"7days" | "30days" | "month">("7days");

  // Product Modal & Edit States
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productCategoryFilter, setProductCategoryFilter] = useState<string>("All");
  const [productSearch, setProductSearch] = useState<string>("");

  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<Product["category"]>("Hijabs");
  const [newSubCategory, setNewSubCategory] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newCompareAtPrice, setNewCompareAtPrice] = useState("");
  const [newDiscountPercent, setNewDiscountPercent] = useState("");
  const [newCostPrice, setNewCostPrice] = useState("");
  const [newStock, setNewStock] = useState("25");
  const [newFabric, setNewFabric] = useState("Korean Nida");
  const [newImage, setNewImage] = useState("");
  const [newImages, setNewImages] = useState<string[]>([]);
  const [newDescription, setNewDescription] = useState("");
  const [newIsHot, setNewIsHot] = useState(false);
  const [newIsBestSeller, setNewIsBestSeller] = useState(false);
  const [newComboEnabled, setNewComboEnabled] = useState(false);
  const [newComboBuyQty, setNewComboBuyQty] = useState("2");
  const [newComboFreeQty, setNewComboFreeQty] = useState("1");
  const [newComboLabel, setNewComboLabel] = useState("Buy 2 Get 1 Free");
  const [newColors, setNewColors] = useState<ProductColorOption[]>([
    { name: "Noir Black", hex: "#141414" },
    { name: "Warm Taupe", hex: "#8c6d58" },
  ]);
  const [newSizesText, setNewSizesText] = useState("S, M, L, XL");
  const [newSizePrices, setNewSizePrices] = useState<Record<string, string>>({});
  const [newLengthsText, setNewLengthsText] = useState("");

  // Custom Categories & Main/Sub Menu State
  const [customCategories, setCustomCategories] = useState<CustomCategoryItem[]>(
    DEFAULT_CUSTOM_CATEGORIES
  );
  const [newCatName, setNewCatName] = useState("");
  const [newCatSubText, setNewCatSubText] = useState("");
  const [catSubDrafts, setCatSubDrafts] = useState<Record<string, string>>({});

  // Coupon Modal
  const [isCouponModalOpen, setIsCouponModalOpen] = useState(false);
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponPercent, setNewCouponPercent] = useState("10");

  // Settings with LocalStorage persistence
  const [deliveryInside, setDeliveryInside] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("nr_settings_delivery_inside");
      if (saved) return saved;
    }
    return "80";
  });
  const [deliveryOutside, setDeliveryOutside] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("nr_settings_delivery_outside");
      if (saved) return saved;
    }
    return "150";
  });
  const [supportPhone, setSupportPhone] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("nr_settings_support_phone");
      if (saved) return saved;
    }
    return "+880 1679-352270";
  });
  const [steadfastApiKey, setSteadfastApiKey] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("nr_settings_steadfast_key") || "";
    }
    return "";
  });
  const [steadfastSecretKey, setSteadfastSecretKey] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("nr_settings_steadfast_secret") || "";
    }
    return "";
  });
  const [heroVideoUrl, setHeroVideoUrl] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("nr_settings_hero_video_url") || "/videos/hijab-lookbook.mp4";
    }
    return "/videos/hijab-lookbook.mp4";
  });
  const [isUploadingHeroVideo, setIsUploadingHeroVideo] = useState(false);

  // Product Reviews Management
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [showProductReviews, setShowProductReviews] = useState<boolean>(true);
  const [revProductId, setRevProductId] = useState<string>("NR-201");
  const [revName, setRevName] = useState<string>("");
  const [revLocation, setRevLocation] = useState<string>("Dhaka");
  const [revRating, setRevRating] = useState<number>(5);
  const [revComment, setRevComment] = useState<string>("");
  const [isSavingReview, setIsSavingReview] = useState<boolean>(false);

  // WhatsApp, Facebook Pixel & Pathao Settings
  const [storeName, setStoreName] = useState<string>("NR Fashion");
  const [storeLogoUrl, setStoreLogoUrl] = useState<string>("/logo.jpg");
  const [announcementText, setAnnouncementText] = useState<string>(
    "Complimentary Nationwide Delivery Over ৳5,000"
  );
  const [freeDeliveryThreshold, setFreeDeliveryThreshold] = useState<string>("5000");
  const [storeAddress, setStoreAddress] = useState<string>("Dhaka, Bangladesh");
  const [heroBadge, setHeroBadge] = useState<string>("Spring / Eid 2026 Collection");
  const [heroTitle, setHeroTitle] = useState<string>("Modest Elegance &");
  const [heroHighlight, setHeroHighlight] = useState<string>("Designer Collections.");
  const [heroDescription, setHeroDescription] = useState<string>(
    "Explore authentic Malaysian readymade hijabs, full-coverage slab cotton khimars, exquisite Indian 3-pieces, Joypuri print suits, and trending co-ord sets."
  );
  const [heroPosterUrl, setHeroPosterUrl] = useState<string>("/videos/hijab-lookbook-poster.jpg");
  const [heroOfferImage1, setHeroOfferImage1] = useState<string>("/products/indian-joypuri-221.jpg");
  const [heroOfferImage2, setHeroOfferImage2] = useState<string>("/products/hijab-102.jpg");
  const [uploadingImageFor, setUploadingImageFor] = useState<
    "product-new" | "product-edit" | "logo" | "poster" | "offer1" | "offer2" | "promo" | null
  >(null);

  // Promotional Poster Banners (2-3+ sections shown on Storefront)
  const [promoBanners, setPromoBanners] = useState<PromoBannerItem[]>([]);
  const [promoTitle, setPromoTitle] = useState("");
  const [promoSubtitle, setPromoSubtitle] = useState("");
  const [promoBadge, setPromoBadge] = useState("Eid Special Offer");
  const [promoImageUrl, setPromoImageUrl] = useState("/products/indian-joypuri-221.jpg");
  const [promoLinkUrl, setPromoLinkUrl] = useState("#collection");
  const [promoBtnText, setPromoBtnText] = useState("Shop Offer");

  // Filters for Best Sellers & Reviews
  const [bestSellerSearch, setBestSellerSearch] = useState("");
  const [reviewSearch, setReviewSearch] = useState("");

  // Customer Performance / Fraud Check Modal
  const [customerCheckModal, setCustomerCheckModal] = useState<{
    phone: string;
    customerName: string;
    loading: boolean;
    data?: {
      localStats: {
        total: number;
        delivered: number;
        confirmedOrShipped: number;
        pending: number;
        cancelledOrReturned: number;
        successRate: number;
      };
      courierCheck: {
        source: string;
        totalParcels?: number;
        delivered?: number;
        cancelled?: number;
        note?: string;
      };
      riskLevel: string;
      recentOrders: {
        id: string;
        status: string;
        courier: string;
        trackingId: string | null;
        price: number;
        date: string;
      }[];
    };
    error?: string;
  } | null>(null);

  const [whatsappNumber, setWhatsappNumber] = useState<string>("+880 1679-352270");
  const [facebookPixelId, setFacebookPixelId] = useState<string>("");
  const [facebookCapiToken, setFacebookCapiToken] = useState<string>("");
  const [pathaoClientId, setPathaoClientId] = useState<string>("");
  const [pathaoClientSecret, setPathaoClientSecret] = useState<string>("");
  const [pathaoUsername, setPathaoUsername] = useState<string>("");
  const [pathaoPassword, setPathaoPassword] = useState<string>("");
  const [pathaoStoreId, setPathaoStoreId] = useState<string>("");
  const [pathaoEnv, setPathaoEnv] = useState<"sandbox" | "live">("sandbox");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/admin/bootstrap", { cache: "no-store" });
        if (res.ok && !cancelled) {
          const payload = await res.json();
          if (Array.isArray(payload.products)) setProducts(payload.products);
          if (Array.isArray(payload.matrixStock)) setMatrixStock(payload.matrixStock);
          if (Array.isArray(payload.orders)) setOrders(payload.orders);
          if (Array.isArray(payload.customers)) setCustomers(payload.customers);
          if (Array.isArray(payload.coupons)) setCoupons(payload.coupons);
          if (Array.isArray(payload.expenses)) setExpenses(payload.expenses);
          if (Array.isArray(payload.fabrics)) setFabrics(payload.fabrics);
          if (Array.isArray(payload.batches)) setBatches(payload.batches);
          if (Array.isArray(payload.activityLogs)) setActivityLogs(payload.activityLogs);
          if (Array.isArray(payload.reviews)) setReviews(payload.reviews);
          if (payload.settings) {
            setDeliveryInside(payload.settings.deliveryInside || "80");
            setDeliveryOutside(payload.settings.deliveryOutside || "150");
            setSupportPhone(payload.settings.supportPhone || "+880 1679-352270");
            setSteadfastApiKey(payload.settings.steadfastKey || "");
            setSteadfastSecretKey(payload.settings.steadfastSecret || "");
            if (payload.settings.heroVideoUrl) {
              setHeroVideoUrl(payload.settings.heroVideoUrl);
            }
            if (typeof payload.settings.showProductReviews === "boolean") {
              setShowProductReviews(payload.settings.showProductReviews);
            }
            if (payload.settings.storeName) setStoreName(payload.settings.storeName);
            if (payload.settings.storeLogoUrl) setStoreLogoUrl(payload.settings.storeLogoUrl);
            if (payload.settings.announcementText) setAnnouncementText(payload.settings.announcementText);
            if (payload.settings.freeDeliveryThreshold) setFreeDeliveryThreshold(String(payload.settings.freeDeliveryThreshold));
            if (payload.settings.storeAddress) setStoreAddress(payload.settings.storeAddress);
            if (payload.settings.heroBadge) setHeroBadge(payload.settings.heroBadge);
            if (payload.settings.heroTitle) setHeroTitle(payload.settings.heroTitle);
            if (payload.settings.heroHighlight) setHeroHighlight(payload.settings.heroHighlight);
            if (payload.settings.heroDescription) setHeroDescription(payload.settings.heroDescription);
            if (payload.settings.heroPosterUrl) setHeroPosterUrl(payload.settings.heroPosterUrl);
            if (payload.settings.heroOfferImage1) setHeroOfferImage1(payload.settings.heroOfferImage1);
            if (payload.settings.heroOfferImage2) setHeroOfferImage2(payload.settings.heroOfferImage2);
            if (payload.settings.whatsappNumber) {
              setWhatsappNumber(payload.settings.whatsappNumber);
            }
            if (payload.settings.facebookPixelId !== undefined) {
              setFacebookPixelId(payload.settings.facebookPixelId || "");
            }
            if (payload.settings.facebookCapiToken !== undefined) {
              setFacebookCapiToken(payload.settings.facebookCapiToken || "");
            }
            if (payload.settings.pathaoClientId !== undefined) {
              setPathaoClientId(payload.settings.pathaoClientId || "");
            }
            if (payload.settings.pathaoClientSecret !== undefined) {
              setPathaoClientSecret(payload.settings.pathaoClientSecret || "");
            }
            if (payload.settings.pathaoUsername !== undefined) {
              setPathaoUsername(payload.settings.pathaoUsername || "");
            }
            if (payload.settings.pathaoPassword !== undefined) {
              setPathaoPassword(payload.settings.pathaoPassword || "");
            }
            if (payload.settings.pathaoStoreId !== undefined) {
              setPathaoStoreId(payload.settings.pathaoStoreId || "");
            }
            if (payload.settings.pathaoEnv === "live" || payload.settings.pathaoEnv === "sandbox") {
              setPathaoEnv(payload.settings.pathaoEnv);
            }
            if (Array.isArray(payload.settings.customCategories) && payload.settings.customCategories.length > 0) {
              setCustomCategories(payload.settings.customCategories);
            }
            if (Array.isArray(payload.settings.promoBanners)) {
              setPromoBanners(payload.settings.promoBanners);
            }
          }
          setTimeout(() => {
            if (!cancelled) {
              dbHydrated.current = true;
            }
          }, 350);
        }
      } catch {
        // NEVER mark dbHydrated=true on failed bootstrap, otherwise stale state would overwrite MySQL!
        dbHydrated.current = false;
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const uploadImageFile = async (
    file: File,
    target: "product-new" | "product-edit" | "logo" | "poster" | "offer1" | "offer2" | "promo"
  ): Promise<string | null> => {
    setUploadingImageFor(target);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload-image", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        showToast(data.error || "Image upload failed");
        return null;
      }
      showToast("Image uploaded!");
      return data.url as string;
    } catch {
      showToast("Image upload failed.");
      return null;
    } finally {
      setUploadingImageFor(null);
    }
  };

  const buildSettingsPayload = (overrides: Record<string, unknown> = {}) => ({
    storeName,
    storeLogoUrl,
    announcementText,
    freeDeliveryThreshold,
    storeAddress,
    heroBadge,
    heroTitle,
    heroHighlight,
    heroDescription,
    heroPosterUrl,
    heroOfferImage1,
    heroOfferImage2,
    deliveryInside,
    deliveryOutside,
    supportPhone,
    whatsappNumber,
    facebookPixelId,
    facebookCapiToken,
    steadfastKey: steadfastApiKey,
    steadfastSecret: steadfastSecretKey,
    pathaoClientId,
    pathaoClientSecret,
    pathaoUsername,
    pathaoPassword,
    pathaoStoreId,
    pathaoEnv,
    heroVideoUrl,
    showProductReviews,
    customCategories,
    promoBanners,
    ...overrides,
  });

  const handleSavePromoBanners = async (nextBanners: PromoBannerItem[]) => {
    setPromoBanners(nextBanners);
    try {
      await fetch("/api/admin/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "settings",
          data: buildSettingsPayload({ promoBanners: nextBanners }),
        }),
      });
      showToast("Promotional Banners saved & live on Storefront!");
    } catch {}
  };

  const handleCheckCustomerPerformance = async (phone: string, customerName: string) => {
    setCustomerCheckModal({ phone, customerName, loading: true });
    try {
      const res = await fetch("/api/courier/customer-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCustomerCheckModal({
          phone,
          customerName,
          loading: false,
          error: data.error || "Check failed",
        });
        return;
      }
      setCustomerCheckModal({ phone, customerName, loading: false, data });
    } catch {
      setCustomerCheckModal({
        phone,
        customerName,
        loading: false,
        error: "Network error while checking customer.",
      });
    }
  };

  const handleSaveCategories = async (nextCats: CustomCategoryItem[]) => {
    setCustomCategories(nextCats);
    try {
      await fetch("/api/admin/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "settings",
          data: buildSettingsPayload({ customCategories: nextCats }),
        }),
      });
      showToast("Categories & Menus saved to MySQL!");
    } catch {}
  };

  const handleSaveSettings = async () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("nr_settings_delivery_inside", deliveryInside);
      localStorage.setItem("nr_settings_delivery_outside", deliveryOutside);
      localStorage.setItem("nr_settings_support_phone", supportPhone);
      localStorage.setItem("nr_settings_steadfast_key", steadfastApiKey);
      localStorage.setItem("nr_settings_steadfast_secret", steadfastSecretKey);
      localStorage.setItem("nr_settings_hero_video_url", heroVideoUrl);
    }
    try {
      await fetch("/api/admin/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "settings",
          data: buildSettingsPayload(),
        }),
      });
    } catch {}
    showToast("All Store, Pixel & Courier settings saved to MySQL!");
  };

  const handleUploadHeroVideo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingHeroVideo(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload-video", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        showToast(data.error || "Video upload failed");
        return;
      }
      setHeroVideoUrl(data.url);
      if (typeof window !== "undefined") {
        localStorage.setItem("nr_settings_hero_video_url", data.url);
      }
      await fetch("/api/admin/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "settings",
          data: buildSettingsPayload({ heroVideoUrl: data.url }),
        }),
      });
      showToast("Hero background video uploaded & saved!");
    } catch {
      showToast("Upload failed. Please try again.");
    } finally {
      setIsUploadingHeroVideo(false);
      e.target.value = "";
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      const raw = localStorage.getItem("nr_admin_session");
      if (!raw) {
        router.push("/admin/login");
      } else {
        try {
          const parsedSess = JSON.parse(raw) as AdminSession;
          setSession(parsedSess);
          const mappedRole: AdminRole =
            parsedSess.role === "Owner & Super Admin" || parsedSess.role === "Super Admin"
              ? "Super Admin"
              : parsedSess.role === "Owner"
              ? "Owner"
              : parsedSess.role === "Dispatch Staff"
              ? "Dispatch Staff"
              : parsedSess.role === "Order Moderator"
              ? "Order Moderator"
              : "Super Admin";
          setStaffRole(mappedRole);
          if (mappedRole === "Dispatch Staff" || mappedRole === "Order Moderator") {
            setActiveTab("orders");
          }
        } catch {
          router.push("/admin/login");
        }
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [router]);

  const loadTeamMembers = async () => {
    setTeamLoading(true);
    try {
      const res = await fetch("/api/admin/team", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.members)) setTeamMembers(data.members);
      }
    } catch {} finally {
      setTeamLoading(false);
    }
  };

  useEffect(() => {
    if (session) {
      loadTeamMembers();
    }
  }, [session]);

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaffName.trim() || !newStaffEmail.trim() || newStaffPassword.length < 6) {
      showToast("Name, email & password (min 6 chars) required");
      return;
    }
    try {
      const res = await fetch("/api/admin/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newStaffName.trim(),
          email: newStaffEmail.trim(),
          password: newStaffPassword,
          role: newStaffRole,
          permissions: newStaffPerms.length > 0 ? newStaffPerms : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to add team member");
        return;
      }
      setNewStaffName("");
      setNewStaffEmail("");
      setNewStaffPassword("");
      setNewStaffPerms([]);
      await loadTeamMembers();
      showToast(`Added ${data.member.name} (${data.member.role})`);
      logActivity(`Added team member ${data.member.name} as ${data.member.role}`);
    } catch {
      showToast("Failed to add team member");
    }
  };

  const handleUpdateStaff = async (
    id: string,
    updates: { role?: AdminRole; isActive?: boolean; password?: string; permissions?: string[] }
  ) => {
    try {
      const res = await fetch("/api/admin/team", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...updates }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Update failed");
        return;
      }
      await loadTeamMembers();
      showToast("Staff access updated!");
    } catch {
      showToast("Update failed");
    }
  };

  const handleDeleteStaff = async (id: string, name: string) => {
    if (!confirm(`Remove "${name}" from admin access?`)) return;
    try {
      const res = await fetch(`/api/admin/team?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Cannot remove member");
        return;
      }
      await loadTeamMembers();
      showToast(`Removed ${name}`);
      logActivity(`Removed team member ${name}`);
    } catch {
      showToast("Failed to remove member");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("nr_admin_session");
    router.push("/admin/login");
  };

  const activeProduct = products.find((p) => p.id === selectedProductId) || products[0];

  const getVariantStock = (size: string, length: string): VariantMatrixItem => {
    const found = matrixStock.find(
      (m) =>
        m.productId === selectedProductId &&
        m.color === selectedColor &&
        m.size === size &&
        m.length === length
    );
    if (found) return found;

    return {
      id: `${selectedProductId}-${selectedColor.substring(0, 3).toUpperCase()}-${size}-${length.replace('"', "")}`,
      productId: selectedProductId,
      color: selectedColor,
      size,
      length,
      stock: 5,
      preOrderAllowed: true,
      minThreshold: 3,
    };
  };

  const handleAdjustStock = (size: string, length: string, delta: number) => {
    const existing = matrixStock.find(
      (m) =>
        m.productId === selectedProductId &&
        m.color === selectedColor &&
        m.size === size &&
        m.length === length
    );

    let actualDelta = delta;
    if (existing) {
      const updatedStock = Math.max(0, existing.stock + delta);
      actualDelta = updatedStock - existing.stock;
      setMatrixStock(
        matrixStock.map((m) =>
          m.id === existing.id ? { ...m, stock: updatedStock } : m
        )
      );
    } else {
      const newVal = Math.max(0, 5 + delta);
      actualDelta = newVal - 5;
      const newItem: VariantMatrixItem = {
        id: `${selectedProductId}-${selectedColor.substring(0, 3).toUpperCase()}-${size}-${length.replace('"', "")}`,
        productId: selectedProductId,
        color: selectedColor,
        size,
        length,
        stock: newVal,
        preOrderAllowed: true,
        minThreshold: 3,
      };
      setMatrixStock([...matrixStock, newItem]);
    }

    if (actualDelta !== 0) {
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id === selectedProductId) {
            const nextTotal = Math.max(0, p.stock + actualDelta);
            return {
              ...p,
              stock: nextTotal,
              status: nextTotal === 0 ? "Out of Stock" : nextTotal <= 15 ? "Low Stock" : "In Stock",
            };
          }
          return p;
        })
      );
    }

    showToast(`Updated & synced: Size ${size} / ${length}`);
  };

  const handleDirectStockChange = (size: string, length: string, newStock: number) => {
    const existing = matrixStock.find(
      (m) =>
        m.productId === selectedProductId &&
        m.color === selectedColor &&
        m.size === size &&
        m.length === length
    );

    const oldVal = existing ? existing.stock : 5;
    const actualDelta = newStock - oldVal;

    if (existing) {
      setMatrixStock(
        matrixStock.map((m) =>
          m.id === existing.id ? { ...m, stock: newStock } : m
        )
      );
    } else {
      const newItem: VariantMatrixItem = {
        id: `${selectedProductId}-${selectedColor.substring(0, 3).toUpperCase()}-${size}-${length.replace('"', "")}`,
        productId: selectedProductId,
        color: selectedColor,
        size,
        length,
        stock: newStock,
        preOrderAllowed: true,
        minThreshold: 3,
      };
      setMatrixStock([...matrixStock, newItem]);
    }

    if (actualDelta !== 0) {
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id === selectedProductId) {
            const nextTotal = Math.max(0, p.stock + actualDelta);
            return {
              ...p,
              stock: nextTotal,
              status: nextTotal === 0 ? "Out of Stock" : nextTotal <= 15 ? "Low Stock" : "In Stock",
            };
          }
          return p;
        })
      );
    }

    showToast(`Stock set: Size ${size} / ${length} = ${newStock}`);
  };

  const handleTogglePreOrder = (size: string, length: string) => {
    const existing = matrixStock.find(
      (m) =>
        m.productId === selectedProductId &&
        m.color === selectedColor &&
        m.size === size &&
        m.length === length
    );

    if (existing) {
      setMatrixStock(
        matrixStock.map((m) =>
          m.id === existing.id ? { ...m, preOrderAllowed: !m.preOrderAllowed } : m
        )
      );
    } else {
      const newItem: VariantMatrixItem = {
        id: `${selectedProductId}-${selectedColor.substring(0, 3).toUpperCase()}-${size}-${length.replace('"', "")}`,
        productId: selectedProductId,
        color: selectedColor,
        size,
        length,
        stock: 0,
        preOrderAllowed: true,
        minThreshold: 3,
      };
      setMatrixStock([...matrixStock, newItem]);
    }
  };

  const productionAlerts = matrixStock
    .filter((item) => item.stock <= Math.max(item.minThreshold, 4))
    .sort((a, b) => a.stock - b.stock);

  const handleQuickRestock = (id: string, amount = 10) => {
    const target = matrixStock.find((m) => m.id === id);
    setMatrixStock(
      matrixStock.map((m) => (m.id === id ? { ...m, stock: m.stock + amount } : m))
    );
    if (target) {
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id === target.productId) {
            const nextStock = p.stock + amount;
            return { ...p, stock: nextStock, status: nextStock > 15 ? "In Stock" : "Low Stock" };
          }
          return p;
        })
      );
      logActivity(`Restocked +${amount} pcs (${target.color} • Size ${target.size} • ${target.length})`);
    }
    showToast(`Restocked +${amount} pcs & synced to catalog!`);
  };

  const handleBookPathao = async (orderId: string) => {
    const ord = orders.find((o) => o.id === orderId);
    if (!ord) return;
    try {
      const codDue = Math.max(0, ord.price + (ord.deliveryCharge || 0) - (ord.advancePaid || 0));
      const res = await fetch("/api/courier/pathao", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: ord.id,
          recipientName: ord.customerName,
          recipientPhone: ord.phone,
          recipientAddress: ord.address,
          city: ord.city,
          itemQuantity: ord.quantity || 1,
          amountToCollect: codDue,
          itemDescription: ord.item,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Pathao booking failed");
        return;
      }
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: "Shipped",
                courier: "Pathao Courier",
                trackingId: data.trackingId,
                consignmentId: data.consignmentId,
              }
            : o
        )
      );
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({
          ...selectedOrder,
          status: "Shipped",
          courier: "Pathao Courier",
          trackingId: data.trackingId,
          consignmentId: data.consignmentId,
        });
      }
      showToast(`Pathao Booked (${data.mode})! Tracking: ${data.trackingId}`);
      logActivity(`Booked ${orderId} with Pathao (${data.trackingId})`);
    } catch {
      showToast("Pathao API request failed.");
    }
  };

  const bestSellingStats = useMemo(() => {
    const statsMap = new Map<
      string,
      { product: Product; unitsSold: number; revenue: number; orderCount: number }
    >();
    for (const p of products) {
      statsMap.set(p.id, { product: p, unitsSold: 0, revenue: 0, orderCount: 0 });
    }
    for (const o of orders) {
      if (o.status === "Cancelled" || o.status === "Returned") continue;
      if (Array.isArray(o.lineItems) && o.lineItems.length > 0) {
        for (const li of o.lineItems) {
          const entry = statsMap.get(li.productId);
          if (entry) {
            entry.unitsSold += Number(li.quantity) || 1;
            entry.revenue += (Number(li.price) || 0) * (Number(li.quantity) || 1);
            entry.orderCount += 1;
          }
        }
      } else {
        const matched = products.find((p) =>
          o.item.toLowerCase().includes(p.name.toLowerCase().slice(0, 14))
        );
        if (matched) {
          const entry = statsMap.get(matched.id)!;
          entry.unitsSold += Number(o.quantity) || 1;
          entry.revenue += Number(o.price) || 0;
          entry.orderCount += 1;
        }
      }
    }
    return Array.from(statsMap.values()).sort(
      (a, b) =>
        b.unitsSold - a.unitsSold ||
        b.revenue - a.revenue ||
        (b.product.isBestSeller ? 1 : 0) - (a.product.isBestSeller ? 1 : 0)
    );
  }, [products, orders]);

  const handleBookCourier = (orderId: string, courierName = "Steadfast Courier") => {
    const trackingCode = makeRandomId("ST", 100000, 900000);
    const consignmentCode = makeRandomId("CID", 10000, 90000);
    setOrders(
      orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: "Shipped",
              courier: courierName,
              trackingId: trackingCode,
              consignmentId: consignmentCode,
            }
          : o
      )
    );
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder({
        ...selectedOrder,
        status: "Shipped",
        courier: courierName,
        trackingId: trackingCode,
        consignmentId: consignmentCode,
      });
    }
    showToast(`Booked with ${courierName}! Tracking: ${trackingCode}`);
  };

  const handleUpdateOrderStatus = (orderId: string, newStatus: Order["status"]) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    let updatedTracking: string | undefined = undefined;
    let updatedConsignment: string | undefined = undefined;
    if (newStatus === "Shipped") {
      updatedTracking = makeRandomId("ST", 100000, 900000);
      updatedConsignment = makeRandomId("CID", 10000, 90000);
    }

    // Auto-restock inventory if order transitions to Returned or Cancelled
    const isNowRestockable = newStatus === "Returned" || newStatus === "Cancelled";
    const wasAlreadyRestocked = targetOrder?.status === "Returned" || targetOrder?.status === "Cancelled";
    let restockedCount = 0;

    if (targetOrder && isNowRestockable && !wasAlreadyRestocked) {
      const prodRestockMap: Record<string, number> = {};

      if (targetOrder.lineItems && targetOrder.lineItems.length > 0) {
        targetOrder.lineItems.forEach((li) => {
          prodRestockMap[li.productId] = (prodRestockMap[li.productId] || 0) + (li.quantity || 1);
          restockedCount += li.quantity || 1;
        });

        setMatrixStock((prev) =>
          prev.map((m) => {
            const matchedLine = targetOrder.lineItems!.find(
              (li) =>
                li.productId === m.productId &&
                li.color === m.color &&
                li.size === m.size &&
                (!li.length || m.length === li.length)
            );
            if (matchedLine) {
              return { ...m, stock: m.stock + matchedLine.quantity };
            }
            return m;
          })
        );
      } else {
        const prod = products.find((p) => p.name === targetOrder.item);
        if (prod) {
          const qty = targetOrder.quantity || 1;
          prodRestockMap[prod.id] = qty;
          restockedCount += qty;
          setMatrixStock((prev) => {
            const idx = prev.findIndex((m) => m.productId === prod.id);
            if (idx === -1) return prev;
            return prev.map((m, i) => (i === idx ? { ...m, stock: m.stock + qty } : m));
          });
        }
      }

      if (Object.keys(prodRestockMap).length > 0) {
        setProducts((prev) =>
          prev.map((p) => {
            const add = prodRestockMap[p.id] || 0;
            if (add > 0) {
              const nextStock = p.stock + add;
              return { ...p, stock: nextStock, status: nextStock > 15 ? "In Stock" : "Low Stock" };
            }
            return p;
          })
        );
      }
    }

    setOrders(
      orders.map((o) => {
        if (o.id === orderId) {
          return {
            ...o,
            status: newStatus,
            trackingId: o.trackingId || updatedTracking,
            consignmentId: o.consignmentId || updatedConsignment,
          };
        }
        return o;
      })
    );

    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder({
        ...selectedOrder,
        status: newStatus,
        trackingId: selectedOrder.trackingId || updatedTracking,
        consignmentId: selectedOrder.consignmentId || updatedConsignment,
      });
    }

    if (isNowRestockable && !wasAlreadyRestocked && restockedCount > 0) {
      showToast(`Order #${orderId} marked ${newStatus} — +${restockedCount} pcs auto-restocked!`);
    } else {
      showToast(`Order #${orderId} marked as ${newStatus}`);
    }
  };

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrdCustomer.trim() || !newOrdPhone.trim()) {
      showToast("Customer Name and Phone are required");
      return;
    }
    if (newOrdItems.length === 0) {
      showToast("Please add at least 1 dress/hijab item");
      return;
    }

    const firstItem = newOrdItems[0];
    const totalQty = newOrdItems.reduce((sum, li) => sum + (li.quantity || 1), 0);
    const itemsSubtotal = newOrdItems.reduce((sum, li) => sum + li.price * (li.quantity || 1), 0);
    const tailoringCost = Number(newOrdTailoringFee) || 0;
    const totalOrderPrice = itemsSubtotal + tailoringCost;

    const prodName =
      newOrdItems.length === 1
        ? firstItem.name
        : `${firstItem.name} (+${newOrdItems.length - 1} more)`;

    const variantStr =
      newOrdItems.length === 1
        ? `Size: ${firstItem.size}${firstItem.length ? ` • Length: ${firstItem.length}` : ""} • ${firstItem.color}`
        : newOrdItems
            .map((li) => `${li.name} (${li.size}${li.length ? `/${li.length}` : ""}, ${li.color} ×${li.quantity})`)
            .join(" | ");

    const newId = makeRandomId("ORD", 1000, 9000);
    const cleanPhone = newOrdPhone.trim().replace(/\D/g, "");
    const existingCust = customers.find((c) => c.phone.replace(/\D/g, "") === cleanPhone);

    const calculatedRisk: "Trusted" | "First Timer" | "High COD Risk" =
      existingCust && existingCust.totalOrders >= 1
        ? "Trusted"
        : Number(newOrdAdvancePaid) >= 150
        ? "Trusted"
        : newOrdCity === "Outside Dhaka" && Number(newOrdAdvancePaid) === 0
        ? "High COD Risk"
        : "First Timer";

    const newOrderObj: Order = {
      id: newId,
      customerName: newOrdCustomer.trim(),
      phone: newOrdPhone.trim(),
      address: newOrdAddress.trim() || "Full delivery address on call",
      city: newOrdCity,
      item: prodName,
      variant: variantStr,
      quantity: totalQty,
      lineItems: newOrdItems,
      tailoringNote: newOrdTailoringNote.trim() || undefined,
      tailoringFee: tailoringCost > 0 ? tailoringCost : undefined,
      price: totalOrderPrice,
      deliveryCharge: newOrdDeliveryCharge,
      advancePaid: Number(newOrdAdvancePaid) || 0,
      paymentMethod: newOrdPaymentMethod,
      trxId: newOrdTrxId.trim() || undefined,
      status: "Pending",
      courier: "Steadfast Courier",
      source: newOrdSource,
      customerNotes: newOrdCustomerNotes.trim() || undefined,
      riskScore: calculatedRisk,
      date: makeTimeLabel(),
    };

    setOrders([newOrderObj, ...orders]);

    // Auto-update or register customer in Customer Directory
    if (existingCust) {
      const updatedSpent = existingCust.totalSpent + totalOrderPrice;
      const updatedOrders = existingCust.totalOrders + 1;
      const updatedTier = updatedSpent >= 10000 ? "VIP Platinum" : updatedOrders >= 2 ? "Gold Loyal" : "Regular";
      setCustomers(
        customers.map((c) =>
          c.id === existingCust.id
            ? {
                ...c,
                totalOrders: updatedOrders,
                totalSpent: updatedSpent,
                tier: updatedTier,
                lastOrderDate: "Today",
                address: newOrdAddress.trim() || c.address,
              }
            : c
        )
      );
    } else {
      const autoCust: Customer = {
        id: makeRandomId("CUST", 100, 900),
        name: newOrdCustomer.trim(),
        phone: newOrdPhone.trim(),
        address: newOrdAddress.trim() || "Address on file",
        city: newOrdCity,
        tier: "New Customer",
        totalOrders: 1,
        totalSpent: totalOrderPrice,
        lastOrderDate: "Today",
        preferredSize: firstItem.size,
        preferredLength: firstItem.length,
      };
      setCustomers((prev) => [autoCust, ...prev]);
    }

    // Automatically decrement inventory matrix & product catalog stock for ALL line items
    setMatrixStock((prev) =>
      prev.map((m) => {
        const matched = newOrdItems.find(
          (li) =>
            li.productId === m.productId &&
            li.color === m.color &&
            li.size === m.size &&
            (!li.length || m.length === li.length)
        );
        if (matched) {
          return { ...m, stock: Math.max(0, m.stock - (matched.quantity || 1)) };
        }
        return m;
      })
    );

    const prodDeductMap: Record<string, number> = {};
    newOrdItems.forEach((li) => {
      prodDeductMap[li.productId] = (prodDeductMap[li.productId] || 0) + (li.quantity || 1);
    });
    setProducts((prev) =>
      prev.map((p) => {
        const sub = prodDeductMap[p.id] || 0;
        if (sub > 0) {
          const nextStock = Math.max(0, p.stock - sub);
          return {
            ...p,
            stock: nextStock,
            status: nextStock === 0 ? "Out of Stock" : nextStock <= 15 ? "Low Stock" : "In Stock",
          };
        }
        return p;
      })
    );

    setIsCreateOrderModalOpen(false);
    // Reset inputs
    setNewOrdCustomer("");
    setNewOrdPhone("");
    setNewOrdAddress("");
    setNewOrdAdvancePaid(0);
    setNewOrdTrxId("");
    setNewOrdCustomerNotes("");
    setNewOrdTailoringNote("");
    setNewOrdTailoringFee(0);
    const defaultProd = products[0];
    setNewOrdItems([
      {
        productId: defaultProd?.id || "NR-221",
        name: defaultProd?.name || "Indian Joypuri 3pcs",
        color: defaultProd?.colors[0]?.name || "Joypuri Red & Mustard",
        size: defaultProd?.sizes[0] || "M (38-40)",
        length: defaultProd?.lengths?.[0],
        quantity: 1,
        price: defaultProd?.price || 3200,
      },
    ]);
    showToast(`Order #${newId} (${totalQty} pcs) created & stock synced!`);
    logActivity(`Created manual order #${newId} (${totalQty} pcs) for ${newOrdCustomer.trim()}`);
  };

  // Order Date Filter & Admin Pagination States
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
  const [orderDateFilter, setOrderDateFilter] = useState<"all" | "today" | "yesterday" | "month">("all");

  const resolveOrderItemVisual = (o: Order, li?: OrderLineItem) => {
    const targetName = (li?.name || o.item).replace(/\s*\(\+\d+\s*more\)$/i, "").trim().toLowerCase();
    const matchedProd =
      (li?.productId ? products.find((p) => p.id === li.productId) : undefined) ||
      products.find(
        (p) =>
          p.name.trim().toLowerCase() === targetName ||
          targetName.includes(p.name.trim().toLowerCase()) ||
          p.name.trim().toLowerCase().includes(targetName)
      );

    const colorNameTarget = (li?.color || "").trim().toLowerCase();
    const variantLower = (o.variant || "").toLowerCase();
    const matchedColor =
      matchedProd?.colors.find(
        (c) =>
          (colorNameTarget && c.name.trim().toLowerCase() === colorNameTarget) ||
          (!colorNameTarget && variantLower.includes(c.name.trim().toLowerCase()))
      ) || undefined;

    return {
      image: li?.image || matchedColor?.image || matchedProd?.image || "",
      colorName: li?.color || matchedColor?.name || "",
      colorHex: li?.colorHex || matchedColor?.hex || "",
      category: matchedProd?.category || "",
      sku: li?.productId || matchedProd?.id || "",
    };
  };
  const [productPage, setProductPage] = useState(1);
  const [productPerPage, setProductPerPage] = useState(10);
  const [orderPage, setOrderPage] = useState(1);
  const [orderPerPage, setOrderPerPage] = useState(10);

  const isOrderToday = (dateLabel: string) =>
    (dateLabel || "").toLowerCase().includes("today") || (dateLabel || "").toLowerCase().includes("just now");

  const isOrderYesterday = (dateLabel: string) =>
    (dateLabel || "").toLowerCase().includes("yesterday");

  const isOrderThisMonth = (dateLabel: string) => {
    const d = (dateLabel || "").toLowerCase();
    if (d.includes("today") || d.includes("yesterday") || d.includes("just now") || d.includes("day")) {
      return true;
    }
    const parsed = new Date(dateLabel);
    if (!Number.isNaN(parsed.getTime())) {
      const now = new Date();
      return parsed.getMonth() === now.getMonth() && parsed.getFullYear() === now.getFullYear();
    }
    return true;
  };

  const todaySalesSummary = useMemo(() => {
    const valid = orders.filter(
      (o) => o.status !== "Cancelled" && o.status !== "Returned" && isOrderToday(o.date)
    );
    return {
      count: valid.length,
      revenue: valid.reduce((s, o) => s + o.price, 0),
    };
  }, [orders]);

  const monthlySalesSummary = useMemo(() => {
    const valid = orders.filter(
      (o) => o.status !== "Cancelled" && o.status !== "Returned" && isOrderThisMonth(o.date)
    );
    return {
      count: valid.length,
      revenue: valid.reduce((s, o) => s + o.price, 0),
    };
  }, [orders]);

  const filteredProductsList = useMemo(() => {
    const q = productSearch.toLowerCase().trim();
    return products.filter((p) => {
      const matchesCat = productCategoryFilter === "All" || p.category === productCategoryFilter;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [products, productCategoryFilter, productSearch]);

  const productTotalPages = Math.max(1, Math.ceil(filteredProductsList.length / productPerPage));
  const safeProductPage = Math.min(productPage, productTotalPages);
  const paginatedProducts = useMemo(() => {
    const start = (safeProductPage - 1) * productPerPage;
    return filteredProductsList.slice(start, start + productPerPage);
  }, [filteredProductsList, safeProductPage, productPerPage]);

  const filteredOrders = useMemo(() => {
    const term = orderSearch.toLowerCase().trim();
    return orders.filter((o) => {
      const matchesStatus =
        orderFilterStatus === "All"
          ? true
          : orderFilterStatus === "High COD Risk"
          ? o.riskScore === "High COD Risk"
          : o.status === orderFilterStatus;
      const matchesDate =
        orderDateFilter === "all"
          ? true
          : orderDateFilter === "today"
          ? isOrderToday(o.date)
          : orderDateFilter === "yesterday"
          ? isOrderYesterday(o.date)
          : isOrderThisMonth(o.date);
      const matchesSearch =
        !term ||
        o.id.toLowerCase().includes(term) ||
        o.customerName.toLowerCase().includes(term) ||
        o.phone.includes(term) ||
        (o.trackingId && o.trackingId.toLowerCase().includes(term)) ||
        o.item.toLowerCase().includes(term) ||
        o.address.toLowerCase().includes(term);
      return matchesStatus && matchesDate && matchesSearch;
    });
  }, [orders, orderFilterStatus, orderDateFilter, orderSearch]);

  const orderTotalPages = Math.max(1, Math.ceil(filteredOrders.length / orderPerPage));
  const safeOrderPage = Math.min(orderPage, orderTotalPages);
  const paginatedOrders = useMemo(() => {
    const start = (safeOrderPage - 1) * orderPerPage;
    return filteredOrders.slice(start, start + orderPerPage);
  }, [filteredOrders, safeOrderPage, orderPerPage]);

  const filteredSalesSummary = useMemo(() => {
    const valid = filteredOrders.filter((o) => o.status !== "Cancelled" && o.status !== "Returned");
    return {
      count: valid.length,
      revenue: valid.reduce((s, o) => s + o.price, 0),
      codDue: valid.reduce((s, o) => s + Math.max(0, o.price + o.deliveryCharge - o.advancePaid), 0),
    };
  }, [filteredOrders]);

  const renderPaginationBar = (
    currentPage: number,
    totalPages: number,
    totalItems: number,
    perPage: number,
    onPageChange: (p: number) => void,
    onPerPageChange: (n: number) => void
  ) => {
    if (totalItems === 0) return null;
    const startIdx = (currentPage - 1) * perPage + 1;
    const endIdx = Math.min(totalItems, currentPage * perPage);
    return (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-white border border-sky-200/80 text-xs shadow-xs">
        <div className="flex flex-wrap items-center gap-2 text-slate-600">
          <span>
            Showing <strong className="text-slate-900">{startIdx}–{endIdx}</strong> of{" "}
            <strong className="text-slate-900">{totalItems}</strong> items
          </span>
          <select
            value={perPage}
            onChange={(e) => {
              onPerPageChange(Number(e.target.value));
              onPageChange(1);
            }}
            className="px-2 py-1 rounded-lg bg-slate-50 border border-sky-200 text-[11px] text-slate-800 cursor-pointer"
          >
            <option value={8}>8 / page</option>
            <option value={10}>10 / page</option>
            <option value={20}>20 / page</option>
            <option value={50}>50 / page</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            className="px-3 py-1.5 rounded-lg border border-sky-200 bg-slate-50 hover:bg-sky-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 font-medium cursor-pointer transition"
          >
            ← Prev
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter(
              (p) =>
                p === 1 ||
                p === totalPages ||
                Math.abs(p - currentPage) <= 1
            )
            .map((p, idx, arr) => (
              <React.Fragment key={p}>
                {idx > 0 && arr[idx - 1] !== p - 1 && (
                  <span className="px-1 text-slate-400">…</span>
                )}
                <button
                  type="button"
                  onClick={() => onPageChange(p)}
                  className={`min-w-[32px] px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                    p === currentPage
                      ? "bg-sky-600 text-white shadow-xs"
                      : "bg-white border border-sky-200 text-slate-700 hover:bg-sky-50"
                  }`}
                >
                  {p}
                </button>
              </React.Fragment>
            ))}
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            className="px-3 py-1.5 rounded-lg border border-sky-200 bg-slate-50 hover:bg-sky-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 font-medium cursor-pointer transition"
          >
            Next →
          </button>
        </div>
      </div>
    );
  };

  if (!session) {
    return (
      <div className="min-h-screen bg-[#0e0c0a] flex items-center justify-center text-stone-300">
        <div className="w-5 h-5 border-2 border-[#c5a880] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  interface NavItem {
    id: "overview" | "best_sellers" | "inventory" | "products" | "categories" | "promo_banners" | "orders" | "customers" | "finance" | "production" | "coupons" | "reviews" | "team" | "settings";
    label: string;
    icon: React.ElementType;
    badge?: string | null;
    count?: number;
  }

  // Navigation Items list for desktop & mobile drawer
  const allNavItems: NavItem[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "best_sellers", label: "Best Sellers", icon: Award },
    { id: "inventory", label: "Inventory Matrix", icon: Layers, badge: productionAlerts.length > 0 ? `${productionAlerts.length}` : null },
    { id: "products", label: "Products & Catalog", icon: Package, count: products.length },
    { id: "categories", label: "Categories & Menus", icon: FolderTree, count: customCategories.length },
    { id: "promo_banners", label: "Promo Banners", icon: Sparkles, count: promoBanners.filter((b) => b.active).length },
    { id: "orders", label: "Orders & Dispatch", icon: ShoppingBag, count: orders.length },
    { id: "customers", label: "Customers", icon: Users },
    { id: "finance", label: "Finance & Profit", icon: Wallet },
    { id: "production", label: "Karigor & Production", icon: Scissors, count: batches.filter(b => b.status !== "Ready").length },
    { id: "coupons", label: "Coupons", icon: Tag },
    { id: "reviews", label: "Reviews", icon: Star, count: reviews.length },
    { id: "team", label: "Team & Access", icon: ShieldCheck, count: teamMembers.length },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const isRootSuperAdmin =
    session?.role === "Owner & Super Admin" ||
    session?.role === "Super Admin" ||
    session?.email === "admin@nrfashionbd.com";

  const navItems = allNavItems.filter((item) => {
    if (staffRole === "Super Admin") return true;
    if (staffRole === "Owner") return item.id !== "team";
    if (Array.isArray(session?.permissions) && session.permissions.length > 0) {
      return session.permissions.includes(item.id);
    }
    if (staffRole === "Order Moderator") {
      return ["overview", "orders", "customers", "reviews"].includes(item.id);
    }
    return ["orders", "inventory", "production"].includes(item.id);
  });

  return (
    <div
      className={
        adminTheme === "light"
          ? "admin-sky-theme min-h-screen bg-gradient-to-br from-[#F0F9FF] via-[#FFFFFF] to-[#FFFBEB] text-slate-900 flex font-sans selection:bg-sky-200 selection:text-slate-900 overflow-x-hidden"
          : "min-h-screen bg-[#0d0c0a] text-stone-100 flex font-sans selection:bg-[#c5a880] selection:text-black overflow-x-hidden"
      }
    >
      {/* 1. DESKTOP SIDEBAR */}
      <aside className="w-64 border-r border-sky-200/90 bg-white/95 flex flex-col justify-between shrink-0 hidden md:flex shadow-xs">
        <div>
          {/* Brand */}
          <div className="p-6 border-b border-sky-100">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 via-sky-600 to-[#D4AF37] flex items-center justify-center text-white shadow-md">
                <Crown className="w-4 h-4" />
              </div>
              <div>
                <h1 className="font-serif font-semibold tracking-tight text-base text-slate-900">
                  NR Fashion
                </h1>
                <p className="text-[10px] text-sky-700 uppercase tracking-widest font-semibold">
                  Sky &amp; Gold Admin
                </p>
              </div>
            </div>
          </div>

          {/* Desktop Nav Items */}
          <nav className="p-3.5 space-y-1 text-xs sm:text-sm">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as typeof activeTab)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition cursor-pointer ${
                    isActive
                      ? "bg-gradient-to-r from-sky-600 to-sky-500 text-white shadow-sm font-medium"
                      : "text-slate-600 hover:text-slate-900 hover:bg-sky-50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? "text-[#FDE68A]" : "text-sky-600"}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200">
                      {item.badge}
                    </span>
                  )}
                  {item.count !== undefined && !item.badge && (
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                        isActive
                          ? "bg-white/20 border-white/30 text-white"
                          : "bg-sky-50 border-sky-200 text-sky-700"
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Profile & Logout */}
        <div className="p-4 border-t border-stone-800/70">
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-stone-900/70 border border-stone-800">
            <div>
              <p className="text-xs font-medium text-stone-200">{session.user}</p>
              <p className="text-[10px] text-[#c5a880]">{session.email}</p>
            </div>
            <button
              onClick={handleLogout}
              title="Logout"
              className="p-1.5 text-stone-400 hover:text-red-400 hover:bg-stone-800 rounded-lg transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* 2. MOBILE NAVIGATION DRAWER */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden bg-black/80 backdrop-blur-sm flex">
          <div className="w-72 bg-stone-950 border-r border-stone-800 h-full p-6 flex flex-col justify-between animate-slideIn">
            <div>
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-6 border-b border-stone-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#c5a880] to-[#d4af37] flex items-center justify-center text-stone-950">
                    <Crown className="w-4 h-4" />
                  </div>
                  <span className="font-serif font-medium text-base text-stone-100">NR Fashion</span>
                </div>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-stone-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Mobile Nav Links */}
              <nav className="py-4 space-y-1.5 text-xs">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id as typeof activeTab);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition ${
                        isActive
                          ? "bg-[#c5a880]/15 text-[#e2c9a2] border border-[#c5a880]/30 font-medium"
                          : "text-stone-400 hover:text-stone-200 hover:bg-stone-900"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4 text-[#c5a880]" />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Mobile Role Switcher & Logout */}
            <div className="pt-4 border-t border-stone-800 space-y-2.5">
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-stone-900 border border-stone-800 text-xs">
                <span className="text-stone-400 flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-[#c5a880]" />
                  <span>Role:</span>
                </span>
                <select
                  value={staffRole}
                  disabled={!isRootSuperAdmin}
                  onChange={(e) => {
                    const nextRole = e.target.value as AdminRole;
                    setStaffRole(nextRole);
                    if (nextRole === "Order Moderator" && !["overview", "orders", "customers", "reviews"].includes(activeTab)) {
                      setActiveTab("orders");
                    } else if (nextRole === "Dispatch Staff" && !["orders", "inventory", "production"].includes(activeTab)) {
                      setActiveTab("orders");
                    } else if (nextRole === "Owner" && activeTab === "team") {
                      setActiveTab("overview");
                    }
                    showToast(`Switched view to ${nextRole}`);
                    setIsMobileMenuOpen(false);
                  }}
                  className="bg-transparent text-stone-100 font-medium focus:outline-none cursor-pointer disabled:opacity-75"
                >
                  <option value="Super Admin" className="bg-stone-950">Super Admin</option>
                  <option value="Owner" className="bg-stone-950">Owner</option>
                  <option value="Order Moderator" className="bg-stone-950">Order Moderator</option>
                  <option value="Dispatch Staff" className="bg-stone-950">Dispatch Staff</option>
                </select>
              </div>

              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-950/40 border border-red-900/40 text-red-300 text-xs font-medium"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          <div className="flex-1" onClick={() => setIsMobileMenuOpen(false)} />
        </div>
      )}

      
      {/* 3. MAIN WORKSPACE */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Navbar */}
        <header className="h-16 border-b border-stone-800/80 bg-stone-950/80 backdrop-blur-md px-3 sm:px-6 flex items-center justify-between gap-2 sticky top-0 z-30">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            {/* Mobile Hamburger Toggle Button */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 rounded-xl bg-stone-900 border border-stone-800 text-stone-300 hover:text-stone-100 md:hidden cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>

            <h2 className="text-xs sm:text-base font-serif font-medium text-stone-100 truncate">
              {activeTab === "overview" && "Dashboard Overview"}
              {activeTab === "best_sellers" && "Best-Selling Products"}
              {activeTab === "inventory" && "Multi-Variant Inventory Matrix"}
              {activeTab === "products" && "Products & Catalog"}
              {activeTab === "categories" && "Categories & Main/Sub Menus"}
              {activeTab === "promo_banners" && "Promotional Poster Banners"}
              {activeTab === "orders" && "Orders & Courier Dispatch"}
              {activeTab === "customers" && "Registered Customer List"}
              {activeTab === "finance" && "Finance, Profit & COD Settlement"}
              {activeTab === "production" && "Karigor Tailoring & Fabric Rolls"}
              {activeTab === "coupons" && "Discount Coupons & Promo Codes"}
              {activeTab === "reviews" && "Product Reviews & Ratings"}
              {activeTab === "team" && "Super Admin • Team & Access Control"}
              {activeTab === "settings" && "Store & Delivery Charges"}
            </h2>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {toastMessage && (
              <span className="text-[11px] sm:text-xs text-emerald-400 bg-emerald-950/80 border border-emerald-800/60 px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-lg shadow-emerald-950/30">
                <Check className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{toastMessage}</span>
                <span className="sm:hidden">Saved</span>
              </span>
            )}

            {/* Staff Role Switcher (Super Admin can preview any role; staff locked to assigned role) */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-stone-900 border border-stone-800 text-[11px]">
              <UserCheck className="w-3.5 h-3.5 text-[#c5a880]" />
              <select
                value={staffRole}
                disabled={!isRootSuperAdmin}
                onChange={(e) => {
                  const nextRole = e.target.value as AdminRole;
                  setStaffRole(nextRole);
                  if (nextRole === "Order Moderator" && !["overview", "orders", "customers", "reviews"].includes(activeTab)) {
                    setActiveTab("orders");
                  } else if (nextRole === "Dispatch Staff" && !["orders", "inventory", "production"].includes(activeTab)) {
                    setActiveTab("orders");
                  } else if (nextRole === "Owner" && activeTab === "team") {
                    setActiveTab("overview");
                  }
                  showToast(`Switched view to ${nextRole}`);
                }}
                className="bg-transparent text-stone-200 font-medium focus:outline-none cursor-pointer disabled:opacity-80"
                title={isRootSuperAdmin ? "Switch Team Role Permission View" : "Assigned Staff Role"}
              >
                <option value="Super Admin" className="bg-stone-950">Role: Super Admin</option>
                <option value="Owner" className="bg-stone-950">Role: Owner</option>
                <option value="Order Moderator" className="bg-stone-950">Role: Order Moderator</option>
                <option value="Dispatch Staff" className="bg-stone-950">Role: Dispatch Staff</option>
              </select>
            </div>

            {/* Activity Audit Log Button */}
            <button
              type="button"
              onClick={() => setIsActivityModalOpen(true)}
              className="p-2 rounded-xl bg-stone-900 border border-stone-800 hover:bg-stone-800 text-stone-300 hover:text-[#e2c9a2] transition cursor-pointer relative"
              title="Team Activity & Audit Log"
            >
              <History className="w-4 h-4" />
              {activityLogs.length > 0 && (
                <span className="w-2 h-2 rounded-full bg-[#c5a880] absolute top-1.5 right-1.5" />
              )}
            </button>

            {/* Light / Night Mode Toggle */}
            <button
              type="button"
              onClick={toggleAdminTheme}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-stone-900 border border-stone-800 hover:border-sky-400 text-xs font-medium transition cursor-pointer"
              title={adminTheme === "light" ? "Switch to Night Mode" : "Switch to Light Mode"}
            >
              {adminTheme === "light" ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-sky-600" />
                  <span className="hidden sm:inline text-slate-700">Night Mode</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline text-stone-200">Light Mode</span>
                </>
              )}
            </button>

            {/* Open Website Button */}
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-sky-600 to-sky-500 hover:brightness-105 text-white text-xs font-semibold shadow-sm transition whitespace-nowrap"
              title="Open Storefront Website"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Open Website</span>
              <span className="sm:hidden">Site</span>
            </a>

            {activeTab === "orders" && (
              <button
                onClick={() => setIsCreateOrderModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#c5a880] to-[#d4af37] text-stone-950 text-xs font-semibold flex items-center gap-1.5 shadow-md hover:brightness-105 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">+ Create Manual Order</span>
                <span className="sm:hidden">+ Order</span>
              </button>
            )}

            {activeTab === "products" && (
              <button
                onClick={() => setIsProductModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#c5a880] to-[#d4af37] text-stone-950 text-xs font-semibold flex items-center gap-1.5 shadow-md hover:brightness-105 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">+ Add Product</span>
                <span className="sm:hidden">Add</span>
              </button>
            )}

            {activeTab === "customers" && (
              <button
                onClick={() => setIsAddCustomerModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#c5a880] to-[#d4af37] text-stone-950 text-xs font-semibold flex items-center gap-1.5 shadow-md hover:brightness-105 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">+ Add Customer</span>
                <span className="sm:hidden">+ Customer</span>
              </button>
            )}

            {activeTab === "coupons" && (
              <button
                onClick={() => setIsCouponModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#c5a880] to-[#d4af37] text-stone-950 text-xs font-semibold flex items-center gap-1.5 shadow-md hover:brightness-105 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">+ Create Coupon</span>
                <span className="sm:hidden">New</span>
              </button>
            )}
          </div>
        </header>

        {/* 4. TAB WORKSPACES */}
        <div className="p-3 sm:p-5 lg:p-6 xl:p-8 space-y-6 w-full max-w-none">
          {/* TAB: INVENTORY & STOCK MATRIX */}
          {activeTab === "inventory" && (
            <div className="space-y-6">
              {/* Product Selector Header */}
              <div className="p-4 sm:p-6 rounded-2xl bg-stone-900/60 border border-stone-800/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#c5a880]/15 text-[#e2c9a2] border border-[#c5a880]/30 uppercase font-medium">
                      Multi-Variant Matrix Engine
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-serif font-medium text-stone-100">
                    Stock & Sizing Management per Color
                  </h3>
                  <p className="text-xs text-stone-400 mt-1 max-w-xl leading-relaxed">
                    Manage individual stock counts across every <strong>Body Size (S–XL)</strong> and <strong>Floor Length (50&quot;–58&quot;)</strong>. Set Pre-Order triggers when stock runs out.
                  </p>
                </div>

                {/* Product Dropdown Selector */}
                <div className="w-full sm:w-auto">
                  <label className="text-[11px] uppercase tracking-wider text-stone-400 font-medium block mb-1">
                    Select Dress to Manage
                  </label>
                  <select
                    value={selectedProductId}
                    onChange={(e) => {
                      setSelectedProductId(e.target.value);
                      const prod = products.find((p) => p.id === e.target.value);
                      if (prod && prod.colors.length > 0) {
                        setSelectedColor(prod.colors[0].name);
                      }
                    }}
                    className="w-full sm:min-w-[240px] px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-stone-200 text-xs focus:outline-none focus:border-[#c5a880] cursor-pointer"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.category})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Color Tabs */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
                <span className="text-xs text-stone-400 mr-1 font-medium shrink-0">Colors:</span>
                {activeProduct.colors.map((c) => {
                  const isActive = selectedColor === c.name;
                  return (
                    <button
                      key={c.name}
                      onClick={() => setSelectedColor(c.name)}
                      className={`px-3 py-1.5 rounded-xl text-xs flex items-center gap-2 cursor-pointer transition shrink-0 ${
                        isActive
                          ? "bg-stone-800 border border-[#c5a880] text-stone-100 font-medium shadow-sm"
                          : "bg-stone-900/80 border border-stone-800 text-stone-400 hover:text-stone-200"
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-stone-700 shrink-0"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* RESPONSIVE SPREADSHEET MATRIX TABLE WITH STICKY SIZE COLUMN */}
              <div className="p-4 sm:p-6 rounded-2xl bg-stone-900/60 border border-stone-800/80 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-800">
                  <div>
                    <div className="flex items-center flex-wrap gap-2">
                      <h4 className="font-serif font-medium text-stone-200 text-sm">
                        {activeProduct.name} — <span className="text-[#c5a880]">{selectedColor}</span> Stock Grid
                      </h4>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#c5a880]/15 text-[#e2c9a2] border border-[#c5a880]/30 font-mono">
                        {activeProduct.sizes.reduce(
                          (acc, sz) =>
                            acc +
                            (activeProduct.lengths || ["Standard"]).reduce(
                              (lAcc, ln) => lAcc + getVariantStock(sz, ln).stock,
                              0
                            ),
                          0
                        )}{" "}
                        pcs in {selectedColor}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      Touch [+] or [-] to update stock directly.
                    </p>
                  </div>

                  {/* Status Legend & Quick Restock Low */}
                  <div className="flex items-center flex-wrap gap-3 text-[11px]">
                    <div className="flex items-center gap-1.5 text-emerald-400">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span>Ready (5+)</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-amber-400">
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      <span>Low (1-4)</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-rose-400">
                      <span className="w-2 h-2 rounded-full bg-rose-500" />
                      <span>Out / Pre</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const lengthsList = activeProduct.lengths || ["Standard"];
                        let addedTotal = 0;
                        const updatedMatrix = [...matrixStock];

                        activeProduct.sizes.forEach((sz) => {
                          lengthsList.forEach((ln) => {
                            const idx = updatedMatrix.findIndex(
                              (m) =>
                                m.productId === selectedProductId &&
                                m.color === selectedColor &&
                                m.size === sz &&
                                m.length === ln
                            );
                            if (idx !== -1) {
                              if (updatedMatrix[idx].stock <= 4) {
                                updatedMatrix[idx] = { ...updatedMatrix[idx], stock: updatedMatrix[idx].stock + 5 };
                                addedTotal += 5;
                              }
                            } else {
                              updatedMatrix.push({
                                id: `${selectedProductId}-${selectedColor.substring(0, 3).toUpperCase()}-${sz}-${ln.replace('"', "")}`,
                                productId: selectedProductId,
                                color: selectedColor,
                                size: sz,
                                length: ln,
                                stock: 10,
                                preOrderAllowed: true,
                                minThreshold: 3,
                              });
                              addedTotal += 5;
                            }
                          });
                        });

                        if (addedTotal > 0) {
                          setMatrixStock(updatedMatrix);
                          setProducts((prev) =>
                            prev.map((p) => {
                              if (p.id === selectedProductId) {
                                const nextStock = p.stock + addedTotal;
                                return { ...p, stock: nextStock, status: nextStock > 15 ? "In Stock" : "Low Stock" };
                              }
                              return p;
                            })
                          );
                          showToast(`Restocked +5 pcs to all low/sold ${selectedColor} cells (+${addedTotal} pcs)!`);
                          logActivity(`Restocked +${addedTotal} pcs across low ${selectedColor} cells`);
                        } else {
                          showToast(`All ${selectedColor} cells already have 5+ stock!`);
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#c5a880]/15 hover:bg-[#c5a880]/25 text-[#e2c9a2] border border-[#c5a880]/30 text-[10px] font-semibold transition cursor-pointer"
                      title="Add +5 to every Low (1-4) or Sold (0) cell in this color"
                    >
                      +5 All Low
                    </button>
                  </div>
                </div>

                {/* Horizontal Scroll with Sticky First Column for Mobile */}
                <div className="overflow-x-auto relative rounded-xl border border-stone-800/60">
                  <table className="w-full text-xs text-stone-300 text-center border-collapse">
                    <thead>
                      <tr className="border-b border-stone-800 text-stone-400 bg-stone-950">
                        {/* STICKY FIRST COLUMN: Header */}
                        <th className="py-3 px-3 sm:px-4 text-left font-sans text-stone-200 font-medium sticky left-0 bg-stone-950 z-20 border-r border-stone-800 shadow-[2px_0_5px_rgba(0,0,0,0.5)] min-w-[90px] sm:min-w-[120px]">
                          Body Size
                        </th>
                        {(activeProduct.lengths || ["Standard"]).map((len) => (
                          <th key={len} className="py-3 px-3 sm:px-4 font-mono font-medium min-w-[110px] sm:min-w-[130px]">
                            {len}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-800/60">
                      {activeProduct.sizes.map((size) => {
                        const rowTotal = (activeProduct.lengths || ["Standard"]).reduce(
                          (sum, ln) => sum + getVariantStock(size, ln).stock,
                          0
                        );
                        return (
                        <tr key={size} className="hover:bg-stone-900/40 transition">
                          {/* STICKY FIRST COLUMN: Size Label + Row Total */}
                          <td className="py-3.5 px-3 sm:px-4 text-left font-medium text-stone-200 font-mono sticky left-0 bg-stone-950/95 z-10 border-r border-stone-800 shadow-[2px_0_5px_rgba(0,0,0,0.5)]">
                            <div>Size {size}</div>
                            <div className="text-[10px] text-stone-400 font-sans mt-0.5">{rowTotal} pcs</div>
                          </td>

                          {/* Length Cells */}
                          {(activeProduct.lengths || ["Standard"]).map((len) => {
                            const variant = getVariantStock(size, len);
                            const isSoldOut = variant.stock === 0;
                            const isLow = variant.stock > 0 && variant.stock <= 4;

                            return (
                              <td key={len} className="p-2 sm:p-2.5">
                                <div
                                  className={`p-2 rounded-xl border flex flex-col items-center justify-between gap-1.5 transition ${
                                    isSoldOut
                                      ? "bg-rose-950/20 border-rose-900/40 text-rose-300"
                                      : isLow
                                      ? "bg-amber-950/20 border-amber-900/40 text-amber-300"
                                      : "bg-stone-950/80 border-stone-800/90 text-stone-200"
                                  }`}
                                >
                                  {/* Touch-Friendly Counter Buttons with Direct Number Input */}
                                  <div className="flex items-center gap-1 sm:gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleAdjustStock(size, len, -1)}
                                      disabled={variant.stock === 0}
                                      className="w-6 h-6 rounded-md bg-stone-900 hover:bg-stone-800 active:scale-95 disabled:opacity-30 border border-stone-700 flex items-center justify-center text-stone-300 cursor-pointer"
                                      title="Decrease by 1"
                                    >
                                      <Minus className="w-3 h-3" />
                                    </button>

                                    <input
                                      type="number"
                                      min="0"
                                      value={variant.stock}
                                      onChange={(e) => {
                                        const parsed = parseInt(e.target.value, 10);
                                        handleDirectStockChange(size, len, isNaN(parsed) ? 0 : Math.max(0, parsed));
                                      }}
                                      className="w-10 h-6 text-center font-mono text-xs font-semibold bg-stone-900 border border-stone-700 rounded text-stone-100 focus:outline-none focus:border-[#c5a880]"
                                      title="Type number directly"
                                    />

                                    <button
                                      type="button"
                                      onClick={() => handleAdjustStock(size, len, 1)}
                                      className="w-6 h-6 rounded-md bg-stone-900 hover:bg-stone-800 active:scale-95 border border-stone-700 flex items-center justify-center text-stone-300 cursor-pointer"
                                      title="Increase by 1"
                                    >
                                      <Plus className="w-3 h-3" />
                                    </button>
                                  </div>

                                  {/* Status and Pre-Order */}
                                  <div className="w-full pt-1 border-t border-stone-800/80 flex items-center justify-between text-[10px]">
                                    <span className="font-sans">
                                      {isSoldOut ? (
                                        <span className="text-rose-400 font-medium">Sold</span>
                                      ) : isLow ? (
                                        <span className="text-amber-400">Low</span>
                                      ) : (
                                        <span className="text-emerald-400">Ready</span>
                                      )}
                                    </span>

                                    <label
                                      className="flex items-center gap-1 cursor-pointer select-none text-stone-400 hover:text-stone-300 text-[10px]"
                                      title="Allow customers to pre-order when stock reaches 0"
                                    >
                                      <input
                                        type="checkbox"
                                        checked={variant.preOrderAllowed}
                                        onChange={() => handleTogglePreOrder(size, len)}
                                        className="w-3 h-3 accent-[#c5a880]"
                                      />
                                      <span>Pre</span>
                                    </label>
                                  </div>
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="text-[11px] text-stone-500 text-center sm:text-left pt-1">
                  💡 <em>মোবাইলে ডানে স্ক্রোল করে সমস্ত লেন্থ দেখতে পারবেন; সাইজের নাম বামে লক (Sticky) থাকবে।</em>
                </div>
              </div>

              {/* PRODUCTION ALERT PANEL */}
              <div className="p-4 sm:p-6 rounded-2xl bg-gradient-to-r from-stone-950 via-[#1a1612] to-stone-950 border border-stone-800/80 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-rose-950/50 border border-rose-800/50 text-rose-400 shrink-0">
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-serif font-medium text-stone-100 text-sm">
                        Production Alert (Low Stock Warnings)
                      </h4>
                      <p className="text-xs text-stone-400 mt-0.5">
                        All variants with 0–4 pcs remaining (sorted by most urgent first).
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    {productionAlerts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const alertIds = new Set(productionAlerts.map((a) => a.id));
                          const productAdditions: Record<string, number> = {};
                          productionAlerts.forEach((a) => {
                            productAdditions[a.productId] = (productAdditions[a.productId] || 0) + 10;
                          });
                          setMatrixStock((prev) =>
                            prev.map((m) => (alertIds.has(m.id) ? { ...m, stock: m.stock + 10 } : m))
                          );
                          setProducts((prev) =>
                            prev.map((p) => {
                              const add = productAdditions[p.id] || 0;
                              if (add > 0) {
                                const nextStock = p.stock + add;
                                return { ...p, stock: nextStock, status: nextStock > 15 ? "In Stock" : "Low Stock" };
                              }
                              return p;
                            })
                          );
                          showToast(`Bulk restocked +10 pcs to all ${productionAlerts.length} critical sizes!`);
                          logActivity(`Bulk restocked +10 pcs to all ${productionAlerts.length} low-stock variants`);
                        }}
                        className="px-3 py-1 rounded-full bg-[#c5a880]/15 hover:bg-[#c5a880]/25 text-[#e2c9a2] border border-[#c5a880]/30 text-[11px] font-semibold transition cursor-pointer"
                      >
                        +10 Restock All
                      </button>
                    )}

                    <span
                      className={`text-xs font-mono px-2.5 py-1 rounded-full border ${
                        productionAlerts.length === 0
                          ? "text-emerald-300 bg-emerald-950/60 border-emerald-800/60"
                          : "text-rose-300 bg-rose-950/60 border-rose-800/60"
                      }`}
                    >
                      {productionAlerts.length === 0
                        ? "All Clear ✓"
                        : `${productionAlerts.length} Critical Items`}
                    </span>
                  </div>
                </div>

                {productionAlerts.length === 0 ? (
                  <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-800/40 text-emerald-300 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>All dress sizes &amp; lengths have healthy stock (5+ pcs). No urgent cutting needed!</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
                    {productionAlerts.map((item) => {
                      const prodName = products.find((p) => p.id === item.productId)?.name || item.productId;
                      const isZero = item.stock === 0;
                      return (
                        <div
                          key={item.id}
                          className={`p-3.5 rounded-xl bg-stone-900/80 border flex items-center justify-between gap-2 ${
                            isZero ? "border-rose-900/60" : "border-stone-800"
                          }`}
                        >
                          <div className="space-y-0.5 min-w-0">
                            <div className="text-[10px] text-[#c5a880] font-medium truncate">
                              {prodName}
                            </div>
                            <div className="font-medium text-xs text-stone-200 truncate">
                              {item.color} • Size {item.size} • {item.length}
                            </div>
                            <div className={`text-[10px] font-mono ${isZero ? "text-rose-400" : "text-amber-400"}`}>
                              {isZero ? "Sold Out: 0 pieces" : `Remaining Stock: ${item.stock} pieces`}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleQuickRestock(item.id, 10)}
                            className="px-2.5 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 active:scale-95 text-[#e2c9a2] border border-[#c5a880]/30 text-xs font-medium transition cursor-pointer shrink-0"
                          >
                            +10 Restock
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* 1. TOP FINANCIAL & COURIER KPI METRIC CARDS */}
              {(() => {
                const validOrders = orders.filter((o) => o.status !== "Cancelled" && o.status !== "Returned");
                const totalGrossSales = validOrders.reduce((sum, o) => sum + (o.price + o.deliveryCharge), 0);
                const totalCODWithCourier = orders
                  .filter((o) => o.status === "Shipped")
                  .reduce((sum, o) => sum + (o.price + o.deliveryCharge - o.advancePaid), 0);
                const totalAdvanceVerified = validOrders.reduce((sum, o) => sum + (o.advancePaid || 0), 0);
                const pendingCount = orders.filter((o) => o.status === "Pending").length;
                const shippedCount = orders.filter((o) => o.status === "Shipped").length;

                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Card 1: Gross Revenue (Emerald Variant) */}
                    <div
                      onClick={() => staffRole === "Owner" && setActiveTab("finance")}
                      className={`p-5 rounded-2xl border space-y-3 relative overflow-hidden transition shadow-xs ${
                        adminTheme === "light"
                          ? "bg-gradient-to-br from-emerald-50 via-white to-teal-50 border-emerald-200 hover:border-emerald-400"
                          : "bg-stone-900/60 border-emerald-800/50 hover:border-emerald-600"
                      } ${staffRole === "Owner" ? "cursor-pointer" : ""}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                          মোট বিক্রি (Total Revenue)
                        </span>
                        <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-700 border border-emerald-300/60">
                          <DollarSign className="w-4 h-4" />
                        </div>
                      </div>
                      <div>
                        <div className="text-2xl font-serif font-bold text-slate-900">
                          ৳ {totalGrossSales.toLocaleString()}
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-emerald-700 mt-1 font-medium">
                          <TrendingUp className="w-3.5 h-3.5" />
                          <span>{validOrders.length} টি সফল অর্ডার (রিটার্ন বাদে)</span>
                        </div>
                      </div>
                    </div>

                    {/* Card 2: Active Orders (Sky Variant) */}
                    <div
                      onClick={() => setActiveTab("orders")}
                      className={`p-5 rounded-2xl border transition cursor-pointer space-y-3 relative overflow-hidden shadow-xs ${
                        adminTheme === "light"
                          ? "bg-gradient-to-br from-sky-50 via-white to-cyan-50 border-sky-200 hover:border-sky-400"
                          : "bg-stone-900/60 border-sky-800/50 hover:border-sky-600"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-sky-800">
                          চলমান অর্ডার (Active Orders)
                        </span>
                        <div className="p-2 rounded-xl bg-sky-500/15 text-sky-700 border border-sky-300/60">
                          <ShoppingBag className="w-4 h-4" />
                        </div>
                      </div>
                      <div>
                        <div className="text-2xl font-serif font-bold text-slate-900">
                          {orders.length} <span className="text-xs text-slate-500 font-sans font-normal">টি মোট</span>
                        </div>
                        <div className="text-[11px] text-sky-700 mt-1 flex items-center gap-1.5 font-medium">
                          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                          <span>{pendingCount} টি পেন্ডিং • {shippedCount} টি কুরিয়ারে</span>
                        </div>
                      </div>
                    </div>

                    {/* Card 3: Cash With Courier (Golden / Amber Variant) */}
                    <div
                      onClick={() => setActiveTab("orders")}
                      className={`p-5 rounded-2xl border transition cursor-pointer space-y-3 relative overflow-hidden shadow-xs ${
                        adminTheme === "light"
                          ? "bg-gradient-to-br from-amber-50 via-white to-yellow-50 border-amber-200 hover:border-amber-400"
                          : "bg-stone-900/60 border-amber-800/50 hover:border-amber-600"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-amber-800">
                          কুরিয়ারে পাওনা (COD টাকা)
                        </span>
                        <div className="p-2 rounded-xl bg-amber-500/15 text-amber-700 border border-amber-300/60">
                          <Wallet className="w-4 h-4" />
                        </div>
                      </div>
                      <div>
                        <div className="text-2xl font-serif font-bold text-slate-900">
                          ৳ {totalCODWithCourier.toLocaleString()}
                        </div>
                        <div className="text-[11px] text-amber-700 mt-1 font-medium">
                          ৳ {totalAdvanceVerified.toLocaleString()} অ্যাডভান্স পাওয়া গেছে
                        </div>
                      </div>
                    </div>

                    {/* Card 4: Critical Stock Alert (Rose Variant) */}
                    <div
                      onClick={() => setActiveTab("inventory")}
                      className={`p-5 rounded-2xl border transition cursor-pointer space-y-3 shadow-xs ${
                        adminTheme === "light"
                          ? "bg-gradient-to-br from-rose-50 via-white to-pink-50 border-rose-200 hover:border-rose-400"
                          : "bg-stone-900/60 border-rose-800/50 hover:border-rose-600"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-rose-800">
                          স্টক কম আছে (Stock Alert)
                        </span>
                        <div className="p-2 rounded-xl bg-rose-500/15 text-rose-700 border border-rose-300/60">
                          <AlertTriangle className="w-4 h-4" />
                        </div>
                      </div>
                      <div>
                        <div className="text-2xl font-serif font-bold text-rose-700">
                          {productionAlerts.length} <span className="text-xs text-rose-600 font-sans font-normal">টি সাইজ কম</span>
                        </div>
                        <div className="text-[11px] text-rose-700 mt-1 flex items-center gap-1 font-medium">
                          <span>স্টক ≤ ৪ পিস • ক্লিক করে স্টক বাড়ান</span>
                          <ChevronRight className="w-3 h-3" />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* 2. BANGLA SALES REVENUE & ORDER VELOCITY CHART */}
              <div className="p-5 sm:p-6 rounded-2xl bg-stone-900/60 border border-stone-800/80 space-y-5 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-800/80 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-sky-600" />
                      <h3 className="font-serif text-base font-semibold text-stone-100">
                        বিক্রি ও অর্ডারের গ্রাফ (Sales &amp; Order Chart)
                      </h3>
                    </div>
                    <p className="text-xs text-stone-400 mt-0.5">
                      প্রতিদিন কত টাকার বিক্রি হয়েছে এবং কয়টি অর্ডার এসেছে তার সহজ হিসাব (হলুদ বার = সর্বোচ্চ বিক্রি)
                    </p>
                  </div>

                  <div className="flex items-center gap-1 bg-stone-950 p-1 rounded-xl border border-stone-800 self-start sm:self-auto text-xs">
                    {(["7days", "30days", "month"] as const).map((tf) => (
                      <button
                        key={tf}
                        onClick={() => setOverviewTimeframe(tf)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                          overviewTimeframe === tf
                            ? "bg-gradient-to-r from-sky-600 to-sky-500 text-white font-semibold shadow-xs"
                            : "text-stone-400 hover:text-stone-200"
                        }`}
                      >
                        {tf === "7days" ? "গত ৭ দিন" : tf === "30days" ? "গত ৩০ দিন" : "এই মাস"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* VISUAL BAR CHART (Sky & Gold Gradient Bars) */}
                <div className="grid grid-cols-7 gap-1.5 sm:gap-4 items-end h-52 sm:h-56 pt-6 pb-2 px-1 sm:px-4 bg-gradient-to-b from-sky-50/40 to-transparent rounded-xl border border-sky-100/80">
                  {(overviewTimeframe === "7days"
                    ? [
                        { day: "শনি", amount: 14200, count: 3, height: "45%" },
                        { day: "রবি", amount: 19800, count: 4, height: "62%" },
                        { day: "সোম", amount: 26500, count: 6, height: "78%" },
                        { day: "মঙ্গল", amount: 16400, count: 4, height: "52%" },
                        { day: "বুধ", amount: 32000, count: 7, height: "90%" },
                        { day: "বৃহঃ", amount: 28900, count: 6, height: "84%" },
                        { day: "শুক্র", amount: 38500, count: 9, height: "100%", isToday: true },
                      ]
                    : overviewTimeframe === "30days"
                    ? [
                        { day: "সপ্তাহ ১", amount: 88000, count: 21, height: "58%" },
                        { day: "সপ্তাহ ২", amount: 112000, count: 28, height: "74%" },
                        { day: "সপ্তাহ ৩", amount: 96500, count: 23, height: "64%" },
                        { day: "সপ্তাহ ৪", amount: 142000, count: 36, height: "92%" },
                        { day: "সপ্তাহ ৫", amount: 128000, count: 31, height: "84%" },
                        { day: "সপ্তাহ ৬", amount: 151000, count: 39, height: "96%" },
                        { day: "এখন", amount: 164500, count: 42, height: "100%", isToday: true },
                      ]
                    : [
                        { day: "১-৫", amount: 48000, count: 12, height: "52%" },
                        { day: "৬-১০", amount: 64000, count: 16, height: "68%" },
                        { day: "১১-১৫", amount: 58000, count: 14, height: "62%" },
                        { day: "১৬-২০", amount: 81000, count: 21, height: "85%" },
                        { day: "২১-২৪", amount: 74000, count: 19, height: "78%" },
                        { day: "২৫-২৭", amount: 89000, count: 23, height: "94%" },
                        { day: "২৮+", amount: 95200, count: 25, height: "100%", isToday: true },
                      ]
                  ).map((bar, i) => (
                    <div key={i} className="flex flex-col items-center gap-1.5 h-full justify-end group">
                      <div className="text-[10px] font-mono font-semibold text-slate-700 group-hover:text-sky-700 transition text-center whitespace-nowrap">
                        ৳{(bar.amount / 1000).toFixed(1)}k
                      </div>

                      <div className="w-full max-w-[44px] bg-white/90 rounded-xl p-1 flex items-end h-full border border-sky-200/80 shadow-2xs">
                        <div
                          style={{ height: bar.height }}
                          className={`w-full rounded-lg transition-all duration-500 ${
                            bar.isToday
                              ? "bg-gradient-to-t from-[#B59461] via-[#D4AF37] to-[#FDE68A] shadow-md"
                              : "bg-gradient-to-t from-sky-600 via-sky-500 to-cyan-400 group-hover:brightness-110"
                          }`}
                        />
                      </div>

                      <div className="text-center">
                        <span
                          className={`text-[11px] sm:text-xs font-semibold block ${
                            bar.isToday ? "text-amber-700" : "text-slate-700"
                          }`}
                        >
                          {bar.day}
                        </span>
                        <span className="text-[9px] text-slate-500 font-mono hidden sm:block">
                          {bar.count} অর্ডার
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Key Performance Indicators Footer (Bangla) */}
                {(() => {
                  const validOrds = orders.filter((o) => o.status !== "Cancelled" && o.status !== "Returned");
                  const aov =
                    validOrds.length > 0
                      ? Math.round(validOrds.reduce((s, o) => s + o.price, 0) / validOrds.length)
                      : 0;
                  const advPct = Math.round(
                    (orders.filter((o) => o.advancePaid > 0).length / Math.max(1, orders.length)) * 100
                  );
                  const returnCancelCount = orders.filter(
                    (o) => o.status === "Returned" || o.status === "Cancelled"
                  ).length;

                  return (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-stone-800/80 text-xs">
                      <div className="p-2.5 rounded-xl bg-sky-50/70 border border-sky-100">
                        <span className="text-slate-500 text-[10px] block">
                          গড় অর্ডার মূল্য (AOV)
                        </span>
                        <span className="font-serif font-bold text-slate-900 text-sm mt-0.5 block">
                          ৳ {aov.toLocaleString()}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100">
                        <span className="text-slate-500 text-[10px] block">
                          অ্যাডভান্স পেমেন্ট হার
                        </span>
                        <span className="font-serif font-bold text-emerald-700 text-sm mt-0.5 block">
                          {advPct}% ভেরিফায়েড
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-100">
                        <span className="text-slate-500 text-[10px] block">
                          কুরিয়ার পার্টনার
                        </span>
                        <span className="font-serif font-bold text-sky-700 text-sm mt-0.5 block">
                          Steadfast ও Pathao
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-rose-50/70 border border-rose-100">
                        <span className="text-slate-500 text-[10px] block">
                          রিটার্ন / ক্যানসেল
                        </span>
                        <span
                          className={`font-serif font-bold text-sm mt-0.5 block ${
                            returnCancelCount > 0 ? "text-rose-700" : "text-emerald-700"
                          }`}
                        >
                          {orders.length} টির মধ্যে {returnCancelCount} টি
                        </span>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* 3. FASHION SIZING & LENGTH DEMAND INTELLIGENCE */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Panel A: Floor Length Popularity (50" to 58") */}
                <div className="p-5 sm:p-6 rounded-2xl bg-stone-900/60 border border-stone-800/80 space-y-4">
                  <div className="flex items-center justify-between border-b border-stone-800/80 pb-3">
                    <div className="flex items-center gap-2">
                      <Scissors className="w-4 h-4 text-[#c5a880]" />
                      <h4 className="font-serif font-medium text-stone-100 text-sm">
                        Floor Length Demand (Height Distribution)
                      </h4>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#c5a880]/15 text-[#e2c9a2] border border-[#c5a880]/20 font-medium">
                      Modest Fit Engine
                    </span>
                  </div>

                  <p className="text-xs text-stone-400">
                    Which dress lengths Bangladeshi customers order the most. Essential for scheduling tailoring and fabric rolls.
                  </p>

                  <div className="space-y-3 text-xs">
                    {[
                      { length: '54"', label: 'Height 5\'2" – 5\'4" (Most Popular in BD)', pct: 44, isTop: true },
                      { length: '52"', label: 'Height 5\'0" – 5\'2" (Petite Fit)', pct: 28 },
                      { length: '56"', label: 'Height 5\'4" – 5\'6" (Standard Tall)', pct: 16 },
                      { length: '50"', label: 'Height Under 5\'0"', pct: 7 },
                      { length: '58"', label: 'Height 5\'7"+ (Extra Tall)', pct: 5 },
                    ].map((item) => (
                      <div key={item.length} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-[#c5a880] w-7">{item.length}</span>
                            <span className="text-stone-300 text-[11px]">{item.label}</span>
                          </div>
                          <span className="font-mono font-bold text-stone-100">{item.pct}%</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-stone-950 border border-stone-800 overflow-hidden">
                          <div
                            style={{ width: `${item.pct}%` }}
                            className={`h-full rounded-full transition-all ${
                              item.isTop
                                ? "bg-gradient-to-r from-[#c5a880] to-[#f3dfba]"
                                : "bg-gradient-to-r from-stone-700 to-stone-500"
                            }`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Production Cutting Master Advice Box */}
                  <div className="p-3 rounded-xl bg-[#c5a880]/10 border border-[#c5a880]/25 text-[11px] text-[#e2c9a2] space-y-1">
                    <span className="font-bold flex items-center gap-1.5">
                      <Scissors className="w-3.5 h-3.5" />
                      <span>Production Fabric Cutting Advice:</span>
                    </span>
                    <p className="text-stone-300 leading-relaxed">
                      Allocate <strong>45% of Nida fabric rolls</strong> to 54&quot; length and <strong>30%</strong> to 52&quot; length for next batch. These two lengths account for 72% of total modest wear orders.
                    </p>
                  </div>
                </div>

                {/* Panel B: Top Color & Fabric Preference */}
                <div className="p-5 sm:p-6 rounded-2xl bg-stone-900/60 border border-stone-800/80 space-y-4">
                  <div className="flex items-center justify-between border-b border-stone-800/80 pb-3">
                    <h4 className="font-serif font-medium text-stone-100 text-sm">
                      Color & Fabric Popularity
                    </h4>
                    <span className="text-[10px] text-stone-500 font-mono">Real-time Orders</span>
                  </div>

                  <p className="text-xs text-stone-400">
                    Top performing fabric varieties and luxury color shades ordered this season.
                  </p>

                  <div className="space-y-3 text-xs">
                    {[
                      { name: "Noir Black", fabric: "Korean Nida / Zoom", hex: "#141414", pct: 54 },
                      { name: "Warm Taupe", fabric: "Premium Korean Nida", hex: "#8c6d58", pct: 24 },
                      { name: "Desert Sage", fabric: "Georgette & Crepe", hex: "#636d5c", pct: 12 },
                      { name: "Mink Rose", fabric: "Georgette Chiffon", hex: "#c4a49c", pct: 10 },
                    ].map((col) => (
                      <div key={col.name} className="p-3 rounded-xl bg-stone-950/80 border border-stone-800 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-stone-700 shadow-sm"
                              style={{ backgroundColor: col.hex }}
                            />
                            <span className="font-medium text-stone-200">{col.name}</span>
                            <span className="text-[10px] text-stone-500">({col.fabric})</span>
                          </div>
                          <span className="font-mono font-bold text-[#c5a880]">{col.pct}% share</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-stone-900 overflow-hidden">
                          <div
                            style={{ width: `${col.pct}%` }}
                            className="h-full rounded-full bg-gradient-to-r from-[#c5a880] to-[#d4af37]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Customer Retention Badge */}
                  <div className="p-3 rounded-xl bg-stone-950 border border-stone-800 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-medium text-stone-200 block">Repeat Customer Rate</span>
                      <span className="text-[10px] text-stone-500">Customers with 2+ orders</span>
                    </div>
                    <span className="font-serif font-bold text-emerald-400 text-base">
                      {customers.length > 0
                        ? `${Math.round((customers.filter((c) => c.totalOrders >= 2).length / customers.length) * 100)}%`
                        : "0%"}
                    </span>
                  </div>
                </div>
              </div>

              {/* 4. RECENT ORDERS TABLE & QUICK ACTIONS */}
              <div className="p-4 sm:p-6 rounded-2xl bg-stone-900/60 border border-stone-800/80 space-y-4">
                <div className="flex items-center justify-between border-b border-stone-800/80 pb-3">
                  <div>
                    <h3 className="font-serif text-base font-medium text-stone-100">
                      Recent Customer Orders & Slips
                    </h3>
                    <p className="text-xs text-stone-400 mt-0.5">
                      Latest incoming orders across Facebook, WhatsApp, and Online Store.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("orders")}
                    className="text-xs text-[#c5a880] hover:underline cursor-pointer font-medium flex items-center gap-1"
                  >
                    <span>View All Orders ({orders.length})</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* MOBILE RECENT ORDERS CARDS (< 640px) */}
                <div className="space-y-2.5 sm:hidden">
                  {orders.slice(0, 5).map((o) => (
                    <div
                      key={o.id}
                      className="p-3.5 rounded-xl bg-stone-950/80 border border-stone-800 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold text-[#c5a880]">{o.id}</span>
                          <span className="text-[10px] text-stone-500">{o.date}</span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            o.status === "Delivered"
                              ? "bg-emerald-950/60 text-emerald-300 border-emerald-800/50"
                              : o.status === "Shipped"
                              ? "bg-purple-950/60 text-purple-300 border-purple-800/50"
                              : o.status === "Confirmed"
                              ? "bg-blue-950/60 text-blue-300 border-blue-800/50"
                              : o.status === "Cancelled" || o.status === "Returned"
                              ? "bg-rose-950/60 text-rose-300 border-rose-800/50"
                              : o.status === "Exchange"
                              ? "bg-cyan-950/60 text-cyan-300 border-cyan-800/50"
                              : "bg-amber-950/60 text-amber-300 border-amber-800/50"
                          }`}
                        >
                          {o.status}
                        </span>
                      </div>

                      <div>
                        <div className="font-medium text-stone-200">{o.customerName} • <span className="font-mono text-stone-400">{o.phone}</span></div>
                        <div className="text-[11px] text-stone-400 truncate mt-0.5">{o.item}</div>
                      </div>

                      <div className="flex items-center justify-between pt-1.5 border-t border-stone-800/70">
                        <span className="font-serif font-bold text-stone-100">
                          COD: ৳ {(o.price + o.deliveryCharge - o.advancePaid).toLocaleString()}
                        </span>
                        <button
                          onClick={() => setSelectedOrder(o)}
                          className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-[#e2c9a2] border border-[#c5a880]/30 text-[11px] transition cursor-pointer"
                        >
                          Print Slip
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* DESKTOP RECENT ORDERS TABLE (>= 640px) */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full text-left text-xs text-stone-300 min-w-[600px]">
                    <thead className="text-[11px] uppercase tracking-wider text-stone-500 border-b border-stone-800 bg-stone-950/80">
                      <tr>
                        <th className="py-3 px-3 font-medium">Order ID</th>
                        <th className="py-3 px-3 font-medium">Customer Details</th>
                        <th className="py-3 px-3 font-medium">Ordered Item & Sizing</th>
                        <th className="py-3 px-3 font-medium">Status</th>
                        <th className="py-3 px-3 font-medium text-right">COD Due</th>
                        <th className="py-3 px-3 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-800/60">
                      {orders.slice(0, 5).map((o) => (
                        <tr key={o.id} className="hover:bg-stone-900/40">
                          <td className="py-3 px-3 font-mono text-[#c5a880] font-medium">
                            {o.id}
                            <div className="text-[10px] text-stone-500 font-sans">{o.date}</div>
                          </td>
                          <td className="py-3 px-3">
                            <span className="font-medium text-stone-200 block">{o.customerName}</span>
                            <span className="text-[10px] text-stone-400 font-mono">{o.phone}</span>
                          </td>
                          <td className="py-3 px-3">
                            {(() => {
                              const baseName = o.item.replace(/\s*\(\+\d+\s*more\)$/i, "").trim().toLowerCase();
                              const matchedProd = products.find(
                                (p) =>
                                  p.name.trim().toLowerCase() === baseName ||
                                  baseName.includes(p.name.trim().toLowerCase()) ||
                                  p.name.trim().toLowerCase().includes(baseName)
                              );
                              return (
                                <div className="flex items-center gap-2.5">
                                  <div className="w-10 h-12 rounded-lg overflow-hidden bg-slate-100 border border-sky-200/80 shrink-0 shadow-xs">
                                    {matchedProd?.image ? (
                                      <img
                                        src={matchedProd.image}
                                        alt={o.item}
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                                        <ShoppingBag className="w-4 h-4" />
                                      </div>
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <span className="text-stone-200 font-medium block truncate max-w-[200px]">
                                      {o.item}
                                    </span>
                                    <span className="text-[10px] text-[#e2c9a2] font-mono block truncate max-w-[200px]">
                                      {o.variant}
                                    </span>
                                  </div>
                                </div>
                              );
                            })()}
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                                o.status === "Delivered"
                                  ? "bg-emerald-950/60 text-emerald-300 border-emerald-800/50"
                                  : o.status === "Shipped"
                                  ? "bg-purple-950/60 text-purple-300 border-purple-800/50"
                                  : o.status === "Confirmed"
                                  ? "bg-blue-950/60 text-blue-300 border-blue-800/50"
                                  : o.status === "Cancelled" || o.status === "Returned"
                                  ? "bg-rose-950/60 text-rose-300 border-rose-800/50"
                                  : o.status === "Exchange"
                                  ? "bg-cyan-950/60 text-cyan-300 border-cyan-800/50"
                                  : "bg-amber-950/60 text-amber-300 border-amber-800/50"
                              }`}
                            >
                              {o.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 font-serif font-bold text-right text-stone-100">
                            ৳ {(o.price + o.deliveryCharge - o.advancePaid).toLocaleString()}
                          </td>
                          <td className="py-3 px-3 text-right">
                            <button
                              onClick={() => setSelectedOrder(o)}
                              className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-[#e2c9a2] border border-[#c5a880]/30 text-xs transition cursor-pointer"
                            >
                              Print Slip
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: PRODUCTS & CATALOG */}
          {activeTab === "products" && (
            <div className="space-y-4">
              {/* Filter and Search Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {/* Category Pills with counts */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
                  {(["All", ...STORE_CATEGORIES] as const).map((cat) => {
                    const count = cat === "All" ? products.length : products.filter((p) => p.category === cat).length;
                    const isActive = productCategoryFilter === cat;
                    return (
                      <button
                        key={cat}
                        onClick={() => setProductCategoryFilter(cat)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition shrink-0 flex items-center gap-1.5 ${
                          isActive
                            ? "bg-[#c5a880] text-stone-950 font-semibold shadow-sm"
                            : "bg-stone-900 text-stone-400 hover:text-stone-200 border border-stone-800"
                        }`}
                      >
                        <span>{cat}</span>
                        <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${isActive ? "bg-stone-950/20 text-stone-950 font-bold" : "bg-stone-950 text-stone-400"}`}>
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Search Bar */}
                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" />
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search dress name, fabric, or ID..."
                    className="w-full pl-8 pr-3 py-1.5 bg-stone-900 border border-stone-800 rounded-xl text-xs text-stone-200 focus:outline-none focus:border-[#c5a880]"
                  />
                </div>
              </div>

              {/* MOBILE CARDS VIEW (Visible only on mobile screens < 640px) */}
              <div className="grid grid-cols-1 gap-3 sm:hidden">
                {filteredProductsList.length === 0 ? (
                  <div className="p-8 text-center bg-stone-900/40 rounded-2xl border border-stone-800 space-y-2">
                    <Package className="w-8 h-8 text-stone-500 mx-auto" />
                    <p className="text-stone-300 font-medium text-xs">No products found</p>
                    <p className="text-[11px] text-stone-500">No dresses match your filter &quot;{productCategoryFilter}&quot;.</p>
                    <button
                      onClick={() => {
                        setProductCategoryFilter("All");
                        setProductSearch("");
                        setProductPage(1);
                      }}
                      className="text-xs text-[#c5a880] underline cursor-pointer"
                    >
                      Show All Items
                    </button>
                  </div>
                ) : (
                  paginatedProducts.map((p) => (
                      <div
                        key={p.id}
                        className="p-4 rounded-2xl bg-stone-900/70 border border-stone-800 space-y-3"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-16 h-16 rounded-xl bg-stone-800 overflow-hidden shrink-0 border border-stone-700">
                            <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#c5a880]/15 text-[#e2c9a2] border border-[#c5a880]/20 font-medium">
                                {p.category}
                              </span>
                              <span className="font-serif font-medium text-stone-100 text-sm">
                                ৳ {p.price.toLocaleString()}
                              </span>
                            </div>
                            <h4 className="font-medium text-xs text-stone-100 mt-1 truncate">{p.name}</h4>
                            <p className="text-[10px] text-stone-400 mt-0.5">{p.fabric}</p>
                          </div>
                        </div>

                        {/* Visual Color Dots & Sizes */}
                        <div className="pt-2 border-t border-stone-800/80 space-y-1.5 text-xs">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-stone-500">Colors:</span>
                            {p.colors.map((c, i) => (
                              <span
                                key={i}
                                className="w-3.5 h-3.5 rounded-full border border-stone-700 shadow-sm"
                                style={{ backgroundColor: c.hex }}
                                title={c.name}
                              />
                            ))}
                          </div>

                          <div className="flex items-center gap-2 text-[10px] font-mono text-stone-400">
                            <span>Sizes: {p.sizes.join(", ")}</span>
                            {p.lengths && <span className="text-[#c5a880]">Lengths: {p.lengths.join("/")}</span>}
                          </div>
                        </div>

                        {/* Card Footer Actions */}
                        <div className="flex items-center justify-between pt-2 border-t border-stone-800/80">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                              p.status === "In Stock"
                                ? "bg-emerald-950/60 text-emerald-300 border border-emerald-800/50"
                                : "bg-amber-950/60 text-amber-300 border border-amber-800/50"
                            }`}
                          >
                            {p.stock} units
                          </span>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                const url = `${window.location.origin}/product/${getProductSlug(p)}`;
                                navigator.clipboard?.writeText(url).catch(() => {});
                                showToast(`Copied link: /product/${getProductSlug(p)}`);
                              }}
                              className="px-2 py-1 text-xs rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 transition inline-flex items-center gap-1 cursor-pointer"
                              title="Copy Frontend Product Link"
                            >
                              <Copy className="w-3 h-3" />
                              <span>Link</span>
                            </button>
                            <button
                              onClick={() => setEditingProduct(p)}
                              className="px-2.5 py-1 text-xs rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 transition"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => {
                                setSelectedProductId(p.id);
                                if (p.colors.length > 0) setSelectedColor(p.colors[0].name);
                                setActiveTab("inventory");
                              }}
                              className="px-2.5 py-1 text-xs rounded-lg bg-stone-800 hover:bg-stone-700 text-[#e2c9a2] border border-[#c5a880]/30 transition"
                            >
                              Matrix
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p.id, p.name)}
                              className="p-1 rounded-lg text-stone-500 hover:text-red-400"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                )}
              </div>

              {/* DESKTOP TABLE VIEW (Visible on tablet & desktop >= 640px) */}
              <div className="hidden sm:block rounded-2xl bg-stone-900/60 border border-stone-800/80 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-stone-300 min-w-[700px]">
                    <thead className="text-[11px] uppercase tracking-wider text-stone-500 bg-stone-950/80 border-b border-stone-800">
                      <tr>
                        <th className="py-3 px-4 font-medium">Dress / Hijab Item</th>
                        <th className="py-3 px-4 font-medium">Category & Fabric</th>
                        <th className="py-3 px-4 font-medium">Colors & Sizes</th>
                        <th className="py-3 px-4 font-medium">Price (BDT)</th>
                        <th className="py-3 px-4 font-medium">Stock Status</th>
                        <th className="py-3 px-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-800/60">
                      {filteredProductsList.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-stone-500">
                            <div className="flex flex-col items-center gap-2">
                              <Package className="w-8 h-8 text-stone-600" />
                              <p className="text-stone-300 font-medium">No items found</p>
                              <p className="text-xs text-stone-500">No dresses or hijabs match your filter &quot;{productCategoryFilter}&quot;.</p>
                              <button
                                onClick={() => {
                                  setProductCategoryFilter("All");
                                  setProductSearch("");
                                  setProductPage(1);
                                }}
                                className="mt-1 text-xs text-[#c5a880] underline cursor-pointer"
                              >
                                Reset Category & Search Filters
                              </button>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        paginatedProducts.map((p) => (
                          <tr key={p.id} className="hover:bg-stone-900/40 transition">
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-3">
                                <div className="w-11 h-11 rounded-xl bg-stone-800 overflow-hidden shrink-0 border border-stone-700 shadow-sm">
                                  <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                                </div>
                                <div>
                                  <div className="font-medium text-stone-100">{p.name}</div>
                                  <div className="text-[10px] text-stone-500 font-mono">{p.id}</div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="px-2 py-0.5 rounded-md bg-[#c5a880]/15 text-[#e2c9a2] text-[10px] font-medium border border-[#c5a880]/20">
                                {p.category}
                              </span>
                              <div className="text-[11px] text-stone-400 mt-1">{p.fabric}</div>
                            </td>
                            <td className="py-3.5 px-4">
                              {/* Visual Color Dots */}
                              <div className="flex items-center gap-1.5 mb-1.5">
                                {p.colors.map((c, i) => (
                                  <span
                                    key={i}
                                    className="w-3.5 h-3.5 rounded-full border border-stone-700 shadow-sm"
                                    style={{ backgroundColor: c.hex }}
                                    title={c.name}
                                  />
                                ))}
                                <span className="text-[10px] text-stone-400">({p.colors.length} shades)</span>
                              </div>
                              <div className="text-stone-300 font-mono text-[11px]">
                                Sizes: {p.sizes.join(", ")}
                              </div>
                              {p.lengths && (
                                <div className="text-[#c5a880] text-[10px] font-mono mt-0.5">
                                  Lengths: {p.lengths.join(" / ")}
                                </div>
                              )}
                            </td>
                            <td className="py-3.5 px-4 font-medium text-stone-100 font-serif text-sm">
                              ৳ {p.price.toLocaleString()}
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`px-2.5 py-1 rounded-full text-[10px] font-medium ${
                                  p.status === "In Stock"
                                    ? "bg-emerald-950/60 text-emerald-300 border border-emerald-800/50"
                                    : "bg-amber-950/60 text-amber-300 border border-amber-800/50"
                                }`}
                              >
                                {p.stock} units ({p.status})
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const url = `${window.location.origin}/product/${getProductSlug(p)}`;
                                    navigator.clipboard?.writeText(url).catch(() => {});
                                    showToast(`Frontend URL copied for "${p.name}"`);
                                  }}
                                  className="px-2.5 py-1 text-xs rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 transition inline-flex items-center gap-1 cursor-pointer font-medium"
                                  title="Copy Frontend Product URL"
                                >
                                  <Copy className="w-3 h-3" />
                                  <span>Copy Link</span>
                                </button>
                                <a
                                  href={`/product/${getProductSlug(p)}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  title="Open Product on Website"
                                  className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-sky-700 border border-slate-200 transition"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                                <button
                                  onClick={() => setEditingProduct(p)}
                                  className="px-2.5 py-1 text-xs rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 transition cursor-pointer"
                                  title="Edit Product Details"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => {
                                    setSelectedProductId(p.id);
                                    if (p.colors.length > 0) setSelectedColor(p.colors[0].name);
                                    setActiveTab("inventory");
                                  }}
                                  className="px-2.5 py-1 text-xs rounded-lg bg-stone-800 hover:bg-stone-700 text-[#e2c9a2] border border-[#c5a880]/30 transition cursor-pointer"
                                  title="Open Sizing & Stock Matrix"
                                >
                                  Open Matrix
                                </button>
                                <button
                                  onClick={() => handleDeleteProduct(p.id, p.name)}
                                  title="Delete Product"
                                  className="p-1 rounded-lg text-stone-500 hover:text-red-400 hover:bg-stone-800 transition cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* PRODUCTS PAGINATION */}
              {renderPaginationBar(
                safeProductPage,
                productTotalPages,
                filteredProductsList.length,
                productPerPage,
                setProductPage,
                setProductPerPage
              )}
            </div>
          )}

          {/* TAB: ORDERS & COURIER DISPATCH */}
          {activeTab === "orders" && (
            <div className="space-y-4">
              {/* TODAY & MONTHLY SALES SUMMARY CARDS + QUICK DATE FILTERS */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setOrderDateFilter(orderDateFilter === "today" ? "all" : "today");
                    setOrderPage(1);
                  }}
                  className={`text-left p-4 rounded-2xl border transition cursor-pointer shadow-xs ${
                    orderDateFilter === "today"
                      ? "bg-gradient-to-br from-sky-50 to-sky-100/80 border-sky-400 ring-2 ring-sky-200"
                      : "bg-white border-sky-200/80 hover:border-sky-400"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-700">
                      আজকের সেল (Today&apos;s Sales)
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[10px] font-bold">
                      {todaySalesSummary.count} orders
                    </span>
                  </div>
                  <div className="font-serif text-2xl font-bold text-slate-900 mt-1.5">
                    ৳ {todaySalesSummary.revenue.toLocaleString()}
                  </div>
                  <span className="text-[10px] text-slate-500 mt-0.5 block">
                    {orderDateFilter === "today" ? "✓ আজকের অর্ডার ফিল্টার চালু আছে" : "ক্লিক করে শুধু আজকের অর্ডার দেখুন"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOrderDateFilter(orderDateFilter === "month" ? "all" : "month");
                    setOrderPage(1);
                  }}
                  className={`text-left p-4 rounded-2xl border transition cursor-pointer shadow-xs ${
                    orderDateFilter === "month"
                      ? "bg-gradient-to-br from-amber-50 to-amber-100/80 border-amber-400 ring-2 ring-amber-200"
                      : "bg-white border-amber-200/80 hover:border-amber-400"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
                      এই মাসের সেল (Monthly Sales)
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                      {monthlySalesSummary.count} orders
                    </span>
                  </div>
                  <div className="font-serif text-2xl font-bold text-slate-900 mt-1.5">
                    ৳ {monthlySalesSummary.revenue.toLocaleString()}
                  </div>
                  <span className="text-[10px] text-slate-500 mt-0.5 block">
                    {orderDateFilter === "month" ? "✓ এই মাসের অর্ডার ফিল্টার চালু আছে" : "ক্লিক করে এই মাসের সব অর্ডার দেখুন"}
                  </span>
                </button>

                <div className="p-4 rounded-2xl bg-white border border-emerald-200/80 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                      ফিল্টারকৃত মোট সেল (Filtered)
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                      {filteredSalesSummary.count} valid
                    </span>
                  </div>
                  <div className="font-serif text-2xl font-bold text-slate-900 mt-1.5">
                    ৳ {filteredSalesSummary.revenue.toLocaleString()}
                  </div>
                  <span className="text-[10px] text-amber-700 font-mono mt-0.5 block">
                    Pending COD Collect: ৳ {filteredSalesSummary.codDue.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* DATE FILTER PILLS + SEARCH + EXPORT BAR */}
              <div className="p-3.5 rounded-2xl bg-white border border-sky-200/80 shadow-xs space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  {/* Date Range Filter */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 mr-1">
                      Period:
                    </span>
                    {(
                      [
                        { id: "all", label: "All Time" },
                        { id: "today", label: "আজকের (Today)" },
                        { id: "yesterday", label: "গতকাল (Yesterday)" },
                        { id: "month", label: "এই মাস (This Month)" },
                      ] as const
                    ).map((df) => (
                      <button
                        key={df.id}
                        type="button"
                        onClick={() => {
                          setOrderDateFilter(df.id);
                          setOrderPage(1);
                        }}
                        className={`px-3 py-1 rounded-full text-[11px] font-medium cursor-pointer transition ${
                          orderDateFilter === df.id
                            ? "bg-sky-600 text-white shadow-xs"
                            : "bg-slate-50 text-slate-600 border border-sky-200 hover:bg-sky-50"
                        }`}
                      >
                        {df.label}
                      </button>
                    ))}
                  </div>

                  {/* Search & CSV */}
                  <div className="flex items-center gap-2 w-full lg:w-auto">
                    <div className="relative flex-1 lg:w-64">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" />
                      <input
                        type="text"
                        value={orderSearch}
                        onChange={(e) => {
                          setOrderSearch(e.target.value);
                          setOrderPage(1);
                        }}
                        placeholder="Search Order ID, Name, Phone..."
                        className="w-full pl-8 pr-3 py-1.5 bg-stone-900 border border-stone-800 rounded-xl text-xs text-stone-200 focus:outline-none focus:border-[#c5a880]"
                      />
                    </div>

                    <button
                      onClick={handleExportOrdersCSV}
                      className="px-3 py-1.5 rounded-xl bg-stone-900 border border-stone-800 hover:bg-stone-800 text-stone-300 text-xs font-medium flex items-center gap-1.5 transition cursor-pointer shrink-0"
                      title="Export all orders to Excel / CSV"
                    >
                      <span>Export CSV</span>
                    </button>
                  </div>
                </div>

                {/* Clean Wrapped Status Pills (Zero Horizontal Scrollbar) */}
                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-sky-100">
                  {(["All", "Pending", "Confirmed", "Shipped", "Delivered", "Returned", "Exchange", "Cancelled"] as const).map((st) => {
                    const count = st === "All" ? orders.length : orders.filter((o) => o.status === st).length;
                    return (
                      <button
                        key={st}
                        onClick={() => {
                          setOrderFilterStatus(st);
                          setOrderPage(1);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition flex items-center gap-1.5 ${
                          orderFilterStatus === st
                            ? "bg-[#c5a880] text-stone-950 font-semibold shadow"
                            : "bg-stone-900 text-stone-400 hover:text-stone-200 border border-stone-800"
                        }`}
                      >
                        <span>{st}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                            orderFilterStatus === st ? "bg-stone-950/30 text-stone-950 font-bold" : "bg-stone-800 text-stone-400"
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}

                  {/* Dedicated High COD Risk Filter Button */}
                  {(() => {
                    const highRiskCount = orders.filter((o) => o.riskScore === "High COD Risk").length;
                    if (highRiskCount === 0) return null;
                    const isSelected = orderFilterStatus === "High COD Risk";
                    return (
                      <button
                        type="button"
                        onClick={() => {
                          setOrderFilterStatus(isSelected ? "All" : "High COD Risk");
                          setOrderPage(1);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition flex items-center gap-1.5 ${
                          isSelected
                            ? "bg-rose-500 text-white font-semibold shadow-md shadow-rose-500/20"
                            : "bg-rose-950/40 text-rose-300 hover:bg-rose-900/40 border border-rose-900/50"
                        }`}
                      >
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>High COD Risk</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                            isSelected ? "bg-white/20 text-white" : "bg-rose-900/60 text-rose-200"
                          }`}
                        >
                          {highRiskCount}
                        </span>
                      </button>
                    );
                  })()}
                </div>
              </div>

              {/* BATCH / BULK ACTION TOOLBAR (Appears when >= 1 orders are selected) */}
              {selectedOrderIds.length > 0 && (
                <div className="p-3 rounded-2xl bg-gradient-to-r from-stone-950 via-[#1c1813] to-stone-950 border border-[#c5a880]/50 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fadeIn">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-lg bg-[#c5a880] text-stone-950 font-mono font-bold text-xs flex items-center justify-center">
                      {selectedOrderIds.length}
                    </span>
                    <span className="text-xs text-stone-200 font-medium">
                      orders selected for batch action
                    </span>
                  </div>

                  <div className="flex items-center flex-wrap gap-2">
                    {/* Bulk Book Courier */}
                    <button
                      type="button"
                      onClick={handleBulkBookCourier}
                      className="px-3 py-1.5 rounded-xl bg-sky-950/80 hover:bg-sky-900/80 text-sky-300 border border-sky-800/60 text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Bulk Book Steadfast ({selectedOrderIds.length})</span>
                    </button>

                    {/* Bulk Print Slips */}
                    <button
                      type="button"
                      onClick={() => setIsBulkSlipModalOpen(true)}
                      className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#c5a880] to-[#d4af37] text-stone-950 text-xs font-semibold flex items-center gap-1.5 shadow hover:brightness-105 transition cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print All Slips ({selectedOrderIds.length})</span>
                    </button>

                    {/* Bulk Status Select */}
                    <select
                      onChange={(e) => {
                        if (e.target.value) {
                          handleBulkUpdateStatus(e.target.value as Order["status"]);
                          e.target.value = "";
                        }
                      }}
                      defaultValue=""
                      className="px-2.5 py-1.5 bg-stone-900 border border-stone-700 rounded-xl text-xs text-stone-200 focus:outline-none focus:border-[#c5a880] cursor-pointer"
                    >
                      <option value="" disabled>Set Status...</option>
                      <option value="Confirmed">Mark Confirmed</option>
                      <option value="Shipped">Mark Shipped</option>
                      <option value="Delivered">Mark Delivered</option>
                      <option value="Returned">Mark Returned (Auto-Restock)</option>
                      <option value="Exchange">Mark Exchange</option>
                      <option value="Cancelled">Mark Cancelled</option>
                    </select>

                    {/* Deselect */}
                    <button
                      type="button"
                      onClick={() => setSelectedOrderIds([])}
                      className="px-2.5 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-400 text-xs border border-stone-800 transition cursor-pointer"
                    >
                      Deselect
                    </button>
                  </div>
                </div>
              )}

              {/* MOBILE ORDERS CARDS (Visible on phone < 640px) */}
              <div className="space-y-3 sm:hidden">
                {filteredOrders.length === 0 ? (
                  <div className="text-center py-12 bg-stone-900/40 rounded-2xl border border-stone-800 text-stone-400 text-xs">
                    No orders found matching criteria.
                  </div>
                ) : (
                  paginatedOrders.map((o) => {
                    const cleanPhone = o.phone.replace(/\D/g, "");
                    const isSelected = selectedOrderIds.includes(o.id);
                    const codDue = o.price + o.deliveryCharge - o.advancePaid;
                    const trackingUrl = o.courier?.toLowerCase().includes("pathao")
                      ? `https://merchant.pathao.com/tracking?consignment_id=${o.trackingId}`
                      : `https://steadfast.com.bd/t/${o.trackingId}`;
                    const waMessage =
                      o.status === "Shipped" && o.trackingId
                        ? `আসসালামু আলাইকুম ${o.customerName} আপু, NR Fashion থেকে আপনার ${o.item} অর্ডারটি ${o.courier || "Steadfast Courier"}-এ পাঠানো হয়েছে! ট্র্যাকিং কোড: ${o.trackingId}। লাইভ ট্র্যাকিং লিংক: ${trackingUrl} । ক্যাশ অন ডেলিভারি বাকি: ৳${codDue.toLocaleString()}।`
                        : `আসসালামু আলাইকুম ${o.customerName} আপু, NR Fashion থেকে আপনার ${o.item} (${o.variant}) অর্ডারটি কনফার্ম করার জন্য মেসেজ দিয়েছি। আপনার ডেলিভারি ঠিকানা: ${o.address}। ক্যাশ অন ডেলিভারি বাকি: ৳${codDue.toLocaleString()}। অর্ডারটি কি পাঠিয়ে দেব?`;

                    return (
                      <div
                        key={o.id}
                        className={`p-4 rounded-2xl bg-stone-900/70 border transition space-y-3 ${
                          isSelected ? "border-[#c5a880] shadow-md shadow-[#c5a880]/10" : "border-stone-800"
                        }`}
                      >
                        <div className="flex items-center justify-between border-b border-stone-800/80 pb-2">
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleToggleSelectOrder(o.id)}
                              className="w-4 h-4 rounded accent-[#c5a880] cursor-pointer"
                            />
                            <span className="font-mono font-semibold text-[#c5a880] text-xs">{o.id}</span>
                            {o.source && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#c5a880]/15 text-[#e2c9a2] border border-[#c5a880]/20 font-medium">
                                {o.source}
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-stone-500 font-mono">{o.date}</span>
                        </div>

                        {/* Customer & Fraud Trust Indicator */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <span className="font-medium text-stone-200 text-xs">{o.customerName}</span>
                              {o.riskScore === "Trusted" ? (
                                <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-950/60 text-emerald-300 border border-emerald-800/50 flex items-center gap-0.5 font-medium">
                                  <ShieldCheck className="w-2.5 h-2.5 text-emerald-400" />
                                  <span>Trusted (98%)</span>
                                </span>
                              ) : o.riskScore === "High COD Risk" ? (
                                <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-rose-950/60 text-rose-300 border border-rose-800/50 flex items-center gap-0.5 font-medium">
                                  <ShieldAlert className="w-2.5 h-2.5 text-rose-400" />
                                  <span>COD Risk</span>
                                </span>
                              ) : (
                                <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-stone-800 text-stone-300 border border-stone-700 flex items-center gap-0.5">
                                  <span>1st Order</span>
                                </span>
                              )}
                            </div>

                            <a
                              href={`tel:${o.phone}`}
                              className="text-[11px] text-[#c5a880] flex items-center gap-1 font-mono hover:underline"
                            >
                              <Phone className="w-3 h-3" />
                              {o.phone}
                            </a>
                          </div>

                          <div className="text-[10px] text-stone-400 flex items-start gap-1">
                            <MapPin className="w-3 h-3 text-stone-500 shrink-0 mt-0.5" />
                            <span className="truncate">{o.address} ({o.city})</span>
                          </div>
                        </div>

                        {/* Item Spec & COD Amount */}
                        <div className="p-2.5 rounded-xl bg-stone-950/80 border border-stone-800 space-y-1 text-xs">
                          <div className="font-medium text-stone-200">{o.item}</div>
                          <div className="text-[10px] text-[#e2c9a2] font-mono">{o.variant}</div>
                          <div className="flex items-center justify-between pt-1 border-t border-stone-800/80 text-[11px]">
                            <span className="text-stone-400">Cash To Collect (COD):</span>
                            <span className="font-serif font-semibold text-[#c5a880]">
                              ৳ {codDue.toLocaleString()}
                            </span>
                          </div>
                        </div>

                        {/* Mobile Courier Tracking Link if Booked */}
                        {o.trackingId && (
                          <div className="flex items-center justify-between text-[10px] px-1 font-mono">
                            <span className="text-stone-400">{o.courier || "Steadfast"}:</span>
                            <a
                              href={
                                o.courier?.toLowerCase().includes("pathao")
                                  ? `https://merchant.pathao.com/tracking?consignment_id=${o.trackingId}`
                                  : `https://steadfast.com.bd/t/${o.trackingId}`
                              }
                              target="_blank"
                              rel="noreferrer"
                              className="text-sky-400 flex items-center gap-1 hover:underline"
                            >
                              <Truck className="w-3 h-3" />
                              <span>{o.trackingId}</span>
                              <ExternalLink className="w-2.5 h-2.5 text-stone-500" />
                            </a>
                          </div>
                        )}

                        {/* Mobile Actions: WhatsApp Confirmation + Status + Slip */}
                        <div className="flex items-center justify-between pt-1">
                          <select
                            value={o.status}
                            onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value as Order["status"])}
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer ${
                              o.status === "Pending"
                                ? "bg-amber-950/60 text-amber-300 border-amber-800/60"
                                : o.status === "Confirmed"
                                ? "bg-blue-950/60 text-blue-300 border-blue-800/60"
                                : o.status === "Shipped"
                                ? "bg-purple-950/60 text-purple-300 border-purple-800/60"
                                : o.status === "Delivered"
                                ? "bg-emerald-950/60 text-emerald-300 border-emerald-800/60"
                                : "bg-rose-950/60 text-rose-300 border-rose-800/60"
                            }`}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Returned">Returned</option>
                            <option value="Exchange">Exchange</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>

                          <div className="flex items-center gap-1.5">
                            {/* WhatsApp Direct Confirmation Button */}
                            <a
                              href={`https://wa.me/880${cleanPhone}?text=${encodeURIComponent(waMessage)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1.5 rounded-lg bg-emerald-950/70 hover:bg-emerald-900/70 text-emerald-300 border border-emerald-800/50 transition cursor-pointer"
                              title="Send WhatsApp confirmation"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                            </a>

                            <button
                              type="button"
                              onClick={() => setViewingOrder(o)}
                              className="px-2.5 py-1 text-xs rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-medium inline-flex items-center gap-1 transition cursor-pointer"
                              title="View Ordered Product & Exact Color Image"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View</span>
                            </button>

                            <button
                              onClick={() => setSelectedOrder(o)}
                              className="px-2.5 py-1 text-xs rounded-lg bg-stone-800 hover:bg-stone-700 text-[#e2c9a2] border border-[#c5a880]/30 transition"
                            >
                              Slip / Invoice
                            </button>

                            <button
                              onClick={() => handleDeleteOrder(o.id)}
                              className="p-1.5 rounded-lg text-stone-500 hover:text-rose-400"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* DESKTOP HIGH-DENSITY TABLE VIEW (Visible on tablet & desktop >= 640px) */}
              <div className="hidden sm:block rounded-2xl bg-stone-900/60 border border-stone-800/80 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-stone-300 min-w-[800px]">
                    <thead className="text-[11px] uppercase tracking-wider text-stone-500 bg-stone-950/80 border-b border-stone-800">
                      <tr>
                        {/* Select All Checkbox */}
                        <th className="py-3.5 px-3 w-10 text-center">
                          <input
                            type="checkbox"
                            checked={
                              filteredOrders.length > 0 &&
                              filteredOrders.every((o) => selectedOrderIds.includes(o.id))
                            }
                            onChange={() => handleToggleSelectAll(filteredOrders.map((o) => o.id))}
                            className="w-4 h-4 rounded accent-[#c5a880] cursor-pointer"
                            title="Select all orders"
                          />
                        </th>
                        <th className="py-3.5 px-3 font-medium">Order ID & Date</th>
                        <th className="py-3.5 px-4 font-medium">Customer & Delivery Trust</th>
                        <th className="py-3.5 px-4 font-medium">Ordered Item & Sizing</th>
                        <th className="py-3.5 px-4 font-medium">Payment & Advance</th>
                        <th className="py-3.5 px-4 font-medium">Courier & Status</th>
                        <th className="py-3.5 px-4 font-medium text-right">Quick Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-800/60">
                      {filteredOrders.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="text-center py-10 text-stone-400">
                            No orders found matching criteria.
                          </td>
                        </tr>
                      ) : (
                        paginatedOrders.map((o) => {
                          const cleanPhone = o.phone.replace(/\D/g, "");
                          const isSelected = selectedOrderIds.includes(o.id);
                          const codDue = o.price + o.deliveryCharge - o.advancePaid;
                          const trackingUrl = o.courier?.toLowerCase().includes("pathao")
                            ? `https://merchant.pathao.com/tracking?consignment_id=${o.trackingId}`
                            : `https://steadfast.com.bd/t/${o.trackingId}`;
                          const waMessage =
                            o.status === "Shipped" && o.trackingId
                              ? `আসসালামু আলাইকুম ${o.customerName} আপু, NR Fashion থেকে আপনার ${o.item} অর্ডারটি ${o.courier || "Steadfast Courier"}-এ পাঠানো হয়েছে! ট্র্যাকিং কোড: ${o.trackingId}। লাইভ ট্র্যাকিং লিংক: ${trackingUrl} । ক্যাশ অন ডেলিভারি বাকি: ৳${codDue.toLocaleString()}।`
                              : `আসসালামু আলাইকুম ${o.customerName} আপু, NR Fashion থেকে আপনার ${o.item} (${o.variant}) অর্ডারটি কনফার্ম করার জন্য মেসেজ দিয়েছি। আপনার ডেলিভারি ঠিকানা: ${o.address}। ক্যাশ অন ডেলিভারি বাকি: ৳${codDue.toLocaleString()}। অর্ডারটি কি কনফার্ম করে পাঠিয়ে দেব?`;

                          return (
                            <tr
                              key={o.id}
                              className={`transition ${
                                isSelected ? "bg-[#c5a880]/5 hover:bg-[#c5a880]/10" : "hover:bg-stone-900/40"
                              }`}
                            >
                              {/* Row Checkbox */}
                              <td className="py-3.5 px-3 text-center">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => handleToggleSelectOrder(o.id)}
                                  className="w-4 h-4 rounded accent-[#c5a880] cursor-pointer"
                                />
                              </td>

                              {/* Order ID & Source */}
                              <td className="py-3.5 px-3 font-mono font-medium text-[#c5a880]">
                                <div className="flex items-center gap-1.5">
                                  <span>{o.id}</span>
                                  {o.source && (
                                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#c5a880]/15 text-[#e2c9a2] border border-[#c5a880]/20 font-sans">
                                      {o.source}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-stone-500 font-sans mt-0.5">{o.date}</div>
                              </td>

                              {/* Customer Details & Trust Badge */}
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-medium text-stone-200">{o.customerName}</span>
                                  <button
                                    type="button"
                                    onClick={() => setFraudCheckOrder(o)}
                                    title="Click to check BD Courier parcel delivery history"
                                    className="cursor-pointer hover:brightness-110 transition"
                                  >
                                    {o.riskScore === "Trusted" ? (
                                      <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-950/60 text-emerald-300 border border-emerald-800/50 flex items-center gap-0.5">
                                        <ShieldCheck className="w-2.5 h-2.5 text-emerald-400" />
                                        <span>Trusted</span>
                                      </span>
                                    ) : o.riskScore === "High COD Risk" ? (
                                      <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-rose-950/60 text-rose-300 border border-rose-800/50 flex items-center gap-0.5">
                                        <ShieldAlert className="w-2.5 h-2.5 text-rose-400" />
                                        <span>COD Risk</span>
                                      </span>
                                    ) : (
                                      <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-stone-800 text-stone-400 border border-stone-700">
                                        1st Order
                                      </span>
                                    )}
                                  </button>
                                </div>

                                <div className="text-[10px] text-stone-400 flex items-center gap-1.5 mt-0.5">
                                  <Phone className="w-3 h-3 text-stone-500" />
                                  <a href={`tel:${o.phone}`} className="hover:underline font-mono">{o.phone}</a>
                                  <button
                                    type="button"
                                    onClick={() => setFraudCheckOrder(o)}
                                    className="text-[9px] px-1.5 py-0.2 rounded bg-sky-950/60 text-sky-300 border border-sky-800/40 hover:bg-sky-900/60 transition cursor-pointer"
                                    title="Check BD Courier History"
                                  >
                                    Check History
                                  </button>
                                </div>
                                <div className="text-[10px] text-stone-500 flex items-center gap-1">
                                  <MapPin className="w-3 h-3 text-stone-500" />
                                  <span className="truncate max-w-xs">{o.address} ({o.city})</span>
                                </div>
                              </td>

                              {/* Item & Sizing with Exact Ordered Color Thumbnail */}
                              <td className="py-3.5 px-4">
                                {(() => {
                                  const firstLi = o.lineItems && o.lineItems.length > 0 ? o.lineItems[0] : undefined;
                                  const vis = resolveOrderItemVisual(o, firstLi);
                                  const variantParts = (o.variant || "")
                                    .split("|")
                                    .map((v) => v.trim())
                                    .filter(Boolean);
                                  return (
                                    <div className="flex items-start gap-3">
                                      <button
                                        type="button"
                                        onClick={() => setViewingOrder(o)}
                                        title="Click to view full ordered color photo"
                                        className="relative w-12 h-14 rounded-xl overflow-hidden bg-slate-100 border border-sky-200/80 hover:border-sky-500 shrink-0 shadow-xs cursor-pointer transition"
                                      >
                                        {vis.image ? (
                                          <img
                                            src={vis.image}
                                            alt={o.item}
                                            className="w-full h-full object-cover"
                                          />
                                        ) : (
                                          <div className="w-full h-full flex items-center justify-center text-slate-400">
                                            <ShoppingBag className="w-4 h-4" />
                                          </div>
                                        )}
                                      </button>
                                      <div className="min-w-0 space-y-1">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                          <span className="text-stone-200 font-semibold leading-snug">
                                            {o.item}
                                          </span>
                                          {vis.category && (
                                            <span className="px-1.5 py-0.5 rounded-md bg-sky-500/10 border border-sky-500/20 text-sky-400 text-[9px] font-medium">
                                              {vis.category}
                                            </span>
                                          )}
                                        </div>
                                        <div className="space-y-0.5">
                                          {variantParts.map((part, pIdx) => (
                                            <div
                                              key={pIdx}
                                              className="text-[10px] text-[#e2c9a2] font-mono leading-relaxed flex items-center gap-1.5 flex-wrap"
                                            >
                                              {pIdx === 0 && vis.colorHex && (
                                                <span
                                                  className="w-2.5 h-2.5 rounded-full border border-slate-300 inline-block shrink-0"
                                                  style={{ backgroundColor: vis.colorHex }}
                                                />
                                              )}
                                              <span>{variantParts.length > 1 ? `• ${part}` : part}</span>
                                            </div>
                                          ))}
                                        </div>
                                        {o.tailoringNote && (
                                          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/25 text-[10px] text-amber-300 mt-0.5">
                                            <Scissors className="w-2.5 h-2.5 shrink-0" />
                                            <span>{o.tailoringNote}</span>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })()}
                              </td>

                              {/* Payment & COD Amount */}
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <span className="inline-block px-2.5 py-0.5 rounded-full bg-stone-950 border border-stone-800 text-stone-300 text-[10px] whitespace-nowrap">
                                  {o.paymentMethod}
                                </span>
                                {o.advancePaid > 0 ? (
                                  <div className="text-[10px] text-emerald-400 font-mono mt-0.5">
                                    ৳{o.advancePaid} Advance (Trx: {o.trxId || "Verified"})
                                  </div>
                                ) : (
                                  <div className="text-[10px] text-amber-400 font-mono mt-0.5">
                                    Full COD Due
                                  </div>
                                )}
                                <div className="text-[10px] text-stone-400 font-medium mt-0.5">
                                  Collect: <strong className="text-stone-100 font-serif">৳{codDue.toLocaleString()}</strong>
                                </div>
                              </td>

                              {/* Courier & Status */}
                              <td className="py-3.5 px-4">
                                <div className="space-y-1">
                                  <select
                                    value={o.status}
                                    onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value as Order["status"])}
                                    className={`px-2 py-1 rounded-lg text-[11px] font-medium border focus:outline-none cursor-pointer ${
                                      o.status === "Pending"
                                        ? "bg-amber-950/60 text-amber-300 border-amber-800/60"
                                        : o.status === "Confirmed"
                                        ? "bg-blue-950/60 text-blue-300 border-blue-800/60"
                                        : o.status === "Shipped"
                                        ? "bg-purple-950/60 text-purple-300 border-purple-800/60"
                                        : o.status === "Delivered"
                                        ? "bg-emerald-950/60 text-emerald-300 border-emerald-800/60"
                                        : "bg-rose-950/60 text-rose-300 border-rose-800/60"
                                    }`}
                                  >
                                    <option value="Pending">Pending</option>
                                    <option value="Confirmed">Confirmed</option>
                                    <option value="Shipped">Shipped</option>
                                    <option value="Delivered">Delivered</option>
                                    <option value="Returned">Returned</option>
                                    <option value="Exchange">Exchange</option>
                                    <option value="Cancelled">Cancelled</option>
                                  </select>

                                  {/* Live Courier Tracking Link */}
                                  {o.trackingId ? (
                                    <a
                                      href={
                                        o.courier?.toLowerCase().includes("pathao")
                                          ? `https://merchant.pathao.com/tracking?consignment_id=${o.trackingId}`
                                          : `https://steadfast.com.bd/t/${o.trackingId}`
                                      }
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-[10px] text-sky-400 font-mono flex items-center gap-1 hover:underline"
                                      title={`Open ${o.courier || "Steadfast"} Live Tracking`}
                                    >
                                      <Truck className="w-2.5 h-2.5" />
                                      <span>{o.trackingId}</span>
                                      <ExternalLink className="w-2.5 h-2.5 text-stone-500" />
                                    </a>
                                  ) : (
                                    <div className="flex flex-wrap items-center gap-2">
                                      <button
                                        onClick={() => handleBookCourier(o.id)}
                                        className="text-[10px] text-sky-600 hover:text-sky-800 underline cursor-pointer"
                                      >
                                        + Steadfast
                                      </button>
                                      <button
                                        onClick={() => handleBookPathao(o.id)}
                                        className="text-[10px] text-amber-700 hover:text-amber-900 underline cursor-pointer font-medium"
                                      >
                                        + Pathao
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </td>

                              {/* Row Actions */}
                              <td className="py-3.5 px-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  {/* 1-Click WhatsApp Direct Message Button */}
                                  <a
                                    href={`https://wa.me/880${cleanPhone}?text=${encodeURIComponent(waMessage)}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="p-1.5 rounded-lg bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-800/50 transition cursor-pointer"
                                    title="Send WhatsApp confirmation"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" />
                                  </a>

                                  <button
                                    type="button"
                                    onClick={() => setViewingOrder(o)}
                                    className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold inline-flex items-center gap-1 transition cursor-pointer shrink-0"
                                    title="অর্ডারকৃত প্রোডাক্ট ও অরিজিনাল কালার ছবি দেখুন"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>View</span>
                                  </button>

                                  <button
                                    onClick={() => handleCheckCustomerPerformance(o.phone, o.customerName)}
                                    className="px-2 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-[10px] font-semibold transition cursor-pointer shrink-0"
                                    title="কাস্টমারের অর্ডার ও ক্যানসেল হিস্ট্রি চেক করুন"
                                  >
                                    হিস্ট্রি চেক
                                  </button>

                                  <button
                                    onClick={() => setSelectedOrder(o)}
                                    className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-[#e2c9a2] border border-[#c5a880]/30 text-xs font-medium transition cursor-pointer shrink-0"
                                  >
                                    Slip / Invoice
                                  </button>

                                  <button
                                    onClick={() => handleDeleteOrder(o.id)}
                                    className="p-1 rounded text-stone-500 hover:text-rose-400"
                                    title="Delete order"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* ORDERS PAGINATION */}
              {renderPaginationBar(
                safeOrderPage,
                orderTotalPages,
                filteredOrders.length,
                orderPerPage,
                setOrderPage,
                setOrderPerPage
              )}
            </div>
          )}

          {/* TAB: CUSTOMERS */}
          {activeTab === "customers" && (
            <div className="space-y-4">
              {/* Segment Filters & Search Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {(["All", "VIP Platinum", "Gold Loyal", "Regular", "New Customer"] as const).map((tier) => {
                    const count = tier === "All" ? customers.length : customers.filter((c) => c.tier === tier).length;
                    return (
                      <button
                        key={tier}
                        onClick={() => setCustomerFilterTier(tier)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition shrink-0 flex items-center gap-1.5 ${
                          customerFilterTier === tier
                            ? "bg-[#c5a880] text-stone-950 font-semibold shadow"
                            : "bg-stone-900 text-stone-400 hover:text-stone-200 border border-stone-800"
                        }`}
                      >
                        <span>{tier}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                            customerFilterTier === tier ? "bg-stone-950/30 text-stone-950 font-bold" : "bg-stone-800 text-stone-400"
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" />
                    <input
                      type="text"
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                      placeholder="Search Customer, Phone, City..."
                      className="w-full pl-8 pr-3 py-1.5 bg-stone-900 border border-stone-800 rounded-xl text-xs text-stone-200 focus:outline-none focus:border-[#c5a880]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const vipNums = customers
                        .filter((c) => c.tier === "VIP Platinum" || c.tier === "Gold Loyal")
                        .map((c) => c.phone)
                        .join(", ");
                      if (typeof navigator !== "undefined" && navigator.clipboard) {
                        navigator.clipboard.writeText(vipNums);
                      }
                      showToast("Copied VIP & Gold numbers for WhatsApp Broadcast!");
                      logActivity("Copied VIP WhatsApp Broadcast list");
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#c5a880]/15 border border-[#c5a880]/30 hover:bg-[#c5a880]/25 text-[#e2c9a2] text-xs font-medium flex items-center gap-1.5 transition cursor-pointer shrink-0"
                    title="Copy VIP & Gold Loyal numbers for Eid/New Arrival broadcast"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Copy VIP List</span>
                  </button>

                  <button
                    onClick={handleExportCustomersCSV}
                    className="px-3 py-1.5 rounded-xl bg-stone-900 border border-stone-800 hover:bg-stone-800 text-stone-300 text-xs font-medium flex items-center gap-1.5 transition cursor-pointer shrink-0"
                    title="Export all customers to Excel / CSV"
                  >
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              {/* MOBILE CARDS VIEW (Visible on phone < 640px) */}
              <div className="space-y-3 sm:hidden">
                {(() => {
                  const filtered = customers.filter((c) => {
                    const matchTier = customerFilterTier === "All" || c.tier === customerFilterTier;
                    const matchSearch =
                      c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
                      c.phone.includes(customerSearch) ||
                      c.address.toLowerCase().includes(customerSearch.toLowerCase());
                    return matchTier && matchSearch;
                  });

                  if (filtered.length === 0) {
                    return (
                      <div className="text-center py-12 bg-stone-900/40 rounded-2xl border border-stone-800 text-stone-400 text-xs">
                        No customers found matching criteria.
                      </div>
                    );
                  }

                  return filtered.map((c) => {
                    const cleanPhone = c.phone.replace(/\D/g, "");
                    return (
                      <div key={c.id} className="p-4 rounded-2xl bg-stone-900/70 border border-stone-800 space-y-3">
                        <div className="flex items-center justify-between border-b border-stone-800/80 pb-2">
                          <div>
                            <span className="font-medium text-stone-200 text-sm block">{c.name}</span>
                            <span className="text-[10px] text-stone-500 font-mono">{c.id}</span>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                              c.tier === "VIP Platinum"
                                ? "bg-amber-950/60 text-[#e2c9a2] border-[#c5a880]/50"
                                : c.tier === "Gold Loyal"
                                ? "bg-sky-950/60 text-sky-300 border-sky-800/50"
                                : c.tier === "Regular"
                                ? "bg-stone-800 text-stone-300 border-stone-700"
                                : "bg-emerald-950/60 text-emerald-300 border-emerald-800/50"
                            }`}
                          >
                            {c.tier}
                          </span>
                        </div>

                        <div className="space-y-1 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="text-stone-400">Contact:</span>
                            <a href={`tel:${c.phone}`} className="text-[#c5a880] font-mono hover:underline">
                              {c.phone}
                            </a>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-stone-400">Location:</span>
                            <span className="text-stone-200 truncate max-w-[200px]">{c.city}</span>
                          </div>
                          {(c.preferredSize || c.preferredLength) && (
                            <div className="flex items-center justify-between">
                              <span className="text-stone-400">Prefers:</span>
                              <span className="text-[#e2c9a2] font-mono text-[11px]">
                                {c.preferredSize} {c.preferredLength && `• ${c.preferredLength}`}
                              </span>
                            </div>
                          )}
                          <div className="flex items-center justify-between pt-1 border-t border-stone-800/80">
                            <span className="text-stone-400">Total Orders: {c.totalOrders}</span>
                            <span className="font-serif font-bold text-stone-100 text-sm">
                              ৳ {c.totalSpent.toLocaleString()}
                            </span>
                          </div>
                        </div>

                        {/* Mobile Actions */}
                        <div className="flex items-center justify-between pt-2 border-t border-stone-800/80">
                          <div className="flex items-center gap-1.5">
                            <a
                              href={`https://wa.me/880${cleanPhone}`}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2.5 py-1 text-xs rounded-lg bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-800/50 flex items-center gap-1"
                            >
                              <MessageCircle className="w-3 h-3" />
                              <span>WhatsApp</span>
                            </a>
                            <a
                              href={`tel:${c.phone}`}
                              className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700"
                            >
                              <Phone className="w-3.5 h-3.5" />
                            </a>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => setSelectedCustomer(c)}
                              className="px-2.5 py-1 text-xs rounded-lg bg-stone-800 hover:bg-stone-700 text-[#e2c9a2] border border-[#c5a880]/30 transition"
                            >
                              Profile & Orders
                            </button>
                            <button
                              onClick={() => handleDeleteCustomer(c.id, c.name)}
                              className="p-1.5 rounded-lg text-stone-500 hover:text-rose-400"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>

              {/* DESKTOP TABLE VIEW (Visible on tablet & desktop >= 640px) */}
              <div className="hidden sm:block rounded-2xl bg-stone-900/60 border border-stone-800/80 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-stone-300 min-w-[760px]">
                    <thead className="text-[11px] uppercase tracking-wider text-stone-500 bg-stone-950/80 border-b border-stone-800">
                      <tr>
                        <th className="py-3.5 px-4 font-medium">Customer Profile</th>
                        <th className="py-3.5 px-4 font-medium">Contact & Location</th>
                        <th className="py-3.5 px-4 font-medium">Membership Tier</th>
                        <th className="py-3.5 px-4 font-medium">Sizing Preference</th>
                        <th className="py-3.5 px-4 font-medium">Total Spent (LTV)</th>
                        <th className="py-3.5 px-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-800/60">
                      {(() => {
                        const filtered = customers.filter((c) => {
                          const matchTier = customerFilterTier === "All" || c.tier === customerFilterTier;
                          const matchSearch =
                            c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
                            c.phone.includes(customerSearch) ||
                            c.address.toLowerCase().includes(customerSearch.toLowerCase());
                          return matchTier && matchSearch;
                        });

                        if (filtered.length === 0) {
                          return (
                            <tr>
                              <td colSpan={6} className="text-center py-10 text-stone-400">
                                No customers found matching criteria.
                              </td>
                            </tr>
                          );
                        }

                        return filtered.map((c) => {
                          const cleanPhone = c.phone.replace(/\D/g, "");
                          return (
                            <tr key={c.id} className="hover:bg-stone-900/40">
                              <td className="py-3.5 px-4">
                                <div className="font-medium text-stone-100">{c.name}</div>
                                <div className="text-[10px] text-stone-500 font-mono mt-0.5">
                                  {c.id} {c.email && `• ${c.email}`}
                                </div>
                              </td>

                              <td className="py-3.5 px-4">
                                <div className="font-mono text-stone-300 flex items-center gap-1">
                                  <Phone className="w-3 h-3 text-stone-500" />
                                  <a href={`tel:${c.phone}`} className="hover:underline">{c.phone}</a>
                                </div>
                                <div className="text-[10px] text-stone-400 flex items-center gap-1 mt-0.5">
                                  <MapPin className="w-3 h-3 text-stone-500" />
                                  <span className="truncate max-w-xs">{c.address} ({c.city})</span>
                                </div>
                              </td>

                              <td className="py-3.5 px-4">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                                    c.tier === "VIP Platinum"
                                      ? "bg-amber-950/60 text-[#e2c9a2] border-[#c5a880]/50"
                                      : c.tier === "Gold Loyal"
                                      ? "bg-sky-950/60 text-sky-300 border-sky-800/50"
                                      : c.tier === "Regular"
                                      ? "bg-stone-800 text-stone-300 border-stone-700"
                                      : "bg-emerald-950/60 text-emerald-300 border-emerald-800/50"
                                  }`}
                                >
                                  {c.tier}
                                </span>
                              </td>

                              <td className="py-3.5 px-4 font-mono text-[11px]">
                                {c.preferredSize || c.preferredLength ? (
                                  <span className="text-[#c5a880]">
                                    {c.preferredSize || "S/M/L"} {c.preferredLength && `• ${c.preferredLength}`}
                                  </span>
                                ) : (
                                  <span className="text-stone-500 text-[10px]">Standard</span>
                                )}
                              </td>

                              <td className="py-3.5 px-4">
                                <div className="font-serif font-medium text-stone-100 text-sm">
                                  ৳ {c.totalSpent.toLocaleString()}
                                </div>
                                <div className="text-[10px] text-stone-400 font-sans mt-0.5">
                                  {c.totalOrders} {c.totalOrders === 1 ? "order" : "orders"}
                                </div>
                              </td>

                              <td className="py-3.5 px-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <a
                                    href={`https://wa.me/880${cleanPhone}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="p-1.5 rounded-lg bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-800/50 transition cursor-pointer"
                                    title="Chat on WhatsApp"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" />
                                  </a>
                                  <button
                                    onClick={() => setSelectedCustomer(c)}
                                    className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-[#e2c9a2] border border-[#c5a880]/30 text-xs font-medium transition cursor-pointer"
                                  >
                                    View History
                                  </button>
                                  <button
                                    onClick={() => handleDeleteCustomer(c.id, c.name)}
                                    className="p-1.5 rounded-lg text-stone-500 hover:text-rose-400 cursor-pointer"
                                    title="Remove customer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        });
                      })()}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: FINANCE, PROFIT & COD SETTLEMENT */}
          {activeTab === "finance" && (
            <div className="space-y-6">
              {(() => {
                const validOrders = orders.filter((o) => o.status !== "Cancelled" && o.status !== "Returned");
                const grossSales = validOrders.reduce((sum, o) => sum + o.price, 0);
                const estimatedCOGS = validOrders.reduce((sum, o) => {
                  if (o.lineItems && o.lineItems.length > 0) {
                    return (
                      sum +
                      o.lineItems.reduce((ls, li) => {
                        const prod = products.find((p) => p.id === li.productId);
                        const unitCost = prod?.costPrice ?? Math.round(li.price * 0.48);
                        return ls + unitCost * (li.quantity || 1);
                      }, 0)
                    );
                  }
                  const prod = products.find((p) => p.name === o.item);
                  const unitCost = prod?.costPrice ?? Math.round(o.price * 0.48);
                  return sum + unitCost * (o.quantity || 1);
                }, 0);

                const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
                const totalAdSpend = expenses
                  .filter((e) => e.category === "Facebook Ads")
                  .reduce((sum, e) => sum + e.amount, 0);
                const totalCODVolume = validOrders.reduce(
                  (sum, o) => sum + Math.max(0, o.price + o.deliveryCharge - o.advancePaid),
                  0
                );
                const codFee = Math.round(totalCODVolume * 0.01);
                const netProfit = grossSales - estimatedCOGS - totalExpenses - codFee;

                const courierOrders = orders.filter(
                  (o) => (o.status === "Shipped" || o.status === "Delivered") && o.price + o.deliveryCharge - o.advancePaid > 0
                );
                const pendingCourierCash = courierOrders
                  .filter((o) => !o.courierSettled)
                  .reduce((sum, o) => sum + Math.max(0, o.price + o.deliveryCharge - o.advancePaid), 0);

                return (
                  <>
                    {/* 4 Financial KPI Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="p-5 rounded-2xl bg-stone-900/60 border border-stone-800/80 space-y-2">
                        <span className="text-[11px] uppercase tracking-wider text-stone-400">Gross Product Sales</span>
                        <div className="text-2xl font-serif font-bold text-stone-100">
                          ৳ {grossSales.toLocaleString()}
                        </div>
                        <div className="text-[11px] text-stone-400">
                          {validOrders.length} active/completed orders
                        </div>
                      </div>

                      <div className="p-5 rounded-2xl bg-stone-900/60 border border-emerald-900/40 space-y-2">
                        <span className="text-[11px] uppercase tracking-wider text-emerald-400">Estimated Net Profit</span>
                        <div className={`text-2xl font-serif font-bold ${netProfit >= 0 ? "text-emerald-300" : "text-rose-400"}`}>
                          ৳ {netProfit.toLocaleString()}
                        </div>
                        <div className="text-[11px] text-stone-400">
                          After COGS (৳{estimatedCOGS.toLocaleString()}) & 1% COD fee
                        </div>
                      </div>

                      <div className="p-5 rounded-2xl bg-stone-900/60 border border-purple-900/40 space-y-2">
                        <span className="text-[11px] uppercase tracking-wider text-purple-300">Pending Courier COD</span>
                        <div className="text-2xl font-serif font-bold text-purple-200">
                          ৳ {pendingCourierCash.toLocaleString()}
                        </div>
                        <div className="text-[11px] text-stone-400">
                          Unsettled with Steadfast / Pathao
                        </div>
                      </div>

                      <div className="p-5 rounded-2xl bg-stone-900/60 border border-amber-900/40 space-y-2">
                        <span className="text-[11px] uppercase tracking-wider text-amber-300">Ads & Ops Expenses</span>
                        <div className="text-2xl font-serif font-bold text-amber-200">
                          ৳ {totalExpenses.toLocaleString()}
                        </div>
                        <div className="text-[11px] text-stone-400">
                          FB Boost: ৳{totalAdSpend.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Left: Daily Expense & Facebook Ads Logger */}
                      <div className="p-5 rounded-2xl bg-stone-900/60 border border-stone-800/80 space-y-4">
                        <div className="border-b border-stone-800 pb-3">
                          <h3 className="font-serif text-base font-medium text-stone-100">
                            Daily Expense & Facebook Boost Logger
                          </h3>
                          <p className="text-xs text-stone-400 mt-0.5">
                            Log daily Meta Ads ($ converts @ ৳122), Karigor wages, or Packaging costs.
                          </p>
                        </div>

                        <form onSubmit={handleAddExpense} className="space-y-3 text-xs">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <div>
                              <label className="block text-stone-400 text-[10px] mb-1">Category</label>
                              <select
                                value={expCategory}
                                onChange={(e) => setExpCategory(e.target.value as ExpenseItem["category"])}
                                className="w-full px-2.5 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-200 focus:border-[#c5a880] focus:outline-none"
                              >
                                <option value="Facebook Ads">Facebook Ads</option>
                                <option value="Karigor / Tailor">Karigor / Tailor</option>
                                <option value="Packaging & Box">Packaging & Box</option>
                                <option value="Fabric Purchase">Fabric Purchase</option>
                                <option value="Other">Other</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-stone-400 text-[10px] mb-1">Amount (BDT ৳)</label>
                              <input
                                type="number"
                                value={expAmount}
                                onChange={(e) => {
                                  setExpAmount(e.target.value);
                                  setExpUsd("");
                                }}
                                placeholder="e.g. 2500"
                                className="w-full px-3 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 font-mono focus:border-[#c5a880] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-stone-400 text-[10px] mb-1">Or USD ($) @ ৳122</label>
                              <input
                                type="number"
                                step="0.01"
                                value={expUsd}
                                onChange={(e) => {
                                  setExpUsd(e.target.value);
                                  setExpAmount(e.target.value ? String(Math.round(Number(e.target.value) * 122)) : "");
                                }}
                                placeholder="e.g. 25"
                                className="w-full px-3 py-2 bg-stone-950 border border-stone-800 rounded-xl text-sky-300 font-mono focus:border-[#c5a880] focus:outline-none"
                              />
                            </div>
                          </div>

                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              value={expNote}
                              onChange={(e) => setExpNote(e.target.value)}
                              placeholder="Note (e.g. Eid Abaya Boost Campaign)"
                              className="flex-1 px-3 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 focus:border-[#c5a880] focus:outline-none"
                            />
                            <button
                              type="submit"
                              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#c5a880] to-[#d4af37] text-stone-950 font-semibold hover:brightness-105 transition cursor-pointer shrink-0"
                            >
                              + Log Expense
                            </button>
                          </div>
                        </form>

                        <div className="space-y-2 max-h-64 overflow-y-auto pt-2">
                          {expenses.map((exp) => (
                            <div
                              key={exp.id}
                              className="p-3 rounded-xl bg-stone-950/70 border border-stone-800 flex items-center justify-between gap-2 text-xs"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="px-2 py-0.5 rounded bg-stone-800 text-[#e2c9a2] text-[10px] font-medium">
                                    {exp.category}
                                  </span>
                                  <span className="text-[10px] text-stone-500">{exp.date}</span>
                                </div>
                                <div className="text-stone-300 truncate mt-1">{exp.note}</div>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <div className="text-right">
                                  <div className="font-serif font-bold text-rose-300">- ৳{exp.amount.toLocaleString()}</div>
                                  {exp.usdAmount && (
                                    <div className="text-[9px] text-sky-400 font-mono">${exp.usdAmount} USD</div>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setExpenses(expenses.filter((x) => x.id !== exp.id))}
                                  className="p-1 text-stone-500 hover:text-rose-400 cursor-pointer"
                                  title="Delete expense"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Right: Courier COD Settlement Reconciliation */}
                      <div className="p-5 rounded-2xl bg-stone-900/60 border border-stone-800/80 space-y-4">
                        <div className="border-b border-stone-800 pb-3">
                          <h3 className="font-serif text-base font-medium text-stone-100">
                            Steadfast & Pathao COD Settlement Ledger
                          </h3>
                          <p className="text-xs text-stone-400 mt-0.5">
                            Mark parcels as &quot;Settled&quot; once courier transfers cash to your bKash/Bank.
                          </p>
                        </div>

                        <div className="space-y-2.5 max-h-80 overflow-y-auto">
                          {courierOrders.length === 0 ? (
                            <div className="text-center py-8 text-stone-500 text-xs">
                              No shipped or delivered COD orders yet.
                            </div>
                          ) : (
                            courierOrders.map((ord) => {
                              const codDue = Math.max(0, ord.price + ord.deliveryCharge - ord.advancePaid);
                              const fee = Math.round(codDue * 0.01);
                              const netReceivable = codDue - fee;
                              return (
                                <div
                                  key={ord.id}
                                  className="p-3 rounded-xl bg-stone-950/70 border border-stone-800 flex items-center justify-between gap-3 text-xs"
                                >
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <span className="font-mono font-semibold text-[#c5a880]">{ord.id}</span>
                                      <span className="text-[10px] text-stone-400">{ord.courier}</span>
                                      {ord.trackingId && (
                                        <span className="text-[10px] font-mono text-sky-400">{ord.trackingId}</span>
                                      )}
                                    </div>
                                    <div className="text-stone-300 mt-0.5">{ord.customerName}</div>
                                    <div className="text-[10px] text-stone-500 mt-0.5">
                                      COD: ৳{codDue.toLocaleString()} • 1% Fee: -৳{fee} • Net:{" "}
                                      <strong className="text-stone-200">৳{netReceivable.toLocaleString()}</strong>
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => handleToggleOrderSettled(ord.id)}
                                    className={`px-3 py-1.5 rounded-xl text-[11px] font-medium border transition cursor-pointer shrink-0 ${
                                      ord.courierSettled
                                        ? "bg-emerald-950/60 text-emerald-300 border-emerald-800/60"
                                        : "bg-stone-800 hover:bg-stone-700 text-amber-300 border-amber-700/40"
                                    }`}
                                  >
                                    {ord.courierSettled ? "Settled ✓" : "Mark Settled"}
                                  </button>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          )}

          {/* TAB: KARIGOR & PRODUCTION */}
          {activeTab === "production" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left: Fabric Roll Inventory (গজ হিসাব) */}
                <div className="p-5 rounded-2xl bg-stone-900/60 border border-stone-800/80 space-y-4">
                  <div className="border-b border-stone-800 pb-3">
                    <h3 className="font-serif text-base font-medium text-stone-100">
                      Fabric Roll Stock (গজ হিসাব)
                    </h3>
                    <p className="text-xs text-stone-400 mt-0.5">
                      Track Korean Nida, Dubai Cherry, and Chiffon rolls before cutting.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {fabrics.map((fab) => (
                      <div
                        key={fab.id}
                        className="p-3.5 rounded-xl bg-stone-950/80 border border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <div className="font-medium text-stone-100">{fab.name}</div>
                          <div className="text-[11px] text-stone-400 mt-0.5">
                            Shade: {fab.color} • ৳{fab.costPerYard}/yd
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleAdjustFabricYards(fab.id, -5)}
                            className="px-2 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 font-mono cursor-pointer"
                          >
                            -5y
                          </button>
                          <span
                            className={`font-mono font-bold text-sm px-2.5 py-1 rounded-lg border ${
                              fab.yards < 50
                                ? "bg-rose-950/50 text-rose-300 border-rose-800/50"
                                : "bg-stone-900 text-[#e2c9a2] border-stone-800"
                            }`}
                          >
                            {fab.yards} yds
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAdjustFabricYards(fab.id, 10)}
                            className="px-2 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-emerald-300 font-mono cursor-pointer"
                          >
                            +10y
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right: Master Tailor / Karigor Cutting Batches */}
                <div className="p-5 rounded-2xl bg-stone-900/60 border border-stone-800/80 space-y-4">
                  <div className="border-b border-stone-800 pb-3">
                    <h3 className="font-serif text-base font-medium text-stone-100">
                      Karigor / Tailor Cutting Batches
                    </h3>
                    <p className="text-xs text-stone-400 mt-0.5">
                      Assign cutting & stitching batches to your workshop masters.
                    </p>
                  </div>

                  {/* Quick Assign Form */}
                  <form onSubmit={handleAddKarigorBatch} className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <select
                      value={newBatchProdId}
                      onChange={(e) => setNewBatchProdId(e.target.value)}
                      className="col-span-2 px-2.5 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-200 focus:border-[#c5a880] focus:outline-none"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={newBatchTailor}
                      onChange={(e) => setNewBatchTailor(e.target.value)}
                      placeholder="Master Name"
                      className="px-2.5 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 focus:border-[#c5a880] focus:outline-none"
                    />
                    <input
                      type="number"
                      min={1}
                      value={newBatchQty}
                      onChange={(e) => setNewBatchQty(e.target.value)}
                      placeholder="Qty"
                      className="px-2.5 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 font-mono focus:border-[#c5a880] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={newBatchDue}
                      onChange={(e) => setNewBatchDue(e.target.value)}
                      placeholder="Due Date (e.g. Friday)"
                      className="col-span-2 sm:col-span-2 px-2.5 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 focus:border-[#c5a880] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="col-span-2 px-3 py-2 rounded-xl bg-gradient-to-r from-[#c5a880] to-[#d4af37] text-stone-950 font-semibold hover:brightness-105 transition cursor-pointer"
                    >
                      + Assign New Batch
                    </button>
                  </form>

                  {/* Active Batches List */}
                  <div className="space-y-2.5 max-h-64 overflow-y-auto pt-1">
                    {batches.map((b) => (
                      <div
                        key={b.id}
                        className="p-3.5 rounded-xl bg-stone-950/80 border border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[#c5a880] font-semibold">{b.batchCode}</span>
                            <span className="text-[10px] text-stone-400">• {b.masterTailor}</span>
                          </div>
                          <div className="font-medium text-stone-200 mt-0.5">{b.productName}</div>
                          <div className="text-[10px] text-stone-500 mt-0.5">
                            Quantity: <strong className="text-stone-300">{b.quantity} pcs</strong> • Due: {b.dueDate}
                          </div>
                        </div>

                        <select
                          value={b.status}
                          onChange={(e) => handleUpdateBatchStatus(b.id, e.target.value as KarigorBatch["status"])}
                          className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border cursor-pointer ${
                            b.status === "Ready"
                              ? "bg-emerald-950/60 text-emerald-300 border-emerald-800/60"
                              : b.status === "Stitching"
                              ? "bg-purple-950/60 text-purple-300 border-purple-800/60"
                              : b.status === "Finishing"
                              ? "bg-sky-950/60 text-sky-300 border-sky-800/60"
                              : "bg-amber-950/60 text-amber-300 border-amber-800/60"
                          }`}
                        >
                          <option value="Cutting">Cutting</option>
                          <option value="Stitching">Stitching</option>
                          <option value="Finishing">Finishing</option>
                          <option value="Ready">Ready ✓</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: REVIEWS */}
          {activeTab === "reviews" && (
            <div className="space-y-6">
              {/* Global Toggle Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-stone-900/60 border border-stone-800/80 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-serif text-base font-medium text-stone-100">
                    Storefront Product Reviews
                  </h3>
                  <p className="text-xs text-stone-400 mt-0.5">
                    Show or hide customer reviews &amp; star ratings under products on the storefront.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const next = !showProductReviews;
                    setShowProductReviews(next);
                    try {
                      await fetch("/api/admin/sync", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          type: "settings",
                          data: buildSettingsPayload({ showProductReviews: next }),
                        }),
                      });
                      showToast(
                        next
                          ? "Product reviews enabled on storefront!"
                          : "Product reviews hidden on storefront."
                      );
                    } catch {}
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    showProductReviews
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30"
                      : "bg-stone-800 text-stone-300 border border-stone-700 hover:bg-stone-700"
                  }`}
                >
                  {showProductReviews ? "Reviews: Visible on Storefront ✓" : "Reviews: Hidden"}
                </button>
              </div>

              {/* Add Review Form */}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!revName.trim() || !revComment.trim()) return;
                  setIsSavingReview(true);
                  try {
                    const res = await fetch("/api/reviews", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        productId: revProductId,
                        reviewerName: revName.trim(),
                        location: revLocation.trim() || "Dhaka",
                        rating: revRating,
                        comment: revComment.trim(),
                        isApproved: true,
                      }),
                    });
                    const data = await res.json();
                    if (res.ok && data.review) {
                      setReviews((prev) => [data.review, ...prev]);
                      setRevName("");
                      setRevComment("");
                      setRevRating(5);
                      showToast("Review added to product!");
                    }
                  } finally {
                    setIsSavingReview(false);
                  }
                }}
                className="p-4 sm:p-6 rounded-2xl bg-stone-900/60 border border-stone-800/80 space-y-4"
              >
                <h3 className="font-serif text-base font-medium text-stone-100">
                  Add Product Review
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div>
                    <label className="block text-stone-400 mb-1">Select Product</label>
                    <select
                      value={revProductId}
                      onChange={(e) => setRevProductId(e.target.value)}
                      className="w-full px-3 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 focus:border-[#c5a880] focus:outline-none"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.id})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-stone-400 mb-1">Customer Name</label>
                    <input
                      type="text"
                      required
                      value={revName}
                      onChange={(e) => setRevName(e.target.value)}
                      placeholder="e.g. Tasnim Akter"
                      className="w-full px-3 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 focus:border-[#c5a880] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-400 mb-1">City / Area</label>
                    <input
                      type="text"
                      value={revLocation}
                      onChange={(e) => setRevLocation(e.target.value)}
                      placeholder="e.g. Uttara, Dhaka"
                      className="w-full px-3 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 focus:border-[#c5a880] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-400 mb-1">Rating (1-5)</label>
                    <select
                      value={revRating}
                      onChange={(e) => setRevRating(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 focus:border-[#c5a880] focus:outline-none"
                    >
                      <option value={5}>★★★★★ (5/5)</option>
                      <option value={4}>★★★★☆ (4/5)</option>
                      <option value={3}>★★★☆☆ (3/5)</option>
                      <option value={2}>★★☆☆☆ (2/5)</option>
                      <option value={1}>★☆☆☆☆ (1/5)</option>
                    </select>
                  </div>
                </div>
                <div className="text-xs">
                  <label className="block text-stone-400 mb-1">Review Comment</label>
                  <textarea
                    rows={2}
                    required
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    placeholder="Write customer feedback..."
                    className="w-full px-3 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 focus:border-[#c5a880] focus:outline-none resize-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSavingReview}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#c5a880] to-[#d4af37] text-stone-950 font-semibold text-xs hover:brightness-105 transition cursor-pointer disabled:opacity-60"
                >
                  {isSavingReview ? "Posting..." : "+ Post Review to Product"}
                </button>
              </form>

              {/* Existing Reviews List */}
              <div className="p-4 sm:p-6 rounded-2xl bg-stone-900/60 border border-stone-800/80 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-serif text-base font-medium text-stone-100">
                    সব প্রোডাক্ট রিভিউ ({reviews.length})
                  </h3>
                  <input
                    type="text"
                    value={reviewSearch}
                    onChange={(e) => setReviewSearch(e.target.value)}
                    placeholder="রিভিউ বা কাস্টমারের নাম খুঁজুন..."
                    className="w-full sm:w-64 px-3 py-1.5 bg-slate-50 border border-sky-200 rounded-xl text-xs text-slate-900 focus:border-sky-500 focus:outline-none"
                  />
                </div>
                {reviews.length === 0 ? (
                  <p className="text-xs text-stone-400">No reviews yet.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {reviews
                      .filter((rev) => {
                        const q = reviewSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          rev.reviewerName.toLowerCase().includes(q) ||
                          rev.comment.toLowerCase().includes(q) ||
                          rev.productId.toLowerCase().includes(q)
                        );
                      })
                      .map((rev) => {
                      const prod = products.find((p) => p.id === rev.productId);
                      return (
                        <div
                          key={rev.id}
                          className="p-4 rounded-xl bg-stone-950/80 border border-stone-800 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-xs font-semibold text-[#c5a880]">
                                {prod ? prod.name : rev.productId}
                              </div>
                              <div className="text-[11px] text-stone-300 font-medium">
                                {rev.reviewerName} · <span className="text-stone-500">{rev.location}</span>
                              </div>
                            </div>
                            <span className="text-xs text-amber-400 font-mono">
                              {"★".repeat(rev.rating)}
                            </span>
                          </div>
                          <p className="text-xs text-stone-300 leading-relaxed">
                            &ldquo;{rev.comment}&rdquo;
                          </p>
                          <div className="flex items-center justify-between pt-2 border-t border-stone-800/80">
                            <button
                              type="button"
                              onClick={async () => {
                                const nextApproved = !rev.isApproved;
                                await fetch("/api/reviews", {
                                  method: "PATCH",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ id: rev.id, isApproved: nextApproved }),
                                });
                                setReviews((prev) =>
                                  prev.map((r) =>
                                    r.id === rev.id ? { ...r, isApproved: nextApproved } : r
                                  )
                                );
                                showToast(nextApproved ? "Review visible" : "Review hidden");
                              }}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold cursor-pointer ${
                                rev.isApproved
                                  ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                                  : "bg-stone-800 text-stone-400 border border-stone-700"
                              }`}
                            >
                              {rev.isApproved ? "Visible ✓" : "Hidden"}
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await fetch(`/api/reviews?id=${encodeURIComponent(rev.id)}`, {
                                  method: "DELETE",
                                });
                                setReviews((prev) => prev.filter((r) => r.id !== rev.id));
                                showToast("Review deleted");
                              }}
                              className="p-1.5 rounded-lg text-stone-400 hover:text-rose-400 hover:bg-rose-950/40 transition cursor-pointer"
                              title="Delete review"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: COUPONS */}
          {activeTab === "coupons" && (
            <div className="p-4 sm:p-6 rounded-2xl bg-stone-900/60 border border-stone-800/80 space-y-4">
              <h3 className="font-serif text-base font-medium text-stone-100">
                Discount Coupons & Promo Codes
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {coupons.map((c) => (
                  <div key={c.code} className="p-4 rounded-xl bg-stone-950/80 border border-stone-800 flex items-center justify-between">
                    <div>
                      <div className="font-mono text-sm font-semibold text-[#c5a880] tracking-wider">
                        {c.code}
                      </div>
                      <p className="text-xs text-stone-300 mt-1">
                        {c.discountPercent}% Discount on orders above ৳{c.minOrder}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-800/50 text-emerald-300 text-[10px] font-medium">
                        {c.status}
                      </span>
                      <button
                        onClick={() => handleDeleteCoupon(c.code)}
                        className="p-1 rounded text-stone-500 hover:text-red-400 transition cursor-pointer"
                        title="Delete Coupon"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: BEST SELLERS */}
          {activeTab === "best_sellers" && (
            <div className="space-y-5">
              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-sky-200 flex flex-wrap items-center justify-between gap-3 shadow-xs">
                <div>
                  <h3 className="font-serif text-base font-semibold text-slate-900 flex items-center gap-2">
                    <Award className="w-5 h-5 text-[#D4AF37]" />
                    <span>সবচেয়ে বেশি বিক্রিত প্রোডাক্ট (Best Sellers)</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    কোন প্রোডাক্ট কত পিস এবং কত টাকার বিক্রি হয়েছে তার লাইভ তালিকা। এখান থেকে Hot বা Best Seller ব্যাজ অন করতে পারবেন।
                  </p>
                </div>
                <input
                  type="text"
                  value={bestSellerSearch}
                  onChange={(e) => setBestSellerSearch(e.target.value)}
                  placeholder="প্রোডাক্ট বা ক্যাটাগরি খুঁজুন..."
                  className="w-full sm:w-64 px-3 py-2 bg-slate-50 border border-sky-200 rounded-xl text-xs text-slate-900 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div className="rounded-2xl bg-white border border-sky-200 overflow-x-auto shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-sky-50/80 border-b border-sky-100 text-[10px] uppercase tracking-wider text-slate-600">
                    <tr>
                      <th className="py-3 px-4">Rank</th>
                      <th className="py-3 px-4">Product</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4 text-right">Units Sold</th>
                      <th className="py-3 px-4 text-right">Total Revenue</th>
                      <th className="py-3 px-4 text-center">Storefront Badges</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sky-100">
                    {bestSellingStats
                      .filter((row) => {
                        const q = bestSellerSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          row.product.name.toLowerCase().includes(q) ||
                          row.product.category.toLowerCase().includes(q)
                        );
                      })
                      .map((row, idx) => (
                      <tr key={row.product.id} className="hover:bg-sky-50/40 transition">
                        <td className="py-3 px-4 font-mono font-bold text-slate-700">
                          {idx < 3 ? (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-br from-[#FDE68A] to-[#D4AF37] text-slate-900 text-[11px]">
                              #{idx + 1}
                            </span>
                          ) : (
                            `#${idx + 1}`
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={row.product.image}
                              alt={row.product.name}
                              className="w-10 h-10 rounded-lg object-cover border border-sky-100 shrink-0"
                            />
                            <div>
                              <div className="font-semibold text-slate-900">{row.product.name}</div>
                              <div className="text-[10px] text-slate-500 font-mono">
                                {row.product.id} · ৳{row.product.price.toLocaleString()}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-600">{row.product.category}</td>
                        <td className="py-3 px-4 text-right font-mono font-semibold text-sky-700">
                          {row.unitsSold} pcs
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-semibold text-emerald-700">
                          ৳ {row.revenue.toLocaleString()}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setProducts((prev) =>
                                  prev.map((p) =>
                                    p.id === row.product.id ? { ...p, isHot: !p.isHot } : p
                                  )
                                );
                                showToast("Updated Hot badge!");
                              }}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border cursor-pointer transition ${
                                row.product.isHot
                                  ? "bg-rose-50 text-rose-700 border-rose-300"
                                  : "bg-slate-50 text-slate-500 border-slate-200 hover:border-rose-200"
                              }`}
                            >
                              {row.product.isHot ? "Hot ✓" : "+ Hot"}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setProducts((prev) =>
                                  prev.map((p) =>
                                    p.id === row.product.id
                                      ? { ...p, isBestSeller: !p.isBestSeller }
                                      : p
                                  )
                                );
                                showToast("Updated Best Seller badge!");
                              }}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border cursor-pointer transition ${
                                row.product.isBestSeller
                                  ? "bg-amber-50 text-amber-800 border-amber-300"
                                  : "bg-slate-50 text-slate-500 border-slate-200 hover:border-amber-200"
                              }`}
                            >
                              {row.product.isBestSeller ? "Best Seller ✓" : "+ Best Seller"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: CATEGORIES & MAIN/SUB MENUS */}
          {activeTab === "categories" && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const cleanName = newCatName.trim();
                  if (!cleanName) return;
                  if (customCategories.some((c) => c.name.toLowerCase() === cleanName.toLowerCase())) {
                    showToast("Category already exists!");
                    return;
                  }
                  const subs = newCatSubText
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean);
                  const next: CustomCategoryItem[] = [
                    ...customCategories,
                    {
                      id: `cat-${Date.now().toString().slice(-5)}`,
                      name: cleanName,
                      subCategories: subs,
                      showInMenu: true,
                    },
                  ];
                  handleSaveCategories(next);
                  setNewCatName("");
                  setNewCatSubText("");
                }}
                className="p-4 sm:p-6 rounded-2xl bg-white border border-sky-200 space-y-4 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-base font-semibold text-slate-900">
                      Create Custom Category / Main Menu
                    </h3>
                    <p className="text-xs text-slate-500">
                      Add main menu categories and comma-separated sub-menus. They appear in Product Add/Edit and Storefront Header!
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-700 font-medium mb-1">
                      Main Category / Menu Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder="e.g. Party Abaya or Eid Combo"
                      className="w-full px-3.5 py-2 bg-slate-50 border border-sky-200 rounded-xl text-slate-900 focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-medium mb-1">
                      Sub-Menus (comma separated)
                    </label>
                    <input
                      type="text"
                      value={newCatSubText}
                      onChange={(e) => setNewCatSubText(e.target.value)}
                      placeholder="e.g. Dubai Silk, Stone Work, Casual"
                      className="w-full px-3.5 py-2 bg-slate-50 border border-sky-200 rounded-xl text-slate-900 focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-sky-500 text-white font-semibold text-xs hover:brightness-105 transition cursor-pointer shadow-sm"
                >
                  + Add Category &amp; Save
                </button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {customCategories.map((cat) => (
                  <div
                    key={cat.id}
                    className="p-4 sm:p-5 rounded-2xl bg-white border border-sky-200 space-y-3 shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h4 className="font-serif text-base font-semibold text-slate-900">
                          {cat.name}
                        </h4>
                        <span className="text-[10px] text-slate-500">
                          {cat.subCategories.length} sub-menus
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const next = customCategories.map((c) =>
                              c.id === cat.id ? { ...c, showInMenu: !c.showInMenu } : c
                            );
                            handleSaveCategories(next);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border cursor-pointer ${
                            cat.showInMenu
                              ? "bg-sky-50 text-sky-700 border-sky-300"
                              : "bg-slate-100 text-slate-500 border-slate-200"
                          }`}
                        >
                          {cat.showInMenu ? "In Main Menu ✓" : "Hidden"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = customCategories.filter((c) => c.id !== cat.id);
                            handleSaveCategories(next);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="Delete category"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Sub-menus */}
                    <div className="flex flex-wrap gap-1.5">
                      {cat.subCategories.map((sub) => (
                        <span
                          key={sub}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-[11px]"
                        >
                          <span>{sub}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const next = customCategories.map((c) =>
                                c.id === cat.id
                                  ? {
                                      ...c,
                                      subCategories: c.subCategories.filter((s) => s !== sub),
                                    }
                                  : c
                              );
                              handleSaveCategories(next);
                            }}
                            className="text-sky-500 hover:text-rose-600 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>

                    {/* Add sub-menu inline */}
                    <div className="flex items-center gap-2 pt-2 border-t border-sky-100">
                      <input
                        type="text"
                        value={catSubDrafts[cat.id] || ""}
                        onChange={(e) =>
                          setCatSubDrafts((prev) => ({ ...prev, [cat.id]: e.target.value }))
                        }
                        placeholder="Add sub-menu..."
                        className="flex-1 px-3 py-1.5 bg-slate-50 border border-sky-200 rounded-lg text-xs text-slate-900 focus:border-sky-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const subVal = (catSubDrafts[cat.id] || "").trim();
                          if (!subVal) return;
                          const next = customCategories.map((c) =>
                            c.id === cat.id && !c.subCategories.includes(subVal)
                              ? { ...c, subCategories: [...c.subCategories, subVal] }
                              : c
                          );
                          handleSaveCategories(next);
                          setCatSubDrafts((prev) => ({ ...prev, [cat.id]: "" }));
                        }}
                        className="px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700 cursor-pointer"
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: PROMOTIONAL POSTER BANNERS */}
          {activeTab === "promo_banners" && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!promoTitle.trim()) return;
                  const newBanner: PromoBannerItem = {
                    id: `PRM-${Date.now().toString().slice(-5)}`,
                    title: promoTitle.trim(),
                    subtitle: promoSubtitle.trim(),
                    badge: promoBadge.trim() || "Special Offer",
                    imageUrl: promoImageUrl.trim() || "/products/indian-joypuri-221.jpg",
                    linkUrl: promoLinkUrl.trim() || "#collection",
                    buttonText: promoBtnText.trim() || "Shop Offer",
                    active: true,
                  };
                  handleSavePromoBanners([newBanner, ...promoBanners]);
                  setPromoTitle("");
                  setPromoSubtitle("");
                }}
                className="p-4 sm:p-6 rounded-2xl bg-white border border-sky-200 space-y-4 shadow-xs text-xs"
              >
                <div>
                  <h3 className="font-serif text-base font-semibold text-slate-900">
                    প্রমোশনাল পোস্টার ব্যানার যোগ করুন (Storefront Promo Banners)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    এখানে ২–৩টি প্রমোশনাল পোস্টার যোগ করলে ওয়েবসাইটের হোম পেজে হিরো ব্যানারের নিচে সুন্দর কার্ড আকারে দেখাবে।
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-700 font-medium mb-1">ব্যানার ব্যাজ (Badge)</label>
                    <input
                      type="text"
                      value={promoBadge}
                      onChange={(e) => setPromoBadge(e.target.value)}
                      placeholder="e.g. Eid Combo Offer"
                      className="w-full px-3 py-2 bg-slate-50 border border-sky-200 rounded-xl text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-medium mb-1">শিরোনাম (Title) *</label>
                    <input
                      type="text"
                      required
                      value={promoTitle}
                      onChange={(e) => setPromoTitle(e.target.value)}
                      placeholder="e.g. Buy 2 Hijabs, Get 1 Free"
                      className="w-full px-3 py-2 bg-slate-50 border border-sky-200 rounded-xl text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-medium mb-1">বাটন টেক্সট (Button)</label>
                    <input
                      type="text"
                      value={promoBtnText}
                      onChange={(e) => setPromoBtnText(e.target.value)}
                      placeholder="Shop Now"
                      className="w-full px-3 py-2 bg-slate-50 border border-sky-200 rounded-xl text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 font-medium mb-1">ছোট বিবরণ (Subtitle)</label>
                    <input
                      type="text"
                      value={promoSubtitle}
                      onChange={(e) => setPromoSubtitle(e.target.value)}
                      placeholder="Limited time Eid collection offer..."
                      className="w-full px-3 py-2 bg-slate-50 border border-sky-200 rounded-xl text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-medium mb-1">
                      ক্লিক করলে কোথায় যাবে (Category বা Link)
                    </label>
                    <input
                      type="text"
                      value={promoLinkUrl}
                      onChange={(e) => setPromoLinkUrl(e.target.value)}
                      placeholder="Hijabs বা #collection বা https://..."
                      className="w-full px-3 py-2 bg-slate-50 border border-sky-200 rounded-xl text-slate-900"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 p-3 bg-sky-50/70 border border-sky-200 rounded-xl">
                  <img
                    src={promoImageUrl || "/products/indian-joypuri-221.jpg"}
                    alt="Promo Preview"
                    className="w-16 h-11 rounded-lg object-cover border border-sky-200 bg-white shrink-0"
                  />
                  <input
                    type="text"
                    value={promoImageUrl}
                    onChange={(e) => setPromoImageUrl(e.target.value)}
                    placeholder="Poster image URL or upload..."
                    className="flex-1 min-w-[180px] px-3 py-2 bg-white border border-sky-200 rounded-xl font-mono text-xs"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-medium cursor-pointer transition">
                    <span>{uploadingImageFor === "promo" ? "Uploading..." : "Upload Poster Image"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingImageFor === "promo"}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await uploadImageFile(file, "promo");
                        if (url) setPromoImageUrl(url);
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-[#D4AF37] text-white font-semibold text-xs hover:brightness-105 cursor-pointer shadow-sm"
                >
                  + Add Promotional Banner
                </button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {promoBanners.length === 0 ? (
                  <div className="col-span-full p-6 text-center bg-white border border-sky-200 rounded-2xl text-xs text-slate-500">
                    এখনো কোনো প্রমোশনাল পোস্টার যোগ করা হয়নি। উপরের ফর্ম থেকে ২–৩টি পোস্টার যোগ করুন।
                  </div>
                ) : (
                  promoBanners.map((b) => (
                    <div
                      key={b.id}
                      className="p-4 rounded-2xl bg-white border border-sky-200 space-y-3 shadow-xs text-xs"
                    >
                      <div className="relative h-32 rounded-xl overflow-hidden bg-slate-100 border border-sky-100">
                        <img
                          src={b.imageUrl}
                          alt={b.title}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-slate-900/80 text-[#FDE68A] text-[10px] font-semibold">
                          {b.badge}
                        </span>
                      </div>
                      <div>
                        <div className="font-serif text-sm font-semibold text-slate-900">{b.title}</div>
                        {b.subtitle && <div className="text-[11px] text-slate-500 mt-0.5">{b.subtitle}</div>}
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-sky-100">
                        <button
                          type="button"
                          onClick={() => {
                            const next = promoBanners.map((item) =>
                              item.id === b.id ? { ...item, active: !item.active } : item
                            );
                            handleSavePromoBanners(next);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border cursor-pointer ${
                            b.active
                              ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                              : "bg-slate-100 text-slate-500 border-slate-200"
                          }`}
                        >
                          {b.active ? "Visible ✓" : "Hidden"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            handleSavePromoBanners(promoBanners.filter((item) => item.id !== b.id));
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB: SUPER ADMIN TEAM & ROLE ACCESS CONTROL */}
          {activeTab === "team" && staffRole === "Super Admin" && (
            <div className="space-y-6">
              {/* Role Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-white border border-sky-200 shadow-xs">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-sky-700">
                    Total Team Accounts
                  </span>
                  <div className="font-serif text-2xl font-bold text-slate-900 mt-1">
                    {teamMembers.length}
                  </div>
                  <span className="text-[11px] text-slate-500">Active &amp; Suspended Staff</span>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-amber-200 shadow-xs">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-amber-700">
                    Super Admins &amp; Owners
                  </span>
                  <div className="font-serif text-2xl font-bold text-slate-900 mt-1">
                    {teamMembers.filter((m) => m.role === "Super Admin" || m.role === "Owner").length}
                  </div>
                  <span className="text-[11px] text-slate-500">Full System Access</span>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-emerald-200 shadow-xs">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-emerald-700">
                    Order Moderators
                  </span>
                  <div className="font-serif text-2xl font-bold text-slate-900 mt-1">
                    {teamMembers.filter((m) => m.role === "Order Moderator").length}
                  </div>
                  <span className="text-[11px] text-slate-500">Orders, Customers &amp; Reviews</span>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-purple-200 shadow-xs">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-purple-700">
                    Dispatch Staff
                  </span>
                  <div className="font-serif text-2xl font-bold text-slate-900 mt-1">
                    {teamMembers.filter((m) => m.role === "Dispatch Staff").length}
                  </div>
                  <span className="text-[11px] text-slate-500">Courier, Slip &amp; Stock Matrix</span>
                </div>
              </div>

              {/* Add New Team Member Card */}
              <form
                onSubmit={handleCreateStaff}
                className="p-5 sm:p-6 rounded-2xl bg-white border border-sky-200 shadow-xs space-y-4 text-xs"
              >
                <div className="flex items-center justify-between border-b border-sky-100 pb-3">
                  <div>
                    <h3 className="font-serif text-base font-semibold text-slate-900 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-sky-600" />
                      <span>নতুন অ্যাডমিন / স্টাফ যুক্ত করুন (Add Team Member &amp; Access)</span>
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      স্টাফরা নিজেদের ইমেইল ও পাসওয়ার্ড দিয়ে `/admin/login`-এ লগইন করে শুধু অনুমোদিত সেকশন ব্যবহার করতে পারবে।
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-slate-700 font-medium mb-1">Staff Name *</label>
                    <input
                      type="text"
                      required
                      value={newStaffName}
                      onChange={(e) => setNewStaffName(e.target.value)}
                      placeholder="e.g. Rahim Moderator"
                      className="w-full px-3 py-2 bg-slate-50 border border-sky-200 rounded-xl text-slate-900 focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-medium mb-1">Login Email *</label>
                    <input
                      type="email"
                      required
                      value={newStaffEmail}
                      onChange={(e) => setNewStaffEmail(e.target.value)}
                      placeholder="staff@nrfashionbd.com"
                      className="w-full px-3 py-2 bg-slate-50 border border-sky-200 rounded-xl text-slate-900 focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-medium mb-1">Password (min 6) *</label>
                    <input
                      type="text"
                      required
                      minLength={6}
                      value={newStaffPassword}
                      onChange={(e) => setNewStaffPassword(e.target.value)}
                      placeholder="e.g. nrstaff2026"
                      className="w-full px-3 py-2 bg-slate-50 border border-sky-200 rounded-xl font-mono text-slate-900 focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-medium mb-1">Assigned Role *</label>
                    <select
                      value={newStaffRole}
                      onChange={(e) => setNewStaffRole(e.target.value as AdminRole)}
                      className="w-full px-3 py-2 bg-slate-50 border border-sky-200 rounded-xl text-slate-900 font-medium focus:border-sky-500 focus:outline-none cursor-pointer"
                    >
                      <option value="Super Admin">Super Admin (Full Root)</option>
                      <option value="Owner">Owner (Store Full)</option>
                      <option value="Order Moderator">Order Moderator</option>
                      <option value="Dispatch Staff">Dispatch Staff</option>
                    </select>
                  </div>
                </div>

                {(newStaffRole === "Order Moderator" || newStaffRole === "Dispatch Staff") && (
                  <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-200 space-y-2">
                    <span className="text-[11px] font-semibold text-sky-900 block">
                      Custom Section Access (ঐচ্ছিক — না দিলে রোলের ডিফল্ট অ্যাক্সেস পাবে):
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {allNavItems
                        .filter((i) => i.id !== "team" && i.id !== "settings")
                        .map((item) => {
                          const checked = newStaffPerms.includes(item.id);
                          return (
                            <label
                              key={item.id}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] cursor-pointer transition ${
                                checked
                                  ? "bg-sky-600 text-white border-sky-600"
                                  : "bg-white text-slate-700 border-sky-200 hover:border-sky-400"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) =>
                                  setNewStaffPerms((prev) =>
                                    e.target.checked
                                      ? [...prev, item.id]
                                      : prev.filter((p) => p !== item.id)
                                  )
                                }
                                className="hidden"
                              />
                              <span>{item.label}</span>
                            </label>
                          );
                        })}
                    </div>
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-amber-500 text-white font-semibold hover:brightness-105 transition cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Staff Account</span>
                  </button>
                </div>
              </form>

              {/* Team Members List Table */}
              <div className="rounded-2xl bg-white border border-sky-200 shadow-xs overflow-hidden text-xs">
                <div className="px-5 py-3.5 border-b border-sky-100 flex items-center justify-between">
                  <h3 className="font-serif text-base font-semibold text-slate-900">
                    Registered Admin &amp; Staff Accounts
                  </h3>
                  <button
                    type="button"
                    onClick={loadTeamMembers}
                    className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-medium cursor-pointer"
                  >
                    {teamLoading ? "Refreshing..." : "Refresh"}
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left min-w-[720px]">
                    <thead className="bg-slate-50 border-b border-sky-100 text-[11px] uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="py-3 px-4 font-medium">Staff Name &amp; Email</th>
                        <th className="py-3 px-4 font-medium">Role</th>
                        <th className="py-3 px-4 font-medium">Status</th>
                        <th className="py-3 px-4 font-medium">Last Login</th>
                        <th className="py-3 px-4 font-medium text-right">Access Controls</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sky-100">
                      {teamMembers.map((m) => (
                        <tr key={m.id} className="hover:bg-sky-50/40">
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                              <span>{m.name}</span>
                              {m.id === "ADM-1" && (
                                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[9px] font-bold uppercase">
                                  Primary Root
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 font-mono">{m.email}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              value={m.role}
                              disabled={m.id === "ADM-1"}
                              onChange={(e) =>
                                handleUpdateStaff(m.id, { role: e.target.value as AdminRole })
                              }
                              className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-sky-200 text-slate-800 font-medium cursor-pointer disabled:opacity-60"
                            >
                              <option value="Super Admin">Super Admin</option>
                              <option value="Owner">Owner</option>
                              <option value="Order Moderator">Order Moderator</option>
                              <option value="Dispatch Staff">Dispatch Staff</option>
                            </select>
                          </td>
                          <td className="py-3.5 px-4">
                            <button
                              type="button"
                              disabled={m.id === "ADM-1"}
                              onClick={() => handleUpdateStaff(m.id, { isActive: !m.isActive })}
                              className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border cursor-pointer disabled:cursor-not-allowed ${
                                m.isActive
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : "bg-rose-50 text-rose-700 border-rose-200"
                              }`}
                            >
                              {m.isActive ? "Active ✓" : "Suspended"}
                            </button>
                          </td>
                          <td className="py-3.5 px-4 text-[11px] text-slate-500 font-mono">
                            {m.lastLogin || "Never"}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {resetPassMemberId === m.id ? (
                                <div className="flex items-center gap-1">
                                  <input
                                    type="text"
                                    value={resetPassValue}
                                    onChange={(e) => setResetPassValue(e.target.value)}
                                    placeholder="New pass (6+)"
                                    className="w-28 px-2 py-1 rounded border border-sky-300 text-[11px] font-mono"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (resetPassValue.length >= 6) {
                                        handleUpdateStaff(m.id, { password: resetPassValue });
                                        setResetPassMemberId(null);
                                        setResetPassValue("");
                                      } else {
                                        showToast("Min 6 characters required");
                                      }
                                    }}
                                    className="px-2 py-1 rounded bg-sky-600 text-white text-[10px] font-semibold cursor-pointer"
                                  >
                                    Save
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setResetPassMemberId(null);
                                      setResetPassValue("");
                                    }}
                                    className="px-1.5 py-1 rounded bg-slate-200 text-slate-700 text-[10px] cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setResetPassMemberId(m.id);
                                    setResetPassValue("");
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-medium cursor-pointer"
                                >
                                  Reset Pass
                                </button>
                              )}
                              {m.id !== "ADM-1" && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteStaff(m.id, m.name)}
                                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                                  title="Delete Staff Account"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Role Permission Matrix Reference */}
              <div className="p-5 rounded-2xl bg-white border border-sky-200 shadow-xs text-xs space-y-3">
                <h4 className="font-serif text-sm font-semibold text-slate-900">
                  Role Permission Matrix (কোন রোলের কী অ্যাক্সেস থাকবে)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1">
                    <div className="font-bold text-amber-900">Super Admin</div>
                    <p className="text-[11px] text-slate-600">
                      সব সেকশন + Staff Account তৈরি/বাতিল + Product/Settings ফুল অ্যাক্সেস।
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-200 space-y-1">
                    <div className="font-bold text-sky-900">Owner</div>
                    <p className="text-[11px] text-slate-600">
                      Products, Orders, Finance, Customers ও Settings ফুল অ্যাক্সেস।
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1">
                    <div className="font-bold text-emerald-900">Order Moderator</div>
                    <p className="text-[11px] text-slate-600">
                      Overview, Orders, Customers ও Reviews (Product Delete / Finance / Settings ব্লকড)।
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-purple-50/70 border border-purple-200 space-y-1">
                    <div className="font-bold text-purple-900">Dispatch Staff</div>
                    <p className="text-[11px] text-slate-600">
                      শুধু Orders &amp; Courier Booking, Slip Print, Inventory Matrix ও Production।
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: SETTINGS */}
          {activeTab === "settings" && (
            <div className="p-4 sm:p-6 rounded-2xl bg-stone-900/60 border border-stone-800/80 space-y-5 max-w-2xl">
              <div>
                <h3 className="font-serif text-base font-medium text-stone-100">Store & Delivery Settings</h3>
                <p className="text-xs text-stone-400">Configure standard delivery charges and contact number.</p>
              </div>

              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-stone-300 font-medium mb-1">Store Name</label>
                    <input
                      type="text"
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      className="w-full px-3.5 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs focus:border-[#c5a880] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-300 font-medium mb-1">
                      Store Address / Location
                    </label>
                    <input
                      type="text"
                      value={storeAddress}
                      onChange={(e) => setStoreAddress(e.target.value)}
                      placeholder="Dhaka, Bangladesh"
                      className="w-full px-3.5 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs focus:border-[#c5a880] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Store Logo (URL + Upload) */}
                <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold text-slate-900 block text-xs">
                        Store Logo (URL or Upload File)
                      </span>
                      <span className="text-[10px] text-slate-500">
                        Displayed in the Storefront Header &amp; Footer
                      </span>
                    </div>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-medium cursor-pointer transition">
                      <span>{uploadingImageFor === "logo" ? "Uploading..." : "Upload Logo"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingImageFor === "logo"}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const url = await uploadImageFile(file, "logo");
                          if (url) setStoreLogoUrl(url);
                          e.target.value = "";
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <div className="flex items-center gap-3">
                    <img
                      src={storeLogoUrl || "/logo.jpg"}
                      alt="Store Logo Preview"
                      className="h-12 w-auto max-w-[100px] object-contain rounded-lg border border-sky-200 bg-white p-1 shrink-0"
                    />
                    <input
                      type="text"
                      value={storeLogoUrl}
                      onChange={(e) => setStoreLogoUrl(e.target.value)}
                      placeholder="/logo.jpg or upload..."
                      className="flex-1 px-3 py-2 bg-white border border-sky-200 rounded-xl text-slate-900 text-xs font-mono focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Announcement Bar & Free Delivery */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-stone-300 font-medium mb-1">
                      Top Announcement Bar Text
                    </label>
                    <input
                      type="text"
                      value={announcementText}
                      onChange={(e) => setAnnouncementText(e.target.value)}
                      className="w-full px-3.5 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs focus:border-[#c5a880] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-300 font-medium mb-1">
                      Free Delivery Over (৳)
                    </label>
                    <input
                      type="number"
                      value={freeDeliveryThreshold}
                      onChange={(e) => setFreeDeliveryThreshold(e.target.value)}
                      className="w-full px-3.5 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs font-mono focus:border-[#c5a880] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Hero Banner Text & Poster Image */}
                <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200 space-y-3">
                  <div>
                    <span className="font-semibold text-slate-900 block text-xs">
                      Hero Banner Content &amp; Poster Image
                    </span>
                    <span className="text-[10px] text-slate-500">
                      Customize the main storefront banner text and background poster image
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-slate-700 text-[11px] mb-1">Banner Badge</label>
                      <input
                        type="text"
                        value={heroBadge}
                        onChange={(e) => setHeroBadge(e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-amber-200 rounded-lg text-slate-900 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 text-[11px] mb-1">Banner Title</label>
                      <input
                        type="text"
                        value={heroTitle}
                        onChange={(e) => setHeroTitle(e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-amber-200 rounded-lg text-slate-900 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 text-[11px] mb-1">
                        Banner Highlight (Italic)
                      </label>
                      <input
                        type="text"
                        value={heroHighlight}
                        onChange={(e) => setHeroHighlight(e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-amber-200 rounded-lg text-slate-900 text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-slate-700 text-[11px] mb-1">
                      Banner Description
                    </label>
                    <textarea
                      rows={2}
                      value={heroDescription}
                      onChange={(e) => setHeroDescription(e.target.value)}
                      className="w-full px-3 py-1.5 bg-white border border-amber-200 rounded-lg text-slate-900 text-xs resize-none"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <img
                      src={heroPosterUrl || "/videos/hijab-lookbook-poster.jpg"}
                      alt="Banner Poster Preview"
                      className="w-16 h-11 object-cover rounded-lg border border-amber-200 bg-white shrink-0"
                    />
                    <input
                      type="text"
                      value={heroPosterUrl}
                      onChange={(e) => setHeroPosterUrl(e.target.value)}
                      placeholder="/videos/hijab-lookbook-poster.jpg"
                      className="flex-1 min-w-[180px] px-3 py-1.5 bg-white border border-amber-200 rounded-lg text-slate-900 text-xs font-mono"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D4AF37] hover:brightness-105 text-slate-950 text-[11px] font-semibold cursor-pointer transition">
                      <span>
                        {uploadingImageFor === "poster" ? "Uploading..." : "Upload Banner Image"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingImageFor === "poster"}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const url = await uploadImageFile(file, "poster");
                          if (url) setHeroPosterUrl(url);
                          e.target.value = "";
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* 2 Hero Offer Images (Shown over Banner Video without price) */}
                  <div className="pt-3 border-t border-amber-200/80 space-y-2.5">
                    <div>
                      <span className="font-semibold text-slate-900 block text-xs">
                        Hero Banner 2 Offer Images (ভিডিওর উপরের ২টি অফার ছবি)
                      </span>
                      <span className="text-[10px] text-slate-500">
                        হোমপেজের ব্যানার ভিডিওর উপরে এই ২টি অফার ছবি দেখাবে (নিচে কোনো প্রাইস থাকবে না)
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-2.5 rounded-lg bg-white border border-amber-200 space-y-2">
                        <span className="text-[11px] font-semibold text-slate-700 block">
                          Offer Image 1 (Left)
                        </span>
                        <div className="flex items-center gap-2.5">
                          <img
                            src={heroOfferImage1 || "/products/indian-joypuri-221.jpg"}
                            alt="Offer 1 Preview"
                            className="w-12 h-14 object-cover rounded-lg border border-amber-200 shrink-0"
                          />
                          <div className="flex-1 min-w-0 space-y-1.5">
                            <input
                              type="text"
                              value={heroOfferImage1}
                              onChange={(e) => setHeroOfferImage1(e.target.value)}
                              placeholder="/products/indian-joypuri-221.jpg"
                              className="w-full px-2.5 py-1 bg-slate-50 border border-amber-200 rounded text-[11px] font-mono text-slate-900"
                            />
                            <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-700 text-white text-[10px] font-semibold cursor-pointer transition">
                              <span>
                                {uploadingImageFor === "offer1" ? "Uploading..." : "Upload Offer 1"}
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                disabled={uploadingImageFor === "offer1"}
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  const url = await uploadImageFile(file, "offer1");
                                  if (url) setHeroOfferImage1(url);
                                  e.target.value = "";
                                }}
                                className="hidden"
                              />
                            </label>
                          </div>
                        </div>
                      </div>

                      <div className="p-2.5 rounded-lg bg-white border border-amber-200 space-y-2">
                        <span className="text-[11px] font-semibold text-slate-700 block">
                          Offer Image 2 (Right)
                        </span>
                        <div className="flex items-center gap-2.5">
                          <img
                            src={heroOfferImage2 || "/products/hijab-102.jpg"}
                            alt="Offer 2 Preview"
                            className="w-12 h-14 object-cover rounded-lg border border-amber-200 shrink-0"
                          />
                          <div className="flex-1 min-w-0 space-y-1.5">
                            <input
                              type="text"
                              value={heroOfferImage2}
                              onChange={(e) => setHeroOfferImage2(e.target.value)}
                              placeholder="/products/hijab-102.jpg"
                              className="w-full px-2.5 py-1 bg-slate-50 border border-amber-200 rounded text-[11px] font-mono text-slate-900"
                            />
                            <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-700 text-white text-[10px] font-semibold cursor-pointer transition">
                              <span>
                                {uploadingImageFor === "offer2" ? "Uploading..." : "Upload Offer 2"}
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                disabled={uploadingImageFor === "offer2"}
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  const url = await uploadImageFile(file, "offer2");
                                  if (url) setHeroOfferImage2(url);
                                  e.target.value = "";
                                }}
                                className="hidden"
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-stone-300 font-medium mb-1">Delivery Inside Dhaka (BDT ৳)</label>
                    <input
                      type="number"
                      value={deliveryInside}
                      onChange={(e) => setDeliveryInside(e.target.value)}
                      className="w-full px-3.5 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs focus:border-[#c5a880] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-stone-300 font-medium mb-1">Delivery Outside Dhaka (BDT ৳)</label>
                    <input
                      type="number"
                      value={deliveryOutside}
                      onChange={(e) => setDeliveryOutside(e.target.value)}
                      className="w-full px-3.5 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs focus:border-[#c5a880] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-stone-300 font-medium mb-1">Customer Support Phone</label>
                    <input
                      type="text"
                      value={supportPhone}
                      onChange={(e) => setSupportPhone(e.target.value)}
                      className="w-full px-3.5 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs focus:border-[#c5a880] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-300 font-medium mb-1">
                      WhatsApp Order &amp; Support Number
                    </label>
                    <input
                      type="text"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="+880 1700-000000"
                      className="w-full px-3.5 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs focus:border-[#c5a880] focus:outline-none font-mono"
                    />
                  </div>
                </div>

                {/* Facebook Pixel & Meta CAPI Setup */}
                <div className="pt-3 border-t border-stone-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-stone-200 block text-xs">
                        Facebook Pixel &amp; Conversion Tracking
                      </span>
                      <span className="text-[10px] text-stone-400">
                        Automatically fires PageView, ViewContent, AddToCart, InitiateCheckout &amp; Purchase
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-sky-950/60 border border-sky-800/50 text-sky-300 text-[10px] font-mono">
                      {facebookPixelId ? "Pixel Active ✓" : "Not Set"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-stone-400 text-[11px] mb-1">Facebook Pixel ID</label>
                      <input
                        type="text"
                        value={facebookPixelId}
                        onChange={(e) => setFacebookPixelId(e.target.value)}
                        placeholder="e.g. 123456789012345"
                        className="w-full px-3 py-1.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs font-mono focus:border-[#c5a880] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-400 text-[11px] mb-1">
                        Meta CAPI Access Token (Optional)
                      </label>
                      <input
                        type="password"
                        value={facebookCapiToken}
                        onChange={(e) => setFacebookCapiToken(e.target.value)}
                        placeholder="EAAG..."
                        className="w-full px-3 py-1.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs font-mono focus:border-[#c5a880] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Hero Banner Background Video (YouTube Link or Server Upload) */}
                <div className="pt-3 border-t border-stone-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold text-stone-200 block text-xs">
                        Hero Banner Background Video
                      </span>
                      <span className="text-[10px] text-stone-400">
                        Paste a YouTube link (watch, shorts, youtu.be) or upload an MP4/WebM video (max 50MB)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setHeroVideoUrl("/videos/hijab-lookbook.mp4")}
                      className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 text-[10px] font-medium transition cursor-pointer"
                    >
                      Reset Default
                    </button>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-stone-400 text-[11px]">
                      YouTube URL or Video File URL
                    </label>
                    <input
                      type="text"
                      value={heroVideoUrl}
                      onChange={(e) => setHeroVideoUrl(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=... or /videos/hijab-lookbook.mp4"
                      className="w-full px-3.5 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs font-mono focus:border-[#c5a880] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-200 text-xs font-medium cursor-pointer transition">
                      <span>
                        {isUploadingHeroVideo ? "Uploading Video..." : "Upload Video to Server"}
                      </span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
                        disabled={isUploadingHeroVideo}
                        onChange={handleUploadHeroVideo}
                        className="hidden"
                      />
                    </label>
                    <span className="text-[10px] text-stone-500">
                      Streams via HTTP Range chunks for fast page load (no reload).
                    </span>
                  </div>
                </div>

                {/* Steadfast Courier API Credentials */}
                <div className="pt-3 border-t border-stone-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-stone-200 block text-xs">Steadfast Courier Integration</span>
                      <span className="text-[10px] text-stone-400">Used for auto-dispatch and consignment ID generation</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-sky-950/60 border border-sky-800/50 text-sky-300 text-[10px] font-mono">
                      {steadfastApiKey ? "API Connected" : "Sandbox Demo"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-stone-400 text-[11px] mb-1">Steadfast API Key</label>
                      <input
                        type="text"
                        value={steadfastApiKey}
                        onChange={(e) => setSteadfastApiKey(e.target.value)}
                        placeholder="e.g. st_live_key_..."
                        className="w-full px-3 py-1.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs font-mono focus:border-[#c5a880] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-400 text-[11px] mb-1">Steadfast Secret Key</label>
                      <input
                        type="password"
                        value={steadfastSecretKey}
                        onChange={(e) => setSteadfastSecretKey(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full px-3 py-1.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs font-mono focus:border-[#c5a880] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Pathao Courier API Credentials */}
                <div className="pt-3 border-t border-stone-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-stone-200 block text-xs">Pathao Courier Integration</span>
                      <span className="text-[10px] text-stone-400">
                        Direct parcel booking via Pathao Merchant API (Sandbox or Live)
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-sky-950/60 border border-sky-800/50 text-sky-300 text-[10px] font-mono">
                      {pathaoClientId && pathaoStoreId ? `Pathao (${pathaoEnv})` : "Sandbox Demo"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-stone-400 text-[11px] mb-1">Environment</label>
                      <select
                        value={pathaoEnv}
                        onChange={(e) =>
                          setPathaoEnv(e.target.value === "live" ? "live" : "sandbox")
                        }
                        className="w-full px-3 py-1.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs focus:border-[#c5a880] focus:outline-none"
                      >
                        <option value="sandbox">Sandbox</option>
                        <option value="live">Live Production</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-stone-400 text-[11px] mb-1">Pathao Store ID</label>
                      <input
                        type="text"
                        value={pathaoStoreId}
                        onChange={(e) => setPathaoStoreId(e.target.value)}
                        placeholder="e.g. 148210"
                        className="w-full px-3 py-1.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs font-mono focus:border-[#c5a880] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-400 text-[11px] mb-1">Client ID</label>
                      <input
                        type="text"
                        value={pathaoClientId}
                        onChange={(e) => setPathaoClientId(e.target.value)}
                        placeholder="Pathao Client ID"
                        className="w-full px-3 py-1.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs font-mono focus:border-[#c5a880] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-400 text-[11px] mb-1">Client Secret</label>
                      <input
                        type="password"
                        value={pathaoClientSecret}
                        onChange={(e) => setPathaoClientSecret(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full px-3 py-1.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs font-mono focus:border-[#c5a880] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-400 text-[11px] mb-1">Merchant Username</label>
                      <input
                        type="text"
                        value={pathaoUsername}
                        onChange={(e) => setPathaoUsername(e.target.value)}
                        placeholder="merchant@email.com"
                        className="w-full px-3 py-1.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs font-mono focus:border-[#c5a880] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-stone-400 text-[11px] mb-1">Merchant Password</label>
                      <input
                        type="password"
                        value={pathaoPassword}
                        onChange={(e) => setPathaoPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full px-3 py-1.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs font-mono focus:border-[#c5a880] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleSaveSettings}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#c5a880] to-[#d4af37] text-stone-950 font-semibold text-xs hover:brightness-105 transition cursor-pointer shadow-md"
                  >
                    Save All Settings & Sync
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      if (confirm("Reset all demo orders, products, stock & logs in MySQL to clean defaults?")) {
                        ["nr_products", "nr_matrix_stock", "nr_orders", "nr_customers", "nr_coupons", "nr_expenses", "nr_fabrics", "nr_batches", "nr_activity_logs", "nr_orders_migrated_v2"].forEach((k) =>
                          localStorage.removeItem(k)
                        );
                        if (
                          typeof window !== "undefined" &&
                          !window.confirm(
                            "সতর্কতা: Reset Demo Data ক্লিক করলে আপনার সব আপলোড করা প্রোডাক্ট ও অর্ডার মুছে যাবে! আপনি কি নিশ্চিত?"
                          )
                        ) {
                          return;
                        }
                        try {
                          await fetch("/api/admin/sync", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ type: "reset" }),
                          });
                        } catch {}
                        window.location.reload();
                      }
                    }}
                    className="px-4 py-2.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/50 text-rose-300 border border-rose-900/50 text-xs font-medium transition cursor-pointer"
                  >
                    Reset Demo Data
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* MODAL: CUSTOMER PERFORMANCE & COURIER FRAUD CHECK */}
      {customerCheckModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white border border-sky-200 rounded-2xl w-full max-w-lg p-5 sm:p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto text-xs text-slate-900">
            <div className="flex items-center justify-between border-b border-sky-100 pb-3">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-sky-600 font-semibold">
                  Customer Order &amp; Courier Performance
                </span>
                <h3 className="font-serif text-lg font-semibold text-slate-900">
                  {customerCheckModal.customerName} ({customerCheckModal.phone})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCustomerCheckModal(null)}
                className="text-slate-400 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {customerCheckModal.loading ? (
              <div className="py-8 text-center text-slate-500">
                কাস্টমারের অর্ডার ও কুরিয়ার হিস্ট্রি চেক করা হচ্ছে...
              </div>
            ) : customerCheckModal.error ? (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700">
                {customerCheckModal.error}
              </div>
            ) : (
              customerCheckModal.data && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-sky-50 border border-sky-200">
                    <div>
                      <span className="text-[11px] text-slate-600 block">কাস্টমার রিস্ক স্ট্যাটাস</span>
                      <strong className="text-sm text-slate-900">
                        {customerCheckModal.data.riskLevel}
                      </strong>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border ${
                        customerCheckModal.data.riskLevel === "High Risk"
                          ? "bg-rose-100 text-rose-700 border-rose-300"
                          : customerCheckModal.data.riskLevel === "Caution"
                          ? "bg-amber-100 text-amber-800 border-amber-300"
                          : "bg-emerald-100 text-emerald-700 border-emerald-300"
                      }`}
                    >
                      সাকসেস রেট: {customerCheckModal.data.localStats.successRate}%
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-sky-100">
                      <div className="text-[10px] text-slate-500">মোট অর্ডার</div>
                      <div className="text-base font-bold text-slate-900 font-mono">
                        {customerCheckModal.data.localStats.total}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                      <div className="text-[10px] text-emerald-700">ডেলিভারড</div>
                      <div className="text-base font-bold text-emerald-800 font-mono">
                        {customerCheckModal.data.localStats.delivered}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-200">
                      <div className="text-[10px] text-sky-700">চলমান/পেন্ডিং</div>
                      <div className="text-base font-bold text-sky-800 font-mono">
                        {customerCheckModal.data.localStats.confirmedOrShipped +
                          customerCheckModal.data.localStats.pending}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200">
                      <div className="text-[10px] text-rose-700">ক্যানসেল/রিটার্ন</div>
                      <div className="text-base font-bold text-rose-800 font-mono">
                        {customerCheckModal.data.localStats.cancelledOrReturned}
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-[11px] text-slate-700">
                    <strong>Courier Check ({customerCheckModal.data.courierCheck.source}):</strong>{" "}
                    {customerCheckModal.data.courierCheck.totalParcels !== undefined ? (
                      <span>
                        Total {customerCheckModal.data.courierCheck.totalParcels} · Delivered{" "}
                        {customerCheckModal.data.courierCheck.delivered} · Cancelled{" "}
                        {customerCheckModal.data.courierCheck.cancelled}
                      </span>
                    ) : (
                      <span>{customerCheckModal.data.courierCheck.note}</span>
                    )}
                  </div>

                  {customerCheckModal.data.recentOrders.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-semibold text-slate-700">
                        সাম্প্রতিক অর্ডারসমূহ:
                      </div>
                      {customerCheckModal.data.recentOrders.map((ro) => (
                        <div
                          key={ro.id}
                          className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-sky-100"
                        >
                          <div>
                            <span className="font-mono font-semibold text-slate-900">{ro.id}</span>{" "}
                            <span className="text-slate-500">· {ro.courier}</span>
                            {ro.trackingId && (
                              <span className="text-sky-700 font-mono ml-1">({ro.trackingId})</span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-semibold">৳{ro.price.toLocaleString()}</span>
                            <span className="px-2 py-0.5 rounded bg-white border border-sky-200 text-[10px] font-semibold">
                              {ro.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* 5. MODAL: ORDER DETAILS, COURIER FULFILLMENT & DUAL-PRINT SLIPS */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          {/* Print CSS style to ensure clean black and white print for slips */}
          <style jsx global>{`
            @media print {
              body * {
                visibility: hidden !important;
              }
              #nr-print-area,
              #nr-print-area * {
                visibility: visible !important;
              }
              #nr-print-area {
                position: fixed !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                margin: 0 !important;
                padding: 16px !important;
                background: white !important;
                color: black !important;
                border: none !important;
                box-shadow: none !important;
              }
            }
          `}</style>

          <div className="bg-stone-900 border border-stone-800 rounded-2xl w-full max-w-xl p-5 sm:p-6 space-y-4 shadow-2xl text-xs max-h-[94vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-[#c5a880]/15 text-[#e2c9a2] border border-[#c5a880]/20">
                  {selectedOrder.id}
                </span>
                {selectedOrder.source && (
                  <span className="text-[10px] text-stone-400 font-mono">
                    via {selectedOrder.source}
                  </span>
                )}
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-stone-400 hover:text-stone-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Print Mode Selector Bar */}
            <div className="flex items-center justify-between bg-stone-950 p-1.5 rounded-xl border border-stone-800">
              <span className="text-[11px] text-stone-400 px-2 font-medium">Slip Format:</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPrintSlipMode("thermal")}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                    printSlipMode === "thermal"
                      ? "bg-[#c5a880] text-stone-950 font-semibold"
                      : "text-stone-400 hover:text-stone-200"
                  }`}
                >
                  3&quot; Thermal POS Sticker (80mm)
                </button>
                <button
                  type="button"
                  onClick={() => setPrintSlipMode("invoice")}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                    printSlipMode === "invoice"
                      ? "bg-[#c5a880] text-stone-950 font-semibold"
                      : "text-stone-400 hover:text-stone-200"
                  }`}
                >
                  A4 Brand Invoice
                </button>
              </div>
            </div>

            {/* PRINTABLE SLIP / INVOICE PREVIEW CONTAINER */}
            <div
              id="nr-print-area"
              className="rounded-xl border border-stone-700 bg-white text-stone-900 p-4 sm:p-5 shadow-sm space-y-3 font-sans"
            >
              {printSlipMode === "thermal" ? (
                /* === 3-INCH THERMAL POS STICKER LAYOUT === */
                <div className="space-y-3 max-w-[340px] mx-auto text-[11px]">
                  {/* Brand Header */}
                  <div className="text-center border-b-2 border-dashed border-stone-400 pb-2.5">
                    <div className="font-serif font-bold text-sm tracking-widest uppercase">NR FASHION</div>
                    <div className="text-[9px] text-stone-600 tracking-wider uppercase">Luxury Modest Wear • Courier Slip</div>
                    <div className="text-[9px] text-stone-500 font-mono mt-0.5">Order #{selectedOrder.id} • {selectedOrder.date}</div>
                  </div>

                  {/* Consignment Barcode Simulation */}
                  <div className="text-center py-1 bg-stone-100 rounded border border-stone-300">
                    <div className="font-mono text-base font-bold tracking-widest text-stone-800">
                      ||| | ||||| || |||| |||
                    </div>
                    <div className="text-[10px] font-mono text-stone-600">
                      {selectedOrder.trackingId ? `TRACKING: ${selectedOrder.trackingId}` : `CONSIGNMENT: ${selectedOrder.id}`}
                    </div>
                  </div>

                  {/* Big Bold COD Amount */}
                  <div className="p-2.5 rounded bg-stone-900 text-white text-center">
                    <div className="text-[9px] tracking-widest uppercase font-semibold text-stone-300">
                      Cash to Collect from Customer (COD)
                    </div>
                    <div className="text-xl font-bold font-serif text-[#e2c9a2] mt-0.5">
                      ৳ {(selectedOrder.price + selectedOrder.deliveryCharge - selectedOrder.advancePaid).toLocaleString()}
                    </div>
                    {selectedOrder.advancePaid > 0 && (
                      <div className="text-[9px] text-emerald-300 font-mono">
                        (৳{selectedOrder.advancePaid} Advance Paid Verified)
                      </div>
                    )}
                  </div>

                  {/* Consignee / Delivery Address */}
                  <div className="border-t border-b border-stone-300 py-2 space-y-1">
                    <div className="text-[9px] uppercase tracking-wider font-bold text-stone-500">Deliver To:</div>
                    <div className="font-bold text-xs text-stone-900">{selectedOrder.customerName}</div>
                    <div className="font-mono font-bold text-stone-900">{selectedOrder.phone}</div>
                    <div className="text-stone-700 leading-snug">{selectedOrder.address}</div>
                    <div className="font-semibold text-stone-800">Zone: {selectedOrder.city}</div>
                  </div>

                  {/* Item Description */}
                  <div className="space-y-1">
                    <div className="text-[9px] uppercase tracking-wider font-bold text-stone-500">Item Specification:</div>
                    <div className="font-semibold text-stone-900">{selectedOrder.item}</div>
                    <div className="text-[10px] font-mono text-stone-700">{selectedOrder.variant}</div>
                    {selectedOrder.tailoringNote && (
                      <div className="text-[10px] font-semibold text-stone-900 bg-stone-100 px-1.5 py-0.5 rounded border border-stone-300 mt-1">
                        Tailoring: {selectedOrder.tailoringNote}
                      </div>
                    )}
                  </div>

                  {/* Notes / Instructions */}
                  {selectedOrder.customerNotes && (
                    <div className="p-1.5 rounded bg-amber-50 border border-amber-200 text-[10px] text-amber-900">
                      <strong>Note:</strong> {selectedOrder.customerNotes}
                    </div>
                  )}

                  {/* Courier Routing Footer */}
                  <div className="border-t-2 border-dashed border-stone-400 pt-2 text-center text-[9px] text-stone-500">
                    <div>Courier: <strong>{selectedOrder.courier}</strong></div>
                    <div className="italic mt-0.5">Fragile: Premium Modest Fashion Garment • Handle with Care</div>
                  </div>
                </div>
              ) : (
                /* === A4 FULL LUXURY INVOICE LAYOUT === */
                <div className="space-y-4 text-xs">
                  {/* Top Header */}
                  <div className="flex items-start justify-between border-b border-stone-300 pb-3">
                    <div>
                      <div className="font-serif text-lg font-bold tracking-wider uppercase text-stone-900">
                        NR FASHION
                      </div>
                      <div className="text-[10px] text-stone-600">Bespoke Modest Fashion & Luxury Abayas</div>
                      <div className="text-[10px] text-stone-500 font-mono mt-0.5">Hotline: +880 1679-352270 • Dhaka, Bangladesh</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] uppercase font-bold tracking-wider text-stone-500">Official Invoice</div>
                      <div className="font-mono font-bold text-sm text-stone-900">#{selectedOrder.id}</div>
                      <div className="text-[10px] text-stone-600 font-mono">{selectedOrder.date}</div>
                    </div>
                  </div>

                  {/* Customer Information */}
                  <div className="grid grid-cols-2 gap-4 p-3 rounded-lg bg-stone-50 border border-stone-200">
                    <div>
                      <div className="text-[9px] uppercase font-bold text-stone-500 tracking-wider">Billed & Shipped To:</div>
                      <div className="font-bold text-stone-900 text-sm mt-0.5">{selectedOrder.customerName}</div>
                      <div className="font-mono text-stone-700 font-semibold">{selectedOrder.phone}</div>
                      <div className="text-stone-600 text-[11px] leading-relaxed mt-0.5">{selectedOrder.address}</div>
                      <div className="text-stone-800 font-medium text-[11px] mt-0.5">Destination: {selectedOrder.city}</div>
                    </div>

                    <div className="space-y-1 text-right">
                      <div className="text-[9px] uppercase font-bold text-stone-500 tracking-wider">Courier Logistics:</div>
                      <div className="font-semibold text-stone-800">{selectedOrder.courier}</div>
                      {selectedOrder.trackingId && (
                        <div className="text-[10px] font-mono text-stone-700">Tracking: {selectedOrder.trackingId}</div>
                      )}
                      {selectedOrder.consignmentId && (
                        <div className="text-[10px] font-mono text-stone-700">Consignment: {selectedOrder.consignmentId}</div>
                      )}
                      <div className="text-[10px] text-stone-600 mt-1">
                        Status: <span className="font-bold uppercase text-stone-900">{selectedOrder.status}</span>
                      </div>
                    </div>
                  </div>

                  {/* Item Details Table */}
                  <table className="w-full text-left text-xs border border-stone-200 rounded">
                    <thead className="bg-stone-100 border-b border-stone-200 text-[10px] uppercase tracking-wider text-stone-600">
                      <tr>
                        <th className="p-2.5 font-semibold">Description</th>
                        <th className="p-2.5 font-semibold">Specification</th>
                        <th className="p-2.5 font-semibold text-right">Qty</th>
                        <th className="p-2.5 font-semibold text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200">
                      <tr>
                        <td className="p-2.5 font-medium text-stone-900">{selectedOrder.item}</td>
                        <td className="p-2.5 text-stone-700 font-mono text-[10px]">{selectedOrder.variant}</td>
                        <td className="p-2.5 text-right font-mono text-stone-800">{selectedOrder.quantity || 1}</td>
                        <td className="p-2.5 text-right font-serif font-medium text-stone-900">
                          ৳ {selectedOrder.price.toLocaleString()}
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  {/* Financial Breakdown */}
                  <div className="flex justify-end pt-1">
                    <div className="w-64 space-y-1.5 text-xs text-stone-700">
                      <div className="flex justify-between">
                        <span>Item Subtotal:</span>
                        <span className="font-serif">৳ {selectedOrder.price.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Delivery Fee ({selectedOrder.city}):</span>
                        <span className="font-serif">৳ {selectedOrder.deliveryCharge}</span>
                      </div>
                      {selectedOrder.advancePaid > 0 && (
                        <div className="flex justify-between text-emerald-700 font-medium">
                          <span>Advance Received ({selectedOrder.paymentMethod}):</span>
                          <span className="font-serif font-mono">- ৳ {selectedOrder.advancePaid}</span>
                        </div>
                      )}
                      <div className="flex justify-between border-t-2 border-stone-900 pt-2 font-bold text-stone-900 text-sm">
                        <span>Total Payable (COD):</span>
                        <span className="font-serif text-base">
                          ৳ {(selectedOrder.price + selectedOrder.deliveryCharge - selectedOrder.advancePaid).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Terms & Footer */}
                  <div className="border-t border-stone-200 pt-3 text-[10px] text-stone-500 flex items-center justify-between">
                    <div>Thank you for choosing NR Fashion • Modest Elegance</div>
                    <div className="border-t border-stone-400 pt-1 px-4 text-center">Authorized Signature</div>
                  </div>
                </div>
              )}
            </div>

            {/* COURIER DISPATCH & STATUS UPDATE ACTIONS */}
            <div className="p-3.5 rounded-xl bg-stone-950 border border-stone-800 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-stone-400 font-medium">Select Courier:</span>
                  <select
                    value={selectedCourierBooking}
                    onChange={(e) => setSelectedCourierBooking(e.target.value)}
                    className="px-2.5 py-1 bg-stone-900 border border-stone-700 rounded-lg text-xs text-stone-200 focus:outline-none focus:border-[#c5a880]"
                  >
                    <option value="Steadfast Courier">Steadfast Courier</option>
                    <option value="Pathao Courier">Pathao Courier</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-stone-400 font-medium">Order Status:</span>
                  <select
                    value={selectedOrder.status}
                    onChange={(e) => handleUpdateOrderStatus(selectedOrder.id, e.target.value as Order["status"])}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                      selectedOrder.status === "Pending"
                        ? "bg-amber-950/60 text-amber-300 border-amber-800/60"
                        : selectedOrder.status === "Confirmed"
                        ? "bg-blue-950/60 text-blue-300 border-blue-800/60"
                        : selectedOrder.status === "Shipped"
                        ? "bg-purple-950/60 text-purple-300 border-purple-800/60"
                        : selectedOrder.status === "Delivered"
                        ? "bg-emerald-950/60 text-emerald-300 border-emerald-800/60"
                        : "bg-rose-950/60 text-rose-300 border-rose-800/60"
                    }`}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Returned">Returned</option>
                    <option value="Exchange">Exchange</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              {/* Courier Consignment Info / Booking Action */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-stone-800/80">
                <div>
                  {selectedOrder.trackingId ? (
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-400 text-xs flex items-center gap-1 font-mono">
                        <Truck className="w-3.5 h-3.5" />
                        <span>Booked: {selectedOrder.trackingId}</span>
                      </span>
                      {selectedOrder.consignmentId && (
                        <span className="text-[10px] text-stone-400 font-mono">
                          ({selectedOrder.consignmentId})
                        </span>
                      )}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleBookCourier(selectedOrder.id, selectedCourierBooking)}
                      className="px-3.5 py-1.5 rounded-xl bg-sky-950/80 border border-sky-800/60 text-sky-300 hover:bg-sky-900/80 transition cursor-pointer flex items-center gap-1.5 text-xs font-medium"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Book {selectedCourierBooking} Now</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDeleteOrder(selectedOrder.id)}
                    className="px-3 py-1.5 rounded-xl bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-900/40 flex items-center gap-1 text-xs transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#c5a880] to-[#d4af37] text-stone-950 font-semibold text-xs flex items-center gap-1.5 shadow-md hover:brightness-105 transition cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Slip</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5B. MODAL: BULK PRINT COURIER SLIPS / INVOICES (BATCH THERMAL) */}
      {isBulkSlipModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-stone-900 border border-stone-800 rounded-2xl w-full max-w-2xl p-5 sm:p-6 space-y-4 shadow-2xl max-h-[94vh] overflow-y-auto text-xs">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <div>
                <span className="text-[10px] text-[#c5a880] uppercase font-mono font-medium tracking-wider">
                  Logistics Batch Dispatch
                </span>
                <h3 className="font-serif text-lg font-medium text-stone-100 flex items-center gap-2">
                  <span>Bulk Courier Slips Print Batch</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-[#c5a880]/20 text-[#e2c9a2] font-mono">
                    {selectedOrderIds.length} parcels
                  </span>
                </h3>
              </div>
              <button
                onClick={() => setIsBulkSlipModalOpen(false)}
                className="text-stone-400 hover:text-stone-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Print Mode Selector Bar */}
            <div className="flex items-center justify-between bg-stone-950 p-2 rounded-xl border border-stone-800">
              <span className="text-[11px] text-stone-400 px-2 font-medium">Batch Format:</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPrintSlipMode("thermal")}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                    printSlipMode === "thermal"
                      ? "bg-[#c5a880] text-stone-950 font-semibold"
                      : "text-stone-400 hover:text-stone-200"
                  }`}
                >
                  3&quot; Thermal POS Roll (80mm)
                </button>
                <button
                  type="button"
                  onClick={() => setPrintSlipMode("invoice")}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                    printSlipMode === "invoice"
                      ? "bg-[#c5a880] text-stone-950 font-semibold"
                      : "text-stone-400 hover:text-stone-200"
                  }`}
                >
                  A4 Invoices (1 Per Page)
                </button>
              </div>
            </div>

            {/* PRINT CONTAINER */}
            <div
              id="nr-bulk-print-area"
              className="space-y-4 max-h-[58vh] overflow-y-auto p-2 border border-stone-800/80 rounded-xl bg-stone-950/40"
            >
              {orders
                .filter((o) => selectedOrderIds.includes(o.id))
                .map((ord, idx) => {
                  const codToCollect = ord.price + ord.deliveryCharge - ord.advancePaid;

                  return (
                    <div
                      key={ord.id}
                      className="page-break-after-always bg-white text-stone-900 rounded-xl border border-stone-300 p-4 sm:p-5 shadow-sm font-sans mx-auto max-w-[340px]"
                      style={{ pageBreakAfter: "always", breakAfter: "page" }}
                    >
                      {printSlipMode === "thermal" ? (
                        /* === 3-INCH THERMAL STICKER === */
                        <div className="space-y-2.5 text-[11px]">
                          {/* Header */}
                          <div className="text-center border-b-2 border-dashed border-stone-400 pb-2">
                            <div className="font-serif font-bold text-sm tracking-widest uppercase">
                              NR FASHION
                            </div>
                            <div className="text-[9px] text-stone-600 tracking-wider uppercase">
                              Luxury Modest Wear • Courier Slip
                            </div>
                            <div className="text-[9px] text-stone-500 font-mono mt-0.5">
                              Order #{ord.id} • {ord.date} • Slip {idx + 1} of {selectedOrderIds.length}
                            </div>
                          </div>

                          {/* Barcode Simulation */}
                          <div className="text-center py-1 bg-stone-100 rounded border border-stone-300">
                            <div className="font-mono text-base font-bold tracking-widest text-stone-800">
                              ||| | ||||| || |||| |||
                            </div>
                            <div className="text-[10px] font-mono text-stone-600">
                              {ord.trackingId ? `TRACKING: ${ord.trackingId}` : `CONSIGNMENT: ${ord.id}`}
                            </div>
                          </div>

                          {/* Big Bold COD Amount */}
                          <div className="p-2.5 rounded bg-stone-900 text-white text-center">
                            <div className="text-[9px] tracking-widest uppercase font-semibold text-stone-300">
                              Cash to Collect from Customer (COD)
                            </div>
                            <div className="text-xl font-bold font-serif text-[#e2c9a2] mt-0.5">
                              ৳ {codToCollect.toLocaleString()}
                            </div>
                            {ord.advancePaid > 0 && (
                              <div className="text-[9px] text-emerald-300 font-mono">
                                (৳{ord.advancePaid} Advance Paid Verified)
                              </div>
                            )}
                          </div>

                          {/* Consignee */}
                          <div className="border-t border-b border-stone-300 py-2 space-y-1">
                            <div className="text-[9px] uppercase tracking-wider font-bold text-stone-500">
                              Deliver To:
                            </div>
                            <div className="font-bold text-xs text-stone-900">{ord.customerName}</div>
                            <div className="font-mono font-bold text-stone-900">{ord.phone}</div>
                            <div className="text-stone-700 leading-snug">{ord.address}</div>
                            <div className="font-semibold text-stone-800">Zone: {ord.city}</div>
                          </div>

                          {/* Item */}
                          <div className="space-y-1">
                            <div className="text-[9px] uppercase tracking-wider font-bold text-stone-500">
                              Item Specification:
                            </div>
                            <div className="font-semibold text-stone-900">{ord.item}</div>
                            <div className="text-[10px] font-mono text-stone-700">{ord.variant}</div>
                            {ord.tailoringNote && (
                              <div className="text-[10px] font-semibold text-stone-900 bg-stone-100 px-1.5 py-0.5 rounded border border-stone-300 mt-1">
                                Tailoring: {ord.tailoringNote}
                              </div>
                            )}
                          </div>

                          {/* Notes */}
                          {ord.customerNotes && (
                            <div className="p-1.5 rounded bg-amber-50 border border-amber-200 text-[10px] text-amber-900">
                              <strong>Note:</strong> {ord.customerNotes}
                            </div>
                          )}

                          {/* Courier Footer */}
                          <div className="border-t-2 border-dashed border-stone-400 pt-2 text-center text-[9px] text-stone-500">
                            <div>
                              Courier: <strong>{ord.courier || "Steadfast Courier"}</strong>
                            </div>
                            <div className="italic mt-0.5">
                              Fragile: Premium Modest Fashion Garment • Handle with Care
                            </div>
                          </div>
                        </div>
                      ) : (
                        /* === A4 INVOICE SHEET === */
                        <div className="space-y-3 text-xs">
                          <div className="flex items-start justify-between border-b border-stone-300 pb-2">
                            <div>
                              <div className="font-serif text-base font-bold uppercase text-stone-900">
                                NR FASHION
                              </div>
                              <div className="text-[10px] text-stone-600">Bespoke Modest Fashion & Luxury Abayas</div>
                            </div>
                            <div className="text-right">
                              <div className="font-mono font-bold text-xs text-stone-900">#{ord.id}</div>
                              <div className="text-[10px] text-stone-500">{ord.date}</div>
                            </div>
                          </div>

                          <div className="p-2.5 rounded bg-stone-50 border border-stone-200 space-y-1">
                            <div className="font-bold text-stone-900">{ord.customerName} ({ord.phone})</div>
                            <div className="text-stone-700">{ord.address} • {ord.city}</div>
                          </div>

                          <div className="border border-stone-200 rounded p-2 text-[11px] space-y-1">
                            <div className="font-medium text-stone-900">{ord.item}</div>
                            <div className="font-mono text-stone-600 text-[10px]">{ord.variant}</div>
                            <div className="flex justify-between pt-1 border-t border-stone-200 font-bold text-stone-900">
                              <span>COD Payable:</span>
                              <span className="font-serif">৳ {codToCollect.toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>

            {/* Print Isolation Style Tag */}
            <style>{`
              @media print {
                body * {
                  visibility: hidden !important;
                }
                #nr-print-area, #nr-print-area *,
                #nr-bulk-print-area, #nr-bulk-print-area * {
                  visibility: visible !important;
                }
                #nr-print-area, #nr-bulk-print-area {
                  position: absolute !important;
                  left: 0 !important;
                  top: 0 !important;
                  width: 100% !important;
                  margin: 0 !important;
                  padding: 0 !important;
                  background: white !important;
                  color: black !important;
                }
                .page-break-after-always {
                  page-break-after: always !important;
                  break-after: page !important;
                  display: block !important;
                  margin-bottom: 0 !important;
                }
              }
            `}</style>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-3 border-t border-stone-800">
              <span className="text-stone-400 text-[11px]">
                Tip: When printer dialog opens, select <strong>80mm Thermal</strong> or <strong>A4</strong> paper.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsBulkSlipModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-medium transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#c5a880] to-[#d4af37] text-stone-950 font-semibold text-xs flex items-center gap-1.5 shadow-md hover:brightness-105 transition cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print All ({selectedOrderIds.length}) Slips</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5D. MODAL: TEAM ACTIVITY & AUDIT LOG */}
      {isActivityModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-stone-900 border border-stone-800 rounded-2xl w-full max-w-md p-5 sm:p-6 space-y-4 shadow-2xl text-xs">
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <div>
                <span className="text-[10px] text-[#c5a880] uppercase font-mono font-medium tracking-wider">
                  Security & Accountability
                </span>
                <h3 className="font-serif text-lg font-medium text-stone-100">
                  Team Activity Audit Log
                </h3>
              </div>
              <button
                onClick={() => setIsActivityModalOpen(false)}
                className="text-stone-400 hover:text-stone-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 max-h-80 overflow-y-auto">
              {activityLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl bg-stone-950/80 border border-stone-800 flex items-start justify-between gap-2"
                >
                  <div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-[#c5a880]/15 text-[#e2c9a2] border border-[#c5a880]/20 font-medium">
                      {log.actorRole}
                    </span>
                    <div className="text-stone-200 mt-1.5 leading-snug">{log.action}</div>
                  </div>
                  <span className="text-[10px] text-stone-500 font-mono shrink-0">{log.time}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2 border-t border-stone-800">
              <button
                type="button"
                onClick={() => setIsActivityModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-medium transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5C. MODAL: BD COURIER FRAUD & PARCEL TRUST CHECKER */}
      {fraudCheckOrder && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-stone-900 border border-stone-800 rounded-2xl w-full max-w-md p-5 sm:p-6 space-y-4 shadow-2xl text-xs">
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <div>
                <span className="text-[10px] text-[#c5a880] uppercase font-mono font-medium tracking-wider">
                  Nationwide Courier Intelligence
                </span>
                <h3 className="font-serif text-lg font-medium text-stone-100">
                  Parcel Trust Check: {fraudCheckOrder.phone}
                </h3>
                <p className="text-[11px] text-stone-400">{fraudCheckOrder.customerName} • {fraudCheckOrder.city}</p>
              </div>
              <button
                onClick={() => setFraudCheckOrder(null)}
                className="text-stone-400 hover:text-stone-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {(() => {
              const isTrusted = fraudCheckOrder.riskScore === "Trusted";
              const isHighRisk = fraudCheckOrder.riskScore === "High COD Risk";
              const steadfastStats = isTrusted
                ? { total: 11, delivered: 11, returned: 0 }
                : isHighRisk
                ? { total: 4, delivered: 1, returned: 3 }
                : { total: 1, delivered: 1, returned: 0 };
              const pathaoStats = isTrusted
                ? { total: 5, delivered: 5, returned: 0 }
                : isHighRisk
                ? { total: 2, delivered: 1, returned: 1 }
                : { total: 0, delivered: 0, returned: 0 };
              const totalParcels = steadfastStats.total + pathaoStats.total;
              const totalDelivered = steadfastStats.delivered + pathaoStats.delivered;
              const successRate = totalParcels > 0 ? Math.round((totalDelivered / totalParcels) * 100) : 100;

              return (
                <div className="space-y-4">
                  {/* Overall Score Banner */}
                  <div
                    className={`p-3.5 rounded-xl border flex items-center justify-between ${
                      isTrusted
                        ? "bg-emerald-950/40 border-emerald-800/60"
                        : isHighRisk
                        ? "bg-rose-950/40 border-rose-800/60"
                        : "bg-stone-950 border-stone-800"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {isTrusted ? (
                        <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
                      ) : isHighRisk ? (
                        <ShieldAlert className="w-6 h-6 text-rose-400 shrink-0" />
                      ) : (
                        <Clock className="w-6 h-6 text-amber-400 shrink-0" />
                      )}
                      <div>
                        <div className="font-semibold text-stone-100 text-sm">
                          {isTrusted
                            ? "Safe to Ship (COD Verified)"
                            : isHighRisk
                            ? "High Return Risk Alert!"
                            : "New Buyer Profile"}
                        </div>
                        <div className="text-[11px] text-stone-400">
                          {isTrusted
                            ? "Strong history of accepting COD parcels on time."
                            : isHighRisk
                            ? "Multiple uncollected returns detected. Collect ৳150 advance!"
                            : "Limited courier history found across networks."}
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div
                        className={`text-lg font-serif font-bold ${
                          isTrusted ? "text-emerald-400" : isHighRisk ? "text-rose-400" : "text-amber-300"
                        }`}
                      >
                        {successRate}%
                      </div>
                      <div className="text-[9px] uppercase text-stone-500">Delivery Rate</div>
                    </div>
                  </div>

                  {/* Per-Courier Breakdown */}
                  <div className="space-y-2">
                    <div className="p-3 rounded-xl bg-stone-950 border border-stone-800 flex items-center justify-between">
                      <div>
                        <span className="font-medium text-stone-200 block">Steadfast Courier</span>
                        <span className="text-[10px] text-stone-500">Total Parcels: {steadfastStats.total}</span>
                      </div>
                      <div className="flex items-center gap-2 font-mono text-[11px]">
                        <span className="text-emerald-400">{steadfastStats.delivered} Delivered</span>
                        <span className="text-stone-600">|</span>
                        <span className="text-rose-400">{steadfastStats.returned} Returned</span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-stone-950 border border-stone-800 flex items-center justify-between">
                      <div>
                        <span className="font-medium text-stone-200 block">Pathao Courier</span>
                        <span className="text-[10px] text-stone-500">Total Parcels: {pathaoStats.total}</span>
                      </div>
                      <div className="flex items-center gap-2 font-mono text-[11px]">
                        <span className="text-emerald-400">{pathaoStats.delivered} Delivered</span>
                        <span className="text-stone-600">|</span>
                        <span className="text-rose-400">{pathaoStats.returned} Returned</span>
                      </div>
                    </div>
                  </div>

                  {/* Footer Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-stone-800">
                    <a
                      href={formatBdWhatsAppUrl(
                        fraudCheckOrder.phone,
                        `আসসালামু আলাইকুম ${fraudCheckOrder.customerName} আপু, NR Fashion থেকে বলছি। আপনার ${fraudCheckOrder.item} অর্ডারটি কনফার্ম করার জন্য অনুগ্রহ করে ডেলিভারি চার্জ ৳${fraudCheckOrder.deliveryCharge} বিকাশ/নগদ করে কনফার্ম করবেন?`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-emerald-950/70 hover:bg-emerald-900/70 text-emerald-300 border border-emerald-800/50 flex items-center gap-1.5 text-xs font-medium transition"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Ask Advance via WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setFraudCheckOrder(null)}
                      className="px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-medium transition cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* 6. MODAL: CREATE MANUAL ORDER (WHATSAPP / FB / PHONE) */}
      {isCreateOrderModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-stone-900 border border-stone-800 rounded-2xl w-full max-w-xl p-5 sm:p-6 space-y-4 shadow-2xl max-h-[94vh] overflow-y-auto text-xs">
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <div>
                <span className="text-[10px] text-[#c5a880] uppercase font-mono font-medium tracking-wider">
                  Direct Merchant Order Entry
                </span>
                <h3 className="font-serif text-lg font-medium text-stone-100">
                  Create Manual Customer Order
                </h3>
              </div>
              <button
                onClick={() => setIsCreateOrderModalOpen(false)}
                className="text-stone-400 hover:text-stone-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateOrder} className="space-y-4">
              {/* Customer Contact Details */}
              <div className="space-y-3 p-3.5 rounded-xl bg-stone-950/80 border border-stone-800">
                <span className="text-[10px] uppercase font-semibold text-[#c5a880] tracking-wider block">
                  1. Customer Contact & Delivery Details
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-stone-300 font-medium mb-1">Customer Full Name *</label>
                    <input
                      type="text"
                      value={newOrdCustomer}
                      onChange={(e) => setNewOrdCustomer(e.target.value)}
                      placeholder="e.g. Farzana Chowdhury"
                      required
                      className="w-full px-3 py-2 bg-stone-900 border border-stone-800 rounded-xl text-stone-100 focus:border-[#c5a880] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-stone-300 font-medium mb-1">Phone Number *</label>
                    <input
                      type="tel"
                      value={newOrdPhone}
                      onChange={(e) => setNewOrdPhone(e.target.value)}
                      placeholder="e.g. 01712-345678"
                      required
                      className="w-full px-3 py-2 bg-stone-900 border border-stone-800 rounded-xl text-stone-100 focus:border-[#c5a880] focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-stone-300 font-medium mb-1">Full Delivery Address *</label>
                  <input
                    type="text"
                    value={newOrdAddress}
                    onChange={(e) => setNewOrdAddress(e.target.value)}
                    placeholder="House, Road, Area, Thana, District"
                    required
                    className="w-full px-3 py-2 bg-stone-900 border border-stone-800 rounded-xl text-stone-100 focus:border-[#c5a880] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-stone-300 font-medium mb-1">Delivery Destination</label>
                    <select
                      value={newOrdCity}
                      onChange={(e) => {
                        const cityVal = e.target.value as "Inside Dhaka" | "Outside Dhaka";
                        setNewOrdCity(cityVal);
                        setNewOrdDeliveryCharge(
                          cityVal === "Inside Dhaka" ? Number(deliveryInside) || 80 : Number(deliveryOutside) || 150
                        );
                      }}
                      className="w-full px-3 py-2 bg-stone-900 border border-stone-800 rounded-xl text-stone-200 focus:border-[#c5a880] focus:outline-none"
                    >
                      <option value="Inside Dhaka">Inside Dhaka (৳{deliveryInside || 80})</option>
                      <option value="Outside Dhaka">Outside Dhaka (৳{deliveryOutside || 150})</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-stone-300 font-medium mb-1">Order Source Channel</label>
                    <select
                      value={newOrdSource}
                      onChange={(e) => setNewOrdSource(e.target.value as Order["source"] & string)}
                      className="w-full px-3 py-2 bg-stone-900 border border-stone-800 rounded-xl text-stone-200 focus:border-[#c5a880] focus:outline-none"
                    >
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="Facebook">Facebook Messenger</option>
                      <option value="Phone">Phone Call</option>
                      <option value="Website">Website</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Product & Variant Multi-Item Builder + Custom Tailoring */}
              <div className="space-y-3 p-3.5 rounded-xl bg-stone-950/80 border border-stone-800">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-semibold text-[#c5a880] tracking-wider">
                    2. Dress & Hijab Items ({newOrdItems.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const def = products[1] || products[0];
                      setNewOrdItems([
                        ...newOrdItems,
                        {
                          productId: def.id,
                          name: def.name,
                          color: def.colors[0]?.name || "Noir Black",
                          size: def.sizes[0] || "Standard",
                          length: def.lengths?.[0] || "",
                          quantity: 1,
                          price: def.price,
                        },
                      ]);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#c5a880]/15 hover:bg-[#c5a880]/25 text-[#e2c9a2] border border-[#c5a880]/30 text-[11px] font-medium flex items-center gap-1 transition cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Another Dress / Hijab</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {newOrdItems.map((line, idx) => {
                    const curProd = products.find((p) => p.id === line.productId) || products[0];
                    return (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-stone-900/70 border border-stone-800/80 space-y-2.5 relative"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex-1">
                            <label className="block text-stone-400 text-[10px] uppercase tracking-wider mb-1">
                              Item #{idx + 1}
                            </label>
                            <select
                              value={line.productId}
                              onChange={(e) => {
                                const pid = e.target.value;
                                const prod = products.find((p) => p.id === pid);
                                if (!prod) return;
                                setNewOrdItems((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? {
                                          ...item,
                                          productId: pid,
                                          name: prod.name,
                                          price: prod.price,
                                          color: prod.colors[0]?.name || "",
                                          size: prod.sizes[0] || "",
                                          length: prod.lengths?.[0] || "",
                                        }
                                      : item
                                  )
                                );
                              }}
                              className="w-full px-3 py-1.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 focus:border-[#c5a880] focus:outline-none cursor-pointer"
                            >
                              {products.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name} — ৳{p.price} ({p.category})
                                </option>
                              ))}
                            </select>
                          </div>

                          {newOrdItems.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setNewOrdItems((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="mt-4 p-1.5 rounded-lg bg-rose-950/40 text-rose-400 hover:bg-rose-900/60 border border-rose-900/40 transition cursor-pointer"
                              title="Remove item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {/* Color */}
                          <div>
                            <label className="block text-stone-400 text-[10px] mb-1">Color</label>
                            <select
                              value={line.color}
                              onChange={(e) =>
                                setNewOrdItems((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, color: e.target.value } : item))
                                )
                              }
                              className="w-full px-2 py-1.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-200 focus:border-[#c5a880] focus:outline-none"
                            >
                              {curProd.colors.map((c) => (
                                <option key={c.name} value={c.name}>
                                  {c.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* Body Size */}
                          <div>
                            <label className="block text-stone-400 text-[10px] mb-1">Size</label>
                            <select
                              value={line.size}
                              onChange={(e) =>
                                setNewOrdItems((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, size: e.target.value } : item))
                                )
                              }
                              className="w-full px-2 py-1.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-200 focus:border-[#c5a880] focus:outline-none font-mono"
                            >
                              {curProd.sizes.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* Floor Length */}
                          <div>
                            <label className="block text-stone-400 text-[10px] mb-1">Length</label>
                            <select
                              value={line.length || ""}
                              onChange={(e) =>
                                setNewOrdItems((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, length: e.target.value } : item))
                                )
                              }
                              disabled={!curProd.lengths || curProd.lengths.length === 0}
                              className="w-full px-2 py-1.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-200 focus:border-[#c5a880] focus:outline-none font-mono disabled:opacity-40"
                            >
                              {!curProd.lengths ? (
                                <option value="">N/A</option>
                              ) : (
                                curProd.lengths.map((len) => (
                                  <option key={len} value={len}>
                                    {len}
                                  </option>
                                ))
                              )}
                            </select>
                          </div>

                          {/* Qty */}
                          <div>
                            <label className="block text-stone-400 text-[10px] mb-1">Qty</label>
                            <input
                              type="number"
                              min={1}
                              value={line.quantity}
                              onChange={(e) => {
                                const q = Math.max(1, parseInt(e.target.value) || 1);
                                setNewOrdItems((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, quantity: q } : item))
                                );
                              }}
                              className="w-full px-2 py-1.5 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 focus:border-[#c5a880] focus:outline-none font-mono text-center"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Custom Tailoring / Alteration */}
                <div className="pt-2 border-t border-stone-800/80 grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
                  <div className="sm:col-span-2">
                    <label className="block text-stone-300 font-medium mb-1 flex items-center gap-1">
                      <Scissors className="w-3 h-3 text-[#c5a880]" />
                      <span>Custom Tailoring / Alteration (Optional)</span>
                    </label>
                    <input
                      type="text"
                      value={newOrdTailoringNote}
                      onChange={(e) => setNewOrdTailoringNote(e.target.value)}
                      placeholder="e.g. Custom Length 53.5&quot;, Nursing zip, Loose cuff"
                      className="w-full px-3 py-1.5 bg-stone-900 border border-stone-800 rounded-xl text-stone-100 focus:border-[#c5a880] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-400 text-[11px] mb-1">Tailoring Fee (৳)</label>
                    <input
                      type="number"
                      min={0}
                      value={newOrdTailoringFee}
                      onChange={(e) => setNewOrdTailoringFee(Math.max(0, Number(e.target.value) || 0))}
                      placeholder="0"
                      className="w-full px-3 py-1.5 bg-stone-900 border border-stone-800 rounded-xl text-[#e2c9a2] focus:border-[#c5a880] focus:outline-none font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Payment & Calculation */}
              <div className="space-y-3 p-3.5 rounded-xl bg-stone-950/80 border border-stone-800">
                <span className="text-[10px] uppercase font-semibold text-[#c5a880] tracking-wider block">
                  3. Pricing, Advance & Payment Method
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-stone-300 font-medium mb-1">Items + Tailoring (৳)</label>
                    <input
                      type="number"
                      readOnly
                      value={
                        newOrdItems.reduce((sum, li) => sum + li.price * (li.quantity || 1), 0) +
                        (Number(newOrdTailoringFee) || 0)
                      }
                      className="w-full px-3 py-2 bg-stone-900/50 border border-stone-800 rounded-xl text-stone-300 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-stone-300 font-medium mb-1">Delivery Charge (৳)</label>
                    <input
                      type="number"
                      value={newOrdDeliveryCharge}
                      onChange={(e) => setNewOrdDeliveryCharge(Number(e.target.value) || 0)}
                      required
                      className="w-full px-3 py-2 bg-stone-900 border border-stone-800 rounded-xl text-stone-100 focus:border-[#c5a880] focus:outline-none font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-stone-300 font-medium mb-1">Advance Received (৳)</label>
                    <input
                      type="number"
                      value={newOrdAdvancePaid}
                      onChange={(e) => setNewOrdAdvancePaid(Number(e.target.value) || 0)}
                      placeholder="e.g. 200"
                      className="w-full px-3 py-2 bg-stone-900 border border-stone-800 rounded-xl text-emerald-400 focus:border-[#c5a880] focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-stone-300 font-medium mb-1">Payment Method</label>
                    <select
                      value={newOrdPaymentMethod}
                      onChange={(e) => setNewOrdPaymentMethod(e.target.value as Order["paymentMethod"])}
                      className="w-full px-3 py-2 bg-stone-900 border border-stone-800 rounded-xl text-stone-200 focus:border-[#c5a880] focus:outline-none"
                    >
                      <option value="Cash on Delivery">Cash on Delivery (COD)</option>
                      <option value="bKash">bKash</option>
                      <option value="Nagad">Nagad</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-stone-300 font-medium mb-1">bKash / Nagad TrxID</label>
                    <input
                      type="text"
                      value={newOrdTrxId}
                      onChange={(e) => setNewOrdTrxId(e.target.value)}
                      placeholder="e.g. BK77301K (optional)"
                      className="w-full px-3 py-2 bg-stone-900 border border-stone-800 rounded-xl text-stone-100 focus:border-[#c5a880] focus:outline-none font-mono uppercase"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-stone-300 font-medium mb-1">Special Order Notes (Optional)</label>
                  <input
                    type="text"
                    value={newOrdCustomerNotes}
                    onChange={(e) => setNewOrdCustomerNotes(e.target.value)}
                    placeholder="e.g. Urgent Eid delivery, call before 3 PM"
                    className="w-full px-3 py-2 bg-stone-900 border border-stone-800 rounded-xl text-stone-100 focus:border-[#c5a880] focus:outline-none"
                  />
                </div>

                {/* Real-time Calculation Summary Card */}
                <div className="p-3 rounded-xl bg-stone-900 border border-stone-800 flex items-center justify-between text-xs">
                  <span className="text-stone-300">Net Cash to Collect (COD Due):</span>
                  <span className="font-serif font-bold text-base text-[#e2c9a2]">
                    ৳{" "}
                    {(
                      newOrdItems.reduce((sum, li) => sum + li.price * (li.quantity || 1), 0) +
                      (Number(newOrdTailoringFee) || 0) +
                      newOrdDeliveryCharge -
                      (Number(newOrdAdvancePaid) || 0)
                    ).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-800">
                <button
                  type="button"
                  onClick={() => setIsCreateOrderModalOpen(false)}
                  className="px-4 py-2 text-stone-400 hover:text-stone-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#c5a880] to-[#d4af37] text-stone-950 font-semibold text-xs shadow-md hover:brightness-105 transition cursor-pointer"
                >
                  Create Order & Sync Inventory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      
      {/* 6. MODAL: ADD PRODUCT (ADVANCED) */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white border border-sky-200 rounded-2xl w-full max-w-2xl p-5 sm:p-6 space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto text-xs text-slate-900">
            <div className="flex items-center justify-between border-b border-sky-100 pb-3">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-sky-600 font-semibold">
                  Advanced Product Builder
                </span>
                <h3 className="font-serif text-lg font-semibold text-slate-900">
                  Add New Dress / Hijab / Combo
                </h3>
              </div>
              <button
                onClick={() => setIsProductModalOpen(false)}
                className="text-slate-400 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newTitle || !newPrice) return;
                const stockNum = Number(newStock) || 25;
                const parsedSizes = newSizesText
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean);
                const parsedLengths = newLengthsText
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean);

                const newP: Product = {
                  id: makeRandomId("NR", 300, 699),
                  name: newTitle,
                  category: newCategory,
                  subCategory: newSubCategory.trim() || undefined,
                  price: Number(newPrice),
                  compareAtPrice: newCompareAtPrice ? Number(newCompareAtPrice) : undefined,
                  discountPercent: newDiscountPercent ? Number(newDiscountPercent) : undefined,
                  costPrice: newCostPrice ? Number(newCostPrice) : undefined,
                  stock: stockNum,
                  fabric: newFabric,
                  colors:
                    newColors.length > 0
                      ? newColors
                      : [{ name: "Noir Black", hex: "#141414" }],
                  sizes: parsedSizes.length > 0 ? parsedSizes : ["Free Size"],
                  sizePrices: (() => {
                    const map: Record<string, number> = {};
                    for (const sz of parsedSizes) {
                      const v = Number(newSizePrices[sz]);
                      if (v > 0) map[sz] = v;
                    }
                    return Object.keys(map).length > 0 ? map : undefined;
                  })(),
                  lengths: parsedLengths.length > 0 ? parsedLengths : undefined,
                  status: stockNum > 10 ? "In Stock" : stockNum > 0 ? "Low Stock" : "Out of Stock",
                  image: newImage || newImages[0] || "/products/indian-joypuri-221.jpg",
                  images: newImages.length > 0 ? newImages : undefined,
                  description: newDescription.trim() || undefined,
                  isHot: newIsHot,
                  isBestSeller: newIsBestSeller,
                  comboOffer: newComboEnabled
                    ? {
                        enabled: true,
                        buyQty: Math.max(1, Number(newComboBuyQty) || 2),
                        freeQty: Math.max(1, Number(newComboFreeQty) || 1),
                        label: newComboLabel.trim() || "Buy 2 Get 1 Free",
                      }
                    : undefined,
                };
                setProducts([newP, ...products]);
                setIsProductModalOpen(false);
                setNewTitle("");
                setNewSubCategory("");
                setNewPrice("");
                setNewCompareAtPrice("");
                setNewDiscountPercent("");
                setNewCostPrice("");
                setNewStock("25");
                setNewImage("");
                setNewImages([]);
                setNewSizePrices({});
                setNewDescription("");
                setNewIsHot(false);
                setNewIsBestSeller(false);
                setNewComboEnabled(false);
                showToast(`"${newTitle}" added to catalog!`);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-slate-700 font-medium mb-1">Item Title *</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. The Zahra Tiered Abaya"
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-sky-200 rounded-xl text-slate-900 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => {
                      const nextCat = e.target.value;
                      setNewCategory(nextCat);
                      const firstSub =
                        customCategories.find((c) => c.name === nextCat)?.subCategories?.[0] || "";
                      setNewSubCategory(firstSub);
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-sky-200 rounded-xl text-slate-900 focus:border-sky-500 focus:outline-none"
                  >
                    {customCategories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">Sub-Category</label>
                  {(() => {
                    const subs =
                      customCategories.find((c) => c.name === newCategory)?.subCategories || [];
                    if (subs.length > 0) {
                      return (
                        <select
                          value={subs.includes(newSubCategory) ? newSubCategory : ""}
                          onChange={(e) => setNewSubCategory(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-sky-200 rounded-xl text-slate-900 focus:border-sky-500 focus:outline-none"
                        >
                          <option value="">-- Select Sub-Category --</option>
                          {subs.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      );
                    }
                    return (
                      <input
                        type="text"
                        value={newSubCategory}
                        onChange={(e) => setNewSubCategory(e.target.value)}
                        placeholder="Type sub-category (optional)"
                        className="w-full px-3 py-2 bg-slate-50 border border-sky-200 rounded-xl text-slate-900 focus:border-sky-500 focus:outline-none"
                      />
                    );
                  })()}
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">Fabric Type</label>
                  <input
                    type="text"
                    value={newFabric}
                    onChange={(e) => setNewFabric(e.target.value)}
                    placeholder="e.g. Korean Nida"
                    className="w-full px-3 py-2 bg-slate-50 border border-sky-200 rounded-xl text-slate-900 focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Pricing & Discount Offer */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-sky-50/70 border border-sky-200 rounded-xl">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">
                    Selling Price (৳) *
                  </label>
                  <input
                    type="number"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="2500"
                    required
                    className="w-full px-3 py-2 bg-white border border-sky-200 rounded-xl text-slate-900 font-mono focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-medium mb-1">
                    Regular Price (৳)
                  </label>
                  <input
                    type="number"
                    value={newCompareAtPrice}
                    onChange={(e) => {
                      const reg = Number(e.target.value);
                      setNewCompareAtPrice(e.target.value);
                      if (reg > Number(newPrice) && Number(newPrice) > 0) {
                        setNewDiscountPercent(
                          String(Math.round(((reg - Number(newPrice)) / reg) * 100))
                        );
                      }
                    }}
                    placeholder="3200"
                    className="w-full px-3 py-2 bg-white border border-sky-200 rounded-xl text-slate-900 font-mono focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Discount (%)</label>
                  <input
                    type="number"
                    value={newDiscountPercent}
                    onChange={(e) => setNewDiscountPercent(e.target.value)}
                    placeholder="20"
                    className="w-full px-3 py-2 bg-white border border-sky-200 rounded-xl text-rose-700 font-mono focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-medium mb-1">
                    Cost (COGS ৳) &amp; Stock
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="number"
                      value={newCostPrice}
                      onChange={(e) => setNewCostPrice(e.target.value)}
                      placeholder="Cost"
                      className="w-full px-2 py-2 bg-white border border-sky-200 rounded-xl text-emerald-700 font-mono focus:border-sky-500 focus:outline-none"
                    />
                    <input
                      type="number"
                      value={newStock}
                      onChange={(e) => setNewStock(e.target.value)}
                      placeholder="25"
                      className="w-full px-2 py-2 bg-white border border-sky-200 rounded-xl text-slate-900 font-mono focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Badges & Combo Offer */}
              <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-xl space-y-2.5">
                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                    <input
                      type="checkbox"
                      checked={newIsHot}
                      onChange={(e) => setNewIsHot(e.target.checked)}
                      className="accent-rose-600"
                    />
                    <span>Hot Deal Badge</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                    <input
                      type="checkbox"
                      checked={newIsBestSeller}
                      onChange={(e) => setNewIsBestSeller(e.target.checked)}
                      className="accent-amber-600"
                    />
                    <span>Best Selling Badge</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                    <input
                      type="checkbox"
                      checked={newComboEnabled}
                      onChange={(e) => setNewComboEnabled(e.target.checked)}
                      className="accent-sky-600"
                    />
                    <span>Combo Offer (Buy X Get Y Free)</span>
                  </label>
                </div>
                {newComboEnabled && (
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div>
                      <label className="block text-[10px] text-slate-600 mb-0.5">Buy Qty</label>
                      <input
                        type="number"
                        min={1}
                        value={newComboBuyQty}
                        onChange={(e) => setNewComboBuyQty(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-amber-200 rounded-lg font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-600 mb-0.5">Free Qty</label>
                      <input
                        type="number"
                        min={1}
                        value={newComboFreeQty}
                        onChange={(e) => setNewComboFreeQty(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-amber-200 rounded-lg font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-600 mb-0.5">Combo Label</label>
                      <input
                        type="text"
                        value={newComboLabel}
                        onChange={(e) => setNewComboLabel(e.target.value)}
                        placeholder="Buy 2 Get 1 Free"
                        className="w-full px-2.5 py-1.5 bg-white border border-amber-200 rounded-lg"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Colors with 1-Click Swatches, Per-Color Price & Per-Color Image */}
              <div className="p-3 bg-slate-50 border border-sky-200 rounded-xl space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-800">
                    কালার, প্রাইস ও কালার ছবি (Colors, Price &amp; Image)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setNewColors([...newColors, { name: "New Shade", hex: "#9A7B4F" }])
                    }
                    className="px-2.5 py-1 rounded-lg bg-sky-600 text-white text-[11px] font-medium hover:bg-sky-700 cursor-pointer"
                  >
                    + Custom Color
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { name: "Jet Black", hex: "#141414" },
                    { name: "Dusty Rose", hex: "#c4a49c" },
                    { name: "Champagne", hex: "#d9c3a3" },
                    { name: "Mocha Brown", hex: "#5d433b" },
                    { name: "Olive Green", hex: "#636d5c" },
                    { name: "Deep Maroon", hex: "#651c23" },
                    { name: "Navy Blue", hex: "#1e2a38" },
                    { name: "Off White", hex: "#f0ece1" },
                  ].map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => {
                        if (!newColors.some((c) => c.name === preset.name)) {
                          setNewColors([...newColors, { ...preset }]);
                        }
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white border border-sky-200 hover:border-sky-500 text-[10px] text-slate-700 cursor-pointer"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-slate-300"
                        style={{ backgroundColor: preset.hex }}
                      />
                      <span>+ {preset.name}</span>
                    </button>
                  ))}
                </div>
                <div className="space-y-2">
                  {newColors.map((col, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-1.5 items-center bg-white/80 p-1.5 rounded-lg border border-sky-100">
                      <input
                        type="color"
                        value={col.hex}
                        onChange={(e) =>
                          setNewColors(
                            newColors.map((c, i) => (i === idx ? { ...c, hex: e.target.value } : c))
                          )
                        }
                        className="col-span-1 h-8 w-full rounded border border-sky-200 cursor-pointer bg-white"
                      />
                      <input
                        type="text"
                        value={col.name}
                        onChange={(e) =>
                          setNewColors(
                            newColors.map((c, i) => (i === idx ? { ...c, name: e.target.value } : c))
                          )
                        }
                        placeholder="Color name"
                        className="col-span-4 px-2 py-1.5 bg-white border border-sky-200 rounded-lg text-[11px]"
                      />
                      <input
                        type="number"
                        value={col.price ?? ""}
                        onChange={(e) =>
                          setNewColors(
                            newColors.map((c, i) =>
                              i === idx
                                ? { ...c, price: e.target.value ? Number(e.target.value) : undefined }
                                : c
                            )
                          )
                        }
                        placeholder="Price ৳"
                        className="col-span-3 px-2 py-1.5 bg-white border border-sky-200 rounded-lg font-mono text-[11px]"
                      />
                      <div className="col-span-3 flex items-center gap-1.5">
                        {col.image ? (
                          <div className="relative w-8 h-8 rounded-md overflow-hidden border border-sky-300 shrink-0">
                            <img src={col.image} alt={col.name} className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() =>
                                setNewColors(
                                  newColors.map((c, i) => (i === idx ? { ...c, image: undefined } : c))
                                )
                              }
                              title="Remove color image"
                              className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-rose-600 text-white rounded-full flex items-center justify-center text-[8px] cursor-pointer"
                            >
                              ×
                            </button>
                          </div>
                        ) : null}
                        <label className="flex-1 text-center px-2 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 text-[10px] font-semibold cursor-pointer transition truncate">
                          <span>{col.image ? "Change" : "+ ছবি"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const url = await uploadImageFile(file, "product-new");
                              if (url) {
                                setNewColors((prev) =>
                                  prev.map((c, i) => (i === idx ? { ...c, image: url } : c))
                                );
                              }
                              e.target.value = "";
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>
                      <button
                        type="button"
                        onClick={() => setNewColors(newColors.filter((_, i) => i !== idx))}
                        className="col-span-1 text-rose-500 hover:text-rose-700 flex justify-center cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-slate-700 font-medium">
                    সাইজ (১ ক্লিকে বাছাই করুন বা লিখুন)
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {["Free Size", "S", "M", "L", "XL", "XXL", "Standard (185x75cm)"].map((sz) => {
                      const currentList = newSizesText.split(",").map((s) => s.trim()).filter(Boolean);
                      const active = currentList.includes(sz);
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => {
                            const next = active
                              ? currentList.filter((s) => s !== sz)
                              : [...currentList, sz];
                            setNewSizesText(next.join(", "));
                          }}
                          className={`px-2 py-0.5 rounded-full text-[10px] border cursor-pointer ${
                            active
                              ? "bg-sky-600 text-white border-sky-600"
                              : "bg-white text-slate-600 border-sky-200"
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    value={newSizesText}
                    onChange={(e) => setNewSizesText(e.target.value)}
                    placeholder="S, M, L, XL"
                    className="w-full px-3 py-1.5 bg-slate-50 border border-sky-200 rounded-xl text-slate-900 focus:border-sky-500 focus:outline-none"
                  />
                  {(() => {
                    const sizeList = newSizesText
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean);
                    if (sizeList.length === 0) return null;
                    return (
                      <div className="pt-1.5 space-y-1">
                        <span className="text-[10px] font-medium text-sky-700 block">
                          সাইজ অনুযায়ী প্রাইস (অপশনাল — খালি রাখলে মেইন প্রাইস থাকবে)
                        </span>
                        <div className="grid grid-cols-2 gap-1.5">
                          {sizeList.map((sz) => (
                            <div
                              key={sz}
                              className="flex items-center gap-1.5 bg-white border border-sky-200 rounded-lg px-2 py-1"
                            >
                              <span className="text-[10px] font-semibold text-slate-700 truncate flex-1">
                                {sz}
                              </span>
                              <input
                                type="number"
                                value={newSizePrices[sz] ?? ""}
                                onChange={(e) =>
                                  setNewSizePrices((prev) => ({
                                    ...prev,
                                    [sz]: e.target.value,
                                  }))
                                }
                                placeholder="৳ Price"
                                className="w-20 px-1.5 py-0.5 bg-slate-50 border border-sky-100 rounded text-[11px] font-mono text-slate-900 focus:border-sky-500 focus:outline-none"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </div>
                <div className="space-y-1.5">
                  <label className="block text-slate-700 font-medium">
                    লম্বা / Length (অপশনাল)
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {['48"', '50"', '52"', '54"', '56"', '58"'].map((ln) => {
                      const currentList = newLengthsText.split(",").map((s) => s.trim()).filter(Boolean);
                      const active = currentList.includes(ln);
                      return (
                        <button
                          key={ln}
                          type="button"
                          onClick={() => {
                            const next = active
                              ? currentList.filter((s) => s !== ln)
                              : [...currentList, ln];
                            setNewLengthsText(next.join(", "));
                          }}
                          className={`px-2 py-0.5 rounded-full text-[10px] border cursor-pointer ${
                            active
                              ? "bg-amber-600 text-white border-amber-600"
                              : "bg-white text-slate-600 border-sky-200"
                          }`}
                        >
                          {ln}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    value={newLengthsText}
                    onChange={(e) => setNewLengthsText(e.target.value)}
                    placeholder='50", 52", 54", 56"'
                    className="w-full px-3 py-1.5 bg-slate-50 border border-sky-200 rounded-xl text-slate-900 focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <ProductImagesBuilder
                mainImage={newImage}
                images={newImages}
                onChange={(nextMain, nextList) => {
                  setNewImage(nextMain);
                  setNewImages(nextList);
                }}
                onToast={showToast}
              />

              <div className="space-y-1.5">
                <label className="block text-slate-700 font-medium">
                  Product Description (Summernote Rich Editor)
                </label>
                <SummernoteEditor
                  value={newDescription}
                  onChange={setNewDescription}
                  placeholder="Write detailed product description, fabric quality, size chart & styling tips..."
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-sky-100">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2 text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-sky-600 to-[#D4AF37] text-white font-semibold text-xs hover:brightness-105 cursor-pointer shadow-sm"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      
      {/* MODAL: VIEW ORDER DETAILS WITH EXACT ORDERED COLOR IMAGE */}
      {viewingOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white border border-sky-200 rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl text-xs text-slate-800">
            <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-xs border-b border-sky-100 px-5 py-3.5 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase tracking-wider font-mono font-bold text-sky-700">
                    Order #{viewingOrder.id}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-semibold">
                    {viewingOrder.status}
                  </span>
                </div>
                <h3 className="font-serif text-lg font-medium text-slate-900 mt-0.5">
                  অর্ডার ডিটেইলস ও অরিজিনাল কালার ছবি
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingOrder(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Ordered Items with Large Exact Color Image */}
              <div className="space-y-3">
                <span className="text-[10px] uppercase tracking-widest font-semibold text-sky-700 block">
                  Ordered Product &amp; Exact Color Photo
                </span>
                {(viewingOrder.lineItems && viewingOrder.lineItems.length > 0
                  ? viewingOrder.lineItems
                  : [
                      {
                        productId: "",
                        name: viewingOrder.item,
                        color: "",
                        size: viewingOrder.variant,
                        quantity: viewingOrder.quantity || 1,
                        price: viewingOrder.price,
                      } as OrderLineItem,
                    ]
                ).map((li, idx) => {
                  const vis = resolveOrderItemVisual(viewingOrder, li);
                  return (
                    <div
                      key={idx}
                      className="flex flex-col sm:flex-row gap-4 p-3.5 rounded-2xl bg-slate-50 border border-sky-200/80"
                    >
                      <a
                        href={vis.image || "#"}
                        target="_blank"
                        rel="noreferrer"
                        className="relative w-full sm:w-36 aspect-[3/4] rounded-xl overflow-hidden bg-white border border-sky-200 shrink-0 shadow-sm block group"
                        title="Click to open full-size color image"
                      >
                        {vis.image ? (
                          <img
                            src={vis.image}
                            alt={`${li.name} - ${vis.colorName}`}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-1">
                            <ShoppingBag className="w-7 h-7" />
                            <span className="text-[10px]">No Image</span>
                          </div>
                        )}
                      </a>

                      <div className="flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-serif text-base font-semibold text-slate-900">
                            {li.name}
                          </h4>
                          {vis.sku && (
                            <span className="px-2 py-0.5 rounded bg-white border border-sky-200 font-mono text-[10px] text-slate-600">
                              SKU: {vis.sku}
                            </span>
                          )}
                        </div>

                        {/* Original Color Swatch Highlight */}
                        <div className="flex flex-wrap items-center gap-2">
                          {vis.colorName && (
                            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-sky-200 text-xs font-semibold text-slate-800 shadow-2xs">
                              {vis.colorHex && (
                                <span
                                  className="w-4 h-4 rounded-full border border-slate-300 shadow-inner"
                                  style={{ backgroundColor: vis.colorHex }}
                                />
                              )}
                              <span>Color: {vis.colorName}</span>
                            </span>
                          )}
                          <span className="px-2.5 py-1 rounded-full bg-sky-100 text-sky-900 font-mono text-[11px] font-semibold">
                            Qty: ×{li.quantity}
                          </span>
                        </div>

                        <div className="text-xs text-slate-600 font-mono bg-white px-3 py-2 rounded-lg border border-sky-100">
                          {li.size}
                          {li.length ? ` • Length: ${li.length}` : ""}
                        </div>

                        <div className="font-serif text-base font-bold text-slate-900">
                          ৳ {(li.price * (li.quantity || 1)).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Customer & Payment Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-sky-100 space-y-1">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-500">
                    Customer &amp; Delivery
                  </span>
                  <div className="font-semibold text-slate-900 text-sm">{viewingOrder.customerName}</div>
                  <div className="font-mono text-sky-700 font-medium">{viewingOrder.phone}</div>
                  <div className="text-slate-600 leading-relaxed">
                    {viewingOrder.address} ({viewingOrder.city})
                  </div>
                  {viewingOrder.tailoringNote && (
                    <div className="mt-1.5 px-2.5 py-1 rounded bg-amber-50 border border-amber-200 text-amber-900 text-[11px]">
                      <strong>Tailoring:</strong> {viewingOrder.tailoringNote}
                    </div>
                  )}
                  {viewingOrder.customerNotes && (
                    <div className="mt-1 px-2.5 py-1 rounded bg-sky-50 border border-sky-200 text-sky-900 text-[11px]">
                      <strong>Note:</strong> {viewingOrder.customerNotes}
                    </div>
                  )}
                </div>

                <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200 space-y-1.5">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-amber-800">
                    Payment &amp; COD Breakdown
                  </span>
                  <div className="flex justify-between text-slate-700">
                    <span>Items Subtotal:</span>
                    <span className="font-mono">৳ {viewingOrder.price.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span>Delivery Charge:</span>
                    <span className="font-mono">৳ {viewingOrder.deliveryCharge.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-emerald-700">
                    <span>Advance Paid ({viewingOrder.paymentMethod}):</span>
                    <span className="font-mono">- ৳ {viewingOrder.advancePaid.toLocaleString()}</span>
                  </div>
                  {viewingOrder.trxId && (
                    <div className="text-[10px] font-mono text-emerald-800">
                      TrxID: {viewingOrder.trxId}
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t border-amber-200 font-bold text-slate-900 text-sm">
                    <span>Cash to Collect (COD):</span>
                    <span className="font-serif text-base text-amber-900">
                      ৳ {Math.max(0, viewingOrder.price + viewingOrder.deliveryCharge - viewingOrder.advancePaid).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-sky-100">
                <button
                  type="button"
                  onClick={() => {
                    const ord = viewingOrder;
                    setViewingOrder(null);
                    setSelectedOrder(ord);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-black text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Slip / Invoice</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewingOrder(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. MODAL: EDIT PRODUCT DETAILS */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-sky-200 rounded-2xl w-full max-w-2xl p-5 sm:p-6 space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto text-xs text-slate-800">
            <div className="flex items-center justify-between border-b border-sky-100 pb-3">
              <div>
                <span className="text-[10px] text-sky-600 uppercase font-mono font-semibold">Edit Catalog Item</span>
                <h3 className="font-serif text-lg font-medium text-slate-900">{editingProduct.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const cleanedSizes = (editingProduct.sizes || [])
                  .map((s) => s.trim())
                  .filter(Boolean);
                const cleanedLengths = (editingProduct.lengths || [])
                  .map((l) => l.trim())
                  .filter(Boolean);
                const cleanedSizePrices: Record<string, number> = {};
                if (editingProduct.sizePrices) {
                  for (const sz of cleanedSizes) {
                    const v = Number(editingProduct.sizePrices[sz]);
                    if (v > 0) cleanedSizePrices[sz] = v;
                  }
                }
                const updatedProduct: Product = {
                  ...editingProduct,
                  sizes: cleanedSizes.length > 0 ? cleanedSizes : ["Free Size"],
                  sizePrices:
                    Object.keys(cleanedSizePrices).length > 0 ? cleanedSizePrices : undefined,
                  lengths: cleanedLengths.length > 0 ? cleanedLengths : undefined,
                };
                setProducts(
                  products.map((p) => (p.id === updatedProduct.id ? updatedProduct : p))
                );
                showToast(`Saved changes for ${updatedProduct.name}`);
                setEditingProduct(null);
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-slate-700 font-medium mb-1">Item Title</label>
                <input
                  type="text"
                  value={editingProduct.name}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, name: e.target.value })
                  }
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-sky-200 rounded-xl text-slate-900 text-xs focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Category</label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) => {
                      const nextCat = e.target.value as Product["category"];
                      const firstSub =
                        customCategories.find((c) => c.name === nextCat)?.subCategories?.[0] ||
                        undefined;
                      setEditingProduct({
                        ...editingProduct,
                        category: nextCat,
                        subCategory: firstSub,
                      });
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-sky-200 rounded-xl text-slate-900 text-xs focus:border-sky-500 focus:outline-none"
                  >
                    {customCategories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">Sub-Category</label>
                  {(() => {
                    const subs =
                      customCategories.find((c) => c.name === editingProduct.category)
                        ?.subCategories || [];
                    if (subs.length > 0) {
                      return (
                        <select
                          value={editingProduct.subCategory || ""}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              subCategory: e.target.value || undefined,
                            })
                          }
                          className="w-full px-3 py-2 bg-slate-50 border border-sky-200 rounded-xl text-slate-900 text-xs focus:border-sky-500 focus:outline-none"
                        >
                          <option value="">-- Select Sub-Category --</option>
                          {subs.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      );
                    }
                    return (
                      <input
                        type="text"
                        value={editingProduct.subCategory || ""}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            subCategory: e.target.value || undefined,
                          })
                        }
                        placeholder="Sub-category"
                        className="w-full px-3 py-2 bg-slate-50 border border-sky-200 rounded-xl text-slate-900 text-xs focus:border-sky-500 focus:outline-none"
                      />
                    );
                  })()}
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">Fabric Type</label>
                  <input
                    type="text"
                    value={editingProduct.fabric}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, fabric: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-sky-200 rounded-xl text-slate-900 text-xs focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Selling Price (৳)</label>
                  <input
                    type="number"
                    value={editingProduct.price}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        price: Number(e.target.value) || 0,
                      })
                    }
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-sky-200 rounded-xl text-slate-900 text-xs focus:border-sky-500 focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">Making Cost (৳)</label>
                  <input
                    type="number"
                    value={editingProduct.costPrice ?? ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        costPrice: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    placeholder="COGS"
                    className="w-full px-3 py-2 bg-slate-50 border border-sky-200 rounded-xl text-emerald-700 text-xs focus:border-sky-500 focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">Total Stock</label>
                  <input
                    type="number"
                    value={editingProduct.stock}
                    onChange={(e) => {
                      const st = Number(e.target.value) || 0;
                      setEditingProduct({
                        ...editingProduct,
                        stock: st,
                        status: st > 10 ? "In Stock" : st > 0 ? "Low Stock" : "Out of Stock",
                      });
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-sky-200 rounded-xl text-slate-900 text-xs focus:border-sky-500 focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* Edit Sizes & Lengths (Synced 1:1 with Storefront) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 border border-sky-200 rounded-xl">
                <div className="space-y-1.5">
                  <label className="block text-slate-700 font-medium">
                    সাইজ / Sizes (১ ক্লিকে বাছাই করুন বা লিখুন)
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {["Free Size", "S", "M", "L", "XL", "XXL", "Standard (185x75cm)"].map((sz) => {
                      const currentList = (editingProduct.sizes || []).map((s) => s.trim()).filter(Boolean);
                      const active = currentList.includes(sz);
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => {
                            const next = active
                              ? currentList.filter((s) => s !== sz)
                              : [...currentList, sz];
                            setEditingProduct({
                              ...editingProduct,
                              sizes: next,
                            });
                          }}
                          className={`px-2 py-0.5 rounded-full text-[10px] border cursor-pointer transition ${
                            active
                              ? "bg-sky-600 text-white border-sky-600 font-medium"
                              : "bg-white text-slate-600 border-sky-200 hover:border-sky-400"
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    value={(editingProduct.sizes || []).join(", ")}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        sizes: e.target.value.split(",").map((s) => s.trim()),
                      })
                    }
                    placeholder="Free Size, S, M, L, XL"
                    className="w-full px-3 py-1.5 bg-white border border-sky-200 rounded-xl text-slate-900 focus:border-sky-500 focus:outline-none"
                  />
                  {(() => {
                    const sizeList = (editingProduct.sizes || [])
                      .map((s) => s.trim())
                      .filter(Boolean);
                    if (sizeList.length === 0) return null;
                    return (
                      <div className="pt-1.5 space-y-1">
                        <span className="text-[10px] font-medium text-sky-700 block">
                          সাইজ অনুযায়ী প্রাইস (অপশনাল)
                        </span>
                        <div className="grid grid-cols-2 gap-1.5">
                          {sizeList.map((sz) => (
                            <div
                              key={sz}
                              className="flex items-center gap-1.5 bg-white border border-sky-200 rounded-lg px-2 py-1"
                            >
                              <span className="text-[10px] font-semibold text-slate-700 truncate flex-1">
                                {sz}
                              </span>
                              <input
                                type="number"
                                value={editingProduct.sizePrices?.[sz] ?? ""}
                                onChange={(e) => {
                                  const nextMap = { ...(editingProduct.sizePrices || {}) };
                                  const num = Number(e.target.value);
                                  if (e.target.value && num > 0) {
                                    nextMap[sz] = num;
                                  } else {
                                    delete nextMap[sz];
                                  }
                                  setEditingProduct({
                                    ...editingProduct,
                                    sizePrices: nextMap,
                                  });
                                }}
                                placeholder="৳ Price"
                                className="w-20 px-1.5 py-0.5 bg-slate-50 border border-sky-100 rounded text-[11px] font-mono text-slate-900 focus:border-sky-500 focus:outline-none"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </div>
                <div className="space-y-1.5">
                  <label className="block text-slate-700 font-medium">
                    লম্বা / Length (অপশনাল)
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {['48"', '50"', '52"', '54"', '56"', '58"'].map((ln) => {
                      const currentList = (editingProduct.lengths || []).map((s) => s.trim()).filter(Boolean);
                      const active = currentList.includes(ln);
                      return (
                        <button
                          key={ln}
                          type="button"
                          onClick={() => {
                            const next = active
                              ? currentList.filter((s) => s !== ln)
                              : [...currentList, ln];
                            setEditingProduct({
                              ...editingProduct,
                              lengths: next,
                            });
                          }}
                          className={`px-2 py-0.5 rounded-full text-[10px] border cursor-pointer transition ${
                            active
                              ? "bg-amber-600 text-white border-amber-600 font-medium"
                              : "bg-white text-slate-600 border-sky-200 hover:border-amber-400"
                          }`}
                        >
                          {ln}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    value={(editingProduct.lengths || []).join(", ")}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        lengths: e.target.value
                          ? e.target.value.split(",").map((s) => s.trim())
                          : [],
                      })
                    }
                    placeholder='50", 52", 54", 56"'
                    className="w-full px-3 py-1.5 bg-white border border-sky-200 rounded-xl text-slate-900 focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <ProductImagesBuilder
                mainImage={editingProduct.image}
                images={editingProduct.images || [editingProduct.image]}
                onChange={(nextMain, nextList) =>
                  setEditingProduct({
                    ...editingProduct,
                    image: nextMain || "/products/indian-joypuri-221.jpg",
                    images: nextList,
                  })
                }
                onToast={showToast}
              />

              <div className="space-y-1.5">
                <label className="block text-slate-700 font-medium">
                  Product Description (Summernote Rich Editor)
                </label>
                <SummernoteEditor
                  value={editingProduct.description || ""}
                  onChange={(val) =>
                    setEditingProduct({ ...editingProduct, description: val })
                  }
                />
              </div>

              {/* Edit Discount, Badges, Combo & Per-Color Price */}
              <div className="grid grid-cols-2 gap-3 p-3 bg-sky-50/70 border border-sky-200 rounded-xl">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Regular Price (৳)</label>
                  <input
                    type="number"
                    value={editingProduct.compareAtPrice ?? ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        compareAtPrice: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    placeholder="Optional"
                    className="w-full px-2.5 py-1.5 bg-white border border-sky-200 rounded-lg font-mono text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Discount (%)</label>
                  <input
                    type="number"
                    value={editingProduct.discountPercent ?? ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        discountPercent: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    placeholder="e.g. 15"
                    className="w-full px-2.5 py-1.5 bg-white border border-sky-200 rounded-lg font-mono text-rose-700"
                  />
                </div>
              </div>

              <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-xl space-y-2">
                <div className="flex flex-wrap items-center gap-4 text-slate-800">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProduct.isHot)}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, isHot: e.target.checked })
                      }
                    />
                    <span>Hot Deal</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProduct.isBestSeller)}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, isBestSeller: e.target.checked })
                      }
                    />
                    <span>Best Seller</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProduct.comboOffer?.enabled)}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          comboOffer: e.target.checked
                            ? {
                                enabled: true,
                                buyQty: editingProduct.comboOffer?.buyQty || 2,
                                freeQty: editingProduct.comboOffer?.freeQty || 1,
                                label: editingProduct.comboOffer?.label || "Buy 2 Get 1 Free",
                              }
                            : undefined,
                        })
                      }
                    />
                    <span>Combo Offer</span>
                  </label>
                </div>
                {editingProduct.comboOffer?.enabled && (
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="number"
                      min={1}
                      value={editingProduct.comboOffer.buyQty}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          comboOffer: {
                            ...editingProduct.comboOffer!,
                            buyQty: Math.max(1, Number(e.target.value) || 2),
                          },
                        })
                      }
                      placeholder="Buy"
                      className="px-2 py-1 bg-white border border-amber-200 rounded-lg font-mono text-slate-900"
                    />
                    <input
                      type="number"
                      min={1}
                      value={editingProduct.comboOffer.freeQty}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          comboOffer: {
                            ...editingProduct.comboOffer!,
                            freeQty: Math.max(1, Number(e.target.value) || 1),
                          },
                        })
                      }
                      placeholder="Free"
                      className="px-2 py-1 bg-white border border-amber-200 rounded-lg font-mono text-slate-900"
                    />
                    <input
                      type="text"
                      value={editingProduct.comboOffer.label || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          comboOffer: {
                            ...editingProduct.comboOffer!,
                            label: e.target.value,
                          },
                        })
                      }
                      placeholder="Label"
                      className="px-2 py-1 bg-white border border-amber-200 rounded-lg text-slate-900"
                    />
                  </div>
                )}
              </div>

              <div className="p-3 bg-slate-50 border border-sky-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800">Colors, Price &amp; Color Image (কালার ছবি)</span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProduct({
                        ...editingProduct,
                        colors: [...editingProduct.colors, { name: "New Shade", hex: "#9A7B4F" }],
                      })
                    }
                    className="px-2 py-1 rounded-lg bg-sky-600 text-white text-[10px] font-medium cursor-pointer"
                  >
                    + Add Color
                  </button>
                </div>
                {editingProduct.colors.map((col, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-1.5 items-center bg-white/80 p-1.5 rounded-lg border border-sky-100">
                    <input
                      type="color"
                      value={col.hex}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          colors: editingProduct.colors.map((c, i) =>
                            i === idx ? { ...c, hex: e.target.value } : c
                          ),
                        })
                      }
                      className="col-span-1 h-7 w-full rounded border border-sky-200 bg-white cursor-pointer"
                    />
                    <input
                      type="text"
                      value={col.name}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          colors: editingProduct.colors.map((c, i) =>
                            i === idx ? { ...c, name: e.target.value } : c
                          ),
                        })
                      }
                      className="col-span-4 px-2 py-1 bg-white border border-sky-200 rounded-lg text-slate-900 text-[11px]"
                    />
                    <input
                      type="number"
                      value={col.price ?? ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          colors: editingProduct.colors.map((c, i) =>
                            i === idx
                              ? { ...c, price: e.target.value ? Number(e.target.value) : undefined }
                              : c
                          ),
                        })
                      }
                      placeholder="Price ৳"
                      className="col-span-3 px-2 py-1 bg-white border border-sky-200 rounded-lg font-mono text-slate-900 text-[11px]"
                    />
                    <div className="col-span-3 flex items-center gap-1.5">
                      {col.image ? (
                        <div className="relative w-7 h-7 rounded-md overflow-hidden border border-sky-300 shrink-0">
                          <img src={col.image} alt={col.name} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() =>
                              setEditingProduct({
                                ...editingProduct,
                                colors: editingProduct.colors.map((c, i) =>
                                  i === idx ? { ...c, image: undefined } : c
                                ),
                              })
                            }
                            title="Remove color image"
                            className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-rose-600 text-white rounded-full flex items-center justify-center text-[8px] cursor-pointer"
                          >
                            ×
                          </button>
                        </div>
                      ) : null}
                      <label className="flex-1 text-center px-2 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 text-[10px] font-semibold cursor-pointer transition truncate">
                        <span>{col.image ? "Change" : "+ ছবি"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const url = await uploadImageFile(file, "product-edit");
                            if (url) {
                              setEditingProduct((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      colors: prev.colors.map((c, i) =>
                                        i === idx ? { ...c, image: url } : c
                                      ),
                                    }
                                  : prev
                              );
                            }
                            e.target.value = "";
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProduct({
                          ...editingProduct,
                          colors: editingProduct.colors.filter((_, i) => i !== idx),
                        })
                      }
                      className="col-span-1 text-rose-500 hover:text-rose-700 flex justify-center cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-sky-100">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-sky-600 to-amber-500 text-white font-semibold text-xs hover:brightness-105 cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      
      {/* 7. MODAL: CREATE COUPON */}
      {isCouponModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-stone-800 rounded-2xl w-full max-w-md p-5 sm:p-6 space-y-4 shadow-2xl text-xs">
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <h3 className="font-serif text-base font-medium text-stone-100">Create New Coupon</h3>
              <button onClick={() => setIsCouponModalOpen(false)} className="text-stone-400 hover:text-stone-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-stone-300 font-medium mb-1">Coupon Code</label>
                <input
                  type="text"
                  value={newCouponCode}
                  onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                  placeholder="e.g. RAMADAN26"
                  className="w-full px-3 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs font-mono uppercase focus:border-[#c5a880] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-stone-300 font-medium mb-1">Discount (%)</label>
                <input
                  type="number"
                  value={newCouponPercent}
                  onChange={(e) => setNewCouponPercent(e.target.value)}
                  placeholder="15"
                  className="w-full px-3 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs focus:border-[#c5a880] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-800">
                <button
                  type="button"
                  onClick={() => setIsCouponModalOpen(false)}
                  className="px-4 py-2 text-stone-400 hover:text-stone-200"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!newCouponCode) return;
                    setCoupons([
                      ...coupons,
                      {
                        code: newCouponCode,
                        discountPercent: Number(newCouponPercent) || 10,
                        minOrder: 2500,
                        status: "Active",
                      },
                    ]);
                    setIsCouponModalOpen(false);
                    setNewCouponCode("");
                    showToast(`Coupon ${newCouponCode} created!`);
                  }}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#c5a880] to-[#d4af37] text-stone-950 font-medium text-xs hover:brightness-105"
                >
                  Save Coupon
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      
      {/* 8. MODAL: CUSTOMER PROFILE & ORDER HISTORY */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-stone-900 border border-stone-800 rounded-2xl w-full max-w-xl p-5 sm:p-6 space-y-4 shadow-2xl max-h-[94vh] overflow-y-auto text-xs">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-stone-800 flex items-center justify-center font-serif font-bold text-stone-200 text-sm">
                  {selectedCustomer.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-serif text-lg font-medium text-stone-100">{selectedCustomer.name}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] text-stone-500 font-mono">{selectedCustomer.id}</span>
                    <span
                      className={`px-2 py-0.2 rounded-full text-[9px] font-semibold border ${
                        selectedCustomer.tier === "VIP Platinum"
                          ? "bg-amber-950/60 text-[#e2c9a2] border-[#c5a880]/50"
                          : selectedCustomer.tier === "Gold Loyal"
                          ? "bg-sky-950/60 text-sky-300 border-sky-800/50"
                          : selectedCustomer.tier === "Regular"
                          ? "bg-stone-800 text-stone-300 border-stone-700"
                          : "bg-emerald-950/60 text-emerald-300 border-emerald-800/50"
                      }`}
                    >
                      {selectedCustomer.tier}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedCustomer(null)}
                className="text-stone-400 hover:text-stone-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Contact & LTV Banner */}
            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-stone-950/80 border border-stone-800">
              <div>
                <span className="text-[10px] text-stone-400 uppercase tracking-wider block">Life-Time Value (Spent)</span>
                <span className="text-xl font-serif font-bold text-[#e2c9a2] mt-0.5 block">
                  ৳ {selectedCustomer.totalSpent.toLocaleString()}
                </span>
                <span className="text-[10px] text-stone-500">{selectedCustomer.totalOrders} total orders placed</span>
              </div>

              <div className="flex flex-col justify-center items-end gap-1.5">
                <a
                  href={formatBdWhatsAppUrl(selectedCustomer.phone)}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-emerald-950/70 hover:bg-emerald-900/70 text-emerald-300 border border-emerald-800/60 flex items-center gap-1.5 text-xs font-medium transition cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Open WhatsApp</span>
                </a>

                <a
                  href={`tel:${selectedCustomer.phone}`}
                  className="px-3 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 flex items-center gap-1.5 text-xs transition cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5 text-stone-400" />
                  <span>{selectedCustomer.phone}</span>
                </a>
              </div>
            </div>

            {/* Customer Details & Preference */}
            <div className="p-3.5 rounded-xl bg-stone-950/80 border border-stone-800 space-y-2">
              <span className="text-[10px] uppercase font-semibold text-[#c5a880] tracking-wider block">
                Profile & Sizing Attributes
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-stone-300 text-xs">
                <div>
                  <span className="text-stone-500 block text-[10px]">Delivery Address:</span>
                  <span className="text-stone-200">{selectedCustomer.address} ({selectedCustomer.city})</span>
                </div>

                <div>
                  <span className="text-stone-500 block text-[10px]">Email Address:</span>
                  <span className="text-stone-200">{selectedCustomer.email || "No email on record"}</span>
                </div>

                <div>
                  <span className="text-stone-500 block text-[10px]">Preferred Body Fit:</span>
                  <span className="text-[#e2c9a2] font-mono">{selectedCustomer.preferredSize || "Not specified"}</span>
                </div>

                <div>
                  <span className="text-stone-500 block text-[10px]">Preferred Floor Length:</span>
                  <span className="text-[#e2c9a2] font-mono">{selectedCustomer.preferredLength || "Not specified"}</span>
                </div>
              </div>

              {/* Merchant Notes */}
              <div className="pt-2 border-t border-stone-800/80">
                <span className="text-stone-500 block text-[10px] mb-1">Internal Merchant Notes:</span>
                <input
                  type="text"
                  defaultValue={selectedCustomer.notes || ""}
                  onBlur={(e) => {
                    const newNote = e.target.value;
                    setCustomers(
                      customers.map((c) =>
                        c.id === selectedCustomer.id ? { ...c, notes: newNote } : c
                      )
                    );
                    showToast("Customer notes updated!");
                  }}
                  placeholder="Click to add private notes (e.g. VIP client, prefers 54 inch abayas)"
                  className="w-full px-3 py-1.5 bg-stone-900 border border-stone-800 rounded-xl text-stone-200 text-xs focus:border-[#c5a880] focus:outline-none"
                />
              </div>
            </div>

            {/* ORDER HISTORY LIST FOR THIS CUSTOMER */}
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-semibold text-[#c5a880] tracking-wider block">
                Purchase & Order History
              </span>

              {(() => {
                const customerOrders = orders.filter(
                  (o) =>
                    o.phone.replace(/\D/g, "") === selectedCustomer.phone.replace(/\D/g, "") ||
                    o.customerName.toLowerCase() === selectedCustomer.name.toLowerCase()
                );

                if (customerOrders.length === 0) {
                  return (
                    <div className="text-center py-6 bg-stone-950/60 rounded-xl border border-stone-800 text-stone-400">
                      No order history found for this phone number yet.
                    </div>
                  );
                }

                return (
                  <div className="rounded-xl border border-stone-800 overflow-hidden bg-stone-950/60 divide-y divide-stone-800/60">
                    {customerOrders.map((ord) => (
                      <div key={ord.id} className="p-3 flex items-center justify-between text-xs hover:bg-stone-900/40">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-semibold text-[#c5a880]">{ord.id}</span>
                            <span className="text-[10px] text-stone-500 font-sans">{ord.date}</span>
                          </div>
                          <div className="font-medium text-stone-200 mt-0.5">{ord.item}</div>
                          <div className="text-[10px] text-stone-400 font-mono">{ord.variant}</div>
                        </div>

                        <div className="text-right space-y-1">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[9px] font-semibold border ${
                              ord.status === "Delivered"
                                ? "bg-emerald-950/60 text-emerald-300 border-emerald-800/50"
                                : ord.status === "Shipped"
                                ? "bg-purple-950/60 text-purple-300 border-purple-800/50"
                                : "bg-amber-950/60 text-amber-300 border-amber-800/50"
                            }`}
                          >
                            {ord.status}
                          </span>
                          <div className="font-serif font-bold text-stone-100 text-xs">
                            ৳ {(ord.price + ord.deliveryCharge - ord.advancePaid).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>

            {/* Footer */}
            <div className="flex justify-end pt-2 border-t border-stone-800">
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="px-4 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 transition cursor-pointer"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}

      
      {/* 9. MODAL: ADD NEW CUSTOMER DIRECTLY */}
      {isAddCustomerModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-stone-900 border border-stone-800 rounded-2xl w-full max-w-lg p-5 sm:p-6 space-y-4 shadow-2xl max-h-[94vh] overflow-y-auto text-xs">
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <h3 className="font-serif text-lg font-medium text-stone-100">
                Register New Customer
              </h3>
              <button
                onClick={() => setIsAddCustomerModalOpen(false)}
                className="text-stone-400 hover:text-stone-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomer} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-300 font-medium mb-1">Customer Full Name *</label>
                  <input
                    type="text"
                    value={newCustName}
                    onChange={(e) => setNewCustName(e.target.value)}
                    placeholder="e.g. Tanzila Ahmed"
                    required
                    className="w-full px-3 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 focus:border-[#c5a880] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-stone-300 font-medium mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    value={newCustPhone}
                    onChange={(e) => setNewCustPhone(e.target.value)}
                    placeholder="e.g. 01712-345678"
                    required
                    className="w-full px-3 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 focus:border-[#c5a880] focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-300 font-medium mb-1">Email Address</label>
                  <input
                    type="email"
                    value={newCustEmail}
                    onChange={(e) => setNewCustEmail(e.target.value)}
                    placeholder="customer@gmail.com (optional)"
                    className="w-full px-3 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 focus:border-[#c5a880] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-stone-300 font-medium mb-1">City / Region</label>
                  <select
                    value={newCustCity}
                    onChange={(e) => setNewCustCity(e.target.value as Customer["city"])}
                    className="w-full px-3 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-200 focus:border-[#c5a880] focus:outline-none"
                  >
                    <option value="Inside Dhaka">Inside Dhaka</option>
                    <option value="Outside Dhaka">Outside Dhaka</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-stone-300 font-medium mb-1">Delivery Address</label>
                <input
                  type="text"
                  value={newCustAddress}
                  onChange={(e) => setNewCustAddress(e.target.value)}
                  placeholder="House, Road, Area, City"
                  className="w-full px-3 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 focus:border-[#c5a880] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-300 font-medium mb-1">Preferred Body Size</label>
                  <select
                    value={newCustPreferredSize}
                    onChange={(e) => setNewCustPreferredSize(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-200 focus:border-[#c5a880] focus:outline-none font-mono"
                  >
                    <option value="Size S">Size S</option>
                    <option value="Size M">Size M</option>
                    <option value="Size L">Size L</option>
                    <option value="Size XL">Size XL</option>
                    <option value="Free Size">Free Size</option>
                  </select>
                </div>

                <div>
                  <label className="block text-stone-300 font-medium mb-1">Preferred Floor Length</label>
                  <select
                    value={newCustPreferredLength}
                    onChange={(e) => setNewCustPreferredLength(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-200 focus:border-[#c5a880] focus:outline-none font-mono"
                  >
                    <option value="50&quot;">50&quot;</option>
                    <option value="52&quot;">52&quot;</option>
                    <option value="54&quot;">54&quot;</option>
                    <option value="56&quot;">56&quot;</option>
                    <option value="58&quot;">58&quot;</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-stone-300 font-medium mb-1">Customer Preferences / Notes</label>
                <textarea
                  rows={2}
                  value={newCustNotes}
                  onChange={(e) => setNewCustNotes(e.target.value)}
                  placeholder="e.g. Loves open abayas with pockets, likes taupe shades"
                  className="w-full px-3 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 focus:border-[#c5a880] focus:outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-800">
                <button
                  type="button"
                  onClick={() => setIsAddCustomerModalOpen(false)}
                  className="px-4 py-2 text-stone-400 hover:text-stone-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#c5a880] to-[#d4af37] text-stone-950 font-semibold text-xs shadow-md hover:brightness-105 transition cursor-pointer"
                >
                  Register Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

          </div>
  );
}
