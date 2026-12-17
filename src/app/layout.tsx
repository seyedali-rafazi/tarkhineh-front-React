import type { Metadata } from "next";
import React, { ReactNode } from "react";
import "./globals.css";
import Providers from "./providers";

export const metadata: Metadata = {
  title: "ترخینه | Tarkhineh",
  description: "رستوران‌های زنجیره‌ای ترخینه - سفارش آنلاین غذای سالم و گیاهی",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
