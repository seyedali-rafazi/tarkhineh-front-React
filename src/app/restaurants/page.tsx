import React from "react";
import type { Metadata } from "next";
import RestaurantsPage from "../../components/restaurants/RestaurantsPage";

export const metadata: Metadata = {
  title: "رستوران‌ها | ایران خانه",
  description:
    "جستجو، مقایسه و انتخاب بهترین رستوران‌ها در شهر خود با فیلتر نوع غذا، محدوده قیمت و امتیاز کاربران",
};

export default function Page() {
  return <RestaurantsPage />;
}
