import React, { Suspense } from "react";
import type { Metadata } from "next";
import AuthPage from "../../components/auth/AuthPage";
import { NO_INDEX_ROBOTS } from "../../lib/seo";

export const metadata: Metadata = {
  title: "ورود و ثبت نام",
  description: "ورود به حساب کاربری یا ثبت نام در ایران خانه",
  robots: NO_INDEX_ROBOTS,
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F4EF]" />}>
      <AuthPage initialMode="login" />
    </Suspense>
  );
}
