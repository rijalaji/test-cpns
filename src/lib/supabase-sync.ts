"use client";

import { QUESTION_PACKAGES } from "@/data/questions";
import { hydrateAccessFromRemote, VoucherCode } from "@/lib/access-store";
import { hydrateBookmarksFromRemote } from "@/lib/bookmark-store";
import {
  DbPackageRow,
  DbQuestionRow,
  hydratePackagesFromRemote,
  toDbQuestionRow,
} from "@/lib/package-store";
import { hydrateProfileFromRemote } from "@/lib/profile-store";
import { hydrateSessionsFromRemote } from "@/lib/storage";
import {
  DbTopicVideoRow,
  hydrateTopicVideosFromRemote,
} from "@/lib/topic-video-store";
import { getDeviceId, getSupabaseClient, isAuthenticatedSync } from "@/lib/supabase";
import { ExamSession } from "@/types/exam";

let bootstrapPromise: Promise<void> | null = null;

async function seedBuiltinPackages(): Promise<{
  packages: DbPackageRow[];
  questions: DbQuestionRow[];
}> {
  const sb = getSupabaseClient();
  const pkgRows: DbPackageRow[] = QUESTION_PACKAGES.map((pkg, idx) => ({
    id: pkg.id,
    name: pkg.name,
    description: pkg.description,
    enabled: true,
    is_custom: false,
    is_paid: false,
    sort_order: idx,
  }));

  const qRows: DbQuestionRow[] = [];
  for (const pkg of QUESTION_PACKAGES) {
    pkg.questions.forEach((q, pos) => {
      qRows.push(toDbQuestionRow(pkg.id, q, pos));
    });
  }

  if (sb) {
    await sb.from("packages").upsert(pkgRows);
    for (let i = 0; i < qRows.length; i += 50) {
      await sb.from("questions").upsert(qRows.slice(i, i + 50));
    }
  }

  return { packages: pkgRows, questions: qRows };
}

export function hydrateAllFromSupabase(
  force = false,
  options?: { isAdmin?: boolean }
): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (force) {
    bootstrapPromise = null;
  }
  if (bootstrapPromise) return bootstrapPromise;

  const isAdmin = Boolean(options?.isAdmin);
  const authenticated = isAuthenticatedSync();

  bootstrapPromise = (async () => {
    const sb = getSupabaseClient();
    if (!sb) return;
    const deviceId = getDeviceId();

    const emptyRes = Promise.resolve({ data: null as null, error: null });

    const [pkgRes, qRes, voucherRes, sessionRes, bookmarkRes, profileRes, videoRes] =
      await Promise.all([
        sb
          .from("packages")
          .select("id, name, description, enabled, is_custom, is_paid, sort_order")
          .order("sort_order", { ascending: true }),
        sb
          .from("questions")
          .select(
            "id, package_id, subtest, topic, difficulty, prompt, prompt_svg, prompt_table, options, explanation, position"
          )
          .order("position", { ascending: true })
          .range(0, 4999),
        isAdmin
          ? sb
              .from("vouchers")
              .select("code, label, package_ids, created_at")
              .order("created_at", { ascending: false })
          : emptyRes,
        authenticated
          ? sb
              .from("exam_sessions")
              .select(
                "id, title, package_id, mode, subtest_filter, topic_filter, question_ids, duration_seconds, remaining_seconds, started_at, finished_at, current_index, answers, flagged_ids, status"
              )
              .eq("device_id", deviceId)
              .order("started_at", { ascending: false })
              .limit(30)
          : emptyRes,
        authenticated
          ? sb
              .from("user_bookmarks")
              .select("question_id")
              .eq("device_id", deviceId)
          : emptyRes,
        authenticated
          ? sb
              .from("user_profiles")
              .select(
                "name, target_agency, target_position, target_score, unlocked_package_ids"
              )
              .eq("device_id", deviceId)
              .maybeSingle()
          : emptyRes,
        sb
          .from("topic_videos")
          .select("id, subtest, topic, channel_name, video_title, youtube_id, start_seconds")
          .order("subtest", { ascending: true }),
      ]);

    let dbPackages = (pkgRes.data ?? []) as DbPackageRow[];
    let dbQuestions = (qRes.data ?? []) as DbQuestionRow[];

    if (isAdmin && !pkgRes.error && dbPackages.length === 0) {
      const seeded = await seedBuiltinPackages();
      dbPackages = seeded.packages;
      dbQuestions = seeded.questions;
    }

    if (dbPackages.length > 0) {
      hydratePackagesFromRemote(dbPackages, dbQuestions);
    }

    if (videoRes.data && videoRes.data.length > 0) {
      hydrateTopicVideosFromRemote(videoRes.data as DbTopicVideoRow[]);
    }

    const vouchers: VoucherCode[] = isAdmin
      ? ((voucherRes.data ?? []) as Array<{
          code: string;
          label: string;
          package_ids?: string[];
          created_at?: string;
        }>).map((v) => ({
          code: String(v.code),
          label: String(v.label),
          packageIds: Array.isArray(v.package_ids) ? v.package_ids : [],
          createdAt: v.created_at ? new Date(v.created_at).getTime() : Date.now(),
        }))
      : [];

    const lockedPackageIds = dbPackages
      .filter((p) => p.is_paid)
      .map((p) => p.id);
    const unlockedPackageIds: string[] = Array.isArray(
      profileRes.data?.unlocked_package_ids
    )
      ? profileRes.data.unlocked_package_ids
      : [];

    hydrateAccessFromRemote({
      lockedPackageIds,
      unlockedPackageIds,
      vouchers,
      isAdmin,
    });

    if (profileRes.data) {
      hydrateProfileFromRemote({
        name: profileRes.data.name,
        targetAgency: profileRes.data.target_agency,
        targetPosition: profileRes.data.target_position,
        targetScore: profileRes.data.target_score,
      });
    }

    if (bookmarkRes.data) {
      hydrateBookmarksFromRemote(
        bookmarkRes.data.map((b) => String(b.question_id))
      );
    }

    if (sessionRes.data) {
      const remoteSessions: ExamSession[] = sessionRes.data.map((row) => ({
        id: row.id,
        title: row.title,
        ...(row.package_id ? { packageId: row.package_id } : {}),
        mode: row.mode,
        ...(row.subtest_filter ? { subtestFilter: row.subtest_filter } : {}),
        ...(row.topic_filter ? { topicFilter: row.topic_filter } : {}),
        questionIds: Array.isArray(row.question_ids) ? row.question_ids : [],
        durationSeconds: Number(row.duration_seconds ?? 0),
        remainingSeconds: Number(row.remaining_seconds ?? 0),
        startedAt: Number(row.started_at),
        ...(row.finished_at != null ? { finishedAt: Number(row.finished_at) } : {}),
        currentIndex: Number(row.current_index ?? 0),
        answers:
          row.answers && typeof row.answers === "object" ? row.answers : {},
        flaggedIds: Array.isArray(row.flagged_ids) ? row.flagged_ids : [],
        status: row.status,
      }));
      hydrateSessionsFromRemote(remoteSessions);
    }
  })().catch(() => {
    // Allow retry on next mount if initial network call failed
    bootstrapPromise = null;
  });

  return bootstrapPromise;
}
