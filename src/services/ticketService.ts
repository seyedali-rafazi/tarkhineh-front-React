import { apiRequest } from "./apiClient";

export type TicketStatus = "OPEN" | "IN_PROGRESS" | "ANSWERED" | "CLOSED";
export type TicketType = "SUPPORT_MESSAGE" | "CHAT_TICKET";
export type TicketSenderRole = "USER" | "ADMIN";

export interface TicketMessage {
  id: string;
  ticketId: string;
  senderId: string | null;
  senderRole: TicketSenderRole;
  body: string;
  createdAt: string;
  sender?: {
    id: string;
    name: string;
    role: number;
  } | null;
}

export interface Ticket {
  id: string;
  userId: string | null;
  type: TicketType;
  fullName: string;
  email: string | null;
  phone: string | null;
  subject: string;
  message: string;
  status: TicketStatus;
  reply: string | null;
  repliedAt: string | null;
  closedAt: string | null;
  createdAt: string;
  updatedAt: string;
  messages?: TicketMessage[];
  user?: {
    id: string;
    name: string;
    phoneNumber: string | null;
    email: string | null;
  } | null;
}

export interface CreateTicketPayload {
  fullName: string;
  email?: string;
  phone?: string;
  subject: string;
  message: string;
}

export interface CreateChatTicketPayload {
  subject: string;
  message: string;
}

/**
 * Public support message from /call-us (replied via email with Resend).
 */
export function createTicket(
  data: CreateTicketPayload
): Promise<{ message: string; ticket: Ticket }> {
  return apiRequest<{ message: string; ticket: Ticket }>("/tickets", {
    method: "POST",
    body: data,
  });
}

/**
 * User creates a new in-app chat ticket from /dashboard/tickets.
 */
export function createChatTicket(
  data: CreateChatTicketPayload
): Promise<{ message: string; ticket: Ticket }> {
  return apiRequest<{ message: string; ticket: Ticket }>("/tickets/chat", {
    method: "POST",
    body: data,
  });
}

export function getMyTickets(): Promise<{ tickets: Ticket[] }> {
  return apiRequest<{ tickets: Ticket[] }>("/tickets/my");
}

export function getAllTickets(
  type?: TicketType
): Promise<{ tickets: Ticket[] }> {
  const qs = type ? `?type=${encodeURIComponent(type)}` : "";
  return apiRequest<{ tickets: Ticket[] }>(`/tickets${qs}`);
}

export function sendTicketMessage(
  ticketId: string,
  body: string
): Promise<{ message: string; chatMessage: TicketMessage; ticket: Ticket }> {
  return apiRequest<{
    message: string;
    chatMessage: TicketMessage;
    ticket: Ticket;
  }>(`/tickets/${ticketId}/messages`, {
    method: "POST",
    body: { body },
  });
}

export function replyTicket(
  ticketId: string,
  data: { reply: string; status?: TicketStatus }
): Promise<{ message: string; emailSent?: boolean; ticket: Ticket }> {
  return apiRequest<{
    message: string;
    emailSent?: boolean;
    ticket: Ticket;
  }>(`/tickets/${ticketId}/reply`, {
    method: "PATCH",
    body: data,
  });
}

export function closeTicket(
  ticketId: string
): Promise<{ message: string; ticket: Ticket }> {
  return apiRequest<{ message: string; ticket: Ticket }>(
    `/tickets/${ticketId}/close`,
    {
      method: "PATCH",
    }
  );
}
