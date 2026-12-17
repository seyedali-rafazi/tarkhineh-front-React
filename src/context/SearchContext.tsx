"use client";

import React, { createContext, useContext, useState, ReactNode, useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

interface SearchContextValue {
  searchParams: ReturnType<typeof useSearchParams>;
  setSearchParams: (params: Record<string, string> | string) => void;
  searchQuery: string;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
}

const SearchContext = createContext<SearchContextValue | undefined>(undefined);

interface SearchProviderProps {
  children: ReactNode;
}

export function SearchProvider({ children }: SearchProviderProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState(
    searchParams.get("q") || ""
  );

  const setSearchParams = useCallback(
    (params: Record<string, string> | string) => {
      if (typeof params === "string") {
        router.push(params ? `${pathname}?${params}` : pathname);
        return;
      }
      const next = new URLSearchParams(params);
      const qs = next.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname);
    },
    [pathname, router]
  );

  return (
    <SearchContext.Provider
      value={{ searchParams, setSearchParams, searchQuery, setSearchQuery }}
    >
      {children}
    </SearchContext.Provider>
  );
}

export function useSearchMenu(): SearchContextValue {
  const context = useContext(SearchContext);
  if (context === undefined) {
    throw new Error("useSearchMenu was used outside of SearchProvider");
  }
  return context;
}
