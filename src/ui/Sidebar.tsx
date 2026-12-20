"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TbX, TbChevronLeft, TbUser, TbLogin } from "react-icons/tb";
import { pageLinks } from "./NavbarOptions";
import { User } from "../types";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  user?: User | null;
}

function Sidebar({ open, onClose, user }: SidebarProps) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!mounted) return null;

  return createPortal(
    <div
      className={`fixed inset-0 z-[9999] lg:hidden transition-opacity duration-300 ${
        open ? "visible opacity-100 pointer-events-auto" : "invisible opacity-0 pointer-events-none"
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="منوی اصلی"
    >
      {/* Full-screen dark backdrop */}
      <div
        className={`fixed inset-0 bg-[#0F1F15]/60 backdrop-blur-[3px] transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <aside
        className={`fixed top-0 right-0 h-[100dvh] w-[82vw] max-w-[310px] bg-[#F7F7F2] shadow-2xl flex flex-col overflow-hidden rounded-l-3xl transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header with Iran Khaneh light logo */}
        <div className="relative bg-gradient-to-br from-[#163423] via-[#1E4F34] to-[#276342] px-5 pt-5 pb-6 text-white overflow-hidden shrink-0">
          {/* Subtle decorative glows */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -left-10 w-36 h-36 rounded-full bg-[#6FB581]/20 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 right-0 w-40 h-40 rounded-full bg-[#D1A046]/15 blur-2xl"
          />

          <div className="relative flex items-start justify-between gap-3">
            <Link
              href="/"
              onClick={onClose}
              className="flex flex-col items-start gap-2 select-none"
            >
              <img
                src="/iran-khaneh-light.png"
                alt="ایران خانه"
                className="h-14 w-auto object-contain"
              />
            </Link>

            <button
              type="button"
              onClick={onClose}
              aria-label="بستن منو"
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors shrink-0 backdrop-blur-sm border border-white/10"
            >
              <TbX className="w-5 h-5" />
            </button>
          </div>

          <p className="relative mt-3 text-xs text-white/80 leading-relaxed">
            سفارش آنلاین غذا از بهترین رستوران‌های ایران
          </p>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 overflow-y-auto px-3.5 py-5 flex flex-col gap-1.5">
          {pageLinks.map((pageLink) => {
            const isActive =
              pageLink.path === "/"
                ? pathname === "/"
                : !pageLink.path.startsWith("/#") &&
                  (pathname === pageLink.path ||
                    pathname.startsWith(`${pageLink.path}/`));

            return (
              <Link
                key={pageLink.id}
                href={pageLink.path}
                onClick={onClose}
                className={`group relative flex items-center justify-between gap-3 px-3.5 py-3 rounded-2xl transition-all duration-200 ${
                  isActive
                    ? "bg-[#E7F0EA] text-[#1E4F34] font-bold shadow-[inset_0_0_0_1px_rgba(30,79,52,0.12)]"
                    : "text-[#353C37] hover:bg-[#EFEFE9] hover:text-[#1E4F34] font-medium"
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-l-full bg-[#3A8455]"
                  />
                )}
                <div className="flex items-center gap-3">
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                      isActive
                        ? "bg-[#1E4F34] text-white shadow-sm"
                        : "bg-[#EFEFE9] text-[#4C554F] group-hover:bg-[#E1E9E3] group-hover:text-[#1E4F34]"
                    }`}
                  >
                    {pageLink.icon}
                  </span>
                  <span className="text-[14.5px]">{pageLink.text}</span>
                </div>
                <TbChevronLeft
                  className={`w-4 h-4 transition-transform duration-200 ${
                    isActive
                      ? "text-[#1E4F34]"
                      : "text-[#9AA39C] group-hover:-translate-x-0.5 group-hover:text-[#1E4F34]"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Bottom action area */}
        <div className="shrink-0 p-4 border-t border-[#E6E6DC] bg-[#F2F2EC]">
          <Link
            href={user ? "/dashboard" : "/login"}
            onClick={onClose}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[#1E4F34] hover:bg-[#173E29] text-white text-sm font-semibold shadow-sm transition-colors"
          >
            {user ? (
              <>
                <TbUser className="w-4 h-4" />
                <span>حساب کاربری</span>
              </>
            ) : (
              <>
                <TbLogin className="w-4 h-4" />
                <span>ورود / ثبت‌نام</span>
              </>
            )}
          </Link>
          <p className="mt-3 text-center text-[11px] text-[#7A837C]">
            ایران خانه — طعم اصیل، تجربه‌ای نو
          </p>
        </div>
      </aside>
    </div>,
    document.body
  );
}

export default Sidebar;
