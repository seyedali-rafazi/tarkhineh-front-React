import type { Metadata } from "next";
import Franchise from "../../views/Franchise";

export const metadata: Metadata = {
  title: "اعطای نمایندگی",
  description:
    "درخواست همکاری و اعطای نمایندگی در ایران خانه — شرایط، مزایا و فرم ثبت درخواست",
  alternates: {
    canonical: "/franchise",
  },
  openGraph: {
    title: "اعطای نمایندگی | ایران خانه",
    description:
      "درخواست همکاری و اعطای نمایندگی در ایران خانه — شرایط، مزایا و فرم ثبت درخواست",
    url: "/franchise",
  },
};

export default function FranchisePage() {
  return <Franchise />;
}
