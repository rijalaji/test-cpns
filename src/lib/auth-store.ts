"use client";

import { useSyncExternalStore } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabaseClient, setActiveAuthUserId } from "@/lib/supabase";

export type UserRole = "admin" | "user";

export interface AuthState {
  loading: boolean;
  userId: string | null;
  email: string | null;
  fullName: string | null;
  role: UserRole;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

const DEFAULT_AUTH_STATE: AuthState = {
  loading: true,
  userId: null,
  email: null,
  fullName: null,
  role: "user",
  isAuthenticated: false,
  isAdmin: false,
};

let currentState: AuthState = DEFAULT_AUTH_STATE;
let initialized = false;
let initialHydrationDone = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function mapUserToState(user: User | null): AuthState {
  if (!user) {
    return {
      loading: false,
      userId: null,
      email: null,
      fullName: null,
      role: "user",
      isAuthenticated: false,
      isAdmin: false,
    };
  }
  const rawRole = user.app_metadata?.role;
  const role: UserRole = rawRole === "admin" ? "admin" : "user";
  const metaName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : null;

  return {
    loading: false,
    userId: user.id,
    email: user.email ?? null,
    fullName: metaName,
    role,
    isAuthenticated: true,
    isAdmin: role === "admin",
  };
}

function setAuthStateFromUser(user: User | null) {
  const prevUid = currentState.userId;
  const next = mapUserToState(user);
  currentState = next;
  setActiveAuthUserId(next.userId);
  notify();
  const shouldHydrate = !initialHydrationDone || prevUid !== next.userId;
  if (shouldHydrate && typeof window !== "undefined") {
    initialHydrationDone = true;
    void import("@/lib/supabase-sync").then(({ hydrateAllFromSupabase }) =>
      hydrateAllFromSupabase(true, { isAdmin: next.isAdmin })
    );
  }
}

export function initAuthListener(): void {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  const sb = getSupabaseClient();
  if (!sb) {
    currentState = { ...DEFAULT_AUTH_STATE, loading: false };
    notify();
    return;
  }

  void sb.auth.getUser().then(({ data, error }) => {
    if (error) {
      setAuthStateFromUser(null);
      return;
    }
    setAuthStateFromUser(data.user ?? null);
  });

  sb.auth.onAuthStateChange((_event, session) => {
    setAuthStateFromUser(session?.user ?? null);
  });
}

function subscribe(listener: () => void) {
  initAuthListener();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): AuthState {
  return currentState;
}

export function useAuthState(): AuthState {
  return useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => DEFAULT_AUTH_STATE
  );
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<{ ok: boolean; error?: string }> {
  const sb = getSupabaseClient();
  if (!sb) {
    return { ok: false, error: "Konfigurasi Supabase belum tersedia." };
  }
  const { data, error } = await sb.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) {
    return { ok: false, error: error.message };
  }
  setAuthStateFromUser(data.user ?? null);
  return { ok: true };
}

export async function signInWithGoogle(): Promise<{ ok: boolean; error?: string }> {
  const sb = getSupabaseClient();
  if (!sb) {
    return { ok: false, error: "Konfigurasi Supabase belum tersedia." };
  }
  const redirectTo =
    typeof window !== "undefined" ? `${window.location.origin}/` : undefined;
  const { error } = await sb.auth.signInWithOAuth({
    provider: "google",
    options: redirectTo ? { redirectTo } : undefined,
  });
  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export async function signUpWithEmail(params: {
  email: string;
  password: string;
  fullName: string;
}): Promise<{ ok: boolean; needsConfirmation?: boolean; error?: string }> {
  const sb = getSupabaseClient();
  if (!sb) {
    return { ok: false, error: "Konfigurasi Supabase belum tersedia." };
  }
  const { data, error } = await sb.auth.signUp({
    email: params.email.trim(),
    password: params.password,
    options: {
      data: {
        full_name: params.fullName.trim(),
      },
    },
  });
  if (error) {
    return { ok: false, error: error.message };
  }
  if (data.session?.user) {
    setAuthStateFromUser(data.session.user);
    return { ok: true, needsConfirmation: false };
  }
  return { ok: true, needsConfirmation: true };
}

export async function getAuthAccessToken(): Promise<string | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  return data.session?.access_token ?? null;
}

export async function sendPasswordResetEmail(
  email: string
): Promise<{ ok: boolean; error?: string }> {
  const sb = getSupabaseClient();
  if (!sb) {
    return { ok: false, error: "Konfigurasi Supabase belum tersedia." };
  }
  const redirectTo =
    typeof window !== "undefined"
      ? `${window.location.origin}/profile?mode=reset`
      : undefined;
  const { error } = await sb.auth.resetPasswordForEmail(email.trim(), {
    redirectTo,
  });
  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export async function updateUserPassword(
  newPassword: string
): Promise<{ ok: boolean; error?: string }> {
  const sb = getSupabaseClient();
  if (!sb) {
    return { ok: false, error: "Konfigurasi Supabase belum tersedia." };
  }
  const { error } = await sb.auth.updateUser({ password: newPassword });
  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export async function signOutUser(): Promise<{ ok: boolean; error?: string }> {
  const sb = getSupabaseClient();
  if (!sb) return { ok: true };
  const { error } = await sb.auth.signOut();
  if (error) {
    return { ok: false, error: error.message };
  }
  setAuthStateFromUser(null);
  return { ok: true };
}
