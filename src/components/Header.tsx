import { FormEvent, useState } from 'react';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { PageRoute } from '../types';

interface HeaderProps {
  announcementText: string;
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  cartCount: number;
  onOpenCart: () => void;
  searchQuery: string;
  onSearchSubmit: (query: string) => void;
}

export function Header({
  announcementText,
  currentPage,
  onNavigate,
  cartCount,
  onOpenCart,
  searchQuery,
  onSearchSubmit,
}: HeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit(localQuery.trim());
    setSearchOpen(false);
    setMobileMenuOpen(false);
  };

  const navItems: { label: string; route: PageRoute }[] = [
    { label: 'Home', route: 'home' },
    { label: 'Shop', route: 'shop' },
    { label: 'Contact', route: 'contact' },
  ];

  return (
    <div className="sticky top-0 z-40 bg-white/95 dark:bg-[#11100E]/95 backdrop-blur-md border-b border-[#EAE1D3]/90 dark:border-[#2A251F] transition-colors duration-200">
      {/* Slim Announcement Bar (<= 32px) */}
      <div className="bg-[#1C1917] dark:bg-[#1C1814] text-[#F5EFE6] h-8 px-4 flex items-center justify-center text-[11px] sm:text-xs tracking-[0.08em] text-center truncate border-b border-transparent dark:border-[#2C261F]">
        <span className="truncate">{announcementText}</span>
      </div>

      {/* Main 3-Zone Header */}
      <header className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-15 sm:h-17 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 -ml-2 text-[#1C1917] dark:text-[#FAF8F4] hover:text-[#8F6B29] dark:hover:text-[#D4B06A] transition-colors cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={() => {
              onNavigate('home');
              setMobileMenuOpen(false);
            }}
            className="font-serif text-2xl sm:text-[28px] font-semibold tracking-[0.24em] text-[#1C1917] dark:text-[#FAF8F4] hover:text-[#8F6B29] dark:hover:text-[#D4B06A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            SKHADI
          </button>
        </div>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav className="hidden md:flex items-center gap-9 text-sm font-medium text-[#57534E] dark:text-[#B8AFA3]">
          {navItems.map((item) => {
            const active = currentPage === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                className={`group relative py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#1C1917] dark:text-[#FAF8F4]'
                    : 'hover:text-[#1C1917] dark:hover:text-[#FAF8F4]'
                }`}
              >
                {item.label}
                <span
                  className={`absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#B0883E] dark:bg-[#D4B06A] transition-transform duration-200 ease-out origin-left ${
                    active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Search + Cart */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {searchOpen ? (
            <form
              onSubmit={handleSearch}
              className="hidden sm:flex items-center border border-[#D8CEBE] dark:border-[#342E27] focus-within:border-[#B0883E] rounded-md bg-[#FAF8F4] dark:bg-[#1B1815] px-3 py-1.5 transition-colors"
            >
              <Search className="w-3.5 h-3.5 text-[#78716C] dark:text-[#A39A8E] mr-2 shrink-0" />
              <input
                type="text"
                value={localQuery}
                onChange={(e) => setLocalQuery(e.target.value)}
                placeholder="Search products..."
                autoFocus
                className="w-44 text-xs bg-transparent text-[#1C1917] dark:text-[#FAF8F4] placeholder:text-[#8C847B] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-[#78716C] dark:text-[#A39A8E] hover:text-[#1C1917] dark:hover:text-white ml-1.5 cursor-pointer"
                aria-label="Close search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="p-2 text-[#1C1917] dark:text-[#FAF8F4] hover:text-[#8F6B29] dark:hover:text-[#D4B06A] transition-colors rounded-md hover:bg-[#FAF8F4] dark:hover:bg-[#1D1A16] cursor-pointer"
              aria-label="Search products"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#1C1917] dark:text-[#FAF8F4] border border-[#E6DCCB] dark:border-[#342E27] bg-[#FAF8F4] dark:bg-[#1B1815] hover:bg-[#F2ECE1] dark:hover:bg-[#25211C] hover:border-[#B0883E] rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Open shopping cart"
          >
            <ShoppingBag className="w-4 h-4 text-[#8F6B29] dark:text-[#D4B06A]" />
            <span>Cart</span>
            <span className="tabular-nums font-semibold text-[#1C1917] dark:text-[#FAF8F4]">
              ({cartCount})
            </span>
          </button>
        </div>
      </header>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#EAE1D3] dark:border-[#2A251F] bg-white dark:bg-[#141210] px-4 py-4 space-y-3 shadow-md">
          <form
            onSubmit={handleSearch}
            className="flex items-center border border-[#D8CEBE] dark:border-[#342E27] focus-within:border-[#B0883E] rounded-md bg-[#FAF8F4] dark:bg-[#1B1815] px-3 py-2"
          >
            <Search className="w-4 h-4 text-[#78716C] dark:text-[#A39A8E] mr-2 shrink-0" />
            <input
              type="text"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder="Search Ayurvedic products..."
              className="w-full text-sm bg-transparent text-[#1C1917] dark:text-[#FAF8F4] placeholder:text-[#8C847B] focus:outline-none"
            />
          </form>
          <div className="flex flex-col space-y-1">
            {navItems.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => {
                  onNavigate(item.route);
                  setMobileMenuOpen(false);
                }}
                className={`text-left px-3 py-2.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                  currentPage === item.route
                    ? 'bg-[#FAF8F4] dark:bg-[#1E1A16] text-[#8F6B29] dark:text-[#D4B06A]'
                    : 'text-[#1C1917] dark:text-[#EAE1D3] hover:bg-[#FAF8F4] dark:hover:bg-[#1B1815]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
