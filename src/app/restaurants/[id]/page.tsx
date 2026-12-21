import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getRestaurantBySlug } from "../../../lib/crawler";
import { absoluteUrl, SITE_NAME } from "../../../lib/seo";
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
      title: "رستوران پیدا نشد",
      robots: { index: false, follow: false },
    };
  }

  const canonicalPath = `/restaurants/${encodeURIComponent(restaurant.slug || id)}`;
  const description =
    restaurant.description ||
    `مشاهده منو، قیمت و جزئیات آیتم‌های ${restaurant.name} در ${SITE_NAME}`;

  return {
    title: `${restaurant.name} | منو و قیمت غذا`,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${restaurant.name} | منو و قیمت غذا | ${SITE_NAME}`,
      description,
      url: canonicalPath,
      ...(restaurant.image ? { images: [{ url: restaurant.image }] } : {}),
    },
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

  const restaurantJsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: restaurant.name,
    url: absoluteUrl(`/restaurants/${encodeURIComponent(restaurant.slug || id)}`),
    ...(restaurant.description ? { description: restaurant.description } : {}),
    ...(restaurant.image ? { image: restaurant.image } : {}),
    ...(restaurant.address ? { address: restaurant.address } : {}),
    ...(restaurant.rating
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: restaurant.rating,
            ...(restaurant.reviewsCount
              ? { reviewCount: restaurant.reviewsCount }
              : {}),
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(restaurantJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <RestaurantDetailPage restaurant={restaurant} />
    </>
  );
}
