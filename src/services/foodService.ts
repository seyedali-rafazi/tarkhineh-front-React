import { filterProducts, getProductById } from "../data/products";
import { apiRequest } from "./apiClient";
import type { ProductListResponse, ProductDetailResponse } from "../types";

export function getAllFood(qs?: string): Promise<ProductListResponse> {
  return Promise.resolve({ products: filterProducts(qs) });
}

export function getMainFood(qs?: string): Promise<ProductListResponse> {
  const query = qs || "?category=mainFood";
  return Promise.resolve({ products: filterProducts(query) });
}

export function getApptizer(qs?: string): Promise<ProductListResponse> {
  const query = qs || "?category=appetizer";
  return Promise.resolve({ products: filterProducts(query) });
}

export function getDessert(qs?: string): Promise<ProductListResponse> {
  const query = qs || "?category=dessert";
  return Promise.resolve({ products: filterProducts(query) });
}

export function getDrink(qs?: string): Promise<ProductListResponse> {
  const query = qs || "?category=drinks";
  return Promise.resolve({ products: filterProducts(query) });
}

export function getFoodById(id: string): Promise<ProductDetailResponse> {
  const product = getProductById(id);
  if (!product) return Promise.reject({ message: "محصول یافت نشد" });
  return Promise.resolve({ product });
}

export function getUserFavourit(
  productId: string
): Promise<{ message: string; isFavorite: boolean; productId: string }> {
  const product = getProductById(productId);
  return apiRequest<{ message: string; isFavorite: boolean; productId: string }>(
    "/favorites/toggle",
    {
      method: "POST",
      body: {
        productId,
        ...(product
          ? {
              title: product.title,
              description: product.description,
              price: product.price,
              offPrice: product.offPrice,
              discount: product.discount,
              category: product.category,
              foodGroup: product.foodGroup,
              imageLink: product.imageLink,
            }
          : {}),
      },
    }
  );
}

export {
  addToCart as addToCard,
  removeFromCart as removeOneCard,
  deleteProductFromCart as deleteFromCart,
} from "../store/localStore";
