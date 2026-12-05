import { createClient, SupabaseClient } from "@supabase/supabase-js";

const DEVICE_ID_STORAGE_KEY = "cpns_device_id_v1";
const ACTIVE_AUTH_UID_KEY = "cpns_active_auth_uid_v1";

let cachedClient: SupabaseClient | null | undefined;
let activeAuthUidMemory: string | null | undefined;
const ownerChangeListeners = new Set<() => void>();

export function onOwnerChange(listener: () => void): () => void {
  ownerChangeListeners.add(listener);
  return () => ownerChangeListeners.delete(listener);
}

export function getSupabaseClient(): SupabaseClient | null {
  if (cachedClient !== undefined) return cachedClient;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    cachedClient = null;
    return null;
  }
  cachedClient = createClient(url, key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
  return cachedClient;
}

export function getActiveAuthUserId(): string | null {
  if (typeof window === "undefined") return null;
  if (activeAuthUidMemory !== undefined) return activeAuthUidMemory;
  activeAuthUidMemory = window.localStorage.getItem(ACTIVE_AUTH_UID_KEY) || null;
  return activeAuthUidMemory;
}

export function setActiveAuthUserId(userId: string | null): void {
  const prev = getActiveAuthUserId();
  activeAuthUidMemory = userId;
  if (typeof window !== "undefined") {
    if (userId) {
      window.localStorage.setItem(ACTIVE_AUTH_UID_KEY, userId);
    } else {
      window.localStorage.removeItem(ACTIVE_AUTH_UID_KEY);
    }
  }
  if (prev !== userId) {
    ownerChangeListeners.forEach((fn) => fn());
  }
}

export function getDeviceId(): string {
  if (typeof window === "undefined") return "server";
  const authUid = getActiveAuthUserId();
  if (authUid) return `user:${authUid}`;
  const existing = window.localStorage.getItem(DEVICE_ID_STORAGE_KEY);
  if (existing) return existing;
  const generated =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  window.localStorage.setItem(DEVICE_ID_STORAGE_KEY, generated);
  return generated;
}

export function getScopedStorageKey(baseKey: string): string {
  return `${baseKey}:${getDeviceId()}`;
}

export async function runSupabaseWrite(
  label: string,
  query: PromiseLike<{ error: { message: string } | null }>
): Promise<boolean> {
  try {
    const { error } = await query;
    if (error) {
      console.error(`[Supabase:${label}]`, error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error(`[Supabase:${label}]`, err);
    return false;
  }
}
