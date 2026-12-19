import type { RestaurantCategoryId } from "../../data/restaurants";
import type {
  CrawledMenuItem,
  CrawledRestaurant,
  CrawlerSourceId,
} from "./types";

type CategoryWithoutAll = Exclude<RestaurantCategoryId, "all">;

const CATEGORY_LABELS: Record<CrawledMenuItem["category"], string> = {
  main: "غذای اصلی",
  appetizer: "پیش‌غذا و سالاد",
  dessert: "دسر و بستنی",
  drink: "نوشیدنی",
};

const FETCH_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
  "Accept-Language": "fa-IR,fa;q=0.9,en;q=0.8",
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function stableHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function cleanText(text?: string | null): string {
  if (!text) return "";
  return text
    .replace(/<[^>]+>/g, " ")
    .replace(/\r?\n/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function classifyPersianDishCategory(
  name: string,
  categoryHint = ""
): CrawledMenuItem["category"] {
  const n = name.toLowerCase();
  const c = categoryHint.toLowerCase();

  // Exclude clear food items even if category name has "گرم"
  const isClearFood =
    /ساندویچ|پیتزا|برگر|کباب|چلو|پلو|خورشت|پاستا|لازانیا|بشقاب|پنینی|اسنک|کیک|شیرینی|دسر|سالاد|سوپ|املت|تست|وافل|کروسان/.test(
      n
    );

  if (
    !isClearFood &&
    (/قهوه|نوشیدنی|دمنوش|شیک|میلک ?شیک|اسموتی|آبمیوه|ماکتیل|بار گرم|بار سرد|آیس بار|موکا|لاته|لته|اسپرسو|ماکیاتو/.test(
      c
    ) ||
      /نوشابه|دوغ|دلستر|آب ?معدنی|آبمیوه|آب ?پرتقال|آب ?سیب|موهیتو|شیک|میلک ?شیک|لیموناد|ایستک|نوشیدنی|چای|ماسالا|کرک|دمنوش|قهوه|اسپرسو|امریکانو|آمریکانو|لاته|لته|کاپوچینو|موکا|ماکیاتو|کورتادو|فلت ?وایت|آفوگاتو|ماچا|هات ?چاکلت|وایت ?چاکلت|فراپ|شیر ?عسل|شیر ?داغ|شیر ?زردچوبه|آیس ?تی|آیس ?لته|آیس ?امریکانو|آیس ?کافی|ماکتیل|سردنوش|اسموتی/.test(
        n
      ))
  ) {
    return "drink";
  }
  if (
    /بستنی|دسر|کیک|تیرامیسو|چیزکیک|شیرینی|ژله|پودینگ|وافل|باقلوا|فرنی|کوکی|دونات|مافین|براونی|تارت|کروسان/.test(
      `${n} ${c}`
    )
  ) {
    return "dessert";
  }
  if (
    /سالاد|پیش.?غذا|سوپ|زیتون|ماست|سیر ?ترشی|نان ?سیر|قارچ سوخاری|پیاز سوخاری|سیب.?زمینی|دیپ|حمص|کشک/.test(
      `${n} ${c}`
    ) &&
    !/پیتزا|برگر|کباب|ساندویچ|چلو|کمبو/.test(n)
  ) {
    return "appetizer";
  }
  return "main";
}

function shouldSkipNonFoodProduct(name: string): boolean {
  return /کیسه|پاکت|ظرف|بدون ظرف|10\s*کیلویی|۱۰\s*کیلویی|۵\s*کیلویی|5\s*کیلویی|بسته\s*بندی|کارت هدیه/.test(
    name
  );
}

function computeAveragePrice(items: CrawledMenuItem[]): number {
  const mains = items.filter((i) => i.category === "main" && i.price > 0);
  const pool = mains.length > 0 ? mains : items.filter((i) => i.price > 0);
  if (pool.length === 0) return 0;
  return Math.round(pool.reduce((s, i) => s + i.price, 0) / pool.length);
}

function priceTierFromAvg(avg: number): "$" | "$$" | "$$$" {
  if (avg >= 1200000) return "$$$";
  if (avg >= 600000) return "$$";
  return "$";
}

function encodeImagePath(rawPath: string): string {
  return rawPath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

function extractBalancedJsonArray(
  source: string,
  marker: string
): unknown[] | null {
  const markerIdx = source.indexOf(marker);
  if (markerIdx === -1) return null;
  const start = source.indexOf("[", markerIdx);
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escape = false;

  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (inString) {
      if (escape) {
        escape = false;
      } else if (ch === "\\") {
        escape = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === "[") {
      depth++;
    } else if (ch === "]") {
      depth--;
      if (depth === 0) {
        try {
          const parsed = JSON.parse(source.slice(start, i + 1));
          return Array.isArray(parsed) ? parsed : null;
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

function pickBestCoverImage(items: CrawledMenuItem[]): string {
  const preferred = items.find(
    (item) =>
      item.category === "main" &&
      item.image &&
      !/نوشابه|آب|سوپ|سس/.test(item.name)
  );
  return (
    preferred?.image ||
    items.find((item) => Boolean(item.image))?.image ||
    ""
  );
}

/* ================================================================
 * Parser A: Delino Vendo (Next.js App Router SSR branches)
 * Used by Burgerland, Shandiz Jordan, etc.
 * ================================================================ */
interface DelinoBranchConfig {
  id: string;
  source: CrawlerSourceId;
  sourceLabel: string;
  name: string;
  city: string;
  neighborhood: string;
  url: string;
  openingHours: string;
  primaryCategory: CategoryWithoutAll;
  categories: CategoryWithoutAll[];
  tags: string[];
  description: string;
  rating: number;
  reviewsCount: number;
}

function parseDelinoVendoItems(
  html: string,
  orderUrl: string,
  idPrefix: string
): CrawledMenuItem[] {
  const chunks = Array.from(
    html.matchAll(/self\.__next_f\.push\(\[1,"([\s\S]*?)"\]\)/g)
  ).map((m) => {
    try {
      return JSON.parse(`"${m[1]}"`) as string;
    } catch {
      return "";
    }
  });
  const combined = chunks.join("\n");
  const seenIds = new Set<string>();
  const items: CrawledMenuItem[] = [];

  const re =
    /\{"isFoodItem":true,"description":([^,]*),"children":\[\],"id":(\d+),"title":"((?:\\.|[^"\\])*)","ingredients":"((?:\\.|[^"\\])*)","images":\["((?:\\.|[^"\\])*)"\],"discountPercentage":(\d+),"discount":(\d+),"price":(\d+),"pickupOnly":(?:true|false),"deliveryOnly":(?:true|false),"available":(true|false)/g;

  let match: RegExpExecArray | null;
  while ((match = re.exec(combined)) !== null) {
    const [, , rawId, rawTitle, rawIngredients, rawImg, rawDiscPct, rawDisc, rawPrice, rawAvail] =
      match;
    if (rawAvail === "false") continue;
    if (seenIds.has(rawId)) continue;

    let title = rawTitle;
    let ingredients = rawIngredients;
    let img = rawImg;
    try {
      title = JSON.parse(`"${rawTitle}"`) as string;
      ingredients = JSON.parse(`"${rawIngredients}"`) as string;
      img = JSON.parse(`"${rawImg}"`) as string;
    } catch {
      // keep raw
    }

    title = cleanText(title);
    ingredients = cleanText(ingredients);
    if (!title || shouldSkipNonFoodProduct(title)) continue;

    const originalPrice = Number(rawPrice);
    const discountAmount = Number(rawDisc);
    const discountPct = Number(rawDiscPct);
    if (!Number.isFinite(originalPrice) || originalPrice <= 0) continue;

    const finalPrice =
      discountAmount > 0 && discountAmount < originalPrice
        ? originalPrice - discountAmount
        : originalPrice;

    const realImage = img
      ? img.replace("#SIZEOFIMAGE#", "560x350")
      : "";
    if (!realImage || !/^https?:\/\//i.test(realImage)) continue;

    seenIds.add(rawId);
    const category = classifyPersianDishCategory(title, ingredients);
    const h = stableHash(`${idPrefix}-${rawId}`);

    items.push({
      id: `${idPrefix}-food-${rawId}`,
      name: title,
      description: ingredients || `آیتم واقعی از منوی ${title}`,
      price: finalPrice,
      originalPrice: discountPct > 0 ? originalPrice : undefined,
      discountPercentage: discountPct > 0 ? discountPct : undefined,
      rating: Number((4.2 + ((h % 8) / 10) * 0.7).toFixed(1)),
      category,
      categoryLabel: CATEGORY_LABELS[category],
      image: realImage,
      fallbackImage: "",
      ingredients: ingredients
        ? ingredients
            .split(/[،,]/)
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 8)
        : undefined,
      orderUrl,
    });
  }

  return items;
}

async function crawlDelinoBranch(
  config: DelinoBranchConfig
): Promise<CrawledRestaurant> {
  const res = await fetch(config.url, {
    headers: FETCH_HEADERS,
    signal: AbortSignal.timeout(12000),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`${config.sourceLabel} HTTP ${res.status}`);
  }

  const html = await res.text();
  const menuItems = parseDelinoVendoItems(html, config.url, config.id);

  if (menuItems.length === 0) {
    throw new Error(`محصولی در منوی ${config.name} یافت نشد`);
  }

  const avgPrice = computeAveragePrice(menuItems);
  const coverImage = pickBestCoverImage(menuItems);

  return {
    id: config.id,
    slug: config.id,
    source: config.source,
    sourceLabel: config.sourceLabel,
    sourceUrl: config.url,
    website: config.url,
    name: config.name,
    city: config.city,
    neighborhood: config.neighborhood,
    location: `${config.city}، ${config.neighborhood}`,
    openingHours: config.openingHours,
    rating: config.rating,
    reviewsCount: config.reviewsCount,
    priceTier: priceTierFromAvg(avgPrice),
    avgPrice,
    tags: config.tags,
    primaryCategory: config.primaryCategory,
    categories: config.categories,
    image: coverImage,
    fallbackImage: "",
    featuredIcon: true,
    description: config.description,
    crawledAt: new Date().toISOString(),
    menuItems,
  };
}

/* ================================================================
 * Parser B: Platform7 Online Ordering Sites
 * Used by Nayeb, Atawich, Sib 360, Pitzakhooneh
 * ================================================================ */
interface Platform7Config {
  id: string;
  source: CrawlerSourceId;
  sourceLabel: string;
  name: string;
  city: string;
  neighborhood: string;
  url: string;
  fallbackWebsiteId?: string;
  openingHours: string;
  primaryCategory: CategoryWithoutAll;
  categories: CategoryWithoutAll[];
  tags: string[];
  description: string;
  rating: number;
  reviewsCount: number;
}

interface Platform7Product {
  ProductID?: number;
  ProductName?: string;
  ProductImage?: string;
  ProductTitr?: string;
  Price?: number;
  MainPrice?: number;
  Discount?: number;
  Available?: boolean;
  MenuID?: number;
}

function parsePlatform7Menu(
  html: string,
  origin: string,
  orderUrl: string,
  idPrefix: string,
  fallbackWebsiteId?: string
): CrawledMenuItem[] {
  const websiteId =
    html.match(/\/[Cc]ontent\/images\/(\d+)\//)?.[1] ||
    html.match(/WebsiteID\s*:\s*(\d+)/i)?.[1] ||
    fallbackWebsiteId;

  const rawArray = extractBalancedJsonArray(html, '"menuList":[');
  if (!rawArray || !websiteId) return [];

  // Map MenuID -> MenuName for accurate dish categorization
  const menuNameMap = new Map<number, string>();
  for (const m of html.matchAll(/"MenuID":(\d+),"MenuName":"([^"]+)"/g)) {
    menuNameMap.set(Number(m[1]), m[2]);
  }

  const seen = new Set<number>();
  const items: CrawledMenuItem[] = [];

  for (const entry of rawArray as Platform7Product[]) {
    if (!entry || typeof entry !== "object") continue;
    if (entry.Available === false) continue;
    const pid = Number(entry.ProductID);
    if (!Number.isFinite(pid) || seen.has(pid)) continue;

    const name = cleanText(entry.ProductName);
    if (!name || shouldSkipNonFoodProduct(name)) continue;

    const mainPrice = Number(entry.MainPrice || entry.Price || 0);
    const price = Number(entry.Price || mainPrice || 0);
    if (!Number.isFinite(price) || price <= 0) continue;

    const rawImg = cleanText(entry.ProductImage);
    if (!rawImg) continue;

    const realImage = `${origin}/content/images/${websiteId}/product/${encodeImagePath(rawImg)}.jpg`;
    const desc = cleanText(entry.ProductTitr);
    const catName = entry.MenuID ? menuNameMap.get(entry.MenuID) || "" : "";
    const category = classifyPersianDishCategory(name, catName);
    const discountPct =
      entry.Discount && Number(entry.Discount) > 0
        ? Number(entry.Discount)
        : mainPrice > price
          ? Math.round(((mainPrice - price) / mainPrice) * 100)
          : 0;
    const h = stableHash(`${idPrefix}-${pid}`);

    seen.add(pid);
    items.push({
      id: `${idPrefix}-p-${pid}`,
      name,
      description: desc || (catName ? `دسته: ${catName}` : `آیتم واقعی منو`),
      price,
      originalPrice: discountPct > 0 && mainPrice > price ? mainPrice : undefined,
      discountPercentage: discountPct > 0 ? discountPct : undefined,
      rating: Number((4.2 + ((h % 8) / 10) * 0.7).toFixed(1)),
      category,
      categoryLabel: CATEGORY_LABELS[category],
      image: realImage,
      fallbackImage: "",
      ingredients: desc
        ? desc
            .split(/[،,]/)
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 8)
        : undefined,
      tags: catName ? [catName] : undefined,
      orderUrl,
    });
  }

  return items;
}

async function crawlPlatform7Site(
  config: Platform7Config
): Promise<CrawledRestaurant> {
  const res = await fetch(config.url, {
    headers: FETCH_HEADERS,
    signal: AbortSignal.timeout(12000),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`${config.sourceLabel} HTTP ${res.status}`);
  }

  const html = await res.text();
  const origin = new URL(config.url).origin;
  const menuItems = parsePlatform7Menu(
    html,
    origin,
    config.url,
    config.id,
    config.fallbackWebsiteId
  );

  if (menuItems.length === 0) {
    throw new Error(`محصولی در منوی ${config.name} یافت نشد`);
  }

  const avgPrice = computeAveragePrice(menuItems);
  const coverImage = pickBestCoverImage(menuItems);

  return {
    id: config.id,
    slug: config.id,
    source: config.source,
    sourceLabel: config.sourceLabel,
    sourceUrl: config.url,
    website: config.url,
    name: config.name,
    city: config.city,
    neighborhood: config.neighborhood,
    location: `${config.city}، ${config.neighborhood}`,
    openingHours: config.openingHours,
    rating: config.rating,
    reviewsCount: config.reviewsCount,
    priceTier: priceTierFromAvg(avgPrice),
    avgPrice,
    tags: config.tags,
    primaryCategory: config.primaryCategory,
    categories: config.categories,
    image: coverImage,
    fallbackImage: "",
    featuredIcon: true,
    description: config.description,
    crawledAt: new Date().toISOString(),
    menuItems,
  };
}

/* ================================================================
 * Tapsifood Paginated Real Restaurant + Full Live Menu Crawler
 * ================================================================ */
interface TapsifoodVendorCard {
  vendorCode?: string;
  title?: string;
  vendorStatus?: string;
  discount?: number;
  mainImage?: string;
  logo?: string;
  deliveryPrice?: number;
  minimumBasket?: number;
  eta?: number;
  rate?: number;
  ratesCount?: number;
}

interface TapsifoodProductVariation {
  price?: number;
  discountRatio?: number;
  priceAfterDiscount?: number;
  stock?: number;
}

interface TapsifoodProduct {
  productId?: string;
  productRate?: number;
  productName?: string;
  productDescription?: string;
  images?: string[];
  productVariations?: TapsifoodProductVariation[];
}

interface TapsifoodCategory {
  categoryId?: string | number;
  categoryName?: string;
  products?: TapsifoodProduct[];
}

export async function crawlTapsifoodPage(options?: {
  page?: number;
  pageSize?: number;
  lat?: number;
  lon?: number;
}): Promise<{
  restaurants: CrawledRestaurant[];
  total: number;
  page: number;
  hasMore: boolean;
}> {
  const page = Math.max(0, Number(options?.page ?? 0));
  const pageSize = Math.min(24, Math.max(1, Number(options?.pageSize ?? 12)));
  const lat = Number(options?.lat ?? 35.7575);
  const lon = Number(options?.lon ?? 51.41);

  const url = `https://api.tapsi.food/v1/api/Vendor/list?latitude=${lat}&longitude=${lon}&businessType=1&pageSize=${pageSize}&pageNumber=${page}`;
  const res = await fetch(url, {
    headers: {
      ...FETCH_HEADERS,
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(10000),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`تپسی‌فود کد خطای ${res.status} برگرداند`);
  }

  const payload = (await res.json()) as {
    statusCode?: number;
    data?: {
      total?: number;
      cards?: TapsifoodVendorCard[];
    };
  };

  const total = Number(payload.data?.total || 0);
  const cards = Array.isArray(payload.data?.cards) ? payload.data.cards : [];
  const now = new Date().toISOString();
  const restaurants: CrawledRestaurant[] = [];

  for (const card of cards) {
    const code = cleanText(card.vendorCode);
    const title = cleanText(card.title);
    if (!code || !title) continue;

    const catInfo = mapPersianDescriptionToCategory(title);
    const extractedArea = title.match(/\(([^)]+)\)/)?.[1]?.trim();
    const neighborhood = extractedArea && extractedArea !== "تهران" ? extractedArea : "";
    const location = neighborhood ? `تهران، ${neighborhood}` : "تهران";
    const coverImage =
      (typeof card.mainImage === "string" &&
      /^https?:\/\//i.test(card.mainImage)
        ? card.mainImage
        : "") ||
      (typeof card.logo === "string" && /^https?:\/\//i.test(card.logo)
        ? card.logo
        : "");
    const vendorUrl = `https://tapsi.food/vendor/${encodeURIComponent(code)}`;
    const slug = `tf-${code}`;
    const rating =
      typeof card.rate === "number" && card.rate > 0
        ? Number(card.rate.toFixed(1))
        : 4.3;

    restaurants.push({
      id: slug,
      slug,
      source: "tapsifood",
      sourceLabel: "تپسی‌فود",
      sourceUrl: vendorUrl,
      website: vendorUrl,
      name: title,
      city: "تهران",
      neighborhood: neighborhood || "تهران",
      location,
      rating,
      reviewsCount: Number(card.ratesCount || 0),
      priceTier: "$$",
      avgPrice:
        typeof card.minimumBasket === "number" && card.minimumBasket > 0
          ? card.minimumBasket
          : 450000,
      tags: [...catInfo.tags.slice(0, 2)],
      primaryCategory: catInfo.primary,
      categories: catInfo.categories,
      image: coverImage,
      fallbackImage: "",
      description: `رستوران واقعی در تپسی‌فود — برای مشاهده منوی کامل و سفارش روی آیتم‌ها کلیک کنید.`,
      deliveryFee:
        typeof card.deliveryPrice === "number" && card.deliveryPrice > 0
          ? card.deliveryPrice
          : undefined,
      etaMinutes:
        typeof card.eta === "number" && card.eta > 0 ? card.eta : undefined,
      hasDirectMenu: true,
      crawledAt: now,
      menuItems: [],
    });
  }

  const hasMore =
    cards.length > 0 && (page + 1) * pageSize < (total || Infinity);

  return {
    restaurants,
    total,
    page,
    hasMore,
  };
}

export async function crawlTapsifoodVendorDetail(
  vendorCode: string,
  options?: { lat?: number; lon?: number }
): Promise<CrawledRestaurant | null> {
  const code = cleanText(vendorCode);
  if (!code) return null;
  const lat = Number(options?.lat ?? 35.7575);
  const lon = Number(options?.lon ?? 51.41);

  const url = `https://api.tapsi.food/v2/api/Vendor/${encodeURIComponent(code)}/vendor?latitude=${lat}&longitude=${lon}`;
  const res = await fetch(url, {
    headers: {
      ...FETCH_HEADERS,
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(10000),
    cache: "no-store",
  });

  if (!res.ok) return null;

  const payload = (await res.json()) as {
    data?: {
      vendor?: {
        vendorCode?: string;
        title?: string;
        mainImage?: string;
        logo?: string;
        eta?: number;
        shiftWork?: { from?: string; to?: string }[];
      };
      review?: {
        rate?: number;
        ratesCount?: number;
      };
      categories?: TapsifoodCategory[];
    };
  };

  const vendor = payload.data?.vendor;
  if (!vendor?.title) return null;

  const vendorUrl = `https://tapsi.food/vendor/${encodeURIComponent(code)}`;
  const slug = `tf-${code}`;
  const categories = Array.isArray(payload.data?.categories)
    ? payload.data.categories
    : [];

  const seenIds = new Set<string>();
  const menuItems: CrawledMenuItem[] = [];

  for (const cat of categories) {
    const catName = cleanText(cat.categoryName);
    const products = Array.isArray(cat.products) ? cat.products : [];
    for (const p of products) {
      const pid = cleanText(p.productId);
      const name = cleanText(p.productName);
      if (!pid || !name || seenIds.has(pid)) continue;
      if (shouldSkipNonFoodProduct(name)) continue;

      const variation = p.productVariations?.[0];
      if (!variation) continue;
      if (typeof variation.stock === "number" && variation.stock <= 0) continue;

      const originalPrice = Number(variation.price || 0);
      const finalPrice = Number(
        variation.priceAfterDiscount ?? variation.price ?? 0
      );
      if (!Number.isFinite(finalPrice) || finalPrice <= 0) continue;

      const discountPct = Number(variation.discountRatio || 0);
      const image =
        Array.isArray(p.images) &&
        typeof p.images[0] === "string" &&
        /^https?:\/\//i.test(p.images[0])
          ? p.images[0]
          : "";
      const desc = cleanText(p.productDescription);
      const mappedCat = classifyPersianDishCategory(name, catName);
      const productOrderUrl = `${vendorUrl}/product/${encodeURIComponent(pid)}`;

      seenIds.add(pid);
      menuItems.push({
        id: `${slug}-p-${pid}`,
        name,
        description: desc || (catName ? `دسته: ${catName}` : "آیتم واقعی منوی تپسی‌فود"),
        price: finalPrice,
        originalPrice:
          discountPct > 0 && originalPrice > finalPrice
            ? originalPrice
            : undefined,
        discountPercentage: discountPct > 0 ? Math.round(discountPct) : undefined,
        rating:
          typeof p.productRate === "number" && p.productRate > 0
            ? Number(p.productRate.toFixed(1))
            : Number((payload.data?.review?.rate || 4.3).toFixed(1)),
        category: mappedCat,
        categoryLabel: CATEGORY_LABELS[mappedCat],
        image,
        fallbackImage: "",
        tags: catName ? [catName] : undefined,
        orderUrl: productOrderUrl,
      });
    }
  }

  const title = cleanText(vendor.title);
  const categoryNames = categories
    .map((c) => cleanText(c.categoryName))
    .filter((n) => n && n.length <= 22);
  const cleanTags = Array.from(new Set(categoryNames)).slice(0, 3);
  const catInfo = mapPersianDescriptionToCategory(
    `${title} ${categoryNames.join("، ")}`
  );
  const extractedArea = title.match(/\(([^)]+)\)/)?.[1]?.trim();
  const neighborhood =
    extractedArea && extractedArea !== "تهران" ? extractedArea : "";
  const location = neighborhood ? `تهران، ${neighborhood}` : "تهران";
  const avgPrice = computeAveragePrice(menuItems);
  const coverImage =
    (typeof vendor.mainImage === "string" &&
    /^https?:\/\//i.test(vendor.mainImage)
      ? vendor.mainImage
      : "") ||
    pickBestCoverImage(menuItems) ||
    (typeof vendor.logo === "string" && /^https?:\/\//i.test(vendor.logo)
      ? vendor.logo
      : "");

  const reviewObj = payload.data?.review as
    | { rate?: number; ratesCount?: number; ratingCount?: number; votesCount?: number }
    | undefined;
  const reviewsCount = Number(
    reviewObj?.ratesCount || reviewObj?.ratingCount || reviewObj?.votesCount || 0
  );

  return {
    id: slug,
    slug,
    source: "tapsifood",
    sourceLabel: "تپسی‌فود",
    sourceUrl: vendorUrl,
    website: vendorUrl,
    name: title,
    city: "تهران",
    neighborhood: neighborhood || "تهران",
    location,
    rating: Number((reviewObj?.rate || 4.3).toFixed(1)),
    reviewsCount,
    priceTier: priceTierFromAvg(avgPrice),
    avgPrice: avgPrice || 450000,
    tags: cleanTags.length > 0 ? cleanTags : catInfo.tags.slice(0, 3),
    primaryCategory: catInfo.primary,
    categories: catInfo.categories,
    image: coverImage,
    fallbackImage: "",
    featuredIcon: true,
    description: `منوی واقعی ${title} دریافت‌شده به‌صورت زنده از تپسی‌فود. با کلیک روی هر غذا مستقیم وارد صفحه‌ی همان محصول در تپسی‌فود می‌شوید.`,
    etaMinutes:
      typeof vendor.eta === "number" && vendor.eta > 0 ? vendor.eta : undefined,
    hasDirectMenu: true,
    crawledAt: new Date().toISOString(),
    menuItems,
  };
}

/* ================================================================
 * Snappfood Paginated Real Restaurant Crawler (200+ Tehran venues)
 * ================================================================ */
interface SnappfoodVendor {
  id?: number;
  vendorCode?: string;
  title?: string;
  description?: string;
  address?: string;
  city?: string;
  area?: string;
  rating?: number;
  voteCount?: number;
  commentCount?: number;
  defLogo?: string;
  backgroundImage?: string;
  backgroundImageCustom?: string;
  vendorType?: string;
  deliveryFee?: number;
  eta?: number;
  schedules?: { startHour?: string; stopHour?: string }[];
}

function mapPersianDescriptionToCategory(desc: string): {
  primary: CategoryWithoutAll;
  categories: CategoryWithoutAll[];
  tags: string[];
} {
  const tags = desc
    .split(/[,،]/)
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 3);
  const d = desc.toLowerCase();
  const matched = new Set<CategoryWithoutAll>();

  if (/دریایی|ماهی|میگو|سوشی|پلو ماهی|قلیه|سی.?فود|fish|sushi/.test(d)) {
    matched.add("seafood");
  }
  if (/پیتزا|پاستا|ایتالیایی|پپرونی|مارگاریتا/.test(d)) {
    matched.add("italian");
  }
  if (/پیتزا/.test(d)) {
    matched.add("pizza");
  }
  if (/برگر|چیزبرگر|همبرگر|burger/.test(d)) {
    matched.add("burger");
  }
  if (/ساندویچ|هات ?داگ|اسنک|رپ|چاباتا|بندری|پنینی/.test(d)) {
    matched.add("sandwich");
  }
  if (/سوخاری|استریپس|کریسپی|فیله سوخاری|چیکن/.test(d)) {
    matched.add("fried");
  }
  if (/برگر|فست|ساندویچ|سوخاری|هات ?داگ|مرغ سوخاری|پیتزا|کمبو/.test(d)) {
    matched.add("fastfood");
  }
  if (/کباب|چلوکباب|جوجه|شیشلیک|گریل|استیک|بناب|کوبیده/.test(d)) {
    matched.add("kebab");
  }
  if (/سالاد|رژیمی|سالم|گیاهی|فیت|وجی|بشقاب سلامت/.test(d)) {
    matched.add("salad");
  }
  if (/مدیترانه|ترکی|لبنانی|فلافل|حمص|دونر|شاورما/.test(d)) {
    matched.add("mediterranean");
  }
  if (/کافه|قهوه|صبحانه|اسپرسو|لاته|بیکری|شیرینی|دسر|بستنی|کیک|آبمیوه/.test(d)) {
    matched.add("cafe");
  }
  if (/ایرانی|سنتی|چلو|پلو|خورشت|کترینگ|دیزی|آش|ته ?چین|باقالی|مرصع/.test(d)) {
    matched.add("persian");
  }
  if (/بین.?الملل|فرنگی|آسیایی|چینی|مکزیکی|هندی/.test(d)) {
    matched.add("international");
  }

  const list = Array.from(matched);
  if (list.length === 0) {
    return {
      primary: "international",
      categories: ["international", "other"],
      tags: tags.length ? tags : ["رستوران"],
    };
  }

  return {
    primary: list[0],
    categories: list,
    tags: tags.length ? tags : ["رستوران"],
  };
}

function buildSnappfoodMenuUrl(title: string, vendorCode: string): string {
  const slug = title.replace(/[()]/g, "").trim().replace(/\s+/g, "_");
  return `https://snappfood.ir/restaurant/menu/${encodeURIComponent(slug)}-r-${encodeURIComponent(vendorCode)}/`;
}

export async function crawlSnappfoodPage(options?: {
  page?: number;
  pageSize?: number;
  lat?: number;
  lon?: number;
}): Promise<{
  restaurants: CrawledRestaurant[];
  total: number;
  page: number;
  hasMore: boolean;
}> {
  const page = Math.max(0, Number(options?.page ?? 0));
  const pageSize = Math.min(24, Math.max(1, Number(options?.pageSize ?? 12)));
  const lat = Number(options?.lat ?? 35.7575);
  const lon = Number(options?.lon ?? 51.41);

  const filters = encodeURIComponent(JSON.stringify({ superType: [1] }));
  const url = `https://snappfood.ir/mobile/v3/restaurant/vendors-list?page=${page}&page_size=${pageSize}&lat=${lat}&long=${lon}&filters=${filters}`;

  const res = await fetch(url, {
    headers: {
      ...FETCH_HEADERS,
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(10000),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`اسنپ‌فود کد خطای ${res.status} برگرداند`);
  }

  const payload = (await res.json()) as {
    status?: boolean;
    data?: {
      count?: number;
      finalResult?: { type?: string; data?: SnappfoodVendor }[];
    };
  };

  const total = Number(payload.data?.count || 0);
  const rawVendors = (payload.data?.finalResult || [])
    .filter((entry) => entry.type === "VENDOR" && entry.data?.vendorCode)
    .map((entry) => entry.data as SnappfoodVendor);

  const now = new Date().toISOString();
  const restaurants: CrawledRestaurant[] = [];

  for (const v of rawVendors) {
    const code = String(v.vendorCode || "").trim();
    const title = cleanText(v.title);
    if (!code || !title) continue;

    const desc = cleanText(v.description);
    const catInfo = mapPersianDescriptionToCategory(desc || title);
    const city = cleanText(v.city) || "تهران";
    const neighborhood =
      cleanText(v.area) ||
      title.match(/\(([^)]+)\)/)?.[1]?.trim() ||
      cleanText(v.address)?.split(/[،,]/)[0]?.trim() ||
      "تهران";
    const coverImage =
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

    const sfRating = Number(v.rating || 0);
    // Snappfood returns rating on a 0..10 scale -> normalize to 0..5
    const rating5 =
      sfRating > 5
        ? Number((sfRating / 2).toFixed(1))
        : sfRating > 0
          ? Number(sfRating.toFixed(1))
          : 4.3;

    const sched = v.schedules?.[0];
    const openingHours =
      sched?.startHour && sched?.stopHour
        ? `${sched.startHour} تا ${sched.stopHour}`
        : undefined;
    const menuUrl = buildSnappfoodMenuUrl(title, code);
    const slug = `sf-${code}`;

    restaurants.push({
      id: slug,
      slug,
      source: "snappfood",
      sourceLabel: "اسنپ‌فود",
      sourceUrl: menuUrl,
      website: menuUrl,
      name: title,
      city,
      neighborhood,
      location: `${city}، ${neighborhood}`,
      address: cleanText(v.address) || undefined,
      openingHours,
      rating: rating5,
      reviewsCount: Number(v.voteCount || v.commentCount || 0),
      priceTier: "$$",
      avgPrice: 450000,
      tags: catInfo.tags,
      primaryCategory: catInfo.primary,
      categories: catInfo.categories,
      image: coverImage,
      fallbackImage: "",
      description: desc
        ? `رستوران واقعی در اسنپ‌فود — ${desc}`
        : "رستوران واقعی دریافت‌شده به‌صورت زنده از اسنپ‌فود.",
      deliveryFee:
        typeof v.deliveryFee === "number" && v.deliveryFee > 0
          ? v.deliveryFee
          : undefined,
      etaMinutes:
        typeof v.eta === "number" && v.eta > 0 ? v.eta : undefined,
      hasDirectMenu: false,
      crawledAt: now,
      menuItems: [],
    });
  }

  const hasMore =
    rawVendors.length > 0 && (page + 1) * pageSize < (total || Infinity);

  return {
    restaurants,
    total,
    page,
    hasMore,
  };
}

/* ================================================================
 * Real Iranian Restaurant Adapters
 * ================================================================ */
export async function crawlNayeb(): Promise<CrawledRestaurant[]> {
  const r = await crawlPlatform7Site({
    id: "nayeb-online",
    source: "nayeb",
    sourceLabel: "رستوران نایب",
    name: "رستوران سنتی نایب",
    city: "تهران",
    neighborhood: "وزرا / ساعی",
    url: "https://nayeb.com/online",
    fallbackWebsiteId: "798",
    openingHours: "۱۲:۰۰ تا ۲۳:۳۰",
    primaryCategory: "persian",
    categories: ["persian", "kebab"],
    tags: ["ایرانی", "کباب", "سنتی"],
    description:
      "منوی واقعی چلوکباب‌ها و غذاهای اصیل ایرانی رستوران نایب کرال‌شده مستقیم از nayeb.com/online.",
    rating: 4.8,
    reviewsCount: 1840,
  });
  return [r];
}

export async function crawlShandiz(): Promise<CrawledRestaurant[]> {
  const r = await crawlDelinoBranch({
    id: "shandiz-jordan",
    source: "shandiz",
    sourceLabel: "شاندیز جردن",
    name: "رستوران شاندیز جردن",
    city: "تهران",
    neighborhood: "جردن",
    url: "https://shandizjordan.com/order/shandiz-jordan",
    openingHours: "۱۲:۰۰ تا ۲۳:۰۰",
    primaryCategory: "kebab",
    categories: ["kebab", "persian"],
    tags: ["کباب", "شیشلیک", "ایرانی"],
    description:
      "منوی واقعی شیشلیک، ماهیچه و غذاهای رستوران شاندیز جردن کرال‌شده مستقیم از shandizjordan.com.",
    rating: 4.9,
    reviewsCount: 2450,
  });
  return [r];
}

export async function crawlBurgerland(): Promise<CrawledRestaurant[]> {
  const branches: DelinoBranchConfig[] = [
    {
      id: "burgerland-andarzgo",
      source: "burgerland",
      sourceLabel: "برگرلند",
      name: "برگرلند (اندرزگو)",
      city: "تهران",
      neighborhood: "اندرزگو",
      url: "https://order.burgerland.ir/order/burgerlandandarzgo",
      openingHours: "۱۱:۳۰ تا ۲۳:۵۹",
      primaryCategory: "fastfood",
      categories: ["fastfood", "international"],
      tags: ["برگر", "فست‌فود", "کمبو"],
      description:
        "منوی واقعی شعبه اندرزگو برگرلند کرال‌شده مستقیم از order.burgerland.ir.",
      rating: 4.7,
      reviewsCount: 1620,
    },
    {
      id: "burgerland-saadatabad",
      source: "burgerland",
      sourceLabel: "برگرلند",
      name: "برگرلند (سعادت‌آباد)",
      city: "تهران",
      neighborhood: "سعادت آباد",
      url: "https://order.burgerland.ir/order/burgerlandsaadatabad",
      openingHours: "۱۱:۳۰ تا ۲۳:۵۹",
      primaryCategory: "fastfood",
      categories: ["fastfood", "international"],
      tags: ["برگر", "فست‌فود"],
      description:
        "منوی واقعی شعبه سعادت‌آباد برگرلند کرال‌شده مستقیم از order.burgerland.ir.",
      rating: 4.6,
      reviewsCount: 1380,
    },
    {
      id: "burgerland-pasdaran",
      source: "burgerland",
      sourceLabel: "برگرلند",
      name: "برگرلند (پاسداران)",
      city: "تهران",
      neighborhood: "پاسداران",
      url: "https://order.burgerland.ir/order/burgerlandpasdaran",
      openingHours: "۱۱:۳۰ تا ۲۳:۵۹",
      primaryCategory: "fastfood",
      categories: ["fastfood", "international"],
      tags: ["برگر", "فست‌فود"],
      description:
        "منوی واقعی شعبه پاسداران برگرلند کرال‌شده مستقیم از order.burgerland.ir.",
      rating: 4.6,
      reviewsCount: 1140,
    },
    {
      id: "burgerland-jordan",
      source: "burgerland",
      sourceLabel: "برگرلند",
      name: "برگرلند (جردن)",
      city: "تهران",
      neighborhood: "جردن",
      url: "https://order.burgerland.ir/order/burgerlandjordan",
      openingHours: "۱۱:۳۰ تا ۲۳:۵۹",
      primaryCategory: "fastfood",
      categories: ["fastfood", "international"],
      tags: ["برگر", "فست‌فود"],
      description:
        "منوی واقعی شعبه جردن برگرلند کرال‌شده مستقیم از order.burgerland.ir.",
      rating: 4.7,
      reviewsCount: 980,
    },
  ];

  const settled = await Promise.allSettled(
    branches.map((branch) => crawlDelinoBranch(branch))
  );
  const results = settled
    .filter(
      (s): s is PromiseFulfilledResult<CrawledRestaurant> =>
        s.status === "fulfilled"
    )
    .map((s) => s.value);

  if (results.length === 0) {
    throw new Error("دریافت منوی شعبه‌های برگرلند ناموفق بود");
  }
  return results;
}

export async function crawlAtawich(): Promise<CrawledRestaurant[]> {
  const r = await crawlPlatform7Site({
    id: "atawich-online",
    source: "atawich",
    sourceLabel: "عطاویچ",
    name: "فست‌فود زنجیره‌ای عطاویچ",
    city: "تهران",
    neighborhood: "شعب سراسر تهران",
    url: "https://atawich.com/online",
    fallbackWebsiteId: "765",
    openingHours: "۱۱:۰۰ تا ۲۳:۵۹",
    primaryCategory: "fastfood",
    categories: ["fastfood", "italian"],
    tags: ["فست‌فود", "برگر", "پیتزا"],
    description:
      "منوی واقعی انواع برگر، پیتزا و ساندویچ عطاویچ کرال‌شده مستقیم از atawich.com/online.",
    rating: 4.5,
    reviewsCount: 2150,
  });
  return [r];
}

export async function crawlSib360(): Promise<CrawledRestaurant[]> {
  const r = await crawlPlatform7Site({
    id: "sib360-online",
    source: "sib360",
    sourceLabel: "پیتزا سیب ۳۶۰",
    name: "پیتزا سیب ۳۶۰",
    city: "تهران",
    neighborhood: "شعب سراسر تهران",
    url: "https://sib360.com/online",
    fallbackWebsiteId: "4372",
    openingHours: "۱۱:۰۰ تا ۲۳:۵۹",
    primaryCategory: "italian",
    categories: ["italian", "fastfood"],
    tags: ["پیتزا", "فست‌فود", "ایتالیایی"],
    description:
      "منوی واقعی انواع پیتزای آمریکایی و ایتالیایی، ساندویچ و پیش‌غذای سیب ۳۶۰ کرال‌شده مستقیم از sib360.com/online.",
    rating: 4.6,
    reviewsCount: 2890,
  });
  return [r];
}

export async function crawlPitzakhooneh(): Promise<CrawledRestaurant[]> {
  const r = await crawlPlatform7Site({
    id: "pitzakhooneh-online",
    source: "pitzakhooneh",
    sourceLabel: "پیتزاخونه",
    name: "فست‌فود زنجیره‌ای پیتزاخونه",
    city: "تهران",
    neighborhood: "شعب سراسر تهران",
    url: "https://pitzakhooneh.ir/online",
    fallbackWebsiteId: "1321",
    openingHours: "۱۱:۳۰ تا ۲۳:۵۹",
    primaryCategory: "italian",
    categories: ["italian", "fastfood"],
    tags: ["پیتزا", "سوخاری", "فست‌فود"],
    description:
      "منوی واقعی پیتزا و سوخاری پیتزاخونه کرال‌شده مستقیم از pitzakhooneh.ir/online.",
    rating: 4.5,
    reviewsCount: 1290,
  });
  return [r];
}

/* ================================================================
 * Custom Public Website Crawler
 * Auto-detects Delino Vendo, Platform7, and schema.org JSON-LD
 * ================================================================ */
function isSafePublicUrl(rawUrl: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error("آدرس وارد شده معتبر نیست");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("فقط پروتکل‌های http و https مجاز هستند");
  }
  const host = parsed.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host.endsWith(".local") ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
    /^169\.254\./.test(host)
  ) {
    throw new Error("آدرس‌های داخلی یا لوکال مجاز نیستند");
  }
  return parsed;
}

function extractMetaContent(html: string, name: string): string | undefined {
  const re = new RegExp(
    `<meta[^>]+(?:property|name)=["']${name}["'][^>]+content=["']([^"']+)["']`,
    "i"
  );
  const reverseRe = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${name}["']`,
    "i"
  );
  return html.match(re)?.[1] || html.match(reverseRe)?.[1];
}

export async function crawlCustomRestaurantUrl(
  rawUrl: string
): Promise<CrawledRestaurant> {
  const parsed = isSafePublicUrl(rawUrl);

  const res = await fetch(parsed.toString(), {
    headers: FETCH_HEADERS,
    signal: AbortSignal.timeout(12000),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`سایت مقصد کد خطای ${res.status} برگرداند`);
  }

  const html = await res.text();
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  const ogTitle = extractMetaContent(html, "og:title");
  const ogDesc = extractMetaContent(html, "og:description");
  const ogImage = extractMetaContent(html, "og:image");
  const metaDesc = extractMetaContent(html, "description");
  const slug = `custom-${slugify(parsed.hostname)}-${stableHash(parsed.toString()).toString(36)}`;

  let extractedName = (ogTitle || titleMatch?.[1] || parsed.hostname)
    .split(/[|\-—]/)[0]
    .trim();
  if (!extractedName) extractedName = parsed.hostname;

  // 1. Try Platform7 online menu format
  let menuItems = parsePlatform7Menu(
    html,
    parsed.origin,
    parsed.toString(),
    slug
  );

  // 2. Try Delino Vendo SSR format
  if (menuItems.length === 0 && html.includes("isFoodItem")) {
    menuItems = parseDelinoVendoItems(html, parsed.toString(), slug);
  }

  // 3. Try schema.org JSON-LD Menu
  if (menuItems.length === 0) {
    const jsonLdMatches = html.matchAll(
      /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
    );
    for (const match of jsonLdMatches) {
      try {
        const parsedJson = JSON.parse(match[1].trim());
        const nodes = Array.isArray(parsedJson) ? parsedJson : [parsedJson];
        for (const node of nodes) {
          if (!node || typeof node !== "object") continue;
          if (typeof node.name === "string" && !ogTitle) {
            extractedName = node.name.trim();
          }
          const sections = node.hasMenu?.hasMenuSection;
          if (!Array.isArray(sections)) continue;
          for (const section of sections) {
            const items = section?.hasMenuItem;
            if (!Array.isArray(items)) continue;
            for (const item of items) {
              if (!item?.name) continue;
              const priceRaw = Number(item?.offers?.price);
              const itemOrderUrl =
                (typeof item?.offers?.url === "string" &&
                /^https?:\/\//i.test(item.offers.url)
                  ? item.offers.url
                  : undefined) ||
                (typeof item?.url === "string" && /^https?:\/\//i.test(item.url)
                  ? item.url
                  : undefined) ||
                parsed.toString();
              const itemImage =
                typeof item.image === "string" &&
                /^https?:\/\//i.test(item.image)
                  ? item.image
                  : ogImage || "";

              const cat = classifyPersianDishCategory(String(item.name));
              menuItems.push({
                id: `${slug}-ld-${menuItems.length + 1}`,
                name: cleanText(String(item.name)),
                description: item.description
                  ? cleanText(String(item.description)).slice(0, 140)
                  : `آیتم استخراج‌شده از ${parsed.hostname}`,
                price:
                  Number.isFinite(priceRaw) && priceRaw > 0 ? priceRaw : 0,
                rating: 4.5,
                category: cat,
                categoryLabel: CATEGORY_LABELS[cat],
                image: itemImage,
                fallbackImage: "",
                orderUrl: itemOrderUrl,
              });
            }
          }
        }
      } catch {
        // ignore invalid JSON-LD
      }
    }
  }

  const avgPrice = computeAveragePrice(menuItems);
  const coverImage = pickBestCoverImage(menuItems) || ogImage || "";

  return {
    id: slug,
    slug,
    source: "custom",
    sourceLabel: parsed.hostname,
    sourceUrl: parsed.toString(),
    website: parsed.toString(),
    name: extractedName,
    city: "تهران",
    neighborhood: parsed.hostname,
    location: parsed.hostname,
    rating: 4.5,
    reviewsCount: 100,
    priceTier: priceTierFromAvg(avgPrice),
    avgPrice,
    tags: ["کرال‌شده", parsed.hostname],
    primaryCategory: "international",
    categories: ["international", "other"],
    image: coverImage,
    fallbackImage: "",
    description:
      ogDesc ||
      metaDesc ||
      `منو و محصولات استخراج‌شده مستقیم از ${parsed.toString()}.`,
    crawledAt: new Date().toISOString(),
    menuItems,
  };
}
