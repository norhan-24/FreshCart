const api = "https://ecommerce.routemisr.com/api/v1";

export type Category = {
  _id: string;
  name: string;
  slug?: string;
  image?: string;
};

export type Subcategory = {
  _id: string;
  name: string;
  slug?: string;
  category?: string | { _id: string };
};

type ApiResponse<T> = {
  data: T;
  results?: number;
  message?: string;
  metadata?: {
    currentPage: number;
    numberOfPages: number;
    limit: number;
    nextPage?: number;
  };
};

async function request<T>(
  path: string,
  signal?: AbortSignal
): Promise<ApiResponse<T>> {
  const res = await fetch(`${api}${path}`, {
    method: "GET",
    cache: "no-store",
    signal,
  });

  const data = await res.json();

  if (!res.ok || data.data == null) {
    throw new Error(
      data.message || "Could not load data."
    );
  }

  return data;
}

async function getAll<T extends { _id: string }>(
  path: string,
  signal?: AbortSignal
): Promise<T[]> {
  const items = new Map<string, T>();
  let page = 1;

  while (true) {
    const res = await request<T[]>(
      `${path}?limit=100&page=${page}`,
      signal
    );

    if (!Array.isArray(res.data)) {
      throw new Error("Invalid API response.");
    }

    let added = 0;

    for (const item of res.data) {
      if (!items.has(item._id)) {
        items.set(item._id, item);
        added++;
      }
    }

    if (
      !added ||
      page >= (res.metadata?.numberOfPages ?? page)
    ) {
      break;
    }

    page++;
  }

  return Array.from(items.values());
}

export async function getAllCategories(
  signal?: AbortSignal
): Promise<Category[]> {
  return getAll<Category>("/categories", signal);
}

export async function getCategory(
  id: string,
  signal?: AbortSignal
): Promise<Category> {
  const res = await request<Category>(
    `/categories/${encodeURIComponent(id)}`,
    signal
  );

  return res.data;
}

export async function getAllSubcategories(
  signal?: AbortSignal
): Promise<Subcategory[]> {
  return getAll<Subcategory>(
    "/subcategories",
    signal
  );
}

export async function getSubcategory(
  id: string,
  signal?: AbortSignal
): Promise<Subcategory> {
  const res = await request<Subcategory>(
    `/subcategories/${encodeURIComponent(id)}`,
    signal
  );

  return res.data;
}

export async function getSubcategories(
  id: string,
  signal?: AbortSignal
): Promise<Subcategory[]> {
  return getAll<Subcategory>(
    `/categories/${encodeURIComponent(id)}/subcategories`,
    signal
  );
}