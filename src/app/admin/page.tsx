import React from "react";
import type { Metadata } from "next";
import AdminDashboard from "../../components/admin/AdminDashboard";

export const metadata: Metadata = {
  title: "پنل مدیریت | ایران خانه",
  description: "داشبورد مدیریت کاربران، مدیران و تیکت‌های پشتیبانی ایران خانه",
};

export default function AdminPage() {
  return <AdminDashboard />;
}
