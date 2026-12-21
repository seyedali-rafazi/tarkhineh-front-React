import type { Metadata } from "next";
import SuccessPayment from "../../views/SuccessPayment";
import { NO_INDEX_ROBOTS } from "../../lib/seo";

export const metadata: Metadata = {
  title: "پرداخت موفق",
  robots: NO_INDEX_ROBOTS,
};

export default function SuccessfulPaymentPage() {
  return <SuccessPayment />;
}
