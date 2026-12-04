import type { OptionLabel, Question, QuestionOption, Subtest } from "@/types/exam";

const OPTION_LABELS: OptionLabel[] = ["A", "B", "C", "D", "E"];

export interface ParseResult {
  questions: Question[];
  matchedAnswerKeys: number;
  warnings: string[];
}

function detectSubtestFromHeading(line: string): Subtest | null {
  const lower = line.toLowerCase();
  if (
    lower.includes("tes wawasan kebangsaan") ||
    /\bbagian\b.*\btwk\b/.test(lower) ||
    /^twk\b/.test(lower.trim())
  ) {
    return "TWK";
  }
  if (
    lower.includes("tes intelegensia") ||
    lower.includes("tes intelegensi") ||
    lower.includes("tes inteligensi") ||
    /\bbagian\b.*\btiu\b/.test(lower) ||
    /^tiu\b/.test(lower.trim())
  ) {
    return "TIU";
  }
  if (
    lower.includes("tes karakteristik pribadi") ||
    /\bbagian\b.*\btkp\b/.test(lower) ||
    /^tkp\b/.test(lower.trim())
  ) {
    return "TKP";
  }
  return null;
}

function normalizeDifficulty(raw?: string): "Mudah" | "Sedang" | "HOTS" {
  const lower = (raw ?? "").toLowerCase();
  if (lower.includes("mudah")) return "Mudah";
  if (lower.includes("sulit") || lower.includes("hots")) return "HOTS";
  return "Sedang";
}

function isPageNoise(line: string): boolean {
  const t = line.trim();
  if (!t) return false;
  if (/^Halaman\s+\d+\s+dari\s+\d+$/i.test(t)) return true;
  if (/^SOALCPNS\s*-\s*Paket/i.test(t)) return true;
  if (/^\d+_\d+_\d+\s+Arsip\s+Latihan/i.test(t)) return true;
  if (/^[A-E]\.\s*$/.test(t)) return true; // detached option markers from WeasyPrint PDFs
  return false;
}

function buildOptionsFromTexts(
  texts: string[],
  subtest: Subtest,
  bestLabel: OptionLabel,
  tkpScores?: Partial<Record<OptionLabel, number>>
): QuestionOption[] {
  const bestIndex = OPTION_LABELS.indexOf(bestLabel);
  return OPTION_LABELS.map((label, idx) => {
    const text = (texts[idx] ?? `Opsi ${label}`).trim();
    if (subtest === "TKP") {
      if (tkpScores && typeof tkpScores[label] === "number") {
        return { label, text, score: tkpScores[label]! };
      }
      // Assign distinct 5..1 scores with bestLabel = 5
      const offset = (idx - (bestIndex >= 0 ? bestIndex : 0) + 5) % 5;
      return { label, text, score: 5 - offset };
    }
    return { label, text, score: label === bestLabel ? 5 : 0 };
  });
}

/**
 * Parses CPNS question text extracted from PDFs (supports 01_Arsip, 28_29_30_Arsip,
 * Paket_TRYOUT, and standard numbered A-E + Kunci Jawaban text).
 */
export function parseQuestionsFromText(
  rawText: string,
  defaultSubtest: Subtest = "TWK"
): ParseResult {
  const warnings: string[] = [];
  const rawLines = rawText
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => !isPageNoise(l));

  // Locate standalone Kunci Jawaban section in the latter half of document (avoid cover TOC lines)
  let keySectionIndex = -1;
  const minKeySearchIdx = Math.floor(rawLines.length * 0.45);
  for (let i = rawLines.length - 1; i >= minKeySearchIdx; i--) {
    if (
      rawLines[i].length < 75 &&
      /^(kunci\s+jawaban\b|pembahasan\s*(?:dan|&)\s*kunci\s+jawaban\b)/i.test(
        rawLines[i]
      )
    ) {
      keySectionIndex = i;
      break;
    }
  }
  const bodyLines =
    keySectionIndex >= 0 ? rawLines.slice(0, keySectionIndex) : rawLines;
  const keyLines = keySectionIndex >= 0 ? rawLines.slice(keySectionIndex + 1) : [];

  // Parse answer key map from bottom section: e.g. "1. A", "2) C", "12. B"
  const answerKeyMap = new Map<number, OptionLabel>();
  for (const line of keyLines) {
    const matches = line.matchAll(/\b(\d{1,3})[.)\s:]+([A-E])\b/g);
    for (const m of matches) {
      const num = Number(m[1]);
      const ans = m[2] as OptionLabel;
      if (num > 0 && num <= 500) {
        answerKeyMap.set(num, ans);
      }
    }
  }

  interface DraftQuestion {
    num: number;
    subtest: Subtest;
    topic: string;
    difficulty: "Mudah" | "Sedang" | "HOTS";
    stemLines: string[];
    explicitOptions: Partial<Record<OptionLabel, string>>;
    unprefixedLines: string[];
    inlineKey?: OptionLabel;
    explanation?: string;
    inExplanation?: boolean;
  }

  const drafts: DraftQuestion[] = [];
  let currentSubtest: Subtest = defaultSubtest;
  let current: DraftQuestion | null = null;
  let lastOptionLabel: OptionLabel | null = null;

  const flushCurrent = () => {
    if (current) {
      drafts.push(current);
      current = null;
      lastOptionLabel = null;
    }
  };

  for (const line of bodyLines) {
    if (!line) continue;

    const detected = detectSubtestFromHeading(line);
    if (detected && line.length < 90) {
      currentSubtest = detected;
      continue;
    }

    // Pattern A: "Soal 2 Integritas & Anti-Korupsi Sedang"
    const soalMetaMatch = line.match(
      /^Soal\s+(\d{1,3})\s+(.+?)\s+(Mudah|Sedang|Sulit|HOTS)$/i
    );
    if (soalMetaMatch) {
      flushCurrent();
      current = {
        num: Number(soalMetaMatch[1]),
        subtest: currentSubtest,
        topic: soalMetaMatch[2].trim(),
        difficulty: normalizeDifficulty(soalMetaMatch[3]),
        stemLines: [],
        explicitOptions: {},
        unprefixedLines: [],
      };
      continue;
    }

    // Pattern B: "1. Pertanyaan..." (avoid matching dates/decimals or short key lines)
    const numberedMatch = line.match(/^(\d{1,3})\.\s+(.{8,})$/);
    if (numberedMatch) {
      flushCurrent();
      current = {
        num: Number(numberedMatch[1]),
        subtest: currentSubtest,
        topic:
          currentSubtest === "TWK"
            ? "Wawasan Kebangsaan"
            : currentSubtest === "TIU"
            ? "Penalaran Umum"
            : "Karakteristik Pribadi",
        difficulty: "Sedang",
        stemLines: [numberedMatch[2].trim()],
        explicitOptions: {},
        unprefixedLines: [],
      };
      continue;
    }

    if (!current) continue;

    // Inline Kunci / Jawaban
    const inlineKeyMatch = line.match(
      /^(?:kunci(?:\s+jawaban)?|jawaban)\s*[:\-]\s*([A-E])\b/i
    );
    if (inlineKeyMatch) {
      current.inlineKey = inlineKeyMatch[1].toUpperCase() as OptionLabel;
      lastOptionLabel = null;
      continue;
    }

    // Inline Pembahasan
    const explMatch = line.match(/^pembahasan\s*[:\-]\s*(.*)$/i);
    if (explMatch) {
      current.inExplanation = true;
      current.explanation = explMatch[1].trim();
      lastOptionLabel = null;
      continue;
    }

    if (current.inExplanation) {
      current.explanation = `${current.explanation ?? ""} ${line}`.trim();
      continue;
    }

    // Explicit Option: "A. ..." or "A) ..."
    const optMatch = line.match(/^([A-E])[.)]\s+(.+)$/);
    if (optMatch) {
      const lbl = optMatch[1] as OptionLabel;
      current.explicitOptions[lbl] = optMatch[2].trim();
      lastOptionLabel = lbl;
      continue;
    }

    // Continuation of an explicit option
    if (lastOptionLabel) {
      current.explicitOptions[lastOptionLabel] = `${
        current.explicitOptions[lastOptionLabel] ?? ""
      } ${line}`.trim();
      continue;
    }

    // Check if stem already ended (e.g., ends with '...' or '?' or ':') and unprefixed lines follow (01_Arsip PDF layout)
    const stemJoined = current.stemLines.join(" ");
    const stemLooksComplete =
      current.stemLines.length > 0 && /(\.\.\.|…|\?|:)\s*$/.test(stemJoined);

    if (stemLooksComplete) {
      current.unprefixedLines.push(line);
    } else {
      current.stemLines.push(line);
    }
  }
  flushCurrent();

  const questions: Question[] = [];
  let matchedAnswerKeys = 0;
  const stamp = Date.now().toString(36);

  for (let i = 0; i < drafts.length; i++) {
    const d = drafts[i];
    const prompt = d.stemLines.join(" ").trim();
    if (!prompt) continue;

    let optionTexts: string[] = [];
    const hasExplicitAll = OPTION_LABELS.every((l) => Boolean(d.explicitOptions[l]));
    if (hasExplicitAll) {
      optionTexts = OPTION_LABELS.map((l) => d.explicitOptions[l]!);
    } else if (d.unprefixedLines.length >= 5) {
      // Take the last 5 lines as options A-E if there are extra wrapped lines, or first 5
      optionTexts = d.unprefixedLines.slice(0, 5);
    } else if (Object.keys(d.explicitOptions).length >= 3) {
      optionTexts = OPTION_LABELS.map(
        (l) => d.explicitOptions[l] ?? `Opsi ${l}`
      );
    } else {
      continue; // Not enough options detected
    }

    const mappedKey = d.inlineKey ?? answerKeyMap.get(d.num);
    if (mappedKey) matchedAnswerKeys += 1;
    const bestLabel: OptionLabel = mappedKey ?? "A";

    questions.push({
      id: `imp-${d.subtest.toLowerCase()}-${stamp}-${i + 1}`,
      subtest: d.subtest,
      topic: d.topic,
      difficulty: d.difficulty,
      prompt,
      options: buildOptionsFromTexts(optionTexts, d.subtest, bestLabel),
      explanation:
        d.explanation ||
        (mappedKey
          ? `Kunci jawaban berdasarkan arsip/impor: Opsi ${bestLabel}.`
          : "Kunci jawaban belum terdeteksi dari teks; disetel default ke Opsi A (dapat disesuaikan)."),
    });
  }

  if (questions.length === 0) {
    warnings.push(
      "Tidak ada butir soal bernomor + 5 opsi A–E yang berhasil dideteksi. Pastikan format sesuai contoh."
    );
  } else if (matchedAnswerKeys < questions.length) {
    warnings.push(
      `${questions.length - matchedAnswerKeys} dari ${questions.length} soal tidak memiliki kunci jawaban terdeteksi (sementara disetel ke Opsi A).`
    );
  }

  return { questions, matchedAnswerKeys, warnings };
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeNumericQuestion(
  id: string,
  topic: string,
  difficulty: "Mudah" | "Sedang" | "HOTS",
  prompt: string,
  correctValue: string,
  distractors: string[],
  explanation: string
): Question {
  const uniquePool = Array.from(new Set([correctValue, ...distractors])).slice(0, 5);
  while (uniquePool.length < 5) {
    uniquePool.push(`${Number.parseInt(correctValue, 10) + uniquePool.length * 3 || uniquePool.length + 10}`);
  }
  const mixed = shuffle(uniquePool);
  return {
    id,
    subtest: "TIU",
    topic,
    difficulty,
    prompt,
    options: OPTION_LABELS.map((label, idx) => ({
      label,
      text: mixed[idx],
      score: mixed[idx] === correctValue ? 5 : 0,
    })),
    explanation,
  };
}

function generateAlgorithmicTiuBatch(count: number, stamp: string): Question[] {
  const out: Question[] = [];
  for (let i = 0; i < count; i++) {
    const kind = i % 4;
    const qId = `gen-tiu-${stamp}-${i + 1}`;

    if (kind === 0) {
      // Deret bertingkat / aritmatika
      const start = randInt(4, 22);
      const step = randInt(3, 9);
      const delta = randInt(2, 5);
      const seq = [start];
      let curStep = step;
      for (let k = 0; k < 5; k++) {
        seq.push(seq[seq.length - 1] + curStep);
        curStep += delta;
      }
      const ans = seq[5];
      const shown = seq.slice(0, 5).join(", ");
      out.push(
        makeNumericQuestion(
          qId,
          "Deret Angka",
          "Sedang",
          `Tentukan bilangan berikutnya pada deret: ${shown}, ...`,
          String(ans),
          [String(ans - 2), String(ans + 2), String(ans + delta), String(ans - delta)],
          `Pola selisih antar suku bertambah +${delta} setiap langkah (mulai dari +${step}). Maka suku ke-6 = ${seq[4]} + ${curStep - delta} = ${ans}.`
        )
      );
    } else if (kind === 1) {
      // Berhitung persentase cepat
      const pctChoices = [15, 20, 25, 30, 40, 60];
      const pct = pctChoices[randInt(0, pctChoices.length - 1)];
      const base = randInt(4, 18) * 20;
      const add = randInt(15, 95);
      const ans = (pct / 100) * base + add;
      out.push(
        makeNumericQuestion(
          qId,
          "Berhitung Cepat",
          "Mudah",
          `Hasil dari ${pct}% × ${base} + ${add} adalah...`,
          String(ans),
          [String(ans - 10), String(ans + 10), String(ans + 5), String(ans - 5)],
          `${pct}% × ${base} = ${(pct / 100) * base}, kemudian ditambah ${add} menghasilkan ${ans}.`
        )
      );
    } else if (kind === 2) {
      // Soal cerita pekerja (perbandingan berbalik nilai)
      const workers = [6, 8, 10, 12, 15][randInt(0, 4)];
      const days = [10, 12, 16, 20, 24][randInt(0, 4)];
      const totalWorkload = workers * days;
      const targetDays = [4, 5, 6, 8, 10].find(
        (d) => d < days && totalWorkload % d === 0 && totalWorkload / d > workers
      );
      if (targetDays) {
        const needed = totalWorkload / targetDays;
        const extra = needed - workers;
        out.push(
          makeNumericQuestion(
            qId,
            "Soal Cerita Numerik",
            "HOTS",
            `Suatu pekerjaan digitalisasi arsip dapat diselesaikan oleh ${workers} orang dalam waktu ${days} hari. Jika pekerjaan harus selesai dalam ${targetDays} hari, berapa tambahan pekerja yang diperlukan?`,
            `${extra} orang`,
            [`${extra + 2} orang`, `${Math.max(1, extra - 2)} orang`, `${needed} orang`, `${extra + 4} orang`],
            `Total beban kerja = ${workers} × ${days} = ${totalWorkload} hari-orang. Untuk selesai dalam ${targetDays} hari dibutuhkan ${totalWorkload} / ${targetDays} = ${needed} orang, sehingga tambahan pekerja = ${needed} - ${workers} = ${extra} orang.`
          )
        );
      } else {
        // Fallback: rata-rata gabungan
        const a = randInt(70, 82);
        const b = randInt(84, 96);
        const avg = (a * 10 + b * 10) / 20;
        out.push(
          makeNumericQuestion(
            qId,
            "Soal Cerita Numerik",
            "Sedang",
            `Rata-rata nilai 10 peserta sesi pagi adalah ${a}, sedangkan rata-rata nilai 10 peserta sesi siang adalah ${b}. Rata-rata gabungan seluruh 20 peserta adalah...`,
            String(avg),
            [String(avg - 2), String(avg + 2), String(avg - 1), String(avg + 3)],
            `Rata-rata gabungan = (10×${a} + 10×${b}) / 20 = ${avg}.`
          )
        );
      }
    } else {
      // Kecepatan & jarak
      const speed = randInt(4, 9) * 10; // 40..90 km/jam
      const hours = randInt(2, 5);
      const dist = speed * hours;
      out.push(
        makeNumericQuestion(
          qId,
          "Soal Cerita Numerik",
          "Sedang",
          `Sebuah kendaraan dinas menempuh jarak ${dist} km dengan kecepatan rata-rata ${speed} km/jam. Jika berangkat pukul 07.30 tanpa berhenti, kendaraan tiba pada pukul...`,
          `${String(7 + hours).padStart(2, "0")}.30`,
          [
            `${String(7 + hours - 1).padStart(2, "0")}.30`,
            `${String(7 + hours + 1).padStart(2, "0")}.00`,
            `${String(7 + hours).padStart(2, "0")}.00`,
            `${String(7 + hours + 1).padStart(2, "0")}.30`,
          ],
          `Waktu tempuh = jarak / kecepatan = ${dist} / ${speed} = ${hours} jam. Berangkat 07.30 + ${hours} jam = pukul ${String(7 + hours).padStart(2, "0")}.30.`
        )
      );
    }
  }
  return out;
}

/**
 * Generates a ready-to-use batch of CPNS questions matching official SKD PDF structure:
 * algorithmic fresh TIU math/logic questions + curated non-duplicate TWK/TIU/TKP sampling.
 */
export function generateStandardQuestions(params: {
  twkCount: number;
  tiuCount: number;
  tkpCount: number;
  bankPool: Question[];
}): Question[] {
  const stamp = Date.now().toString(36);
  const pickFromBank = (subtest: Subtest, count: number): Question[] => {
    const pool = shuffle(params.bankPool.filter((q) => q.subtest === subtest));
    const chosen: Question[] = [];
    for (let i = 0; i < count; i++) {
      if (pool.length === 0) break;
      const src = pool[i % pool.length];
      chosen.push({
        ...src,
        id: `gen-${subtest.toLowerCase()}-${stamp}-${i + 1}`,
      });
    }
    return chosen;
  };

  const twk = pickFromBank("TWK", params.twkCount);

  // Half algorithmic fresh math/series TIU + half verbal/figural/analytical from bank
  const algoTiuCount = Math.ceil(params.tiuCount * 0.5);
  const bankTiuCount = Math.max(0, params.tiuCount - algoTiuCount);
  const tiu = [
    ...generateAlgorithmicTiuBatch(algoTiuCount, stamp),
    ...pickFromBank("TIU", bankTiuCount),
  ];

  const tkp = pickFromBank("TKP", params.tkpCount);

  return [...twk, ...tiu, ...tkp];
}

export const AI_PDF_FORMAT_PROMPT = `Buatkan 30 soal latihan SKD CPNS 2026 standar BKN (10 TWK, 10 TIU, 10 TKP) dalam format teks berikut agar siap diimpor langsung:

Bagian 1: Tes Wawasan Kebangsaan (TWK)
1. Tulis pertanyaan di sini...
A. Pilihan A
B. Pilihan B
C. Pilihan C
D. Pilihan D
E. Pilihan E

(lanjutkan nomor 2 sampai 10, lalu Bagian 2: Tes Intelegensia Umum (TIU), lalu Bagian 3: Tes Karakteristik Pribadi (TKP))

Di paling bawah sertakan daftar kunci jawaban:
Kunci Jawaban
1. B
2. C
...`;
