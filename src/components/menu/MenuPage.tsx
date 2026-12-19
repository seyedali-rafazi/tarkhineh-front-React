"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type {
  RealMenuCategoryId,
  RealMenuDish,
} from "../../app/api/crawler/menu/route";
import Footer from "../../ui/Footer";

function toPersianDigits(num: number | string): string {
  return String(num).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

function formatToman(price: number): string {
  return `${toPersianDigits(price.toLocaleString("en-US"))} تومان`;
}

/* ==================== Category & Section Icons ==================== */
function AllItemsIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="6" y="6" width="20" height="20" rx="5" fill="#C7E2CD" stroke="#1E4D32" strokeWidth="1.7" />
      <rect x="10.5" y="10.5" width="4.5" height="4.5" rx="1" fill="#1E4D32" />
      <rect x="17" y="10.5" width="4.5" height="4.5" rx="1" fill="#4E9362" />
      <rect x="10.5" y="17" width="4.5" height="4.5" rx="1" fill="#4E9362" />
      <rect x="17" y="17" width="4.5" height="4.5" rx="1" fill="#1E4D32" />
    </svg>
  );
}

function ClocheCategoryIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="16" cy="9" r="2" fill="#5D9A6D" stroke="#22372A" strokeWidth="1.4" />
      <path d="M6 21C6 15.2 10.5 11 16 11C21.5 11 26 15.2 26 21H6Z" fill="#C9D3CB" stroke="#22372A" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M4 23.5H28" stroke="#22372A" strokeWidth="2" strokeLinecap="round" />
      <path d="M10.5 17C11.4 15 13 13.8 14.8 13.4" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function PizzaCategoryIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M16 5L26 24.5C19.8 27 12.2 27 6 24.5L16 5Z" fill="#F4C160" stroke="#2B2F2C" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M6.8 22.8C12.6 25 19.4 25 25.2 22.8" stroke="#D97B38" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="15" cy="14" r="1.7" fill="#C84636" />
      <circle cx="19" cy="19" r="1.7" fill="#C84636" />
      <circle cx="12.5" cy="19.5" r="1.4" fill="#4C8B5C" />
    </svg>
  );
}

function BurgerCategoryIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M6.5 15.5C6.5 10.5 10.7 8 16 8C21.3 8 25.5 10.5 25.5 15.5H6.5Z" fill="#E39B4B" stroke="#2B2F2C" strokeWidth="1.5" />
      <path d="M5.5 18.2H26.5" stroke="#539864" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="6" y="19.2" width="20" height="3.2" rx="1.5" fill="#7A4427" />
      <path d="M7 22.5H25V23.8C25 24.8 24.1 25.5 23 25.5H9C7.9 25.5 7 24.8 7 23.8V22.5Z" fill="#E39B4B" stroke="#2B2F2C" strokeWidth="1.4" />
    </svg>
  );
}

function PastaCategoryIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M6 19.5H26C25.2 23.2 21.2 25.5 16 25.5C10.8 25.5 6.8 23.2 6 19.5Z" fill="#E8ECE6" stroke="#2B2F2C" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M8.5 19C9.5 13.8 12.6 11.5 16 11.5C19.4 11.5 22.5 13.8 23.5 19" fill="#F0B94D" stroke="#2B2F2C" strokeWidth="1.5" />
      <circle cx="14" cy="15.5" r="1.5" fill="#C94534" />
      <circle cx="18.5" cy="16" r="1.4" fill="#4D8F5E" />
    </svg>
  );
}

function CakeCategoryIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M7 15.5L22 9.5L25 15.5V24H7V15.5Z" fill="#E59A6E" stroke="#2B2F2C" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M7 19.5H25" stroke="#FFF6EE" strokeWidth="2.2" />
      <circle cx="16" cy="9.2" r="2.2" fill="#D14343" stroke="#2B2F2C" strokeWidth="1.2" />
    </svg>
  );
}

function DrinkCategoryIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M18.5 5L16.5 11" stroke="#2B2F2C" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M9.5 11H22.5L20.8 25H11.2L9.5 11Z" fill="#77B987" stroke="#2B2F2C" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M8 11H24" stroke="#2B2F2C" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M11 16H21" stroke="#E4F4E7" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function SaladCategoryIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M6.5 18H25.5C24.8 22.4 21 25 16 25C11 25 7.2 22.4 6.5 18Z" fill="#5D9B6E" stroke="#2B2F2C" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="12" cy="14.5" r="2.8" fill="#7AC08A" stroke="#2B2F2C" strokeWidth="1.3" />
      <circle cx="16.5" cy="13.5" r="2.6" fill="#E15847" stroke="#2B2F2C" strokeWidth="1.3" />
      <circle cx="20.5" cy="15" r="2.5" fill="#F2BE54" stroke="#2B2F2C" strokeWidth="1.3" />
    </svg>
  );
}

const MENU_CATEGORIES: {
  id: RealMenuCategoryId;
  label: string;
  href: string;
  image: string;
  fallbackImage: string;
  isLocalFull?: boolean;
  Icon: React.FC<{ className?: string }>;
}[] = [
  {
    id: "all",
    label: "همه موارد",
    href: "/branch-menu",
    image: "/images/categories/international.jpg",
    fallbackImage: "/images/categories/international.jpg",
    Icon: AllItemsIcon,
  },
  {
    id: "main",
    label: "غذاهای اصلی",
    href: "/branch-menu/mainfood",
    image: "/images/categories/kebab.jpg",
    fallbackImage: "/images/categories/persian.jpg",
    Icon: ClocheCategoryIcon,
  },
  {
    id: "pizza",
    label: "پیتزا",
    href: "/branch-menu/category/pizza",
    image: "/images/categories/pizza.jpg",
    fallbackImage: "/images/categories/pizza.jpg",
    Icon: PizzaCategoryIcon,
  },
  {
    id: "burger",
    label: "برگر",
    href: "/branch-menu/category/burger",
    image: "/images/categories/burger.jpg",
    fallbackImage: "/images/categories/burger.jpg",
    Icon: BurgerCategoryIcon,
  },
  {
    id: "pasta",
    label: "پاستا",
    href: "/branch-menu/category/pasta",
    image: "/images/categories/italian.jpg",
    fallbackImage: "/images/categories/italian.jpg",
    Icon: PastaCategoryIcon,
  },
  {
    id: "dessert",
    label: "دسر و شیرینی",
    href: "/branch-menu/dessert",
    image: "/images/categories/cafe.jpg",
    fallbackImage: "/styles/deser.png",
    Icon: CakeCategoryIcon,
  },
  {
    id: "drink",
    label: "نوشیدنی‌ها",
    href: "/branch-menu/drink",
    image: "/images/categories/drink.jpg",
    fallbackImage: "/images/categories/cafe.jpg",
    Icon: DrinkCategoryIcon,
  },
  {
    id: "appetizer",
    label: "پیش‌غذاها",
    href: "/branch-menu/appetizer",
    image: "/images/categories/salad.jpg",
    fallbackImage: "/images/categories/mediterranean.jpg",
    Icon: SaladCategoryIcon,
  },
];

interface FoodCardProps {
  item: RealMenuDish;
  isFav: boolean;
  onToggleFav: (id: string) => void;
  broken: boolean;
  onImageError: (id: string) => void;
}

function FoodCard({
  item,
  isFav,
  onToggleFav,
  broken,
  onImageError,
}: FoodCardProps) {
  return (
    <a
      href={item.orderUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group rounded-[20px] bg-white border border-[#ECECE4] shadow-[0_8px_24px_-12px_rgba(24,38,28,0.12)] hover:shadow-[0_18px_36px_-14px_rgba(24,38,28,0.2)] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col"
    >
      {/* Food Image */}
      <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-[#EAEAE2]">
        {item.image && !broken ? (
          <img
            src={item.image}
            alt={item.name}
            loading="lazy"
            onError={() => onImageError(item.id)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#285A3F] to-[#1A3D2A] flex items-center justify-center p-4 text-center text-white/90 text-[13px] font-bold">
            {item.name}
          </div>
        )}

        {/* Top-Right Rating Pill */}
        <div className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#151F18]/75 backdrop-blur-sm px-2.5 py-1 text-[11.5px] font-bold text-white shadow-sm">
          <svg
            viewBox="0 0 20 20"
            fill="currentColor"
            className="w-3.5 h-3.5 text-[#FACC15]"
            aria-hidden="true"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.955a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.447a1 1 0 00-.364 1.118l1.287 3.955c.3.921-.755 1.688-1.54 1.118l-3.368-2.447a1 1 0 00-1.176 0l-3.368 2.447c-.784.57-1.838-.197-1.539-1.118l1.286-3.955a1 1 0 00-.363-1.118L2.063 9.382c-.784-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.955z" />
          </svg>
          <span>{toPersianDigits(item.rating.toFixed(1))}</span>
        </div>

        {/* Bottom-Right Source Badge */}
        <div className="absolute bottom-2.5 right-2.5 rounded-full bg-white/92 backdrop-blur-sm px-2.5 py-0.5 text-[10.5px] font-semibold text-[#1F5337] shadow-sm">
          {item.sourceLabel}
        </div>

        {/* Top-Left Favorite Heart Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleFav(item.id);
          }}
          aria-label="افزودن به علاقه‌مندی‌ها"
          className={`absolute top-3 left-3 w-8 h-8 rounded-full backdrop-blur-sm flex items-center justify-center transition-all duration-200 ${
            isFav
              ? "bg-[#1F5337] text-white shadow-sm"
              : "bg-[#151F18]/55 text-white hover:bg-[#151F18]/80"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            fill={isFav ? "currentColor" : "none"}
            className="w-4 h-4"
            aria-hidden="true"
          >
            <path
              d="M12 20.5C12 20.5 4 15.2 4 9.5C4 6.8 6.1 4.8 8.6 4.8C10.2 4.8 11.4 5.7 12 6.8C12.6 5.7 13.8 4.8 15.4 4.8C17.9 4.8 20 6.8 20 9.5C20 15.2 12 20.5 12 20.5Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {item.discountPercentage && item.discountPercentage > 0 ? (
          <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#1F5337] px-2 py-0.5 text-[10.5px] font-bold text-white shadow-sm">
            {toPersianDigits(item.discountPercentage)}٪ تخفیف
          </span>
        ) : null}
      </div>

      {/* Card Body */}
      <div className="p-4 flex flex-col justify-between flex-1">
        <div>
          <h3 className="block text-[15px] font-extrabold text-[#1E2520] group-hover:text-[#1F5337] transition-colors leading-snug line-clamp-1">
            {item.name}
          </h3>
          <p className="mt-1 text-[12px] text-[#7A827D] line-clamp-1">
            {item.restaurant}
          </p>
        </div>

        {/* Bottom Price Pill + Redirect Arrow */}
        <div className="mt-4 pt-1 flex items-center justify-between gap-2">
          <div className="flex flex-col leading-tight">
            {item.originalPrice && item.originalPrice > item.price ? (
              <span className="text-[10.5px] text-[#9CA3AF] line-through">
                {formatToman(item.originalPrice)}
              </span>
            ) : null}
            <span className="inline-flex items-center rounded-lg bg-[#EDF4EE] text-[#1F5337] text-[12px] font-bold px-2.5 py-1">
              {formatToman(item.price)}
            </span>
          </div>

          <span
            aria-label={`سفارش ${item.name} در سایت ${item.sourceLabel}`}
            className="w-8 h-8 rounded-full bg-[#F2F3ED] group-hover:bg-[#1F5337] text-[#33443A] group-hover:text-white flex items-center justify-center transition-all duration-200 shrink-0"
          >
            <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5" aria-hidden="true">
              <path
                d="M5 11L11 5M11 5H6.5M11 5V9.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>
      </div>
    </a>
  );
}

function MenuSkeletonGrid({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-[20px] bg-white border border-[#ECECE4] overflow-hidden animate-pulse"
        >
          <div className="h-44 sm:h-48 w-full bg-[#E6E8E2]" />
          <div className="p-4 flex flex-col gap-3">
            <div className="h-4 w-3/4 rounded bg-[#E6E8E2]" />
            <div className="h-3 w-1/2 rounded bg-[#ECEEE9]" />
            <div className="flex justify-between items-center mt-2">
              <div className="h-7 w-24 rounded-lg bg-[#ECEEE9]" />
              <div className="h-8 w-8 rounded-full bg-[#ECEEE9]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

interface MenuPageProps {
  initialCategory?: RealMenuCategoryId;
}

export default function MenuPage({ initialCategory = "all" }: MenuPageProps) {
  const [items, setItems] = useState<RealMenuDish[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [totalAvailable, setTotalAvailable] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const categoryStripRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadingMoreRef = useRef(false);

  const isAllView = initialCategory === "all";

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setItems([]);
    setPage(0);
    setHasMore(false);
    setTotalAvailable(0);
    const url = isAllView
      ? "/api/crawler/menu?category=all&page=0"
      : `/api/crawler/menu?category=${encodeURIComponent(initialCategory)}&page=0&pageSize=16`;

    fetch(url, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : Promise.reject(res)))
      .then(
        (data: {
          items?: RealMenuDish[];
          page?: number;
          hasMore?: boolean;
          total?: number;
        }) => {
          if (!active) return;
          setItems(Array.isArray(data.items) ? data.items : []);
          setPage(data.page ?? 0);
          setHasMore(Boolean(data.hasMore));
          setTotalAvailable(data.total ?? 0);
        }
      )
      .catch(() => {
        if (!active) return;
        setItems([]);
        setHasMore(false);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialCategory, isAllView]);

  const loadMoreItems = useCallback(async () => {
    if (isAllView || loadingMoreRef.current || !hasMore || isLoading) return;
    loadingMoreRef.current = true;
    setIsLoadingMore(true);
    const nextPage = page + 1;
    try {
      const res = await fetch(
        `/api/crawler/menu?category=${encodeURIComponent(initialCategory)}&page=${nextPage}&pageSize=16`,
        { cache: "no-store" }
      );
      if (!res.ok) throw new Error("fetch failed");
      const data = (await res.json()) as {
        items?: RealMenuDish[];
        page?: number;
        hasMore?: boolean;
        total?: number;
      };
      if (Array.isArray(data.items) && data.items.length > 0) {
        setItems((prev) => {
          const seen = new Set(prev.map((d) => d.id));
          const merged = [...prev];
          for (const dish of data.items!) {
            if (!seen.has(dish.id)) {
              seen.add(dish.id);
              merged.push(dish);
            }
          }
          return merged;
        });
      }
      setPage(data.page ?? nextPage);
      setHasMore(Boolean(data.hasMore));
      if (typeof data.total === "number") {
        setTotalAvailable(data.total);
      }
    } catch {
      setHasMore(false);
    } finally {
      loadingMoreRef.current = false;
      setIsLoadingMore(false);
    }
  }, [isAllView, hasMore, isLoading, page, initialCategory]);

  // Infinite scroll sentinel on category pages
  useEffect(() => {
    if (isAllView || isLoading || !hasMore) return;
    const target = sentinelRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMoreItems();
        }
      },
      { rootMargin: "420px" }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [isAllView, isLoading, hasMore, loadMoreItems]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleImageError = (id: string) => {
    setBrokenImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const scrollCategories = (direction: "left" | "right") => {
    const el = categoryStripRef.current;
    if (!el) return;
    const step = Math.max(240, Math.round(el.clientWidth * 0.65));
    el.scrollBy({
      left: direction === "left" ? -step : step,
      behavior: "smooth",
    });
  };

  const mainItems = useMemo(
    () => items.filter((i) => i.section === "main").slice(0, 4),
    [items]
  );
  const appetizerItems = useMemo(
    () => items.filter((i) => i.section === "appetizer").slice(0, 4),
    [items]
  );
  const dessertItems = useMemo(
    () => items.filter((i) => i.section === "dessert").slice(0, 4),
    [items]
  );
  const drinkItems = useMemo(
    () => items.filter((i) => i.section === "drink").slice(0, 4),
    [items]
  );

  const activeCategoryMeta = MENU_CATEGORIES.find(
    (c) => c.id === initialCategory
  );

  const filteredCategoryItems = useMemo(() => {
    if (isAllView) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.restaurant.toLowerCase().includes(q) ||
        item.sourceLabel.toLowerCase().includes(q)
    );
  }, [isAllView, items, searchQuery]);

  const sections = [
    {
      key: "main",
      title: "غذاهای اصلی",
      href: "/branch-menu/mainfood",
      Icon: ClocheCategoryIcon,
      list: mainItems,
    },
    {
      key: "appetizer",
      title: "پیش‌غذاها",
      href: "/branch-menu/appetizer",
      Icon: SaladCategoryIcon,
      list: appetizerItems,
    },
    {
      key: "dessert",
      title: "دسرها",
      href: "/branch-menu/dessert",
      Icon: CakeCategoryIcon,
      list: dessertItems,
    },
    {
      key: "drink",
      title: "نوشیدنی‌ها",
      href: "/branch-menu/drink",
      Icon: DrinkCategoryIcon,
      list: drinkItems,
    },
  ];

  return (
    <div className="w-full min-h-screen bg-[#F7F7F2] relative overflow-x-clip flex flex-col">
      <main className="relative z-10 w-full max-w-[1320px] mx-auto px-4 sm:px-6 pt-4 sm:pt-5 flex flex-col gap-8">
        {/* ================= 1. HERO BANNER ================= */}
        {isAllView ? (
          <section className="w-full">
            <div className="relative w-full min-h-[260px] sm:min-h-[300px] lg:min-h-[325px] rounded-[24px] sm:rounded-[28px] overflow-hidden bg-[#141D17] shadow-[0_20px_48px_-18px_rgba(16,42,26,0.4)] flex items-center">
              <img
                src="/styles/menu-hero.jpg"
                alt="طعم لذت‌بخش در هر لقمه"
                onError={(e) => {
                  e.currentTarget.src = "/styles/slider.jpg";
                }}
                className="absolute inset-0 w-full h-full object-cover object-left"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(270deg, rgba(14, 24, 18, 0.88) 0%, rgba(14, 24, 18, 0.62) 28%, rgba(14, 24, 18, 0.18) 48%, rgba(0, 0, 0, 0) 68%)",
                }}
              />
              <div className="relative z-10 w-full px-6 sm:px-10 lg:px-14 py-9 flex flex-col items-start text-right max-w-[650px]">
                <span className="text-[13px] sm:text-[14.5px] font-medium text-[#D6E4DB]">
                  منوی متنوع و وسوسه‌انگیز
                </span>
                <h1 className="mt-2.5 text-[28px] sm:text-[38px] lg:text-[44px] font-extrabold text-white leading-[1.3] tracking-tight">
                  طعم لذت‌بخش در <span className="text-[#5EA872]">هر لقمه</span>
                </h1>
                <p className="mt-3 text-[13.5px] sm:text-[15px] text-[#CBE0D2] leading-relaxed">
                  از غذاهای اصیل ایرانی تا محبوب‌ترین غذاهای بین‌المللی
                </p>
                <Link
                  href="/restaurants"
                  className="mt-6 group inline-flex items-center gap-3 rounded-full border border-white/40 bg-white/[0.06] hover:bg-[#5EA872] hover:border-[#5EA872] px-6 py-2.5 text-[13.5px] font-semibold text-white transition-all duration-200 shadow-sm"
                >
                  <span>مشاهده رستوران‌ها</span>
                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-200"
                    aria-hidden="true"
                  >
                    <path
                      d="M15 10H5M5 10L9.2 5.8M5 10L9.2 14.2"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>
              </div>
            </div>
          </section>
        ) : null}

        {/* ================= 2. CATEGORY ICONS STRIP ================= */}
        <section className="w-full relative">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollCategories("right")}
              aria-label="دسته‌های قبلی"
              className="hidden sm:flex w-9 h-9 rounded-full bg-white border border-[#E6E6DE] shadow-sm hover:border-[#1F5337] hover:text-[#1F5337] text-[#3F4843] items-center justify-center shrink-0 transition-colors"
            >
              <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4" aria-hidden="true">
                <path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <div
              ref={categoryStripRef}
              className="flex-1 flex items-center justify-start lg:justify-between gap-3 sm:gap-3.5 overflow-x-auto no-scrollbar py-1.5 px-1 scroll-smooth"
            >
              {MENU_CATEGORIES.map(
                ({ id, label, href, image, fallbackImage, isLocalFull }) => {
                  const isActive = initialCategory === id;
                  return (
                    <Link
                      key={id}
                      href={href}
                      className={`group shrink-0 w-[108px] sm:w-[126px] rounded-[22px] px-3 py-3 flex flex-col items-center justify-center gap-2 transition-all duration-200 border ${
                        isActive
                          ? "bg-white border-[#1F5337] shadow-[0_10px_24px_-10px_rgba(31,83,55,0.28)] -translate-y-0.5"
                          : "bg-[#EFEFE8]/85 border-[#E6E6DD] hover:bg-white hover:border-[#C5D5C9] hover:-translate-y-0.5"
                      }`}
                    >
                      <div
                        className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden border-2 shadow-sm bg-[#F4F4EE] transition-transform duration-200 group-hover:scale-105 ${
                          isActive ? "border-[#5EA872]" : "border-white"
                        }`}
                      >
                        <img
                          src={image}
                          alt={label}
                          onError={(e) => {
                            e.currentTarget.src = fallbackImage;
                          }}
                          className={`w-full h-full object-cover transition-transform duration-200 ${
                            isLocalFull
                              ? "scale-100"
                              : "scale-[1.32] group-hover:scale-[1.42]"
                          }`}
                        />
                      </div>
                      <span
                        className={`text-[12px] sm:text-[12.5px] font-semibold whitespace-nowrap ${
                          isActive ? "text-[#1F5337]" : "text-[#2E3531]"
                        }`}
                      >
                        {label}
                      </span>
                    </Link>
                  );
                }
              )}
            </div>

            <button
              type="button"
              onClick={() => scrollCategories("left")}
              aria-label="دسته‌های بعدی"
              className="hidden sm:flex w-9 h-9 rounded-full bg-white border border-[#E6E6DE] shadow-sm hover:border-[#1F5337] hover:text-[#1F5337] text-[#3F4843] items-center justify-center shrink-0 transition-colors"
            >
              <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4" aria-hidden="true">
                <path d="M10 3.5L5.5 8L10 12.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </section>

        {/* ================= 3. FOOD SECTIONS ================= */}
        {isAllView ? (
          <div className="flex flex-col gap-10">
            {sections.map((section) => {
              if (!isLoading && section.list.length === 0) return null;
              return (
                <section key={section.key} className="w-full">
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <div className="flex items-center gap-2.5">
                      <section.Icon className="w-8 h-8" />
                      <div>
                        <h2 className="text-[20px] sm:text-[22px] font-extrabold text-[#1E2520]">
                          {section.title}
                        </h2>
                        <span className="block w-10 h-[2.5px] rounded-full bg-[#5EA872] mt-1" />
                      </div>
                    </div>

                    <Link
                      href={section.href}
                      className="group inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#3C4A41] hover:text-[#1F5337] transition-colors"
                    >
                      <span>مشاهده همه</span>
                      <svg
                        viewBox="0 0 20 20"
                        fill="none"
                        className="w-4 h-4 group-hover:-translate-x-1 transition-transform"
                        aria-hidden="true"
                      >
                        <path
                          d="M15 10H5M5 10L9.2 5.8M5 10L9.2 14.2"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </Link>
                  </div>

                  {isLoading ? (
                    <MenuSkeletonGrid count={4} />
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                      {section.list.map((item) => (
                        <FoodCard
                          key={item.id}
                          item={item}
                          isFav={favorites.includes(item.id)}
                          onToggleFav={toggleFavorite}
                          broken={Boolean(brokenImages[item.id])}
                          onImageError={handleImageError}
                        />
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        ) : (
          /* Dedicated Full Category Page */
          <section className="w-full pb-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                {activeCategoryMeta && (
                  <activeCategoryMeta.Icon className="w-9 h-9" />
                )}
                <div>
                  <h1 className="text-[22px] sm:text-[26px] font-extrabold text-[#1E2520]">
                    {activeCategoryMeta?.label}
                  </h1>
                  <p className="text-[12.5px] text-[#6B746F] mt-0.5">
                    {isLoading
                      ? "در حال دریافت غذاها از تپسی‌فود..."
                      : `${toPersianDigits(filteredCategoryItems.length)} آیتم واقعی نمایش داده شده${
                          totalAvailable > filteredCategoryItems.length
                            ? ` (از ${toPersianDigits(totalAvailable)} مورد)`
                            : ""
                        }`}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="جستجو در نام غذا یا رستوران..."
                  className="w-full sm:w-[250px] rounded-full bg-white border border-[#E2E5DC] px-4 py-2 text-[12.5px] text-[#1E2520] placeholder:text-[#8E9691] focus:border-[#1F5337] focus:outline-none shadow-sm"
                />
                <Link
                  href="/branch-menu"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E2E5DC] px-4 py-2 text-[12.5px] font-semibold text-[#1F5337] hover:bg-[#EDF4EE] transition-colors shrink-0"
                >
                  <span>بازگشت به منو</span>
                </Link>
              </div>
            </div>

            {isLoading ? (
              <MenuSkeletonGrid count={8} />
            ) : filteredCategoryItems.length === 0 ? (
              <div className="rounded-[22px] bg-white border border-[#EAEAE2] py-16 px-6 text-center flex flex-col items-center gap-3">
                <p className="text-[16px] font-bold text-[#1E2520]">
                  غذایی در این دسته‌بندی پیدا نشد
                </p>
                <Link
                  href="/branch-menu"
                  className="mt-1 rounded-full bg-[#1F5337] text-white px-5 py-2 text-xs font-semibold hover:bg-[#19442D] transition-colors"
                >
                  بازگشت به همه دسته‌ها
                </Link>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {filteredCategoryItems.map((item) => (
                    <FoodCard
                      key={item.id}
                      item={item}
                      isFav={favorites.includes(item.id)}
                      onToggleFav={toggleFavorite}
                      broken={Boolean(brokenImages[item.id])}
                      onImageError={handleImageError}
                    />
                  ))}
                </div>

                {/* Infinite Scroll Sentinel & Load More Button */}
                <div
                  ref={sentinelRef}
                  className="mt-8 flex flex-col items-center justify-center gap-3 py-4"
                >
                  {isLoadingMore && <MenuSkeletonGrid count={4} />}
                  {hasMore ? (
                    <button
                      type="button"
                      onClick={loadMoreItems}
                      disabled={isLoadingMore}
                      className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-[#1F5337] hover:text-white text-[#1F5337] border border-[#1F5337]/30 px-6 py-2.5 text-[12.5px] font-semibold shadow-sm transition-all disabled:opacity-60"
                    >
                      {isLoadingMore ? (
                        <>
                          <span className="w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin" />
                          <span>در حال دریافت آیتم‌های بیشتر...</span>
                        </>
                      ) : (
                        <span>بارگذاری آیتم‌های بیشتر از تپسی‌فود</span>
                      )}
                    </button>
                  ) : (
                    filteredCategoryItems.length > 0 && (
                      <p className="text-[12px] text-[#7B837E]">
                        همه آیتم‌های موجود نمایش داده شدند.
                      </p>
                    )
                  )}
                </div>
              </>
            )}
          </section>
        )}

        {/* ================= 4. BOTTOM PROMO BANNER ================= */}
        {isAllView ? (
          <section className="w-full pt-2 pb-2">
            <div className="relative rounded-[24px] sm:rounded-[26px] overflow-hidden min-h-[165px] sm:min-h-[190px] bg-[#152B1D] shadow-[0_18px_42px_-16px_rgba(18,38,24,0.3)] flex items-center">
              <img
                src="/images/categories/salad.jpg"
                alt="تجربه‌ای متفاوت از طعم لذیذ غذاها"
                className="absolute inset-0 w-full h-full object-cover object-left"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(270deg, #162E1F 0%, rgba(22, 46, 31, 0.96) 40%, rgba(22, 46, 31, 0.72) 58%, rgba(22, 46, 31, 0.12) 82%, rgba(12, 24, 16, 0.08) 100%)",
                }}
              />
              <div className="relative z-10 w-full px-6 sm:px-10 lg:px-12 py-8 flex flex-col items-start text-right max-w-[540px]">
                <h2 className="text-[20px] sm:text-[25px] font-extrabold text-white leading-snug">
                  تجربه‌ای متفاوت از طعم لذیذ غذاها
                </h2>
                <p className="mt-2 text-[13px] sm:text-[14px] text-[#CFE0D4]">
                  با بهترین رستوران‌های شهر در کنار شما هستیم...
                </p>
                <Link
                  href="/restaurants"
                  className="mt-5 group inline-flex items-center gap-2.5 rounded-full bg-[#F3F5EF] hover:bg-white text-[#163020] font-bold px-6 py-2.5 text-[13.5px] shadow-md transition-all duration-200"
                >
                  <span>شروع سفارش</span>
                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    className="w-4 h-4 group-hover:-translate-x-1 transition-transform"
                    aria-hidden="true"
                  >
                    <path
                      d="M15 10H5M5 10L9.2 5.8M5 10L9.2 14.2"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>
              </div>
            </div>
          </section>
        ) : null}
      </main>

      <Footer />
    </div>
  );
}
