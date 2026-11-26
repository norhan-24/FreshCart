
import Link from "next/link";
import type { Metadata } from "next";
import {
  FaFileContract,
  FaHandshake,
  FaUserCheck,
  FaIdCard,
  FaCreditCard,
  FaTruck,
  FaUndoAlt,
  FaBalanceScale,
  FaEnvelope,
} from "react-icons/fa";
import {
  FiArrowLeft,
  FiArrowRight,
} from "react-icons/fi";

export const metadata: Metadata = {
  title: "Terms of Service | FreshCart",
  description:
    "Read the terms and conditions for using FreshCart and its services.",
};

const articles = [
  {
    number: 1,
    title: "Acceptance of Terms",
    icon: FaHandshake,
    items: [
      "By accessing or using the Service, you acknowledge that you have read, understood, and agree to be bound by these Terms.",
      "If you do not agree to these Terms, you must not access or use the Service.",
      "We reserve the right to modify these Terms at any time, and such modifications shall be effective immediately upon posting.",
    ],
  },
  {
    number: 2,
    title: "User Eligibility",
    icon: FaUserCheck,
    items: [
      "The Service is intended for users who are at least eighteen (18) years of age.",
      "By using the Service, you represent and warrant that you are of legal age to form a binding contract.",
      "If you are accessing the Service on behalf of a legal entity, you represent that you have the authority to bind such entity.",
    ],
  },
  {
    number: 3,
    title: "Account Registration",
    icon: FaIdCard,
    items: [
      "You may be required to create an account to access certain features of the Service.",
      "You agree to provide accurate, current, and complete information during registration.",
      "You are solely responsible for maintaining the confidentiality of your account credentials.",
      "You agree to notify us immediately of any unauthorized use of your account.",
    ],
  },
  {
    number: 4,
    title: "Orders and Payments",
    icon: FaCreditCard,
    items: [
      "All orders placed through the Service are subject to acceptance and availability.",
      "Prices are subject to change without notice prior to order confirmation.",
      "Payment must be made in full at the time of purchase through approved payment methods.",
      "We reserve the right to refuse or cancel any order at our sole discretion.",
    ],
  },
  {
    number: 5,
    title: "Shipping and Delivery",
    icon: FaTruck,
    items: [
      "Shipping times are estimates only and are not guaranteed.",
      "Risk of loss and title for items purchased pass to you upon delivery to the carrier.",
      "We are not responsible for delays caused by carriers, customs, or other factors beyond our control.",
    ],
  },
  {
    number: 6,
    title: "Returns and Refunds",
    icon: FaUndoAlt,
    items: [
      "Our return policy allows returns within 14 days of delivery for most items.",
      "Products must be unused and in original packaging.",
      "Refunds will be processed within 5-7 business days after receiving the returned item.",
    ],
  },
  {
    number: 7,
    title: "Limitation of Liability",
    icon: FaBalanceScale,
    description:
      "To the maximum extent permitted by applicable law, FreshCart shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits or revenues, whether incurred directly or indirectly.",
  },
  {
    number: 8,
    title: "Contact Us",
    icon: FaEnvelope,
    description:
      "If you have any questions about these Terms, please contact us at",
    email: "support@freshcart.com",
  },
];

export default function TermsPage() {
  return (
    <main className="min-h-[80vh] bg-[#f8fafb]">
      <section className="bg-gradient-to-br from-[#16a34a] via-[#22c55e] to-[#4ade80] text-white">
        <div className="mx-auto max-w-[1120px] px-4 py-9 sm:px-6 sm:py-12">
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex items-center gap-2 text-xs"
          >
            <Link
              href="/"
              className="text-white/75 transition hover:text-white"
            >
              Home
            </Link>

            <span className="text-white/60">/</span>

            <span className="font-medium">
              Terms of Service
            </span>
          </nav>

          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white/20 shadow-lg">
              <FaFileContract size={25} />
            </span>

            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Terms of Service
              </h1>

              <p className="mt-1 text-xs text-white/90 sm:text-sm">
                Last updated: February 2026
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-4 pb-16 pt-8 sm:px-6 sm:pt-9">
        <div className="mb-8 flex items-start gap-3 rounded-xl border border-amber-300 bg-gradient-to-r from-[#fffbeb] to-[#faf5df] p-5 sm:p-6">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#ff9800] text-white">
            <FaFileContract size={17} />
          </span>

          <div>
            <h2 className="text-sm font-bold text-[#78350f]">
              Important Notice
            </h2>

            <p className="mt-1 text-xs leading-6 text-[#92400e]">
              By accessing and using FreshCart, you accept
              and agree to be bound by the terms and
              provisions of this agreement. Please read
              these terms carefully before using our services.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {articles.map((article) => {
            const Icon = article.icon;

            return (
              <article
                key={article.number}
                className="rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.06)] sm:p-6"
              >
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#dcfce7] text-[#16a34a]">
                    <Icon size={16} />
                  </span>

                  <div>
                    <p className="text-[9px] font-bold tracking-widest text-[#16a34a]">
                      ARTICLE {article.number}
                    </p>

                    <h2 className="mt-0.5 text-sm font-bold text-[#111827]">
                      {article.title}
                    </h2>
                  </div>
                </div>

                {article.items && (
                  <ol className="space-y-2.5">
                    {article.items.map((item, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-2.5 text-[11px] leading-5 text-slate-600 sm:text-xs"
                      >
                        <span className="mt-0.5 flex h-[18px] min-w-[23px] shrink-0 items-center justify-center rounded bg-[#ecfdf3] px-1 text-[9px] font-semibold text-[#16a34a]">
                          {article.number}.{index + 1}
                        </span>

                        <p>{item}</p>
                      </li>
                    ))}
                  </ol>
                )}

                {article.description && (
                  <p className="text-[11px] leading-5 text-slate-600 sm:text-xs">
                    {article.description}

                    {article.email && (
                      <>
                        {" "}

                        <a
                          href={`mailto:${article.email}`}
                          className="break-words font-medium text-[#16a34a] hover:underline"
                        >
                          {article.email}
                        </a>
                      </>
                    )}
                  </p>
                )}
              </article>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 pt-6">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#f1f2f4] px-4 py-2.5 text-xs font-medium text-slate-600 transition hover:bg-gray-200"
          >
            <FiArrowLeft size={14} />
            Back to Home
          </Link>

          <Link
            href="/privacy"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#22c55e] px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-green-200 transition hover:bg-[#16a34a]"
          >
            View Privacy Policy
            <FiArrowRight size={14} />
          </Link>
        </div>
      </section>
    </main>
  );
}
