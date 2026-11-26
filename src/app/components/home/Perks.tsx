
"use client";

import {
  FiTruck,
  FiShield,
  FiRotateCcw,
  FiHeadphones,
} from "react-icons/fi";

const perks = [
  {
    title: "Free Shipping",
    desc: "On orders over 500 EGP",
    icon: FiTruck,
    color: "bg-blue-50 text-blue-500",
  },
  {
    title: "Secure Payment",
    desc: "100% secure transactions",
    icon: FiShield,
    color: "bg-green-50 text-green-500",
  },
  {
    title: "Easy Returns",
    desc: "14-day return policy",
    icon: FiRotateCcw,
    color: "bg-orange-50 text-orange-500",
  },
  {
    title: "24/7 Support",
    desc: "Dedicated support team",
    icon: FiHeadphones,
    color: "bg-purple-50 text-purple-500",
  },
];

export default function Perks() {
  return (
    <section className="bg-[#f8f9fb] py-5">
      <div className="mx-auto grid max-w-[1120px] grid-cols-1 gap-3 px-4 sm:grid-cols-2 sm:px-6 md:grid-cols-4 lg:px-4">
        {perks.map((item, i) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              style={{
                animationDelay: `${i * 150}ms`,
              }}
              className="perk-card flex min-h-[70px] items-center gap-3 rounded-lg border border-gray-100 bg-white p-3 shadow-sm transition-shadow duration-300 hover:shadow-lg sm:p-4"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${item.color}`}
              >
                <Icon size={19} />
              </div>

              <div className="min-w-0">
                <h3 className="text-[12px] font-bold text-gray-800">
                  {item.title}
                </h3>

                <p className="mt-1 text-[10px] leading-4 text-gray-400">
                  {item.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(25px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .perk-card {
          animation-name: fadeInUp;
          animation-duration: 0.8s;
          animation-timing-function: ease-out;
          animation-fill-mode: both;
        }

        @media (prefers-reduced-motion: reduce) {
          .perk-card {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}
