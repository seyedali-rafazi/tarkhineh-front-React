import type { Metadata } from "next";
import About from "../../views/About";

export const metadata: Metadata = {
  title: "درباره ما",
  description:
    "ما اینجا هستیم تا تجربه‌ای متفاوت از غذا برای شما بسازیم — داستان ایران خانه، ماموریت و ارزش‌های ما",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "درباره ما | ایران خانه",
    description:
      "ما اینجا هستیم تا تجربه‌ای متفاوت از غذا برای شما بسازیم — داستان ایران خانه، ماموریت و ارزش‌های ما",
    url: "/about",
  },
};

export default function AboutPage() {
  return <About />;
}
