import React from "react";
import type { Metadata } from "next";
import MenuPage from "../../../components/menu/MenuPage";

export const metadata: Metadata = {
  title: "دسر",
  description:
    "انواع دسرهای محبوب و خوشمزه در منوی ایران خانه — مشاهده و مقایسه قیمت",
  alternates: {
    canonical: "/branch-menu/dessert",
  },
};

export default function DessertPage() {
  return <MenuPage initialCategory="dessert" />;
}
