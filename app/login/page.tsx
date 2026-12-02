
"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Loader2,
  ArrowRight,
  AlertCircle,
} from "lucide-react";

import { apiRequest, ApiRequestError } from "@/lib/api";
import type { LoginResponse, MeResponse } from "@/types/auth";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [error, setError] = useState("");

  // Redirect according to account role
  function redirectByRole(role: string) {
    if (role === "admin") {
      router.replace("/admin");
      return;
    }

    if (role === "member") {
      router.replace("/member");
      return;
    }

    setError("Your account has an invalid role. Contact admin.");
  }

  // Check existing login session
  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const response = await apiRequest<MeResponse>("/auth/me");

        if (!active) return;

        redirectByRole(response.user.role);
      } catch {
        // No active session. Show login form.
      } finally {
        if (active) {
          setCheckingAuth(false);
        }
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, []);

  // Login
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const response = await apiRequest<LoginResponse>("/auth/login", {
        method: "POST",
        body: {
          email: email.trim().toLowerCase(),
          password,
        },
      });

      if (!response.success || !response.user) {
        throw new Error("Unable to login. Please try again.");
      }

      if (
        response.user.role !== "admin" &&
        response.user.role !== "member"
      ) {
        throw new Error("Invalid account role. Contact admin.");
      }

      // Admin and Member go to their own dashboards
      redirectByRole(response.user.role);

      router.refresh();
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError(err.message);
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  if (checkingAuth) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#f8f7f5]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-[#7f1d2d]" />
          <p className="text-sm text-gray-500">
            Checking your session...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f7f5] flex items-center justify-center p-4">
      <div className="w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl border border-gray-100 grid md:grid-cols-2">

        {/* Branding */}
        <section className="hidden md:flex flex-col justify-between bg-[#7f1d2d] p-10 text-white">
          <div>
            <div className="inline-flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
                <ShieldCheck size={27} />
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-wide">
                  OLLEBE
                </h1>
                <p className="text-xs text-white/70 tracking-[0.2em]">
                  AGENCY MANAGEMENT
                </p>
              </div>
            </div>

            <div className="mt-20">
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-white/70">
                Management Portal
              </p>

              <h2 className="mt-5 text-4xl font-bold leading-tight">
                Manage your team.
                <br />
                Measure performance.
                <br />
                Grow together.
              </h2>

              <p className="mt-6 max-w-sm text-sm leading-7 text-white/75">
                A centralized workspace for managing agency members,
                monthly targets, daily activities and performance.
              </p>
            </div>
          </div>

          <div className="border-t border-white/20 pt-5">
            <p className="text-xs text-white/60">
              Secure Agency Portal
            </p>
          </div>
        </section>

        {/* Login Form */}
        <section className="flex flex-col justify-center px-6 py-12 sm:px-12 md:px-10 lg:px-14">
          <div className="mb-9">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#7f1d2d]/10 text-[#7f1d2d] md:hidden">
              <ShieldCheck size={26} />
            </div>

            <p className="text-sm font-semibold uppercase tracking-widest text-[#7f1d2d]">
              OLLEBE Agency Portal
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              Welcome back
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Sign in with your assigned email and password.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Email Address
              </label>

              <div className="relative">
                <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />

                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-12 pr-4 text-sm text-gray-900 outline-none transition focus:border-[#7f1d2d] focus:bg-white focus:ring-4 focus:ring-[#7f1d2d]/10"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Password
              </label>

              <div className="relative">
                <LockKeyhole className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  maxLength={200}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-12 pr-12 text-sm text-gray-900 outline-none transition focus:border-[#7f1d2d] focus:bg-white focus:ring-4 focus:ring-[#7f1d2d]/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !email.trim() || !password}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7f1d2d] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#7f1d2d]/15 transition hover:bg-[#651724] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={19} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-400">
            <LockKeyhole size={14} />
            Secure Admin & Member Authentication
          </div>

          <p className="mt-8 text-center text-xs text-gray-400">
            © {new Date().getFullYear()} OLLEBE Agency. All rights reserved.
          </p>
        </section>
      </div>
    </main>
  );
}
