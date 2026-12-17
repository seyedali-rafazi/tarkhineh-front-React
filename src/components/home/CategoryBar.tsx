"use client";

import React, { useRef } from "react";
import {
  BurgerIcon,
  ChevronLeftIcon,
  ClocheIcon,
  DessertCupcakeIcon,
  KebabSkewerIcon,
  PersianFoodIcon,
  PizzaSliceIcon,
  SaladBowlIcon,
} from "../../icons/HomeIcons";

export type CategoryId =
  | "all"
  | "pizza"
  | "burger"
  | "kebab"
  | "persian"
  | "salad"
  | "dessert";

interface CategoryItem {
  id: CategoryId;
  label: string;
  renderIcon: (active: boolean) => React.ReactNode;
}

const categories: CategoryItem[] = [
  {
    id: "all",
    label: "همه دسته‌ها",
    renderIcon: (active) => <ClocheIcon active={active} className="w-8 h-8" />,
  },
  {
    id: "pizza",
    label: "پیتزا",
    renderIcon: () => <PizzaSliceIcon className="w-8 h-8" />,
  },
  {
    id: "burger",
    label: "برگر",
    renderIcon: () => <BurgerIcon className="w-8 h-8" />,
  },
  {
    id: "kebab",
    label: "کباب",
    renderIcon: () => <KebabSkewerIcon className="w-8 h-8" />,
  },
  {
    id: "persian",
    label: "غذاهای ایرانی",
    renderIcon: () => <PersianFoodIcon className="w-8 h-8" />,
  },
  {
    id: "salad",
    label: "سالاد و پیش‌غذا",
    renderIcon: () => <SaladBowlIcon className="w-8 h-8" />,
  },
  {
    id: "dessert",
    label: "دسر و نوشیدنی",
    renderIcon: () => <DessertCupcakeIcon className="w-8 h-8" />,
  },
];

interface CategoryBarProps {
  selectedCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
}

export default function CategoryBar({
  selectedCategory,
  onSelectCategory,
}: CategoryBarProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleScrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -240, behavior: "smooth" });
    }
  };

  return (
    <section className="w-full">
      <div className="flex items-center gap-3">
        <div
          ref={scrollRef}
          className="flex-1 flex items-center gap-3 sm:gap-3.5 overflow-x-auto no-scrollbar py-2 px-0.5"
        >
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`group flex-1 min-w-[126px] sm:min-w-[138px] h-[86px] rounded-[22px] flex flex-col items-center justify-center gap-1.5 px-3 transition-all duration-200 ${
                  isActive
                    ? "bg-[#1F4E34] text-white shadow-[0_12px_24px_-10px_rgba(31,78,52,0.65)] scale-[1.01]"
                    : "bg-white/95 text-[#272D29] border border-[#ECECE4] shadow-[0_4px_14px_rgba(0,0,0,0.03)] hover:border-[#BFD5C4] hover:-translate-y-0.5 hover:shadow-md"
                }`}
              >
                <span
                  className={`transition-transform duration-200 group-hover:scale-105 ${
                    isActive ? "text-white" : "text-[#2A302C]"
                  }`}
                >
                  {cat.renderIcon(isActive)}
                </span>
                <span
                  className={`text-xs sm:text-[13px] whitespace-nowrap ${
                    isActive ? "font-semibold text-white" : "font-medium text-[#323834]"
                  }`}
                >
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Left scroll / next circular button */}
        <button
          type="button"
          aria-label="دسته‌های بعدی"
          onClick={handleScrollLeft}
          className="hidden sm:flex w-10 h-10 rounded-full bg-white border border-[#E9E9E1] shadow-[0_4px_12px_rgba(0,0,0,0.04)] items-center justify-center text-[#2B312D] hover:bg-[#F0F5F1] hover:border-[#C5DBC9] transition-all shrink-0"
        >
          <ChevronLeftIcon className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
