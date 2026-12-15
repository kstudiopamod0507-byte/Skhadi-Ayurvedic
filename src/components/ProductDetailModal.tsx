import { useState } from 'react';
import { MessageCircle, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { Product } from '../types';
import { formatLKR } from '../utils/storage';
import { ProductVisual } from './ProductVisual';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onOrderWhatsApp: (product: Product, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onOrderWhatsApp,
}: ProductDetailModalProps) {
  const [qty, setQty] = useState(1);

  if (!product) return null;

  const outOfStock = product.stock <= 0;
  const maxQty = Math.max(1, product.stock);

  const handleWhatsAppDirect = () => {
    onClose();
    onOrderWhatsApp(product, qty);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        className="bg-white dark:bg-[#171512] border border-[#EAE1D3] dark:border-[#2B2620] rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left: Clean Product Studio Cutout */}
          <div className="bg-white border-b md:border-b-0 md:border-r border-[#EAE1D3] dark:border-[#2B2620] p-6 sm:p-10 flex items-center justify-center min-h-[300px] sm:min-h-[420px]">
            <ProductVisual product={product} eager className="w-full h-full max-h-[380px]" />
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="p-6 sm:p-8 flex flex-col justify-between bg-[#FAF8F4]/70 dark:bg-[#12100E]">
            <div>
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-2 text-xs text-[#78716C] dark:text-[#A39A8E]">
                  <span>{product.category} Care</span>
                  <span aria-hidden="true">·</span>
                  <span className={outOfStock ? 'text-[#9F2B2B] dark:text-[#F87171] font-medium' : 'text-[#4E6B52] dark:text-[#7FB084] font-medium'}>
                    {outOfStock
                      ? 'Out of Stock'
                      : product.stock <= 5
                      ? `Low Stock (${product.stock} left)`
                      : `In Stock (${product.stock} available)`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1.5 text-[#57534E] dark:text-[#A39A8E] hover:text-[#1C1917] dark:hover:text-white rounded-md hover:bg-[#F2ECE1] dark:hover:bg-[#24201B] transition-colors cursor-pointer"
                  aria-label="Close product details"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] dark:text-[#FAF8F4] mb-1">
                {product.name}
              </h2>
              {product.labelSubtitle && (
                <p className="text-xs uppercase tracking-[0.16em] text-[#8F6B29] dark:text-[#D4B06A] mb-4">
                  {product.labelSubtitle}
                </p>
              )}

              <p className="text-2xl font-semibold text-[#1C1917] dark:text-[#FAF8F4] tabular-nums mb-5">
                {formatLKR(product.price)}
              </p>

              <div className="space-y-4 text-sm text-[#44403C] dark:text-[#C7BEB0] border-t border-[#EAE1D3] dark:border-[#2B2620] pt-4">
                <div>
                  <h3 className="font-sans text-xs uppercase tracking-wider text-[#78716C] dark:text-[#A39A8E] font-semibold mb-1">
                    Key Benefits
                  </h3>
                  <p className="leading-relaxed">{product.benefits}</p>
                </div>

                <div>
                  <h3 className="font-sans text-xs uppercase tracking-wider text-[#78716C] dark:text-[#A39A8E] font-semibold mb-1">
                    How to Use
                  </h3>
                  <p className="leading-relaxed">{product.howToUse}</p>
                </div>

                <div>
                  <h3 className="font-sans text-xs uppercase tracking-wider text-[#78716C] dark:text-[#A39A8E] font-semibold mb-1">
                    Ayurvedic Ingredients
                  </h3>
                  <p className="leading-relaxed">{product.ingredients}</p>
                </div>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-[#EAE1D3] dark:border-[#2B2620] space-y-3">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium">
                  Quantity
                </span>
                <div className="inline-flex items-center border border-[#D8CEBE] dark:border-[#342E27] rounded-md bg-white dark:bg-[#1D1A16]">
                  <button
                    type="button"
                    disabled={qty <= 1 || outOfStock}
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="px-3 py-2 text-[#1C1917] dark:text-[#FAF8F4] disabled:opacity-40 hover:bg-[#FAF8F4] dark:hover:bg-[#2A251F] rounded-l-md transition-colors cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold tabular-nums text-[#1C1917] dark:text-[#FAF8F4]">
                    {qty}
                  </span>
                  <button
                    type="button"
                    disabled={qty >= maxQty || outOfStock}
                    onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                    className="px-3 py-2 text-[#1C1917] dark:text-[#FAF8F4] disabled:opacity-40 hover:bg-[#FAF8F4] dark:hover:bg-[#2A251F] rounded-r-md transition-colors cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => {
                    onAddToCart(product, qty);
                    onClose();
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#1C1917] dark:bg-[#B0883E] hover:bg-[#8F6B29] dark:hover:bg-[#99732F] disabled:bg-[#D6CFC4] dark:disabled:bg-[#2A251F] text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{outOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
                </button>

                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={handleWhatsAppDirect}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 border border-[#25D366] text-[#15803D] dark:text-[#4ADE80] hover:bg-[#25D366] hover:text-white disabled:opacity-50 text-sm font-medium rounded-lg transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Order on WhatsApp</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
