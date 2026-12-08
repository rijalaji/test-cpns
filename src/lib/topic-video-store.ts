"use client";

import { useSyncExternalStore } from "react";
import { getSupabaseClient, runSupabaseWrite } from "@/lib/supabase";
import { Subtest } from "@/types/exam";

export interface TopicVideo {
  id: string;
  subtest: Subtest;
  topic: string;
  channelName: string;
  videoTitle: string;
  youtubeId: string;
  startSeconds: number;
}

export interface DbTopicVideoRow {
  id: string;
  subtest: Subtest;
  topic: string;
  channel_name: string;
  video_title: string;
  youtube_id: string;
  start_seconds: number;
}

const DEFAULT_TOPIC_VIDEOS: TopicVideo[] = [
  {
    id: "vid-tiu-analogi",
    subtest: "TIU",
    topic: "Verbal - Analogi",
    channelName: "Privat Al Faiz",
    videoTitle: "Latihan Soal Analogi Kata & Kalimat TIU CPNS",
    youtubeId: "7At7q5jJsL0",
    startSeconds: 0,
  },
  {
    id: "vid-tiu-silogisme",
    subtest: "TIU",
    topic: "Verbal - Silogisme",
    channelName: "Privat Al Faiz",
    videoTitle: "Pembahasan Soal TIU Silogisme & Penarikan Simpulan",
    youtubeId: "WXBGpt4WI1g",
    startSeconds: 0,
  },
  {
    id: "vid-tiu-deret",
    subtest: "TIU",
    topic: "Deret Angka",
    channelName: "Privat Al Faiz",
    videoTitle: "Deret Angka CPNS Terbaru & SKD Kedinasan",
    youtubeId: "a05clCiXGH8",
    startSeconds: 0,
  },
  {
    id: "vid-tiu-perbandingan",
    subtest: "TIU",
    topic: "Perbandingan Kuantitatif",
    channelName: "Privat Al Faiz",
    videoTitle: "Perbandingan Senilai, Berbalik Nilai & Kuantitatif",
    youtubeId: "Q_VQbDra88U",
    startSeconds: 0,
  },
  {
    id: "vid-tiu-cerita",
    subtest: "TIU",
    topic: "Soal Cerita Numerik",
    channelName: "Privat Al Faiz",
    videoTitle: "Pembahasan Soal Cerita Numerik TIU CPNS",
    youtubeId: "X1YidrjtAHs",
    startSeconds: 0,
  },
  {
    id: "vid-tiu-hitung",
    subtest: "TIU",
    topic: "Berhitung Cepat",
    channelName: "Sang Tutor",
    videoTitle: "Trik Cepat Operasi Hitung & Pecahan TIU",
    youtubeId: "3Chh1hzYi2Y",
    startSeconds: 0,
  },
  {
    id: "vid-twk-pilar",
    subtest: "TWK",
    topic: "Pilar Negara",
    channelName: "Viracun",
    videoTitle: "Kupas Tuntas TWK Pilar Negara & UUD 1945",
    youtubeId: "HdALywMrGmM",
    startSeconds: 0,
  },
  {
    id: "vid-twk-integritas",
    subtest: "TWK",
    topic: "Integritas",
    channelName: "Sang Tutor",
    videoTitle: "Trik Eliminasi Jawaban TWK Topik Integritas",
    youtubeId: "YQPFsyYYS9I",
    startSeconds: 0,
  },
  {
    id: "vid-twk-bahasa",
    subtest: "TWK",
    topic: "Bahasa Indonesia",
    channelName: "Sang Tutor",
    videoTitle: "Soal TWK Bahasa Indonesia HOTS Sering Keluar",
    youtubeId: "jHMHnoQ7lT4",
    startSeconds: 0,
  },
  {
    id: "vid-twk-nasionalisme",
    subtest: "TWK",
    topic: "Nasionalisme",
    channelName: "Dhedi R Ghazali",
    videoTitle: "TWK Focus: Pancasila & Nasionalisme",
    youtubeId: "jkE98cDj2z8",
    startSeconds: 0,
  },
  {
    id: "vid-twk-belanegara",
    subtest: "TWK",
    topic: "Bela Negara",
    channelName: "Dhedi R Ghazali",
    videoTitle: "Pembahasan Soal TWK HOTS Penuh Jebakan",
    youtubeId: "SMhR7pELWvw",
    startSeconds: 0,
  },
  {
    id: "vid-tkp-pelayanan",
    subtest: "TKP",
    topic: "Pelayanan Publik",
    channelName: "Fandi AP",
    videoTitle: "Seri TKP Pelayanan Publik & Strategi Skor 200+",
    youtubeId: "-bsj_uJBNgU",
    startSeconds: 0,
  },
  {
    id: "vid-tkp-jejaring",
    subtest: "TKP",
    topic: "Jejaring Kerja",
    channelName: "Sang Tutor",
    videoTitle: "Trik Menjawab Soal TKP Jejaring Kerja",
    youtubeId: "yaoiOEv1zwM",
    startSeconds: 0,
  },
  {
    id: "vid-tkp-strategi",
    subtest: "TKP",
    topic: "Profesionalisme",
    channelName: "Fandi AP",
    videoTitle: "Panduan Pola Pikir Skor TKP 200++",
    youtubeId: "Gm9m3DJbCPM",
    startSeconds: 0,
  },
];

let cachedVideos: TopicVideo[] = DEFAULT_TOPIC_VIDEOS;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((fn) => fn());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): TopicVideo[] {
  return cachedVideos;
}

export function useTopicVideos(): TopicVideo[] {
  return useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => DEFAULT_TOPIC_VIDEOS
  );
}

export function hydrateTopicVideosFromRemote(rows: DbTopicVideoRow[]): void {
  if (!Array.isArray(rows) || rows.length === 0) return;
  cachedVideos = rows.map((r) => ({
    id: r.id,
    subtest: r.subtest,
    topic: r.topic,
    channelName: r.channel_name,
    videoTitle: r.video_title,
    youtubeId: r.youtube_id,
    startSeconds: Number(r.start_seconds ?? 0),
  }));
  notify();
}

export function extractYoutubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed);
    if (url.hostname.includes("youtu.be")) {
      const id = url.pathname.replace("/", "").slice(0, 11);
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    const v = url.searchParams.get("v");
    if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
    const parts = url.pathname.split("/").filter(Boolean);
    const embedIdx = parts.findIndex((p) => p === "embed" || p === "shorts");
    if (embedIdx >= 0 && parts[embedIdx + 1]) {
      const id = parts[embedIdx + 1].slice(0, 11);
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
  } catch {
    return null;
  }
  return null;
}

export function findVideosForTopic(
  videos: TopicVideo[],
  subtest: Subtest,
  topic: string
): TopicVideo[] {
  const norm = topic.toLowerCase().trim();
  const exact = videos.filter(
    (v) => v.subtest === subtest && v.topic.toLowerCase().trim() === norm
  );
  if (exact.length > 0) return exact;

  // Keyword match (e.g. "Numerik - Deret Angka" -> "Deret Angka", "Silogisme" -> "Verbal - Silogisme")
  const tokens = norm
    .replace(/^(verbal|numerik|figural)\s*-\s*/i, "")
    .split(/[\s-]+/)
    .filter((w) => w.length >= 4);

  const partial = videos.filter((v) => {
    if (v.subtest !== subtest) return false;
    const vNorm = v.topic.toLowerCase();
    return tokens.some((tok) => vNorm.includes(tok)) || norm.includes(vNorm);
  });
  if (partial.length > 0) return partial;

  // Fallback to first general video in the same subtest
  return videos.filter((v) => v.subtest === subtest).slice(0, 1);
}

export async function addTopicVideo(input: Omit<TopicVideo, "id">): Promise<TopicVideo> {
  const created: TopicVideo = {
    ...input,
    id: `vid-${input.subtest.toLowerCase()}-${Date.now().toString(36)}`,
  };
  cachedVideos = [created, ...cachedVideos];
  notify();

  const sb = getSupabaseClient();
  if (sb) {
    await runSupabaseWrite(
      "topic_videos:insert",
      sb.from("topic_videos").insert({
        id: created.id,
        subtest: created.subtest,
        topic: created.topic,
        channel_name: created.channelName,
        video_title: created.videoTitle,
        youtube_id: created.youtubeId,
        start_seconds: created.startSeconds,
      })
    );
  }
  return created;
}

export async function deleteTopicVideo(id: string): Promise<void> {
  cachedVideos = cachedVideos.filter((v) => v.id !== id);
  notify();

  const sb = getSupabaseClient();
  if (sb) {
    await runSupabaseWrite(
      "topic_videos:delete",
      sb.from("topic_videos").delete().eq("id", id)
    );
  }
}
