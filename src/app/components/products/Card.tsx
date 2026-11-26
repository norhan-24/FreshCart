"use client";

import { FaSpinner } from "react-icons/fa6";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FiCheck,
  FiEye,
  FiHeart,
  FiPlus,
  FiRefreshCw,
  FiStar,
} from "react-icons/fi";
import { addToCart } from "@/lib/cart";
import { getAuth } from "@/lib/auth";

export type Product = {
  _id: string;
  title: string;
  imageCover: string;
  images?: string[];
  price: number;
  priceAfterDiscount?: number;
  ratingsAverage?: number;
  ratingsQuantity?: number;
  quantity?: number;
  sold?: number;
  description?: string;
  category?: {
    _id?: string;
    name: string;
  };
  subcategory?: {
    _id?: string;
    name: string;
  }[];
  brand?: {
    _id?: string;
    name: string;
  };
};

type Props = {
  p: Product;
};

const api = "https://ecommerce.routemisr.com/api/v1";

let wishCache: {
  token: string;
  promise: Promise<string[]>;
} | null = null;

function getWishlist(token: string) {
  if (wishCache?.token === token) {
    return wishCache.promise;
  }

  const promise = fetch(`${api}/wishlist`, {
    headers: { token },
    cache: "no-store",
  })
    .then(async (res) => {
      const data = await res.json();

      if (!res.ok || !Array.isArray(data.data)) {
        throw new Error(
          data.message || "Could not load wishlist."
        );
      }

      return data.data.map(
        (item: { _id: string }) => item._id
      ) as string[];
    })
    .catch((err) => {
      if (wishCache?.promise === promise) {
        wishCache = null;
      }

      throw err;
    });

  wishCache = { token, promise };

  return promise;
}

export default function Card({ p }: Props) {
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState(false);
  const [liked, setLiked] = useState(false);
  const [wishBusy, setWishBusy] = useState(false);
  const [compared, setCompared] = useState(false);
  const [message, setMessage] = useState("");

  const price =
    typeof p.priceAfterDiscount === "number" &&
    p.priceAfterDiscount < p.price
      ? p.priceAfterDiscount
      : p.price;

  const discount =
    p.price > price
      ? Math.round(
          ((p.price - price) / p.price) * 100
        )
      : 0;

  const rating = Math.round(p.ratingsAverage || 0);

  const available =
    p.quantity === undefined || p.quantity > 0;

  useEffect(() => {
    let active = true;

    async function syncWish() {
      const auth = getAuth();

      if (!auth) {
        if (active) setLiked(false);
        return;
      }

      try {
        const ids = await getWishlist(auth.token);

        if (active) {
          setLiked(ids.includes(p._id));
        }
      } catch {
        if (active) setLiked(false);
      }
    }

    function updateWish() {
      wishCache = null;
      void syncWish();
    }

    function syncCompare() {
      try {
        const saved = JSON.parse(
          localStorage.getItem("fc_compare") || "[]"
        );

        if (active) {
          setCompared(
            Array.isArray(saved) &&
              saved.includes(p._id)
          );
        }
      } catch {
        if (active) setCompared(false);
      }
    }

    void syncWish();
    syncCompare();

    window.addEventListener(
      "wishlist-updated",
      updateWish
    );

    window.addEventListener(
      "auth-updated",
      updateWish
    );

    window.addEventListener(
      "compare-updated",
      syncCompare
    );

    return () => {
      active = false;

      window.removeEventListener(
        "wishlist-updated",
        updateWish
      );

      window.removeEventListener(
        "auth-updated",
        updateWish
      );

      window.removeEventListener(
        "compare-updated",
        syncCompare
      );
    };
  }, [p._id]);

  useEffect(() => {
    if (!added) return;

    const timer = setTimeout(() => {
      setAdded(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, [added]);

  async function handleCart() {
    if (busy || !available) return;

    setBusy(true);
    setMessage("");

    try {
      await addToCart(
        {
          _id: p._id,
          title: p.title,
          imageCover: p.imageCover,
          price,
          category: p.category,
          quantity: p.quantity,
        },
        1
      );

      setAdded(true);
    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : "Could not add product."
      );
    } finally {
      setBusy(false);
    }
  }

  async function toggleWish() {
    const auth = getAuth();

    if (!auth) {
      setMessage("Please sign in to use your wishlist.");
      return;
    }

    if (wishBusy) return;

    setWishBusy(true);
    setMessage("");

    try {
      const ids = await getWishlist(auth.token);

      const exists = ids.includes(p._id);

      const res = await fetch(
        exists
          ? `${api}/wishlist/${p._id}`
          : `${api}/wishlist`,
        {
          method: exists ? "DELETE" : "POST",
          headers: {
            token: auth.token,
            "Content-Type": "application/json",
          },
          ...(!exists
            ? {
                body: JSON.stringify({
                  productId: p._id,
                }),
              }
            : {}),
        }
      );

      const data = await res.json();

      if (!res.ok || data.status === "fail") {
        throw new Error(
          data.message || "Could not update wishlist."
        );
      }

      wishCache = null;

      setLiked(!exists);

      window.dispatchEvent(
        new Event("wishlist-updated")
      );
    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : "Could not update wishlist."
      );
    } finally {
      setWishBusy(false);
    }
  }

  function toggleCompare() {
    try {
      const saved = JSON.parse(
        localStorage.getItem("fc_compare") || "[]"
      );

      const ids: string[] = Array.isArray(saved)
        ? saved
        : [];

      const exists = ids.includes(p._id);

      const next = exists
        ? ids.filter((id) => id !== p._id)
        : [...ids, p._id];

      localStorage.setItem(
        "fc_compare",
        JSON.stringify(next)
      );

      setCompared(!exists);

      window.dispatchEvent(
        new Event("compare-updated")
      );

      setMessage(
        exists
          ? "Removed from comparison."
          : "Added to comparison."
      );
    } catch {
      setMessage("Could not update comparison.");
    }
  }

  const actionClass =
    "flex h-6 w-6 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm transition hover:text-green-600 sm:h-7 sm:w-7";

  return (
    <article className="product-card group flex h-full min-w-0 flex-col overflow-hidden rounded-md border border-slate-200 bg-white transition-all duration-300 ease-out hover:-translate-y-1 hover:border-green-300 hover:shadow-sm motion-reduce:transform-none motion-reduce:transition-none">
      <div className="product-image relative aspect-[4/5] overflow-hidden bg-white">
        {discount > 0 && (
          <span className="absolute left-2 top-2 z-10 rounded bg-red-500 px-1.5 py-1 text-[10px] font-medium text-white">
            -{discount}%
          </span>
        )}

        <Link
          href={`/products/${p._id}`}
          aria-label={`View ${p.title}`}
          className="relative block h-full w-full"
        >
          <Image
            src={p.imageCover}
            alt={p.title}
            fill
            unoptimized
            sizes="(max-width: 767px) 45vw, 220px"
            className="object-contain p-2 transition duration-300 group-hover:scale-105"
          />
        </Link>

        <div className="absolute right-2 top-2 z-10 flex flex-col gap-1">
          <button
            type="button"
            onClick={toggleWish}
            disabled={wishBusy}
            aria-label="Add or remove from wishlist"
            aria-pressed={liked}
            className={`${actionClass} hover:text-red-500 disabled:opacity-50`}
          >
            {wishBusy ? <FaSpinner size={14} className="animate-spin" /> : <FiHeart
              size={14}
              fill={liked ? "#ef4444" : "none"}
              className={
                liked ? "text-red-500" : ""
              }
            />}
          </button>

          <button
            type="button"
            onClick={toggleCompare}
            aria-label="Add or remove from comparison"
            aria-pressed={compared}
            className={`${actionClass} ${
              compared ? "text-green-600" : ""
            }`}
          >
            <FiRefreshCw size={14} />
          </button>

          <Link
            href={`/products/${p._id}`}
            aria-label={`View ${p.title} details`}
            className={actionClass}
          >
            <FiEye size={14} />
          </Link>
        </div>
      </div>

      <div className="product-info flex min-w-0 flex-1 flex-col p-3">
        <p className="truncate text-[10px] text-slate-500">
          {p.category?.name || "Products"}
        </p>

        <Link
          href={`/products/${p._id}`}
          className="mt-1 line-clamp-2 text-xs font-medium leading-[17px] text-slate-800 hover:text-green-600 sm:text-[13px]"
        >
          {p.title}
        </Link>

        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <div className="flex flex-wrap items-center gap-0.5 text-amber-400">
            {Array.from({ length: 5 }, (_, i) => (
              <FiStar
                key={i}
                size={13}
                fill={
                  i < rating
                    ? "currentColor"
                    : "none"
                }
              />
            ))}
          </div>

          <span className="text-[9px] text-slate-500">
            {p.ratingsAverage || 0} (
            {p.ratingsQuantity || 0})
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-1.5 pt-3">
          <div className="min-w-0">
            <p
              className={`text-xs font-bold sm:text-sm ${
                discount > 0
                  ? "text-green-600"
                  : "text-slate-900"
              }`}
            >
              {price.toLocaleString("en-US")} EGP
            </p>

            {discount > 0 && (
              <p className="mt-1 text-[10px] text-slate-500 line-through">
                {p.price.toLocaleString("en-US")} EGP
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleCart}
            disabled={busy || !available}
            aria-label={`Add ${p.title} to cart`}
            title={
              available
                ? "Add to Cart"
                : "Out of Stock"
            }
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-600 text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50 sm:h-8 sm:w-8"
          >
            {added ? (
              <FiCheck size={16} />
            ) : busy ? (
              <FaSpinner size={12} className="animate-spin text-white" />
            ) : (
              <FiPlus size={18} />
            )}
          </button>
        </div>

        {!available && (
          <p className="mt-2 text-[10px] font-medium text-red-500">
            Out of Stock
          </p>
        )}

        {message && (
          <p
            role="status"
            className="mt-2 text-[10px] leading-4 text-slate-600"
          >
            {message}
          </p>
        )}
      </div>
    </article>
  );
}