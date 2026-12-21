"use client";

import React from "react";
import { useRouter } from "next/navigation";

function SproutDividerIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M14 23V12.5"
        stroke="#1D3D29"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M14 15.5C14 10.6 17.4 7 22.2 6.8C22 11.8 18.8 15.5 14 15.5Z"
        stroke="#1D3D29"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M14 17.5C14 13.2 10.8 10 6.2 9.8C6.5 14.3 9.5 17.5 14 17.5Z"
        stroke="#1D3D29"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SupportUserIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" aria-hidden="true">
      <circle cx="12" cy="8.5" r="3.4" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M5.5 19C6.2 15.8 8.8 13.8 12 13.8C15.2 13.8 17.8 15.8 18.5 19"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function QualityChartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" aria-hidden="true">
      <path
        d="M5 18.5H19"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <rect
        x="6.5"
        y="12.5"
        width="2.6"
        height="6"
        rx="0.8"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="10.7"
        y="9.8"
        width="2.6"
        height="8.7"
        rx="0.8"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="14.9"
        y="7.2"
        width="2.6"
        height="11.3"
        rx="0.8"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M6.5 9.2L10.8 6.5L13.2 7.8L17.4 4.8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AmbienceWifiIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" aria-hidden="true">
      <path
        d="M4.5 9.8C8.7 6 15.3 6 19.5 9.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M7.5 13C10 10.7 14 10.7 16.5 13"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M10.3 15.9C11.3 15 12.7 15 13.7 15.9"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="12" cy="18.3" r="1.2" fill="currentColor" />
    </svg>
  );
}

function DiverseMenuIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" aria-hidden="true">
      <rect
        x="5"
        y="4.5"
        width="14"
        height="15.5"
        rx="2.4"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M8.5 3.5V6M15.5 3.5V6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M8.5 10.5H15.5M8.5 14H13.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

const FEATURE_CARDS = [
  {
    id: 1,
    title: "پشتیبانی و خرید آسان",
    subtitle: "تجربه‌ای سریع و لذت‌بخش",
    Icon: SupportUserIcon,
  },
  {
    id: 2,
    title: "کیفیت بالای غذاها",
    subtitle: "تضمین کیفیت و طعم بی‌نظیر",
    Icon: QualityChartIcon,
  },
  {
    id: 3,
    title: "محیط دلنشین و آرام",
    subtitle: "برای تجربه‌ای متفاوت",
    Icon: AmbienceWifiIcon,
  },
  {
    id: 4,
    title: "منوی متنوع",
    subtitle: "با انتخاب‌های گسترده",
    Icon: DiverseMenuIcon,
  },
];

function MenuInroduction() {
  const router = useRouter();

  return (
    <section className="relative w-full pt-4 pb-6 select-none">
      {/* Top Decorative Line + Center Sprout Badge */}
      <div className="mb-7 sm:mb-8 flex items-center justify-center gap-4 max-w-[920px] mx-auto px-4">
        <div className="h-[1px] flex-1 bg-gradient-to-l from-[#CFD2C7] to-transparent" />
        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#F7F7F2] border border-[#E4E6DC] shadow-[0_3px_14px_rgba(22,42,29,0.08)] flex items-center justify-center shrink-0">
          <SproutDividerIcon className="w-5 h-5 sm:w-6 sm:h-6" />
        </div>
        <div className="h-[1px] flex-1 bg-gradient-to-r from-[#CFD2C7] to-transparent" />
      </div>

      {/* Outer Relative Wrapper (allows basil leaves to break out onto the page) */}
      <div className="relative w-full">
        {/* Protruding Top-Right Soft Blurred Herb Sprig */}
        <img
          src="/styles/basil-cluster.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute -top-11 -right-6 lg:-top-14 lg:-right-8 w-28 sm:w-32 lg:w-40 rotate-[-16deg] blur-[1.4px] opacity-80 z-20 select-none"
        />

        {/* Protruding Top-Right Crisp Single Basil Leaf Overlapping Top Edge */}
        <img
          src="/styles/basil-leaf.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -top-6 right-8 sm:-top-8 sm:right-14 lg:-top-9 lg:right-20 w-14 sm:w-16 lg:w-20 rotate-[14deg] z-30 drop-shadow-[0_10px_14px_rgba(12,26,18,0.28)] select-none"
        />

        {/* Protruding Bottom-Right Fresh Basil Cluster Sticking Onto Page */}
        <img
          src="/styles/basil-cluster.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-7 -right-3 sm:-bottom-9 sm:-right-5 lg:-bottom-10 lg:-right-6 w-28 sm:w-36 lg:w-44 rotate-[-10deg] z-30 drop-shadow-[0_14px_18px_rgba(12,26,18,0.3)] select-none"
        />

        {/* Floating Mid-Air Single Basil Leaf Accent Near Steak */}
        <img
          src="/styles/basil-leaf.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute top-[28%] right-[30%] xl:right-[31%] w-9 xl:w-11 -rotate-[48deg] z-20 opacity-90 drop-shadow-[0_8px_12px_rgba(0,0,0,0.45)] select-none"
        />

        {/* Inner Dark Forest Rounded Banner Card (clips background photo cleanly) */}
        <div className="relative rounded-[24px] sm:rounded-[28px] bg-[#132419] overflow-hidden shadow-[0_22px_54px_rgba(16,34,22,0.18)]">
          {/* Ambient Soft Green Glow on Left Side */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_18%_25%,rgba(79,141,97,0.18),transparent_58%),linear-gradient(90deg,#193021_0%,#122318_52%,#132419_100%)]"
          />

          {/* Right-Side Gourmet Steak Photograph (horizontally flipped to sit on the right) */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute inset-y-0 right-0 w-[43%] xl:w-[44%] z-[1] overflow-hidden"
          >
            <img
              src="/styles/footer-steak.jpg"
              alt=""
              className="w-full h-full object-cover object-[18%_56%] -scale-x-100"
            />
            {/* Seamless horizontal blend into dark forest green */}
            <div className="absolute inset-0 bg-gradient-to-l from-transparent via-[#132419]/30 to-[#132419]" />
            {/* Subtle top-left & bottom vignette */}
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0D1A12]/65 to-transparent" />
          </div>

          {/* Content Grid (RTL: Right = Steak visual space, Center = Copy + CTA, Left = 2x2 Feature Cards) */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-6 px-5 sm:px-8 lg:px-10 py-8 sm:py-10 lg:py-9">
            {/* Rightmost Visual Showcase Space for Steak Photo on Desktop */}
            <div className="hidden lg:block lg:col-span-4" />

            {/* Center Column: Heading, Description, CTA */}
            <div className="lg:col-span-4 flex flex-col items-start text-right">
              <h2 className="text-[24px] sm:text-[28px] xl:text-[31px] font-extrabold leading-[1.45] text-white tracking-tight">
                رستوران‌های منتخبی،
                <br />
                در یک قدمی{" "}
                <span className="text-[#69B578]">شما</span>
              </h2>

              <p className="mt-3.5 text-[13px] sm:text-[13.5px] leading-[1.95] text-[#C5D2C9] max-w-[340px]">
                با ما بهترین رستوران‌ها را پیدا کنید. منوها را مقایسه کنید و
                تجربه‌ای متفاوت از طعم و لذت داشته باشید.
              </p>

              <button
                type="button"
                onClick={() => router.push("/restaurants")}
                className="mt-6 group inline-flex items-center gap-3 rounded-full border border-white/35 bg-white/[0.04] hover:bg-[#5E9A6D] hover:border-[#6FB581] px-6 py-2.5 text-[13.5px] font-medium text-white transition-all duration-200"
              >
                <span>اطلاعات بیشتر</span>
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  className="w-3.5 h-3.5 text-white/90 group-hover:-translate-x-1 transition-transform duration-200"
                  aria-hidden="true"
                >
                  <path
                    d="M10 3.5L5.5 8L10 12.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>

            {/* Left Column: Vertical Divider + 2x2 Frosted Feature Cards */}
            <div className="lg:col-span-4 lg:border-r lg:border-white/15 lg:pr-7">
              <div className="grid grid-cols-2 gap-3 sm:gap-3.5">
                {FEATURE_CARDS.map(({ id, title, subtitle, Icon }) => (
                  <div
                    key={id}
                    className="group rounded-[16px] bg-[#24392B]/65 backdrop-blur-md border border-white/[0.09] hover:border-[#69B578]/45 hover:bg-[#2B4333]/75 px-3.5 py-5 flex flex-col items-center justify-center text-center transition-all duration-200 shadow-[0_8px_24px_rgba(0,0,0,0.16)]"
                  >
                    <div className="w-11 h-11 rounded-full bg-[#4E9362] shadow-[0_6px_16px_rgba(0,0,0,0.22)] flex items-center justify-center text-white mb-3 group-hover:scale-105 transition-transform duration-200">
                      <Icon />
                    </div>
                    <h3 className="text-[13px] sm:text-[13.5px] font-bold text-white leading-snug">
                      {title}
                    </h3>
                    <p className="mt-1 text-[11px] sm:text-[11.5px] text-[#B7C6BC] leading-relaxed">
                      {subtitle}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default MenuInroduction;
