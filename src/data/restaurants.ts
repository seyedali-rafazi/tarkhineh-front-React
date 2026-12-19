export type RestaurantCategoryId =
  | "all"
  | "seafood"
  | "international"
  | "mediterranean"
  | "italian"
  | "persian"
  | "kebab"
  | "fastfood"
  | "pizza"
  | "burger"
  | "sandwich"
  | "fried"
  | "cafe"
  | "salad"
  | "other";

export interface RestaurantCategoryItem {
  id: Exclude<RestaurantCategoryId, "all" | "other">;
  label: string;
  image: string;
  fallbackImage: string;
}

export interface RestaurantItem {
  id: number;
  name: string;
  city: string;
  neighborhood: string;
  location: string;
  rating: number;
  reviewsCount: number;
  priceTier: "$" | "$$" | "$$$";
  avgPrice: number;
  tags: string[];
  primaryCategory: Exclude<RestaurantCategoryId, "all">;
  categories: Exclude<RestaurantCategoryId, "all">[];
  image: string;
  fallbackImage: string;
  href: string;
  featuredIcon?: boolean;
}

export const RESTAURANT_CATEGORIES: RestaurantCategoryItem[] = [
  {
    id: "seafood",
    label: "دریایی",
    image: "/images/categories/seafood.jpg",
    fallbackImage: "/images/categories/seafood.jpg",
  },
  {
    id: "international",
    label: "بین‌المللی",
    image: "/images/categories/international.jpg",
    fallbackImage: "/images/categories/international.jpg",
  },
  {
    id: "mediterranean",
    label: "مدیترانه‌ای",
    image: "/images/categories/mediterranean.jpg",
    fallbackImage: "/images/categories/mediterranean.jpg",
  },
  {
    id: "italian",
    label: "ایتالیایی",
    image: "/images/categories/italian.jpg",
    fallbackImage: "/images/categories/italian.jpg",
  },
  {
    id: "persian",
    label: "ایرانی",
    image: "/images/categories/persian.jpg",
    fallbackImage: "/images/categories/persian.jpg",
  },
  {
    id: "kebab",
    label: "کباب و کبابی",
    image: "/images/categories/kebab.jpg",
    fallbackImage: "/images/categories/kebab.jpg",
  },
  {
    id: "fastfood",
    label: "فست‌فود",
    image: "/images/categories/fastfood.jpg",
    fallbackImage: "/images/categories/fastfood.jpg",
  },
  {
    id: "pizza",
    label: "پیتزا",
    image: "/images/categories/pizza.jpg",
    fallbackImage: "/images/categories/pizza.jpg",
  },
  {
    id: "burger",
    label: "برگر",
    image: "/images/categories/burger.jpg",
    fallbackImage: "/images/categories/burger.jpg",
  },
  {
    id: "sandwich",
    label: "ساندویچ",
    image: "/images/categories/sandwich.jpg",
    fallbackImage: "/images/categories/sandwich.jpg",
  },
  {
    id: "fried",
    label: "سوخاری",
    image: "/images/categories/fried.jpg",
    fallbackImage: "/images/categories/fried.jpg",
  },
  {
    id: "salad",
    label: "سالاد و رژیمی",
    image: "/images/categories/salad.jpg",
    fallbackImage: "/images/categories/salad.jpg",
  },
  {
    id: "cafe",
    label: "کافه و صبحانه",
    image: "/images/categories/cafe.jpg",
    fallbackImage: "/images/categories/cafe.jpg",
  },
];

export const SIDEBAR_FOOD_TYPES: {
  id: Exclude<RestaurantCategoryId, "all">;
  label: string;
}[] = [
  { id: "persian", label: "ایرانی" },
  { id: "kebab", label: "کباب و کبابی" },
  { id: "italian", label: "ایتالیایی" },
  { id: "pizza", label: "پیتزا" },
  { id: "burger", label: "برگر" },
  { id: "fastfood", label: "فست‌فود" },
  { id: "sandwich", label: "ساندویچ" },
  { id: "fried", label: "سوخاری" },
  { id: "seafood", label: "دریایی" },
  { id: "salad", label: "سالاد و رژیمی" },
  { id: "cafe", label: "کافه و صبحانه" },
  { id: "mediterranean", label: "مدیترانه‌ای" },
  { id: "other", label: "سایر موارد" },
];

export const CITIES_LIST = [
  "همه شهرها",
  "تهران، زعفرانیه",
  "تهران، سعادت آباد",
  "تهران، نیاوران",
  "تهران، ولنجک",
  "تهران، الهیه",
  "تهران، تجریش",
  "تهران، پاسداران",
  "تهران، بازار تهران",
  "تهران، قیطریه",
];

export const RESTAURANTS_DATA: RestaurantItem[] = [
  {
    id: 1,
    name: "رستوران ایتالیایی روما",
    city: "تهران",
    neighborhood: "زعفرانیه",
    location: "تهران، زعفرانیه",
    rating: 4.5,
    reviewsCount: 342,
    priceTier: "$$",
    avgPrice: 280000,
    tags: ["ایتالیایی", "پیتزا"],
    primaryCategory: "italian",
    categories: ["italian", "international"],
    image:
      "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=640&h=440&fit=crop&q=85",
    fallbackImage: "/styles/aghdasieh.jpg",
    href: "/branch-menu/mainfood",
    featuredIcon: true,
  },
  {
    id: 2,
    name: "رستوران دسر",
    city: "تهران",
    neighborhood: "سعادت آباد",
    location: "تهران، سعادت آباد",
    rating: 4.6,
    reviewsCount: 289,
    priceTier: "$$",
    avgPrice: 310000,
    tags: ["ایرانی", "کباب"],
    primaryCategory: "persian",
    categories: ["persian", "kebab"],
    image:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=640&h=440&fit=crop&q=85",
    fallbackImage: "/styles/ekbatan.jpg",
    href: "/branch-menu/mainfood",
  },
  {
    id: 3,
    name: "رستوران باغ ایرانی",
    city: "تهران",
    neighborhood: "نیاوران",
    location: "تهران، نیاوران",
    rating: 4.7,
    reviewsCount: 418,
    priceTier: "$$",
    avgPrice: 360000,
    tags: ["ایرانی", "کباب"],
    primaryCategory: "persian",
    categories: ["persian", "kebab"],
    image:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=640&h=440&fit=crop&q=85",
    fallbackImage: "/styles/vanak.jpg",
    href: "/branch-menu/mainfood",
  },
  {
    id: 4,
    name: "رستوران دریایی آبی",
    city: "تهران",
    neighborhood: "ولنجک",
    location: "تهران، ولنجک",
    rating: 4.5,
    reviewsCount: 215,
    priceTier: "$$",
    avgPrice: 420000,
    tags: ["دریایی", "ماهی"],
    primaryCategory: "seafood",
    categories: ["seafood", "international"],
    image:
      "https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=640&h=440&fit=crop&q=85",
    fallbackImage: "/styles/chalos.jpg",
    href: "/branch-menu/mainfood",
    featuredIcon: true,
  },
  {
    id: 5,
    name: "رستوران پیتزا لونا",
    city: "تهران",
    neighborhood: "الهیه",
    location: "تهران، الهیه",
    rating: 4.6,
    reviewsCount: 374,
    priceTier: "$$",
    avgPrice: 245000,
    tags: ["ایتالیایی", "پیتزا"],
    primaryCategory: "italian",
    categories: ["italian", "fastfood"],
    image:
      "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=640&h=440&fit=crop&q=85",
    fallbackImage: "/styles/aghdasieh.jpg",
    href: "/branch-menu/mainfood",
    featuredIcon: true,
  },
  {
    id: 6,
    name: "رستوران شاندیز",
    city: "تهران",
    neighborhood: "تجریش",
    location: "تهران، تجریش",
    rating: 4.8,
    reviewsCount: 512,
    priceTier: "$$",
    avgPrice: 450000,
    tags: ["ایرانی", "کباب"],
    primaryCategory: "kebab",
    categories: ["kebab", "persian"],
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?w=640&h=440&fit=crop&q=85",
    fallbackImage: "/styles/chalos.jpg",
    href: "/branch-menu/mainfood",
  },
  {
    id: 7,
    name: "رستوران سالاد سبز",
    city: "تهران",
    neighborhood: "پاسداران",
    location: "تهران، پاسداران",
    rating: 4.3,
    reviewsCount: 164,
    priceTier: "$$",
    avgPrice: 185000,
    tags: ["سالاد و رژیمی", "سالم"],
    primaryCategory: "mediterranean",
    categories: ["mediterranean", "other"],
    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=640&h=440&fit=crop&q=85",
    fallbackImage: "/styles/ekbatan.jpg",
    href: "/branch-menu/appetizer",
    featuredIcon: true,
  },
  {
    id: 8,
    name: "رستوران سنتی نایب",
    city: "تهران",
    neighborhood: "بازار تهران",
    location: "تهران، بازار تهران",
    rating: 4.6,
    reviewsCount: 478,
    priceTier: "$$",
    avgPrice: 340000,
    tags: ["ایرانی", "کباب"],
    primaryCategory: "persian",
    categories: ["persian", "kebab"],
    image:
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=640&h=440&fit=crop&q=85",
    fallbackImage: "/styles/vanak.jpg",
    href: "/branch-menu/mainfood",
  },
  {
    id: 9,
    name: "فست‌فود زعفران",
    city: "تهران",
    neighborhood: "قیطریه",
    location: "تهران، قیطریه",
    rating: 4.4,
    reviewsCount: 298,
    priceTier: "$$",
    avgPrice: 195000,
    tags: ["فست‌فود", "برگر"],
    primaryCategory: "fastfood",
    categories: ["fastfood"],
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=640&h=440&fit=crop&q=85",
    fallbackImage: "/styles/slider2.jpg",
    href: "/branch-menu/mainfood",
    featuredIcon: true,
  },
  {
    id: 10,
    name: "رستوران مدیترانه‌ای زیتون",
    city: "تهران",
    neighborhood: "نیاوران",
    location: "تهران، نیاوران",
    rating: 4.7,
    reviewsCount: 231,
    priceTier: "$$",
    avgPrice: 295000,
    tags: ["مدیترانه‌ای", "سالم"],
    primaryCategory: "mediterranean",
    categories: ["mediterranean", "international"],
    image:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=640&h=440&fit=crop&q=85",
    fallbackImage: "/styles/aghdasieh.jpg",
    href: "/branch-menu/mainfood",
    featuredIcon: true,
  },
  {
    id: 11,
    name: "رستوران بین‌المللی پالاس",
    city: "تهران",
    neighborhood: "الهیه",
    location: "تهران، الهیه",
    rating: 4.9,
    reviewsCount: 389,
    priceTier: "$$$",
    avgPrice: 490000,
    tags: ["بین‌المللی", "استیک"],
    primaryCategory: "international",
    categories: ["international", "other"],
    image:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=640&h=440&fit=crop&q=85",
    fallbackImage: "/styles/vanak.jpg",
    href: "/branch-menu/mainfood",
  },
  {
    id: 12,
    name: "رستوران سنتی نگار",
    city: "تهران",
    neighborhood: "سعادت آباد",
    location: "تهران، سعادت آباد",
    rating: 4.8,
    reviewsCount: 412,
    priceTier: "$$",
    avgPrice: 265000,
    tags: ["ایرانی", "سنتی"],
    primaryCategory: "persian",
    categories: ["persian", "other"],
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?w=640&h=440&fit=crop&q=85",
    fallbackImage: "/styles/ekbatan.jpg",
    href: "/branch-menu/mainfood",
  },
];
