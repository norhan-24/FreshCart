
import Link from "next/link";
import type { Metadata } from "next";
import {
  FaShieldAlt,
  FaDatabase,
  FaUserCog,
  FaLock,
  FaShareAlt,
  FaUserCheck,
  FaCookieBite,
  FaClock,
  FaEnvelope,
} from "react-icons/fa";
import {
  FiArrowLeft,
  FiArrowRight,
} from "react-icons/fi";

export const metadata: Metadata = {
  title: "Privacy Policy | FreshCart",
  description:
    "Learn how FreshCart collects, uses and protects your personal information.",
};

const articles = [
  {
    number: 1,
    title: "Information We Collect",
    icon: FaDatabase,
    items: [
      {
        label: "Personal Data:",
        text: "Name, email address, phone number, and shipping address.",
      },
      {
        label: "Payment Data:",
        text: "Credit card information processed securely through our payment providers.",
      },
      {
        label: "Technical Data:",
        text: "IP address, browser type, device information, and access times.",
      },
      {
        label: "Usage Data:",
        text: "Pages viewed, products browsed, and actions taken within our platform.",
      },
    ],
  },
  {
    number: 2,
    title: "How We Use Your Information",
    icon: FaUserCog,
    items: [
      {
        text: "To process and fulfill your orders.",
      },
      {
        text: "To send order confirmations and shipping updates.",
      },
      {
        text: "To provide customer support and respond to inquiries.",
      },
      {
        text: "To improve our products, services, and user experience.",
      },
      {
        text: "To send promotional communications (with your consent).",
      },
    ],
  },
  {
    number: 3,
    title: "Data Protection",
    icon: FaLock,
    items: [
      {
        text: "We implement industry-standard encryption (SSL/TLS) for all data transfers.",
      },
      {
        text: "Payment information is processed by PCI-compliant payment providers.",
      },
      {
        text: "We conduct regular security audits and vulnerability assessments.",
      },
      {
        text: "Access to personal data is restricted to authorized personnel only.",
      },
    ],
  },
  {
    number: 4,
    title: "Information Sharing",
    icon: FaShareAlt,
    items: [
      {
        text: "We do not sell, trade, or rent your personal information to third parties.",
      },
      {
        text: "We may share data with trusted service providers who assist in our operations.",
      },
      {
        text: "We may disclose information when required by law or to protect our rights.",
      },
    ],
  },
  {
    number: 5,
    title: "Your Rights",
    icon: FaUserCheck,
    items: [
      {
        label: "Access:",
        text: "Request a copy of your personal data.",
      },
      {
        label: "Rectification:",
        text: "Request correction of inaccurate data.",
      },
      {
        label: "Erasure:",
        text: "Request deletion of your personal data.",
      },
      {
        label: "Portability:",
        text: "Request your data in a portable format.",
      },
      {
        label: "Opt-out:",
        text: "Unsubscribe from marketing communications at any time.",
      },
    ],
  },
  {
    number: 6,
    title: "Cookies",
    icon: FaCookieBite,
    items: [
      {
        text: "We use cookies to enhance your browsing experience and remember preferences.",
      },
      {
        text: "You can control cookie settings through your browser preferences.",
      },
      {
        text: "Disabling cookies may affect the functionality of certain features.",
      },
    ],
  },
  {
    number: 7,
    title: "Data Retention",
    icon: FaClock,
    description:
      "We retain your personal information only for as long as necessary to fulfill the purposes outlined in this policy or as required by law. Account data is deleted within 30 days of account closure upon request.",
  },
  {
    number: 8,
    title: "Contact Us",
    icon: FaEnvelope,
    description:
      "For questions about this Privacy Policy or to exercise your rights, contact our Data Protection Officer at",
    email: "privacy@freshcart.com",
  },
];

export default function PrivacyPage() {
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
              Privacy Policy
            </span>
          </nav>

          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white/20 shadow-lg">
              <FaShieldAlt size={27} />
            </span>

            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Privacy Policy
              </h1>

              <p className="mt-1 text-xs text-white/90 sm:text-sm">
                Last updated: February 2026
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-4 pb-16 pt-8 sm:px-6 sm:pt-9">
        <div className="mb-8 flex items-start gap-3 rounded-xl border border-green-300 bg-gradient-to-r from-[#ecfdf3] to-[#e9f9f0] p-5 sm:p-6">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#22c55e] text-white">
            <FaShieldAlt size={17} />
          </span>

          <div>
            <h2 className="text-sm font-bold text-[#14532d]">
              Your Privacy Matters
            </h2>

            <p className="mt-1 text-xs leading-6 text-[#166534]">
              This Privacy Policy describes how FreshCart
              collects, uses, and protects your personal
              information when you use our services. We are
              committed to ensuring that your privacy is
              protected.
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

                        <p>
                          {"label" in item && (
                            <strong className="font-semibold text-[#334155]">
                              {item.label}{" "}
                            </strong>
                          )}

                          {item.text}
                        </p>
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
            href="/terms"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#22c55e] px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-green-200 transition hover:bg-[#16a34a]"
          >
            View Terms of Service
            <FiArrowRight size={14} />
          </Link>
        </div>
      </section>
    </main>
  );
}
