
import type { Product } from "@/app/components/products/Card";

const api = "https://ecommerce.routemisr.com/api/v1";

type ShopResponse = {
  results: number;
  metadata: {
    currentPage: number;
    numberOfPages: number;
    limit: number;
    nextPage?: number;
  };
  data: Product[];
};

export async function getShopProducts(
  signal?: AbortSignal
): Promise<ShopResponse> {
  const res = await fetch(
    `${api}/products?limit=40&page=1`,
    {
      method: "GET",
      cache: "no-store",
      signal,
    }
  );

  const data = await res.json();

  if (!res.ok || !Array.isArray(data.data)) {
    throw new Error(
      data.message || "Could not load products."
    );
  }

  return data;
}
