"use client";

import { useEffect } from "react";
import { initAuthListener } from "@/lib/auth-store";

export function SupabaseSyncBootstrap() {
  useEffect(() => {
    initAuthListener();
  }, []);

  return null;
}
