import { Suspense } from "react";
import Loading from "@/components/layout/Loading";

import Link from "next/link";
import Image from "next/image";
import { FiArrowRight } from "react-icons/fi";

type Cat = {
  _id: string;
  name: string;
  image: string;
  slug: string;
};

type Props = {
  all?: boolean;
};

async function getCats(): Promise<Cat[] | null> {
  try {
    const res = await fetch(
      "https://ecommerce.routemisr.com/api/v1/categories",
      {
        next: { revalidate: 3600 },
      }
    );

    if (!res.ok) return null;

    const data: { data: Cat[] } = await res.json();

    return Array.isArray(data.data) ? data.data : null;
  } catch {
    return null;
  }
}

export default function Categories({ all = false }: Props) {
  return (
    <section className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-4">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="flex items-center gap-2 text-xl font-bold text-[#1b2430] sm:text-2xl">
            <span className="h-7 w-1 rounded-full bg-[#00a95c]" />
            {all ? "All Categories" : "Shop By Category"}
          </h2>

          {!all && (
            <Link
              href="/categories"
              className="flex items-center gap-2 self-end text-xs font-semibold text-[#00a95c] hover:text-[#007b43]"
            >
              View All Categories
              <FiArrowRight size={15} />
            </Link>
          )}
        </div>

        <Suspense fallback={<Loading />}>
          <CategoriesContent />
        </Suspense>
      </div>
    </section>
  );
}

async function CategoriesContent() {
  const cats = await getCats();

  return (
    <>
      {cats === null ? (
          <div className="rounded-xl border border-red-100 bg-red-50 p-6 text-center text-sm text-red-600">
            Could not load categories. Please refresh the page.
          </div>
        ) : cats.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-6 text-center text-sm text-gray-500">
            No categories available.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
            {cats.map((cat) => (
              <Link
                key={cat._id}
                href={`/categories/${cat._id}`}
                className="group flex min-h-[140px] flex-col items-center justify-center rounded-xl border border-gray-100 bg-white p-3 text-center transition hover:-translate-y-1 hover:border-[#00a95c] hover:shadow-md"
              >
                <div className="mb-3 flex h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-full bg-[#f7faf8] md:h-[66px] md:w-[66px] lg:h-[80px] lg:w-[80px]">
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    width={80}
                    height={80}
                    className="h-full w-full rounded-full object-contain transition group-hover:scale-110"
                  />
                </div>

                <h3 className="text-[11px] font-semibold text-gray-700 transition group-hover:text-[#00a95c] sm:text-[12px]">
                  {cat.name}
                </h3>
              </Link>
            ))}
          </div>
        )}
    </>
  );
}
