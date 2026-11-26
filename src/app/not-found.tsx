
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FaShoppingCart,
  FaAppleAlt,
  FaCarrot,
  FaLeaf,
  FaSeedling,
  FaHome,
} from "react-icons/fa";
import { FiArrowLeft } from "react-icons/fi";

export default function NotFound() {
  const router = useRouter();

  const links = [
    {
      name: "All Products",
      href: "/products",
    },
    {
      name: "Categories",
      href: "/categories",
    },
    {
      name: "Today's Deals",
      href: "/products",
    },
    {
      name: "Contact Us",
      href: "/contact",
    },
  ];

  return (
    <main className="relative flex min-h-[calc(100vh-100px)] items-center justify-center overflow-hidden bg-[#f7f9f9] px-4 py-16">
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-green-100/40 blur-[100px]" />

      <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-green-100/40 blur-[100px]" />

      <FaAppleAlt
        size={28}
        className="absolute left-[5%] top-[10%] rotate-12 text-[#b7f4ce]"
      />

      <FaCarrot
        size={26}
        className="absolute right-[10%] top-[20%] -rotate-12 text-[#b7f4ce]"
      />

      <FaAppleAlt
        size={20}
        className="absolute left-[15%] top-[55%] text-[#d2fae1]"
      />

      <FaCarrot
        size={22}
        className="absolute right-[5%] top-[45%] text-[#d2fae1]"
      />

      <FaLeaf
        size={24}
        className="absolute bottom-[18%] left-[8%] text-[#b7f4ce]"
      />

      <FaSeedling
        size={30}
        className="absolute bottom-[9%] right-[15%] text-[#b7f4ce]"
      />

      <div className="relative z-10 mx-auto w-full max-w-[540px] text-center">
        <div className="relative mx-auto flex h-[145px] w-[200px] items-center justify-center rounded-[20px] bg-gradient-to-br from-white to-[#effcf4] shadow-[0_15px_45px_rgba(22,163,74,0.12)]">
          <FaShoppingCart
            size={65}
            className="text-[#6ddd91]"
          />

          <div className="absolute -right-6 -top-5 flex h-[78px] w-[78px] items-center justify-center rounded-full border-[6px] border-white bg-gradient-to-br from-[#22c55e] to-[#16a34a] text-[22px] font-extrabold text-white shadow-lg">
            404
          </div>
        </div>

        <div className="my-7 flex items-center justify-center gap-3">
          <span className="h-2 w-2 rounded-full bg-green-400" />

          <span className="h-4 w-7 rounded-b-full border-b-2 border-green-400" />

          <span className="h-2 w-2 rounded-full bg-green-400" />
        </div>

        <h1 className="text-[30px] font-extrabold tracking-tight text-[#111827] sm:text-[40px]">
          Oops! Nothing Here
        </h1>

        <p className="mx-auto mt-3 max-w-[390px] text-sm leading-6 text-slate-500 sm:text-base">
          Looks like this page went out of stock! Don&apos;t worry,
          there&apos;s plenty more fresh content to explore.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#16a34a] px-6 text-sm font-bold text-white shadow-lg shadow-green-200 transition hover:bg-green-700"
          >
            <FaHome size={17} />
            Go to Homepage
          </Link>

          <button
            type="button"
            onClick={() => {
              if (window.history.length > 1) {
                router.back();
              } else {
                router.push("/");
              }
            }}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-6 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-gray-50"
          >
            <FiArrowLeft size={17} />
            Go Back
          </button>
        </div>

        <div className="mx-auto mt-10 max-w-[480px] rounded-2xl border border-gray-200 bg-white px-5 py-5 shadow-sm">
          <p className="mb-4 text-xs font-semibold tracking-wide text-gray-400">
            POPULAR DESTINATIONS
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {links.map((item, i) => (
              <Link
                key={item.name}
                href={item.href}
                className={`rounded-lg px-4 py-2.5 text-[11px] font-semibold transition ${
                  i === 0
                    ? "bg-green-50 text-green-700 hover:bg-green-100"
                    : "bg-gray-100 text-slate-600 hover:bg-green-50 hover:text-green-700"
                }`}
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
