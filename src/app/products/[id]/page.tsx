
import Link from "next/link";
import { notFound } from "next/navigation";

import Details, { type Item } from "@/app/components/products/Details";
import type { Product } from "@/app/components/products/Card";

const base = "https://ecommerce.routemisr.com/api/v1";

type Props = {
  params: Promise<{ id: string }>;
};

async function getProduct(id: string): Promise<Item | null> {
  try {
    const res = await fetch(`${base}/products/${id}`, {
      next: { revalidate: 600 },
    });

    if (res.status === 404) return null;

    if (!res.ok) {
      throw new Error("Failed to load product");
    }

    const json = await res.json();
    return json.data ?? null;
  } catch {
    return null;
  }
}

async function getRelated(id: string): Promise<Product[]> {
  try {
    const params = new URLSearchParams({
      "category[in]": id,
      limit: "20",
    });

    const res = await fetch(`${base}/products?${params}`, {
      next: { revalidate: 600 },
    });

    if (!res.ok) return [];

    const json = await res.json();
    return Array.isArray(json.data) ? json.data : [];
  } catch {
    return [];
  }
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  const related = product.category?._id
    ? await getRelated(product.category._id)
    : [];

  const suggestions = related.filter(
    (p) =>
      p._id !== product._id &&
      p.category?.name === product.category?.name
  );

  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-[1200px] px-4 pb-16 pt-5 sm:px-6">
        <nav
          aria-label="Breadcrumb"
          className="mb-7 flex flex-wrap items-center gap-2 text-xs text-slate-500"
        >
          <Link href="/" className="hover:text-green-600">
            Home
          </Link>
          <span>›</span>
          <Link
            href="/categories"
            className="hover:text-green-600"
          >
            {product.category?.name || "Categories"}
          </Link>
          {product.subcategory?.[0]?.name && (
            <>
              <span>›</span>
              <span>{product.subcategory[0].name}</span>
            </>
          )}
          <span>›</span>
          <span className="font-semibold text-slate-900">
            {product.title}
          </span>
        </nav>

        <Details product={product} related={suggestions} />
      </div>
    </main>
  );
}
