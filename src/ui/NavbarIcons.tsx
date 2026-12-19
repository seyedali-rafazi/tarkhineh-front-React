"use client";

import React from "react";
import { usePathname, useRouter } from "next/navigation";
import { userPnaelUrl } from "../utils/UrlAddress";
import { User } from "../types";
import { MinimalUserIcon } from "../icons/HomeIcons";

interface NavbarIconsProps {
  user: User | null | undefined;
}

export default function NavbarIcons({ user }: NavbarIconsProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handelUser = () => {
    if (!user) {
      router.push("/login");
    } else {
      router.push("/dashboard");
    }
  };

  const circleBase =
    "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200";
  const circleInactive = `${circleBase} bg-[#EFEFE9] text-[#282E2A] hover:bg-[#E4E5DD]`;
  const circleActive = `${circleBase} bg-[#1E4F34] text-white shadow-sm`;

  return (
    <div className="flex items-center gap-2.5">
      <button
        type="button"
        aria-label="حساب کاربری"
        onClick={handelUser}
        className={
          userPnaelUrl.includes(pathname) ? circleActive : circleInactive
        }
      >
        <MinimalUserIcon className="w-[20px] h-[20px]" />
      </button>
    </div>
  );
}
