"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  CITIES_LIST,
  RESTAURANT_CATEGORIES,
  SIDEBAR_FOOD_TYPES,
  type RestaurantCategoryId,
} from "../../data/restaurants";
import type {
  CrawledRestaurant,
  CrawlerResponse,
} from "../../lib/crawler/types";
import Footer from "../../ui/Footer";
import useStickyMaxHeight from "../../hooks/useStickyMaxHeight";

type SortOption = "default" | "popular" | "rating" | "cheapest" | "expensive";

function toPersianDigits(num: number | string): string {
  return String(num).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

function formatPriceToman(val: number): string {
  return toPersianDigits(val.toLocaleString("en-US"));
}

function StarRow({ count }: { count: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-[#EAB308]">
      {Array.from({ length: count }).map((_, i) => (
        <svg
          key={i}
          viewBox="0 0 20 20"
          fill="currentColor"
          className="w-3.5 h-3.5"
          aria-hidden="true"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.955a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.447a1 1 0 00-.364 1.118l1.287 3.955c.3.921-.755 1.688-1.54 1.118l-3.368-2.447a1 1 0 00-1.176 0l-3.368 2.447c-.784.57-1.838-.197-1.539-1.118l1.286-3.955a1 1 0 00-.363-1.118L2.063 9.382c-.784-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.955z" />
        </svg>
      ))}
    </span>
  );
}

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState<CrawledRestaurant[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isCrawling, setIsCrawling] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [snappfoodPage, setSnappfoodPage] = useState(0);
  const [snappfoodTotal, setSnappfoodTotal] = useState(0);
  const [snappfoodHasMore, setSnappfoodHasMore] = useState(false);
  const [tapsifoodPage, setTapsifoodPage] = useState(0);
  const [tapsifoodTotal, setTapsifoodTotal] = useState(0);
  const [tapsifoodHasMore, setTapsifoodHasMore] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] =
    useState<RestaurantCategoryId>("all");
  const [selectedFoodTypes, setSelectedFoodTypes] = useState<
    Exclude<RestaurantCategoryId, "all">[]
  >([]);
  const [maxPrice, setMaxPrice] = useState<number>(3500000);
  const [minRating, setMinRating] = useState<number>(0);
  const [selectedCity, setSelectedCity] = useState<string>("همه شهرها");
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [, setCurrentPage] = useState<number>(1);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const categoryStripRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const sidebarMaxHeight = useStickyMaxHeight(sidebarRef, 16);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadingMoreRef = useRef(false);

  const markImageBroken = (id: string) => {
    setBrokenImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const fetchFromCrawler = useCallback(async (refresh = false) => {
    setIsCrawling(true);
    try {
      const res = await fetch(
        `/api/crawler/restaurants${refresh ? "?refresh=true" : ""}`,
        { cache: "no-store" }
      );
      if (!res.ok) {
        throw new Error("دریافت اطلاعات از کرالر ناموفق بود");
      }
      const data = (await res.json()) as CrawlerResponse;
      if (Array.isArray(data.restaurants)) {
        setRestaurants(data.restaurants);
      }
      setSnappfoodPage(data.snappfoodPage ?? 0);
      setSnappfoodTotal(data.snappfoodTotal ?? 0);
      setSnappfoodHasMore(Boolean(data.snappfoodHasMore));
      setTapsifoodPage(data.tapsifoodPage ?? 0);
      setTapsifoodTotal(data.tapsifoodTotal ?? 0);
      setTapsifoodHasMore(Boolean(data.tapsifoodHasMore));
      if (refresh) {
        toast.success(
          `${toPersianDigits(data.totalCount)} رستوران دریافت شد`
        );
      }
    } catch (err) {
      if (refresh) {
        toast.error(
          err instanceof Error ? err.message : "خطا در اجرای کرالر"
        );
      }
    } finally {
      setIsCrawling(false);
      setHasLoaded(true);
    }
  }, []);

  const hasMoreAny = snappfoodHasMore || tapsifoodHasMore;
  const totalExternalAvailable = snappfoodTotal + tapsifoodTotal;

  const loadMoreRestaurants = useCallback(async () => {
    if (loadingMoreRef.current || !hasMoreAny || isCrawling) return;
    loadingMoreRef.current = true;
    setIsLoadingMore(true);

    const tasks: Promise<void>[] = [];
    const newItems: CrawledRestaurant[] = [];

    if (tapsifoodHasMore) {
      const nextTfPage = tapsifoodPage + 1;
      tasks.push(
        fetch(`/api/crawler/tapsifood?page=${nextTfPage}&pageSize=12`, {
          cache: "no-store",
        })
          .then(async (res) => {
            if (!res.ok) throw new Error("خطا در دریافت از تپسی‌فود");
            const data = (await res.json()) as {
              restaurants: CrawledRestaurant[];
              total: number;
              page: number;
              hasMore: boolean;
            };
            if (Array.isArray(data.restaurants)) {
              newItems.push(...data.restaurants);
            }
            setTapsifoodPage(data.page ?? nextTfPage);
            setTapsifoodTotal(data.total ?? tapsifoodTotal);
            setTapsifoodHasMore(Boolean(data.hasMore));
          })
          .catch(() => {
            setTapsifoodHasMore(false);
          })
      );
    }

    if (snappfoodHasMore) {
      const nextSfPage = snappfoodPage + 1;
      tasks.push(
        fetch(`/api/crawler/snappfood?page=${nextSfPage}&pageSize=12`, {
          cache: "no-store",
        })
          .then(async (res) => {
            if (!res.ok) throw new Error("خطا در دریافت از اسنپ‌فود");
            const data = (await res.json()) as {
              restaurants: CrawledRestaurant[];
              total: number;
              page: number;
              hasMore: boolean;
            };
            if (Array.isArray(data.restaurants)) {
              newItems.push(...data.restaurants);
            }
            setSnappfoodPage(data.page ?? nextSfPage);
            setSnappfoodTotal(data.total ?? snappfoodTotal);
            setSnappfoodHasMore(Boolean(data.hasMore));
          })
          .catch(() => {
            setSnappfoodHasMore(false);
          })
      );
    }

    try {
      await Promise.all(tasks);
      if (newItems.length > 0) {
        setRestaurants((prev) => {
          const seen = new Set(prev.map((r) => r.slug));
          const merged = [...prev];
          for (const item of newItems) {
            if (!seen.has(item.slug)) {
              seen.add(item.slug);
              merged.push(item);
            }
          }
          return merged;
        });
      }
    } finally {
      loadingMoreRef.current = false;
      setIsLoadingMore(false);
    }
  }, [
    hasMoreAny,
    isCrawling,
    tapsifoodHasMore,
    tapsifoodPage,
    tapsifoodTotal,
    snappfoodHasMore,
    snappfoodPage,
    snappfoodTotal,
  ]);

  useEffect(() => {
    fetchFromCrawler(false);
  }, [fetchFromCrawler]);

  // Infinite scroll sentinel observer
  useEffect(() => {
    if (!hasLoaded || !hasMoreAny) return;

    const target = sentinelRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMoreRestaurants();
        }
      },
      { rootMargin: "420px" }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [hasLoaded, hasMoreAny, loadMoreRestaurants]);

  const scrollCategories = (direction: "left" | "right") => {
    const el = categoryStripRef.current;
    if (!el) return;
    const step = Math.max(260, Math.round(el.clientWidth * 0.65));
    // In RTL containers, negative left scrolls forward (toward visually left items)
    el.scrollBy({
      left: direction === "left" ? -step : step,
      behavior: "smooth",
    });
  };

  const toggleFoodType = (id: Exclude<RestaurantCategoryId, "all">) => {
    setSelectedFoodTypes((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setCurrentPage(1);
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    activeCategory !== "all" ||
    selectedFoodTypes.length > 0 ||
    maxPrice < 3500000 ||
    minRating > 0 ||
    selectedCity !== "همه شهرها";

  const resetAllFilters = () => {
    setSearchQuery("");
    setActiveCategory("all");
    setSelectedFoodTypes([]);
    setMaxPrice(3500000);
    setMinRating(0);
    setSelectedCity("همه شهرها");
    setCurrentPage(1);
  };

  const availableCities = useMemo(() => {
    const citySet = new Set<string>(CITIES_LIST);
    restaurants.forEach((r) => {
      if (r.location) citySet.add(r.location);
    });
    return Array.from(citySet);
  }, [restaurants]);

  const filteredRestaurants = useMemo(() => {
    let list = [...restaurants];

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.location.toLowerCase().includes(q) ||
          r.sourceLabel.toLowerCase().includes(q) ||
          r.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (activeCategory !== "all") {
      list = list.filter((r) => r.categories.includes(activeCategory));
    }

    if (selectedFoodTypes.length > 0) {
      list = list.filter((r) =>
        selectedFoodTypes.some((ft) => r.categories.includes(ft))
      );
    }

    if (maxPrice < 3500000) {
      list = list.filter((r) => r.avgPrice <= maxPrice);
    }

    if (minRating > 0) {
      list = list.filter((r) =>
        minRating === 5 ? r.rating >= 4.8 : r.rating >= minRating
      );
    }

    if (selectedCity !== "همه شهرها") {
      list = list.filter((r) => r.location === selectedCity);
    }

    switch (sortBy) {
      case "rating":
        list.sort((a, b) => b.rating - a.rating);
        break;
      case "cheapest":
        list.sort((a, b) => a.avgPrice - b.avgPrice);
        break;
      case "expensive":
        list.sort((a, b) => b.avgPrice - a.avgPrice);
        break;
      case "popular":
        list.sort((a, b) => b.reviewsCount - a.reviewsCount);
        break;
      case "default":
      default:
        // Preserve exact fetch/append order for infinite scroll
        break;
    }

    return list;
  }, [
    restaurants,
    searchQuery,
    activeCategory,
    selectedFoodTypes,
    maxPrice,
    minRating,
    selectedCity,
    sortBy,
  ]);

  // Show all loaded restaurants continuously for true infinite scroll
  const paginatedRestaurants = filteredRestaurants;
  const displayedCount = filteredRestaurants.length;

  // Automatically fetch up to 4 additional batches when a filter has 0 matches so far
  const autoFetchAttemptsRef = useRef(0);
  const filterKey = `${activeCategory}|${selectedFoodTypes.join(",")}|${searchQuery.trim()}`;
  const lastFilterKeyRef = useRef(filterKey);

  useEffect(() => {
    if (lastFilterKeyRef.current !== filterKey) {
      lastFilterKeyRef.current = filterKey;
      autoFetchAttemptsRef.current = 0;
    }
  }, [filterKey]);

  useEffect(() => {
    if (
      !hasLoaded ||
      isCrawling ||
      isLoadingMore ||
      !hasMoreAny ||
      !hasActiveFilters
    ) {
      return;
    }
    if (filteredRestaurants.length === 0 && autoFetchAttemptsRef.current < 4) {
      autoFetchAttemptsRef.current += 1;
      loadMoreRestaurants();
    }
  }, [
    hasLoaded,
    isCrawling,
    isLoadingMore,
    hasMoreAny,
    hasActiveFilters,
    filteredRestaurants.length,
    loadMoreRestaurants,
  ]);

  const handleApplyFilters = () => {
    setCurrentPage(1);
    setMobileFiltersOpen(false);
    toast.success("فیلترها با موفقیت اعمال شد");
  };

  const pricePercent = ((maxPrice - 100000) / (3500000 - 100000)) * 100;

  return (
    <div className="w-full min-h-screen bg-[#F7F7F2] relative overflow-x-clip flex flex-col">
      <main className="relative z-10 w-full max-w-[1320px] mx-auto px-4 sm:px-6 pt-4 sm:pt-5 flex flex-col gap-7 sm:gap-8">
        {/* ================= 1. HERO BANNER ================= */}
        <section className="relative w-full">
          {/* Protruding Basil Cluster on Bottom-Right Corner */}
          <img
            src="/styles/basil-cluster.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute -bottom-8 -right-4 lg:-bottom-10 lg:-right-5 w-28 lg:w-36 rotate-[-12deg] z-20 drop-shadow-[0_12px_18px_rgba(12,26,18,0.28)] select-none"
          />

          <div className="relative w-full min-h-[275px] sm:min-h-[310px] lg:min-h-[335px] rounded-[24px] sm:rounded-[28px] overflow-hidden bg-[#141D17] shadow-[0_20px_48px_-18px_rgba(16,42,26,0.4)] flex items-center">
            {/* Left Kebab & Saffron Rice Photo */}
            <img
              src="/styles/restaurants-hero.jpg"
              alt="تمام رستوران‌ها در یک جا"
              onError={(e) => {
                e.currentTarget.src = "/styles/slider.jpg";
              }}
              className="absolute inset-0 w-full h-full object-cover object-left"
            />

            {/* Subtle dark readability scrim only behind right-side text */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(270deg, rgba(14, 24, 18, 0.88) 0%, rgba(14, 24, 18, 0.62) 28%, rgba(14, 24, 18, 0.18) 48%, rgba(0, 0, 0, 0) 68%)",
              }}
            />

            {/* Right-Aligned RTL Hero Content */}
            <div className="relative z-10 w-full px-6 sm:px-10 lg:px-14 py-9 flex flex-col items-start text-right max-w-[660px]">
              <span className="inline-flex items-center rounded-full bg-white/[0.11] backdrop-blur-md border border-white/15 px-3.5 py-1 text-[11.5px] sm:text-xs font-medium text-[#DAE6DE]">
                طعم خوب، انتخاب بهتر
              </span>

              <h1 className="mt-4 text-[28px] sm:text-[36px] lg:text-[42px] font-extrabold text-white leading-[1.3] tracking-tight">
                تمام{" "}
                <span className="text-[#5EA872]">رستوران‌ها</span> در یک جا
              </h1>

              <p className="mt-2.5 text-[13.5px] sm:text-[15px] text-[#CFE0D5] leading-relaxed">
                جستجو، مقایسه و انتخاب بهترین رستوران‌ها در شهر خود
              </p>

              {/* Pill Search Bar */}
              <div className="mt-6 w-full max-w-[465px] rounded-full bg-white shadow-[0_12px_30px_rgba(0,0,0,0.22)] flex items-center px-3.5 py-2 gap-2.5 border border-white/80 focus-within:ring-2 focus-within:ring-[#5EA872]/60 transition-all">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="w-5 h-5 text-[#4E5A53] shrink-0"
                  aria-hidden="true"
                >
                  <circle
                    cx="11"
                    cy="11"
                    r="7"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M20 20L16.2 16.2"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>

                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="نام رستوران یا نوع غذا را جستجو کنید..."
                  className="flex-1 min-w-0 bg-transparent text-[13px] sm:text-[13.5px] text-[#1E2520] placeholder:text-[#8E9691] focus:outline-none py-1"
                />

                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="پاک کردن جستجو"
                    className="text-xs text-[#7B847E] hover:text-[#1E2520] px-1"
                  >
                    ✕
                  </button>
                )}

                <button
                  type="button"
                  aria-label="باز کردن فیلترها"
                  onClick={() => {
                    if (window.innerWidth < 1024) {
                      setMobileFiltersOpen(true);
                    } else {
                      sidebarRef.current?.scrollIntoView({
                        behavior: "smooth",
                        block: "nearest",
                      });
                    }
                  }}
                  className="w-8 h-8 rounded-full hover:bg-[#F1F3EE] text-[#3B4A41] flex items-center justify-center transition-colors shrink-0"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="w-[18px] h-[18px]"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 7H20M7 12H17M10 17H14"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 2. HORIZONTAL CATEGORY PILLS STRIP ================= */}
        <section className="w-full relative pt-1">
          <div className="flex items-center gap-3">
            {/* Right Scroll Arrow (in RTL) */}
            <button
              type="button"
              onClick={() => scrollCategories("right")}
              aria-label="دسته‌های قبلی"
              className="hidden sm:flex w-9 h-9 rounded-full bg-white border border-[#E6E6DE] shadow-sm hover:border-[#1F5337] hover:text-[#1F5337] text-[#3F4843] items-center justify-center shrink-0 transition-colors"
            >
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="w-4 h-4"
                aria-hidden="true"
              >
                <path
                  d="M6 3.5L10.5 8L6 12.5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <div
              ref={categoryStripRef}
              className="flex-1 flex items-center justify-start gap-3 sm:gap-3.5 overflow-x-auto no-scrollbar py-1.5 px-1 scroll-smooth"
            >
              {RESTAURANT_CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setActiveCategory((prev) =>
                        prev === cat.id ? "all" : cat.id
                      );
                      setCurrentPage(1);
                    }}
                    className={`group shrink-0 w-[108px] sm:w-[126px] rounded-[22px] px-3 py-3 flex flex-col items-center justify-center gap-2 transition-all duration-200 border ${
                      isActive
                        ? "bg-white border-[#1F5337] shadow-[0_10px_24px_-10px_rgba(31,83,55,0.28)] -translate-y-0.5"
                        : "bg-[#EFEFE8]/85 border-[#E6E6DD] hover:bg-white hover:border-[#C5D5C9] hover:-translate-y-0.5"
                    }`}
                  >
                    <div
                      className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden border-2 shadow-sm transition-transform duration-200 group-hover:scale-105 ${
                        isActive ? "border-[#5EA872]" : "border-white"
                      }`}
                    >
                      <img
                        src={cat.image}
                        alt={cat.label}
                        onError={(e) => {
                          e.currentTarget.src = cat.fallbackImage;
                        }}
                        className="w-full h-full object-cover scale-[1.32] transition-transform duration-200 group-hover:scale-[1.42]"
                      />
                    </div>
                    <span
                      className={`text-[12px] sm:text-[12.5px] font-semibold whitespace-nowrap ${
                        isActive ? "text-[#1F5337]" : "text-[#2E3531]"
                      }`}
                    >
                      {cat.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Left Scroll Arrow (in RTL) */}
            <button
              type="button"
              onClick={() => scrollCategories("left")}
              aria-label="دسته‌های بعدی"
              className="hidden sm:flex w-9 h-9 rounded-full bg-white border border-[#E6E6DE] shadow-sm hover:border-[#1F5337] hover:text-[#1F5337] text-[#3F4843] items-center justify-center shrink-0 transition-colors"
            >
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="w-4 h-4"
                aria-hidden="true"
              >
                <path
                  d="M10 3.5L5.5 8L10 12.5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </section>

        {/* ================= 3. SIDEBAR + RESTAURANTS GRID ================= */}
        <section className="w-full flex flex-col lg:flex-row items-start gap-6">
          {/* Mobile Filter Trigger Button */}
          <div className="flex lg:hidden w-full items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="inline-flex items-center gap-2 rounded-full bg-[#1F5337] text-white px-4 py-2 text-xs font-semibold shadow-sm"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-4 h-4"
                aria-hidden="true"
              >
                <path
                  d="M4 5H20L14 12.5V18.5L10 20V12.5L4 5Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
              </svg>
              <span>فیلترها</span>
            </button>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-xs font-medium text-[#1F5337] hover:underline"
              >
                پاک کردن فیلترها
              </button>
            )}
          </div>

          {/* RIGHT SIDEBAR (in RTL): FILTERS PANEL */}
          <aside
            ref={sidebarRef}
            style={sidebarMaxHeight ? { maxHeight: `${sidebarMaxHeight}px` } : undefined}
            className={`${
              mobileFiltersOpen ? "block" : "hidden"
            } lg:block w-full lg:w-[270px] xl:w-[280px] shrink-0 lg:sticky lg:top-24 lg:overflow-y-auto filter-sidebar-scroll rounded-[22px] bg-[#FAF9F5] border border-[#E7E7DF] p-5 shadow-[0_10px_30px_-16px_rgba(22,42,29,0.1)]`}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[#EAEAE2]">
              <div className="flex items-center gap-2 text-[#1E2520]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="w-5 h-5 text-[#1F5337]"
                  aria-hidden="true"
                >
                  <path
                    d="M4 5H20L14 12.5V18.5L10 20V12.5L4 5Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                </svg>
                <h2 className="text-[16px] font-extrabold">فیلترها</h2>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-[11.5px] font-medium text-[#3A7452] hover:text-[#1F5337] transition-colors"
                >
                  حذف همه
                </button>
              )}
            </div>

            {/* Filter 1: Food Type Checkboxes */}
            <div className="py-4 border-b border-[#EAEAE2]">
              <h3 className="text-[13.5px] font-bold text-[#1E2520] mb-3">
                نوع غذا
              </h3>
              <div className="flex flex-col gap-2.5">
                {SIDEBAR_FOOD_TYPES.map((item) => {
                  const checked = selectedFoodTypes.includes(item.id);
                  return (
                    <label
                      key={item.id}
                      className="flex items-center justify-between cursor-pointer group"
                    >
                      <span
                        className={`text-[13px] transition-colors ${
                          checked
                            ? "text-[#1F5337] font-semibold"
                            : "text-[#4D5550] group-hover:text-[#1E2520]"
                        }`}
                      >
                        {item.label}
                      </span>
                      <span
                        onClick={(e) => {
                          e.preventDefault();
                          toggleFoodType(item.id);
                        }}
                        className={`w-[18px] h-[18px] rounded-[5px] border flex items-center justify-center transition-all ${
                          checked
                            ? "bg-[#1F5337] border-[#1F5337] text-white"
                            : "bg-white border-[#CFD3CC] group-hover:border-[#5EA872]"
                        }`}
                      >
                        {checked && (
                          <svg
                            viewBox="0 0 14 14"
                            fill="none"
                            className="w-3 h-3"
                            aria-hidden="true"
                          >
                            <path
                              d="M3 7.2L5.7 10L11 4.2"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Filter 2: Price Range Slider */}
            <div className="py-4 border-b border-[#EAEAE2]">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[13.5px] font-bold text-[#1E2520]">
                  محدوده قیمت
                </h3>
                {maxPrice < 3500000 && (
                  <span className="text-[11px] font-semibold text-[#1F5337]">
                    تا {formatPriceToman(maxPrice)}
                  </span>
                )}
              </div>

              <div className="relative pt-1 pb-2">
                <div className="h-1.5 w-full rounded-full bg-[#E1E5DD] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#1F5337]"
                    style={{ width: `${pricePercent}%` }}
                  />
                </div>
                <input
                  type="range"
                  min={100000}
                  max={3500000}
                  step={100000}
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  aria-label="محدوده قیمت"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div
                  className="pointer-events-none absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#1F5337] border-2 border-white shadow-md"
                  style={{ right: `calc(${pricePercent}% - 8px)` }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#666E69] mt-1">
                <span>۱۰۰,۰۰۰ تومان</span>
                <span>+۳,۵۰۰,۰۰۰ تومان</span>
              </div>
            </div>

            {/* Filter 3: User Ratings */}
            <div className="py-4 border-b border-[#EAEAE2]">
              <h3 className="text-[13.5px] font-bold text-[#1E2520] mb-3">
                امتیاز کاربران
              </h3>
              <div className="flex flex-col gap-2">
                {[
                  { value: 5, label: "۵", stars: 5 },
                  { value: 4, label: "۴+", stars: 4 },
                  { value: 3, label: "۳+", stars: 3 },
                ].map((row) => {
                  const active = minRating === row.value;
                  return (
                    <button
                      key={row.value}
                      type="button"
                      onClick={() => {
                        setMinRating((prev) =>
                          prev === row.value ? 0 : row.value
                        );
                        setCurrentPage(1);
                      }}
                      className={`flex items-center justify-between rounded-lg px-2 py-1.5 transition-colors ${
                        active
                          ? "bg-[#EBF4EE] text-[#1F5337] font-semibold"
                          : "hover:bg-[#F1F1EA] text-[#4C544F]"
                      }`}
                    >
                      <span className="text-xs font-medium">{row.label}</span>
                      <StarRow count={row.stars} />
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setMinRating(0);
                    setCurrentPage(1);
                  }}
                  className={`flex items-center justify-between rounded-lg px-2 py-1.5 text-xs transition-colors ${
                    minRating === 0
                      ? "text-[#1F5337] font-semibold bg-[#EBF4EE]/70"
                      : "text-[#6D7570] hover:bg-[#F1F1EA]"
                  }`}
                >
                  <span>همه امتیازها</span>
                  <span>و بیشتر</span>
                </button>
              </div>
            </div>

            {/* Filter 4: Location Select */}
            <div className="py-4">
              <h3 className="text-[13.5px] font-bold text-[#1E2520] mb-3">
                موقعیت مکانی
              </h3>
              <div className="relative">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#1F5337]"
                  aria-hidden="true"
                >
                  <path
                    d="M12 21C15.5 17.4 19 14.1764 19 10.2C19 6.22355 15.866 3 12 3C8.13401 3 5 6.22355 5 10.2C5 14.1764 8.5 17.4 12 21Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <circle cx="12" cy="10" r="2.2" fill="currentColor" />
                </svg>
                <select
                  value={selectedCity}
                  onChange={(e) => {
                    setSelectedCity(e.target.value);
                    setCurrentPage(1);
                  }}
                  aria-label="انتخاب موقعیت مکانی"
                  className="w-full appearance-none rounded-xl border border-[#E2E4DC] bg-white pr-9 pl-8 py-2.5 text-[12.5px] text-[#2A312D] focus:border-[#1F5337] focus:outline-none cursor-pointer"
                >
                  {availableCities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#5D6661]"
                  aria-hidden="true"
                >
                  <path
                    d="M4 6L8 10L12 6"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>

            {/* Apply Filters CTA */}
            <button
              type="button"
              onClick={handleApplyFilters}
              className="mt-2 w-full rounded-full bg-[#1F5337] hover:bg-[#19442D] active:scale-[0.99] text-white py-3 text-[13.5px] font-semibold flex items-center justify-center gap-2 shadow-[0_8px_20px_-6px_rgba(31,83,55,0.45)] transition-all"
            >
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="w-4 h-4"
                aria-hidden="true"
              >
                <path
                  d="M3.2 8.3L6.4 11.4L12.8 4.8"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>اعمال فیلترها</span>
            </button>
          </aside>

          {/* LEFT MAIN COLUMN (in RTL): SORT BAR + GRID + INFINITE SCROLL */}
          <div className="flex-1 min-w-0 w-full flex flex-col">
            {/* Toolbar: View Switcher + Results Count + Sort Dropdown */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-3 border-b border-[#EAEAE2]/80">
              <div className="flex items-center gap-3">
                {/* Grid / List View Switcher */}
                <div className="inline-flex items-center gap-1.5 bg-white p-1 rounded-xl border border-[#E7E7DF]">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    aria-label="نمایش شبکه‌ای"
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                      viewMode === "grid"
                        ? "bg-[#1F5337] text-white shadow-sm"
                        : "text-[#6D7570] hover:text-[#1E2520]"
                    }`}
                  >
                    <svg
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="w-4 h-4"
                      aria-hidden="true"
                    >
                      <rect x="3" y="3" width="6" height="6" rx="1.4" />
                      <rect x="11" y="3" width="6" height="6" rx="1.4" />
                      <rect x="3" y="11" width="6" height="6" rx="1.4" />
                      <rect x="11" y="11" width="6" height="6" rx="1.4" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    aria-label="نمایش لیستی"
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                      viewMode === "list"
                        ? "bg-[#1F5337] text-white shadow-sm"
                        : "text-[#6D7570] hover:text-[#1E2520]"
                    }`}
                  >
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      className="w-4 h-4"
                      aria-hidden="true"
                    >
                      <path
                        d="M4 5.5H16M4 10H16M4 14.5H16"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                </div>

                <span className="text-[13px] font-medium text-[#3F4843]">
                  نمایش:{" "}
                  <strong className="font-bold text-[#1E2520]">
                    {toPersianDigits(displayedCount)}
                  </strong>{" "}
                  رستوران
                  {totalExternalAvailable > 0 && (
                    <span className="text-[11.5px] text-[#6F7872] mr-1">
                      (از بیش از{" "}
                      {toPersianDigits(
                        totalExternalAvailable +
                          restaurants.filter(
                            (r) =>
                              r.source !== "snappfood" &&
                              r.source !== "tapsifood"
                          ).length
                      )}{" "}
                      رستوران فعال)
                    </span>
                  )}
                </span>
              </div>

              {/* Sort Selector */}
              <div className="flex items-center gap-2.5">
                <span className="text-[12.5px] text-[#666F6A]">
                  مرتب‌سازی بر اساس:
                </span>
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    aria-label="مرتب‌سازی رستوران‌ها"
                    className="appearance-none rounded-xl bg-white border border-[#E5E6DE] pr-3.5 pl-8 py-2 text-[12.5px] font-medium text-[#1E2520] focus:border-[#1F5337] focus:outline-none cursor-pointer shadow-xs"
                  >
                    <option value="default">ترتیب دریافت (پیش‌فرض)</option>
                    <option value="popular">پربازدیدترین</option>
                    <option value="rating">بیشترین امتیاز</option>
                    <option value="cheapest">ارزان‌ترین</option>
                    <option value="expensive">گران‌ترین</option>
                  </select>
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#5A645E]"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 6L8 10L12 6"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* Restaurant Cards Grid or List */}
            {!hasLoaded ||
            isCrawling ||
            (paginatedRestaurants.length === 0 && isLoadingMore) ||
            (paginatedRestaurants.length === 0 &&
              hasActiveFilters &&
              hasMoreAny &&
              autoFetchAttemptsRef.current < 4) ? (
              <div className="flex flex-col gap-4">
                {hasActiveFilters && hasLoaded && (
                  <div className="flex items-center justify-center gap-2 rounded-2xl bg-white border border-[#E7E7DF] py-3 px-4 text-[12.5px] font-medium text-[#1F5337]">
                    <span className="w-3.5 h-3.5 rounded-full border-2 border-[#1F5337] border-t-transparent animate-spin" />
                    <span>
                      در حال دریافت و جستجو در رستوران‌های بیشتر برای این دسته...
                    </span>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="rounded-[20px] bg-white border border-[#ECECE4] overflow-hidden animate-pulse"
                    >
                      <div className="h-44 sm:h-48 w-full bg-[#E6E8E2]" />
                      <div className="p-4 flex flex-col gap-3">
                        <div className="h-4 w-2/3 rounded bg-[#E6E8E2]" />
                        <div className="h-3 w-1/2 rounded bg-[#ECEEE9]" />
                        <div className="flex gap-2 mt-2">
                          <div className="h-5 w-16 rounded-full bg-[#ECEEE9]" />
                          <div className="h-5 w-16 rounded-full bg-[#ECEEE9]" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : paginatedRestaurants.length === 0 ? (
              <div className="rounded-[22px] bg-white border border-[#EAEAE2] py-16 px-6 text-center flex flex-col items-center justify-center gap-3">
                <p className="text-[16px] font-bold text-[#1E2520]">
                  رستورانی با این فیلترها پیدا نشد
                </p>
                <p className="text-xs text-[#737B76]">
                  {hasMoreAny
                    ? "در رستوران‌های لودشده موردی یافت نشد. می‌توانید صفحات بیشتری را بررسی کنید یا فیلتر را تغییر دهید."
                    : "فیلترها یا عبارت جستجو را تغییر دهید تا گزینه‌های بیشتری ببینید."}
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                  {hasMoreAny && (
                    <button
                      type="button"
                      onClick={() => {
                        autoFetchAttemptsRef.current = 0;
                        loadMoreRestaurants();
                      }}
                      className="rounded-full border border-[#1F5337] text-[#1F5337] hover:bg-[#EBF4EE] px-5 py-2 text-xs font-semibold transition-colors"
                    >
                      جستجو در رستوران‌های بیشتر
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="rounded-full bg-[#1F5337] text-white px-5 py-2 text-xs font-semibold hover:bg-[#19442D] transition-colors"
                  >
                    پاک کردن فیلترها
                  </button>
                </div>
              </div>
            ) : (
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"
                    : "flex flex-col gap-4"
                }
              >
                {paginatedRestaurants.map((restaurant) => {
                  const isFav = favorites.includes(restaurant.id);
                  const isSaved = bookmarks.includes(restaurant.id);
                  const detailHref = `/restaurants/${encodeURIComponent(restaurant.slug)}`;

                  const cardImageInner =
                    restaurant.image && !brokenImages[restaurant.id] ? (
                      <img
                        src={restaurant.image}
                        alt={restaurant.name}
                        loading="lazy"
                        onError={() => markImageBroken(restaurant.id)}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#1F5337] to-[#2F6D4B] flex flex-col items-center justify-center p-4 text-center text-white/90">
                        <span className="text-[11px] font-semibold opacity-80">
                          {restaurant.sourceLabel}
                        </span>
                        <span className="mt-1 text-[14px] font-bold line-clamp-2">
                          {restaurant.name}
                        </span>
                      </div>
                    );

                  return (
                    <article
                      key={restaurant.id}
                      className={`group rounded-[20px] bg-white border border-[#ECECE4] shadow-[0_8px_24px_-12px_rgba(24,38,28,0.12)] hover:shadow-[0_18px_36px_-14px_rgba(24,38,28,0.2)] hover:-translate-y-1 transition-all duration-300 overflow-hidden ${
                        viewMode === "list"
                          ? "flex flex-col sm:flex-row"
                          : "flex flex-col"
                      }`}
                    >
                      {/* Image Area */}
                      <div
                        className={`relative overflow-hidden bg-[#EAEAE2] shrink-0 ${
                          viewMode === "list"
                            ? "h-48 sm:h-auto sm:w-64"
                            : "h-44 sm:h-48 w-full"
                        }`}
                      >
                        <Link href={detailHref} className="block w-full h-full">
                          {cardImageInner}
                        </Link>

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
                          <span>
                            {toPersianDigits(restaurant.rating.toFixed(1))}
                          </span>
                        </div>

                        {/* Bottom-Right Source Badge */}
                        <div className="absolute bottom-2.5 right-2.5 rounded-full bg-white/92 backdrop-blur-sm border border-white/60 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#1F5337] shadow-sm">
                          {restaurant.sourceLabel}
                        </div>

                        {/* Top-Left Favorite Heart Button */}
                        <button
                          type="button"
                          onClick={() => toggleFavorite(restaurant.id)}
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
                      </div>

                      {/* Card Body */}
                      <div className="p-4 flex flex-col justify-between flex-1">
                        <div>
                          <Link
                            href={detailHref}
                            className="block text-[15.5px] font-extrabold text-[#1E2520] group-hover:text-[#1F5337] transition-colors leading-snug"
                          >
                            {restaurant.name}
                          </Link>

                          <div className="mt-1.5 flex items-center justify-between gap-2 text-[12px] text-[#737B76]">
                            <div className="flex items-center gap-1 min-w-0">
                              <svg
                                viewBox="0 0 20 20"
                                fill="currentColor"
                                className="w-3.5 h-3.5 text-[#5D6B62] shrink-0"
                                aria-hidden="true"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M9.69 18.933l.003.001C9.89 19.02 10 19 10 19s.11.02.308-.066l.002-.001.006-.003.018-.008a5.741 5.741 0 00.281-.14c.186-.096.446-.24.757-.433.62-.384 1.445-.966 2.274-1.765C15.302 14.988 17 12.493 17 9A7 7 0 103 9c0 3.492 1.698 5.988 3.355 7.584a13.731 13.731 0 002.273 1.765 11.842 11.842 0 00.976.544l.062.029.018.008.006.003zM10 11.25a2.25 2.25 0 100-4.5 2.25 2.25 0 000 4.5z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              <span className="truncate">{restaurant.location}</span>
                            </div>
                            {restaurant.menuItems.length > 0 ? (
                              <span className="shrink-0 text-[11px] font-medium text-[#356247]">
                                {toPersianDigits(restaurant.menuItems.length)} آیتم منو
                              </span>
                            ) : restaurant.source === "tapsifood" ? (
                              <span className="shrink-0 text-[11px] font-medium text-[#356247]">
                                مشاهده منو
                              </span>
                            ) : (
                              <span className="shrink-0 text-[11px] font-medium text-[#356247]">
                                مشاهده اطلاعات
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Bottom Tags + Price Tier / Bookmark */}
                        <div className="mt-4 pt-2 flex items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {restaurant.tags.map((tag, idx) => (
                              <span
                                key={tag}
                                className="inline-flex items-center gap-1 rounded-full bg-[#EDF3EE] text-[#356247] text-[11px] font-medium px-2.5 py-1"
                              >
                                {idx === 0 && restaurant.featuredIcon && (
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#4E9362]" />
                                )}
                                {tag}
                              </span>
                            ))}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[12px] font-bold tracking-tight text-[#4D5851]">
                              {restaurant.priceTier}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleBookmark(restaurant.id)}
                              aria-label="ذخیره رستوران"
                              className={`p-1 rounded-md transition-colors ${
                                isSaved
                                  ? "text-[#1F5337]"
                                  : "text-[#8A928D] hover:text-[#1F5337]"
                              }`}
                            >
                              <svg
                                viewBox="0 0 20 20"
                                fill={isSaved ? "currentColor" : "none"}
                                className="w-4 h-4"
                                aria-hidden="true"
                              >
                                <path
                                  d="M5 3.5A1.5 1.5 0 016.5 2h7A1.5 1.5 0 0115 3.5v14l-5-3-5 3v-14z"
                                  stroke="currentColor"
                                  strokeWidth="1.6"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Infinite Scroll Sentinel & Load More Status */}
            {hasLoaded && (
              <div
                ref={sentinelRef}
                className="mt-8 flex flex-col items-center justify-center gap-3 py-4"
              >
                  {isLoadingMore && (
                    <div className="w-full grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-2">
                      {Array.from({ length: 3 }).map((_, idx) => (
                        <div
                          key={idx}
                          className="rounded-[20px] bg-white border border-[#ECECE4] overflow-hidden animate-pulse"
                        >
                          <div className="h-44 w-full bg-[#E6E8E2]" />
                          <div className="p-4 flex flex-col gap-3">
                            <div className="h-4 w-2/3 rounded bg-[#E6E8E2]" />
                            <div className="h-3 w-1/2 rounded bg-[#ECEEE9]" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {hasMoreAny ? (
                    <button
                      type="button"
                      onClick={loadMoreRestaurants}
                      disabled={isLoadingMore}
                      className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-[#1F5337] hover:text-white text-[#1F5337] border border-[#1F5337]/30 px-6 py-2.5 text-[12.5px] font-semibold shadow-sm transition-all disabled:opacity-60"
                    >
                      {isLoadingMore ? (
                        <>
                          <span className="w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin" />
                          <span>در حال دریافت رستوران‌های بیشتر...</span>
                        </>
                      ) : (
                        <span>
                          بارگذاری رستوران‌های بیشتر (
                          {toPersianDigits(
                            Math.max(
                              0,
                              totalExternalAvailable -
                                restaurants.filter(
                                  (r) =>
                                    r.source === "snappfood" ||
                                    r.source === "tapsifood"
                                ).length
                            )
                          )}{" "}
                          مورد باقی‌مانده)
                        </span>
                      )}
                    </button>
                  ) : (
                    totalExternalAvailable > 0 && (
                      <p className="text-[12px] text-[#7B837E]">
                        همه رستوران‌های موجود دریافت و نمایش داده شدند.
                      </p>
                    )
                  )}
                </div>
              )}
          </div>
        </section>

        {/* ================= 4. BOTTOM PROMO BANNER ================= */}
        <section className="relative w-full pt-4 pb-2">
          {/* Protruding Fresh Basil Leaves on Top-Right Edge */}
          <img
            src="/styles/basil-cluster.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -top-5 -right-2 sm:-top-7 sm:-right-4 w-24 sm:w-32 rotate-[12deg] z-20 drop-shadow-[0_10px_14px_rgba(12,26,18,0.28)] select-none"
          />

          <div className="relative rounded-[24px] sm:rounded-[26px] overflow-hidden min-h-[155px] sm:min-h-[175px] bg-[#162C1E] shadow-[0_18px_40px_-16px_rgba(18,38,24,0.26)] flex items-center">
            {/* Soft Tabletop & Ambience Background Image */}
            <img
              src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1300&h=400&fit=crop&q=80"
              alt=""
              aria-hidden="true"
              onError={(e) => {
                e.currentTarget.src = "/styles/introduction.jpg";
              }}
              className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
            />

            {/* Split Editorial Gradient: Dark Forest on Right -> Soft Warm Center -> Sage Botanical on Left */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(270deg, #162E1F 0%, rgba(22, 46, 31, 0.94) 38%, rgba(44, 72, 54, 0.55) 62%, rgba(167, 193, 169, 0.88) 85%, rgba(196, 214, 195, 0.96) 100%)",
              }}
            />

            {/* Left Decorative Botanical Leaf Silhouette */}
            <svg
              aria-hidden="true"
              viewBox="0 0 180 200"
              fill="none"
              className="pointer-events-none hidden sm:block absolute bottom-0 left-0 h-full w-36 opacity-50"
            >
              <path
                d="M10 200C18 140 50 92 102 68C94 124 62 174 10 200Z"
                fill="#2F5B3C"
              />
              <path
                d="M0 135C22 102 52 80 86 72C68 106 38 130 0 135Z"
                fill="#447A53"
              />
            </svg>

            {/* Content Row */}
            <div className="relative z-10 w-full px-6 sm:px-10 lg:px-12 py-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              {/* Right Side (in RTL): CTA Arrow + Headline */}
              <div className="flex items-center gap-4 sm:gap-5">
                <Link
                  href="/branch-menu/mainfood"
                  aria-label="مشاهده منو و سفارش"
                  className="w-11 h-11 rounded-full bg-[#C6D9C8] hover:bg-white text-[#162E1F] flex items-center justify-center shrink-0 shadow-md transition-all hover:scale-105"
                >
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    className="w-4 h-4"
                    aria-hidden="true"
                  >
                    <path
                      d="M6 3.5L10.5 8L6 12.5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>

                <div>
                  <h2 className="text-[19px] sm:text-[23px] font-extrabold text-white leading-snug">
                    تجربه‌ی لذت‌بخش غذا، در ایران خانه
                  </h2>
                  <p className="mt-1 text-[12.5px] sm:text-[13.5px] text-[#CFE0D4]">
                    بهترین رستوران‌ها، با بهترین کیفیت و قیمت
                  </p>
                </div>
              </div>

              {/* Left Side (in RTL): Editorial Brand Signature */}
              <div className="hidden md:flex flex-col items-end text-left pl-4">
                <span className="text-[26px] font-black text-[#1B3A26] tracking-tight leading-none">
                  ایران خانه
                </span>
                <span className="mt-1.5 text-[12.5px] font-semibold text-[#234730]">
                  همیشه در کنار شماست...
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
