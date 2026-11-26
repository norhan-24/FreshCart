
import { getAuth } from "./auth";

const api = "https://ecommerce.routemisr.com/api/v1";
const key = "fc_guest_cart";

export type CartProduct = {
  _id: string;
  title: string;
  imageCover: string;
  price: number;
  category?: { name?: string };
  quantity?: number;
  sku?: string;
};

export type CartItem = {
  product: CartProduct;
  count: number;
  price: number;
  syncBase?: number;
};

export type CartData = {
  products: CartItem[];
  totalCartPrice: number;
};

function emit() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("cart-updated"));
  }
}

export function guestCart(): CartData {
  if (typeof window === "undefined") {
    return { products: [], totalCartPrice: 0 };
  }

  try {
    const saved = localStorage.getItem(key);
    const rows = saved ? JSON.parse(saved) : [];

    if (!Array.isArray(rows)) {
      return { products: [], totalCartPrice: 0 };
    }

    const products = rows.filter(
      (item: CartItem) =>
        item &&
        item.product?._id &&
        Number.isInteger(item.count) &&
        item.count > 0
    ) as CartItem[];

    return {
      products,
      totalCartPrice: products.reduce(
        (sum, item) => sum + item.price * item.count,
        0
      ),
    };
  } catch {
    return { products: [], totalCartPrice: 0 };
  }
}

function saveGuest(items: CartItem[]) {
  localStorage.setItem(key, JSON.stringify(items));
  emit();
}

export function guestCount() {
  return guestCart().products.reduce(
    (sum, item) => sum + item.count,
    0
  );
}

function token() {
  return getAuth()?.token || null;
}

async function request(
  path: string,
  method = "GET",
  body?: object
) {
  const authToken = token();

  if (!authToken) {
    throw new Error("Please sign in.");
  }

  const res = await fetch(`${api}${path}`, {
    method,
    cache: "no-store",
    headers: {
      token: authToken,
      "Content-Type": "application/json",
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok || data.status === "fail") {
    throw new Error(
      data.message || "Could not update your cart."
    );
  }

  return data;
}

export async function getCart(): Promise<CartData> {
  if (!token()) return guestCart();

  const data = await request("/cart");

  return {
    products: data.data?.products || [],
    totalCartPrice:
      data.data?.totalPriceAfterDiscount ??
      data.data?.totalCartPrice ??
      0,
  };
}

export async function addToCart(
  product: CartProduct,
  count = 1
) {
  if (!Number.isInteger(count) || count < 1) {
    throw new Error("Invalid quantity.");
  }

  if (!token()) {
    const items = guestCart().products;
    const found = items.find(
      (item) => item.product._id === product._id
    );

    const next = (found?.count || 0) + count;

    if (
      typeof product.quantity === "number" &&
      next > product.quantity
    ) {
      throw new Error("Not enough stock available.");
    }

    if (found) {
      found.count = next;
    } else {
      items.push({
        product,
        count,
        price: product.price,
      });
    }

    saveGuest(items);
    return;
  }

  const cart = await getCart();
  const found = cart.products.find(
    (item) => item.product._id === product._id
  );

  if (found) {
    await request(`/cart/${product._id}`, "PUT", {
      count: String(found.count + count),
    });
  } else {
    await request("/cart", "POST", {
      productId: product._id,
    });

    if (count > 1) {
      await request(`/cart/${product._id}`, "PUT", {
        count: String(count),
      });
    }
  }

  emit();
}

export async function updateCart(
  id: string,
  count: number
) {
  if (!Number.isInteger(count) || count < 1) {
    throw new Error("Invalid quantity.");
  }

  if (!token()) {
    const items = guestCart().products;
    const item = items.find(
      (row) => row.product._id === id
    );

    if (!item) throw new Error("Product not found.");

    if (
      typeof item.product.quantity === "number" &&
      count > item.product.quantity
    ) {
      throw new Error("Not enough stock available.");
    }

    item.count = count;
    saveGuest(items);
    return;
  }

  await request(`/cart/${id}`, "PUT", {
    count: String(count),
  });

  emit();
}

export async function removeFromCart(id: string) {
  if (!token()) {
    const items = guestCart().products.filter(
      (item) => item.product._id !== id
    );

    saveGuest(items);
    return;
  }

  await request(`/cart/${id}`, "DELETE");
  emit();
}

export async function clearCart() {
  if (!token()) {
    saveGuest([]);
    return;
  }

  await request("/cart", "DELETE");
  emit();
}

let merging: Promise<void> | null = null;

export function mergeGuestCart() {
  if (merging) return merging;

  merging = (async () => {
    if (!token()) return;

    const saved = guestCart().products;

    if (saved.length === 0) return;

    for (const item of saved) {
      const id = item.product._id;
      const current = guestCart().products.find(
        (row) => row.product._id === id
      );

      if (!current) continue;

      const server = await getCart();
      const existing = server.products.find(
        (row) => row.product._id === id
      );

      let base = current.syncBase;

      if (base === undefined) {
        base = existing?.count || 0;

        const rows = guestCart().products;
        const row = rows.find(
          (r) => r.product._id === id
        );

        if (row) {
          row.syncBase = base;
          saveGuest(rows);
        }
      }

      const desired = base + current.count;

      if (!existing) {
        await request("/cart", "POST", {
          productId: id,
        });
      }

      if (desired !== 1) {
        await request(`/cart/${id}`, "PUT", {
          count: String(desired),
        });
      }

      const verified = await getCart();
      const finalItem = verified.products.find(
        (row) => row.product._id === id
      );

      if (!finalItem || finalItem.count !== desired) {
        throw new Error(
          "Could not verify cart synchronization."
        );
      }

      const remaining = guestCart().products.filter(
        (row) => row.product._id !== id
      );

      saveGuest(remaining);
    }

    emit();
  })().finally(() => {
    merging = null;
  });

  return merging;
}
