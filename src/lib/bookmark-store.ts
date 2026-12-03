"use client";

import { useSyncExternalStore } from "react";

const BOOKMARK_STORAGE_KEY = "cpns_bookmarked_questions_v1";
const EMPTY_BOOKMARKS: string[] = [];

let cachedRaw: string | null | undefined;
let cachedIds: string[] = EMPTY_BOOKMARKS;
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

export function getBookmarkedIds(): string[] {
  if (!isBrowser()) return EMPTY_BOOKMARKS;
  const raw = window.localStorage.getItem(BOOKMARK_STORAGE_KEY);
  if (raw === cachedRaw) return cachedIds;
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
  const raw = JSON.stringify(next);
  window.localStorage.setItem(BOOKMARK_STORAGE_KEY, raw);
  cachedRaw = raw;
  cachedIds = next;
  notify();
}

export function toggleBookmark(questionId: string): boolean {
  const current = getBookmarkedIds();
  const exists = current.includes(questionId);
  const next = exists
    ? current.filter((id) => id !== questionId)
    : [questionId, ...current];
  commitBookmarks(next);
  return !exists;
}

export function clearBookmarks(): void {
  commitBookmarks([]);
}

export function useBookmarkedIds(): string[] {
  return useSyncExternalStore(
    subscribe,
    getBookmarkedIds,
    () => EMPTY_BOOKMARKS
  );
}
