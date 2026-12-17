import React, { Suspense } from "react";
import SearchResult from "../../components/home/SearchResult";

export default function SearchResultPage() {
  return (
    <Suspense fallback={null}>
      <SearchResult />
    </Suspense>
  );
}
