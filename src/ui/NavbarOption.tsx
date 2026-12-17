"use client";

import React, { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavbarOptionProps {
  path: string;
  children: ReactNode;
  onClose?: () => void;
}

function NavbarOption({ path, children, onClose }: NavbarOptionProps) {
  const pathname = usePathname();
  const isActive =
    path === "/"
      ? pathname === "/"
      : !path.startsWith("/#") &&
        (pathname === path || pathname.startsWith(`${path}/`));

  return (
    <Link
      onClick={onClose}
      href={path}
      className={`relative py-2 px-1 text-sm md:text-[15px] font-medium transition-colors duration-200 ${
        isActive
          ? "text-[#1E5035] font-bold after:content-[''] after:absolute after:bottom-0 after:right-0 after:left-0 after:h-[2.5px] after:rounded-full after:bg-[#3A8455]"
          : "text-[#3B413D] hover:text-[#1E5035]"
      }`}
    >
      {children}
    </Link>
  );
}

export default NavbarOption;
