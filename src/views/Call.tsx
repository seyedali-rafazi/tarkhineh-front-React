"use client";

import React from "react";
import Footer from "../ui/Footer";
import CalllLayout from "../components/call/CalllLayout";

function Call() {
  return (
    <div className="w-full min-h-screen bg-[#F7F7F2] relative overflow-x-clip flex flex-col">
      <CalllLayout />
      <Footer />
    </div>
  );
}

export default Call;
