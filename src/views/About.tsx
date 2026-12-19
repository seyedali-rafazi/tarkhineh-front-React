"use client";

import React from "react";
import AboutLayout from "../components/about/AboutLayout";
import Footer from "../ui/Footer";

function About() {
  return (
    <div className="w-full min-h-screen bg-[#F7F7F2] relative overflow-x-clip flex flex-col">
      <AboutLayout />
      <Footer />
    </div>
  );
}

export default About;
