"use client";

import React, { ReactNode } from "react";
import GeneralSwiper from "../../ui/GeneralSwiper";
import Footer from "../../ui/Footer";

interface MenuLayoutProps {
  children: ReactNode;
}

function MenuLayout({ children }: MenuLayoutProps) {
  return (
    <div className="container xl:max-w-[1640px] min-h-screen max-w-full">
      <GeneralSwiper />
      {children}
      <Footer />
    </div>
  );
}

export default MenuLayout;
