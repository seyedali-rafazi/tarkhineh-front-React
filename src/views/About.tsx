"use client";

import React from "react";
import AboutLayout from "../components/about/AboutLayout";
import SeoContentSection from "../components/seo/SeoContentSection";
import { SEO_CONTENT } from "../components/seo/seoContent";
import Footer from "../ui/Footer";

function About() {
  return (
    <div className="w-full min-h-screen bg-[#F7F7F2] relative overflow-x-clip flex flex-col">
      <AboutLayout />
      <SeoContentSection {...SEO_CONTENT.about} />
      <Footer />
    </div>
  );
}

export default About;
