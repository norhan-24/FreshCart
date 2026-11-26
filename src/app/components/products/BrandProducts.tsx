"use client";

import Loading from "@/components/layout/Loading";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  FaFilter,
  FaTags,
  FaBoxOpen,
} from "react-icons/fa";
import {
  FiX,
  FiAlertCircle,
} from "react-icons/fi";
import Card, { type Product } from "./Card";
import {
  getBrand,
  getBrandProducts,
  type Brand,
} from "@/lib/products";

export default function BrandProducts({
  id,
}: {
  id: string;
}) {
  const [brand, setBrand] = useState<Brand | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError("");
      setBrand(null);
      setProducts([]);

      try {
        const [brandData, productData] = await Promise.all([
          getBrand(id, controller.signal),
          getBrandProducts(id, controller.signal),
        ]);

        if (!controller.signal.aborted) {
          setBrand(brandData);
          setProducts(productData);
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

    load();

    return () => controller.abort();
  }, [id, retry]);

  return (
    <main className="min-h-[80vh] bg-[#f8fafb]">
      <section className="bg-gradient-to-br from-[#16a34a] via-[#22c55e] to-[#4ade80] text-white">
        <div className="mx-auto max-w-[1400px] px-4 py-9 sm:py-12 lg:py-14">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center gap-2 text-xs sm:text-sm"
          >
            <Link
              href="/"
              className="text-white/75 hover:text-white"
            >
              Home
            </Link>

            <span>/</span>

            <Link
              href="/brands"
              className="text-white/75 hover:text-white"
            >
              Brands
            </Link>

            <span>/</span>

            <span className="font-medium">
              {brand?.name || "Brand"}
            </span>
          </nav>

          <div className="flex items-center gap-4">
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white/20 shadow-lg sm:h-16 sm:w-16">
              {brand?.image ? (
                <Image
                  src={brand.image}
                  alt={brand.name}
                  fill
                  unoptimized
                  sizes="64px"
                  className="object-contain p-3"
                />
              ) : (
                <FaTags size={27} />
              )}
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
                {brand?.name || "Brand Products"}
              </h1>

              <p className="mt-1 text-xs text-white/90 sm:text-base">
                Shop {brand?.name || "brand"} products
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto min-h-[65vh] max-w-[1400px] px-4 pb-12 pt-7">
        {brand && (
          <div className="mb-6 flex flex-wrap items-center gap-3 text-sm text-slate-600">
            <span className="flex items-center gap-2">
              <FaFilter size={13} />
              Active Filters:
            </span>

            <Link
              href="/products"
              aria-label={`Remove ${brand.name} filter`}
              className="inline-flex items-center gap-2 rounded-full bg-[#ede9fe] px-3 py-1.5 text-purple-700 transition hover:bg-purple-200"
            >
              <FaTags size={12} />

              {brand.name}

              <FiX size={14} />
            </Link>

            <Link
              href="/products"
              className="text-slate-500 underline transition hover:text-green-600"
            >
              Clear all
            </Link>
          </div>
        )}

        {!loading && !error && (
          <p className="mb-6 text-sm text-slate-500">
            Showing {products.length}{" "}
            {products.length === 1 ? "product" : "products"}
          </p>
        )}

        {loading ? (
          <Loading />
        ) : error ? (
          <div className="flex flex-col items-center py-20 text-center">
            <FiAlertCircle
              size={36}
              className="mb-4 text-red-500"
            />

            <p role="alert" className="text-sm text-red-500">
              {error}
            </p>

            <button
              type="button"
              onClick={() => setRetry((prev) => prev + 1)}
              className="mt-5 rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700"
            >
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-center">
            <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-gray-400">
              <FaBoxOpen size={27} />
            </span>

            <h2 className="text-base font-bold text-slate-900">
              No Products Found
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              No products match your current filters.
            </p>

            <Link
              href="/products"
              className="mt-6 rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700"
            >
              View All Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 items-stretch gap-4 sm:grid-cols-3 lg:grid-cols-5 lg:gap-6">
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