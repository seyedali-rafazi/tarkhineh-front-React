import React, { ReactNode } from "react";
import MenuLayout from "../../components/menu/MenuLayout";
import BranchBar from "../../ui/BranchBar";
import NavbarOption from "../../ui/NavbarOption";

export default function BranchMenuLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <MenuLayout>
      <BranchBar>
        <div className="container xl:max-w-[1640px] flex gap-4 justify-center items-center lg:justify-start">
          <NavbarOption path="/branch-menu/mainfood">غذای اصلی</NavbarOption>
          <NavbarOption path="/branch-menu/appetizer">پیش غذا</NavbarOption>
          <NavbarOption path="/branch-menu/dessert">دسر</NavbarOption>
          <NavbarOption path="/branch-menu/drink">نوشیدنی</NavbarOption>
        </div>
      </BranchBar>
      {children}
    </MenuLayout>
  );
}
