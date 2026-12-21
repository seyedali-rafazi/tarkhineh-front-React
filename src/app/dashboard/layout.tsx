import type { Metadata } from "next";
import React, { ReactNode } from "react";
import { NO_INDEX_ROBOTS } from "../../lib/seo";

export const metadata: Metadata = {
  title: "حساب کاربری",
  robots: NO_INDEX_ROBOTS,
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
