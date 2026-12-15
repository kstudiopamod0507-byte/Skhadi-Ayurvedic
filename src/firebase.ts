import { Analytics, getAnalytics, isSupported } from 'firebase/analytics';
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { DEFAULT_SETTINGS, INITIAL_PRODUCTS } from './data/storeData';
import { Order, OrderStatus, Product, SiteSettings } from './types';
import { normalizeSettings } from './utils/storage';

const firebaseConfig = {
  apiKey: 'AIzaSyCQ-FjxlsomtG7mlm-nZk1NA9Oau7XLl5c',
  authDomain: 'beauty-store-76a29.firebaseapp.com',
  projectId: 'beauty-store-76a29',
  storageBucket: 'beauty-store-76a29.firebasestorage.app',
  messagingSenderId: '498275356371',
  appId: '1:498275356371:web:9b83fc4e5e6ee47a540e26',
  measurementId: 'G-QMJD77BYD5',
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

export let analytics: Analytics | null = null;
if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => {
      analytics = null;
    });
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function buildFirestoreErrorInfo(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  return {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) ?? [],
    },
    operationType,
    path,
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  const info = buildFirestoreErrorInfo(error, operationType, path);
  console.error('Firestore Error:', JSON.stringify(info));
  return info;
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration (client offline).');
      return false;
    }
    // Permission error or missing test doc still confirms server reachability
    return true;
  }
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      out[key] = value;
    }
  }
  return out;
}

function isCustomExternalOrDataUrl(url?: string): boolean {
  if (!url) return false;
  return (
    url.startsWith('data:') ||
    url.startsWith('http://') ||
    url.startsWith('https://')
  );
}

function serializeProduct(product: Product): Record<string, unknown> {
  return stripUndefined({
    id: product.id,
    name: product.name.slice(0, 140),
    labelSubtitle: product.labelSubtitle ? product.labelSubtitle.slice(0, 160) : undefined,
    category: product.category,
    benefits: product.benefits.slice(0, 800),
    howToUse: product.howToUse.slice(0, 800),
    ingredients: product.ingredients.slice(0, 800),
    price: Number(product.price) || 0,
    stock: Math.max(0, Math.floor(Number(product.stock) || 0)),
    image: isCustomExternalOrDataUrl(product.image) ? product.image : undefined,
    svgVariant: product.svgVariant,
    isBestSeller: Boolean(product.isBestSeller),
  });
}

let seedAttempted = false;

export async function seedInitialStoreIfEmpty(): Promise<void> {
  if (seedAttempted) return;
  seedAttempted = true;
  try {
    const snap = await getDocs(query(collection(db, 'products'), limit(1)));
    if (snap.empty) {
      const batch = writeBatch(db);
      for (const product of INITIAL_PRODUCTS) {
        batch.set(doc(db, 'products', product.id), serializeProduct(product));
      }
      batch.set(doc(db, 'settings', 'storefront'), {
        announcementText: DEFAULT_SETTINGS.announcementText,
        theme: DEFAULT_SETTINGS.theme,
        address: DEFAULT_SETTINGS.address,
        phoneDisplay: DEFAULT_SETTINGS.phoneDisplay,
        whatsappNumber: DEFAULT_SETTINGS.whatsappNumber,
        instagramHandle: DEFAULT_SETTINGS.instagramHandle,
        instagramUrl: DEFAULT_SETTINGS.instagramUrl,
        mapUrl: DEFAULT_SETTINGS.mapUrl,
        hours: DEFAULT_SETTINGS.hours,
      });
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

export function subscribeProducts(
  onData: (products: Product[]) => void,
  onError?: (info: FirestoreErrorInfo) => void
): () => void {
  const path = 'products';
  const q = query(collection(db, path), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        seedInitialStoreIfEmpty().catch(() => {});
        return;
      }
      const orderMap = new Map<string, number>(
        INITIAL_PRODUCTS.map((p, idx) => [p.id, idx])
      );
      const items: Product[] = snapshot.docs
        .map((d) => {
          const data = d.data() as Partial<Product>;
          const fallback = INITIAL_PRODUCTS.find((p) => p.id === d.id);
          const resolvedImage = isCustomExternalOrDataUrl(data.image)
            ? data.image
            : fallback?.image;
          return {
            id: d.id,
            name: data.name ?? fallback?.name ?? 'Ayurvedic Product',
            labelSubtitle: data.labelSubtitle ?? fallback?.labelSubtitle,
            category: data.category ?? fallback?.category ?? 'Face',
            benefits: data.benefits ?? fallback?.benefits ?? '',
            howToUse: data.howToUse ?? fallback?.howToUse ?? '',
            ingredients: data.ingredients ?? fallback?.ingredients ?? '',
            price: typeof data.price === 'number' ? data.price : fallback?.price ?? 1500,
            stock: typeof data.stock === 'number' ? data.stock : fallback?.stock ?? 0,
            image: resolvedImage,
            svgVariant: data.svgVariant ?? fallback?.svgVariant,
            isBestSeller: data.isBestSeller ?? fallback?.isBestSeller,
          };
        })
        .sort((a, b) => {
          const ia = orderMap.get(a.id);
          const ib = orderMap.get(b.id);
          if (ia !== undefined && ib !== undefined) return ia - ib;
          if (ia !== undefined) return 1; // Custom newer products appear before seeded catalog
          if (ib !== undefined) return -1;
          return b.id.localeCompare(a.id);
        });
      onData(items);
    },
    (error) => {
      const info = handleFirestoreError(error, OperationType.LIST, path);
      onError?.(info);
    }
  );
}

export function subscribeOrders(
  onData: (orders: Order[]) => void,
  onError?: (info: FirestoreErrorInfo) => void
): () => void {
  const path = 'orders';
  const q = query(collection(db, path), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Order[] = snapshot.docs
        .map((d) => {
          const data = d.data() as Partial<Order>;
          return {
            id: d.id,
            createdAt: data.createdAt ?? new Date().toISOString(),
            customerName: data.customerName ?? 'Customer',
            phone: data.phone,
            address: data.address ?? '',
            items: Array.isArray(data.items) ? data.items : [],
            total: typeof data.total === 'number' ? data.total : 0,
            status: data.status ?? 'Pending',
          };
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(items);
    },
    (error) => {
      const info = handleFirestoreError(error, OperationType.LIST, path);
      onError?.(info);
    }
  );
}

export function subscribeSettings(
  onData: (settings: SiteSettings) => void,
  onError?: (info: FirestoreErrorInfo) => void
): () => void {
  const path = 'settings/storefront';
  return onSnapshot(
    doc(db, 'settings', 'storefront'),
    (snapshot) => {
      if (!snapshot.exists()) return;
      const data = snapshot.data() as Partial<SiteSettings>;
      onData(normalizeSettings(data));
    },
    (error) => {
      const info = handleFirestoreError(error, OperationType.GET, path);
      onError?.(info);
    }
  );
}

export async function upsertProductInFirestore(
  product: Product
): Promise<FirestoreErrorInfo | null> {
  const path = `products/${product.id}`;
  try {
    await setDoc(doc(db, 'products', product.id), serializeProduct(product));
    return null;
  } catch (error) {
    return handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteProductFromFirestore(
  productId: string
): Promise<FirestoreErrorInfo | null> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
    return null;
  } catch (error) {
    return handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createOrderInFirestore(
  order: Order
): Promise<FirestoreErrorInfo | null> {
  const path = `orders/${order.id}`;
  try {
    await setDoc(
      doc(db, 'orders', order.id),
      stripUndefined({
        id: order.id,
        createdAt: order.createdAt,
        customerName: order.customerName.slice(0, 120),
        phone: order.phone ? order.phone.slice(0, 40) : undefined,
        address: order.address.slice(0, 300),
        items: order.items,
        total: Number(order.total) || 0,
        status: order.status,
      })
    );
    return null;
  } catch (error) {
    return handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateOrderStatusInFirestore(
  orderId: string,
  status: OrderStatus
): Promise<FirestoreErrorInfo | null> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), { status });
    return null;
  } catch (error) {
    return handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveSettingsInFirestore(
  settings: SiteSettings
): Promise<FirestoreErrorInfo | null> {
  const path = 'settings/storefront';
  const clean = normalizeSettings(settings);
  try {
    await setDoc(
      doc(db, 'settings', 'storefront'),
      stripUndefined({
        heroImage: isCustomExternalOrDataUrl(clean.heroImage)
          ? clean.heroImage
          : undefined,
        announcementText: clean.announcementText.slice(0, 200),
        theme: clean.theme,
        address: clean.address.slice(0, 300),
        phoneDisplay: clean.phoneDisplay.slice(0, 60),
        whatsappNumber: clean.whatsappNumber.slice(0, 30),
        instagramHandle: clean.instagramHandle.slice(0, 100),
        instagramUrl: clean.instagramUrl.slice(0, 300),
        mapUrl: clean.mapUrl.slice(0, 1000),
        hours: clean.hours,
      })
    );
    return null;
  } catch (error) {
    return handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function resetAllStoreDataInFirestore(): Promise<FirestoreErrorInfo | null> {
  try {
    const existing = await getDocs(query(collection(db, 'products'), limit(100)));
    const batch = writeBatch(db);
    existing.docs.forEach((d) => batch.delete(d.ref));
    for (const product of INITIAL_PRODUCTS) {
      batch.set(doc(db, 'products', product.id), serializeProduct(product));
    }
    batch.set(doc(db, 'settings', 'storefront'), {
      announcementText: DEFAULT_SETTINGS.announcementText,
      theme: DEFAULT_SETTINGS.theme,
      address: DEFAULT_SETTINGS.address,
      phoneDisplay: DEFAULT_SETTINGS.phoneDisplay,
      whatsappNumber: DEFAULT_SETTINGS.whatsappNumber,
      instagramHandle: DEFAULT_SETTINGS.instagramHandle,
      instagramUrl: DEFAULT_SETTINGS.instagramUrl,
      mapUrl: DEFAULT_SETTINGS.mapUrl,
      hours: DEFAULT_SETTINGS.hours,
    });
    await batch.commit();
    return null;
  } catch (error) {
    return handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}
