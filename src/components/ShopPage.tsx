import { useMemo, useState } from 'react';
import { Check, MessageCircle, Minus, Plus, Search } from 'lucide-react';
import { Product, ProductCategory } from '../types';
import { formatLKR } from '../utils/storage';
import { ProductVisual } from './ProductVisual';

interface ShopPageProps {
  products: Product[];
  selectedCategory: ProductCategory | 'All';
  onCategoryChange: (cat: ProductCategory | 'All') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product, qty: number) => void;
  onOrderWhatsApp: (product: Product, qty: number) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc';

export function ShopPage({
  products,
  selectedCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  onOpenProduct,
  onAddToCart,
  onOrderWhatsApp,
}: ShopPageProps) {
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [addedId, setAddedId] = useState<string | null>(null);

  const categories: (ProductCategory | 'All')[] = ['All', 'Face', 'Hair', 'Body', 'Lips'];

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const catMatch = selectedCategory === 'All' || p.category === selectedCategory;
      const queryMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.benefits.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.labelSubtitle && p.labelSubtitle.toLowerCase().includes(q));
      return catMatch && queryMatch;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, selectedCategory, searchQuery, sortBy]);

  const getQty = (id: string) => quantities[id] ?? 1;

  const updateQty = (id: string, delta: number, maxStock: number) => {
    setQuantities((prev) => {
      const current = prev[id] ?? 1;
      const next = Math.max(1, Math.min(Math.max(1, maxStock), current + delta));
      return { ...prev, [id]: next };
    });
  };

  const handleAdd = (product: Product) => {
    if (product.stock <= 0) return;
    const qty = getQty(product.id);
    onAddToCart(product, qty);
    setAddedId(product.id);
    window.setTimeout(() => setAddedId(null), 1400);
  };

  const handleWhatsAppOrder = (product: Product) => {
    if (product.stock <= 0) return;
    const qty = getQty(product.id);
    onOrderWhatsApp(product, qty);
  };

  return (
    <section className="py-12 sm:py-16 bg-[#FAF8F4] dark:bg-[#0C0B09] min-h-[70vh]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8 pb-6 border-b border-[#EAE1D3] dark:border-[#26221D]">
          <p className="text-xs uppercase tracking-[0.22em] text-[#8F6B29] dark:text-[#D4B06A] font-medium mb-2">
            100% Ayurvedic &amp; Natural
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1C1917] dark:text-[#FAF8F4]">
              Shop All Products
            </h1>
            <p className="text-sm text-[#57534E] dark:text-[#B5ADA1] tabular-nums">
              Showing {filteredProducts.length} of {products.length} products
            </p>
          </div>
        </div>

        {/* Filter, Search & Sort Controls */}
        <div className="bg-white dark:bg-[#171512] border border-[#EAE1D3] dark:border-[#2B2620] rounded-xl p-4 mb-9 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Segmented Category Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 bg-[#FAF8F4] dark:bg-[#11100E] p-1.5 rounded-lg border border-[#EAE1D3] dark:border-[#2B2620]">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onCategoryChange(cat)}
                  className={`px-4 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1C1917] dark:bg-[#B0883E] text-white shadow-2xs'
                      : 'text-[#57534E] dark:text-[#B5ADA1] hover:text-[#1C1917] dark:hover:text-[#FAF8F4]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Search Box */}
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-[#78716C] dark:text-[#A39A8E] absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search by name or benefit..."
                className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-lg text-[#1C1917] dark:text-[#FAF8F4] placeholder:text-[#8C847B] focus:outline-none focus:border-[#B0883E] transition-colors"
              />
            </div>

            {/* Sort by Price */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="px-3.5 py-2 text-sm bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-lg text-[#1C1917] dark:text-[#FAF8F4] focus:outline-none focus:border-[#B0883E] cursor-pointer transition-colors"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white dark:bg-[#171512] border border-[#EAE1D3] dark:border-[#2B2620] rounded-xl p-12 text-center">
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#FAF8F4] mb-2">
              No matching products found
            </h2>
            <p className="text-sm text-[#57534E] dark:text-[#B5ADA1] mb-6">
              Try clearing your search or choosing another Ayurvedic category.
            </p>
            <button
              type="button"
              onClick={() => {
                onCategoryChange('All');
                onSearchChange('');
              }}
              className="px-5 py-2.5 bg-[#1C1917] dark:bg-[#B0883E] text-white text-sm font-medium rounded-md hover:bg-[#8F6B29] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {filteredProducts.map((product) => {
              const qty = getQty(product.id);
              const outOfStock = product.stock <= 0;
              const isAdded = addedId === product.id;

              return (
                <article
                  key={product.id}
                  className="group bg-white dark:bg-[#171512] border border-[#EAE1D3] dark:border-[#2B2620] hover:border-[#D4B87A] rounded-xl overflow-hidden flex flex-col transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-16px_rgba(28,25,23,0.14)]"
                >
                  {/* Pure White Studio Cutout Stage */}
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product)}
                    className="block w-full aspect-square bg-white border-b border-[#F2ECE1] dark:border-[#2B2620] cursor-pointer"
                  >
                    <ProductVisual product={product} className="w-full h-full" />
                  </button>

                  <div className="p-5 sm:p-6 flex-1 flex flex-col">
                    {/* Clean unboxed metadata */}
                    <div className="flex items-center justify-between gap-2 text-xs text-[#78716C] dark:text-[#A39A8E] mb-1.5">
                      <span>{product.category} Care</span>
                      <span
                        className={
                          outOfStock
                            ? 'text-[#9F2B2B] dark:text-[#F87171] font-medium'
                            : product.stock <= 5
                            ? 'text-[#B0883E] dark:text-[#D4B06A] font-medium'
                            : 'text-[#4E6B52] dark:text-[#7FB084] font-medium'
                        }
                      >
                        {outOfStock
                          ? 'Out of Stock'
                          : product.stock <= 5
                          ? `Low Stock (${product.stock})`
                          : 'In Stock'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="text-left font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#FAF8F4] hover:text-[#8F6B29] dark:hover:text-[#D4B06A] transition-colors mb-1.5 cursor-pointer"
                    >
                      {product.name}
                    </button>

                    <p className="text-sm text-[#57534E] dark:text-[#B5ADA1] leading-relaxed line-clamp-2 mb-5 flex-1">
                      {product.benefits}
                    </p>

                    {/* Price + Quantity Stepper */}
                    <div className="flex items-center justify-between gap-3 pt-3.5 border-t border-[#F2ECE1] dark:border-[#2B2620] mb-4">
                      <span className="text-lg font-semibold text-[#1C1917] dark:text-[#FAF8F4] tabular-nums">
                        {formatLKR(product.price)}
                      </span>

                      <div className="inline-flex items-center border border-[#D8CEBE] dark:border-[#342E27] rounded-md bg-[#FAF8F4] dark:bg-[#1D1A16]">
                        <button
                          type="button"
                          disabled={outOfStock || qty <= 1}
                          onClick={() => updateQty(product.id, -1, product.stock)}
                          className="px-2.5 py-1.5 text-[#1C1917] dark:text-[#FAF8F4] disabled:opacity-40 hover:bg-white dark:hover:bg-[#2A251F] rounded-l-md transition-colors cursor-pointer"
                          aria-label={`Decrease quantity for ${product.name}`}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-semibold tabular-nums text-[#1C1917] dark:text-[#FAF8F4]">
                          {qty}
                        </span>
                        <button
                          type="button"
                          disabled={outOfStock || qty >= product.stock}
                          onClick={() => updateQty(product.id, 1, product.stock)}
                          className="px-2.5 py-1.5 text-[#1C1917] dark:text-[#FAF8F4] disabled:opacity-40 hover:bg-white dark:hover:bg-[#2A251F] rounded-r-md transition-colors cursor-pointer"
                          aria-label={`Increase quantity for ${product.name}`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => handleAdd(product)}
                        className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          outOfStock
                            ? 'bg-[#EAE1D3] dark:bg-[#2A251F] text-[#78716C] dark:text-[#8C847B] cursor-not-allowed'
                            : isAdded
                            ? 'bg-[#4E6B52] text-white'
                            : 'bg-[#1C1917] dark:bg-[#B0883E] hover:bg-[#8F6B29] dark:hover:bg-[#99732F] text-white'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Added</span>
                          </>
                        ) : (
                          <span>{outOfStock ? 'Sold Out' : 'Add to Cart'}</span>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => handleWhatsAppOrder(product)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 border border-[#25D366] text-[#15803D] dark:text-[#4ADE80] hover:bg-[#25D366] hover:text-white disabled:opacity-40 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Order on WhatsApp</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
