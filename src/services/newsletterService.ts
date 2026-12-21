import { apiRequest } from "./apiClient";

export interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt: string;
}

export function subscribeNewsletter(email: string): Promise<{
  message: string;
  alreadySubscribed?: boolean;
  subscriber: NewsletterSubscriber;
}> {
  return apiRequest("/newsletter", {
    method: "POST",
    body: { email },
  });
}

export function getNewsletterSubscribers(q?: string): Promise<{
  subscribers: NewsletterSubscriber[];
  total: number;
}> {
  const qs = q?.trim() ? `?q=${encodeURIComponent(q.trim())}` : "";
  return apiRequest(`/newsletter${qs}`);
}

export function deleteNewsletterSubscriber(
  id: string
): Promise<{ message: string }> {
  return apiRequest(`/newsletter/${id}`, {
    method: "DELETE",
  });
}
