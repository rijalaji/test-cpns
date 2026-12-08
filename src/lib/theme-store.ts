"use client";

import { useSyncExternalStore } from "react";

export type ThemeMode = "light" | "dark";

const THEME_STORAGE_KEY = "cpns_theme_mode_v1";

let currentMode: ThemeMode = "light";
let initialized = false;
const listeners = new Set<() => void>();

function applyDomTheme(mode: ThemeMode) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = mode;
  document.documentElement.style.colorScheme = mode;
}

function initTheme() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === "dark" || saved === "light") {
    currentMode = saved;
  } else if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
    currentMode = "dark";
  }
  applyDomTheme(currentMode);
}

function subscribe(listener: () => void) {
  initTheme();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): ThemeMode {
  initTheme();
  return currentMode;
}

export function setThemeMode(mode: ThemeMode): void {
  currentMode = mode;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  }
  applyDomTheme(mode);
  listeners.forEach((fn) => fn());
}

export function toggleThemeMode(): void {
  setThemeMode(currentMode === "dark" ? "light" : "dark");
}

export function useThemeMode(): ThemeMode {
  return useSyncExternalStore(subscribe, getSnapshot, () => "light");
}
