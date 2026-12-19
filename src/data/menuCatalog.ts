export type MenuCategoryId =
  | "all"
  | "main"
  | "pizza"
  | "burger"
  | "pasta"
  | "dessert"
  | "drink"
  | "appetizer";

export interface MenuFoodItem {
  id: number;
  name: string;
  restaurant: string;
  price: number;
  rating: number;
  section: "main" | "dessert" | "drink" | "appetizer";
  categories: Exclude<MenuCategoryId, "all">[];
  image: string;
  fallbackImage: string;
  href: string;
}

export const MENU_FOOD_ITEMS: MenuFoodItem[] = [
  // ========= غذاهای اصلی =========
  {
    id: 101,
    name: "چلو کباب لقمه",
    restaurant: "رستوران سنتی بهار",
    price: 125000,
    rating: 4.8,
    section: "main",
    categories: ["main"],
    image:
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&h=420&fit=crop&q=85",
    fallbackImage: "/styles/main.png",
    href: "/food-details/1",
  },
  {
    id: 102,
    name: "مرغ زعفرانی",
    restaurant: "رستوران شفق",
    price: 99000,
    rating: 4.7,
    section: "main",
    categories: ["main"],
    image:
      "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&h=420&fit=crop&q=85",
    fallbackImage: "/styles/main.png",
    href: "/food-details/2",
  },
  {
    id: 103,
    name: "استیک گریل",
    restaurant: "رستوران لاکچری رز",
    price: 280000,
    rating: 4.6,
    section: "main",
    categories: ["main"],
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&h=420&fit=crop&q=85",
    fallbackImage: "/styles/footer-steak.jpg",
    href: "/food-details/3",
  },
  {
    id: 104,
    name: "پاستا آلفردو",
    restaurant: "رستوران ایتالیایی",
    price: 145000,
    rating: 4.5,
    section: "main",
    categories: ["main", "pasta"],
    image:
      "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=600&h=420&fit=crop&q=85",
    fallbackImage: "/styles/main.png",
    href: "/food-details/4",
  },
  {
    id: 105,
    name: "پیتزا مارگاریتا ناپولی",
    restaurant: "رستوران پیتزا لونا",
    price: 165000,
    rating: 4.7,
    section: "main",
    categories: ["main", "pizza"],
    image:
      "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600&h=420&fit=crop&q=85",
    fallbackImage: "/styles/main.png",
    href: "/food-details/5",
  },
  {
    id: 106,
    name: "چیزبرگر ذغالی ویژه",
    restaurant: "فست‌فود زعفران",
    price: 155000,
    rating: 4.6,
    section: "main",
    categories: ["main", "burger"],
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&h=420&fit=crop&q=85",
    fallbackImage: "/styles/main.png",
    href: "/food-details/6",
  },

  // ========= دسرها =========
  {
    id: 201,
    name: "کیک شکلاتی",
    restaurant: "رستوران نوا",
    price: 75000,
    rating: 4.7,
    section: "dessert",
    categories: ["dessert"],
    image:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&h=420&fit=crop&q=85",
    fallbackImage: "/styles/deser.png",
    href: "/food-details/7",
  },
  {
    id: 202,
    name: "چیزکیک توت‌فرنگی",
    restaurant: "رستوران لونا",
    price: 85000,
    rating: 4.6,
    section: "dessert",
    categories: ["dessert"],
    image:
      "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=600&h=420&fit=crop&q=85",
    fallbackImage: "/styles/deser.png",
    href: "/food-details/8",
  },
  {
    id: 203,
    name: "تیرامیسو",
    restaurant: "رستوران آرتا",
    price: 80000,
    rating: 4.6,
    section: "dessert",
    categories: ["dessert"],
    image:
      "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600&h=420&fit=crop&q=85",
    fallbackImage: "/styles/deser.png",
    href: "/food-details/9",
  },
  {
    id: 204,
    name: "بستنی ویژه",
    restaurant: "رستوران شایان",
    price: 60000,
    rating: 4.5,
    section: "dessert",
    categories: ["dessert"],
    image:
      "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600&h=420&fit=crop&q=85",
    fallbackImage: "/styles/deser.png",
    href: "/food-details/10",
  },

  // ========= نوشیدنی‌ها =========
  {
    id: 301,
    name: "موهیتو",
    restaurant: "رستوران بهار",
    price: 65000,
    rating: 4.7,
    section: "drink",
    categories: ["drink"],
    image:
      "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&h=420&fit=crop&q=85",
    fallbackImage: "/styles/drink.png",
    href: "/food-details/11",
  },
  {
    id: 302,
    name: "آب پرتقال طبیعی",
    restaurant: "رستوران سلامت",
    price: 55000,
    rating: 4.6,
    section: "drink",
    categories: ["drink"],
    image:
      "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=600&h=420&fit=crop&q=85",
    fallbackImage: "/styles/drink.png",
    href: "/food-details/12",
  },
  {
    id: 303,
    name: "قهوه سرد",
    restaurant: "کافه رستوران رز",
    price: 70000,
    rating: 4.6,
    section: "drink",
    categories: ["drink"],
    image:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&h=420&fit=crop&q=85",
    fallbackImage: "/styles/drink.png",
    href: "/food-details/13",
  },
  {
    id: 304,
    name: "شربت زغال اخته",
    restaurant: "رستوران نوا",
    price: 50000,
    rating: 4.5,
    section: "drink",
    categories: ["drink"],
    image:
      "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600&h=420&fit=crop&q=85",
    fallbackImage: "/styles/drink.png",
    href: "/food-details/14",
  },

  // ========= پیش‌غذاها =========
  {
    id: 401,
    name: "سالاد سزار گریل",
    restaurant: "رستوران سالاد سبز",
    price: 95000,
    rating: 4.7,
    section: "appetizer",
    categories: ["appetizer"],
    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&h=420&fit=crop&q=85",
    fallbackImage: "/styles/apitizer.png",
    href: "/food-details/15",
  },
  {
    id: 402,
    name: "سوپ قارچ خامه‌ای",
    restaurant: "رستوران سنتی بهار",
    price: 68000,
    rating: 4.6,
    section: "appetizer",
    categories: ["appetizer"],
    image:
      "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&h=420&fit=crop&q=85",
    fallbackImage: "/styles/apitizer.png",
    href: "/food-details/16",
  },
];
