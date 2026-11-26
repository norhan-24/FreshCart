"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

const bg = "/images/hero-1.png";

const slides = [
  {
    title: "Fresh Products Delivered\nto your Door",
    desc: "Get 20% off your first order",
    btn: "Shop Now",
    href: "/products",
    second: "View Deals",
    secondHref: "/products",
  },
  {
    title: "Premium Quality\nGuaranteed",
    desc: "Fresh from farm to your table",
    btn: "Shop Now",
    href: "/products",
    second: "Learn More",
    secondHref: "/categories",
  },
  {
    title: "Fast & Free Delivery",
    desc: "Same day delivery available",
    btn: "Order Now",
    href: "/products",
    second: "Delivery Info",
    secondHref: "/shipping",
  },
];

export default function Hero() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setActive((i) => (i + 1) % slides.length);
    }, 5000);

    return () => clearTimeout(timer);
  }, [active]);

  function next() {
    setActive((i) => (i + 1) % slides.length);
  }

  function prev() {
    setActive((i) =>
      i === 0 ? slides.length - 1 : i - 1
    );
  }

  return (
    <section
      aria-label="Featured offers"
      aria-roledescription="carousel"
      className="relative h-[390px] overflow-hidden bg-[#00c950] sm:h-[400px]"
    >
      <div
        className="flex h-full transition-transform duration-[650ms] ease-in-out"
        style={{
          transform: `translateX(-${active * 100}%)`,
        }}
      >
        {slides.map((slide, i) => (
          <div
            key={i}
            aria-hidden={active !== i}
            className="relative h-full w-full shrink-0 overflow-hidden"
          >
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: `url("${bg}")`,
              }}
            />

            <div className="absolute inset-0 bg-gradient-to-r from-[#00c950]/90 to-[#05df72]/50" />

            <div className="relative z-10 mx-auto flex h-full max-w-[1360px] items-center px-6 sm:px-8 lg:px-0">
              <div className="w-full max-w-[353px] text-white">
                <div
                  className={
                    i === 0 && active === 0
                      ? "hero-text"
                      : ""
                  }
                >
                  <h1 className="whitespace-pre-line text-[28px] font-bold leading-[1.2] sm:text-[30px] sm:leading-[36px]">
                    {slide.title}
                  </h1>

                  <p className="mt-4 text-[13px] font-medium text-white">
                    {slide.desc}
                  </p>
                </div>

                <div
                  className={`mt-5 flex flex-wrap items-center gap-2 ${
                    i === 0 && active === 0
                      ? "hero-buttons"
                      : ""
                  }`}
                >
                  <Link
                    href={slide.href}
                    tabIndex={active === i ? 0 : -1}
                    className={`inline-flex h-10 items-center justify-center rounded-lg bg-white px-6 text-[13px] font-semibold transition hover:bg-gray-100 ${
                      i === 1
                        ? "text-[#2563eb]"
                        : i === 2
                          ? "text-[#a855f7]"
                          : "text-[#00a95c]"
                    }`}
                  >
                    {slide.btn}
                  </Link>

                  <Link
                    href={slide.secondHref}
                    tabIndex={active === i ? 0 : -1}
                    className="inline-flex h-10 items-center justify-center rounded-lg border border-white bg-white/10 px-5 text-[13px] font-semibold text-white transition hover:bg-white/20"
                  >
                    {slide.second}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={prev}
        aria-label="Previous slide"
        className="absolute left-1 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white text-[#00a95c] shadow sm:flex"
      >
        <FiChevronLeft size={23} />
      </button>

      <button
        type="button"
        onClick={next}
        aria-label="Next slide"
        className="absolute right-1 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white text-[#00a95c] shadow sm:flex"
      >
        <FiChevronRight size={23} />
      </button>

      <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
        {slides.map((item, i) => (
          <button
            key={item.title}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={active === i ? "true" : undefined}
            className={`h-2.5 cursor-pointer rounded-full transition-all ${
              active === i
                ? "w-8 bg-white"
                : "w-2.5 bg-white/60 hover:bg-white"
            }`}
          />
        ))}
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

  .hero-text {
    animation: fadeInUp 1.2s ease-out both;
  }

  .hero-buttons {
    animation: fadeInUp 0.7s ease-out 0.8s both;
  }
`}</style>

    </section>
  );
}
