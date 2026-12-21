import {
  readBackendCache,
  RESTAURANTS_CACHE_KEY,
  RESTAURANTS_CACHE_TTL_SECONDS,
  writeBackendCache,
} from "./backendCache";
import {
  crawlAtawich,
  crawlBurgerland,
  crawlNayeb,
  crawlPitzakhooneh,
  crawlShandiz,
  crawlSib360,
  crawlSnappfoodPage,
  crawlTapsifoodPage,
  crawlTapsifoodVendorDetail,
} from "./sources";
import {
  appendSnappfoodPage,
  appendTapsifoodPage,
  findRestaurantBySlug,
  getCachedCrawl,
  getSourceMeta,
  hydrateCrawlerCacheFromBackend,
  isCacheFresh,
  resetSnappfoodCache,
  resetTapsifoodCache,
  setCachedCrawl,
  upsertTapsifoodRestaurant,
} from "./store";
import type {
  CrawledRestaurant,
  CrawlerResponse,
  CrawlerSourceId,
  SourceCrawlStatus,
} from "./types";

interface SourceAdapter {
  id: Exclude<CrawlerSourceId, "custom" | "snappfood" | "tapsifood">;
  run: () => Promise<CrawledRestaurant[]>;
}

const ADAPTERS: SourceAdapter[] = [
  { id: "nayeb", run: crawlNayeb },
  { id: "shandiz", run: crawlShandiz },
  { id: "burgerland", run: crawlBurgerland },
  { id: "sib360", run: crawlSib360 },
  { id: "atawich", run: crawlAtawich },
  { id: "pitzakhooneh", run: crawlPitzakhooneh },
];

type CrawlSnapshot = Omit<CrawlerResponse, "cached" | "totalCount">;

const globalForInflight = globalThis as unknown as {
  __tarkhinehInflightCrawl?: Promise<CrawlSnapshot> | null;
};

async function performFreshCrawl(
  meta: ReturnType<typeof getSourceMeta>
): Promise<CrawlSnapshot> {
  resetSnappfoodCache();
  resetTapsifoodCache();
  const sfStarted = Date.now();
  const tfStarted = Date.now();

  const [settled, tfResult, sfResult] = await Promise.all([
    Promise.all(
      ADAPTERS.map(async (adapter) => {
        const started = Date.now();
        try {
          const items = await adapter.run();
          return {
            items,
            status: {
              id: adapter.id,
              label: meta[adapter.id].label,
              url: meta[adapter.id].url,
              status: "ok" as const,
              count: items.length,
              durationMs: Date.now() - started,
              lastCrawledAt: new Date().toISOString(),
            },
          };
        } catch (err) {
          return {
            items: [] as CrawledRestaurant[],
            status: {
              id: adapter.id,
              label: meta[adapter.id].label,
              url: meta[adapter.id].url,
              status: "error" as const,
              count: 0,
              durationMs: Date.now() - started,
              error: err instanceof Error ? err.message : "Unknown error",
              lastCrawledAt: new Date().toISOString(),
            },
          };
        }
      })
    ),
    crawlTapsifoodPage({ page: 0, pageSize: 12 })
      .then((res) => ({
        ok: true as const,
        res,
        durationMs: Date.now() - tfStarted,
      }))
      .catch((err) => ({
        ok: false as const,
        error: err instanceof Error ? err.message : "Tapsifood error",
        durationMs: Date.now() - tfStarted,
      })),
    crawlSnappfoodPage({ page: 0, pageSize: 12 })
      .then((res) => ({
        ok: true as const,
        res,
        durationMs: Date.now() - sfStarted,
      }))
      .catch((err) => ({
        ok: false as const,
        error: err instanceof Error ? err.message : "Snappfood error",
        durationMs: Date.now() - sfStarted,
      })),
  ]);

  const seenSlugs = new Set<string>();
  const combined: CrawledRestaurant[] = [];

  for (const entry of settled) {
    for (const item of entry.items) {
      if (!seenSlugs.has(item.slug)) {
        seenSlugs.add(item.slug);
        combined.push(item);
      }
    }
  }

  let tfStatus: SourceCrawlStatus;
  if (tfResult.ok) {
    appendTapsifoodPage(
      tfResult.res.restaurants,
      0,
      tfResult.res.total,
      tfResult.res.hasMore
    );
    tfStatus = {
      id: "tapsifood",
      label: meta.tapsifood.label,
      url: meta.tapsifood.url,
      status: "ok",
      count: tfResult.res.total || tfResult.res.restaurants.length,
      durationMs: tfResult.durationMs,
      lastCrawledAt: new Date().toISOString(),
    };
  } else {
    tfStatus = {
      id: "tapsifood",
      label: meta.tapsifood.label,
      url: meta.tapsifood.url,
      status: "error",
      count: 0,
      durationMs: tfResult.durationMs,
      error: tfResult.error,
      lastCrawledAt: new Date().toISOString(),
    };
  }

  let sfStatus: SourceCrawlStatus;
  if (sfResult.ok) {
    appendSnappfoodPage(
      sfResult.res.restaurants,
      0,
      sfResult.res.total,
      sfResult.res.hasMore
    );
    sfStatus = {
      id: "snappfood",
      label: meta.snappfood.label,
      url: meta.snappfood.url,
      status: "ok",
      count: sfResult.res.total || sfResult.res.restaurants.length,
      durationMs: sfResult.durationMs,
      lastCrawledAt: new Date().toISOString(),
    };
  } else {
    sfStatus = {
      id: "snappfood",
      label: meta.snappfood.label,
      url: meta.snappfood.url,
      status: "error",
      count: 0,
      durationMs: sfResult.durationMs,
      error: sfResult.error,
      lastCrawledAt: new Date().toISOString(),
    };
  }

  const sources: SourceCrawlStatus[] = [
    tfStatus,
    sfStatus,
    ...settled.map((s) => s.status),
  ];
  setCachedCrawl(combined, sources);
  const snap = getCachedCrawl();

  if (snap.restaurants.length > 0) {
    void writeBackendCache(
      RESTAURANTS_CACHE_KEY,
      snap,
      RESTAURANTS_CACHE_TTL_SECONDS
    );
  }

  return snap;
}

export async function runRestaurantCrawler(options?: {
  refresh?: boolean;
  source?: string;
}): Promise<CrawlerResponse> {
  const refresh = Boolean(options?.refresh);
  const meta = getSourceMeta();

  let snap: CrawlSnapshot;
  let cached = false;

  if (!refresh && isCacheFresh()) {
    snap = getCachedCrawl();
    cached = true;
  } else {
    let backendHit: CrawlSnapshot | null = null;
    if (!refresh) {
      const backendRes = await readBackendCache<CrawlSnapshot>(
        RESTAURANTS_CACHE_KEY
      );
      if (
        backendRes?.hit &&
        backendRes.payload &&
        Array.isArray(backendRes.payload.restaurants) &&
        backendRes.payload.restaurants.length > 0
      ) {
        backendHit = backendRes.payload;
      }
    }

    if (backendHit) {
      hydrateCrawlerCacheFromBackend(backendHit);
      snap = getCachedCrawl();
      cached = true;
    } else {
      if (!globalForInflight.__tarkhinehInflightCrawl) {
        globalForInflight.__tarkhinehInflightCrawl = performFreshCrawl(
          meta
        ).finally(() => {
          globalForInflight.__tarkhinehInflightCrawl = null;
        });
      }
      snap = await globalForInflight.__tarkhinehInflightCrawl;
    }
  }

  const filterSource = options?.source;
  const filtered =
    filterSource && filterSource !== "all"
      ? snap.restaurants.filter((r) => r.source === filterSource)
      : snap.restaurants;

  return {
    restaurants: filtered,
    sources: snap.sources,
    totalCount: filtered.length,
    crawledAt: snap.crawledAt,
    cached,
    snappfoodPage: snap.snappfoodPage,
    snappfoodTotal: snap.snappfoodTotal,
    snappfoodHasMore: snap.snappfoodHasMore,
    tapsifoodPage: snap.tapsifoodPage,
    tapsifoodTotal: snap.tapsifoodTotal,
    tapsifoodHasMore: snap.tapsifoodHasMore,
  };
}

export async function loadMoreSnappfood(options: {
  page: number;
  pageSize?: number;
}) {
  const res = await crawlSnappfoodPage({
    page: options.page,
    pageSize: options.pageSize ?? 12,
  });
  appendSnappfoodPage(res.restaurants, res.page, res.total, res.hasMore);
  return res;
}

export async function loadMoreTapsifood(options: {
  page: number;
  pageSize?: number;
}) {
  const res = await crawlTapsifoodPage({
    page: options.page,
    pageSize: options.pageSize ?? 12,
  });
  appendTapsifoodPage(res.restaurants, res.page, res.total, res.hasMore);
  return res;
}

export async function getRestaurantBySlug(
  slug: string
): Promise<CrawledRestaurant | null> {
  // For Tapsifood restaurants, always fetch the live full menu on demand
  if (slug.startsWith("tf-")) {
    const existingTf = findRestaurantBySlug(slug);
    if (existingTf && existingTf.menuItems.length > 0) {
      return existingTf;
    }
    const vendorCode = slug.slice(3);
    try {
      const detailed = await crawlTapsifoodVendorDetail(vendorCode);
      if (detailed) {
        // Preserve review count & delivery fee from list card if detail endpoint omitted them
        if (existingTf) {
          if (!detailed.reviewsCount && existingTf.reviewsCount > 0) {
            detailed.reviewsCount = existingTf.reviewsCount;
          }
          if (!detailed.deliveryFee && existingTf.deliveryFee) {
            detailed.deliveryFee = existingTf.deliveryFee;
          }
          if (!detailed.etaMinutes && existingTf.etaMinutes) {
            detailed.etaMinutes = existingTf.etaMinutes;
          }
        }
        upsertTapsifoodRestaurant(detailed);
        return detailed;
      }
    } catch {
      // fall through to cached summary if available
    }
    return existingTf || null;
  }

  const existing = findRestaurantBySlug(slug);
  if (existing) return existing;

  await runRestaurantCrawler({ refresh: false });
  const afterRefresh = findRestaurantBySlug(slug);
  if (afterRefresh) return afterRefresh;

  // Recover Snappfood restaurants from subsequent pages if server restarted
  if (slug.startsWith("sf-")) {
    for (let page = 1; page <= 5; page++) {
      try {
        const res = await loadMoreSnappfood({ page, pageSize: 24 });
        const found = res.restaurants.find(
          (r) => r.slug === slug || r.id === slug
        );
        if (found) return found;
        if (!res.hasMore) break;
      } catch {
        break;
      }
    }
  }

  return null;
}
