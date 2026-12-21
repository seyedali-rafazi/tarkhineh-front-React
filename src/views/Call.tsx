"use client";

import React from "react";
import Footer from "../ui/Footer";
import CalllLayout from "../components/call/CalllLayout";
import SeoContentSection from "../components/seo/SeoContentSection";
import { SEO_CONTENT } from "../components/seo/seoContent";

function Call() {
  return (
    <div className="w-full min-h-screen bg-[#F7F7F2] relative overflow-x-clip flex flex-col">
      <CalllLayout />
      <SeoContentSection {...SEO_CONTENT.contact} />
      <Footer />
    </div>
  );
}

export default Call;
