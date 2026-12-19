"use client";

import React, { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";

const QUICK_LINKS = [
  { label: "صفحه اصلی", href: "/" },
  { label: "درباره ما", href: "/about" },
  { label: "رستوران‌ها", href: "/restaurants" },
  { label: "منو", href: "/branch-menu/mainfood" },
  { label: "تماس با ما", href: "/call-us" },
  { label: "سوالات متداول", href: "/about" },
];

function FooterBrandIcon({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Crossed fork (top-left to bottom-right) */}
      <path
        d="M11.5 9L17.2 14.7M14.4 6.2L20.1 11.9M8.6 11.8L14.3 17.5"
        stroke="#6FB581"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M14.2 17.6C15.9 19.3 18.6 19.3 20.3 17.6L21.3 16.6C22.4 15.5 22.4 13.7 21.3 12.6L20 11.3"
        stroke="#6FB581"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.5 19.5L36.8 36.8"
        stroke="#6FB581"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      {/* Crossed spoon (top-right to bottom-left) */}
      <path
        d="M36.8 9.2C39.3 11.7 38.7 16.3 35.4 19.6C32.1 22.9 27.5 23.5 25 21C22.5 18.5 23.1 13.9 26.4 10.6C29.7 7.3 34.3 6.7 36.8 9.2Z"
        fill="#6FB581"
      />
      <path
        d="M33.6 11.7C31.9 10.9 29.5 11.7 28 13.4"
        stroke="#162A1D"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M26.5 21.5L11.2 36.8"
        stroke="#6FB581"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <circle cx="24" cy="24" r="1.4" fill="#162A1D" />
    </svg>
  );
}

function SproutDividerIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Stem */}
      <path
        d="M14 23V12.5"
        stroke="#1D3D29"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Right leaf */}
      <path
        d="M14 15.5C14 10.6 17.4 7 22.2 6.8C22 11.8 18.8 15.5 14 15.5Z"
        stroke="#1D3D29"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      {/* Left leaf */}
      <path
        d="M14 17.5C14 13.2 10.8 10 6.2 9.8C6.5 14.3 9.5 17.5 14 17.5Z"
        stroke="#1D3D29"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AparatIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-[18px] h-[18px]" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" fill="currentColor" opacity="0.92" />
      <circle cx="12" cy="7.7" r="1.8" fill="#182E20" />
      <circle cx="16.1" cy="10.7" r="1.8" fill="#182E20" />
      <circle cx="14.5" cy="15.5" r="1.8" fill="#182E20" />
      <circle cx="9.5" cy="15.5" r="1.8" fill="#182E20" />
      <circle cx="7.9" cy="10.7" r="1.8" fill="#182E20" />
      <circle cx="12" cy="12" r="1.15" fill="#182E20" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-[15px] h-[15px]" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-[17px] h-[17px]" aria-hidden="true">
      <rect
        x="3.5"
        y="3.5"
        width="17"
        height="17"
        rx="5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
    </svg>
  );
}

function TelegramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-[17px] h-[17px]" aria-hidden="true">
      <path d="M21.426 3.574a1.25 1.25 0 0 0-1.3-.217L3.11 10.355a1.15 1.15 0 0 0 .06 2.156l4.08 1.38 1.54 4.745a1 1 0 0 0 1.676.382l2.22-2.29 4.35 3.205a1.25 1.25 0 0 0 1.96-.765l2.74-14.35a1.25 1.25 0 0 0-.31-1.244ZM9.74 14.37l-.48 2.86-.98-3.02 9.42-6.77-7.96 6.93Z" />
    </svg>
  );
}

function Footer() {
  const [email, setEmail] = useState("");

  const handleNewsletterSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = email.trim();
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);

    if (!trimmed) {
      toast.error("لطفاً آدرس ایمیل خود را وارد کنید");
      return;
    }

    if (!isValidEmail) {
      toast.error("لطفاً یک آدرس ایمیل معتبر وارد کنید");
      return;
    }

    toast.success("عضویت شما در خبرنامه با موفقیت انجام شد");
    setEmail("");
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative w-full mt-16 select-none">
      {/* Top Centered Decorative Line + Sprout Emblem */}
      <div className="relative z-30 max-w-[1320px] mx-auto px-6 -mb-8 sm:-mb-9 pointer-events-none">
        <div className="flex items-center justify-center gap-4 max-w-[760px] mx-auto">
          <div className="h-[1px] flex-1 bg-gradient-to-l from-[#CFD2C7] to-transparent" />
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#F7F7F2] border border-[#E4E6DC] shadow-[0_3px_14px_rgba(22,42,29,0.08)] flex items-center justify-center shrink-0">
            <SproutDividerIcon className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="h-[1px] flex-1 bg-gradient-to-r from-[#CFD2C7] to-transparent" />
        </div>
      </div>

      {/* Main Dark Forest Footer Container */}
      <div className="relative w-full bg-[#162A1D] text-white overflow-hidden">
        {/* Top Organic Wave Mask (Cream #F7F7F2 cutout so left food photo flows cleanly underneath) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 92"
          preserveAspectRatio="none"
          className="pointer-events-none absolute top-0 left-0 right-0 z-20 w-full h-[52px] sm:h-[74px] lg:h-[88px] block"
        >
          <path
            d="M0,0 L1440,0 L1440,8 C1290,10 1165,64 980,68 C780,72 620,72 440,68 C255,64 135,16 0,20 Z"
            fill="#F7F7F2"
          />
        </svg>

        {/* Subtle Dark Forest Gradient Base */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[#122318] via-[#162A1D] to-[#193022]"
        />

        {/* Left Gourmet Steak Photo Layer (blending smoothly into #162A1D) */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute inset-y-0 left-0 w-[44%] xl:w-[46%] z-[1] overflow-hidden"
        >
          <img
            src="/styles/footer-steak.jpg"
            alt=""
            className="w-full h-full object-cover object-[18%_62%]"
          />
          {/* Seamless horizontal blend into dark forest green */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#162A1D]/30 to-[#162A1D]" />
          {/* Gentle dark vignette at bottom-left for back-to-top contrast */}
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#101D15]/85 via-[#101D15]/35 to-transparent" />
        </div>

        {/* Subtle Bottom-Right Botanical Leaf Silhouette */}
        <svg
          aria-hidden="true"
          viewBox="0 0 260 220"
          fill="none"
          className="pointer-events-none absolute bottom-0 right-0 z-[2] w-52 sm:w-64 h-auto opacity-[0.22]"
        >
          <path
            d="M260 220C210 198 168 158 148 106C198 108 242 142 260 220Z"
            fill="#4B885C"
          />
          <path
            d="M260 156C226 126 212 82 222 36C250 62 266 108 260 156Z"
            fill="#60A172"
            opacity="0.7"
          />
          <path
            d="M238 220C178 214 128 192 90 154C144 140 202 162 238 220Z"
            fill="#346241"
            opacity="0.75"
          />
          <path
            d="M254 214C214 176 184 144 152 110"
            stroke="#82C293"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.5"
          />
        </svg>

        {/* Main Footer Content */}
        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8 pt-24 sm:pt-28 pb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-y-12 lg:gap-x-6 items-center">
            {/* Column 1 (Rightmost in RTL): Brand, Tagline & Social Icons */}
            <div className="lg:col-span-3 flex flex-col items-start">
              <Link
                href="/"
                className="inline-flex items-center rounded-2xl bg-[#F7F7F2]/95 px-4 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.22)] group"
              >
                <img
                  src="/iran-khaneh.png"
                  alt="ایران خانه"
                  className="h-14 sm:h-16 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </Link>

              <p className="mt-5 text-[13.5px] leading-[1.95] text-[#C6D3CA] max-w-[285px]">
                تجربه‌ای متفاوت از لذت غذا در کنار خانواده و دوستان، با بهترین
                رستوران‌ها و خوشمزه‌ترین غذاها.
              </p>

              {/* Social Icons Row */}
              <div className="mt-7 flex items-center gap-3">
                <a
                  href="#aparat"
                  aria-label="آپارات"
                  className="w-10 h-10 rounded-full bg-white/[0.08] border border-white/[0.08] text-white/90 hover:bg-[#5E9A6D] hover:border-[#6FB581] hover:text-white hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center"
                >
                  <AparatIcon />
                </a>
                <a
                  href="#twitter"
                  aria-label="ایکس"
                  className="w-10 h-10 rounded-full bg-white/[0.08] border border-white/[0.08] text-white/90 hover:bg-[#5E9A6D] hover:border-[#6FB581] hover:text-white hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center"
                >
                  <XIcon />
                </a>
                <a
                  href="#instagram"
                  aria-label="اینستاگرام"
                  className="w-10 h-10 rounded-full bg-white/[0.08] border border-white/[0.08] text-white/90 hover:bg-[#5E9A6D] hover:border-[#6FB581] hover:text-white hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center"
                >
                  <InstagramIcon />
                </a>
                <a
                  href="#telegram"
                  aria-label="تلگرام"
                  className="w-10 h-10 rounded-full bg-white/[0.08] border border-white/[0.08] text-white/90 hover:bg-[#5E9A6D] hover:border-[#6FB581] hover:text-white hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center"
                >
                  <TelegramIcon />
                </a>
              </div>
            </div>

            {/* Column 2 (Center-Right in RTL): Quick Links */}
            <div className="lg:col-span-3 xl:col-span-2 lg:border-r lg:border-white/10 lg:pr-7 flex flex-col">
              <h2 className="text-[17px] font-bold text-white">
                لینک‌های سریع
              </h2>
              <span className="w-8 h-[2px] rounded-full bg-[#5F9D6F] mt-2.5 mb-5" />

              <ul className="flex flex-col gap-3 w-full max-w-[165px]">
                {QUICK_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="group flex items-center justify-between text-[13.5px] text-[#DCE6DF] hover:text-[#84C695] transition-colors duration-200"
                    >
                      <span>{item.label}</span>
                      <svg
                        viewBox="0 0 16 16"
                        fill="none"
                        className="w-3.5 h-3.5 text-white/75 group-hover:text-[#84C695] group-hover:-translate-x-1 transition-all duration-200"
                        aria-hidden="true"
                      >
                        <path
                          d="M10 3.5L5.5 8L10 12.5"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3 (Center-Left in RTL): Newsletter Frosted Glass Card */}
            <div className="md:col-span-2 lg:col-span-4 flex justify-center lg:justify-start pt-4 lg:pt-0">
              <div className="relative w-full max-w-[355px] rounded-[22px] bg-[#1D3425]/75 backdrop-blur-md border border-white/[0.1] px-6 sm:px-7 pt-11 pb-7 shadow-[0_18px_48px_rgba(0,0,0,0.28)]">
                {/* Floating Top Mail Icon Badge */}
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-[#4E885F] border-[3px] border-[#1A2F22] shadow-[0_6px_18px_rgba(0,0,0,0.3)] flex items-center justify-center text-white">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="w-5 h-5"
                    aria-hidden="true"
                  >
                    <rect
                      x="3"
                      y="5.5"
                      width="18"
                      height="13"
                      rx="2.5"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    />
                    <path
                      d="M4 7L12 12.8L20 7"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <h3 className="text-center text-[17px] font-bold text-white">
                  با ما در ارتباط باشید
                </h3>
                <p className="mt-3 text-center text-[12.5px] leading-[1.9] text-[#B8C7BD]">
                  برای دریافت جدیدترین تخفیف‌ها و پیشنهادات
                  <br />
                  ویژه در خبرنامه ما عضو شوید.
                </p>

                <form
                  onSubmit={handleNewsletterSubmit}
                  noValidate
                  className="mt-6 flex items-center rounded-full border border-white/20 bg-[#14261B]/65 p-1.5 focus-within:border-[#69A97A] transition-colors"
                >
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="آدرس ایمیل شما..."
                    aria-label="آدرس ایمیل شما"
                    className="flex-1 min-w-0 bg-transparent px-3.5 py-1.5 text-[13px] text-white placeholder:text-[#96A99D] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="عضویت در خبرنامه"
                    className="shrink-0 w-12 h-9 rounded-full bg-[#5F946B] hover:bg-[#6FA97C] active:scale-95 text-white flex items-center justify-center transition-all duration-200 shadow-sm"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="w-[17px] h-[17px]"
                      aria-hidden="true"
                    >
                      <path d="M21.426 3.574a1.25 1.25 0 0 0-1.3-.217L3.11 10.355a1.15 1.15 0 0 0 .06 2.156l4.08 1.38 1.54 4.745a1 1 0 0 0 1.676.382l2.22-2.29 4.35 3.205a1.25 1.25 0 0 0 1.96-.765l2.74-14.35a1.25 1.25 0 0 0-.31-1.244ZM9.74 14.37l-.48 2.86-.98-3.02 9.42-6.77-7.96 6.93Z" />
                    </svg>
                  </button>
                </form>
              </div>
            </div>

            {/* Column 4 (Far Left on Desktop): Open Visual Showcase for Steak Photo */}
            <div className="hidden lg:block lg:col-span-2 xl:col-span-3" />
          </div>

          {/* Bottom Bar Divider & Content */}
          <div className="mt-12 pt-5 border-t border-white/10 flex flex-col-reverse md:flex-row items-center justify-between gap-5">
            {/* Right Side (in RTL): Trust Badges */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              {/* Secure Payment Pill */}
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-[12px] text-[#E0E8E2]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="w-4 h-4 text-[#DCE6DF]"
                  aria-hidden="true"
                >
                  <path
                    d="M12 3L5 6V11.5C5 16.05 7.98 20.22 12 21.5C16.02 20.22 19 16.05 19 11.5V6L12 3Z"
                    fill="currentColor"
                    opacity="0.9"
                  />
                  <path
                    d="M9.2 12.2L11.1 14.1L15 10.2"
                    stroke="#162A1D"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>پرداخت امن</span>
              </div>

              {/* eNamad Pill */}
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-[11px] text-[#DCE5DF]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="w-4 h-4 text-white/90"
                  aria-hidden="true"
                >
                  <path
                    d="M12 3.5C8.5 3.5 6 6.2 6 9.5C6 12.8 8.6 15.2 12.2 15.2C14.8 15.2 17 13.7 17.8 11.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M9.5 9.5C9.5 7.8 10.7 6.5 12.3 6.5C13.9 6.5 15 7.8 15 9.3C15 11.2 12.8 12 10.2 12.5C8.2 12.9 7 14.5 7 16.5C7 18.7 9 20.5 12 20.5C15.2 20.5 17.5 18.6 18 16"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
                <span>نماد اعتماد الکترونیکی</span>
              </div>
            </div>

            {/* Center: Copyright */}
            <p className="flex items-center justify-center gap-1.5 text-[12px] text-[#B7C6BC] text-center">
              <svg
                viewBox="0 0 20 20"
                fill="currentColor"
                className="w-3.5 h-3.5 text-[#6BA87A] shrink-0"
                aria-hidden="true"
              >
                <path d="M9.653 16.915l-.005-.003-.019-.01a20.759 20.759 0 01-1.162-.682 22.045 22.045 0 01-2.582-1.9C4.045 12.733 2 10.352 2 7.5a4.5 4.5 0 018-2.828A4.5 4.5 0 0118 7.5c0 2.852-2.044 5.233-3.885 6.82a22.049 22.049 0 01-3.744 2.582l-.019.01-.005.003h-.002a.739.739 0 01-.69.001l-.002-.001z" />
              </svg>
              <span>۱۴۰۴ تمامی حقوق محفوظ است. طراحی و توسعه توسط ایران خانه</span>
            </p>

            {/* Left Side (in RTL): Back to Top Button */}
            <button
              type="button"
              onClick={scrollToTop}
              className="group inline-flex items-center gap-3 text-[13px] text-[#E0E8E2] hover:text-white transition-colors"
            >
              <span>بازگشت به بالا</span>
              <span className="w-9 h-9 rounded-full bg-[#6A9975] group-hover:bg-[#7CAE88] group-hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center text-[#132419] shadow-md">
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  className="w-4 h-4"
                  aria-hidden="true"
                >
                  <path
                    d="M10 15.5V4.5M10 4.5L5.5 9M10 4.5L14.5 9"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
