import React, { Suspense } from "react";
import UserFavourits from "../../../feachers/user/UserFavourits";

export default function DashboardFavouritsPage() {
  return (
    <Suspense fallback={null}>
      <UserFavourits />
    </Suspense>
  );
}
