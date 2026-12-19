import React, { Suspense } from "react";
import type { Metadata } from "next";
import AuthPage from "../../components/auth/AuthPage";

export const metadata: Metadata = {
  title: "ورود و ثبت نام | ایران خانه",
  description: "ورود به حساب کاربری یا ثبت نام در ایران خانه",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F4EF]" />}>
      <AuthPage initialMode="login" />
    </Suspense>
  );
}
