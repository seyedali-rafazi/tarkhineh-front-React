"use client";

import React, { useState } from "react";
import { CiSearch } from "react-icons/ci";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

function SearchInput() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [searchText, setSearchText] = useState(
    searchParams.get("search") || ""
  );
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchText) params.set("search", searchText);
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };
  return (
    <form
      onSubmit={handleSubmit}
      className="flex px-3 py-2 justify-between items-center border border-secondery-400 rounded-lg w-full">
      <input
        className="w-full "
        type="text"
        placeholder="جست و جو"
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
      />
      <button type="submit">
        <CiSearch className="w-6 h-6 text-secondery-600" />
      </button>
    </form>
  );
}

export default SearchInput;
