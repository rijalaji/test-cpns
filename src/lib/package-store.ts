"use client";

import { useSyncExternalStore } from "react";
import { QUESTION_PACKAGES } from "@/data/questions";
import { countPackageSubtests } from "@/lib/packages";
import { OFFICIAL_SKD_CONFIG } from "@/lib/scoring";
import { Question, QuestionPackage, Subtest } from "@/types/exam";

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

export function createCustomPackage(input: {
  name: string;
  description: string;
}): string {
  const state = readState();
  const id = `paket-custom-${Date.now().toString(36)}`;
  const next: PackageStoreState = {
    ...state,
    customPackages: [
      ...state.customPackages,
      {
        id,
        name: input.name.trim(),
        description: input.description.trim(),
        enabled: true,
        questions: [],
      },
    ],
  };
  commitState(next);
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
    return;
  }

  const prevOv = state.overrides[id] ?? {};
  commitState({
    ...state,
    overrides: {
      ...state.overrides,
      [id]: { ...prevOv, ...patch },
    },
  });
}

export function deleteCustomPackage(id: string): void {
  const state = readState();
  commitState({
    ...state,
    customPackages: state.customPackages.filter((p) => p.id !== id),
  });
}

export function addQuestionToPackage(packageId: string, question: Question): void {
  addQuestionsToPackage(packageId, [question]);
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
): void {
  if (questions.length === 0) return;
  const state = readState();
  const customIdx = state.customPackages.findIndex((p) => p.id === packageId);
  if (customIdx >= 0) {
    const updated = [...state.customPackages];
    const uniqueIncoming = ensureUniqueQuestions(
      updated[customIdx].questions,
      questions
    );
    updated[customIdx] = {
      ...updated[customIdx],
      questions: [...updated[customIdx].questions, ...uniqueIncoming],
    };
    commitState({ ...state, customPackages: updated });
    return;
  }

  const prevOv = state.overrides[packageId] ?? {};
  const uniqueIncoming = ensureUniqueQuestions(
    getManagedPackageById(packageId).questions,
    questions
  );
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
}

export function copyQuestionsToPackage(
  targetPackageId: string,
  questionsToCopy: Question[]
): void {
  const state = readState();
  const existingIds = new Set(
    getManagedPackageById(targetPackageId).questions.map((q) => q.id)
  );
  const cloned = questionsToCopy
    .filter((q) => !existingIds.has(q.id))
    .map((q) => ({
      ...q,
      id: `${targetPackageId}-${q.id}-${Math.random().toString(36).slice(2, 6)}`,
    }));
  if (cloned.length === 0) return;

  const customIdx = state.customPackages.findIndex((p) => p.id === targetPackageId);
  if (customIdx >= 0) {
    const updated = [...state.customPackages];
    updated[customIdx] = {
      ...updated[customIdx],
      questions: [...updated[customIdx].questions, ...cloned],
    };
    commitState({ ...state, customPackages: updated });
    return;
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
}

export function removeQuestionFromPackage(
  packageId: string,
  questionId: string
): void {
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
