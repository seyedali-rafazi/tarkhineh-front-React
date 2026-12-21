"use client";

import React, { useState } from "react";
import { FaArrowRight } from "react-icons/fa6";
import { useRouter } from "next/navigation";
import useUpdateUser from "../../authentication/useUpdateUser";
import toast from "react-hot-toast";
import EmptyAddress from "./EmptyAddress";
import FullAddress from "./FullAddress";
import useUser from "../../authentication/useUser";
import PanelSceleton from "../../../ui/PanelSceleton";
import { UpdateUserPayload } from "../../../types";

function AddressDashboard() {
  const { isLoading, user } = useUser();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { updateUser } = useUpdateUser();

  const onCkickSubmitAddress = (data: UpdateUserPayload) => {
    updateUser(data, {
      onSuccess: () => {
        toast.success("آدرس شما با موفقیت بروزرسانی شد");
        setOpen(false);
      },
    });
  };

  return isLoading ? (
    <PanelSceleton />
  ) : (
    <div className="flex flex-col items-center gap-5 rounded-[26px] border border-white/80 bg-[#FCFCF9]/95 p-6 shadow-[0_12px_36px_-18px_rgba(24,52,35,0.12)]">
      <button
        onClick={() => router.back()}
        className="lg:hidden flex justify-start w-full"
      >
        <FaArrowRight />
      </button>
      <p className="flex justify-start w-full font-bold text-lg text-[#1D2B23]">آدرس ها </p>
      <span className="w-full block h-px bg-[#ECECE4] rounded-full"></span>

      {!user?.address ? (
        <EmptyAddress
          setOpen={setOpen}
          open={open}
          onCkickSubmitAddress={onCkickSubmitAddress}
        />
      ) : user ? (
        <FullAddress
          user={user}
          setOpen={setOpen}
          open={open}
          onCkickSubmitAddress={onCkickSubmitAddress}
        />
      ) : null}
    </div>
  );
}

export default AddressDashboard;
