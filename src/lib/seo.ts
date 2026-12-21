import type { Metadata } from "next";

const rawSiteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://iran-khanee.ir"
).trim();

/**
 * Canonical site origin without trailing slash.
 * Matches the primary non-www domain configured in Vercel Domains.
 */
export const SITE_URL = rawSiteUrl.replace(/\/+$/, "");

export const SITE_NAME = "ایران خانه";
export const SITE_NAME_EN = "Iran Khanee";
export const SITE_ALTERNATE_NAMES = [
  "ایران‌خانه",
  "Iran Khanee",
  "Iran Khaneh",
  "iran-khanee.ir",
];

export const SITE_DEFAULT_TITLE =
  "ایران خانه | جستجو و مقایسه رستوران و قیمت غذا";
export const SITE_DESCRIPTION =
  "ایران خانه (Iran Khanee) سامانه هوشمند جستجو، مقایسه قیمت و مشاهده منوی بهترین رستوران‌ها. قبل از سفارش غذا، امتیاز و قیمت منوها را یکجا مقایسه کنید.";

export const SITE_OG_IMAGE = "/iran-khaneh.png";

export const SITE_KEYWORDS = [
  "ایران خانه",
  "ایران‌خانه",
  "iran-khanee",
  "Iran Khanee",
  "Iran Khaneh",
  "رستوران",
  "مقایسه قیمت غذا",
  "جستجوی رستوران",
  "منوی رستوران",
  "سفارش آنلاین غذا",
  "بهترین رستوران‌های تهران",
  "مقایسه اسنپ فود و تپسی فود",
  "غذای ایرانی",
  "فست فود",
];

export const NO_INDEX_ROBOTS: NonNullable<Metadata["robots"]> = {
  index: false,
  follow: false,
  nocache: true,
  googleBot: {
    index: false,
    follow: false,
    noimageindex: true,
  },
};

export function absoluteUrl(path = "/"): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? SITE_URL : `${SITE_URL}${normalized}`;
}
