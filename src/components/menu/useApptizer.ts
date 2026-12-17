"use client";

import queryString from "query-string";
import { useSearchParams } from "next/navigation";
import { getApptizer } from "../../services/foodService";
import { useQuery } from "@tanstack/react-query";

export default function useApptizer() {
  const searchParams = useSearchParams();
  const qs = searchParams.toString();
  const search = qs ? `?${qs}` : "";
  const queryObject = queryString.parse(search);

  const decodedSearch = decodeURIComponent(search);
  const { data, isLoading } = useQuery({
    queryKey: ["appetizer", queryObject],
    queryFn: () => getApptizer(decodedSearch),
    retry: false,
  });

  const apptizer = data?.products || [];
  return { apptizer, isLoading };
}
