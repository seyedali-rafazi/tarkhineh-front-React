"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  DEFAULT_LOCATION,
  IRAN_CITIES,
  POPULAR_SEARCH_CATEGORIES,
  QUICK_FOOD_SUGGESTIONS,
  TEHRAN_LOCATIONS,
  normalizePersianText,
  type SearchLocationOption,
} from "../../data/searchConfig";
import type { SearchedFoodItem } from "../../app/api/crawler/search/route";
import useOutsideClick from "../../hooks/useOutsideClick";
import useDropdownPlacement from "../../hooks/useDropdownPlacement";
import LocationPickerModal from "./LocationPickerModal";
import MiniMapPreview from "./MiniMapPreview";

function toPersianDigits(num: number | string): string {
  return String(num).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

function formatToman(price: number): string {
  return `${toPersianDigits(price.toLocaleString("en-US"))} تومان`;
}

function UtensilsIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M6 3v6a2.5 2.5 0 0 0 5 0V3M8.5 3v18M17.5 3c-2.2 0-3.5 2.2-3.5 5.2 0 2.1.8 3.6 2 4.1V21h3V3h-1.5Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PinFilledIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2.25c-4.14 0-7.5 3.31-7.5 7.4 0 5.38 6.46 11.46 6.74 11.72a1.1 1.1 0 0 0 1.52 0c.28-.26 6.74-6.34 6.74-11.72 0-4.09-3.36-7.4-7.5-7.4Zm0 10.1a2.7 2.7 0 1 1 0-5.4 2.7 2.7 0 0 1 0 5.4Z" />
    </svg>
  );
}

function TargetLocateIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="6.5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="2.2" fill="currentColor" />
      <path
        d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function FlameIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.2 2.3c.3 2.5-1.1 4.2-2.2 5.4-.8.9-1.5 1.8-1.5 3.1 0 .6.2 1.2.5 1.6-.8-.5-1.4-1.5-1.5-2.7C6.8 11.1 5.5 13.1 5.5 15.5 5.5 19.2 8.4 22 12 22s6.5-2.8 6.5-6.5c0-3.3-2-5.4-3.4-7.1-.9-1.1-1.7-2.4-1.9-6.1Z" />
    </svg>
  );
}

function ChevronDownIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path
        d="m5 7.5 5 5 5-5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SearchGlassIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="11" cy="11" r="6.8" stroke="currentColor" strokeWidth="2.2" />
      <path
        d="m20 20-4.1-4.1"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function HeroSearchBox() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState<SearchLocationOption>(DEFAULT_LOCATION);
  const [customLocation, setCustomLocation] = useState<SearchLocationOption | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  const [foodDropdownOpen, setFoodDropdownOpen] = useState(false);
  const [locationDropdownOpen, setLocationDropdownOpen] = useState(false);
  const [mapModalOpen, setMapModalOpen] = useState(false);

  const [previewItems, setPreviewItems] = useState<SearchedFoodItem[]>([]);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);
  const [brokenPreviewImages, setBrokenPreviewImages] = useState<Record<string, boolean>>({});

  const inputRef = useRef<HTMLInputElement>(null);
  const foodBoxRef = useOutsideClick<HTMLDivElement>(() => setFoodDropdownOpen(false));
  const locationBoxRef = useOutsideClick<HTMLDivElement>(() => setLocationDropdownOpen(false));

  const locationPlacement = useDropdownPlacement(locationBoxRef, locationDropdownOpen, 340);
  const foodPlacement = useDropdownPlacement(foodBoxRef, foodDropdownOpen, 380);

  const filteredSuggestions = useMemo(() => {
    const norm = normalizePersianText(query);
    if (!norm) return QUICK_FOOD_SUGGESTIONS.slice(0, 8);
    return QUICK_FOOD_SUGGESTIONS.filter((s) =>
      normalizePersianText(s).includes(norm)
    ).slice(0, 8);
  }, [query]);

  const activeLocation = customLocation || location;

  // Fetch live TapsiFood food items with prices when search dropdown is open
  useEffect(() => {
    if (!foodDropdownOpen) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsLoadingPreview(true);
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set("q", query.trim());
        params.set("lat", activeLocation.lat.toFixed(4));
        params.set("lon", activeLocation.lon.toFixed(4));
        params.set("pageSize", "6");

        const res = await fetch(`/api/crawler/search?${params.toString()}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as { items?: SearchedFoodItem[] };
        if (Array.isArray(data.items)) {
          setPreviewItems(data.items.slice(0, 6));
        }
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
          setPreviewItems([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingPreview(false);
        }
      }
    }, query.trim() ? 350 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [foodDropdownOpen, query, activeLocation.lat, activeLocation.lon]);

  const navigateToSearch = (opts?: {
    overrideQuery?: string;
    category?: string;
  }) => {
    const params = new URLSearchParams();
    const finalQuery = (opts?.overrideQuery ?? query).trim();

    if (finalQuery) params.set("q", finalQuery);
    if (opts?.category && opts.category !== "all") {
      params.set("category", opts.category);
    }
    params.set("area", activeLocation.id);
    params.set("areaLabel", activeLocation.label);
    params.set("lat", activeLocation.lat.toFixed(4));
    params.set("lon", activeLocation.lon.toFixed(4));

    setFoodDropdownOpen(false);
    setLocationDropdownOpen(false);
    router.push(`/search-result?${params.toString()}`);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    navigateToSearch();
  };

  const handleLocateMe = () => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      toast.error("مرورگر شما از موقعیت‌یابی پشتیبانی نمی‌کند");
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCustomLocation({
          id: "custom",
          label: "موقعیت فعلی شما",
          city: "ایران",
          district: "مختصات دقیق GPS",
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        });
        setIsLocating(false);
        toast.success("موقعیت فعلی شما با موفقیت ثبت شد");
      },
      () => {
        setIsLocating(false);
        toast.error("دسترسی به موقعیت مکانی داده نشد");
      },
      { timeout: 8000, enableHighAccuracy: false }
    );
  };

  return (
    <section className="w-full flex flex-col gap-5 sm:gap-6 relative z-30">
      {/* Main Rounded Search Pill Bar */}
      <form
        onSubmit={handleSubmit}
        className="w-full rounded-[28px] lg:rounded-full bg-[#FAF9F4]/95 backdrop-blur-xl border border-white shadow-[0_18px_42px_-16px_rgba(20,52,32,0.22),0_4px_14px_rgba(0,0,0,0.04)] p-2.5 sm:p-3 flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5 lg:gap-0"
      >
        {/* RTL Start (Right Side): Mini-Map + Location Selector */}
        <div
          ref={locationBoxRef}
          className="relative flex items-center gap-3 lg:w-[44%] lg:pl-4"
        >
          {/* Mini-map thumbnail (clickable to open map modal) */}
          <button
            type="button"
            onClick={() => {
              setLocationDropdownOpen(false);
              setFoodDropdownOpen(false);
              setMapModalOpen(true);
            }}
            aria-label="باز کردن نقشه برای انتخاب موقعیت"
            title="انتخاب موقعیت روی نقشه"
            className="group relative hidden sm:block w-[124px] lg:w-[138px] h-[72px] rounded-[20px] overflow-hidden shrink-0 border border-[#E5E8E0] hover:border-[#78B987] shadow-inner bg-[#EBF0EA] transition-all cursor-pointer"
          >
            <MiniMapPreview
              lat={activeLocation.lat}
              lon={activeLocation.lon}
              zoom={13}
              alt={`نقشه ${activeLocation.label}`}
              className="opacity-95 group-hover:scale-110 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-[#EAF2EC]/30 via-transparent to-white/20 group-hover:bg-[#153B24]/15 transition-colors" />
            {/* Centered green map pin */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="relative flex items-center justify-center">
                <span className="absolute w-8 h-8 rounded-full bg-[#246A41]/25 animate-ping" />
                <PinFilledIcon className="relative w-7 h-7 text-[#1B6639] drop-shadow-[0_3px_6px_rgba(16,58,32,0.45)] group-hover:-translate-y-0.5 transition-transform" />
              </span>
            </div>
            <span className="absolute bottom-1 inset-x-0 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              <span className="rounded-full bg-[#154A2B]/90 text-white text-[9.5px] font-bold px-2 py-0.5 shadow-sm">
                تغییر روی نقشه
              </span>
            </span>
          </button>

          {/* Floating Locate Me button (overlapping mini-map left edge on sm+) */}
          <button
            type="button"
            onClick={handleLocateMe}
            title="استفاده از موقعیت فعلی من"
            aria-label="استفاده از موقعیت فعلی من"
            className={`sm:-mr-7 z-10 w-9 h-9 rounded-full bg-white border border-[#E5E8DF] shadow-[0_6px_16px_rgba(0,0,0,0.1)] flex items-center justify-center shrink-0 transition-all hover:scale-105 hover:border-[#B9D4C0] ${
              isLocating
                ? "text-[#1F5337] animate-pulse"
                : customLocation
                  ? "text-[#1F5337] ring-2 ring-[#69BE7A]/40"
                  : "text-[#303933]"
            }`}
          >
            <TargetLocateIcon className="w-[18px] h-[18px]" />
          </button>

          {/* Location Dropdown Trigger */}
          <button
            type="button"
            onClick={() => {
              setLocationDropdownOpen((v) => !v);
              setFoodDropdownOpen(false);
            }}
            className="flex-1 min-w-0 flex items-center justify-between gap-2 rounded-[20px] px-3 sm:px-4 py-2.5 text-right hover:bg-white/90 focus:bg-white transition-colors border border-transparent hover:border-[#ECECE3]"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#6B746E]">
                <PinFilledIcon className="w-3.5 h-3.5 text-[#1B5733] shrink-0" />
                <span>موقعیت شما</span>
              </div>
              <div className="mt-0.5 text-sm sm:text-[15.5px] font-extrabold text-[#1E2520] truncate">
                {activeLocation.label}
              </div>
            </div>
            <ChevronDownIcon
              className={`w-4 h-4 text-[#2C3530] shrink-0 transition-transform duration-200 ${
                locationDropdownOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Location Dropdown Menu */}
          {locationDropdownOpen && (
            <div
              style={{ maxHeight: `${locationPlacement.maxHeight}px` }}
              className={`absolute right-0 left-0 sm:right-2 sm:left-auto sm:w-[310px] z-50 rounded-[22px] bg-[#FAF9F4] border border-[#E6E8E0] shadow-[0_22px_48px_-14px_rgba(18,45,28,0.28)] p-2 overflow-y-auto no-scrollbar ${
                locationPlacement.openUpward
                  ? "bottom-[calc(100%+10px)]"
                  : "top-[calc(100%+10px)]"
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setLocationDropdownOpen(false);
                  setMapModalOpen(true);
                }}
                className="w-full rounded-2xl bg-[#1B5733] hover:bg-[#154528] text-white px-3.5 py-2.5 text-[12.5px] font-bold flex items-center justify-center gap-2 mb-2 shadow-sm transition-colors"
              >
                <PinFilledIcon className="w-4 h-4" />
                <span>انتخاب موقعیت روی نقشه</span>
              </button>
              <div className="px-2.5 pt-1 pb-2 border-b border-[#ECECE4]">
                <div className="text-[11.5px] font-bold text-[#6A746E] flex items-center justify-between mb-2">
                  <span>شهرهای ایران</span>
                  {customLocation && (
                    <button
                      type="button"
                      onClick={() => {
                        setCustomLocation(null);
                        setLocationDropdownOpen(false);
                      }}
                      className="text-[#1F5337] hover:underline"
                    >
                      بازگشت به لیست
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {IRAN_CITIES.map((city) => {
                    const isActive = !customLocation && location.id === city.id;
                    return (
                      <button
                        key={city.id}
                        type="button"
                        onClick={() => {
                          setLocation(city);
                          setCustomLocation(null);
                          setLocationDropdownOpen(false);
                        }}
                        className={`rounded-full px-2.5 py-1 text-[11.5px] font-bold transition-colors border ${
                          isActive
                            ? "bg-[#1B5733] text-white border-[#1B5733]"
                            : "bg-white text-[#2C3530] border-[#E4E7DE] hover:border-[#B6CFB9] hover:bg-[#F3F8F4]"
                        }`}
                      >
                        {city.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="px-3 pt-2.5 pb-1 text-[11.5px] font-bold text-[#6A746E]">
                مناطق تهران
              </div>
              <ul className="mt-1 flex flex-col gap-0.5">
                {TEHRAN_LOCATIONS.map((loc) => {
                  const isActive = !customLocation && location.id === loc.id;
                  return (
                    <li key={loc.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setLocation(loc);
                          setCustomLocation(null);
                          setLocationDropdownOpen(false);
                        }}
                        className={`w-full text-right rounded-2xl px-3 py-2.5 transition-all flex items-center justify-between gap-2 ${
                          isActive
                            ? "bg-[#E7F2EA] text-[#1A4D30]"
                            : "hover:bg-white text-[#232A25]"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-[13px] font-bold truncate">
                            {loc.label}
                          </div>
                          <div className="text-[11px] text-[#747E78] truncate mt-0.5">
                            {loc.district}
                          </div>
                        </div>
                        {isActive && (
                          <span className="w-2.5 h-2.5 rounded-full bg-[#1F5A38] shrink-0" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="hidden lg:block h-11 w-[1px] bg-[#E1E3DA] shrink-0 mx-2" />
        <div className="lg:hidden h-[1px] w-full bg-[#E8EAE2]" />

        {/* Middle Section: Food Search Input */}
        <div
          ref={foodBoxRef}
          className="relative flex-1 min-w-0 flex items-center gap-2 rounded-[20px] px-3 sm:px-5 py-2 hover:bg-white/90 focus-within:bg-white transition-colors border border-transparent focus-within:border-[#CBE0D0]"
        >
          <div className="flex-1 min-w-0">
            <label
              htmlFor="hero-food-search-input"
              className="flex items-center gap-1.5 text-[12px] font-bold text-[#1B5733] cursor-pointer"
            >
              <UtensilsIcon className="w-3.5 h-3.5 shrink-0" />
              <span>چی هوس کردی؟</span>
            </label>
            <input
              ref={inputRef}
              id="hero-food-search-input"
              type="text"
              value={query}
              onFocus={() => {
                setFoodDropdownOpen(true);
                setLocationDropdownOpen(false);
              }}
              onChange={(e) => {
                setQuery(e.target.value);
                setFoodDropdownOpen(true);
              }}
              placeholder="مثل کباب، پیتزا، یا..."
              autoComplete="off"
              className="w-full mt-0.5 bg-transparent text-sm sm:text-[15px] font-medium text-[#1F2722] placeholder:text-[#8E9690] focus:outline-none select-text"
            />
          </div>

          {query && (
            <button
              type="button"
              aria-label="پاک کردن متن"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="w-6 h-6 rounded-full bg-[#EAECE5] hover:bg-[#DDE2D8] text-[#4E5852] flex items-center justify-center text-xs shrink-0 transition-colors"
            >
              ×
            </button>
          )}

          <button
            type="button"
            aria-label="نمایش پیشنهادهای غذا"
            onClick={() => {
              setFoodDropdownOpen((v) => !v);
              setLocationDropdownOpen(false);
            }}
            className="p-1.5 text-[#2C3530] hover:text-[#1B5733] transition-colors shrink-0"
          >
            <ChevronDownIcon
              className={`w-4 h-4 transition-transform duration-200 ${
                foodDropdownOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Food Suggestions & Live TapsiFood Items Dropdown */}
          {foodDropdownOpen && (
            <div
              style={{ maxHeight: `${foodPlacement.maxHeight}px` }}
              className={`absolute right-0 left-0 z-50 rounded-[22px] bg-[#FAF9F4] border border-[#E6E8E0] shadow-[0_22px_48px_-14px_rgba(18,45,28,0.28)] p-3 overflow-y-auto no-scrollbar ${
                foodPlacement.openUpward
                  ? "bottom-[calc(100%+10px)]"
                  : "top-[calc(100%+10px)]"
              }`}
            >
              {/* Live food items with prices */}
              <div className="mb-3">
                <div className="flex items-center justify-between px-1 mb-2">
                  <span className="text-[11.5px] font-bold text-[#1E4F34]">
                    {query.trim()
                      ? `آیتم‌های غذایی برای «${query.trim()}»`
                      : "آیتم‌های غذایی پیشنهادی"}
                  </span>
                  <span className="text-[10px] font-semibold bg-[#E7F2EA] text-[#1E4F34] px-2 py-0.5 rounded-full">
                    تپسی‌فود
                  </span>
                </div>

                {isLoadingPreview ? (
                  <div className="flex flex-col gap-2">
                    {Array.from({ length: 3 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-3 p-2 rounded-2xl bg-white border border-[#ECEEE6] animate-pulse"
                      >
                        <div className="w-12 h-12 rounded-xl bg-[#E6E8E2] shrink-0" />
                        <div className="flex-1 space-y-1.5">
                          <div className="h-3 w-2/3 rounded bg-[#E6E8E2]" />
                          <div className="h-2.5 w-1/2 rounded bg-[#ECEEE9]" />
                        </div>
                        <div className="h-6 w-20 rounded-lg bg-[#E6E8E2] shrink-0" />
                      </div>
                    ))}
                  </div>
                ) : previewItems.length > 0 ? (
                  <div className="flex flex-col gap-1.5">
                    {previewItems.map((item) => {
                      const imgSrc =
                        brokenPreviewImages[item.id] || !item.image
                          ? "/styles/main.png"
                          : item.image;
                      return (
                        <a
                          key={item.id}
                          href={item.orderUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setFoodDropdownOpen(false)}
                          className="group flex items-center gap-3 p-2 rounded-2xl bg-white hover:bg-[#F1F7F3] border border-[#E9EBE3] hover:border-[#BED6C3] transition-all"
                        >
                          <img
                            src={imgSrc}
                            alt={item.name}
                            onError={() =>
                              setBrokenPreviewImages((prev) => ({
                                ...prev,
                                [item.id]: true,
                              }))
                            }
                            className="w-12 h-12 rounded-xl object-cover shrink-0 bg-[#ECEEE8]"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-[13px] font-bold text-[#1E2520] group-hover:text-[#1B5733] truncate">
                              {item.name}
                            </div>
                            <div className="text-[11px] text-[#6E7771] truncate mt-0.5 flex items-center gap-1.5">
                              <span className="truncate">{item.restaurant}</span>
                              <span className="text-[#C7CBC4]">•</span>
                              <span className="shrink-0 text-[#1E4F34] font-medium">
                                {item.sourceLabel}
                              </span>
                            </div>
                          </div>
                          <div className="shrink-0 flex flex-col items-end">
                            {item.price > 0 ? (
                              <span className="rounded-lg bg-[#EDF4EE] text-[#1B5733] text-[11.5px] font-extrabold px-2 py-1 whitespace-nowrap">
                                {formatToman(item.price)}
                              </span>
                            ) : (
                              <span className="rounded-lg bg-[#F3F4EE] text-[#4C5650] text-[10.5px] font-bold px-2 py-1 whitespace-nowrap">
                                مشاهده
                              </span>
                            )}
                          </div>
                        </a>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => navigateToSearch()}
                      className="mt-1 w-full text-center rounded-xl bg-[#1E4F34] hover:bg-[#173E29] text-white py-2 text-[12px] font-bold transition-colors"
                    >
                      مشاهده همه نتایج{query.trim() ? ` برای «${query.trim()}»` : ""}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigateToSearch()}
                    className="w-full text-right rounded-2xl bg-white hover:bg-[#E7F2EA] border border-[#E5E8E0] px-3.5 py-2.5 text-[12.5px] font-semibold text-[#1F5337] transition-colors"
                  >
                    جستجوی «{query.trim() || "همه غذاها"}» در صفحه نتایج
                  </button>
                )}
              </div>

              {/* Quick suggestion chips */}
              {filteredSuggestions.length > 0 && (
                <div className="pt-2.5 border-t border-[#E6E8E0]">
                  <div className="text-[11px] font-bold text-[#6A746E] mb-2 px-1">
                    {query.trim() ? "پیشنهادهای مرتبط" : "جستجوهای پرطرفدار"}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {filteredSuggestions.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => {
                          setQuery(item);
                          navigateToSearch({ overrideQuery: item });
                        }}
                        className="rounded-full bg-white hover:bg-[#1B5733] text-[#28312B] hover:text-white border border-[#E5E8E0] hover:border-[#1B5733] px-3 py-1 text-[11.5px] font-semibold transition-all"
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* RTL End (Left Side): Dark Green Search Button */}
        <button
          type="submit"
          aria-label="جستجوی غذا"
          className="h-[52px] lg:h-[68px] lg:w-[98px] rounded-[20px] lg:rounded-[26px] bg-gradient-to-br from-[#23693E] to-[#154A2B] hover:from-[#1E5C36] hover:to-[#113D23] text-white shadow-[0_12px_28px_-8px_rgba(24,88,49,0.65)] hover:shadow-[0_14px_32px_-8px_rgba(24,88,49,0.8)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shrink-0 lg:mr-2"
        >
          <SearchGlassIcon className="w-6 h-6" />
          <span className="lg:hidden text-sm font-bold">جستجوی غذا</span>
        </button>
      </form>

      {/* Popular Categories Strip */}
      <div className="flex flex-col gap-3.5">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 shrink-0">
            <FlameIcon className="w-5 h-5 text-[#78C47E]" />
            <span className="text-sm sm:text-[15px] font-extrabold text-[#1E2520]">
              دسته‌بندی‌های محبوب
            </span>
          </div>
          <div className="flex-1 h-[1px] bg-gradient-to-l from-[#DADCD2] via-[#E5E6DD] to-transparent" />
        </div>

        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1 px-0.5">
          {POPULAR_SEARCH_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() =>
                navigateToSearch({
                  overrideQuery: cat.query,
                  category: cat.id,
                })
              }
              className="group flex-1 min-w-[138px] sm:min-w-[152px] h-[64px] rounded-full bg-[#FAF9F4] hover:bg-white border border-[#E9EAE2] hover:border-[#BED6C3] shadow-[0_6px_18px_-10px_rgba(18,42,26,0.16)] hover:shadow-[0_12px_24px_-12px_rgba(18,42,26,0.24)] hover:-translate-y-0.5 transition-all duration-200 px-2.5 pl-4 flex items-center justify-start gap-3 shrink-0"
            >
              <span className="w-11 h-11 rounded-full overflow-hidden shrink-0 border border-[#EAEBE3] bg-[#EFEFE8] shadow-sm">
                <img
                  src={cat.image}
                  alt={cat.label}
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.dataset.fallback) {
                      img.dataset.fallback = "1";
                      img.src = cat.fallbackImage;
                    }
                  }}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
              </span>
              <span className="text-[13.5px] font-extrabold text-[#232A25] group-hover:text-[#1B5733] transition-colors whitespace-nowrap">
                {cat.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Map Location Picker Modal */}
      <LocationPickerModal
        open={mapModalOpen}
        onClose={() => setMapModalOpen(false)}
        initialLat={activeLocation.lat}
        initialLon={activeLocation.lon}
        initialLabel={activeLocation.label}
        onConfirm={(selected) => {
          setCustomLocation(selected);
          toast.success(`موقعیت «${selected.label}» انتخاب شد`);
        }}
      />
    </section>
  );
}
