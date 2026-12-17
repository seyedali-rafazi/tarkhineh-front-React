"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ChevronLeftIcon,
  HeartIcon,
  LeafAccentIcon,
  MapPinIcon,
  StarFilledIcon,
} from "../../icons/HomeIcons";
import type { CategoryId } from "./CategoryBar";

interface RestaurantCard {
  id: number;
  name: string;
  location: string;
  rating: string;
  image: string;
  fallbackImage: string;
  href: string;
  categories: CategoryId[];
}

const popularRestaurants: RestaurantCard[] = [
  {
    id: 1,
    name: "رستوران سنتی نگار",
    location: "تهران، نیاوران",
    rating: "4.8",
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?w=600&h=420&fit=crop&q=85",
    fallbackImage: "/styles/ekbatan.jpg",
    href: "/branch-menu/mainfood",
    categories: ["all", "persian", "salad"],
  },
  {
    id: 2,
    name: "رستوران شاندیز",
    location: "تهران، تجریش",
    rating: "4.6",
    image:
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&h=420&fit=crop&q=85",
    fallbackImage: "/styles/chalos.jpg",
    href: "/branch-menu/mainfood",
    categories: ["all", "kebab", "persian"],
  },
  {
    id: 3,
    name: "رستوران ایتالیایی روما",
    location: "تهران، سعادت آباد",
    rating: "4.7",
    image:
      "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=600&h=420&fit=crop&q=85",
    fallbackImage: "/styles/aghdasieh.jpg",
    href: "/branch-menu/mainfood",
    categories: ["all", "pizza", "burger", "salad"],
  },
  {
    id: 4,
    name: "رستوران عمارت",
    location: "تهران، نیاوران",
    rating: "4.8",
    image:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&h=420&fit=crop&q=85",
    fallbackImage: "/styles/vanak.jpg",
    href: "/branch-menu/dessert",
    categories: ["all", "dessert", "persian", "pizza", "burger", "kebab", "salad"],
  },
];

interface PopularRestaurantsProps {
  selectedCategory: CategoryId;
}

export default function PopularRestaurants({
  selectedCategory,
}: PopularRestaurantsProps) {
  const [favorites, setFavorites] = useState<number[]>([]);

  const toggleFavorite = (id: number) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredRestaurants =
    selectedCategory === "all"
      ? popularRestaurants
      : popularRestaurants.filter((r) => r.categories.includes(selectedCategory));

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
      </div>

      {/* 4-Column Restaurant Card Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {filteredRestaurants.map((restaurant) => {
          const isFav = favorites.includes(restaurant.id);
          return (
            <article
              key={restaurant.id}
              className="group rounded-[20px] bg-white border border-[#ECECE4] shadow-[0_8px_24px_-12px_rgba(24,38,28,0.12)] hover:shadow-[0_18px_36px_-16px_rgba(24,38,28,0.22)] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col"
            >
              {/* Card Image */}
              <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-[#ECECE4]">
                <img
                  src={restaurant.image}
                  alt={restaurant.name}
                  onError={(e) => {
                    e.currentTarget.src = restaurant.fallbackImage;
                  }}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                {/* Top-right Rating Pill */}
                <div className="absolute top-3 right-3 bg-black/65 backdrop-blur-sm text-white rounded-full px-2.5 py-1 text-xs font-semibold flex items-center gap-1 shadow-sm">
                  <StarFilledIcon className="w-3.5 h-3.5 text-[#F5C43D]" />
                  <span dir="ltr">{restaurant.rating}</span>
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
                <div className="min-w-0">
                  <h3 className="font-bold text-[15px] text-[#1E2420] truncate group-hover:text-[#1F4E34] transition-colors">
                    {restaurant.name}
                  </h3>
                  <div className="mt-1.5 flex items-center gap-1 text-xs text-[#6F7571]">
                    <MapPinIcon className="w-3.5 h-3.5 text-[#7C837E] shrink-0" />
                    <span className="truncate">{restaurant.location}</span>
                  </div>
                </div>

                <Link
                  href={restaurant.href}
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
    </section>
  );
}
