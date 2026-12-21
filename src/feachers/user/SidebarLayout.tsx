"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HiUser,
  HiHeart,
  HiLocationMarker,
  HiShieldCheck,
  HiChatAlt2,
} from "react-icons/hi";
import { TbLogout } from "react-icons/tb";
import Exist from "../../ui/Exist";
import useUser from "../authentication/useUser";

const NAV_ITEMS = [
  {
    label: "پروفایل من",
    href: "/dashboard",
    matchPaths: ["/dashboard", "/dashboard/profile"],
    icon: HiUser,
  },
  {
    label: "علاقه‌مندی‌ها",
    href: "/dashboard/user-favourits",
    matchPaths: ["/dashboard/user-favourits"],
    icon: HiHeart,
  },
  {
    label: "آدرس‌های من",
    href: "/dashboard/user-address",
    matchPaths: ["/dashboard/user-address"],
    icon: HiLocationMarker,
  },
  {
    label: "تیکت",
    href: "/dashboard/tickets",
    matchPaths: ["/dashboard/tickets"],
    icon: HiChatAlt2,
  },
];

function SidebarLayout() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { user } = useUser();
  const isAdmin = (user?.role ?? 0) >= 1;

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-white/80 bg-[#FCFCF9]/95 shadow-[0_12px_40px_-16px_rgba(24,52,35,0.12)] backdrop-blur-sm">
      <div className="flex flex-col gap-1.5 p-4 sm:p-5">
        {isAdmin && (
          <Link
            href="/admin"
            className="group mb-1 flex items-center gap-3 rounded-2xl bg-[#16381C] px-4 py-3 text-[14px] font-bold text-white transition-all duration-200 hover:bg-[#102B15] shadow-[0_8px_18px_-8px_rgba(22,56,28,0.55)]"
          >
            <HiShieldCheck className="h-[19px] w-[19px] shrink-0 text-[#E5C97B]" />
            <span>
              {user?.role === 2 ? "پنل سوپر ادمین" : "پنل مدیریت"}
            </span>
          </Link>
        )}
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.matchPaths.includes(pathname);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group flex items-center gap-3 rounded-2xl px-4 py-3.5 text-[14px] transition-all duration-200 ${
                isActive
                  ? "bg-[#E2ECE2] font-bold text-[#1B432C] shadow-[inset_0_0_0_1px_rgba(27,67,44,0.06)]"
                  : "font-medium text-[#353D37] hover:bg-[#F1F4EE] hover:text-[#1B432C]"
              }`}
            >
              <Icon
                className={`h-[19px] w-[19px] shrink-0 transition-colors ${
                  isActive
                    ? "text-[#1B432C]"
                    : "text-[#3F4842] group-hover:text-[#1B432C]"
                }`}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <div className="my-2 h-px w-full bg-[#ECECE4]" />

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-[14px] font-semibold text-[#C8433B] transition-colors hover:bg-[#FDF1F0]"
        >
          <TbLogout className="h-[19px] w-[19px] shrink-0" />
          <span>خروج از حساب</span>
        </button>
      </div>

      {/* Decorative cozy house watercolor at bottom of sidebar */}
      <div className="pointer-events-none relative mt-2 select-none overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-14 bg-gradient-to-b from-[#FCFCF9] to-transparent" />
        <img
          src="/styles/dashboard-sidebar-house.jpg"
          alt=""
          aria-hidden="true"
          className="h-44 w-full object-cover object-bottom mix-blend-multiply opacity-95"
        />
      </div>

      <Exist open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

export default SidebarLayout;
