export type SearchFoodCategoryId =
  | "all"
  | "kebab"
  | "pizza"
  | "stew"
  | "dizi"
  | "burger"
  | "dessert"
  | "drink"
  | "salad"
  | "pasta"
  | "sandwich"
  | "fried";

export interface SearchLocationOption {
  id: string;
  label: string;
  city: string;
  district: string;
  lat: number;
  lon: number;
}

export interface PopularCategoryChip {
  id: Exclude<SearchFoodCategoryId, "all">;
  label: string;
  query: string;
  image: string;
  fallbackImage: string;
}

export interface FoodCategoryFilterItem {
  id: SearchFoodCategoryId;
  label: string;
}

export const TEHRAN_LOCATIONS: SearchLocationOption[] = [
  {
    id: "tehran-1",
    label: "تهران، منطقه ۱",
    city: "تهران",
    district: "تجریش، نیاوران، زعفرانیه",
    lat: 35.8025,
    lon: 51.4342,
  },
  {
    id: "tehran-2",
    label: "تهران، منطقه ۲",
    city: "تهران",
    district: "سعادت‌آباد، شهرک غرب، پونک",
    lat: 35.7647,
    lon: 51.3665,
  },
  {
    id: "tehran-3",
    label: "تهران، منطقه ۳",
    city: "تهران",
    district: "ونک، جردن، میرداماد، پاسداران",
    lat: 35.7575,
    lon: 51.41,
  },
  {
    id: "tehran-4",
    label: "تهران، منطقه ۴",
    city: "تهران",
    district: "تهرانپارس، هروی، نارمک",
    lat: 35.7445,
    lon: 51.5038,
  },
  {
    id: "tehran-5",
    label: "تهران، منطقه ۵",
    city: "تهران",
    district: "اکباتان، صادقیه، جنت‌آباد",
    lat: 35.7248,
    lon: 51.309,
  },
  {
    id: "tehran-6",
    label: "تهران، منطقه ۶",
    city: "تهران",
    district: "یوسف‌آباد، فاطمی، انقلاب، کریمخان",
    lat: 35.7155,
    lon: 51.4043,
  },
  {
    id: "tehran-7",
    label: "تهران، منطقه ۷",
    city: "تهران",
    district: "عباس‌آباد، سهروردی، مطهری",
    lat: 35.7289,
    lon: 51.4394,
  },
  {
    id: "tehran-12",
    label: "تهران، مرکز و بازار",
    city: "تهران",
    district: "بازار تهران، بهارستان، فردوسی",
    lat: 35.6761,
    lon: 51.4216,
  },
];

export const IRAN_CITIES: SearchLocationOption[] = [
  {
    id: "city-tehran",
    label: "تهران",
    city: "تهران",
    district: "مرکز شهر تهران",
    lat: 35.7575,
    lon: 51.41,
  },
  {
    id: "city-mashhad",
    label: "مشهد",
    city: "مشهد",
    district: "مرکز شهر مشهد، احمدآباد، سناباد",
    lat: 36.2972,
    lon: 59.6067,
  },
  {
    id: "city-isfahan",
    label: "اصفهان",
    city: "اصفهان",
    district: "چهارباغ، سی‌وسه‌پل، خواجو",
    lat: 32.6546,
    lon: 51.668,
  },
  {
    id: "city-shiraz",
    label: "شیراز",
    city: "شیراز",
    district: "زرهی، معالی‌آباد، کریم‌خان زند",
    lat: 29.5918,
    lon: 52.5837,
  },
  {
    id: "city-tabriz",
    label: "تبریز",
    city: "تبریز",
    district: "آبرسان، ولیعصر، مرکز شهر",
    lat: 38.0962,
    lon: 46.2738,
  },
  {
    id: "city-karaj",
    label: "کرج",
    city: "کرج",
    district: "گوهردشت، جهانشهر، مهرشهر",
    lat: 35.84,
    lon: 50.9391,
  },
  {
    id: "city-rasht",
    label: "رشت",
    city: "رشت",
    district: "گلسار، مطهری، شهرداری",
    lat: 37.2808,
    lon: 49.5832,
  },
  {
    id: "city-ahvaz",
    label: "اهواز",
    city: "اهواز",
    district: "کیانپارس، زیتون کارمندی، نادری",
    lat: 31.3183,
    lon: 48.6706,
  },
  {
    id: "city-qom",
    label: "قم",
    city: "قم",
    district: "صفائیه، سالاریه، مرکز شهر",
    lat: 34.6401,
    lon: 50.8764,
  },
  {
    id: "city-yazd",
    label: "یزد",
    city: "یزد",
    district: "صفائیه، آزادشهر، مرکز شهر",
    lat: 31.8974,
    lon: 54.3569,
  },
  {
    id: "city-kerman",
    label: "کرمان",
    city: "کرمان",
    district: "جمهوری، هزارویکشب، مرکز شهر",
    lat: 30.2839,
    lon: 57.0834,
  },
  {
    id: "city-sari",
    label: "ساری",
    city: "ساری",
    district: "فرهنگ، قارن، مرکز شهر",
    lat: 36.5633,
    lon: 53.0601,
  },
  {
    id: "city-urmia",
    label: "ارومیه",
    city: "ارومیه",
    district: "استادان، خیام، مرکز شهر",
    lat: 37.5527,
    lon: 45.0761,
  },
  {
    id: "city-bandarabbas",
    label: "بندرعباس",
    city: "بندرعباس",
    district: "گلشهر، رسالت، مرکز شهر",
    lat: 27.1865,
    lon: 56.2808,
  },
];

export const ALL_PRESET_LOCATIONS: SearchLocationOption[] = [
  ...IRAN_CITIES,
  ...TEHRAN_LOCATIONS,
];

export const DEFAULT_LOCATION = TEHRAN_LOCATIONS[0];

export const POPULAR_SEARCH_CATEGORIES: PopularCategoryChip[] = [
  {
    id: "kebab",
    label: "کباب",
    query: "کباب",
    image: "/images/categories/kebab.jpg",
    fallbackImage: "/styles/main.png",
  },
  {
    id: "pizza",
    label: "پیتزا",
    query: "پیتزا",
    image: "/images/categories/pizza.jpg",
    fallbackImage: "/styles/main.png",
  },
  {
    id: "stew",
    label: "خورشت",
    query: "خورشت",
    image: "/images/categories/persian.jpg",
    fallbackImage: "/styles/main.png",
  },
  {
    id: "dizi",
    label: "دیزی",
    query: "دیزی",
    image: "/images/categories/mediterranean.jpg",
    fallbackImage: "/styles/main.png",
  },
  {
    id: "burger",
    label: "برگر",
    query: "برگر",
    image: "/images/categories/burger.jpg",
    fallbackImage: "/styles/main.png",
  },
  {
    id: "dessert",
    label: "دسر و شیرینی",
    query: "",
    image: "/styles/deser.png",
    fallbackImage: "/images/categories/cafe.jpg",
  },
];

export const SEARCH_CATEGORY_FILTERS: FoodCategoryFilterItem[] = [
  { id: "all", label: "همه دسته‌ها" },
  { id: "kebab", label: "کباب" },
  { id: "pizza", label: "پیتزا" },
  { id: "stew", label: "خورشت و غذای ایرانی" },
  { id: "dizi", label: "دیزی و آبگوشت" },
  { id: "burger", label: "برگر" },
  { id: "sandwich", label: "ساندویچ" },
  { id: "fried", label: "سوخاری" },
  { id: "pasta", label: "پاستا و لازانیا" },
  { id: "salad", label: "سالاد و پیش‌غذا" },
  { id: "dessert", label: "دسر و شیرینی" },
  { id: "drink", label: "نوشیدنی" },
];

export const QUICK_FOOD_SUGGESTIONS: string[] = [
  "کباب کوبیده",
  "جوجه کباب",
  "پیتزا پپرونی",
  "پیتزا مخصوص",
  "برگر ذغالی",
  "خورشت قورمه سبزی",
  "دیزی سنگی",
  "پاستا آلفردو",
  "سالاد سزار",
  "چیزکیک",
  "مرغ سوخاری",
  "ساندویچ استیک",
];

export function normalizePersianText(input: string): string {
  return input
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/أ|إ|آ/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ی")
    .replace(/\u200c|\u200d|\u200e|\u200f/g, " ")
    .replace(/[^\u0600-\u06FFa-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function findLocationByIdOrLabel(
  areaId?: string | null
): SearchLocationOption {
  if (!areaId) return DEFAULT_LOCATION;
  const match = ALL_PRESET_LOCATIONS.find(
    (loc) => loc.id === areaId || loc.label === areaId
  );
  return match || DEFAULT_LOCATION;
}

export function findNearestLocation(lat: number, lon: number): SearchLocationOption {
  let nearest = DEFAULT_LOCATION;
  let minDist = Infinity;
  for (const loc of ALL_PRESET_LOCATIONS) {
    const dLat = loc.lat - lat;
    const dLon = loc.lon - lon;
    const dist = dLat * dLat + dLon * dLon;
    if (dist < minDist) {
      minDist = dist;
      nearest = loc;
    }
  }
  return nearest;
}
