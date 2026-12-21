"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  FiArrowRight,
  FiArrowUpLeft,
  FiBell,
  FiCheckCircle,
  FiClock,
  FiCopy,
  FiGrid,
  FiHeart,
  FiLogOut,
  FiLock,
  FiMail,
  FiMenu,
  FiMessageSquare,
  FiSearch,
  FiSend,
  FiShield,
  FiTag,
  FiTrash2,
  FiUser,
  FiUserCheck,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { RiVipCrownLine as RiCrownLine } from "react-icons/ri";
import useUser from "../../feachers/authentication/useUser";
import { userLogout } from "../../services/userAuthService";
import {
  getAdminManagers,
  getAdminOverview,
  getAdminUsers,
  updateAdminUserRole,
  type AdminUserItem,
} from "../../services/adminService";
import {
  closeTicket,
  getAllTickets,
  replyTicket,
  sendTicketMessage,
  type Ticket,
  type TicketStatus,
} from "../../services/ticketService";
import {
  deleteNewsletterSubscriber,
  getNewsletterSubscribers,
} from "../../services/newsletterService";
import { USER_ROLE } from "../../types";

type AdminTab =
  | "overview"
  | "users"
  | "admins"
  | "support-messages"
  | "tickets"
  | "newsletter";

const TAB_TITLES: Record<AdminTab, string> = {
  overview: "داشبورد مدیریت",
  users: "مدیریت کاربران",
  admins: "مدیریت مدیران",
  "support-messages": "پیام های پشتیبانی",
  tickets: "تیکت‌ها",
  newsletter: "اعضای خبرنامه",
};

const TICKET_STATUS_META: Record<
  TicketStatus,
  { label: string; badgeClass: string }
> = {
  OPEN: {
    label: "باز / در انتظار",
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

function toPersianDigits(val: number | string): string {
  const digits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(val).replace(/\d/g, (d) => digits[Number(d)]);
}

function formatPersianDate(dateStr?: string): string {
  if (!dateStr) return "-";
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(dateStr));
  } catch {
    return "-";
  }
}

function getInitials(name?: string, email?: string | null): string {
  const clean = (name || "").trim();
  if (clean) {
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return clean.slice(0, 2).toUpperCase();
  }
  if (email) {
    return email.slice(0, 2).toUpperCase();
  }
  return "کا";
}

function RoleBadge({ role }: { role: number }) {
  if (role === USER_ROLE.SUPER_ADMIN) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[#16381C]/20 bg-[#16381C] px-2.5 py-0.5 text-[11.5px] font-bold text-[#E5C97B]">
        <RiCrownLine className="h-3.5 w-3.5" />
        سوپر ادمین
      </span>
    );
  }
  if (role === USER_ROLE.ADMIN) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[#C8DACB] bg-[#E2ECE2] px-2.5 py-0.5 text-[11.5px] font-bold text-[#1B432C]">
        <FiShield className="h-3 w-3" />
        ادمین
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11.5px] font-medium text-[#4C5248]">
      <FiUser className="h-3 w-3" />
      کاربر عادی
    </span>
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isLoading: userLoading } = useUser();

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState<string>("");

  const [ticketStatusFilter, setTicketStatusFilter] = useState<string>("");
  const [supportStatusFilter, setSupportStatusFilter] = useState<string>("");
  const [replyTarget, setReplyTarget] = useState<Ticket | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replyStatus, setReplyStatus] = useState<TicketStatus>("ANSWERED");

  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [chatComposer, setChatComposer] = useState("");
  const [newsletterSearch, setNewsletterSearch] = useState("");

  const isAdmin =
    user?.role === USER_ROLE.ADMIN || user?.role === USER_ROLE.SUPER_ADMIN;
  const isSuperAdmin = user?.role === USER_ROLE.SUPER_ADMIN;

  const overviewQuery = useQuery({
    queryKey: ["admin", "overview"],
    queryFn: getAdminOverview,
    enabled: isAdmin,
  });

  const usersQuery = useQuery({
    queryKey: ["admin", "users", userSearch, userRoleFilter],
    queryFn: () => getAdminUsers({ q: userSearch, role: userRoleFilter }),
    enabled: isAdmin && (activeTab === "users" || activeTab === "overview"),
  });

  const managersQuery = useQuery({
    queryKey: ["admin", "managers"],
    queryFn: getAdminManagers,
    enabled: isAdmin && activeTab === "admins",
  });

  const supportMessagesQuery = useQuery({
    queryKey: ["admin", "support-messages"],
    queryFn: () => getAllTickets("SUPPORT_MESSAGE"),
    enabled: isAdmin && activeTab === "support-messages",
  });

  const chatTicketsQuery = useQuery({
    queryKey: ["admin", "chat-tickets"],
    queryFn: () => getAllTickets("CHAT_TICKET"),
    enabled: isAdmin && activeTab === "tickets",
    refetchInterval: activeTab === "tickets" ? 15000 : false,
  });

  const newsletterQuery = useQuery({
    queryKey: ["admin", "newsletter", newsletterSearch],
    queryFn: () => getNewsletterSubscribers(newsletterSearch),
    enabled: isAdmin && activeTab === "newsletter",
  });

  const deleteSubscriberMutation = useMutation({
    mutationFn: (id: string) => deleteNewsletterSubscriber(id),
    onSuccess: (res) => {
      toast.success(res.message || "ایمیل حذف شد");
      queryClient.invalidateQueries({ queryKey: ["admin", "newsletter"] });
    },
    onError: (err: any) => {
      toast.error(err?.message || "خطا در حذف ایمیل");
    },
  });

  const roleMutation = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: 0 | 1 }) =>
      updateAdminUserRole(userId, role),
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (err: any) => {
      toast.error(err?.message || "خطا در تغییر نقش کاربر");
    },
  });

  const replyMutation = useMutation({
    mutationFn: ({
      ticketId,
      reply,
      status,
    }: {
      ticketId: string;
      reply: string;
      status: TicketStatus;
    }) => replyTicket(ticketId, { reply, status }),
    onSuccess: (res) => {
      toast.success(res.message);
      setReplyTarget(null);
      setReplyText("");
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (err: any) => {
      toast.error(err?.message || "خطا در ارسال پاسخ");
    },
  });

  const sendChatMutation = useMutation({
    mutationFn: ({ ticketId, body }: { ticketId: string; body: string }) =>
      sendTicketMessage(ticketId, body),
    onSuccess: () => {
      setChatComposer("");
      queryClient.invalidateQueries({ queryKey: ["admin", "chat-tickets"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err: any) => {
      toast.error(err?.message || "خطا در ارسال پیام");
    },
  });

  const closeTicketMutation = useMutation({
    mutationFn: (ticketId: string) => closeTicket(ticketId),
    onSuccess: (res) => {
      toast.success(res.message || "تیکت بسته شد");
      queryClient.invalidateQueries({ queryKey: ["admin", "chat-tickets"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err: any) => {
      toast.error(err?.message || "خطا در بستن تیکت");
    },
  });

  const handleLogout = async () => {
    try {
      await userLogout();
      queryClient.invalidateQueries({ queryKey: ["user"] });
      toast.success("با موفقیت خارج شدید");
      router.push("/login");
    } catch {
      toast.error("خطا در خروج از حساب");
    }
  };

  const handleOpenReply = (ticket: Ticket) => {
    setReplyTarget(ticket);
    setReplyText(ticket.reply || "");
    setReplyStatus(ticket.status === "OPEN" ? "ANSWERED" : ticket.status);
  };

  const handleSubmitReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyTarget) return;
    if (!replyText.trim()) {
      toast.error("متن پاسخ نمی‌تواند خالی باشد");
      return;
    }
    replyMutation.mutate({
      ticketId: replyTarget.id,
      reply: replyText.trim(),
      status: replyStatus,
    });
  };

  const filteredSupportMessages = useMemo(() => {
    const list = supportMessagesQuery.data?.tickets ?? [];
    if (!supportStatusFilter) return list;
    return list.filter((t) => t.status === supportStatusFilter);
  }, [supportMessagesQuery.data, supportStatusFilter]);

  const filteredChatTickets = useMemo(() => {
    const list = chatTicketsQuery.data?.tickets ?? [];
    if (!ticketStatusFilter) return list;
    return list.filter((t) => t.status === ticketStatusFilter);
  }, [chatTicketsQuery.data, ticketStatusFilter]);

  const activeChatTicket = useMemo(() => {
    if (!filteredChatTickets.length) return null;
    if (selectedChatId) {
      return (
        filteredChatTickets.find((t) => t.id === selectedChatId) ??
        filteredChatTickets[0]
      );
    }
    return filteredChatTickets[0];
  }, [filteredChatTickets, selectedChatId]);

  const handleSendAdminChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChatTicket || !chatComposer.trim()) return;
    if (activeChatTicket.status === "CLOSED") {
      toast.error("این تیکت بسته شده است");
      return;
    }
    sendChatMutation.mutate({
      ticketId: activeChatTicket.id,
      body: chatComposer.trim(),
    });
  };

  if (userLoading) {
    return (
      <div
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#F5F4EF]"
      >
        <div className="flex flex-col items-center gap-3 rounded-2xl bg-white px-8 py-6 shadow-sm border border-[#E6E4DC]">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#16381C]/50/20 border-t-[#16381C]" />
          <p className="text-[13.5px] font-medium text-[#4C5248]">
            در حال بررسی دسترسی...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#F5F4EF] px-4"
      >
        <div className="max-w-md w-full rounded-3xl bg-white p-8 text-center shadow-[0_12px_40px_-16px_rgba(22,56,28,0.14)] border border-[#E6E4DC]">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E2ECE2] text-[#16381C]">
            <FiShield className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-extrabold text-[#181C17] mb-2">
            ورود به پنل مدیریت
          </h1>
          <p className="text-[13.5px] text-[#60665B] mb-6 leading-relaxed">
            برای دسترسی به داشبورد ادمین و سوپر ادمین، ابتدا با حساب کاربری خود
            وارد شوید.
          </p>
          <div className="flex flex-col gap-2.5">
            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-[#16381C] text-[14px] font-bold text-white transition hover:bg-[#102B15]"
            >
              رفتن به صفحه ورود
            </Link>
            <Link
              href="/"
              className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 text-[13px] font-medium text-[#4C5248] transition hover:bg-slate-50"
            >
              بازگشت به صفحه اصلی
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#F5F4EF] px-4"
      >
        <div className="max-w-md w-full rounded-3xl bg-white p-8 text-center shadow-[0_12px_40px_-16px_rgba(22,56,28,0.14)] border border-[#E6E4DC]">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <FiShield className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-extrabold text-[#181C17] mb-2">
            دسترسی غیرمجاز
          </h1>
          <p className="text-[13.5px] text-[#60665B] mb-6 leading-relaxed">
            سطح دسترسی حساب شما کاربر عادی (0) است و امکان مشاهده پنل مدیریت را
            ندارید.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex h-10 px-5 items-center justify-center rounded-xl bg-[#16381C] text-[13.5px] font-bold text-white transition hover:bg-[#102B15]"
            >
              حساب کاربری من
            </Link>
            <Link
              href="/"
              className="inline-flex h-10 px-5 items-center justify-center rounded-xl border border-slate-200 text-[13.5px] font-medium text-[#4C5248] transition hover:bg-slate-50"
            >
              بازگشت به سایت
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "overview", label: "داشبورد مدیریت", icon: FiGrid },
    { id: "users", label: "مدیریت کاربران", icon: FiUsers },
    { id: "admins", label: "مدیریت مدیران", icon: FiShield },
    { id: "support-messages", label: "پیام های پشتیبانی", icon: FiMail },
    { id: "tickets", label: "تیکت‌ها", icon: FiMessageSquare },
    { id: "newsletter", label: "خبرنامه", icon: FiBell },
  ];

  const stats = overviewQuery.data?.stats;
  const recentUsers = overviewQuery.data?.recentUsers ?? [];
  const roleDistribution = overviewQuery.data?.roleDistribution ?? [];
  const ticketDistribution = overviewQuery.data?.ticketDistribution ?? [];

  const statCards = [
    {
      label: "کل کاربران",
      value: toPersianDigits(stats?.totalUsers ?? 0),
      icon: FiUsers,
      iconWrap: "bg-[#E2ECE2] text-[#1B432C]",
    },
    {
      label: "پیام‌های پشتیبانی (/call-us)",
      value: toPersianDigits(stats?.supportMessagesCount ?? 0),
      icon: FiMail,
      iconWrap: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "تیکت‌های گفتگو",
      value: toPersianDigits(stats?.chatTicketsCount ?? stats?.totalTickets ?? 0),
      icon: FiMessageSquare,
      iconWrap: "bg-[#EAE8DF] text-[#28482C]",
    },
    {
      label: "علاقه‌مندی‌های ثبت‌شده",
      value: toPersianDigits(stats?.totalFavorites ?? 0),
      icon: FiHeart,
      iconWrap: "bg-[#F4EAE6] text-[#B84A39]",
    },
    {
      label: "سوپر ادمین‌ها (سطح ۲)",
      value: toPersianDigits(stats?.superAdminCount ?? 0),
      icon: RiCrownLine,
      iconWrap: "bg-[#16381C] text-[#E5C97B]",
    },
    {
      label: "ادمین‌ها (سطح ۱)",
      value: toPersianDigits(stats?.adminCount ?? 0),
      icon: FiShield,
      iconWrap: "bg-[#E2ECE2] text-[#1B432C]",
    },
    {
      label: "تیکت‌های پاسخ داده شده",
      value: toPersianDigits(stats?.answeredTickets ?? 0),
      icon: FiCheckCircle,
      iconWrap: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "تیکت‌های در انتظار",
      value: toPersianDigits(stats?.openTickets ?? 0),
      icon: FiClock,
      iconWrap: "bg-amber-50 text-amber-600",
    },
  ];

  const handleToggleRole = (target: AdminUserItem) => {
    if (!isSuperAdmin) return;
    if (target.role === USER_ROLE.SUPER_ADMIN) return;
    const nextRole: 0 | 1 =
      target.role === USER_ROLE.ADMIN ? USER_ROLE.USER : USER_ROLE.ADMIN;
    roleMutation.mutate({ userId: target.id, role: nextRole });
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#F5F4EF] flex text-[#181C17]">
      {/* Mobile Sidebar Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#102615]/30 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* ==================== RIGHT SIDEBAR ==================== */}
      <aside
        className={`fixed inset-y-0 right-0 z-50 w-[264px] shrink-0 bg-[#FCFCF9] border-l border-[#E6E4DC] flex flex-col transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          mobileSidebarOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between px-5 pt-6 pb-5 border-b border-[#ECECE4]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E2ECE2] text-[#16381C] ring-1 ring-[#16381C]/10">
              <FiShield className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-[14.5px] font-extrabold text-[#181C17] leading-tight">
                پنل مدیریت ایران‌خانه
              </h2>
              <p className="text-[10.5px] text-[#7E8279] font-medium mt-0.5">
                Iran Khaneh Admin Portal
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-[#7E8279] hover:bg-slate-100 hover:text-[#4C5248]"
            aria-label="بستن منو"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3.5 py-5 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 rounded-xl px-4 py-3 text-[13.5px] transition-all duration-200 ${
                  active
                    ? "bg-[#16381C] text-white font-bold shadow-[0_8px_18px_-8px_rgba(22,56,28,0.65)]"
                    : "text-[#4C5248] font-medium hover:bg-[#F5F4EF] hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    active ? "text-white" : "text-[#7E8279]"
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer Link */}
        <div className="p-4 border-t border-[#ECECE4]">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-semibold text-[#4C5248] hover:bg-[#F5F4EF] hover:text-[#16381C] transition-colors"
          >
            <FiArrowRight className="h-4 w-4" />
            <span>بازگشت به سایت</span>
          </Link>
        </div>
      </aside>

      {/* ==================== MAIN CONTENT AREA ==================== */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 bg-[#FCFCF9]/95 backdrop-blur-sm border-b border-[#E6E4DC] px-4 sm:px-7 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden rounded-xl border border-[#DFDDD4] p-2 text-[#4C5248] hover:bg-slate-50"
              aria-label="باز کردن منو"
            >
              <FiMenu className="h-5 w-5" />
            </button>
            <h1 className="text-[18px] sm:text-[21px] font-extrabold text-[#181C17]">
              {TAB_TITLES[activeTab]}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* User Badge */}
            <div className="flex items-center gap-2.5 rounded-xl border border-[#E4E2DA] bg-[#F5F4EF] px-3 py-1.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E2ECE2] text-[#16381C] shrink-0">
                <FiUser className="h-4 w-4" />
              </div>
              <div className="hidden sm:flex flex-col leading-tight">
                <span className="text-[12.5px] font-bold text-[#181C17] max-w-[140px] truncate">
                  {user.name || user.email || "مدیر سیستم"}
                </span>
                <span className="mt-0.5 inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#1B432C]">
                  {isSuperAdmin ? (
                    <>
                      <RiCrownLine className="h-3 w-3" />
                      سوپر ادمین
                    </>
                  ) : (
                    <>
                      <FiShield className="h-3 w-3 text-[#1B432C]" />
                      <span className="text-[#1B432C]">ادمین</span>
                    </>
                  )}
                </span>
              </div>
            </div>

            {/* Logout Button */}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E2DA] bg-white px-3.5 py-2 text-[12.5px] font-semibold text-[#353D37] hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition-colors"
            >
              <FiLogOut className="h-4 w-4" />
              <span className="hidden sm:inline">خروج</span>
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto space-y-6">
          {/* ==================== TAB: OVERVIEW ==================== */}
          {activeTab === "overview" && (
            <>
              {/* 8 KPI Cards (2 rows × 4 cols matching screenshot) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {statCards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.label}
                      className="rounded-2xl bg-[#FCFCF9] border border-[#E6E4DC] px-5 py-5 flex items-center justify-between shadow-[0_6px_24px_-16px_rgba(22,56,28,0.14)] hover:shadow-[0_10px_28px_-14px_rgba(22,56,28,0.20)] transition-shadow"
                    >
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-medium text-[#60665B] mb-2 truncate">
                          {card.label}
                        </p>
                        <p className="text-[24px] font-extrabold text-[#181C17] leading-none">
                          {overviewQuery.isLoading ? "..." : card.value}
                        </p>
                      </div>
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${card.iconWrap}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bottom 2-Column Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Recent Users (Right / Wide) */}
                <section className="lg:col-span-8 rounded-2xl bg-[#FCFCF9] border border-[#E6E4DC] p-5 sm:p-6 shadow-[0_6px_24px_-16px_rgba(22,56,28,0.14)]">
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <div className="flex items-center gap-2">
                      <FiUserCheck className="h-5 w-5 text-[#16381C]" />
                      <h2 className="text-[15.5px] font-extrabold text-[#181C17]">
                        آخرین کاربران ثبت‌نامی
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("users")}
                      className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#16381C] hover:text-[#102B15] transition-colors"
                    >
                      <span>مشاهده همه</span>
                      <FiArrowUpLeft className="h-4 w-4" />
                    </button>
                  </div>

                  {overviewQuery.isLoading ? (
                    <div className="space-y-3">
                      {[1, 2, 3, 4].map((n) => (
                        <div
                          key={n}
                          className="h-16 rounded-2xl bg-slate-100/80 animate-pulse"
                        />
                      ))}
                    </div>
                  ) : recentUsers.length === 0 ? (
                    <div className="rounded-2xl bg-[#F5F4EF] border border-dashed border-[#D6D3C8] p-8 text-center text-[13px] text-[#60665B]">
                      هنوز کاربری ثبت‌نام نکرده است.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {recentUsers.map((u) => (
                        <div
                          key={u.id}
                          className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 rounded-2xl bg-[#F5F4EF] border border-[#EAE8DF] px-4 py-3 hover:border-[#C8DACB] transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E2ECE2] text-[12.5px] font-extrabold text-[#16381C]">
                              {getInitials(u.name, u.email)}
                            </div>
                            <div className="min-w-0">
                              <p className="text-[13.5px] font-bold text-[#181C17] truncate">
                                {u.name || "کاربر بدون نام"}
                              </p>
                              <p
                                dir="ltr"
                                className="text-[11.5px] text-[#60665B] truncate text-right"
                              >
                                {u.email || u.phoneNumber || "-"}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 sm:gap-3 shrink-0 mr-auto sm:mr-0">
                            <RoleBadge role={u.role} />
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              فعال
                            </span>
                            <span className="hidden md:inline-block text-[11.5px] text-[#7E8279] min-w-[85px] text-left">
                              {formatPersianDate(u.createdAt)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Left Distribution Cards */}
                <div className="lg:col-span-4 space-y-5">
                  {/* Role Distribution */}
                  <section className="rounded-2xl bg-[#FCFCF9] border border-[#E6E4DC] p-5 shadow-[0_6px_24px_-16px_rgba(22,56,28,0.14)]">
                    <div className="flex items-center gap-2 mb-4">
                      <FiShield className="h-[18px] w-[18px] text-[#16381C]" />
                      <h2 className="text-[14.5px] font-extrabold text-[#181C17]">
                        توزیع نقش کاربران
                      </h2>
                    </div>
                    <div className="space-y-3">
                      {roleDistribution.map((item) => {
                        const pillClass =
                          item.role === USER_ROLE.SUPER_ADMIN
                            ? "bg-[#16381C] text-[#E5C97B]"
                            : item.role === USER_ROLE.ADMIN
                            ? "bg-[#E2ECE2] text-[#1B432C]"
                            : "bg-slate-100 text-[#353D37]";
                        return (
                          <div
                            key={item.role}
                            className="flex items-center justify-between border-b border-slate-100 pb-2.5 last:border-b-0 last:pb-0"
                          >
                            <span className="text-[13px] font-medium text-[#4C5248]">
                              {item.label}
                              <span className="mr-1.5 text-[11px] text-[#7E8279]">
                                ({item.role})
                              </span>
                            </span>
                            <span
                              className={`rounded-full px-3 py-0.5 text-[12px] font-bold ${pillClass}`}
                            >
                              {toPersianDigits(item.count)} نفر
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* Ticket Status Distribution */}
                  <section className="rounded-2xl bg-[#FCFCF9] border border-[#E6E4DC] p-5 shadow-[0_6px_24px_-16px_rgba(22,56,28,0.14)]">
                    <div className="flex items-center gap-2 mb-4">
                      <FiTag className="h-[18px] w-[18px] text-[#16381C]" />
                      <h2 className="text-[14.5px] font-extrabold text-[#181C17]">
                        توزیع تیکت‌ها بر اساس وضعیت
                      </h2>
                    </div>
                    <div className="space-y-3">
                      {ticketDistribution.map((item) => (
                        <div
                          key={item.status}
                          className="flex items-center justify-between border-b border-slate-100 pb-2.5 last:border-b-0 last:pb-0"
                        >
                          <span className="text-[13px] font-medium text-[#4C5248]">
                            {item.label}
                          </span>
                          <span className="rounded-full bg-[#E2ECE2] px-3 py-0.5 text-[12px] font-bold text-[#1B432C]">
                            {toPersianDigits(item.count)} تیکت
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
            </>
          )}

          {/* ==================== TAB: USERS ==================== */}
          {activeTab === "users" && (
            <section className="rounded-2xl bg-[#FCFCF9] border border-[#E6E4DC] p-5 sm:p-6 shadow-[0_6px_24px_-16px_rgba(22,56,28,0.14)]">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
                <div className="relative flex-1 max-w-md">
                  <FiSearch className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7E8279]" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="جستجو بر اساس نام، ایمیل یا شماره همراه..."
                    className="w-full h-10 rounded-xl border border-[#DFDDD4] bg-[#F5F4EF] pr-10 pl-3 text-[13px] text-[#353D37] placeholder:text-[#7E8279] focus:border-[#16381C]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16381C]/10"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { value: "", label: "همه" },
                    { value: "2", label: "سوپر ادمین (2)" },
                    { value: "1", label: "ادمین (1)" },
                    { value: "0", label: "کاربر عادی (0)" },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setUserRoleFilter(opt.value)}
                      className={`rounded-xl px-3.5 py-1.5 text-[12px] font-bold transition-colors ${
                        userRoleFilter === opt.value
                          ? "bg-[#16381C] text-white"
                          : "bg-[#F5F4EF] text-[#4C5248] hover:bg-[#E2ECE2]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse min-w-[760px]">
                  <thead>
                    <tr className="border-b border-[#E6E4DC] text-[12px] font-bold text-[#60665B]">
                      <th className="py-3 px-3">کاربر</th>
                      <th className="py-3 px-3">ایمیل</th>
                      <th className="py-3 px-3">شماره همراه</th>
                      <th className="py-3 px-3">سطح دسترسی</th>
                      <th className="py-3 px-3">تیکت</th>
                      <th className="py-3 px-3">تاریخ عضویت</th>
                      <th className="py-3 px-3 text-center">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECECE4] text-[13px]">
                    {usersQuery.isLoading ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-10 text-center text-[#7E8279]"
                        >
                          در حال بارگذاری لیست کاربران...
                        </td>
                      </tr>
                    ) : (usersQuery.data?.users ?? []).length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-10 text-center text-[#7E8279]"
                        >
                          کاربری با این مشخصات یافت نشد.
                        </td>
                      </tr>
                    ) : (
                      (usersQuery.data?.users ?? []).map((u) => (
                        <tr
                          key={u.id}
                          className="hover:bg-[#F5F4EF] transition-colors"
                        >
                          <td className="py-3.5 px-3">
                            <div className="flex items-center gap-2.5">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E2ECE2] text-[11.5px] font-extrabold text-[#16381C]">
                                {getInitials(u.name, u.email)}
                              </div>
                              <span className="font-bold text-[#181C17]">
                                {u.name || "بدون نام"}
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-3 text-[#4C5248]" dir="ltr">
                            <div className="text-right">{u.email || "-"}</div>
                          </td>
                          <td className="py-3.5 px-3 text-[#4C5248]" dir="ltr">
                            <div className="text-right">
                              {u.phoneNumber || "-"}
                            </div>
                          </td>
                          <td className="py-3.5 px-3">
                            <div className="flex items-center gap-1.5">
                              <RoleBadge role={u.role} />
                              <span className="text-[11px] text-[#7E8279] font-mono">
                                ({u.role})
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-3 text-[#4C5248]">
                            {toPersianDigits(u.ticketsCount)}
                          </td>
                          <td className="py-3.5 px-3 text-[#60665B] text-[12px]">
                            {formatPersianDate(u.createdAt)}
                          </td>
                          <td className="py-3.5 px-3 text-center">
                            {u.role === USER_ROLE.SUPER_ADMIN ? (
                              <span className="text-[11.5px] font-semibold text-[#16381C]/60">
                                غیرقابل تغییر
                              </span>
                            ) : isSuperAdmin ? (
                              <button
                                type="button"
                                disabled={roleMutation.isPending}
                                onClick={() => handleToggleRole(u)}
                                className={`rounded-xl px-3 py-1.5 text-[11.5px] font-bold transition-colors disabled:opacity-50 ${
                                  u.role === USER_ROLE.ADMIN
                                    ? "bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100"
                                    : "bg-[#E2ECE2] text-[#1B432C] border border-[#C8DACB] hover:bg-[#E2ECE2]"
                                }`}
                              >
                                {u.role === USER_ROLE.ADMIN
                                  ? "تغییر به کاربر عادی"
                                  : "ارتقا به ادمین"}
                              </button>
                            ) : (
                              <span className="text-[11px] text-[#7E8279]">
                                مخصوص سوپر ادمین
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* ==================== TAB: ADMINS ==================== */}
          {activeTab === "admins" && (
            <div className="space-y-5">
              <section className="rounded-2xl bg-[#FCFCF9] border border-[#E6E4DC] p-5 sm:p-6 shadow-[0_6px_24px_-16px_rgba(22,56,28,0.14)]">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                  <div>
                    <h2 className="text-[15.5px] font-extrabold text-[#181C17]">
                      لیست مدیران و سوپر ادمین‌ها
                    </h2>
                    <p className="text-[12.5px] text-[#60665B] mt-0.5">
                      سطح ۲: سوپر ادمین (دسترسی کامل) — سطح ۱: ادمین (مدیریت
                      تیکت‌ها و مشاهده کاربران)
                    </p>
                  </div>
                  {isSuperAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setUserRoleFilter("0");
                        setActiveTab("users");
                      }}
                      className="rounded-xl bg-[#16381C] px-4 py-2 text-[12.5px] font-bold text-white hover:bg-[#102B15] transition-colors"
                    >
                      + ارتقای کاربر به ادمین
                    </button>
                  )}
                </div>

                {managersQuery.isLoading ? (
                  <p className="text-center py-8 text-[13px] text-[#7E8279]">
                    در حال بارگذاری...
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(managersQuery.data?.admins ?? []).map((admin) => (
                      <div
                        key={admin.id}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-[#E6E4DC] bg-[#F5F4EF] p-4"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-extrabold text-[13px] ${
                              admin.role === USER_ROLE.SUPER_ADMIN
                                ? "bg-[#16381C] text-[#E5C97B]"
                                : "bg-[#E2ECE2] text-[#1B432C]"
                            }`}
                          >
                            {getInitials(admin.name, admin.email)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[13.5px] font-bold text-[#181C17] truncate">
                              {admin.name || "مدیر"}
                            </p>
                            <p
                              dir="ltr"
                              className="text-[11.5px] text-[#60665B] truncate text-right"
                            >
                              {admin.email || admin.phoneNumber || "-"}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-2 shrink-0">
                          <RoleBadge role={admin.role} />
                          {isSuperAdmin &&
                            admin.role === USER_ROLE.ADMIN &&
                            admin.id !== user.id && (
                              <button
                                type="button"
                                disabled={roleMutation.isPending}
                                onClick={() =>
                                  roleMutation.mutate({
                                    userId: admin.id,
                                    role: USER_ROLE.USER,
                                  })
                                }
                                className="text-[11px] font-bold text-amber-700 hover:underline"
                              >
                                تنزل به کاربر عادی
                              </button>
                            )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-2xl border border-[#C8DACB] bg-[#EBF2EC]/70 p-5">
                <h3 className="text-[13.5px] font-extrabold text-[#16381C] mb-1.5 flex items-center gap-2">
                  <RiCrownLine className="h-4 w-4" />
                  ارتقا به سوپر ادمین (سطح ۲) از طریق اسکریپت
                </h3>
                <p className="text-[12.5px] text-[#3B523F] mb-3">
                  برای امنیت بیشتر، ارتقا به سوپر ادمین فقط با اجرای اسکریپت در
                  بکند و با ایمیل مشخص انجام می‌شود:
                </p>
                <code
                  dir="ltr"
                  className="block rounded-xl bg-[#102615] px-4 py-3 text-[12.5px] text-[#D4E7D7] font-mono overflow-x-auto"
                >
                  cd backend && npm run promote:super-admin -- user@example.com
                </code>
              </section>
            </div>
          )}

          {/* ==================== TAB: SUPPORT MESSAGES (/call-us -> Resend Email) ==================== */}
          {activeTab === "support-messages" && (
            <section className="rounded-2xl bg-[#FCFCF9] border border-[#E6E4DC] p-5 sm:p-6 shadow-[0_6px_24px_-16px_rgba(22,56,28,0.14)]">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="text-[15.5px] font-extrabold text-[#181C17]">
                    پیام های پشتیبانی (صفحه تماس با ما)
                  </h2>
                  <p className="text-[12px] text-[#60665B] mt-0.5">
                    {toPersianDigits(filteredSupportMessages.length)} پیام ثبت شده
                    — پاسخ از طریق ایمیل (Resend) ارسال می‌شود
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { value: "", label: "همه" },
                    { value: "OPEN", label: "در انتظار" },
                    { value: "ANSWERED", label: "پاسخ داده شده" },
                    { value: "CLOSED", label: "بسته شده" },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setSupportStatusFilter(opt.value)}
                      className={`rounded-xl px-3 py-1.5 text-[12px] font-bold transition-colors ${
                        supportStatusFilter === opt.value
                          ? "bg-[#16381C] text-white"
                          : "bg-[#F5F4EF] text-[#4C5248] hover:bg-[#E2ECE2]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {supportMessagesQuery.isLoading ? (
                <p className="text-center py-10 text-[13px] text-[#7E8279]">
                  در حال بارگذاری پیام‌های پشتیبانی...
                </p>
              ) : filteredSupportMessages.length === 0 ? (
                <div className="rounded-2xl bg-[#F5F4EF] border border-dashed border-[#D6D3C8] p-10 text-center text-[13px] text-[#60665B]">
                  پیامی در این بخش ثبت نشده است.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {filteredSupportMessages.map((item) => {
                    const meta = TICKET_STATUS_META[item.status];
                    return (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-[#E6E4DC] bg-[#F5F4EF] p-4 sm:p-5 space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="text-[14px] font-extrabold text-[#181C17]">
                              {item.subject}
                            </h3>
                            <p className="text-[12px] text-[#60665B] mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                              <span className="font-semibold text-[#181C17]">
                                {item.fullName}
                              </span>
                              {item.email && (
                                <span dir="ltr" className="text-[#1B432C]">
                                  {item.email}
                                </span>
                              )}
                              {item.phone && (
                                <span dir="ltr">{item.phone}</span>
                              )}
                              <span>{formatPersianDate(item.createdAt)}</span>
                            </p>
                          </div>
                          <span
                            className={`rounded-full px-3 py-1 text-[11.5px] font-bold ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                        </div>

                        <p className="text-[13px] text-[#353D37] leading-relaxed whitespace-pre-wrap">
                          {item.message}
                        </p>

                        {item.reply && (
                          <div className="rounded-xl bg-emerald-50/80 border border-emerald-200/80 p-3 text-[12.5px] text-emerald-900">
                            <span className="font-bold">
                              پاسخ ارسال‌شده به ایمیل:{" "}
                            </span>
                            {item.reply}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => handleOpenReply(item)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#16381C] px-4 py-1.5 text-[12px] font-bold text-white hover:bg-[#102B15] transition-colors"
                          >
                            <FiMail className="h-3.5 w-3.5" />
                            {item.reply
                              ? "ارسال پاسخ جدید با ایمیل"
                              : "پاسخ با ایمیل"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* ==================== TAB: CHAT TICKETS ==================== */}
          {activeTab === "tickets" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FCFCF9] border border-[#E6E4DC] px-5 py-4 shadow-[0_6px_24px_-16px_rgba(22,56,28,0.14)]">
                <div>
                  <h2 className="text-[15.5px] font-extrabold text-[#181C17]">
                    تیکت‌های گفتگوی کاربران
                  </h2>
                  <p className="text-[12px] text-[#60665B] mt-0.5">
                    {toPersianDigits(filteredChatTickets.length)} تیکت یافت شد
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { value: "", label: "همه" },
                    { value: "OPEN", label: "در انتظار" },
                    { value: "ANSWERED", label: "پاسخ داده شده" },
                    { value: "CLOSED", label: "بسته شده" },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setTicketStatusFilter(opt.value)}
                      className={`rounded-xl px-3 py-1.5 text-[12px] font-bold transition-colors ${
                        ticketStatusFilter === opt.value
                          ? "bg-[#16381C] text-white"
                          : "bg-[#F5F4EF] text-[#4C5248] hover:bg-[#E2ECE2]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                {/* Tickets List */}
                <div className="lg:col-span-4 rounded-2xl bg-[#FCFCF9] border border-[#E6E4DC] p-4 shadow-[0_6px_24px_-16px_rgba(22,56,28,0.14)]">
                  {chatTicketsQuery.isLoading ? (
                    <p className="py-10 text-center text-[13px] text-[#7E8279]">
                      در حال بارگذاری...
                    </p>
                  ) : filteredChatTickets.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#D6D3C8] bg-[#F5F4EF] p-8 text-center text-[13px] text-[#60665B]">
                      تیکتی در این بخش وجود ندارد.
                    </div>
                  ) : (
                    <div className="max-h-[560px] space-y-2.5 overflow-y-auto pl-1">
                      {filteredChatTickets.map((t) => {
                        const isActive = activeChatTicket?.id === t.id;
                        const meta = TICKET_STATUS_META[t.status];
                        const lastMsg =
                          t.messages && t.messages.length > 0
                            ? t.messages[t.messages.length - 1]
                            : null;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setSelectedChatId(t.id)}
                            className={`w-full rounded-2xl border p-3.5 text-right transition-all ${
                              isActive
                                ? "border-[#16381C]/35 bg-[#E2ECE2]/80 shadow-sm"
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
                            <p className="mt-1 text-[11.5px] font-medium text-[#4C5248]">
                              {t.user?.name || t.fullName}
                              {t.email ? ` · ${t.email}` : ""}
                            </p>
                            <p className="mt-1 line-clamp-1 text-[12px] text-[#60665B]">
                              {lastMsg ? lastMsg.body : t.message}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Chat Thread */}
                <div className="lg:col-span-8 flex min-h-[500px] max-h-[640px] flex-col rounded-2xl bg-[#FCFCF9] border border-[#E6E4DC] shadow-[0_6px_24px_-16px_rgba(22,56,28,0.14)]">
                  {!activeChatTicket ? (
                    <div className="flex flex-1 flex-col items-center justify-center p-10 text-center text-[#60665B]">
                      <FiMessageSquare className="mb-3 h-10 w-10 text-[#9BA39A]" />
                      <p className="text-[14px] font-bold text-[#181C17]">
                        یک تیکت را برای مشاهده گفتگو انتخاب کنید
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECECE4] px-5 py-4">
                        <div>
                          <h3 className="text-[15px] font-extrabold text-[#181C17]">
                            {activeChatTicket.subject}
                          </h3>
                          <p className="mt-0.5 text-[12px] text-[#60665B]">
                            {activeChatTicket.user?.name ||
                              activeChatTicket.fullName}
                            {activeChatTicket.email && (
                              <span dir="ltr" className="mr-2 text-[#1B432C]">
                                ({activeChatTicket.email})
                              </span>
                            )}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full px-3 py-1 text-[11.5px] font-bold ${TICKET_STATUS_META[activeChatTicket.status].badgeClass}`}
                          >
                            {TICKET_STATUS_META[activeChatTicket.status].label}
                          </span>
                          {activeChatTicket.status !== "CLOSED" && (
                            <button
                              type="button"
                              disabled={closeTicketMutation.isPending}
                              onClick={() =>
                                closeTicketMutation.mutate(activeChatTicket.id)
                              }
                              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-[12px] font-bold text-rose-700 hover:bg-rose-100 transition-colors disabled:opacity-60"
                            >
                              <FiLock className="h-3.5 w-3.5" />
                              بستن تیکت
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex-1 space-y-3 overflow-y-auto bg-[#F5F4EF]/70 px-5 py-4">
                        {(activeChatTicket.messages ?? []).map((msg) => {
                          const isAdminMsg = msg.senderRole === "ADMIN";
                          return (
                            <div
                              key={msg.id}
                              className={`flex flex-col ${
                                isAdminMsg ? "items-start" : "items-end"
                              }`}
                            >
                              <div
                                className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-[13px] leading-[1.85] shadow-sm ${
                                  isAdminMsg
                                    ? "rounded-tr-sm bg-[#16381C] text-white"
                                    : "rounded-tl-sm border border-[#E6E4DC] bg-white text-[#1E231D]"
                                }`}
                              >
                                <p className="whitespace-pre-wrap break-words">
                                  {msg.body}
                                </p>
                              </div>
                              <span className="mt-1 px-1 text-[10.5px] text-[#7E8279]">
                                {isAdminMsg ? "پشتیبانی (شما)" : "کاربر"} ·{" "}
                                {formatPersianDate(msg.createdAt)}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      {activeChatTicket.status === "CLOSED" ? (
                        <div className="flex items-center justify-center gap-2 border-t border-[#ECECE4] bg-slate-50 px-5 py-4 text-[12.5px] font-medium text-[#4C5248] rounded-b-2xl">
                          <FiLock className="h-4 w-4 text-[#7E8279]" />
                          <span>این تیکت بسته شده است.</span>
                        </div>
                      ) : (
                        <form
                          onSubmit={handleSendAdminChat}
                          className="flex items-end gap-2.5 border-t border-[#ECECE4] bg-white px-4 py-3.5 rounded-b-2xl"
                        >
                          <textarea
                            rows={2}
                            value={chatComposer}
                            onChange={(e) => setChatComposer(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleSendAdminChat(e);
                              }
                            }}
                            placeholder="پاسخ خود را برای کاربر بنویسید..."
                            className="flex-1 resize-none rounded-xl border border-[#E2E4DC] bg-[#F7F6F1] px-4 py-2.5 text-[13px] text-[#1E231D] focus:border-[#16381C]/50 focus:bg-white focus:outline-none"
                          />
                          <button
                            type="submit"
                            disabled={
                              sendChatMutation.isPending || !chatComposer.trim()
                            }
                            className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#16381C] px-5 text-[13px] font-bold text-white hover:bg-[#102B15] disabled:opacity-50"
                          >
                            <FiSend className="h-4 w-4" />
                            <span>ارسال</span>
                          </button>
                        </form>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB: NEWSLETTER ==================== */}
          {activeTab === "newsletter" && (
            <section className="rounded-2xl bg-[#FCFCF9] border border-[#E6E4DC] p-5 sm:p-6 shadow-[0_6px_24px_-16px_rgba(22,56,28,0.14)]">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
                <div>
                  <h2 className="text-[15.5px] font-extrabold text-[#181C17]">
                    اعضای خبرنامه
                  </h2>
                  <p className="text-[12px] text-[#60665B] mt-0.5">
                    {toPersianDigits(newsletterQuery.data?.total ?? 0)} ایمیل عضو
                    شده است
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative">
                    <FiSearch className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7E8279]" />
                    <input
                      type="text"
                      value={newsletterSearch}
                      onChange={(e) => setNewsletterSearch(e.target.value)}
                      placeholder="جستجوی ایمیل..."
                      className="h-10 w-60 rounded-xl border border-[#DFDDD4] bg-[#F5F4EF] pr-10 pl-3 text-[13px] text-[#353D37] placeholder:text-[#7E8279] focus:border-[#16381C]/50 focus:bg-white focus:outline-none"
                    />
                  </div>
                  {(newsletterQuery.data?.subscribers ?? []).length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        const emails = (newsletterQuery.data?.subscribers ?? [])
                          .map((s) => s.email)
                          .join(", ");
                        navigator.clipboard?.writeText(emails);
                        toast.success("لیست ایمیل‌ها کپی شد");
                      }}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#16381C] px-4 text-[12.5px] font-bold text-white hover:bg-[#102B15] transition-colors"
                    >
                      <FiCopy className="h-3.5 w-3.5" />
                      کپی همه
                    </button>
                  )}
                </div>
              </div>

              {newsletterQuery.isLoading ? (
                <p className="py-10 text-center text-[13px] text-[#7E8279]">
                  در حال بارگذاری اعضای خبرنامه...
                </p>
              ) : (newsletterQuery.data?.subscribers ?? []).length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#D6D3C8] bg-[#F5F4EF] p-10 text-center text-[13px] text-[#60665B]">
                  هنوز هیچ ایمیلی در خبرنامه عضو نشده است.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] border-collapse text-right">
                    <thead>
                      <tr className="border-b border-[#E6E4DC] text-[12px] font-bold text-[#60665B]">
                        <th className="py-3 px-3">#</th>
                        <th className="py-3 px-3">ایمیل</th>
                        <th className="py-3 px-3">تاریخ عضویت</th>
                        <th className="py-3 px-3 text-center">حذف</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECECE4] text-[13px]">
                      {(newsletterQuery.data?.subscribers ?? []).map(
                        (sub, idx) => (
                          <tr
                            key={sub.id}
                            className="hover:bg-[#F5F4EF] transition-colors"
                          >
                            <td className="py-3.5 px-3 text-[#7E8279]">
                              {toPersianDigits(idx + 1)}
                            </td>
                            <td
                              className="py-3.5 px-3 font-semibold text-[#181C17]"
                              dir="ltr"
                            >
                              <div className="text-right">{sub.email}</div>
                            </td>
                            <td className="py-3.5 px-3 text-[12px] text-[#60665B]">
                              {formatPersianDate(sub.createdAt)}
                            </td>
                            <td className="py-3.5 px-3 text-center">
                              <button
                                type="button"
                                disabled={deleteSubscriberMutation.isPending}
                                onClick={() =>
                                  deleteSubscriberMutation.mutate(sub.id)
                                }
                                aria-label="حذف از خبرنامه"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#C8433B] hover:bg-rose-50 transition-colors disabled:opacity-50"
                              >
                                <FiTrash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </main>
      </div>

      {/* ==================== REPLY MODAL ==================== */}
      {replyTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#102615]/40 backdrop-blur-[2px] p-4"
          onClick={() => setReplyTarget(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl border border-[#E6E4DC]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[16px] font-extrabold text-[#181C17]">
                پاسخ به پیام پشتیبانی (ارسال با ایمیل)
              </h3>
              <button
                type="button"
                onClick={() => setReplyTarget(null)}
                className="rounded-lg p-1.5 text-[#7E8279] hover:bg-slate-100 hover:text-[#4C5248]"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl bg-[#F5F4EF] p-3 mb-4 text-[12.5px] text-[#4C5248] space-y-1">
              <p className="font-bold text-[#181C17]">
                {replyTarget.subject}
              </p>
              {replyTarget.email && (
                <p dir="ltr" className="text-right text-[11.5px] text-[#1B432C]">
                  گیرنده ایمیل: {replyTarget.email}
                </p>
              )}
              <p className="line-clamp-3">{replyTarget.message}</p>
            </div>

            <form onSubmit={handleSubmitReply} className="space-y-4">
              <div>
                <label className="block text-[12.5px] font-bold text-[#353D37] mb-1.5">
                  وضعیت تیکت
                </label>
                <select
                  value={replyStatus}
                  onChange={(e) =>
                    setReplyStatus(e.target.value as TicketStatus)
                  }
                  className="w-full h-10 rounded-xl border border-[#DFDDD4] bg-[#F5F4EF] px-3 text-[13px] text-[#353D37] focus:border-[#16381C]/50 focus:bg-white focus:outline-none"
                >
                  <option value="IN_PROGRESS">در حال بررسی</option>
                  <option value="ANSWERED">پاسخ داده شده</option>
                  <option value="CLOSED">بسته شده</option>
                  <option value="OPEN">باز / در انتظار</option>
                </select>
              </div>

              <div>
                <label className="block text-[12.5px] font-bold text-[#353D37] mb-1.5">
                  متن پاسخ
                </label>
                <textarea
                  rows={4}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="پاسخ خود را بنویسید..."
                  className="w-full rounded-xl border border-[#DFDDD4] bg-[#F5F4EF] p-3 text-[13px] text-[#353D37] focus:border-[#16381C]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16381C]/10"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setReplyTarget(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-[13px] font-semibold text-[#4C5248] hover:bg-slate-50"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={replyMutation.isPending}
                  className="rounded-xl bg-[#16381C] px-5 py-2 text-[13px] font-bold text-white hover:bg-[#102B15] disabled:opacity-60"
                >
                  {replyMutation.isPending
                    ? "در حال ارسال ایمیل..."
                    : "ارسال پاسخ به ایمیل"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
