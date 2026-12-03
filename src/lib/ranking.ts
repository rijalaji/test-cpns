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
