"use client";

import { ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { TbX } from "react-icons/tb";
import useOutsideClick from "../hooks/useOutsideClick";

interface ModalProps {
  open: boolean;
  children: ReactNode;
  onClose: () => void;
  logo: ReactNode;
}

function Modal({ open, children, onClose, logo }: ModalProps) {
  const modalref = useOutsideClick<HTMLDivElement>(onClose);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) {
      document.body.classList.remove("overflow-hidden");
      return;
    }

    document.body.classList.add("overflow-hidden");

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.classList.remove("overflow-hidden");
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open || !mounted) return null;

  return createPortal(
    <div
      dir="rtl"
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-[#102615]/40 p-4 backdrop-blur-sm modal"
    >
      <div
        ref={modalref}
        className="relative w-full max-w-md rounded-3xl border border-[#E6E4DC] bg-[#FCFCF9] p-6 shadow-[0_24px_64px_-20px_rgba(16,38,21,0.38)] max-h-[calc(100vh-2rem)] overflow-y-auto"
      >
        <div className="relative flex flex-col items-center">
          <div className="mb-4 flex w-full items-center justify-center">
            <div className="text-[17px] font-extrabold text-[#181C17]">
              {logo}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="بستن"
              className="absolute left-0 top-0 rounded-xl p-1.5 text-[#60665B] transition-colors hover:bg-[#EAE8DF] hover:text-[#181C17]"
            >
              <TbX className="h-5 w-5" />
            </button>
          </div>
          <div className="w-full">{children}</div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default Modal;
