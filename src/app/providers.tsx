"use client";

import React, { ReactNode, Suspense, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { SearchProvider } from "../context/SearchContext";
import Navbar from "../ui/Navbar";
import ScrollToTop from "../components/ScrollToTop";

export default function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <Toaster />
      <Suspense fallback={null}>
        <SearchProvider>
          <Navbar />
          <ScrollToTop />
          {children}
        </SearchProvider>
      </Suspense>
    </QueryClientProvider>
  );
}
