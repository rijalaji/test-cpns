"use client";

import { useSyncExternalStore } from "react";
import {
  getScopedStorageKey,
  getSupabaseClient,
  isAuthenticatedSync,
  onOwnerChange,
  runSupabaseWrite,
} from "@/lib/supabase";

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
  vouchers: [],
};

let cachedStorageKey: string | undefined;
let cachedRaw: string | null | undefined;
let cachedState: AccessState = DEFAULT_STATE;
const listeners = new Set<() => void>();

onOwnerChange(() => {
  cachedStorageKey = undefined;
  cachedRaw = undefined;
  cachedState = DEFAULT_STATE;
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

function readState(): AccessState {
  if (!isBrowser()) return DEFAULT_STATE;
  const scopedKey = getScopedStorageKey(ACCESS_STORAGE_KEY);
  const raw = window.localStorage.getItem(scopedKey);
  if (scopedKey === cachedStorageKey && raw === cachedRaw) return cachedState;
  cachedStorageKey = scopedKey;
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
  const scopedKey = getScopedStorageKey(ACCESS_STORAGE_KEY);
  const raw = JSON.stringify(next);
  window.localStorage.setItem(scopedKey, raw);
  cachedStorageKey = scopedKey;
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

export function hydrateAccessFromRemote(remote: {
  lockedPackageIds: string[];
  unlockedPackageIds: string[];
  vouchers: VoucherCode[];
  isAdmin?: boolean;
}): void {
  if (!isBrowser()) return;
  const current = readState();
  const mergedUnlocked = isAuthenticatedSync()
    ? Array.from(new Set(remote.unlockedPackageIds))
    : current.unlockedPackageIds;
  commitState({
    lockedPackageIds: remote.lockedPackageIds,
    unlockedPackageIds: mergedUnlocked,
    vouchers: remote.isAdmin ? remote.vouchers : [],
  });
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

  const sb = getSupabaseClient();
  if (sb) {
    void runSupabaseWrite(
      "package:is_paid",
      sb
        .from("packages")
        .update({ is_paid: isPaid, updated_at: new Date().toISOString() })
        .eq("id", packageId)
    );
  }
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
  const newVoucher: VoucherCode = {
    code: normalized,
    label: input.label.trim() || "Akses Paket Premium",
    packageIds: input.packageIds ?? [],
    createdAt: Date.now(),
  };
  commitState({
    ...state,
    vouchers: [newVoucher, ...filtered],
  });

  const sb = getSupabaseClient();
  if (sb) {
    void runSupabaseWrite(
      "voucher:upsert",
      sb.from("vouchers").upsert({
        code: newVoucher.code,
        label: newVoucher.label,
        package_ids: newVoucher.packageIds,
      })
    );
  }
}

export function deleteVoucherCode(code: string): void {
  const state = readState();
  commitState({
    ...state,
    vouchers: state.vouchers.filter((v) => v.code !== code),
  });

  const sb = getSupabaseClient();
  if (sb) {
    void runSupabaseWrite(
      "voucher:delete",
      sb.from("vouchers").delete().eq("code", code)
    );
  }
}

export async function redeemVoucherCode(rawCode: string): Promise<{
  ok: boolean;
  message: string;
}> {
  const state = readState();
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { ok: false, message: "Masukkan kode akses terlebih dahulu." };
  }

  const sb = getSupabaseClient();
  if (!sb) {
    const found = state.vouchers.find((v) => v.code === code);
    if (!found) {
      return { ok: false, message: "Kode akses tidak valid atau tidak ditemukan." };
    }
    const targets =
      found.packageIds.length === 0 ? state.lockedPackageIds : found.packageIds;
    const unlocked = Array.from(new Set([...state.unlockedPackageIds, ...targets]));
    commitState({ ...state, unlockedPackageIds: unlocked });
    return {
      ok: true,
      message: `Berhasil! Paket (${found.label}) telah dibuka.`,
    };
  }

  if (!isAuthenticatedSync()) {
    return {
      ok: false,
      message: "Silakan masuk atau daftar akun terlebih dahulu untuk menukar kode akses.",
    };
  }

  const { data, error } = await sb.rpc("redeem_voucher_code", { p_code: code });
  if (error) {
    return {
      ok: false,
      message: "Gagal memverifikasi kode akses. Pastikan migrasi SQL terbaru sudah dijalankan.",
    };
  }

  const payload = data as {
    ok?: boolean;
    error?: string;
    label?: string;
    unlocked_package_ids?: string[];
  } | null;

  if (!payload?.ok) {
    return {
      ok: false,
      message: payload?.error || "Kode akses tidak valid atau tidak ditemukan.",
    };
  }

  const nextUnlocked = Array.isArray(payload.unlocked_package_ids)
    ? payload.unlocked_package_ids
    : state.unlockedPackageIds;
  commitState({ ...state, unlockedPackageIds: nextUnlocked });

  const { hydrateAllFromSupabase } = await import("@/lib/supabase-sync");
  await hydrateAllFromSupabase(true);

  return {
    ok: true,
    message: `Berhasil! Paket (${payload.label || "Akses Paket"}) telah dibuka.`,
  };
}
