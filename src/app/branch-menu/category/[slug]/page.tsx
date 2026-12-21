import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MenuPage from "../../../../components/menu/MenuPage";
import type { RealMenuCategoryId } from "../../../api/crawler/menu/route";

const ALLOWED_CATEGORIES: RealMenuCategoryId[] = [
  "main",
  "pizza",
  "burger",
  "pasta",
  "dessert",
  "drink",
  "appetizer",
];

const CATEGORY_LABELS: Record<RealMenuCategoryId, string> = {
  all: "همه غذاها",
  main: "غذای اصلی",
  pizza: "پیتزا",
  burger: "برگر",
  pasta: "پاستا",
  dessert: "دسر",
  drink: "نوشیدنی",
  appetizer: "پیش‌غذا",
};

export async function generateMetadata(context: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await context.params;
  const normalized = slug.toLowerCase() as RealMenuCategoryId;

  if (!ALLOWED_CATEGORIES.includes(normalized)) {
    return {
      title: "دسته‌بندی پیدا نشد",
      robots: { index: false, follow: false },
    };
  }

  const label = CATEGORY_LABELS[normalized];
  return {
    title: `منوی ${label}`,
    description: `مشاهده و مقایسه قیمت انواع ${label} در بهترین رستوران‌ها با ایران خانه`,
    alternates: {
      canonical: `/branch-menu/category/${normalized}`,
    },
  };
}

export default async function CategoryMenuPage(context: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await context.params;
  const normalized = slug.toLowerCase() as RealMenuCategoryId;

  if (!ALLOWED_CATEGORIES.includes(normalized)) {
    notFound();
  }

  return <MenuPage initialCategory={normalized} />;
}
