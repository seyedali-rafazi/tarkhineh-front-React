import type { Metadata } from "next";
import About from "../../views/About";

export const metadata: Metadata = {
  title: "درباره ما | ایران خانه",
  description:
    "ما اینجا هستیم تا تجربه‌ای متفاوت از غذا برای شما بسازیم — داستان ایران خانه و ارزش‌های ما",
};

export default function AboutPage() {
  return <About />;
}
