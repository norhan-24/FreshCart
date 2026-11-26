import { Suspense } from "react";
import Loading from "@/components/layout/Loading";

import Card, { type Product } from "../products/Card";

async function getProducts(): Promise<Product[] | null> {
  try {
    const res = await fetch(
      "https://ecommerce.routemisr.com/api/v1/products?limit=40&page=1",
      {
        next: {
          revalidate: 1800,
        },
      }
    );

    if (!res.ok) return null;

    const data: { data?: Product[] } = await res.json();

    return Array.isArray(data.data) ? data.data : null;
  } catch {
    return null;
  }
}

export default function Featured() {
  return (
    <section className="bg-white pb-16 pt-6 sm:pb-20">
      <div className="mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-4">
        <div className="mb-7 flex items-center gap-2">
          <span className="h-7 w-1 rounded-full bg-[#00a95c]" />

          <h2 className="text-xl font-bold text-[#1b2430] sm:text-2xl">
            Featured{" "}
            <span className="text-[#00a95c]">
              Products
            </span>
          </h2>
        </div>

        <Suspense fallback={<Loading />}>
          <FeaturedContent />
        </Suspense>
      </div>
    </section>
  );
}

async function FeaturedContent() {
  const products = await getProducts();

  return (
    <>
      {products === null ? (
          <div className="rounded-xl border border-red-100 bg-red-50 p-8 text-center text-sm text-red-600">
            Could not load products. Please refresh the page.
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-8 text-center text-sm text-gray-500">
            No products available.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-5">
            {products.map((p) => (
              <Card key={p._id} p={p} />
            ))}
          </div>
        )}
    </>
  );
}
