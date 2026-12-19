import React from "react";
import type { Metadata } from "next";
import MenuPage from "../../components/menu/MenuPage";

export const metadata: Metadata = {
  title: "منو | ایران خانه",
  description:
    "منوی متنوع و وسوسه‌انگیز از غذاهای اصیل ایرانی تا محبوب‌ترین غذاهای بین‌المللی، دسرها و نوشیدنی‌ها",
};

export default function BranchMenuIndexPage() {
  return <MenuPage initialCategory="all" />;
}
