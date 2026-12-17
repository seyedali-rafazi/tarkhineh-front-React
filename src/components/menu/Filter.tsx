"use client";

import React from "react";
import { FaChevronLeft } from "react-icons/fa";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import SearchInput from "../../ui/SearchInput";
import { FilterGroup } from "../../types";

interface FilterProps {
  products: FilterGroup[];
}

function Filter({ products }: FilterProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const currentSearch = searchParams.toString() ? `?${searchParams.toString()}` : "";

  const handleClick = (p: string) => {
    if (p == "all") {
      router.push(pathname);
      return;
    }
    router.push(`${pathname}?foodGroup=${encodeURIComponent(p)}`);
  };

  return (
    <div className="flex gap-4 flex-col lg:flex-row justify-center items-center mt-4 px-3">
      <div className="flex justify-start sm:justify-center lg:justify-start gap-3 whitespace-nowrap overflow-scroll overflow-y-hidden no-scrollbar md:overflow-hidden w-screen relative px-3">
        {products.map((product) => (
          <div key={product.id}>
            <button
              onClick={() => handleClick(product.foodGroup)}
              className={`bg-rose-100 px-2 py-1.5 rounded-full flex items-center text-xs gap-2 text-secondery-600 ${
                product.url === currentSearch
                  ? "bg-tint-100 text-tint-600 duration-300"
                  : ""
              }`}>
              <span>{product.text}</span>
              <FaChevronLeft />
            </button>
          </div>
        ))}
      </div>
      <SearchInput />
    </div>
  );
}

export default Filter;
