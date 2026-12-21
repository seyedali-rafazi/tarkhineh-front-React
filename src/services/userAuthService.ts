import { apiRequest, getAccessToken, setAccessToken } from "./apiClient";
import type {
  LoginCredentials,
  RegisterCredentials,
  UpdateUserPayload,
  UserProfileResponse,
} from "../types";

type AuthApiResponse = {
  message: string;
  accessToken?: string;
  requiresEmailVerification?: boolean;
  email?: string;
} & Partial<UserProfileResponse>;

export async function getOtp(data: LoginCredentials): Promise<AuthApiResponse> {
  const res = await apiRequest<AuthApiResponse>("/auth/login", {
    method: "POST",
    body: data,
  });
  if (res.accessToken) {
    setAccessToken(res.accessToken);
  }
  return res;
}

export async function signupUser(
  data: RegisterCredentials
): Promise<AuthApiResponse> {
  const res = await apiRequest<AuthApiResponse>("/auth/register", {
    method: "POST",
    body: data,
  });
  if (res.accessToken) {
    setAccessToken(res.accessToken);
  }
  return res;
}

export async function verifyEmail(token: string): Promise<AuthApiResponse> {
  const res = await apiRequest<AuthApiResponse>("/auth/verify-email", {
    method: "POST",
    body: { token },
  });
  if (res.accessToken) {
    setAccessToken(res.accessToken);
  }
  return res;
}

export function resendVerificationEmail(
  email: string
): Promise<{ message: string }> {
  return apiRequest<{ message: string }>("/auth/resend-verification", {
    method: "POST",
    body: { email },
  });
}

export async function getUser(): Promise<UserProfileResponse> {
  const requestToken = getAccessToken();
  try {
    return await apiRequest<UserProfileResponse>("/auth/me");
  } catch (err: any) {
    if (err?.status === 401) {
      // Don't wipe a newer token that was saved while this request was in flight
      if (requestToken === getAccessToken()) {
        setAccessToken(null);
      }
      return {
        user: null,
        cart: { productDetail: [] },
        payments: [],
      };
    }
    throw err;
  }
}

export function setupdateUser(
  data: UpdateUserPayload
): Promise<{ message: string } & UserProfileResponse> {
  return apiRequest<{ message: string } & UserProfileResponse>("/auth/me", {
    method: "PATCH",
    body: data,
  });
}

export async function userLogout(): Promise<{ message: string }> {
  try {
    return await apiRequest<{ message: string }>("/auth/logout", {
      method: "POST",
    });
  } finally {
    setAccessToken(null);
  }
}
