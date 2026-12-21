"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FiChevronDown, FiChevronUp, FiTrendingUp } from "react-icons/fi";

export interface SeoPillLink {
  label: string;
  href: string;
}

export interface SeoBlock {
  heading: string;
  level?: "h2" | "h3";
  paragraphs: string[];
}

export interface SeoContentSectionProps {
  pillsTitle: string;
  pills: SeoPillLink[];
  blocks: SeoBlock[];
}

export default function SeoContentSection({
  pillsTitle,
  pills,
  blocks,
}: SeoContentSectionProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section
      dir="rtl"
      className="relative z-10 w-full max-w-[1320px] mx-auto px-4 sm:px-6 mt-10 sm:mt-12"
    >
      <div className="rounded-[24px] border border-[#E6E6DD] bg-white px-5 py-6 sm:px-8 sm:py-8 shadow-[0_12px_36px_-22px_rgba(22,42,29,0.16)]">
        {/* Popular Searches Pills */}
        {pills.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <FiTrendingUp className="h-[18px] w-[18px] text-[#244E34] shrink-0" />
              <h2 className="text-[14.5px] sm:text-[15.5px] font-extrabold text-[#1E2520]">
                {pillsTitle}
              </h2>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {pills.map((pill) => (
                <Link
                  key={`${pill.label}-${pill.href}`}
                  href={pill.href}
                  className="inline-flex items-center rounded-full border border-[#E5E6DE] bg-[#FAF9F5] px-4 py-1.5 text-[12px] sm:text-[12.5px] font-medium text-[#3D4640] transition-colors hover:border-[#5E9A6D] hover:bg-[#EBF2EC] hover:text-[#16381C]"
                >
                  {pill.label}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Divider */}
        <div className="my-6 h-px w-full bg-[#ECECE4]" />

        {/* Collapsible SEO Articles (full text always stays in DOM for crawlers) */}
        <div className="relative">
          <div
            className={`space-y-6 transition-all duration-300 ${
              expanded ? "max-h-none" : "max-h-[250px] overflow-hidden"
            }`}
          >
            {blocks.map((block, index) => (
              <article key={`${block.heading}-${index}`} className="space-y-2.5">
                {block.level === "h3" ? (
                  <h3 className="text-[15.5px] sm:text-[17px] font-extrabold text-[#1E2520] leading-snug">
                    {block.heading}
                  </h3>
                ) : (
                  <h2 className="text-[17px] sm:text-[19px] font-extrabold text-[#1E2520] leading-snug">
                    {block.heading}
                  </h2>
                )}
                {block.paragraphs.map((text, pIdx) => (
                  <p
                    key={pIdx}
                    className="text-[13px] sm:text-[13.5px] leading-[2.1] text-[#555E58] text-justify"
                  >
                    {text}
                  </p>
                ))}
              </article>
            ))}
          </div>

          {/* Bottom Fade Gradient when collapsed */}
          {!expanded && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white via-white/85 to-transparent"
            />
          )}
        </div>

        {/* Toggle Button */}
        <div className="mt-4 flex justify-center sm:justify-start">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#1F5337] hover:text-[#143924] transition-colors"
          >
            <span>{expanded ? "مشاهده کمتر" : "مشاهده بیشتر"}</span>
            {expanded ? (
              <FiChevronUp className="h-4 w-4" />
            ) : (
              <FiChevronDown className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
