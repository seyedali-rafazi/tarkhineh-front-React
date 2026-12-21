import type { Metadata } from "next";
import Shipping from "../../views/Shipping";
import { NO_INDEX_ROBOTS } from "../../lib/seo";

export const metadata: Metadata = {
  title: "تکمیل اطلاعات ارسال",
  robots: NO_INDEX_ROBOTS,
};

export default function ShippingPage() {
  return <Shipping />;
}
