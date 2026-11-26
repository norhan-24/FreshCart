
import { getAuth } from "./auth";
import type { Product } from "@/app/components/products/Card";

const api = "https://ecommerce.routemisr.com/api/v1";

async function request(
  path: string,
  method = "GET",
  body?: object
) {
  const auth = getAuth();

  if (!auth) {
    throw new Error("Please sign in first.");
  }

  const res = await fetch(`${api}${path}`, {
    method,
    cache: "no-store",
    headers: {
      token: auth.token,
      "Content-Type": "application/json",
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const data = await res.json().catch(() => null);

  if (
    !res.ok ||
    !data ||
    data.status === "fail" ||
    data.status === "error"
  ) {
    throw new Error(
      data?.message || "Could not update wishlist."
    );
  }

  return data;
}

export async function getWishlist(): Promise<Product[]> {
  const res = await request("/wishlist");

  if (!Array.isArray(res.data)) {
    throw new Error("Could not load wishlist.");
  }

  return res.data;
}

export async function removeFromWishlist(productId: string) {
  const res = await request(
    `/wishlist/${encodeURIComponent(productId)}`,
    "DELETE"
  );

  window.dispatchEvent(
    new Event("wishlist-updated")
  );

  return res;
}

export async function addToWishlist(productId: string) {
  const res = await request("/wishlist", "POST", {
    productId,
  });

  window.dispatchEvent(
    new Event("wishlist-updated")
  );

  return res;
}
