"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import type {
  CrawledMenuItem,
  CrawledRestaurant,
} from "../../lib/crawler/types";
import Footer from "../../ui/Footer";

function toPersianDigits(num: number | string): string {
  return String(num).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

function formatPriceToman(val: number): string {
  return toPersianDigits(val.toLocaleString("en-US"));
}

function formatLocation(restaurant: CrawledRestaurant): string {
  if (
    restaurant.neighborhood &&
    restaurant.city &&
    restaurant.neighborhood !== restaurant.city
  ) {
    return `${restaurant.city}، ${restaurant.neighborhood}`;
  }
  return restaurant.city || restaurant.location;
}

const MENU_TABS: {
  id: "all" | CrawledMenuItem["category"];
  label: string;
}[] = [
  { id: "all", label: "همه آیتم‌ها" },
  { id: "main", label: "غذای اصلی" },
  { id: "appetizer", label: "پیش‌غذا و سالاد" },
  { id: "dessert", label: "دسر" },
  { id: "drink", label: "نوشیدنی" },
];

function resolveOrderUrl(
  item: CrawledMenuItem,
  restaurant: CrawledRestaurant
): string | null {
  const candidates = [item.orderUrl, restaurant.website, restaurant.sourceUrl];
  for (const url of candidates) {
    if (typeof url === "string" && /^https?:\/\//i.test(url.trim())) {
      return url.trim();
    }
  }
  return null;
}

export default function RestaurantDetailPage({
  restaurant,
}: {
  restaurant: CrawledRestaurant;
}) {
  const [activeTab, setActiveTab] = useState<
    "all" | CrawledMenuItem["category"]
  >("all");
  const [menuSearch, setMenuSearch] = useState("");
  const [selectedItem, setSelectedItem] = useState<CrawledMenuItem | null>(
    null
  );
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const markImageBroken = (id: string) => {
    setBrokenImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const filteredItems = useMemo(() => {
    let list = restaurant.menuItems || [];
    if (activeTab !== "all") {
      list = list.filter((item) => item.category === activeTab);
    }
    if (menuSearch.trim()) {
      const q = menuSearch.trim().toLowerCase();
      list = list.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.ingredients?.some((ing) => ing.toLowerCase().includes(q))
      );
    }
    return list;
  }, [restaurant.menuItems, activeTab, menuSearch]);

  const tabCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: restaurant.menuItems.length,
      main: 0,
      appetizer: 0,
      dessert: 0,
      drink: 0,
    };
    restaurant.menuItems.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });
    return counts;
  }, [restaurant.menuItems]);

  return (
    <div className="w-full min-h-screen bg-[#F7F7F2] flex flex-col">
      <main className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 pt-4 pb-10 flex flex-col gap-5">
        {/* Back Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <Link
            href="/restaurants"
            className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E6E6DE] hover:border-[#1F5337] text-[#2B332E] hover:text-[#1F5337] px-3.5 py-1.5 text-[12px] font-semibold shadow-sm transition-colors"
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              className="w-3.5 h-3.5"
              aria-hidden="true"
            >
              <path
                d="M6 3.5L10.5 8L6 12.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>بازگشت به رستوران‌ها</span>
          </Link>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF4EE] border border-[#CBE0D2] px-3 py-1 text-[11px] font-semibold text-[#1F5337]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
            <span>{restaurant.sourceLabel}</span>
          </div>
        </div>

        {/* Compact Restaurant Header */}
        <section className="rounded-[20px] bg-white border border-[#E7E7DF] p-4 sm:p-5 shadow-[0_8px_24px_-16px_rgba(22,42,29,0.16)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
            {/* Compact Thumbnail */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-[14px] overflow-hidden bg-[#192A20] shrink-0 border border-[#E5E5DC]">
              {restaurant.image ? (
                <img
                  src={restaurant.image}
                  alt={restaurant.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-1.5 text-center text-[10px] font-bold text-white/90">
                  {restaurant.sourceLabel}
                </div>
              )}
            </div>

            {/* Title + Compact Meta */}
            <div className="min-w-0 flex-1 flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[17px] sm:text-[21px] font-extrabold text-[#1E2520] leading-snug truncate">
                  {restaurant.name}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF9C3] border border-[#FDE68A] px-2 py-0.5 text-[11px] font-bold text-[#854D0E] shrink-0">
                  ★ {toPersianDigits(restaurant.rating.toFixed(1))}
                  {restaurant.reviewsCount > 0 && (
                    <span className="font-medium text-[#A16207]">
                      ({toPersianDigits(restaurant.reviewsCount.toLocaleString("en-US"))})
                    </span>
                  )}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] sm:text-[12px] text-[#5F6963]">
                <span className="inline-flex items-center gap-1">
                  <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 text-[#4E9362] shrink-0" aria-hidden="true">
                    <path fillRule="evenodd" d="M9.69 18.933l.003.001C9.89 19.02 10 19 10 19s.11.02.308-.066l.002-.001.006-.003.018-.008a5.741 5.741 0 00.281-.14c.186-.096.446-.24.757-.433.62-.384 1.445-.966 2.274-1.765C15.302 14.988 17 12.493 17 9A7 7 0 103 9c0 3.492 1.698 5.988 3.355 7.584a13.731 13.731 0 002.273 1.765 11.842 11.842 0 00.976.544l.062.029.018.008.006.003zM10 11.25a2.25 2.25 0 100-4.5 2.25 2.25 0 000 4.5z" clipRule="evenodd" />
                  </svg>
                  <span>{formatLocation(restaurant)}</span>
                </span>

                <span className="inline-flex items-center gap-1">
                  <svg viewBox="0 0 24 24" fill="none" className="w-3.5 h-3.5 text-[#4E9362] shrink-0" aria-hidden="true">
                    <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="2" />
                    <path d="M12 7.5V12L15 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>
                    {toPersianDigits(restaurant.openingHours || "۱۲:۰۰ تا ۲۳:۳۰")}
                  </span>
                </span>

                {restaurant.etaMinutes ? (
                  <span>
                    ارسال ~{toPersianDigits(restaurant.etaMinutes)} دقیقه
                  </span>
                ) : null}

                <span>
                  میانگین {formatPriceToman(restaurant.avgPrice)} تومان
                </span>
              </div>
            </div>
          </div>

          {(restaurant.website ||
            (restaurant.sourceUrl &&
              restaurant.sourceUrl.startsWith("http"))) && (
            <a
              href={restaurant.website || restaurant.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1F5337] hover:bg-[#19442D] text-white px-5 py-2 text-[12px] font-semibold shrink-0 transition-colors"
            >
              <span>سفارش در {restaurant.sourceLabel}</span>
              <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5" aria-hidden="true">
                <path
                  d="M5 11L11 5M11 5H6.5M11 5V9.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          )}
        </section>

        {/* Menu Controls: Tabs + Search */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {MENU_TABS.map((tab) => {
              const count = tabCounts[tab.id] || 0;
              if (tab.id !== "all" && count === 0) return null;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-semibold border transition-all ${
                    isActive
                      ? "bg-[#1F5337] text-white border-[#1F5337] shadow-sm"
                      : "bg-white text-[#3F4843] border-[#E6E6DE] hover:border-[#5EA872]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="opacity-75 text-[11px]">
                    ({toPersianDigits(count)})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-[300px]">
            <input
              type="text"
              value={menuSearch}
              onChange={(e) => setMenuSearch(e.target.value)}
              placeholder="جستجو در منوی این رستوران..."
              className="w-full rounded-full bg-white border border-[#E4E4DC] pr-4 pl-10 py-2.5 text-[12.5px] text-[#1E2520] placeholder:text-[#8E9691] focus:border-[#1F5337] focus:outline-none shadow-sm"
            />
            {menuSearch && (
              <button
                type="button"
                onClick={() => setMenuSearch("")}
                aria-label="پاک کردن جستجو"
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-[#7B847E] hover:text-[#1E2520]"
              >
                ✕
              </button>
            )}
          </div>
        </section>

        {/* Menu Items Grid */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[19px] font-extrabold text-[#1E2520]">
              آیتم‌های منو ({toPersianDigits(filteredItems.length)})
            </h2>
          </div>

          {restaurant.menuItems.length === 0 ? (
            <div className="rounded-[22px] bg-white border border-[#EAEAE2] py-14 px-6 text-center flex flex-col items-center gap-3">
              <p className="text-[16px] font-extrabold text-[#1E2520]">
                منوی لحظه‌ای این رستوران در {restaurant.sourceLabel} قرار دارد
              </p>
              <p className="text-[13px] text-[#6B746F] max-w-[500px] leading-relaxed">
                {restaurant.source === "snappfood"
                  ? "اسنپ‌فود دسترسی مستقیم سرور به لیست قیمت و غذاهای داخلی هر شعبه را محدود کرده است (403/400). برای مشاهده منوی کامل و ثبت سفارش واقعی، می‌توانید مستقیم وارد صفحه‌ی این رستوران در اسنپ‌فود شوید."
                  : `برای مشاهده منوی کامل و ثبت سفارش، می‌توانید مستقیم وارد صفحه‌ی این رستوران در ${restaurant.sourceLabel} شوید.`}
              </p>
              {(restaurant.website || restaurant.sourceUrl) && (
                <a
                  href={restaurant.website || restaurant.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#1F5337] hover:bg-[#19442D] text-white px-6 py-3 text-[13px] font-semibold shadow-sm transition-colors"
                >
                  <span>مشاهده منوی کامل و سفارش در {restaurant.sourceLabel}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="rounded-[22px] bg-white border border-[#EAEAE2] py-14 px-6 text-center">
              <p className="text-[15px] font-bold text-[#1E2520]">
                آیتمی با این فیلتر پیدا نشد
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("all");
                  setMenuSearch("");
                }}
                className="mt-3 rounded-full bg-[#1F5337] text-white px-5 py-2 text-xs font-semibold hover:bg-[#19442D]"
              >
                نمایش همه آیتم‌ها
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filteredItems.map((item) => {
                const targetUrl = resolveOrderUrl(item, restaurant);

                const cardInner = (
                  <>
                    <div className="relative h-44 w-full bg-[#EAEAE2] overflow-hidden">
                      {item.image && !brokenImages[item.id] ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          loading="lazy"
                          onError={() => markImageBroken(item.id)}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#285A3F] to-[#1A3D2A] flex items-center justify-center p-4 text-center text-white/90 text-[13px] font-bold">
                          {item.name}
                        </div>
                      )}
                      <span className="absolute top-3 right-3 rounded-full bg-[#151F18]/75 backdrop-blur-sm px-2.5 py-0.5 text-[11px] font-bold text-white">
                        ★ {toPersianDigits(item.rating.toFixed(1))}
                      </span>
                      {item.discountPercentage &&
                        item.discountPercentage > 0 && (
                          <span className="absolute top-3 left-3 rounded-full bg-[#DC2626] px-2 py-0.5 text-[10.5px] font-bold text-white shadow-sm">
                            {toPersianDigits(item.discountPercentage)}٪ تخفیف
                          </span>
                        )}
                      <span className="absolute bottom-2.5 right-2.5 rounded-full bg-white/92 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#1F5337]">
                        {item.categoryLabel}
                      </span>
                    </div>

                    <div className="p-4 flex flex-col justify-between flex-1 gap-3">
                      <div>
                        <h3 className="text-[15px] font-extrabold text-[#1E2520] group-hover:text-[#1F5337] transition-colors line-clamp-1">
                          {item.name}
                        </h3>
                        <p className="mt-1.5 text-[12px] text-[#6B746F] leading-relaxed line-clamp-2">
                          {item.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#4E5A53]">
                        {item.prepTimeMinutes && (
                          <span className="rounded-full bg-[#F2F4F0] px-2.5 py-0.5">
                            ⏱ {toPersianDigits(item.prepTimeMinutes)} دقیقه
                          </span>
                        )}
                        {item.calories && (
                          <span className="rounded-full bg-[#F2F4F0] px-2.5 py-0.5">
                            🔥 {toPersianDigits(item.calories)} کالری
                          </span>
                        )}
                      </div>

                      <div className="pt-2 border-t border-[#F0F0E8] flex items-center justify-between gap-2">
                        <div className="flex flex-col leading-tight">
                          {item.originalPrice &&
                            item.originalPrice > item.price && (
                              <span className="text-[10.5px] text-[#9CA3AF] line-through">
                                {formatPriceToman(item.originalPrice)} تومان
                              </span>
                            )}
                          <span className="text-[13.5px] font-extrabold text-[#1F5337]">
                            {item.price > 0 ? (
                              <>
                                {formatPriceToman(item.price)}{" "}
                                <span className="text-[11px] font-medium text-[#6B746F]">
                                  تومان
                                </span>
                              </>
                            ) : (
                              "مشاهده قیمت"
                            )}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {item.ingredients && item.ingredients.length > 0 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setSelectedItem(item);
                              }}
                              className="text-[10.5px] font-medium text-[#6B746F] hover:text-[#1F5337] transition-colors"
                            >
                              مواد اولیه
                            </button>
                          )}
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#EDF3EE] group-hover:bg-[#1F5337] text-[#1F5337] group-hover:text-white px-2.5 py-1 text-[10.5px] font-semibold transition-colors">
                            <span>سفارش</span>
                            <span aria-hidden="true">↗</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </>
                );

                const cardClassName =
                  "group rounded-[20px] bg-white border border-[#ECECE4] shadow-[0_8px_22px_-12px_rgba(24,38,28,0.12)] hover:shadow-[0_18px_36px_-14px_rgba(24,38,28,0.2)] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col";

                return targetUrl ? (
                  <a
                    key={item.id}
                    href={targetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cardClassName}
                  >
                    {cardInner}
                  </a>
                ) : (
                  <article key={item.id} className={cardClassName}>
                    {cardInner}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Address Footer Card */}
        {restaurant.address && (
          <section className="rounded-[20px] bg-white border border-[#E7E7DF] p-5 flex flex-col gap-1.5">
            <h3 className="text-[14px] font-extrabold text-[#1E2520]">
              آدرس کامل
            </h3>
            <p className="text-[12.5px] text-[#5B645F] leading-relaxed">
              {restaurant.address}
            </p>
          </section>
        )}
      </main>

      {/* Item Quick-View Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="w-full max-w-[540px] rounded-[24px] bg-white overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-56 w-full bg-[#EAEAE2]">
              {selectedItem.image ? (
                <img
                  src={selectedItem.image}
                  alt={selectedItem.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#285A3F] to-[#1A3D2A] flex items-center justify-center p-6 text-center text-white text-[18px] font-bold">
                  {selectedItem.name}
                </div>
              )}
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="بستن"
                className="absolute top-3 left-3 w-9 h-9 rounded-full bg-black/55 text-white hover:bg-black/80 flex items-center justify-center text-sm"
              >
                ✕
              </button>
            </div>

            <div className="p-6 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold text-[#356247]">
                    {selectedItem.categoryLabel}
                  </span>
                  <h3 className="text-[20px] font-extrabold text-[#1E2520] mt-0.5">
                    {selectedItem.name}
                  </h3>
                </div>
                <span className="rounded-full bg-[#FEF9C3] text-[#854D0E] px-2.5 py-1 text-[12px] font-bold shrink-0">
                  ★ {toPersianDigits(selectedItem.rating.toFixed(1))}
                </span>
              </div>

              <p className="text-[13px] text-[#5B645F] leading-relaxed">
                {selectedItem.description}
              </p>

              {selectedItem.ingredients &&
                selectedItem.ingredients.length > 0 && (
                  <div>
                    <h4 className="text-[12.5px] font-bold text-[#1E2520] mb-2">
                      مواد اولیه:
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedItem.ingredients.map((ing) => (
                        <span
                          key={ing}
                          className="rounded-full bg-[#EDF3EE] text-[#2F5940] px-3 py-1 text-[11.5px] font-medium"
                        >
                          {ing}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

              <div className="pt-3 border-t border-[#EFEFE8] flex items-center justify-between gap-3">
                <span className="text-[17px] font-extrabold text-[#1F5337]">
                  {formatPriceToman(selectedItem.price)}{" "}
                  <span className="text-[12px] font-medium text-[#6B746F]">
                    تومان
                  </span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedItem(null)}
                    className="rounded-full border border-[#DDE2DC] text-[#3F4843] hover:bg-[#F4F5F1] px-4 py-2 text-[12.5px] font-semibold transition-colors"
                  >
                    بستن
                  </button>
                  {(() => {
                    const modalUrl = resolveOrderUrl(selectedItem, restaurant);
                    return modalUrl ? (
                      <a
                        href={modalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#1F5337] hover:bg-[#19442D] text-white px-5 py-2 text-[12.5px] font-semibold transition-colors"
                      >
                        <span>سفارش در {restaurant.sourceLabel}</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    ) : null;
                  })()}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
