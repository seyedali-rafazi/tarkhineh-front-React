import { apiRequest } from "./apiClient";

export type TicketStatus = "OPEN" | "IN_PROGRESS" | "ANSWERED" | "CLOSED";

export interface Ticket {
  id: string;
  userId: string | null;
  fullName: string;
  email: string | null;
  phone: string | null;
  subject: string;
  message: string;
  status: TicketStatus;
  reply: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTicketPayload {
  fullName: string;
  email?: string;
  phone?: string;
  subject: string;
  message: string;
}

export function createTicket(
  data: CreateTicketPayload
): Promise<{ message: string; ticket: Ticket }> {
  return apiRequest<{ message: string; ticket: Ticket }>("/tickets", {
    method: "POST",
    body: data,
  });
}

export function getMyTickets(): Promise<{ tickets: Ticket[] }> {
  return apiRequest<{ tickets: Ticket[] }>("/tickets/my");
}

export function getAllTickets(): Promise<{ tickets: Ticket[] }> {
  return apiRequest<{ tickets: Ticket[] }>("/tickets");
}

export function replyTicket(
  ticketId: string,
  data: { reply: string; status?: TicketStatus }
): Promise<{ message: string; ticket: Ticket }> {
  return apiRequest<{ message: string; ticket: Ticket }>(
    `/tickets/${ticketId}/reply`,
    {
      method: "PATCH",
      body: data,
    }
  );
}
