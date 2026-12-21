import React from "react";
import type { Metadata } from "next";
import MenuPage from "../../../components/menu/MenuPage";

export const metadata: Metadata = {
  title: "پیش‌غذا",
  description:
    "انواع پیش‌غذا، سوپ و سالاد در منوی ایران خانه — مقایسه قیمت و جزئیات",
  alternates: {
    canonical: "/branch-menu/appetizer",
  },
};

export default function AppetizerPage() {
  return <MenuPage initialCategory="appetizer" />;
}
