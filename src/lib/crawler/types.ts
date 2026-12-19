import type { RestaurantCategoryId } from "../../data/restaurants";

export type CrawlerSourceId =
  | "tapsifood"
  | "snappfood"
  | "burgerland"
  | "shandiz"
  | "nayeb"
  | "atawich"
  | "sib360"
  | "pitzakhooneh"
  | "custom";

export interface CrawledMenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  discountPercentage?: number;
  rating: number;
  category: "main" | "appetizer" | "dessert" | "drink";
  categoryLabel: string;
  image: string;
  fallbackImage: string;
  ingredients?: string[];
  prepTimeMinutes?: number;
  calories?: number;
  tags?: string[];
  orderUrl: string;
}

export interface CrawledRestaurant {
  id: string;
  slug: string;
  source: CrawlerSourceId;
  sourceLabel: string;
  sourceUrl: string;
  name: string;
  city: string;
  neighborhood: string;
  location: string;
  address?: string;
  phone?: string;
  website?: string;
  openingHours?: string;
  rating: number;
  reviewsCount: number;
  priceTier: "$" | "$$" | "$$$";
  avgPrice: number;
  tags: string[];
  primaryCategory: Exclude<RestaurantCategoryId, "all">;
  categories: Exclude<RestaurantCategoryId, "all">[];
  image: string;
  fallbackImage: string;
  featuredIcon?: boolean;
  description?: string;
  deliveryFee?: number;
  etaMinutes?: number;
  hasDirectMenu?: boolean;
  crawledAt: string;
  coordinates?: {
    lat: number;
    lon: number;
  };
  menuItems: CrawledMenuItem[];
}

export interface SourceCrawlStatus {
  id: CrawlerSourceId;
  label: string;
  url: string;
  status: "ok" | "error" | "cached" | "skipped";
  count: number;
  durationMs: number;
  error?: string;
  lastCrawledAt: string;
}

export interface CrawlerResponse {
  restaurants: CrawledRestaurant[];
  sources: SourceCrawlStatus[];
  totalCount: number;
  crawledAt: string;
  cached: boolean;
  snappfoodPage?: number;
  snappfoodTotal?: number;
  snappfoodHasMore?: boolean;
  tapsifoodPage?: number;
  tapsifoodTotal?: number;
  tapsifoodHasMore?: boolean;
}
