import React from "react";
import type { Metadata } from "next";
import MenuPage from "../../components/menu/MenuPage";

export const metadata: Metadata = {
  title: "منو",
  description:
    "منوی متنوع و وسوسه‌انگیز ایران خانه از غذاهای اصیل ایرانی تا محبوب‌ترین غذاهای بین‌المللی، دسرها و نوشیدنی‌ها",
  alternates: {
    canonical: "/branch-menu",
  },
  openGraph: {
    title: "منو | ایران خانه",
    description:
      "منوی متنوع و وسوسه‌انگیز ایران خانه از غذاهای اصیل ایرانی تا محبوب‌ترین غذاهای بین‌المللی، دسرها و نوشیدنی‌ها",
    url: "/branch-menu",
  },
};

export default function BranchMenuIndexPage() {
  return <MenuPage initialCategory="all" />;
}
