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

  if (
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname?.startsWith("/admin")
  ) {
    return null;
  }

  return (
    <>
      <header className="w-full bg-[#F7F7F2]/95 backdrop-blur-md sticky top-0 z-[100] border-b border-[#EAEAE2]/80">
        <div className="container mx-auto relative flex justify-between py-3.5 px-4 sm:px-6 items-center max-w-[1320px]">
          <div className="flex items-center lg:hidden">
            <button
              type="button"
              aria-label="منو"
              onClick={() => setOpen(true)}
              className="w-10 h-10 rounded-full bg-[#EFEFE9] hover:bg-[#E4E5DD] text-[#282E2A] flex items-center justify-center transition-colors"
            >
              <RxHamburgerMenu className="w-5 h-5" />
            </button>
          </div>

          <div className="absolute left-1/2 -translate-x-1/2 lg:static lg:translate-x-0">
            <Logo />
          </div>

          <nav className="hidden lg:flex items-center gap-7">
            <NavbarOptions />
          </nav>

          <NavbarIcons user={user} />
        </div>
      </header>

      <Sidebar open={open} onClose={() => setOpen(false)} user={user} />
    </>
  );
}

export default Navbar;
