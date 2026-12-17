import React, { Suspense } from "react";
import Drink from "../../../components/menu/Drink";

export default function DrinkPage() {
  return (
    <Suspense fallback={null}>
      <Drink />
    </Suspense>
  );
}
