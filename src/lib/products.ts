import type { Product } from "@/app/components/products/Card";

const api = "https://ecommerce.routemisr.com/api/v1";

export type Filter = {
  _id: string;
  name: string;
};

export type Brand = Filter & {
  image?: string;
  slug?: string;
};

type Response<T> = {
  data: T[];
  results?: number;
  metadata?: {
    currentPage: number;
    numberOfPages: number;
    limit: number;
    nextPage?: number;
  };
};

async function request<T>(
  path: string,
  params: URLSearchParams,
  signal?: AbortSignal
): Promise<Response<T>> {
  const res = await fetch(`${api}/${path}?${params}`, {
    cache: "no-store",
    signal,
  });

  const data = await res.json();

  if (!res.ok || !Array.isArray(data.data)) {
    throw new Error(
      data.message || "Could not load data."
    );
  }

  return data;
}

async function getAll<T extends { _id: string }>(
  path: string,
  params: URLSearchParams,
  signal?: AbortSignal
): Promise<T[]> {
  const items = new Map<string, T>();
  let page = 1;

  while (true) {
    const query = new URLSearchParams(params);

    query.set("limit", "100");
    query.set("page", String(page));

    const res = await request<T>(
      path,
      query,
      signal
    );

    let added = 0;

    res.data.forEach((item) => {
      if (!items.has(item._id)) {
        items.set(item._id, item);
        added++;
      }
    });

    if (
      !res.data.length ||
      !added ||
      page >= (res.metadata?.numberOfPages ?? page)
    ) {
      break;
    }

    page++;
  }

  return Array.from(items.values());
}

export function getCategories(
  signal?: AbortSignal
) {
  return getAll<Filter>(
    "categories",
    new URLSearchParams(),
    signal
  );
}

export function getBrands(
  signal?: AbortSignal
) {
  return getAll<Brand>(
    "brands",
    new URLSearchParams(),
    signal
  );
}

export async function getBrand(
  id: string,
  signal?: AbortSignal
): Promise<Brand> {
  const res = await fetch(
    `${api}/brands/${encodeURIComponent(id)}`,
    {
      cache: "no-store",
      signal,
    }
  );

  const data = await res.json();

  if (!res.ok || !data.data?._id) {
    throw new Error(
      data.message || "Could not load brand."
    );
  }

  return data.data;
}

export function getBrandProducts(
  id: string,
  signal?: AbortSignal
): Promise<Product[]> {
  const params = new URLSearchParams();

  params.set("brand", id);

  return getAll<Product>(
    "products",
    params,
    signal
  );
}

function normalize(value: string) {
  return value
    .toLowerCase()
    .replace(/\bwomen\b/g, "woman")
    .replace(/\bmen\b/g, "man")
    .replace(/[’']/g, "")
    .trim();
}

export async function getProducts(
  keyword = "",
  signal?: AbortSignal
): Promise<Product[]> {
  const value = keyword.trim();

  if (!value) {
    return getAll<Product>(
      "products",
      new URLSearchParams(),
      signal
    );
  }

  const params = new URLSearchParams();

  params.set("keyword", value);

  const results = await getAll<Product>(
    "products",
    params,
    signal
  );

  if (results.length > 0) {
    return results;
  }

  const products = await getAll<Product>(
    "products",
    new URLSearchParams(),
    signal
  );

  const words = normalize(value)
    .split(/\s+/)
    .filter(Boolean);

  return products.filter((product) => {
    const text = normalize(
      [
        product.title,
        product.description,
        product.category?.name,
        product.brand?.name,
        ...(product.subcategory || []).map(
          (item) => item.name
        ),
      ]
        .filter(Boolean)
        .join(" ")
    );

    return words.every((word) =>
      text.includes(word)
    );
  });
}

export function productPrice(product: Product) {
  return typeof product.priceAfterDiscount === "number" &&
    product.priceAfterDiscount < product.price
    ? product.priceAfterDiscount
    : product.price;
}