import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Clock,
  ImagePlus,
  Instagram,
  LogOut,
  MapPin,
  Moon,
  Package,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  Settings,
  ShoppingCart,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { DEFAULT_SETTINGS, INITIAL_PRODUCTS } from '../data/storeData';
import {
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  SiteSettings,
  StoreHoursEntry,
  StoreTheme,
} from '../types';
import {
  compressImageFile,
  extractCleanCutoutFromPoster,
  formatLKR,
  normalizeWhatsappNumber,
} from '../utils/storage';
import { ProductVisual } from './ProductVisual';

interface AdminDashboardProps {
  products: Product[];
  orders: Order[];
  settings: SiteSettings;
  onUpdateProducts: (products: Product[]) => void;
  onUpdateOrders: (orders: Order[]) => void;
  onUpdateSettings: (settings: SiteSettings) => void;
  onUpsertProduct?: (product: Product) => void;
  onDeleteProduct?: (productId: string) => void;
  onUpdateOrderStatus?: (orderId: string, status: OrderStatus) => void;
  onSaveSettings?: (settings: SiteSettings) => void;
  onResetDefaults?: () => void;
  firestoreWarning?: string | null;
  onBackToWebsite: () => void;
  onLogout: () => void;
}

type AdminTab = 'products' | 'orders' | 'settings';

export function AdminDashboard({
  products,
  orders,
  settings,
  onUpdateProducts,
  onUpdateOrders,
  onUpdateSettings,
  onUpsertProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onSaveSettings,
  onResetDefaults,
  firestoreWarning,
  onBackToWebsite,
  onLogout,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [savedToast, setSavedToast] = useState<string | null>(null);

  // Add Product Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<ProductCategory>('Face');
  const [newPrice, setNewPrice] = useState('1500');
  const [newStock, setNewStock] = useState('15');
  const [newBenefits, setNewBenefits] = useState('');
  const [newHowToUse, setNewHowToUse] = useState('');
  const [newIngredients, setNewIngredients] = useState('');
  const [newPhoto, setNewPhoto] = useState<string>('');
  const [autoCropPoster, setAutoCropPoster] = useState(true);

  // Edit Product Modal State
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Settings Local Draft State
  const [announcementDraft, setAnnouncementDraft] = useState(settings.announcementText);
  const [heroUrlDraft, setHeroUrlDraft] = useState(settings.heroImage);
  const [themeDraft, setThemeDraft] = useState<StoreTheme>(settings.theme);
  const [addressDraft, setAddressDraft] = useState(settings.address);
  const [phoneDisplayDraft, setPhoneDisplayDraft] = useState(settings.phoneDisplay);
  const [whatsappNumberDraft, setWhatsappNumberDraft] = useState(settings.whatsappNumber);
  const [instagramHandleDraft, setInstagramHandleDraft] = useState(settings.instagramHandle);
  const [instagramUrlDraft, setInstagramUrlDraft] = useState(settings.instagramUrl);
  const [mapUrlDraft, setMapUrlDraft] = useState(settings.mapUrl);
  const [hoursDraft, setHoursDraft] = useState<StoreHoursEntry[]>(() =>
    settings.hours.map((h) => ({ ...h }))
  );

  useEffect(() => {
    setAnnouncementDraft(settings.announcementText);
    setHeroUrlDraft(settings.heroImage);
    setThemeDraft(settings.theme);
    setAddressDraft(settings.address);
    setPhoneDisplayDraft(settings.phoneDisplay);
    setWhatsappNumberDraft(settings.whatsappNumber);
    setInstagramHandleDraft(settings.instagramHandle);
    setInstagramUrlDraft(settings.instagramUrl);
    setMapUrlDraft(settings.mapUrl);
    setHoursDraft(settings.hours.map((h) => ({ ...h })));
  }, [settings]);

  const lowStockProducts = products.filter((p) => p.stock <= 5);

  const notify = (msg: string) => {
    setSavedToast(msg);
    window.setTimeout(() => setSavedToast(null), 2200);
  };

  const handleNewProductPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (autoCropPoster) {
      const { cutoutDataUrl } = await extractCleanCutoutFromPoster(file);
      setNewPhoto(cutoutDataUrl);
    } else {
      const compressed = await compressImageFile(file);
      setNewPhoto(compressed);
    }
  };

  const handleAddProduct = (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const created: Product = {
      id: `prod-${Date.now()}`,
      name: newName.trim(),
      category: newCategory,
      price: Math.max(0, Number(newPrice) || 1500),
      stock: Math.max(0, Math.floor(Number(newStock) || 0)),
      benefits:
        newBenefits.trim() ||
        'Pure Ayurvedic herbal formulation crafted for gentle daily care.',
      howToUse:
        newHowToUse.trim() ||
        'Apply gently to clean skin or hair as part of your daily Ayurvedic ritual.',
      ingredients:
        newIngredients.trim() ||
        '100% Natural Ayurvedic Botanicals & Cold-Pressed Herbal Extracts.',
      image: newPhoto || undefined,
      svgVariant: newPhoto ? undefined : 'saffron-night-cream',
    };

    onUpdateProducts([created, ...products]);
    onUpsertProduct?.(created);
    setNewName('');
    setNewPrice('1500');
    setNewStock('15');
    setNewBenefits('');
    setNewHowToUse('');
    setNewIngredients('');
    setNewPhoto('');
    setShowAddForm(false);
    notify('New product added to storefront.');
  };

  const handleDeleteProduct = (id: string) => {
    onUpdateProducts(products.filter((p) => p.id !== id));
    onDeleteProduct?.(id);
    notify('Product removed.');
  };

  const handleEditPhotoUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    autoCrop: boolean
  ) => {
    const file = e.target.files?.[0];
    if (!file || !editingProduct) return;
    if (autoCrop) {
      const { cutoutDataUrl } = await extractCleanCutoutFromPoster(file);
      setEditingProduct({ ...editingProduct, image: cutoutDataUrl });
    } else {
      const compressed = await compressImageFile(file);
      setEditingProduct({ ...editingProduct, image: compressed });
    }
  };

  const handleSaveEditProduct = (e: FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    onUpdateProducts(
      products.map((p) => (p.id === editingProduct.id ? editingProduct : p))
    );
    onUpsertProduct?.(editingProduct);
    setEditingProduct(null);
    notify('Product updated.');
  };

  const handleOrderStatusChange = (orderId: string, status: OrderStatus) => {
    onUpdateOrders(
      orders.map((ord) => (ord.id === orderId ? { ...ord, status } : ord))
    );
    onUpdateOrderStatus?.(orderId, status);
    notify(`Order updated to ${status}.`);
  };

  const buildNextSettings = (overrideTheme?: StoreTheme): SiteSettings => {
    const cleanPhone = phoneDisplayDraft.trim() || DEFAULT_SETTINGS.phoneDisplay;
    const cleanWhatsapp = normalizeWhatsappNumber(
      whatsappNumberDraft.trim() || cleanPhone
    );
    const cleanHandle = instagramHandleDraft.trim() || DEFAULT_SETTINGS.instagramHandle;

    return {
      announcementText:
        announcementDraft.trim() || DEFAULT_SETTINGS.announcementText,
      heroImage: heroUrlDraft.trim() || DEFAULT_SETTINGS.heroImage,
      theme: overrideTheme ?? themeDraft,
      address: addressDraft.trim() || DEFAULT_SETTINGS.address,
      phoneDisplay: cleanPhone,
      whatsappNumber: cleanWhatsapp,
      instagramHandle: cleanHandle.startsWith('@') ? cleanHandle : `@${cleanHandle}`,
      instagramUrl: instagramUrlDraft.trim() || DEFAULT_SETTINGS.instagramUrl,
      mapUrl: mapUrlDraft.trim() || DEFAULT_SETTINGS.mapUrl,
      hours: hoursDraft.map((row) => ({
        day: row.day,
        closed: row.closed,
        time: row.closed ? 'Closed' : row.time.trim() || '09:00 – 18:00',
      })),
    };
  };

  const handleThemeToggle = () => {
    const nextTheme: StoreTheme = themeDraft === 'dark' ? 'light' : 'dark';
    setThemeDraft(nextTheme);
    const nextSettings: SiteSettings = {
      ...settings,
      theme: nextTheme,
    };
    onUpdateSettings(nextSettings);
    onSaveSettings?.(nextSettings);
    notify(
      nextTheme === 'dark'
        ? 'Switched website theme to Black (Dark).'
        : 'Switched website theme to White (Light).'
    );
  };

  const handleHourToggleClosed = (day: string) => {
    setHoursDraft((prev) =>
      prev.map((row) => {
        if (row.day !== day) return row;
        const nextClosed = !row.closed;
        return {
          ...row,
          closed: nextClosed,
          time: nextClosed
            ? 'Closed'
            : row.time === 'Closed' || !row.time.trim()
            ? '09:00 – 18:00'
            : row.time,
        };
      })
    );
  };

  const handleHourTimeChange = (day: string, value: string) => {
    setHoursDraft((prev) =>
      prev.map((row) => (row.day === day ? { ...row, time: value } : row))
    );
  };

  const handleHeroFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await compressImageFile(file, 800);
    setHeroUrlDraft(dataUrl);
    const nextSettings: SiteSettings = {
      ...settings,
      heroImage: dataUrl,
    };
    onUpdateSettings(nextSettings);
    onSaveSettings?.(nextSettings);
    notify('Hero banner updated.');
  };

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    const nextSettings = buildNextSettings();
    onUpdateSettings(nextSettings);
    onSaveSettings?.(nextSettings);
    notify('Storefront settings saved.');
  };

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-md text-[#1C1917] dark:text-[#FAF8F4] placeholder:text-[#8C847B] focus:outline-none focus:border-[#B0883E]';

  return (
    <div className="min-h-screen bg-[#FAF8F4] dark:bg-[#0C0B09] text-[#1C1917] dark:text-[#F5EFE6] transition-colors duration-200">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-30 bg-[#1C1917] dark:bg-[#141210] text-white border-b border-[#2F2A25] dark:border-[#26221D]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-serif text-xl sm:text-2xl font-semibold tracking-[0.18em]">
              SKHADI
            </span>
            <span className="text-xs text-[#D4B06A] border-l border-[#3D3731] pl-3">
              Store Admin
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToWebsite}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#B0883E] hover:bg-[#99732F] text-white text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Website</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#3D3731] hover:border-[#B0883E] text-[#EAE1D3] hover:text-white text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* Toast Confirmation */}
        {savedToast && (
          <div className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 px-4 py-2.5 bg-[#1C1917] dark:bg-[#221E19] border border-transparent dark:border-[#3A3229] text-white text-xs font-medium rounded-md shadow-lg">
            <Check className="w-4 h-4 text-[#D4B06A]" />
            <span>{savedToast}</span>
          </div>
        )}

        {firestoreWarning && (
          <div className="bg-[#FDF7EB] dark:bg-[#241E14] border border-[#E6C97D] dark:border-[#6B5427] rounded-lg px-4 py-3 text-xs text-[#785319] dark:text-[#F0D894] flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#8F6B29] dark:text-[#D4B06A]" />
            <div>
              <p className="font-semibold">Firebase Cloud Sync Notice</p>
              <p className="mt-0.5">{firestoreWarning}</p>
            </div>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-white dark:bg-[#171512] border border-[#EAE1D3] dark:border-[#2B2620] rounded-lg p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase tracking-wider text-[#78716C] dark:text-[#A39A8E] font-semibold">
                Total Products
              </span>
              <Package className="w-4 h-4 text-[#8F6B29] dark:text-[#D4B06A]" />
            </div>
            <p className="font-serif text-4xl font-semibold text-[#1C1917] dark:text-[#FAF8F4] tabular-nums">
              {products.length}
            </p>
            <p className="text-xs text-[#78716C] dark:text-[#A39A8E] mt-1">
              Active items in storefront catalog
            </p>
          </div>

          <div className="bg-white dark:bg-[#171512] border border-[#EAE1D3] dark:border-[#2B2620] rounded-lg p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase tracking-wider text-[#78716C] dark:text-[#A39A8E] font-semibold">
                Total Orders
              </span>
              <ShoppingCart className="w-4 h-4 text-[#8F6B29] dark:text-[#D4B06A]" />
            </div>
            <p className="font-serif text-4xl font-semibold text-[#1C1917] dark:text-[#FAF8F4] tabular-nums">
              {orders.length}
            </p>
            <p className="text-xs text-[#78716C] dark:text-[#A39A8E] mt-1">
              Submitted via WhatsApp checkout
            </p>
          </div>

          <div className="bg-white dark:bg-[#171512] border border-[#EAE1D3] dark:border-[#2B2620] rounded-lg p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase tracking-wider text-[#78716C] dark:text-[#A39A8E] font-semibold">
                Low Stock Alert
              </span>
              <AlertTriangle
                className={`w-4 h-4 ${
                  lowStockProducts.length > 0
                    ? 'text-[#B45309] dark:text-[#FBBF24]'
                    : 'text-[#4E6B52] dark:text-[#7FB084]'
                }`}
              />
            </div>
            <p className="font-serif text-4xl font-semibold text-[#1C1917] dark:text-[#FAF8F4] tabular-nums">
              {lowStockProducts.length}
            </p>
            <p className="text-xs text-[#78716C] dark:text-[#A39A8E] mt-1 truncate">
              {lowStockProducts.length > 0
                ? lowStockProducts.map((p) => `${p.name} (${p.stock})`).join(', ')
                : 'All products well stocked'}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EAE1D3] dark:border-[#26221D] pb-4">
          <div className="inline-flex items-center gap-1.5 bg-white dark:bg-[#171512] p-1 rounded-md border border-[#EAE1D3] dark:border-[#2B2620]">
            {(
              [
                { id: 'products', label: 'Product Management' },
                { id: 'orders', label: 'Order Management' },
                { id: 'settings', label: 'Settings' },
              ] as { id: AdminTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-xs sm:text-sm font-medium rounded transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#1C1917] dark:bg-[#B0883E] text-white'
                    : 'text-[#57534E] dark:text-[#B5ADA1] hover:text-[#1C1917] dark:hover:text-[#FAF8F4]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'products' && (
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1C1917] dark:bg-[#B0883E] hover:bg-[#8F6B29] dark:hover:bg-[#99732F] text-white text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{showAddForm ? 'Cancel' : 'Add New Product'}</span>
            </button>
          )}
        </div>

        {/* TAB 1: PRODUCTS */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            {showAddForm && (
              <form
                onSubmit={handleAddProduct}
                className="bg-white dark:bg-[#171512] border border-[#EAE1D3] dark:border-[#2B2620] rounded-lg p-6 space-y-5"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#FAF8F4]">
                    Add New Product
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="lg:col-span-2">
                    <label className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="e.g. Neem & Honey Face Pack"
                      className="w-full px-3 py-2 text-sm bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-md text-[#1C1917] dark:text-[#FAF8F4]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1">
                      Category
                    </label>
                    <select
                      value={newCategory}
                      onChange={(e) =>
                        setNewCategory(e.target.value as ProductCategory)
                      }
                      className="w-full px-3 py-2 text-sm bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-md text-[#1C1917] dark:text-[#FAF8F4]"
                    >
                      <option value="Face">Face</option>
                      <option value="Hair">Hair</option>
                      <option value="Body">Body</option>
                      <option value="Lips">Lips</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1">
                        Price (LKR)
                      </label>
                      <input
                        type="number"
                        min="0"
                        required
                        value={newPrice}
                        onChange={(e) => setNewPrice(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-md text-[#1C1917] dark:text-[#FAF8F4] tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1">
                        Stock
                      </label>
                      <input
                        type="number"
                        min="0"
                        required
                        value={newStock}
                        onChange={(e) => setNewStock(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-md text-[#1C1917] dark:text-[#FAF8F4] tabular-nums"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1">
                      Short Description / Benefits
                    </label>
                    <textarea
                      rows={2}
                      value={newBenefits}
                      onChange={(e) => setNewBenefits(e.target.value)}
                      placeholder="Key skin/hair benefits..."
                      className="w-full px-3 py-2 text-sm bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-md text-[#1C1917] dark:text-[#FAF8F4]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1">
                      How to Use
                    </label>
                    <textarea
                      rows={2}
                      value={newHowToUse}
                      onChange={(e) => setNewHowToUse(e.target.value)}
                      placeholder="Application instructions..."
                      className="w-full px-3 py-2 text-sm bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-md text-[#1C1917] dark:text-[#FAF8F4]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1">
                      Ingredients
                    </label>
                    <textarea
                      rows={2}
                      value={newIngredients}
                      onChange={(e) => setNewIngredients(e.target.value)}
                      placeholder="Botanical ingredients..."
                      className="w-full px-3 py-2 text-sm bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-md text-[#1C1917] dark:text-[#FAF8F4]"
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[#F2ECE1] dark:border-[#2B2620]">
                  <div className="flex flex-wrap items-center gap-4">
                    <label className="inline-flex items-center gap-2 px-4 py-2 border border-[#D8CEBE] dark:border-[#342E27] bg-[#FAF8F4] dark:bg-[#1D1A16] hover:border-[#B0883E] rounded-md text-xs font-medium text-[#1C1917] dark:text-[#FAF8F4] cursor-pointer">
                      <ImagePlus className="w-4 h-4 text-[#8F6B29] dark:text-[#D4B06A]" />
                      <span>{newPhoto ? 'Change Product Photo' : 'Upload Product Photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleNewProductPhoto}
                        className="hidden"
                      />
                    </label>

                    <label className="inline-flex items-center gap-2 text-xs text-[#57534E] dark:text-[#B5ADA1] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={autoCropPoster}
                        onChange={(e) => setAutoCropPoster(e.target.checked)}
                        className="accent-[#8F6B29]"
                      />
                      <span>Auto-crop product photo onto white</span>
                    </label>

                    {newPhoto && (
                      <img
                        src={newPhoto}
                        alt="New product preview"
                        title="Product cutout preview"
                        className="w-12 h-12 object-contain border border-[#EAE1D3] dark:border-[#2B2620] rounded bg-white"
                      />
                    )}
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#1C1917] dark:bg-[#B0883E] hover:bg-[#8F6B29] dark:hover:bg-[#99732F] text-white text-sm font-medium rounded-md transition-colors cursor-pointer shrink-0"
                  >
                    Save Product
                  </button>
                </div>
              </form>
            )}

            {/* Product List Table */}
            <div className="bg-white dark:bg-[#171512] border border-[#EAE1D3] dark:border-[#2B2620] rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#EAE1D3] dark:border-[#2B2620] bg-[#FAF8F4] dark:bg-[#12100E] text-xs uppercase tracking-wider text-[#78716C] dark:text-[#A39A8E]">
                      <th className="py-3.5 px-4 font-semibold">Product</th>
                      <th className="py-3.5 px-4 font-semibold">Category</th>
                      <th className="py-3.5 px-4 font-semibold">Price</th>
                      <th className="py-3.5 px-4 font-semibold">Stock</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2ECE1] dark:divide-[#2B2620] text-sm">
                    {products.map((product) => (
                      <tr key={product.id} className="hover:bg-[#FAF8F4]/60 dark:hover:bg-[#1E1B17]">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded border border-[#EAE1D3] dark:border-[#2B2620] bg-white shrink-0 overflow-hidden">
                              <ProductVisual product={product} className="w-full h-full" />
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-[#1C1917] dark:text-[#FAF8F4] truncate">
                                {product.name}
                              </p>
                              <p className="text-xs text-[#78716C] dark:text-[#A39A8E] truncate max-w-xs">
                                {product.benefits}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-[#57534E] dark:text-[#B5ADA1]">
                          {product.category}
                        </td>
                        <td className="py-3.5 px-4 font-medium tabular-nums text-[#1C1917] dark:text-[#FAF8F4]">
                          {formatLKR(product.price)}
                        </td>
                        <td className="py-3.5 px-4 tabular-nums">
                          <span
                            className={
                              product.stock <= 5
                                ? 'text-[#B45309] dark:text-[#FBBF24] font-semibold'
                                : 'text-[#4E6B52] dark:text-[#7FB084] font-medium'
                            }
                          >
                            {product.stock}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingProduct({ ...product })}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-[#D8CEBE] dark:border-[#342E27] rounded hover:border-[#B0883E] text-[#1C1917] dark:text-[#FAF8F4] cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(product.id)}
                              className="p-1.5 text-[#78716C] dark:text-[#A39A8E] hover:text-[#9F2B2B] dark:hover:text-[#F87171] cursor-pointer"
                              aria-label={`Delete ${product.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ORDERS */}
        {activeTab === 'orders' && (
          <div className="bg-white dark:bg-[#171512] border border-[#EAE1D3] dark:border-[#2B2620] rounded-lg overflow-hidden">
            {orders.length === 0 ? (
              <div className="p-12 text-center">
                <ShoppingCart className="w-8 h-8 text-[#8F6B29] dark:text-[#D4B06A] mx-auto mb-3 opacity-80" />
                <h2 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#FAF8F4] mb-1">
                  No orders recorded yet
                </h2>
                <p className="text-sm text-[#78716C] dark:text-[#A39A8E] max-w-md mx-auto">
                  When customers click Checkout on WhatsApp inside the Cart Drawer, their order details appear here for status tracking.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#EAE1D3] dark:border-[#2B2620] bg-[#FAF8F4] dark:bg-[#12100E] text-xs uppercase tracking-wider text-[#78716C] dark:text-[#A39A8E]">
                      <th className="py-3.5 px-4 font-semibold">Order</th>
                      <th className="py-3.5 px-4 font-semibold">Customer</th>
                      <th className="py-3.5 px-4 font-semibold">Products &amp; Qty</th>
                      <th className="py-3.5 px-4 font-semibold">Address</th>
                      <th className="py-3.5 px-4 font-semibold">Total</th>
                      <th className="py-3.5 px-4 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2ECE1] dark:divide-[#2B2620] text-sm">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-[#FAF8F4]/60 dark:hover:bg-[#1E1B17]">
                        <td className="py-3.5 px-4">
                          <p className="font-medium text-[#1C1917] dark:text-[#FAF8F4] tabular-nums">
                            {order.id}
                          </p>
                          <p className="text-xs text-[#78716C] dark:text-[#A39A8E]">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-medium text-[#1C1917] dark:text-[#FAF8F4]">
                            {order.customerName}
                          </p>
                          {order.phone && (
                            <p className="text-xs text-[#78716C] dark:text-[#A39A8E] tabular-nums">
                              {order.phone}
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#44403C] dark:text-[#C7BEB0] space-y-1">
                          {order.items.map((item, idx) => (
                            <div key={idx}>
                              {item.name} × <span className="tabular-nums font-semibold">{item.quantity}</span>
                            </div>
                          ))}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#57534E] dark:text-[#B5ADA1] max-w-[200px]">
                          {order.address}
                        </td>
                        <td className="py-3.5 px-4 font-semibold tabular-nums text-[#1C1917] dark:text-[#FAF8F4]">
                          {formatLKR(order.total)}
                        </td>
                        <td className="py-3.5 px-4">
                          <select
                            value={order.status}
                            onChange={(e) =>
                              handleOrderStatusChange(
                                order.id,
                                e.target.value as OrderStatus
                              )
                            }
                            aria-label={`Order status for ${order.id}`}
                            className={`px-2.5 py-1.5 text-xs font-medium rounded border cursor-pointer ${
                              order.status === 'Delivered'
                                ? 'bg-[#EFF5EF] dark:bg-[#142619] border-[#B6D2B8] dark:border-[#2B5936] text-[#166534] dark:text-[#7CE095]'
                                : order.status === 'Confirmed'
                                ? 'bg-[#FDF7EB] dark:bg-[#292012] border-[#E6C97D] dark:border-[#6B5427] text-[#8F6B29] dark:text-[#F0D894]'
                                : 'bg-[#FAF8F4] dark:bg-[#1D1A16] border-[#D8CEBE] dark:border-[#342E27] text-[#1C1917] dark:text-[#FAF8F4]'
                            }`}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Delivered">Delivered</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: SETTINGS */}
        {activeTab === 'settings' && (
          <div className="space-y-8">
            <form
              onSubmit={handleSaveSettings}
              className="space-y-6"
            >
              {/* Theme Mode Switch Card */}
              <div className="bg-white dark:bg-[#171512] border border-[#EAE1D3] dark:border-[#2B2620] rounded-lg p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-[#8F6B29] dark:text-[#D4B06A] font-semibold mb-1">
                      Website Appearance
                    </p>
                    <h2 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#FAF8F4]">
                      Theme Switch (White / Black)
                    </h2>
                    <p className="text-xs text-[#57534E] dark:text-[#B5ADA1] mt-1">
                      Instantly switch the entire storefront between crisp White (Light) and luxury Black (Dark).
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 bg-[#FAF8F4] dark:bg-[#12100E] border border-[#EAE1D3] dark:border-[#2B2620] px-4 py-2.5 rounded-lg">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        themeDraft === 'light'
                          ? 'text-[#1C1917] dark:text-white font-semibold'
                          : 'text-[#78716C] dark:text-[#8C847B]'
                      }`}
                    >
                      <Sun className="w-4 h-4 text-[#B0883E]" />
                      <span>White</span>
                    </span>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={themeDraft === 'dark'}
                      aria-label="Toggle website theme between White and Black"
                      onClick={handleThemeToggle}
                      className={`relative inline-flex h-7 w-13 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                        themeDraft === 'dark' ? 'bg-[#B0883E]' : 'bg-[#D8CEBE]'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition duration-200 ${
                          themeDraft === 'dark' ? 'translate-x-6' : 'translate-x-0'
                        }`}
                      />
                    </button>

                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        themeDraft === 'dark'
                          ? 'text-[#FAF8F4] font-semibold'
                          : 'text-[#78716C]'
                      }`}
                    >
                      <Moon className="w-4 h-4 text-[#D4B06A]" />
                      <span>Black</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Hero & Announcement */}
              <div className="bg-white dark:bg-[#171512] border border-[#EAE1D3] dark:border-[#2B2620] rounded-lg p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Settings className="w-5 h-5 text-[#8F6B29] dark:text-[#D4B06A]" />
                    <h2 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#FAF8F4]">
                      Banner &amp; Announcement
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAnnouncementDraft(DEFAULT_SETTINGS.announcementText);
                      setHeroUrlDraft(DEFAULT_SETTINGS.heroImage);
                      setThemeDraft(DEFAULT_SETTINGS.theme);
                      setAddressDraft(DEFAULT_SETTINGS.address);
                      setPhoneDisplayDraft(DEFAULT_SETTINGS.phoneDisplay);
                      setWhatsappNumberDraft(DEFAULT_SETTINGS.whatsappNumber);
                      setInstagramHandleDraft(DEFAULT_SETTINGS.instagramHandle);
                      setInstagramUrlDraft(DEFAULT_SETTINGS.instagramUrl);
                      setMapUrlDraft(DEFAULT_SETTINGS.mapUrl);
                      setHoursDraft(DEFAULT_SETTINGS.hours.map((h) => ({ ...h })));
                      onUpdateSettings(DEFAULT_SETTINGS);
                      onUpdateProducts(INITIAL_PRODUCTS);
                      onResetDefaults?.();
                      notify('Restored default store settings.');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs text-[#78716C] dark:text-[#A39A8E] hover:text-[#1C1917] dark:hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Defaults</span>
                  </button>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1.5">
                    Top Announcement Bar Text
                  </label>
                  <input
                    type="text"
                    value={announcementDraft}
                    onChange={(e) => setAnnouncementDraft(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                  <div className="space-y-3">
                    <label className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium">
                      Hero Banner Image (URL or Upload)
                    </label>
                    <input
                      type="text"
                      value={heroUrlDraft}
                      onChange={(e) => setHeroUrlDraft(e.target.value)}
                      className={inputClass}
                    />
                    <label className="inline-flex items-center gap-2 px-4 py-2 border border-[#D8CEBE] dark:border-[#342E27] bg-[#FAF8F4] dark:bg-[#1D1A16] hover:border-[#B0883E] rounded-md text-xs font-medium text-[#1C1917] dark:text-[#FAF8F4] cursor-pointer">
                      <ImagePlus className="w-4 h-4 text-[#8F6B29] dark:text-[#D4B06A]" />
                      <span>Upload Hero Banner Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleHeroFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="border border-[#EAE1D3] dark:border-[#2B2620] rounded-lg overflow-hidden bg-[#FAF8F4] dark:bg-[#12100E] aspect-video">
                    <img
                      src={heroUrlDraft}
                      alt="Hero banner preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* Contact Details, Social & Map Link */}
              <div className="bg-white dark:bg-[#171512] border border-[#EAE1D3] dark:border-[#2B2620] rounded-lg p-6 space-y-5">
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-[#8F6B29] dark:text-[#D4B06A]" />
                  <h2 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#FAF8F4]">
                    Contact, Instagram &amp; Google Map Link
                  </h2>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1.5">
                    Store Address
                  </label>
                  <input
                    type="text"
                    value={addressDraft}
                    onChange={(e) => setAddressDraft(e.target.value)}
                    placeholder="No: 08, Rajamahavihara Road, Pitakotte, Sri Lanka"
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#8F6B29] dark:text-[#D4B06A]" />
                      <span>Phone Number (Shown on Site)</span>
                    </label>
                    <input
                      type="text"
                      value={phoneDisplayDraft}
                      onChange={(e) => setPhoneDisplayDraft(e.target.value)}
                      placeholder="+94 71 199 9504"
                      className={`${inputClass} tabular-nums`}
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1.5">
                      WhatsApp Number (Country Code, Digits Only)
                    </label>
                    <input
                      type="text"
                      value={whatsappNumberDraft}
                      onChange={(e) => setWhatsappNumberDraft(e.target.value)}
                      placeholder="94711999504"
                      className={`${inputClass} tabular-nums`}
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1.5">
                      <Instagram className="w-3.5 h-3.5 text-[#8F6B29] dark:text-[#D4B06A]" />
                      <span>Instagram Handle</span>
                    </label>
                    <input
                      type="text"
                      value={instagramHandleDraft}
                      onChange={(e) => setInstagramHandleDraft(e.target.value)}
                      placeholder="@skhadiayurvedic"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1.5">
                      Instagram Link (URL)
                    </label>
                    <input
                      type="url"
                      value={instagramUrlDraft}
                      onChange={(e) => setInstagramUrlDraft(e.target.value)}
                      placeholder="https://instagram.com/skhadiayurvedic"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1.5">
                    Google Map Link or Embed URL
                  </label>
                  <input
                    type="text"
                    value={mapUrlDraft}
                    onChange={(e) => setMapUrlDraft(e.target.value)}
                    placeholder="Paste Google Maps share link, location URL, or iframe embed code"
                    className={inputClass}
                  />
                  <p className="text-[11px] text-[#78716C] dark:text-[#A39A8E] mt-1.5">
                    Accepts any Google Maps link (Share link, Google Maps URL, or embed URL).
                  </p>
                </div>
              </div>

              {/* Opening & Closing Hours */}
              <div className="bg-white dark:bg-[#171512] border border-[#EAE1D3] dark:border-[#2B2620] rounded-lg p-6 space-y-5">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-[#8F6B29] dark:text-[#D4B06A]" />
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#FAF8F4]">
                      Opening &amp; Closing Hours
                    </h2>
                    <p className="text-xs text-[#57534E] dark:text-[#B5ADA1]">
                      Switch any day to Open or Closed and customize your boutique hours.
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-[#F2ECE1] dark:divide-[#2B2620] border border-[#EAE1D3] dark:border-[#2B2620] rounded-lg overflow-hidden">
                  {hoursDraft.map((row) => (
                    <div
                      key={row.day}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 bg-[#FAF8F4]/50 dark:bg-[#12100E]"
                    >
                      <span className="text-sm font-medium text-[#1C1917] dark:text-[#FAF8F4] w-32 shrink-0">
                        {row.day}
                      </span>

                      <div className="flex flex-1 items-center gap-3">
                        <input
                          type="text"
                          disabled={row.closed}
                          value={row.closed ? 'Closed' : row.time}
                          onChange={(e) => handleHourTimeChange(row.day, e.target.value)}
                          placeholder="09:00 – 18:00"
                          aria-label={`${row.day} opening hours`}
                          className={`flex-1 sm:max-w-xs px-3 py-1.5 text-sm rounded-md border tabular-nums ${
                            row.closed
                              ? 'bg-[#F2ECE1]/60 dark:bg-[#181512] border-[#E6DCCB] dark:border-[#2A251F] text-[#9F2B2B] dark:text-[#F87171] font-medium cursor-not-allowed'
                              : 'bg-white dark:bg-[#1D1A16] border-[#D8CEBE] dark:border-[#342E27] text-[#1C1917] dark:text-[#FAF8F4] focus:outline-none focus:border-[#B0883E]'
                          }`}
                        />
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span
                          className={`text-xs font-medium w-12 text-right ${
                            row.closed
                              ? 'text-[#9F2B2B] dark:text-[#F87171]'
                              : 'text-[#4E6B52] dark:text-[#7FB084]'
                          }`}
                        >
                          {row.closed ? 'Closed' : 'Open'}
                        </span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={!row.closed}
                          aria-label={`Toggle ${row.day} open or closed`}
                          onClick={() => handleHourToggleClosed(row.day)}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                            row.closed ? 'bg-[#D8CEBE] dark:bg-[#3A3229]' : 'bg-[#4E6B52]'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ${
                              row.closed ? 'translate-x-0' : 'translate-x-5'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-7 py-3 bg-[#1C1917] dark:bg-[#B0883E] hover:bg-[#8F6B29] dark:hover:bg-[#99732F] text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
                >
                  Save All Settings
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      {/* Edit Product Modal */}
      {editingProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setEditingProduct(null)}
        >
          <form
            onSubmit={handleSaveEditProduct}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#171512] border border-[#EAE1D3] dark:border-[#2B2620] rounded-xl max-w-lg w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#EAE1D3] dark:border-[#2B2620] pb-3">
              <h3 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#FAF8F4]">
                Edit Product
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="p-1 text-[#78716C] dark:text-[#A39A8E] hover:text-[#1C1917] dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1">
                Product Name
              </label>
              <input
                type="text"
                required
                value={editingProduct.name}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, name: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-md text-[#1C1917] dark:text-[#FAF8F4]"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1">
                  Price (LKR)
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={editingProduct.price}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      price: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-md text-[#1C1917] dark:text-[#FAF8F4] tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1">
                  Stock
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={editingProduct.stock}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      stock: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-md text-[#1C1917] dark:text-[#FAF8F4] tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1">
                  Category
                </label>
                <select
                  value={editingProduct.category}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      category: e.target.value as ProductCategory,
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-md text-[#1C1917] dark:text-[#FAF8F4]"
                >
                  <option value="Face">Face</option>
                  <option value="Hair">Hair</option>
                  <option value="Body">Body</option>
                  <option value="Lips">Lips</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1">
                Short Benefits
              </label>
              <textarea
                rows={2}
                value={editingProduct.benefits}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, benefits: e.target.value })
                }
                className="w-full px-3 py-2 text-sm bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-md text-[#1C1917] dark:text-[#FAF8F4]"
              />
            </div>

            <div className="flex items-center justify-between gap-4 pt-3 border-t border-[#F2ECE1] dark:border-[#2B2620]">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 border border-[#D8CEBE] dark:border-[#342E27] bg-[#FAF8F4] dark:bg-[#1D1A16] hover:border-[#B0883E] rounded-md text-xs font-medium text-[#1C1917] dark:text-[#FAF8F4] cursor-pointer">
                <ImagePlus className="w-4 h-4 text-[#8F6B29] dark:text-[#D4B06A]" />
                <span>Replace Photo (Auto-Cutout)</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleEditPhotoUpload(e, true)}
                  className="hidden"
                />
              </label>

              <button
                type="submit"
                className="px-5 py-2 bg-[#1C1917] dark:bg-[#B0883E] hover:bg-[#8F6B29] dark:hover:bg-[#99732F] text-white text-sm font-medium rounded-md transition-colors cursor-pointer shrink-0"
              >
                Update Product
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
