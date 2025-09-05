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

export default function Register() {
  const nav = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<FormData>({ resolver: zodResolver(Schema) });

  async function onSubmit(data: FormData) {
    setServerError(null);
    try {
      const res = await API.post("/auth/register", data);
      saveTokens(res.data.accessToken, res.data.refreshToken);
      nav("/survey");
    } catch (err: any) {
      const msg = err?.response?.data?.error || err?.message || "Could not create account.";
      setServerError(msg);
    }
  }

  return (
    <main className="min-h-screen grid place-items-center px-4 bg-gradient-to-br from-sky-50 via-emerald-50 to-white">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border shadow-xl bg-white/80 backdrop-blur p-6">
          <h1 className="text-2xl font-semibold text-slate-900">Create account</h1>
          <p className="text-sm text-slate-600">Join Waterlily Survey</p>

          {serverError && (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-800 text-sm">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-800">Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                className="mt-1 w-full rounded-xl border bg-white/90 px-3 py-2 outline-none focus:border-emerald-500"
                aria-invalid={!!errors.email}
                {...register("email")}
              />
              {errors.email && <p className="mt-1 text-sm text-rose-600">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border bg-white/90 px-3 py-2 outline-none focus:border-emerald-500"
                aria-invalid={!!errors.password}
                {...register("password")}
              />
              {errors.password && <p className="mt-1 text-sm text-rose-600">{errors.password.message}</p>}
            </div>

            <button disabled={isSubmitting} className="w-full rounded-xl bg-emerald-600 text-white py-2.5 font-medium hover:bg-emerald-700 transition disabled:opacity-60">
              {isSubmitting ? "Creating…" : "Sign up"}
            </button>
          </form>

          <p className="mt-4 text-center text-sm text-slate-600">
            Already have an account? <Link to="/login" className="text-emerald-700 hover:underline">Log in</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
