"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { getFoodById } from "../../services/foodService";

export default function useFoodById() {
  const params = useParams();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const { data, isLoading } = useQuery({
    queryKey: ["food", id],
    queryFn: () => getFoodById(id!),
    enabled: !!id,
    retry: false,
  });

  const { product } = data || {};
  return { product, isLoading };
}
