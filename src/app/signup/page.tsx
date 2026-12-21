import React, { Suspense } from "react";
import type { Metadata } from "next";
import AuthPage from "../../components/auth/AuthPage";
import { NO_INDEX_ROBOTS } from "../../lib/seo";

export const metadata: Metadata = {
  title: "ثبت نام",
  description: "ایجاد حساب کاربری جدید در ایران خانه",
  robots: NO_INDEX_ROBOTS,
};

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F4EF]" />}>
      <AuthPage initialMode="signup" />
    </Suspense>
  );
}
