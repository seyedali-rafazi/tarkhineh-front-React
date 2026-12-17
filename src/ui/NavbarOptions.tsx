import React from "react";
import NavbarOption from "./NavbarOption";
import { TbHome, TbBuildingStore, TbAlbum, TbUsers, TbPhoneCall } from "react-icons/tb";

const pageLinks = [
  {
    icon: <TbHome className="w-5 h-5" />,
    text: "صفحه اصلی",
    path: "/",
    id: 1,
  },
  {
    icon: <TbBuildingStore className="w-5 h-5" />,
    text: "رستوران‌ها",
    path: "/#popular-restaurants",
    id: 2,
  },
  {
    icon: <TbAlbum className="w-5 h-5" />,
    text: "منو",
    path: "/branch-menu",
    id: 3,
  },
  {
    icon: <TbUsers className="w-5 h-5" />,
    text: "درباره ما",
    path: "/about",
    id: 4,
  },
  {
    icon: <TbPhoneCall className="w-5 h-5" />,
    text: "تماس با ما",
    path: "/call-us",
    id: 5,
  },
];

interface NavbarOptionsProps {
  onClose?: () => void;
}

export default function NavbarOptions({ onClose }: NavbarOptionsProps) {
  return (
    <>
      {pageLinks.map((pageLink) => (
        <NavbarOption key={pageLink.id} path={pageLink.path} onClose={onClose}>
          <div className="flex justify-start items-center gap-2">
            <span className="lg:hidden">{pageLink.icon}</span>
            <span>{pageLink.text}</span>
          </div>
        </NavbarOption>
      ))}
    </>
  );
}
