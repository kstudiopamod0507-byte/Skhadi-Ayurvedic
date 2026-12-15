import {
  DEFAULT_SETTINGS,
  INITIAL_POSTERS,
  INITIAL_PRODUCTS,
  STORE_INFO,
} from '../data/storeData';
import {
  CartItem,
  Order,
  OrderItemSnapshot,
  PosterItem,
  Product,
  SiteSettings,
} from '../types';

const KEYS = {
  products: 'skhadi_products_v1',
  orders: 'skhadi_orders_v1',
  settings: 'skhadi_settings_v1',
  cart: 'skhadi_cart_v1',
  posters: 'skhadi_posters_v1',
};

export function formatLKR(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString('en-LK')}`;
}

export function loadProducts(): Product[] {
  try {
    const raw = localStorage.getItem(KEYS.products);
    if (!raw) return INITIAL_PRODUCTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_PRODUCTS;
  } catch {
    return INITIAL_PRODUCTS;
  }
}

export function saveProducts(products: Product[]): void {
  localStorage.setItem(KEYS.products, JSON.stringify(products));
}

export function loadOrders(): Order[] {
  try {
    const raw = localStorage.getItem(KEYS.orders);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOrders(orders: Order[]): void {
  localStorage.setItem(KEYS.orders, JSON.stringify(orders));
}

export function normalizeWhatsappNumber(input?: string): string {
  const digits = (input || '').replace(/[^\d]/g, '');
  if (!digits) return STORE_INFO.whatsappNumber;
  if (digits.startsWith('0') && digits.length === 10) {
    return `94${digits.slice(1)}`;
  }
  return digits;
}

export function extractMapSrc(input: string): string {
  const trimmed = input.trim();
  const iframeMatch = trimmed.match(/src=["']([^"']+)["']/i);
  return iframeMatch ? iframeMatch[1].trim() : trimmed;
}

export function resolveMapEmbedUrl(mapUrl?: string, address?: string): string {
  const raw = extractMapSrc(mapUrl || '');
  const fallbackQuery = `https://maps.google.com/maps?q=${encodeURIComponent(
    address?.trim() || STORE_INFO.address
  )}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  if (!raw) return fallbackQuery;
  if (raw.includes('output=embed') || raw.includes('/maps/embed')) {
    return raw;
  }

  try {
    const parsed = new URL(raw);
    const host = parsed.hostname.toLowerCase();
    if (host.includes('goo.gl') || host.includes('maps.app.goo.gl')) {
      return fallbackQuery;
    }
    if (host.includes('google.') && parsed.pathname.includes('/maps')) {
      const q = parsed.searchParams.get('q');
      if (q) {
        return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
      }
      const placeMatch = parsed.pathname.match(/\/place\/([^/]+)/);
      if (placeMatch?.[1]) {
        const placeName = decodeURIComponent(placeMatch[1].replace(/\+/g, ' '));
        return `https://maps.google.com/maps?q=${encodeURIComponent(placeName)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
      }
      const coordMatch = parsed.pathname.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
      if (coordMatch) {
        return `https://maps.google.com/maps?q=${coordMatch[1]},${coordMatch[2]}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
      }
      parsed.searchParams.set('output', 'embed');
      return parsed.toString();
    }
  } catch {
    return `https://maps.google.com/maps?q=${encodeURIComponent(raw)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  }

  return fallbackQuery;
}

export function resolveMapExternalUrl(mapUrl?: string, address?: string): string {
  const raw = extractMapSrc(mapUrl || '');
  if (!raw) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      address?.trim() || STORE_INFO.address
    )}`;
  }
  if (raw.includes('/maps/embed')) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      address?.trim() || STORE_INFO.address
    )}`;
  }
  if (raw.includes('output=embed')) {
    try {
      const parsed = new URL(raw);
      parsed.searchParams.delete('output');
      parsed.searchParams.delete('iwloc');
      return parsed.toString();
    } catch {
      return raw;
    }
  }
  if (raw.startsWith('http://') || raw.startsWith('https://')) {
    return raw;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(raw)}`;
}

export function normalizeHours(rawHours?: Partial<SiteSettings['hours'][number]>[] | null) {
  if (!Array.isArray(rawHours) || rawHours.length === 0) {
    return DEFAULT_SETTINGS.hours.map((h) => ({ ...h }));
  }
  return DEFAULT_SETTINGS.hours.map((defaultRow, idx) => {
    const matched =
      rawHours.find((h) => h?.day?.toLowerCase() === defaultRow.day.toLowerCase()) ||
      rawHours[idx];
    if (!matched) return { ...defaultRow };
    const closed = Boolean(matched.closed);
    const time =
      typeof matched.time === 'string' && matched.time.trim()
        ? matched.time.trim()
        : closed
        ? 'Closed'
        : defaultRow.time;
    return {
      day: defaultRow.day,
      closed,
      time: closed ? 'Closed' : time === 'Closed' ? '09:00 – 18:00' : time,
    };
  });
}

export function normalizeSettings(raw?: Partial<SiteSettings> | null): SiteSettings {
  const data = raw ?? {};
  const savedHero = typeof data.heroImage === 'string' ? data.heroImage.trim() : '';
  const isCustomHero =
    savedHero.startsWith('data:') ||
    savedHero.startsWith('http://') ||
    savedHero.startsWith('https://');

  const phoneDisplay =
    typeof data.phoneDisplay === 'string' && data.phoneDisplay.trim()
      ? data.phoneDisplay.trim()
      : DEFAULT_SETTINGS.phoneDisplay;

  const whatsappNumber =
    typeof data.whatsappNumber === 'string' && data.whatsappNumber.trim()
      ? normalizeWhatsappNumber(data.whatsappNumber)
      : normalizeWhatsappNumber(phoneDisplay);

  const instagramUrlRaw =
    typeof data.instagramUrl === 'string' && data.instagramUrl.trim()
      ? data.instagramUrl.trim()
      : DEFAULT_SETTINGS.instagramUrl;

  const instagramHandle =
    typeof data.instagramHandle === 'string' && data.instagramHandle.trim()
      ? data.instagramHandle.trim().startsWith('@')
        ? data.instagramHandle.trim()
        : `@${data.instagramHandle.trim()}`
      : DEFAULT_SETTINGS.instagramHandle;

  return {
    heroImage: isCustomHero ? savedHero : DEFAULT_SETTINGS.heroImage,
    announcementText:
      typeof data.announcementText === 'string' && data.announcementText.trim()
        ? data.announcementText.trim()
        : DEFAULT_SETTINGS.announcementText,
    theme: data.theme === 'dark' ? 'dark' : 'light',
    address:
      typeof data.address === 'string' && data.address.trim()
        ? data.address.trim()
        : DEFAULT_SETTINGS.address,
    phoneDisplay,
    whatsappNumber,
    instagramHandle,
    instagramUrl: instagramUrlRaw,
    mapUrl:
      typeof data.mapUrl === 'string' && data.mapUrl.trim()
        ? data.mapUrl.trim()
        : DEFAULT_SETTINGS.mapUrl,
    hours: normalizeHours(data.hours),
  };
}

export function loadSettings(): SiteSettings {
  try {
    const raw = localStorage.getItem(KEYS.settings);
    if (!raw) return DEFAULT_SETTINGS;
    return normalizeSettings(JSON.parse(raw) as Partial<SiteSettings>);
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: SiteSettings): void {
  localStorage.setItem(KEYS.settings, JSON.stringify(settings));
}

export function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(KEYS.cart);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCart(cart: CartItem[]): void {
  localStorage.setItem(KEYS.cart, JSON.stringify(cart));
}

export function loadPosters(): PosterItem[] {
  try {
    const raw = localStorage.getItem(KEYS.posters);
    if (!raw) return INITIAL_POSTERS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_POSTERS;
  } catch {
    return INITIAL_POSTERS;
  }
}

export function savePosters(posters: PosterItem[]): void {
  localStorage.setItem(KEYS.posters, JSON.stringify(posters));
}

export function buildWhatsAppOrderUrl(
  items: OrderItemSnapshot[],
  total: number,
  customerName = '',
  address = '',
  phone = '',
  whatsappNumber = STORE_INFO.whatsappNumber
): string {
  const lines = items.map(
    (item) => `- ${item.name} x ${item.quantity} - ${formatLKR(item.price * item.quantity)}`
  );

  const message = [
    'Hello Skhadi Ayurvedic! I want to order:',
    ...lines,
    `Total: ${formatLKR(total)}`,
    `Name: ${customerName.trim()}`,
    `Phone: ${phone.trim()}`,
    `Address: ${address.trim()}`,
    'Please confirm my order. Thank you!',
  ].join('\n');

  return `https://wa.me/${normalizeWhatsappNumber(whatsappNumber)}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppContactUrl(
  name: string,
  phone: string,
  message: string,
  whatsappNumber = STORE_INFO.whatsappNumber
): string {
  const text = [
    'Hello Skhadi Ayurvedic!',
    `Name: ${name.trim()}`,
    `Phone: ${phone.trim()}`,
    `Inquiry: ${message.trim()}`,
  ].join('\n');

  return `https://wa.me/${normalizeWhatsappNumber(whatsappNumber)}?text=${encodeURIComponent(text)}`;
}

/**
 * Compresses an uploaded image file so base64 data URLs stay compact for both localStorage and Firestore (< 1MB doc limit).
 */
export async function compressImageFile(file: File, maxDim = 960): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = dataUrl;
  });

  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) return dataUrl;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.82);
}

/**
 * Automatically crops dark bars/outer margins from an uploaded promotional poster
 * and places the centered product bottle/jar cleanly onto a pure white (#FFFFFF) canvas.
 */
export async function extractCleanCutoutFromPoster(file: File): Promise<{
  fullPosterDataUrl: string;
  cutoutDataUrl: string;
}> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = dataUrl;
  });

  // 1. Keep optimized full poster for gallery
  const fullCanvas = document.createElement('canvas');
  const maxFullDim = 1000;
  const fullScale = Math.min(1, maxFullDim / Math.max(img.width, img.height));
  fullCanvas.width = Math.round(img.width * fullScale);
  fullCanvas.height = Math.round(img.height * fullScale);
  const fullCtx = fullCanvas.getContext('2d');
  if (!fullCtx) {
    return { fullPosterDataUrl: dataUrl, cutoutDataUrl: dataUrl };
  }
  fullCtx.drawImage(img, 0, 0, fullCanvas.width, fullCanvas.height);
  const fullPosterDataUrl = fullCanvas.toDataURL('image/jpeg', 0.88);

  // 2. Analyze pixels to strip black letterbox bars & isolate center product region on pure white
  const w = fullCanvas.width;
  const h = fullCanvas.height;
  const imgData = fullCtx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // Detect non-black/non-white content bounds inside central safe zone
  let top = 0;
  let bottom = h - 1;
  let left = 0;
  let right = w - 1;

  const isUniformBarRow = (y: number) => {
    let darkCount = 0;
    for (let x = 0; x < w; x += 4) {
      const i = (y * w + x) * 4;
      const lum = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
      if (lum < 26) darkCount++;
    }
    return darkCount / Math.ceil(w / 4) > 0.82;
  };

  while (top < h * 0.35 && isUniformBarRow(top)) top++;
  while (bottom > h * 0.65 && isUniformBarRow(bottom)) bottom--;

  // Sample edge background color from the trimmed area
  const trimmedH = Math.max(1, bottom - top);
  const cropX = Math.round(w * 0.14);
  const cropY = Math.round(top + trimmedH * 0.14);
  const cropW = Math.round(w * 0.72);
  const cropH = Math.round(trimmedH * 0.72);

  const outSize = 600;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = outSize;
  outCanvas.height = outSize;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) {
    return { fullPosterDataUrl, cutoutDataUrl: fullPosterDataUrl };
  }

  outCtx.fillStyle = '#FFFFFF';
  outCtx.fillRect(0, 0, outSize, outSize);

  const pad = 44;
  const targetMax = outSize - pad * 2;
  const scale = Math.min(targetMax / cropW, targetMax / cropH);
  const drawW = Math.round(cropW * scale);
  const drawH = Math.round(cropH * scale);
  const dx = Math.round((outSize - drawW) / 2);
  const dy = Math.round((outSize - drawH) / 2);

  outCtx.drawImage(fullCanvas, cropX, cropY, cropW, cropH, dx, dy, drawW, drawH);

  // Softly fade near-white/flat perimeter pixels into pure #FFFFFF
  const outData = outCtx.getImageData(0, 0, outSize, outSize);
  const od = outData.data;
  const cornerIdx = (dy + 4) * outSize * 4 + (dx + 4) * 4;
  const bgR = od[cornerIdx] ?? 255;
  const bgG = od[cornerIdx + 1] ?? 255;
  const bgB = od[cornerIdx + 2] ?? 255;

  for (let y = 0; y < outSize; y++) {
    for (let x = 0; x < outSize; x++) {
      const idx = (y * outSize + x) * 4;
      const distFromBg =
        Math.abs(od[idx] - bgR) +
        Math.abs(od[idx + 1] - bgG) +
        Math.abs(od[idx + 2] - bgB);
      const isNearEdge =
        x < dx + 18 || x > dx + drawW - 18 || y < dy + 18 || y > dy + drawH - 18;
      if (distFromBg < 36 && isNearEdge) {
        od[idx] = 255;
        od[idx + 1] = 255;
        od[idx + 2] = 255;
      }
    }
  }
  outCtx.putImageData(outData, 0, 0);

  return {
    fullPosterDataUrl,
    cutoutDataUrl: outCanvas.toDataURL('image/jpeg', 0.92),
  };
}
