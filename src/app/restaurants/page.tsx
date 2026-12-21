import React from "react";
import type { Metadata } from "next";
import RestaurantsPage from "../../components/restaurants/RestaurantsPage";

export const metadata: Metadata = {
  title: "رستوران‌ها",
  description:
    "جستجو، مقایسه و انتخاب بهترین رستوران‌ها در ایران خانه با فیلتر نوع غذا، محدوده قیمت و امتیاز کاربران",
  alternates: {
    canonical: "/restaurants",
  },
  openGraph: {
    title: "رستوران‌ها | ایران خانه",
    description:
      "جستجو، مقایسه و انتخاب بهترین رستوران‌ها در ایران خانه با فیلتر نوع غذا، محدوده قیمت و امتیاز کاربران",
    url: "/restaurants",
  },
};

export default function Page() {
  return <RestaurantsPage />;
}
