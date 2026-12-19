import React, { Suspense } from "react";
import type { Metadata } from "next";
import AuthPage from "../../components/auth/AuthPage";

export const metadata: Metadata = {
  title: "ثبت نام | ایران خانه",
  description: "ایجاد حساب کاربری جدید در ایران خانه",
};

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F4EF]" />}>
      <AuthPage initialMode="signup" />
    </Suspense>
  );
}
