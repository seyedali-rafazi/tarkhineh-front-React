import React from "react";
import type { Metadata } from "next";
import MenuPage from "../../../components/menu/MenuPage";

export const metadata: Metadata = {
  title: "نوشیدنی",
  description:
    "انواع نوشیدنی‌های سرد و گرم در منوی ایران خانه — مشاهده و مقایسه قیمت",
  alternates: {
    canonical: "/branch-menu/drink",
  },
};

export default function DrinkPage() {
  return <MenuPage initialCategory="drink" />;
}
