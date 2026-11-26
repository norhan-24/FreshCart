
"use client";

import Loading from "@/components/layout/Loading";
import {
  Suspense,
  useEffect,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  FiSearch,
  FiGrid,
  FiList,
  FiSliders,
  FiX,
  FiChevronLeft,
  FiChevronRight,
  FiShoppingBag,
} from "react-icons/fi";
import Card, {
  type Product,
} from "@/app/components/products/Card";
import {
  getProducts,
  getCategories,
  getBrands,
  productPrice,
  type Filter,
} from "@/lib/products";

const limit = 12;

const sorts = [
  { value: "relevance", label: "Relevance" },
  { value: "price", label: "Price: Low to High" },
  { value: "-price", label: "Price: High to Low" },
  { value: "-ratingsAverage", label: "Top Rated" },
  { value: "-sold", label: "Best Selling" },
  { value: "title", label: "Name: A to Z" },
  { value: "-title", label: "Name: Z to A" },
];

function CheckList({
  title,
  items,
  selected,
  onChange,
}: {
  title: string;
  items: Filter[];
  selected: string[];
  onChange: (id: string) => void;
}) {
  return (
    <div>
      <h3 className="mb-4 text-sm font-bold text-slate-900">
        {title}
      </h3>

      <div className="max-h-[185px] space-y-2.5 overflow-y-auto pr-2">
        {items.map((item) => (
          <label
            key={item._id}
            className="flex cursor-pointer items-center gap-2.5 text-xs text-slate-600 hover:text-green-600"
          >
            <input
              type="checkbox"
              checked={selected.includes(item._id)}
              onChange={() => onChange(item._id)}
              className="h-3.5 w-3.5 shrink-0 accent-green-600"
            />

            {item.name}
          </label>
        ))}

        {!items.length && (
          <p className="text-xs text-slate-400">
            No options available.
          </p>
        )}
      </div>
    </div>
  );
}

function SearchPage() {
  const router = useRouter();
  const params = useSearchParams();

  const keyword = params.get("keyword") || "";

  const category = params.get("category") || "";

  const brand = params.get("brand") || "";

  const [search, setSearch] = useState(keyword);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Filter[]>([]);
  const [brands, setBrands] = useState<Filter[]>([]);

  const [selectedCategories, setSelectedCategories] =
    useState<string[]>(category ? [category] : []);

  const [selectedBrands, setSelectedBrands] =
    useState<string[]>(brand ? [brand] : []);

  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [sort, setSort] = useState("relevance");
  const [page, setPage] = useState(1);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filterLoading, setFilterLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterError, setFilterError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    setSearch(keyword);
    setPage(1);
  }, [keyword]);

  useEffect(() => {
    setSelectedCategories(category ? [category] : []);
    setSelectedBrands(brand ? [brand] : []);
    setPage(1);
  }, [category, brand]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const value = search.trim();

      if (value === keyword) return;

      const query = new URLSearchParams(params.toString());

      if (value) {
        query.set("keyword", value);
      } else {
        query.delete("keyword");
      }

      router.replace(
        `/products${query.size ? `?${query}` : ""}`,
        { scroll: false }
      );
    }, 450);

    return () => clearTimeout(timer);
  }, [search, keyword, params, router]);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");

    getProducts(keyword, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setProducts(data);
          setPage(1);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setProducts([]);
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
  }, [keyword, retry]);

  useEffect(() => {
    const controller = new AbortController();

    setFilterLoading(true);
    setFilterError("");

    Promise.all([
      getCategories(controller.signal),
      getBrands(controller.signal),
    ])
      .then(([categoriesData, brandsData]) => {
        if (!controller.signal.aborted) {
          setCategories(categoriesData);
          setBrands(brandsData);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setFilterError("Could not load filters.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setFilterLoading(false);
        }
      });

    return () => controller.abort();
  }, [retry]);

  useEffect(() => {
    if (!filtersOpen) return;

    function close(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setFiltersOpen(false);
      }
    }

    const previous = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    window.addEventListener("keydown", close);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", close);
    };
  }, [filtersOpen]);

  function toggleCategory(id: string) {
    setSelectedCategories((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );

    setPage(1);
  }

  function toggleBrand(id: string) {
    setSelectedBrands((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );

    setPage(1);
  }

  function resetFilters() {
    setSelectedCategories([]);
    setSelectedBrands([]);
    setMin("");
    setMax("");
    setSort("relevance");
    setPage(1);

    const query = new URLSearchParams(params.toString());

    query.delete("category");
    query.delete("brand");

    router.replace(
      `/products${query.size ? `?${query}` : ""}`,
      { scroll: false }
    );
  }

  const invalidPrice =
    min !== "" &&
    max !== "" &&
    Number(min) > Number(max);

  const filtered = useMemo(() => {
    const result = products.filter((product) => {
      const price = productPrice(product);

      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.includes(
          product.category?._id || ""
        );

      const matchesBrand =
        selectedBrands.length === 0 ||
        selectedBrands.includes(
          product.brand?._id || ""
        );

      const matchesMin =
        min === "" || price >= Number(min);

      const matchesMax =
        max === "" || price <= Number(max);

      return (
        matchesCategory &&
        matchesBrand &&
        matchesMin &&
        matchesMax
      );
    });

    switch (sort) {
      case "price":
        result.sort(
          (a, b) => productPrice(a) - productPrice(b)
        );
        break;

      case "-price":
        result.sort(
          (a, b) => productPrice(b) - productPrice(a)
        );
        break;

      case "-ratingsAverage":
        result.sort(
          (a, b) =>
            (b.ratingsAverage || 0) -
            (a.ratingsAverage || 0)
        );
        break;

      case "-sold":
        result.sort(
          (a, b) => (b.sold || 0) - (a.sold || 0)
        );
        break;

      case "title":
        result.sort((a, b) =>
          a.title.localeCompare(b.title)
        );
        break;

      case "-title":
        result.sort((a, b) =>
          b.title.localeCompare(a.title)
        );
        break;
    }

    return result;
  }, [
    products,
    selectedCategories,
    selectedBrands,
    min,
    max,
    sort,
  ]);

  const pages = Math.max(
    1,
    Math.ceil(filtered.length / limit)
  );

  const currentPage = Math.min(page, pages);

  const visible = filtered.slice(
    (currentPage - 1) * limit,
    currentPage * limit
  );

  const firstPage = Math.max(
    1,
    Math.min(currentPage - 2, pages - 4)
  );

  const pageNumbers = Array.from(
    { length: Math.min(5, pages) },
    (_, i) => firstPage + i
  );

  const activeFilters =
    selectedCategories.length +
    selectedBrands.length +
    Number(min !== "") +
    Number(max !== "");

  function changePage(value: number) {
    if (value < 1 || value > pages) return;

    setPage(value);

    document
      .getElementById("product-results")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  }

  const filters = (
    <div className="space-y-6">
      {activeFilters > 0 && (
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-700">
            {activeFilters} active filters
          </span>

          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-medium text-green-600 hover:underline"
          >
            Clear All
          </button>
        </div>
      )}

      {filterError && (
        <div className="rounded-lg bg-red-50 p-3 text-xs text-red-600">
          {filterError}

          <button
            type="button"
            onClick={() => setRetry((prev) => prev + 1)}
            className="ml-2 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {filterLoading ? (
        <div className="flex min-h-[176px] items-center justify-center">
          <Loading />
        </div>
      ) : (
        <CheckList
          title="Categories"
          items={categories}
          selected={selectedCategories}
          onChange={toggleCategory}
        />
      )}

      <div className="border-y border-slate-100 py-6">
        <h3 className="mb-4 text-sm font-bold text-slate-900">
          Price Range
        </h3>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1.5 block text-[10px] text-slate-500">
              Min (EGP)
            </label>

            <input
              type="number"
              min="0"
              aria-label="Minimum price"
              placeholder="0"
              value={min}
              onChange={(e) => {
                setMin(
                  e.target.value === ""
                    ? ""
                    : String(Math.max(0, Number(e.target.value)))
                );

                setPage(1);
              }}
              className="h-9 w-full rounded-md border border-slate-200 bg-white px-2 text-xs outline-none focus:border-green-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[10px] text-slate-500">
              Max (EGP)
            </label>

            <input
              type="number"
              min="0"
              aria-label="Maximum price"
              placeholder="No limit"
              value={max}
              onChange={(e) => {
                setMax(
                  e.target.value === ""
                    ? ""
                    : String(Math.max(0, Number(e.target.value)))
                );

                setPage(1);
              }}
              className="h-9 w-full rounded-md border border-slate-200 bg-white px-2 text-xs outline-none focus:border-green-500"
            />
          </div>
        </div>

        {invalidPrice && (
          <p className="mt-2 text-[10px] text-red-500">
            Maximum price must be greater than or equal to minimum price.
          </p>
        )}

        <div className="mt-3 flex flex-wrap gap-1.5">
          {[
            { label: "Under 500", value: "500" },
            { label: "Under 1K", value: "1000" },
            { label: "Under 5K", value: "5000" },
            { label: "Under 10K", value: "10000" },
          ].map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => {
                setMin("");
                setMax(
                  max === item.value ? "" : item.value
                );
                setPage(1);
              }}
              className={`rounded-full px-2.5 py-1 text-[10px] font-medium transition ${
                max === item.value
                  ? "bg-green-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-green-50 hover:text-green-600"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {filterLoading ? (
        <Loading height="min-h-[176px]" size={24} />
      ) : (
        <CheckList
          title="Brands"
          items={brands}
          selected={selectedBrands}
          onChange={toggleBrand}
        />
      )}
    </div>
  );

  return (
    <main className="min-h-[70vh] bg-[#f8fafb]">
      <div className="border-b border-slate-100 bg-white">
        <div className="mx-auto max-w-[1120px] px-4 py-5 sm:px-6 lg:px-4">
          <nav className="mb-4 flex items-center gap-2 text-xs text-slate-500">
            <Link
              href="/"
              className="hover:text-green-600"
            >
              Home
            </Link>

            <span className="text-slate-300">/</span>

            <span className="font-medium text-slate-900">
              Search Results
            </span>
          </nav>

          <div className="relative w-full sm:max-w-[65%] lg:max-w-[500px]">
            <FiSearch
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              aria-label="Search for products"
              placeholder="Search for products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-11 pr-10 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-green-500 focus:ring-2 focus:ring-green-100 [&::-webkit-search-cancel-button]:hidden"
            />

            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <FiX size={17} />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1120px] items-start gap-6 px-4 py-6 sm:px-6 lg:px-4">
        <aside className="hidden w-[190px] shrink-0 rounded-xl border border-slate-100 bg-white p-4 md:block lg:w-[200px]">
          {filters}
        </aside>

        <section
          id="product-results"
          className="min-w-0 flex-1 scroll-mt-24"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setFiltersOpen(true)}
                className="flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 md:hidden"
              >
                <FiSliders size={15} />

                Filters

                {activeFilters > 0 && (
                  <span className="rounded-full bg-green-100 px-1.5 py-0.5 text-[10px] text-green-700">
                    {activeFilters}
                  </span>
                )}
              </button>

              <div className="flex items-center rounded-md border border-slate-200 bg-white p-1">
                <button
                  type="button"
                  aria-label="Grid view"
                  aria-pressed={view === "grid"}
                  onClick={() => setView("grid")}
                  className={`flex h-8 w-8 items-center justify-center rounded ${
                    view === "grid"
                      ? "bg-green-600 text-white"
                      : "text-slate-500 hover:bg-slate-100"
                  }`}
                >
                  <FiGrid size={16} />
                </button>

                <button
                  type="button"
                  aria-label="List view"
                  aria-pressed={view === "list"}
                  onClick={() => setView("list")}
                  className={`flex h-8 w-8 items-center justify-center rounded ${
                    view === "list"
                      ? "bg-green-600 text-white"
                      : "text-slate-500 hover:bg-slate-100"
                  }`}
                >
                  <FiList size={17} />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="sort"
                className="whitespace-nowrap text-xs text-slate-500"
              >
                Sort by:
              </label>

              <select
                id="sort"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="h-9 w-[145px] rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-700 outline-none focus:border-green-500"
              >
                {sorts.map((item) => (
                  <option
                    key={item.value}
                    value={item.value}
                  >
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <Loading />
          ) : error ? (
            <div className="rounded-xl border border-red-100 bg-white p-10 text-center">
              <p className="text-sm text-red-600">
                {error}
              </p>

              <button
                type="button"
                onClick={() => setRetry((prev) => prev + 1)}
                className="mt-4 rounded-lg bg-green-600 px-5 py-2.5 text-sm text-white hover:bg-green-700"
              >
                Try Again
              </button>
            </div>
          ) : visible.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-16 text-center">
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-600">
                <FiShoppingBag size={32} />
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                No Products Found
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Try a different search or change your filters.
              </p>

              <button
                type="button"
                onClick={() => {
                  resetFilters();
                  setSearch("");
                }}
                className="mt-5 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white"
              >
                Clear Search & Filters
              </button>
            </div>
          ) : (
            <>
              <div
                className={`grid gap-3 ${
                  view === "grid"
                    ? "grid-cols-2 md:grid-cols-4"
                    : "grid-cols-1"
                }`}
              >
                {visible.map((product) => (
                  <div
                    key={product._id}
                    className={`min-w-0 ${
                      view === "list"
                        ? "product-list-item"
                        : ""
                    }`}
                  >
                    <Card p={product} />
                  </div>
                ))}
              </div>

              {pages > 1 && (
                <div className="mt-8 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    aria-label="Previous page"
                    disabled={currentPage === 1}
                    onClick={() =>
                      changePage(currentPage - 1)
                    }
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <FiChevronLeft size={16} />
                  </button>

                  {pageNumbers.map((item) => (
                    <button
                      key={item}
                      type="button"
                      aria-current={
                        currentPage === item
                          ? "page"
                          : undefined
                      }
                      onClick={() => changePage(item)}
                      className={`flex h-8 w-8 items-center justify-center rounded-md border text-xs font-medium transition ${
                        currentPage === item
                          ? "border-green-600 bg-green-600 text-white"
                          : "border-slate-200 bg-transparent text-slate-600 hover:bg-green-50"
                      }`}
                    >
                      {item}
                    </button>
                  ))}

                  <button
                    type="button"
                    aria-label="Next page"
                    disabled={currentPage === pages}
                    onClick={() =>
                      changePage(currentPage + 1)
                    }
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <FiChevronRight size={16} />
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {filtersOpen && (
        <div className="fixed inset-0 z-[100] md:hidden">
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setFiltersOpen(false)}
            className="absolute inset-0 bg-black/40"
          />

          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Product filters"
            className="absolute inset-y-0 left-0 flex w-[300px] max-w-[85vw] flex-col bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <h2 className="text-lg font-bold text-slate-900">
                Filters
              </h2>

              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setFiltersOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600"
              >
                <FiX size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {filters}
            </div>

            <div className="border-t border-slate-100 p-4">
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="w-full rounded-lg bg-green-600 py-3 text-sm font-semibold text-white hover:bg-green-700"
              >
                Show {filtered.length} Products
              </button>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loading />
        </div>
      }
    >
      <SearchPage />
    </Suspense>
  );
}
