import { NextRequest, NextResponse } from "next/server";
import { crawlTapsifoodVendorDetail } from "../../../../lib/crawler/sources";
import type { CrawledRestaurant } from "../../../../lib/crawler/types";

export const dynamic = "force-dynamic";

export type RealMenuCategoryId =
  | "all"
  | "main"
  | "pizza"
  | "burger"
  | "pasta"
  | "dessert"
  | "drink"
  | "appetizer";

export interface RealMenuDish {
  id: string;
  name: string;
  description: string;
  restaurant: string;
  restaurantSlug: string;
  sourceLabel: string;
  price: number;
  originalPrice?: number;
  discountPercentage?: number;
  rating: number;
  section: "main" | "dessert" | "drink" | "appetizer";
  categories: Exclude<RealMenuCategoryId, "all">[];
  image: string;
  orderUrl: string;
}

const DEFAULT_LAT = 35.7575;
const DEFAULT_LON = 51.41;
const CACHE_TTL_MS = 10 * 60 * 1000;

interface TapsiVendorRef {
  vendorCode: string;
  title: string;
  businessType: number;
}

interface MenuCrawlerCache {
  vendorLists: Record<number, { items: TapsiVendorRef[]; fetchedAt: number }>;
  vendorMenus: Record<
    string,
    { dishes: RealMenuDish[]; fetchedAt: number }
  >;
}

const globalForMenu = globalThis as unknown as {
  __tarkhinehMenuCacheV3?: MenuCrawlerCache;
};

function getCache(): MenuCrawlerCache {
  if (!globalForMenu.__tarkhinehMenuCacheV3) {
    globalForMenu.__tarkhinehMenuCacheV3 = {
      vendorLists: {},
      vendorMenus: {},
    };
  }
  return globalForMenu.__tarkhinehMenuCacheV3;
}

function classifyDishCategories(
  name: string,
  section: "main" | "dessert" | "drink" | "appetizer",
  businessType?: number
): Exclude<RealMenuCategoryId, "all">[] {
  const cats = new Set<Exclude<RealMenuCategoryId, "all">>([section]);
  const n = name.toLowerCase();

  if (businessType === 4) cats.add("dessert");
  if (
    /کیک|شیرینی|دسر|باقلوا|بستنی|تارت|چیزکیک|تیرامیسو|دونات|کوکی|وافل|کروسان|پای|ژله|مافین|براونی|زولبیا|بامیه|نخودچی|کرم کارامل|پاناکوتا|شله زرد|فرنی/.test(
      n
    )
  ) {
    cats.add("dessert");
  }

  const isClearFood =
    /ساندویچ|پیتزا|برگر|کباب|چلو|پلو|خورشت|پاستا|لازانیا|بشقاب|پنینی|اسنک|کیک|شیرینی|دسر|سالاد|سوپ|املت|تست|وافل|کروسان|بستنی|گرانولا/.test(
      n
    );

  if (
    !isClearFood &&
    (section === "drink" ||
      (businessType === 7 && !/بستنی|وافل|کیک|شیرینی|معجون/.test(n)) ||
      /قهوه|اسپرسو|امریکانو|آمریکانو|لته|لاته|کاپوچینو|موکا|ماکیاتو|کورتادو|فلت ?وایت|آفوگاتو|ماچا|هات ?چاکلت|وایت ?چاکلت|چای|ماسالا|کرک|دمنوش|شیر ?عسل|شیر ?داغ|شیر ?زردچوبه|شیک|میلک ?شیک|آبمیوه|آب ?پرتقال|آب ?سیب|موهیتو|لیموناد|اسموتی|نوشابه|دوغ|دلستر|آب ?معدنی|آیس ?تی|آیس ?لته|آیس ?امریکانو|آیس ?کافی|ماکتیل|سردنوش|فراپ/.test(
        n
      ))
  ) {
    cats.add("drink");
  }
  if (/پیتزا|pizza/.test(n)) cats.add("pizza");
  if (/برگر|چیزبرگر|همبرگر|burger/.test(n)) cats.add("burger");
  if (/پاستا|لازانیا|فتوچینی|پِنِه|پنه|pasta/.test(n)) cats.add("pasta");
  if (
    /سالاد|پیش.?غذا|سوپ|سیب.?زمینی|قارچ سوخاری|پیاز سوخاری|نان سیر|زیتون|ماست|دیپ|حمص|کشک|بورک|اسپرینگ/.test(
      n
    ) &&
    !/پیتزا|برگر|کباب|ساندویچ|چلو|کمبو/.test(n)
  ) {
    cats.add("appetizer");
  }

  return Array.from(cats);
}

function mapRestaurantToDishes(
  restaurant: CrawledRestaurant,
  businessType?: number
): RealMenuDish[] {
  return (restaurant.menuItems || [])
    .filter(
      (item) =>
        item.name &&
        item.price > 0 &&
        typeof item.image === "string" &&
        /^https?:\/\//i.test(item.image) &&
        typeof item.orderUrl === "string" &&
        /^https?:\/\//i.test(item.orderUrl)
    )
    .map((item) => {
      const cats = classifyDishCategories(
        item.name,
        item.category,
        businessType
      );
      const section: RealMenuDish["section"] =
        businessType === 4 && item.category === "main"
          ? "dessert"
          : cats.includes("dessert") && item.category === "main"
            ? "dessert"
            : item.category;

      return {
        id: item.id,
        name: item.name,
        description: item.description,
        restaurant: restaurant.name,
        restaurantSlug: restaurant.slug,
        sourceLabel: restaurant.sourceLabel,
        price: item.price,
        originalPrice: item.originalPrice,
        discountPercentage: item.discountPercentage,
        rating: item.rating,
        section,
        categories: cats,
        image: item.image,
        orderUrl: item.orderUrl,
      };
    });
}

async function fetchTapsiVendorList(
  businessType: number
): Promise<TapsiVendorRef[]> {
  const cache = getCache();
  const cached = cache.vendorLists[businessType];
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.items;
  }

  try {
    const res = await fetch(
      `https://api.tapsi.food/v1/api/Vendor/list?latitude=${DEFAULT_LAT}&longitude=${DEFAULT_LON}&businessType=${businessType}&pageSize=24&pageNumber=0`,
      {
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" },
        signal: AbortSignal.timeout(8000),
        cache: "no-store",
      }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as {
      data?: { cards?: { vendorCode?: string; title?: string }[] };
    };
    const items = (data.data?.cards || [])
      .filter((c) => c.vendorCode && c.title)
      .map((c) => ({
        vendorCode: String(c.vendorCode),
        title: String(c.title),
        businessType,
      }));
    cache.vendorLists[businessType] = { items, fetchedAt: Date.now() };
    return items;
  } catch {
    return [];
  }
}

async function fetchTapsiVendorDishes(
  ref: TapsiVendorRef
): Promise<RealMenuDish[]> {
  const cache = getCache();
  const key = `${ref.vendorCode}`;
  const cached = cache.vendorMenus[key];
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.dishes;
  }

  try {
    const restaurant = await crawlTapsifoodVendorDetail(ref.vendorCode, {
      lat: DEFAULT_LAT,
      lon: DEFAULT_LON,
    });
    if (!restaurant) {
      cache.vendorMenus[key] = { dishes: [], fetchedAt: Date.now() };
      return [];
    }
    const dishes = mapRestaurantToDishes(restaurant, ref.businessType);
    cache.vendorMenus[key] = { dishes, fetchedAt: Date.now() };
    return dishes;
  } catch {
    return [];
  }
}

function getBusinessTypesForCategory(category: RealMenuCategoryId): number[] {
  switch (category) {
    case "dessert":
      return [4, 2, 7]; // قنادی/شیرینی + کافه + بستنی
    case "drink":
      return [2, 7]; // اول کافه‌های واقعی (قهوه، لته، کاپوچینو، هات‌چاکلت، شیک) + آبمیوه و بستنی
    case "all":
      return [1, 4, 2, 7]; // ترکیبی از همه
    default:
      return [1]; // رستوران‌ها
  }
}

function interleaveBuckets(buckets: RealMenuDish[][]): RealMenuDish[] {
  const out: RealMenuDish[] = [];
  const maxLen = buckets.reduce((m, b) => Math.max(m, b.length), 0);
  const seen = new Set<string>();
  for (let i = 0; i < maxLen; i++) {
    for (const bucket of buckets) {
      const item = bucket[i];
      if (item && !seen.has(item.id)) {
        seen.add(item.id);
        out.push(item);
      }
    }
  }
  return out;
}

export async function GET(req: NextRequest) {
  try {
    const categoryParam = (
      req.nextUrl.searchParams.get("category") || "all"
    ).toLowerCase() as RealMenuCategoryId;
    const pageParam = Number(req.nextUrl.searchParams.get("page") || "0");
    const pageSizeParam = Number(
      req.nextUrl.searchParams.get("pageSize") || "16"
    );

    const page = Number.isFinite(pageParam) && pageParam >= 0 ? pageParam : 0;
    const pageSize =
      Number.isFinite(pageSizeParam) && pageSizeParam >= 1
        ? Math.min(48, pageSizeParam)
        : 16;

    // 1. Fetch Tapsifood vendor lists for the target category in parallel
    const businessTypes = getBusinessTypesForCategory(categoryParam);
    const listResults = await Promise.all(
      businessTypes.map((bt) => fetchTapsiVendorList(bt))
    );

    // Build interleaved list of vendor refs
    const vendorRefs: TapsiVendorRef[] = [];
    const seenCodes = new Set<string>();
    const maxListLen = listResults.reduce((m, l) => Math.max(m, l.length), 0);
    for (let i = 0; i < maxListLen; i++) {
      for (const list of listResults) {
        const ref = list[i];
        if (ref && !seenCodes.has(ref.vendorCode)) {
          seenCodes.add(ref.vendorCode);
          vendorRefs.push(ref);
        }
      }
    }

    // 2. Fetch live menus from progressive Tapsifood vendor batches (append-only order!)
    const vendorsPerBatch = categoryParam === "all" ? 4 : 3;
    const targetVendorCount = Math.min(
      vendorRefs.length,
      (page + 1) * vendorsPerBatch
    );
    const selectedRefs = vendorRefs.slice(0, targetVendorCount);

    const tapsiBuckets = await Promise.all(
      selectedRefs.map((ref) => fetchTapsiVendorDishes(ref))
    );

    // 3. Build strictly append-only order from Tapsifood batches FIRST
    // because Tapsifood is the only platform that provides real per-product deep-links:
    // https://tapsi.food/vendor/{vendorCode}/product/{productId}
    // (Platform7 & Delino Vendo sites only expose a single-page branch menu URL.)
    const orderedDishes: RealMenuDish[] = [];
    const seenIds = new Set<string>();
    const appendUnique = (list: RealMenuDish[]) => {
      for (const dish of list) {
        if (!seenIds.has(dish.id)) {
          seenIds.add(dish.id);
          orderedDishes.push(dish);
        }
      }
    };

    for (let bStart = 0; bStart < tapsiBuckets.length; bStart += vendorsPerBatch) {
      const batch = tapsiBuckets.slice(bStart, bStart + vendorsPerBatch);
      appendUnique(interleaveBuckets(batch));
    }

    const filtered =
      categoryParam === "all"
        ? orderedDishes
        : orderedDishes.filter((d) => d.categories.includes(categoryParam));

    const start = page * pageSize;
    const pageItems = filtered.slice(start, start + pageSize);

    // Return 4 diverse items per section on overview "/branch-menu"
    const items =
      categoryParam === "all" && page === 0
        ? [
            ...orderedDishes.filter((d) => d.section === "main").slice(0, 4),
            ...orderedDishes.filter((d) => d.section === "appetizer").slice(0, 4),
            ...orderedDishes.filter((d) => d.section === "dessert").slice(0, 4),
            ...orderedDishes.filter((d) => d.section === "drink").slice(0, 4),
          ]
        : pageItems;

    const hasMore =
      categoryParam === "all"
        ? false
        : start + pageSize < filtered.length ||
          targetVendorCount < vendorRefs.length;

    return NextResponse.json({
      items,
      page,
      pageSize,
      total: filtered.length,
      hasMore,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "خطا در دریافت غذاهای واقعی از تپسی‌فود",
      },
      { status: 500 }
    );
  }
}
