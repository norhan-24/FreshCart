import { getAuth } from "./auth";
import type { CartData, CartItem } from "./cart";

const api = "https://ecommerce.routemisr.com/api/v1";

export type ShippingAddress = {
  details: string;
  phone: string;
  city: string;
};

export type Address = ShippingAddress & {
  _id: string;
  name: string;
};

export type CheckoutCart = CartData & {
  cartId: string;
};

export type Order = {
  _id: string;
  id: number;
  createdAt: string;
  cartItems: CartItem[];
  shippingAddress?: ShippingAddress;
  totalOrderPrice: number;
  shippingPrice?: number;
  taxPrice?: number;
  paymentMethodType: string;
  isPaid: boolean;
  isDelivered: boolean;
};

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
      data?.message || "Something went wrong."
    );
  }

  return data;
}

export async function getCheckoutCart(): Promise<CheckoutCart> {
  const res = await request("/cart");

  return {
    cartId: res.cartId || res.data?._id || "",
    products: res.data?.products || [],
    totalCartPrice:
      res.data?.totalPriceAfterDiscount ??
      res.data?.totalCartPrice ??
      0,
  };
}

export async function getAddresses(): Promise<Address[]> {
  const res = await request("/addresses");

  if (!Array.isArray(res.data)) {
    throw new Error("Could not load addresses.");
  }

  return res.data;
}

export async function createCashOrder(
  cartId: string,
  shippingAddress: ShippingAddress
) {
  return request(`/orders/${cartId}`, "POST", {
    shippingAddress,
  });
}

export async function checkoutSession(
  cartId: string,
  shippingAddress: ShippingAddress
): Promise<string> {
  const url = encodeURIComponent(window.location.origin);

  const res = await request(
    `/orders/checkout-session/${cartId}?url=${url}`,
    "POST",
    { shippingAddress }
  );

  if (!res.session?.url) {
    throw new Error("Could not create payment session.");
  }

  const paymentUrl = new URL(res.session.url);

  if (
    paymentUrl.protocol !== "https:" ||
    paymentUrl.hostname !== "checkout.stripe.com"
  ) {
    throw new Error("Invalid payment URL.");
  }

  return paymentUrl.href;
}

export async function getUserOrders(): Promise<Order[]> {
  const auth = getAuth();

  if (!auth) {
    throw new Error("Please sign in first.");
  }

  const verified = await request("/auth/verifyToken");

  const userId = verified.decoded?.id;

  if (!userId) {
    throw new Error("Could not identify your account.");
  }

  const res = await request(
    `/orders/user/${encodeURIComponent(userId)}`
  );

  const orders = Array.isArray(res) ? res : res.data;

  if (!Array.isArray(orders)) {
    throw new Error("Could not load your orders.");
  }

  return orders;
}