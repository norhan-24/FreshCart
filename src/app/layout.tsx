import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Exo } from "next/font/google";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Notifications from "@/components/layout/Notifications";

import "./globals.css";

const exo = Exo({
  subsets: ["latin"],
  variable: "--font-exo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FreshCart",
  description:
    "Shop fresh products, fashion, electronics and more at FreshCart.",
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en" className={exo.variable} data-scroll-behavior="smooth">
      <body className={exo.className}>
        <Notifications />
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}