import type { Metadata } from "next";
import Payment from "../../views/Payment";
import { NO_INDEX_ROBOTS } from "../../lib/seo";

export const metadata: Metadata = {
  title: "پرداخت",
  robots: NO_INDEX_ROBOTS,
};

export default function PaymentPage() {
  return <Payment />;
}
