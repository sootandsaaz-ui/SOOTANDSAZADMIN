/** Shapes of the data the backend API returns to the admin panel (dates arrive as ISO strings). */

export interface Reel {
  title: string;
  caption: string;
  video: string;
  poster: string;
  href: string;
  cta: string;
}

export interface Banner {
  image: string;
  mobileImage: string;
  eyebrow: string;
  title: string;
  text: string;
  href: string;
  cta: string;
}

export interface SiteSettings {
  ticker: string[];
  hero: {
    eyebrow: string;
    line1: string;
    line2: string;
    lead: string;
    videoDesktop: string;
    videoMobile: string;
    posterDesktop: string;
    posterMobile: string;
  };
  reels: Reel[];
  banners: Banner[];
}

export interface PostSection {
  heading: string;
  text: string;
  images: string[];
}

export interface Post {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  cover: string;
  sections: PostSection[];
  keywords: string[];
  published: boolean;
  publishedAt?: string;
  createdAt: string;
  updatedAt?: string;
  /** In the list only: how many photos the post has. */
  photos?: number;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  mrp?: number | null;
  category: string;
  images: string[];
  sizes: string[];
  stock: number;
  featured: boolean;
  active: boolean;
  createdAt?: string;
}

export interface OrderItem {
  product?: string;
  name: string;
  price: number;
  size?: string;
  qty: number;
  image?: string;
}

/** Was a message to the customer sent? Each is "sent", "failed" or "off" (not set up). */
export interface Message {
  email?: string;
  whatsapp?: string;
  at?: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  customer: { name: string; email?: string; phone?: string; address?: string; city?: string; state?: string; pincode?: string };
  subtotal: number;
  discount?: number;
  couponCode?: string;
  shipping: number;
  total: number;
  status: string;
  channel?: "online" | "offline";
  paymentMethod?: string;
  payment?: { razorpayOrderId?: string; razorpayPaymentId?: string };
  paidAt?: string;
  confirmation?: Message;
  /** The shop's own new-order email. */
  alert?: { email?: string; to?: string; at?: string };
  updates?: { processing?: Message; shipped?: Message; delivered?: Message };
  note?: string;
  createdAt: string;
}

export interface CustomerSummary {
  key: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  registered: boolean;
  orders: number;
  spent: number;
  online: number;
  offline: number;
  lastOrder?: string;
  joined?: string;
}

type Split = { online: number; offline: number; total: number; orders: number };

/** GET /api/admin/stats (see backend/src/lib/stats.ts). */
export interface Stats {
  rev: { today: Split; d30: Split; all: Split };
  days: { key: string; label: string; online: number; offline: number }[];
  toShip: number;
  /** Checkouts that were started but not paid. */
  unpaid: number;
  top: { id: string; name: string; units: number; revenue: number }[];
  inventory: { id: string; name: string; category: string; stock: number; price: number; image?: string; active: boolean; sold30: number }[];
  stockUnits: number;
  stockValue: number;
  outOfStock: number;
  lowStock: number;
  customers: { accounts: number; new30: number; buyers: number };
  recent: { id: string; orderNumber: string; customer: string; total: number; status: string; channel: string; createdAt: string }[];
}
