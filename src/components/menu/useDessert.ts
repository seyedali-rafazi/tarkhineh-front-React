"use client";

import { useQuery } from "@tanstack/react-query";
import queryString from "query-string";
import { useSearchParams } from "next/navigation";
import { getDessert } from "../../services/foodService";

export default function useDessert() {
  const searchParams = useSearchParams();
  const qs = searchParams.toString();
  const search = qs ? `?${qs}` : "";
  const queryObject = queryString.parse(search);

  const decodedSearch = decodeURIComponent(search);
  const { data, isLoading } = useQuery({
    queryKey: ["dessert", queryObject],
    queryFn: () => getDessert(decodedSearch),
    retry: false,
  });

  const dessert = data?.products || [];
  return { dessert, isLoading };
}
