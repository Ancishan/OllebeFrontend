
import Link from "next/link";
import {
  ArrowLeft,
  Construction,
  LayoutDashboard,
} from "lucide-react";

const sections: Record<string, { title: string; description: string }> = {
  members: {
    title: "Member Management",
    description: "Create, update and manage your agency team members.",
  },
  targets: {
    title: "Monthly Targets",
    description: "Assign and monitor individual monthly performance targets.",
  },
  reports: {
    title: "Daily Reports",
    description: "Review WhatsApp, Messenger, calls and order reports.",
  },
  analytics: {
    title: "Performance Analytics",
    description: "Analyze team performance and monthly progress.",
  },
  leaderboard: {
    title: "Leaderboard",
    description: "Compare member achievements and performance rankings.",
  },
  settings: {
    title: "Settings",
    description: "Manage your OLLEBE agency settings.",
  },
};

export default async function AdminSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const current = sections[section];

  if (!current) {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-[#11141c] p-8 text-center">
        <h1 className="text-xl font-bold text-white">Page not found</h1>
        <Link
          href="/admin"
          className="mt-5 inline-flex items-center gap-2 text-sm text-[#e8798c]"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#11141c] p-6 sm:p-9">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#7f1d2d]/15 text-[#e8798c]">
        <Construction size={25} />
      </div>

      <h1 className="mt-6 text-2xl font-bold text-white">
        {current.title}
      </h1>

      <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
        {current.description}
      </p>

      <div className="mt-8 rounded-xl border border-dashed border-white/10 bg-white/[0.02] p-6">
        <p className="text-sm font-semibold text-slate-300">
          This module is ready for development.
        </p>
        <p className="mt-2 text-xs leading-5 text-slate-500">
          The page layout is connected. We will implement the database
          integration, forms and functionality in the next development steps.
        </p>
      </div>

      <Link
        href="/admin"
        className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#7f1d2d] px-4 py-3 text-xs font-semibold text-white transition hover:bg-[#982638]"
      >
        <LayoutDashboard size={16} />
        Back to Dashboard
      </Link>
    </div>
  );
}
