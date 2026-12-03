"use client";

import { useSyncExternalStore } from "react";

const ACCESS_STORAGE_KEY = "cpns_access_control_v1";

export interface VoucherCode {
  code: string;
  label: string;
  /** Empty array means unlocks ALL paid packages */
  packageIds: string[];
  createdAt: number;
}

interface AccessState {
  /** Package IDs marked as paid/locked by admin */
  lockedPackageIds: string[];
  /** Package IDs unlocked by the current user */
  unlockedPackageIds: string[];
  /** Valid voucher codes */
  vouchers: VoucherCode[];
}

const DEFAULT_STATE: AccessState = {
  lockedPackageIds: [],
  unlockedPackageIds: [],
  vouchers: [
    {
      code: "CPNS2026",
      label: "Akses Semua Paket",
      packageIds: [],
      createdAt: 1796280000000,
    },
  ],
};

let cachedRaw: string | null | undefined;
let cachedState: AccessState = DEFAULT_STATE;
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

function readState(): AccessState {
  if (!isBrowser()) return DEFAULT_STATE;
  const raw = window.localStorage.getItem(ACCESS_STORAGE_KEY);
  if (raw === cachedRaw) return cachedState;
  cachedRaw = raw;
  if (!raw) {
    cachedState = DEFAULT_STATE;
    return cachedState;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<AccessState>;
    cachedState = {
      lockedPackageIds: Array.isArray(parsed.lockedPackageIds)
        ? parsed.lockedPackageIds
        : [],
      unlockedPackageIds: Array.isArray(parsed.unlockedPackageIds)
        ? parsed.unlockedPackageIds
        : [],
      vouchers: Array.isArray(parsed.vouchers)
        ? parsed.vouchers
        : DEFAULT_STATE.vouchers,
    };
  } catch {
    cachedState = DEFAULT_STATE;
  }
  return cachedState;
}

function commitState(next: AccessState): void {
  if (!isBrowser()) return;
  const raw = JSON.stringify(next);
  window.localStorage.setItem(ACCESS_STORAGE_KEY, raw);
  cachedRaw = raw;
  cachedState = next;
  notify();
}

export function useAccessState(): AccessState {
  return useSyncExternalStore(
    subscribe,
    readState,
    () => DEFAULT_STATE
  );
}

export function isPackageLockedForUser(
  state: AccessState,
  packageId: string
): boolean {
  return (
    state.lockedPackageIds.includes(packageId) &&
    !state.unlockedPackageIds.includes(packageId)
  );
}

export function setPackagePaidStatus(packageId: string, isPaid: boolean): void {
  const state = readState();
  const locked = new Set(state.lockedPackageIds);
  if (isPaid) {
    locked.add(packageId);
  } else {
    locked.delete(packageId);
  }
  commitState({ ...state, lockedPackageIds: Array.from(locked) });
}

export function addVoucherCode(input: {
  code: string;
  label: string;
  packageIds?: string[];
}): void {
  const state = readState();
  const normalized = input.code.trim().toUpperCase();
  if (!normalized) return;
  const filtered = state.vouchers.filter((v) => v.code !== normalized);
  commitState({
    ...state,
    vouchers: [
      {
        code: normalized,
        label: input.label.trim() || "Akses Paket Premium",
        packageIds: input.packageIds ?? [],
        createdAt: Date.now(),
      },
      ...filtered,
    ],
  });
}

export function deleteVoucherCode(code: string): void {
  const state = readState();
  commitState({
    ...state,
    vouchers: state.vouchers.filter((v) => v.code !== code),
  });
}

export function redeemVoucherCode(rawCode: string): {
  ok: boolean;
  message: string;
} {
  const state = readState();
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { ok: false, message: "Masukkan kode akses terlebih dahulu." };
  }
  const found = state.vouchers.find((v) => v.code === code);
  if (!found) {
    return { ok: false, message: "Kode akses tidak valid atau tidak ditemukan." };
  }

  const targets =
    found.packageIds.length === 0 ? state.lockedPackageIds : found.packageIds;
  const unlocked = new Set([...state.unlockedPackageIds, ...targets]);
  commitState({ ...state, unlockedPackageIds: Array.from(unlocked) });

  return {
    ok: true,
    message: `Berhasil! Paket (${found.label}) telah dibuka.`,
  };
}
