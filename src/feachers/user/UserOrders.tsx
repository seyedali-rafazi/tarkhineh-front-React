"use client";

import React from "react";
import DashboardShell from "./DashboardShell";
import OrderDashboard from "./order-section/OrderDashboard";

function UserOrders() {
  return (
    <DashboardShell>
      <OrderDashboard />
    </DashboardShell>
  );
}

export default UserOrders;
