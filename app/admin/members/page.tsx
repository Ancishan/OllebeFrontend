
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  Pencil,
  Power,
  X,
  LoaderCircle,
  Mail,
  Phone,
  ShieldCheck,
  RefreshCw,
  UserRound,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";

import { apiRequest } from "@/lib/api";

type Member = {
  id: number | string;
  name: string;
  email: string;
  role: string;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
};

type MembersResponse = {
  success: boolean;
  members: Member[];
};

type MemberResponse = {
  success: boolean;
  member: Member;
};

type MemberForm = {
  name: string;
  email: string;
  password: string;
  phone: string;
};

const initialForm: MemberForm = {
  name: "",
  email: "",
  password: "",
  phone: "",
};

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [form, setForm] = useState<MemberForm>(initialForm);
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadMembers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiRequest<MembersResponse>(
        "/admin/members"
      );

      setMembers(response.members || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load members."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMembers();
  }, [loadMembers]);

  const filteredMembers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return members.filter((member) => {
      const matchesSearch =
        !query ||
        member.name.toLowerCase().includes(query) ||
        member.email.toLowerCase().includes(query) ||
        (member.phone || "").toLowerCase().includes(query);

      const matchesFilter =
        filter === "all" ||
        (filter === "active" && member.isActive) ||
        (filter === "inactive" && !member.isActive);

      return matchesSearch && matchesFilter;
    });
  }, [members, search, filter]);

  const activeCount = members.filter((m) => m.isActive).length;
  const inactiveCount = members.length - activeCount;

  const openCreateModal = () => {
    setEditingMember(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
    setShowPassword(false);
    setModalOpen(true);
  };

  const openEditModal = (member: Member) => {
    setEditingMember(member);

    setForm({
      name: member.name,
      email: member.email,
      password: "",
      phone: member.phone || "",
    });

    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingMember(null);
    setForm(initialForm);
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const phone = form.phone.trim();

    if (name.length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!editingMember && form.password.length < 12) {
      setError("Password must contain at least 12 characters.");
      return;
    }

    if (phone.length > 30) {
      setError("Phone number cannot exceed 30 characters.");
      return;
    }

    setSaving(true);

    try {
      if (editingMember) {
        const response = await apiRequest<MemberResponse>(
          `/admin/members/${editingMember.id}`,
          {
            method: "PATCH",
            body: {
              name,
              phone: phone || null,
            },
          }
        );

        setMembers((previous) =>
          previous.map((member) =>
            String(member.id) === String(editingMember.id)
              ? response.member
              : member
          )
        );

        setSuccess("Member information updated successfully.");
      } else {
        const response = await apiRequest<MemberResponse>(
          "/admin/members",
          {
            method: "POST",
            body: {
              name,
              email,
              password: form.password,
              phone: phone || undefined,
            },
          }
        );

        setMembers((previous) => [
          response.member,
          ...previous,
        ]);

        setSuccess("New member account created successfully.");
      }

      setModalOpen(false);
      setEditingMember(null);
      setForm(initialForm);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleMemberStatus = async (member: Member) => {
    const action = member.isActive ? "disable" : "enable";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${member.name}'s account?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await apiRequest<MemberResponse>(
        `/admin/members/${member.id}`,
        {
          method: "PATCH",
          body: {
            isActive: !member.isActive,
          },
        }
      );

      setMembers((previous) =>
        previous.map((item) =>
          String(item.id) === String(member.id)
            ? response.member
            : item
        )
      );

      setSuccess(
        `${member.name}'s account has been ${action}d successfully.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update member status."
      );
    }
  };

  const formatDate = (date: string) => {
    if (!date) return "—";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "—";

    return parsed.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Users size={14} />
            <span>Management</span>
            <span>/</span>
            <span className="text-[#e8798c]">Members</span>
          </div>

          <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
            Member Management
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Create and manage your OLLEBE agency team members.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7f1d2d] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#7f1d2d]/20 transition hover:bg-[#982638]"
        >
          <UserPlus size={18} />
          Add New Member
        </button>
      </section>

      {/* Alerts */}
      {error && !modalOpen && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <p>{success}</p>
          <button
            type="button"
            onClick={() => setSuccess("")}
            className="ml-auto"
            aria-label="Dismiss message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Members"
          value={members.length}
          icon={<Users size={20} />}
          color="rose"
        />

        <StatCard
          title="Active Members"
          value={activeCount}
          icon={<CheckCircle2 size={20} />}
          color="green"
        />

        <StatCard
          title="Inactive Members"
          value={inactiveCount}
          icon={<Power size={20} />}
          color="amber"
        />
      </section>

      {/* Members table */}
      <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#11141c]">
        <div className="flex flex-col gap-4 border-b border-white/[0.07] p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-bold text-white">
              All Members
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {filteredMembers.length} member
              {filteredMembers.length !== 1 ? "s" : ""} found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search members..."
                className="w-full rounded-xl border border-white/10 bg-[#0b0d12] py-2.5 pl-10 pr-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#7f1d2d] sm:w-64"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0b0d12] px-4 py-2.5 text-sm text-slate-300 outline-none focus:border-[#7f1d2d]"
            >
              <option value="all">All Members</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>

            <button
              type="button"
              onClick={() => void loadMembers()}
              disabled={loading}
              title="Refresh members"
              className="flex items-center justify-center rounded-xl border border-white/10 px-3 py-2.5 text-slate-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead>
              <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Member
                </th>
                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Contact
                </th>
                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Role
                </th>
                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Joined
                </th>
                <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Status
                </th>
                <th className="px-5 py-4 text-right text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/[0.05]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <LoaderCircle className="mx-auto animate-spin text-[#e8798c]" size={26} />
                    <p className="mt-3 text-xs text-slate-500">
                      Loading members...
                    </p>
                  </td>
                </tr>
              ) : filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <Users className="mx-auto text-slate-600" size={30} />
                    <p className="mt-3 text-sm font-semibold text-slate-300">
                      No members found
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Try another search or create a new member.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredMembers.map((member) => (
                  <tr
                    key={member.id}
                    className="transition hover:bg-white/[0.025]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#7f1d2d]/30 bg-[#7f1d2d]/15 text-[#f18a9b]">
                          <UserRound size={18} />
                        </div>

                        <div className="min-w-0">
                          <p className="max-w-[180px] truncate text-sm font-semibold text-white">
                            {member.name}
                          </p>
                          <p className="mt-1 text-[10px] text-slate-500">
                            ID: {member.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="flex items-center gap-2 text-xs text-slate-300">
                        <Mail size={13} className="text-slate-500" />
                        {member.email}
                      </p>
                      <p className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                        <Phone size={13} />
                        {member.phone || "Not provided"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/20 bg-blue-500/10 px-2.5 py-1.5 text-[10px] font-semibold capitalize text-blue-300">
                        <ShieldCheck size={12} />
                        {member.role}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-xs text-slate-400">
                      {formatDate(member.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-semibold ${
                          member.isActive
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-red-500/10 text-red-400"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            member.isActive
                              ? "bg-emerald-400"
                              : "bg-red-400"
                          }`}
                        />
                        {member.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(member)}
                          title="Edit member"
                          className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:border-blue-500/30 hover:bg-blue-500/10 hover:text-blue-300"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          type="button"
                          onClick={() => void toggleMemberStatus(member)}
                          title={member.isActive ? "Disable member" : "Enable member"}
                          className={`rounded-lg border p-2 transition ${
                            member.isActive
                              ? "border-red-500/20 text-red-400 hover:bg-red-500/10"
                              : "border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/10"
                          }`}
                        >
                          <Power size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-white/[0.06] px-5 py-4">
          <p className="text-[10px] text-slate-600">
            Member accounts are managed securely by OLLEBE administrators.
          </p>
        </div>
      </section>

      {/* Create / Edit modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-[#141720] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7f1d2d]/20 text-[#e8798c]">
                  {editingMember ? <Pencil size={18} /> : <UserPlus size={19} />}
                </div>

                <div>
                  <h2 className="text-base font-bold text-white">
                    {editingMember ? "Edit Member" : "Create New Member"}
                  </h2>
                  <p className="mt-1 text-[10px] text-slate-500">
                    {editingMember
                      ? "Update member information"
                      : "Add a new team member to OLLEBE"}
                  </p>
                </div>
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

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  {error}
                </div>
              )}

              <FormField label="Full Name" required>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="Enter member name"
                  className={inputClass}
                />
              </FormField>

              <FormField label="Email Address" required>
                <input
                  type="email"
                  required
                  disabled={!!editingMember}
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  placeholder="member@example.com"
                  className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-50`}
                />
                {editingMember && (
                  <p className="mt-1.5 text-[10px] text-slate-600">
                    Email cannot be changed using the current backend API.
                  </p>
                )}
              </FormField>

              {!editingMember && (
                <FormField label="Temporary Password" required>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={12}
                      maxLength={200}
                      value={form.password}
                      onChange={(e) =>
                        setForm({ ...form, password: e.target.value })
                      }
                      placeholder="Minimum 12 characters"
                      className={`${inputClass} pr-12`}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                  <p className="mt-1.5 text-[10px] text-slate-600">
                    Use a strong password. The member can change it later if password-change functionality is enabled.
                  </p>
                </FormField>
              )}

              <FormField label="Phone Number">
                <input
                  type="tel"
                  maxLength={30}
                  value={form.phone}
                  onChange={(e) =>
                    setForm({ ...form, phone: e.target.value })
                  }
                  placeholder="+8801XXXXXXXXX"
                  className={inputClass}
                />
              </FormField>

              <div className="flex flex-col-reverse gap-3 border-t border-white/[0.07] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/5 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7f1d2d] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#982638] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      {editingMember ? <Pencil size={16} /> : <UserPlus size={17} />}
                      {editingMember ? "Save Changes" : "Create Member"}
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

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#0b0d12] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 transition focus:border-[#7f1d2d] disabled:opacity-50";

function FormField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-xs font-semibold text-slate-300">
        {label}
        {required && <span className="ml-1 text-red-400">*</span>}
      </label>
      {children}
    </div>
  );
}

function StatCard({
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
      <h3 className="mt-4 text-3xl font-bold text-white">{value}</h3>
    </div>
  );
}
