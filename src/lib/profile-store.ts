"use client";

import { useSyncExternalStore } from "react";
import {
  getActiveAuthUserId,
  getDeviceId,
  getScopedStorageKey,
  getSupabaseClient,
  isAuthenticatedSync,
  onOwnerChange,
  runSupabaseWrite,
} from "@/lib/supabase";

const PROFILE_STORAGE_KEY = "cpns_user_profile_v1";

export interface UserProfile {
  name: string;
  targetAgency: string;
  targetPosition: string;
  targetScore: number;
}

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: "Peserta CPNS",
  targetAgency: "Instansi Pemerintah",
  targetPosition: "Calon ASN 2026",
  targetScore: 400,
};

let cachedStorageKey: string | undefined;
let cachedRaw: string | null | undefined;
let cachedProfile: UserProfile = DEFAULT_USER_PROFILE;
const listeners = new Set<() => void>();

onOwnerChange(() => {
  cachedStorageKey = undefined;
  cachedRaw = undefined;
  cachedProfile = DEFAULT_USER_PROFILE;
  notify();
});

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify(): void {
  listeners.forEach((fn) => fn());
}

export function getUserProfile(): UserProfile {
  if (!isBrowser()) return DEFAULT_USER_PROFILE;
  const scopedKey = getScopedStorageKey(PROFILE_STORAGE_KEY);
  const raw = window.localStorage.getItem(scopedKey);
  if (scopedKey === cachedStorageKey && raw === cachedRaw) return cachedProfile;
  cachedStorageKey = scopedKey;
  cachedRaw = raw;
  if (!raw) {
    cachedProfile = DEFAULT_USER_PROFILE;
    return cachedProfile;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    cachedProfile = {
      name: parsed.name?.trim() || DEFAULT_USER_PROFILE.name,
      targetAgency:
        parsed.targetAgency?.trim() || DEFAULT_USER_PROFILE.targetAgency,
      targetPosition:
        parsed.targetPosition?.trim() || DEFAULT_USER_PROFILE.targetPosition,
      targetScore:
        typeof parsed.targetScore === "number" && parsed.targetScore > 0
          ? parsed.targetScore
          : DEFAULT_USER_PROFILE.targetScore,
    };
  } catch {
    cachedProfile = DEFAULT_USER_PROFILE;
  }
  return cachedProfile;
}

export function hydrateProfileFromRemote(remote: UserProfile): void {
  if (!isBrowser()) return;
  const normalized: UserProfile = {
    name: remote.name.trim() || DEFAULT_USER_PROFILE.name,
    targetAgency: remote.targetAgency.trim() || DEFAULT_USER_PROFILE.targetAgency,
    targetPosition:
      remote.targetPosition.trim() || DEFAULT_USER_PROFILE.targetPosition,
    targetScore: Math.min(550, Math.max(100, Math.round(remote.targetScore || 400))),
  };
  const scopedKey = getScopedStorageKey(PROFILE_STORAGE_KEY);
  const raw = JSON.stringify(normalized);
  window.localStorage.setItem(scopedKey, raw);
  cachedStorageKey = scopedKey;
  cachedRaw = raw;
  cachedProfile = normalized;
  notify();
}

export function saveUserProfile(next: UserProfile): void {
  if (!isBrowser()) return;
  const normalized: UserProfile = {
    name: next.name.trim() || DEFAULT_USER_PROFILE.name,
    targetAgency: next.targetAgency.trim() || DEFAULT_USER_PROFILE.targetAgency,
    targetPosition:
      next.targetPosition.trim() || DEFAULT_USER_PROFILE.targetPosition,
    targetScore: Math.min(550, Math.max(100, Math.round(next.targetScore || 400))),
  };
  const scopedKey = getScopedStorageKey(PROFILE_STORAGE_KEY);
  const raw = JSON.stringify(normalized);
  window.localStorage.setItem(scopedKey, raw);
  cachedStorageKey = scopedKey;
  cachedRaw = raw;
  cachedProfile = normalized;
  notify();

  const sb = getSupabaseClient();
  if (sb && isAuthenticatedSync()) {
    const activeUid = getActiveAuthUserId();
    void runSupabaseWrite(
      "profile:upsert",
      sb.from("user_profiles").upsert({
        device_id: getDeviceId(),
        ...(activeUid ? { user_id: activeUid } : {}),
        name: normalized.name,
        target_agency: normalized.targetAgency,
        target_position: normalized.targetPosition,
        target_score: normalized.targetScore,
        updated_at: new Date().toISOString(),
      })
    );
  }
}

export function useUserProfile(): UserProfile {
  return useSyncExternalStore(
    subscribe,
    getUserProfile,
    () => DEFAULT_USER_PROFILE
  );
}
