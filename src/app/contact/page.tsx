
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { toast } from "react-toastify";
import {
  FaHeadset,
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaClock,
  FaFacebookF,
  FaTwitter,
  FaInstagram,
  FaLinkedinIn,
  FaPaperPlane,
  FaQuestionCircle,
} from "react-icons/fa";

const initial = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const subjects = [
  "General Inquiry",
  "Order Status",
  "Shipping & Delivery",
  "Returns & Refunds",
  "Payment Issues",
  "Product Inquiry",
  "Technical Support",
  "Other",
];

const contacts = [
  {
    title: "Phone",
    description: ["Mon-Fri from 8am to 6pm"],
    value: "+1 (800) 123-4567",
    href: "tel:+18001234567",
    icon: FaPhoneAlt,
  },
  {
    title: "Email",
    description: ["We'll respond within 24 hours"],
    value: "support@freshcart.com",
    href: "mailto:support@freshcart.com",
    icon: FaEnvelope,
  },
  {
    title: "Office",
    description: [
      "123 Commerce Street",
      "New York, NY 10001",
      "United States",
    ],
    icon: FaMapMarkerAlt,
  },
  {
    title: "Business Hours",
    description: [
      "Monday - Friday: 8am - 6pm",
      "Saturday: 9am - 4pm",
      "Sunday: Closed",
    ],
    icon: FaClock,
  },
];

const socials = [
  { name: "Facebook", icon: FaFacebookF },
  { name: "Twitter", icon: FaTwitter },
  { name: "Instagram", icon: FaInstagram },
  { name: "LinkedIn", icon: FaLinkedinIn },
];

const cardClass =
  "rounded-xl border border-[#e5e7eb] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.08)]";

const inputClass =
  "w-full rounded-lg border border-[#dfe3e8] bg-white px-4 text-sm text-[#334155] outline-none transition placeholder:text-[#9ca3af] focus:border-[#16a34a] focus:ring-2 focus:ring-green-100";

const labelClass =
  "mb-2 block text-xs font-medium text-[#334155]";

export default function ContactPage() {
  const [form, setForm] = useState(initial);

  function change(
    field: keyof typeof initial,
    value: string
  ) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const name = form.name.trim();
    const email = form.email.trim();
    const message = form.message.trim();

    if (name.length < 3) {
      toast.error("Please enter your full name.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (!subjects.includes(form.subject)) {
      toast.error("Please select a subject.");
      return;
    }

    if (message.length < 10) {
      toast.error(
        "Your message must contain at least 10 characters."
      );
      return;
    }

    toast.info(
      "The contact form is not connected to a messaging service."
    );
  }

  return (
    <main className="min-h-[80vh] bg-[#f8fafb]">
      <section className="bg-gradient-to-br from-[#16a34a] via-[#22c55e] to-[#4ade80] text-white">
        <div className="mx-auto max-w-[1280px] px-4 py-9 sm:px-6 sm:py-12">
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
              Contact Us
            </span>
          </nav>

          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white/20 shadow-lg shadow-green-700/10">
              <FaHeadset size={25} />
            </span>

            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Contact Us
              </h1>

              <p className="mt-1 text-xs leading-5 text-white/90 sm:text-sm">
                We&apos;d love to hear from you.
                Get in touch with our team.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1280px] grid-cols-1 items-start gap-6 px-4 py-8 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2.07fr)] md:py-10">
        <aside className="space-y-5">
          {contacts.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className={`${cardClass} flex items-start gap-3 p-5`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ecfdf3] text-[#16a34a]">
                  <Icon size={15} />
                </span>

                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-[#111827]">
                    {item.title}
                  </h2>

                  <div className="mt-1 text-xs leading-[1.5] text-slate-500">
                    {item.description.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>

                  {item.href && (
                    <a
                      href={item.href}
                      className="mt-2 block break-words text-sm text-[#16a34a] transition hover:underline"
                    >
                      {item.value}
                    </a>
                  )}
                </div>
              </div>
            );
          })}

          <div className={`${cardClass} p-5`}>
            <h2 className="text-sm font-semibold text-[#111827]">
              Follow Us
            </h2>

            <div className="mt-4 flex flex-wrap gap-2.5">
              {socials.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.name}
                    type="button"
                    aria-label={item.name}
                    title={`${item.name} link not configured`}
                    onClick={() =>
                      toast.info(
                        `${item.name} link is not available yet.`
                      )
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f1f2f4] text-gray-500 transition hover:bg-green-100 hover:text-[#16a34a]"
                  >
                    <Icon size={14} />
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        <div className="min-w-0 space-y-5">
          <div className={`${cardClass} p-5 sm:p-7`}>
            <div className="mb-6 flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ecfdf3] text-[#16a34a]">
                <FaHeadset size={17} />
              </span>

              <div>
                <h2 className="text-base font-bold text-[#111827]">
                  Send us a Message
                </h2>

                <p className="mt-0.5 text-xs text-slate-500">
                  Fill out the form and we&apos;ll get back
                  to you
                </p>
              </div>
            </div>

            <form
              onSubmit={submit}
              noValidate
              className="space-y-5"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className={labelClass}
                  >
                    Full Name
                  </label>

                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="John Doe"
                    value={form.name}
                    onChange={(e) =>
                      change("name", e.target.value)
                    }
                    required
                    className={`${inputClass} h-11`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className={labelClass}
                  >
                    Email Address
                  </label>

                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="john@example.com"
                    value={form.email}
                    onChange={(e) =>
                      change("email", e.target.value)
                    }
                    required
                    className={`${inputClass} h-11`}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className={labelClass}
                >
                  Subject
                </label>

                <select
                  id="contact-subject"
                  name="subject"
                  value={form.subject}
                  onChange={(e) =>
                    change("subject", e.target.value)
                  }
                  required
                  className={`${inputClass} h-11 cursor-pointer`}
                >
                  <option value="">
                    Select a subject
                  </option>

                  {subjects.map((subject) => (
                    <option
                      key={subject}
                      value={subject}
                    >
                      {subject}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className={labelClass}
                >
                  Message
                </label>

                <textarea
                  id="contact-message"
                  name="message"
                  placeholder="How can we help you?"
                  value={form.message}
                  onChange={(e) =>
                    change("message", e.target.value)
                  }
                  required
                  className={`${inputClass} min-h-[125px] resize-y py-3`}
                />
              </div>

              <button
                type="submit"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#16a34a] px-7 text-sm font-semibold text-white transition hover:bg-[#15803d] sm:w-auto"
              >
                <FaPaperPlane size={14} />

                Send Message
              </button>
            </form>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-green-100 bg-[#ecfdf3] p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#16a34a] shadow-sm">
              <FaQuestionCircle size={17} />
            </span>

            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-[#111827]">
                Looking for quick answers?
              </h2>

              <p className="mt-1 text-xs leading-5 text-slate-600">
                Check out our Help Center for frequently
                asked questions about orders, shipping,
                returns, and more.
              </p>

              <Link
                href="/help"
                className="mt-3 inline-block text-xs font-medium text-[#16a34a] transition hover:underline"
              >
                Visit Help Center →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
