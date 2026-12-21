import { apiRequest } from "./apiClient";

export interface AdminOverviewStats {
  totalUsers: number;
  emailUsersCount: number;
  superAdminCount: number;
  adminCount: number;
  regularUserCount: number;
  totalTickets: number;
  chatTicketsCount?: number;
  supportMessagesCount?: number;
  openTickets: number;
  inProgressTickets: number;
  answeredTickets: number;
  closedTickets: number;
  totalFavorites: number;
}

export interface AdminRoleDistributionItem {
  role: number;
  label: string;
  count: number;
}

export interface AdminTicketDistributionItem {
  status: string;
  label: string;
  count: number;
}

export interface AdminRecentUser {
  id: string;
  name: string;
  email: string | null;
  phoneNumber: string | null;
  role: number;
  roleLabel: string;
  createdAt: string;
}

export interface AdminOverviewResponse {
  stats: AdminOverviewStats;
  roleDistribution: AdminRoleDistributionItem[];
  ticketDistribution: AdminTicketDistributionItem[];
  recentUsers: AdminRecentUser[];
}

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  address: string;
  role: number;
  roleLabel: string;
  createdAt: string;
  ticketsCount: number;
  favoritesCount: number;
}

export interface AdminManagerItem {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  role: number;
  roleLabel: string;
  createdAt: string;
}

export function getAdminOverview(): Promise<AdminOverviewResponse> {
  return apiRequest<AdminOverviewResponse>("/admin/overview");
}

export function getAdminUsers(params?: {
  q?: string;
  role?: string;
}): Promise<{ users: AdminUserItem[] }> {
  const sp = new URLSearchParams();
  if (params?.q?.trim()) sp.set("q", params.q.trim());
  if (params?.role !== undefined && params.role !== "") {
    sp.set("role", params.role);
  }
  const qs = sp.toString();
  return apiRequest<{ users: AdminUserItem[] }>(
    `/admin/users${qs ? `?${qs}` : ""}`
  );
}

export function getAdminManagers(): Promise<{ admins: AdminManagerItem[] }> {
  return apiRequest<{ admins: AdminManagerItem[] }>("/admin/admins");
}

export function updateAdminUserRole(
  userId: string,
  role: 0 | 1
): Promise<{
  message: string;
  user: AdminManagerItem;
}> {
  return apiRequest<{ message: string; user: AdminManagerItem }>(
    `/admin/users/${userId}/role`,
    {
      method: "PATCH",
      body: { role },
    }
  );
}
