import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FaArrowRight, FaChevronLeft, FaChevronRight, FaFire, FaGift, FaStar, FaTag } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import HomeFAQ from '../components/HomeFAQ';
import ProductCard from '../components/ProductCard';
import { StoreProduct, normalizeStoreHandle } from '../data/storefront';
import { BRANDS_DATA } from '../data/categoriesAndBrands';
import { useStorefront } from '../hooks/useStorefront';
import { usePageSEO } from '../hooks/usePageSEO';

const discoveryHeadlines = [
  'your favourites',
  'new arrivals',
  'routine essentials',
  'K-beauty finds',
];

const communityVideos = [
  { src: '/videos/ugc/a5d60306a9ea08946f62e282a35f5850_720w.mp4', shape: 'aspect-[4/5]' },
  { src: '/videos/ugc/f94f3e8fd94d4a475a44fffec26a0679_720w.mp4', shape: 'aspect-[4/3]' },
  { src: '/videos/ugc/5e79d3ec6038f9ef0ae92cdf2956cc47_720w.mp4', shape: 'aspect-[3/5]' },
  { src: '/videos/ugc/30aab721d6e04535e78145b516748a5b_720w.mp4', shape: 'aspect-[4/5]' },
  { src: '/videos/ugc/92e744fe8851d6c71be60b751d47acb3_720w.mp4', shape: 'aspect-[4/5]' },
  { src: '/videos/ugc/3e30faef379fc787a0bd044ae8ad5752_720w.mp4', shape: 'aspect-[3/5]' },
  { src: '/videos/ugc/5488715feb9f40309b296562d4fda70d_360w.mp4', shape: 'aspect-[4/3]' },
  { src: '/videos/ugc/65cc4eb5eb4c48b2e251a2ed5b907613_720w.mp4', shape: 'aspect-[3/5]' },
  { src: '/videos/ugc/9d9fe5d4e7db1741c7c83849c7f579df_720w.mp4', shape: 'aspect-[4/5]' },
  { src: '/videos/ugc/dddad4c3e497b2511a18376546f51bba_720w.mp4', shape: 'aspect-[3/5]' },
];

const communityVideoColumns = [
  communityVideos.filter((_, index) => index % 2 === 0),
  communityVideos.filter((_, index) => index % 2 === 1),
];

interface LazyCommunityVideoProps {
  src: string;
  label?: string;
  className: string;
}

const LazyCommunityVideo: React.FC<LazyCommunityVideoProps> = ({ src, label, className }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    if (!('IntersectionObserver' in window)) {
      setShouldLoad(true);
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShouldLoad(true);
        observer.disconnect();
      }
    }, { rootMargin: '300px' });

    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={videoRef}
      src={shouldLoad ? src : undefined}
      aria-label={label}
      className={className}
      autoPlay
      muted
      loop
      playsInline
      preload="none"
    />
  );
};


const HomePage: React.FC = () => {
  const { storefront, isLoading, error } = useStorefront();
  const [activeHeroSlide, setActiveHeroSlide] = useState(0);
  const [activeDiscoveryTab, setActiveDiscoveryTab] = useState('steals');
  const [activeDiscoveryHeadline, setActiveDiscoveryHeadline] = useState(0);
  const discoveryCarousel = useRef<HTMLDivElement>(null);
  const categoryCarouselRef = useRef<HTMLDivElement>(null);
  const heroCarouselRef = useRef<HTMLDivElement>(null);
  const heroInteractionRef = useRef<number>(0);
  const brandMarqueeRef = useRef<HTMLDivElement>(null);
  const brandPauseUntilRef = useRef<number>(0);
  const isBrandHoveringRef = useRef<boolean>(false);
  const isBrandTouchingRef = useRef<boolean>(false);
  const [categoryScroll, setCategoryScroll] = useState({ ratio: 0.45, offset: 0, scrollable: true });
  const [discoveryScroll, setDiscoveryScroll] = useState({ ratio: 0.35, offset: 0, scrollable: true });
  const heroSlides = [
    { src: '/images/home-hero/l1.webp', alt: 'Skin of Korea - Authentic Korean Skincare Glow' },
    { src: '/images/home-hero/l2.webp', alt: 'Skin of Korea - Black Friday Korean Skincare Glow Sale' },
    { src: '/images/home-hero/l3.webp', alt: 'Skin of Korea - Medicube Pink Glow Skincare Campaign' },
  ];
  const products = useMemo(() => storefront?.products ?? [], [storefront]);
  const categories = useMemo(() => {
    const availableProducts = products.filter((product) => product.photo);
    const distinctCategories = Array.from(new Set(availableProducts.map((p) => p.category).filter(Boolean)));
    const categoryDefaultImages: Record<string, string> = {
      cleanser: '/images/home-categories/cleanser.webp',
      eyecream: '/images/home-categories/eyecream.webp',
      'eye cream': '/images/home-categories/eyecream.webp',
      masks: '/images/home-categories/masks.webp',
      mask: '/images/home-categories/masks.webp',
      moisturiser: '/images/home-categories/moisturiser.webp',
      spf: '/images/home-categories/spf.webp',
      toner: '/images/home-categories/toner.webp',
    };

    const categoryTiles = distinctCategories.map((catName) => {
      const matchingProduct = availableProducts.find((p) => p.category.toLowerCase() === catName.toLowerCase());
      const lower = catName.toLowerCase();
      const fallbackImage = categoryDefaultImages[lower] || matchingProduct?.photo || '/images/home-categories/all-products.webp';
      return {
        name: catName.toUpperCase(),
        category: catName,
        image: fallbackImage,
      };
    });

    return [
      { name: 'ALL PRODUCTS', category: '', image: '/images/home-categories/all-products.webp' },
      ...categoryTiles,
    ];
  }, [products]);

  const brands = useMemo(() => {
    const brandMap = new Map<string, { name: string; vendor: string; handle: string; image: string }>();
    products.forEach((product) => {
      const vendor = product.vendor;
      if (vendor) {
        const key = vendor.toLowerCase();
        const matchedStatic = BRANDS_DATA.find((b) => b.vendor.toLowerCase() === key);
        const productBrandLogo = (product as any).vendorLogo || null;
        const existing = brandMap.get(key);

        if (!existing) {
          brandMap.set(key, {
            name: vendor.toUpperCase(),
            vendor: vendor,
            handle: normalizeStoreHandle(vendor),
            image: productBrandLogo || matchedStatic?.image || '',
          });
        } else if (!existing.image && productBrandLogo) {
          existing.image = productBrandLogo;
        }
      }
    });
    return Array.from(brandMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [products]);

  const marqueeBrands = useMemo(() => {
    if (!brands.length) return [];
    let list = [...brands];
    while (list.length < 8) {
      list = [...list, ...brands];
    }
    return list;
  }, [brands]);
  const featuredProducts = useMemo(() => {
    const tagged = products.filter((product) => product.featured && product.stock > 0);
    return (tagged.length > 0 ? tagged : products.filter((product) => product.stock > 0)).slice(0, 8);
  }, [products]);
  const discoveryTabs = [
    { id: 'steals', label: 'Steals of the month', icon: FaTag },
    { id: 'gifting', label: 'Gifting', icon: FaGift },
    { id: 'trending', label: 'Trending products', icon: FaFire },
    { id: 'new', label: 'New arrivals', icon: FaStar },
  ];
  const tabCounts = useMemo(() => {
    const availableProducts = products.filter((product) => product.stock > 0);
    const steals = availableProducts.filter((product) =>
      product.variants?.some((variant) => {
        const price = Number(variant.price);
        const compareAtPrice = Number(variant.compare_at_price || 0);
        return variant.available && compareAtPrice > price && price > 0;
      })
    ).length;
    const gifting = availableProducts.filter((product) =>
      /\b(gift|bundle|set|kit|duo|trio|collection|sampler|discovery|box|pack of \d+|3step|multi balm|sleeping mask)\b/i.test(
        `${product.name} ${product.category || ''} ${(product.tags || []).join(' ')}`
      ) || product.category === 'Body & Wellness'
    ).length;
    const trending = availableProducts.filter(
      (product) =>
        product.featured ||
        (product.tags || []).some((tag) => /trend|popular|best.?seller|bestseller/i.test(tag))
    ).length;
    const newArrivals = Math.min(availableProducts.length, 18);
    return {
      steals: steals > 0 ? steals : Math.min(availableProducts.length, 10),
      gifting: gifting > 0 ? gifting : Math.min(availableProducts.length, 10),
      trending: trending > 0 ? trending : Math.min(availableProducts.length, 12),
      new: newArrivals,
    };
  }, [products]);
  const getSalePrice = (product: StoreProduct) => {
    const variants = product.variants
      .filter((variant) => variant.available)
      .map((variant) => ({
        price: Number(variant.price),
        compareAtPrice: Number(variant.compare_at_price || 0),
      }))
      .filter((variant) => Number.isFinite(variant.price) && variant.price > 0);
    const saleVariant = variants
      .filter((variant) => variant.compareAtPrice > variant.price)
      .sort((first, second) => first.price - second.price)[0];
    return saleVariant;
  };
  const discoveryProducts = useMemo(() => {
    const availableProducts = products.filter((product) => product.stock > 0);
    switch (activeDiscoveryTab) {
      case 'steals': {
        const steals = availableProducts.filter((product) =>
          product.variants?.some((variant) => {
            const price = Number(variant.price);
            const compareAtPrice = Number(variant.compare_at_price || 0);
            return variant.available && compareAtPrice > price && price > 0;
          })
        );
        return steals.length > 0 ? steals : availableProducts.slice(0, 10);
      }
      case 'gifting': {
        const gifts = availableProducts.filter((product) =>
          /\b(gift|bundle|set|kit|duo|trio|collection|sampler|discovery|box|pack of \d+|3step|multi balm|sleeping mask)\b/i.test(
            `${product.name} ${product.category || ''} ${(product.tags || []).join(' ')}`
          ) || product.category === 'Body & Wellness'
        );
        return gifts.length > 0 ? gifts : availableProducts.slice(0, 10);
      }
      case 'trending': {
        const trending = availableProducts.filter(
          (product) =>
            product.featured ||
            (product.tags || []).some((tag) => /trend|popular|best.?seller|bestseller/i.test(tag))
        );
        return trending.length > 0 ? trending : availableProducts.slice(0, 12);
      }
      case 'new':
        return [...availableProducts]
          .sort((first, second) => new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime())
          .slice(0, 18);
      default:
        return availableProducts.slice(0, 12);
    }
  }, [activeDiscoveryTab, products]);
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      if (Date.now() - heroInteractionRef.current < 5000) return;
      const container = heroCarouselRef.current;
      if (!container || container.clientWidth === 0) return;
      const current = Math.round(container.scrollLeft / container.clientWidth);
      const next = (current + 1) % heroSlides.length;
      setActiveHeroSlide(next);
      container.scrollTo({
        left: next * container.clientWidth,
        behavior: 'smooth',
      });
    }, 4000);
    return () => window.clearInterval(intervalId);
  }, [heroSlides.length]);

  const scrollToHeroSlide = (index: number) => {
    const container = heroCarouselRef.current;
    const boundedIndex = (index + heroSlides.length) % heroSlides.length;
    heroInteractionRef.current = Date.now();
    setActiveHeroSlide(boundedIndex);
    if (container) {
      container.scrollTo({
        left: boundedIndex * container.clientWidth,
        behavior: 'smooth',
      });
    }
  };

  const handleHeroScroll = () => {
    const container = heroCarouselRef.current;
    if (!container || container.clientWidth === 0) return;
    const nextIndex = Math.round(container.scrollLeft / container.clientWidth);
    if (nextIndex >= 0 && nextIndex < heroSlides.length && nextIndex !== activeHeroSlide) {
      setActiveHeroSlide(nextIndex);
    }
  };

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setActiveDiscoveryHeadline((currentHeadline) => (currentHeadline + 1) % discoveryHeadlines.length);
    }, 3000);
    return () => window.clearInterval(intervalId);
  }, []);


  const updateScrollIndicator = (
    el: HTMLDivElement | null,
    setter: React.Dispatch<React.SetStateAction<{ ratio: number; offset: number; scrollable: boolean }>>
  ) => {
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    if (scrollWidth <= clientWidth + 2) {
      setter({ ratio: 1, offset: 0, scrollable: false });
      return;
    }
    const ratio = Math.max(0.18, Math.min(1, clientWidth / scrollWidth));
    const maxScroll = scrollWidth - clientWidth;
    const progress = maxScroll > 0 ? Math.max(0, Math.min(1, scrollLeft / maxScroll)) : 0;
    const offset = progress * (1 - ratio) * 100;
    setter({ ratio, offset, scrollable: true });
  };

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      updateScrollIndicator(categoryCarouselRef.current, setCategoryScroll);
      updateScrollIndicator(discoveryCarousel.current, setDiscoveryScroll);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [categories.length, discoveryProducts.length, activeDiscoveryTab]);

  const scrollDiscovery = (direction: 'left' | 'right') => {
    const carousel = discoveryCarousel.current;
    if (!carousel) return;
    const firstCard = carousel.querySelector<HTMLElement>('[data-discovery-card]');
    const distance = firstCard ? firstCard.offsetWidth + 20 : carousel.clientWidth * 0.8;
    carousel.scrollBy({ left: direction === 'left' ? -distance : distance, behavior: 'smooth' });
  };

  useEffect(() => {
    const container = brandMarqueeRef.current;
    if (!container || marqueeBrands.length === 0) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = 0;
    let lastTime = performance.now();
    let carry = 0;

    const tick = (now: number) => {
      const dt = Math.min(now - lastTime, 64);
      lastTime = now;

      if (!isBrandHoveringRef.current && !isBrandTouchingRef.current && Date.now() > brandPauseUntilRef.current) {
        const halfWidth = container.scrollWidth / 2;
        if (halfWidth > 0) {
          carry += (dt / 1000) * 32; // ~32px/sec gentle auto-scroll
          if (carry >= 1) {
            const step = Math.floor(carry);
            carry -= step;
            container.scrollLeft += step;
            if (container.scrollLeft >= halfWidth) {
              container.scrollLeft -= halfWidth;
            }
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [marqueeBrands.length]);

  const scrollBrands = (direction: 'left' | 'right') => {
    const container = brandMarqueeRef.current;
    if (!container) return;
    brandPauseUntilRef.current = Date.now() + 3000;
    const halfWidth = container.scrollWidth / 2;
    const distance = Math.max(240, container.clientWidth * 0.55);
    if (direction === 'left' && container.scrollLeft < distance && halfWidth > 0) {
      container.scrollLeft += halfWidth;
    }
    container.scrollBy({ left: direction === 'left' ? -distance : distance, behavior: 'smooth' });
  };

  usePageSEO({
    title: 'Skin of Korea | Discover Your Korean Skincare Routine',
    description: 'Shop authentic Korean skincare essentials, discover curated cult-favourite brands, and explore the best of Korean beauty.',
    canonical: '/',
  });

  return (
    <main className="skinofkorea-page skinofkorea-home bg-white">
      <section aria-label="Featured skincare campaigns" className="group relative w-full overflow-hidden bg-neutral-100">
        <div
          ref={heroCarouselRef}
          onScroll={handleHeroScroll}
          onTouchStart={() => {
            heroInteractionRef.current = Date.now();
          }}
          onPointerDown={() => {
            heroInteractionRef.current = Date.now();
          }}
          className="scrollbar-hide flex w-full snap-x snap-mandatory overflow-x-auto scroll-smooth"
        >
          {heroSlides.map((slide, index) => (
            <Link
              key={slide.src}
              to="/products"
              className="relative flex aspect-[2.25/1] w-full shrink-0 snap-start snap-always items-center justify-center"
            >
              <img
                src={slide.src}
                alt={slide.alt}
                draggable={false}
                className="h-full w-full select-none object-contain"
                loading={index === 0 ? 'eager' : 'lazy'}
                fetchPriority={index === 0 ? 'high' : 'auto'}
              />
            </Link>
          ))}
        </div>
        <button
          type="button"
          aria-label="Previous campaign"
          onClick={() => scrollToHeroSlide(activeHeroSlide - 1)}
          className="absolute left-3 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-neutral-900 shadow-sm backdrop-blur-xs transition hover:bg-white sm:flex"
        >
          <FaChevronLeft className="text-xs" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Next campaign"
          onClick={() => scrollToHeroSlide(activeHeroSlide + 1)}
          className="absolute right-3 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-neutral-900 shadow-sm backdrop-blur-xs transition hover:bg-white sm:flex"
        >
          <FaChevronRight className="text-xs" aria-hidden="true" />
        </button>
        <div className="absolute bottom-2.5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 sm:bottom-5 sm:gap-2">
          {heroSlides.map((slide, index) => (
            <button
              key={slide.src}
              type="button"
              aria-label={`Show campaign ${index + 1}`}
              aria-current={index === activeHeroSlide}
              onClick={() => scrollToHeroSlide(index)}
              className="flex items-center justify-center p-1 cursor-pointer"
            >
              <span
                className={`block h-2.5 rounded-full border border-white transition-all ${
                  index === activeHeroSlide ? 'w-7 bg-neutral-950' : 'w-2.5 bg-white/80 hover:bg-white'
                }`}
              />
            </button>
          ))}
        </div>
      </section>

      <section className="bg-[#fff8ee]">
        <div className="mx-auto max-w-7xl px-4 pb-4 pt-5 sm:px-6 sm:pb-5 sm:pt-7 lg:px-8 lg:pb-8 lg:pt-8">
          <div className="mb-7 flex items-end justify-between gap-4 sm:mb-8">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-amber-800 sm:text-xs">Find your routine</p>
              <h2 className="mt-1.5 text-[27px] font-medium leading-tight text-neutral-950 sm:text-4xl">Shop by <span className="italic text-amber-700">category</span></h2>
            </div>
            <Link to="/pages/collections" className="hidden items-center gap-1.5 pb-1 text-sm font-semibold text-neutral-900 transition hover:text-amber-800 sm:inline-flex">All collections <FaArrowRight aria-hidden="true" /></Link>
          </div>
          {error ? <p role="alert" className="text-sm text-red-700">{error}</p> : (
            <>
              <div
                ref={categoryCarouselRef}
                onScroll={() => updateScrollIndicator(categoryCarouselRef.current, setCategoryScroll)}
                className="scrollbar-hide flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 sm:gap-5"
              >
                {categories.map((category) => (
                  <Link
                    key={category.name}
                    to={category.category ? `/products?category=${encodeURIComponent(normalizeStoreHandle(category.category))}` : '/products'}
                    className="group flex w-[calc((100%-36px)/4)] shrink-0 snap-start flex-col items-center text-center sm:w-[calc((100%-120px)/7)]"
                  >
                    <div className="h-[76px] w-[76px] min-h-[76px] min-w-[76px] shrink-0 rounded-full bg-gradient-to-br from-[#f3cfa1] via-[#f8e5cd] to-[#edc7b9] p-[4px] shadow-[0_5px_16px_rgba(131,80,42,0.12)] transition duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_10px_22px_rgba(131,80,42,0.2)] sm:h-[104px] sm:w-[104px] sm:min-h-[104px] sm:min-w-[104px] sm:p-[5px]">
                      <div className="h-full w-full overflow-hidden rounded-full border border-white/90 bg-white">
                        <img src={category.image} alt="" loading="lazy" className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-110" />
                      </div>
                    </div>
                    <p className="mt-3 min-h-4 text-[10px] font-bold uppercase tracking-[0.08em] text-neutral-800 transition-colors group-hover:text-amber-800 sm:mt-3.5 sm:min-h-5 sm:text-xs">{category.name}</p>
                  </Link>
                ))}
              </div>
              {categoryScroll.scrollable && (
                <div aria-hidden="true" className="mt-2 sm:hidden">
                  <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-amber-200/70">
                    <div
                      className="absolute top-0 h-full rounded-full bg-amber-800/75 transition-[left,width] duration-75"
                      style={{
                        width: `${categoryScroll.ratio * 100}%`,
                        left: `${categoryScroll.offset}%`,
                      }}
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <section aria-labelledby="discover-heading" className="overflow-hidden bg-[#fff8ee] py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col gap-4 border-b border-amber-200 pb-5 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-amber-800 sm:text-xs">Thoughtful picks for your routine</p>
              <h2 id="discover-heading" className="text-3xl font-medium leading-tight text-neutral-950 sm:text-4xl lg:text-5xl">
                <span>Discover</span>{' '}
                <span key={discoveryHeadlines[activeDiscoveryHeadline]} aria-live="polite" aria-atomic="true" className="announcement-slide inline-block italic text-amber-700">
                  {discoveryHeadlines[activeDiscoveryHeadline]}
                </span>
              </h2>
            </div>
            <Link to="/products" className="hidden items-center gap-2 pb-1 text-sm font-semibold text-neutral-900 transition hover:text-amber-800 sm:inline-flex">
              Shop all skincare <FaArrowRight aria-hidden="true" />
            </Link>
          </div>

          <div className="mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="tablist"
              aria-label="Discover products"
              className="scrollbar-hide -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-1.5 sm:mx-0 sm:flex-wrap sm:gap-3 sm:px-0"
            >
              {discoveryTabs.map(({ id, label, icon: Icon }) => {
                const isActive = activeDiscoveryTab === id;
                const count = tabCounts[id as keyof typeof tabCounts];
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    id={`discover-tab-${id}`}
                    aria-selected={isActive}
                    aria-controls="discover-products"
                    onClick={() => {
                      setActiveDiscoveryTab(id);
                      discoveryCarousel.current?.scrollTo({ left: 0, behavior: 'smooth' });
                    }}
                    className={`group flex min-h-[44px] shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-neutral-950 text-white shadow-md shadow-neutral-950/20 ring-1 ring-neutral-950'
                        : 'border border-amber-200/90 bg-white text-neutral-800 shadow-xs hover:border-neutral-950 hover:bg-amber-50/40 hover:text-neutral-950'
                    }`}
                  >
                    <Icon
                      className={`text-sm sm:text-base transition-colors ${
                        isActive ? 'text-amber-400' : 'text-amber-700 group-hover:text-amber-900'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                    {typeof count === 'number' && (
                      <span
                        className={`ml-0.5 inline-flex items-center justify-center rounded-full px-2 py-0.5 text-[10px] font-bold sm:text-xs transition-colors ${
                          isActive
                            ? 'bg-white/20 text-amber-200'
                            : 'bg-amber-100 text-amber-900 group-hover:bg-amber-200/70'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="hidden shrink-0 items-center gap-2 sm:flex">
              <button
                type="button"
                aria-label="Previous products"
                onClick={() => scrollDiscovery('left')}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-900 shadow-xs transition hover:border-neutral-950 hover:bg-neutral-950 hover:text-white"
              >
                <FaChevronLeft aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next products"
                onClick={() => scrollDiscovery('right')}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-900 shadow-xs transition hover:border-neutral-950 hover:bg-neutral-950 hover:text-white"
              >
                <FaChevronRight aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            id="discover-products"
            ref={discoveryCarousel}
            onScroll={() => updateScrollIndicator(discoveryCarousel.current, setDiscoveryScroll)}
            role="tabpanel"
            aria-labelledby={`discover-tab-${activeDiscoveryTab}`}
            className="scrollbar-hide flex snap-x snap-mandatory gap-3 overflow-x-auto pb-4 sm:gap-5"
          >
            {isLoading ? (
              Array.from({ length: 4 }, (_, index) => (
                <div key={index} className="w-[72%] shrink-0 snap-start animate-pulse rounded-2xl bg-white p-3 sm:w-[calc((100%-60px)/4)]">
                  <div className="aspect-square rounded-xl bg-[#f4e8db]" />
                  <div className="mt-4 h-4 rounded bg-[#f4e8db]" />
                  <div className="mt-2 h-4 w-2/3 rounded bg-[#f4e8db]" />
                </div>
              ))
            ) : error ? (
              <p role="alert" className="w-full py-10 text-center text-sm text-red-700">{error}</p>
            ) : discoveryProducts.length > 0 ? (
              discoveryProducts.map((product) => {
                const sale = getSalePrice(product);
                return (
                  <article
                    key={product.handle}
                    data-discovery-card
                    className="relative w-[72%] shrink-0 snap-start sm:w-[calc((100%-60px)/4)]"
                  >
                    {(sale || activeDiscoveryTab === 'new') && (
                      <div className="absolute left-5 top-5 z-10 flex flex-wrap gap-1.5">
                        {sale && (
                          <span className="rounded-full bg-amber-700 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white">
                            Special price
                          </span>
                        )}
                        {activeDiscoveryTab === 'new' && (
                          <span className="rounded-full bg-neutral-950 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white">
                            New
                          </span>
                        )}
                      </div>
                    )}
                    <ProductCard product={product} tone="peach" homepage />
                  </article>
                );
              })
            ) : (
              <p className="w-full py-10 text-center text-sm text-neutral-600">More picks are on the way. Explore all products in the meantime.</p>
            )}
          </div>
          {discoveryScroll.scrollable && (
            <div aria-hidden="true" className="mt-2 sm:hidden">
              <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-amber-200/70">
                <div
                  className="absolute top-0 h-full rounded-full bg-amber-800/75 transition-[left,width] duration-75"
                  style={{
                    width: `${discoveryScroll.ratio * 100}%`,
                    left: `${discoveryScroll.offset}%`,
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="brand-showcase relative isolate overflow-hidden py-8 text-neutral-950 sm:py-10">
        <div aria-hidden="true" className="brand-showcase-glow brand-showcase-glow-one" />
        <div aria-hidden="true" className="brand-showcase-glow brand-showcase-glow-two" />
        <div className="relative z-10">
          <div className="mx-auto mb-5 flex max-w-7xl items-end justify-between gap-4 px-4 sm:mb-6 sm:px-6 lg:px-8">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-amber-800 sm:text-xs">
                Authentic Korean Skincare
              </p>
              <h2 className="mt-1 text-2xl font-medium leading-tight text-neutral-950 sm:text-3xl">
                Shop by <span className="italic text-[#8b451f]">brand</span>
              </h2>
            </div>
            <div className="hidden shrink-0 items-center gap-2 sm:flex">
              <button
                type="button"
                aria-label="Previous brands"
                onClick={() => scrollBrands('left')}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-900 shadow-xs transition hover:border-neutral-950 hover:bg-neutral-950 hover:text-white"
              >
                <FaChevronLeft aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next brands"
                onClick={() => scrollBrands('right')}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-900 shadow-xs transition hover:border-neutral-950 hover:bg-neutral-950 hover:text-white"
              >
                <FaChevronRight aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            ref={brandMarqueeRef}
            className="brand-marquee"
            aria-label="Shop by brand carousel"
            onMouseEnter={() => {
              isBrandHoveringRef.current = true;
            }}
            onMouseLeave={() => {
              isBrandHoveringRef.current = false;
            }}
            onTouchStart={() => {
              isBrandTouchingRef.current = true;
              brandPauseUntilRef.current = Date.now() + 3000;
            }}
            onTouchEnd={() => {
              isBrandTouchingRef.current = false;
              brandPauseUntilRef.current = Date.now() + 2500;
            }}
            onWheel={() => {
              brandPauseUntilRef.current = Date.now() + 2500;
            }}
            onScroll={() => {
              const container = brandMarqueeRef.current;
              if (!container) return;
              const halfWidth = container.scrollWidth / 2;
              if (halfWidth > 0 && container.scrollLeft >= halfWidth) {
                container.scrollLeft -= halfWidth;
              }
            }}
          >
            <div className="brand-marquee-track brand-marquee-track-left">
              {[false, true].map((isDuplicate) => (
                <div key={String(isDuplicate)} className="brand-marquee-group" aria-hidden={isDuplicate || undefined}>
                  {marqueeBrands.map((brand, idx) => (
                    <Link
                      key={`${brand.handle}-${idx}-${isDuplicate ? 'dup' : 'orig'}`}
                      to={`/products?brand=${encodeURIComponent(brand.vendor)}`}
                      aria-label={`Shop ${brand.name}`}
                      tabIndex={isDuplicate ? -1 : undefined}
                      className="brand-logo-tile group flex h-[88px] w-44 shrink-0 flex-col items-center justify-center rounded-2xl px-3 transition-all duration-300 hover:-translate-y-1 sm:h-[108px] sm:w-56 sm:rounded-[22px] sm:px-4"
                    >
                      <div className="flex h-10 w-full items-center justify-center sm:h-12">
                        {brand.image ? (
                          <img
                            src={brand.image}
                            alt={brand.name}
                            className="max-h-full max-w-full object-contain filter transition duration-300 group-hover:scale-105"
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <div className="flex h-8 items-center justify-center rounded-lg border border-neutral-200/80 bg-neutral-50/80 px-3 py-1 shadow-2xs transition group-hover:border-[#8b451f]/40 group-hover:bg-[#8b451f]/5">
                            <span className="font-serif text-[11px] sm:text-xs font-bold tracking-widest text-neutral-900 group-hover:text-[#8b451f]">
                              {brand.vendor}
                            </span>
                          </div>
                        )}
                      </div>
                      <span className="mt-1.5 line-clamp-1 text-center text-[11px] font-semibold tracking-wide text-neutral-800 transition-colors group-hover:text-[#8b451f] sm:text-xs">
                        {brand.name}
                      </span>
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="featured-edit relative isolate overflow-hidden py-12 sm:py-16">
        <div aria-hidden="true" className="featured-edit-glow" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative mb-7 flex flex-col gap-5 border-b border-[#dfc6ae] pb-6 sm:mb-9 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#8b451f] sm:text-xs">
                <FaStar aria-hidden="true" className="text-[10px]" />
                Loved by our community
              </p>
              <h2 className="mt-2 text-3xl font-medium leading-tight text-neutral-950 sm:text-4xl">Skincare <span className="italic text-[#8b451f]">favourites</span></h2>
              <p className="mt-2 max-w-xl text-xs leading-5 text-neutral-600 sm:text-sm">The tried-and-loved picks making everyday routines feel a little more special.</p>
            </div>
            <Link to="/products" className="group inline-flex w-fit items-center gap-3 rounded-full bg-neutral-950 px-5 py-3 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(0,0,0,0.18)] transition hover:-translate-y-0.5 hover:bg-neutral-800 sm:text-sm">
              Shop all skincare <FaArrowRight aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          {isLoading ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">{Array.from({ length: 4 }, (_, index) => <div key={index} className="aspect-[4/5] animate-pulse rounded-2xl border border-[#ead3bd] bg-[#f5e7d9]" />)}</div> : (
            <div className="relative grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
              {featuredProducts.map((product) => <ProductCard key={product.handle} product={product} tone="peach" homepage />)}
            </div>
          )}
        </div>
      </section>

      <section aria-labelledby="community-videos-heading" className="bg-[#fff8ef] px-4 py-12 text-[#2b211c] sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-7 flex flex-col gap-3 border-b border-[#2b211c]/15 pb-5 sm:mb-9 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#8b451f] sm:text-[10px]">Skin of Korea community</p>
              <h2 id="community-videos-heading" className="mt-2 text-3xl font-medium text-[#2b211c] sm:text-4xl">Real routines, <span className="italic text-[#8b451f]">real glow.</span></h2>
            </div>
            <p className="max-w-sm text-xs leading-5 text-[#2b211c]/65 sm:text-sm">A little inspiration from the people who make Skin of Korea special.</p>
          </div>
          <div className="community-video-mobile md:hidden">
            {communityVideoColumns.map((column, columnIndex) => (
              <div key={columnIndex} className="community-video-lane" aria-label={columnIndex === 0 ? 'Videos moving top to bottom' : 'Videos moving bottom to top'}>
                <div className={`community-video-track ${columnIndex === 0 ? 'community-video-track-down' : 'community-video-track-up'}`}>
                  {[false, true].map((isDuplicate) => (
                    <div key={String(isDuplicate)} className="community-video-group" aria-hidden={isDuplicate || undefined}>
                      {column.map(({ src }, videoIndex) => (
                        <figure key={src} className="overflow-hidden rounded-2xl border border-[#8b451f]/10 bg-white shadow-[0_12px_30px_rgba(80,48,28,0.12)]">
                          <LazyCommunityVideo
                            src={src}
                            label={isDuplicate ? undefined : `Skin of Korea community video ${columnIndex * 5 + videoIndex + 1}`}
                            className="pointer-events-none block aspect-[4/5] w-full object-cover"
                          />
                        </figure>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="community-video-desktop hidden md:columns-3 md:gap-4 md:block">
            {communityVideos.map(({ src, shape }, index) => (
              <figure key={src} className="mb-3 break-inside-avoid overflow-hidden rounded-2xl border border-[#8b451f]/10 bg-white shadow-[0_12px_30px_rgba(80,48,28,0.12)] sm:mb-4 sm:rounded-3xl">
                <LazyCommunityVideo
                  src={src}
                  label={`Skin of Korea community video ${index + 1}`}
                  className={`pointer-events-none block w-full ${shape} object-cover`}
                />
              </figure>
            ))}
          </div>
        </div>
      </section>

      <HomeFAQ />

    </main>
  );
};

export default HomePage;
