
"use client";

import Loading from "@/components/layout/Loading";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  FaFolderOpen,
  FaLayerGroup,
  FaArrowRight,
} from "react-icons/fa";
import {
  FiArrowLeft,
  FiAlertCircle,
  FiRefreshCw,
} from "react-icons/fi";
import {
  getCategory,
  getSubcategories,
  type Category,
  type Subcategory,
} from "@/lib/categories";

export default function CategoryPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [category, setCategory] = useState<Category | null>(null);
  const [subs, setSubs] = useState<Subcategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");
    setCategory(null);
    setSubs([]);
    setImageError(false);

    Promise.all([
      getCategory(id, controller.signal),
      getSubcategories(id, controller.signal),
    ])
      .then(([categoryData, subData]) => {
        if (!controller.signal.aborted) {
          setCategory(categoryData);
          setSubs(subData);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load subcategories."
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

  return (
    <main className="min-h-[75vh] bg-[#f8fafb]">
      <section className="bg-gradient-to-br from-[#16a34a] via-[#22c55e] to-[#4ade80] text-white">
        <div className="mx-auto max-w-[1400px] px-4 py-9 sm:py-12">
          <nav className="mb-5 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
            <Link href="/" className="text-white/70 hover:text-white">
              Home
            </Link>

            <span>/</span>

            <Link href="/categories" className="text-white/80 hover:text-white">
              Categories
            </Link>

            <span>/</span>

            <span>
              {category?.name || "Category"}
            </span>
          </nav>

          <div className="flex items-center gap-4">
            <span className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white/20 shadow-lg sm:h-16 sm:w-16">
              {category?.image && !imageError ? (
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  unoptimized
                  sizes="64px"
                  className="rounded-xl object-contain p-2"
                  onError={() => setImageError(true)}
                />
              ) : (
                <FaLayerGroup size={25} />
              )}
            </span>

            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">
                {category?.name || "Subcategories"}
              </h1>

              <p className="mt-1 text-xs text-white/90 sm:text-sm">
                Choose a subcategory to browse products
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto min-h-[500px] max-w-[1400px] px-4 py-8">
        <Link
          href="/categories"
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-green-600"
        >
          <FiArrowLeft />
          Back to Categories
        </Link>

        {loading ? (
          <Loading />
        ) : error ? (
          <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
            <FiAlertCircle
              size={35}
              className="mx-auto mb-4 text-red-500"
            />

            <p role="alert" className="text-sm text-red-500">
              {error}
            </p>

            <button
              type="button"
              onClick={() => setRetry((prev) => prev + 1)}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-3 text-sm text-white"
            >
              <FiRefreshCw />
              Try Again
            </button>
          </div>
        ) : (
          <>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                {subs.length} {subs.length === 1 ? "Subcategory" : "Subcategories"} in {category?.name}
              </h2>

              <Link
                href={`/products?category=${id}`}
                className="inline-flex items-center gap-2 text-xs font-medium text-green-600 hover:underline"
              >
                View All Products
                <FaArrowRight size={10} />
              </Link>
            </div>

            {subs.length === 0 ? (
              <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
                <FaFolderOpen
                  size={35}
                  className="mx-auto mb-4 text-gray-300"
                />

                <h3 className="font-bold text-slate-900">
                  No Subcategories Found
                </h3>

                <Link
                  href={`/products?category=${id}`}
                  className="mt-5 inline-flex rounded-lg bg-green-600 px-5 py-3 text-sm text-white"
                >
                  View Category Products
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {subs.map((item) => (
                  <Link
                    key={item._id}
                    href={`/products?subcategory=${encodeURIComponent(item._id)}`}
                    className="group flex min-h-[140px] flex-col items-start rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:border-green-300 hover:shadow-md sm:p-5"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-green-50 text-green-600">
                      <FaFolderOpen size={19} />
                    </span>

                    <h3 className="mt-4 text-xs font-bold leading-5 text-slate-900 group-hover:text-green-600 sm:text-sm">
                      {item.name}
                    </h3>

                    <span className="mt-2 flex items-center gap-1 text-[10px] text-green-600 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                      View Products
                      <FaArrowRight size={9} />
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
