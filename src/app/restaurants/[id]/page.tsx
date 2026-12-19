import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getRestaurantBySlug } from "../../../lib/crawler";
import RestaurantDetailPage from "../../../components/restaurants/RestaurantDetailPage";
import Footer from "../../../ui/Footer";

export const dynamic = "force-dynamic";

export async function generateMetadata(context: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await context.params;
  const restaurant = await getRestaurantBySlug(id);

  if (!restaurant) {
    return {
      title: "رستوران پیدا نشد | ایران خانه",
    };
  }

  return {
    title: `${restaurant.name} | منو و آیتم‌ها | ایران خانه`,
    description:
      restaurant.description ||
      `مشاهده منو، قیمت و جزئیات آیتم‌های ${restaurant.name}`,
  };
}

export default async function Page(context: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await context.params;
  const restaurant = await getRestaurantBySlug(id);

  if (!restaurant) {
    return (
      <div className="w-full min-h-screen bg-[#F7F7F2] flex flex-col justify-between">
        <main className="w-full max-w-[960px] mx-auto px-4 sm:px-6 py-20 text-center flex flex-col items-center gap-4">
          <h1 className="text-[24px] font-extrabold text-[#1E2520]">
            رستوران مورد نظر پیدا نشد
          </h1>
          <p className="text-[13.5px] text-[#6B746F]">
            ممکن است کش کرالر به‌روز شده باشد یا آدرس صفحه معتبر نباشد.
          </p>
          <Link
            href="/restaurants"
            className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#1F5337] hover:bg-[#19442D] text-white px-6 py-2.5 text-[13px] font-semibold transition-colors"
          >
            بازگشت به لیست رستوران‌ها
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return <RestaurantDetailPage restaurant={restaurant} />;
}
