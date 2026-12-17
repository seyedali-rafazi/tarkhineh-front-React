"use client";

import React, { useState } from "react";
import Modal from "./Modal";
import { useForm } from "react-hook-form";
import TextField from "./TextField";
import useAuth from "../feachers/authentication/useAuth";
import useUser from "../feachers/authentication/useUser";
import { getCartItemCount } from "../utils/cartCount";
import { usePathname, useRouter } from "next/navigation";
import { userPnaelUrl, cartUrl } from "../utils/UrlAddress";
import { baseLogo } from "../icons/Base-icons";
import { LoginCredentials, User } from "../types";
import {
  MinimalCartIcon,
  MinimalUserIcon,
  MoonThemeIcon,
} from "../icons/HomeIcons";

interface NavbarIconsProps {
  user: User | null | undefined;
}

export default function NavbarIcons({ user }: NavbarIconsProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [darkAccent, setDarkAccent] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LoginCredentials>();
  const { createUser } = useAuth();
  const { cart } = useUser();
  const cartCount = getCartItemCount(cart);
  const router = useRouter();

  const handelUser = () => {
    if (!user) {
      setOpen(true);
    }
    if (user) {
      router.push("/dashboard");
    }
  };

  const handelOrderPanel = () => {
    if (!user) {
      setOpen(true);
    }
    if (user) {
      router.push("/cart");
    }
  };

  const onCkickSubmit = (data: LoginCredentials) => {
    createUser(data, {
      onSuccess: () => {
        setOpen(false);
        reset();
      },
    });
  };

  const circleBase =
    "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200";
  const circleInactive = `${circleBase} bg-[#EFEFE9] text-[#282E2A] hover:bg-[#E4E5DD]`;
  const circleActive = `${circleBase} bg-[#1E4F34] text-white shadow-sm`;

  return (
    <div className="flex items-center gap-2.5">
      {/* Moon / Theme Toggle */}
      <button
        type="button"
        aria-label="تغییر حالت نمایش"
        onClick={() => setDarkAccent((prev) => !prev)}
        className={darkAccent ? circleActive : circleInactive}
      >
        <MoonThemeIcon className="w-[19px] h-[19px]" />
      </button>

      {/* Shopping Cart with green counter badge */}
      <button
        type="button"
        aria-label="سبد خرید"
        className={`relative ${
          cartUrl.includes(pathname) ? circleActive : circleInactive
        }`}
        onClick={handelOrderPanel}
      >
        <MinimalCartIcon className="w-[20px] h-[20px]" />
        <span
          key={cartCount}
          className="absolute -top-0.5 -left-0.5 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-[#479158] text-white text-[10px] font-bold px-1 leading-none shadow-sm"
        >
          {cartCount > 99 ? "99+" : cartCount}
        </span>
      </button>

      {/* User Account */}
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

      <Modal open={open} onClose={() => setOpen(false)} logo={baseLogo}>
        <div className="flex flex-col justify-center items-center gap-2 ">
          <div>ورود / ثبت نام</div>
          <div className="text-secondery-500 text-xs">
            لطفا شماره تلفن معتبر و رمز عبور را وارد کنید
          </div>
          <form
            className="w-full space-y-4"
            onSubmit={handleSubmit(onCkickSubmit)}
          >
            <TextField
              className="textField"
              placeholder="شماره تلفن:"
              errors={errors}
              name="phoneNumber"
              type="number"
              register={register}
              validationSchema={{
                required: "تلفن همراه ضروری است",
              }}
            />
            <TextField
              className="textField"
              placeholder=" رمز عبور:"
              errors={errors}
              name="password"
              type="text"
              register={register}
              validationSchema={{
                required: "رمز عبور همراه ضروری است",
              }}
            />
            <button
              type="submit"
              className="w-full font-bold text-slate-50 bg-[#1E4F34] hover:bg-[#163B27] py-2.5 rounded-lg transition-colors"
            >
              ثبت نام / ورود
            </button>
          </form>
        </div>
      </Modal>
    </div>
  );
}
