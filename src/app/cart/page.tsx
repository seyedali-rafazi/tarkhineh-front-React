import type { Metadata } from "next";
import Cart from "../../views/Cart";
import { NO_INDEX_ROBOTS } from "../../lib/seo";

export const metadata: Metadata = {
  title: "سبد خرید",
  robots: NO_INDEX_ROBOTS,
};

export default function CartPage() {
  return <Cart />;
}
