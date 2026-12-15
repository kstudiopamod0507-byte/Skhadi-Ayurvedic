export type ProductCategory = 'Face' | 'Hair' | 'Body' | 'Lips';

export type PageRoute = 'home' | 'shop' | 'contact' | 'admin';

export type OrderStatus = 'Pending' | 'Confirmed' | 'Delivered';

export type StoreTheme = 'light' | 'dark';

export interface StoreHoursEntry {
  day: string;
  time: string;
  closed: boolean;
}

export type SvgProductVariant =
  | 'saffron-night-cream'
  | 'day-cream'
  | 'saffron-body-cream'
  | 'sandalwood-pack'
  | 'neem-aloe-mist';

export interface Product {
  id: string;
  name: string;
  labelSubtitle?: string;
  category: ProductCategory;
  benefits: string;
  howToUse: string;
  ingredients: string;
  price: number;
  stock: number;
  image?: string;
  posterImage?: string;
  svgVariant?: SvgProductVariant;
  isBestSeller?: boolean;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  phone?: string;
  address: string;
  items: OrderItemSnapshot[];
  total: number;
  status: OrderStatus;
}

export interface SiteSettings {
  heroImage: string;
  announcementText: string;
  theme: StoreTheme;
  address: string;
  phoneDisplay: string;
  whatsappNumber: string;
  instagramHandle: string;
  instagramUrl: string;
  mapUrl: string;
  hours: StoreHoursEntry[];
}

export interface PosterItem {
  id: string;
  title: string;
  subtitle: string;
  category: ProductCategory;
  tagline: string;
  accentHex: string;
  bgHex: string;
  textHex: string;
  linkedProductId: string;
  customImage?: string;
}
