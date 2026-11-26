"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FiSearch,
  FiHeart,
  FiShoppingCart,
  FiUser,
  FiUserPlus,
  FiLogOut,
  FiMenu,
  FiX,
  FiTruck,
  FiGift,
  FiPhone,
  FiMail,
  FiHeadphones,
  FiChevronDown,
  FiPackage,
  FiMapPin,
  FiSettings,
} from "react-icons/fi";
import {
  getCart,
  guestCount,
  mergeGuestCart,
} from "@/lib/cart";
import { clearAuth, getAuth } from "@/lib/auth";
import {
  getAllCategories,
  type Category,
} from "@/lib/categories";

const api = "https://ecommerce.routemisr.com/api/v1";

const links = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Shop" },
  { href: "/categories", label: "Categories" },
  { href: "/brands", label: "Brands" },
];

const categoryNames = [
  "Electronics",
  "Women's Fashion",
  "Men's Fashion",
  "Beauty & Health",
];

const accountLinks = [
  { label: "My Profile", href: "/profile", icon: FiUser },
  { label: "My Orders", href: "/allorders", icon: FiPackage },
  { label: "My Wishlist", href: "/wishlist", icon: FiHeart },
  { label: "Addresses", href: "/profile/addresses", icon: FiMapPin },
  { label: "Settings", href: "/profile", icon: FiSettings },
];

export default function Header() {
  const router = useRouter();
  const path = usePathname();

  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [logged, setLogged] = useState(false);
  const [token, setToken] = useState("");
  const [name, setName] = useState("My Account");
  const [cartCount, setCartCount] = useState(0);
  const [wishCount, setWishCount] = useState(0);

  const featuredCategories = categoryNames
    .map((name) =>
      categories.find(
        (item) =>
          item.name.toLowerCase() === name.toLowerCase()
      )
    )
    .filter((item): item is Category => Boolean(item));

  useEffect(() => {
    const controller = new AbortController();

    getAllCategories(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setCategories(data);
        }
      })
      .catch(() => {});

    return () => controller.abort();
  }, []);

  useEffect(() => {
    function sync() {
      const auth = getAuth();

      setLogged(Boolean(auth));
      setToken(auth?.token || "");
      setName(auth?.user?.name || "My Account");

      if (!auth) {
        setAccountOpen(false);
        setWishCount(0);
      }
    }

    sync();

    window.addEventListener("auth-updated", sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener("auth-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    let active = true;
    let version = 0;

    async function loadCounts() {
      const current = ++version;
      const auth = getAuth();

      if (!auth) {
        if (active) {
          setCartCount(guestCount());
          setWishCount(0);
        }

        return;
      }

      const [cartResult, wishResult] =
        await Promise.allSettled([
          getCart(),
          fetch(`${api}/wishlist`, {
            headers: { token: auth.token },
            cache: "no-store",
          }).then(async (res) => {
            if (!res.ok) {
              throw new Error("Could not load wishlist.");
            }

            return res.json();
          }),
        ]);

      if (
        !active ||
        current !== version ||
        getAuth()?.token !== auth.token
      ) {
        return;
      }

      if (cartResult.status === "fulfilled") {
        setCartCount(
          cartResult.value.products.reduce(
            (sum, item) => sum + item.count,
            0
          )
        );
      }

      if (wishResult.status === "fulfilled") {
        const wish = wishResult.value;

        setWishCount(
          Array.isArray(wish.data)
            ? wish.data.length
            : 0
        );
      }
    }

    async function initialize() {
      if (getAuth()) {
        try {
          await mergeGuestCart();
        } catch {}
      }

      if (active) {
        await loadCounts();
      }
    }

    void initialize();

    window.addEventListener("cart-updated", loadCounts);
    window.addEventListener("wishlist-updated", loadCounts);

    return () => {
      active = false;

      window.removeEventListener("cart-updated", loadCounts);
      window.removeEventListener("wishlist-updated", loadCounts);
    };
  }, [token]);

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();

    fetch(`${api}/auth/verifyToken`, {
      headers: { token },
      signal: controller.signal,
    })
      .then((res) => {
        if (
          (res.status === 401 || res.status === 403) &&
          getAuth()?.token === token
        ) {
          clearAuth();
        }
      })
      .catch(() => {});

    return () => controller.abort();
  }, [token]);

  useEffect(() => {
    setOpen(false);
    setAccountOpen(false);
    setCategoriesOpen(false);

    const params = new URLSearchParams(window.location.search);

    setSearch(
      path === "/products"
        ? params.get("keyword") || ""
        : ""
    );
  }, [path]);

  useEffect(() => {
    function closeMenus(event: MouseEvent) {
      const target = event.target;

      if (!(target instanceof Element)) return;

      if (!target.closest("#account-menu")) {
        setAccountOpen(false);
      }

      if (!target.closest("#categories-menu")) {
        setCategoriesOpen(false);
      }
    }

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        setAccountOpen(false);
        setCategoriesOpen(false);
      }
    }

    document.addEventListener("click", closeMenus);
    document.addEventListener("keydown", handleKey);

    return () => {
      document.removeEventListener("click", closeMenus);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const previous = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const q = search.trim();

    setOpen(false);
    setAccountOpen(false);
    setCategoriesOpen(false);

    router.push(
      q
        ? `/products?keyword=${encodeURIComponent(q)}`
        : "/products"
    );
  }

  function logout() {
    clearAuth();

    setOpen(false);
    setAccountOpen(false);
    setCategoriesOpen(false);
    setWishCount(0);

    router.replace("/login");
    router.refresh();
  }

  function isActive(href: string) {
    if (href === "/") return path === "/";

    return path === href || path.startsWith(`${href}/`);
  }

  const navClass =
    "inline-flex items-center gap-1 whitespace-nowrap text-[16px] font-medium transition hover:text-green-600";

  const iconClass =
    "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-green-50 hover:text-green-600 sm:h-10 sm:w-10";

  return (
    <header className="relative z-50 bg-white">
      <div className="hidden border-b border-gray-100 bg-[#f9fafb] sm:block">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-2 text-[11px] text-gray-500">
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-2">
              <FiTruck size={14} className="text-green-600" />
              Free Shipping on Orders 500 EGP
            </span>

            <span className="hidden items-center gap-2 md:flex">
              <FiGift size={14} className="text-green-600" />
              New Arrivals Daily
            </span>
          </div>

          <div className="hidden items-center gap-4 lg:flex">
            <span className="flex items-center gap-2">
              <FiPhone size={13} />
              +1 (800) 123-4567
            </span>

            <span className="flex items-center gap-2">
              <FiMail size={13} />
              support@freshcart.com
            </span>

            <span className="h-4 w-px bg-gray-200" />

            {logged ? (
              <>
                <Link
                  href="/profile"
                  className="flex items-center gap-1.5 hover:text-green-600"
                >
                  <FiUser size={13} />
                  {name}
                </Link>

                <button
                  type="button"
                  onClick={logout}
                  className="flex items-center gap-1.5 hover:text-red-600"
                >
                  <FiLogOut size={13} />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="flex items-center gap-1.5 hover:text-green-600"
                >
                  <FiUser size={13} />
                  Sign In
                </Link>

                <Link
                  href="/register"
                  className="flex items-center gap-1.5 hover:text-green-600"
                >
                  <FiUserPlus size={13} />
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-[1400px] items-center gap-3 px-4 py-3 sm:gap-5">
          <Link
            href="/"
            onClick={() => setOpen(false)}
            aria-label="FreshCart Home"
            className="flex shrink-0 items-center"
          >
            <Image
              src="/images/cart.png"
              alt="FreshCart"
              width={180}
              height={40}
              priority
              className="h-auto w-[125px] object-contain sm:w-[170px]"
            />
          </Link>

          <form
            onSubmit={submit}
            role="search"
            className="hidden h-11 min-w-0 max-w-[540px] flex-1 items-center overflow-hidden rounded-full border border-gray-200 bg-[#f9fafb] focus-within:border-green-600 sm:flex"
          >
            <input
              id="header-search"
              name="search"
              type="search"
              aria-label="Search products"
              placeholder="Search for products, brands and more..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-full min-w-0 flex-1 bg-transparent px-5 text-[13px] text-gray-700 outline-none placeholder:text-gray-400"
            />

            <button
              type="submit"
              aria-label="Search"
              className="mr-1.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-600 text-white hover:bg-green-700"
            >
              <FiSearch size={18} />
            </button>
          </form>

          <nav
            aria-label="Main navigation"
            className="ml-auto hidden items-center gap-5 xl:flex"
          >
            <Link
              href="/"
              className={`${navClass} ${
                isActive("/")
                  ? "text-green-600"
                  : "text-[#253244]"
              }`}
            >
              Home
            </Link>

            <Link
              href="/products"
              className={`${navClass} ${
                isActive("/products")
                  ? "text-green-600"
                  : "text-[#253244]"
              }`}
            >
              Shop
            </Link>

            <div
              id="categories-menu"
              className="relative"
              onMouseEnter={() => {
                setCategoriesOpen(true);
                setAccountOpen(false);
              }}
              onMouseLeave={() => setCategoriesOpen(false)}
            >
              <button
                type="button"
                aria-expanded={categoriesOpen}
                aria-controls={
                  categoriesOpen
                    ? "categories-dropdown"
                    : undefined
                }
                onClick={() => {
                  setCategoriesOpen(true);
                  setAccountOpen(false);
                }}
                className={`${navClass} ${
                  categoriesOpen || isActive("/categories")
                    ? "text-green-600"
                    : "text-[#253244]"
                }`}
              >
                Categories

                <FiChevronDown
                  size={13}
                  className={`transition-transform ${
                    categoriesOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {categoriesOpen && (
                <div
                  id="categories-dropdown"
                  className="absolute left-0 top-full z-[70] w-[200px] overflow-hidden rounded-b-xl rounded-t-md border border-gray-100 bg-white py-2 shadow-lg"
                >
                  <Link
                    href="/categories"
                    onClick={() => setCategoriesOpen(false)}
                    className="block px-4 py-3 text-xs text-slate-600 transition hover:bg-green-50 hover:text-green-600"
                  >
                    All Categories
                  </Link>

                  {featuredCategories.map((item) => (
                    <Link
                      key={item._id}
                      href={`/products?category=${item._id}`}
                      onClick={() => setCategoriesOpen(false)}
                      className="block px-4 py-3 text-xs text-slate-600 transition hover:bg-green-50 hover:text-green-600"
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/brands"
              className={`${navClass} ${
                isActive("/brands")
                  ? "text-green-600"
                  : "text-[#253244]"
              }`}
            >
              Brands
            </Link>
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5 xl:ml-0">
            <Link
              href="/contact"
              aria-label="Contact customer support"
              className="group mr-2 hidden cursor-pointer items-center gap-2 border-r border-gray-200 pr-3 lg:flex"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eefaf2] transition-colors group-hover:bg-green-100">
                <FiHeadphones
                  size={18}
                  className="text-green-600"
                />
              </div>

              <div className="leading-tight">
                <span className="block text-[11px] text-gray-400">
                  Support
                </span>

                <span className="block text-[12px] font-semibold text-[#253244]">
                  24/7 Help
                </span>
              </div>
            </Link>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className={iconClass}
            >
              <FiHeart size={21} />

              {logged && wishCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
                  {wishCount > 99 ? "99+" : wishCount}
                </span>
              )}
            </Link>

            <Link
              href="/cart"
              aria-label="Shopping Cart"
              className={iconClass}
            >
              <FiShoppingCart size={21} />

              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-green-600 px-1 text-[9px] font-bold text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            {logged ? (
              <div
                id="account-menu"
                className="relative ml-1 hidden sm:block"
              >
                <button
                  type="button"
                  title={name}
                  aria-label="My Account"
                  aria-expanded={accountOpen}
                  aria-controls={
                    accountOpen
                      ? "account-dropdown"
                      : undefined
                  }
                  onClick={() => {
                    setAccountOpen((prev) => !prev);
                    setCategoriesOpen(false);
                  }}
                  className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
                    accountOpen
                      ? "bg-green-100 text-green-600"
                      : "text-slate-500 hover:bg-green-50 hover:text-green-600"
                  }`}
                >
                  <FiUser size={21} />
                </button>

                {accountOpen && (
                  <div
                    id="account-dropdown"
                    className="absolute right-0 top-full z-[70] mt-3 w-[220px] overflow-hidden rounded-xl border border-gray-100 bg-white shadow-xl"
                  >
                    <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-4">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-600">
                        <FiUser size={18} />
                      </span>

                      <span className="truncate text-sm font-semibold text-slate-800">
                        {name}
                      </span>
                    </div>

                    <div className="space-y-1 p-2">
                      {accountLinks.map((item) => {
                        const Icon = item.icon;

                        return (
                          <Link
                            key={item.label}
                            href={item.href}
                            onClick={() => setAccountOpen(false)}
                            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs text-slate-600 hover:bg-green-50 hover:text-green-600"
                          >
                            <Icon size={15} />
                            {item.label}
                          </Link>
                        );
                      })}
                    </div>

                    <div className="border-t border-gray-100 p-2">
                      <button
                        type="button"
                        onClick={logout}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-xs font-medium text-red-500 hover:bg-red-50"
                      >
                        <FiLogOut size={15} />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="ml-2 hidden h-10 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-green-600 px-5 text-[13px] font-semibold text-white hover:bg-green-700 lg:flex"
              >
                <FiUser size={17} />
                Sign In
              </Link>
            )}

            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={open}
              onClick={() => {
                setOpen(true);
                setAccountOpen(false);
                setCategoriesOpen(false);
              }}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-600 text-white sm:h-10 sm:w-10 xl:hidden"
            >
              <FiMenu size={20} />
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-[100] xl:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/30"
          />

          <nav
            aria-label="Mobile navigation"
            className="absolute inset-y-0 right-0 flex w-[320px] max-w-[85vw] flex-col overflow-y-auto bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-gray-100 p-4">
              <Link
                href="/"
                onClick={() => setOpen(false)}
              >
                <Image
                  src="/images/cart.png"
                  alt="FreshCart"
                  width={150}
                  height={35}
                  className="h-auto w-[140px]"
                />
              </Link>

              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500"
              >
                <FiX size={17} />
              </button>
            </div>

            <div className="space-y-2 p-4">
              <form
                onSubmit={submit}
                className="mb-4 flex items-center rounded-lg border border-gray-200 bg-gray-50 p-1"
              >
                <input
                  id="mobile-search"
                  name="search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products..."
                  aria-label="Search products"
                  className="h-9 min-w-0 flex-1 bg-transparent px-3 text-xs outline-none"
                />

                <button
                  type="submit"
                  aria-label="Search"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-600 text-white"
                >
                  <FiSearch size={17} />
                </button>
              </form>

              {links.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`block rounded-lg px-3 py-3 text-sm ${
                    isActive(item.href)
                      ? "bg-green-50 text-green-600"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {item.label}
                </Link>
              ))}

              <div className="my-3 border-t border-gray-100" />

              <Link
                href="/wishlist"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-700 hover:bg-gray-50"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-red-50 text-red-500">
                  <FiHeart size={16} />
                </span>

                <span className="flex-1">
                  Wishlist
                </span>

                {logged && wishCount > 0 && (
                  <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs text-white">
                    {wishCount}
                  </span>
                )}
              </Link>

              <Link
                href="/cart"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-700 hover:bg-gray-50"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green-50 text-green-600">
                  <FiShoppingCart size={16} />
                </span>

                <span className="flex-1">Cart</span>

                {cartCount > 0 && (
                  <span className="rounded-full bg-green-600 px-2 py-0.5 text-xs text-white">
                    {cartCount}
                  </span>
                )}
              </Link>

              <div className="my-3 border-t border-gray-100" />

              {logged ? (
                <>
                  <Link
                    href="/profile"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-gray-800"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500">
                      <FiUser size={16} />
                    </span>

                    {name}
                  </Link>

                  {accountLinks
                    .filter(
                      (item) =>
                        item.label !== "My Profile" &&
                        item.label !== "My Wishlist"
                    )
                    .map((item) => {
                      const Icon = item.icon;

                      return (
                        <Link
                          key={item.label}
                          href={item.href}
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm text-gray-600 hover:bg-green-50"
                        >
                          <Icon size={16} />
                          {item.label}
                        </Link>
                      );
                    })}

                  <button
                    type="button"
                    onClick={logout}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium text-red-500 hover:bg-red-50"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-red-50">
                      <FiLogOut size={17} />
                    </span>

                    Sign Out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-3 py-3">
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className="rounded-lg bg-green-600 py-3 text-center text-sm font-medium text-white hover:bg-green-700"
                  >
                    Sign In
                  </Link>

                  <Link
                    href="/register"
                    onClick={() => setOpen(false)}
                    className="rounded-lg border border-green-600 py-3 text-center text-sm font-medium text-green-600 hover:bg-green-50"
                  >
                    Sign Up
                  </Link>
                </div>
              )}

              <Link
                href="/contact"
                onClick={() => setOpen(false)}
                className="mt-5 flex cursor-pointer items-center gap-3 rounded-xl bg-gray-50 p-4 transition hover:bg-green-50"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100 text-green-600">
                  <FiHeadphones size={18} />
                </span>

                <div>
                  <p className="text-xs font-medium text-gray-700">
                    Need Help?
                  </p>

                  <span className="mt-1 block text-xs text-green-600">
                    Contact Support
                  </span>
                </div>
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}