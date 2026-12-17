"use client";

import React from "react";
import ModifyInformation from "./ModifyInformation";
import { FaChevronLeft } from "react-icons/fa";
import { useRouter } from "next/navigation";
import ModifyList from "../../ui/ModifyList";
import { CartProduct } from "../../types";

interface OrderSectionProps {
  products: CartProduct[];
}

function OrderSection({ products }: OrderSectionProps) {
  const router = useRouter();
  return (
    <div className="flex flex-col lg:flex-row gap-3 w-full">
      <div className="hidden md:block w-full">
        <ModifyList products={products} />
      </div>
      <ModifyInformation products={products}>
        <button
          onClick={() => router.push("/shipping")}
          className="flex h-12 w-full justify-center items-center text-secondery-50 bg-primary p-2 rounded-md">
          <p>تکمیل اطلاعات</p>
          <span>
            <FaChevronLeft className="w-6 h-6" />
          </span>
        </button>
      </ModifyInformation>
    </div>
  );
}

export default OrderSection;
