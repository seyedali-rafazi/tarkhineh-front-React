"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  FiAlertCircle,
  FiArrowRight,
  FiCheck,
  FiLoader,
  FiMail,
} from "react-icons/fi";
import {
  resendVerificationEmail,
  verifyEmail,
} from "../../services/userAuthService";

type VerifyStatus = "loading" | "success" | "error";

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const token = searchParams.get("token")?.trim() || "";

  const [status, setStatus] = useState<VerifyStatus>("loading");
  const [message, setMessage] = useState("در حال بررسی لینک تایید ایمیل...");
  const [resendEmail, setResendEmail] = useState("");
  const [isResending, setIsResending] = useState(false);
  const [resendDone, setResendDone] = useState(false);
  const calledRef = useRef(false);

  useEffect(() => {
    if (calledRef.current) return;
    calledRef.current = true;

    if (!token) {
      setStatus("error");
      setMessage("توکن تایید ایمیل در آدرس یافت نشد.");
      return;
    }

    verifyEmail(token)
      .then((res) => {
        setStatus("success");
        setMessage(res.message || "ایمیل شما با موفقیت تایید شد.");
        queryClient.invalidateQueries({ queryKey: ["user"] });
        toast.success("ایمیل شما با موفقیت تایید شد");
        const role = res?.user?.role ?? 0;
        setTimeout(() => {
          router.replace(role >= 1 ? "/admin" : "/");
        }, 1800);
      })
      .catch((err: { message?: string }) => {
        setStatus("error");
        setMessage(
          err?.message || "لینک تایید نامعتبر یا منقضی شده است."
        );
      });
  }, [token, queryClient, router]);

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = resendEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      toast.error("لطفاً یک ایمیل معتبر وارد کنید");
      return;
    }

    setIsResending(true);
    try {
      const res = await resendVerificationEmail(cleaned);
      setResendDone(true);
      toast.success(res.message || "لینک تایید مجدداً ارسال شد");
    } catch (err: any) {
      toast.error(err?.message || "خطا در ارسال مجدد ایمیل تایید");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <main
      dir="rtl"
      className="min-h-screen w-full bg-[#F5F4EF] flex items-center justify-center px-4 py-10 font-sans"
    >
      <div className="w-full max-w-[440px] rounded-[28px] bg-white border border-[#E6E4DC] shadow-[0_18px_45px_-24px_rgba(22,56,28,0.28)] p-8 text-center">
        <Link
          href="/"
          className="inline-block mb-6"
          aria-label="ایران خانه - صفحه اصلی"
        >
          <span className="text-[22px] font-extrabold text-[#16381C]">
            ایران خانه
          </span>
        </Link>

        {status === "loading" && (
          <div className="space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#EBF2EC] text-[#16381C] flex items-center justify-center mx-auto">
              <FiLoader className="w-7 h-7 animate-spin" />
            </div>
            <h1 className="text-[20px] font-extrabold text-[#181C17]">
              در حال تایید حساب کاربری
            </h1>
            <p className="text-[13.5px] text-[#60665B] leading-relaxed">
              {message}
            </p>
          </div>
        )}

        {status === "success" && (
          <div className="space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#16381C] text-white flex items-center justify-center mx-auto shadow-[0_10px_22px_-10px_rgba(22,56,28,0.6)]">
              <FiCheck className="w-7 h-7 stroke-[2.6]" />
            </div>
            <h1 className="text-[22px] font-extrabold text-[#181C17]">
              حساب کاربری تایید شد!
            </h1>
            <p className="text-[13.5px] text-[#4C5C4F] leading-relaxed">
              {message} تا چند لحظه دیگر به صفحه اصلی منتقل می‌شوید...
            </p>
            <Link
              href="/"
              className="inline-flex items-center justify-center w-full h-[48px] rounded-full bg-[#16381C] hover:bg-[#102B15] text-white text-[14px] font-bold transition-colors"
            >
              رفتن به صفحه اصلی
            </Link>
          </div>
        )}

        {status === "error" && (
          <div className="space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#FDECEC] text-[#C30000] flex items-center justify-center mx-auto">
              <FiAlertCircle className="w-7 h-7" />
            </div>
            <h1 className="text-[20px] font-extrabold text-[#181C17]">
              تایید ایمیل انجام نشد
            </h1>
            <p className="text-[13.5px] text-[#60665B] leading-relaxed">
              {message}
            </p>

            {resendDone ? (
              <div className="rounded-2xl bg-[#EBF2EC] border border-[#C8DACB] p-4 text-[13px] text-[#16381C]">
                اگر حساب تاییدنشده‌ای با این ایمیل وجود داشته باشد، لینک جدید
                ارسال شد. لطفاً صندوق ورودی و پوشه Spam را بررسی کنید.
              </div>
            ) : (
              <form onSubmit={handleResend} className="space-y-3 pt-2 text-right">
                <label className="block text-[12.5px] font-bold text-[#2F352E] pr-2">
                  ارسال مجدد لینک تایید
                </label>
                <div className="relative">
                  <FiMail className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-[17px] h-[17px] text-[#4C5248]" />
                  <input
                    type="email"
                    dir="ltr"
                    value={resendEmail}
                    onChange={(e) => setResendEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full h-[46px] rounded-full bg-[#FAF9F6] border border-[#E6E4DC] pr-11 pl-4 text-[13.5px] text-right focus:bg-white focus:border-[#24562D]/50 focus:ring-4 focus:ring-[#24562D]/10 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isResending}
                  className="w-full h-[46px] rounded-full bg-[#16381C] hover:bg-[#102B15] text-white text-[13.5px] font-bold transition-colors disabled:opacity-70"
                >
                  {isResending ? "در حال ارسال..." : "ارسال مجدد ایمیل تایید"}
                </button>
              </form>
            )}

            <div className="pt-2">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#1D5B2B] hover:text-[#16381C]"
              >
                <FiArrowRight className="w-4 h-4" />
                <span>بازگشت به صفحه ورود</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F4EF]" />}>
      <VerifyEmailContent />
    </Suspense>
  );
}
