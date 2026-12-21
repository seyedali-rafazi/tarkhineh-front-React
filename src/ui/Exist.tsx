import React from "react";
import Modal from "./Modal";
import { userLogout } from "../services/userAuthService";

interface ExistProps {
  open: boolean;
  onClose: () => void;
}

function Exist({ open, onClose }: ExistProps) {
  const handleLogout = async () => {
    await userLogout();
    document.location.href = "/";
  };

  return (
    <Modal logo="خروج از حساب" open={open} onClose={onClose}>
      <div className="flex w-full flex-col items-center justify-center gap-6 pt-1">
        <p className="text-center text-[14px] text-[#4C5248]">
          آیا مطمئن هستید که می‌خواهید از حساب کاربری خود خارج شوید؟
        </p>
        <div className="grid w-full grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-2xl border border-[#DFDDD4] bg-[#F5F4EF] text-[13.5px] font-bold text-[#353D37] transition-colors hover:bg-[#EAE8DF]"
          >
            لغو
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="h-11 rounded-2xl bg-[#C8433B] text-[13.5px] font-bold text-white transition-colors hover:bg-[#A8332C]"
          >
            خروج
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default Exist;
