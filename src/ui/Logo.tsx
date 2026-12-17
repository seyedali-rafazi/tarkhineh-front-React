import React from "react";
import Link from "next/link";
import { RestaurantBrandIcon } from "../icons/HomeIcons";

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 group select-none">
      <RestaurantBrandIcon className="w-9 h-9 transition-transform duration-300 group-hover:scale-105" />
      <span className="font-extrabold text-xl tracking-tight text-[#1E2520]">
        رستورانت
      </span>
    </Link>
  );
}

export default Logo;
