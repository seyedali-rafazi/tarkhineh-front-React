import React from "react";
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
