"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "~/hooks/api/auth";

/** Sends signed-in visitors straight to their dashboard. */
export function RedirectIfSignedIn() {
  const { user } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (user?.id) router.replace("/dashboard");
  }, [user, router]);

  return null;
}
