import { NextRequest, NextResponse } from "next/server";
import { crawlTapsifoodVendorDetail } from "../../../../lib/crawler/sources";
import type { CrawledRestaurant } from "../../../../lib/crawler/types";
import {
  DEFAULT_LOCATION,
  normalizePersianText,
  type SearchFoodCategoryId,
} from "../../../../data/searchConfig";

export const dynamic = "force-dynamic";

export type SearchSortOption =
  | "relevance"
  | "popular"
  | "rating"
  | "cheapest"
  | "expensive"
  | "discount";

export interface SearchedFoodItem {
  id: string;
  name: string;
  description: string;
  restaurant: string;
  restaurantSlug: string;
  restaurantRating: number;
  sourceLabel: string;
  price: number;
  originalPrice?: number;
  discountPercentage?: number;
  rating: number;
  section: "main" | "dessert" | "drink" | "appetizer";
  categories: Exclude<SearchFoodCategoryId, "all">[];
  image: string;
  orderUrl: string;
  etaMinutes?: number;
  deliveryFee?: number;
  resultType?: "dish" | "restaurant";
  score: number;
}

const CACHE_TTL_MS = 10 * 60 * 1000;

interface TapsiVendorRef {
  vendorCode: string;
  title: string;
  businessType: number;
  rating: number;
  etaMinutes?: number;
  deliveryFee?: number;
}

interface SearchCrawlerCache {
  vendorLists: Record<string, { items: TapsiVendorRef[]; fetchedAt: number }>;
  vendorMenus: Record<
    string,
    { items: Omit<SearchedFoodItem, "score">[]; fetchedAt: number }
  >;
}

const globalForSearch = globalThis as unknown as {
  __tarkhinehSearchCacheV1?: SearchCrawlerCache;
};

function getCache(): SearchCrawlerCache {
  if (!globalForSearch.__tarkhinehSearchCacheV1) {
    globalForSearch.__tarkhinehSearchCacheV1 = {
      vendorLists: {},
      vendorMenus: {},
    };
  }
  return globalForSearch.__tarkhinehSearchCacheV1;
}

const CATEGORY_KEYWORDS: Record<
  Exclude<SearchFoodCategoryId, "all">,
  RegExp
> = {
  kebab:
    /کباب|کوبیده|جوجه|برگ|سلطانی|بختیاری|چنجه|شیشلیک|شاندیز|کبای|لقمه|وزیری|نگینی|بناب|ممتاز|ساطوری|ترش/,
  pizza: /پیتزا|pizza|پپرونی|مارگاریتا|سیر و استیک|رست بیف|مخصوص|چهارفصل|پیتزاها/,
  stew: /خورشت|خورش|قورمه|قیمه|فسنجان|کرفس|بامیه|الو|آلو|باقالی|مرصع|زرشک|ته چین|چلو|پلو|کوفته|دلمه|آش|سبزی پلو|لوبیا پلو|عدس پلو/,
  dizi: /دیزی|آبگوشت|ابگوشت|سنتی|تلیت/,
  burger: /برگر|چیزبرگر|همبرگر|دبل برگر|اسمش|رویال برگر|مشروم برگر|burger/,
  dessert:
    /کیک|شیرینی|دسر|باقلوا|بستنی|تارت|چیزکیک|تیرامیسو|دونات|کوکی|وافل|کروسان|پای|ژله|مافین|براونی|زولبیا|بامیه|کرم کارامل|پاناکوتا|شله زرد|فرنی|رولت|نان خامه/,
  drink:
    /قهوه|اسپرسو|امریکانو|آمریکانو|لته|لاته|کاپوچینو|موکا|ماکیاتو|کورتادو|فلت وایت|آفوگاتو|ماچا|هات چاکلت|وایت چاکلت|چای|ماسالا|کرک|دمنوش|شیک|میلک شیک|آبمیوه|موهیتو|لیموناد|اسموتی|نوشابه|دوغ|دلستر|آب معدنی|آیس تی|آیس لته|ماکتیل|سردنوش/,
  salad:
    /سالاد|پیش غذا|سوپ|سیب زمینی|قارچ سوخاری|پیاز سوخاری|نان سیر|زیتون|ماست|دیپ|حمص|کشک|بورک|اسپرینگ|فتوش|سزار/,
  pasta: /پاستا|لازانیا|فتوچینی|پنه|اسپاگتی|ماکارونی|آلفردو|pasta/,
  sandwich: /ساندویچ|هات داگ|پنینی|فلافل|زبان|مغز|بندری|سرد|ژامبون|فیله پیچ|اسنک/,
  fried: /سوخاری|استریپس|اسپایسی|نرمال|بال سوخاری|پاچینی|ناگت|کریسپی|فراید|چیکن/,
};

const VALID_CATEGORIES = new Set<SearchFoodCategoryId>([
  "all",
  "kebab",
  "pizza",
  "stew",
  "dizi",
  "burger",
  "dessert",
  "drink",
  "salad",
  "pasta",
  "sandwich",
  "fried",
]);

function classifyFoodCategories(
  name: string,
  description: string,
  section: "main" | "dessert" | "drink" | "appetizer",
  businessType?: number
): Exclude<SearchFoodCategoryId, "all">[] {
  const cats = new Set<Exclude<SearchFoodCategoryId, "all">>();
  const text = normalizePersianText(`${name} ${description}`);

  if (businessType === 4) cats.add("dessert");

  (
    Object.keys(CATEGORY_KEYWORDS) as Exclude<SearchFoodCategoryId, "all">[]
  ).forEach((catId) => {
    if (CATEGORY_KEYWORDS[catId].test(text)) {
      cats.add(catId);
    }
  });

  if (section === "dessert") cats.add("dessert");
  if (section === "appetizer" && cats.size === 0) cats.add("salad");
  if (
    section === "drink" &&
    !cats.has("pizza") &&
    !cats.has("burger") &&
    !cats.has("kebab") &&
    !cats.has("sandwich")
  ) {
    cats.add("drink");
  }

  return Array.from(cats);
}

function getBusinessTypes(
  category: SearchFoodCategoryId,
  normalizedQuery: string
): number[] {
  if (category === "dessert" || /کیک|شیرینی|دسر|بستنی|باقلوا|چیزکیک/.test(normalizedQuery)) {
    return [4, 2, 7];
  }
  if (
    category === "drink" ||
    /قهوه|لته|اسپرسو|شیک|اسموتی|آبمیوه|موهیتو|چای/.test(normalizedQuery)
  ) {
    return [2, 7];
  }
  if (category === "all" && !normalizedQuery) {
    return [1, 4, 2, 7];
  }
  return [1];
}

function scoreVendorRelevance(
  title: string,
  category: SearchFoodCategoryId,
  queryTokens: string[]
): number {
  const normalizedTitle = normalizePersianText(title);
  let score = 0;

  for (const token of queryTokens) {
    if (token.length >= 2 && normalizedTitle.includes(token)) {
      score += 10;
    }
  }

  if (category !== "all" && CATEGORY_KEYWORDS[category].test(normalizedTitle)) {
    score += 8;
  }

  // Extra Persian restaurant-name hints
  if (
    category === "kebab" &&
    /کباب|چلو|شاندیز|سنتی|اصیل|بناب|ممتاز|برگ|جگر|کبابی/.test(normalizedTitle)
  ) {
    score += 5;
  }
  if (
    category === "stew" &&
    /سنتی|ایرانی|پلو|ته چین|آشپزخانه|مادر|خانگی|چلو/.test(normalizedTitle)
  ) {
    score += 5;
  }
  if (
    category === "dizi" &&
    /دیزی|سنتی|آبگوشت|قهوه خانه|سرای/.test(normalizedTitle)
  ) {
    score += 7;
  }
  if (
    (category === "pizza" || category === "burger" || category === "fried") &&
    /فست فود|پیتزا|برگر|ایتالیایی|سوخاری|سیب|عطاویچ|برگرلند/.test(normalizedTitle)
  ) {
    score += 5;
  }

  return score;
}

function computeItemScore(
  item: Omit<SearchedFoodItem, "score">,
  normalizedQuery: string,
  queryTokens: string[]
): number {
  if (!normalizedQuery) return item.rating * 10 + (item.discountPercentage || 0) * 0.2;

  const normName = normalizePersianText(item.name);
  const normDesc = normalizePersianText(item.description);
  const normRest = normalizePersianText(item.restaurant);

  let score = 0;
  if (normName === normalizedQuery) score += 120;
  else if (normName.startsWith(normalizedQuery)) score += 90;
  else if (normName.includes(normalizedQuery)) score += 70;

  let matchedTokens = 0;
  for (const token of queryTokens) {
    if (normName.includes(token)) {
      score += 30;
      matchedTokens++;
    } else if (normDesc.includes(token)) {
      score += 12;
      matchedTokens++;
    } else if (normRest.includes(token)) {
      score += 8;
      matchedTokens++;
    }
  }

  // Must match all meaningful query tokens if there are multiple, or at least one for fuzzy multi-word
  if (queryTokens.length > 0 && matchedTokens === 0) {
    return -1;
  }
  if (queryTokens.length >= 2 && matchedTokens < queryTokens.length) {
    // Allow partial match only if a significant token matched the name directly
    const anyInName = queryTokens.some((t) => t.length >= 2 && normName.includes(t));
    if (!anyInName) return -1;
    score -= 20;
  }

  score += item.rating * 2;
  if (item.discountPercentage && item.discountPercentage > 0) {
    score += 3;
  }
  return score;
}

async function fetchVendorList(
  lat: number,
  lon: number,
  businessType: number
): Promise<TapsiVendorRef[]> {
  const cache = getCache();
  const latKey = lat.toFixed(3);
  const lonKey = lon.toFixed(3);
  const key = `${latKey}:${lonKey}:${businessType}`;

  const cached = cache.vendorLists[key];
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.items;
  }

  try {
    // Fetch two pages (up to 48 vendors) per businessType for rich search coverage
    const pages = [0, 1];
    const results = await Promise.all(
      pages.map(async (pageNumber) => {
        const res = await fetch(
          `https://api.tapsi.food/v1/api/Vendor/list?latitude=${lat}&longitude=${lon}&businessType=${businessType}&pageSize=30&pageNumber=${pageNumber}`,
          {
            headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" },
            signal: AbortSignal.timeout(8000),
            cache: "no-store",
          }
        );
        if (!res.ok) return [];
        const data = (await res.json()) as {
          data?: {
            cards?: {
              vendorCode?: string;
              title?: string;
              rate?: number;
              eta?: number;
              deliveryPrice?: number;
            }[];
          };
        };
        return Array.isArray(data.data?.cards) ? data.data!.cards! : [];
      })
    );

    const seen = new Set<string>();
    const items: TapsiVendorRef[] = [];
    for (const card of results.flat()) {
      const code = card.vendorCode ? String(card.vendorCode).trim() : "";
      const title = card.title ? String(card.title).trim() : "";
      if (!code || !title || seen.has(code)) continue;
      seen.add(code);
      items.push({
        vendorCode: code,
        title,
        businessType,
        rating:
          typeof card.rate === "number" && card.rate > 0
            ? Number(card.rate.toFixed(1))
            : 4.3,
        etaMinutes:
          typeof card.eta === "number" && card.eta > 0 ? card.eta : undefined,
        deliveryFee:
          typeof card.deliveryPrice === "number" && card.deliveryPrice > 0
            ? card.deliveryPrice
            : undefined,
      });
    }

    cache.vendorLists[key] = { items, fetchedAt: Date.now() };
    return items;
  } catch {
    return [];
  }
}

function mapRestaurantToSearchItems(
  restaurant: CrawledRestaurant,
  vendorRef: TapsiVendorRef
): Omit<SearchedFoodItem, "score">[] {
  return (restaurant.menuItems || [])
    .filter(
      (item) =>
        item.name &&
        item.price > 0 &&
        typeof item.orderUrl === "string" &&
        /^https?:\/\//i.test(item.orderUrl)
    )
    .map((item) => {
      const cats = classifyFoodCategories(
        item.name,
        item.description || "",
        item.category,
        vendorRef.businessType
      );
      const section: SearchedFoodItem["section"] =
        vendorRef.businessType === 4 && item.category === "main"
          ? "dessert"
          : cats.includes("dessert") && item.category === "main"
            ? "dessert"
            : item.category;

      const resolvedImage =
        typeof item.image === "string" && /^https?:\/\//i.test(item.image)
          ? item.image
          : typeof restaurant.image === "string" &&
              /^https?:\/\//i.test(restaurant.image)
            ? restaurant.image
            : "";

      return {
        id: item.id,
        name: item.name,
        description: item.description || "",
        restaurant: restaurant.name,
        restaurantSlug: restaurant.slug,
        restaurantRating: restaurant.rating || vendorRef.rating,
        sourceLabel: restaurant.sourceLabel || "تپسی‌فود",
        price: item.price,
        originalPrice: item.originalPrice,
        discountPercentage: item.discountPercentage,
        rating: item.rating,
        section,
        categories: cats,
        image: resolvedImage,
        orderUrl: item.orderUrl,
        etaMinutes: restaurant.etaMinutes ?? vendorRef.etaMinutes,
        deliveryFee: restaurant.deliveryFee ?? vendorRef.deliveryFee,
        resultType: "dish",
      };
    });
}

async function fetchVendorMenu(
  ref: TapsiVendorRef,
  lat: number,
  lon: number
): Promise<Omit<SearchedFoodItem, "score">[]> {
  const cache = getCache();
  const cached = cache.vendorMenus[ref.vendorCode];
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.items;
  }

  try {
    const restaurant = await crawlTapsifoodVendorDetail(ref.vendorCode, {
      lat,
      lon,
    });
    if (!restaurant) {
      cache.vendorMenus[ref.vendorCode] = { items: [], fetchedAt: Date.now() };
      return [];
    }
    const items = mapRestaurantToSearchItems(restaurant, ref);
    cache.vendorMenus[ref.vendorCode] = { items, fetchedAt: Date.now() };
    return items;
  } catch {
    return [];
  }
}

function sortItems(items: SearchedFoodItem[], sortBy: SearchSortOption) {
  switch (sortBy) {
    case "cheapest":
      return [...items].sort((a, b) => a.price - b.price);
    case "expensive":
      return [...items].sort((a, b) => b.price - a.price);
    case "rating":
      return [...items].sort((a, b) => b.rating - a.rating || b.score - a.score);
    case "popular":
      return [...items].sort(
        (a, b) => b.restaurantRating - a.restaurantRating || b.rating - a.rating
      );
    case "discount":
      return [...items].sort(
        (a, b) =>
          (b.discountPercentage || 0) - (a.discountPercentage || 0) ||
          b.score - a.score
      );
    case "relevance":
    default:
      return [...items].sort((a, b) => b.score - a.score || b.rating - a.rating);
  }
}

async function fetchSnappfoodFallback(options: {
  lat: number;
  lon: number;
  normalizedQuery: string;
  queryTokens: string[];
  category: SearchFoodCategoryId;
  minRating: number;
  hasDiscount: boolean;
  vendorOffset: number;
  pageSize: number;
  sortBy: SearchSortOption;
}): Promise<{
  items: SearchedFoodItem[];
  nextVendorOffset: number;
  scannedVendors: number;
  totalVendors: number;
  hasMore: boolean;
}> {
  const {
    lat,
    lon,
    normalizedQuery,
    queryTokens,
    category,
    minRating,
    hasDiscount,
    vendorOffset,
    pageSize,
    sortBy,
  } = options;

  const sfPageSize = 24;
  const startPage = Math.floor(vendorOffset / sfPageSize);
  const filters = encodeURIComponent(JSON.stringify({ superType: [1] }));

  interface RawSfVendor {
    code?: string;
    vendorCode?: string;
    title?: string;
    description?: string;
    menuUrl?: string;
    area?: string;
    city?: string;
    address?: string;
    rating?: number;
    deliveryFee?: number;
    deliveryTime?: number;
    minOrder?: number;
    min_order?: number;
    backgroundImageCustom?: string;
    backgroundImage?: string;
    defLogo?: string;
    best_coupon?: string;
    has_coupon?: boolean;
    discountValueForView?: number;
  }

  let currentPage = startPage;
  let totalCount = 0;
  let fetchedVendors = vendorOffset;
  const matched: SearchedFoodItem[] = [];
  const seenIds = new Set<string>();
  const MAX_PAGES_PER_REQ = 3;

  for (let p = 0; p < MAX_PAGES_PER_REQ && matched.length < pageSize; p++) {
    const queryParam = normalizedQuery
      ? `&query=${encodeURIComponent(normalizedQuery)}`
      : "";
    const url = `https://snappfood.ir/search/api/v1/desktop/vendors-list?page=${currentPage}&page_size=${sfPageSize}&lat=${lat}&long=${lon}&filters=${filters}${queryParam}`;

    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0",
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(9000),
      cache: "no-store",
    });

    if (!res.ok) break;
    const payload = (await res.json()) as {
      data?: {
        count?: number;
        finalResult?: { type?: string; data?: RawSfVendor }[];
      };
    };

    totalCount = Number(payload.data?.count || totalCount || 0);
    const rawVendors = (payload.data?.finalResult || [])
      .filter((e) => e.type === "VENDOR" && (e.data?.vendorCode || e.data?.code))
      .map((e) => e.data as RawSfVendor);

    if (rawVendors.length === 0) break;

    currentPage++;
    fetchedVendors = Math.max(fetchedVendors + rawVendors.length, currentPage * sfPageSize);

    for (const v of rawVendors) {
      const code = String(v.vendorCode || v.code || "").trim();
      const title = String(v.title || "").trim();
      if (!code || !title || seenIds.has(`sf-${code}`)) continue;

      const desc = String(v.description || "").replace(/,/g, "، ").trim();
      const cats = classifyFoodCategories(title, desc, "main", 1);

      if (category !== "all" && !cats.includes(category)) {
        // Check keyword directly against vendor title & description as fallback
        const normText = normalizePersianText(`${title} ${desc}`);
        if (!CATEGORY_KEYWORDS[category].test(normText)) continue;
      }

      const sfRating = Number(v.rating || 0);
      const rating5 =
        sfRating > 5
          ? Number((sfRating / 2).toFixed(1))
          : sfRating > 0
            ? Number(sfRating.toFixed(1))
            : 4.3;

      if (minRating > 0 && rating5 < minRating) continue;

      const discountPct = Number(v.discountValueForView || 0);
      if (hasDiscount && !(discountPct > 0 || v.has_coupon)) continue;

      const image =
        (typeof v.backgroundImageCustom === "string" &&
        /^https?:\/\//i.test(v.backgroundImageCustom)
          ? v.backgroundImageCustom
          : "") ||
        (typeof v.backgroundImage === "string" &&
        /^https?:\/\//i.test(v.backgroundImage)
          ? v.backgroundImage
          : "") ||
        (typeof v.defLogo === "string" && /^https?:\/\//i.test(v.defLogo)
          ? v.defLogo
          : "");

      const slugSafe = title
        .toLowerCase()
        .replace(/[^a-z0-9\u0600-\u06FF]+/g, "_")
        .replace(/^_+|_+$/g, "");
      const orderUrl =
        typeof v.menuUrl === "string" && /^https?:\/\//i.test(v.menuUrl)
          ? v.menuUrl
          : `https://snappfood.ir/restaurant/menu/${encodeURIComponent(slugSafe || "vendor")}-r-${encodeURIComponent(code)}/`;

      const tempItem: Omit<SearchedFoodItem, "score"> = {
        id: `sf-${code}`,
        name: title,
        description: desc || v.address || "رستوران فعال در اسنپ‌فود",
        restaurant: v.area
          ? `${v.city ? `${v.city}، ` : ""}${v.area}`
          : v.city || "رستوران محلی",
        restaurantSlug: `sf-${code}`,
        restaurantRating: rating5,
        sourceLabel: "اسنپ‌فود",
        price:
          typeof v.minOrder === "number" && v.minOrder > 0
            ? v.minOrder
            : typeof v.min_order === "number" && v.min_order > 0
              ? v.min_order
              : 0,
        discountPercentage: discountPct > 0 ? Math.round(discountPct) : undefined,
        rating: rating5,
        section: "main",
        categories: cats,
        image,
        orderUrl,
        etaMinutes:
          typeof v.deliveryTime === "number" && v.deliveryTime > 0
            ? v.deliveryTime
            : undefined,
        deliveryFee:
          typeof v.deliveryFee === "number" && v.deliveryFee > 0
            ? v.deliveryFee
            : undefined,
        resultType: "restaurant",
      };

      const score = normalizedQuery
        ? computeItemScore(tempItem, normalizedQuery, queryTokens)
        : rating5 * 10;
      if (normalizedQuery && score < 0) continue;

      seenIds.add(tempItem.id);
      matched.push({ ...tempItem, score: Math.max(0, score) });
    }

    if (fetchedVendors >= totalCount) break;
  }

  const clampedScanned = totalCount > 0 ? Math.min(fetchedVendors, totalCount) : fetchedVendors;
  const hasMore = totalCount > 0 && clampedScanned < totalCount;

  return {
    items: sortItems(matched, sortBy),
    nextVendorOffset: clampedScanned,
    scannedVendors: clampedScanned,
    totalVendors: totalCount,
    hasMore,
  };
}

export async function GET(req: NextRequest) {
  try {
    const params = req.nextUrl.searchParams;
    const rawQuery = (params.get("q") || "").trim();
    const normalizedQuery = normalizePersianText(rawQuery);
    const queryTokens = normalizedQuery
      .split(" ")
      .filter((t) => t.length >= 2);

    const rawCategory = (params.get("category") || "all").toLowerCase();
    const category: SearchFoodCategoryId = VALID_CATEGORIES.has(
      rawCategory as SearchFoodCategoryId
    )
      ? (rawCategory as SearchFoodCategoryId)
      : "all";

    const latParam = Number(params.get("lat"));
    const lonParam = Number(params.get("lon"));
    const lat = Number.isFinite(latParam) && latParam > 20 && latParam < 45 ? latParam : DEFAULT_LOCATION.lat;
    const lon = Number.isFinite(lonParam) && lonParam > 40 && lonParam < 65 ? lonParam : DEFAULT_LOCATION.lon;

    const minPriceParam = Number(params.get("minPrice") || "0");
    const maxPriceParam = Number(params.get("maxPrice") || "0");
    const minRatingParam = Number(params.get("minRating") || "0");
    const minPrice = Number.isFinite(minPriceParam) && minPriceParam > 0 ? minPriceParam : 0;
    const maxPrice = Number.isFinite(maxPriceParam) && maxPriceParam > 0 ? maxPriceParam : 0;
    const minRating = Number.isFinite(minRatingParam) && minRatingParam > 0 ? minRatingParam : 0;
    const hasDiscount = params.get("hasDiscount") === "true";

    const sortBy = (params.get("sort") || "relevance") as SearchSortOption;
    const vendorOffsetParam = Number(params.get("vendorOffset") || "0");
    const vendorOffset =
      Number.isFinite(vendorOffsetParam) && vendorOffsetParam >= 0
        ? Math.floor(vendorOffsetParam)
        : 0;
    const pageSizeParam = Number(params.get("pageSize") || "16");
    const pageSize =
      Number.isFinite(pageSizeParam) && pageSizeParam >= 1
        ? Math.min(40, Math.floor(pageSizeParam))
        : 16;

    const businessTypes = getBusinessTypes(category, normalizedQuery);
    const listResults = await Promise.all(
      businessTypes.map((bt) => fetchVendorList(lat, lon, bt))
    );

    // Interleave across business types and deduplicate
    const combinedRefs: TapsiVendorRef[] = [];
    const seenCodes = new Set<string>();
    const maxLen = listResults.reduce((m, l) => Math.max(m, l.length), 0);
    for (let i = 0; i < maxLen; i++) {
      for (const list of listResults) {
        const ref = list[i];
        if (ref && !seenCodes.has(ref.vendorCode)) {
          seenCodes.add(ref.vendorCode);
          combinedRefs.push(ref);
        }
      }
    }

    let searchLat = lat;
    let searchLon = lon;
    let fallbackNotice: string | undefined;

    // If Tapsifood has zero coverage in this city, check Tapsifood's Tehran hub first
    // so users still get real food items with prices from Tapsifood.
    if (combinedRefs.length === 0) {
      const defaultLists = await Promise.all(
        businessTypes.map((bt) =>
          fetchVendorList(DEFAULT_LOCATION.lat, DEFAULT_LOCATION.lon, bt)
        )
      );
      const defaultMaxLen = defaultLists.reduce((m, l) => Math.max(m, l.length), 0);
      for (let i = 0; i < defaultMaxLen; i++) {
        for (const list of defaultLists) {
          const ref = list[i];
          if (ref && !seenCodes.has(ref.vendorCode)) {
            seenCodes.add(ref.vendorCode);
            combinedRefs.push(ref);
          }
        }
      }
      if (combinedRefs.length > 0) {
        searchLat = DEFAULT_LOCATION.lat;
        searchLon = DEFAULT_LOCATION.lon;
        fallbackNotice =
          "تپسی‌فود در این محدوده فعال نبود؛ آیتم‌های غذایی واقعی تپسی‌فود از تهران نمایش داده می‌شوند.";
      }
    }

    // Only fall back to Snappfood if Tapsifood itself is completely unavailable.
    if (combinedRefs.length === 0) {
      const sf = await fetchSnappfoodFallback({
        lat,
        lon,
        normalizedQuery,
        queryTokens,
        category,
        minRating,
        hasDiscount,
        vendorOffset,
        pageSize,
        sortBy,
      });

      return NextResponse.json({
        items: sf.items,
        query: rawQuery,
        category,
        lat,
        lon,
        vendorOffset,
        nextVendorOffset: sf.nextVendorOffset,
        scannedVendors: sf.scannedVendors,
        totalVendors: sf.totalVendors,
        hasMore: sf.hasMore,
        count: sf.items.length,
        sourceMode: "snappfood",
        fallbackNotice:
          "تپسی‌فود در این شهر فعال نیست؛ رستوران‌های واقعی اسنپ‌فود نمایش داده می‌شوند.",
      });
    }

    // Prioritize relevant vendors deterministically so pagination is stable
    const prioritizedRefs =
      normalizedQuery || category !== "all"
        ? [...combinedRefs]
            .map((ref, originalIndex) => ({
              ref,
              originalIndex,
              vScore: scoreVendorRelevance(ref.title, category, queryTokens),
            }))
            .sort(
              (a, b) => b.vScore - a.vScore || a.originalIndex - b.originalIndex
            )
            .map((entry) => entry.ref)
        : combinedRefs;

    const WAVE_SIZE = 6;
    const MAX_VENDORS_PER_REQUEST =
      normalizedQuery || category !== "all" ? 18 : 6;

    let cursor = vendorOffset;
    let scannedThisRequest = 0;
    const matched: SearchedFoodItem[] = [];
    const seenIds = new Set<string>();

    while (
      cursor < prioritizedRefs.length &&
      scannedThisRequest < MAX_VENDORS_PER_REQUEST &&
      matched.length < pageSize
    ) {
      const remainingBudget = MAX_VENDORS_PER_REQUEST - scannedThisRequest;
      const takeCount = Math.min(
        WAVE_SIZE,
        remainingBudget,
        prioritizedRefs.length - cursor
      );
      const batch = prioritizedRefs.slice(cursor, cursor + takeCount);
      cursor += takeCount;
      scannedThisRequest += takeCount;

      const batchMenus = await Promise.all(
        batch.map((ref) => fetchVendorMenu(ref, searchLat, searchLon))
      );

      // Interleave items across vendors for visual variety
      const maxMenuLen = batchMenus.reduce((m, b) => Math.max(m, b.length), 0);
      for (let i = 0; i < maxMenuLen; i++) {
        for (const menu of batchMenus) {
          const item = menu[i];
          if (!item || seenIds.has(item.id)) continue;

          if (category !== "all" && !item.categories.includes(category)) {
            continue;
          }
          if (minPrice > 0 && item.price < minPrice) continue;
          if (maxPrice > 0 && item.price > maxPrice) continue;
          if (minRating > 0 && item.rating < minRating) continue;
          if (hasDiscount && !(item.discountPercentage && item.discountPercentage > 0)) {
            continue;
          }

          const score = computeItemScore(item, normalizedQuery, queryTokens);
          if (score < 0) continue;

          seenIds.add(item.id);
          matched.push({ ...item, score });
        }
      }
    }

    const sortedItems = sortItems(matched, sortBy);
    const hasMore = cursor < prioritizedRefs.length;

    return NextResponse.json({
      items: sortedItems,
      query: rawQuery,
      category,
      lat: searchLat,
      lon: searchLon,
      vendorOffset,
      nextVendorOffset: cursor,
      scannedVendors: cursor,
      totalVendors: prioritizedRefs.length,
      hasMore,
      count: sortedItems.length,
      sourceMode: "tapsifood",
      ...(fallbackNotice ? { fallbackNotice } : {}),
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "خطا در جستجوی غذاها از کرالر",
      },
      { status: 500 }
    );
  }
}
