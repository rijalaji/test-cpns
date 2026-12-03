"use client";

import { useSyncExternalStore } from "react";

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

let cachedRaw: string | null | undefined;
let cachedProfile: UserProfile = DEFAULT_USER_PROFILE;
const listeners = new Set<() => void>();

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
  const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
  if (raw === cachedRaw) return cachedProfile;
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

export function saveUserProfile(next: UserProfile): void {
  if (!isBrowser()) return;
  const normalized: UserProfile = {
    name: next.name.trim() || DEFAULT_USER_PROFILE.name,
    targetAgency: next.targetAgency.trim() || DEFAULT_USER_PROFILE.targetAgency,
    targetPosition:
      next.targetPosition.trim() || DEFAULT_USER_PROFILE.targetPosition,
    targetScore: Math.min(550, Math.max(100, Math.round(next.targetScore || 400))),
  };
  const raw = JSON.stringify(normalized);
  window.localStorage.setItem(PROFILE_STORAGE_KEY, raw);
  cachedRaw = raw;
  cachedProfile = normalized;
  notify();
}

export function useUserProfile(): UserProfile {
  return useSyncExternalStore(
    subscribe,
    getUserProfile,
    () => DEFAULT_USER_PROFILE
  );
}
