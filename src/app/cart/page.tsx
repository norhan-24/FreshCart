
"use client";

import { FaSpinner } from "react-icons/fa6";
import Loading from "@/components/layout/Loading";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FiArrowLeft,
  FiCheck,
  FiLock,
  FiMinus,
  FiPlus,
  FiShoppingBag,
  FiShoppingCart,
  FiTag,
  FiTrash2,
  FiTruck,
  FiShield,
} from "react-icons/fi";
import { getAuth } from "@/lib/auth";
import {
  clearCart,
  getCart,
  removeFromCart,
  updateCart,
  mergeGuestCart,
  guestCart,
  type CartData,
  type CartItem,
} from "@/lib/cart";

function money(value: number) {
  return value.toLocaleString("en-EG");
}

export default function CartPage() {
  const [cart, setCart] = useState<CartData>({
    products: [],
    totalCartPrice: 0,
  });
  const [logged, setLogged] = useState(false);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [pendingAction, setPendingAction] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [promo, setPromo] = useState(false);

  const load = useCallback(async () => {
    const auth = getAuth();
    setLogged(Boolean(auth));

    try {
      if (auth && guestCart().products.length > 0) {
        await mergeGuestCart();
      }

      const data = await getCart();
      setCart(data);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load your cart."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function action(
    task: () => Promise<void>,
    message: string,
    key: string
  ) {
    if (pending) return;

    setPending(true);
    setPendingAction(key);
    setError("");
    setNotice("");

    try {
      await task();
      setNotice(message);
      await load();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setPending(false);
      setPendingAction("");
    }
  }

  function update(item: CartItem, next: number) {
    if (next < 1) return;

    if (
      typeof item.product.quantity === "number" &&
      next > item.product.quantity
    ) {
      setError("Not enough stock available.");
      return;
    }

    void action(
      () => updateCart(item.product._id, next),
      "Quantity updated successfully.",
      `${item.product._id}-${next > item.count ? "plus" : "minus"}`
    );
  }

  function remove(item: CartItem) {
    void action(
      () => removeFromCart(item.product._id),
      "Product removed from your cart.",
      `${item.product._id}-remove`
    );
  }

  function emptyCart() {
    if (!window.confirm("Clear all items from your cart?")) {
      return;
    }

    void action(
      clearCart,
      "Your cart is now empty.",
      "clear"
    );
  }

  const items = cart.products;
  const count = items.length;
  const subtotal = cart.totalCartPrice;
  const free = subtotal >= 500;
  const remaining = Math.max(0, 500 - subtotal);

  return (
    <main className="min-h-[550px] bg-[#f8fafc]">
      <div className="mx-auto max-w-[1120px] px-4 pb-16 pt-6 sm:px-6 sm:pt-8">
        <nav className="mb-4 flex items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-green-600">
            Home
          </Link>
          <span>/</span>
          <span className="font-semibold text-slate-800">
            Shopping Cart
          </span>
        </nav>

        <div className="mb-7">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#16a34a] text-white">
              <FiShoppingCart size={25} />
            </span>

            <h1 className="text-[26px] font-bold text-[#152033] sm:text-[30px]">
              Shopping Cart
            </h1>
          </div>

          {!loading && (
            <p className="mt-2 text-sm text-slate-500">
              You have{" "}
              <strong className="text-green-600">
                {count} {count === 1 ? "item" : "items"}
              </strong>{" "}
              in your cart
            </p>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
            <button
              type="button"
              onClick={() => void load()}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {notice && (
          <p
            role="status"
            className="mb-5 flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700"
          >
            <FiCheck />
            {notice}
          </p>
        )}

        {loading ? (
          <Loading />
        ) : count === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
            <FiShoppingBag
              size={48}
              className="mx-auto text-green-500"
            />

            <h2 className="mt-4 text-xl font-bold">
              Your cart is empty
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Start adding your favourite products.
            </p>

            <Link
              href="/"
              className="mt-6 inline-block rounded-lg bg-green-600 px-6 py-3 text-sm font-semibold text-white"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1.9fr)_minmax(255px,1fr)]">
            <div className="min-w-0">
              <div className="space-y-4">
                {items.map((item) => {
                  const product = item.product;
                  const total = item.price * item.count;

                  return (
                    <article
                      key={product._id}
                      className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4"
                    >
                      <div className="grid grid-cols-[82px_minmax(0,1fr)] gap-3 sm:grid-cols-[112px_minmax(0,1fr)] sm:gap-4">
                        <Link
                          href={`/products/${product._id}`}
                          className="relative h-[108px] overflow-hidden rounded-lg border border-slate-100 bg-[#f9fafb] sm:h-[112px]"
                        >
                          {product.imageCover ? (
                            <Image
                              src={product.imageCover}
                              alt={product.title}
                              fill
                              unoptimized
                              sizes="112px"
                              className="object-contain p-2"
                            />
                          ) : (
                            <span className="flex h-full items-center justify-center text-slate-300">
                              <FiShoppingBag size={28} />
                            </span>
                          )}
                        </Link>

                        <div className="min-w-0">
                          <Link
                            href={`/products/${product._id}`}
                            className="text-[13px] font-bold leading-5 text-slate-900 hover:text-green-600 sm:text-[15px]"
                          >
                            {product.title}
                          </Link>

                          <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px]">
                            {product.category?.name && (
                              <span className="rounded-full bg-green-50 px-2.5 py-1 text-green-600">
                                {product.category.name}
                              </span>
                            )}

                            {product.sku && (
                              <span className="text-slate-400">
                                SKU: {product.sku}
                              </span>
                            )}
                          </div>

                          <div className="mt-2 flex items-center gap-2">
                            <strong className="text-sm font-bold text-green-600 sm:text-base">
                              {money(item.price)} EGP
                            </strong>

                            <span className="text-[10px] text-slate-400">
                              per unit
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
                        <div className="flex flex-col gap-2">
                          {product.quantity !== 0 && (
                            <span className="w-fit rounded-full bg-green-500 px-2 py-0.5 text-[10px] font-medium text-white">
                              ✓ In Stock
                            </span>
                          )}

                          <div className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 p-1">
                            <button
                              type="button"
                              disabled={pending || item.count <= 1}
                              onClick={() =>
                                update(item, item.count - 1)
                              }
                              aria-label="Decrease quantity"
                              className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-500 disabled:opacity-40"
                            >
                              {pendingAction === `${item.product._id}-minus` ? <FaSpinner size={13} className="animate-spin" /> : <FiMinus size={13} />}
                            </button>

                            <span className="min-w-7 text-center text-sm font-semibold">
                              {item.count}
                            </span>

                            <button
                              type="button"
                              disabled={pending}
                              onClick={() =>
                                update(item, item.count + 1)
                              }
                              aria-label="Increase quantity"
                              className="flex h-7 w-7 items-center justify-center rounded-md bg-green-600 text-white disabled:opacity-40"
                            >
                              {pendingAction === `${item.product._id}-plus` ? <FaSpinner size={13} className="animate-spin" /> : <FiPlus size={15} />}
                            </button>
                          </div>
                        </div>

                        <div className="ml-auto flex items-end gap-3">
                          <div className="text-right">
                            <p className="text-[10px] text-slate-400">
                              Total
                            </p>
                            <strong className="text-base font-bold text-slate-900">
                              {money(total)}
                            </strong>
                            <span className="text-[10px] text-slate-400">
                              EGP
                            </span>
                          </div>

                          <button
                            type="button"
                            disabled={pending}
                            onClick={() => remove(item)}
                            aria-label="Remove product"
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-500 disabled:opacity-50"
                          >
                            {pendingAction === `${item.product._id}-remove` ? <FaSpinner size={13} className="animate-spin" /> : <FiTrash2 size={17} />}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 text-xs font-medium text-green-600"
                >
                  <FiArrowLeft />
                  Continue Shopping
                </Link>

                <button
                  type="button"
                  onClick={emptyCart}
                  disabled={pending}
                  className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-red-500 disabled:opacity-50"
                >
                  {pendingAction === "clear" ? <FaSpinner size={13} className="animate-spin" /> : <FiTrash2 size={14} />}
                  Clear all items
                </button>
              </div>
            </div>

            <aside className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm md:sticky md:top-6">
              <div className="bg-gradient-to-r from-green-600 to-green-700 px-5 py-4 text-white">
                <div className="flex items-center gap-2">
                  <FiShoppingBag size={19} />
                  <h2 className="text-base font-bold">
                    Order Summary
                  </h2>
                </div>

                <p className="mt-1 text-xs text-white/90">
                  {count} items in your cart
                </p>
              </div>

              <div className="space-y-5 p-5">
                <div className="flex items-start gap-3 rounded-xl bg-green-50 p-4">
                  <FiTruck
                    size={22}
                    className="shrink-0 text-green-600"
                  />
                  <div>
                    <h3 className="text-sm font-bold text-green-700">
                      {free ? "Free Shipping!" : "Almost there!"}
                    </h3>
                    <p className="mt-1 text-xs text-green-600">
                      {free
                        ? "You qualify for free delivery"
                        : `Add ${money(remaining)} EGP for free delivery`}
                    </p>
                  </div>
                </div>

                <div className="space-y-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">
                      Subtotal
                    </span>
                    <strong>{money(subtotal)} EGP</strong>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-600">
                      Shipping
                    </span>
                    <span className="text-green-600">
                      {free ? "FREE" : "At checkout"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-dashed border-slate-200 pt-4">
                    <strong>Total</strong>
                    <strong className="text-xl">
                      {money(subtotal)}{" "}
                      <span className="text-xs font-normal text-slate-400">
                        EGP
                      </span>
                    </strong>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setPromo((v) => !v)}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 text-xs text-slate-600"
                >
                  <FiTag />
                  Apply Promo Code
                </button>

                {promo && (
                  <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                    Promo codes are not supported by the
                    documented cart API.
                  </p>
                )}

                <Link
                  href={logged ? "/checkout" : "/login"}
                  className="flex h-12 items-center justify-center gap-2 rounded-lg bg-green-600 text-sm font-semibold text-white shadow-md"
                >
                  <FiLock />
                  {logged
                    ? "Secure Checkout"
                    : "Login to Checkout"}
                </Link>

                <div className="flex justify-center gap-4 text-[10px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <FiShield className="text-green-600" />
                    Secure Payment
                  </span>
                  <span className="flex items-center gap-1">
                    <FiTruck className="text-blue-500" />
                    Fast Delivery
                  </span>
                </div>

                <Link
                  href="/"
                  className="block text-center text-xs font-medium text-green-600"
                >
                  ← Continue Shopping
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
