import type { Metadata } from "next";
import Call from "../../views/Call";

export const metadata: Metadata = {
  title: "تماس با ما",
  description:
    "با ما در ارتباط باشید — هر سوال، پیشنهاد یا انتقادی دارید، تیم پشتیبانی ایران خانه در کنار شماست",
  alternates: {
    canonical: "/call-us",
  },
  openGraph: {
    title: "تماس با ما | ایران خانه",
    description:
      "با ما در ارتباط باشید — هر سوال، پیشنهاد یا انتقادی دارید، تیم پشتیبانی ایران خانه در کنار شماست",
    url: "/call-us",
  },
};

export default function CallUsPage() {
  return <Call />;
}
