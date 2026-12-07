import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FaArrowRight, FaBars, FaSearch, FaShoppingBag, FaTimes } from 'react-icons/fa';
import { useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { formatStorePrice, normalizeStoreHandle } from '../../data/storefront';
import { useStorefront } from '../../hooks/useStorefront';
import { RootState } from '../../redux/store';
import { optimizeProductImageUrl } from '../../utils/cloudinaryOptimize';
import MobileSidebarDrawer from './MobileSidebarDrawer';

const logo = '/images/skin-of-korea-logo.png';
const announcements = [
  { text: 'Free delivery when you spend £35' },
  { text: '100% Authentic Korean Skincare' },
  { text: 'Next-day delivery available across the UK' },
  { text: 'Call us: 0800 0807037' },
];

const Header: React.FC = () => {
  const navigate = useNavigate();
  const { storefront } = useStorefront();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [search, setSearch] = useState('');
  const [announcementIndex, setAnnouncementIndex] = useState(0);
  const desktopSearchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);
  const cartItems = useSelector((state: RootState) => state.cart.cartItems);
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setAnnouncementIndex((current) => (current + 1) % announcements.length);
    }, 4000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      const insideDesktop = desktopSearchRef.current?.contains(target);
      const insideMobile = mobileSearchRef.current?.contains(target);
      if (!insideDesktop && !insideMobile) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, []);

  const searchResults = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query || !storefront?.products) {
      return { brands: [] as string[], categories: [] as string[], products: [] as typeof storefront extends null ? never : NonNullable<typeof storefront>['products'] };
    }

    const brandSet = new Set<string>();
    const categorySet = new Set<string>();
    for (const product of storefront.products) {
      if (product.vendor && product.vendor.toLowerCase().includes(query)) {
        brandSet.add(product.vendor);
      }
      if (product.category && product.category.toLowerCase().includes(query)) {
        categorySet.add(product.category);
      }
    }

    const sortPrefixFirst = (a: string, b: string) => {
      const aStarts = a.toLowerCase().startsWith(query) ? 0 : 1;
      const bStarts = b.toLowerCase().startsWith(query) ? 0 : 1;
      if (aStarts !== bStarts) return aStarts - bStarts;
      return a.localeCompare(b);
    };

    const matchedBrands = Array.from(brandSet).sort(sortPrefixFirst).slice(0, 4);
    const matchedCategories = Array.from(categorySet).sort(sortPrefixFirst).slice(0, 4);

    const matchedProducts = storefront.products
      .filter((product) => {
        const haystack = [
          product.name,
          product.vendor,
          product.category,
          ...(product.tags || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(query);
      })
      .sort((a, b) => {
        const aNameStarts = (a.name || '').toLowerCase().startsWith(query) ? 0 : 1;
        const bNameStarts = (b.name || '').toLowerCase().startsWith(query) ? 0 : 1;
        if (aNameStarts !== bNameStarts) return aNameStarts - bNameStarts;
        const aVendorStarts = (a.vendor || '').toLowerCase().startsWith(query) ? 0 : 1;
        const bVendorStarts = (b.vendor || '').toLowerCase().startsWith(query) ? 0 : 1;
        return aVendorStarts - bVendorStarts;
      })
      .slice(0, 6);

    return {
      brands: matchedBrands,
      categories: matchedCategories,
      products: matchedProducts,
    };
  }, [search, storefront]);

  const closeSearchUi = () => {
    setSearchFocused(false);
    setSearchOpen(false);
    setMenuOpen(false);
  };

  const navigateFromSuggestion = (path: string) => {
    closeSearchUi();
    navigate(path);
  };

  const searchProducts = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/products?q=${encodeURIComponent(query)}` : '/products');
    closeSearchUi();
  };

  const showSuggestions = search.trim().length > 0 && (searchFocused || searchOpen);

  const renderSuggestionsDropdown = () => {
    const query = search.trim();
    if (!query) return null;
    const hasResults =
      searchResults.brands.length > 0 ||
      searchResults.categories.length > 0 ||
      searchResults.products.length > 0;

    return (
      <div
        role="listbox"
        aria-label="Search suggestions"
        className="mt-2 max-h-[68vh] overflow-y-auto rounded-2xl border border-amber-200/80 bg-white shadow-xl"
      >
        {!hasResults ? (
          <div className="px-4 py-5 text-center text-xs text-neutral-500">
            No matching brands, categories, or products for &ldquo;{query}&rdquo;.
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {searchResults.brands.length > 0 && (
              <div className="p-3">
                <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-800">
                  Brands
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {searchResults.brands.map((brand) => (
                    <button
                      key={brand}
                      type="button"
                      onClick={() =>
                        navigateFromSuggestion(`/products?brand=${encodeURIComponent(brand)}`)
                      }
                      className="rounded-full border border-amber-200 bg-[#fff8ee] px-3 py-1 text-xs font-semibold text-neutral-900 transition hover:border-neutral-950 hover:bg-neutral-950 hover:text-white cursor-pointer"
                    >
                      {brand}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {searchResults.categories.length > 0 && (
              <div className="p-3">
                <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-800">
                  Categories
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {searchResults.categories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() =>
                        navigateFromSuggestion(
                          `/products?category=${encodeURIComponent(normalizeStoreHandle(category))}`
                        )
                      }
                      className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-800 transition hover:border-neutral-950 hover:bg-neutral-950 hover:text-white cursor-pointer"
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {searchResults.products.length > 0 && (
              <div className="p-2">
                <p className="mb-1.5 px-2 pt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-800">
                  Products
                </p>
                <div className="space-y-1">
                  {searchResults.products.map((product) => (
                    <button
                      key={product.handle}
                      type="button"
                      onClick={() => navigateFromSuggestion(`/product/${product.handle}`)}
                      className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-[#fff8ee] cursor-pointer"
                    >
                      <img
                        src={optimizeProductImageUrl(product.photo, 120)}
                        alt={product.name}
                        className="h-11 w-11 shrink-0 rounded-lg border border-neutral-200 bg-white object-contain p-0.5"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-neutral-950">
                          {product.name}
                        </p>
                        <p className="truncate text-[11px] text-neutral-500">
                          {product.vendor}
                          {product.category ? ` · ${product.category}` : ''}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-bold text-neutral-950">
                        {formatStorePrice(product.price, 'GBP')}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => navigateFromSuggestion(`/products?q=${encodeURIComponent(query)}`)}
              className="flex w-full items-center justify-between bg-neutral-50 px-4 py-2.5 text-xs font-semibold text-neutral-900 transition hover:bg-neutral-100 cursor-pointer"
            >
              <span>View all results for &ldquo;{query}&rdquo;</span>
              <FaArrowRight className="text-[10px]" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <div className="skinofkorea-announcement overflow-hidden bg-[#111111] py-2 text-white">
        <div className="announcement-marquee hidden w-max text-[10px] font-bold uppercase tracking-[0.15em] md:flex sm:text-xs">
          {[0, 1].map((copy) => (
            <div key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center gap-10 px-5">
              {announcements.map((announcement, index) => (
                <React.Fragment key={announcement.text}>
                  {index > 0 && <span aria-hidden="true" className="text-emerald-400">✦</span>}
                  <div className="flex items-center gap-2 whitespace-nowrap">
                    <span>{announcement.text}</span>
                  </div>
                </React.Fragment>
              ))}
              <span aria-hidden="true" className="text-emerald-400">✦</span>
            </div>
          ))}
        </div>
        <div className="mx-auto flex min-h-5 items-center justify-center px-4 text-[10px] font-bold uppercase tracking-[0.12em] md:hidden sm:text-xs" aria-live="polite" aria-atomic="true">
          <div key={announcementIndex} className="announcement-slide flex items-center gap-2 whitespace-nowrap">
            <span aria-hidden="true" className="text-emerald-400">✦</span>
            <span>{announcements[announcementIndex].text}</span>
            <span aria-hidden="true" className="text-emerald-400">✦</span>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-amber-100 bg-[#fff8ee]/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between px-3 sm:h-[76px] sm:px-6 lg:px-8">
          <div className="flex items-center gap-1 sm:gap-4">
            <button type="button" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} className="p-2 text-lg text-[#111111] sm:text-xl">
              {menuOpen ? <FaTimes /> : <FaBars />}
            </button>
            <button
              type="button"
              onClick={() => {
                setSearchOpen((open) => !open);
                setSearchFocused(true);
              }}
              aria-label="Search products"
              className="p-2 text-lg text-[#111111] sm:text-xl lg:hidden"
            >
              <FaSearch />
            </button>
          </div>

          <Link to="/" aria-label="Skin of Korea home" className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center">
            <img src={logo} alt="Skin of Korea" className="h-8 sm:h-10 md:h-12 w-auto max-w-[180px] xs:max-w-[230px] sm:max-w-[300px] object-contain" />
          </Link>

          <div className="flex items-center gap-1 sm:gap-4">
            <div ref={desktopSearchRef} className="relative hidden lg:block">
              <form onSubmit={searchProducts} role="search" className="flex w-[min(28vw,360px)] items-center gap-2 rounded-full border border-amber-200 bg-white/80 px-3 py-2 transition focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-100">
                <FaSearch aria-hidden="true" className="shrink-0 text-sm text-neutral-400" />
                <label htmlFor="header-product-search" className="sr-only">Search products</label>
                <input
                  id="header-product-search"
                  type="search"
                  value={search}
                  onFocus={() => setSearchFocused(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setSearchFocused(false);
                  }}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder="Search skincare, brands..."
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400"
                />
                <button type="submit" aria-label="Submit product search" className="rounded-full bg-neutral-950 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-neutral-700">
                  Search
                </button>
              </form>
              {showSuggestions && (
                <div className="absolute right-0 top-full z-50 w-[min(92vw,420px)]">
                  {renderSuggestionsDropdown()}
                </div>
              )}
            </div>
            <Link to="/cart" aria-label={`Shopping bag, ${cartCount} items`} className="relative p-2 text-lg text-[#111111] transition hover:text-neutral-500 sm:text-xl">
              <FaShoppingBag />
              <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#111111] px-1 text-[9px] font-semibold text-white sm:-right-1 sm:-top-1 sm:h-5 sm:min-w-5 sm:text-[10px]">{cartCount}</span>
            </Link>
          </div>
        </div>

        {searchOpen && (
          <div ref={mobileSearchRef} className="border-t border-amber-100 bg-[#fff8ee] px-4 py-3 sm:px-8 lg:hidden">
            <form onSubmit={searchProducts} className="mx-auto max-w-3xl">
              <label className="flex min-h-11 items-center gap-3 rounded-full border border-neutral-300 bg-white px-4 py-2 transition focus-within:border-neutral-500 focus-within:ring-2 focus-within:ring-neutral-200">
                <FaSearch className="text-neutral-400" />
                <span className="sr-only">Search products</span>
                <input
                  autoFocus
                  type="search"
                  value={search}
                  onFocus={() => setSearchFocused(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') closeSearchUi();
                  }}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder="Search skincare, brands and ingredients"
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400"
                />
                <button type="submit" className="rounded-full bg-neutral-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-700 sm:text-sm">Search</button>
              </label>
              {showSuggestions && renderSuggestionsDropdown()}
            </form>
          </div>
        )}

      </header>

      <MobileSidebarDrawer isOpen={menuOpen} onClose={() => setMenuOpen(false)} />

    </>
  );
};

export default Header;
