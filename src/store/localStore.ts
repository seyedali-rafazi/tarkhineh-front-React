import { getProductById } from "../data/products";
import type {
  AppState,
  Cart,
  CartProduct,
  CouponPayload,
  DeleteCartPayload,
  LoginCredentials,
  Payment,
  Product,
  RegisterCredentials,
  UpdateUserPayload,
  UserProfileResponse,
} from "../types";

const STORAGE_KEY = "tarkhineh_app";

function defaultState(): AppState {
  return {
    currentUserPhone: null,
    users: {},
    carts: {},
    payments: {},
  };
}

function loadState(): AppState {
  if (typeof window === "undefined") return defaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw
      ? { ...defaultState(), ...(JSON.parse(raw) as AppState) }
      : defaultState();
  } catch {
    return defaultState();
  }
}

function saveState(state: AppState): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function delay<T>(result: T, ms = 80): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(result), ms));
}

function reject(message: string): Promise<never> {
  return Promise.reject({ message });
}

function getCart(state: AppState, phone: string): Cart {
  if (!state.carts[phone]) {
    state.carts[phone] = { productDetail: [] };
  }
  return state.carts[phone];
}

function buildUserResponse(state: AppState): UserProfileResponse {
  const phone = state.currentUserPhone;
  if (!phone) {
    return { user: null, cart: { productDetail: [] }, payments: [] };
  }

  const userData = state.users[phone];
  const cart = getCart(state, phone);
  const payments = state.payments[phone] || [];

  const user = {
    ...userData,
    favoriteProduct: userData.favoriteProduct || [],
    cart: {
      products: cart.productDetail.map((p) => ({ productId: p._id })),
    },
  };

  return { user, cart, payments };
}

function toCartItem(product: Product, quantity: number): CartProduct {
  return {
    _id: product._id,
    title: product.title,
    description: product.description,
    price: product.price,
    offPrice: product.offPrice,
    discount: product.discount,
    imageLink: product.imageLink,
    category: product.category,
    quantity: { quantity },
  };
}

export function getProfile(): Promise<UserProfileResponse> {
  const state = loadState();
  return delay(buildUserResponse(state));
}

function findUserKeyByIdentifier(state: AppState, identifier: string): string | null {
  const normalized = identifier.trim().toLowerCase();
  if (state.users[identifier.trim()]) return identifier.trim();
  const entry = Object.entries(state.users).find(
    ([key, user]) =>
      key.toLowerCase() === normalized ||
      (user.email && user.email.toLowerCase() === normalized) ||
      (user.phoneNumber && user.phoneNumber.toLowerCase() === normalized)
  );
  return entry ? entry[0] : null;
}

export function loginUser({
  phoneNumber,
  password,
}: LoginCredentials): Promise<{ message: string } & UserProfileResponse> {
  const state = loadState();
  const identifier = String(phoneNumber).trim();

  if (!identifier || !password) {
    return reject("شماره موبایل یا ایمیل و رمز عبور الزامی است");
  }

  const existingKey = findUserKeyByIdentifier(state, identifier);
  let activeKey = existingKey || identifier;

  if (!existingKey) {
    const isEmail = identifier.includes("@");
    state.users[activeKey] = {
      phoneNumber: isEmail ? "" : identifier,
      password,
      name: "",
      email: isEmail ? identifier : "",
      address: "",
      favoriteProduct: [],
    };
    getCart(state, activeKey);
    state.payments[activeKey] = [];
  } else if (state.users[existingKey].password !== password) {
    return reject("رمز عبور اشتباه است");
  }

  state.currentUserPhone = activeKey;
  saveState(state);

  return delay({
    message: "ورود با موفقیت انجام شد",
    ...buildUserResponse(state),
  });
}

export function registerUser({
  name,
  phoneNumber,
  password,
}: RegisterCredentials): Promise<{ message: string } & UserProfileResponse> {
  const state = loadState();
  const fullName = String(name).trim();
  const identifier = String(phoneNumber).trim();

  if (!fullName || !identifier || !password) {
    return reject("لطفاً تمام فیلدها را تکمیل کنید");
  }

  if (password.length < 6) {
    return reject("رمز عبور باید حداقل ۶ کاراکتر باشد");
  }

  const existingKey = findUserKeyByIdentifier(state, identifier);
  if (existingKey) {
    return reject("این حساب کاربری قبلاً ثبت شده است. لطفاً وارد شوید");
  }

  const isEmail = identifier.includes("@");
  state.users[identifier] = {
    phoneNumber: isEmail ? "" : identifier,
    password,
    name: fullName,
    email: isEmail ? identifier : "",
    address: "",
    favoriteProduct: [],
  };
  getCart(state, identifier);
  state.payments[identifier] = [];

  state.currentUserPhone = identifier;
  saveState(state);

  return delay({
    message: "ثبت نام با موفقیت انجام شد",
    ...buildUserResponse(state),
  });
}

export function logoutUser(): Promise<{ message: string }> {
  const state = loadState();
  state.currentUserPhone = null;
  saveState(state);
  return delay({ message: "با موفقیت خارج شدید" });
}

export function updateUserProfile(
  data: UpdateUserPayload
): Promise<{ message: string } & UserProfileResponse> {
  const state = loadState();
  const phone = state.currentUserPhone;

  if (!phone) return reject("لطفا وارد حساب کاربری شوید");

  state.users[phone] = { ...state.users[phone], ...data };
  saveState(state);

  return delay({
    message: "اطلاعات با موفقیت بروزرسانی شد",
    ...buildUserResponse(state),
  });
}

export function addToCart(productId: string): Promise<{ message: string }> {
  const state = loadState();
  const phone = state.currentUserPhone;

  if (!phone) return reject("لطفا وارد حساب کاربری شوید");

  const product = getProductById(productId);
  if (!product) return reject("محصول یافت نشد");

  const cart = getCart(state, phone);
  const existing = cart.productDetail.find((p) => p._id === productId);

  if (existing) {
    existing.quantity.quantity += 1;
  } else {
    cart.productDetail.push(toCartItem(product, 1));
  }

  saveState(state);
  return delay({ message: "به سبد خرید اضافه شد" });
}

export function removeFromCart(productId: string): Promise<{ message: string }> {
  const state = loadState();
  const phone = state.currentUserPhone;

  if (!phone) return reject("لطفا وارد حساب کاربری شوید");

  const cart = getCart(state, phone);
  const item = cart.productDetail.find((p) => p._id === productId);

  if (!item) return reject("محصول در سبد خرید نیست");

  if (item.quantity.quantity <= 1) {
    cart.productDetail = cart.productDetail.filter((p) => p._id !== productId);
  } else {
    item.quantity.quantity -= 1;
  }

  saveState(state);
  return delay({ message: "از سبد خرید کم شد" });
}

export function deleteProductFromCart({
  productId,
}: DeleteCartPayload): Promise<{ message: string }> {
  const state = loadState();
  const phone = state.currentUserPhone;

  if (!phone) return reject("لطفا وارد حساب کاربری شوید");

  const cart = getCart(state, phone);
  cart.productDetail = cart.productDetail.filter((p) => p._id !== productId);

  saveState(state);
  return delay({ message: "محصول از سبد خرید حذف شد" });
}

export function toggleFavorite(productId: string): Promise<{ message: string }> {
  const state = loadState();
  const phone = state.currentUserPhone;

  if (!phone) return reject("لطفا وارد حساب کاربری شوید");

  const product = getProductById(productId);
  if (!product) return reject("محصول یافت نشد");

  const user = state.users[phone];
  const favorites = user.favoriteProduct || [];
  const index = favorites.findIndex((f) => f._id === productId);

  if (index >= 0) {
    favorites.splice(index, 1);
    saveState(state);
    return delay({ message: "از علاقه‌مندی‌ها حذف شد" });
  }

  user.favoriteProduct = [...favorites, { ...product }];
  saveState(state);
  return delay({ message: "به علاقه‌مندی‌ها اضافه شد" });
}

const VALID_COUPONS: Record<string, number> = {
  tarkhineh10: 10,
  off10: 10,
  welcome: 15,
};

export function applyCoupon({
  couponCode,
}: CouponPayload): Promise<{ message: string }> {
  const state = loadState();
  const phone = state.currentUserPhone;

  if (!phone) return reject("لطفا وارد حساب کاربری شوید");

  const code = (couponCode || "").trim().toLowerCase();
  if (!VALID_COUPONS[code]) {
    return reject("کد تخفیف نامعتبر است");
  }

  return delay({ message: `کد تخفیف ${VALID_COUPONS[code]}٪ اعمال شد` });
}

export function createPayment(): Promise<{
  message: string;
  payment: Payment;
}> {
  const state = loadState();
  const phone = state.currentUserPhone;

  if (!phone) return reject("لطفا وارد حساب کاربری شوید");

  const cart = getCart(state, phone);
  if (!cart.productDetail.length) {
    return reject("سبد خرید خالی است");
  }

  if (!state.payments[phone]) state.payments[phone] = [];

  const payment: Payment = {
    _id: `pay_${Date.now()}`,
    status: "COMPLETED",
    createdAt: new Date().toISOString(),
    cart: {
      productDetail: cart.productDetail.map((p) => ({
        ...p,
        quantity: { quantity: p.quantity.quantity },
      })),
    },
  };

  state.payments[phone].unshift(payment);
  cart.productDetail = [];
  saveState(state);

  return delay({ message: "پرداخت با موفقیت انجام شد", payment });
}
