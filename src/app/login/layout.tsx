
import type { ReactNode } from "react";
import GuestGuard from "@/components/layout/GuestGuard";

export default function LoginLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <GuestGuard mode="login">
      {children}
    </GuestGuard>
  );
}
