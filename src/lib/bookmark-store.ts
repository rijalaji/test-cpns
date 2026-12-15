"use client";

import { useSyncExternalStore } from "react";
import {
  getDeviceId,
  getScopedStorageKey,
  getSupabaseClient,
  isAuthenticatedSync,
  onOwnerChange,
  runSupabaseWrite,
} from "@/lib/supabase";

const BOOKMARK_STORAGE_KEY = "cpns_bookmarked_questions_v1";
const EMPTY_BOOKMARKS: string[] = [];

let cachedStorageKey: string | undefined;
let cachedRaw: string | null | undefined;
let cachedIds: string[] = EMPTY_BOOKMARKS;
const listeners = new Set<() => void>();

onOwnerChange(() => {
  cachedStorageKey = undefined;
  cachedRaw = undefined;
  cachedIds = EMPTY_BOOKMARKS;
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

export function getBookmarkedIds(): string[] {
  if (!isBrowser()) return EMPTY_BOOKMARKS;
  const scopedKey = getScopedStorageKey(BOOKMARK_STORAGE_KEY);
  const raw = window.localStorage.getItem(scopedKey);
  if (scopedKey === cachedStorageKey && raw === cachedRaw) return cachedIds;
  cachedStorageKey = scopedKey;
  cachedRaw = raw;
  if (!raw) {
    cachedIds = EMPTY_BOOKMARKS;
    return cachedIds;
  }
  try {
    const parsed = JSON.parse(raw);
    cachedIds = Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : EMPTY_BOOKMARKS;
  } catch {
    cachedIds = EMPTY_BOOKMARKS;
  }
  return cachedIds;
}

function commitBookmarks(next: string[]): void {
  if (!isBrowser()) return;
  const scopedKey = getScopedStorageKey(BOOKMARK_STORAGE_KEY);
  const raw = JSON.stringify(next);
  window.localStorage.setItem(scopedKey, raw);
  cachedStorageKey = scopedKey;
  cachedRaw = raw;
  cachedIds = next;
  notify();
}

export function hydrateBookmarksFromRemote(remoteIds: string[]): void {
  if (!isBrowser()) return;
  const localIds = getBookmarkedIds();
  const merged = Array.from(new Set([...remoteIds, ...localIds]));
  commitBookmarks(merged);

  const sb = getSupabaseClient();
  if (sb && isAuthenticatedSync()) {
    const remoteSet = new Set(remoteIds);
    const localOnly = localIds.filter((id) => !remoteSet.has(id));
    if (localOnly.length > 0) {
      const deviceId = getDeviceId();
      void runSupabaseWrite(
        "bookmark:upsert",
        sb.from("user_bookmarks").upsert(
          localOnly.map((questionId) => ({ device_id: deviceId, question_id: questionId }))
        )
      );
    }
  }
}

export function toggleBookmark(questionId: string): boolean {
  const current = getBookmarkedIds();
  const exists = current.includes(questionId);
  const next = exists
    ? current.filter((id) => id !== questionId)
    : [questionId, ...current];
  commitBookmarks(next);

  const sb = getSupabaseClient();
  if (sb && isAuthenticatedSync()) {
    const deviceId = getDeviceId();
    if (exists) {
      void runSupabaseWrite(
        "bookmark:delete",
        sb
          .from("user_bookmarks")
          .delete()
          .eq("device_id", deviceId)
          .eq("question_id", questionId)
      );
    } else {
      void runSupabaseWrite(
        "bookmark:upsert",
        sb
          .from("user_bookmarks")
          .upsert({ device_id: deviceId, question_id: questionId })
      );
    }
  }

  return !exists;
}

export function clearBookmarks(): void {
  commitBookmarks([]);
  const sb = getSupabaseClient();
  if (sb && isAuthenticatedSync()) {
    void runSupabaseWrite(
      "bookmark:clear",
      sb.from("user_bookmarks").delete().eq("device_id", getDeviceId())
    );
  }
}

export function useBookmarkedIds(): string[] {
  return useSyncExternalStore(
    subscribe,
    getBookmarkedIds,
    () => EMPTY_BOOKMARKS
  );
}
