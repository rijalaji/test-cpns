"use client";

import { useSyncExternalStore } from "react";
import { QUESTION_PACKAGES } from "@/data/questions";
import { countPackageSubtests } from "@/lib/packages";
import { OFFICIAL_SKD_CONFIG } from "@/lib/scoring";
import { getSupabaseClient, runSupabaseWrite } from "@/lib/supabase";
import { Question, QuestionOption, QuestionPackage, Subtest } from "@/types/exam";

export interface DbPackageRow {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  is_custom: boolean;
  is_paid: boolean;
  sort_order: number;
}

export interface DbQuestionRow {
  id: string;
  package_id: string;
  subtest: Subtest;
  topic: string;
  difficulty: Question["difficulty"];
  prompt: string;
  prompt_svg: string | null;
  prompt_table: Question["table"] | null;
  options: QuestionOption[];
  explanation: string;
  position: number;
}

export function toDbQuestionRow(
  packageId: string,
  q: Question,
  position: number
): DbQuestionRow {
  return {
    id: q.id,
    package_id: packageId,
    subtest: q.subtest,
    topic: q.topic,
    difficulty: q.difficulty,
    prompt: q.prompt,
    prompt_svg: q.svg ?? null,
    prompt_table: q.table ?? null,
    options: q.options,
    explanation: q.explanation,
    position,
  };
}

function fromDbQuestionRow(r: DbQuestionRow): Question {
  return {
    id: r.id,
    subtest: r.subtest,
    topic: r.topic,
    difficulty: r.difficulty,
    prompt: r.prompt,
    ...(r.prompt_svg ? { svg: r.prompt_svg } : {}),
    ...(r.prompt_table ? { table: r.prompt_table } : {}),
    options: r.options,
    explanation: r.explanation,
  };
}

const pendingPackageCreates = new Map<string, Promise<boolean>>();

async function syncInsertQuestionsToSupabase(
  packageId: string,
  questions: Question[],
  startPosition: number
): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb || questions.length === 0) return;

  const pending = pendingPackageCreates.get(packageId);
  if (pending) {
    await pending;
  }

  const rows = questions.map((q, idx) =>
    toDbQuestionRow(packageId, q, startPosition + idx)
  );
  for (let i = 0; i < rows.length; i += 50) {
    await runSupabaseWrite(
      "questions:upsert",
      sb.from("questions").upsert(rows.slice(i, i + 50))
    );
  }
}

const PACKAGE_STORAGE_KEY = "cpns_admin_packages_v1";

export interface ManagedPackageMeta {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  isCustom: boolean;
  questions: Question[];
}

interface PackageStoreState {
  /** Overrides for built-in packages keyed by package id */
  overrides: Record<
    string,
    {
      name?: string;
      description?: string;
      enabled?: boolean;
      extraQuestions?: Question[];
      removedQuestionIds?: string[];
    }
  >;
  /** Custom packages created in Admin Panel */
  customPackages: Array<{
    id: string;
    name: string;
    description: string;
    enabled: boolean;
    questions: Question[];
  }>;
}

const EMPTY_STATE: PackageStoreState = {
  overrides: {},
  customPackages: [],
};

let cachedRaw: string | null | undefined;
let cachedState: PackageStoreState = EMPTY_STATE;
let cachedMerged: ManagedPackageMeta[] = [];
const listeners = new Set<() => void>();

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function handlePackageStorageEvent(event: StorageEvent): void {
  if (event.key === null || event.key === PACKAGE_STORAGE_KEY) {
    cachedRaw = undefined;
    notify();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (isBrowser() && listeners.size === 1) {
    window.addEventListener("storage", handlePackageStorageEvent);
  }
  return () => {
    listeners.delete(listener);
    if (isBrowser() && listeners.size === 0) {
      window.removeEventListener("storage", handlePackageStorageEvent);
    }
  };
}

function notify(): void {
  listeners.forEach((fn) => fn());
}

function readState(): PackageStoreState {
  if (!isBrowser()) return EMPTY_STATE;
  const raw = window.localStorage.getItem(PACKAGE_STORAGE_KEY);
  if (raw === cachedRaw) return cachedState;
  cachedRaw = raw;
  if (!raw) {
    cachedState = EMPTY_STATE;
  } else {
    try {
      const parsed = JSON.parse(raw) as Partial<PackageStoreState>;
      cachedState = {
        overrides: parsed.overrides ?? {},
        customPackages: Array.isArray(parsed.customPackages)
          ? parsed.customPackages
          : [],
      };
    } catch {
      cachedState = EMPTY_STATE;
    }
  }
  cachedMerged = computeMergedPackages(cachedState);
  return cachedState;
}

function commitState(next: PackageStoreState): void {
  if (!isBrowser()) return;
  const raw = JSON.stringify(next);
  window.localStorage.setItem(PACKAGE_STORAGE_KEY, raw);
  cachedRaw = raw;
  cachedState = next;
  cachedMerged = computeMergedPackages(next);
  notify();
}

function computeMergedPackages(state: PackageStoreState): ManagedPackageMeta[] {
  const builtIns: ManagedPackageMeta[] = QUESTION_PACKAGES.map((pkg) => {
    const ov = state.overrides[pkg.id];
    const removed = new Set(ov?.removedQuestionIds ?? []);
    const baseQuestions = pkg.questions.filter((q) => !removed.has(q.id));
    const mergedQuestions = [...baseQuestions, ...(ov?.extraQuestions ?? [])];
    return {
      id: pkg.id,
      name: ov?.name ?? pkg.name,
      description: ov?.description ?? pkg.description,
      enabled: ov?.enabled ?? true,
      isCustom: false,
      questions: mergedQuestions,
    };
  });

  const customs: ManagedPackageMeta[] = state.customPackages.map((cp) => ({
    id: cp.id,
    name: cp.name,
    description: cp.description,
    enabled: cp.enabled,
    isCustom: true,
    questions: cp.questions,
  }));

  return [...builtIns, ...customs];
}

function toQuestionPackage(meta: ManagedPackageMeta): QuestionPackage {
  const counts = countPackageSubtests(meta.questions);
  const isCompleteSkd =
    counts.TWK === OFFICIAL_SKD_CONFIG.TWK.count &&
    counts.TIU === OFFICIAL_SKD_CONFIG.TIU.count &&
    counts.TKP === OFFICIAL_SKD_CONFIG.TKP.count;
  return {
    id: meta.id,
    name: meta.name,
    description: meta.description,
    isCompleteSkd,
    questions: meta.questions,
  };
}

export function getManagedPackagesSnapshot(): ManagedPackageMeta[] {
  if (!isBrowser()) {
    return computeMergedPackages(EMPTY_STATE);
  }
  readState();
  return cachedMerged;
}

const SERVER_SNAPSHOT = computeMergedPackages(EMPTY_STATE);

export function useManagedPackages(): ManagedPackageMeta[] {
  return useSyncExternalStore(
    subscribe,
    getManagedPackagesSnapshot,
    () => SERVER_SNAPSHOT
  );
}

export function getActiveQuestionPackages(): QuestionPackage[] {
  const all = getManagedPackagesSnapshot().filter((p) => p.enabled);
  const list = all.length > 0 ? all : getManagedPackagesSnapshot();
  return list.map(toQuestionPackage);
}

export function getManagedPackageById(id?: string): QuestionPackage {
  const all = getManagedPackagesSnapshot();
  const found = all.find((p) => p.id === id) ?? all[0];
  return toQuestionPackage(found);
}

export function getAllManagedQuestions(): Question[] {
  const seen = new Set<string>();
  const result: Question[] = [];
  for (const pkg of getManagedPackagesSnapshot()) {
    for (const q of pkg.questions) {
      if (!seen.has(q.id)) {
        seen.add(q.id);
        result.push(q);
      }
    }
  }
  return result;
}

export function hydratePackagesFromRemote(
  dbPackages: DbPackageRow[],
  dbQuestions: DbQuestionRow[]
): void {
  if (!isBrowser() || dbPackages.length === 0) return;

  const builtInMap = new Map(QUESTION_PACKAGES.map((p) => [p.id, p]));
  const questionsByPkg = new Map<string, DbQuestionRow[]>();
  for (const row of dbQuestions) {
    const list = questionsByPkg.get(row.package_id) ?? [];
    list.push(row);
    questionsByPkg.set(row.package_id, list);
  }
  for (const list of questionsByPkg.values()) {
    list.sort((a, b) => a.position - b.position);
  }

  const overrides: PackageStoreState["overrides"] = {};
  const customPackages: PackageStoreState["customPackages"] = [];

  for (const pkgRow of dbPackages) {
    const pkgQuestions = (questionsByPkg.get(pkgRow.id) ?? []).map(fromDbQuestionRow);
    const builtIn = builtInMap.get(pkgRow.id);
    if (builtIn && !pkgRow.is_custom) {
      if (pkgRow.is_paid && pkgQuestions.length === 0) {
        overrides[pkgRow.id] = {
          name: pkgRow.name,
          description: pkgRow.description,
          enabled: pkgRow.enabled,
        };
      } else {
        const remoteIds = new Set(pkgQuestions.map((q) => q.id));
        const baseIds = new Set(builtIn.questions.map((q) => q.id));
        const removedQuestionIds = builtIn.questions
          .filter((q) => !remoteIds.has(q.id))
          .map((q) => q.id);
        const extraQuestions = pkgQuestions.filter((q) => !baseIds.has(q.id));
        overrides[pkgRow.id] = {
          name: pkgRow.name,
          description: pkgRow.description,
          enabled: pkgRow.enabled,
          ...(removedQuestionIds.length > 0 ? { removedQuestionIds } : {}),
          ...(extraQuestions.length > 0 ? { extraQuestions } : {}),
        };
      }
    } else {
      customPackages.push({
        id: pkgRow.id,
        name: pkgRow.name,
        description: pkgRow.description,
        enabled: pkgRow.enabled,
        questions: pkgQuestions,
      });
    }
  }

  commitState({ overrides, customPackages });
}

export function createCustomPackage(input: {
  name: string;
  description: string;
}): string {
  const state = readState();
  const id = `paket-custom-${Date.now().toString(36)}`;
  const name = input.name.trim();
  const description = input.description.trim();
  const next: PackageStoreState = {
    ...state,
    customPackages: [
      ...state.customPackages,
      {
        id,
        name,
        description,
        enabled: true,
        questions: [],
      },
    ],
  };
  commitState(next);

  const sb = getSupabaseClient();
  if (sb) {
    const p = runSupabaseWrite(
      "package:create",
      sb.from("packages").upsert({
        id,
        name,
        description,
        enabled: true,
        is_custom: true,
        is_paid: false,
        sort_order: 100 + next.customPackages.length,
      })
    );
    pendingPackageCreates.set(id, p);
    void p.finally(() => {
      if (pendingPackageCreates.get(id) === p) {
        pendingPackageCreates.delete(id);
      }
    });
  }

  return id;
}

export function updatePackageMeta(
  id: string,
  patch: { name?: string; description?: string; enabled?: boolean }
): void {
  const state = readState();
  const customIdx = state.customPackages.findIndex((p) => p.id === id);
  if (customIdx >= 0) {
    const updated = [...state.customPackages];
    updated[customIdx] = { ...updated[customIdx], ...patch };
    commitState({ ...state, customPackages: updated });
  } else {
    const prevOv = state.overrides[id] ?? {};
    commitState({
      ...state,
      overrides: {
        ...state.overrides,
        [id]: { ...prevOv, ...patch },
      },
    });
  }

  const sb = getSupabaseClient();
  if (sb) {
    void runSupabaseWrite(
      "package:update",
      sb
        .from("packages")
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq("id", id)
    );
  }
}

export function deleteCustomPackage(id: string): void {
  const state = readState();
  commitState({
    ...state,
    customPackages: state.customPackages.filter((p) => p.id !== id),
  });

  const sb = getSupabaseClient();
  if (sb) {
    void runSupabaseWrite(
      "package:delete",
      sb.from("packages").delete().eq("id", id)
    );
  }
}

export const MAX_QUESTIONS_PER_PACKAGE = OFFICIAL_SKD_CONFIG.TOTAL_QUESTIONS;

export interface BatchInsertResult {
  added: number;
  skipped: number;
}

export function addQuestionToPackage(
  packageId: string,
  question: Question
): BatchInsertResult {
  return addQuestionsToPackage(packageId, [question]);
}

function ensureUniqueQuestions(
  existing: Question[],
  incoming: Question[]
): Question[] {
  const seen = new Set(existing.map((q) => q.id));
  const suffix = Date.now().toString(36);
  return incoming.map((q, idx) => {
    let nextId = q.id;
    if (seen.has(nextId)) {
      nextId = `${q.id}-${suffix}-${idx}`;
    }
    seen.add(nextId);
    return nextId === q.id ? q : { ...q, id: nextId };
  });
}

export function addQuestionsToPackage(
  packageId: string,
  questions: Question[]
): BatchInsertResult {
  if (questions.length === 0) return { added: 0, skipped: 0 };
  const state = readState();
  const customIdx = state.customPackages.findIndex((p) => p.id === packageId);
  if (customIdx >= 0) {
    const updated = [...state.customPackages];
    const startPos = updated[customIdx].questions.length;
    const remainingSlots = Math.max(0, MAX_QUESTIONS_PER_PACKAGE - startPos);
    if (remainingSlots === 0) {
      return { added: 0, skipped: questions.length };
    }
    const capped = questions.slice(0, remainingSlots);
    const uniqueIncoming = ensureUniqueQuestions(
      updated[customIdx].questions,
      capped
    );
    updated[customIdx] = {
      ...updated[customIdx],
      questions: [...updated[customIdx].questions, ...uniqueIncoming],
    };
    commitState({ ...state, customPackages: updated });
    void syncInsertQuestionsToSupabase(packageId, uniqueIncoming, startPos);
    return {
      added: uniqueIncoming.length,
      skipped: questions.length - uniqueIncoming.length,
    };
  }

  const prevOv = state.overrides[packageId] ?? {};
  const existing = getManagedPackageById(packageId).questions;
  const remainingSlots = Math.max(0, MAX_QUESTIONS_PER_PACKAGE - existing.length);
  if (remainingSlots === 0) {
    return { added: 0, skipped: questions.length };
  }
  const capped = questions.slice(0, remainingSlots);
  const uniqueIncoming = ensureUniqueQuestions(existing, capped);
  commitState({
    ...state,
    overrides: {
      ...state.overrides,
      [packageId]: {
        ...prevOv,
        extraQuestions: [...(prevOv.extraQuestions ?? []), ...uniqueIncoming],
      },
    },
  });
  void syncInsertQuestionsToSupabase(packageId, uniqueIncoming, existing.length);
  return {
    added: uniqueIncoming.length,
    skipped: questions.length - uniqueIncoming.length,
  };
}

export function copyQuestionsToPackage(
  targetPackageId: string,
  questionsToCopy: Question[]
): BatchInsertResult {
  const state = readState();
  const existingQuestions = getManagedPackageById(targetPackageId).questions;
  const remainingSlots = Math.max(
    0,
    MAX_QUESTIONS_PER_PACKAGE - existingQuestions.length
  );
  if (remainingSlots === 0) {
    return { added: 0, skipped: questionsToCopy.length };
  }
  const existingIds = new Set(existingQuestions.map((q) => q.id));
  const filtered = questionsToCopy.filter((q) => !existingIds.has(q.id));
  const capped = filtered.slice(0, remainingSlots);
  const cloned = capped.map((q) => ({
    ...q,
    id: `${targetPackageId}-${q.id}-${Math.random().toString(36).slice(2, 6)}`,
  }));
  if (cloned.length === 0) return { added: 0, skipped: questionsToCopy.length };

  const customIdx = state.customPackages.findIndex((p) => p.id === targetPackageId);
  if (customIdx >= 0) {
    const updated = [...state.customPackages];
    const startPos = updated[customIdx].questions.length;
    updated[customIdx] = {
      ...updated[customIdx],
      questions: [...updated[customIdx].questions, ...cloned],
    };
    commitState({ ...state, customPackages: updated });
    void syncInsertQuestionsToSupabase(targetPackageId, cloned, startPos);
    return {
      added: cloned.length,
      skipped: questionsToCopy.length - cloned.length,
    };
  }

  const prevOv = state.overrides[targetPackageId] ?? {};
  commitState({
    ...state,
    overrides: {
      ...state.overrides,
      [targetPackageId]: {
        ...prevOv,
        extraQuestions: [...(prevOv.extraQuestions ?? []), ...cloned],
      },
    },
  });
  void syncInsertQuestionsToSupabase(
    targetPackageId,
    cloned,
    existingQuestions.length
  );
  return {
    added: cloned.length,
    skipped: questionsToCopy.length - cloned.length,
  };
}

export function removeQuestionFromPackage(
  packageId: string,
  questionId: string
): void {
  const sb = getSupabaseClient();
  if (sb) {
    void runSupabaseWrite(
      "question:delete",
      sb
        .from("questions")
        .delete()
        .eq("package_id", packageId)
        .eq("id", questionId)
    );
  }

  const state = readState();
  const customIdx = state.customPackages.findIndex((p) => p.id === packageId);
  if (customIdx >= 0) {
    const updated = [...state.customPackages];
    updated[customIdx] = {
      ...updated[customIdx],
      questions: updated[customIdx].questions.filter((q) => q.id !== questionId),
    };
    commitState({ ...state, customPackages: updated });
    return;
  }

  const prevOv = state.overrides[packageId] ?? {};
  const wasExtra = (prevOv.extraQuestions ?? []).some((q) => q.id === questionId);
  if (wasExtra) {
    commitState({
      ...state,
      overrides: {
        ...state.overrides,
        [packageId]: {
          ...prevOv,
          extraQuestions: (prevOv.extraQuestions ?? []).filter(
            (q) => q.id !== questionId
          ),
        },
      },
    });
    return;
  }

  const removed = new Set(prevOv.removedQuestionIds ?? []);
  removed.add(questionId);
  commitState({
    ...state,
    overrides: {
      ...state.overrides,
      [packageId]: {
        ...prevOv,
        removedQuestionIds: Array.from(removed),
      },
    },
  });
}

export function resetPackageOverrides(): void {
  commitState(EMPTY_STATE);
}

export const SUBTEST_LABELS: Record<Subtest, string> = {
  TWK: "TWK",
  TIU: "TIU",
  TKP: "TKP",
};
