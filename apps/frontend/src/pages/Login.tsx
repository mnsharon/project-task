import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { API } from "../lib/api";
import { saveTokens } from "../lib/auth";

const Schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
type FormData = z.infer<typeof Schema>;

export default function Login() {
  const nav = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<FormData>({ resolver: zodResolver(Schema) });

  async function onSubmit(data: FormData) {
    setServerError(null);
    try {
      const res = await API.post("/auth/login", data);
      saveTokens(res.data.accessToken, res.data.refreshToken);
      nav("/survey");
    } catch (err: any) {
      const msg = err?.response?.data?.error || err?.message || "Could not sign in. Please try again.";
      setServerError(msg);
    }
  }

  return (
    <main className="min-h-screen grid place-items-center px-4 bg-gradient-to-br from-emerald-50 via-sky-50 to-white">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border shadow-xl bg-white/80 backdrop-blur p-6">
          <div className="flex items-center gap-3 mb-4">
            <LilyMark />
            <div>
              <div className="text-lg font-semibold text-slate-900">Waterlily</div>
              <div className="text-xs text-slate-500 -mt-0.5">Survey Portal</div>
            </div>
          </div>

          <h1 className="text-2xl font-semibold text-slate-900">Welcome back</h1>
          <p className="text-sm text-slate-600">Sign in to continue</p>

          {serverError && (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-800 text-sm">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-800">Email</label>
              <div className="mt-1 relative">
                <input
                  type="email"
                  placeholder="you@example.com"
                  className="w-full rounded-xl border bg-white/90 px-3 py-2 pr-10 outline-none ring-0 focus:border-emerald-500"
                  aria-invalid={!!errors.email}
                  {...register("email")}
                />
                <span className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-slate-400">@</span>
              </div>
              {errors.email && <p className="mt-1 text-sm text-rose-600">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800">Password</label>
              <div className="mt-1 relative">
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full rounded-xl border bg-white/90 px-3 py-2 pr-10 outline-none ring-0 focus:border-emerald-500"
                  aria-invalid={!!errors.password}
                  {...register("password")}
                />
                <span className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-slate-400">⌁</span>
              </div>
              {errors.password && <p className="mt-1 text-sm text-rose-600">{errors.password.message}</p>}
            </div>

            <button
              disabled={isSubmitting}
              className="w-full rounded-xl bg-emerald-600 text-white py-2.5 font-medium hover:bg-emerald-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="mt-4 text-center text-sm text-slate-600">
            New here? <Link to="/register" className="text-emerald-700 hover:underline">Create an account</Link>
          </p>
        </div>

        <p className="mt-4 text-center text-xs text-slate-500">Protected by JWT • Secure session</p>
      </div>
    </main>
  );
}

function LilyMark() {
  return (
    <svg width="36" height="36" viewBox="0 0 64 64" aria-hidden className="text-emerald-600">
      <defs>
        <linearGradient id="lg" x1="0" x2="1">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#0ea5e9" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#lg)" opacity="0.15" />
      <path d="M32 14c2.5 6.5 8 11 15 12-5 3-10 6-15 16-5-10-10-13-15-16 7-1 12.5-5.5 15-12z" fill="url(#lg)" />
    </svg>
  );
}
