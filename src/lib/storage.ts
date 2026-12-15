import { ExamMode, ExamSession, Question, Subtest } from "@/types/exam";
import {
  getAllManagedQuestions,
  getManagedPackageById,
} from "@/lib/package-store";
import { OFFICIAL_SKD_CONFIG } from "@/lib/scoring";
import {
  getDeviceId,
  getScopedStorageKey,
  getSupabaseClient,
  isAuthenticatedSync,
  onOwnerChange,
  runSupabaseWrite,
} from "@/lib/supabase";

const STORAGE_KEY = "cpns_cat_sessions_v1";
const EMPTY_SESSIONS: ExamSession[] = [];
const lastSyncMeta = new Map<string, { syncedAt: number; signature: string }>();

let cachedStorageKey: string | undefined;
let cachedRaw: string | null | undefined;
let cachedSessions: ExamSession[] = EMPTY_SESSIONS;
const listeners = new Set<() => void>();

onOwnerChange(() => {
  cachedStorageKey = undefined;
  cachedRaw = undefined;
  cachedSessions = EMPTY_SESSIONS;
  lastSyncMeta.clear();
  notifyListeners();
});

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

function handleStorageEvent(event: StorageEvent): void {
  const scopedKey = getScopedStorageKey(STORAGE_KEY);
  if (event.key === null || event.key === scopedKey) {
    cachedRaw = undefined;
    notifyListeners();
  }
}

/** Returns a referentially stable snapshot of stored sessions for useSyncExternalStore. */
export function getSessionsSnapshot(): ExamSession[] {
  if (!isBrowser()) return EMPTY_SESSIONS;
  const scopedKey = getScopedStorageKey(STORAGE_KEY);
  const raw = window.localStorage.getItem(scopedKey);
  if (scopedKey === cachedStorageKey && raw === cachedRaw) {
    return cachedSessions;
  }
  cachedStorageKey = scopedKey;
  cachedRaw = raw;
  if (!raw) {
    cachedSessions = EMPTY_SESSIONS;
    return cachedSessions;
  }
  try {
    const parsed = JSON.parse(raw) as ExamSession[];
    cachedSessions = Array.isArray(parsed) ? parsed : EMPTY_SESSIONS;
  } catch {
    cachedSessions = EMPTY_SESSIONS;
  }
  return cachedSessions;
}

/** Server-side snapshot used during SSR and initial hydration. */
export function getServerSessionsSnapshot(): ExamSession[] {
  return EMPTY_SESSIONS;
}

/** Subscribes a listener to session updates in this tab and cross-tab storage events. */
export function subscribeSessions(listener: () => void): () => void {
  listeners.add(listener);
  if (isBrowser() && listeners.size === 1) {
    window.addEventListener("storage", handleStorageEvent);
  }
  return () => {
    listeners.delete(listener);
    if (isBrowser() && listeners.size === 0) {
      window.removeEventListener("storage", handleStorageEvent);
    }
  };
}

function commitSessions(sessions: ExamSession[]): void {
  if (!isBrowser()) return;
  const scopedKey = getScopedStorageKey(STORAGE_KEY);
  const serialized = JSON.stringify(sessions);
  window.localStorage.setItem(scopedKey, serialized);
  cachedStorageKey = scopedKey;
  cachedRaw = serialized;
  cachedSessions = sessions;
  notifyListeners();
}

export function getAllSessions(): ExamSession[] {
  return getSessionsSnapshot();
}

export function getSessionById(id: string): ExamSession | null {
  const sessions = getAllSessions();
  return sessions.find((s) => s.id === id) ?? null;
}

function syncSessionToSupabase(session: ExamSession, force = false): void {
  const sb = getSupabaseClient();
  if (!sb || !isBrowser() || !isAuthenticatedSync()) return;

  const signature = `${session.status}|${session.currentIndex}|${Object.keys(session.answers).length}|${session.flaggedIds.length}`;
  const prev = lastSyncMeta.get(session.id);
  const now = Date.now();
  if (
    !force &&
    session.status !== "completed" &&
    prev &&
    prev.signature === signature &&
    now - prev.syncedAt < 15000
  ) {
    return;
  }

  lastSyncMeta.set(session.id, { syncedAt: now, signature });
  void runSupabaseWrite(
    "session:upsert",
    sb.from("exam_sessions").upsert({
      id: session.id,
      device_id: getDeviceId(),
      title: session.title,
      package_id: session.packageId ?? null,
      mode: session.mode,
      subtest_filter: session.subtestFilter ?? null,
      topic_filter: session.topicFilter ?? null,
      question_ids: session.questionIds,
      duration_seconds: session.durationSeconds,
      remaining_seconds: session.remainingSeconds,
      started_at: session.startedAt,
      finished_at: session.finishedAt ?? null,
      current_index: session.currentIndex,
      answers: session.answers,
      flagged_ids: session.flaggedIds,
      status: session.status,
      updated_at: new Date().toISOString(),
    })
  );
}

export function hydrateSessionsFromRemote(remoteSessions: ExamSession[]): void {
  if (!isBrowser()) return;
  const local = getAllSessions();
  const mergedMap = new Map<string, ExamSession>();
  const remoteIds = new Set(remoteSessions.map((s) => s.id));
  for (const s of remoteSessions) {
    mergedMap.set(s.id, s);
  }
  for (const s of local) {
    const existing = mergedMap.get(s.id);
    if (
      !existing ||
      (s.status === "completed" && existing.status !== "completed") ||
      Object.keys(s.answers).length > Object.keys(existing.answers).length
    ) {
      mergedMap.set(s.id, s);
      if (isAuthenticatedSync() && (!existing || !remoteIds.has(s.id))) {
        syncSessionToSupabase(s, true);
      }
    }
  }
  const sorted = Array.from(mergedMap.values())
    .sort((a, b) => b.startedAt - a.startedAt)
    .slice(0, 30);
  commitSessions(sorted);
}

export function saveSession(session: ExamSession): void {
  if (!isBrowser()) return;
  const sessions = [...getAllSessions()];
  const idx = sessions.findIndex((s) => s.id === session.id);
  if (idx >= 0) {
    sessions[idx] = session;
  } else {
    sessions.unshift(session);
  }
  commitSessions(sessions.slice(0, 30));
  syncSessionToSupabase(session, idx < 0);
}

export function deleteSession(id: string): void {
  if (!isBrowser()) return;
  const sessions = getAllSessions().filter((s) => s.id !== id);
  commitSessions(sessions);
  const sb = getSupabaseClient();
  if (sb && isAuthenticatedSync()) {
    void runSupabaseWrite(
      "session:delete",
      sb
        .from("exam_sessions")
        .delete()
        .eq("id", id)
        .eq("device_id", getDeviceId())
    );
  }
}

export function clearAllSessions(): void {
  if (!isBrowser()) return;
  commitSessions([]);
  const sb = getSupabaseClient();
  if (sb && isAuthenticatedSync()) {
    void runSupabaseWrite(
      "session:clear",
      sb.from("exam_sessions").delete().eq("device_id", getDeviceId())
    );
  }
}

function topUpToFullSkd(baseQuestions: Question[]): Question[] {
  const quotas: Record<Subtest, number> = {
    TWK: OFFICIAL_SKD_CONFIG.TWK.count,
    TIU: OFFICIAL_SKD_CONFIG.TIU.count,
    TKP: OFFICIAL_SKD_CONFIG.TKP.count,
  };
  const usedIds = new Set(baseQuestions.map((q) => q.id));
  const result: Question[] = [...baseQuestions];

  const allQuestions = getAllManagedQuestions();
  for (const subtest of ["TWK", "TIU", "TKP"] as Subtest[]) {
    let count = result.filter((q) => q.subtest === subtest).length;
    if (count >= quotas[subtest]) continue;
    for (const candidate of allQuestions) {
      if (candidate.subtest === subtest && !usedIds.has(candidate.id)) {
        result.push(candidate);
        usedIds.add(candidate.id);
        count += 1;
        if (count >= quotas[subtest]) break;
      }
    }
  }

  const order: Record<Subtest, number> = { TWK: 0, TIU: 1, TKP: 2 };
  return result.sort((a, b) => order[a.subtest] - order[b.subtest]);
}

export function createNewSession(params: {
  mode: ExamMode;
  packageId?: string;
  subtestFilter?: Subtest;
  topicFilter?: string;
  timed?: boolean;
  completeToSkd?: boolean;
}): ExamSession {
  const subtestOrder: Record<Subtest, number> = { TWK: 0, TIU: 1, TKP: 2 };
  const pkg = getManagedPackageById(params.packageId);
  let selected = [...pkg.questions].sort(
    (a, b) => subtestOrder[a.subtest] - subtestOrder[b.subtest]
  );
  let title = `Simulasi Tryout SKD CAT (${pkg.name})`;
  let isFullSkdRun =
    pkg.questions.filter((q) => q.subtest === "TWK").length ===
      OFFICIAL_SKD_CONFIG.TWK.count &&
    pkg.questions.filter((q) => q.subtest === "TIU").length ===
      OFFICIAL_SKD_CONFIG.TIU.count &&
    pkg.questions.filter((q) => q.subtest === "TKP").length ===
      OFFICIAL_SKD_CONFIG.TKP.count;

  if (params.mode === "tryout_cat" && params.completeToSkd && !pkg.isCompleteSkd) {
    selected = topUpToFullSkd(pkg.questions);
    title = `Simulasi Tryout SKD Lengkap (${pkg.name} + Bank Soal)`;
    isFullSkdRun = true;
  } else if (params.mode === "practice_subtest" && params.subtestFilter) {
    selected = pkg.questions.filter((q) => q.subtest === params.subtestFilter);
    title = `Latihan Subtes ${params.subtestFilter} (${pkg.name})`;
  } else if (params.mode === "practice_topic" && params.topicFilter) {
    selected = pkg.questions.filter((q) => q.topic === params.topicFilter);
    title = `Latihan Topik: ${params.topicFilter} (${pkg.name})`;
  }

  // Official 100 minutes for complete 110-question SKD; proportional (~55s/question) otherwise
  const isTimed = params.timed ?? params.mode === "tryout_cat";
  const durationSeconds = !isTimed
    ? 0
    : params.mode === "tryout_cat" && isFullSkdRun
    ? OFFICIAL_SKD_CONFIG.DURATION_MINUTES * 60
    : selected.length * 55;

  const session: ExamSession = {
    id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    packageId: pkg.id,
    mode: params.mode,
    subtestFilter: params.subtestFilter,
    topicFilter: params.topicFilter,
    questionIds: selected.map((q) => q.id),
    durationSeconds,
    remainingSeconds: durationSeconds,
    startedAt: Date.now(),
    currentIndex: 0,
    answers: {},
    flaggedIds: [],
    status: "in_progress",
  };

  if (session.questionIds.length > 0) {
    saveSession(session);
  }
  return session;
}

export function createWrongReviewSession(params: {
  sourceTitle: string;
  wrongQuestionIds: string[];
}): ExamSession {
  const session: ExamSession = {
    id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: `Ulangi Soal Salah: ${params.sourceTitle}`,
    mode: "practice_topic",
    questionIds: params.wrongQuestionIds,
    durationSeconds: 0,
    remainingSeconds: 0,
    startedAt: Date.now(),
    currentIndex: 0,
    answers: {},
    flaggedIds: [],
    status: "in_progress",
  };

  if (session.questionIds.length > 0) {
    saveSession(session);
  }
  return session;
}

export function createBookmarkReviewSession(questionIds: string[]): ExamSession {
  const session: ExamSession = {
    id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: `Latihan Soal Tersimpan (${questionIds.length} Soal)`,
    mode: "practice_topic",
    questionIds,
    durationSeconds: 0,
    remainingSeconds: 0,
    startedAt: Date.now(),
    currentIndex: 0,
    answers: {},
    flaggedIds: [],
    status: "in_progress",
  };

  if (session.questionIds.length > 0) {
    saveSession(session);
  }
  return session;
}
