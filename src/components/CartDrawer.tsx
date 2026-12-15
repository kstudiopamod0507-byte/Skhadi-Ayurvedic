import { FormEvent, useState } from 'react';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { CartItem, OrderItemSnapshot, Product } from '../types';
import { buildWhatsAppOrderUrl, formatLKR } from '../utils/storage';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: Product[];
  whatsappNumber: string;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onCheckoutOrder: (
    items: OrderItemSnapshot[],
    total: number,
    customerName: string,
    phone: string,
    address: string
  ) => void;
}

export function CartDrawer({
  open,
  onClose,
  cart,
  products,
  whatsappNumber,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onCheckoutOrder,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  if (!open) return null;

  const detailedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      return {
        product,
        quantity: item.quantity,
        subtotal: product.price * item.quantity,
      };
    })
    .filter((x): x is { product: Product; quantity: number; subtotal: number } => Boolean(x));

  const total = detailedItems.reduce((sum, item) => sum + item.subtotal, 0);

  const handleCheckout = (e: FormEvent) => {
    e.preventDefault();
    if (detailedItems.length === 0) return;

    const orderItems: OrderItemSnapshot[] = detailedItems.map((entry) => ({
      productId: entry.product.id,
      name: entry.product.name,
      quantity: entry.quantity,
      price: entry.product.price,
    }));

    const url = buildWhatsAppOrderUrl(
      orderItems,
      total,
      customerName,
      address,
      phone,
      whatsappNumber
    );
    onCheckoutOrder(
      orderItems,
      total,
      customerName.trim(),
      phone.trim(),
      address.trim()
    );
    window.open(url, '_blank', 'noopener,noreferrer');
    setCustomerName('');
    setPhone('');
    setAddress('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex justify-end"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#141210] h-full flex flex-col shadow-2xl border-l border-[#EAE1D3] dark:border-[#2B2620]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#EAE1D3] dark:border-[#2B2620] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#8F6B29] dark:text-[#D4B06A]" />
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#FAF8F4]">
              Your Cart
            </h2>
          </div>
          <div className="flex items-center gap-3">
            {detailedItems.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="text-xs text-[#78716C] dark:text-[#A39A8E] hover:text-[#9F2B2B] dark:hover:text-[#F87171] underline cursor-pointer"
              >
                Clear Cart
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-[#57534E] dark:text-[#A39A8E] hover:text-[#1C1917] dark:hover:text-white rounded-md hover:bg-[#FAF8F4] dark:hover:bg-[#1E1A16] cursor-pointer"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {detailedItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <div className="w-14 h-14 rounded-full bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#EAE1D3] dark:border-[#2B2620] flex items-center justify-center text-[#8F6B29] dark:text-[#D4B06A] mb-4">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#FAF8F4] mb-1">
                Your bag is empty
              </p>
              <p className="text-sm text-[#78716C] dark:text-[#A39A8E] max-w-xs">
                Add your favorite Skhadi Ayurvedic skincare, haircare, or lip care rituals to order via WhatsApp.
              </p>
            </div>
          ) : (
            detailedItems.map(({ product, quantity, subtotal }) => (
              <div
                key={product.id}
                className="flex gap-4 pb-4 border-b border-[#F2ECE1] dark:border-[#2B2620]"
              >
                <div className="w-20 h-20 rounded-md border border-[#EAE1D3] dark:border-[#2B2620] bg-white shrink-0 overflow-hidden">
                  <ProductVisual product={product} className="w-full h-full" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-lg font-semibold text-[#1C1917] dark:text-[#FAF8F4] truncate">
                      {product.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.id)}
                      className="text-[#78716C] dark:text-[#A39A8E] hover:text-[#9F2B2B] dark:hover:text-[#F87171] p-1 cursor-pointer"
                      aria-label={`Remove ${product.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-[#78716C] dark:text-[#A39A8E] tabular-nums mb-2.5">
                    {formatLKR(product.price)} each
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#D8CEBE] dark:border-[#342E27] rounded bg-[#FAF8F4] dark:bg-[#1D1A16]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, -1)}
                        className="px-2 py-1 text-[#1C1917] dark:text-[#FAF8F4] hover:bg-white dark:hover:bg-[#2A251F] cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold tabular-nums text-[#1C1917] dark:text-[#FAF8F4]">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, 1)}
                        className="px-2 py-1 text-[#1C1917] dark:text-[#FAF8F4] hover:bg-white dark:hover:bg-[#2A251F] cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="text-sm font-semibold text-[#1C1917] dark:text-[#FAF8F4] tabular-nums">
                      {formatLKR(subtotal)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Checkout Form */}
        {detailedItems.length > 0 && (
          <form
            onSubmit={handleCheckout}
            className="border-t border-[#EAE1D3] dark:border-[#2B2620] bg-[#FAF8F4] dark:bg-[#11100E] px-6 py-5 space-y-3"
          >
            <div className="grid grid-cols-1 gap-2.5">
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your Name *"
                className="w-full px-3 py-2 text-xs bg-white dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-md text-[#1C1917] dark:text-[#FAF8F4] placeholder:text-[#8C847B] focus:outline-none focus:border-[#B0883E]"
              />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone Number *"
                className="w-full px-3 py-2 text-xs bg-white dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-md text-[#1C1917] dark:text-[#FAF8F4] placeholder:text-[#8C847B] focus:outline-none focus:border-[#B0883E]"
              />
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Delivery Address (Island-wide) *"
                className="w-full px-3 py-2 text-xs bg-white dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-md text-[#1C1917] dark:text-[#FAF8F4] placeholder:text-[#8C847B] focus:outline-none focus:border-[#B0883E]"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-sm text-[#57534E] dark:text-[#B5ADA1]">Total</span>
              <span className="text-xl font-semibold text-[#1C1917] dark:text-[#FAF8F4] tabular-nums">
                {formatLKR(total)}
              </span>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#15803D] hover:bg-[#166534] text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Checkout on WhatsApp</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
