"use client";

import React from "react";
import DashboardShell from "./DashboardShell";
import AddressDashboard from "./addres-section/AddressDashboard";

function UserAddress() {
  return (
    <DashboardShell>
      <AddressDashboard />
    </DashboardShell>
  );
}

export default UserAddress;
