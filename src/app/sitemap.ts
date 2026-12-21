import type { MetadataRoute } from "next";
import {
  readBackendCache,
  RESTAURANTS_CACHE_KEY,
} from "../lib/crawler/backendCache";
import type { CrawledRestaurant } from "../lib/crawler/types";
import { SITE_URL } from "../lib/seo";

export const revalidate = 3600;

interface CachedRestaurantsPayload {
  restaurants?: CrawledRestaurant[];
  crawledAt?: string;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${SITE_URL}/restaurants`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/branch-menu`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/branch-menu/mainfood`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/branch-menu/appetizer`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.75,
    },
    {
      url: `${SITE_URL}/branch-menu/dessert`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.75,
    },
    {
      url: `${SITE_URL}/branch-menu/drink`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.75,
    },
    {
      url: `${SITE_URL}/branch-menu/category/pizza`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.75,
    },
    {
      url: `${SITE_URL}/branch-menu/category/burger`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.75,
    },
    {
      url: `${SITE_URL}/branch-menu/category/pasta`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.75,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/call-us`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/franchise`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  const restaurantRoutes: MetadataRoute.Sitemap = [];

  try {
    const cached = await readBackendCache<CachedRestaurantsPayload>(
      RESTAURANTS_CACHE_KEY
    );
    const list = cached?.payload?.restaurants;
    if (Array.isArray(list)) {
      const seen = new Set<string>();
      const lastModified = cached?.payload?.crawledAt
        ? new Date(cached.payload.crawledAt)
        : now;

      for (const r of list) {
        const slug = r?.slug;
        if (!slug || seen.has(slug)) continue;
        seen.add(slug);

        restaurantRoutes.push({
          url: `${SITE_URL}/restaurants/${encodeURIComponent(slug)}`,
          lastModified: Number.isNaN(lastModified.getTime())
            ? now
            : lastModified,
          changeFrequency: "weekly",
          priority: 0.7,
        });
      }
    }
  } catch {
    // Keep static sitemap intact if backend cache is unreachable at build time
  }

  return [...staticRoutes, ...restaurantRoutes];
}
