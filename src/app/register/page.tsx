
"use client";

import { FaSpinner } from "react-icons/fa6";
import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { toast } from "react-toastify";
import {
  FiShield,
  FiStar,
  FiTruck,
  FiUser,
  FiUserPlus,
} from "react-icons/fi";
import { FaFacebookF, FaGoogle } from "react-icons/fa";

const api = "https://ecommerce.routemisr.com/api/v1";

const features = [
  {
    title: "Premium Quality",
    desc: "Premium quality products sourced from trusted suppliers.",
    icon: FiStar,
  },
  {
    title: "Fast Delivery",
    desc: "Same-day delivery available in most areas",
    icon: FiTruck,
  },
  {
    title: "Secure Shopping",
    desc: "Your data and payments are completely secure",
    icon: FiShield,
  },
];

type Fields = {
  name: string;
  email: string;
  password: string;
  rePassword: string;
  phone: string;
};

const initial: Fields = {
  name: "",
  email: "",
  password: "",
  rePassword: "",
  phone: "",
};

export default function Register() {
  const [form, setForm] = useState<Fields>(initial);
  const [terms, setTerms] = useState(false);
  const [loading, setLoading] = useState(false);

  const strength = [
    form.password.length >= 8,
    /[A-Z]/.test(form.password),
    /\d/.test(form.password),
    /[^A-Za-z0-9]/.test(form.password),
  ].filter(Boolean).length;

  const level =
    strength <= 1
      ? "Weak"
      : strength === 2
        ? "Fair"
        : strength === 3
          ? "Good"
          : "Strong";

  const barColor =
    strength <= 1
      ? "bg-red-400"
      : strength === 2
        ? "bg-amber-400"
        : strength === 3
          ? "bg-lime-500"
          : "bg-green-600";

  function change(field: keyof Fields, value: string) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const phone = form.phone.replace(/[\s()-]/g, "");

    if (name.length < 2) {
      toast.error("Please enter your full name.");
      return;
    }

    if (
      form.password.length < 8 ||
      !/[A-Za-z]/.test(form.password) ||
      !/\d/.test(form.password) ||
      !/[^A-Za-z0-9]/.test(form.password)
    ) {
      toast.error(
        "Password must contain at least 8 characters, a letter, a number and a symbol."
      );
      return;
    }

    if (form.password !== form.rePassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (!/^\+?\d{10,15}$/.test(phone)) {
      toast.error("Please enter a valid phone number.");
      return;
    }

    if (!terms) {
      toast.error(
        "Please agree to the Terms of Service and Privacy Policy."
      );
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${api}/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password: form.password,
          rePassword: form.rePassword,
          phone,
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
            : "Registration failed. Please check your details."
        );
      }

      localStorage.setItem("token", data.token);
      window.dispatchEvent(new Event("auth-updated"));

      toast.success("Account created successfully!");

      setForm((prev) => ({
        ...prev,
        password: "",
        rePassword: "",
      }));
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Unable to create your account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#16a34a] focus:ring-2 focus:ring-green-100";

  return (
    <main className="bg-white">
      <div className="mx-auto grid max-w-[1160px] grid-cols-1 items-start gap-10 px-4 pb-14 pt-10 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,450px)] md:gap-6 md:pb-16 md:pt-14 lg:gap-16 lg:pt-16">
        <section className="md:pt-1">
          <h1 className="text-[29px] font-bold leading-tight text-[#354154] sm:text-[34px]">
            Welcome to{" "}
            <span className="text-[#16a34a]">
              FreshCart
            </span>
          </h1>

          <p className="mt-2 max-w-[520px] text-[15px] leading-7 text-[#475569] sm:text-[16px]">
            Join thousands of happy customers who enjoy fresh
            groceries delivered right to their doorstep.
          </p>

          <div className="mt-9 space-y-7">
            {features.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="flex items-start gap-4"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#bbf7d0] text-[#16a34a]">
                    <Icon
                      size={21}
                      fill={
                        item.title === "Premium Quality"
                          ? "currentColor"
                          : "none"
                      }
                    />
                  </span>

                  <div className="pt-0.5">
                    <h2 className="text-[15px] font-semibold text-[#354154]">
                      {item.title}
                    </h2>

                    <p className="mt-1 max-w-[450px] text-[13px] leading-6 text-slate-600">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-10 rounded-lg border border-slate-100 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#bbf7d0] to-[#4ade80] text-white">
                <FiUser size={24} />
              </span>

              <div>
                <p className="text-sm font-medium text-[#354154]">
                  Sarah Johnson
                </p>

                <div
                  className="mt-1 flex gap-0.5 text-amber-400"
                  aria-label="Five stars"
                >
                  {Array.from({ length: 5 }, (_, i) => (
                    <FiStar
                      key={i}
                      size={16}
                      fill="currentColor"
                    />
                  ))}
                </div>
              </div>
            </div>

            <p className="mt-4 text-[13px] italic leading-6 text-slate-600">
              &quot;FreshCart has transformed my shopping
              experience. The quality of the products is
              outstanding, and the delivery is always on time.
              Highly recommend!&quot;
            </p>
          </div>
        </section>

        <section className="w-full rounded-2xl border border-slate-100 bg-white px-5 py-8 shadow-lg sm:px-7 sm:py-9">
          <div className="text-center">
            <h2 className="text-[25px] font-bold text-[#354154] sm:text-[28px]">
              Create Your Account
            </h2>

            <p className="mt-1 text-[13px] text-slate-600">
              Start your fresh journey with us today
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled
              title="Google sign-up is not supported by this API"
              className="flex h-10 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-800"
            >
              <FaGoogle size={16} className="text-red-500" />
              Google
            </button>

            <button
              type="button"
              disabled
              title="Facebook sign-up is not supported by this API"
              className="flex h-10 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-800"
            >
              <FaFacebookF size={16} className="text-blue-600" />
              Facebook
            </button>
          </div>

          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-slate-200" />
            <span className="text-xs text-slate-500">or</span>
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          <form onSubmit={submit} className="space-y-5">
            <div>
              <label
                htmlFor="reg-name"
                className="mb-2 block text-[13px] font-medium text-slate-700"
              >
                Name*
              </label>

              <input
                id="reg-name"
                type="text"
                name="name"
                autoComplete="name"
                placeholder="Ali"
                value={form.name}
                onChange={(e) =>
                  change("name", e.target.value)
                }
                minLength={2}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="mb-2 block text-[13px] font-medium text-slate-700"
              >
                Email*
              </label>

              <input
                id="reg-email"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="ali@example.com"
                value={form.email}
                onChange={(e) =>
                  change("email", e.target.value)
                }
                required
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="mb-2 block text-[13px] font-medium text-slate-700"
              >
                Password*
              </label>

              <input
                id="reg-password"
                type="password"
                name="password"
                autoComplete="new-password"
                placeholder="create a strong password"
                value={form.password}
                onChange={(e) =>
                  change("password", e.target.value)
                }
                required
                minLength={8}
                className={inputClass}
              />

              <div className="mt-2 flex items-center gap-2">
                <div className="flex flex-1 gap-1">
                  {Array.from({ length: 4 }, (_, i) => (
                    <span
                      key={i}
                      className={`h-1 flex-1 rounded-full ${
                        i < strength
                          ? barColor
                          : "bg-slate-200"
                      }`}
                    />
                  ))}
                </div>

                <span className="text-[11px] text-slate-600">
                  {level}
                </span>
              </div>

              <p className="mt-1 text-[11px] text-slate-500">
                Must be at least 8 characters with numbers and
                symbols
              </p>
            </div>

            <div>
              <label
                htmlFor="reg-confirm"
                className="mb-2 block text-[13px] font-medium text-slate-700"
              >
                Confirm Password*
              </label>

              <input
                id="reg-confirm"
                type="password"
                name="rePassword"
                autoComplete="new-password"
                placeholder="confirm your password"
                value={form.rePassword}
                onChange={(e) =>
                  change("rePassword", e.target.value)
                }
                required
                className={inputClass}
              />

              {form.rePassword &&
                form.password !== form.rePassword && (
                  <p className="mt-1 text-xs text-red-600">
                    Passwords do not match.
                  </p>
                )}
            </div>

            <div>
              <label
                htmlFor="reg-phone"
                className="mb-2 block text-[13px] font-medium text-slate-700"
              >
                Phone Number*
              </label>

              <input
                id="reg-phone"
                type="tel"
                name="phone"
                autoComplete="tel"
                placeholder="+1 234 567 8900"
                value={form.phone}
                onChange={(e) =>
                  change("phone", e.target.value)
                }
                required
                className={inputClass}
              />
            </div>

            <label className="flex items-start gap-3 text-[12px] leading-6 text-slate-700">
              <input
                type="checkbox"
                name="terms"
                checked={terms}
                onChange={(e) => setTerms(e.target.checked)}
                required
                className="mt-1.5 h-4 w-4 shrink-0 accent-[#16a34a]"
              />

              <span>
                I agree to the{" "}
                <Link
                  href="/terms"
                  className="font-medium text-[#16a34a] hover:underline"
                >
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link
                  href="/privacy"
                  className="font-medium text-[#16a34a] hover:underline"
                >
                  Privacy Policy
                </Link>{" "}
                *
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#16a34a] text-[13px] font-semibold text-white transition hover:bg-[#15803d] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? <FaSpinner size={17} className="animate-spin" /> : <FiUserPlus size={17} />}
              {loading
                ? "Creating Account..."
                : "Create My Account"}
            </button>
          </form>

          <div className="mt-5 border-t border-slate-100 pt-6 text-center">
            <p className="text-[13px] text-slate-600">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-medium text-[#16a34a] hover:underline"
              >
                Sign In
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
