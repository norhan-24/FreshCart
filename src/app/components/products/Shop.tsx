
"use client";

import Loading from "@/components/layout/Loading";
import { useEffect, useState } from "react";
import Link from "next/link";
import { FaBoxOpen } from "react-icons/fa";
import {
  FiAlertCircle,
  FiRefreshCw,
  FiShoppingBag,
} from "react-icons/fi";
import Card, { type Product } from "./Card";
import { getShopProducts } from "@/lib/shop";

export default function Shop() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError("");

      try {
        const data = await getShopProducts(
          controller.signal
        );

        if (!controller.signal.aborted) {
          setProducts(data.data);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load products."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => controller.abort();
  }, [retry]);

  return (
    <main className="min-h-[70vh] bg-[#f8fafb]">
      <section className="bg-gradient-to-br from-[#16a34a] via-[#22c55e] to-[#4ade80] text-white">
        <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-11 lg:px-4 lg:py-12">
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex items-center gap-2 text-xs sm:text-sm"
          >
            <Link
              href="/"
              className="text-white/75 transition hover:text-white"
            >
              Home
            </Link>

            <span className="text-white/60">/</span>

            <span className="font-medium text-white">
              All Products
            </span>
          </nav>

          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white/20 shadow-lg shadow-green-800/10 sm:h-16 sm:w-16">
              <FaBoxOpen size={27} />
            </span>

            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                All Products
              </h1>

              <p className="mt-1 text-xs leading-5 text-white/90 sm:text-sm">
                Explore our complete product collection
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto min-h-[500px] max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8 lg:px-4">
        {!loading && !error && (
          <p className="mb-5 text-xs text-slate-500 sm:text-sm">
            Showing {products.length}{" "}
            {products.length === 1
              ? "product"
              : "products"}
          </p>
        )}

        {loading ? (
          <Loading />
        ) : error ? (
          <div className="flex flex-col items-center rounded-xl border border-gray-200 bg-white px-5 py-16 text-center">
            <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
              <FiAlertCircle size={30} />
            </span>

            <h2 className="text-lg font-bold text-slate-900">
              Could not load products
            </h2>

            <p
              role="alert"
              className="mt-2 max-w-sm text-sm text-gray-500"
            >
              {error}
            </p>

            <button
              type="button"
              onClick={() => setRetry((prev) => prev + 1)}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
            >
              <FiRefreshCw size={15} />
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-20 text-center">
            <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-gray-400">
              <FiShoppingBag size={29} />
            </span>

            <h2 className="text-base font-bold text-slate-900">
              No Products Found
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              There are no products available right now.
            </p>

            <button
              type="button"
              onClick={() => setRetry((prev) => prev + 1)}
              className="mt-6 rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700"
            >
              Try Again
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-3 md:grid-cols-5">
            {products.map((product) => (
              <div
                key={product._id}
                className="min-w-0"
              >
                <Card p={product} />
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
