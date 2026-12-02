
"use client";

import {
  Users,
  Target,
  FileText,
  TrendingUp,
  ArrowUpRight,
  CalendarDays,
  Activity,
  Clock3,
  Plus,
  ChartNoAxesCombined,
} from "lucide-react";

const stats = [
  {
    title: "Total Members",
    value: "—",
    note: "Member data not connected",
    icon: Users,
  },
  {
    title: "Monthly Target",
    value: "—",
    note: "Target data not connected",
    icon: Target,
  },
  {
    title: "Reports Submitted",
    value: "—",
    note: "Report data not connected",
    icon: FileText,
  },
  {
    title: "Overall Performance",
    value: "—",
    note: "Analytics not connected",
    icon: TrendingUp,
  },
];

const quickActions = [
  {
    title: "Add New Member",
    description: "Create a member account",
    href: "/admin/members",
    icon: Users,
  },
  {
    title: "Assign Monthly Target",
    description: "Set individual member goals",
    href: "/admin/targets",
    icon: Target,
  },
  {
    title: "View Daily Reports",
    description: "Review submitted activities",
    href: "/admin/reports",
    icon: FileText,
  },
];

export default function AdminDashboard() {
  const currentMonth = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="space-y-7">
      {/* Welcome */}
      <section className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#21121a] via-[#17131c] to-[#11141c] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full bg-[#7f1d2d]/20 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#e8798c]/20 bg-[#7f1d2d]/20 px-3 py-1.5 text-[10px] font-bold tracking-wider text-[#f18a9b]">
              <Activity size={13} />
              ADMIN CONTROL CENTER
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Welcome to OLLEBE
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
              Manage your team, assign monthly targets, monitor daily reports
              and track overall agency performance from one place.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 rounded-xl border border-white/[0.08] bg-black/20 px-4 py-3">
            <CalendarDays size={19} className="text-[#e8798c]" />
            <div>
              <p className="text-[10px] text-slate-500">CURRENT MONTH</p>
              <p className="mt-1 text-sm font-semibold text-white">
                {currentMonth}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white">Performance Overview</h2>
            <p className="mt-1 text-xs text-slate-500">
              Live statistics will appear after API integration
            </p>
          </div>
          <span className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[10px] font-medium text-slate-400">
            {currentMonth}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="group rounded-2xl border border-white/[0.07] bg-[#11141c] p-5 transition hover:border-[#7f1d2d]/50 hover:bg-[#151720]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#7f1d2d]/15 text-[#e8798c]">
                    <Icon size={20} />
                  </div>
                  <ArrowUpRight
                    size={17}
                    className="text-slate-600 transition group-hover:text-[#e8798c]"
                  />
                </div>

                <p className="mt-5 text-xs font-medium text-slate-400">
                  {item.title}
                </p>
                <h3 className="mt-2 text-3xl font-bold tracking-tight text-white">
                  {item.value}
                </h3>
                <p className="mt-2 text-[10px] text-slate-600">
                  {item.note}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main content grid */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Performance chart placeholder */}
        <div className="rounded-2xl border border-white/[0.07] bg-[#11141c] p-5 sm:p-6 xl:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-white">
                Performance Analytics
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Monthly performance overview
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] px-3 py-2 text-xs text-slate-400">
              <ChartNoAxesCombined size={15} />
              Monthly
            </div>
          </div>

          <div className="mt-7 flex min-h-[230px] flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-5 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#7f1d2d]/15 text-[#e8798c]">
              <ChartNoAxesCombined size={23} />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-slate-300">
              Analytics will appear here
            </h3>
            <p className="mt-2 max-w-sm text-xs leading-5 text-slate-500">
              Once members submit daily reports, this section will show
              monthly targets, achievements and performance trends.
            </p>
          </div>
        </div>

        {/* Quick actions */}
        <div className="rounded-2xl border border-white/[0.07] bg-[#11141c] p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-base font-bold text-white">Quick Actions</h2>
            <p className="mt-1 text-xs text-slate-500">
              Frequently used admin tools
            </p>
          </div>

          <div className="space-y-3">
            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <a
                  key={action.title}
                  href={action.href}
                  className="group flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 transition hover:border-[#7f1d2d]/40 hover:bg-[#7f1d2d]/10"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#7f1d2d]/15 text-[#e8798c]">
                    <Icon size={18} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-200">
                      {action.title}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-500">
                      {action.description}
                    </p>
                  </div>

                  <Plus
                    size={16}
                    className="text-slate-600 transition group-hover:text-[#e8798c]"
                  />
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom section */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/[0.07] bg-[#11141c] p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
              <Clock3 size={19} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Recent Reports</h2>
              <p className="mt-1 text-[10px] text-slate-500">
                Latest member submissions
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-dashed border-white/10 py-8 text-center">
            <FileText className="mx-auto text-slate-600" size={23} />
            <p className="mt-3 text-xs text-slate-400">
              No report data connected yet
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#11141c] p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
              <TrophyIcon />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Top Performers</h2>
              <p className="mt-1 text-[10px] text-slate-500">
                Monthly member leaderboard
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-dashed border-white/10 py-8 text-center">
            <Users className="mx-auto text-slate-600" size={23} />
            <p className="mt-3 text-xs text-slate-400">
              Leaderboard will appear after reports are submitted
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/[0.06] pt-5 text-center text-[10px] text-slate-600">
        © {new Date().getFullYear()} OLLEBE. All rights reserved.
      </footer>
    </div>
  );
}

function TrophyIcon() {
  return <span className="text-lg">🏆</span>;
}
