import React from "react";
import Link from "next/link";

function Logo() {
  return (
    <Link href="/" className="flex items-center group select-none">
      <img
        src="/iran-khaneh.png"
        alt="ایران خانه"
        className="h-11 sm:h-[54px] w-auto object-contain -my-1.5 transition-transform duration-300 group-hover:scale-105"
      />
    </Link>
  );
}

export default Logo;
