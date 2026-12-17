"use client";

import React from "react";
import Footer from "../ui/Footer";
import CalllLayout from "../components/call/CalllLayout";

function Call() {
  return (
    <div className="container xl:max-w-[1640px] min-h-screen max-w-full">
      <CalllLayout />
      <Footer />
    </div>
  );
}

export default Call;
