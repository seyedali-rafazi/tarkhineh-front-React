"use client";

import React, { useState } from "react";
import HeroBanner from "./HeroBanner";
import HeroSearchBox from "./HeroSearchBox";
import CategoryBar, { type CategoryId } from "./CategoryBar";
import PopularRestaurants from "./PopularRestaurants";
import MenuInroduction from "./MenuInroduction";
import Footer from "../../ui/Footer";

function HomeLayout() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>("all");

  return (
    <div className="w-full min-h-screen bg-[#F7F7F2] relative overflow-x-clip flex flex-col">
      {/* Subtle botanical background leaf watermark on left edge */}
      <svg
        aria-hidden="true"
        viewBox="0 0 180 320"
        fill="none"
        className="pointer-events-none hidden xl:block absolute left-0 top-[420px] w-36 h-64 text-[#E8E9DF] opacity-80"
      >
        <path
          d="M-20 40C40 45 95 95 105 165C55 170 5 135 -20 40Z"
          fill="currentColor"
        />
        <path
          d="M-10 190C35 175 85 205 110 265C60 285 10 260 -10 190Z"
          fill="currentColor"
          opacity="0.65"
        />
      </svg>

      {/* Main Home Content Container */}
      <main className="relative z-10 w-full max-w-[1320px] mx-auto px-4 sm:px-6 flex flex-col gap-6 sm:gap-7">
        <HeroBanner />
        <HeroSearchBox />
        <CategoryBar
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />
        <PopularRestaurants selectedCategory={selectedCategory} />
        <div className="pt-2">
          <MenuInroduction />
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default HomeLayout;
