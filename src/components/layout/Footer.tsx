"use client";
import Link from "next/link";
import {
  FiShoppingCart,
  FiTruck,
  FiRotateCcw,
  FiShield,
  FiHeadphones,
  FiFacebook,
  FiInstagram,
  FiTwitter,
  FiYoutube,
  FiMapPin,
  FiPhone,
  FiMail,
} from "react-icons/fi";

const perks = [
  {
    title: "Free Shipping",
    desc: "On orders over 500 EGP",
    icon: FiTruck,
  },
  {
    title: "Easy Returns",
    desc: "14-day return policy",
    icon: FiRotateCcw,
  },
  {
    title: "Secure Payment",
    desc: "100% secure checkout",
    icon: FiShield,
  },
  {
    title: "24/7 Support",
    desc: "Contact us anytime",
    icon: FiHeadphones,
  },
];

const links = [
  
{
  title: "Shop",
  items: [
    { label: "All Products", href: "/products" },
    { label: "Categories", href: "/categories" },
    { label: "Brands", href: "/brands" },
    {
      label: "Electronics",
      href: "/products?category=6439d58a0049ad0b52b9003f",
    },
    {
      label: "Men's Fashion",
      href: "/products?category=6439d2d167d9aa4ca970649f",
    },
    {
      label: "Women's Fashion",
      href: "/products?category=6439d5b90049ad0b52b90048",
    },
  ],
},

  {
  title: "Account",
  items: [
    { label: "My Account", href: "/profile/addresses" },
    { label: "Order History", href: "/allorders" },
    { label: "Wishlist", href: "/wishlist" },
    { label: "Shopping Cart", href: "/cart" },
    { label: "Sign In", href: "/login" },
    { label: "Create Account", href: "/register" },
  ],
},
  {
    title: "Support",
    items: [
      { label: "Contact Us", href: "/contact" },
      { label: "Help Center", href: "/help" },
      { label: "Shipping Info", href: "/shipping" },
      { label: "Returns & Refunds", href: "/returns" },
      { label: "Track Order", href: "/allorders" },
    ],
  },
  {
    title: "Legal",
    items: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Cookie Policy", href: "/cookies" },
    ],
  },
];

export default function Footer() {
  return (
    <footer>
      <div className="border-t border-green-100 bg-[#eefbf3]">
        <div className="mx-auto grid max-w-[1120px] grid-cols-2 gap-5 px-4 py-5 sm:px-6 lg:grid-cols-4 lg:px-4">
          {perks.map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.title} className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#d9f8e5] text-[#00a95c]">
                  <Icon size={19} />
                </div>

                <div>
                  <h3 className="text-[12px] font-bold text-[#17212d]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-[10px] text-gray-500">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-[#121b2b] text-white">
        <div className="mx-auto max-w-[1120px] px-4 pb-6 pt-12 sm:px-6 lg:px-4">
          <div className="grid grid-cols-2 gap-x-7 gap-y-10 lg:grid-cols-[2fr_repeat(4,1fr)]">
            <div className="col-span-2 lg:col-span-1">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-md bg-white px-3 py-2 text-[#17212d]"
              >
                <FiShoppingCart
                  className="text-[#00a95c]"
                  size={23}
                />
                <span className="text-[18px] font-extrabold tracking-tight">
                  FreshCart
                </span>
              </Link>

              <p className="mt-4 max-w-[280px] text-[11px] leading-6 text-gray-400">
                FreshCart is your one-stop destination for quality
                products. From fashion to electronics, we bring you
                the best brands at competitive prices with a
                seamless shopping experience.
              </p>

              <div className="mt-4 space-y-2.5">
                <div className="flex items-center gap-2 text-[11px] text-gray-400">
                  <FiPhone size={14} className="text-[#00bd70]" />
                  <span>+1 (800) 123-4567</span>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-gray-400">
                  <FiMail size={14} className="text-[#00bd70]" />
                  <span>support@freshcart.com</span>
                </div>

                <div className="flex items-start gap-2 text-[11px] text-gray-400">
                  <FiMapPin
                    size={14}
                    className="mt-0.5 shrink-0 text-[#00bd70]"
                  />
                  <span>123 Commerce Street, New York, NY 10001</span>
                </div>
              </div>

              <div className="mt-5 flex gap-2">
                {[
    { icon: FiFacebook, name: "Facebook" },
    { icon: FiTwitter, name: "Twitter" },
    { icon: FiInstagram, name: "Instagram" },
    { icon: FiYoutube, name: "YouTube" },
  ].map((item) => {
    const Icon = item.icon;

    return (
      <button
        key={item.name}
        type="button"
        title={item.name}
        aria-label={`${item.name} - Back to top`}
        onClick={() =>
          window.scrollTo({
            top: 0,
            behavior: "smooth",
          })
        }
        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#263247] text-gray-400 transition-all duration-300 hover:bg-[#16a34a] hover:text-white"
      >
        <Icon size={15} />
      </button>
    );
  })}
              </div>
            </div>

            {links.map((group) => (
              <div key={group.title}>
                <h3 className="mb-5 text-[12px] font-bold text-white">
                  {group.title}
                </h3>

                <ul className="space-y-3">
                  {group.items.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className="text-[11px] leading-5 text-gray-400 transition hover:text-[#39d58c]"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-11 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-center sm:flex-row sm:text-left">
            <p className="text-[10px] text-gray-500">
              © 2026 FreshCart. All rights reserved.
            </p>

            <div className="flex items-center gap-5 text-[10px] text-gray-500">
              <span>Visa</span>
              <span>Mastercard</span>
              <span>PayPal</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
