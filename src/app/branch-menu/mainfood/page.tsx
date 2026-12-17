import React, { Suspense } from "react";
import MainFood from "../../../components/menu/MainFood";

export default function MainFoodPage() {
  return (
    <Suspense fallback={null}>
      <MainFood />
    </Suspense>
  );
}
