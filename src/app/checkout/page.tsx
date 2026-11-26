
"use client";

import Loading from "@/components/layout/Loading";
import { FaSpinner } from "react-icons/fa6";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FaHome,
  FaReceipt,
  FaBookmark,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaCity,
  FaPlus,
  FaInfoCircle,
  FaCreditCard,
  FaMoneyBill,
  FaCheck,
  FaShieldAlt,
  FaShoppingBag,
  FaTruck,
  FaUndo,
  FaArrowLeft,
  FaCcVisa,
  FaCcMastercard,
  FaCcAmex,
} from "react-icons/fa";
import { getAuth } from "@/lib/auth";
import { mergeGuestCart } from "@/lib/cart";
import {
  getAddresses,
  getCheckoutCart,
  createCashOrder,
  checkoutSession,
  type Address,
  type CheckoutCart,
} from "@/lib/orders";

const money = (value: number) =>
  value.toLocaleString("en-US");

function Section({
  title,
  desc,
  icon,
  children,
}: {
  title: string;
  desc: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="bg-gradient-to-r from-[#16a34a] to-[#15803d] px-5 py-4 text-white">
        <h2 className="flex items-center gap-2 text-base font-bold">
          {icon}
          {title}
        </h2>

        <p className="mt-1 text-xs text-green-50">
          {desc}
        </p>
      </div>

      {children}
    </section>
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const submitting = useRef(false);

  const [cart, setCart] = useState<CheckoutCart>({
    cartId: "",
    products: [],
    totalCartPrice: 0,
  });

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selected, setSelected] = useState("");
  const [city, setCity] = useState("");
  const [details, setDetails] = useState("");
  const [phone, setPhone] = useState("");
  const [payment, setPayment] = useState<"cash" | "online">("cash");

  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [addressError, setAddressError] = useState("");
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");
      setAddressError("");
      if (!getAuth()) {
        router.replace("/login");
        return;
      }

      try {
        await mergeGuestCart();

        const data = await getCheckoutCart();

        if (active) setCart(data);

        try {
          const saved = await getAddresses();

          if (active) setAddresses(saved);
        } catch {
          if (active) {
            setAddressError(
              "Could not load saved addresses. You can enter a new address."
            );
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load checkout."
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

  function selectAddress(address: Address) {
    setSelected(address._id);
    setCity(address.city || "");
    setDetails(address.details || "");
    setPhone(address.phone || "");
    setSubmitError("");
  }

  function newAddress() {
    setSelected("");
    setCity("");
    setDetails("");
    setPhone("");
    setSubmitError("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting.current) return;

    setSubmitError("");

    if (!getAuth()) {
      router.push("/login");
      return;
    }

    if (!cart.cartId || !cart.products.length) {
      setSubmitError("Your cart is empty.");
      return;
    }

    if (!city.trim() || !details.trim()) {
      setSubmitError("Please enter your shipping address.");
      return;
    }

    if (!/^01[0125][0-9]{8}$/.test(phone.trim())) {
      setSubmitError("Please enter a valid Egyptian phone number.");
      return;
    }

    submitting.current = true;
    setPlacing(true);

    const shippingAddress = {
      city: city.trim(),
      details: details.trim(),
      phone: phone.trim(),
    };

    try {
      if (payment === "cash") {
        await createCashOrder(cart.cartId, shippingAddress);

        window.dispatchEvent(new Event("cart-updated"));

        router.replace("/allorders");
      } else {
        const url = await checkoutSession(
          cart.cartId,
          shippingAddress
        );

        window.location.assign(url);
      }
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Could not place your order."
      );

      submitting.current = false;
      setPlacing(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-gray-200 bg-white py-3 pl-11 pr-3 text-sm text-gray-800 outline-none placeholder:text-gray-400 focus:border-green-500 focus:ring-2 focus:ring-green-100";

  const iconClass =
    "absolute left-3 top-3 flex h-6 w-6 items-center justify-center rounded-md bg-gray-100 text-gray-500";

  const count = cart.products.reduce(
    (sum, item) => sum + item.count,
    0
  );

  return (
    <main className="min-h-[550px] bg-gradient-to-b from-[#f5f7f8] to-white">
      <div className="mx-auto max-w-[1280px] px-4 py-7 sm:px-6">
        <nav className="mb-5 flex items-center gap-2 text-xs text-gray-500">
          <Link href="/" className="hover:text-green-600">
            Home
          </Link>

          <span>/</span>

          <Link href="/cart" className="hover:text-green-600">
            Cart
          </Link>

          <span>/</span>

          <span className="font-medium text-gray-900">
            Checkout
          </span>
        </nav>

        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="flex items-center gap-3 text-xl font-bold text-gray-900 sm:text-2xl">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-green-500 to-green-700 text-white">
                <FaReceipt size={23} />
              </span>

              Complete Your Order
            </h1>

            <p className="mt-2 text-xs text-gray-500 sm:text-sm">
              Review your items and complete your purchase
            </p>
          </div>

          <Link
            href="/cart"
            className="flex w-fit items-center gap-2 text-sm text-green-600 hover:text-green-700"
          >
            <FaArrowLeft size={12} />

            Back to Cart
          </Link>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700"
          >
            {error}

            <button
              type="button"
              onClick={() => setRetry((i) => i + 1)}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        <form
          onSubmit={submit}
          className="grid items-start gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
        >
          <div className="min-w-0 space-y-5">
            <Section
              title="Shipping Address"
              desc="Where should we deliver your order?"
              icon={<FaHome />}
            >
              <div className="space-y-4 p-4 sm:p-5">
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-bold text-gray-800">
                    <FaBookmark className="text-green-500" />

                    Saved Addresses
                  </h3>

                  <p className="mt-2 text-xs text-gray-500">
                    Select a saved address or enter a new one below
                  </p>
                </div>

                {loading ? (
                  <Loading height="min-h-[80px]" size={24} />
                ) : (
                  <div className="space-y-3">
                    {addressError && (
                      <p className="text-xs text-amber-700">
                        {addressError}
                      </p>
                    )}

                    {!addresses.length && !addressError && (
                      <p className="rounded-lg bg-gray-50 p-3 text-xs text-gray-500">
                        No saved addresses yet.
                      </p>
                    )}

                    {addresses.map((address) => (
                      <button
                        type="button"
                        key={address._id}
                        onClick={() => selectAddress(address)}
                        aria-pressed={selected === address._id}
                        className={`flex w-full items-start gap-3 rounded-lg border p-4 text-left transition ${
                          selected === address._id
                            ? "border-green-500 bg-green-50"
                            : "border-gray-200 bg-white hover:border-green-400"
                        }`}
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
                          <FaMapMarkerAlt />
                        </span>

                        <div className="min-w-0 flex-1">
                          <h4 className="text-sm font-bold text-gray-900">
                            {address.name || address.city}
                          </h4>

                          <p className="mt-1 text-xs text-gray-600">
                            {address.details}
                          </p>

                          <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-gray-500">
                            <span className="flex items-center gap-1">
                              <FaPhoneAlt size={10} />
                              {address.phone}
                            </span>

                            <span className="flex items-center gap-1">
                              <FaCity size={10} />
                              {address.city}
                            </span>
                          </div>
                        </div>

                        {selected === address._id && (
                          <FaCheck className="text-green-600" />
                        )}
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={newAddress}
                  aria-pressed={!selected}
                  className={`flex w-full items-center gap-3 rounded-lg border border-dashed p-3 text-left ${
                    !selected
                      ? "border-green-500 bg-green-50"
                      : "border-gray-300 bg-white"
                  }`}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-green-500 text-white">
                    <FaPlus />
                  </span>

                  <span>
                    <span className="block text-sm font-semibold text-green-700">
                      Use a different address
                    </span>

                    <span className="mt-1 block text-xs text-gray-500">
                      Enter a new shipping address manually
                    </span>
                  </span>
                </button>

                <div className="border-t border-gray-100 pt-4">
                  <div className="flex items-center gap-3 rounded-lg border border-green-100 bg-green-50 p-4 text-blue-600">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-100">
                      <FaInfoCircle />
                    </span>

                    <div>
                      <p className="text-xs font-medium">
                        Delivery Information
                      </p>

                      <p className="mt-1 text-[11px]">
                        Please ensure your address is accurate for smooth delivery
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="city"
                    className="mb-2 block text-xs font-semibold text-gray-700"
                  >
                    City <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <span className={iconClass}>
                      <FaCity size={13} />
                    </span>

                    <input
                      id="city"
                      required
                      value={city}
                      onChange={(e) => {
                        setCity(e.target.value);
                        setSelected("");
                      }}
                      placeholder="e.g. Cairo, Alexandria, Giza"
                      autoComplete="address-level2"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="details"
                    className="mb-2 block text-xs font-semibold text-gray-700"
                  >
                    Street Address <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <span className={iconClass}>
                      <FaMapMarkerAlt />
                    </span>

                    <textarea
                      id="details"
                      required
                      rows={3}
                      value={details}
                      onChange={(e) => {
                        setDetails(e.target.value);
                        setSelected("");
                      }}
                      autoComplete="street-address"
                      placeholder="Street name, building number, floor, apartment..."
                      className={`${inputClass} resize-none`}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-xs font-semibold text-gray-700"
                  >
                    Phone Number <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <span className={iconClass}>
                      <FaPhoneAlt size={12} />
                    </span>

                    <input
                      id="phone"
                      type="tel"
                      required
                      maxLength={11}
                      pattern="01[0125][0-9]{8}"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value.replace(/\D/g, ""));
                        setSelected("");
                      }}
                      placeholder="01xxxxxxxxx"
                      autoComplete="tel-national"
                      className={`${inputClass} lg:pr-36`}
                    />

                    <span className="absolute right-3 top-4 hidden text-[10px] text-gray-400 lg:block">
                      Egyptian numbers only
                    </span>
                  </div>

                  <p className="mt-1 text-[10px] text-gray-400 lg:hidden">
                    Egyptian numbers only
                  </p>
                </div>
              </div>
            </Section>

            <Section
              title="Payment Method"
              desc="Choose how you'd like to pay"
              icon={<FaCreditCard />}
            >
              <div className="space-y-3 p-4 sm:p-5">
                {(["cash", "online"] as const).map((method) => {
                  const checked = payment === method;

                  return (
                    <label
                      key={method}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition ${
                        checked
                          ? "border-green-500 bg-gradient-to-r from-green-50 to-gray-100 ring-1 ring-green-500"
                          : "border-gray-200 bg-white"
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={checked}
                        onChange={() => setPayment(method)}
                        className="peer sr-only"
                      />

                      <span
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                          checked
                            ? "bg-gradient-to-br from-green-500 to-green-600 text-white shadow-md"
                            : "bg-gray-100 text-gray-400"
                        }`}
                      >
                        {method === "cash" ? (
                          <FaMoneyBill />
                        ) : (
                          <FaCreditCard />
                        )}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-sm font-bold ${
                            checked
                              ? "text-green-700"
                              : "text-gray-900"
                          }`}
                        >
                          {method === "cash"
                            ? "Cash on Delivery"
                            : "Pay Online"}
                        </span>

                        <span className="mt-1 block text-xs text-gray-500">
                          {method === "cash"
                            ? "Pay when your order arrives at your doorstep"
                            : "Secure payment with Credit/Debit Card via Stripe"}
                        </span>

                        {method === "online" && (
                          <span className="mt-2 flex gap-2 text-blue-600">
                            <FaCcVisa />
                            <FaCcMastercard className="text-orange-500" />
                            <FaCcAmex />
                          </span>
                        )}
                      </span>

                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full peer-focus-visible:ring-2 peer-focus-visible:ring-green-600 ${
                          checked
                            ? "bg-green-600 text-white"
                            : "border-2 border-gray-200"
                        }`}
                      >
                        {checked && <FaCheck size={10} />}
                      </span>
                    </label>
                  );
                })}

                <div className="flex items-center gap-3 rounded-lg border border-green-100 bg-gradient-to-r from-green-50 to-gray-100 p-4 text-green-700">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-100">
                    <FaShieldAlt />
                  </span>

                  <div>
                    <p className="text-xs font-semibold">
                      Secure & Encrypted
                    </p>

                    <p className="mt-1 text-[11px]">
                      Online payments are handled securely by Stripe
                    </p>
                  </div>
                </div>
              </div>
            </Section>
          </div>

          <aside className="min-w-0">
            <Section
              title="Order Summary"
              desc={`${count} ${count === 1 ? "item" : "items"}`}
              icon={<FaShoppingBag />}
            >
              <div className="space-y-4 p-4 sm:p-5">
                <div className="max-h-[200px] space-y-2 overflow-y-auto">
                  {loading ? (
                    <Loading height="min-h-[120px]" size={24} />
                  ) : cart.products.length === 0 ? (
                    <div className="py-6 text-center">
                      <FaShoppingBag className="mx-auto mb-3 text-3xl text-gray-300" />

                      <p className="text-sm text-gray-500">
                        Your cart is empty.
                      </p>

                      <Link
                        href="/cart"
                        className="mt-3 inline-block text-xs font-medium text-green-600"
                      >
                        Back to Cart
                      </Link>
                    </div>
                  ) : (
                    cart.products.map((item) => (
                      <div
                        key={item.product._id}
                        className="flex items-center gap-2 rounded-lg bg-gray-50 p-3"
                      >
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-white">
                          {item.product.imageCover && (
                            <Image
                              src={item.product.imageCover}
                              alt={item.product.title}
                              fill
                              sizes="44px"
                              className="object-contain"
                            />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-gray-900">
                            {item.product.title}
                          </p>

                          <p className="mt-1 text-[11px] text-gray-500">
                            {item.count} × {money(item.price)} EGP
                          </p>
                        </div>

                        <strong className="shrink-0 text-xs text-gray-900">
                          {money(item.count * item.price)}
                        </strong>
                      </div>
                    ))
                  )}
                </div>

                <div className="space-y-3 border-y border-gray-100 py-4 text-sm text-gray-600">
                  <div className="flex justify-between gap-2">
                    <span>Subtotal</span>

                    <span>
                      {money(cart.totalCartPrice)} EGP
                    </span>
                  </div>

                  <div className="flex justify-between gap-2">
                    <span className="flex items-center gap-2">
                      <FaTruck className="text-gray-400" />
                      Shipping
                    </span>

                    <span className="font-semibold text-green-600">
                      {cart.totalCartPrice >= 500
                        ? "FREE"
                        : "Pending"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <strong className="text-sm text-gray-900">
                    {cart.totalCartPrice >= 500
                      ? "Total"
                      : "Estimated Total"}
                  </strong>

                  <strong className="text-xl text-green-600">
                    {money(cart.totalCartPrice)}

                    <span className="ml-1 text-[10px] font-normal text-gray-500">
                      EGP
                    </span>
                  </strong>
                </div>

                {submitError && (
                  <p
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-xs text-red-700"
                  >
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={
                    loading ||
                    placing ||
                    !!error ||
                    !cart.products.length ||
                    !cart.cartId
                  }
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-green-600 to-green-700 text-sm font-bold text-white shadow-md shadow-green-100 transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {placing ? (
                    <>
                      <FaSpinner size={16} className="animate-spin text-white" />

                      Processing...
                    </>
                  ) : (
                    <>
                      <FaShoppingBag size={13} />

                      {payment === "cash"
                        ? "Place Order"
                        : "Proceed to Payment"}
                    </>
                  )}
                </button>

                <div className="flex flex-wrap justify-center gap-3 border-t border-gray-100 pt-3 text-[10px] text-gray-500">
                  <span className="flex items-center gap-1">
                    <FaShieldAlt className="text-green-500" />
                    Secure
                  </span>

                  <span className="flex items-center gap-1">
                    <FaTruck className="text-blue-500" />
                    Fast Delivery
                  </span>

                  <span className="flex items-center gap-1">
                    <FaUndo className="text-orange-500" />
                    Easy Returns
                  </span>
                </div>
              </div>
            </Section>
          </aside>
        </form>
      </div>
    </main>
  );
}
