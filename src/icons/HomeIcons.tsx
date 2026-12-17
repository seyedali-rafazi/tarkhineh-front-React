import React from "react";

interface IconProps {
  className?: string;
}

/**
 * Top-right brand icon: crossed fork & spoon with botanical leaves
 */
export function RestaurantBrandIcon({ className = "w-9 h-9" }: IconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Left small sprouting leaf */}
      <path
        d="M12.5 23.5C8.5 22.8 5.5 19.5 5 15.2C9.2 15.6 12.6 18.6 13.5 22.5"
        fill="#5CA471"
      />
      <path
        d="M5.5 15.7C8.2 18 10.6 20.4 13 23"
        stroke="#1E4B32"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Right small sprouting leaf */}
      <path
        d="M35.5 23.5C39.5 22.8 42.5 19.5 43 15.2C38.8 15.6 35.4 18.6 34.5 22.5"
        fill="#5CA471"
      />
      <path
        d="M42.5 15.7C39.8 18 37.4 20.4 35 23"
        stroke="#1E4B32"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Fork (top-left to bottom-right) */}
      <path
        d="M11 8.5L17.2 14.7C18.3 15.8 18.5 17.5 17.6 18.8L16.8 19.8L36.2 39.2C37 40 37 41.3 36.2 42.1C35.4 42.9 34.1 42.9 33.3 42.1L14 22.7L13 23.5C11.7 24.4 10 24.2 8.9 23.1L2.7 16.9"
        fill="none"
      />
      {/* Fork tines */}
      <path
        d="M11.5 9L17.2 14.7M14.3 6.2L20 11.9M8.7 11.8L14.4 17.5"
        stroke="#1E4B32"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M14.2 17.6C15.9 19.3 18.6 19.3 20.2 17.6L21.3 16.5C22.4 15.4 22.4 13.7 21.3 12.6L20 11.3"
        stroke="#1E4B32"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Fork handle */}
      <path
        d="M19.5 19.5L36.5 36.5"
        stroke="#1E4B32"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      {/* Spoon bowl (top-right) */}
      <path
        d="M36.8 9.2C39.2 11.6 38.6 16.1 35.4 19.3C32.2 22.5 27.7 23.1 25.3 20.7C22.9 18.3 23.5 13.8 26.7 10.6C29.9 7.4 34.4 6.8 36.8 9.2Z"
        fill="#1E4B32"
      />
      {/* Spoon highlight */}
      <path
        d="M33.8 11.5C32.1 10.6 29.6 11.4 28 13.2"
        stroke="#F7F7F2"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Spoon handle (to bottom-left) */}
      <path
        d="M26.8 21.2L11.5 36.5"
        stroke="#1E4B32"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      {/* Center subtle leaf accent */}
      <circle cx="24" cy="24" r="1.4" fill="#F7F7F2" />
    </svg>
  );
}

/**
 * Navbar Moon / Dark-mode toggle icon
 */
export function MoonThemeIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M20.354 15.354A9 9 0 0 1 8.646 3.646 9.003 9.003 0 0 0 12 21a9.003 9.003 0 0 0 8.354-5.646Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 7.5C14.2 8.2 13.4 9.5 13.4 11"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.55"
      />
    </svg>
  );
}

/**
 * Navbar Shopping Cart icon
 */
export function MinimalCartIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M3 4.5H5.2L7.4 14.5C7.6 15.4 8.4 16 9.3 16H17.6C18.5 16 19.3 15.4 19.5 14.5L21 8H6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9.5" cy="19.5" r="1.35" fill="currentColor" />
      <circle cx="17.5" cy="19.5" r="1.35" fill="currentColor" />
    </svg>
  );
}

/**
 * Navbar User Profile icon
 */
export function MinimalUserIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <circle
        cx="12"
        cy="8.2"
        r="3.6"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M5.2 19.5C5.9 16.3 8.6 14.2 12 14.2C15.4 14.2 18.1 16.3 18.8 19.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Category 1: همه دسته‌ها (Cloche / Serving Dome)
 */
export function ClocheIcon({
  className = "w-8 h-8",
  active = false,
}: IconProps & { active?: boolean }) {
  if (active) {
    return (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        {/* Top knob */}
        <circle cx="18" cy="9.5" r="2.1" fill="currentColor" />
        {/* Filled dome */}
        <path
          d="M7 24.5C7 17.8 11.9 12.5 18 12.5C24.1 12.5 29 17.8 29 24.5H7Z"
          fill="currentColor"
        />
        {/* Subtle inner shine arc */}
        <path
          d="M11.8 19.8C12.7 17.2 14.8 15.5 17.2 15.1"
          stroke="#204E34"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Tray base */}
        <rect x="4.5" y="25.8" width="27" height="2.4" rx="1.2" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <circle
        cx="18"
        cy="9.5"
        r="1.9"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M7.5 24.5C7.5 18.1 12.2 12.8 18 12.8C23.8 12.8 28.5 18.1 28.5 24.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M12.2 19.5C13 17.4 14.8 15.8 16.8 15.4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M5 24.8H31M7 27.5H29"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Category 2: پیتزا (Pizza Slice)
 */
export function PizzaSliceIcon({ className = "w-8 h-8" }: IconProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Crust outer arc */}
      <path
        d="M17.2 7.5C23.6 8.3 28.5 13.4 29.1 19.8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Crust inner arc */}
      <path
        d="M16.1 10.6C21.2 11.4 25.1 15.4 25.8 20.6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Triangular slice body */}
      <path
        d="M17.2 7.5L8.2 26.8C7.9 27.4 8.5 28.1 9.1 27.8L29.1 19.8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Pepperoni circles */}
      <circle cx="17.2" cy="17.2" r="2.1" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="13.5" cy="22.8" r="1.7" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="21.2" cy="20.6" r="1.5" stroke="currentColor" strokeWidth="1.4" />
      {/* Tiny topping dots */}
      <circle cx="19.5" cy="13.6" r="0.8" fill="currentColor" />
      <circle cx="17.4" cy="22.4" r="0.8" fill="currentColor" />
    </svg>
  );
}

/**
 * Category 3: برگر (Burger)
 */
export function BurgerIcon({ className = "w-8 h-8" }: IconProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Top bun dome */}
      <path
        d="M8 16.5C8 11.6 12.4 8.5 18 8.5C23.6 8.5 28 11.6 28 16.5H8Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Sesame seeds */}
      <circle cx="14" cy="12.5" r="0.85" fill="currentColor" />
      <circle cx="18" cy="11.3" r="0.85" fill="currentColor" />
      <circle cx="22" cy="12.5" r="0.85" fill="currentColor" />
      <circle cx="16" cy="14" r="0.7" fill="currentColor" />
      <circle cx="20.2" cy="14" r="0.7" fill="currentColor" />
      {/* Wavy lettuce */}
      <path
        d="M7 19C8.5 17.8 10 20.2 11.5 19C13 17.8 14.5 20.2 16 19C17.5 17.8 19 20.2 20.5 19C22 17.8 23.5 20.2 25 19C26.5 17.8 27.8 19.8 29 19"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Patty */}
      <rect
        x="7.5"
        y="21.2"
        width="21"
        height="3.2"
        rx="1.6"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {/* Bottom bun */}
      <path
        d="M8.8 24.4H27.2V25.8C27.2 27.1 26.1 28.2 24.8 28.2H11.2C9.9 28.2 8.8 27.1 8.8 25.8V24.4Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Category 4: کباب (Diagonal Kebab Skewer)
 */
export function KebabSkewerIcon({ className = "w-8 h-8" }: IconProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Skewer rod */}
      <path
        d="M9 27L27.5 8.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Handle loop at bottom-left */}
      <circle cx="8" cy="28" r="1.8" stroke="currentColor" strokeWidth="1.5" />
      {/* Meat piece 1 (bottom) */}
      <rect
        x="11.5"
        y="19.5"
        width="5.6"
        height="4.4"
        rx="1.6"
        transform="rotate(-45 11.5 19.5)"
        fill="white"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {/* Grilled veggie / tomato disc */}
      <circle
        cx="18"
        cy="18"
        r="2.5"
        fill="white"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {/* Meat piece 2 (top) */}
      <rect
        x="19.5"
        y="11.5"
        width="5.6"
        height="4.4"
        rx="1.6"
        transform="rotate(-45 19.5 11.5)"
        fill="white"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {/* Tiny grill marks / steam */}
      <path
        d="M12.5 12C12.5 10.7 13.7 10.7 13.7 9.4M23.5 25.5C23.5 24.2 24.7 24.2 24.7 22.9"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

/**
 * Category 5: غذاهای ایرانی (Persian Rice & Stew Bowl)
 */
export function PersianFoodIcon({ className = "w-8 h-8" }: IconProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Mound of Persian rice */}
      <path
        d="M9.5 18.5C10.2 13.5 13.8 10.8 18 10.8C22.2 10.8 25.8 13.5 26.5 18.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Saffron / rice texture dots & herb garnish */}
      <circle cx="15" cy="15.2" r="0.8" fill="currentColor" />
      <circle cx="18" cy="14" r="0.85" fill="currentColor" />
      <circle cx="21" cy="15.2" r="0.8" fill="currentColor" />
      <circle cx="13.2" cy="16.8" r="0.7" fill="currentColor" />
      <circle cx="16.8" cy="16.6" r="0.7" fill="currentColor" />
      <circle cx="19.6" cy="16.8" r="0.7" fill="currentColor" />
      <circle cx="22.6" cy="16.8" r="0.7" fill="currentColor" />
      {/* Tiny garnish leaf on top */}
      <path
        d="M18 10.8C18 9.1 19.6 8 21 8.4C20.6 9.8 19.3 10.8 18 10.8Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Bowl rim */}
      <path
        d="M6.8 18.8H29.2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Bowl body */}
      <path
        d="M8.2 18.8C8.6 23.6 12.2 26.5 18 26.5C23.8 26.5 27.4 23.6 27.8 18.8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Bowl foot */}
      <path
        d="M14 26.5L13.5 28.5H22.5L22 26.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Category 6: سالاد و پیش‌غذا (Salad Bowl)
 */
export function SaladBowlIcon({ className = "w-8 h-8" }: IconProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Leafy greens popping out of bowl */}
      <path
        d="M9.5 18.5C8.2 15.8 9.8 13.2 12.4 14.2C13 11.4 16.4 10.6 18 13C19.6 10.6 23 11.4 23.6 14.2C26.2 13.2 27.8 15.8 26.5 18.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Cherry tomatoes inside salad */}
      <circle cx="14.2" cy="16.2" r="1.5" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="21.5" cy="16.2" r="1.5" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="18" cy="15.2" r="1.1" fill="currentColor" />
      {/* Bowl rim */}
      <path
        d="M7 18.8H29"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Bowl body */}
      <path
        d="M8.4 18.8C9 24.2 12.6 27.2 18 27.2C23.4 27.2 27 24.2 27.6 18.8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Bowl decorative line */}
      <path
        d="M12.5 22.8H23.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.6"
      />
    </svg>
  );
}

/**
 * Category 7: دسر و نوشیدنی (Cupcake / Dessert)
 */
export function DessertCupcakeIcon({ className = "w-8 h-8" }: IconProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Cherry on top */}
      <circle cx="18" cy="9.6" r="1.8" stroke="currentColor" strokeWidth="1.4" />
      {/* Swirled frosting */}
      <path
        d="M10.5 19.5C9.2 19.5 8.5 18.3 9.2 17.2C10 15.8 11.4 15.3 12.2 15.3C12.2 13.1 14.7 11.5 18 11.5C21.3 11.5 23.8 13.1 23.8 15.3C24.6 15.3 26 15.8 26.8 17.2C27.5 18.3 26.8 19.5 25.5 19.5H10.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Frosting swirl inner line */}
      <path
        d="M13.5 16.5C15.8 15.7 20.2 15.7 22.5 16.5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      {/* Cupcake wrapper trapezoid */}
      <path
        d="M10.8 19.5L12.6 27.8C12.8 28.4 13.3 28.8 14 28.8H22C22.7 28.8 23.2 28.4 23.4 27.8L25.2 19.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Wrapper flutes */}
      <path
        d="M15 19.8L15.6 28.5M18 19.8V28.5M21 19.8L20.4 28.5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Section Heading Botanical Two-Tone Leaf Icon (رستوران‌های محبوب)
 */
export function LeafAccentIcon({ className = "w-10 h-10" }: IconProps) {
  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Light green upper-left half of leaf */}
      <path
        d="M13 31C11 22 17 12 34 8C29 18 22 26 13 31Z"
        fill="#6EB880"
      />
      {/* Dark forest green lower-right half of leaf */}
      <path
        d="M13 31C23 32 32 24 34 8C28 18 21 25.5 13 31Z"
        fill="#24573A"
      />
      {/* Central vein & stem */}
      <path
        d="M9.5 34.5C13 31 23 21 33 9"
        stroke="#1C462E"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* Subtle delicate accent underline curve */}
      <path
        d="M12 37.5C18.5 38.2 26.5 37.2 34 34.5"
        stroke="#84C093"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

/**
 * Golden Star for rating pill
 */
export function StarFilledIcon({ className = "w-3.5 h-3.5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 0 0 .95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.447a1 1 0 0 0-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.368-2.447a1 1 0 0 0-1.175 0l-3.368 2.447c-.784.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 0 0-.364-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 0 0 .95-.69l1.286-3.957Z" />
    </svg>
  );
}

/**
 * Heart Icon for restaurant card favorite button
 */
export function HeartIcon({
  className = "w-4 h-4",
  filled = false,
}: IconProps & { filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M12 20.3C12 20.3 4 15.1 4 9.2C4 6.5 6.1 4.5 8.6 4.5C10.2 4.5 11.4 5.3 12 6.5C12.6 5.3 13.8 4.5 15.4 4.5C17.9 4.5 20 6.5 20 9.2C20 15.1 12 20.3 12 20.3Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Location Map Pin Icon
 */
export function MapPinIcon({ className = "w-3.5 h-3.5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M10 17.5C10 17.5 15.5 13 15.5 8.5C15.5 5.46 13.04 3 10 3C6.96 3 4.5 5.46 4.5 8.5C4.5 13 10 17.5 10 17.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="8.5" r="2" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

/**
 * Clean Left Chevron Icon (RTL forward arrow)
 */
export function ChevronLeftIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M12.5 5L7.5 10L12.5 15"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Decorative Botanical Swirl + Leaf on the right side of Hero Banner
 */
export function HeroLeafDecoration({ className = "w-full h-full" }: IconProps) {
  return (
    <svg
      viewBox="0 0 280 340"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      preserveAspectRatio="none"
    >
      {/* Sweeping organic green curve */}
      <path
        d="M95 -10C125 65 210 95 255 155C295 210 245 275 140 315C90 335 45 345 10 355"
        stroke="#62B276"
        strokeWidth="1.6"
        strokeOpacity="0.45"
        strokeLinecap="round"
      />
      {/* Translucent botanical leaf silhouette */}
      <path
        d="M168 258C165 232 184 205 224 198C220 236 196 258 168 258Z"
        fill="#5BAE6F"
        fillOpacity="0.32"
      />
      {/* Second subtle background leaf */}
      <path
        d="M210 75C232 62 256 68 272 90C248 98 224 92 210 75Z"
        fill="#4D9B60"
        fillOpacity="0.22"
      />
    </svg>
  );
}
