
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Target,
  Users,
  Search,
  CalendarDays,
  Save,
  X,
  LoaderCircle,
  Pencil,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Trophy,
  MessageCircle,
  Phone,
  ShoppingBag,
  BarChart3,
} from "lucide-react";

import { apiRequest } from "@/lib/api";

type MetricKey =
  | "whatsapp_leads"
  | "messenger_leads"
  | "repeat_confirmed_orders"
  | "confirmed_orders"
  | "new_orders"
  | "repeat_calls_made"
  | "whatsapp_conversations"
  | "messenger_conversations"
  | "whatsapp_consultations"
  | "messenger_consultations";

type Targets = Record<MetricKey, number>;

type Member = {
  id: number | string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
};

type MemberResponse = {
  success: boolean;
  members: Member[];
};

type MemberTarget = {
  userId: number | string;
  memberName: string;
  memberEmail: string;
  month: string;
  targets: Targets;
  primaryMetric: MetricKey;
};

type TargetListResponse = {
  success: boolean;
  targets: MemberTarget[];
};

type TargetSaveResponse = {
  success: boolean;
  target: {
    userId: number | string;
    month: string;
    targets: Targets;
    primaryMetric: MetricKey;
  };
};

const metricGroups = [
  {
    title: "WhatsApp Performance",
    icon: MessageCircle,
    color: "emerald",
    metrics: [
      { key: "whatsapp_leads", label: "WhatsApp Leads" },
      { key: "whatsapp_conversations", label: "Conversations" },
      { key: "whatsapp_consultations", label: "Consultation Requests" },
    ],
  },
  {
    title: "Messenger Performance",
    icon: MessageCircle,
    color: "blue",
    metrics: [
      { key: "messenger_leads", label: "Messenger Leads" },
      { key: "messenger_conversations", label: "Conversations" },
      { key: "messenger_consultations", label: "Consultation Requests" },
    ],
  },
  {
    title: "Repeat Customer Performance",
    icon: Phone,
    color: "amber",
    metrics: [
      { key: "repeat_calls_made", label: "Repeat Customer Calls Made" },
      {
        key: "repeat_confirmed_orders",
        label: "Repeat Confirmed Orders",
      },
    ],
  },
  {
    title: "Order Performance",
    icon: ShoppingBag,
    color: "rose",
    metrics: [
      { key: "new_orders", label: "New Orders" },
      { key: "confirmed_orders", label: "Confirmed Orders" },
    ],
  },
] as const;

const allMetrics = metricGroups.flatMap((group) =>
  group.metrics.map((metric) => ({
    key: metric.key as MetricKey,
    label: metric.label,
  }))
);

const emptyTargets: Targets = {
  whatsapp_leads: 0,
  messenger_leads: 0,
  repeat_confirmed_orders: 0,
  confirmed_orders: 0,
  new_orders: 0,
  repeat_calls_made: 0,
  whatsapp_conversations: 0,
  messenger_conversations: 0,
  whatsapp_consultations: 0,
  messenger_consultations: 0,
};

function getCurrentMonth() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function formatMonth(month: string) {
  if (!/^\d{4}-\d{2}$/.test(month)) return month;

  const [year, monthNumber] = month.split("-").map(Number);

  return new Date(year, monthNumber - 1, 1).toLocaleDateString(
    "en-US",
    {
      month: "long",
      year: "numeric",
    }
  );
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

export default function MonthlyTargetsPage() {
  const [month, setMonth] = useState(getCurrentMonth);
  const [members, setMembers] = useState<Member[]>([]);
  const [assignedTargets, setAssignedTargets] = useState<MemberTarget[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  const [targets, setTargets] = useState<Targets>(emptyTargets);
  const [primaryMetric, setPrimaryMetric] =
    useState<MetricKey>("confirmed_orders");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [memberResponse, targetResponse] = await Promise.all([
        apiRequest<MemberResponse>("/admin/members"),
        apiRequest<TargetListResponse>(`/admin/targets/${month}`),
      ]);

      setMembers(memberResponse.members || []);
      setAssignedTargets(targetResponse.targets || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load monthly targets."
      );
    } finally {
      setLoading(false);
    }
  }, [month]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const targetMap = useMemo(() => {
    return new Map(
      assignedTargets.map((item) => [String(item.userId), item])
    );
  }, [assignedTargets]);

  const filteredMembers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return members.filter((member) => {
      const matchesSearch =
        !query ||
        member.name.toLowerCase().includes(query) ||
        member.email.toLowerCase().includes(query);

      const matchesFilter =
        filter === "all" ||
        (filter === "assigned" && targetMap.has(String(member.id))) ||
        (filter === "unassigned" && !targetMap.has(String(member.id)));

      return matchesSearch && matchesFilter;
    });
  }, [members, search, filter, targetMap]);

  const assignedCount = members.filter((member) =>
    targetMap.has(String(member.id))
  ).length;

  const openTargetModal = (member: Member) => {
    const existing = targetMap.get(String(member.id));

    setSelectedMember(member);
    setTargets({
      ...emptyTargets,
      ...(existing?.targets || {}),
    });
    setPrimaryMetric(
      existing?.primaryMetric || "confirmed_orders"
    );
    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setSelectedMember(null);
    setTargets(emptyTargets);
    setError("");
  };

  const updateMetric = (key: MetricKey, value: string) => {
    if (value === "") {
      setTargets((previous) => ({
        ...previous,
        [key]: 0,
      }));
      return;
    }

    const parsed = Number(value);

    if (!Number.isSafeInteger(parsed) || parsed < 0) return;

    setTargets((previous) => ({
      ...previous,
      [key]: parsed,
    }));
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!selectedMember) return;

    setError("");
    setSuccess("");

    if (targets[primaryMetric] <= 0) {
      setError(
        "Primary Performance Target must be greater than zero."
      );
      return;
    }

    setSaving(true);

    try {
      const response = await apiRequest<TargetSaveResponse>(
        `/admin/targets/${selectedMember.id}/${month}`,
        {
          method: "PUT",
          body: {
            targets,
            primaryMetric,
          },
        }
      );

      const savedTarget: MemberTarget = {
        userId: response.target.userId,
        memberName: selectedMember.name,
        memberEmail: selectedMember.email,
        month: response.target.month,
        targets: response.target.targets,
        primaryMetric: response.target.primaryMetric,
      };

      setAssignedTargets((previous) => {
        const withoutOld = previous.filter(
          (item) =>
            String(item.userId) !== String(savedTarget.userId)
        );

        return [...withoutOld, savedTarget];
      });

      setSuccess(
        `Monthly target saved for ${selectedMember.name}.`
      );

      setModalOpen(false);
      setSelectedMember(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save monthly target."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-7">
      {/* Heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Target size={14} />
            <span>Management</span>
            <span>/</span>
            <span className="text-[#e8798c]">Monthly Targets</span>
          </div>

          <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
            Monthly Target Management
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Assign individual performance goals to your team members.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#11141c] px-4 py-3">
          <CalendarDays size={18} className="text-[#e8798c]" />
          <div>
            <label
              htmlFor="target-month"
              className="block text-[10px] font-semibold text-slate-500"
            >
              SELECT MONTH
            </label>
            <input
              id="target-month"
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="mt-1 bg-transparent text-sm font-semibold text-white outline-none [color-scheme:dark]"
            />
          </div>
        </div>
      </section>

      {/* Alerts */}
      {error && !modalOpen && (
        <AlertMessage type="error" message={error} />
      )}

      {success && (
        <AlertMessage
          type="success"
          message={success}
          onClose={() => setSuccess("")}
        />
      )}

      {/* Summary */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          title="Total Members"
          value={members.length}
          icon={<Users size={20} />}
          color="rose"
        />

        <SummaryCard
          title="Targets Assigned"
          value={assignedCount}
          icon={<CheckCircle2 size={20} />}
          color="green"
        />

        <SummaryCard
          title="Pending Assignment"
          value={Math.max(0, members.length - assignedCount)}
          icon={<Target size={20} />}
          color="amber"
        />
      </section>

      {/* Achievement levels */}
      <section className="rounded-2xl border border-white/[0.07] bg-[#11141c] p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7f1d2d]/15 text-[#e8798c]">
            <Trophy size={20} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">
              Achievement Levels
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Based on each member's selected primary metric
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <AchievementCard
            name="STARTER"
            range="Below 80%"
            description="Getting started"
            color="slate"
          />
          <AchievementCard
            name="PRO"
            range="80% – 99.99%"
            description="Strong progress"
            color="blue"
          />
          <AchievementCard
            name="PROMAX"
            range="100% – 119.99%"
            description="Target achieved"
            color="purple"
          />
          <AchievementCard
            name="ULTRA"
            range="120% or above"
            description="Exceptional result"
            color="amber"
          />
        </div>
      </section>

      {/* Member table */}
      <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#11141c]">
        <div className="flex flex-col gap-4 border-b border-white/[0.07] p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-bold text-white">
              Member Target Assignments
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {formatMonth(month)} · {filteredMembers.length} members
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search members..."
                className="w-full rounded-xl border border-white/10 bg-[#0b0d12] py-2.5 pl-9 pr-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#7f1d2d] sm:w-56"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0b0d12] px-4 py-2.5 text-sm text-slate-300 outline-none focus:border-[#7f1d2d]"
            >
              <option value="all">All Members</option>
              <option value="assigned">Target Assigned</option>
              <option value="unassigned">Not Assigned</option>
            </select>

            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loading}
              className="flex items-center justify-center rounded-xl border border-white/10 px-3 py-2.5 text-slate-400 hover:bg-white/5 hover:text-white disabled:opacity-50"
              title="Refresh"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left">
            <thead>
              <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Member
                </th>
                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Primary Metric
                </th>
                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Primary Target
                </th>
                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Other Targets
                </th>
                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Assignment
                </th>
                <th className="px-5 py-4 text-right text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/[0.05]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <LoaderCircle
                      className="mx-auto animate-spin text-[#e8798c]"
                      size={25}
                    />
                    <p className="mt-3 text-xs text-slate-500">
                      Loading target assignments...
                    </p>
                  </td>
                </tr>
              ) : filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <Users
                      size={28}
                      className="mx-auto text-slate-600"
                    />
                    <p className="mt-3 text-sm text-slate-300">
                      No members found
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Create a member first or change your search.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredMembers.map((member) => {
                  const assigned = targetMap.get(String(member.id));

                  const primary = assigned
                    ? allMetrics.find(
                        (metric) =>
                          metric.key === assigned.primaryMetric
                      )
                    : null;

                  const primaryValue = assigned
                    ? assigned.targets?.[assigned.primaryMetric] ?? 0
                    : 0;

                  const otherCount = assigned
                    ? allMetrics.filter(
                        (metric) =>
                          metric.key !== assigned.primaryMetric &&
                          (assigned.targets?.[metric.key] ?? 0) > 0
                      ).length
                    : 0;

                  return (
                    <tr
                      key={member.id}
                      className="transition hover:bg-white/[0.025]"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-white">
                          {member.name}
                        </p>
                        <p className="mt-1 text-[10px] text-slate-500">
                          {member.email}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        {assigned && primary ? (
                          <span className="rounded-lg border border-[#7f1d2d]/30 bg-[#7f1d2d]/10 px-2.5 py-1.5 text-[10px] font-medium text-[#f18a9b]">
                            {primary.label}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-600">
                            Not selected
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-base font-bold text-white">
                          {assigned
                            ? formatNumber(primaryValue)
                            : "—"}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-xs text-slate-400">
                        {assigned
                          ? `${otherCount} additional targets`
                          : "—"}
                      </td>

                      <td className="px-5 py-4">
                        {assigned ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1.5 text-[10px] font-semibold text-emerald-400">
                            <CheckCircle2 size={12} />
                            Assigned
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1.5 text-[10px] font-semibold text-amber-400">
                            <AlertCircle size={12} />
                            Pending
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => openTargetModal(member)}
                          className="inline-flex items-center gap-2 rounded-lg border border-[#7f1d2d]/30 bg-[#7f1d2d]/10 px-3 py-2 text-xs font-semibold text-[#f18a9b] transition hover:bg-[#7f1d2d]/25"
                        >
                          <Pencil size={14} />
                          {assigned ? "Edit Target" : "Set Target"}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-white/[0.06] px-5 py-4">
          <p className="text-[10px] text-slate-600">
            Targets are stored separately for each member and month.
          </p>
        </div>
      </section>

      {/* Target modal */}
      {modalOpen && selectedMember && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-[#141720] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-5 sm:px-7">
              <div>
                <div className="flex items-center gap-2 text-[10px] font-bold tracking-wider text-[#e8798c]">
                  <Target size={14} />
                  MONTHLY TARGET CONFIGURATION
                </div>
                <h2 className="mt-2 text-lg font-bold text-white">
                  {selectedMember.name}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {selectedMember.email} · {formatMonth(month)}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="max-h-[65vh] space-y-6 overflow-y-auto p-5 sm:p-7">
                {error && (
                  <AlertMessage type="error" message={error} />
                )}

                {/* Primary metric */}
                <div className="rounded-xl border border-[#7f1d2d]/30 bg-[#7f1d2d]/10 p-4 sm:p-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-white">
                    <Trophy size={17} className="text-[#e8798c]" />
                    Primary Performance Metric
                  </div>

                  <p className="mt-2 text-xs leading-5 text-slate-400">
                    This metric determines the member's achievement level.
                    Its target must be greater than zero.
                  </p>

                  <select
                    value={primaryMetric}
                    onChange={(e) =>
                      setPrimaryMetric(e.target.value as MetricKey)
                    }
                    className="mt-4 w-full rounded-xl border border-white/10 bg-[#0b0d12] px-4 py-3 text-sm text-white outline-none focus:border-[#7f1d2d]"
                  >
                    {allMetrics.map((metric) => (
                      <option key={metric.key} value={metric.key}>
                        {metric.label}
                      </option>
                    ))}
                  </select>

                  <div className="mt-3">
                    <label className="mb-2 block text-xs font-semibold text-slate-300">
                      Primary Target
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="100000000"
                      step="1"
                      required
                      value={targets[primaryMetric] || ""}
                      onChange={(e) =>
                        updateMetric(primaryMetric, e.target.value)
                      }
                      placeholder="Enter primary target"
                      className="w-full rounded-xl border border-[#7f1d2d]/40 bg-[#0b0d12] px-4 py-3 text-lg font-bold text-white outline-none focus:border-[#e8798c]"
                    />
                  </div>
                </div>

                {/* Other metrics */}
                {metricGroups.map((group) => {
                  const Icon = group.icon;

                  return (
                    <div
                      key={group.title}
                      className="rounded-xl border border-white/[0.07] bg-[#0b0d12]/60 p-4 sm:p-5"
                    >
                      <div className="mb-4 flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.05] text-[#e8798c]">
                          <Icon size={17} />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-white">
                            {group.title}
                          </h3>
                          <p className="mt-1 text-[10px] text-slate-500">
                            Set individual monthly goals
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {group.metrics
                          .filter(
                            (metric) => metric.key !== primaryMetric
                          )
                          .map((metric) => (
                            <div key={metric.key}>
                              <label className="mb-2 block text-xs font-medium text-slate-400">
                                {metric.label}
                              </label>

                              <input
                                type="number"
                                min="0"
                                max="100000000"
                                step="1"
                                value={
                                  targets[metric.key as MetricKey] || ""
                                }
                                onChange={(e) =>
                                  updateMetric(
                                    metric.key as MetricKey,
                                    e.target.value
                                  )
                                }
                                placeholder="0"
                                className="w-full rounded-xl border border-white/10 bg-[#11141c] px-4 py-3 text-sm text-white outline-none transition focus:border-[#7f1d2d]"
                              />
                            </div>
                          ))}
                      </div>
                    </div>
                  );
                })}

                <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                  <p className="text-xs font-semibold text-slate-300">
                    Important
                  </p>
                  <p className="mt-2 text-[11px] leading-5 text-slate-500">
                    The selected primary metric controls the achievement
                    calculation. Other targets are tracked separately.
                    Setting a value to zero means no target is assigned
                    for that metric.
                  </p>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-white/[0.07] p-5 sm:flex-row sm:justify-end sm:px-7">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-slate-300 hover:bg-white/5 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7f1d2d] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#982638] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Saving Target...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      Save Monthly Target
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: "rose" | "green" | "amber";
}) {
  const styles = {
    rose: "bg-[#7f1d2d]/15 text-[#e8798c]",
    green: "bg-emerald-500/10 text-emerald-400",
    amber: "bg-amber-500/10 text-amber-400",
  };

  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#11141c] p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-slate-400">{title}</p>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${styles[color]}`}>
          {icon}
        </div>
      </div>
      <h3 className="mt-4 text-3xl font-bold text-white">
        {formatNumber(value)}
      </h3>
    </div>
  );
}

function AchievementCard({
  name,
  range,
  description,
  color,
}: {
  name: string;
  range: string;
  description: string;
  color: "slate" | "blue" | "purple" | "amber";
}) {
  const styles = {
    slate: "border-slate-500/20 bg-slate-500/10 text-slate-300",
    blue: "border-blue-500/20 bg-blue-500/10 text-blue-300",
    purple: "border-purple-500/20 bg-purple-500/10 text-purple-300",
    amber: "border-amber-500/20 bg-amber-500/10 text-amber-300",
  };

  return (
    <div className={`rounded-xl border p-4 ${styles[color]}`}>
      <p className="text-xs font-extrabold tracking-wider">{name}</p>
      <p className="mt-2 text-sm font-bold">{range}</p>
      <p className="mt-1 text-[10px] opacity-70">{description}</p>
    </div>
  );
}

function AlertMessage({
  type,
  message,
  onClose,
}: {
  type: "error" | "success";
  message: string;
  onClose?: () => void;
}) {
  const isError = type === "error";

  return (
    <div
      className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
        isError
          ? "border-red-500/20 bg-red-500/10 text-red-300"
          : "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
      }`}
    >
      {isError ? (
        <AlertCircle size={18} className="mt-0.5 shrink-0" />
      ) : (
        <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
      )}

      <p className="flex-1">{message}</p>

      {onClose && (
        <button type="button" onClick={onClose} aria-label="Dismiss">
          <X size={16} />
        </button>
      )}
    </div>
  );
}
