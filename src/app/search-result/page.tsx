import React, { Suspense } from "react";
import type { Metadata } from "next";
import SearchResult from "../../components/home/SearchResult";
import { NO_INDEX_ROBOTS } from "../../lib/seo";

export const metadata: Metadata = {
  title: "نتایج جستجو",
  robots: NO_INDEX_ROBOTS,
};

export default function SearchResultPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F7F2]" />}>
      <SearchResult />
    </Suspense>
  );
}
