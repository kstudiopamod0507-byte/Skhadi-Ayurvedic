import { FormEvent, useState } from 'react';
import { MessageCircle, Minus, Plus, X } from 'lucide-react';
import { OrderItemSnapshot, Product } from '../types';
import { buildWhatsAppOrderUrl, formatLKR } from '../utils/storage';
import { ProductVisual } from './ProductVisual';

interface WhatsAppOrderModalProps {
  target: { product: Product; quantity: number } | null;
  whatsappNumber: string;
  onClose: () => void;
  onConfirmOrder: (
    items: OrderItemSnapshot[],
    total: number,
    customerName: string,
    phone: string,
    address: string
  ) => void;
}

export function WhatsAppOrderModal({
  target,
  whatsappNumber,
  onClose,
  onConfirmOrder,
}: WhatsAppOrderModalProps) {
  const [qty, setQty] = useState(target?.quantity ?? 1);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  if (!target) return null;

  const { product } = target;
  const maxStock = Math.max(1, product.stock);
  const total = product.price * qty;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) return;

    const items: OrderItemSnapshot[] = [
      {
        productId: product.id,
        name: product.name,
        quantity: qty,
        price: product.price,
      },
    ];

    const url = buildWhatsAppOrderUrl(
      items,
      total,
      customerName,
      address,
      phone,
      whatsappNumber
    );
    onConfirmOrder(items, total, customerName.trim(), phone.trim(), address.trim());
    window.open(url, '_blank', 'noopener,noreferrer');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Order ${product.name} on WhatsApp`}
    >
      <div
        className="bg-white dark:bg-[#171512] border border-[#EAE1D3] dark:border-[#2B2620] rounded-xl max-w-md w-full overflow-hidden shadow-2xl my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#EAE1D3] dark:border-[#2B2620] flex items-center justify-between bg-[#FAF8F4] dark:bg-[#12100E]">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#8F6B29] dark:text-[#D4B06A] font-semibold">
              Direct WhatsApp Order
            </p>
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#FAF8F4]">
              Delivery Details
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#57534E] dark:text-[#A39A8E] hover:text-[#1C1917] dark:hover:text-white rounded-md hover:bg-[#EAE1D3]/50 dark:hover:bg-[#24201B] cursor-pointer"
            aria-label="Close order modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Selected Product Summary */}
          <div className="flex items-center gap-3.5 p-3 rounded-lg bg-[#FAF8F4] dark:bg-[#12100E] border border-[#EAE1D3] dark:border-[#2B2620]">
            <div className="w-16 h-16 rounded border border-[#EAE1D3] dark:border-[#2B2620] bg-white shrink-0 overflow-hidden">
              <ProductVisual product={product} className="w-full h-full" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-serif text-lg font-semibold text-[#1C1917] dark:text-[#FAF8F4] truncate">
                {product.name}
              </p>
              <p className="text-xs text-[#78716C] dark:text-[#A39A8E] tabular-nums">
                {formatLKR(product.price)} each
              </p>
            </div>
            <div className="inline-flex items-center border border-[#D8CEBE] dark:border-[#342E27] rounded bg-white dark:bg-[#1D1A16] shrink-0">
              <button
                type="button"
                disabled={qty <= 1}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-2 py-1 text-[#1C1917] dark:text-[#FAF8F4] disabled:opacity-40 cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-7 text-center text-xs font-semibold tabular-nums text-[#1C1917] dark:text-[#FAF8F4]">
                {qty}
              </span>
              <button
                type="button"
                disabled={qty >= maxStock}
                onClick={() => setQty((q) => Math.min(maxStock, q + 1))}
                className="px-2 py-1 text-[#1C1917] dark:text-[#FAF8F4] disabled:opacity-40 cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="wa-order-name"
              className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1"
            >
              Your Name *
            </label>
            <input
              id="wa-order-name"
              type="text"
              required
              autoFocus
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Nethmi Perera"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-md text-[#1C1917] dark:text-[#FAF8F4] placeholder:text-[#8C847B] focus:outline-none focus:border-[#B0883E]"
            />
          </div>

          <div>
            <label
              htmlFor="wa-order-phone"
              className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1"
            >
              Phone Number *
            </label>
            <input
              id="wa-order-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 077 123 4567"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-md text-[#1C1917] dark:text-[#FAF8F4] placeholder:text-[#8C847B] focus:outline-none focus:border-[#B0883E]"
            />
          </div>

          <div>
            <label
              htmlFor="wa-order-address"
              className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1"
            >
              Delivery Address *
            </label>
            <textarea
              id="wa-order-address"
              rows={2}
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="No, Street, City (Island-wide delivery)"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-md text-[#1C1917] dark:text-[#FAF8F4] placeholder:text-[#8C847B] focus:outline-none focus:border-[#B0883E]"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#EAE1D3] dark:border-[#2B2620]">
            <span className="text-sm text-[#57534E] dark:text-[#B5ADA1]">Order Total</span>
            <span className="text-xl font-semibold text-[#1C1917] dark:text-[#FAF8F4] tabular-nums">
              {formatLKR(total)}
            </span>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#15803D] hover:bg-[#166534] text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Send Order on WhatsApp</span>
          </button>
        </form>
      </div>
    </div>
  );
}
