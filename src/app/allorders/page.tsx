
"use client";

import Loading from "@/components/layout/Loading";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FaShoppingBag,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaMoneyBill,
  FaCreditCard,
  FaClock,
  FaTruck,
  FaReceipt,
  FaBox,
  FaChevronDown,
  FaChevronUp,
  FaCheckCircle,
} from "react-icons/fa";
import { getAuth } from "@/lib/auth";
import { getUserOrders, type Order } from "@/lib/orders";

const money = (value: number) =>
  value.toLocaleString("en-US");

function formatDate(value: string) {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
}

function ProductImage({
  src,
  title,
}: {
  src?: string;
  title?: string;
}) {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-lg bg-gray-50">
      {src ? (
        <Image
          src={src}
          alt={title || "Order product"}
          fill
          sizes="100px"
          className="object-contain p-2"
        />
      ) : (
        <FaBox className="text-2xl text-gray-300" />
      )}
    </div>
  );
}

export default function OrdersPage() {
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [opened, setOpened] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");
      if (!getAuth()) {
        router.replace("/login");
        return;
      }

      try {
        const data = await getUserOrders();

        if (active) {
          setOrders(data);

          if (data.length) {
            setOpened([data[0]._id]);
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load your orders."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [router, retry]);

  function toggleOrder(id: string) {
    setOpened((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  }

  return (
    <main className="min-h-[500px] bg-white">
      <div className="mx-auto max-w-[1280px] px-4 py-7 sm:px-6">
        <nav className="mb-5 flex items-center gap-2 text-xs text-gray-500">
          <Link href="/" className="hover:text-green-600">
            Home
          </Link>

          <span className="text-gray-300">/</span>

          <span className="font-medium text-gray-900">
            My Orders
          </span>
        </nav>

        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-500 to-green-600 text-white shadow-md shadow-green-100">
              <FaShoppingBag size={20} />
            </span>

            <div>
              <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
                My Orders
              </h1>

              <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                {loading
                  ? "Loading your orders..."
                  : `Track and manage your ${orders.length} orders`}
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="flex w-fit items-center gap-2 text-xs font-medium text-green-600 hover:text-green-700 sm:text-sm"
          >
            <FaShoppingBag size={11} />

            Continue Shopping
          </Link>
        </div>

        {loading ? (
          <Loading />
        ) : error ? (
          <div className="rounded-xl border border-red-100 bg-red-50 p-8 text-center">
            <p className="text-sm text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={() => setRetry((i) => i + 1)}
              className="mt-4 rounded-lg bg-green-600 px-5 py-2 text-sm font-medium text-white"
            >
              Try Again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-xl border border-gray-200 py-16 text-center">
            <span className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-500">
              <FaShoppingBag size={32} />
            </span>

            <h2 className="text-xl font-bold text-gray-900">
              No orders yet
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Your orders will appear here after checkout.
            </p>

            <Link
              href="/"
              className="mt-6 inline-flex rounded-lg bg-green-600 px-6 py-3 text-sm font-semibold text-white hover:bg-green-700"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => {
              const isOpen = opened.includes(order._id);

              const items = order.cartItems || [];

              const first = items[0]?.product;

              const count = items.reduce(
                (sum, item) => sum + item.count,
                0
              );

              const subtotal = items.reduce(
                (sum, item) => sum + item.price * item.count,
                0
              );

              const delivered = order.isDelivered;

              const cash = order.paymentMethodType === "cash";

              return (
                <article
                  key={order._id}
                  className={`overflow-hidden rounded-xl border bg-white ${
                    isOpen
                      ? "border-green-200 shadow-sm shadow-green-100"
                      : "border-gray-200 shadow-sm"
                  }`}
                >
                  <div className="flex items-start gap-3 p-4 sm:gap-5 sm:p-5">
                    <div className="relative h-[76px] w-[76px] shrink-0 rounded-xl border border-gray-100 bg-gray-50 sm:h-[92px] sm:w-[92px]">
                      <ProductImage
                        src={first?.imageCover}
                        title={first?.title}
                      />

                      {items.length > 1 && (
                        <span className="absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-gray-900 px-1 text-[10px] font-semibold text-white shadow-md">
                          +{items.length - 1}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-medium ${
                              delivered
                                ? "bg-green-100 text-green-700"
                                : "bg-amber-100 text-amber-600"
                            }`}
                          >
                            {delivered ? (
                              <FaCheckCircle size={10} />
                            ) : (
                              <FaClock size={10} />
                            )}

                            {delivered
                              ? "Delivered"
                              : "Processing"}
                          </span>

                          <h2 className="mt-2 break-all text-sm font-bold text-gray-900 sm:text-base">
                            <span className="mr-1 font-medium text-gray-400">
                              #
                            </span>

                            {order.id ?? order._id}
                          </h2>
                        </div>

                        <span
                          title={`${cash ? "Cash on Delivery" : "Online Payment"} — ${order.isPaid ? "Paid" : "Unpaid"}`}
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-9 sm:w-9 ${
                            cash
                              ? "bg-gray-100 text-gray-600"
                              : "bg-purple-100 text-purple-600"
                          }`}
                        >
                          {cash ? (
                            <FaMoneyBill size={14} />
                          ) : (
                            <FaCreditCard size={14} />
                          )}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-2 text-[10px] text-gray-500 sm:gap-x-3 sm:text-xs">
                        <span className="flex items-center gap-1">
                          <FaCalendarAlt className="text-gray-400" />

                          {formatDate(order.createdAt)}
                        </span>

                        <span className="text-gray-300">•</span>

                        <span className="flex items-center gap-1">
                          <FaShoppingBag className="text-gray-400" />

                          {count} {count === 1 ? "item" : "items"}
                        </span>

                        {order.shippingAddress?.city && (
                          <>
                            <span className="text-gray-300">•</span>

                            <span className="flex items-center gap-1">
                              <FaMapMarkerAlt className="text-gray-400" />

                              {order.shippingAddress.city}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <span className="break-all text-lg font-extrabold text-gray-900 sm:text-xl">
                            {money(order.totalOrderPrice)}
                          </span>

                          <span className="ml-1 text-[10px] text-gray-400 sm:text-xs">
                            EGP
                          </span>
                        </div>

                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={`details-${order._id}`}
                          onClick={() => toggleOrder(order._id)}
                          className={`flex shrink-0 items-center justify-center gap-2 rounded-lg px-3 py-2 text-[10px] font-medium transition sm:px-4 sm:py-2.5 sm:text-xs ${
                            isOpen
                              ? "bg-green-600 text-white shadow-md shadow-green-100"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          }`}
                        >
                          {isOpen ? "Hide" : "Details"}

                          {isOpen ? (
                            <FaChevronUp size={9} />
                          ) : (
                            <FaChevronDown size={9} />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {isOpen && (
                    <div
                      id={`details-${order._id}`}
                      className="space-y-5 border-t border-gray-100 bg-[#f8faf9] p-4 sm:p-5"
                    >
                      <div>
                        <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold text-gray-800">
                          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-green-100 text-green-600">
                            <FaReceipt size={11} />
                          </span>

                          Order Items
                        </h3>

                        <div className="space-y-2">
                          {!items.length && (
                            <p className="rounded-lg bg-white p-4 text-xs text-gray-500">
                              No product details available.
                            </p>
                          )}

                          {items.map((item, index) => (
                            <div
                              key={`${item.product?._id}-${index}`}
                              className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-3"
                            >
                              <div className="h-14 w-14 shrink-0">
                                <ProductImage
                                  src={item.product?.imageCover}
                                  title={item.product?.title}
                                />
                              </div>

                              <div className="min-w-0 flex-1">
                                {item.product?._id ? (
                                  <Link
                                    href={`/products/${item.product._id}`}
                                    className="block truncate text-xs font-medium text-gray-900 hover:text-green-600 sm:text-sm"
                                  >
                                    {item.product.title || "Product"}
                                  </Link>
                                ) : (
                                  <h4 className="text-sm font-medium">
                                    Product unavailable
                                  </h4>
                                )}

                                <p className="mt-1 text-[10px] text-gray-500 sm:text-xs">
                                  {item.count} × {money(item.price)} EGP
                                </p>
                              </div>

                              <div className="shrink-0 text-right">
                                <p className="text-sm font-bold text-gray-900">
                                  {money(item.count * item.price)}
                                </p>

                                <p className="text-[10px] text-gray-400">
                                  EGP
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="rounded-xl border border-gray-100 bg-white p-4">
                          <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold text-gray-800">
                            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-green-100 text-blue-600">
                              <FaMapMarkerAlt size={11} />
                            </span>

                            Delivery Address
                          </h3>

                          {order.shippingAddress ? (
                            <>
                              <p className="text-sm font-medium text-gray-900">
                                {order.shippingAddress.city}
                              </p>

                              <p className="mt-2 break-words text-xs text-gray-600">
                                {order.shippingAddress.details}
                              </p>

                              <p className="mt-3 flex items-center gap-2 text-xs text-gray-600">
                                <FaPhoneAlt
                                  size={11}
                                  className="text-gray-400"
                                />

                                {order.shippingAddress.phone}
                              </p>
                            </>
                          ) : (
                            <p className="text-xs text-gray-500">
                              Address unavailable.
                            </p>
                          )}
                        </div>

                        <div
                          className={`rounded-xl border p-4 ${
                            delivered
                              ? "border-green-200 bg-green-50"
                              : "border-amber-200 bg-amber-100"
                          }`}
                        >
                          <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold text-gray-900">
                            <span
                              className={`flex h-6 w-6 items-center justify-center rounded-lg text-white ${
                                delivered
                                  ? "bg-green-500"
                                  : "bg-amber-500"
                              }`}
                            >
                              {delivered ? (
                                <FaCheckCircle size={12} />
                              ) : (
                                <FaClock size={12} />
                              )}
                            </span>

                            Order Summary
                          </h3>

                          <div className="space-y-2 text-xs text-gray-600">
                            <div className="flex justify-between gap-2">
                              <span>Subtotal</span>

                              <span>
                                {money(subtotal)} EGP
                              </span>
                            </div>

                            <div className="flex justify-between gap-2">
                              <span>Shipping</span>

                              <span>
                                {order.shippingPrice === undefined
                                  ? "Unavailable"
                                  : order.shippingPrice === 0
                                    ? "Free"
                                    : `${money(order.shippingPrice)} EGP`}
                              </span>
                            </div>

                            {(order.taxPrice ?? 0) > 0 && (
                              <div className="flex justify-between gap-2">
                                <span>Tax</span>

                                <span>
                                  {money(order.taxPrice ?? 0)} EGP
                                </span>
                              </div>
                            )}

                            <div className="flex justify-between gap-2">
                              <span>Payment</span>

                              <span>
                                {order.isPaid ? "Paid" : "Unpaid"}
                              </span>
                            </div>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2 border-t border-black/5 pt-3">
                            <span className="text-xs font-semibold text-gray-900">
                              Total
                            </span>

                            <span className="text-sm font-bold text-gray-900 sm:text-base">
                              {money(order.totalOrderPrice)} EGP
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
