"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import Footer from "../../ui/Footer";
import {
  DEFAULT_LOCATION,
  IRAN_CITIES,
  QUICK_FOOD_SUGGESTIONS,
  SEARCH_CATEGORY_FILTERS,
  TEHRAN_LOCATIONS,
  findLocationByIdOrLabel,
  normalizePersianText,
  type SearchFoodCategoryId,
  type SearchLocationOption,
} from "../../data/searchConfig";
import type {
  SearchedFoodItem,
  SearchSortOption,
} from "../../app/api/crawler/search/route";
import useOutsideClick from "../../hooks/useOutsideClick";
import useDropdownPlacement from "../../hooks/useDropdownPlacement";
import LocationPickerModal from "./LocationPickerModal";

interface SearchApiResponse {
  items: SearchedFoodItem[];
  query: string;
  category: SearchFoodCategoryId;
  lat: number;
  lon: number;
  vendorOffset: number;
  nextVendorOffset: number;
  scannedVendors: number;
  totalVendors: number;
  hasMore: boolean;
  count: number;
  sourceMode?: "tapsifood" | "snappfood";
  fallbackNotice?: string;
  error?: string;
}

const MAX_PRICE_CEILING = 2000000;

const SORT_OPTIONS: { value: SearchSortOption; label: string }[] = [
  { value: "relevance", label: "مرتبط‌ترین" },
  { value: "rating", label: "بالاترین امتیاز" },
  { value: "popular", label: "محبوب‌ترین رستوران‌ها" },
  { value: "cheapest", label: "ارزان‌ترین" },
  { value: "expensive", label: "گران‌ترین" },
  { value: "discount", label: "بیشترین تخفیف" },
];

const RATING_OPTIONS = [
  { value: 0, label: "همه امتیازها" },
  { value: 3.5, label: "۳.۵ به بالا" },
  { value: 4, label: "۴ به بالا" },
  { value: 4.5, label: "۴.۵ به بالا" },
];

const QUICK_PRICE_PRESETS = [
  { label: "همه قیمت‌ها", value: MAX_PRICE_CEILING },
  { label: "زیر ۲۵۰ هزار", value: 250000 },
  { label: "زیر ۴۵۰ هزار", value: 450000 },
  { label: "زیر ۷۵۰ هزار", value: 750000 },
];

function toPersianDigits(num: number | string): string {
  return String(num).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

function formatToman(price: number): string {
  return `${toPersianDigits(price.toLocaleString("en-US"))} تومان`;
}

function StarIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.955a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.447a1 1 0 00-.364 1.118l1.287 3.955c.3.921-.755 1.688-1.54 1.118l-3.368-2.447a1 1 0 00-1.176 0l-3.368 2.447c-.784.57-1.838-.197-1.539-1.118l1.286-3.955a1 1 0 00-.363-1.118L2.063 9.382c-.784-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.955z" />
    </svg>
  );
}

function PinIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2.25c-4.14 0-7.5 3.31-7.5 7.4 0 5.38 6.46 11.46 6.74 11.72a1.1 1.1 0 0 0 1.52 0c.28-.26 6.74-6.34 6.74-11.72 0-4.09-3.36-7.4-7.5-7.4Zm0 10.1a2.7 2.7 0 1 1 0-5.4 2.7 2.7 0 0 1 0 5.4Z" />
    </svg>
  );
}

function DishResultCard({
  item,
  viewMode,
  isFav,
  isBroken,
  onToggleFav,
  onImageError,
}: {
  item: SearchedFoodItem;
  viewMode: "grid" | "list";
  isFav: boolean;
  isBroken: boolean;
  onToggleFav: (id: string) => void;
  onImageError: (id: string) => void;
}) {
  const imageSrc = isBroken ? "/styles/main.png" : item.image;

  if (viewMode === "list") {
    return (
      <a
        href={item.orderUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="group rounded-[20px] bg-white border border-[#EAEBE3] hover:border-[#BED6C3] shadow-[0_6px_20px_-14px_rgba(20,42,26,0.18)] hover:shadow-[0_14px_28px_-16px_rgba(20,42,26,0.26)] transition-all duration-250 overflow-hidden flex flex-col sm:flex-row"
      >
        <div className="relative w-full sm:w-48 h-44 sm:h-auto shrink-0 overflow-hidden bg-[#ECEEE8]">
          <img
            src={imageSrc}
            alt={item.name}
            loading="lazy"
            onError={() => onImageError(item.id)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-bold text-[#1E2520] shadow-sm">
            <StarIcon className="w-3 h-3 text-[#EAB308]" />
            <span>{toPersianDigits(item.rating.toFixed(1))}</span>
          </div>
          {item.discountPercentage && item.discountPercentage > 0 ? (
            <span className="absolute bottom-2.5 right-2.5 rounded-full bg-[#1B5733] px-2.5 py-0.5 text-[10.5px] font-bold text-white shadow-sm">
              {toPersianDigits(item.discountPercentage)}٪ تخفیف
            </span>
          ) : null}
        </div>

        <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center flex-wrap gap-2">
                <h3 className="text-[15.5px] font-extrabold text-[#1E2520] group-hover:text-[#1B5733] transition-colors">
                  {item.name}
                </h3>
                <span className="rounded-full bg-[#EEF5EF] text-[#1F5337] px-2 py-0.5 text-[10.5px] font-semibold">
                  {item.sourceLabel}
                </span>
              </div>
              <p className="mt-1 text-[12.5px] font-medium text-[#5A645D] flex items-center gap-1.5 flex-wrap">
                <span>{item.restaurant}</span>
                {item.etaMinutes ? (
                  <>
                    <span className="text-[#C7CBC4]">•</span>
                    <span className="text-[#77817A]">
                      ارسال حدود {toPersianDigits(item.etaMinutes)} دقیقه
                    </span>
                  </>
                ) : null}
              </p>
              {item.description ? (
                <p className="mt-1.5 text-[12px] text-[#7A827D] line-clamp-2 leading-relaxed">
                  {item.description}
                </p>
              ) : null}
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onToggleFav(item.id);
              }}
              aria-label="افزودن به علاقه‌مندی‌ها"
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                isFav
                  ? "bg-[#1B5733] text-white"
                  : "bg-[#F3F4EE] text-[#606B64] hover:bg-[#E7ECE6]"
              }`}
            >
              <svg viewBox="0 0 24 24" fill={isFav ? "currentColor" : "none"} className="w-4 h-4">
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

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#F0F1EB]">
            <div className="flex items-center gap-2.5 flex-wrap">
              {item.price > 0 ? (
                <span className="inline-flex items-center rounded-xl bg-[#EDF4EE] text-[#1B5733] text-[13px] font-extrabold px-3 py-1.5">
                  {item.resultType === "restaurant"
                    ? `حداقل سفارش: ${formatToman(item.price)}`
                    : formatToman(item.price)}
                </span>
              ) : (
                <span className="inline-flex items-center rounded-xl bg-[#F3F4EE] text-[#4C5650] text-[12px] font-bold px-3 py-1.5">
                  مشاهده قیمت در منو
                </span>
              )}
              {item.originalPrice && item.originalPrice > item.price ? (
                <span className="text-[11.5px] text-[#949C96] line-through">
                  {formatToman(item.originalPrice)}
                </span>
              ) : null}
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3F4EE] group-hover:bg-[#1B5733] text-[#28312B] group-hover:text-white px-3.5 py-1.5 text-[12px] font-bold transition-all">
              <span>مشاهده و سفارش</span>
              <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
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

  return (
    <a
      href={item.orderUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group rounded-[22px] bg-white border border-[#EAEBE3] hover:border-[#BED6C3] shadow-[0_8px_24px_-14px_rgba(20,42,26,0.16)] hover:shadow-[0_18px_36px_-16px_rgba(20,42,26,0.26)] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col"
    >
      <div className="relative h-44 w-full overflow-hidden bg-[#ECEEE8]">
        <img
          src={imageSrc}
          alt={item.name}
          loading="lazy"
          onError={() => onImageError(item.id)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {/* Rating pill */}
        <div className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/95 backdrop-blur-sm px-2.5 py-0.5 text-[11.5px] font-bold text-[#1E2520] shadow-sm">
          <StarIcon className="w-3.5 h-3.5 text-[#EAB308]" />
          <span>{toPersianDigits(item.rating.toFixed(1))}</span>
        </div>

        {/* Source badge */}
        <div className="absolute bottom-2.5 right-2.5 rounded-full bg-white/95 backdrop-blur-sm px-2.5 py-0.5 text-[10.5px] font-bold text-[#1B5733] shadow-sm">
          {item.sourceLabel}
        </div>

        {/* Favorite heart */}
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
              ? "bg-[#1B5733] text-white shadow-sm"
              : "bg-[#151F18]/50 text-white hover:bg-[#151F18]/75"
          }`}
        >
          <svg viewBox="0 0 24 24" fill={isFav ? "currentColor" : "none"} className="w-4 h-4">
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
          <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#1B5733] px-2.5 py-0.5 text-[10.5px] font-bold text-white shadow-sm">
            {toPersianDigits(item.discountPercentage)}٪ تخفیف
          </span>
        ) : null}
      </div>

      <div className="p-4 flex flex-col justify-between flex-1">
        <div>
          <h3 className="text-[14.5px] font-extrabold text-[#1E2520] group-hover:text-[#1B5733] transition-colors leading-snug line-clamp-1">
            {item.name}
          </h3>
          <div className="mt-1 flex items-center justify-between gap-2 text-[11.5px] text-[#737C76]">
            <span className="truncate">{item.restaurant}</span>
            {item.etaMinutes ? (
              <span className="shrink-0 text-[#5C6660] bg-[#F3F4EE] px-2 py-0.5 rounded-full text-[10.5px]">
                {toPersianDigits(item.etaMinutes)} دق
              </span>
            ) : null}
          </div>
          {item.description ? (
            <p className="mt-1.5 text-[11.5px] text-[#8B938D] line-clamp-1">
              {item.description}
            </p>
          ) : null}
        </div>

        <div className="mt-4 pt-2 border-t border-[#F1F2EC] flex items-center justify-between gap-2">
          <div className="flex flex-col leading-tight">
            {item.originalPrice && item.originalPrice > item.price ? (
              <span className="text-[10.5px] text-[#98A09A] line-through">
                {formatToman(item.originalPrice)}
              </span>
            ) : null}
            {item.price > 0 ? (
              <span className="inline-flex items-center rounded-lg bg-[#EDF4EE] text-[#1B5733] text-[12px] font-extrabold px-2.5 py-1">
                {item.resultType === "restaurant"
                  ? `از ${formatToman(item.price)}`
                  : formatToman(item.price)}
              </span>
            ) : (
              <span className="inline-flex items-center rounded-lg bg-[#F3F4EE] text-[#4C5650] text-[11.5px] font-bold px-2.5 py-1">
                مشاهده منو
              </span>
            )}
          </div>

          <span
            aria-label={`سفارش ${item.name}`}
            className="w-8 h-8 rounded-full bg-[#F2F3ED] group-hover:bg-[#1B5733] text-[#33443A] group-hover:text-white flex items-center justify-center transition-all duration-200 shrink-0"
          >
            <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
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

function SearchSkeletonGrid({
  count = 6,
  viewMode = "grid",
}: {
  count?: number;
  viewMode?: "grid" | "list";
}) {
  if (viewMode === "list") {
    return (
      <div className="flex flex-col gap-4">
        {Array.from({ length: Math.min(count, 4) }).map((_, i) => (
          <div
            key={i}
            className="rounded-[20px] bg-white border border-[#EAEBE3] overflow-hidden animate-pulse flex flex-col sm:flex-row h-auto sm:h-40"
          >
            <div className="w-full sm:w-48 h-40 sm:h-full bg-[#E6E8E2]" />
            <div className="flex-1 p-5 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="h-4 w-2/3 rounded bg-[#E6E8E2]" />
                <div className="h-3 w-1/3 rounded bg-[#ECEEE9]" />
                <div className="h-3 w-5/6 rounded bg-[#F0F2ED]" />
              </div>
              <div className="flex justify-between items-center">
                <div className="h-7 w-28 rounded-xl bg-[#ECEEE9]" />
                <div className="h-8 w-28 rounded-full bg-[#ECEEE9]" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-[22px] bg-white border border-[#EAEBE3] overflow-hidden animate-pulse"
        >
          <div className="h-44 w-full bg-[#E6E8E2]" />
          <div className="p-4 flex flex-col gap-3">
            <div className="h-4 w-3/4 rounded bg-[#E6E8E2]" />
            <div className="h-3 w-1/2 rounded bg-[#ECEEE9]" />
            <div className="flex justify-between items-center mt-2 pt-2 border-t border-[#F1F2EC]">
              <div className="h-7 w-24 rounded-lg bg-[#ECEEE9]" />
              <div className="h-8 w-8 rounded-full bg-[#ECEEE9]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function SearchResult() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Read initial params from URL
  const urlQuery = searchParams.get("q") || "";
  const urlCategory = (searchParams.get("category") || "all") as SearchFoodCategoryId;
  const urlArea = searchParams.get("area") || DEFAULT_LOCATION.id;
  const urlAreaLabel = searchParams.get("areaLabel") || "";
  const urlLat = Number(searchParams.get("lat"));
  const urlLon = Number(searchParams.get("lon"));

  const resolvedLocation: SearchLocationOption = useMemo(() => {
    if (urlArea === "custom" && Number.isFinite(urlLat) && Number.isFinite(urlLon)) {
      return {
        id: "custom",
        label: urlAreaLabel || "موقعیت فعلی شما",
        city: "تهران",
        district: "مختصات انتخابی شما",
        lat: urlLat,
        lon: urlLon,
      };
    }
    return findLocationByIdOrLabel(urlArea);
  }, [urlArea, urlAreaLabel, urlLat, urlLon]);

  // Input & search state
  const [inputQuery, setInputQuery] = useState(urlQuery);
  const [activeCategory, setActiveCategory] = useState<SearchFoodCategoryId>(urlCategory);
  const [activeLocation, setActiveLocation] = useState<SearchLocationOption>(resolvedLocation);
  const [maxPrice, setMaxPrice] = useState<number>(MAX_PRICE_CEILING);
  const [minRating, setMinRating] = useState<number>(0);
  const [discountOnly, setDiscountOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SearchSortOption>("relevance");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Results & pagination state
  const [items, setItems] = useState<SearchedFoodItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [vendorOffset, setVendorOffset] = useState(0);
  const [scannedVendors, setScannedVendors] = useState(0);
  const [totalVendors, setTotalVendors] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [sourceMode, setSourceMode] = useState<"tapsifood" | "snappfood">("tapsifood");
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);

  // UI state
  const [favorites, setFavorites] = useState<string[]>([]);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [locationDropdownOpen, setLocationDropdownOpen] = useState(false);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadingMoreRef = useRef(false);
  const requestIdRef = useRef(0);
  const categoryStripRef = useRef<HTMLDivElement>(null);
  const locDropdownRef = useOutsideClick<HTMLDivElement>(() => setLocationDropdownOpen(false));
  const suggestRef = useOutsideClick<HTMLDivElement>(() => setSuggestionsOpen(false));

  const locPlacement = useDropdownPlacement(locDropdownRef, locationDropdownOpen, 340);
  const suggestPlacement = useDropdownPlacement(suggestRef, suggestionsOpen, 220);

  // Sync local UI state when URL query params change (e.g. clicking back/forward or links)
  useEffect(() => {
    setInputQuery(urlQuery);
    setActiveCategory(urlCategory);
    setActiveLocation(resolvedLocation);
  }, [urlQuery, urlCategory, resolvedLocation]);

  // Core fetch function
  const fetchSearchBatch = useCallback(
    async (opts: {
      offset: number;
      append: boolean;
      query: string;
      category: SearchFoodCategoryId;
      location: SearchLocationOption;
      maxPriceVal: number;
      minRatingVal: number;
      hasDiscountVal: boolean;
      sortVal: SearchSortOption;
    }) => {
      const currentReqId = ++requestIdRef.current;

      if (opts.append) {
        loadingMoreRef.current = true;
        setIsLoadingMore(true);
      } else {
        setIsLoading(true);
        setErrorMsg(null);
      }

      try {
        const params = new URLSearchParams();
        if (opts.query.trim()) params.set("q", opts.query.trim());
        if (opts.category !== "all") params.set("category", opts.category);
        params.set("lat", String(opts.location.lat));
        params.set("lon", String(opts.location.lon));
        if (opts.maxPriceVal < MAX_PRICE_CEILING) {
          params.set("maxPrice", String(opts.maxPriceVal));
        }
        if (opts.minRatingVal > 0) {
          params.set("minRating", String(opts.minRatingVal));
        }
        if (opts.hasDiscountVal) {
          params.set("hasDiscount", "true");
        }
        params.set("sort", opts.sortVal);
        params.set("vendorOffset", String(opts.offset));
        params.set("pageSize", "16");

        const res = await fetch(`/api/crawler/search?${params.toString()}`, {
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error("دریافت نتایج از کرالر ناموفق بود");
        }

        const data = (await res.json()) as SearchApiResponse;
        if (currentReqId !== requestIdRef.current) return;

        const fetchedItems = Array.isArray(data.items) ? data.items : [];
        if (opts.append) {
          setItems((prev) => {
            const seen = new Set(prev.map((p) => p.id));
            const merged = [...prev];
            for (const item of fetchedItems) {
              if (!seen.has(item.id)) {
                seen.add(item.id);
                merged.push(item);
              }
            }
            return merged;
          });
        } else {
          setItems(fetchedItems);
        }

        setVendorOffset(data.nextVendorOffset ?? opts.offset);
        setScannedVendors(data.scannedVendors ?? 0);
        setTotalVendors(data.totalVendors ?? 0);
        setHasMore(Boolean(data.hasMore));
        setSourceMode(data.sourceMode === "snappfood" ? "snappfood" : "tapsifood");
        setFallbackNotice(data.fallbackNotice || null);
      } catch (err) {
        if (currentReqId !== requestIdRef.current) return;
        const msg =
          err instanceof Error ? err.message : "خطا در برقراری ارتباط با کرالر";
        if (!opts.append) {
          setErrorMsg(msg);
          setItems([]);
        } else {
          toast.error(msg);
        }
        setHasMore(false);
      } finally {
        if (currentReqId === requestIdRef.current) {
          setIsLoading(false);
          setIsLoadingMore(false);
          loadingMoreRef.current = false;
        }
      }
    },
    []
  );

  // Trigger fresh search whenever URL-driven query, category, or location changes
  useEffect(() => {
    fetchSearchBatch({
      offset: 0,
      append: false,
      query: urlQuery,
      category: urlCategory,
      location: resolvedLocation,
      maxPriceVal: maxPrice,
      minRatingVal: minRating,
      hasDiscountVal: discountOnly,
      sortVal: sortBy,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlQuery, urlCategory, resolvedLocation.lat, resolvedLocation.lon]);

  // Helper to update URL cleanly
  const updateSearchUrl = useCallback(
    (overrides?: {
      q?: string;
      category?: SearchFoodCategoryId;
      location?: SearchLocationOption;
    }) => {
      const nextQ = overrides?.q !== undefined ? overrides.q : inputQuery;
      const nextCat =
        overrides?.category !== undefined ? overrides.category : activeCategory;
      const nextLoc =
        overrides?.location !== undefined ? overrides.location : activeLocation;

      const params = new URLSearchParams();
      if (nextQ.trim()) params.set("q", nextQ.trim());
      if (nextCat !== "all") params.set("category", nextCat);
      params.set("area", nextLoc.id);
      params.set("areaLabel", nextLoc.label);
      params.set("lat", nextLoc.lat.toFixed(4));
      params.set("lon", nextLoc.lon.toFixed(4));

      router.push(`/search-result?${params.toString()}`);
    },
    [inputQuery, activeCategory, activeLocation, router]
  );

  const loadMore = useCallback(() => {
    if (loadingMoreRef.current || isLoading || !hasMore) return;
    fetchSearchBatch({
      offset: vendorOffset,
      append: true,
      query: urlQuery,
      category: activeCategory,
      location: activeLocation,
      maxPriceVal: maxPrice,
      minRatingVal: minRating,
      hasDiscountVal: discountOnly,
      sortVal: sortBy,
    });
  }, [
    isLoading,
    hasMore,
    fetchSearchBatch,
    vendorOffset,
    urlQuery,
    activeCategory,
    activeLocation,
    maxPrice,
    minRating,
    discountOnly,
    sortBy,
  ]);

  // Infinite Scroll Observer
  useEffect(() => {
    if (isLoading || !hasMore) return;
    const target = sentinelRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: "450px" }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [isLoading, hasMore, loadMore]);

  // Instant client-side filtering & sorting on loaded items
  const displayedItems = useMemo(() => {
    let list = items.filter((item) => {
      if (maxPrice < MAX_PRICE_CEILING && item.price > maxPrice) return false;
      if (minRating > 0 && item.rating < minRating) return false;
      if (discountOnly && !(item.discountPercentage && item.discountPercentage > 0)) {
        return false;
      }
      return true;
    });

    switch (sortBy) {
      case "cheapest":
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case "expensive":
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case "rating":
        list = [...list].sort((a, b) => b.rating - a.rating || b.score - a.score);
        break;
      case "popular":
        list = [...list].sort(
          (a, b) => b.restaurantRating - a.restaurantRating || b.rating - a.rating
        );
        break;
      case "discount":
        list = [...list].sort(
          (a, b) =>
            (b.discountPercentage || 0) - (a.discountPercentage || 0) ||
            b.score - a.score
        );
        break;
      case "relevance":
      default:
        list = [...list].sort((a, b) => b.score - a.score || b.rating - a.rating);
        break;
    }

    return list;
  }, [items, maxPrice, minRating, discountOnly, sortBy]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (activeCategory !== "all") count++;
    if (maxPrice < MAX_PRICE_CEILING) count++;
    if (minRating > 0) count++;
    if (discountOnly) count++;
    return count;
  }, [activeCategory, maxPrice, minRating, discountOnly]);

  const filteredSuggestions = useMemo(() => {
    const norm = normalizePersianText(inputQuery);
    if (!norm) return QUICK_FOOD_SUGGESTIONS.slice(0, 8);
    return QUICK_FOOD_SUGGESTIONS.filter((s) =>
      normalizePersianText(s).includes(norm)
    ).slice(0, 8);
  }, [inputQuery]);

  const clearAllFilters = () => {
    setMaxPrice(MAX_PRICE_CEILING);
    setMinRating(0);
    setDiscountOnly(false);
    setSortBy("relevance");
    if (activeCategory !== "all") {
      setActiveCategory("all");
      updateSearchUrl({ category: "all" });
    }
  };

  const handleLocateMe = () => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      toast.error("مرورگر شما از موقعیت‌یابی پشتیبانی نمی‌کند");
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLoc: SearchLocationOption = {
          id: "custom",
          label: "موقعیت فعلی شما",
          city: "ایران",
          district: "مختصات دقیق GPS",
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        };
        setActiveLocation(nextLoc);
        setLocationDropdownOpen(false);
        setIsLocating(false);
        toast.success("نتایج بر اساس موقعیت فعلی شما به‌روز شد");
        updateSearchUrl({ location: nextLoc });
      },
      () => {
        setIsLocating(false);
        toast.error("دسترسی به موقعیت مکانی داده نشد");
      },
      { timeout: 8000 }
    );
  };

  const toggleFav = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const markBroken = (id: string) => {
    setBrokenImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const activeCategoryLabel =
    SEARCH_CATEGORY_FILTERS.find((c) => c.id === activeCategory)?.label || "";

  const headingTitle = urlQuery.trim()
    ? `نتایج جستجو برای «${urlQuery.trim()}»`
    : activeCategory !== "all"
      ? `غذاهای دسته «${activeCategoryLabel}»`
      : "همه غذاهای موجود در اطراف شما";

  const filterPanelContent = (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#EAECE4] pb-3.5">
        <div className="flex items-center gap-2">
          <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-[#1B5733]">
            <path
              d="M4 6h16M7 12h10M10 18h4"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <h2 className="text-[15px] font-extrabold text-[#1E2520]">فیلترهای جستجو</h2>
        </div>
        {activeFiltersCount > 0 && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-[11.5px] font-bold text-[#B91C1C] hover:underline"
          >
            پاک کردن همه
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div className="flex flex-col gap-2.5">
        <span className="text-[13px] font-extrabold text-[#262E29]">دسته‌بندی غذا</span>
        <div className="flex flex-wrap gap-1.5">
          {SEARCH_CATEGORY_FILTERS.map((cat) => {
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setActiveCategory(cat.id);
                  updateSearchUrl({ category: cat.id });
                  setMobileFiltersOpen(false);
                }}
                className={`rounded-full px-3 py-1.5 text-[12px] font-semibold transition-all border ${
                  isSelected
                    ? "bg-[#1B5733] text-white border-[#1B5733] shadow-sm"
                    : "bg-[#F7F8F3] text-[#39423C] border-[#E5E8E0] hover:border-[#B5CDB9] hover:bg-white"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Max Price Filter */}
      <div className="flex flex-col gap-2.5 pt-4 border-t border-[#ECEEE6]">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-extrabold text-[#262E29]">سقف قیمت</span>
          <span className="text-[12px] font-bold text-[#1B5733]">
            {maxPrice >= MAX_PRICE_CEILING ? "نامحدود" : formatToman(maxPrice)}
          </span>
        </div>

        <input
          type="range"
          min={100000}
          max={MAX_PRICE_CEILING}
          step={50000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#1B5733] cursor-pointer"
        />

        <div className="flex flex-wrap gap-1.5 mt-1">
          {QUICK_PRICE_PRESETS.map((preset) => {
            const active = maxPrice === preset.value;
            return (
              <button
                key={preset.value}
                type="button"
                onClick={() => setMaxPrice(preset.value)}
                className={`rounded-xl px-2.5 py-1 text-[11px] font-semibold border transition-colors ${
                  active
                    ? "bg-[#E7F2EA] text-[#1B5733] border-[#BBD6C1]"
                    : "bg-white text-[#57615A] border-[#E5E8E0] hover:bg-[#F4F6F1]"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Rating Filter */}
      <div className="flex flex-col gap-2.5 pt-4 border-t border-[#ECEEE6]">
        <span className="text-[13px] font-extrabold text-[#262E29]">حداقل امتیاز</span>
        <div className="grid grid-cols-2 gap-2">
          {RATING_OPTIONS.map((opt) => {
            const isSelected = minRating === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setMinRating(opt.value)}
                className={`rounded-xl px-2.5 py-2 text-[12px] font-semibold border flex items-center justify-center gap-1 transition-all ${
                  isSelected
                    ? "bg-[#1B5733] text-white border-[#1B5733]"
                    : "bg-[#F7F8F3] text-[#3B443E] border-[#E5E8E0] hover:bg-white"
                }`}
              >
                {opt.value > 0 && (
                  <StarIcon
                    className={`w-3.5 h-3.5 ${
                      isSelected ? "text-[#FDE047]" : "text-[#EAB308]"
                    }`}
                  />
                )}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Discount Toggle */}
      <div className="pt-4 border-t border-[#ECEEE6]">
        <label className="flex items-center justify-between cursor-pointer select-none rounded-2xl bg-[#F5F7F2] hover:bg-[#EEF3EC] border border-[#E6EAE0] px-3.5 py-3 transition-colors">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#1B5733]" />
            <span className="text-[13px] font-bold text-[#222A25]">
              فقط غذاهای تخفیف‌دار
            </span>
          </div>
          <input
            type="checkbox"
            checked={discountOnly}
            onChange={(e) => setDiscountOnly(e.target.checked)}
            className="w-4 h-4 accent-[#1B5733] rounded cursor-pointer"
          />
        </label>
      </div>

      {/* Re-crawl button with active filters */}
      {hasMore && (maxPrice < MAX_PRICE_CEILING || minRating > 0 || discountOnly) && (
        <button
          type="button"
          onClick={() => {
            setMobileFiltersOpen(false);
            fetchSearchBatch({
              offset: 0,
              append: false,
              query: urlQuery,
              category: activeCategory,
              location: activeLocation,
              maxPriceVal: maxPrice,
              minRatingVal: minRating,
              hasDiscountVal: discountOnly,
              sortVal: sortBy,
            });
          }}
          className="w-full rounded-2xl bg-[#1B5733] hover:bg-[#154528] text-white text-[12.5px] font-bold py-2.5 transition-colors shadow-sm"
        >
          اعمال و جستجو در همه رستوران‌ها
        </button>
      )}
    </div>
  );

  return (
    <div className="w-full min-h-screen bg-[#F7F7F2] flex flex-col">
      <main className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 pt-5 pb-14 flex-1 flex flex-col gap-6">
        {/* Top Search Pill Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSuggestionsOpen(false);
            updateSearchUrl({ q: inputQuery });
          }}
          className="w-full rounded-[26px] lg:rounded-full bg-[#FAF9F4] border border-white shadow-[0_14px_34px_-16px_rgba(18,48,30,0.22)] p-2 sm:p-2.5 flex flex-col lg:flex-row items-stretch lg:items-center gap-2 lg:gap-0 relative z-30"
        >
          {/* Back home link */}
          <Link
            href="/"
            title="بازگشت به صفحه اصلی"
            className="hidden lg:flex w-11 h-11 rounded-full bg-[#EEF2EB] hover:bg-[#E1EAE0] text-[#1B5733] items-center justify-center shrink-0 ml-1 transition-colors"
          >
            <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
              <path
                d="m9 6 6 6-6 6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>

          {/* Location selector */}
          <div ref={locDropdownRef} className="relative lg:w-[34%] lg:px-2 flex items-center gap-2">
            {/* Clickable mini-map thumbnail */}
            <button
              type="button"
              onClick={() => {
                setLocationDropdownOpen(false);
                setSuggestionsOpen(false);
                setMapModalOpen(true);
              }}
              aria-label="باز کردن نقشه برای انتخاب موقعیت"
              title="انتخاب موقعیت روی نقشه"
              className="group relative hidden sm:block w-[68px] h-[44px] rounded-[14px] overflow-hidden shrink-0 border border-[#E2E6DC] hover:border-[#78B987] bg-[#EBF0EA] transition-all cursor-pointer"
            >
              <img
                src="/styles/Map.png"
                alt="نقشه"
                className="w-full h-full object-cover scale-125 opacity-90 group-hover:scale-150 transition-transform duration-300"
              />
              <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <PinIcon className="w-4 h-4 text-[#1B6639] drop-shadow" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setLocationDropdownOpen((v) => !v);
                setSuggestionsOpen(false);
              }}
              className="flex-1 min-w-0 flex items-center justify-between gap-2 rounded-[18px] px-3 py-2 hover:bg-white transition-colors text-right"
            >
              <div className="flex items-center gap-2 min-w-0">
                <PinIcon className="w-4 h-4 text-[#1B5733] shrink-0 sm:hidden" />
                <div className="min-w-0">
                  <div className="text-[10.5px] text-[#6E7771]">محدوده جستجو</div>
                  <div className="text-[13.5px] font-extrabold text-[#1E2520] truncate">
                    {activeLocation.label}
                  </div>
                </div>
              </div>
              <svg
                viewBox="0 0 20 20"
                fill="none"
                className={`w-4 h-4 text-[#47524B] shrink-0 transition-transform ${
                  locationDropdownOpen ? "rotate-180" : ""
                }`}
              >
                <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            {locationDropdownOpen && (
              <div
                style={{ maxHeight: `${locPlacement.maxHeight}px` }}
                className={`absolute right-0 left-0 sm:w-[290px] z-50 rounded-[20px] bg-[#FAF9F4] border border-[#E5E8DF] shadow-[0_20px_44px_-12px_rgba(18,45,28,0.28)] p-2 overflow-y-auto no-scrollbar ${
                  locPlacement.openUpward
                    ? "bottom-[calc(100%+8px)]"
                    : "top-[calc(100%+8px)]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setLocationDropdownOpen(false);
                    setMapModalOpen(true);
                  }}
                  className="w-full rounded-xl bg-[#1B5733] hover:bg-[#154528] text-white px-3 py-2 text-[12px] font-bold flex items-center justify-center gap-1.5 mb-1.5 transition-colors"
                >
                  <PinIcon className="w-3.5 h-3.5" />
                  <span>انتخاب موقعیت روی نقشه</span>
                </button>
                <button
                  type="button"
                  onClick={handleLocateMe}
                  disabled={isLocating}
                  className="w-full rounded-xl bg-[#E7F2EA] hover:bg-[#D8EBDD] text-[#1B5733] px-3 py-2 text-[12px] font-bold flex items-center justify-center gap-1.5 mb-1.5 transition-colors"
                >
                  <span>{isLocating ? "در حال دریافت موقعیت..." : "استفاده از موقعیت فعلی (GPS)"}</span>
                </button>
                <div className="px-2 pb-2 mb-1.5 border-b border-[#ECECE4]">
                  <div className="text-[11px] font-bold text-[#6A746E] mb-1.5">شهرهای ایران</div>
                  <div className="flex flex-wrap gap-1.5">
                    {IRAN_CITIES.map((city) => {
                      const active = activeLocation.id === city.id;
                      return (
                        <button
                          key={city.id}
                          type="button"
                          onClick={() => {
                            setActiveLocation(city);
                            setLocationDropdownOpen(false);
                            updateSearchUrl({ location: city });
                          }}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-bold border transition-colors ${
                            active
                              ? "bg-[#1B5733] text-white border-[#1B5733]"
                              : "bg-white text-[#2C3530] border-[#E4E7DE] hover:border-[#B6CFB9]"
                          }`}
                        >
                          {city.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="px-2.5 pb-1 text-[11px] font-bold text-[#6A746E]">مناطق تهران</div>
                {TEHRAN_LOCATIONS.map((loc) => {
                  const active = activeLocation.id === loc.id;
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => {
                        setActiveLocation(loc);
                        setLocationDropdownOpen(false);
                        updateSearchUrl({ location: loc });
                      }}
                      className={`w-full text-right rounded-xl px-3 py-2 transition-colors ${
                        active ? "bg-white text-[#1B5733] font-bold" : "hover:bg-white text-[#232A25]"
                      }`}
                    >
                      <div className="text-[12.5px] font-bold">{loc.label}</div>
                      <div className="text-[10.5px] text-[#7A837D] truncate">{loc.district}</div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="hidden lg:block h-9 w-[1px] bg-[#E1E3DA] shrink-0 mx-1" />
          <div className="lg:hidden h-[1px] w-full bg-[#ECEEE6]" />

          {/* Search input */}
          <div ref={suggestRef} className="relative flex-1 min-w-0 flex items-center px-3.5 py-1.5 gap-2">
            <input
              type="text"
              value={inputQuery}
              onFocus={() => {
                setSuggestionsOpen(true);
                setLocationDropdownOpen(false);
              }}
              onChange={(e) => {
                setInputQuery(e.target.value);
                setSuggestionsOpen(true);
              }}
              placeholder="نام غذا یا رستوران را جستجو کنید (مثل کباب، پیتزا، دیزی...)"
              className="w-full bg-transparent text-sm sm:text-[14.5px] font-medium text-[#1E2520] placeholder:text-[#8E9690] focus:outline-none select-text"
            />
            {inputQuery && (
              <button
                type="button"
                aria-label="پاک کردن جستجو"
                onClick={() => {
                  setInputQuery("");
                  updateSearchUrl({ q: "" });
                }}
                className="w-6 h-6 rounded-full bg-[#EAECE5] hover:bg-[#DDE2D8] text-[#4E5852] flex items-center justify-center text-xs shrink-0"
              >
                ×
              </button>
            )}

            {suggestionsOpen && filteredSuggestions.length > 0 && (
              <div
                style={{ maxHeight: `${suggestPlacement.maxHeight}px` }}
                className={`absolute right-0 left-0 z-50 rounded-[20px] bg-[#FAF9F4] border border-[#E5E8DF] shadow-[0_20px_44px_-12px_rgba(18,45,28,0.28)] p-3 overflow-y-auto no-scrollbar ${
                  suggestPlacement.openUpward
                    ? "bottom-[calc(100%+10px)]"
                    : "top-[calc(100%+10px)]"
                }`}
              >
                <div className="text-[11px] font-bold text-[#6A746E] mb-2">پیشنهادهای سریع</div>
                <div className="flex flex-wrap gap-1.5">
                  {filteredSuggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setInputQuery(s);
                        setSuggestionsOpen(false);
                        updateSearchUrl({ q: s });
                      }}
                      className="rounded-full bg-white hover:bg-[#1B5733] text-[#28312B] hover:text-white border border-[#E5E8E0] px-3 py-1 text-[12px] font-semibold transition-all"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="h-[46px] lg:h-[50px] px-7 rounded-[18px] lg:rounded-full bg-gradient-to-br from-[#23693E] to-[#154A2B] hover:from-[#1E5C36] hover:to-[#113D23] text-white text-[13.5px] font-bold shadow-[0_10px_24px_-8px_rgba(24,88,49,0.65)] transition-all flex items-center justify-center gap-2 shrink-0"
          >
            <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4">
              <circle cx="11" cy="11" r="6.8" stroke="currentColor" strokeWidth="2.3" />
              <path d="m20 20-4.1-4.1" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
            </svg>
            <span>جستجو</span>
          </button>
        </form>

        {/* Horizontal Category Chips Strip */}
        <div className="flex items-center gap-2">
          <div
            ref={categoryStripRef}
            className="flex-1 flex items-center gap-2 overflow-x-auto no-scrollbar py-1"
          >
            {SEARCH_CATEGORY_FILTERS.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat.id);
                    updateSearchUrl({ category: cat.id });
                  }}
                  className={`rounded-full px-4 py-2 text-[12.5px] font-bold whitespace-nowrap transition-all border shrink-0 ${
                    active
                      ? "bg-[#1B5733] text-white border-[#1B5733] shadow-[0_8px_18px_-8px_rgba(27,87,51,0.55)]"
                      : "bg-white text-[#2F3832] border-[#E8EAE1] hover:border-[#BFD5C4] hover:bg-[#FAFBF8]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            aria-label="مشاهده دسته‌های بیشتر"
            onClick={() =>
              categoryStripRef.current?.scrollBy({ left: -240, behavior: "smooth" })
            }
            className="hidden sm:flex w-9 h-9 rounded-full bg-white border border-[#E8EAE1] text-[#2A332D] items-center justify-center shrink-0 hover:bg-[#F0F5F1] transition-colors"
          >
            <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4">
              <path d="m12 5-5 5 5 5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {/* Main Content Grid: Filter Sidebar + Results */}
        <div className="grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-6 items-start">
          {/* Desktop Sticky Filter Sidebar */}
          <aside className="hidden lg:block sticky top-[88px] rounded-[24px] bg-white border border-[#EAEBE3] shadow-[0_10px_28px_-16px_rgba(20,42,26,0.16)] p-5">
            {filterPanelContent}
          </aside>

          {/* Results Column */}
          <section className="flex flex-col gap-5 min-w-0">
            {/* Heading & Controls Toolbar */}
            <div className="rounded-[22px] bg-white border border-[#EAEBE3] shadow-[0_6px_20px_-14px_rgba(20,42,26,0.14)] p-4 sm:p-5 flex flex-col gap-3.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-lg sm:text-[21px] font-extrabold text-[#1E2520] leading-snug">
                    {headingTitle}
                  </h1>
                  <p className="mt-1 text-[12px] text-[#6E7771] flex items-center flex-wrap gap-x-2 gap-y-1">
                    {isLoading ? (
                      <span>در حال جستجو و بررسی منوی رستوران‌های واقعی...</span>
                    ) : (
                      <>
                        <span className="font-bold text-[#1B5733]">
                          {toPersianDigits(displayedItems.length)}{" "}
                          {sourceMode === "snappfood" ? "رستوران" : "غذا"} نمایش داده شد
                        </span>
                        {totalVendors > 0 && (
                          <>
                            <span className="text-[#CBCFC8]">•</span>
                            <span>
                              بررسی‌شده: {toPersianDigits(scannedVendors)} از{" "}
                              {toPersianDigits(totalVendors)} رستوران در{" "}
                              {activeLocation.label}
                            </span>
                          </>
                        )}
                      </>
                    )}
                  </p>
                  {!isLoading && fallbackNotice && (
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-[#FFF8E8] border border-[#F2DCB0] text-[#7D5310] px-3 py-1.5 text-[11.5px] font-semibold">
                      <span className="w-2 h-2 rounded-full bg-[#D99B26] shrink-0" />
                      <span>{fallbackNotice}</span>
                    </div>
                  )}
                </div>

                {/* Controls: Mobile Filter, Sort, View Mode */}
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(true)}
                    className="lg:hidden inline-flex items-center gap-1.5 rounded-xl bg-[#F4F6F1] border border-[#E3E7DE] px-3 py-2 text-[12.5px] font-bold text-[#1E2520]"
                  >
                    <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4 text-[#1B5733]">
                      <path d="M4 6h16M7 12h10M10 18h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    <span>فیلترها</span>
                    {activeFiltersCount > 0 && (
                      <span className="rounded-full bg-[#1B5733] text-white text-[10.5px] px-1.5 py-0.5 leading-none">
                        {toPersianDigits(activeFiltersCount)}
                      </span>
                    )}
                  </button>

                  <select
                    aria-label="مرتب‌سازی نتایج"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SearchSortOption)}
                    className="rounded-xl bg-[#F7F8F3] border border-[#E3E7DE] px-3 py-2 text-[12.5px] font-semibold text-[#232A25] focus:outline-none focus:border-[#1B5733] cursor-pointer"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        مرتب‌سازی: {opt.label}
                      </option>
                    ))}
                  </select>

                  <div className="hidden sm:flex items-center rounded-xl bg-[#F4F6F1] border border-[#E3E7DE] p-0.5">
                    <button
                      type="button"
                      aria-label="نمایش شبکه‌ای"
                      onClick={() => setViewMode("grid")}
                      className={`p-1.5 rounded-lg transition-colors ${
                        viewMode === "grid"
                          ? "bg-white text-[#1B5733] shadow-sm"
                          : "text-[#6D7670] hover:text-[#1E2520]"
                      }`}
                    >
                      <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                        <rect x="2.5" y="2.5" width="6.5" height="6.5" rx="1.5" />
                        <rect x="11" y="2.5" width="6.5" height="6.5" rx="1.5" />
                        <rect x="2.5" y="11" width="6.5" height="6.5" rx="1.5" />
                        <rect x="11" y="11" width="6.5" height="6.5" rx="1.5" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      aria-label="نمایش لیستی"
                      onClick={() => setViewMode("list")}
                      className={`p-1.5 rounded-lg transition-colors ${
                        viewMode === "list"
                          ? "bg-white text-[#1B5733] shadow-sm"
                          : "text-[#6D7670] hover:text-[#1E2520]"
                      }`}
                    >
                      <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                        <rect x="2.5" y="3.5" width="15" height="3" rx="1.2" />
                        <rect x="2.5" y="8.5" width="15" height="3" rx="1.2" />
                        <rect x="2.5" y="13.5" width="15" height="3" rx="1.2" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

              {/* Active Filter Chips */}
              {(activeFiltersCount > 0 || urlQuery.trim()) && (
                <div className="flex items-center flex-wrap gap-2 pt-2.5 border-t border-[#F1F2EC]">
                  {urlQuery.trim() && (
                    <button
                      type="button"
                      onClick={() => {
                        setInputQuery("");
                        updateSearchUrl({ q: "" });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF4EE] text-[#1B5733] px-3 py-1 text-[11.5px] font-bold hover:bg-[#DFECE1] transition-colors"
                    >
                      <span>جستجو: {urlQuery.trim()}</span>
                      <span>×</span>
                    </button>
                  )}
                  {activeCategory !== "all" && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveCategory("all");
                        updateSearchUrl({ category: "all" });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF4EE] text-[#1B5733] px-3 py-1 text-[11.5px] font-bold hover:bg-[#DFECE1] transition-colors"
                    >
                      <span>دسته: {activeCategoryLabel}</span>
                      <span>×</span>
                    </button>
                  )}
                  {maxPrice < MAX_PRICE_CEILING && (
                    <button
                      type="button"
                      onClick={() => setMaxPrice(MAX_PRICE_CEILING)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF4EE] text-[#1B5733] px-3 py-1 text-[11.5px] font-bold hover:bg-[#DFECE1] transition-colors"
                    >
                      <span>تا {formatToman(maxPrice)}</span>
                      <span>×</span>
                    </button>
                  )}
                  {minRating > 0 && (
                    <button
                      type="button"
                      onClick={() => setMinRating(0)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF4EE] text-[#1B5733] px-3 py-1 text-[11.5px] font-bold hover:bg-[#DFECE1] transition-colors"
                    >
                      <span>امتیاز {toPersianDigits(minRating)}+</span>
                      <span>×</span>
                    </button>
                  )}
                  {discountOnly && (
                    <button
                      type="button"
                      onClick={() => setDiscountOnly(false)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF4EE] text-[#1B5733] px-3 py-1 text-[11.5px] font-bold hover:bg-[#DFECE1] transition-colors"
                    >
                      <span>فقط تخفیف‌دار</span>
                      <span>×</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Results Area */}
            {isLoading ? (
              <SearchSkeletonGrid count={6} viewMode={viewMode} />
            ) : errorMsg ? (
              <div className="rounded-[24px] bg-white border border-[#F2DADA] p-10 text-center flex flex-col items-center gap-3">
                <p className="text-[15px] font-extrabold text-[#B91C1C]">{errorMsg}</p>
                <button
                  type="button"
                  onClick={() =>
                    fetchSearchBatch({
                      offset: 0,
                      append: false,
                      query: urlQuery,
                      category: activeCategory,
                      location: activeLocation,
                      maxPriceVal: maxPrice,
                      minRatingVal: minRating,
                      hasDiscountVal: discountOnly,
                      sortVal: sortBy,
                    })
                  }
                  className="rounded-full bg-[#1B5733] text-white px-6 py-2.5 text-[13px] font-bold hover:bg-[#154528] transition-colors"
                >
                  تلاش مجدد
                </button>
              </div>
            ) : displayedItems.length === 0 ? (
              <div className="rounded-[24px] bg-white border border-[#EAEBE3] p-10 sm:p-14 text-center flex flex-col items-center gap-3.5">
                <div className="w-16 h-16 rounded-full bg-[#EEF4EF] flex items-center justify-center text-[#1B5733]">
                  <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8">
                    <circle cx="11" cy="11" r="6.8" stroke="currentColor" strokeWidth="1.8" />
                    <path d="m20 20-4.1-4.1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </div>
                <h3 className="text-[17px] font-extrabold text-[#1E2520]">
                  غذایی با این مشخصات در رستوران‌های بررسی‌شده پیدا نشد
                </h3>
                <p className="text-[13px] text-[#707973] max-w-md leading-relaxed">
                  {hasMore
                    ? `هنوز ${toPersianDigits(totalVendors - scannedVendors)} رستوران دیگر در محدوده ${activeLocation.label} بررسی نشده‌اند. می‌توانید ادامه رستوران‌ها را اسکن کنید.`
                    : "فیلترها را ساده‌تر کنید یا عبارت دیگری را جستجو نمایید."}
                </p>
                <div className="flex items-center gap-3 flex-wrap justify-center mt-1">
                  {hasMore && (
                    <button
                      type="button"
                      onClick={loadMore}
                      disabled={isLoadingMore}
                      className="rounded-full bg-[#1B5733] hover:bg-[#154528] text-white px-6 py-2.5 text-[13px] font-bold transition-colors disabled:opacity-60"
                    >
                      {isLoadingMore
                        ? "در حال بررسی رستوران‌های بعدی..."
                        : "جستجو در رستوران‌های بعدی"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      clearAllFilters();
                      setInputQuery("");
                      updateSearchUrl({ q: "", category: "all" });
                    }}
                    className="rounded-full bg-[#F2F4EE] hover:bg-[#E7EBE2] text-[#222A25] px-5 py-2.5 text-[13px] font-bold transition-colors"
                  >
                    مشاهده همه غذاها
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div
                  className={
                    viewMode === "list"
                      ? "flex flex-col gap-4"
                      : "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"
                  }
                >
                  {displayedItems.map((item) => (
                    <DishResultCard
                      key={item.id}
                      item={item}
                      viewMode={viewMode}
                      isFav={favorites.includes(item.id)}
                      isBroken={Boolean(brokenImages[item.id])}
                      onToggleFav={toggleFav}
                      onImageError={markBroken}
                    />
                  ))}
                </div>

                {/* Infinite Scroll Sentinel + Loading More Indicator */}
                <div ref={sentinelRef} className="pt-4 flex flex-col items-center gap-4">
                  {isLoadingMore && (
                    <div className="w-full flex flex-col gap-4">
                      <div className="flex items-center justify-center gap-2.5 text-[13px] font-bold text-[#1B5733]">
                        <span className="w-4 h-4 rounded-full border-2 border-[#1B5733] border-t-transparent animate-spin" />
                        <span>در حال دریافت غذاهای بیشتر از کرالر...</span>
                      </div>
                      <SearchSkeletonGrid count={3} viewMode={viewMode} />
                    </div>
                  )}

                  {!isLoadingMore && hasMore && (
                    <button
                      type="button"
                      onClick={loadMore}
                      className="rounded-full bg-white hover:bg-[#1B5733] text-[#1B5733] hover:text-white border border-[#BFD5C4] hover:border-[#1B5733] px-7 py-2.5 text-[13px] font-bold shadow-sm transition-all"
                    >
                      بارگذاری غذاهای بیشتر ({toPersianDigits(totalVendors - scannedVendors)}{" "}
                      رستوران باقی‌مانده)
                    </button>
                  )}

                  {!hasMore && displayedItems.length > 0 && (
                    <div className="rounded-full bg-[#EFEFE8] text-[#5D6660] px-5 py-2 text-[12px] font-semibold">
                      تمام رستوران‌های محدوده {activeLocation.label} بررسی شدند
                    </div>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      </main>

      {/* Mobile Slide-Over Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[200] lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-[86%] max-w-[340px] h-full bg-white shadow-2xl p-5 overflow-y-auto animate-slide-in-right">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-extrabold text-[#1B5733]">فیلترها</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-8 h-8 rounded-full bg-[#F2F3EE] text-[#232A25] flex items-center justify-center text-lg"
                aria-label="بستن فیلترها"
              >
                ×
              </button>
            </div>
            {filterPanelContent}
          </div>
        </div>
      )}

      {/* Interactive Map Location Picker Modal */}
      <LocationPickerModal
        open={mapModalOpen}
        onClose={() => setMapModalOpen(false)}
        initialLat={activeLocation.lat}
        initialLon={activeLocation.lon}
        initialLabel={activeLocation.label}
        onConfirm={(selected) => {
          setActiveLocation(selected);
          toast.success(`نتایج برای «${selected.label}» به‌روزرسانی می‌شود`);
          updateSearchUrl({ location: selected });
        }}
      />

      <Footer />
    </div>
  );
}
