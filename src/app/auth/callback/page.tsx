"use client";

import React, { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { setAccessToken } from "../../../services/apiClient";
import { getUser } from "../../../services/userAuthService";

export default function GoogleAuthCallbackPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const handledRef = useRef(false);

  useEffect(() => {
    if (handledRef.current) return;
    handledRef.current = true;

    async function completeLogin() {
      const hash = window.location.hash.replace(/^#/, "");
      const hashParams = new URLSearchParams(hash);
      const searchParams = new URLSearchParams(window.location.search);

      const error = searchParams.get("error") || hashParams.get("error");
      if (error) {
        toast.error("ورود با حساب گوگل ناموفق بود. لطفاً دوباره تلاش کنید.");
        router.replace("/login");
        return;
      }

      const token = hashParams.get("token") || searchParams.get("token");
      if (!token) {
        toast.error("توکن ورود دریافت نشد. لطفاً دوباره تلاش کنید.");
        router.replace("/login");
        return;
      }

      await queryClient.cancelQueries({ queryKey: ["user"] });
      setAccessToken(token);
      window.history.replaceState(null, "", window.location.pathname);

      try {
        const profile = await getUser();
        if (!profile?.user) {
          setAccessToken(null);
          toast.error("نشست کاربری نامعتبر است. لطفاً دوباره وارد شوید.");
          router.replace("/login");
          return;
        }

        await queryClient.cancelQueries({ queryKey: ["user"] });
        queryClient.setQueryData(["user"], profile);
        toast.success("ورود با گوگل با موفقیت انجام شد");
        const role = profile.user.role ?? 0;
        router.replace(role >= 1 ? "/admin" : "/");
      } catch {
        setAccessToken(null);
        toast.error("خطا در دریافت اطلاعات حساب کاربری.");
        router.replace("/login");
      }
    }

    completeLogin();
  }, [queryClient, router]);

  return (
    <main
      dir="rtl"
      className="min-h-screen w-full bg-[#F5F4EF] flex items-center justify-center px-6"
    >
      <div className="w-full max-w-sm rounded-3xl bg-white border border-[#E6E4DC] p-8 text-center shadow-[0_12px_32px_-16px_rgba(22,56,28,0.2)]">
        <div className="w-12 h-12 mx-auto mb-5 rounded-full border-4 border-[#E2ECE2] border-t-[#16381C] animate-spin" />
        <h1 className="text-[18px] font-extrabold text-[#181C17] mb-2">
          در حال تکمیل ورود با گوگل...
        </h1>
        <p className="text-[13px] text-[#60665B]">
          لطفاً چند لحظه صبر کنید
        </p>
      </div>
    </main>
  );
}
