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
    path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(`${path}/`);

  return (
    <Link
      onClick={onClose}
      href={path}
      className={`${
        isActive ? "text-tint-700" : ""
      } py-2 text-sm text-secondery-700 font-semibold md:text-lg `}
    >
      {children}
    </Link>
  );
}

export default NavbarOption;
