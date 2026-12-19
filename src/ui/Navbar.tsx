"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import Logo from "../ui/Logo";
import { RxHamburgerMenu } from "react-icons/rx";
import Sidebar from "./Sidebar";
import NavbarIcons from "./NavbarIcons";
import NavbarOptions from "./NavbarOptions";
import useUser from "../feachers/authentication/useUser";

function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { user } = useUser();

  if (pathname === "/login" || pathname === "/signup") {
    return null;
  }

  return (
    <header className="w-full bg-[#F7F7F2]/95 backdrop-blur-md sticky top-0 z-[100] border-b border-[#EAEAE2]/80">
      <div className="container mx-auto flex justify-between py-3.5 px-4 sm:px-6 items-center max-w-[1320px]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="منو"
            onClick={() => setOpen(true)}
            className="lg:hidden p-2 rounded-full bg-[#EFEFE9] text-[#282E2A]"
          >
            <RxHamburgerMenu className="w-5 h-5" />
          </button>
          <Sidebar open={open} onClose={() => setOpen(false)} />
          <Logo />
        </div>

        <nav className="hidden lg:flex items-center gap-7">
          <NavbarOptions />
        </nav>

        <NavbarIcons user={user} />
      </div>
    </header>
  );
}

export default Navbar;
