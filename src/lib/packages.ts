import { OFFICIAL_SKD_CONFIG } from "@/lib/scoring";
import { Question, QuestionPackage, Subtest } from "@/types/exam";

const SUBTEST_ORDER: Subtest[] = ["TWK", "TIU", "TKP"];

const SUBTEST_QUOTAS: Record<Subtest, number> = {
  TWK: OFFICIAL_SKD_CONFIG.TWK.count,
  TIU: OFFICIAL_SKD_CONFIG.TIU.count,
  TKP: OFFICIAL_SKD_CONFIG.TKP.count,
};

export interface PackageSeed {
  id: string;
  name: string;
  description: string;
  questions: Question[];
}

function orderBySubtest(questions: Question[]): Question[] {
  return SUBTEST_ORDER.flatMap((subtest) =>
    questions.filter((q) => q.subtest === subtest)
  );
}

export function countPackageSubtests(
  questions: Question[]
): Record<Subtest, number> {
  return {
    TWK: questions.filter((q) => q.subtest === "TWK").length,
    TIU: questions.filter((q) => q.subtest === "TIU").length,
    TKP: questions.filter((q) => q.subtest === "TKP").length,
  };
}

function isCompletePackage(questions: Question[]): boolean {
  const counts = countPackageSubtests(questions);
  return SUBTEST_ORDER.every((s) => counts[s] === SUBTEST_QUOTAS[s]);
}

function takeWithinQuota(pool: Question[]): {
  accepted: Question[];
  overflow: Question[];
} {
  const counts: Record<Subtest, number> = { TWK: 0, TIU: 0, TKP: 0 };
  const accepted: Question[] = [];
  const overflow: Question[] = [];

  for (const q of pool) {
    if (counts[q.subtest] < SUBTEST_QUOTAS[q.subtest]) {
      accepted.push(q);
      counts[q.subtest] += 1;
    } else {
      overflow.push(q);
    }
  }
  return { accepted, overflow };
}

/**
 * Splits question seeds into SKD packages enforcing the official 30 TWK,
 * 35 TIU, and 45 TKP limits per package, spilling excess into Paket B/C/etc.
 */
export function buildQuestionPackages(seeds: PackageSeed[]): QuestionPackage[] {
  const packages: QuestionPackage[] = [];
  let carryover: Question[] = [];

  for (const seed of seeds) {
    const combined = [...carryover, ...seed.questions];
    const { accepted, overflow } = takeWithinQuota(combined);
    const ordered = orderBySubtest(accepted);
    packages.push({
      id: seed.id,
      name: seed.name,
      description: seed.description,
      isCompleteSkd: isCompletePackage(ordered),
      questions: ordered,
    });
    carryover = overflow;
  }

  let extraIndex = packages.length;
  while (carryover.length > 0) {
    const letter = String.fromCharCode(65 + extraIndex);
    const { accepted, overflow } = takeWithinQuota(carryover);
    const ordered = orderBySubtest(accepted);
    packages.push({
      id: `paket-${letter.toLowerCase()}`,
      name: `Paket ${letter}`,
      description: `Paket lanjutan berisi ${ordered.length} soal sesuai kuota SKD.`,
      isCompleteSkd: isCompletePackage(ordered),
      questions: ordered,
    });
    carryover = overflow;
    extraIndex += 1;
  }

  return packages;
}
