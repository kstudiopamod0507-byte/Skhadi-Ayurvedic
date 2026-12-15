import { useState } from 'react';
import { ArrowRight, Check, Leaf, MessageCircle, ShieldCheck, Truck } from 'lucide-react';
import { Product, ProductCategory, SiteSettings } from '../types';
import { formatLKR } from '../utils/storage';
import { ContactPage } from './ContactPage';
import { ProductVisual } from './ProductVisual';

interface HomePageProps {
  heroImage: string;
  settings: SiteSettings;
  products: Product[];
  onShopNow: () => void;
  onSelectCategory: (category: ProductCategory) => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product, qty: number) => void;
}

export function HomePage({
  heroImage,
  settings,
  products,
  onShopNow,
  onSelectCategory,
  onOpenProduct,
  onAddToCart,
}: HomePageProps) {
  const [heroError, setHeroError] = useState(false);
  const [addedId, setAddedId] = useState<string | null>(null);

  const bestSellerNames = [
    'Saffron Face Cream',
    'Vitamin C Serum',
    'Hair Oil',
    'Lip Balm',
  ];

  const bestSellers = bestSellerNames
    .map((target) =>
      products.find(
        (p) =>
          p.name.toLowerCase() === target.toLowerCase() ||
          (p.isBestSeller && p.name.includes(target))
      )
    )
    .filter((p): p is Product => Boolean(p));

  const displayBestSellers =
    bestSellers.length === 4
      ? bestSellers
      : products.filter((p) => p.isBestSeller).slice(0, 4);

  const categories: {
    label: string;
    category: ProductCategory;
    description: string;
  }[] = [
    {
      label: 'Face Care',
      category: 'Face',
      description: 'Saffron creams, vitamin C serums & herbal cleansers',
    },
    {
      label: 'Hair Care',
      category: 'Hair',
      description: 'Traditional root-strengthening Ayurvedic hair therapy',
    },
    {
      label: 'Body Care',
      category: 'Body',
      description: 'Whipped saffron body butters & cooling botanical mists',
    },
    {
      label: 'Lips',
      category: 'Lips',
      description: 'Crushed rose petal salves for soft natural hydration',
    },
  ];

  const whyUsItems = [
    {
      icon: Leaf,
      title: '100% Ayurvedic',
      detail:
        'Time-honored Sri Lankan herbal formulations steeped in pure saffron, sandalwood, and botanical oils.',
    },
    {
      icon: ShieldCheck,
      title: 'No Harmful Chemicals',
      detail:
        'Crafted without parabens, harsh bleaching agents, or synthetic mineral oils for gentle daily care.',
    },
    {
      icon: Truck,
      title: 'Island-wide Delivery',
      detail:
        'Reliable courier dispatch from Pitakotte to Colombo, Kandy, Galle, and every district across Sri Lanka.',
    },
    {
      icon: MessageCircle,
      title: 'Trusted in Pitakotte',
      detail:
        'Visit our boutique on Rajamahavihara Road or consult directly with our team on WhatsApp.',
    },
  ];

  const handleQuickAdd = (product: Product) => {
    if (product.stock <= 0) return;
    onAddToCart(product, 1);
    setAddedId(product.id);
    window.setTimeout(() => setAddedId(null), 1400);
  };

  const scrollToBestSellers = () => {
    const el = document.getElementById('best-sellers-section');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative bg-[#E8DDCA] overflow-hidden">
        <div className="relative max-w-[1440px] mx-auto min-h-[540px] sm:min-h-[600px] lg:min-h-[650px] flex items-center bg-gradient-to-br from-[#EFE6D5] via-[#E5D5BA] to-[#D6C1A0]">
          {!heroError && (
            <img
              src={heroImage}
              alt="Skhadi Ayurvedic Botanical Skincare Collection"
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              onError={() => setHeroError(true)}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          )}

          {/* Measured Multi-Stop Scrim for Guaranteed WCAG AA Contrast */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#161311]/86 via-[#161311]/46 to-[#161311]/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#161311]/35 via-transparent to-transparent" />

          <div className="relative z-10 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div className="max-w-xl text-[#FAF8F4]">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-8 h-px bg-[#D4B06A]" aria-hidden="true" />
                <p className="text-xs sm:text-sm uppercase tracking-[0.24em] text-[#E6C97D] font-medium">
                  Pitakotte · Sri Lanka
                </p>
              </div>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[64px] font-semibold leading-[1.03] tracking-tight text-white mb-4">
                Timeless Ayurvedic Beauty
              </h1>
              <p className="text-base sm:text-lg text-[#F0E8DA] font-normal tracking-wide mb-9">
                Natural. Pure. Ayurvedic.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onShopNow}
                  className="group inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#B0883E] hover:bg-[#99732F] text-white text-sm font-medium rounded-md shadow-sm transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Shop Now</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                </button>
                <button
                  type="button"
                  onClick={scrollToBestSellers}
                  className="inline-flex items-center gap-2 px-7 py-3.5 border border-white/60 bg-white/10 backdrop-blur-xs hover:bg-white/20 text-white text-sm font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View Best Sellers
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Strip */}
      <section className="py-16 sm:py-20 border-b border-[#EAE1D3] dark:border-[#26221D] bg-white dark:bg-[#0C0B09]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#8F6B29] dark:text-[#D4B06A] font-medium mb-2">
                Botanical Rituals
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] dark:text-[#FAF8F4]">
                Explore by Category
              </h2>
            </div>
            <button
              type="button"
              onClick={onShopNow}
              className="group text-sm font-medium text-[#1C1917] dark:text-[#EAE1D3] hover:text-[#8F6B29] dark:hover:text-[#D4B06A] inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto cursor-pointer"
            >
              <span>View all formulas</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categories.map((cat, idx) => (
              <button
                key={cat.category}
                type="button"
                onClick={() => onSelectCategory(cat.category)}
                className="group text-left p-6 bg-[#FAF8F4] dark:bg-[#161411] hover:bg-[#F5EFE6] dark:hover:bg-[#1E1A16] border border-[#EAE1D3] dark:border-[#2B2620] hover:border-[#C5A059] rounded-xl transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-14px_rgba(28,25,23,0.14)] cursor-pointer"
              >
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#EAE1D3]/80 dark:border-[#2B2620]">
                  <span className="text-xs font-semibold tracking-wider text-[#8F6B29] dark:text-[#D4B06A] tabular-nums">
                    0{idx + 1}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#8F6B29] dark:text-[#D4B06A] opacity-65 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all duration-150" />
                </div>
                <h3 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#FAF8F4] mb-2">
                  {cat.label}
                </h3>
                <p className="text-sm text-[#57534E] dark:text-[#B5ADA1] leading-relaxed">
                  {cat.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Best Sellers (4 Products) */}
      <section id="best-sellers-section" className="py-16 sm:py-22 bg-[#FAF8F4] dark:bg-[#11100E]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#8F6B29] dark:text-[#D4B06A] font-medium mb-2">
                Signature Formulas
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] dark:text-[#FAF8F4]">
                Best Sellers
              </h2>
            </div>
            <button
              type="button"
              onClick={onShopNow}
              className="group text-sm font-medium text-[#1C1917] dark:text-[#EAE1D3] hover:text-[#8F6B29] dark:hover:text-[#D4B06A] inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto cursor-pointer"
            >
              <span>Shop full collection</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayBestSellers.map((product) => {
              const isAdded = addedId === product.id;
              const outOfStock = product.stock <= 0;

              return (
                <article
                  key={product.id}
                  className="group bg-white dark:bg-[#171512] border border-[#EAE1D3] dark:border-[#2B2620] hover:border-[#D4B87A] rounded-xl overflow-hidden flex flex-col transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-16px_rgba(28,25,23,0.14)]"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product)}
                    className="block w-full aspect-square bg-white border-b border-[#F2ECE1] dark:border-[#2B2620] cursor-pointer"
                  >
                    <ProductVisual product={product} className="w-full h-full" />
                  </button>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 text-xs text-[#78716C] dark:text-[#A39A8E] mb-1.5">
                      <span>{product.category} Care</span>
                      <span aria-hidden="true">·</span>
                      <span className={outOfStock ? 'text-[#9F2B2B] dark:text-[#F87171]' : 'text-[#4E6B52] dark:text-[#7FB084]'}>
                        {outOfStock ? 'Out of Stock' : 'In Stock'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="text-left font-serif text-[22px] leading-snug font-semibold text-[#1C1917] dark:text-[#FAF8F4] hover:text-[#8F6B29] dark:hover:text-[#D4B06A] transition-colors mb-1.5 cursor-pointer"
                    >
                      {product.name}
                    </button>

                    <p className="text-xs text-[#57534E] dark:text-[#B5ADA1] leading-relaxed line-clamp-2 mb-5 flex-1">
                      {product.benefits}
                    </p>

                    <div className="flex items-center justify-between pt-3.5 border-t border-[#F2ECE1] dark:border-[#2B2620] gap-3">
                      <span className="text-base font-semibold text-[#1C1917] dark:text-[#FAF8F4] tabular-nums">
                        {formatLKR(product.price)}
                      </span>
                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => handleQuickAdd(product)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Us */}
      <section className="py-16 sm:py-22 bg-white dark:bg-[#0C0B09] border-y border-[#EAE1D3] dark:border-[#26221D]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs uppercase tracking-[0.22em] text-[#8F6B29] dark:text-[#D4B06A] font-medium mb-2">
              The Skhadi Standard
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] dark:text-[#FAF8F4]">
              Rooted in Authentic Ayurveda
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {whyUsItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 border border-[#EAE1D3] dark:border-[#2B2620] hover:border-[#D4B87A] rounded-xl bg-[#FAF8F4]/70 dark:bg-[#161411] transition-colors duration-200"
                >
                  <div className="w-11 h-11 rounded-lg bg-white dark:bg-[#1E1B17] border border-[#EAE1D3] dark:border-[#2F2A24] flex items-center justify-center text-[#8F6B29] dark:text-[#D4B06A] mb-5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-[#1C1917] dark:text-[#FAF8F4] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#57534E] dark:text-[#B5ADA1] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact section embedded below Home */}
      <ContactPage embeddedOnHome settings={settings} />
    </div>
  );
}
