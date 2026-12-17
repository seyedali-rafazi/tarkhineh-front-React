"use client";

import { useQuery } from "@tanstack/react-query";
import queryString from "query-string";
import { useSearchParams } from "next/navigation";
import { getDrink } from "../../services/foodService";

export default function useDrink() {
  const searchParams = useSearchParams();
  const qs = searchParams.toString();
  const search = qs ? `?${qs}` : "";
  const queryObject = queryString.parse(search);

  const decodedSearch = decodeURIComponent(search);
  const { data, isLoading } = useQuery({
    queryKey: ["drink", queryObject],
    queryFn: () => getDrink(decodedSearch),
    retry: false,
  });

  const drink = data?.products || [];
  return { drink, isLoading };
}
