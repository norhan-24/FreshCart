
"use client";

import { FaSpinner } from "react-icons/fa6";
import Loading from "@/components/layout/Loading";
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FaHeart,
  FaShoppingCart,
  FaTrash,
  FaCheck,
} from "react-icons/fa";
import {
  FiArrowLeft,
  FiHeart,
  FiShoppingBag,
  FiAlertCircle,
} from "react-icons/fi";
import { getAuth } from "@/lib/auth";
import { addToCart } from "@/lib/cart";
import { productPrice } from "@/lib/products";
import {
  getWishlist,
  removeFromWishlist,
} from "@/lib/wishlist";
import type { Product } from "@/app/components/products/Card";

const money = (value: number) =>
  value.toLocaleString("en-US");

function Price({ product }: { product: Product }) {
  const price = productPrice(product);
  const discount = price < product.price;

  return (
    <div>
      <p className="text-sm font-bold text-slate-900">
        {money(price)} EGP
      </p>

      {discount && (
        <p className="mt-1 text-xs text-slate-400 line-through">
          {money(product.price)} EGP
        </p>
      )}
    </div>
  );
}

function Stock({ quantity }: { quantity?: number }) {
  const available =
    typeof quantity === "number" && quantity > 0;

  const unknown = typeof quantity !== "number";

  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium ${
        unknown
          ? "bg-slate-100 text-slate-500"
          : available
            ? "bg-green-50 text-green-700"
            : "bg-red-50 text-red-600"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          unknown
            ? "bg-slate-400"
            : available
              ? "bg-green-500"
              : "bg-red-500"
        }`}
      />

      {unknown
        ? "Unavailable"
        : available
          ? "In Stock"
          : "Out of Stock"}
    </span>
  );
}

export default function WishlistPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [logged, setLogged] = useState(false);
  const [error, setError] = useState("");

  const [adding, setAdding] = useState<string[]>([]);
  const [removing, setRemoving] = useState<string[]>([]);
  const [added, setAdded] = useState<string[]>([]);

  const [messages, setMessages] = useState<
    Record<string, string>
  >({});

  const pending = useRef(new Set<string>());
  const version = useRef(0);

  const load = useCallback(async () => {
    const current = ++version.current;
    const auth = getAuth();

    setLogged(Boolean(auth));
    setError("");
    setAdded([]);
    setMessages({});

    if (!auth) {
      setProducts([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const data = await getWishlist();

      if (current === version.current) {
        setProducts(data);
      }
    } catch (err) {
      if (current === version.current) {
        setError(
          err instanceof Error
            ? err.message
            : "Could not load your wishlist."
        );
      }
    } finally {
      if (current === version.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void load();

    function authChanged() {
      setProducts([]);
      void load();
    }

    window.addEventListener(
      "auth-updated",
      authChanged
    );

    return () => {
      version.current++;

      window.removeEventListener(
        "auth-updated",
        authChanged
      );
    };
  }, [load]);

  async function handleCart(product: Product) {
    const id = product._id;
    const key = `cart-${id}`;
    const token = getAuth()?.token;

    if (
      pending.current.has(key) ||
      pending.current.has(`remove-${id}`) ||
      !token ||
      typeof product.quantity !== "number" ||
      product.quantity <= 0
    ) {
      return;
    }

    pending.current.add(key);

    setAdding((prev) => [...prev, id]);

    setMessages((prev) => ({
      ...prev,
      [id]: "",
    }));

    try {
      await addToCart(
        {
          _id: id,
          title: product.title,
          imageCover: product.imageCover,
          price: productPrice(product),
          category: product.category,
          quantity: product.quantity,
        },
        1
      );

      if (getAuth()?.token !== token) return;

      setAdded((prev) =>
        prev.includes(id)
          ? prev
          : [...prev, id]
      );

      window.dispatchEvent(
        new Event("cart-updated")
      );
    } catch (err) {
      if (getAuth()?.token !== token) return;

      setMessages((prev) => ({
        ...prev,
        [id]:
          err instanceof Error
            ? err.message
            : "Could not add product to cart.",
      }));
    } finally {
      pending.current.delete(key);

      setAdding((prev) =>
        prev.filter((item) => item !== id)
      );
    }
  }

  async function handleRemove(productId: string) {
    const key = `remove-${productId}`;
    const token = getAuth()?.token;

    if (
      pending.current.has(key) ||
      pending.current.has(`cart-${productId}`) ||
      !token
    ) {
      return;
    }

    pending.current.add(key);

    setRemoving((prev) => [
      ...prev,
      productId,
    ]);

    setMessages((prev) => ({
      ...prev,
      [productId]: "",
    }));

    try {
      await removeFromWishlist(productId);

      if (getAuth()?.token !== token) return;

      setProducts((prev) =>
        prev.filter(
          (product) => product._id !== productId
        )
      );

      setAdded((prev) =>
        prev.filter((id) => id !== productId)
      );
    } catch (err) {
      if (getAuth()?.token !== token) return;

      setMessages((prev) => ({
        ...prev,
        [productId]:
          err instanceof Error
            ? err.message
            : "Could not remove product.",
      }));
    } finally {
      pending.current.delete(key);

      setRemoving((prev) =>
        prev.filter((id) => id !== productId)
      );
    }
  }

  return (
    <main className="min-h-[75vh] bg-[#f8fafb]">
      <div className="border-b border-slate-100 bg-white">
        <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 sm:py-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex items-center gap-2 text-xs text-slate-500"
          >
            <Link
              href="/"
              className="hover:text-green-600"
            >
              Home
            </Link>

            <span className="text-slate-300">/</span>

            <span className="font-medium text-slate-900">
              Wishlist
            </span>
          </nav>

          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-500 sm:h-12 sm:w-12">
              <FaHeart size={20} />
            </span>

            <div>
              <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
                My Wishlist
              </h1>

              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                {loading
                  ? "Loading your wishlist..."
                  : `${products.length} ${
                      products.length === 1
                        ? "item"
                        : "items"
                    } saved`}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto min-h-[550px] max-w-[1280px] px-4 pb-10 pt-7 sm:px-6 sm:pt-8">
        {loading ? (
          <Loading />
        ) : !logged ? (
          <div className="rounded-xl border border-slate-200 bg-white px-5 py-16 text-center">
            <span className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-red-400">
              <FiHeart size={35} />
            </span>

            <h2 className="text-xl font-bold text-slate-900">
              Sign in to view your wishlist
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Save your favorite products and shop anytime.
            </p>

            <Link
              href="/login"
              className="mt-6 inline-flex rounded-lg bg-green-600 px-6 py-3 text-sm font-semibold text-white hover:bg-green-700"
            >
              Sign In
            </Link>
          </div>
        ) : error ? (
          <div
            role="alert"
            className="rounded-xl border border-red-100 bg-white px-5 py-14 text-center"
          >
            <FiAlertCircle
              size={35}
              className="mx-auto mb-4 text-red-500"
            />

            <h2 className="text-lg font-bold text-slate-900">
              Could not load your wishlist
            </h2>

            <p className="mt-2 text-sm text-red-500">
              {error}
            </p>

            <button
              type="button"
              onClick={() => void load()}
              className="mt-5 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-700"
            >
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white px-5 py-16 text-center">
            <span className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-red-400">
              <FiHeart size={35} />
            </span>

            <h2 className="text-xl font-bold text-slate-900">
              Your wishlist is empty
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
              Save the products you love and find them here whenever you are ready to shop.
            </p>

            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-green-600 px-6 py-3 text-sm font-semibold text-white hover:bg-green-700"
            >
              <FiShoppingBag />

              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-white">
            <div className="hidden grid-cols-[minmax(0,3fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.3fr)] items-center gap-3 border-b border-slate-100 bg-[#f5f6f7] px-5 py-4 text-xs font-medium text-slate-500 md:grid">
              <span>Product</span>

              <span className="text-center">
                Price
              </span>

              <span className="text-center">
                Status
              </span>

              <span className="text-center">
                Actions
              </span>
            </div>

            {products.map((product) => {
              const id = product._id;

              const isAdding = adding.includes(id);

              const isRemoving = removing.includes(id);

              const isAdded = added.includes(id);

              const available =
                typeof product.quantity === "number" &&
                product.quantity > 0;

              return (
                <article
                  key={id}
                  className={`border-b border-slate-100 p-4 transition last:border-b-0 sm:p-5 ${
                    isRemoving ? "opacity-60" : ""
                  }`}
                >
                  <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-[minmax(0,3fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.3fr)] md:gap-3">
                    <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                      <Link
                        href={`/products/${id}`}
                        className="relative flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-[#f6f7f8] md:h-20 md:w-20"
                      >
                        {product.imageCover ? (
                          <Image
                            src={product.imageCover}
                            alt={product.title}
                            fill
                            unoptimized
                            sizes="80px"
                            className="object-contain p-2 transition hover:scale-105"
                          />
                        ) : (
                          <FiShoppingBag
                            size={24}
                            className="text-slate-300"
                          />
                        )}
                      </Link>

                      <div className="min-w-0">
                        <Link
                          href={`/products/${id}`}
                          title={product.title}
                          className="line-clamp-2 text-sm font-medium leading-5 text-slate-900 transition hover:text-green-600"
                        >
                          {product.title}
                        </Link>

                        <p className="mt-1.5 truncate text-xs text-slate-400">
                          {product.category?.name ||
                            "Products"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2 md:block md:text-center">
                      <span className="pt-0.5 text-xs text-slate-500 md:hidden">
                        Price:
                      </span>

                      <Price product={product} />
                    </div>

                    <div className="flex items-center gap-2 md:justify-center">
                      <span className="text-xs text-slate-500 md:hidden">
                        Status:
                      </span>

                      <Stock quantity={product.quantity} />
                    </div>

                    <div className="flex min-w-0 items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          void handleCart(product)
                        }
                        disabled={
                          isAdding ||
                          isRemoving ||
                          !available
                        }
                        className={`flex h-9 min-w-0 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-md px-2 text-xs font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                          isAdded
                            ? "bg-green-700"
                            : "bg-[#16a34a] hover:bg-green-700"
                        }`}
                      >
                        {isAdding ? (
                          <>
                            <FaSpinner size={12} className="animate-spin text-white" />

                            Adding...
                          </>
                        ) : isAdded ? (
                          <>
                            <FaCheck size={11} />

                            Add Again
                          </>
                        ) : (
                          <>
                            <FaShoppingCart size={12} />

                            Add to Cart
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={
                          isRemoving || isAdding
                        }
                        onClick={() =>
                          void handleRemove(id)
                        }
                        aria-label={`Remove ${product.title} from wishlist`}
                        title="Remove from wishlist"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isRemoving ? (
                          <FaSpinner size={12} className="animate-spin text-slate-400" />
                        ) : (
                          <FaTrash size={12} />
                        )}
                      </button>
                    </div>
                  </div>

                  {messages[id] && (
                    <p
                      role="alert"
                      className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-600"
                    >
                      {messages[id]}
                    </p>
                  )}

                  {isAdded && !messages[id] && (
                    <p
                      role="status"
                      className="mt-2 text-right text-[11px] text-green-600"
                    >
                      Added to cart successfully
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <Link
          href="/products"
          className="mt-7 flex w-fit items-center gap-2 text-xs text-slate-500 transition hover:text-green-600 sm:text-sm"
        >
          <FiArrowLeft size={13} />

          Continue Shopping
        </Link>
      </div>
    </main>
  );
}
