
"use client";

import Link from "next/link";
import { FiArrowRight, FiStar, FiZap } from "react-icons/fi";

export default function Offers() {
  return (
    <section className="overflow-hidden bg-white pb-12 pt-2 sm:pb-16">
      <div className="mx-auto grid max-w-[1120px] grid-cols-1 gap-5 px-4 sm:px-6 md:grid-cols-2 lg:px-4">
        <div className="offer-left relative min-h-[215px] overflow-hidden rounded-2xl bg-gradient-to-br from-[#04ba83] to-[#008c66] p-6 text-white sm:p-7">
          <div className="absolute -right-12 -top-20 h-40 w-40 rounded-full bg-white/10" />
          <div className="absolute -bottom-20 -left-16 h-36 w-36 rounded-full bg-white/10" />

          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-[11px] font-semibold text-white">
              <FiZap size={12} />
              Deal of the Day
            </span>

            <h2 className="mt-4 text-[23px] font-bold leading-tight sm:text-[26px]">
              Fresh Organic Fruits
            </h2>

            <p className="mt-2 text-[12px] leading-5 text-white/85 sm:text-[13px]">
              Get up to 40% off on selected organic fruits
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
              <strong className="text-[27px] font-bold">
                40% OFF
              </strong>

              <span className="text-[11px] text-white/80">
                Use code: <b className="text-white">ORGANIC40</b>
              </span>
            </div>

            <Link
              href="/products"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[12px] font-semibold text-[#008e64] transition hover:bg-green-50"
            >
              Shop Now
              <FiArrowRight size={15} />
            </Link>
          </div>
        </div>

        <div className="offer-right relative min-h-[215px] overflow-hidden rounded-2xl bg-gradient-to-br from-[#ff8b00] via-[#ff6030] to-[#ff2764] p-6 text-white sm:p-7">
          <div className="absolute -right-12 -top-20 h-40 w-40 rounded-full bg-white/10" />
          <div className="absolute -bottom-20 -left-16 h-36 w-36 rounded-full bg-white/10" />

          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-[11px] font-semibold text-white">
              <FiStar size={12} />
              New Arrivals
            </span>

            <h2 className="mt-4 text-[23px] font-bold leading-tight sm:text-[26px]">
              Exotic Vegetables
            </h2>

            <p className="mt-2 text-[12px] leading-5 text-white/85 sm:text-[13px]">
              Discover our latest collection of premium vegetables
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
              <strong className="text-[27px] font-bold">
                25% OFF
              </strong>

              <span className="text-[11px] text-white/80">
                Use code: <b className="text-white">FRESH25</b>
              </span>
            </div>

            <Link
              href="/products"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[12px] font-semibold text-[#f36a16] transition hover:bg-orange-50"
            >
              Explore Now
              <FiArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeInLeft {
          from {
            opacity: 0;
            transform: translateX(-40px);
          }

          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes fadeInRight {
          from {
            opacity: 0;
            transform: translateX(40px);
          }

          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .offer-left {
          animation: fadeInLeft 0.8s ease-out both;
        }

        .offer-right {
          animation: fadeInRight 0.8s ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .offer-left,
          .offer-right {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}
