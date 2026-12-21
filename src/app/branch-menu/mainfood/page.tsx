import React from "react";
import type { Metadata } from "next";
import MenuPage from "../../../components/menu/MenuPage";

export const metadata: Metadata = {
  title: "غذای اصلی",
  description:
    "انواع غذاهای اصلی ایرانی و بین‌المللی در منوی ایران خانه — مقایسه قیمت و انتخاب بهترین گزینه",
  alternates: {
    canonical: "/branch-menu/mainfood",
  },
};

export default function MainFoodPage() {
  return <MenuPage initialCategory="main" />;
}
