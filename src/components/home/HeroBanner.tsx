"use client";

import React, { useEffect, useState } from "react";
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
    ctaHref: "#popular-restaurants",
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?w=1400&h=700&fit=crop&q=85",
  },
  {
    id: 2,
    titlePrefix: "کیفیت ",
    titleHighlight: "اصیل",
    titleSuffix: " و بی‌نظیر",
    subtitle: "انتخابی سالم، تازه و دلچسب از برترین سرآشپزهای شهر",
    ctaText: "مشاهده منو",
    ctaHref: "/branch-menu/mainfood",
    image: "/styles/slider.jpg",
  },
  {
    id: 3,
    titlePrefix: "سفارش ",
    titleHighlight: "سریع",
    titleSuffix: " و مطمئن",
    subtitle: "تحویل گرم و به‌موقع تا درب منزل با بسته‌بندی اختصاصی",
    ctaText: "مشاهده رستوران‌ها",
    ctaHref: "#popular-restaurants",
    image: "/styles/slider2.jpg",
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
      <div className="relative w-full h-[290px] sm:h-[340px] lg:h-[375px] rounded-[24px] overflow-hidden bg-[#133321] shadow-[0_18px_40px_-18px_rgba(16,44,28,0.45)]">
        {/* Background food image positioned toward the left */}
        <img
          src={current.image}
          alt={current.titlePrefix + current.titleHighlight + current.titleSuffix}
          onError={(e) => {
            e.currentTarget.src = "/styles/slider.jpg";
          }}
          className="absolute inset-0 w-full h-full object-cover object-left transition-all duration-700"
        />

        {/* Smooth deep forest-green gradient blending right side into the photo */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(270deg, #133522 0%, rgba(19, 53, 34, 0.96) 34%, rgba(19, 53, 34, 0.78) 52%, rgba(19, 53, 34, 0.22) 72%, rgba(10, 22, 15, 0.12) 100%)",
          }}
        />

        {/* Subtle botanical curve & leaf decoration on the right edge */}
        <div className="pointer-events-none absolute top-0 right-0 h-full w-64 sm:w-72 opacity-90">
          <HeroLeafDecoration />
        </div>

        {/* Right-aligned RTL content */}
        <div className="relative z-10 h-full flex flex-col justify-center items-start px-7 sm:px-12 lg:px-16 max-w-xl">
          <h1 className="text-2xl sm:text-4xl lg:text-[44px] font-extrabold text-white leading-[1.35] tracking-tight">
            <span>{current.titlePrefix}</span>
            <span className="text-[#69BE7A]">{current.titleHighlight}</span>
            <span>{current.titleSuffix}</span>
          </h1>

          <p className="mt-3 sm:mt-4 text-white/85 text-xs sm:text-base font-normal leading-relaxed max-w-md">
            {current.subtitle}
          </p>

          <a
            href={current.ctaHref}
            className="mt-6 sm:mt-7 inline-flex items-center gap-2.5 rounded-full border border-white/60 bg-black/25 hover:bg-white/15 backdrop-blur-sm px-6 py-2.5 text-white text-xs sm:text-sm font-medium transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
          >
            <span>{current.ctaText}</span>
            <ChevronLeftIcon className="w-4 h-4 text-white/90" />
          </a>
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
