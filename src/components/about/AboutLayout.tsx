"use client";

import React from "react";
import Link from "next/link";

const CORE_VALUES = [
  {
    id: 1,
    title: "تجربه‌ای لذت‌بخش",
    subtitle: "برای لحظه‌های خوشمزه‌تر",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7" aria-hidden="true">
        <path
          d="M12 3.5L14.5 8.6L20.1 9.4L16 13.4L17 19L12 16.3L7 19L8 13.4L3.9 9.4L9.5 8.6L12 3.5Z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: 2,
    title: "سرعت بالا",
    subtitle: "جستجو و دسترسی سریع",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-7 h-7" aria-hidden="true">
        <path d="M13.2 2.5L5.8 13.1H11.6L10.6 21.5L18.2 10.9H12.4L13.2 2.5Z" />
      </svg>
    ),
  },
  {
    id: 3,
    title: "اطلاعات معتبر",
    subtitle: "با خیال راحت انتخاب کنید",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7" aria-hidden="true">
        <path
          d="M12 3.5L5.5 6.2V11.5C5.5 15.8 8.3 19.6 12 20.8C15.7 19.6 18.5 15.8 18.5 11.5V6.2L12 3.5Z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M9.2 12.1L11.1 14L15 10.1"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: 4,
    title: "پشتیبانی حرفه‌ای",
    subtitle: "همیشه در کنار شما هستیم",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7" aria-hidden="true">
        <path
          d="M4.5 13V12C4.5 7.85 7.85 4.5 12 4.5C16.15 4.5 19.5 7.85 19.5 12V13"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <rect
          x="3.5"
          y="12"
          width="3.2"
          height="5.5"
          rx="1.5"
          stroke="currentColor"
          strokeWidth="1.7"
        />
        <rect
          x="17.3"
          y="12"
          width="3.2"
          height="5.5"
          rx="1.5"
          stroke="currentColor"
          strokeWidth="1.7"
        />
        <path
          d="M18.8 17.5C18.5 19.2 17 20 14.5 20H12.5"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

const WHY_CARDS = [
  {
    id: 1,
    title: "تجربه‌ای لذت‌بخش",
    subtitle: "در کنار خانواده و دوستان",
    image:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&h=360&fit=crop&q=85",
    fallbackImage: "/styles/ekbatan.jpg",
  },
  {
    id: 2,
    title: "انتخاب‌های مطمئن",
    subtitle: "بر اساس امتیاز و نظرات کاربران",
    image:
      "https://images.unsplash.com/photo-1551218808-94e220e084d2?w=600&h=360&fit=crop&q=85",
    fallbackImage: "/styles/aghdasieh.jpg",
  },
  {
    id: 3,
    title: "تنوع فوق‌العاده",
    subtitle: "از غذاهای سنتی تا مدرن",
    image:
      "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=600&h=360&fit=crop&q=85",
    fallbackImage: "/styles/vanak.jpg",
  },
  {
    id: 4,
    title: "دسترسی آسان",
    subtitle: "در هر نقطه از شهر",
    image:
      "https://images.unsplash.com/photo-1524661135-423995f22d0b?w=600&h=360&fit=crop&q=85",
    fallbackImage: "/styles/Map.png",
  },
];

const STATS = [
  {
    id: 1,
    value: "+۳۰",
    label: "شهر و استان",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7" aria-hidden="true">
        <path
          d="M12 21C15.5 17.4 19 14.1764 19 10.2C19 6.22355 15.866 3 12 3C8.13401 3 5 6.22355 5 10.2C5 14.1764 8.5 17.4 12 21Z"
          stroke="currentColor"
          strokeWidth="1.9"
        />
        <circle cx="12" cy="10" r="2.4" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: 2,
    value: "۴.۸",
    label: "رضایت کاربران",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-7 h-7" aria-hidden="true">
        <path d="M12 3.2L14.7 8.7L20.8 9.6L16.4 13.9L17.4 20L12 17.1L6.6 20L7.6 13.9L3.2 9.6L9.3 8.7L12 3.2Z" />
      </svg>
    ),
  },
  {
    id: 3,
    value: "+۱۰,۰۰۰",
    label: "غذای متنوع",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7" aria-hidden="true">
        <path
          d="M7 4V11M10 4V11M8.5 4V20M16.5 4C18.2 4 19.5 5.8 19.5 8.5C19.5 10.4 18.4 12 16.5 12V20"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: 4,
    value: "+۵۰۰",
    label: "رستوران همکار",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7" aria-hidden="true">
        <circle cx="9" cy="8.5" r="3" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="16.5" cy="9.5" r="2.3" stroke="currentColor" strokeWidth="1.7" />
        <path
          d="M3.8 19C4.4 15.8 6.6 14 9 14C11.4 14 13.6 15.8 14.2 19"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M14.5 14.5C16.8 14.5 19.3 15.9 20 18.8"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

function LeafAccentBadge() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-[#4E9362]" aria-hidden="true">
      <path
        d="M5 19C5 11.5 10.5 6 19 5C18 13.5 12.5 19 5 19Z"
        fill="currentColor"
        opacity="0.85"
      />
      <path
        d="M5 19L15 9"
        stroke="#162A1D"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function AboutLayout() {
  return (
    <main className="relative z-10 w-full max-w-[1320px] mx-auto px-4 sm:px-6 pt-4 sm:pt-5 flex flex-col gap-10 sm:gap-12">
      {/* ================= 1. HERO BANNER ================= */}
      <section className="w-full">
        <div className="relative w-full min-h-[275px] sm:min-h-[320px] lg:min-h-[345px] rounded-[24px] sm:rounded-[28px] overflow-hidden bg-[#141D17] shadow-[0_20px_48px_-18px_rgba(16,42,26,0.4)] flex items-center">
          {/* Left Gourmet Steak & Cherry Tomatoes Photo */}
          <img
            src="/styles/footer-steak.jpg"
            alt="درباره ایران خانه"
            onError={(e) => {
              e.currentTarget.src = "/styles/about-us-banner.jpg";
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

          {/* Subtle Right Botanical Silhouette */}
          <svg
            aria-hidden="true"
            viewBox="0 0 200 280"
            fill="none"
            className="pointer-events-none hidden sm:block absolute bottom-0 right-0 h-full w-48 opacity-20"
          >
            <path
              d="M195 275C142 230 120 170 132 105C175 135 202 195 195 275Z"
              stroke="#7EC38F"
              strokeWidth="1.4"
              fill="#2E6140"
              fillOpacity="0.35"
            />
          </svg>

          {/* Right-Aligned RTL Content */}
          <div className="relative z-10 w-full px-6 sm:px-10 lg:px-14 py-9 flex flex-col items-start text-right max-w-[650px]">
            <span className="inline-flex items-center rounded-full bg-white/[0.11] backdrop-blur-md border border-white/15 px-3.5 py-1 text-[11.5px] sm:text-xs font-medium text-[#DAE6DE]">
              درباره ایران خانه
            </span>

            <h1 className="mt-4 text-[24px] sm:text-[32px] lg:text-[38px] font-extrabold text-white leading-[1.4] tracking-tight">
              ما اینجا هستیم تا
              <br />
              تجربه‌ای{" "}
              <span className="text-[#5EA872]">متفاوت از غذا</span> برای شما
              بسازیم
            </h1>

            <p className="mt-3.5 text-[13.5px] sm:text-[14.5px] text-[#CFE0D5] leading-[1.9] max-w-[500px]">
              ایران خانه با هدف معرفی بهترین رستوران‌ها و ایجاد دسترسی آسان به
              تجربه‌های غذایی خاص، در کنار شماست.
            </p>
          </div>
        </div>
      </section>

      {/* ================= 2. FOUR CORE VALUE CARDS ================= */}
      <section className="relative w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {CORE_VALUES.map((item) => (
            <div
              key={item.id}
              className="group rounded-[20px] bg-[#EFEFE8] border border-[#E6E6DD] hover:bg-white hover:border-[#C5D6C9] hover:shadow-[0_14px_30px_-14px_rgba(22,42,29,0.16)] px-5 py-6 flex flex-col items-center text-center transition-all duration-200"
            >
              <div className="text-[#1F4A31] mb-3 transition-transform duration-200 group-hover:scale-110">
                {item.icon}
              </div>
              <h2 className="text-[15px] font-extrabold text-[#1E2520]">
                {item.title}
              </h2>
              <p className="mt-1.5 text-[12px] text-[#6A736E]">
                {item.subtitle}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= 3. OUR STORY SECTION (WITH PHOTO, NO VIDEO) ================= */}
      <section className="relative w-full py-2">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Right Column (in RTL): Story Copy & CTA */}
          <div className="lg:col-span-5 flex flex-col items-start text-right">
            <div className="inline-flex items-center gap-2 text-[#2E5D3F]">
              <LeafAccentBadge />
              <span className="text-[13.5px] font-bold">داستان ما</span>
              <span className="w-12 h-[1px] bg-[#C9D2C8]" />
            </div>

            <h2 className="mt-3 text-[23px] sm:text-[28px] font-extrabold text-[#1E2520] leading-[1.4]">
              از یک ایده ساده تا یک تجربه بزرگ
            </h2>

            <p className="mt-4 text-[13.5px] sm:text-[14px] leading-[2.05] text-[#4E5651] text-justify">
              ایران خانه با ایده‌ای ساده شروع شد: اینکه پیدا کردن یک رستوران خوب و
              لذت بردن از غذا، نباید سخت باشد؛ امروز، ما با همکاری صدها رستوران
              در سراسر کشور، این امکان را فراهم کرده‌ایم تا در هر زمان و مکان،
              بهترین انتخاب‌ها را در دسترس داشته باشید.
            </p>

            <Link
              href="/restaurants"
              className="mt-6 group inline-flex items-center gap-2.5 rounded-full bg-[#1F4A31] hover:bg-[#173A26] text-white px-6 py-2.5 text-[13.5px] font-semibold shadow-[0_10px_24px_-8px_rgba(31,74,49,0.5)] transition-all duration-200"
            >
              <span>بیشتر بدانید</span>
              <svg
                viewBox="0 0 20 20"
                fill="none"
                className="w-4 h-4 group-hover:-translate-x-1 transition-transform"
                aria-hidden="true"
              >
                <path
                  d="M15 10H5M5 10L9.2 5.8M5 10L9.2 14.2"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </div>

          {/* Left Column (in RTL): Cozy Restaurant Interior Photo (No Video) */}
          <div className="lg:col-span-7 relative">
            {/* Soft Organic Sage Backing Frame */}
            <div
              aria-hidden="true"
              className="hidden sm:block absolute -inset-3 rounded-[30px] bg-[#E3EBE3]/85 -rotate-1 pointer-events-none"
            />

            <div className="relative rounded-[24px] overflow-hidden shadow-[0_20px_50px_-16px_rgba(20,38,26,0.28)] border border-[#E5E7DF] aspect-[16/10] bg-[#1D2D22]">
              <img
                src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1100&h=690&fit=crop&q=85"
                alt="فضای گرم و دلنشین رستوران‌های همکار ایران خانه"
                onError={(e) => {
                  e.currentTarget.src = "/styles/about-content.png";
                }}
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
              {/* Subtle warm vignette for depth & caption legibility */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101C14]/65 via-transparent to-transparent"
              />

              {/* Subtle Editorial Caption Annotation on Bottom-Left */}
              <div className="absolute bottom-4 left-4 sm:bottom-5 sm:left-5 inline-flex items-center gap-2 rounded-full bg-[#142419]/75 backdrop-blur-md border border-white/15 px-3.5 py-1.5 text-xs font-medium text-[#EEF4EF]">
                <span className="w-2 h-2 rounded-full bg-[#69B578]" />
                <span>ما که هستیم؟</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 4. WHY RESTAURANT SECTION ================= */}
      <section className="w-full pt-2">
        {/* Centered Header with Rules */}
        <div className="flex flex-col items-center text-center mb-7">
          <div className="flex items-center justify-center gap-4 w-full max-w-[760px]">
            <div className="h-[1px] flex-1 bg-gradient-to-l from-[#CFD2C7] to-transparent" />
            <div className="inline-flex items-center gap-2 shrink-0">
              <LeafAccentBadge />
              <h2 className="text-[22px] sm:text-[26px] font-extrabold text-[#1E2520]">
                چرا ایران خانه؟
              </h2>
            </div>
            <div className="h-[1px] flex-1 bg-gradient-to-r from-[#CFD2C7] to-transparent" />
          </div>
          <p className="mt-2 text-[13px] sm:text-[13.5px] text-[#666F6A]">
            چون ما به کیفیت، سهولت و رضایت شما اهمیت می‌دهیم
          </p>
        </div>

        {/* 4 Image-Top Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {WHY_CARDS.map((card) => (
            <article
              key={card.id}
              className="group rounded-[20px] bg-white border border-[#ECECE4] shadow-[0_8px_24px_-12px_rgba(24,38,28,0.12)] hover:shadow-[0_18px_36px_-14px_rgba(24,38,28,0.2)] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col text-center"
            >
              <div className="relative h-36 sm:h-40 w-full overflow-hidden bg-[#EAEAE2]">
                <img
                  src={card.image}
                  alt={card.title}
                  onError={(e) => {
                    e.currentTarget.src = card.fallbackImage;
                  }}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-4 flex flex-col items-center">
                <h3 className="text-[15px] font-extrabold text-[#1E2520]">
                  {card.title}
                </h3>
                <p className="mt-1 text-[12px] text-[#737B76]">
                  {card.subtitle}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ================= 5. STATS DARK FOREST BANNER ================= */}
      <section className="relative w-full pt-2 pb-4">
        {/* Protruding Basil Cluster on Bottom-Right Corner */}
        <img
          src="/styles/basil-cluster.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute -bottom-7 -right-3 lg:-bottom-9 lg:-right-5 w-24 sm:w-32 rotate-[-10deg] z-20 drop-shadow-[0_12px_18px_rgba(12,26,18,0.3)] select-none"
        />

        <div className="relative rounded-[24px] sm:rounded-[26px] bg-[#162C1E] overflow-hidden shadow-[0_20px_46px_-18px_rgba(16,38,24,0.38)] px-6 sm:px-10 py-9 sm:py-11">
          {/* Subtle Ambient Radial Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_50%,rgba(78,141,97,0.2),transparent_55%),radial-gradient(ellipse_at_85%_40%,rgba(78,141,97,0.16),transparent_55%)]"
          />

          {/* Subtle Left Botanical Leaf Accent */}
          <svg
            aria-hidden="true"
            viewBox="0 0 150 180"
            fill="none"
            className="pointer-events-none hidden sm:block absolute bottom-0 left-0 h-full w-32 opacity-35"
          >
            <path
              d="M6 180C16 124 44 82 92 60C84 112 56 158 6 180Z"
              fill="#5EA872"
            />
            <path
              d="M0 122C20 92 48 72 80 64C64 96 36 118 0 122Z"
              fill="#3A724B"
            />
          </svg>

          {/* 4 Stats Grid with Vertical Dividers */}
          <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-y-8 lg:divide-x lg:divide-x-reverse lg:divide-white/15">
            {STATS.map((stat) => (
              <div
                key={stat.id}
                className="flex flex-col items-center justify-center text-center px-4"
              >
                <div className="text-[#DDEAE1] mb-2.5">{stat.icon}</div>
                <span
                  dir="ltr"
                  className="text-[26px] sm:text-[32px] font-extrabold text-white tracking-tight leading-none"
                >
                  {stat.value}
                </span>
                <span className="mt-2 text-[12.5px] sm:text-[13px] text-[#C2D3C7]">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export default AboutLayout;
