import React from "react";
import type { Metadata } from "next";
import AdminDashboard from "../../components/admin/AdminDashboard";
import { NO_INDEX_ROBOTS } from "../../lib/seo";

export const metadata: Metadata = {
  title: "پنل مدیریت",
  description: "داشبورد مدیریت کاربران، مدیران و تیکت‌های پشتیبانی ایران خانه",
  robots: NO_INDEX_ROBOTS,
};

export default function AdminPage() {
  return <AdminDashboard />;
}
