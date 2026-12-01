"use client";

import { useSyncExternalStore } from "react";
import {
  getServerSessionsSnapshot,
  getSessionsSnapshot,
  subscribeSessions,
} from "@/lib/storage";
import { ExamSession } from "@/types/exam";

const noopSubscribe = () => () => {};

/** Subscribes to exam sessions in localStorage without SSR hydration mismatches. */
export function useSessions(): ExamSession[] {
  return useSyncExternalStore(
    subscribeSessions,
    getSessionsSnapshot,
    getServerSessionsSnapshot
  );
}

/** Returns true once the component has hydrated on the client. */
export function useHasMounted(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
}

/** Loads a single exam session by ID along with client hydration loading state. */
export function useSession(sessionId: string): {
  session: ExamSession | null;
  loading: boolean;
} {
  const mounted = useHasMounted();
  const sessions = useSessions();
  const session = mounted
    ? sessions.find((item) => item.id === sessionId) ?? null
    : null;
  return { session, loading: !mounted };
}
