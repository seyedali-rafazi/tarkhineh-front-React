import React, { Suspense } from "react";
import Dessert from "../../../components/menu/Dessert";

export default function DessertPage() {
  return (
    <Suspense fallback={null}>
      <Dessert />
    </Suspense>
  );
}
