"use client";

import React, { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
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
import { toggleBookmark, useBookmarkedIds } from "@/lib/bookmark-store";
import { useManagedPackages } from "@/lib/package-store";
import { useUserProfile } from "@/lib/profile-store";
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
  const sessionId = params.sessionId;

  const { session, loading } = useSession(sessionId);
  const managedPackages = useManagedPackages();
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
    const next = createNewSession({
      mode: "practice_topic",
      packageId: session.packageId,
      topicFilter: topic,
      timed: false,
    });
    router.push(`/exam/${next.id}`);
  };

  const handleRetry = () => {
    if (!session) return;
    const next = createNewSession({
      mode: session.mode,
      packageId: session.packageId,
      subtestFilter: session.subtestFilter,
      topicFilter: session.topicFilter,
      timed: session.durationSeconds > 0,
    });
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
    <Layout style={{ minHeight: "100dvh", background: "#f1f5f9" }}>
      <Header
        className="no-print"
        style={{
          background: "#ffffff",
          borderBottom: "1px solid #dbe2ea",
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
            <Title level={5} style={{ margin: 0, color: "#0f172a" }}>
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
              icon={<RedoOutlined />}
              onClick={handleRetry}
              style={{ background: "#1b3f68", borderColor: "#1b3f68" }}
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
                      background: "#ffffff",
                      border: "1px solid #dbe2ea",
                      borderRadius: 16,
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
                                backgroundColor: "#ecfdf5",
                                borderColor: "#a7f3d0",
                                color: "#047857",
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
                        style={{
                          margin: "0 0 6px",
                          fontSize: 24,
                          lineHeight: 1.25,
                          color: "#0f172a",
                          letterSpacing: "-0.02em",
                        }}
                      >
                        {evaluation.title}
                      </Title>

                      <Text
                        className="tabular-nums"
                        style={{ color: "#475569", fontSize: 13.5, display: "block" }}
                      >
                        Durasi {formatTime(evaluation.durationUsedSeconds)} · Selesai{" "}
                        {new Date(evaluation.completedAt).toLocaleString("id-ID")}
                      </Text>

                      <Space wrap size={10} style={{ marginTop: 18 }}>
                        <Button
                          type="primary"
                          icon={<FileSearchOutlined />}
                          onClick={() => setActiveTab("review")}
                          style={{
                            background: "#1b3f68",
                            borderColor: "#1b3f68",
                            borderRadius: 10,
                            height: 38,
                            fontWeight: 600,
                          }}
                        >
                          Buka Review &amp; Pembahasan ({sessionQuestions.length})
                        </Button>
                        {wrongQuestionIds.length > 0 && (
                          <Button
                            icon={<PlayCircleOutlined />}
                            onClick={handleRetryWrong}
                            style={{
                              borderRadius: 10,
                              height: 38,
                              fontWeight: 600,
                              borderColor: "#1b3f68",
                              color: "#1b3f68",
                            }}
                          >
                            Latih Soal Salah ({wrongQuestionIds.length})
                          </Button>
                        )}
                      </Space>
                    </div>

                    <div
                      style={{
                        background: "#f8fafc",
                        border: "1px solid #dbe2ea",
                        borderRadius: 14,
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
                        strokeColor={evaluation.passedAllPassingGrades ? "#047857" : "#1b3f68"}
                        format={(p) => (
                          <span
                            className="tabular-nums"
                            style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}
                          >
                            {p}%
                          </span>
                        )}
                      />
                      <div>
                        <Text
                          style={{
                            fontSize: 12,
                            color: "#475569",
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
                              color: "#0f172a",
                              letterSpacing: "-0.02em",
                            }}
                          >
                            {evaluation.totalScore}
                          </span>
                          <span style={{ fontSize: 14, color: "#64748b", marginLeft: 4 }}>
                            / {evaluation.maxTotalScore}
                          </span>
                        </div>
                        <Text style={{ fontSize: 11.5, color: "#64748b", display: "block", marginTop: 4 }}>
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
                            background: "#ffffff",
                            border: "1px solid #dbe2ea",
                            borderRadius: 14,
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
                                      backgroundColor: "#ecfdf5",
                                      borderColor: "#a7f3d0",
                                      color: "#047857",
                                      borderRadius: 999,
                                      fontWeight: 600,
                                      paddingInline: 10,
                                      margin: 0,
                                    }
                                  : {
                                      backgroundColor: "#fef2f2",
                                      borderColor: "#fecaca",
                                      color: "#b91c1c",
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
                            <span style={{ fontSize: 26, fontWeight: 700, color: "#0f172a" }}>
                              {item.score}
                            </span>
                            <span style={{ fontSize: 13, color: "#64748b" }}>/ {item.maxScore}</span>
                          </div>

                          <Progress
                            percent={pct}
                            showInfo={false}
                            strokeColor={item.passed ? "#047857" : "#dc2626"}
                            railColor="#e2e8f0"
                            size="small"
                            style={{ marginBottom: 10 }}
                          />

                          <div
                            className="tabular-nums"
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              fontSize: 12.5,
                              color: "#475569",
                            }}
                          >
                            <span>
                              Target PG: <strong style={{ color: "#0f172a" }}>{item.passingGrade}</strong>
                            </span>
                            <span>
                              Poin 5:{" "}
                              <strong style={{ color: "#0f172a" }}>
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
                      background: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: 14,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        padding: "14px 20px",
                        background: "#f8fafc",
                        borderBottom: "1px solid #e2e8f0",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 8,
                      }}
                    >
                      <div>
                        <Text strong style={{ fontSize: 15, color: "#0f172a", display: "block" }}>
                          Analisis Performa per Topik
                        </Text>
                        <Text style={{ fontSize: 12.5, color: "#64748b" }}>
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
                            <Text strong style={{ color: "#0f172a", fontSize: 13.5 }}>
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
                            <Text className="tabular-nums" style={{ color: "#334155", fontSize: 13 }}>
                              <strong style={{ color: "#0f172a" }}>{r.earnedScore}</strong> /{" "}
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
                              pct < 60 ? "#dc2626" : pct < 80 ? "#d97706" : "#047857";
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
                                  railColor="#e2e8f0"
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
                                borderColor: "#cbd5e1",
                                color: "#1b3f68",
                                background: "#f8fafc",
                                fontWeight: 600,
                                borderRadius: 8,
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
                              background: "#ffffff",
                              border: "1px solid #dbe2ea",
                              borderRadius: 16,
                              overflow: "hidden",
                            }}
                          >
                            <div
                              style={{
                                padding: "14px 18px",
                                borderBottom: "1px solid #e2e8f0",
                                background: "#f8fafc",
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
                                  <RiseOutlined style={{ color: "#1b3f68", fontSize: 16 }} />
                                  <Text strong style={{ fontSize: 14.5, color: "#0f172a" }}>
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
                                borderBottom: "1px solid #e2e8f0",
                              }}
                            >
                              <div style={{ padding: "12px 10px", textAlign: "center", borderRight: "1px solid #f1f5f9" }}>
                                <Text style={{ fontSize: 11, color: "#64748b", display: "block" }}>
                                  Peringkat
                                </Text>
                                <Text strong style={{ fontSize: 15, color: "#1b3f68" }}>
                                  #{est.rank.toLocaleString("id-ID")}
                                </Text>
                              </div>
                              <div style={{ padding: "12px 10px", textAlign: "center", borderRight: "1px solid #f1f5f9" }}>
                                <Text style={{ fontSize: 11, color: "#64748b", display: "block" }}>
                                  Persentil
                                </Text>
                                <Text strong style={{ fontSize: 15, color: "#0f172a" }}>
                                  Top {est.topPercentile}%
                                </Text>
                              </div>
                              <div style={{ padding: "12px 10px", textAlign: "center" }}>
                                <Text style={{ fontSize: 11, color: "#64748b", display: "block" }}>
                                  vs Rata-rata
                                </Text>
                                <Text
                                  strong
                                  style={{
                                    fontSize: 15,
                                    color: est.deltaFromAverage >= 0 ? "#047857" : "#b45309",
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
                                      background: entry.isCurrentUser ? "#eff6ff" : "#ffffff",
                                      border: entry.isCurrentUser
                                        ? "1px solid #93c5fd"
                                        : "1px solid #f1f5f9",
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
                                            ? "#1b3f68"
                                            : isTop3
                                            ? "#fef3c7"
                                            : "#f1f5f9",
                                          color: entry.isCurrentUser
                                            ? "#ffffff"
                                            : isTop3
                                            ? "#92400e"
                                            : "#475569",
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
                                            color: entry.isCurrentUser ? "#1b3f68" : "#0f172a",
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
                                          color: entry.isCurrentUser ? "#1b3f68" : "#0f172a",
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
                                          color: entry.passedPg ? "#047857" : "#b45309",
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
                      background: "#ffffff",
                      border: "1px solid #dbe2ea",
                      borderRadius: 12,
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
                        background: "#ffffff",
                        border: "1px solid #dbe2ea",
                        borderRadius: 14,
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
                            <Card key={q.id} style={{ borderRadius: 14 }}>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  flexWrap: "wrap",
                                  gap: 8,
                                  marginBottom: 14,
                                  paddingBottom: 10,
                                  borderBottom: "1px solid #e2e8f0",
                                }}
                              >
                                <Space wrap>
                                  <Text strong style={{ fontSize: 15, color: "#0f172a" }}>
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

                              <Paragraph style={{ fontSize: 15.5, lineHeight: 1.65, marginBottom: 14, color: "#0f172a" }}>
                                {q.prompt}
                              </Paragraph>

                              <QuestionPromptMedia question={q} compact />

                              {q.options.some((o) => Boolean(o.svg)) ? (
                                <div className="exam-options-figural-grid" style={{ marginBottom: 16 }}>
                                  {q.options.map((opt) => {
                                    const isUser = opt.label === userLabel;
                                    const isBest = opt.score === 5;
                                    let bg = "#ffffff";
                                    let border = "1px solid #cbd5e1";

                                    if (isBest) {
                                      bg = "#ecfdf5";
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
                                            dangerouslySetInnerHTML={{ __html: opt.svg }}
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
                                    let bg = "#ffffff";
                                    let border = "1px solid #cbd5e1";

                                    if (isBest) {
                                      bg = "#ecfdf5";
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
                                                    backgroundColor: "#047857",
                                                    borderColor: "#047857",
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
                                          <Text style={{ fontSize: 14.5, color: "#0f172a" }}>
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
                                  background: "#f8fafc",
                                  border: "1px solid #dbe2ea",
                                  borderRadius: 10,
                                  padding: "12px 14px",
                                }}
                              >
                                <Text
                                  strong
                                  style={{
                                    display: "block",
                                    fontSize: 13,
                                    color: "#1b3f68",
                                    marginBottom: 4,
                                  }}
                                >
                                  Pembahasan (Jawaban Terbaik: {bestOpt?.label})
                                </Text>
                                <Text style={{ fontSize: 13.5, color: "#334155", lineHeight: 1.6 }}>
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
