import { useEffect, useState } from 'react';
import { Check, MessageCircle } from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLoginModal } from './components/AdminLoginModal';
import { CartDrawer } from './components/CartDrawer';
import { ContactPage } from './components/ContactPage';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ShopPage } from './components/ShopPage';
import { WhatsAppOrderModal } from './components/WhatsAppOrderModal';
import {
  createOrderInFirestore,
  deleteProductFromFirestore,
  FirestoreErrorInfo,
  resetAllStoreDataInFirestore,
  saveSettingsInFirestore,
  subscribeOrders,
  subscribeProducts,
  subscribeSettings,
  testConnection,
  updateOrderStatusInFirestore,
  upsertProductInFirestore,
} from './firebase';
import {
  CartItem,
  Order,
  OrderItemSnapshot,
  OrderStatus,
  PageRoute,
  Product,
  ProductCategory,
  SiteSettings,
} from './types';
import {
  loadCart,
  loadOrders,
  loadProducts,
  loadSettings,
  saveCart,
  saveOrders,
  saveProducts,
  saveSettings,
} from './utils/storage';

const ADMIN_SESSION_KEY = 'skhadi_admin_auth';

function isAdminUrl(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const hash = window.location.hash.replace(/\/+$/, '').toLowerCase();
  return path.endsWith('/admin') || hash === '#/admin';
}

function stripAdminFromUrl(): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  let changed = false;
  if (url.pathname.replace(/\/+$/, '').toLowerCase().endsWith('/admin')) {
    url.pathname = url.pathname.replace(/\/admin\/?$/i, '/') || '/';
    changed = true;
  }
  if (url.hash.replace(/\/+$/, '').toLowerCase() === '#/admin') {
    url.hash = '';
    changed = true;
  }
  if (changed) {
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
  }
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => loadProducts());
  const [orders, setOrders] = useState<Order[]>(() => loadOrders());
  const [settings, setSettings] = useState<SiteSettings>(() => loadSettings());
  const [cart, setCart] = useState<CartItem[]>(() => loadCart());

  const [isAdminRoute, setIsAdminRoute] = useState(() => isAdminUrl());
  const [adminAuthenticated, setAdminAuthenticated] = useState(
    () => typeof window !== 'undefined' && sessionStorage.getItem(ADMIN_SESSION_KEY) === '1'
  );
  const [currentPage, setCurrentPage] = useState<PageRoute>('home');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProductModal, setActiveProductModal] = useState<Product | null>(null);
  const [whatsappOrderTarget, setWhatsappOrderTarget] = useState<{
    product: Product;
    quantity: number;
  } | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartToast, setCartToast] = useState<string | null>(null);
  const [firestoreWarning, setFirestoreWarning] = useState<string | null>(null);

  const reportFirestoreError = (info: FirestoreErrorInfo) => {
    const lower = info.error.toLowerCase();
    if (lower.includes('permission') || lower.includes('insufficient')) {
      setFirestoreWarning(
        'Firestore security rules blocked cloud access. Publish the rules from firestore.rules in your Firebase Console (beauty-store-76a29) to enable live multi-device sync.'
      );
    } else {
      setFirestoreWarning(
        `Cloud sync unavailable (${info.error}). Changes remain saved in this browser.`
      );
    }
  };

  useEffect(() => {
    let active = true;
    testConnection().then((ok) => {
      if (!active) return;
      if (!ok) {
        setFirestoreWarning(
          'Firebase appears offline; changes are saved locally in this browser.'
        );
      }
    });

    const unsubProducts = subscribeProducts(
      (cloudProducts) => {
        if (!active) return;
        setProducts(cloudProducts);
        setFirestoreWarning(null);
      },
      (err) => {
        if (active) reportFirestoreError(err);
      }
    );

    const unsubOrders = subscribeOrders(
      (cloudOrders) => {
        if (!active) return;
        setOrders(cloudOrders);
      },
      (err) => {
        if (active) reportFirestoreError(err);
      }
    );

    const unsubSettings = subscribeSettings(
      (cloudSettings) => {
        if (!active) return;
        setSettings(cloudSettings);
      },
      (err) => {
        if (active) reportFirestoreError(err);
      }
    );

    return () => {
      active = false;
      unsubProducts();
      unsubOrders();
      unsubSettings();
    };
  }, []);

  useEffect(() => {
    saveProducts(products);
  }, [products]);

  useEffect(() => {
    saveOrders(orders);
  }, [orders]);

  useEffect(() => {
    saveSettings(settings);
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', settings.theme === 'dark');
    }
  }, [settings]);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  useEffect(() => {
    const syncAdminRoute = () => {
      setIsAdminRoute(isAdminUrl());
    };
    window.addEventListener('popstate', syncAdminRoute);
    window.addEventListener('hashchange', syncAdminRoute);
    return () => {
      window.removeEventListener('popstate', syncAdminRoute);
      window.removeEventListener('hashchange', syncAdminRoute);
    };
  }, []);

  const navigateTo = (page: PageRoute) => {
    if (page !== 'admin') {
      stripAdminFromUrl();
      setIsAdminRoute(false);
    }
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLeaveAdmin = () => {
    stripAdminFromUrl();
    setIsAdminRoute(false);
    setCurrentPage('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminLoginSuccess = () => {
    sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
    setAdminAuthenticated(true);
    setIsAdminRoute(true);
    setCurrentPage('admin');
  };

  const handleAdminLogout = () => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    setAdminAuthenticated(false);
    setIsAdminRoute(true);
    setCurrentPage('home');
  };

  const handleSelectCategory = (category: ProductCategory) => {
    setSelectedCategory(category);
    setSearchQuery('');
    navigateTo('shop');
  };

  const handleHeaderSearch = (query: string) => {
    setSearchQuery(query);
    setSelectedCategory('All');
    navigateTo('shop');
  };

  const handleAddToCart = (product: Product, quantity: number) => {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((c) => c.productId === product.id);
      if (existing) {
        return prev.map((c) =>
          c.productId === product.id
            ? { ...c, quantity: Math.min(product.stock, c.quantity + quantity) }
            : c
        );
      }
      return [...prev, { productId: product.id, quantity: Math.min(product.stock, quantity) }];
    });
    setCartToast(`Added ${product.name} to cart`);
    window.setTimeout(() => setCartToast(null), 2000);
  };

  const handleUpdateCartQty = (productId: string, delta: number) => {
    const prod = products.find((p) => p.id === productId);
    const maxStock = prod ? Math.max(1, prod.stock) : 99;
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.min(maxStock, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleCheckoutOrder = (
    items: OrderItemSnapshot[],
    total: number,
    customerName: string,
    phone: string,
    address: string,
    clearCartAfter = true
  ) => {
    const newOrder: Order = {
      id: `SKH-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      customerName,
      phone,
      address,
      items,
      total,
      status: 'Pending',
    };
    setOrders((prev) => [newOrder, ...prev]);
    void createOrderInFirestore(newOrder).then((err) => {
      if (err) reportFirestoreError(err);
    });
    if (clearCartAfter) {
      setCart([]);
      setCartOpen(false);
    }
  };

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (isAdminRoute || currentPage === 'admin') {
    if (!adminAuthenticated) {
      return (
        <AdminLoginModal
          open
          onClose={handleLeaveAdmin}
          onSuccess={handleAdminLoginSuccess}
        />
      );
    }

    return (
      <AdminDashboard
        products={products}
        orders={orders}
        settings={settings}
        onUpdateProducts={setProducts}
        onUpdateOrders={setOrders}
        onUpdateSettings={setSettings}
        onUpsertProduct={(product: Product) => {
          void upsertProductInFirestore(product).then((err) => {
            if (err) reportFirestoreError(err);
          });
        }}
        onDeleteProduct={(productId: string) => {
          void deleteProductFromFirestore(productId).then((err) => {
            if (err) reportFirestoreError(err);
          });
        }}
        onUpdateOrderStatus={(orderId: string, status: OrderStatus) => {
          void updateOrderStatusInFirestore(orderId, status).then((err) => {
            if (err) reportFirestoreError(err);
          });
        }}
        onSaveSettings={(nextSettings: SiteSettings) => {
          void saveSettingsInFirestore(nextSettings).then((err) => {
            if (err) reportFirestoreError(err);
          });
        }}
        onResetDefaults={() => {
          void resetAllStoreDataInFirestore().then((err) => {
            if (err) reportFirestoreError(err);
          });
        }}
        firestoreWarning={firestoreWarning}
        onBackToWebsite={handleLeaveAdmin}
        onLogout={handleAdminLogout}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0C0B09] text-[#1C1917] dark:text-[#F5EFE6] transition-colors duration-200">
      <Header
        announcementText={settings.announcementText}
        currentPage={currentPage}
        onNavigate={navigateTo}
        cartCount={totalCartItems}
        onOpenCart={() => setCartOpen(true)}
        searchQuery={searchQuery}
        onSearchSubmit={handleHeaderSearch}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            heroImage={settings.heroImage}
            settings={settings}
            products={products}
            onShopNow={() => {
              setSelectedCategory('All');
              navigateTo('shop');
            }}
            onSelectCategory={handleSelectCategory}
            onOpenProduct={setActiveProductModal}
            onAddToCart={handleAddToCart}
          />
        )}

        {currentPage === 'shop' && (
          <ShopPage
            products={products}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenProduct={setActiveProductModal}
            onAddToCart={handleAddToCart}
            onOrderWhatsApp={(product, quantity) =>
              setWhatsappOrderTarget({ product, quantity })
            }
          />
        )}

        {currentPage === 'contact' && <ContactPage settings={settings} />}
      </main>

      <Footer
        settings={settings}
        onNavigate={navigateTo}
        onSelectCategory={handleSelectCategory}
      />

      {/* Product Detail Popup */}
      <ProductDetailModal
        key={`product-modal-${activeProductModal?.id ?? 'closed'}`}
        product={activeProductModal}
        onClose={() => setActiveProductModal(null)}
        onAddToCart={handleAddToCart}
        onOrderWhatsApp={(product, quantity) =>
          setWhatsappOrderTarget({ product, quantity })
        }
      />

      {/* Direct WhatsApp Product Order Modal */}
      <WhatsAppOrderModal
        key={`wa-modal-${whatsappOrderTarget ? `${whatsappOrderTarget.product.id}-${whatsappOrderTarget.quantity}` : 'closed'}`}
        target={whatsappOrderTarget}
        whatsappNumber={settings.whatsappNumber}
        onClose={() => setWhatsappOrderTarget(null)}
        onConfirmOrder={(items, total, customerName, phone, address) =>
          handleCheckoutOrder(items, total, customerName, phone, address, false)
        }
      />

      {/* Cart Drawer */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        products={products}
        whatsappNumber={settings.whatsappNumber}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveFromCart}
        onClearCart={handleClearCart}
        onCheckoutOrder={(items, total, customerName, phone, address) =>
          handleCheckoutOrder(items, total, customerName, phone, address, true)
        }
      />

      {/* Cart Added Confirmation Toast */}
      {cartToast && (
        <div className="fixed bottom-20 right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 bg-[#1C1917] dark:bg-[#221E19] text-white border border-transparent dark:border-[#3A3229] text-xs font-medium rounded-md shadow-lg">
          <Check className="w-4 h-4 text-[#D4B06A]" />
          <span>{cartToast}</span>
        </div>
      )}

      {/* Floating Green WhatsApp Button */}
      <a
        href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
          'Hello Skhadi Ayurvedic! I would like to inquire about your products.'
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Skhadi Ayurvedic on WhatsApp"
        className="fixed bottom-5 right-5 z-30 w-13 h-13 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white shadow-[0_10px_25px_-5px_rgba(37,211,102,0.45)] flex items-center justify-center transition-transform duration-200 hover:scale-105"
      >
        <MessageCircle className="w-6 h-6" />
      </a>
    </div>
  );
}
