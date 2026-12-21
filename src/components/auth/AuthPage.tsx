"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import {
  FiArrowRight,
  FiCheck,
  FiChevronLeft,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
  FiPhone,
  FiUser,
} from "react-icons/fi";
import useAuth from "../../feachers/authentication/useAuth";
import { API_BASE_URL } from "../../services/apiClient";
import { resendVerificationEmail } from "../../services/userAuthService";

type AuthMode = "login" | "signup" | "forgot" | "verify-sent";
type LoginMethod = "email" | "phone";

interface LoginFormValues {
  email: string;
  phoneNumber: string;
  password: string;
}

interface SignupFormValues {
  name: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
}

interface ForgotFormValues {
  email: string;
}

const REMEMBER_EMAIL_KEY = "iran_khaneh_remember_email";
const REMEMBER_PHONE_KEY = "iran_khaneh_remember_phone";

const GOOGLE_ERROR_MESSAGES: Record<string, string> = {
  google_not_configured: "ورود با گوگل هنوز روی سرور پیکربندی نشده است",
  google_cancelled: "ورود با حساب گوگل لغو شد",
  google_invalid_state: "نشست ورود با گوگل منقضی شد. لطفاً دوباره تلاش کنید",
  google_missing_code: "کد تایید از گوگل دریافت نشد",
  google_token_failed: "خطا در تایید اطلاعات با گوگل",
  google_email_unverified: "ایمیل حساب گوگل شما تایید نشده است",
  google_auth_failed: "خطایی در ورود با گوگل رخ داد. لطفاً دوباره تلاش کنید",
};

function GoogleIcon() {
  return (
    <svg className="w-[18px] h-[18px] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

interface AuthPageProps {
  initialMode?: "login" | "signup";
}

export default function AuthPage({ initialMode = "login" }: AuthPageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryMode = searchParams.get("mode");
  const resolvedInitial: AuthMode =
    queryMode === "signup" || initialMode === "signup" ? "signup" : "login";

  const [mode, setMode] = useState<AuthMode>(resolvedInitial);
  const [loginMethod, setLoginMethod] = useState<LoginMethod>("email");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isResendingVerify, setIsResendingVerify] = useState(false);

  const { isCreating, createUser, isRegistering, registerUser } = useAuth();

  const loginForm = useForm<LoginFormValues>({
    defaultValues: { email: "", phoneNumber: "", password: "" },
  });

  const signupForm = useForm<SignupFormValues>({
    defaultValues: {
      name: "",
      email: "",
      phoneNumber: "",
      password: "",
      confirmPassword: "",
    },
  });

  const forgotForm = useForm<ForgotFormValues>({
    defaultValues: { email: "" },
  });

  useEffect(() => {
    try {
      const savedEmail = localStorage.getItem(REMEMBER_EMAIL_KEY);
      const savedPhone = localStorage.getItem(REMEMBER_PHONE_KEY);
      if (savedEmail) {
        loginForm.setValue("email", savedEmail);
        setLoginMethod("email");
        setRememberMe(true);
      } else if (savedPhone) {
        loginForm.setValue("phoneNumber", savedPhone);
        setLoginMethod("phone");
        setRememberMe(true);
      }
    } catch {
      // ignore storage errors
    }
  }, [loginForm]);

  useEffect(() => {
    if (queryMode === "signup") {
      setMode("signup");
    } else if (queryMode === "login") {
      setMode("login");
    }
  }, [queryMode]);

  useEffect(() => {
    const errorCode = searchParams.get("error");
    if (!errorCode) return;
    const msg =
      GOOGLE_ERROR_MESSAGES[errorCode] ||
      "خطایی در ورود با حساب گوگل رخ داد";
    toast.error(msg);
    const params = new URLSearchParams(searchParams.toString());
    params.delete("error");
    const nextUrl = params.toString()
      ? `${window.location.pathname}?${params.toString()}`
      : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }, [searchParams]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setForgotSent(false);
  };

  const handleResendVerification = async () => {
    const email = pendingVerifyEmail.trim().toLowerCase();
    if (!email || isResendingVerify || resendCooldown > 0) return;
    setIsResendingVerify(true);
    try {
      const res = await resendVerificationEmail(email);
      toast.success(res.message || "لینک تایید جدید به ایمیل شما ارسال شد");
      setResendCooldown(60);
    } catch (err: any) {
      toast.error(err?.message || "خطا در ارسال مجدد ایمیل تایید");
    } finally {
      setIsResendingVerify(false);
    }
  };

  const handleLoginSubmit = (data: LoginFormValues) => {
    const email = loginMethod === "email" ? data.email.trim().toLowerCase() : "";
    const phone =
      loginMethod === "phone" ? data.phoneNumber.trim().replace(/\s+/g, "") : "";

    try {
      if (rememberMe) {
        if (loginMethod === "email" && email) {
          localStorage.setItem(REMEMBER_EMAIL_KEY, email);
          localStorage.removeItem(REMEMBER_PHONE_KEY);
        } else if (loginMethod === "phone" && phone) {
          localStorage.setItem(REMEMBER_PHONE_KEY, phone);
          localStorage.removeItem(REMEMBER_EMAIL_KEY);
        }
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
        localStorage.removeItem(REMEMBER_PHONE_KEY);
      }
    } catch {
      // ignore storage errors
    }

    createUser(
      loginMethod === "email"
        ? { email, password: data.password }
        : { phoneNumber: phone, password: data.password },
      {
        onSuccess: (res) => {
          const role = res?.user?.role ?? 0;
          router.push(role >= 1 ? "/admin" : "/dashboard");
        },
        onError: (err: any) => {
          if (err?.code === "EMAIL_NOT_VERIFIED" && (err?.email || email)) {
            setPendingVerifyEmail(err.email || email);
            setMode("verify-sent");
          }
        },
      }
    );
  };

  const handleSignupSubmit = (data: SignupFormValues) => {
    const submittedEmail = data.email.trim().toLowerCase();
    registerUser(
      {
        name: data.name.trim(),
        email: submittedEmail,
        phoneNumber: data.phoneNumber.trim().replace(/\s+/g, "") || undefined,
        password: data.password,
      },
      {
        onSuccess: (res) => {
          if (res?.requiresEmailVerification) {
            setPendingVerifyEmail(res.email || submittedEmail);
            setResendCooldown(60);
            setMode("verify-sent");
            return;
          }
          router.push("/dashboard");
        },
        onError: (err: any) => {
          if (err?.code === "EMAIL_NOT_VERIFIED") {
            setPendingVerifyEmail(err.email || submittedEmail);
            setMode("verify-sent");
          }
        },
      }
    );
  };

  const handleForgotSubmit = (data: ForgotFormValues) => {
    const email = data.email.trim().toLowerCase();
    if (!email) return;
    setForgotSent(true);
    toast.success("در صورت وجود حساب، لینک بازیابی به ایمیل شما ارسال شد");
  };

  const handleGoogleClick = () => {
    if (isGoogleLoading || isSubmitting) return;
    setIsGoogleLoading(true);
    const origin = encodeURIComponent(window.location.origin);
    window.location.href = `${API_BASE_URL}/auth/google?origin=${origin}`;
  };

  const inputBaseClass =
    "w-full h-[50px] rounded-full bg-[#FAF9F6] border border-[#E6E4DC] text-[#1E231D] placeholder:text-[#7E8279] text-[13.5px] font-medium select-text transition-all duration-200 shadow-[0_1px_2px_rgba(22,56,28,0.03)] focus:bg-white focus:border-[#24562D]/50 focus:ring-4 focus:ring-[#24562D]/10";

  const isTabSignup = mode === "signup";
  const isSubmitting = isCreating || isRegistering;

  return (
    <main
      dir="rtl"
      className="relative min-h-screen w-full bg-[#F5F4EF] overflow-x-hidden flex flex-col lg:flex-row font-sans"
    >
      {/* ==================== RIGHT COLUMN (FORM PANEL - RTL FIRST) ==================== */}
      <section className="relative z-10 order-2 lg:order-1 w-full lg:w-[49%] min-h-[calc(100vh-220px)] lg:min-h-screen flex flex-col justify-between px-6 sm:px-10 lg:px-12 py-7 lg:py-8">
        {/* Subtle decorative background curves on the cream panel */}
        <div className="pointer-events-none fixed lg:absolute inset-0 overflow-hidden -z-10">
          {/* Soft beige organic curve on the far right edge */}
          <svg
            className="hidden lg:block absolute top-[18%] right-0 h-[78%] w-[240px]"
            viewBox="0 0 240 800"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M240 0C168 35 128 118 148 228C164 316 218 370 240 420V0Z"
              fill="#ECEAE1"
              fillOpacity="0.85"
            />
            <path
              d="M240 315C180 342 152 396 154 475L156 800"
              stroke="#DCDAD1"
              strokeWidth="1.2"
            />
            <path
              d="M240 445C202 515 170 612 128 730C115 765 104 785 95 800H240V445Z"
              fill="#ECEAE1"
              fillOpacity="0.45"
            />
          </svg>

          {/* Subtle top curve behind back button */}
          <svg
            className="hidden lg:block absolute top-0 right-0 w-[340px] h-[180px]"
            viewBox="0 0 340 180"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M340 10C260 40 198 92 156 175"
              stroke="#E3E1D8"
              strokeWidth="1"
            />
          </svg>

          {/* Deep forest green geometric accent at bottom-right corner */}
          <svg
            className="hidden lg:block absolute bottom-0 right-0 w-[135px] h-[95px]"
            viewBox="0 0 135 95"
            fill="none"
            aria-hidden="true"
          >
            <path d="M135 0L18 95H135V0Z" fill="#15371B" />
          </svg>

          {/* Soft floating blurred green leaves matching the reference */}
          <img
            src="/styles/basil-leaf.png"
            alt=""
            aria-hidden="true"
            className="hidden lg:block absolute top-[14%] left-[4%] w-10 h-10 object-contain -rotate-[128deg] opacity-85 drop-shadow-[0_6px_12px_rgba(20,45,22,0.18)] blur-[0.4px]"
          />
          <img
            src="/styles/basil-leaf.png"
            alt=""
            aria-hidden="true"
            className="hidden lg:block absolute top-[35%] right-[1%] w-16 h-16 object-contain -rotate-[115deg] opacity-85 drop-shadow-[0_10px_18px_rgba(20,45,22,0.22)] blur-[1.1px]"
          />
          <img
            src="/styles/basil-leaf.png"
            alt=""
            aria-hidden="true"
            className="hidden lg:block absolute bottom-[4%] left-[-6px] w-20 h-20 object-contain -rotate-[122deg] opacity-90 drop-shadow-[0_12px_20px_rgba(14,38,18,0.25)] blur-[1.6px]"
          />
        </div>

        {/* Top Bar: Back to Site (top-right in RTL) */}
        <div className="hidden lg:flex items-center justify-start">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[13px] font-medium text-[#2F352E] hover:text-[#16381C] transition-colors group"
          >
            <FiArrowRight className="w-[15px] h-[15px] transition-transform duration-200 group-hover:translate-x-1" />
            <span>بازگشت به سایت</span>
          </Link>
        </div>

        {/* Centered Form Card Area */}
        <div className="flex-1 flex items-center justify-center py-4 lg:py-8">
          <div className="w-full max-w-[385px] mx-auto animate-fade-in">
            {/* Heading & Subheading */}
            <div className="text-center mb-7">
              <h1 className="text-[28px] sm:text-[32px] font-extrabold text-[#181C17] tracking-[-0.01em] mb-2">
                {mode === "verify-sent"
                  ? "ایمیل تایید ارسال شد"
                  : mode === "forgot"
                  ? "بازیابی رمز عبور"
                  : mode === "signup"
                  ? "ساخت حساب کاربری"
                  : "خوش آمدید!"}
              </h1>
              <p className="text-[13px] sm:text-[13.5px] text-[#60665B]">
                {mode === "verify-sent"
                  ? "لطفاً صندوق ایمیل خود را بررسی کرده و روی لینک فعال‌سازی کلیک کنید"
                  : mode === "forgot"
                  ? "ایمیل ثبت‌شده در حساب کاربری خود را وارد کنید"
                  : mode === "signup"
                  ? "ایمیل برای تایید حساب الزامی است؛ شماره همراه را جداگانه وارد کنید"
                  : "برای ادامه، با ایمیل یا شماره همراه خود وارد شوید"}
              </p>
            </div>

            {/* Segmented Pill Toggle: ورود / ثبت نام */}
            {mode !== "forgot" && mode !== "verify-sent" && (
              <div
                role="tablist"
                aria-label="انتخاب نوع احراز هویت"
                className="relative grid grid-cols-2 p-0 bg-[#EAE8DF] rounded-full h-[46px] mb-6 select-none shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)]"
              >
                {/* Sliding active forest-green pill */}
                <span
                  aria-hidden="true"
                  className={`absolute top-0 bottom-0 right-0 w-1/2 rounded-full bg-[#16381C] shadow-[0_6px_16px_-6px_rgba(22,56,28,0.55)] transition-transform duration-300 ease-out ${
                    isTabSignup ? "-translate-x-full" : "translate-x-0"
                  }`}
                />
                <button
                  type="button"
                  role="tab"
                  aria-selected={!isTabSignup}
                  onClick={() => switchMode("login")}
                  className={`relative z-10 text-[13.5px] font-bold rounded-full transition-colors duration-200 ${
                    !isTabSignup
                      ? "text-white"
                      : "text-[#2A2F29] hover:text-[#16381C]"
                  }`}
                >
                  ورود
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={isTabSignup}
                  onClick={() => switchMode("signup")}
                  className={`relative z-10 text-[13.5px] font-bold rounded-full transition-colors duration-200 ${
                    isTabSignup
                      ? "text-white"
                      : "text-[#2A2F29] hover:text-[#16381C]"
                  }`}
                >
                  ثبت نام
                </button>
              </div>
            )}

            {/* ==================== LOGIN FORM ==================== */}
            {mode === "login" && (
              <form
                onSubmit={loginForm.handleSubmit(handleLoginSubmit)}
                className="space-y-3.5"
                noValidate
              >
                {/* Method selector: Email (primary) vs Phone (separate) */}
                <div className="flex items-center justify-center gap-2 pb-1">
                  <button
                    type="button"
                    onClick={() => setLoginMethod("email")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-bold transition-all ${
                      loginMethod === "email"
                        ? "bg-[#E2ECE2] text-[#16381C] ring-1 ring-[#16381C]/20"
                        : "bg-transparent text-[#60665B] hover:bg-[#EAE8DF]"
                    }`}
                  >
                    <FiMail className="w-3.5 h-3.5" />
                    <span>ورود با ایمیل</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLoginMethod("phone")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-bold transition-all ${
                      loginMethod === "phone"
                        ? "bg-[#E2ECE2] text-[#16381C] ring-1 ring-[#16381C]/20"
                        : "bg-transparent text-[#60665B] hover:bg-[#EAE8DF]"
                    }`}
                  >
                    <FiPhone className="w-3.5 h-3.5" />
                    <span>ورود با شماره همراه</span>
                  </button>
                </div>

                {/* Email OR Phone input (strictly separated) */}
                {loginMethod === "email" ? (
                  <div>
                    <div className="relative">
                      <FiMail
                        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#282D27]"
                        aria-hidden="true"
                      />
                      <input
                        type="email"
                        autoComplete="email"
                        dir="ltr"
                        placeholder="ایمیل (مثال: name@example.com)"
                        {...loginForm.register("email", {
                          validate: (val) => {
                            if (loginMethod !== "email") return true;
                            const v = val.trim();
                            if (!v) return "وارد کردن ایمیل الزامی است";
                            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
                              return "لطفاً یک ایمیل معتبر وارد کنید";
                            }
                            return true;
                          },
                        })}
                        className={`${inputBaseClass} pr-11 pl-4 text-right placeholder:text-right ${
                          loginForm.formState.errors.email
                            ? "border-[#C30000]/60 focus:border-[#C30000] focus:ring-[#C30000]/10"
                            : ""
                        }`}
                      />
                    </div>
                    {loginForm.formState.errors.email && (
                      <p className="text-[11.5px] text-[#C30000] mt-1.5 pr-4">
                        {loginForm.formState.errors.email.message}
                      </p>
                    )}
                  </div>
                ) : (
                  <div>
                    <div className="relative">
                      <FiPhone
                        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#282D27]"
                        aria-hidden="true"
                      />
                      <input
                        type="tel"
                        autoComplete="tel"
                        dir="ltr"
                        placeholder="شماره همراه (مثال: 09123456789)"
                        {...loginForm.register("phoneNumber", {
                          validate: (val) => {
                            if (loginMethod !== "phone") return true;
                            const v = val.trim().replace(/\s+/g, "");
                            if (!v) return "وارد کردن شماره همراه الزامی است";
                            if (!/^(\+98|0)?9\d{9}$/.test(v)) {
                              return "لطفاً یک شماره همراه معتبر وارد کنید";
                            }
                            return true;
                          },
                        })}
                        className={`${inputBaseClass} pr-11 pl-4 text-right placeholder:text-right ${
                          loginForm.formState.errors.phoneNumber
                            ? "border-[#C30000]/60 focus:border-[#C30000] focus:ring-[#C30000]/10"
                            : ""
                        }`}
                      />
                    </div>
                    {loginForm.formState.errors.phoneNumber && (
                      <p className="text-[11.5px] text-[#C30000] mt-1.5 pr-4">
                        {loginForm.formState.errors.phoneNumber.message}
                      </p>
                    )}
                  </div>
                )}

                {/* Password input */}
                <div>
                  <div className="relative">
                    <FiLock
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#282D27]"
                      aria-hidden="true"
                    />
                    <input
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="رمز عبور"
                      {...loginForm.register("password", {
                        required: "وارد کردن رمز عبور الزامی است",
                        minLength: {
                          value: 4,
                          message: "رمز عبور باید حداقل ۴ کاراکتر باشد",
                        },
                      })}
                      className={`${inputBaseClass} pr-11 pl-11 text-right ${
                        loginForm.formState.errors.password
                          ? "border-[#C30000]/60 focus:border-[#C30000] focus:ring-[#C30000]/10"
                          : ""
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "مخفی کردن رمز" : "نمایش رمز"}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#282D27]/80 hover:text-[#16381C] transition-colors p-0.5"
                    >
                      {showPassword ? (
                        <FiEye className="w-[18px] h-[18px]" />
                      ) : (
                        <FiEyeOff className="w-[18px] h-[18px]" />
                      )}
                    </button>
                  </div>
                  {loginForm.formState.errors.password && (
                    <p className="text-[11.5px] text-[#C30000] mt-1.5 pr-4">
                      {loginForm.formState.errors.password.message}
                    </p>
                  )}
                </div>

                {/* Remember me + Forgot password row */}
                <div className="flex items-center justify-between pt-1 pb-2 px-1">
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none text-[12.5px] text-[#4C5248]">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="sr-only"
                    />
                    <span
                      className={`w-[17px] h-[17px] rounded-[5px] flex items-center justify-center transition-all duration-150 ${
                        rememberMe
                          ? "bg-[#16381C] border border-[#16381C] text-white"
                          : "bg-white border border-[#DCDAD2] text-transparent"
                      }`}
                    >
                      <FiCheck className="w-3 h-3 stroke-[3]" />
                    </span>
                    <span>مرا به خاطر بسپار</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => switchMode("forgot")}
                    className="text-[12.5px] font-medium text-[#4C5248] hover:text-[#16381C] transition-colors"
                  >
                    رمز عبور را فراموش کرده‌اید؟
                  </button>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="relative w-full h-[50px] rounded-full bg-[#16381C] hover:bg-[#102B15] active:scale-[0.99] text-white text-[14px] font-bold flex items-center justify-center transition-all duration-200 shadow-[0_10px_22px_-10px_rgba(22,56,28,0.65)] disabled:opacity-70"
                >
                  <span>
                    {isCreating ? "در حال ورود..." : "ورود به حساب کاربری"}
                  </span>
                  <FiChevronLeft className="absolute left-6 w-[18px] h-[18px] text-white/90" />
                </button>
              </form>
            )}

            {/* ==================== SIGNUP FORM ==================== */}
            {mode === "signup" && (
              <form
                onSubmit={signupForm.handleSubmit(handleSignupSubmit)}
                className="space-y-3"
                noValidate
              >
                {/* Full Name */}
                <div>
                  <div className="relative">
                    <FiUser
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#282D27]"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      autoComplete="name"
                      placeholder="نام و نام خانوادگی"
                      {...signupForm.register("name", {
                        required: "وارد کردن نام و نام خانوادگی الزامی است",
                        minLength: {
                          value: 2,
                          message: "نام باید حداقل ۲ حرف باشد",
                        },
                      })}
                      className={`${inputBaseClass} pr-11 pl-4 text-right ${
                        signupForm.formState.errors.name
                          ? "border-[#C30000]/60 focus:border-[#C30000] focus:ring-[#C30000]/10"
                          : ""
                      }`}
                    />
                  </div>
                  {signupForm.formState.errors.name && (
                    <p className="text-[11.5px] text-[#C30000] mt-1 pr-4">
                      {signupForm.formState.errors.name.message}
                    </p>
                  )}
                </div>

                {/* Email (Required for verification) */}
                <div>
                  <div className="relative">
                    <FiMail
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#282D27]"
                      aria-hidden="true"
                    />
                    <input
                      type="email"
                      autoComplete="email"
                      dir="ltr"
                      placeholder="ایمیل (الزامی - برای تایید حساب)"
                      {...signupForm.register("email", {
                        required: "وارد کردن ایمیل برای ثبت‌نام و تایید حساب الزامی است",
                        validate: (val) =>
                          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) ||
                          "لطفاً یک ایمیل معتبر وارد کنید",
                      })}
                      className={`${inputBaseClass} pr-11 pl-4 text-right placeholder:text-right ${
                        signupForm.formState.errors.email
                          ? "border-[#C30000]/60 focus:border-[#C30000] focus:ring-[#C30000]/10"
                          : ""
                      }`}
                    />
                  </div>
                  {signupForm.formState.errors.email && (
                    <p className="text-[11.5px] text-[#C30000] mt-1 pr-4">
                      {signupForm.formState.errors.email.message}
                    </p>
                  )}
                </div>

                {/* Phone Number (Separate field, optional) */}
                <div>
                  <div className="relative">
                    <FiPhone
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#282D27]"
                      aria-hidden="true"
                    />
                    <input
                      type="tel"
                      autoComplete="tel"
                      dir="ltr"
                      placeholder="شماره همراه (اختیاری - مثال: 09123456789)"
                      {...signupForm.register("phoneNumber", {
                        validate: (val) => {
                          const v = val.trim().replace(/\s+/g, "");
                          if (!v) return true;
                          return (
                            /^(\+98|0)?9\d{9}$/.test(v) ||
                            "شماره همراه معتبر نیست (مثال: 09123456789)"
                          );
                        },
                      })}
                      className={`${inputBaseClass} pr-11 pl-4 text-right placeholder:text-right ${
                        signupForm.formState.errors.phoneNumber
                          ? "border-[#C30000]/60 focus:border-[#C30000] focus:ring-[#C30000]/10"
                          : ""
                      }`}
                    />
                  </div>
                  {signupForm.formState.errors.phoneNumber && (
                    <p className="text-[11.5px] text-[#C30000] mt-1 pr-4">
                      {signupForm.formState.errors.phoneNumber.message}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div>
                  <div className="relative">
                    <FiLock
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#282D27]"
                      aria-hidden="true"
                    />
                    <input
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="رمز عبور"
                      {...signupForm.register("password", {
                        required: "وارد کردن رمز عبور الزامی است",
                        minLength: {
                          value: 6,
                          message: "رمز عبور باید حداقل ۶ کاراکتر باشد",
                        },
                      })}
                      className={`${inputBaseClass} pr-11 pl-11 text-right ${
                        signupForm.formState.errors.password
                          ? "border-[#C30000]/60 focus:border-[#C30000] focus:ring-[#C30000]/10"
                          : ""
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "مخفی کردن رمز" : "نمایش رمز"}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#282D27]/80 hover:text-[#16381C] transition-colors p-0.5"
                    >
                      {showPassword ? (
                        <FiEye className="w-[18px] h-[18px]" />
                      ) : (
                        <FiEyeOff className="w-[18px] h-[18px]" />
                      )}
                    </button>
                  </div>
                  {signupForm.formState.errors.password && (
                    <p className="text-[11.5px] text-[#C30000] mt-1 pr-4">
                      {signupForm.formState.errors.password.message}
                    </p>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <div className="relative">
                    <FiLock
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#282D27]"
                      aria-hidden="true"
                    />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="تکرار رمز عبور"
                      {...signupForm.register("confirmPassword", {
                        required: "تکرار رمز عبور الزامی است",
                        validate: (val) =>
                          val === signupForm.getValues("password") ||
                          "رمز عبور و تکرار آن یکسان نیستند",
                      })}
                      className={`${inputBaseClass} pr-11 pl-11 text-right ${
                        signupForm.formState.errors.confirmPassword
                          ? "border-[#C30000]/60 focus:border-[#C30000] focus:ring-[#C30000]/10"
                          : ""
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={
                        showConfirmPassword ? "مخفی کردن رمز" : "نمایش رمز"
                      }
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#282D27]/80 hover:text-[#16381C] transition-colors p-0.5"
                    >
                      {showConfirmPassword ? (
                        <FiEye className="w-[18px] h-[18px]" />
                      ) : (
                        <FiEyeOff className="w-[18px] h-[18px]" />
                      )}
                    </button>
                  </div>
                  {signupForm.formState.errors.confirmPassword && (
                    <p className="text-[11.5px] text-[#C30000] mt-1 pr-4">
                      {signupForm.formState.errors.confirmPassword.message}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="relative w-full h-[50px] mt-2 rounded-full bg-[#16381C] hover:bg-[#102B15] active:scale-[0.99] text-white text-[14px] font-bold flex items-center justify-center transition-all duration-200 shadow-[0_10px_22px_-10px_rgba(22,56,28,0.65)] disabled:opacity-70"
                >
                  <span>
                    {isRegistering ? "در حال ثبت نام..." : "ایجاد حساب کاربری"}
                  </span>
                  <FiChevronLeft className="absolute left-6 w-[18px] h-[18px] text-white/90" />
                </button>
              </form>
            )}

            {/* ==================== FORGOT PASSWORD FORM ==================== */}
            {mode === "forgot" && (
              <div className="space-y-4">
                {forgotSent ? (
                  <div className="rounded-3xl bg-[#EBF2EC] border border-[#C8DACB] p-5 text-center space-y-2">
                    <div className="w-10 h-10 rounded-full bg-[#16381C] text-white flex items-center justify-center mx-auto">
                      <FiCheck className="w-5 h-5" />
                    </div>
                    <p className="text-[13.5px] font-bold text-[#16381C]">
                      درخواست بازیابی ثبت شد
                    </p>
                    <p className="text-[12.5px] text-[#4C5C4F] leading-relaxed">
                      در صورتی که حسابی با این مشخصات وجود داشته باشد، دستورالعمل
                      بازیابی رمز عبور برای شما ارسال خواهد شد.
                    </p>
                  </div>
                ) : (
                  <form
                    onSubmit={forgotForm.handleSubmit(handleForgotSubmit)}
                    className="space-y-3.5"
                    noValidate
                  >
                    <div>
                      <div className="relative">
                        <FiMail
                          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#282D27]"
                          aria-hidden="true"
                        />
                        <input
                          type="email"
                          dir="ltr"
                          placeholder="ایمیل حساب کاربری"
                          {...forgotForm.register("email", {
                            required: "وارد کردن ایمیل الزامی است",
                            validate: (val) =>
                              /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) ||
                              "لطفاً یک ایمیل معتبر وارد کنید",
                          })}
                          className={`${inputBaseClass} pr-11 pl-4 text-right placeholder:text-right`}
                        />
                      </div>
                      {forgotForm.formState.errors.email && (
                        <p className="text-[11.5px] text-[#C30000] mt-1.5 pr-4">
                          {forgotForm.formState.errors.email.message}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="relative w-full h-[50px] rounded-full bg-[#16381C] hover:bg-[#102B15] text-white text-[14px] font-bold flex items-center justify-center transition-all duration-200 shadow-[0_10px_22px_-10px_rgba(22,56,28,0.65)]"
                    >
                      <span>ارسال لینک بازیابی</span>
                      <FiChevronLeft className="absolute left-6 w-[18px] h-[18px] text-white/90" />
                    </button>
                  </form>
                )}

                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => switchMode("login")}
                    className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#1D5B2B] hover:text-[#16381C] transition-colors"
                  >
                    <FiArrowRight className="w-4 h-4" />
                    <span>بازگشت به صفحه ورود</span>
                  </button>
                </div>
              </div>
            )}

            {/* ==================== EMAIL VERIFICATION SENT ==================== */}
            {mode === "verify-sent" && (
              <div className="space-y-4">
                <div className="rounded-3xl bg-[#EBF2EC] border border-[#C8DACB] p-6 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#16381C] text-white flex items-center justify-center mx-auto shadow-[0_10px_22px_-10px_rgba(22,56,28,0.55)]">
                    <FiMail className="w-6 h-6" />
                  </div>
                  <p className="text-[14px] font-bold text-[#16381C]">
                    لینک تایید به ایمیل زیر ارسال شد
                  </p>
                  <p
                    dir="ltr"
                    className="inline-block rounded-full bg-white border border-[#D4E2D6] px-4 py-1.5 text-[13px] font-bold text-[#181C17]"
                  >
                    {pendingVerifyEmail}
                  </p>
                  <p className="text-[12.5px] text-[#4C5C4F] leading-relaxed">
                    اگر ایمیل را در صندوق ورودی ندیدید، پوشه{" "}
                    <strong>Spam / Junk</strong> را هم بررسی کنید. لینک تایید تا
                    ۲۴ ساعت معتبر است.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleResendVerification}
                  disabled={isResendingVerify || resendCooldown > 0}
                  className="w-full h-[48px] rounded-full bg-[#16381C] hover:bg-[#102B15] text-white text-[13.5px] font-bold transition-all disabled:opacity-60"
                >
                  {isResendingVerify
                    ? "در حال ارسال..."
                    : resendCooldown > 0
                    ? `ارسال مجدد (${resendCooldown} ثانیه)`
                    : "ارسال مجدد ایمیل تایید"}
                </button>

                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => switchMode("login")}
                    className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#1D5B2B] hover:text-[#16381C] transition-colors"
                  >
                    <FiArrowRight className="w-4 h-4" />
                    <span>بازگشت به صفحه ورود</span>
                  </button>
                </div>
              </div>
            )}

            {/* Divider + Google Button + Footer Switch */}
            {mode !== "forgot" && mode !== "verify-sent" && (
              <>
                <div className="flex items-center gap-3 my-5">
                  <span className="flex-1 h-px bg-[#DFDDD4]" />
                  <span className="text-[12px] text-[#6E7369] whitespace-nowrap">
                    یا با حساب گوگل ادامه دهید
                  </span>
                  <span className="flex-1 h-px bg-[#DFDDD4]" />
                </div>

                <button
                  type="button"
                  onClick={handleGoogleClick}
                  disabled={isGoogleLoading || isSubmitting}
                  className="w-full h-[48px] rounded-full bg-[#F7F6F1]/90 hover:bg-white border border-[#E4E2DA] hover:border-[#D3D0C5] text-[#1D211C] text-[13.5px] font-bold flex items-center justify-center gap-2.5 transition-all duration-200 shadow-[0_1px_2px_rgba(0,0,0,0.02)] disabled:opacity-70"
                >
                  <GoogleIcon />
                  <span>
                    {isGoogleLoading
                      ? "در حال انتقال به گوگل..."
                      : "ادامه با گوگل"}
                  </span>
                </button>

                <p className="text-center text-[12.5px] text-[#565C52] mt-6">
                  {mode === "login" ? (
                    <>
                      حساب کاربری ندارید؟{" "}
                      <button
                        type="button"
                        onClick={() => switchMode("signup")}
                        className="font-bold text-[#1D5B2B] hover:text-[#123D1B] hover:underline underline-offset-4 transition-colors mr-1"
                      >
                        ثبت نام کنید
                      </button>
                    </>
                  ) : (
                    <>
                      قبلاً حساب کاربری دارید؟{" "}
                      <button
                        type="button"
                        onClick={() => switchMode("login")}
                        className="font-bold text-[#1D5B2B] hover:text-[#123D1B] hover:underline underline-offset-4 transition-colors mr-1"
                      >
                        وارد شوید
                      </button>
                    </>
                  )}
                </p>
              </>
            )}
          </div>
        </div>

        {/* Bottom spacer on desktop for perfect vertical centering */}
        <div className="hidden lg:block h-4" />
      </section>

      {/* ==================== LEFT COLUMN (CURVED HERO PANEL - RTL SECOND) ==================== */}
      <aside className="relative order-1 lg:order-2 w-full lg:w-[51%] h-[250px] sm:h-[290px] lg:h-auto lg:min-h-screen overflow-hidden bg-[#102615] shrink-0">
        {/* Background Persian Kebab & Saffron Rice photography (positioned cleanly in lower arch) */}
        <img
          src="/styles/restaurants-hero.jpg"
          alt="کباب اصیل ایرانی با برنج زعفرانی"
          className="hidden lg:block absolute bottom-0 left-[-4%] w-[155%] max-w-none h-[78%] object-cover object-left-bottom"
        />
        <img
          src="/styles/restaurants-hero.jpg"
          alt="کباب اصیل ایرانی با برنج زعفرانی"
          className="lg:hidden absolute inset-0 w-full h-full object-cover object-[18%_65%]"
        />

        {/* Deep forest-green moody overlay gradients matching reference */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, #0F2614 0%, rgba(15,38,20,0.92) 22%, rgba(16,41,21,0.72) 45%, rgba(11,29,14,0.16) 78%, rgba(11,29,14,0.24) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="lg:hidden absolute inset-0 bg-gradient-to-b from-[#0E2614]/88 via-[#132E19]/62 to-[#0B1C0E]/38"
        />
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-0 bg-gradient-to-l from-[#102815]/45 via-transparent to-[#0B1D0E]/30"
        />

        {/* Soft decorative foliage hanging along top edge of the hero */}
        <img
          src="/styles/basil-cluster.png"
          alt=""
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute -top-10 left-[44%] w-52 h-40 object-contain rotate-[148deg] brightness-[0.72] saturate-[0.85] opacity-90 drop-shadow-[0_12px_20px_rgba(0,0,0,0.45)]"
        />
        <img
          src="/styles/basil-leaf.png"
          alt=""
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute -top-3 left-[32%] w-24 h-24 object-contain rotate-[175deg] brightness-[0.65] saturate-[0.8] opacity-80"
        />

        {/* Subtle inner hairline decorative arch matching reference */}
        <svg
          className="hidden lg:block pointer-events-none absolute inset-0 w-full h-full"
          viewBox="0 0 700 800"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 98C125 22 310 -8 450 48C545 86 588 185 588 335C588 475 568 625 538 800"
            stroke="rgba(220,234,213,0.22)"
            strokeWidth="1.2"
          />
        </svg>

        {/* Bottom-left soft cream quarter-curve accent matching reference */}
        <svg
          className="hidden lg:block pointer-events-none absolute bottom-0 left-0 w-[108px] h-[108px] z-20"
          viewBox="0 0 108 108"
          fill="none"
          aria-hidden="true"
        >
          <path d="M0 0C62 0 108 46 108 108H0V0Z" fill="#F5F4EF" />
        </svg>

        {/* Organic S-curve cream divider on the RIGHT edge (desktop) */}
        <svg
          className="hidden lg:block pointer-events-none absolute top-0 -right-[2px] h-full w-[170px] xl:w-[195px] z-20"
          viewBox="0 0 190 900"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M190 0H118C142 52 166 135 170 250C176 410 156 595 102 745C68 835 30 882 0 900H190V0Z"
            fill="#F5F4EF"
          />
        </svg>

        {/* Organic wave divider at the BOTTOM edge (mobile/tablet) */}
        <svg
          className="lg:hidden pointer-events-none absolute -bottom-[1px] left-0 right-0 w-full h-10 z-20"
          viewBox="0 0 480 48"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 18C110 48 350 48 480 12V48H0V18Z"
            fill="#F5F4EF"
          />
        </svg>

        {/* Mobile back link */}
        <div className="lg:hidden absolute top-4 right-4 z-30">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-black/25 backdrop-blur-sm border border-white/15 px-3.5 py-1.5 text-[12px] font-medium text-[#F5F4EF]"
          >
            <FiArrowRight className="w-3.5 h-3.5" />
            <span>بازگشت به سایت</span>
          </Link>
        </div>

        {/* Brand Logo (Top-Left, crisp white + gold + green variant) */}
        <Link
          href="/"
          className="absolute top-4 left-5 lg:top-6 lg:left-9 z-30 select-none transition-transform duration-300 hover:scale-[1.03]"
          aria-label="ایران خانه - صفحه اصلی"
        >
          <img
            src="/iran-khaneh-light.png"
            alt="ایران خانه"
            className="h-14 sm:h-16 lg:h-[86px] w-auto object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.35)]"
          />
        </Link>

        {/* Center Hero Headline & Ornamental Divider */}
        <div className="relative z-20 h-full flex flex-col items-center justify-center lg:justify-start text-center px-6 lg:pl-10 lg:pr-32 xl:pr-40 pt-14 lg:pt-[25vh]">
          <h2 className="text-[24px] sm:text-[30px] lg:text-[42px] xl:text-[46px] font-extrabold text-[#F8F7F2] leading-[1.32] tracking-[-0.01em] drop-shadow-[0_4px_20px_rgba(0,0,0,0.45)]">
            طعم اصالت
            <br />
            در هر قدم از مسیر
          </h2>
          <p className="mt-2.5 lg:mt-4 max-w-[300px] sm:max-w-[340px] text-[12.5px] sm:text-[13.5px] lg:text-[15px] text-[#E0E6DB] leading-[1.85] font-normal drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]">
            با ایران‌خانه، بهترین رستوران‌ها و غذاها
            <br />
            را در نزدیکی خود پیدا کنید
          </p>

          {/* Ornamental divider */}
          <div
            aria-hidden="true"
            className="hidden sm:flex items-center justify-center gap-2 mt-4 lg:mt-6 w-44"
          >
            <span className="h-px flex-1 bg-gradient-to-l from-[#9EB596]/70 to-transparent" />
            <span className="w-1 h-1 rounded-full bg-[#9EB596]/80" />
            <span className="w-2 h-2 rotate-45 bg-[#B7C9AE]/90" />
            <span className="w-1 h-1 rounded-full bg-[#9EB596]/80" />
            <span className="h-px flex-1 bg-gradient-to-r from-[#9EB596]/70 to-transparent" />
          </div>
        </div>
      </aside>
    </main>
  );
}
