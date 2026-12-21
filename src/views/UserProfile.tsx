"use client";

import React from "react";
import DashboardShell from "../feachers/user/DashboardShell";
import DashboardOverview from "../feachers/user/DashboardOverview";

function UserProfile() {
  return (
    <DashboardShell showSidebarOnMobile={true}>
      <DashboardOverview />
    </DashboardShell>
  );
}

export default UserProfile;
