export interface NationalRankEstimate {
  rank: number;
  totalParticipants: number;
  topPercentile: number;
  nationalAverage: number;
  deltaFromAverage: number;
}

/**
 * Estimates a simulated national rank and percentile for a full 110-question
 * SKD score (max 550) using a standard normal approximation (mean 315, SD 55).
 * Clearly labeled in the UI as an illustrative simulation.
 */
export function estimateNationalRank(totalScore: number): NationalRankEstimate {
  const totalParticipants = 10000;
  const nationalAverage = 315;
  const stdDev = 55;

  const z = (totalScore - nationalAverage) / stdDev;
  // Abramowitz & Stegun normal CDF approximation
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804014327 * Math.exp((-z * z) / 2);
  const p =
    d *
    t *
    (0.31938153 +
      t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  const cdf = z >= 0 ? 1 - p : p;

  const topFraction = Math.max(0.001, Math.min(0.999, 1 - cdf));
  const rank = Math.max(1, Math.min(totalParticipants, Math.round(topFraction * totalParticipants)));
  const topPercentile = Number((topFraction * 100).toFixed(1));

  return {
    rank,
    totalParticipants,
    topPercentile,
    nationalAverage,
    deltaFromAverage: totalScore - nationalAverage,
  };
}

export interface LeaderboardEntry {
  id: string;
  rank: number;
  name: string;
  twk: number;
  tiu: number;
  tkp: number;
  totalScore: number;
  passedPg: boolean;
  isCurrentUser?: boolean;
}

const SIMULATED_LEADERBOARD_POOL: Omit<LeaderboardEntry, "rank">[] = [
  { id: "sim-1", name: "Alya Putri", twk: 120, tiu: 155, tkp: 198, totalScore: 473, passedPg: true },
  { id: "sim-2", name: "Bagas Pratama", twk: 115, tiu: 145, tkp: 194, totalScore: 454, passedPg: true },
  { id: "sim-3", name: "Citra Lestari", twk: 110, tiu: 140, tkp: 191, totalScore: 441, passedPg: true },
  { id: "sim-4", name: "Dimas Saputra", twk: 100, tiu: 130, tkp: 186, totalScore: 416, passedPg: true },
  { id: "sim-5", name: "Eka Wijaya", twk: 95, tiu: 120, tkp: 182, totalScore: 397, passedPg: true },
  { id: "sim-6", name: "Farhan Hakim", twk: 85, tiu: 110, tkp: 176, totalScore: 371, passedPg: true },
  { id: "sim-7", name: "Gita Permata", twk: 75, tiu: 95, tkp: 170, totalScore: 340, passedPg: true },
  { id: "sim-8", name: "Hendra Kusuma", twk: 60, tiu: 85, tkp: 162, totalScore: 307, passedPg: false },
];

/**
 * Builds a simulated leaderboard sorted by SKD total score and official
 * BKN tie-breaker order (TKP -> TIU -> TWK). Marked as dummy data in the UI.
 */
export function buildSimulatedLeaderboard(params: {
  userName: string;
  twk: number;
  tiu: number;
  tkp: number;
  totalScore: number;
  passedPg: boolean;
}): LeaderboardEntry[] {
  const combined: Omit<LeaderboardEntry, "rank">[] = [
    ...SIMULATED_LEADERBOARD_POOL,
    {
      id: "current-user",
      name: params.userName || "Anda",
      twk: params.twk,
      tiu: params.tiu,
      tkp: params.tkp,
      totalScore: params.totalScore,
      passedPg: params.passedPg,
      isCurrentUser: true,
    },
  ];

  combined.sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    if (b.tkp !== a.tkp) return b.tkp - a.tkp;
    if (b.tiu !== a.tiu) return b.tiu - a.tiu;
    return b.twk - a.twk;
  });

  return combined.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));
}
