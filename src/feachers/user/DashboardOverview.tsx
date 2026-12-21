"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  HiHeart,
  HiHome,
  HiLocationMarker,
  HiOutlineCalendar,
  HiOutlineMail,
  HiOutlinePhone,
} from "react-icons/hi";
import { PiPencilSimpleLine } from "react-icons/pi";
import { FaChevronLeft } from "react-icons/fa6";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import useUser from "../authentication/useUser";
import useUpdateUser from "../authentication/useUpdateUser";
import Modal from "../../ui/Modal";
import { LoadingBars } from "../../ui/Loading";
import { UpdateUserPayload } from "../../types";

function formatMembershipDate(dateStr?: string): string | null {
  if (!dateStr) return null;
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return null;
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      month: "long",
      year: "numeric",
    }).format(date);
  } catch {
    return null;
  }
}

function DefaultAvatar() {
  return (
    <svg
      viewBox="0 0 120 120"
      className="h-full w-full"
      aria-label="آواتار کاربر"
    >
      <circle cx="60" cy="60" r="60" fill="#E4E9E1" />
      <circle cx="60" cy="46" r="19" fill="#5D7463" opacity="0.45" />
      <path
        d="M22 104c5-20 20-32 38-32s33 12 38 32c-10 10-23 16-38 16s-28-6-38-16z"
        fill="#2C523B"
      />
    </svg>
  );
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-5 animate-pulse">
      <div className="h-[196px] w-full rounded-[28px] bg-[#1F402C]/20" />
      <div className="h-[164px] w-full rounded-[26px] bg-white/80" />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="h-[188px] rounded-[26px] bg-white/80 xl:col-span-7" />
        <div className="h-[188px] rounded-[26px] bg-white/80 xl:col-span-5" />
      </div>
    </div>
  );
}

export default function DashboardOverview() {
  const { user, isLoading } = useUser();
  const { updateUser, isUpdating } = useUpdateUser();
  const [editOpen, setEditOpen] = useState(false);
  const [addressOpen, setAddressOpen] = useState(false);
  const favScrollRef = useRef<HTMLDivElement>(null);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    reset: resetProfile,
    formState: { errors: profileErrors },
  } = useForm<UpdateUserPayload>();

  const {
    register: registerAddress,
    handleSubmit: handleAddressSubmit,
    reset: resetAddress,
    formState: { errors: addressErrors },
  } = useForm<UpdateUserPayload>();

  useEffect(() => {
    if (user) {
      resetProfile({
        name: user.name ?? "",
        email: user.email ?? "",
        phoneNumber: user.phoneNumber ?? "",
      });
      resetAddress({
        address: user.address ?? "",
      });
    }
  }, [user, resetProfile, resetAddress]);

  const onSaveProfile = (data: UpdateUserPayload) => {
    updateUser(
      {
        name: data.name?.trim(),
        email: data.email?.trim(),
        phoneNumber: data.phoneNumber?.trim(),
      },
      {
        onSuccess: () => {
          setEditOpen(false);
        },
      }
    );
  };

  const onSaveAddress = (data: UpdateUserPayload) => {
    const trimmed = data.address?.trim();
    if (!trimmed) {
      toast.error("لطفاً آدرس را وارد کنید");
      return;
    }
    updateUser(
      { address: trimmed },
      {
        onSuccess: () => {
          setAddressOpen(false);
        },
      }
    );
  };

  const scrollFavoritesLeft = () => {
    favScrollRef.current?.scrollBy({ left: -220, behavior: "smooth" });
  };

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (!user) {
    return (
      <div className="flex min-h-[340px] flex-col items-center justify-center gap-4 rounded-[28px] border border-white/80 bg-[#FCFCF9]/95 p-8 text-center shadow-[0_12px_40px_-16px_rgba(24,52,35,0.1)]">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E3ECE3] text-[#1B432C]">
          <DefaultAvatar />
        </div>
        <h1 className="text-lg font-bold text-[#1B2B22]">
          برای مشاهده داشبورد وارد حساب کاربری شوید
        </h1>
        <p className="max-w-sm text-sm text-[#606B63]">
          با ورود به حساب خود می‌توانید اطلاعات پروفایل، آدرس‌ها، علاقه‌مندی‌ها و
          سفارش‌های خود را مدیریت کنید.
        </p>
        <Link
          href="/login"
          className="mt-1 rounded-full bg-[#1C452E] px-7 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#153523]"
        >
          ورود به حساب کاربری
        </Link>
      </div>
    );
  }

  const favorites = user.favoriteProduct ?? [];
  const membershipDate = formatMembershipDate(user.createdAt);

  return (
    <div className="flex flex-col gap-5">
      {/* Hero Banner Card */}
      <section className="relative overflow-hidden rounded-[28px] bg-[#163825] shadow-[0_16px_42px_-18px_rgba(17,45,29,0.45)]">
        {/* Background food banner image blending smoothly from left */}
        <img
          src="/styles/dashboard-hero-banner.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[left_center] select-none"
        />
        {/* Subtle forest green readability gradient for right side (RTL) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[#143422]/90 via-[#173B27]/55 to-transparent"
        />

        <div className="relative z-10 flex min-h-[180px] flex-col items-center justify-center gap-4 px-6 py-7 sm:min-h-[202px] sm:flex-row sm:items-center sm:justify-start sm:gap-6 sm:px-9">
          {/* Avatar */}
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border-[3.5px] border-white/95 bg-[#E4E9E1] shadow-lg sm:h-[112px] sm:w-[112px]">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name || "عکس کاربر"}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
                className="h-full w-full object-cover"
              />
            ) : (
              <DefaultAvatar />
            )}
          </div>

          {/* Name & Email */}
          <div className="flex flex-col items-center gap-2 text-center sm:items-start sm:text-right">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-white sm:text-[26px]">
                {user.name || "کاربر ایران خانه"}
              </h1>
              <button
                type="button"
                aria-label="ویرایش نام و اطلاعات"
                onClick={() => setEditOpen(true)}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white/90 transition-colors hover:bg-white/25"
              >
                <PiPencilSimpleLine className="h-4 w-4" />
              </button>
            </div>

            {user.email ? (
              <div
                dir="ltr"
                className="flex items-center gap-2 text-xs text-white/85 sm:text-sm"
              >
                <span>{user.email}</span>
                <HiOutlineMail className="h-4 w-4 shrink-0 text-white/80" />
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Account Info Card */}
      <section className="relative overflow-hidden rounded-[26px] border border-white/80 bg-[#FCFCF9]/95 px-6 py-6 shadow-[0_12px_36px_-18px_rgba(24,52,35,0.12)] sm:px-7">
        {/* Subtle decorative basil leaf watermark */}
        <img
          src="/styles/basil-cluster.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-6 -right-4 w-28 rotate-12 opacity-[0.14] select-none"
        />

        <div className="relative z-10">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-[#1D2B23] sm:text-lg">
              اطلاعات حساب
            </h2>
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-[#E2E4DC] bg-[#F4F4EE] px-4 py-2 text-xs font-semibold text-[#2A372F] transition-colors hover:border-[#C8D6C9] hover:bg-[#E8EFE7] sm:text-[13px]"
            >
              <PiPencilSimpleLine className="h-4 w-4" />
              <span>ویرایش پروفایل</span>
            </button>
          </div>

          <div className="grid grid-cols-1 divide-y divide-[#ECECE4] sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:divide-x-reverse">
            {/* Phone Number */}
            <div className="flex flex-col items-start gap-2 pb-4 sm:pb-1 sm:pl-6">
              <div className="flex items-center gap-2 text-xs font-medium text-[#6B766E] sm:text-[13px]">
                <HiOutlinePhone className="h-4 w-4 text-[#344A3D]" />
                <span>شماره موبایل</span>
              </div>
              <p
                dir="ltr"
                className="text-sm font-semibold text-[#232F28] sm:text-[15px]"
              >
                {user.phoneNumber || "ثبت نشده"}
              </p>
            </div>

            {/* Email */}
            <div className="flex flex-col items-start gap-2 py-4 sm:px-6 sm:py-1">
              <div className="flex items-center gap-2 text-xs font-medium text-[#6B766E] sm:text-[13px]">
                <HiOutlineMail className="h-4 w-4 text-[#344A3D]" />
                <span>ایمیل</span>
              </div>
              <p
                dir="ltr"
                className="break-all text-sm font-semibold text-[#232F28] sm:text-[15px]"
              >
                {user.email || "ثبت نشده"}
              </p>
            </div>

            {/* Membership Date */}
            <div className="flex flex-col items-start gap-2 pt-4 sm:pr-6 sm:pt-1">
              <div className="flex items-center gap-2 text-xs font-medium text-[#6B766E] sm:text-[13px]">
                <HiOutlineCalendar className="h-4 w-4 text-[#344A3D]" />
                <span>عضویت از</span>
              </div>
              <p className="text-sm font-semibold text-[#232F28] sm:text-[15px]">
                {membershipDate || "ثبت نشده"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom 2-Column Row: Favorites + Saved Address */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Favorites Card */}
        <section className="flex flex-col rounded-[26px] border border-white/80 bg-[#FCFCF9]/95 p-5 shadow-[0_12px_36px_-18px_rgba(24,52,35,0.12)] sm:p-6 xl:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <HiHeart className="h-5 w-5 text-[#1B432C]" />
              <h2 className="text-[15px] font-bold text-[#1D2B23] sm:text-base">
                علاقه‌مندی‌های من
              </h2>
            </div>

            <Link
              href="/dashboard/user-favourits"
              className="rounded-full border border-[#E4E6DE] bg-[#F4F4EE] px-3.5 py-1.5 text-xs font-semibold text-[#2E3A32] transition-colors hover:bg-[#E7EFE6]"
            >
              مشاهده همه
            </Link>
          </div>

          {favorites.length > 0 ? (
            <div className="relative flex items-center gap-2">
              <div
                ref={favScrollRef}
                className="no-scrollbar flex flex-1 items-center gap-3 overflow-x-auto py-1"
              >
                {favorites.map((item) => (
                  <Link
                    key={item._id}
                    href={`/food-details/${item._id}`}
                    title={item.title}
                    className="group relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-[#ECECE4] bg-[#F2F3EE] shadow-sm transition-transform duration-200 hover:-translate-y-0.5 sm:h-[88px] sm:w-[88px]"
                  >
                    {item.imageLink ? (
                      <img
                        src={item.imageLink}
                        alt={item.title || "غذای مورد علاقه"}
                        onError={(e) => {
                          e.currentTarget.src = "/images/categories/persian.jpg";
                        }}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center p-2 text-center text-[11px] font-medium text-[#4D5A52]">
                        {item.title || "محصول"}
                      </div>
                    )}
                  </Link>
                ))}
              </div>

              {favorites.length > 4 && (
                <button
                  type="button"
                  aria-label="موارد بیشتر"
                  onClick={scrollFavoritesLeft}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E4E6DE] bg-white text-[#2A372F] shadow-sm transition-colors hover:bg-[#E7EFE6]"
                >
                  <FaChevronLeft className="h-3 w-3" />
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-[#DFE3D8] bg-[#F7F8F3] px-4 py-6 text-center">
              <p className="text-xs font-medium text-[#647068] sm:text-[13px]">
                هنوز غذایی به لیست علاقه‌مندی‌ها اضافه نکرده‌اید
              </p>
              <Link
                href="/restaurants"
                className="text-xs font-bold text-[#1B432C] underline-offset-4 hover:underline"
              >
                مشاهده رستوران‌ها و منو
              </Link>
            </div>
          )}
        </section>

        {/* Saved Address Card */}
        <section className="flex flex-col rounded-[26px] border border-white/80 bg-[#FCFCF9]/95 p-5 shadow-[0_12px_36px_-18px_rgba(24,52,35,0.12)] sm:p-6 xl:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <HiLocationMarker className="h-5 w-5 text-[#1B432C]" />
              <h2 className="text-[15px] font-bold text-[#1D2B23] sm:text-base">
                آدرس‌های ذخیره شده
              </h2>
            </div>

            <Link
              href="/dashboard/user-address"
              className="inline-flex items-center gap-1 rounded-full border border-[#E4E6DE] bg-[#F4F4EE] px-3.5 py-1.5 text-xs font-semibold text-[#2E3A32] transition-colors hover:bg-[#E7EFE6]"
            >
              <span>مدیریت آدرس‌ها</span>
              <FaChevronLeft className="h-2.5 w-2.5" />
            </Link>
          </div>

          {user.address ? (
            <div className="flex flex-1 items-center justify-between gap-3 overflow-hidden rounded-2xl border border-[#ECECE4] bg-[#F7F7F2] pr-4">
              <div className="flex min-w-0 flex-1 items-start gap-2.5 py-4">
                <HiHome className="mt-0.5 h-5 w-5 shrink-0 text-[#3E4C43]" />
                <p className="line-clamp-2 text-xs font-medium leading-6 text-[#253129] sm:text-[13px]">
                  {user.address}
                </p>
              </div>

              {/* Clean abstract map pin thumbnail (no fake labels) */}
              <div className="relative flex h-[88px] w-[104px] shrink-0 items-center justify-center overflow-hidden bg-[#EAEFE6]">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 120 100"
                  className="absolute inset-0 h-full w-full opacity-70"
                  fill="none"
                >
                  <path
                    d="M-10 25L130 55M20 -10L60 110M85 -10L45 110M-10 75L130 40"
                    stroke="#FFFFFF"
                    strokeWidth="6"
                  />
                  <path
                    d="M0 10L40 45L120 20"
                    stroke="#DCE6D7"
                    strokeWidth="2"
                  />
                </svg>
                <div className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#1C452E] text-white shadow-md ring-4 ring-white/80">
                  <HiLocationMarker className="h-5 w-5" />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-[#DFE3D8] bg-[#F7F8F3] px-4 py-6 text-center">
              <p className="text-xs font-medium text-[#647068] sm:text-[13px]">
                هنوز آدرسی ثبت نکرده‌اید
              </p>
              <button
                type="button"
                onClick={() => setAddressOpen(true)}
                className="text-xs font-bold text-[#1B432C] underline-offset-4 hover:underline"
              >
                ثبت اولین آدرس
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        logo="ویرایش اطلاعات حساب"
        open={editOpen}
        onClose={() => setEditOpen(false)}
      >
        <form
          onSubmit={handleProfileSubmit(onSaveProfile)}
          className="flex w-full flex-col gap-4 pt-2"
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-[#334138]">
              نام و نام خانوادگی
            </label>
            <input
              type="text"
              placeholder="نام و نام خانوادگی"
              className="w-full rounded-xl border border-[#DCE1D9] bg-[#F9FAF6] px-3.5 py-2.5 text-sm text-[#1F2C24] transition-colors focus:border-[#1B432C]"
              {...registerProfile("name", {
                required: "نام و نام خانوادگی ضروری است",
              })}
            />
            {profileErrors.name?.message && (
              <span className="text-xs text-[#C8433B]">
                {profileErrors.name.message}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-[#334138]">
              شماره موبایل
            </label>
            <input
              type="text"
              dir="ltr"
              placeholder="0912..."
              className="w-full rounded-xl border border-[#DCE1D9] bg-[#F9FAF6] px-3.5 py-2.5 text-left text-sm text-[#1F2C24] transition-colors focus:border-[#1B432C]"
              {...registerProfile("phoneNumber")}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-[#334138]">ایمیل</label>
            <input
              type="email"
              dir="ltr"
              placeholder="name@example.com"
              className="w-full rounded-xl border border-[#DCE1D9] bg-[#F9FAF6] px-3.5 py-2.5 text-left text-sm text-[#1F2C24] transition-colors focus:border-[#1B432C]"
              {...registerProfile("email", {
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "ایمیل نامعتبر است",
                },
              })}
            />
            {profileErrors.email?.message && (
              <span className="text-xs text-[#C8433B]">
                {profileErrors.email.message}
              </span>
            )}
          </div>

          <div className="mt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              className="rounded-full border border-[#DCE1D9] bg-white px-5 py-2 text-xs font-semibold text-[#39453D] hover:bg-[#F3F4EE]"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={isUpdating}
              className="inline-flex min-w-[120px] items-center justify-center rounded-full bg-[#1C452E] px-6 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#153523]"
            >
              {isUpdating ? <LoadingBars width="20" /> : "ذخیره تغییرات"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add/Edit Address Modal */}
      <Modal
        logo="ثبت آدرس"
        open={addressOpen}
        onClose={() => setAddressOpen(false)}
      >
        <form
          onSubmit={handleAddressSubmit(onSaveAddress)}
          className="flex w-full flex-col gap-4 pt-2"
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-[#334138]">
              آدرس کامل
            </label>
            <textarea
              rows={3}
              placeholder="آدرس خود را وارد کنید..."
              className="w-full resize-none rounded-xl border border-[#DCE1D9] bg-[#F9FAF6] px-3.5 py-2.5 text-sm text-[#1F2C24] transition-colors focus:border-[#1B432C]"
              {...registerAddress("address", {
                required: "وارد کردن آدرس ضروری است",
              })}
            />
            {addressErrors.address?.message && (
              <span className="text-xs text-[#C8433B]">
                {addressErrors.address.message}
              </span>
            )}
          </div>

          <div className="mt-1 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setAddressOpen(false)}
              className="rounded-full border border-[#DCE1D9] bg-white px-5 py-2 text-xs font-semibold text-[#39453D] hover:bg-[#F3F4EE]"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={isUpdating}
              className="inline-flex min-w-[110px] items-center justify-center rounded-full bg-[#1C452E] px-6 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#153523]"
            >
              {isUpdating ? <LoadingBars width="20" /> : "ذخیره آدرس"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
