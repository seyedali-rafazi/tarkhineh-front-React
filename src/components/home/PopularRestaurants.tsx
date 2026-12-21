"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeftIcon,
  HeartIcon,
  LeafAccentIcon,
  MapPinIcon,
  StarFilledIcon,
} from "../../icons/HomeIcons";
import type {
  CrawledRestaurant,
  CrawlerResponse,
} from "../../lib/crawler/types";
import { toPersianNumbers } from "../../utils/FormatNumber";

function formatRating(rating: number): string {
  return Number.isFinite(rating) ? toPersianNumbers(rating.toFixed(1)) : "—";
}

function RestaurantCardSkeleton() {
  return (
    <article
      aria-hidden="true"
      className="rounded-[20px] bg-white border border-[#ECECE4] shadow-[0_8px_24px_-12px_rgba(24,38,28,0.12)] overflow-hidden flex flex-col animate-pulse"
    >
      <div className="relative h-44 sm:h-48 w-full bg-[#ECECE4]" />
      <div className="p-4 flex items-center justify-between gap-2 bg-white">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="h-4 w-3/4 rounded-md bg-[#E8E8DF]" />
          <div className="h-3 w-1/2 rounded-md bg-[#F0F0E8]" />
        </div>
        <div className="w-8 h-8 rounded-full bg-[#E8E8DF] shrink-0" />
      </div>
    </article>
  );
}

export default function PopularRestaurants() {
  const [restaurants, setRestaurants] = useState<CrawledRestaurant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const controller = new AbortController();

    async function loadPopularRestaurants() {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/crawler/restaurants", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error("دریافت اطلاعات رستوران‌ها ناموفق بود");
        }
        const data = (await res.json()) as CrawlerResponse;
        const list = Array.isArray(data.restaurants) ? data.restaurants : [];

        // Sort by rating (desc), then reviewsCount (desc) to surface the top 4 real restaurants
        const topFour = [...list]
          .sort((a, b) => {
            const ratingDiff = (b.rating || 0) - (a.rating || 0);
            if (Math.abs(ratingDiff) > 0.01) return ratingDiff;
            return (b.reviewsCount || 0) - (a.reviewsCount || 0);
          })
          .slice(0, 4);

        setRestaurants(topFour);
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        setError(
          err instanceof Error
            ? err.message
            : "خطا در بارگذاری رستوران‌های محبوب"
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadPopularRestaurants();
    return () => controller.abort();
  }, []);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const markImageBroken = (id: string) => {
    setBrokenImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  return (
    <section id="popular-restaurants" className="w-full scroll-mt-24 pt-1 pb-6">
      {/* Section Heading with Two-Tone Leaf & Horizontal Rule */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex items-center gap-2.5 shrink-0">
          <LeafAccentIcon className="w-10 h-10 -mr-1" />
          <div>
            <h2 className="text-lg sm:text-[21px] font-extrabold text-[#1E2420] leading-snug">
              رستوران‌های محبوب
            </h2>
            <p className="text-xs text-[#6F7571] mt-0.5">
              انتخاب کاربران، بهترین‌ها
            </p>
          </div>
        </div>
        <div className="flex-1 h-[1px] bg-gradient-to-l from-[#E4E4DC] via-[#E4E4DC] to-transparent" />
        <Link
          href="/restaurants"
          className="text-xs sm:text-sm font-semibold text-[#1E4F34] hover:text-[#2E6E4A] transition-colors shrink-0 flex items-center gap-1"
        >
          <span>مشاهده همه</span>
          <ChevronLeftIcon className="w-4 h-4" />
        </Link>
      </div>

      {/* 4-Column Restaurant Card Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, index) => (
            <RestaurantCardSkeleton key={index} />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-[20px] bg-white border border-[#ECECE4] p-6 text-center text-sm text-[#6F7571]">
          {error}
        </div>
      ) : restaurants.length === 0 ? (
        <div className="rounded-[20px] bg-white border border-[#ECECE4] p-6 text-center text-sm text-[#6F7571]">
          در حال حاضر رستورانی برای نمایش یافت نشد.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {restaurants.map((restaurant) => {
            const isFav = favorites.includes(restaurant.id);
            const detailHref = `/restaurants/${encodeURIComponent(
              restaurant.slug
            )}`;
            const imageSrc =
              brokenImages[restaurant.id] || !restaurant.image
                ? restaurant.fallbackImage || "/images/categories/persian.jpg"
                : restaurant.image;

            return (
              <article
                key={restaurant.id}
                className="group rounded-[20px] bg-white border border-[#ECECE4] shadow-[0_8px_24px_-12px_rgba(24,38,28,0.12)] hover:shadow-[0_18px_36px_-16px_rgba(24,38,28,0.22)] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col"
              >
                {/* Card Image */}
                <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-[#ECECE4]">
                  <Link href={detailHref} className="block w-full h-full">
                    <img
                      src={imageSrc}
                      alt={restaurant.name}
                      onError={() => markImageBroken(restaurant.id)}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </Link>

                  {/* Top-right Rating Pill */}
                  <div className="absolute top-3 right-3 bg-black/65 backdrop-blur-sm text-white rounded-full px-2.5 py-1 text-xs font-semibold flex items-center gap-1 shadow-sm pointer-events-none">
                    <StarFilledIcon className="w-3.5 h-3.5 text-[#F5C43D]" />
                    <span dir="ltr">{formatRating(restaurant.rating)}</span>
                  </div>

                  {/* Top-left Favorite Heart Button */}
                  <button
                    type="button"
                    aria-label="افزودن به علاقه‌مندی‌ها"
                    onClick={() => toggleFavorite(restaurant.id)}
                    className={`absolute top-3 left-3 w-8 h-8 rounded-full backdrop-blur-sm flex items-center justify-center transition-all duration-200 ${
                      isFav
                        ? "bg-white/90 text-[#E03E4E] scale-105"
                        : "bg-black/45 hover:bg-black/65 text-white"
                    }`}
                  >
                    <HeartIcon filled={isFav} className="w-4 h-4" />
                  </button>
                </div>

                {/* Card Body */}
                <div className="p-4 flex items-center justify-between gap-2 bg-white">
                  <Link href={detailHref} className="min-w-0 flex-1">
                    <h3 className="font-bold text-[15px] text-[#1E2420] truncate group-hover:text-[#1F4E34] transition-colors">
                      {toPersianNumbers(restaurant.name)}
                    </h3>
                    <div className="mt-1.5 flex items-center gap-1 text-xs text-[#6F7571]">
                      <MapPinIcon className="w-3.5 h-3.5 text-[#7C837E] shrink-0" />
                      <span className="truncate">
                        {toPersianNumbers(
                          restaurant.location ||
                            `${restaurant.city}${
                              restaurant.neighborhood
                                ? `، ${restaurant.neighborhood}`
                                : ""
                            }`
                        )}
                      </span>
                    </div>
                  </Link>

                  <Link
                    href={detailHref}
                    aria-label={`مشاهده ${restaurant.name}`}
                    className="w-8 h-8 rounded-full bg-[#1C4730] hover:bg-[#286343] text-white flex items-center justify-center transition-all duration-200 group-hover:scale-105 shrink-0 shadow-sm"
                  >
                    <ChevronLeftIcon className="w-4 h-4" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
