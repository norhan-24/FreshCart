
"use client";

import Loading from "@/components/layout/Loading";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FaFolderOpen,
  FaFilter,
  FaBoxOpen,
} from "react-icons/fa";
import {
  FiX,
  FiChevronLeft,
  FiChevronRight,
  FiAlertCircle,
} from "react-icons/fi";
import Card, { type Product } from "./Card";
import { getProducts } from "@/lib/products";
import {
  getSubcategory,
  type Subcategory,
} from "@/lib/categories";

const limit = 12;

export default function SubcategoryProducts({
  id,
}: {
  id: string;
}) {
  const [sub, setSub] = useState<Subcategory | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");
    setPage(1);
    setSub(null);
    setProducts([]);

    Promise.all([
      getSubcategory(id, controller.signal),
      getProducts("", controller.signal),
    ])
      .then(([subcategory, data]) => {
        if (!controller.signal.aborted) {
          setSub(subcategory);

          setProducts(
            data.filter((product) =>
              product.subcategory?.some(
                (item) => item._id === id
              )
            )
          );
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load products."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [id, retry]);

  const pages = Math.max(
    1,
    Math.ceil(products.length / limit)
  );

  const current = Math.min(page, pages);

  const visible = products.slice(
    (current - 1) * limit,
    current * limit
  );

  return (
    <main className="min-h-[90vh] bg-[#f8fafb]">
      <section className="bg-gradient-to-br from-[#16a34a] via-[#22c55e] to-[#4ade80] text-white">
        <div className="mx-auto max-w-[1400px] px-4 py-9 sm:py-12">
          <nav className="mb-5 flex flex-wrap items-center gap-2 text-xs">
            <Link href="/" className="text-white/70 hover:text-white">
              Home
            </Link>

            <span>/</span>

            <Link href="/categories" className="text-white/80 hover:text-white">
              Categories
            </Link>

            <span>/</span>

            <span>{sub?.name || "Subcategory"}</span>
          </nav>

          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white/20 shadow-lg">
              <FaFolderOpen size={25} />
            </span>

            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">
                {sub?.name || "Products"}
              </h1>

              <p className="mt-1 text-xs text-white/90 sm:text-sm">
                Browse {sub?.name || "subcategory"} products
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto min-h-[65vh] max-w-[1400px] px-4 py-7">
        <div className="mb-5 flex flex-wrap items-center gap-3 text-xs text-slate-600">
          <span className="flex items-center gap-2">
            <FaFilter size={11} />
            Active Filters:
          </span>

          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-full bg-green-100 px-3 py-1.5 text-green-700"
          >
            <FaFolderOpen size={11} />
            {sub?.name || "Subcategory"}
            <FiX size={14} />
          </Link>

          <Link
            href="/products"
            className="text-slate-500 underline hover:text-green-600"
          >
            Clear all
          </Link>
        </div>

        {!loading && !error && (
          <p className="mb-5 text-xs text-slate-500 sm:text-sm">
            Showing {products.length} products
          </p>
        )}

        {loading ? (
          <Loading />
        ) : error ? (
          <div className="py-20 text-center">
            <FiAlertCircle
              size={36}
              className="mx-auto mb-4 text-red-500"
            />

            <p role="alert" className="text-sm text-red-500">
              {error}
            </p>

            <button
              type="button"
              onClick={() => setRetry((prev) => prev + 1)}
              className="mt-5 rounded-lg bg-green-600 px-5 py-3 text-sm text-white"
            >
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-20 text-center">
            <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-gray-400">
              <FaBoxOpen size={27} />
            </span>

            <h2 className="text-base font-bold text-slate-900">
              No Products Found
            </h2>

            <p className="mt-2 text-xs text-slate-500 sm:text-sm">
              No products match your current filters.
            </p>

            <Link
              href="/products"
              className="mt-6 rounded-lg bg-green-600 px-5 py-3 text-xs font-semibold text-white hover:bg-green-700 sm:text-sm"
            >
              View All Products
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-5">
              {visible.map((product) => (
                <Card
                  key={product._id}
                  p={product}
                />
              ))}
            </div>

            {pages > 1 && (
              <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  aria-label="Previous page"
                  disabled={current === 1}
                  onClick={() => setPage(current - 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white disabled:opacity-40"
                >
                  <FiChevronLeft />
                </button>

                {Array.from(
                  { length: pages },
                  (_, i) => i + 1
                ).map((number) => (
                  <button
                    key={number}
                    type="button"
                    onClick={() => setPage(number)}
                    className={`h-9 w-9 rounded-lg border text-sm ${
                      number === current
                        ? "border-green-600 bg-green-600 text-white"
                        : "border-gray-200 bg-white text-slate-600"
                    }`}
                  >
                    {number}
                  </button>
                ))}

                <button
                  type="button"
                  aria-label="Next page"
                  disabled={current === pages}
                  onClick={() => setPage(current + 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white disabled:opacity-40"
                >
                  <FiChevronRight />
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
