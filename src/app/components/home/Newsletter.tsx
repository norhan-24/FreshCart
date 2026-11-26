"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import {
  FiMail,
  FiCheck,
  FiArrowRight,
  FiStar,
  FiSmartphone,
} from "react-icons/fi";
import { FaApple, FaGooglePlay } from "react-icons/fa";

const benefits = [
  "Fresh Picks Weekly",
  "Free Delivery Codes",
  "Members-Only Deals",
];

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");

  function subscribe(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg("Newsletter service is not available yet.");
  }

  return (
    <section className="bg-white px-4 pb-16 pt-4 sm:px-6 sm:pb-20">
      <div className="mx-auto max-w-[1120px] overflow-hidden rounded-3xl bg-gradient-to-br from-[#effbf5] via-[#f8fcfa] to-[#fff0f1] p-6 sm:p-8">
        <div className="grid items-center gap-8 lg:grid-cols-[1.3fr_0.85fr]">
          <div className="fade-up min-w-0">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#00b76a] text-white">
                <FiMail size={22} />
              </div>

              <div>
                <span className="block text-[10px] font-bold tracking-widest text-[#00a95c]">
                  NEWSLETTER
                </span>

                <span className="mt-1 block text-[11px] text-gray-400">
                  Fresh updates, right to your inbox
                </span>
              </div>
            </div>

            <h2 className="text-[23px] font-extrabold leading-[1.3] text-[#17212d] sm:text-[27px]">
              Get the Freshest Updates{" "}
              <span className="text-[#00a95c]">
                Delivered Free
              </span>
            </h2>

            <p className="mt-3 text-[12px] leading-6 text-gray-500">
              Weekly recipes, seasonal offers & exclusive member perks.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {benefits.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-2 rounded-full border border-[#dbede4] bg-white/90 px-3 py-2 text-[10px] font-medium text-gray-600"
                >
                  <FiCheck
                    className="rounded-full bg-green-100 p-0.5 text-[#00a95c]"
                    size={15}
                  />
                  {item}
                </span>
              ))}
            </div>

            <form
              onSubmit={subscribe}
              className="mt-6 flex flex-col gap-2.5 sm:flex-row"
            >
              <input
  id="newsletter-email"
  name="email"
  type="email"
  autoComplete="email"
  value={email}
  onChange={(e) => {
    setEmail(e.target.value);
    setMsg("");
  }}
  placeholder="you@example.com"
  aria-label="Email for newsletter"
  required
  className="h-11 min-w-0 flex-1 rounded-xl border border-gray-200 bg-white px-4 text-xs text-gray-700 outline-none focus:border-[#00a95c]"
/>

              <button
                type="submit"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#00a95c] px-5 text-xs font-bold text-white transition hover:bg-[#008f4e]"
              >
                Subscribe
                <FiArrowRight size={15} />
              </button>
            </form>

            {msg ? (
              <p
                role="status"
                className="mt-2 text-[11px] text-amber-700"
              >
                {msg}
              </p>
            ) : (
              <p className="mt-2 text-[10px] text-gray-400">
                Unsubscribe anytime. No spam, ever.
              </p>
            )}
          </div>

          <div className="fade-up relative overflow-hidden rounded-2xl bg-[#17212d] p-6 text-white sm:p-7">
            <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[#00a95c]/20 blur-2xl" />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#00a95c]/20 px-3 py-1.5 text-[10px] font-bold text-[#78edb4]">
                <FiSmartphone size={13} />
                MOBILE APP
              </span>

              <h3 className="mt-4 text-[21px] font-bold">
                Shop Faster on Our App
              </h3>

              <p className="mt-2 text-[11px] leading-5 text-gray-400">
                Get app-exclusive deals & 15% off your first order.
              </p>

              <div className="mt-5 grid gap-2.5">
                <button
                  type="button"
                  disabled
                  title="App Store link is not configured"
                  className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#303b4d] px-4 py-3 text-left"
                >
                  <FaApple size={22} />

                  <span>
                    <span className="block text-[9px] text-gray-300">
                      Download on the
                    </span>

                    <span className="block text-xs font-semibold">
                      App Store
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  disabled
                  title="Google Play link is not configured"
                  className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#303b4d] px-4 py-3 text-left"
                >
                  <FaGooglePlay size={20} />

                  <span>
                    <span className="block text-[9px] text-gray-300">
                      GET IT ON
                    </span>

                    <span className="block text-xs font-semibold">
                      Google Play
                    </span>
                  </span>
                </button>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }, (_, idx) => (
                    <FiStar
                      key={idx}
                      size={12}
                      fill="#fbbf24"
                      className="text-amber-400"
                    />
                  ))}
                </div>

                <span className="text-[10px] text-gray-400">
                  4.9 • 100K+ downloads
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(25px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .fade-up {
          animation: fadeInUp 1.2s ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .fade-up {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}