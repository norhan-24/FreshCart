
"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { getAuth } from "@/lib/auth";
import NotFound from "@/app/not-found";

type Props = {
  children: ReactNode;
  mode: "login" | "register";
};

export default function GuestGuard({
  children,
  mode,
}: Props) {
  const router = useRouter();

  const [status, setStatus] = useState<
    "loading" | "guest" | "authenticated"
  >("loading");

  useEffect(() => {
    function checkAuth() {
      const auth = getAuth();

      if (auth?.token) {
        setStatus("authenticated");

        if (mode === "login") {
          router.replace("/");
        }
      } else {
        setStatus("guest");
      }
    }

    checkAuth();

    window.addEventListener("auth-updated", checkAuth);
    window.addEventListener("storage", checkAuth);

    return () => {
      window.removeEventListener("auth-updated", checkAuth);
      window.removeEventListener("storage", checkAuth);
    };
  }, [mode, router]);

  if (status === "loading") {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />
      </div>
    );
  }

  if (status === "authenticated") {
    if (mode === "register") {
      return <NotFound />;
    }

    return null;
  }

  return <>{children}</>;
}
