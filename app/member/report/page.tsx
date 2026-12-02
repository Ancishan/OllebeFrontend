
"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";

import {
  CalendarDays,
  MessageCircle,
  Phone,
  ShoppingBag,
  Save,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  FileText,
  RotateCcw,
  BarChart3,
} from "lucide-react";

import { apiRequest } from "@/lib/api";

type ReportValues = {
  whatsapp_leads: number;
  whatsapp_conversations: number;
  whatsapp_missed_calls: number;
  whatsapp_consultations: number;
  messenger_leads: number;
  messenger_conversations: number;
  messenger_missed_calls: number;
  messenger_consultations: number;
  repeat_calls_made: number;
  repeat_calls_answered: number;
  repeat_calls_no_answer: number;
  repeat_confirmed_orders: number;
  new_orders: number;
  confirmed_orders: number;
};

type MetricKey = keyof ReportValues;

type SavedReport = Partial<ReportValues> & {
  report_date?: string;
  notes?: string;
};

type ApiReportsResponse = {
  success?: boolean;
  reports?: SavedReport[];
  data?: SavedReport[] | { reports?: SavedReport[] };
  report?: SavedReport;
};

type AuthResponse = {
  success?: boolean;
  user?: {
    id: number;
    name: string;
    email: string;
    role: string;
  };
};

const emptyReport: ReportValues = {
  whatsapp_leads: 0,
  whatsapp_conversations: 0,
  whatsapp_missed_calls: 0,
  whatsapp_consultations: 0,
  messenger_leads: 0,
  messenger_conversations: 0,
  messenger_missed_calls: 0,
  messenger_consultations: 0,
  repeat_calls_made: 0,
  repeat_calls_answered: 0,
  repeat_calls_no_answer: 0,
  repeat_confirmed_orders: 0,
  new_orders: 0,
  confirmed_orders: 0,
};

const reportGroups = [
  {
    title: "WhatsApp Performance",
    subtitle: "WhatsApp leads and communication activities",
    icon: MessageCircle,
    fields: [
      { key: "whatsapp_leads", label: "WhatsApp Leads" },
      { key: "whatsapp_conversations", label: "Conversations" },
      { key: "whatsapp_missed_calls", label: "Missed / No Answer Calls" },
      { key: "whatsapp_consultations", label: "Consultation Requests" },
    ],
  },
  {
    title: "Messenger Performance",
    subtitle: "Messenger leads and communication activities",
    icon: MessageCircle,
    fields: [
      { key: "messenger_leads", label: "Messenger Leads" },
      { key: "messenger_conversations", label: "Conversations" },
      { key: "messenger_missed_calls", label: "Missed / No Answer Calls" },
      { key: "messenger_consultations", label: "Consultation Requests" },
    ],
  },
  {
    title: "Repeat Customer Performance",
    subtitle: "Follow-up calls and repeat customer orders",
    icon: Phone,
    fields: [
      { key: "repeat_calls_made", label: "Calls Made" },
      { key: "repeat_calls_answered", label: "Calls Answered" },
      { key: "repeat_calls_no_answer", label: "No Answer Calls" },
      { key: "repeat_confirmed_orders", label: "Repeat Confirmed Orders" },
    ],
  },
  {
    title: "Order Performance",
    subtitle: "New and confirmed orders",
    icon: ShoppingBag,
    fields: [
      { key: "new_orders", label: "New Orders" },
      { key: "confirmed_orders", label: "Confirmed Orders" },
    ],
  },
] as const;

function getLocalDate(): string {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getReportValues(
  saved: SavedReport | null | undefined
): ReportValues {
  if (!saved) return { ...emptyReport };

  const values = { ...emptyReport };

  (Object.keys(values) as MetricKey[]).forEach((key) => {
    const value = Number(saved[key] ?? 0);

    values[key] =
      Number.isSafeInteger(value) && value >= 0 ? value : 0;
  });

  return values;
}

function extractReports(
  response: ApiReportsResponse | SavedReport[]
): SavedReport[] {
  if (Array.isArray(response)) return response;

  if (Array.isArray(response.reports)) {
    return response.reports;
  }

  if (Array.isArray(response.data)) {
    return response.data;
  }

  if (
    response.data &&
    !Array.isArray(response.data) &&
    Array.isArray(response.data.reports)
  ) {
    return response.data.reports;
  }

  return [];
}

export default function DailyReportPage() {
  const router = useRouter();

  // Authentication
  const [authChecking, setAuthChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  const [reportDate, setReportDate] = useState("");
  const [today, setToday] = useState("");

  const [report, setReport] = useState<ReportValues>({
    ...emptyReport,
  });

  const [notes, setNotes] = useState("");

  const [loadingReport, setLoadingReport] = useState(false);
  const [saving, setSaving] = useState(false);

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const requestNumber = useRef(0);

  // Check login and member role before showing the page.
  useEffect(() => {
    let active = true;

    async function checkAuthentication() {
      try {
        const response = await apiRequest<AuthResponse>("/auth/me");

        if (!response?.success || !response.user) {
          router.replace("/login");
          return;
        }

        if (response.user.role !== "member") {
          router.replace(
            response.user.role === "admin" ? "/admin" : "/login"
          );
          return;
        }

        if (active) {
          setAuthorized(true);
        }
      } catch {
        router.replace("/login");
      } finally {
        if (active) {
          setAuthChecking(false);
        }
      }
    }

    checkAuthentication();

    return () => {
      active = false;
    };
  }, [router]);

  async function loadDailyReport(date: string) {
    if (!date) return;

    const currentRequest = ++requestNumber.current;

    setLoadingReport(true);
    setError("");
    setSuccess("");

    try {
      const month = date.slice(0, 7);

      const response = await apiRequest<
        ApiReportsResponse | SavedReport[]
      >(`/reports?month=${encodeURIComponent(month)}`);

      if (currentRequest !== requestNumber.current) return;

      const reports = extractReports(response);

      const existingReport = reports.find(
        (item) => item.report_date === date
      );

      if (existingReport) {
        setReport(getReportValues(existingReport));
        setNotes(String(existingReport.notes ?? ""));
      } else {
        setReport({ ...emptyReport });
        setNotes("");
      }
    } catch (err) {
      if (currentRequest !== requestNumber.current) return;

      setReport({ ...emptyReport });
      setNotes("");

      setError(
        err instanceof Error
          ? `Could not load report: ${err.message}`
          : "Could not load the report from the server."
      );
    } finally {
      if (currentRequest === requestNumber.current) {
        setLoadingReport(false);
      }
    }
  }

  // Initialize date and load saved report only after authentication.
  useEffect(() => {
    if (!authorized) return;

    const currentDate = getLocalDate();

    setToday(currentDate);
    setReportDate(currentDate);

    void loadDailyReport(currentDate);

    return () => {
      requestNumber.current += 1;
    };
  }, [authorized]);

  const totalActivities = Object.values(report).reduce(
    (total, value) => total + value,
    0
  );

  function updateValue(key: MetricKey, value: string) {
    setSuccess("");
    setError("");

    if (value === "") {
      setReport((previous) => ({
        ...previous,
        [key]: 0,
      }));
      return;
    }

    const number = Number(value);

    if (
      !Number.isSafeInteger(number) ||
      number < 0 ||
      number > 1000000
    ) {
      return;
    }

    setReport((previous) => ({
      ...previous,
      [key]: number,
    }));
  }

  function validateReport(): string {
    if (!reportDate) {
      return "Please select a report date.";
    }

    if (reportDate > today) {
      return "Future dates are not allowed.";
    }

    if (notes.length > 2000) {
      return "Notes cannot exceed 2000 characters.";
    }

    if (
      report.repeat_calls_answered +
        report.repeat_calls_no_answer >
      report.repeat_calls_made
    ) {
      return "Answered calls + no-answer calls cannot exceed calls made.";
    }

    return "";
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");

    const validationError = validateReport();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);

    try {
      const response = await apiRequest<{
        success: boolean;
        report?: SavedReport;
        message?: string;
      }>("/reports", {
        method: "POST",
        body: {
          reportDate,
          ...report,
          notes: notes.trim(),
        },
      });

      if (!response?.success || !response.report) {
        throw new Error(
          response?.message ||
            "Server did not confirm that the report was saved."
        );
      }

      setReport(getReportValues(response.report));
      setNotes(String(response.report.notes ?? ""));

      setSuccess(
        `Report for ${reportDate} saved successfully.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while saving the report."
      );
    } finally {
      setSaving(false);
    }
  }

  function handleDateChange(date: string) {
    if (!date) return;

    setReportDate(date);
    void loadDailyReport(date);
  }

  function resetForm() {
    const confirmed = window.confirm(
      "Clear all values from this form? This will not delete the saved database report."
    );

    if (!confirmed) return;

    setReport({ ...emptyReport });
    setNotes("");
    setSuccess("");
    setError("");
  }

  // Hide page until authentication has been checked.
  if (authChecking) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <LoaderCircle
            size={35}
            className="mx-auto animate-spin text-[#e8798c]"
          />
          <p className="mt-4 text-sm text-slate-400">
            Checking authentication...
          </p>
        </div>
      </div>
    );
  }

  if (!authorized) {
    return null;
  }

  return (
    <div className="space-y-7">
      <section>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <FileText size={14} />
          <span>Member</span>
          <span>/</span>
          <span className="text-[#e8798c]">Daily Report</span>
        </div>

        <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
          Submit Daily Report
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Record your daily activities, calls, leads and orders.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          label="WhatsApp Leads"
          value={report.whatsapp_leads}
          color="emerald"
        />

        <SummaryCard
          label="Messenger Leads"
          value={report.messenger_leads}
          color="blue"
        />

        <SummaryCard
          label="Confirmed Orders"
          value={report.confirmed_orders}
          color="rose"
        />
      </section>

      {success && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
          <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Report Saved</p>
            <p className="mt-1 text-xs">{success}</p>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-2xl border border-white/[0.07] bg-[#11141c] p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <CalendarDays
                  size={18}
                  className="text-[#e8798c]"
                />
                Report Date
              </div>

              <p className="mt-1 text-xs text-slate-500">
                Select a date to view or submit its report.
              </p>
            </div>

            <input
              type="date"
              value={reportDate}
              max={today || undefined}
              onChange={(e) => handleDateChange(e.target.value)}
              required
              disabled={!today || saving}
              className="rounded-xl border border-white/10 bg-[#0b0d12] px-4 py-3 text-sm text-white outline-none focus:border-[#7f1d2d] disabled:opacity-50 [color-scheme:dark]"
            />
          </div>

          {loadingReport && (
            <div className="mt-4 flex items-center gap-2 text-xs text-[#e8798c]">
              <LoaderCircle size={15} className="animate-spin" />
              Loading saved report...
            </div>
          )}
        </section>

        {reportGroups.map((group) => {
          const Icon = group.icon;

          return (
            <section
              key={group.title}
              className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#11141c]"
            >
              <div className="flex items-center gap-3 border-b border-white/[0.07] p-5 sm:px-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#7f1d2d]/15 text-[#e8798c]">
                  <Icon size={20} />
                </div>

                <div>
                  <h2 className="text-sm font-bold text-white">
                    {group.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {group.subtitle}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
                {group.fields.map((field) => {
                  const key = field.key as MetricKey;

                  return (
                    <div key={field.key}>
                      <label
                        htmlFor={field.key}
                        className="mb-2 block text-xs font-semibold text-slate-400"
                      >
                        {field.label}
                      </label>

                      <input
                        id={field.key}
                        type="number"
                        min="0"
                        max="1000000"
                        step="1"
                        inputMode="numeric"
                        value={report[key]}
                        disabled={loadingReport || saving}
                        onChange={(e) =>
                          updateValue(key, e.target.value)
                        }
                        className="w-full rounded-xl border border-white/10 bg-[#0b0d12] px-4 py-3 text-sm font-semibold text-white outline-none transition focus:border-[#7f1d2d] disabled:opacity-60"
                      />
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}

        <section className="rounded-2xl border border-white/[0.07] bg-[#11141c] p-5 sm:p-6">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <FileText size={18} className="text-[#e8798c]" />
            Additional Notes
          </div>

          <p className="mt-1 text-xs text-slate-500">
            Write additional information about your daily work.
          </p>

          <textarea
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              setSuccess("");
              setError("");
            }}
            maxLength={2000}
            rows={5}
            disabled={loadingReport || saving}
            placeholder="Write your daily work summary here..."
            className="mt-4 w-full resize-y rounded-xl border border-white/10 bg-[#0b0d12] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#7f1d2d] disabled:opacity-60"
          />

          <p className="mt-2 text-right text-[10px] text-slate-600">
            {notes.length}/2000 characters
          </p>
        </section>

        <section className="rounded-2xl border border-[#7f1d2d]/20 bg-[#7f1d2d]/[0.07] p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-300">
                Report Summary
              </p>

              <p className="mt-1 text-2xl font-bold text-white">
                {totalActivities.toLocaleString("en-US")}
              </p>

              <p className="mt-1 text-[10px] text-slate-500">
                Combined activity count
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={resetForm}
                disabled={saving || loadingReport}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/5 disabled:opacity-50"
              >
                <RotateCcw size={16} />
                Reset Form
              </button>

              <button
                type="submit"
                disabled={
                  saving ||
                  loadingReport ||
                  !today ||
                  !reportDate
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7f1d2d] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#982638] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <LoaderCircle
                      size={17}
                      className="animate-spin"
                    />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    Submit Daily Report
                  </>
                )}
              </button>
            </div>
          </div>
        </section>
      </form>

      <div className="rounded-xl border border-white/[0.06] bg-[#11141c] p-4">
        <p className="text-xs font-semibold text-slate-300">
          Important Information
        </p>

        <ul className="mt-2 list-inside list-disc space-y-1.5 text-[11px] leading-5 text-slate-500">
          <li>
            Admin must assign your monthly target before report submission.
          </li>
          <li>
            Submitting again for the same date updates the existing report.
          </li>
          <li>
            Refreshing the page loads the saved report from the server.
          </li>
          <li>
            Answered calls + no-answer calls cannot exceed calls made.
          </li>
          <li>Future dates are not allowed.</li>
        </ul>
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: "emerald" | "blue" | "rose";
}) {
  const styles = {
    emerald: "text-emerald-400 bg-emerald-500/10",
    blue: "text-blue-400 bg-blue-500/10",
    rose: "text-[#e8798c] bg-[#7f1d2d]/15",
  };

  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#11141c] p-5">
      <p className="text-xs font-medium text-slate-400">
        {label}
      </p>

      <div className="mt-3 flex items-center justify-between">
        <h3 className="text-3xl font-bold text-white">
          {value.toLocaleString("en-US")}
        </h3>

        <div className={`rounded-xl p-3 ${styles[color]}`}>
          <BarChart3 size={19} />
        </div>
      </div>
    </div>
  );
}
