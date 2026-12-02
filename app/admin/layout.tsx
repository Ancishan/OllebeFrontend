
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Target,
  FileText,
  ChartNoAxesCombined,
  Trophy,
  Settings,
  Menu,
  X,
  LogOut,
  ShieldCheck,
  ChevronRight,
  Bell,
  UserRound,
  LoaderCircle,
} from "lucide-react";

import { apiRequest } from "@/lib/api";

type AdminUser = {
  id: number | string;
  name: string;
  email: string;
  role: string;
};

type MeResponse = {
  user: AdminUser;
};

const navigation = [
  {
    label: "OVERVIEW",
    items: [
      { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
    ],
  },
  {
    label: "MANAGEMENT",
    items: [
      { name: "Members", href: "/admin/members", icon: Users },
      { name: "Monthly Targets", href: "/admin/targets", icon: Target },
      { name: "Daily Reports", href: "/admin/reports", icon: FileText },
    ],
  },
  {
    label: "PERFORMANCE",
    items: [
      { name: "Analytics", href: "/admin/analytics", icon: ChartNoAxesCombined },
      { name: "Leaderboard", href: "/admin/leaderboard", icon: Trophy },
    ],
  },
  {
    label: "SYSTEM",
    items: [
      { name: "Settings", href: "/admin/settings", icon: Settings },
    ],
  },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  const checkAdmin = useCallback(async () => {
    try {
      const result = await apiRequest<MeResponse>("/auth/me");

      if (!result.user || result.user.role !== "admin") {
        router.replace("/login");
        return;
      }

      setUser(result.user);
    } catch {
      router.replace("/login");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void checkAdmin();
  }, [checkAdmin]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setError("");

    try {
      await apiRequest("/auth/logout", {
        method: "POST",
      });

      router.replace("/login");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Logout failed. Please try again."
      );
      setLoggingOut(false);
    }
  };

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b0d12]">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#7f1d2d]/20 text-[#e8798c]">
            <LoaderCircle className="h-7 w-7 animate-spin" />
          </div>
          <p className="text-sm text-slate-400">Verifying admin session...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#0b0d12] text-slate-100">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-white/[0.07] bg-[#11141c] transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex h-[78px] items-center justify-between border-b border-white/[0.07] px-6">
          <Link href="/admin" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7f1d2d] text-lg font-black text-white shadow-lg shadow-[#7f1d2d]/20">
              O
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-[0.16em] text-white">
                OLLEBE
              </h1>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-slate-500">
                ADMIN PANEL
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-slate-400 hover:bg-white/5 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6">
          {navigation.map((group) => (
            <div key={group.label} className="mb-7">
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.18em] text-slate-600">
                {group.label}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const active = isActive(item.href);
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium transition ${
                        active
                          ? "bg-[#7f1d2d]/20 text-[#f18a9b]"
                          : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
                      }`}
                    >
                      <Icon size={18} />
                      <span className="flex-1">{item.name}</span>

                      {active && (
                        <ChevronRight size={15} className="text-[#e8798c]" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-white/[0.07] p-4">
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/[0.035] p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#7f1d2d]/25 text-[#f18a9b]">
              <ShieldCheck size={19} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">
                Secure Admin Access
              </p>
              <p className="mt-1 text-[10px] text-slate-500">
                Protected session
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
          >
            {loggingOut ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <LogOut size={18} />
            )}
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-[270px]">
        <header className="sticky top-0 z-30 flex h-[78px] items-center justify-between border-b border-white/[0.07] bg-[#0b0d12]/90 px-4 backdrop-blur-xl sm:px-7 lg:px-9">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-white/10 p-2.5 text-slate-300 hover:bg-white/5 lg:hidden"
            >
              <Menu size={20} />
            </button>

            <div>
              <p className="text-xs text-slate-500">OLLEBE / ADMIN</p>
              <h2 className="mt-1 text-sm font-semibold text-white sm:text-base">
                {pathname === "/admin"
                  ? "Dashboard Overview"
                  : pathname.split("/").filter(Boolean).pop()?.replace(/-/g, " ") || "Dashboard"}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              aria-label="Notifications"
              className="relative rounded-xl border border-white/[0.08] p-2.5 text-slate-400 hover:bg-white/5 hover:text-white"
            >
              <Bell size={18} />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#e8798c]" />
            </button>

            <div className="hidden h-8 w-px bg-white/10 sm:block" />

            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="max-w-[150px] truncate text-xs font-semibold text-white">
                  {user.name}
                </p>
                <p className="mt-1 text-[10px] capitalize text-slate-500">
                  {user.role}
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#7f1d2d]/40 bg-[#7f1d2d]/20 text-[#f18a9b]">
                <UserRound size={19} />
              </div>
            </div>
          </div>
        </header>

        {error && (
          <div className="mx-4 mt-4 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300 sm:mx-7 lg:mx-9">
            {error}
          </div>
        )}

        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-7 lg:p-9">
          {children}
        </main>
      </div>
    </div>
  );
}
