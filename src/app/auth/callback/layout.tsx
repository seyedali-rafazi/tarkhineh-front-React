import type { Metadata } from "next";
import React, { ReactNode } from "react";
import { NO_INDEX_ROBOTS } from "../../../lib/seo";

export const metadata: Metadata = {
  title: "احراز هویت",
  robots: NO_INDEX_ROBOTS,
};

export default function AuthCallbackLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <>{children}</>;
}
