
"use client";

import { FaSpinner } from "react-icons/fa6";
import { useState } from "react";
import type { FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import {
  FiEye,
  FiEyeOff,
  FiMail,
  FiLock,
  FiTruck,
  FiShield,
  FiStar,
  FiUsers,
  FiClock,
} from "react-icons/fi";
import { FaGoogle, FaFacebookF } from "react-icons/fa";
import { saveAuth, type User } from "@/lib/auth";

const api = "https://ecommerce.routemisr.com/api/v1";

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [keep, setKeep] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      const res = await fetch(`${api}/auth/signin`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (
        !res.ok ||
        data.status === "fail" ||
        typeof data.token !== "string" ||
        !data.token
      ) {
        throw new Error(
          typeof data.message === "string"
            ? data.message
            : "Invalid email or password."
        );
      }

      const user: User | null = data.user
        ? {
            name: data.user.name,
            email: data.user.email,
            role: data.user.role,
          }
        : null;

      saveAuth(data.token, user, keep);

      toast.success("Logged in successfully!");

      router.replace("/");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="bg-white">
      <div className="mx-auto grid w-full max-w-[1160px] grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 md:min-h-[650px] md:grid-cols-2 md:gap-10 md:py-14 lg:py-16 xl:max-w-[900px]">
        <section className="hidden min-w-0 md:block">
          <div className="relative mx-auto aspect-[1.6] w-full overflow-hidden rounded-xl bg-white shadow-md">
            <Image
              src="/images/fruit.png"
              alt="Shopping cart filled with fresh fruits and vegetables"
              fill
              priority
              sizes="(max-width: 1279px) 45vw, 430px"
              className="scale-[1.15] object-contain"
            />
          </div>

          <div className="mx-auto mt-5 text-center">
            <h2 className="text-[23px] font-bold leading-tight text-[#172335] lg:text-[25px]">
              FreshCart - Your One-Stop Shop for Fresh Products
            </h2>

            <p className="mx-auto mt-4 max-w-[430px] text-[14px] leading-7 text-slate-600">
              Join thousands of happy customers who trust
              FreshCart for their daily grocery needs
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-[12px] text-slate-500">
              <span className="flex items-center gap-2">
                <FiTruck size={15} className="text-[#16a34a]" />
                Free Delivery
              </span>

              <span className="flex items-center gap-2">
                <FiShield size={15} className="text-[#16a34a]" />
                Secure Payment
              </span>

              <span className="flex items-center gap-2">
                <FiClock size={15} className="text-[#16a34a]" />
                24/7 Support
              </span>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-[440px] rounded-2xl border border-slate-100 bg-white px-5 py-9 shadow-xl sm:px-7 sm:py-10 lg:px-8 lg:py-11">
          <div className="text-center">
            <Link
              href="/"
              className="inline-flex items-center text-[27px] font-extrabold tracking-tight"
            >
              <span className="text-[#16a34a]">
                Fresh
              </span>
              <span className="text-[#172335]">
                Cart
              </span>
            </Link>

            <h1 className="mt-3 text-[23px] font-bold text-[#172335]">
              Welcome Back!
            </h1>

            <p className="mt-2 text-[13px] leading-6 text-slate-500">
              Sign in to continue your fresh shopping
              experience
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-3">
            <button
              type="button"
              disabled
              title="Google login is not available with this API"
              className="flex h-11 w-full items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white text-[13px] font-medium text-slate-700"
            >
              <FaGoogle size={17} className="text-red-500" />
              Continue with Google
            </button>

            <button
              type="button"
              disabled
              title="Facebook login is not available with this API"
              className="flex h-11 w-full items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white text-[13px] font-medium text-slate-700"
            >
              <FaFacebookF size={17} className="text-blue-600" />
              Continue with Facebook
            </button>
          </div>

          <div className="my-7 flex items-center gap-3">
            <span className="h-px flex-1 bg-slate-200" />

            <span className="whitespace-nowrap text-[11px] text-slate-500">
              OR CONTINUE WITH EMAIL
            </span>

            <span className="h-px flex-1 bg-slate-200" />
          </div>

          <form
            onSubmit={submit}
            className="flex flex-col gap-5"
          >
            <div>
              <label
                htmlFor="login-email"
                className="mb-2 block text-[13px] font-semibold text-slate-700"
              >
                Email Address
              </label>

              <div className="flex h-12 items-center gap-3 rounded-lg border border-slate-300 px-3 transition focus-within:border-[#16a34a] focus-within:ring-2 focus-within:ring-green-100">
                <FiMail
                  size={17}
                  className="shrink-0 text-slate-400"
                />

                <input
                  id="login-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-slate-800 outline-none placeholder:text-slate-400"
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <label
                  htmlFor="login-password"
                  className="text-[13px] font-semibold text-slate-700"
                >
                  Password
                </label>

                <Link
                  href="/forgot-password"
                  className="text-[12px] font-medium text-[#16a34a] hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>

              <div className="flex h-12 items-center gap-3 rounded-lg border border-slate-300 px-3 transition focus-within:border-[#16a34a] focus-within:ring-2 focus-within:ring-green-100">
                <FiLock
                  size={17}
                  className="shrink-0 text-slate-400"
                />

                <input
                  id="login-password"
                  type={show ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-slate-800 outline-none placeholder:text-slate-400"
                />

                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  aria-label={
                    show ? "Hide password" : "Show password"
                  }
                  aria-pressed={show}
                  className="shrink-0 text-slate-400 transition hover:text-[#16a34a]"
                >
                  {show ? (
                    <FiEyeOff size={18} />
                  ) : (
                    <FiEye size={18} />
                  )}
                </button>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-3 text-[13px] text-slate-600">
              <input
                type="checkbox"
                checked={keep}
                onChange={(e) => setKeep(e.target.checked)}
                className="h-4 w-4 accent-[#16a34a]"
              />

              Keep me signed in
            </label>

            <button
              type="submit"
              disabled={loading}
              className="flex h-12 w-full items-center justify-center rounded-lg bg-[#16a34a] text-[14px] font-bold text-white shadow-md transition hover:bg-[#15803d] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? <><FaSpinner size={16} className="mr-2 animate-spin" />Signing In...</> : "Sign In"}
            </button>
          </form>

          <div className="mt-7 border-t border-slate-100 pt-7">
            <p className="text-center text-[13px] text-slate-600">
              New to FreshCart?{" "}
              <Link
                href="/register"
                className="font-semibold text-[#16a34a] hover:underline"
              >
                Create an account
              </Link>
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] text-slate-500">
              <span className="flex items-center gap-1.5">
                <FiLock size={12} />
                SSL Secured
              </span>

              <span className="flex items-center gap-1.5">
                <FiUsers size={13} />
                50K+ Users
              </span>

              <span className="flex items-center gap-1.5">
                <FiStar size={13} />
                4.9 Rating
              </span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
