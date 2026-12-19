import React from "react";
import LikeFood from "../../ui/LikeFood";
import { FaStar } from "react-icons/fa";
import { toPersianNumbersWithComma } from "../../utils/FormatNumber";
import { OrderButton } from "../../ui/Button";
import { Product } from "../../types";

interface FillFavouritProps {
  favourits: Product[];
}

function FillFavourit({ favourits }: FillFavouritProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
      {favourits.map((favourit) => (
        <div
          key={favourit._id}
          className="flex flex-col gap-4 border border-[#DCE6DF] rounded-lg"
        >
          <div className="max-h-36">
            <img
              role="presentation"
              onError={(e) => {
                e.currentTarget.src = "/styles/default.webp";
              }}
              className="w-full h-full object-cover object-center rounded-t-lg"
              src={favourit.imageLink}
              alt=""
            />
          </div>
          <div className="flex flex-col gap-2 p-4">
            <div className="flex justify-between items-center">
              <p className="font-semibold text-lg">{favourit.title}</p>
              <LikeFood id={favourit._id} />
            </div>
            <div className="flex justify-between items-center ">
              <div className="hidden sm:flex gap-1 text-yellow-400">
                {Array.from({ length: 5 }, (_, i) => (
                  <FaStar key={i} />
                ))}
              </div>
              <div className="w-full text-left">
                {favourit.offPrice == 0
                  ? toPersianNumbersWithComma(favourit.price)
                  : toPersianNumbersWithComma(favourit.offPrice)}
                &nbsp;تومان
              </div>
            </div>
            <div className="flex justify-center">
              <OrderButton id={favourit._id} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default FillFavourit;
