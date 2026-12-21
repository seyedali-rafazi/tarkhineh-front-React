import type {
  CrawledRestaurant,
  CrawlerSourceId,
  SourceCrawlStatus,
} from "./types";

interface CrawlerCacheState {
  restaurants: CrawledRestaurant[];
  customRestaurants: CrawledRestaurant[];
  tapsifoodRestaurants: CrawledRestaurant[];
  tapsifoodPage: number;
  tapsifoodTotal: number;
  tapsifoodHasMore: boolean;
  snappfoodRestaurants: CrawledRestaurant[];
  snappfoodPage: number;
  snappfoodTotal: number;
  snappfoodHasMore: boolean;
  sources: SourceCrawlStatus[];
  lastCrawledAt: number;
}

const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

const globalForCrawler = globalThis as unknown as {
  __tarkhinehCrawlerCacheV6?: CrawlerCacheState;
};

function getState(): CrawlerCacheState {
  if (!globalForCrawler.__tarkhinehCrawlerCacheV6) {
    globalForCrawler.__tarkhinehCrawlerCacheV6 = {
      restaurants: [],
      customRestaurants: [],
      tapsifoodRestaurants: [],
      tapsifoodPage: 0,
      tapsifoodTotal: 0,
      tapsifoodHasMore: true,
      snappfoodRestaurants: [],
      snappfoodPage: 0,
      snappfoodTotal: 0,
      snappfoodHasMore: true,
      sources: [],
      lastCrawledAt: 0,
    };
  }
  return globalForCrawler.__tarkhinehCrawlerCacheV6;
}

export function isCacheFresh(): boolean {
  const state = getState();
  return (
    state.restaurants.length > 0 &&
    Date.now() - state.lastCrawledAt < CACHE_TTL_MS
  );
}

export function getCachedCrawl(): {
  restaurants: CrawledRestaurant[];
  sources: SourceCrawlStatus[];
  crawledAt: string;
  snappfoodPage: number;
  snappfoodTotal: number;
  snappfoodHasMore: boolean;
  tapsifoodPage: number;
  tapsifoodTotal: number;
  tapsifoodHasMore: boolean;
} {
  const state = getState();
  const seen = new Set<string>();
  const combined: CrawledRestaurant[] = [];
  for (const r of [
    ...state.customRestaurants,
    ...state.restaurants,
    ...state.tapsifoodRestaurants,
    ...state.snappfoodRestaurants,
  ]) {
    if (!seen.has(r.slug)) {
      seen.add(r.slug);
      combined.push(r);
    }
  }
  return {
    restaurants: combined,
    sources: state.sources,
    crawledAt: state.lastCrawledAt
      ? new Date(state.lastCrawledAt).toISOString()
      : new Date().toISOString(),
    snappfoodPage: state.snappfoodPage,
    snappfoodTotal: state.snappfoodTotal,
    snappfoodHasMore: state.snappfoodHasMore,
    tapsifoodPage: state.tapsifoodPage,
    tapsifoodTotal: state.tapsifoodTotal,
    tapsifoodHasMore: state.tapsifoodHasMore,
  };
}

export function setCachedCrawl(
  restaurants: CrawledRestaurant[],
  sources: SourceCrawlStatus[],
  crawledAt?: string
): void {
  const state = getState();
  state.restaurants = restaurants;
  state.sources = sources;
  const parsedTime = crawledAt ? Date.parse(crawledAt) : NaN;
  state.lastCrawledAt = Number.isFinite(parsedTime) ? parsedTime : Date.now();
}

export function hydrateCrawlerCacheFromBackend(snap: {
  restaurants: CrawledRestaurant[];
  sources: SourceCrawlStatus[];
  crawledAt?: string;
  snappfoodPage?: number;
  snappfoodTotal?: number;
  snappfoodHasMore?: boolean;
  tapsifoodPage?: number;
  tapsifoodTotal?: number;
  tapsifoodHasMore?: boolean;
}): void {
  const state = getState();
  state.restaurants = snap.restaurants;
  state.sources = snap.sources;
  const parsedTime = snap.crawledAt ? Date.parse(snap.crawledAt) : NaN;
  state.lastCrawledAt = Number.isFinite(parsedTime) ? parsedTime : Date.now();
  state.snappfoodRestaurants = [];
  state.snappfoodPage = snap.snappfoodPage ?? 0;
  state.snappfoodTotal = snap.snappfoodTotal ?? 0;
  state.snappfoodHasMore = snap.snappfoodHasMore ?? false;
  state.tapsifoodRestaurants = [];
  state.tapsifoodPage = snap.tapsifoodPage ?? 0;
  state.tapsifoodTotal = snap.tapsifoodTotal ?? 0;
  state.tapsifoodHasMore = snap.tapsifoodHasMore ?? false;
}

export function appendSnappfoodPage(
  items: CrawledRestaurant[],
  page: number,
  total: number,
  hasMore: boolean
): void {
  const state = getState();
  const seen = new Set(state.snappfoodRestaurants.map((r) => r.slug));
  for (const item of items) {
    if (!seen.has(item.slug)) {
      seen.add(item.slug);
      state.snappfoodRestaurants.push(item);
    }
  }
  state.snappfoodPage = Math.max(state.snappfoodPage, page);
  state.snappfoodTotal = total;
  state.snappfoodHasMore = hasMore;
}

export function resetSnappfoodCache(): void {
  const state = getState();
  state.snappfoodRestaurants = [];
  state.snappfoodPage = 0;
  state.snappfoodTotal = 0;
  state.snappfoodHasMore = true;
}

export function appendTapsifoodPage(
  items: CrawledRestaurant[],
  page: number,
  total: number,
  hasMore: boolean
): void {
  const state = getState();
  const seen = new Set(state.tapsifoodRestaurants.map((r) => r.slug));
  for (const item of items) {
    if (!seen.has(item.slug)) {
      seen.add(item.slug);
      state.tapsifoodRestaurants.push(item);
    }
  }
  state.tapsifoodPage = Math.max(state.tapsifoodPage, page);
  state.tapsifoodTotal = total;
  state.tapsifoodHasMore = hasMore;
}

export function resetTapsifoodCache(): void {
  const state = getState();
  state.tapsifoodRestaurants = [];
  state.tapsifoodPage = 0;
  state.tapsifoodTotal = 0;
  state.tapsifoodHasMore = true;
}

export function upsertTapsifoodRestaurant(
  restaurant: CrawledRestaurant
): void {
  const state = getState();
  const idx = state.tapsifoodRestaurants.findIndex(
    (r) => r.slug === restaurant.slug
  );
  if (idx >= 0) {
    state.tapsifoodRestaurants[idx] = restaurant;
  } else {
    state.tapsifoodRestaurants.push(restaurant);
  }
}

export function addCustomRestaurant(restaurant: CrawledRestaurant): void {
  const state = getState();
  state.customRestaurants = [
    restaurant,
    ...state.customRestaurants.filter((r) => r.slug !== restaurant.slug),
  ].slice(0, 20);
}

export function findRestaurantBySlug(
  slug: string
): CrawledRestaurant | undefined {
  const state = getState();
  const decoded = decodeURIComponent(slug);
  return [
    ...state.customRestaurants,
    ...state.restaurants,
    ...state.tapsifoodRestaurants,
    ...state.snappfoodRestaurants,
  ].find((r) => r.slug === decoded || r.id === decoded);
}

export function getSourceMeta(): Record<
  CrawlerSourceId,
  { label: string; url: string }
> {
  return {
    tapsifood: {
      label: "تپسی‌فود",
      url: "https://tapsi.food",
    },
    snappfood: {
      label: "اسنپ‌فود",
      url: "https://snappfood.ir",
    },
    nayeb: {
      label: "رستوران نایب",
      url: "https://nayeb.com/online",
    },
    shandiz: {
      label: "شاندیز جردن",
      url: "https://shandizjordan.com/order/shandiz-jordan",
    },
    burgerland: {
      label: "برگرلند",
      url: "https://order.burgerland.ir",
    },
    atawich: {
      label: "عطاویچ",
      url: "https://atawich.com/online",
    },
    sib360: {
      label: "پیتزا سیب ۳۶۰",
      url: "https://sib360.com/online",
    },
    pitzakhooneh: {
      label: "پیتزاخونه",
      url: "https://pitzakhooneh.ir/online",
    },
    custom: {
      label: "سایت دلخواه",
      url: "",
    },
  };
}
