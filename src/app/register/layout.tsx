
import type { ReactNode } from "react";
import GuestGuard from "@/components/layout/GuestGuard";

export default function RegisterLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <GuestGuard mode="register">
      {children}
    </GuestGuard>
  );
}
