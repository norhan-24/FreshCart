
import type { Product } from "@/app/components/products/Card";

const api = "https://ecommerce.routemisr.com/api/v1";

export async function getCategoryProducts(
  id: string,
  signal?: AbortSignal
): Promise<Product[]> {
  const products: Product[] = [];
  let page = 1;

  while (true) {
    const params = new URLSearchParams({
      "category[in]": id,
      limit: "40",
      page: String(page),
    });

    const res = await fetch(`${api}/products?${params}`, {
      method: "GET",
      cache: "no-store",
      signal,
    });

    const data = await res.json();

    if (!res.ok || !Array.isArray(data.data)) {
      throw new Error(
        data.message || "Could not load category products."
      );
    }

    products.push(...data.data);

    if (
      data.data.length === 0 ||
      page >= (data.metadata?.numberOfPages ?? page)
    ) {
      break;
    }

    page++;
  }

  return products;
}
