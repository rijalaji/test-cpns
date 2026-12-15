"use client";

import React, { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  App,
  Layout,
  Typography,
  Card,
  Button,
  Tag,
  Space,
  Progress,
  Segmented,
  Result,
  Spin,
  Table,
  Tabs,
  Pagination,
  Empty,
} from "antd";
import {
  HomeOutlined,
  RedoOutlined,
  CheckCircleFilled,
  CloseCircleFilled,
  TrophyOutlined,
  WarningOutlined,
  PrinterOutlined,
  BookOutlined,
  BookFilled,
  RiseOutlined,
  PlayCircleOutlined,
  FileSearchOutlined,
} from "@ant-design/icons";
import { QuestionPromptMedia } from "@/components/QuestionPromptMedia";
import { ThemeToggleButton } from "@/components/ThemeProviderShell";
import { TopicVideoEmbed } from "@/components/TopicVideoEmbed";
import { isPackageLockedForUser, useAccessState } from "@/lib/access-store";
import { toggleBookmark, useBookmarkedIds } from "@/lib/bookmark-store";
import { useManagedPackages } from "@/lib/package-store";
import { useUserProfile } from "@/lib/profile-store";
import { sanitizeSvg } from "@/lib/sanitize-svg";
import { findVideosForTopic, useTopicVideos } from "@/lib/topic-video-store";
import {
  buildSimulatedLeaderboard,
  estimateNationalRank,
} from "@/lib/ranking";
import { SUBTEST_COLORS, evaluateSession, formatTime } from "@/lib/scoring";
import { createNewSession, createWrongReviewSession } from "@/lib/storage";
import { useSession } from "@/lib/use-sessions";
import { Question, Subtest } from "@/types/exam";

const { Header, Content } = Layout;
const { Title, Text, Paragraph } = Typography;

type ReviewFilter = "all" | "suboptimal" | "flagged";
type ResultTab = "summary" | "review";
const REVIEW_PAGE_SIZE = 10;

export default function ResultPage() {
  const params = useParams<{ sessionId: string }>();
  const router = useRouter();
  const { message } = App.useApp();
  const sessionId = params.sessionId;

  const { session, loading } = useSession(sessionId);
  const managedPackages = useManagedPackages();
  const accessState = useAccessState();
  const bookmarkedIds = useBookmarkedIds();
  const profile = useUserProfile();
  const topicVideos = useTopicVideos();
  const [activeTab, setActiveTab] = useState<ResultTab>("summary");
  const [filter, setFilter] = useState<ReviewFilter>("all");
  const [subtestReviewFilter, setSubtestReviewFilter] = useState<"ALL" | Subtest>("ALL");
  const [reviewPage, setReviewPage] = useState(1);

  const { allQuestions, questionMap } = useMemo(() => {
    const map = new Map<string, Question>();
    for (const pkg of managedPackages) {
      for (const q of pkg.questions) {
        if (!map.has(q.id)) {
          map.set(q.id, q);
        }
      }
    }
    return {
      allQuestions: Array.from(map.values()),
      questionMap: map,
    };
  }, [managedPackages]);

  const sessionQuestions = useMemo(() => {
    if (!session) return [];
    return session.questionIds
      .map((id) => questionMap.get(id))
      .filter((q): q is Question => Boolean(q));
  }, [session, questionMap]);

  const evaluation = useMemo(() => {
    if (!session) return null;
    return evaluateSession(session, allQuestions);
  }, [session, allQuestions]);

  const filteredQuestions = useMemo(() => {
    if (!session) return [];
    return sessionQuestions.filter((q) => {
      if (subtestReviewFilter !== "ALL" && q.subtest !== subtestReviewFilter) {
        return false;
      }
      if (filter === "flagged") {
        return session.flaggedIds.includes(q.id);
      }
      if (filter === "suboptimal") {
        const chosen = session.answers[q.id];
        const opt = q.options.find((o) => o.label === chosen);
        return !opt || opt.score < 5;
      }
      return true;
    });
  }, [session, sessionQuestions, filter, subtestReviewFilter]);

  const paginatedReviewQuestions = useMemo(() => {
    const start = (reviewPage - 1) * REVIEW_PAGE_SIZE;
    return filteredQuestions.slice(start, start + REVIEW_PAGE_SIZE);
  }, [filteredQuestions, reviewPage]);

  const handlePracticeTopic = (topic: string) => {
    if (!session) return;
    const candidatePkg =
      (session.packageId && !isPackageLockedForUser(accessState, session.packageId)
        ? managedPackages.find((p) => p.id === session.packageId && p.questions.some((q) => q.topic === topic))
        : undefined) ??
      managedPackages.find(
        (p) =>
          p.enabled &&
          !isPackageLockedForUser(accessState, p.id) &&
          p.questions.some((q) => q.topic === topic)
      );
    if (!candidatePkg) {
      message.warning(`Tidak ada paket soal terbuka yang memuat topik "${topic}".`);
      return;
    }
    const next = createNewSession({
      mode: "practice_topic",
      packageId: candidatePkg.id,
      topicFilter: topic,
      timed: false,
    });
    if (next.questionIds.length === 0) {
      message.warning(`Belum ada soal untuk topik "${topic}".`);
      return;
    }
    router.push(`/exam/${next.id}`);
  };

  const handleRetry = () => {
    if (!session) return;
    if (session.packageId && isPackageLockedForUser(accessState, session.packageId)) {
      message.warning("Paket soal ini terkunci untuk akun Anda.");
      return;
    }
    const next = createNewSession({
      mode: session.mode,
      packageId: session.packageId,
      subtestFilter: session.subtestFilter,
      topicFilter: session.topicFilter,
      timed: session.durationSeconds > 0,
    });
    if (next.questionIds.length === 0) {
      message.warning("Soal sesi tidak tersedia.");
      return;
    }
    router.push(`/exam/${next.id}`);
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!session || !evaluation) {
    return (
      <div style={{ padding: 32 }}>
        <Result
          status="404"
          title="Hasil Ujian Tidak Ditemukan"
          extra={
            <Button type="primary" onClick={() => router.push("/")}>
              Kembali ke Beranda
            </Button>
          }
        />
      </div>
    );
  }

  if (session.status !== "completed") {
    return (
      <div style={{ padding: 32 }}>
        <Result
          status="info"
          title="Sesi Ujian Belum Diselesaikan"
          subTitle="Selesaikan sesi ini terlebih dahulu untuk melihat evaluasi skor dan pembahasan."
          extra={
            <Space>
              <Button onClick={() => router.push("/")}>Kembali ke Beranda</Button>
              <Button type="primary" onClick={() => router.push(`/exam/${session.id}`)}>
                Lanjutkan Ujian
              </Button>
            </Space>
          }
        />
      </div>
    );
  }

  const activeSubtests: Subtest[] = (["TWK", "TIU", "TKP"] as Subtest[]).filter(
    (s) => evaluation.subtestScores[s].totalCount > 0
  );

  const wrongQuestionIds = sessionQuestions
    .filter((q) => {
      const userAns = session.answers[q.id];
      const opt = q.options.find((o) => o.label === userAns);
      const score = opt?.score ?? 0;
      return q.subtest === "TKP" ? score < 4 : score < 5;
    })
    .map((q) => q.id);

  const handleRetryWrong = () => {
    if (wrongQuestionIds.length === 0) return;
    const next = createWrongReviewSession({
      sourceTitle: session.title,
      wrongQuestionIds,
    });
    router.push(`/exam/${next.id}`);
  };

  const totalPct =
    evaluation.maxTotalScore > 0
      ? Math.round((evaluation.totalScore / evaluation.maxTotalScore) * 100)
      : 0;

  return (
    <Layout style={{ minHeight: "100dvh", background: "var(--app-bg)" }}>
      <Header
        className="no-print"
        style={{
          background: "var(--app-surface)",
          borderBottom: "1px solid var(--app-border)",
          padding: "10px 20px",
          height: "auto",
          minHeight: 60,
          display: "flex",
          alignItems: "center",
          position: "sticky",
          top: 0,
          zIndex: 20,
          lineHeight: "normal",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 1140,
            marginInline: "auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <Space size={10}>
            <Button icon={<HomeOutlined />} onClick={() => router.push("/")}>
              Beranda
            </Button>
            <Title level={5} style={{ margin: 0, color: "var(--app-text)" }}>
              Hasil &amp; Pembahasan
            </Title>
          </Space>
          <Space wrap size={8}>
            <ThemeToggleButton />
            <Button icon={<PrinterOutlined />} onClick={() => window.print()}>
              Cetak / PDF
            </Button>
            <Button
              type="primary"
              className="btn-primary-gradient"
              icon={<RedoOutlined />}
              onClick={handleRetry}
            >
              Ulangi Sesi
            </Button>
          </Space>
        </div>
      </Header>

      <Content
        style={{
          padding: "20px 20px 48px",
          maxWidth: 1180,
          width: "100%",
          marginInline: "auto",
        }}
      >
        <Tabs
          activeKey={activeTab}
          onChange={(k) => setActiveTab(k as ResultTab)}
          items={[
            {
              key: "summary",
              label: "Ringkasan & Analisis",
              children: (
                <div
                  className={`result-summary-grid${
                    evaluation.maxTotalScore === 550 ? " has-sidebar" : ""
                  }`}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: 20, minWidth: 0 }}>
                    {/* Level 1: Executive Decision Hero */}
                  <div
                    style={{
                      background: "var(--app-surface)",
                      border: "1px solid var(--app-border)",
                      borderRadius: 18,
                      padding: 24,
                      display: "flex",
                      flexWrap: "wrap",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 24,
                    }}
                  >
                    <div style={{ flex: "1 1 360px", minWidth: 0 }}>
                      <Tag
                        icon={
                          evaluation.passedAllPassingGrades ? (
                            <CheckCircleFilled />
                          ) : (
                            <WarningOutlined />
                          )
                        }
                        style={
                          evaluation.passedAllPassingGrades
                            ? {
                                backgroundColor: "var(--app-success-bg)",
                                borderColor: "var(--app-success-border)",
                                color: "#2f5e41",
                                borderRadius: 999,
                                fontWeight: 600,
                                padding: "3px 12px",
                                fontSize: 12.5,
                                marginBottom: 10,
                              }
                            : {
                                backgroundColor: "#fffbeb",
                                borderColor: "#fde68a",
                                color: "#b45309",
                                borderRadius: 999,
                                fontWeight: 600,
                                padding: "3px 12px",
                                fontSize: 12.5,
                                marginBottom: 10,
                              }
                        }
                      >
                        {evaluation.passedAllPassingGrades
                          ? "Memenuhi Ambang Batas (Passing Grade)"
                          : "Belum Memenuhi Ambang Batas"}
                      </Tag>

                      <Title
                        level={2}
                        className="app-serif-heading"
                        style={{
                          margin: "0 0 6px",
                          fontSize: 27,
                          lineHeight: 1.2,
                          color: "var(--app-text)",
                          letterSpacing: "-0.025em",
                        }}
                      >
                        {evaluation.title}
                      </Title>

                      <Text
                        className="tabular-nums"
                        style={{ color: "var(--app-text-secondary)", fontSize: 13.5, display: "block" }}
                      >
                        Durasi {formatTime(evaluation.durationUsedSeconds)} · Selesai{" "}
                        {new Date(evaluation.completedAt).toLocaleString("id-ID")}
                      </Text>

                      <Space wrap size={10} style={{ marginTop: 18 }}>
                        <Button
                          type="primary"
                          className="btn-primary-gradient"
                          icon={<FileSearchOutlined />}
                          onClick={() => setActiveTab("review")}
                          style={{
                            height: 38,
                          }}
                        >
                          Buka Review &amp; Pembahasan ({sessionQuestions.length})
                        </Button>
                        {wrongQuestionIds.length > 0 && (
                          <Button
                            icon={<PlayCircleOutlined />}
                            onClick={handleRetryWrong}
                            style={{
                              borderRadius: 999,
                              height: 38,
                              fontWeight: 600,
                              borderColor: "var(--app-border)",
                              color: "var(--app-text)",
                              background: "var(--app-subtle)",
                            }}
                          >
                            Latih Soal Salah ({wrongQuestionIds.length})
                          </Button>
                        )}
                      </Space>
                    </div>

                    <div
                      style={{
                        background: "var(--app-subtle)",
                        border: "1px solid var(--app-border)",
                        borderRadius: 16,
                        padding: "18px 22px",
                        minWidth: 230,
                        display: "flex",
                        alignItems: "center",
                        gap: 18,
                      }}
                    >
                      <Progress
                        type="circle"
                        percent={totalPct}
                        size={74}
                        strokeWidth={8}
                        strokeColor={evaluation.passedAllPassingGrades ? "#2f5e41" : "var(--app-accent)"}
                        format={(p) => (
                          <span
                            className="tabular-nums"
                            style={{ fontSize: 15, fontWeight: 700, color: "var(--app-text)" }}
                          >
                            {p}%
                          </span>
                        )}
                      />
                      <div>
                        <Text
                          style={{
                            fontSize: 12,
                            color: "var(--app-text-secondary)",
                            display: "block",
                            marginBottom: 2,
                          }}
                        >
                          Total Skor SKD
                        </Text>
                        <div className="tabular-nums" style={{ lineHeight: 1.1 }}>
                          <span
                            style={{
                              fontSize: 32,
                              fontWeight: 700,
                              color: "var(--app-text)",
                              letterSpacing: "-0.02em",
                            }}
                          >
                            {evaluation.totalScore}
                          </span>
                          <span style={{ fontSize: 14, color: "var(--app-text-secondary)", marginLeft: 4 }}>
                            / {evaluation.maxTotalScore}
                          </span>
                        </div>
                        <Text style={{ fontSize: 11.5, color: "var(--app-text-secondary)", display: "block", marginTop: 4 }}>
                          <TrophyOutlined style={{ marginRight: 4, color: "#d97706" }} />
                          Acuan PG: 65 / 80 / 166
                        </Text>
                      </div>
                    </div>
                  </div>

                  {/* Level 2: Subtest Breakdown Cards */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                      gap: 16,
                    }}
                  >
                    {activeSubtests.map((subtest) => {
                      const item = evaluation.subtestScores[subtest];
                      const pct =
                        item.maxScore > 0 ? Math.round((item.score / item.maxScore) * 100) : 0;
                      const delta = item.score - item.passingGrade;
                      return (
                        <div
                          key={subtest}
                          style={{
                            background: "var(--app-surface)",
                            border: "1px solid var(--app-border)",
                            borderRadius: 16,
                            padding: "16px 18px",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              marginBottom: 10,
                            }}
                          >
                            <Tag color={SUBTEST_COLORS[subtest]} style={{ margin: 0, fontWeight: 600 }}>
                              {subtest}
                            </Tag>
                            <Tag
                              className="tabular-nums"
                              style={
                                item.passed
                                  ? {
                                      backgroundColor: "var(--app-success-bg)",
                                      borderColor: "var(--app-success-border)",
                                      color: "#2f5e41",
                                      borderRadius: 999,
                                      fontWeight: 600,
                                      paddingInline: 10,
                                      margin: 0,
                                    }
                                  : {
                                      backgroundColor: "var(--app-danger-bg)",
                                      borderColor: "var(--app-danger-border)",
                                      color: "var(--app-danger)",
                                      borderRadius: 999,
                                      fontWeight: 600,
                                      paddingInline: 10,
                                      margin: 0,
                                    }
                              }
                            >
                              {item.passed
                                ? `Lulus (+${delta})`
                                : `Kurang ${Math.abs(delta)} poin`}
                            </Tag>
                          </div>

                          <div
                            className="tabular-nums"
                            style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 8 }}
                          >
                            <span style={{ fontSize: 26, fontWeight: 700, color: "var(--app-text)" }}>
                              {item.score}
                            </span>
                            <span style={{ fontSize: 13, color: "var(--app-text-secondary)" }}>/ {item.maxScore}</span>
                          </div>

                          <Progress
                            percent={pct}
                            showInfo={false}
                            strokeColor={item.passed ? "#2f5e41" : "#dc2626"}
                            railColor="var(--app-border)"
                            size="small"
                            style={{ marginBottom: 10 }}
                          />

                          <div
                            className="tabular-nums"
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              fontSize: 12.5,
                              color: "var(--app-text-secondary)",
                            }}
                          >
                            <span>
                              Target PG: <strong style={{ color: "var(--app-text)" }}>{item.passingGrade}</strong>
                            </span>
                            <span>
                              Poin 5:{" "}
                              <strong style={{ color: "var(--app-text)" }}>
                                {item.optimalCount}/{item.totalCount}
                              </strong>
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Level 3: Clean Actionable Topic Table */}
                  <div
                    style={{
                      background: "var(--app-surface)",
                      border: "1px solid var(--app-border)",
                      borderRadius: 16,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        padding: "14px 20px",
                        background: "var(--app-subtle)",
                        borderBottom: "1px solid var(--app-border)",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 8,
                      }}
                    >
                      <div>
                        <Text strong style={{ fontSize: 15, color: "var(--app-text)", display: "block" }}>
                          Analisis Performa per Topik
                        </Text>
                        <Text style={{ fontSize: 12.5, color: "var(--app-text-secondary)" }}>
                          Diurutkan dari penguasaan terendah agar Anda tahu prioritas latihan berikutnya.
                        </Text>
                      </div>
                      <Tag style={{ margin: 0, fontWeight: 600 }}>
                        {evaluation.topicStats.length} topik
                      </Tag>
                    </div>

                    <Table
                      dataSource={evaluation.topicStats}
                      rowKey={(r) => `${r.subtest}-${r.topic}`}
                      pagination={false}
                      columns={[
                        {
                          title: "Subtes",
                          dataIndex: "subtest",
                          key: "subtest",
                          width: 88,
                          render: (val: Subtest) => (
                            <Tag color={SUBTEST_COLORS[val]} style={{ margin: 0, fontWeight: 600 }}>
                              {val}
                            </Tag>
                          ),
                        },
                        {
                          title: "Topik Materi",
                          dataIndex: "topic",
                          key: "topic",
                          render: (topic: string) => (
                            <Text strong style={{ color: "var(--app-text)", fontSize: 13.5 }}>
                              {topic}
                            </Text>
                          ),
                        },
                        {
                          title: "Skor",
                          key: "score",
                          width: 110,
                          align: "right" as const,
                          render: (_, r) => (
                            <Text className="tabular-nums" style={{ color: "var(--app-text-secondary)", fontSize: 13 }}>
                              <strong style={{ color: "var(--app-text)" }}>{r.earnedScore}</strong> /{" "}
                              {r.maxScore}
                            </Text>
                          ),
                        },
                        {
                          title: "Penguasaan",
                          dataIndex: "percentage",
                          key: "percentage",
                          width: 210,
                          render: (pct: number) => {
                            const barColor =
                              pct < 60 ? "#dc2626" : pct < 80 ? "#d97706" : "#2f5e41";
                            return (
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 10,
                                }}
                              >
                                <Progress
                                  percent={pct}
                                  showInfo={false}
                                  strokeColor={barColor}
                                  railColor="var(--app-border)"
                                  size="small"
                                  style={{ flex: 1, margin: 0 }}
                                />
                                <Text
                                  strong
                                  className="tabular-nums"
                                  style={{
                                    width: 40,
                                    textAlign: "right",
                                    fontSize: 12.5,
                                    color: barColor,
                                  }}
                                >
                                  {pct}%
                                </Text>
                              </div>
                            );
                          },
                        },
                        {
                          title: "Aksi",
                          key: "action",
                          width: 110,
                          align: "right" as const,
                          render: (_, r) => (
                            <Button
                              size="small"
                              icon={<PlayCircleOutlined />}
                              onClick={() => handlePracticeTopic(r.topic)}
                              style={{
                                borderColor: "var(--app-border)",
                                color: "var(--app-text)",
                                background: "var(--app-subtle)",
                                fontWeight: 600,
                                borderRadius: 999,
                                height: 32,
                                paddingInline: 14,
                              }}
                            >
                              Latih
                            </Button>
                          ),
                        },
                      ]}
                    />
                  </div>
                  </div>

                  {/* Right Sidebar: Simulasi Peringkat Nasional & Leaderboard (110 Soal) */}
                  {evaluation.maxTotalScore === 550 &&
                    (() => {
                      const est = estimateNationalRank(evaluation.totalScore);
                      const leaderboard = buildSimulatedLeaderboard({
                        userName: `${profile.name} (Anda)`,
                        twk: evaluation.subtestScores.TWK.score,
                        tiu: evaluation.subtestScores.TIU.score,
                        tkp: evaluation.subtestScores.TKP.score,
                        totalScore: evaluation.totalScore,
                        passedPg: evaluation.passedAllPassingGrades,
                      });

                      return (
                        <aside className="result-leaderboard-aside">
                          <div
                            style={{
                              background: "var(--app-surface)",
                              border: "1px solid var(--app-border)",
                              borderRadius: 16,
                              overflow: "hidden",
                            }}
                          >
                            <div
                              style={{
                                padding: "14px 18px",
                                borderBottom: "1px solid var(--app-border)",
                                background: "var(--app-subtle)",
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  gap: 8,
                                  marginBottom: 4,
                                }}
                              >
                                <Space size={8}>
                                  <RiseOutlined style={{ color: "var(--app-accent)", fontSize: 16 }} />
                                  <Text strong style={{ fontSize: 14.5, color: "var(--app-text)" }}>
                                    Peringkat Nasional
                                  </Text>
                                </Space>
                                <Tag style={{ margin: 0, fontSize: 11, fontWeight: 600 }}>
                                  Simulasi · Dummy
                                </Tag>
                              </div>
                              <Text type="secondary" style={{ fontSize: 12 }}>
                                Estimasi dari {est.totalParticipants.toLocaleString("id-ID")} peserta
                              </Text>
                            </div>

                            {/* 3 Benchmark Metrics */}
                            <div
                              className="tabular-nums"
                              style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(3, 1fr)",
                                borderBottom: "1px solid var(--app-border)",
                              }}
                            >
                              <div style={{ padding: "12px 10px", textAlign: "center", borderRight: "1px solid var(--app-border-subtle)" }}>
                                <Text style={{ fontSize: 11, color: "var(--app-text-secondary)", display: "block" }}>
                                  Peringkat
                                </Text>
                                <Text strong style={{ fontSize: 15, color: "var(--app-accent)" }}>
                                  #{est.rank.toLocaleString("id-ID")}
                                </Text>
                              </div>
                              <div style={{ padding: "12px 10px", textAlign: "center", borderRight: "1px solid var(--app-border-subtle)" }}>
                                <Text style={{ fontSize: 11, color: "var(--app-text-secondary)", display: "block" }}>
                                  Persentil
                                </Text>
                                <Text strong style={{ fontSize: 15, color: "var(--app-text)" }}>
                                  Top {est.topPercentile}%
                                </Text>
                              </div>
                              <div style={{ padding: "12px 10px", textAlign: "center" }}>
                                <Text style={{ fontSize: 11, color: "var(--app-text-secondary)", display: "block" }}>
                                  vs Rata-rata
                                </Text>
                                <Text
                                  strong
                                  style={{
                                    fontSize: 15,
                                    color: est.deltaFromAverage >= 0 ? "#2f5e41" : "#b45309",
                                  }}
                                >
                                  {est.deltaFromAverage >= 0
                                    ? `+${est.deltaFromAverage}`
                                    : est.deltaFromAverage}
                                </Text>
                              </div>
                            </div>

                            {/* Leaderboard Rows */}
                            <div style={{ padding: "10px 12px", display: "flex", flexDirection: "column", gap: 6 }}>
                              <Text
                                type="secondary"
                                style={{ fontSize: 11.5, fontWeight: 600, paddingInline: 4, marginBottom: 2 }}
                              >
                                LEADERBOARD SIMULASI (URUTAN SKOR SKD)
                              </Text>
                              {leaderboard.map((entry) => {
                                const isTop3 = entry.rank <= 3;
                                return (
                                  <div
                                    key={entry.id}
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "space-between",
                                      gap: 10,
                                      padding: "8px 10px",
                                      borderRadius: 10,
                                      background: entry.isCurrentUser ? "var(--app-info-bg)" : "var(--app-surface)",
                                      border: entry.isCurrentUser
                                        ? "1px solid var(--app-info-border)"
                                        : "1px solid var(--app-border-subtle)",
                                    }}
                                  >
                                    <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                                      <span
                                        className="tabular-nums"
                                        style={{
                                          width: 24,
                                          height: 24,
                                          borderRadius: 7,
                                          display: "grid",
                                          placeItems: "center",
                                          fontSize: 12,
                                          fontWeight: 700,
                                          flexShrink: 0,
                                          background: entry.isCurrentUser
                                            ? "var(--app-accent)"
                                            : isTop3
                                            ? "#fef3c7"
                                            : "var(--app-subtle)",
                                          color: entry.isCurrentUser
                                            ? "#ffffff"
                                            : isTop3
                                            ? "#92400e"
                                            : "var(--app-text-secondary)",
                                        }}
                                      >
                                        {entry.rank}
                                      </span>
                                      <div style={{ minWidth: 0 }}>
                                        <Text
                                          strong={entry.isCurrentUser || isTop3}
                                          ellipsis
                                          style={{
                                            fontSize: 13,
                                            color: entry.isCurrentUser ? "var(--app-accent)" : "var(--app-text)",
                                            display: "block",
                                            lineHeight: 1.3,
                                          }}
                                        >
                                          {entry.name}
                                        </Text>
                                        <Text
                                          type="secondary"
                                          className="tabular-nums"
                                          style={{ fontSize: 11 }}
                                        >
                                          TWK {entry.twk} · TIU {entry.tiu} · TKP {entry.tkp}
                                        </Text>
                                      </div>
                                    </div>

                                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                                      <Text
                                        strong
                                        className="tabular-nums"
                                        style={{
                                          fontSize: 14,
                                          color: entry.isCurrentUser ? "var(--app-accent)" : "var(--app-text)",
                                          display: "block",
                                          lineHeight: 1.2,
                                        }}
                                      >
                                        {entry.totalScore}
                                      </Text>
                                      <Text
                                        style={{
                                          fontSize: 10.5,
                                          fontWeight: 600,
                                          color: entry.passedPg ? "#2f5e41" : "#b45309",
                                        }}
                                      >
                                        {entry.passedPg ? "Lulus PG" : "Belum PG"}
                                      </Text>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </aside>
                      );
                    })()}
                </div>
              ),
            },
            {
              key: "review",
              label: `Review & Pembahasan (${sessionQuestions.length})`,
              children: (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {/* Unified Review Toolbar */}
                  <div
                    className="no-print"
                    style={{
                      background: "var(--app-surface)",
                      border: "1px solid var(--app-border)",
                      borderRadius: 14,
                      padding: "12px 16px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 12,
                    }}
                  >
                    <Space size={8} wrap>
                      {(["ALL", "TWK", "TIU", "TKP"] as const).map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => {
                            setSubtestReviewFilter(s);
                            setReviewPage(1);
                          }}
                          className={`filter-pill${subtestReviewFilter === s ? " is-active" : ""}`}
                        >
                          {s === "ALL" ? "Semua Subtes" : s}
                        </button>
                      ))}
                    </Space>

                    <Segmented
                      value={filter}
                      onChange={(val) => {
                        setFilter(val as ReviewFilter);
                        setReviewPage(1);
                      }}
                      options={[
                        { label: "Semua", value: "all" },
                        { label: "Perlu Evaluasi (<5)", value: "suboptimal" },
                        { label: "Ditandai Ragu", value: "flagged" },
                      ]}
                    />
                  </div>

                  {filteredQuestions.length === 0 ? (
                    <div
                      style={{
                        background: "var(--app-surface)",
                        border: "1px solid var(--app-border)",
                        borderRadius: 16,
                        padding: "40px 20px",
                      }}
                    >
                      <Empty description="Tidak ada soal pada filter ini." />
                    </div>
                  ) : (
                    <>
                      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                        {paginatedReviewQuestions.map((q) => {
                          const globalIndex = sessionQuestions.findIndex(
                            (item) => item.id === q.id
                          );
                          const userLabel = session.answers[q.id];
                          const userOpt = q.options.find((o) => o.label === userLabel);
                          const bestOpt = q.options.find((o) => o.score === 5);
                          const userScore = userOpt ? userOpt.score : 0;

                          return (
                            <Card key={q.id} style={{ borderRadius: 16 }}>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  flexWrap: "wrap",
                                  gap: 8,
                                  marginBottom: 14,
                                  paddingBottom: 10,
                                  borderBottom: "1px solid var(--app-border)",
                                }}
                              >
                                <Space wrap>
                                  <Text strong style={{ fontSize: 15, color: "var(--app-text)" }}>
                                    Soal #{globalIndex + 1}
                                  </Text>
                                  <Tag color={SUBTEST_COLORS[q.subtest]} style={{ margin: 0 }}>
                                    {q.subtest}
                                  </Tag>
                                  <Tag style={{ margin: 0 }}>{q.topic}</Tag>
                                  {userScore === 5 ? (
                                    <Tag icon={<CheckCircleFilled />} color="success" style={{ margin: 0 }}>
                                      Optimal (+5)
                                    </Tag>
                                  ) : userLabel ? (
                                    <Tag
                                      icon={
                                        q.subtest === "TKP" ? (
                                          <WarningOutlined />
                                        ) : (
                                          <CloseCircleFilled />
                                        )
                                      }
                                      color={q.subtest === "TKP" ? "warning" : "error"}
                                      style={{ margin: 0 }}
                                    >
                                      Poin Anda: +{userScore}
                                    </Tag>
                                  ) : (
                                    <Tag style={{ margin: 0 }}>Tidak Dijawab (0)</Tag>
                                  )}
                                </Space>

                                <Button
                                  className="no-print"
                                  size="small"
                                  type={bookmarkedIds.includes(q.id) ? "primary" : "default"}
                                  ghost={bookmarkedIds.includes(q.id)}
                                  icon={
                                    bookmarkedIds.includes(q.id) ? (
                                      <BookFilled />
                                    ) : (
                                      <BookOutlined />
                                    )
                                  }
                                  style={{ width: 116, height: 30, justifyContent: "center" }}
                                  onClick={() => toggleBookmark(q.id)}
                                >
                                  {bookmarkedIds.includes(q.id) ? "Tersimpan" : "Simpan"}
                                </Button>
                              </div>

                              <Paragraph style={{ fontSize: 15.5, lineHeight: 1.65, marginBottom: 14, color: "var(--app-text)" }}>
                                {q.prompt}
                              </Paragraph>

                              <QuestionPromptMedia question={q} compact />

                              {q.options.some((o) => Boolean(o.svg)) ? (
                                <div className="exam-options-figural-grid" style={{ marginBottom: 16 }}>
                                  {q.options.map((opt) => {
                                    const isUser = opt.label === userLabel;
                                    const isBest = opt.score === 5;
                                    let bg = "var(--app-surface)";
                                    let border = "1px solid var(--app-border)";

                                    if (isBest) {
                                      bg = "var(--app-success-bg)";
                                      border = "1px solid #16a34a";
                                    } else if (isUser && !isBest) {
                                      bg = "#fef2f2";
                                      border = "1px solid #dc2626";
                                    }

                                    return (
                                      <div
                                        key={opt.label}
                                        style={{
                                          padding: 12,
                                          borderRadius: 10,
                                          background: bg,
                                          border,
                                          display: "flex",
                                          flexDirection: "column",
                                          alignItems: "center",
                                          justifyContent: "space-between",
                                          gap: 8,
                                        }}
                                      >
                                        {opt.svg && (
                                          <div
                                            className="svg-container"
                                            style={{
                                              width: "100%",
                                              display: "flex",
                                              justifyContent: "center",
                                            }}
                                            dangerouslySetInnerHTML={{ __html: sanitizeSvg(opt.svg) }}
                                          />
                                        )}
                                        <Space orientation="vertical" size={4} align="center">
                                          <span className="exam-option-letter">{opt.label}</span>
                                          <Space size={4} wrap style={{ justifyContent: "center" }}>
                                            {isUser && (
                                              <Tag color="blue" style={{ margin: 0 }}>
                                                Pilihan Anda
                                              </Tag>
                                            )}
                                            {isBest && (
                                              <Tag color="green" style={{ margin: 0 }}>
                                                Kunci (+5)
                                              </Tag>
                                            )}
                                          </Space>
                                        </Space>
                                      </div>
                                    );
                                  })}
                                </div>
                              ) : (
                                <div className="exam-options-list" style={{ marginBottom: 16 }}>
                                  {q.options.map((opt) => {
                                    const isUser = opt.label === userLabel;
                                    const isBest = opt.score === 5;
                                    let bg = "var(--app-surface)";
                                    let border = "1px solid var(--app-border)";

                                    if (isBest) {
                                      bg = "var(--app-success-bg)";
                                      border = "1px solid #16a34a";
                                    } else if (isUser && !isBest) {
                                      bg = "#fef2f2";
                                      border = "1px solid #dc2626";
                                    }

                                    return (
                                      <div
                                        key={opt.label}
                                        style={{
                                          padding: "10px 14px",
                                          borderRadius: 10,
                                          background: bg,
                                          border,
                                          display: "flex",
                                          justifyContent: "space-between",
                                          alignItems: "center",
                                          gap: 12,
                                        }}
                                      >
                                        <div
                                          style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 12,
                                            minWidth: 0,
                                            flex: 1,
                                          }}
                                        >
                                          <span
                                            className="exam-option-letter"
                                            style={
                                              isBest
                                                ? {
                                                    backgroundColor: "#2f5e41",
                                                    borderColor: "#2f5e41",
                                                    color: "#ffffff",
                                                  }
                                                : isUser
                                                ? {
                                                    backgroundColor: "#dc2626",
                                                    borderColor: "#dc2626",
                                                    color: "#ffffff",
                                                  }
                                                : undefined
                                            }
                                          >
                                            {opt.label}
                                          </span>
                                          <Text style={{ fontSize: 14.5, color: "var(--app-text)" }}>
                                            {opt.text}
                                          </Text>
                                        </div>
                                        <Space size={4} style={{ flexShrink: 0 }}>
                                          {isUser && (
                                            <Tag color="blue" style={{ margin: 0 }}>
                                              Pilihan Anda
                                            </Tag>
                                          )}
                                          {q.subtest === "TKP" ? (
                                            <Tag color={isBest ? "green" : "default"} style={{ margin: 0 }}>
                                              Bobot {opt.score}
                                            </Tag>
                                          ) : (
                                            isBest && (
                                              <Tag color="green" style={{ margin: 0 }}>
                                                Kunci (+5)
                                              </Tag>
                                            )
                                          )}
                                        </Space>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}

                              {/* Clean Pembahasan Block */}
                              <div
                                style={{
                                  background: "var(--app-subtle)",
                                  border: "1px solid var(--app-border)",
                                  borderRadius: 12,
                                  padding: "12px 14px",
                                }}
                              >
                                <Text
                                  strong
                                  style={{
                                    display: "block",
                                    fontSize: 13,
                                    color: "var(--app-accent)",
                                    marginBottom: 4,
                                  }}
                                >
                                  Pembahasan (Jawaban Terbaik: {bestOpt?.label})
                                </Text>
                                <Text style={{ fontSize: 13.5, color: "var(--app-text-secondary)", lineHeight: 1.6 }}>
                                  {q.explanation}
                                </Text>
                                <TopicVideoEmbed
                                  videos={findVideosForTopic(
                                    topicVideos,
                                    q.subtest,
                                    q.topic
                                  )}
                                />
                              </div>
                            </Card>
                          );
                        })}
                      </div>

                      {filteredQuestions.length > REVIEW_PAGE_SIZE && (
                        <div
                          className="no-print"
                          style={{
                            display: "flex",
                            justifyContent: "center",
                            paddingTop: 8,
                          }}
                        >
                          <Pagination
                            current={reviewPage}
                            pageSize={REVIEW_PAGE_SIZE}
                            total={filteredQuestions.length}
                            showSizeChanger={false}
                            onChange={(page) => {
                              setReviewPage(page);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                          />
                        </div>
                      )}
                    </>
                  )}
                </div>
              ),
            },
          ]}
        />
      </Content>
    </Layout>
  );
}
