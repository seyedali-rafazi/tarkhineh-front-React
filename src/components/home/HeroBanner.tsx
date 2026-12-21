"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeftIcon, HeroLeafDecoration } from "../../icons/HomeIcons";

interface SlideItem {
  id: number;
  titlePrefix: string;
  titleHighlight: string;
  titleSuffix: string;
  subtitle: string;
  ctaText: string;
  ctaHref: string;
  image: string;
}

const SLIDE_INTERVAL_MS = 6500;

const heroSlides: SlideItem[] = [
  {
    id: 1,
    titlePrefix: "طعم ",
    titleHighlight: "لذت",
    titleSuffix: " در هر لحظه",
    subtitle: "بهترین رستوران‌ها و خوشمزه‌ترین غذاها، در یک قدمی شما",
    ctaText: "مشاهده رستوران‌ها",
    ctaHref: "/restaurants",
    image: "/styles/footer-steak.jpg",
  },
  {
    id: 2,
    titlePrefix: "کیفیت ",
    titleHighlight: "اصیل",
    titleSuffix: " و بی‌نظیر",
    subtitle: "انتخابی سالم، تازه و دلچسب از برترین سرآشپزهای شهر",
    ctaText: "مشاهده منو",
    ctaHref: "/branch-menu",
    image: "/styles/restaurants-hero.jpg",
  },
  {
    id: 3,
    titlePrefix: "سفارش ",
    titleHighlight: "سریع",
    titleSuffix: " و مطمئن",
    subtitle: "تحویل گرم و به‌موقع تا درب منزل با بسته‌بندی اختصاصی",
    ctaText: "مشاهده رستوران‌ها",
    ctaHref: "/restaurants",
    image: "/styles/menu-hero.jpg",
  },
];

export default function HeroBanner() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % heroSlides.length);
    }, SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [activeIndex, isPaused]);

  return (
    <section className="w-full pt-3 sm:pt-4">
      <div
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="relative w-full h-[290px] sm:h-[340px] lg:h-[375px] rounded-[24px] overflow-hidden bg-[#141D17] shadow-[0_18px_40px_-18px_rgba(16,44,28,0.4)]"
      >
        {/* Stacked background images for smooth crossfade + gentle zoom */}
        {heroSlides.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <img
              key={slide.id}
              src={slide.image}
              alt={slide.titlePrefix + slide.titleHighlight + slide.titleSuffix}
              aria-hidden={!isActive}
              className={`absolute inset-0 w-full h-full object-cover object-left transition-[opacity,transform] duration-[1000ms] ease-out will-change-[opacity,transform] ${
                isActive
                  ? "opacity-100 scale-100 z-[1]"
                  : "opacity-0 scale-105 z-0 pointer-events-none"
              }`}
            />
          );
        })}

        {/* Subtle dark readability scrim only behind right-side text — keeps food vivid */}
        <div
          className="absolute inset-0 z-[2] pointer-events-none"
          style={{
            background:
              "linear-gradient(270deg, rgba(14, 24, 18, 0.88) 0%, rgba(14, 24, 18, 0.62) 28%, rgba(14, 24, 18, 0.18) 48%, rgba(0, 0, 0, 0) 68%)",
          }}
        />

        {/* Subtle botanical curve & leaf decoration on the right edge */}
        <div className="pointer-events-none absolute top-0 right-0 h-full w-64 sm:w-72 opacity-45 z-[3]">
          <HeroLeafDecoration />
        </div>

        {/* Stacked RTL content layers for smooth fade + lift transitions */}
        <div className="relative z-10 h-full max-w-2xl">
          {heroSlides.map((slide, idx) => {
            const isActive = idx === activeIndex;
            return (
              <div
                key={slide.id}
                aria-hidden={!isActive}
                className={`absolute inset-0 flex flex-col justify-center items-start px-7 sm:px-12 lg:px-16 transition-all duration-700 ease-out ${
                  isActive
                    ? "opacity-100 translate-y-0 pointer-events-auto"
                    : "opacity-0 translate-y-3 pointer-events-none"
                }`}
              >
                {idx === 0 ? (
                  <h1
                    className={`text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-white leading-[1.45] tracking-tight transition-all duration-700 ease-out ${
                      isActive
                        ? "opacity-100 translate-y-0 delay-75"
                        : "opacity-0 translate-y-3"
                    }`}
                  >
                    <span>{slide.titlePrefix}</span>
                    <span className="text-[#69BE7A]">{slide.titleHighlight}</span>
                    <span>{slide.titleSuffix}</span>
                  </h1>
                ) : (
                  <h2
                    className={`text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-white leading-[1.45] tracking-tight transition-all duration-700 ease-out ${
                      isActive
                        ? "opacity-100 translate-y-0 delay-75"
                        : "opacity-0 translate-y-3"
                    }`}
                  >
                    <span>{slide.titlePrefix}</span>
                    <span className="text-[#69BE7A]">{slide.titleHighlight}</span>
                    <span>{slide.titleSuffix}</span>
                  </h2>
                )}

                <p
                  className={`mt-3 sm:mt-4 text-white/85 text-xs sm:text-base font-normal leading-relaxed max-w-md transition-all duration-700 ease-out ${
                    isActive
                      ? "opacity-100 translate-y-0 delay-150"
                      : "opacity-0 translate-y-3"
                  }`}
                >
                  {slide.subtitle}
                </p>

                <Link
                  href={slide.ctaHref}
                  tabIndex={isActive ? 0 : -1}
                  className={`mt-6 sm:mt-7 inline-flex items-center gap-2.5 rounded-full border border-white/60 bg-black/25 hover:bg-white/15 backdrop-blur-sm px-6 py-2.5 text-white text-xs sm:text-sm font-medium transition-all duration-500 ease-out hover:scale-[1.02] active:scale-[0.98] ${
                    isActive
                      ? "opacity-100 translate-y-0 delay-200"
                      : "opacity-0 translate-y-3"
                  }`}
                >
                  <span>{slide.ctaText}</span>
                  <ChevronLeftIcon className="w-4 h-4 text-white/90" />
                </Link>
              </div>
            );
          })}
        </div>

        {/* Pagination pill dots at bottom-right */}
        <div className="absolute bottom-5 right-7 sm:right-10 z-20 flex items-center gap-2">
          {heroSlides.map((slide, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                aria-label={`اسلاید ${idx + 1}`}
                aria-current={isActive ? "true" : undefined}
                onClick={() => setActiveIndex(idx)}
                className={`h-2.5 rounded-full transition-all duration-500 ease-out ${
                  isActive
                    ? "w-7 bg-[#69BE7A] shadow-[0_0_10px_rgba(105,190,122,0.75)]"
                    : "w-2.5 bg-white/35 hover:bg-white/65"
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
