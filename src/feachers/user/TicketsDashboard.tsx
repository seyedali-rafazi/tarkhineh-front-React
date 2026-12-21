"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  FiCheckCircle,
  FiClock,
  FiLock,
  FiMessageSquare,
  FiPlus,
  FiSend,
  FiX,
} from "react-icons/fi";
import {
  createChatTicket,
  getMyTickets,
  sendTicketMessage,
  type Ticket,
  type TicketStatus,
} from "../../services/ticketService";
import useUser from "../authentication/useUser";

const STATUS_META: Record<
  TicketStatus,
  { label: string; badgeClass: string }
> = {
  OPEN: {
    label: "در انتظار پاسخ",
    badgeClass: "bg-amber-50 text-amber-700 border border-amber-200/80",
  },
  IN_PROGRESS: {
    label: "در حال بررسی",
    badgeClass: "bg-[#E2ECE2] text-[#1B432C] border border-[#C8DACB]",
  },
  ANSWERED: {
    label: "پاسخ داده شده",
    badgeClass: "bg-emerald-50 text-emerald-700 border border-emerald-200/80",
  },
  CLOSED: {
    label: "بسته شده",
    badgeClass: "bg-slate-100 text-[#4C5248] border border-slate-200",
  },
};

function formatDateTime(dateStr: string): string {
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(dateStr));
  } catch {
    return "";
  }
}

export default function TicketsDashboard() {
  const queryClient = useQueryClient();
  const { user, isLoading: userLoading } = useUser();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [composerText, setComposerText] = useState("");
  const [showNewModal, setShowNewModal] = useState(false);
  const [newSubject, setNewSubject] = useState("");
  const [newMessage, setNewMessage] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const ticketsQuery = useQuery({
    queryKey: ["my-tickets"],
    queryFn: getMyTickets,
    enabled: !!user,
    refetchInterval: 15000,
  });

  const tickets = ticketsQuery.data?.tickets ?? [];

  const activeTicket: Ticket | null = useMemo(() => {
    if (!tickets.length) return null;
    if (selectedId) {
      return tickets.find((t) => t.id === selectedId) ?? tickets[0];
    }
    return tickets[0];
  }, [tickets, selectedId]);

  useEffect(() => {
    if (activeTicket && !selectedId) {
      setSelectedId(activeTicket.id);
    }
  }, [activeTicket, selectedId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeTicket?.id, activeTicket?.messages?.length]);

  const createMutation = useMutation({
    mutationFn: createChatTicket,
    onSuccess: (res) => {
      toast.success(res.message || "تیکت جدید ایجاد شد");
      setShowNewModal(false);
      setNewSubject("");
      setNewMessage("");
      setSelectedId(res.ticket.id);
      queryClient.invalidateQueries({ queryKey: ["my-tickets"] });
    },
    onError: (err: any) => {
      toast.error(err?.message || "خطا در ثبت تیکت");
    },
  });

  const sendMutation = useMutation({
    mutationFn: ({ ticketId, body }: { ticketId: string; body: string }) =>
      sendTicketMessage(ticketId, body),
    onSuccess: () => {
      setComposerText("");
      queryClient.invalidateQueries({ queryKey: ["my-tickets"] });
    },
    onError: (err: any) => {
      toast.error(err?.message || "خطا در ارسال پیام");
    },
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim()) {
      toast.error("لطفاً موضوع تیکت را وارد کنید");
      return;
    }
    if (!newMessage.trim() || newMessage.trim().length < 2) {
      toast.error("لطفاً متن پیام خود را بنویسید");
      return;
    }
    createMutation.mutate({
      subject: newSubject.trim(),
      message: newMessage.trim(),
    });
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !composerText.trim()) return;
    if (activeTicket.status === "CLOSED") {
      toast.error("این تیکت بسته شده است");
      return;
    }
    sendMutation.mutate({
      ticketId: activeTicket.id,
      body: composerText.trim(),
    });
  };

  if (userLoading) {
    return (
      <div className="rounded-[28px] border border-white/80 bg-[#FCFCF9] p-10 text-center text-[13.5px] text-[#60665B]">
        در حال بارگذاری...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-white/80 bg-[#FCFCF9]/95 px-6 py-5 shadow-[0_12px_36px_-16px_rgba(24,52,35,0.1)]">
        <div>
          <h1 className="text-[20px] font-extrabold text-[#181C17]">
            تیکت‌های پشتیبانی
          </h1>
          <p className="mt-1 text-[13px] text-[#60665B]">
            مشکلات و سوالات خود را مستقیم با تیم پشتیبانی در میان بگذارید
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNewModal(true)}
          className="inline-flex items-center gap-2 rounded-full bg-[#16381C] px-5 py-2.5 text-[13.5px] font-bold text-white shadow-[0_10px_20px_-10px_rgba(22,56,28,0.6)] transition hover:bg-[#102B15]"
        >
          <FiPlus className="h-4 w-4" />
          <span>تیکت جدید</span>
        </button>
      </div>

      {/* Main Split Chat Container */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Tickets List */}
        <div className="rounded-[24px] border border-[#E6E4DC] bg-[#FCFCF9] p-4 shadow-[0_10px_30px_-18px_rgba(22,56,28,0.12)] lg:col-span-4">
          <div className="mb-3 flex items-center justify-between px-1">
            <h2 className="text-[13.5px] font-extrabold text-[#181C17]">
              گفتگوهای من
            </h2>
            <span className="text-[11.5px] text-[#7E8279]">
              {tickets.length} تیکت
            </span>
          </div>

          {ticketsQuery.isLoading ? (
            <div className="space-y-2.5">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-20 animate-pulse rounded-2xl bg-[#EAE8DF]/70"
                />
              ))}
            </div>
          ) : tickets.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D6D3C8] bg-[#F5F4EF] px-4 py-10 text-center">
              <FiMessageSquare className="mx-auto mb-2.5 h-8 w-8 text-[#9BA39A]" />
              <p className="text-[13px] font-bold text-[#353D37]">
                هنوز تیکتی ثبت نکرده‌اید
              </p>
              <p className="mt-1 text-[12px] text-[#7E8279]">
                برای شروع گفتگو با پشتیبانی، روی «تیکت جدید» کلیک کنید.
              </p>
            </div>
          ) : (
            <div className="max-h-[520px] space-y-2 overflow-y-auto pl-1">
              {tickets.map((t) => {
                const isActive = activeTicket?.id === t.id;
                const meta = STATUS_META[t.status];
                const lastMsg =
                  t.messages && t.messages.length > 0
                    ? t.messages[t.messages.length - 1]
                    : null;

                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedId(t.id)}
                    className={`w-full rounded-2xl border p-3.5 text-right transition-all ${
                      isActive
                        ? "border-[#16381C]/30 bg-[#E2ECE2]/80 shadow-sm"
                        : "border-[#ECECE4] bg-[#F5F4EF] hover:border-[#C8DACB] hover:bg-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="line-clamp-1 text-[13.5px] font-bold text-[#181C17]">
                        {t.subject}
                      </p>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-bold ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-1 text-[12px] text-[#60665B]">
                      {lastMsg ? lastMsg.body : t.message}
                    </p>
                    <p className="mt-1.5 flex items-center gap-1 text-[11px] text-[#8B9188]">
                      <FiClock className="h-3 w-3" />
                      {formatDateTime(t.updatedAt)}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Active Chat Thread */}
        <div className="flex min-h-[480px] max-h-[620px] flex-col rounded-[24px] border border-[#E6E4DC] bg-[#FCFCF9] shadow-[0_10px_30px_-18px_rgba(22,56,28,0.12)] lg:col-span-8">
          {!activeTicket ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E2ECE2] text-[#16381C]">
                <FiMessageSquare className="h-7 w-7" />
              </div>
              <p className="text-[15px] font-extrabold text-[#181C17]">
                تیکتی انتخاب نشده است
              </p>
              <p className="mt-1 text-[13px] text-[#60665B]">
                یک گفتگو از لیست انتخاب کنید یا یک تیکت جدید بسازید.
              </p>
            </div>
          ) : (
            <>
              {/* Thread Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECECE4] px-5 py-4">
                <div>
                  <h3 className="text-[15px] font-extrabold text-[#181C17]">
                    {activeTicket.subject}
                  </h3>
                  <p className="mt-0.5 text-[11.5px] text-[#7E8279]">
                    ایجاد شده در {formatDateTime(activeTicket.createdAt)}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11.5px] font-bold ${STATUS_META[activeTicket.status].badgeClass}`}
                >
                  {activeTicket.status === "CLOSED" ? (
                    <FiLock className="h-3 w-3" />
                  ) : activeTicket.status === "ANSWERED" ? (
                    <FiCheckCircle className="h-3 w-3" />
                  ) : null}
                  {STATUS_META[activeTicket.status].label}
                </span>
              </div>

              {/* Messages */}
              <div className="flex-1 space-y-3 overflow-y-auto bg-[#F5F4EF]/70 px-5 py-4">
                {(activeTicket.messages ?? []).map((msg) => {
                  const isMine = msg.senderRole === "USER";
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        isMine ? "items-start" : "items-end"
                      }`}
                    >
                      <div
                        className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-[13px] leading-[1.85] shadow-sm ${
                          isMine
                            ? "rounded-tr-sm bg-[#16381C] text-white"
                            : "rounded-tl-sm border border-[#E6E4DC] bg-white text-[#1E231D]"
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words">
                          {msg.body}
                        </p>
                      </div>
                      <span className="mt-1 px-1 text-[10.5px] text-[#7E8279]">
                        {isMine ? "شما" : "پشتیبانی ایران‌خانه"} ·{" "}
                        {formatDateTime(msg.createdAt)}
                      </span>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Composer */}
              {activeTicket.status === "CLOSED" ? (
                <div className="flex items-center justify-center gap-2 border-t border-[#ECECE4] bg-slate-50 px-5 py-4 text-[13px] font-medium text-[#4C5248] rounded-b-[24px]">
                  <FiLock className="h-4 w-4 text-[#7E8279]" />
                  <span>
                    این تیکت توسط پشتیبانی بسته شده است. برای موضوع جدید، تیکت
                    تازه ثبت کنید.
                  </span>
                </div>
              ) : (
                <form
                  onSubmit={handleSendMessage}
                  className="flex items-end gap-2.5 border-t border-[#ECECE4] bg-white px-4 py-3.5 rounded-b-[24px]"
                >
                  <textarea
                    rows={2}
                    value={composerText}
                    onChange={(e) => setComposerText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage(e);
                      }
                    }}
                    placeholder="پیام خود را بنویسید..."
                    className="flex-1 resize-none rounded-2xl border border-[#E2E4DC] bg-[#F7F6F1] px-4 py-2.5 text-[13px] text-[#1E231D] placeholder:text-[#7E8279] focus:border-[#16381C]/50 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={sendMutation.isPending || !composerText.trim()}
                    className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-[#16381C] px-5 text-[13px] font-bold text-white transition hover:bg-[#102B15] disabled:opacity-50"
                  >
                    <FiSend className="h-4 w-4" />
                    <span className="hidden sm:inline">ارسال</span>
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>

      {/* New Ticket Modal */}
      {showNewModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#102615]/40 p-4 backdrop-blur-[2px]"
          onClick={() => setShowNewModal(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-[#E6E4DC] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-[16px] font-extrabold text-[#181C17]">
                ایجاد تیکت جدید
              </h3>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="rounded-lg p-1.5 text-[#7E8279] hover:bg-slate-100 hover:text-[#4C5248]"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-[12.5px] font-bold text-[#353D37]">
                  موضوع تیکت
                </label>
                <input
                  type="text"
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="مثلاً: مشکل در مشاهده سفارش"
                  className="h-11 w-full rounded-xl border border-[#DFDDD4] bg-[#F5F4EF] px-3.5 text-[13px] text-[#181C17] focus:border-[#16381C]/50 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[12.5px] font-bold text-[#353D37]">
                  شرح مشکل
                </label>
                <textarea
                  rows={4}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="مشکل یا سوال خود را توضیح دهید..."
                  className="w-full resize-none rounded-xl border border-[#DFDDD4] bg-[#F5F4EF] p-3.5 text-[13px] text-[#181C17] focus:border-[#16381C]/50 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-[13px] font-semibold text-[#4C5248] hover:bg-slate-50"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="rounded-xl bg-[#16381C] px-5 py-2 text-[13px] font-bold text-white hover:bg-[#102B15] disabled:opacity-60"
                >
                  {createMutation.isPending ? "در حال ثبت..." : "ثبت تیکت"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
