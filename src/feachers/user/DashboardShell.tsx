"use client";

import React, { ReactNode } from "react";
import SidebarLayout from "./SidebarLayout";

interface DashboardShellProps {
  children: ReactNode;
  showSidebarOnMobile?: boolean;
}

export default function DashboardShell({
  children,
  showSidebarOnMobile = false,
}: DashboardShellProps) {
  return (
    <div className="relative min-h-[calc(100vh-76px)] w-full overflow-x-clip bg-[#F7F6F1]">
      {/* Subtle botanical curved lines */}
      <svg
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 h-full w-full opacity-[0.35]"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M-60 210C120 120 260 320 420 250C580 180 680 60 880 120"
          stroke="#E4E0D4"
          strokeWidth="1.5"
        />
        <path
          d="M1500 650C1320 740 1180 560 1010 640C840 720 720 860 540 820"
          stroke="#E4E0D4"
          strokeWidth="1.5"
        />
        <path
          d="M-80 760C90 680 220 840 420 790"
          stroke="#E6E2D6"
          strokeWidth="1.2"
        />
      </svg>

      {/* Subtle corner basil leaves */}
      <img
        src="/styles/basil-leaf.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed left-[-24px] top-[76px] z-0 hidden w-24 -rotate-45 opacity-85 select-none lg:block"
      />
      <img
        src="/styles/basil-cluster.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed bottom-[-18px] right-[-18px] z-0 hidden w-36 rotate-12 opacity-90 select-none lg:block"
      />

      <div className="relative z-10 mx-auto max-w-[1320px] px-4 py-7 sm:px-6 lg:py-9">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <aside
            className={`${
              showSidebarOnMobile ? "block" : "hidden lg:block"
            } w-full shrink-0 lg:w-[250px] xl:w-[268px]`}
          >
            <SidebarLayout />
          </aside>

          <main className="min-w-0 flex-1">{children}</main>
        </div>
      </div>
    </div>
  );
}
