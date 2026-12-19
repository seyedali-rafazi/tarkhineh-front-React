<div align="center">
  <img src="./public/iran-khaneh.png" alt="Iran Khaneh Logo" width="240" />

  <h1>Iran Khaneh (Tarkhineh)</h1>
  <p><strong>Persian RTL food &amp; restaurant discovery platform built with Next.js 15, live crawlers, and interactive nationwide map search.</strong></p>

  <p>
    <a href="https://tarkhineh-shop.vercel.app/">Live Demo</a>
    &nbsp;•&nbsp;
    <a href="#features">Features</a>
    &nbsp;•&nbsp;
    <a href="#getting-started">Getting Started</a>
    &nbsp;•&nbsp;
    <a href="#crawler-api-routes">Crawler API</a>
  </p>
</div>

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [Scripts](#scripts)
- [Project Structure](#project-structure)
- [App Routes](#app-routes)
- [Crawler API Routes](#crawler-api-routes)
- [Search &amp; Map Location Flow](#search--map-location-flow)
- [Local Demo Store &amp; Auth](#local-demo-store--auth)
- [Discount Codes](#discount-codes)
- [Styling &amp; UI](#styling--ui)
- [Build &amp; Deployment](#build--deployment)
- [Contact](#contact)
- [License](#license)

---

## Features

### Smart Food Search &amp; Nationwide Location Picker
- **Hero Search Box (`HeroSearchBox`)** — RTL pill-style search bar with:
  - Free-text food search (*"What are you craving?"*) with live suggestions and Persian text normalization (`ی/ي`, `ک/ك`, half-space, punctuation)
  - Location selector supporting **major Iranian cities** (`Tehran`, `Mashhad`, `Isfahan`, `Shiraz`, `Tabriz`, `Karaj`, `Rasht`, `Ahvaz`, `Qom`, `Yazd`, `Kerman`, `Sari`, `Urmia`, `Bandar Abbas`) plus **Tehran districts**
  - One-click browser **GPS geolocation**
  - Smart viewport-aware dropdown placement (`useDropdownPlacement`): opens **downward** by default and flips **upward** when bottom space is tight
  - **Popular Categories** strip underneath (`Kebab`, `Pizza`, `Stew`, `Dizi`, `Burger`, `Dessert & Sweets`)
- **Interactive Map Picker Modal (`LocationPickerModal`)** — powered by **Leaflet**:
  - Rendered via `createPortal(..., document.body)` with `z-[9999]` so it always sits cleanly above the sticky navbar
  - Fixed center pin experience (drag the map or click any point anywhere in Iran, `minZoom: 5`)
  - Iran-wide Persian search (`Nominatim` with `countrycodes=ir`) + quick city jump pills
  - Automatic reverse geocoding to Persian labels with nearest-city fallback
  - Automatic tile fallback (`OpenStreetMap` → `Carto Voyager`)
- **Search Results Page (`/search-result`)**:
  - Synced with URL query params (`q`, `category`, `area`, `areaLabel`, `lat`, `lon`)
  - Filter sidebar (drawer on mobile): **Food Category**, **Max Price** (slider + quick presets), **Minimum Rating**, and **Discounted Only**
  - Sorting: `Relevance`, `Highest Rating`, `Popular Restaurants`, `Cheapest`, `Most Expensive`, `Highest Discount`
  - **Grid / List** view toggle, active removable filter chips, and favorites toggle
  - **Infinite Scroll (`IntersectionObserver`)** with skeleton loaders, a manual load-more fallback button, and strict deduplication

### Live Restaurant &amp; Menu Crawler
- Live dish-level crawling from **Tapsifood** with direct per-product order links (`tapsi.food/vendor/{code}/product/{id}`)
- **Automatic Snappfood fallback** for cities where Tapsifood has no coverage (such as Isfahan, Tabriz, Karaj, Rasht, Ahvaz, etc.), displaying real local restaurants with an informational banner
- **Restaurants page (`/restaurants`)** with filtering, search, sorting, custom URL crawling, and infinite scroll
- **Live Menu page (`/branch-menu`)** powered by the menu crawler API

### Local User Dashboard &amp; Checkout Flow
- Local phone/password authentication (demo mode)
- **User Dashboard**: profile, orders, favorites, and delivery addresses
- Multi-step checkout: **Cart → Shipping → Payment → Successful Payment**
- Coupon code validation and simulated bank/cash payment

---

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | Next.js 15 (App Router) |
| UI Library | React 18 |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 3 |
| Maps | Leaflet + OpenStreetMap / Carto Voyager |
| Server State | TanStack React Query v5 |
| Forms | React Hook Form |
| UI Primitives | Headless UI |
| Carousel | Swiper |
| Persian Calendar | react-multi-date-picker |
| Notifications | react-hot-toast / react-toastify |
| Icons | react-icons + custom SVG icons |
| Local Persistence | `localStorage` (`tarkhineh_app`) |
| Crawler Cache | In-memory server cache (10-minute TTL) |

---

## Architecture

```text
┌─────────────────────────────────────────────────────────────┐
│                 Next.js 15 Frontend (RTL)                   │
│   Home + HeroSearchBox  │  LocationPickerModal (Leaflet)    │
│   SearchResult (Filters + Infinite Scroll)                  │
│   Restaurants  │  Branch Menu  │  Cart & Dashboard          │
└──────────────────────────┬──────────────────────────────────┘
                           │
         ┌─────────────────┴─────────────────┐
         ▼                                   ▼
┌────────────────────────────┐   ┌────────────────────────────┐
│  Next.js Route Handlers    │   │   Local Demo Layer         │
│  /api/crawler/search       │   │   services/ + localStore   │
│  /api/crawler/menu         │   │   data/products.ts         │
│  /api/crawler/restaurants  │   │   localStorage             │
│  /api/crawler/tapsifood    │   └────────────────────────────┘
│  /api/crawler/snappfood    │
└─────────────┬──────────────┘
              ▼
   lib/crawler/ + Live Sources (Tapsifood / Snappfood / etc.)
```

---

## Getting Started

### Prerequisites

- **Node.js** 18+ (20+ recommended)
- **yarn** or **npm**

### Installation &amp; Development

```bash
# Clone the repository
git clone <repository-url>
cd tarkhineh-front-React

# Install dependencies
yarn install
# or: npm install

# Start the development server
yarn dev
# or: npm run dev
```

Open **http://localhost:3000** in your browser.

No `.env` file is required — all crawler route handlers run directly on the Next.js server.

> **Note:** Stop `yarn dev` before running `yarn build` so Next.js does not hit `.next` cache conflicts.

---

## Scripts

| Command | Description |
|---------|-------------|
| `yarn dev` / `npm run dev` | Start the Next.js dev server on port 3000 |
| `yarn build` / `npm run build` | Compile, lint, type-check, and build for production |
| `yarn start` / `npm run start` | Run the production build locally |
| `yarn lint` / `npm run lint` | Run ESLint |

---

## Project Structure

```text
tarkhineh-front-React/
├── public/
│   ├── iran-khaneh.png              # Brand logo
│   ├── favicon.svg                  # SVG app icon
│   ├── font.css                     # Estedad font declarations
│   ├── fonts/                       # Estedad woff2 fonts
│   ├── images/categories/           # Category thumbnails
│   └── styles/                      # Banners, map preview, and backgrounds
├── src/
│   ├── app/
│   │   ├── layout.tsx               # Root RTL layout
│   │   ├── globals.css              # Global styles, Tailwind, and Leaflet overrides
│   │   ├── providers.tsx            # React Query, Search, and Toast providers
│   │   ├── page.tsx                 # Home page
│   │   ├── search-result/page.tsx   # Food search results page
│   │   ├── restaurants/             # Crawled restaurants list & detail pages
│   │   ├── branch-menu/             # Live menu pages (all/main/appetizer/dessert/drink/category)
│   │   ├── food-details/[id]/       # Product details
│   │   ├── cart/ shipping/ payment/ successful-payment/
│   │   ├── dashboard/               # User dashboard pages
│   │   ├── about/ call-us/ franchise/
│   │   └── api/crawler/             # Server-side crawler route handlers
│   │       ├── search/route.ts      # Live food search with Iran-wide Snappfood fallback
│   │       ├── menu/route.ts        # Live menu browsing by category
│   │       ├── restaurants/         # Crawled restaurants & custom URL crawling
│   │       ├── tapsifood/route.ts   # Tapsifood pagination
│   │       └── snappfood/route.ts   # Snappfood pagination
│   ├── components/
│   │   ├── home/
│   │   │   ├── HeroBanner.tsx
│   │   │   ├── HeroSearchBox.tsx    # Pill search bar + popular categories
│   │   │   ├── LocationPickerModal.tsx # Interactive Iran-wide Leaflet map modal
│   │   │   ├── SearchResult.tsx     # Filterable results with infinite scroll
│   │   │   ├── CategoryBar.tsx
│   │   │   ├── PopularRestaurants.tsx
│   │   │   └── HomeLayout.tsx
│   │   ├── menu/
│   │   ├── restaurants/
│   │   ├── cart/ shipping/ payment/ UserPay/
│   │   └── about/ call/ franchise/
│   ├── data/
│   │   ├── searchConfig.ts          # Iran cities, Tehran districts, categories & Persian normalizer
│   │   ├── restaurants.ts           # Restaurant categories & base data
│   │   ├── menuCatalog.ts
│   │   └── products.ts              # Static catalog for local cart demo
│   ├── hooks/
│   │   ├── useOutsideClick.ts
│   │   └── useDropdownPlacement.ts  # Auto bottom/top dropdown positioning
│   ├── lib/crawler/                 # Crawler adapters, cache store & types
│   │   ├── index.ts
│   │   ├── sources.ts
│   │   ├── store.ts
│   │   └── types.ts
│   ├── context/SearchContext.tsx
│   ├── feachers/                    # Dashboard & auth hooks/components
│   ├── services/ store/ types/ ui/ icons/ utils/ views/
├── next.config.mjs
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

---

## App Routes

| Route | Description |
|-------|-------------|
| `/` | Home page with hero banner, search box, and popular categories |
| `/search-result` | Live crawler search results with filters, sorting, and infinite scroll |
| `/restaurants` | Crawled restaurants directory |
| `/restaurants/[id]` | Restaurant details and menu |
| `/branch-menu` | Live menu overview |
| `/branch-menu/mainfood` | Main dishes |
| `/branch-menu/appetizer` | Appetizers |
| `/branch-menu/dessert` | Desserts & sweets |
| `/branch-menu/drink` | Drinks |
| `/branch-menu/category/[slug]` | Category-specific live menu |
| `/food-details/[id]` | Product details page |
| `/cart` | Shopping cart |
| `/shipping` | Delivery info |
| `/payment` | Payment & discount codes |
| `/successful-payment` | Order confirmation |
| `/dashboard` | User dashboard (`profile`, `user-orders`, `user-favourits`, `user-address`) |
| `/franchise` | Franchise info |
| `/about` | About us |
| `/call-us` | Contact us |

---

## Crawler API Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/crawler/search` | Live food search by `q`, `category`, `lat`, `lon`, `minPrice`, `maxPrice`, `minRating`, `hasDiscount`, `sort`, `vendorOffset`, and `pageSize`. Automatically falls back to Snappfood (`sourceMode: "snappfood"`) when Tapsifood has no coverage at the requested coordinates. |
| `GET` | `/api/crawler/menu` | Paginated live dishes by `category` and `page` |
| `GET` / `POST` | `/api/crawler/restaurants` | Fetch cached/live crawled restaurants or crawl a custom URL |
| `GET` | `/api/crawler/restaurants/[id]` | Fetch details and menu for a single restaurant |
| `GET` | `/api/crawler/tapsifood` | Paginated Tapsifood vendor list |
| `GET` | `/api/crawler/snappfood` | Paginated Snappfood vendor list |

---

## Search &amp; Map Location Flow

Example search URL:

```text
/search-result?q=کباب&category=kebab&area=city-mashhad&areaLabel=مشهد&lat=36.2972&lon=59.6067
```

- Custom points picked on the map or via GPS use `area=custom` along with the resolved `areaLabel`, `lat`, and `lon`.
- In cities where **Tapsifood** is active (such as Tehran, Mashhad, and Shiraz), results are returned at the **dish level** with direct order links.
- In cities where Tapsifood returns zero vendors (such as Isfahan, Tabriz, Karaj, Rasht, Ahvaz, etc.), the API automatically falls back to **Snappfood** and displays real local restaurants with direct menu links.

---

## Local Demo Store &amp; Auth

Cart, favorites, profile, and order history are stored locally in `localStorage` under the key **`tarkhineh_app`**:

```ts
{
  currentUserPhone: string | null,
  users: Record<string, User>,
  carts: Record<string, { productDetail: CartProduct[] }>,
  payments: Record<string, Payment[]>
}
```

- **Auth:** Click the user icon in the navbar to sign in. The first login registers the user; subsequent logins check the password.
- **Checkout:** `Cart → Shipping → Payment → Successful Payment`.

> **Warning:** Local authentication is strictly for demo/development purposes — passwords are stored in plain text in `localStorage`.

---

## Discount Codes

| Code | Discount |
|------|----------|
| `tarkhineh10` | 10% |
| `off10` | 10% |
| `welcome` | 15% |

---

## Styling &amp; UI

- **Tailwind CSS 3** with custom theme tokens in `tailwind.config.js`
- Brand palette: background `#F7F7F2`, cards `#FAF9F4` / `#FFFFFF`, forest green `#417f56` / `#1B5733`
- **Estedad** Persian typeface with full `RTL` layout
- Responsive design across mobile, tablet, and desktop

---

## Build &amp; Deployment

```bash
# Production build (make sure yarn dev is stopped first)
yarn build

# Start production server
yarn start
```

Deployable on **Vercel** or any Node.js host supporting **Next.js 15**. Note that server-side crawler API routes require outbound network access to Tapsifood and Snappfood domains.

---

## Contact

For questions or collaboration:

**Email:** [seyedalirafazi80@gmail.com](mailto:seyedalirafazi80@gmail.com)

---

## License

Private repository — all rights reserved unless stated otherwise by the repository owner.
