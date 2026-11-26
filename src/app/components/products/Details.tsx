
"use client";

import { FaSpinner } from "react-icons/fa6";
import Loading from "@/components/layout/Loading";
import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Card, { type Product } from "./Card";
import { addToCart } from "@/lib/cart";

import {
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
  FiEdit2,
  FiHeart,
  FiMinus,
  FiPlus,
  FiShare2,
  FiShoppingCart,
  FiStar,
  FiTrash2,
  FiTruck,
  FiRotateCcw,
  FiShield,
  FiZap,
  FiPackage,
} from "react-icons/fi";

export type Item = Product & {
  description?: string;
  images?: string[];
  quantity?: number;
  sold?: number;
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

type Review = {
  _id: string;
  review: string;
  rating: number;
  product?: string | { _id: string };
  user?: {
    _id?: string;
    id?: string;
    name?: string;
  };
};

type Props = {
  product: Item;
  related: Product[];
};

type Tab = "details" | "reviews" | "shipping";

const api = "https://ecommerce.routemisr.com/api/v1";

function money(value: number) {
  return value.toLocaleString("en-EG");
}

export default function Details({ product, related }: Props) {
  const router = useRouter();
  const listRef = useRef<HTMLDivElement>(null);

  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<Tab>("details");
  const [liked, setLiked] = useState(false);
  const [added, setAdded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [wishBusy, setWishBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewMsg, setReviewMsg] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [rate, setRate] = useState(5);
  const [text, setText] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [reviewBusy, setReviewBusy] = useState(false);
  const [userId, setUserId] = useState("");

  const pics =
    product.images && product.images.length > 0
      ? product.images
      : [product.imageCover];

  const stock = product.quantity ?? 0;
  const inStock = stock > 0;

  const price =
    product.priceAfterDiscount &&
    product.priceAfterDiscount < product.price
      ? product.priceAfterDiscount
      : product.price;

  const total = price * qty;
  const avg = product.ratingsAverage ?? 0;
  const reviewCount = product.ratingsQuantity ?? 0;

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) return;

    try {
      const part = token
        .split(".")[1]
        .replace(/-/g, "+")
        .replace(/_/g, "/");

      const data = JSON.parse(atob(part));

      setUserId(data.id || data._id || data.userId || "");
    } catch {
      setUserId("");
    }

    async function checkWish() {
      try {
        const res = await fetch(`${api}/wishlist`, {
          headers: { token: token! },
        });

        if (!res.ok) return;

        const data = await res.json();

        setLiked(
          Array.isArray(data.data) &&
            data.data.some(
              (p: { _id: string }) => p._id === product._id
            )
        );
      } catch {
        setLiked(false);
      }
    }

    void checkWish();
  }, [product._id]);

  const loadReviews = useCallback(async () => {
    setLoadingReviews(true);
    setReviewError("");

    try {
      const res = await fetch(
        `${api}/reviews?product=${product._id}&limit=100`,
        { cache: "no-store" }
      );

      if (!res.ok) {
        throw new Error("Could not load reviews.");
      }

      const data = await res.json();

      const rows: Review[] = Array.isArray(data.data)
        ? data.data
        : [];

      setReviews(
        rows.filter((r) => {
          if (!r.product) return true;

          const id =
            typeof r.product === "string"
              ? r.product
              : r.product._id;

          return id === product._id;
        })
      );
    } catch {
      setReviews([]);
      setReviewError("Reviews are unavailable right now.");
    } finally {
      setLoadingReviews(false);
    }
  }, [product._id]);

  useEffect(() => {
    if (tab === "reviews") {
      void loadReviews();
    }
  }, [tab, loadReviews]);

  const counts = [5, 4, 3, 2, 1].map(
    (n) =>
      reviews.filter(
        (r) => Math.round(r.rating) === n
      ).length
  );

  const sample = counts.reduce((sum, n) => sum + n, 0);

  
async function addCart(buy = false) {
  if (!inStock || busy) return;

  setBusy(true);
  setMsg("");
  setAdded(false);

  try {
    await addToCart(
      {
        _id: product._id,
        title: product.title,
        imageCover: product.imageCover,
        price,
        category: product.category,
        quantity: product.quantity,
      },
      qty
    );

    setAdded(true);
    setMsg(`${qty} item(s) added to your cart.`);

    if (buy) {
      router.push("/cart");
    }
  } catch (err) {
    setMsg(
      err instanceof Error
        ? err.message
        : "Could not add this product."
    );
  } finally {
    setBusy(false);
  }
}


  async function toggleWish() {
    const token = localStorage.getItem("token");

    if (!token) {
      setMsg("Please sign in to use your wishlist.");
      return;
    }

    setWishBusy(true);
    setMsg("");

    try {
      const res = await fetch(
        liked
          ? `${api}/wishlist/${product._id}`
          : `${api}/wishlist`,
        {
          method: liked ? "DELETE" : "POST",
          headers: {
            token,
            "Content-Type": "application/json",
          },
          ...(!liked && {
            body: JSON.stringify({
              productId: product._id,
            }),
          }),
        }
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok || data.status === "fail") {
        throw new Error(
          data.message || "Could not update wishlist."
        );
      }

      setLiked(!liked);
      setMsg(
        liked
          ? "Removed from wishlist."
          : "Added to wishlist."
      );

      window.dispatchEvent(new Event("wishlist-updated"));
    } catch (err) {
      setMsg(
        err instanceof Error
          ? err.message
          : "Could not update wishlist."
      );
    } finally {
      setWishBusy(false);
    }
  }

  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.title,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(
          window.location.href
        );
        setMsg("Product link copied.");
      }
    } catch (err) {
      if (
        err instanceof DOMException &&
        err.name === "AbortError"
      ) {
        return;
      }

      setMsg("Could not share the product link.");
    }
  }

  function resetForm() {
    setEditId(null);
    setRate(5);
    setText("");
    setFormOpen(false);
  }

  function editReview(r: Review) {
    setEditId(r._id);
    setRate(r.rating);
    setText(r.review);
    setFormOpen(true);
    setReviewMsg("");
  }

  async function saveReview(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      setReviewMsg("Please sign in to write a review.");
      return;
    }

    if (text.trim().length < 3) {
      setReviewMsg("Write at least 3 characters.");
      return;
    }

    setReviewBusy(true);
    setReviewMsg("");

    try {
      const res = await fetch(
        editId ? `${api}/reviews/${editId}` : `${api}/reviews`,
        {
          method: editId ? "PUT" : "POST",
          headers: {
            token,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            review: text.trim(),
            rating: rate,
            ...(!editId ? { product: product._id } : {}),
          }),
        }
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok || data.status === "fail") {
        throw new Error(
          data.message || "Could not save your review."
        );
      }

      resetForm();
      setReviewMsg("Review saved successfully.");
      await loadReviews();
      router.refresh();
    } catch (err) {
      setReviewMsg(
        err instanceof Error
          ? err.message
          : "Could not save your review."
      );
    } finally {
      setReviewBusy(false);
    }
  }

  async function deleteReview(id: string) {
    const token = localStorage.getItem("token");

    if (!token) {
      setReviewMsg("Please sign in first.");
      return;
    }

    if (!window.confirm("Delete this review?")) return;

    setReviewBusy(true);
    setReviewMsg("");

    try {
      const res = await fetch(`${api}/reviews/${id}`, {
        method: "DELETE",
        headers: { token },
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));

        throw new Error(
          data.message || "Could not delete the review."
        );
      }

      setReviewMsg("Review deleted.");
      await loadReviews();
      router.refresh();
    } catch (err) {
      setReviewMsg(
        err instanceof Error
          ? err.message
          : "Could not delete the review."
      );
    } finally {
      setReviewBusy(false);
    }
  }

  function move(dir: number) {
    listRef.current?.scrollBy({
      left: dir * listRef.current.clientWidth * 0.9,
      behavior: "smooth",
    });
  }

  return (
    <>
      <div className="grid items-start gap-5 md:grid-cols-[210px_minmax(0,1fr)] lg:grid-cols-[290px_minmax(0,1fr)] lg:gap-6">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-3">
          <div className="relative aspect-[3/3.6] overflow-hidden rounded-lg bg-[#f7f7f8]">
            <Image
              src={pics[img] || product.imageCover}
              alt={product.title}
              fill
              priority
              sizes="(max-width: 767px) 100vw, 320px"
              className="object-contain"
            />
          </div>

          <div className="mt-3 flex gap-2 overflow-x-auto">
            {pics.map((src, i) => (
              <button
                key={`${src}-${i}`}
                type="button"
                onClick={() => setImg(i)}
                aria-label={`View image ${i + 1}`}
                aria-pressed={img === i}
                className={`relative h-[70px] min-w-[58px] flex-1 overflow-hidden border-2 bg-[#f7f7f8] ${
                  img === i
                    ? "border-slate-600"
                    : "border-transparent"
                }`}
              >
                <Image
                  src={src}
                  alt={`${product.title} ${i + 1}`}
                  fill
                  sizes="90px"
                  className="object-contain"
                />
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 lg:p-6">
          <div className="mb-3 flex flex-wrap gap-2">
            {product.category?.name && (
              <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-600">
                {product.category.name}
              </span>
            )}

            {product.brand?.name && (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                {product.brand.name}
              </span>
            )}
          </div>

          <h1 className="text-[25px] font-bold leading-tight text-slate-900 lg:text-[30px]">
            {product.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }, (_, i) => (
                <FiStar
                  key={i}
                  size={16}
                  fill={
                    i < Math.round(avg) ? "#fbbf24" : "none"
                  }
                  className={
                    i < Math.round(avg)
                      ? "text-amber-400"
                      : "text-slate-300"
                  }
                />
              ))}
            </div>

            <span className="text-xs text-slate-500">
              {avg.toFixed(1)} ({reviewCount} reviews)
            </span>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <strong className="text-[28px] font-bold text-slate-900">
              {money(price)} EGP
            </strong>

            {price < product.price && (
              <span className="text-sm text-slate-400 line-through">
                {money(product.price)} EGP
              </span>
            )}
          </div>

          <div className="mt-5">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium ${
                inStock
                  ? "bg-green-50 text-green-600"
                  : "bg-red-50 text-red-600"
              }`}
            >
              <span className="text-[10px]">●</span>
              {inStock ? "In Stock" : "Out of Stock"}
            </span>
          </div>

          <div className="my-5 border-t border-slate-100" />

          <p className="text-sm leading-7 text-slate-600">
            {product.description || "No description available."}
          </p>

          <div className="mt-5">
            <label className="mb-2 block text-xs font-medium text-slate-600">
              Quantity
            </label>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex h-11 items-center rounded-lg border border-slate-200">
                <button
                  type="button"
                  onClick={() =>
                    setQty((n) => Math.max(1, n - 1))
                  }
                  disabled={qty <= 1}
                  aria-label="Decrease quantity"
                  className="flex h-full w-11 items-center justify-center text-slate-600 disabled:opacity-40"
                >
                  <FiMinus size={15} />
                </button>

                <span className="w-11 text-center text-sm font-semibold">
                  {qty}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setQty((n) => Math.min(stock, n + 1))
                  }
                  disabled={!inStock || qty >= stock}
                  aria-label="Increase quantity"
                  className="flex h-full w-11 items-center justify-center text-slate-600 disabled:opacity-40"
                >
                  <FiPlus size={15} />
                </button>
              </div>

              <span className="text-xs text-slate-500">
                {money(stock)} available
              </span>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between rounded-lg bg-[#f7f8fa] px-4 py-4">
            <span className="text-sm text-slate-600">
              Total Price:
            </span>

            <strong className="text-xl text-green-600">
              {total.toFixed(2)} EGP
            </strong>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => addCart()}
              disabled={!inStock || busy}
              className="flex h-12 items-center justify-center gap-2 rounded-lg bg-[#16a34a] text-sm font-semibold text-white hover:bg-[#15803d] disabled:opacity-50"
            >
              {busy ? (
                <FaSpinner size={17} className="animate-spin" />
              ) : added ? (
                <FiCheck size={17} />
              ) : (
                <FiShoppingCart size={17} />
              )}

              {busy
                ? "Please wait..."
                : added
                  ? "Added to Cart"
                  : "Add to Cart"}
            </button>

            <button
              type="button"
              onClick={() => addCart(true)}
              disabled={!inStock || busy}
              className="flex h-12 items-center justify-center gap-2 rounded-lg bg-[#111827] text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {busy ? <FaSpinner size={17} className="animate-spin" /> : <FiZap size={17} />}
              Buy Now
            </button>
          </div>

          <div className="mt-3 flex gap-3">
            <button
              type="button"
              onClick={toggleWish}
              disabled={wishBusy}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:border-green-300 hover:text-green-600"
            >
              {wishBusy ? <FaSpinner size={17} className="animate-spin" /> : <FiHeart
                size={17}
                fill={liked ? "#16a34a" : "none"}
                className={liked ? "text-green-600" : ""}
              />}

              {liked
                ? "Added to Wishlist"
                : "Add to Wishlist"}
            </button>

            <button
              type="button"
              onClick={share}
              aria-label="Share product"
              className="flex h-11 w-12 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:text-green-600"
            >
              <FiShare2 size={18} />
            </button>
          </div>

          {msg && (
            <p
              role="status"
              className="mt-3 rounded-lg bg-slate-50 px-4 py-3 text-xs text-slate-700"
            >
              {msg}
            </p>
          )}

          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
            {[
              {
                title: "Free Delivery",
                desc: "Orders over 500 EGP",
                icon: FiTruck,
              },
              {
                title: "30 Days Return",
                desc: "Money back",
                icon: FiRotateCcw,
              },
              {
                title: "Secure Payment",
                desc: "100% Protected",
                icon: FiShield,
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="flex items-center gap-2"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-600">
                    <Icon size={18} />
                  </div>

                  <div>
                    <p className="text-xs font-semibold">
                      {item.title}
                    </p>

                    <p className="text-[10px] text-slate-500">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <section className="mt-9 overflow-hidden rounded-xl border border-slate-200">
        <div className="flex overflow-x-auto border-b border-slate-200">
          {[
            {
              id: "details",
              label: "Product Details",
              icon: FiPackage,
            },
            {
              id: "reviews",
              label: `Reviews (${reviewCount})`,
              icon: FiStar,
            },
            {
              id: "shipping",
              label: "Shipping & Returns",
              icon: FiTruck,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as Tab)}
                className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-4 text-xs font-semibold transition sm:px-5 ${
                  tab === item.id
                    ? "border-green-600 bg-green-50 text-green-600"
                    : "border-transparent text-slate-600 hover:text-green-600"
                }`}
              >
                <Icon size={14} />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="p-4 sm:p-5">
          {tab === "details" && (
            <>
              <h2 className="text-sm font-bold text-slate-800">
                About this Product
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                {product.description || "No description available."}
              </p>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="rounded-lg bg-[#f7f8fa] p-4">
                  <h3 className="mb-4 text-sm font-semibold">
                    Product Information
                  </h3>

                  {[
                    ["Category", product.category?.name || "—"],
                    [
                      "Subcategory",
                      product.subcategory
                        ?.map((s) => s.name)
                        .join(", ") || "—",
                    ],
                    ["Brand", product.brand?.name || "—"],
                    ["Items Sold", money(product.sold ?? 0)],
                  ].map(([name, value]) => (
                    <div
                      key={name}
                      className="mb-3 flex justify-between gap-4 text-xs last:mb-0"
                    >
                      <span className="text-slate-500">
                        {name}
                      </span>

                      <span className="text-right font-medium text-slate-700">
                        {value}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="rounded-lg bg-[#f7f8fa] p-4">
                  <h3 className="mb-4 text-sm font-semibold">
                    Key Features
                  </h3>

                  {[
                    "Premium Quality Product",
                    "100% Authentic Guarantee",
                    "Fast & Secure Packaging",
                    "Quality Tested",
                  ].map((feature) => (
                    <p
                      key={feature}
                      className="mb-3 flex items-center gap-2 text-xs text-slate-600 last:mb-0"
                    >
                      <FiCheck className="shrink-0 text-green-600" />
                      {feature}
                    </p>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === "reviews" && (
            <div>
              <div className="grid gap-6 border-b border-slate-200 pb-6 md:grid-cols-[160px_minmax(0,1fr)]">
                <div className="flex flex-col items-center justify-center text-center">
                  <strong className="text-5xl font-bold text-slate-900">
                    {avg.toFixed(1)}
                  </strong>

                  <div className="mt-2 flex gap-0.5 text-amber-400">
                    {Array.from({ length: 5 }, (_, i) => (
                      <FiStar
                        key={i}
                        size={17}
                        fill={
                          i < Math.round(avg)
                            ? "currentColor"
                            : "none"
                        }
                      />
                    ))}
                  </div>

                  <p className="mt-2 text-xs text-slate-500">
                    Based on {reviewCount} reviews
                  </p>
                </div>

                <div className="space-y-2">
                  {[5, 4, 3, 2, 1].map((n, i) => {
                    const percent = sample
                      ? Math.round(
                          (counts[i] / sample) * 100
                        )
                      : 0;

                    return (
                      <div
                        key={n}
                        className="flex items-center gap-3 text-xs text-slate-500"
                      >
                        <span className="w-12 shrink-0">
                          {n} star
                        </span>

                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200">
                          <div
                            className="h-full rounded-full bg-amber-400"
                            style={{
                              width: `${percent}%`,
                            }}
                          />
                        </div>

                        <span className="w-9 text-right">
                          {percent}%
                        </span>
                      </div>
                    );
                  })}

                  {sample < reviewCount && (
                    <p className="pt-1 text-[11px] text-slate-400">
                      {sample > 0
                        ? `Breakdown based on ${sample} loaded reviews.`
                        : "Rating breakdown is not available from the current review data."}
                    </p>
                  )}
                </div>
              </div>

              <div className="py-7">
                {loadingReviews ? (
                  <Loading height="min-h-[120px]" size={24} />
                ) : reviewError ? (
                  <p className="text-center text-sm text-rose-600">
                    {reviewError}
                  </p>
                ) : reviews.length === 0 ? (
                  <div className="text-center">
                    <FiStar
                      size={26}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-2 text-sm text-slate-500">
                      Customer reviews will be displayed here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {reviews.map((r) => {
                      const owner = Boolean(
                        userId &&
                          (r.user?._id === userId ||
                            r.user?.id === userId)
                      );

                      return (
                        <div
                          key={r._id}
                          className="rounded-lg border border-slate-100 p-4"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <strong className="text-sm">
                              {r.user?.name || "Customer"}
                            </strong>

                            <div className="flex gap-0.5 text-amber-400">
                              {Array.from(
                                { length: 5 },
                                (_, i) => (
                                  <FiStar
                                    key={i}
                                    size={14}
                                    fill={
                                      i < Math.round(r.rating)
                                        ? "currentColor"
                                        : "none"
                                    }
                                  />
                                )
                              )}
                            </div>
                          </div>

                          <p className="mt-2 text-sm text-slate-600">
                            {r.review}
                          </p>

                          {owner && (
                            <div className="mt-3 flex gap-4 text-xs">
                              <button
                                type="button"
                                onClick={() => editReview(r)}
                                className="flex items-center gap-1 text-slate-500 hover:text-green-600"
                              >
                                <FiEdit2 />
                                Edit
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  deleteReview(r._id)
                                }
                                disabled={reviewBusy}
                                className="flex items-center gap-1 text-slate-500 hover:text-red-600"
                              >
                                {reviewBusy ? <FaSpinner size={14} className="animate-spin" /> : <FiTrash2 />}
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {!formOpen ? (
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setFormOpen(true)}
                    className="text-sm font-semibold text-green-600 hover:underline"
                  >
                    Write a Review
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={saveReview}
                  className="mx-auto max-w-xl rounded-xl border border-gray-200 p-5"
                >
                  <h3 className="font-semibold">
                    {editId
                      ? "Edit Review"
                      : "Write a Review"}
                  </h3>

                  <label className="mt-4 block text-xs text-slate-500">
                    Your rating
                  </label>

                  <div className="mt-2 flex gap-2">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setRate(n)}
                        aria-label={`${n} stars`}
                        aria-pressed={rate === n}
                        className="text-2xl text-amber-400"
                      >
                        <FiStar
                          fill={
                            n <= rate ? "currentColor" : "none"
                          }
                        />
                      </button>
                    ))}
                  </div>

                  <label
                    htmlFor="review-text"
                    className="mt-4 block text-xs text-slate-500"
                  >
                    Your review
                  </label>

                  <textarea
                    id="review-text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    rows={4}
                    required
                    minLength={3}
                    className="mt-2 w-full resize-y rounded-lg border border-gray-200 p-3 text-sm outline-none focus:border-green-600"
                  />

                  <div className="mt-3 flex gap-3">
                    <button
                      type="submit"
                      disabled={reviewBusy}
                      className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                    >
                      {reviewBusy
                        ? <><FaSpinner size={14} className="mr-2 inline animate-spin" />Saving...</>
                        : "Submit Review"}
                    </button>

                    <button
                      type="button"
                      onClick={resetForm}
                      className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {reviewMsg && (
                <p
                  role="status"
                  className="mt-4 text-center text-xs text-slate-600"
                >
                  {reviewMsg}
                </p>
              )}
            </div>
          )}

          {tab === "shipping" && (
            <div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl bg-[#e6fcef] p-5">
                  <div className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-green-600 text-white">
                      <FiTruck size={18} />
                    </span>

                    <h3 className="text-sm font-bold text-slate-800">
                      Shipping Information
                    </h3>
                  </div>

                  <div className="mt-4 space-y-3">
                    {[
                      "Free shipping on orders over 500 EGP",
                      "Standard delivery: 3–5 business days",
                      "Express delivery available",
                      "Track your order in real-time",
                    ].map((item) => (
                      <p
                        key={item}
                        className="flex items-start gap-2 text-xs text-slate-600"
                      >
                        <FiCheck className="shrink-0 text-green-600" />
                        {item}
                      </p>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl bg-[#e6fcef] p-5">
                  <div className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-green-600 text-white">
                      <FiRotateCcw size={18} />
                    </span>

                    <h3 className="text-sm font-bold text-slate-800">
                      Returns & Refunds
                    </h3>
                  </div>

                  <div className="mt-4 space-y-3">
                    {[
                      "30-day hassle-free returns",
                      "Full refund or exchange available",
                      "Free return shipping on defective items",
                      "Easy online return process",
                    ].map((item) => (
                      <p
                        key={item}
                        className="flex items-start gap-2 text-xs text-slate-600"
                      >
                        <FiCheck className="shrink-0 text-green-600" />
                        {item}
                      </p>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-3 rounded-xl bg-[#f7f8fa] p-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-600">
                  <FiShield size={19} />
                </span>

                <div>
                  <h3 className="text-sm font-semibold text-slate-800">
                    Buyer Protection Guarantee
                  </h3>

                  <p className="mt-1 text-xs leading-6 text-slate-500">
                    Get a full refund if your order doesn't arrive
                    or isn't as described. We ensure your
                    shopping experience is safe and secure.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="mt-12">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 sm:text-xl">
            <span className="h-7 w-1 rounded-full bg-green-600" />
            You May Also{" "}
            <span className="text-green-600">Like</span>
          </h2>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => move(-1)}
              aria-label="Previous products"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 hover:bg-green-50"
            >
              <FiChevronLeft />
            </button>

            <button
              type="button"
              onClick={() => move(1)}
              aria-label="Next products"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 hover:bg-green-50"
            >
              <FiChevronRight />
            </button>
          </div>
        </div>

        {related.length > 0 ? (
          <div
            ref={listRef}
            className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-2"
          >
            {related.map((p) => (
              <div
                key={p._id}
                className="min-w-0 basis-full shrink-0 snap-start sm:basis-[calc(50%-6px)] md:basis-[calc(25%-9px)] xl:basis-[calc(20%-10px)]"
              >
                <Card p={p} />
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-lg bg-slate-50 p-6 text-sm text-slate-500">
            No related products available.
          </p>
        )}
      </section>
    </>
  );
}
