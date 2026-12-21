"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import { createTicket } from "../../services/ticketService";

const SUBJECT_OPTIONS = [
  "پیشنهاد و انتقاد",
  "پیگیری سفارش",
  "همکاری و ثبت رستوران",
  "پشتیبانی فنی",
  "سایر موارد",
];

function CalllLayout() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!fullName.trim()) {
      toast.error("لطفاً نام و نام خانوادگی خود را وارد کنید");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      toast.error("لطفاً یک آدرس ایمیل معتبر وارد کنید");
      return;
    }
    if (!message.trim() || message.trim().length < 5) {
      toast.error("لطفاً متن پیام خود را وارد کنید");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await createTicket({
        fullName: fullName.trim(),
        email: email.trim(),
        subject: subject.trim() || "سایر موارد",
        message: message.trim(),
      });
      toast.success(
        res.message || "پیام شما با موفقیت ارسال شد. به‌زودی با شما تماس می‌گیریم."
      );
      setFullName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err: any) {
      toast.error(err?.message || "خطا در ارسال تیکت. لطفاً دوباره تلاش کنید.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="relative z-10 w-full max-w-[1320px] mx-auto px-4 sm:px-6 pt-4 sm:pt-5 pb-6 flex flex-col gap-8 sm:gap-9">
      {/* ================= 1. HERO BANNER ================= */}
      <section className="w-full">
        <div className="relative w-full min-h-[255px] sm:min-h-[295px] lg:min-h-[320px] rounded-[24px] sm:rounded-[28px] overflow-hidden bg-[#141D17] shadow-[0_20px_48px_-18px_rgba(16,42,26,0.4)] flex items-center">
          {/* Left Warm Restaurant Table & Flowers Photo */}
          <img
            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1300&h=550&fit=crop&q=85"
            alt="با ما در ارتباط باشید"
            onError={(e) => {
              e.currentTarget.src = "/styles/contact-us-banner.jpg";
            }}
            className="absolute inset-0 w-full h-full object-cover object-left"
          />

          {/* Subtle dark readability scrim only behind right-side text */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(270deg, rgba(14, 24, 18, 0.88) 0%, rgba(14, 24, 18, 0.62) 28%, rgba(14, 24, 18, 0.18) 48%, rgba(0, 0, 0, 0) 68%)",
            }}
          />

          {/* Subtle Right Botanical Accent */}
          <svg
            aria-hidden="true"
            viewBox="0 0 180 240"
            fill="none"
            className="pointer-events-none hidden sm:block absolute bottom-0 right-0 h-full w-44 opacity-20"
          >
            <path
              d="M175 240C132 200 112 146 124 88C162 118 186 172 175 240Z"
              fill="#4E9362"
            />
          </svg>

          {/* Right-Aligned RTL Hero Content */}
          <div className="relative z-10 w-full px-6 sm:px-10 lg:px-14 py-9 flex flex-col items-start text-right max-w-[620px]">
            <h1 className="text-[30px] sm:text-[40px] lg:text-[46px] font-extrabold text-white leading-[1.3] tracking-tight">
              با ما در <span className="text-[#5EA872]">ارتباط</span> باشید
            </h1>

            <p className="mt-3 text-[13.5px] sm:text-[15px] text-[#D3E2D8] leading-relaxed">
              هر سوال، پیشنهاد یا انتقادی دارید؟ ما اینجا هستیم تا کمک کنیم.
            </p>

            {/* Subtle Decorative Hand-Drawn Swoosh */}
            <svg
              aria-hidden="true"
              viewBox="0 0 140 20"
              fill="none"
              className="mt-3 w-28 h-4 text-white/70"
            >
              <path
                d="M135 5C95 2 45 4 8 11C38 9 70 11 94 15"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </section>

      {/* ================= 2. CONTACT DETAILS + PHOTO + MESSAGE FORM ================= */}
      <section
        id="contact-form"
        className="w-full rounded-[24px] bg-[#FAF9F5] border border-[#E7E7DF] shadow-[0_14px_38px_-18px_rgba(22,42,29,0.12)] p-5 sm:p-6 lg:p-7"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          {/* Right Half (in RTL): Restaurant Photo + Contact Info */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-12 gap-5 items-stretch">
            {/* Vertical Restaurant Photo */}
            <div className="sm:col-span-6 rounded-[18px] overflow-hidden bg-[#1D2D22] min-h-[240px] sm:min-h-[340px] relative shadow-sm">
              <img
                src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=700&h=900&fit=crop&q=85"
                alt="فضای داخلی ایران خانه"
                onError={(e) => {
                  e.currentTarget.src = "/styles/ekbatan.jpg";
                }}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Contact Info Details */}
            <div className="sm:col-span-6 flex flex-col justify-between py-1">
              <div>
                <h2 className="text-[19px] font-extrabold text-[#1E2520]">
                  اطلاعات تماس
                </h2>
                <p className="mt-2 text-[12.5px] leading-[1.9] text-[#666F6A]">
                  برای ارتباط با ما از طریق فرم ارسال پیام یا شبکه‌های اجتماعی زیر
                  با ما در تماس باشید.
                </p>
              </div>

              {/* Social Icons Row */}
              <div className="mt-6 pt-4 flex items-center gap-2.5">
                {[
                  {
                    label: "لینکدین",
                    content: (
                      <span className="text-[12px] font-extrabold leading-none">
                        in
                      </span>
                    ),
                  },
                  {
                    label: "ایکس",
                    content: (
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="w-3.5 h-3.5"
                        aria-hidden="true"
                      >
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    ),
                  },
                  {
                    label: "تلگرام",
                    content: (
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="w-4 h-4"
                        aria-hidden="true"
                      >
                        <path d="M21.426 3.574a1.25 1.25 0 0 0-1.3-.217L3.11 10.355a1.15 1.15 0 0 0 .06 2.156l4.08 1.38 1.54 4.745a1 1 0 0 0 1.676.382l2.22-2.29 4.35 3.205a1.25 1.25 0 0 0 1.96-.765l2.74-14.35a1.25 1.25 0 0 0-.31-1.244ZM9.74 14.37l-.48 2.86-.98-3.02 9.42-6.77-7.96 6.93Z" />
                      </svg>
                    ),
                  },
                  {
                    label: "اینستاگرام",
                    content: (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className="w-4 h-4"
                        aria-hidden="true"
                      >
                        <rect
                          x="3.5"
                          y="3.5"
                          width="17"
                          height="17"
                          rx="5"
                          stroke="currentColor"
                          strokeWidth="1.8"
                        />
                        <circle
                          cx="12"
                          cy="12"
                          r="4"
                          stroke="currentColor"
                          strokeWidth="1.8"
                        />
                        <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
                      </svg>
                    ),
                  },
                ].map((social) => (
                  <a
                    key={social.label}
                    href="#social"
                    aria-label={social.label}
                    className="w-9 h-9 rounded-full bg-white border border-[#E5E6DE] text-[#28332D] hover:bg-[#1F5337] hover:border-[#1F5337] hover:text-white flex items-center justify-center transition-all duration-200"
                  >
                    {social.content}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Left Half (in RTL): Send Message Form */}
          <div className="lg:col-span-6 lg:border-r lg:border-[#EAEAE2] lg:pr-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-[#1E2520]">
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-5 h-5 text-[#1F5337]"
                  aria-hidden="true"
                >
                  <path d="M21.426 3.574a1.25 1.25 0 0 0-1.3-.217L3.11 10.355a1.15 1.15 0 0 0 .06 2.156l4.08 1.38 1.54 4.745a1 1 0 0 0 1.676.382l2.22-2.29 4.35 3.205a1.25 1.25 0 0 0 1.96-.765l2.74-14.35a1.25 1.25 0 0 0-.31-1.244ZM9.74 14.37l-.48 2.86-.98-3.02 9.42-6.77-7.96 6.93Z" />
                </svg>
                <h2 className="text-[19px] font-extrabold">ارسال پیام</h2>
              </div>
              <p className="mt-1.5 text-[12.5px] text-[#666F6A]">
                پیام خود را برای ما بنویسید. کارشناسان ما در کوتاه‌ترین زمان
                پاسخ می‌دهند.
              </p>

              <form onSubmit={handleSubmit} noValidate className="mt-5 flex flex-col gap-3.5">
                {/* Row 1: Full Name + Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="relative">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5D6661]"
                      aria-hidden="true"
                    >
                      <circle
                        cx="12"
                        cy="8.5"
                        r="3.4"
                        stroke="currentColor"
                        strokeWidth="1.7"
                      />
                      <path
                        d="M5.5 19C6.2 15.8 8.8 13.8 12 13.8C15.2 13.8 17.8 15.8 18.5 19"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                      />
                    </svg>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="نام و نام خانوادگی *"
                      className="w-full rounded-xl border border-[#E2E4DC] bg-[#F4F4EE]/75 focus:bg-white pr-10 pl-3.5 py-2.5 text-[13px] text-[#1E2520] placeholder:text-[#7D8580] focus:border-[#1F5337] focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="relative">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5D6661]"
                      aria-hidden="true"
                    >
                      <rect
                        x="3.5"
                        y="5.5"
                        width="17"
                        height="13"
                        rx="2.5"
                        stroke="currentColor"
                        strokeWidth="1.7"
                      />
                      <path
                        d="M4.5 7L12 12.6L19.5 7"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ایمیل شما *"
                      className="w-full rounded-xl border border-[#E2E4DC] bg-[#F4F4EE]/75 focus:bg-white pr-10 pl-3.5 py-2.5 text-[13px] text-[#1E2520] placeholder:text-[#7D8580] focus:border-[#1F5337] focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Row 2: Subject Dropdown */}
                <div className="relative">
                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5D6661]"
                    aria-hidden="true"
                  >
                    <rect
                      x="3"
                      y="3"
                      width="5.5"
                      height="5.5"
                      rx="1.2"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <rect
                      x="11.5"
                      y="3"
                      width="5.5"
                      height="5.5"
                      rx="1.2"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <rect
                      x="3"
                      y="11.5"
                      width="5.5"
                      height="5.5"
                      rx="1.2"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <rect
                      x="11.5"
                      y="11.5"
                      width="5.5"
                      height="5.5"
                      rx="1.2"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                  </svg>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    aria-label="موضوع پیام"
                    className="w-full appearance-none rounded-xl border border-[#E2E4DC] bg-[#F4F4EE]/75 focus:bg-white pr-10 pl-9 py-2.5 text-[13px] text-[#1E2520] focus:border-[#1F5337] focus:outline-none cursor-pointer transition-colors"
                  >
                    <option value="">موضوع پیام</option>
                    {SUBJECT_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#5D6661]"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 6L8 10L12 6"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                {/* Row 3: Message Textarea */}
                <div className="relative">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="pointer-events-none absolute right-3.5 top-3.5 w-4 h-4 text-[#5D6661]"
                    aria-hidden="true"
                  >
                    <path
                      d="M16.5 3.5L20.5 7.5L8 20H4V16L16.5 3.5Z"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="متن پیام شما *"
                    className="w-full rounded-xl border border-[#E2E4DC] bg-[#F4F4EE]/75 focus:bg-white pr-10 pl-3.5 py-3 text-[13px] text-[#1E2520] placeholder:text-[#7D8580] focus:border-[#1F5337] focus:outline-none resize-none transition-colors"
                  />
                </div>

                {/* Submit Pill Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-1 w-full rounded-full bg-[#244E34] hover:bg-[#1B3D28] active:scale-[0.99] text-white py-3 text-[14px] font-semibold flex items-center justify-center gap-2 shadow-[0_10px_24px_-8px_rgba(36,78,52,0.5)] transition-all duration-200 disabled:opacity-70"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-4 h-4"
                    aria-hidden="true"
                  >
                    <path d="M21.426 3.574a1.25 1.25 0 0 0-1.3-.217L3.11 10.355a1.15 1.15 0 0 0 .06 2.156l4.08 1.38 1.54 4.745a1 1 0 0 0 1.676.382l2.22-2.29 4.35 3.205a1.25 1.25 0 0 0 1.96-.765l2.74-14.35a1.25 1.25 0 0 0-.31-1.244ZM9.74 14.37l-.48 2.86-.98-3.02 9.42-6.77-7.96 6.93Z" />
                  </svg>
                  <span>ارسال پیام</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default CalllLayout;
