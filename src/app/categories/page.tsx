
"use client";

import Loading from "@/components/layout/Loading";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FaLayerGroup, FaArrowRight } from "react-icons/fa";
import { FiAlertCircle, FiRefreshCw } from "react-icons/fi";
import {
  getAllCategories,
  type Category,
} from "@/lib/categories";

function CategoryCard({
  category,
}: {
  category: Category;
}) {
  const [imageError, setImageError] = useState(false);

  return (
    <Link
      href={`/categories/${category._id}`}
      className="group flex h-full min-w-0 flex-col items-center rounded-2xl border border-gray-200/80 bg-white p-3 text-center shadow-sm transition duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-lg sm:p-5"
    >
      <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-[#f5f6f7]">
        {category.image && !imageError ? (
          <Image
            src={category.image}
            alt={category.name}
            fill
            unoptimized
            sizes="(max-width: 767px) 45vw, 20vw"
            className="object-cover transition duration-300 group-hover:scale-105"
            onError={() => setImageError(true)}
          />
        ) : (
          <FaLayerGroup
            size={35}
            className="text-gray-300"
          />
        )}
      </div>

      <h2 className="mt-4 text-sm font-bold leading-5 text-[#17212d] group-hover:text-green-600 sm:text-base">
        {category.name}
      </h2>

      <div className="mt-2 flex min-h-5 items-center justify-center gap-1 text-[10px] font-medium text-green-600 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100 sm:text-xs">
        View Subcategories
        <FaArrowRight size={9} />
      </div>
    </Link>
  );
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");

    getAllCategories(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setCategories(data);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load categories."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [retry]);

  return (
    <main className="bg-[#f8fafb]">
      <section className="bg-gradient-to-br from-[#16a34a] via-[#22c55e] to-[#4ade80] text-white">
        <div className="mx-auto max-w-[1400px] px-4 py-9 sm:py-12 lg:py-14">
          <nav className="mb-6 flex items-center gap-2 text-xs sm:text-sm">
            <Link href="/" className="text-white/70 hover:text-white">
              Home
            </Link>

            <span>/</span>

            <span>Categories</span>
          </nav>

          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 shadow-lg sm:h-16 sm:w-16">
              <FaLayerGroup size={29} />
            </span>

            <div>
              <h1 className="text-2xl font-bold sm:text-4xl">
                All Categories
              </h1>

              <p className="mt-1 text-xs leading-5 text-white/90 sm:text-base">
                Browse our wide range of product categories
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto min-h-[450px] max-w-[1400px] px-4 py-8 lg:min-h-[580px]">
        {loading ? (
          <Loading />
        ) : error ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center">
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
        ) : categories.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center">
            <FaLayerGroup
              size={35}
              className="mx-auto mb-4 text-gray-300"
            />

            <h2 className="font-bold text-slate-900">
              No Categories Found
            </h2>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-5 md:gap-5">
            {categories.map((category) => (
              <CategoryCard
                key={category._id}
                category={category}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
