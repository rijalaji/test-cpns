import {
  ExamEvaluation,
  ExamSession,
  Question,
  Subtest,
  SubtestScore,
  TopicStat,
} from "@/types/exam";

export const OFFICIAL_SKD_CONFIG = {
  TWK: { count: 30, maxScore: 150, passingGrade: 65, label: "Tes Wawasan Kebangsaan" },
  TIU: { count: 35, maxScore: 175, passingGrade: 80, label: "Tes Intelegensia Umum" },
  TKP: { count: 45, maxScore: 225, passingGrade: 166, label: "Tes Karakteristik Pribadi" },
  TOTAL_QUESTIONS: 110,
  DURATION_MINUTES: 100,
  MAX_TOTAL_SCORE: 550,
} as const;

export const SUBTEST_COLORS: Record<Subtest, string> = {
  TWK: "orange",
  TIU: "blue",
  TKP: "green",
};

export const SUBTEST_HEX: Record<Subtest, { light: string; dark: string }> = {
  TWK: { light: "#c65205", dark: "#fb923c" },
  TIU: { light: "#2d4f6c", dark: "#7db0d8" },
  TKP: { light: "#2f5e41", dark: "#6ee7b7" },
};

/**
 * Computes proportional passing grade when running a mini-tryout
 * with fewer questions than the official 110-question CAT BKN format.
 */
export function getPassingGradeForCount(subtest: Subtest, questionCount: number): number {
  if (questionCount === 0) return 0;
  const official = OFFICIAL_SKD_CONFIG[subtest];
  if (questionCount >= official.count) {
    return official.passingGrade;
  }
  const maxPossible = questionCount * 5;
  return Math.ceil((official.passingGrade / official.maxScore) * maxPossible);
}

export function evaluateSession(
  session: ExamSession,
  allQuestions: Question[]
): ExamEvaluation {
  const questionMap = new Map(allQuestions.map((q) => [q.id, q]));
  const sessionQuestions = session.questionIds
    .map((id) => questionMap.get(id))
    .filter((q): q is Question => Boolean(q));

  const subtests: Subtest[] = ["TWK", "TIU", "TKP"];
  const subtestScores = {} as Record<Subtest, SubtestScore>;

  const topicMap = new Map<
    string,
    { topic: string; subtest: Subtest; earned: number; max: number; count: number }
  >();

  for (const subtest of subtests) {
    const qs = sessionQuestions.filter((q) => q.subtest === subtest);
    let score = 0;
    let answeredCount = 0;
    let optimalCount = 0;

    for (const q of qs) {
      const selectedLabel = session.answers[q.id];
      const maxQScore = 5;
      let earned = 0;

      if (selectedLabel) {
        answeredCount += 1;
        const opt = q.options.find((o) => o.label === selectedLabel);
        earned = opt ? opt.score : 0;
        score += earned;
        if (earned === 5) {
          optimalCount += 1;
        }
      }

      const key = `${q.subtest}::${q.topic}`;
      const existing = topicMap.get(key) ?? {
        topic: q.topic,
        subtest: q.subtest,
        earned: 0,
        max: 0,
        count: 0,
      };
      existing.earned += earned;
      existing.max += maxQScore;
      existing.count += 1;
      topicMap.set(key, existing);
    }

    const maxScore = qs.length * 5;
    const passingGrade = getPassingGradeForCount(subtest, qs.length);
    const passed = qs.length === 0 ? true : score >= passingGrade;

    subtestScores[subtest] = {
      subtest,
      score,
      maxScore,
      passingGrade,
      passed,
      answeredCount,
      totalCount: qs.length,
      optimalCount,
    };
  }

  const totalScore =
    subtestScores.TWK.score + subtestScores.TIU.score + subtestScores.TKP.score;
  const maxTotalScore =
    subtestScores.TWK.maxScore +
    subtestScores.TIU.maxScore +
    subtestScores.TKP.maxScore;

  const activeSubtests = subtests.filter((s) => subtestScores[s].totalCount > 0);
  const passedAllPassingGrades = activeSubtests.every(
    (s) => subtestScores[s].passed
  );

  const topicStats: TopicStat[] = Array.from(topicMap.values())
    .map((item) => ({
      topic: item.topic,
      subtest: item.subtest,
      earnedScore: item.earned,
      maxScore: item.max,
      totalQuestions: item.count,
      percentage: item.max > 0 ? Math.round((item.earned / item.max) * 100) : 0,
    }))
    .sort((a, b) => a.percentage - b.percentage);

  const durationUsedSeconds =
    session.durationSeconds > 0
      ? Math.max(0, session.durationSeconds - session.remainingSeconds)
      : session.finishedAt
      ? Math.max(0, Math.round((session.finishedAt - session.startedAt) / 1000))
      : 0;

  return {
    sessionId: session.id,
    title: session.title,
    mode: session.mode,
    completedAt: session.finishedAt ?? Date.now(),
    durationUsedSeconds,
    subtestScores,
    totalScore,
    maxTotalScore,
    passedAllPassingGrades,
    topicStats,
  };
}

export function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;

  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}
