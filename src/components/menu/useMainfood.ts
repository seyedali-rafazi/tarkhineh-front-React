"use client";

import { useQuery } from "@tanstack/react-query";
import { getMainFood } from "../../services/foodService";
import { useSearchParams } from "next/navigation";
import queryString from "query-string";

export default function useMainFood() {
  const searchParams = useSearchParams();
  const qs = searchParams.toString();
  const search = qs ? `?${qs}` : "";
  const queryObject = queryString.parse(search);

  const decodedSearch = decodeURIComponent(search);
  const { data, isLoading } = useQuery({
    queryKey: ["mainFood", queryObject],
    queryFn: () => getMainFood(decodedSearch),
    retry: false,
  });

  const mainFood = data?.products || [];
  return { mainFood, isLoading };
}
