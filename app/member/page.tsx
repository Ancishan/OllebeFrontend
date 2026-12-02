"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FileText,
  LogOut,
  User,
  Loader2,
  Target,
  TrendingUp,
  Award,
  RefreshCw,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

type UserData = {
  id: number;
  name: string;
  email: string;
  role: string;
};

type Analytics = {
  month: string;
  totalReportDays: number;
  totals: Record<string, number>;
  target: Record<string, number>;
  primaryMetric: string | null;
  primaryTarget: number;
  achieved: number;
  progress: number;
  achievement: string | null;
  daily: Array<Record<string, string | number>>;
};

type AnalyticsResponse = {
  success: boolean;
  analytics: Analytics;
};

const METRICS = [
  { key: "whatsapp_leads", label: "WhatsApp Leads", group: "WhatsApp" },
  {
    key: "whatsapp_conversations",
    label: "WhatsApp Conversations",
    group: "WhatsApp",
  },
  {
    key: "whatsapp_missed_calls",
    label: "WhatsApp Missed Calls",
    group: "WhatsApp",
  },
  {
    key: "whatsapp_consultations",
    label: "WhatsApp Consultations",
    group: "WhatsApp",
  },

  { key: "messenger_leads", label: "Messenger Leads", group: "Messenger" },
  {
    key: "messenger_conversations",
    label: "Messenger Conversations",
    group: "Messenger",
  },
  {
    key: "messenger_missed_calls",
    label: "Messenger Missed Calls",
    group: "Messenger",
  },
  {
    key: "messenger_consultations",
    label: "Messenger Consultations",
    group: "Messenger",
  },

  {
    key: "repeat_calls_made",
    label: "Repeat Calls Made",
    group: "Repeat Customers",
  },
  {
    key: "repeat_calls_answered",
    label: "Repeat Calls Answered",
    group: "Repeat Customers",
  },
  {
    key: "repeat_calls_no_answer",
    label: "Repeat Calls No Answer",
    group: "Repeat Customers",
  },
  {
    key: "repeat_confirmed_orders",
    label: "Repeat Confirmed Orders",
    group: "Repeat Customers",
  },

  { key: "new_orders", label: "New Orders", group: "Orders" },
  { key: "confirmed_orders", label: "Confirmed Orders", group: "Orders" },
];

const GROUPS = ["WhatsApp", "Messenger", "Repeat Customers", "Orders"];

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function getBadgeColor(achievement: string | null) {
  switch (achievement) {
    case "ULTRA":
      return "bg-purple-500/15 text-purple-300 border-purple-500/30";
    case "PROMAX":
      return "bg-blue-500/15 text-blue-300 border-blue-500/30";
    case "PRO":
      return "bg-green-500/15 text-green-300 border-green-500/30";
    default:
      return "bg-slate-700 text-slate-300 border-slate-600";
  }
}

export default function MemberDashboard() {
  const router = useRouter();

  const [user, setUser] = useState<UserData | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [month, setMonth] = useState(currentMonth());
  const [loading, setLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  // Authenticate once when the page opens.
  useEffect(() => {
    let active = true;

    async function checkMember() {
      try {
        const response = await apiRequest<{
          success: boolean;
          user: UserData;
        }>("/auth/me");

        if (!response.success || !response.user) {
          router.replace("/login");
          return;
        }

        if (response.user.role !== "member") {
          router.replace(response.user.role === "admin" ? "/admin" : "/login");
          return;
        }

        if (active) {
          setUser(response.user);
        }
      } catch {
        router.replace("/login");
      } finally {
        if (active) setLoading(false);
      }
    }

    checkMember();

    return () => {
      active = false;
    };
  }, [router]);

  // Load analytics when the authenticated member or selected month changes.
  const loadAnalytics = useCallback(async (selectedMonth: string) => {
    setAnalyticsLoading(true);
    setError("");

    try {
      const response = await apiRequest<AnalyticsResponse>(
        `/analytics/me?month=${encodeURIComponent(selectedMonth)}`,
      );

      if (response.success) {
        setAnalytics(response.analytics);
      } else {
        setAnalytics(null);
        setError("Unable to load monthly performance.");
      }
    } catch (err) {
      setAnalytics(null);
      setError(
        err instanceof Error ? err.message : "Unable to load monthly targets.",
      );
    } finally {
      setAnalyticsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    loadAnalytics(month);
  }, [user, month, loadAnalytics]);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <Loader2 className="animate-spin" size={30} />
      </div>
    );
  }

  if (!user) return null;

  const targetMetrics = METRICS.filter(
    (metric) => Number(analytics?.target?.[metric.key] || 0) > 0,
  );

  return (
    <main className="min-h-screen bg-slate-950 p-4 text-white md:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <header className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold md:text-3xl">
              OLLEBE Member Portal
            </h1>
            <p className="mt-2 text-slate-400">Welcome back, {user.name}</p>
          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-3 hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loggingOut ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              <LogOut size={18} />
            )}
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </header>

        {/* Profile */}
        <section className="mb-7 rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
              <User size={25} />
            </div>
            <div>
              <h2 className="text-lg font-semibold">{user.name}</h2>
              <p className="text-sm text-slate-400">{user.email}</p>
              <p className="mt-1 text-xs uppercase tracking-wider text-blue-400">
                Member Account
              </p>
            </div>
          </div>
        </section>

        {/* Month Selection */}
        <section className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold">Monthly Performance</h2>
            <p className="mt-1 text-sm text-slate-400">
              Your monthly targets assigned by Admin
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="report-month" className="text-sm text-slate-400">
              Select Month
            </label>
            <input
              id="report-month"
              type="month"
              value={month}
              onChange={(event) => setMonth(event.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
            />
          </div>
        </section>

        {/* Analytics */}
        {analyticsLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="animate-spin text-blue-400" size={32} />
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-red-300">
            <p>{error}</p>
            <button
              onClick={() => loadAnalytics(month)}
              className="mt-3 inline-flex items-center gap-2 underline"
            >
              <RefreshCw size={15} />
              Retry
            </button>
          </div>
        ) : !analytics || !analytics.primaryMetric ? (
          <div className="rounded-2xl border border-yellow-500/30 bg-yellow-500/10 p-8 text-center">
            <Target className="mx-auto mb-3 text-yellow-400" size={38} />
            <h3 className="text-xl font-semibold">
              No Monthly Target Assigned
            </h3>
            <p className="mt-2 text-slate-400">
              Admin has not assigned a target for {month} yet. Please contact
              your Admin.
            </p>
          </div>
        ) : (
          <>
            {/* Main Performance Cards */}
            <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                <Target className="mb-3 text-blue-400" size={25} />
                <p className="text-sm text-slate-400">Primary Target</p>
                <h3 className="mt-2 text-2xl font-bold">
                  {analytics.primaryTarget.toLocaleString()}
                </h3>
                <p className="mt-2 text-xs text-slate-500">
                  {METRICS.find((m) => m.key === analytics.primaryMetric)
                    ?.label || analytics.primaryMetric}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                <TrendingUp className="mb-3 text-green-400" size={25} />
                <p className="text-sm text-slate-400">Achieved</p>
                <h3 className="mt-2 text-2xl font-bold">
                  {analytics.achieved.toLocaleString()}
                </h3>
                <p className="mt-2 text-xs text-slate-500">
                  Primary metric achievement
                </p>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                <Award className="mb-3 text-yellow-400" size={25} />
                <p className="text-sm text-slate-400">Overall Progress</p>
                <h3 className="mt-2 text-2xl font-bold">
                  {analytics.progress.toFixed(2)}%
                </h3>
                <p className="mt-2 text-xs text-slate-500">
                  Against primary target
                </p>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                <FileText className="mb-3 text-purple-400" size={25} />
                <p className="text-sm text-slate-400">Report Days</p>
                <h3 className="mt-2 text-2xl font-bold">
                  {analytics.totalReportDays}
                </h3>
                <p className="mt-2 text-xs text-slate-500">
                  Submitted daily reports
                </p>
              </div>
            </section>

            {/* Achievement */}
            <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-bold">Primary Performance</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    {METRICS.find((m) => m.key === analytics.primaryMetric)
                      ?.label || analytics.primaryMetric}
                  </p>
                </div>

                <span
                  className={`w-fit rounded-full border px-4 py-2 text-sm font-bold ${getBadgeColor(
                    analytics.achievement,
                  )}`}
                >
                  {analytics.achievement || "STARTER"}
                </span>
              </div>

              <div className="mb-2 flex justify-between text-sm">
                <span className="text-slate-400">Progress</span>
                <span className="font-semibold">
                  {analytics.progress.toFixed(2)}%
                </span>
              </div>

              <div className="h-4 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-blue-500 transition-all"
                  style={{
                    width: `${Math.min(Math.max(analytics.progress, 0), 100)}%`,
                  }}
                />
              </div>

              <p className="mt-3 text-sm text-slate-400">
                Achieved: {analytics.achieved.toLocaleString()} / Target:{" "}
                {analytics.primaryTarget.toLocaleString()}
              </p>
            </section>

            {/* All Assigned Targets */}
            <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-5 md:p-6">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold">My Monthly Targets</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    All targets assigned by Admin
                  </p>
                </div>
                <RefreshCw size={20} className="text-slate-500" />
              </div>

              {targetMetrics.length === 0 ? (
                <p className="text-slate-400">
                  No individual targets have been assigned.
                </p>
              ) : (
                GROUPS.map((group) => {
                  const items = targetMetrics.filter(
                    (metric) => metric.group === group,
                  );

                  if (!items.length) return null;

                  return (
                    <div key={group} className="mb-7 last:mb-0">
                      <h3 className="mb-4 font-semibold text-blue-300">
                        {group}
                      </h3>

                      <div className="grid gap-4 md:grid-cols-2">
                        {items.map((metric) => {
                          const target = Number(
                            analytics.target[metric.key] || 0,
                          );
                          const achieved = Number(
                            analytics.totals[metric.key] || 0,
                          );
                          const percentage =
                            target > 0 ? (achieved / target) * 100 : 0;
                          const isPrimary =
                            analytics.primaryMetric === metric.key;

                          return (
                            <div
                              key={metric.key}
                              className={`rounded-xl border p-4 ${
                                isPrimary
                                  ? "border-blue-500/50 bg-blue-500/5"
                                  : "border-slate-800 bg-slate-950/60"
                              }`}
                            >
                              <div className="flex justify-between gap-3">
                                <div>
                                  <p className="font-medium">{metric.label}</p>
                                  {isPrimary && (
                                    <span className="text-xs text-blue-400">
                                      Primary Target
                                    </span>
                                  )}
                                </div>

                                <span className="text-sm font-semibold text-blue-300">
                                  {percentage.toFixed(1)}%
                                </span>
                              </div>

                              <div className="mb-2 mt-4 flex justify-between text-sm text-slate-400">
                                <span>
                                  Achieved: {achieved.toLocaleString()}
                                </span>
                                <span>Target: {target.toLocaleString()}</span>
                              </div>

                              <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                                <div
                                  className="h-full rounded-full bg-blue-500"
                                  style={{
                                    width: `${Math.min(
                                      Math.max(percentage, 0),
                                      100,
                                    )}%`,
                                  }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </section>
          </>
        )}

        {/* Daily Report Link */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold">Daily Report</h2>
              <p className="mt-2 text-sm text-slate-400">
                Submit your daily performance report.
              </p>
            </div>

            <Link
              href="/member/report"
              className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 hover:bg-blue-700"
            >
              <FileText size={18} />
              Submit Daily Report
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
