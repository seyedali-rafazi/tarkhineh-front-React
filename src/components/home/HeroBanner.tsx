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

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const current = heroSlides[activeIndex];

  return (
    <section className="w-full pt-3 sm:pt-4">
      <div className="relative w-full h-[290px] sm:h-[340px] lg:h-[375px] rounded-[24px] overflow-hidden bg-[#141D17] shadow-[0_18px_40px_-18px_rgba(16,44,28,0.4)]">
        {/* Background food image positioned toward the left */}
        <img
          src={current.image}
          alt={current.titlePrefix + current.titleHighlight + current.titleSuffix}
          className="absolute inset-0 w-full h-full object-cover object-left transition-all duration-700"
        />

        {/* Subtle dark readability scrim only behind right-side text — keeps food vivid */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(270deg, rgba(14, 24, 18, 0.88) 0%, rgba(14, 24, 18, 0.62) 28%, rgba(14, 24, 18, 0.18) 48%, rgba(0, 0, 0, 0) 68%)",
          }}
        />

        {/* Subtle botanical curve & leaf decoration on the right edge */}
        <div className="pointer-events-none absolute top-0 right-0 h-full w-64 sm:w-72 opacity-45">
          <HeroLeafDecoration />
        </div>

        {/* Right-aligned RTL content */}
        <div className="relative z-10 h-full flex flex-col justify-center items-start px-7 sm:px-12 lg:px-16 max-w-2xl">
          <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-white leading-[1.45] tracking-tight">
            <span>{current.titlePrefix}</span>
            <span className="text-[#69BE7A]">{current.titleHighlight}</span>
            <span>{current.titleSuffix}</span>
          </h1>

          <p className="mt-3 sm:mt-4 text-white/85 text-xs sm:text-base font-normal leading-relaxed max-w-md">
            {current.subtitle}
          </p>

          <Link
            href={current.ctaHref}
            className="mt-6 sm:mt-7 inline-flex items-center gap-2.5 rounded-full border border-white/60 bg-black/25 hover:bg-white/15 backdrop-blur-sm px-6 py-2.5 text-white text-xs sm:text-sm font-medium transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
          >
            <span>{current.ctaText}</span>
            <ChevronLeftIcon className="w-4 h-4 text-white/90" />
          </Link>
        </div>

        {/* Pagination dots at bottom-right */}
        <div className="absolute bottom-5 right-7 sm:right-10 z-20 flex items-center gap-2">
          {heroSlides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`اسلاید ${idx + 1}`}
              onClick={() => setActiveIndex(idx)}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                idx === activeIndex
                  ? "w-2.5 bg-[#69BE7A] shadow-[0_0_8px_rgba(105,190,122,0.7)]"
                  : "w-2.5 bg-white/35 hover:bg-white/60"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
