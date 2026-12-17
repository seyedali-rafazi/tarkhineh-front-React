import React, { Suspense } from "react";
import Appetizer from "../../../components/menu/Appetizer";

export default function AppetizerPage() {
  return (
    <Suspense fallback={null}>
      <Appetizer />
    </Suspense>
  );
}
