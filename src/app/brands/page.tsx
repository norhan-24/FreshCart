"use client";

import Loading from "@/components/layout/Loading";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FaTags } from "react-icons/fa";
import {
  FiAlertCircle,
  FiRefreshCw,
  FiTag,
  FiArrowRight,
} from "react-icons/fi";
import {
  getBrands,
  type Filter,
} from "@/lib/products";

type Brand = Filter & {
  image?: string;
  slug?: string;
};

function BrandCard({ brand }: { brand: Brand }) {
  const [imageError, setImageError] = useState(false);

  return (
    <Link
      href={`/products?brand=${encodeURIComponent(brand._id)}`}
      aria-label={`Shop ${brand.name} products`}
      className="group flex min-w-0 flex-col items-center rounded-xl border border-gray-200/80 bg-white p-3 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-purple-300 hover:shadow-lg sm:p-4"
    >
      <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg bg-[#f6f7f8]">
        {brand.image && !imageError ? (
          <Image
            src={brand.image}
            alt={`${brand.name} logo`}
            fill
            unoptimized
            sizes="(max-width: 639px) 45vw, (max-width: 1023px) 15vw, 180px"
            className="object-contain p-3 transition duration-300 group-hover:scale-105 sm:p-4"
            onError={() => setImageError(true)}
          />
        ) : (
          <FiTag
            size={32}
            className="text-gray-300"
          />
        )}
      </div>

      <h2 className="mt-3 w-full truncate text-center text-xs font-semibold text-[#17212d] transition group-hover:text-purple-600 sm:text-sm">
        {brand.name}
      </h2>

      <div className="mt-2 flex min-h-4 items-center justify-center gap-1 text-[10px] font-medium text-purple-600 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 sm:min-h-5 sm:text-xs">
        View Products
        <FiArrowRight size={12} />
      </div>
    </Link>
  );
}

export default function BrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBrands() {
      setLoading(true);
      setError("");

      try {
        const data = await getBrands(controller.signal);

        if (!controller.signal.aborted) {
          setBrands(data);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load brands."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadBrands();

    return () => controller.abort();
  }, [retry]);

  return (
    <main className="min-h-[70vh] bg-[#f8fafb]">
      <section className="bg-gradient-to-br from-[#7928f5] via-[#914cf7] to-[#c078fc] text-white">
        <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-11 lg:px-4 lg:py-12">
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex items-center gap-2 text-xs sm:text-sm"
          >
            <Link
              href="/"
              className="text-white/70 transition hover:text-white"
            >
              Home
            </Link>

            <span className="text-white/50">/</span>

            <span className="font-medium text-white">
              Brands
            </span>
          </nav>

          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/20 shadow-lg shadow-purple-800/10 sm:h-16 sm:w-16">
              <FaTags
                size={27}
                className="text-white"
              />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Top Brands
              </h1>

              <p className="mt-1 text-xs leading-5 text-white/90 sm:text-sm">
                Shop from your favorite brands
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-4 py-7 sm:px-6 sm:py-9 lg:px-4">
        {loading ? (
          <Loading />
        ) : error ? (
          <div className="rounded-2xl border border-gray-200 bg-white px-5 py-16 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
              <FiAlertCircle size={30} />
            </div>

            <h2 className="text-lg font-bold text-slate-900">
              Could not load brands
            </h2>

            <p
              role="alert"
              className="mt-2 text-sm text-gray-500"
            >
              {error}
            </p>

            <button
              type="button"
              onClick={() => setRetry((prev) => prev + 1)}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-700"
            >
              <FiRefreshCw size={15} />

              Try Again
            </button>
          </div>
        ) : brands.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white px-5 py-16 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-purple-50 text-purple-500">
              <FaTags size={27} />
            </div>

            <h2 className="text-lg font-bold text-slate-900">
              No Brands Found
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              There are no brands available right now.
            </p>

            <Link
              href="/products"
              className="mt-6 inline-flex rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6 sm:gap-4">
            {brands.map((brand) => (
              <BrandCard
                key={brand._id}
                brand={brand}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}