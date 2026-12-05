"use client";

import { useEffect } from "react";
import { hydrateAllFromSupabase } from "@/lib/supabase-sync";

export function SupabaseSyncBootstrap() {
  useEffect(() => {
    void hydrateAllFromSupabase();
  }, []);

  return null;
}
