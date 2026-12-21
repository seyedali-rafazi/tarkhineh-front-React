"use client";

import React from "react";
import { FaArrowRight } from "react-icons/fa6";
import { useRouter } from "next/navigation";
import EmptySection from "../../../ui/EmptySection";
import useUser from "../../authentication/useUser";
import OrderStatue from "./OrderStatue";
import PanelSceleton from "../../../ui/PanelSceleton";

function OrderDashboard() {
  const router = useRouter();
  const { payments, isLoading } = useUser();

  return isLoading ? (
    <PanelSceleton />
  ) : (
    <div className="flex flex-col w-full items-center gap-5 rounded-[26px] border border-white/80 bg-[#FCFCF9]/95 p-6 shadow-[0_12px_36px_-18px_rgba(24,52,35,0.12)]">
      <button
        onClick={() => router.back()}
        className="lg:hidden flex justify-start w-full"
      >
        <FaArrowRight />
      </button>
      <p className="flex justify-start w-full font-bold text-lg text-[#1D2B23]">سفارشات </p>
      <span className="w-full block h-px bg-[#ECECE4] rounded-full"></span>
      {!payments?.length ? (
        <EmptySection text="شما در حال حاضر هیچ سفارشی ثبت نکرده اید !" />
      ) : (
        <OrderStatue payments={payments} />
      )}
    </div>
  );
}

export default OrderDashboard;
