"use client";

import React, { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Layout,
  Typography,
  Card,
  Row,
  Col,
  Button,
  Tag,
  Space,
  Statistic,
  Progress,
  Segmented,
  Alert,
  Result,
  Spin,
  Table,
  Divider,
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
} from "@ant-design/icons";
import { QuestionPromptMedia } from "@/components/QuestionPromptMedia";
import { toggleBookmark, useBookmarkedIds } from "@/lib/bookmark-store";
import { getAllManagedQuestions } from "@/lib/package-store";
import { estimateNationalRank } from "@/lib/ranking";
import { SUBTEST_COLORS, evaluateSession, formatTime } from "@/lib/scoring";
import { createNewSession, createWrongReviewSession } from "@/lib/storage";
import { useSession } from "@/lib/use-sessions";
import { Question, Subtest } from "@/types/exam";

const { Header, Content } = Layout;
const { Title, Text, Paragraph } = Typography;

type ReviewFilter = "all" | "suboptimal" | "flagged";

export default function ResultPage() {
  const params = useParams<{ sessionId: string }>();
  const router = useRouter();
  const sessionId = params.sessionId;

  const { session, loading } = useSession(sessionId);
  const bookmarkedIds = useBookmarkedIds();
  const [filter, setFilter] = useState<ReviewFilter>("all");

  const allQuestions = useMemo(() => getAllManagedQuestions(), []);

  const questionMap = useMemo(
    () => new Map<string, Question>(allQuestions.map((q) => [q.id, q])),
    [allQuestions]
  );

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
  }, [session, sessionQuestions, filter]);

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

  return (
    <Layout style={{ minHeight: "100vh", background: "#f5f7fa" }}>
      <Header
        className="no-print"
        style={{
          background: "#fff",
          borderBottom: "1px solid #e5e7eb",
          padding: "0 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          zIndex: 10,
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        <Space>
          <Button icon={<HomeOutlined />} onClick={() => router.push("/")}>
            Beranda
          </Button>
          <Title level={5} style={{ margin: 0 }}>
            Hasil & Pembahasan
          </Title>
        </Space>
        <Space wrap size={8}>
          <Button icon={<PrinterOutlined />} onClick={() => window.print()}>
            Cetak / PDF
          </Button>
          {wrongQuestionIds.length > 0 && (
            <Button
              icon={<WarningOutlined />}
              onClick={handleRetryWrong}
            >
              Latih Soal Salah ({wrongQuestionIds.length})
            </Button>
          )}
          <Button type="primary" icon={<RedoOutlined />} onClick={handleRetry}>
            Ulangi Sesi
          </Button>
        </Space>
      </Header>

      <Content style={{ padding: "24px 16px", maxWidth: 1120, width: "100%", margin: "0 auto" }}>
        {/* Ringkasan Skor Utama */}
        <Card style={{ marginBottom: 20 }}>
          <Row gutter={[24, 24]} align="middle">
            <Col xs={24} md={14}>
              <Space orientation="vertical" size="small">
                <Tag
                  color={evaluation.passedAllPassingGrades ? "success" : "warning"}
                  style={{ fontSize: 13, padding: "4px 10px" }}
                >
                  {evaluation.passedAllPassingGrades
                    ? "MEMENUHI AMBANG BATAS (PASSING GRADE)"
                    : "BELUM MEMENUHI AMBANG BATAS"}
                </Tag>
                <Title level={3} style={{ margin: 0 }}>
                  {evaluation.title}
                </Title>
                <Text type="secondary">
                  Waktu pengerjaan: {formatTime(evaluation.durationUsedSeconds)} • Selesai pada{" "}
                  {new Date(evaluation.completedAt).toLocaleString("id-ID")}
                </Text>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  *Ambang batas disesuaikan secara proporsional dengan jumlah soal pada paket latihan ini (acuan resmi 110 soal: TWK 65, TIU 80, TKP 166).
                </Text>
              </Space>
            </Col>
            <Col xs={24} md={10}>
              <Row gutter={16}>
                <Col span={12}>
                  <Statistic
                    title="Total Skor"
                    value={evaluation.totalScore}
                    suffix={`/ ${evaluation.maxTotalScore}`}
                    prefix={<TrophyOutlined style={{ color: "#faad14" }} />}
                  />
                </Col>
                <Col span={12}>
                  <Statistic
                    title="Persentase"
                    value={
                      evaluation.maxTotalScore > 0
                        ? Math.round((evaluation.totalScore / evaluation.maxTotalScore) * 100)
                        : 0
                    }
                    suffix="%"
                  />
                </Col>
              </Row>
            </Col>
          </Row>
        </Card>

        {/* Simulasi Peringkat Nasional (untuk Tryout 110 Soal) */}
        {evaluation.maxTotalScore === 550 && (() => {
          const est = estimateNationalRank(evaluation.totalScore);
          return (
            <Card size="small" style={{ marginBottom: 20, borderRadius: 12 }}>
              <Row gutter={[16, 12]} align="middle">
                <Col xs={24} md={8}>
                  <Space size={8}>
                    <RiseOutlined style={{ color: "#28527a", fontSize: 18 }} />
                    <div>
                      <Text strong style={{ display: "block" }}>
                        Simulasi Peringkat Nasional (Estimasi)
                      </Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        Dibandingkan dengan {est.totalParticipants.toLocaleString("id-ID")} peserta simulasi
                      </Text>
                    </div>
                  </Space>
                </Col>
                <Col xs={8} md={5}>
                  <Text type="secondary" style={{ fontSize: 12, display: "block" }}>
                    Estimasi Peringkat
                  </Text>
                  <Text strong className="tabular-nums" style={{ fontSize: 18, color: "#28527a" }}>
                    #{est.rank.toLocaleString("id-ID")}
                  </Text>
                </Col>
                <Col xs={8} md={5}>
                  <Text type="secondary" style={{ fontSize: 12, display: "block" }}>
                    Persentil
                  </Text>
                  <Text strong className="tabular-nums" style={{ fontSize: 18 }}>
                    Top {est.topPercentile}%
                  </Text>
                </Col>
                <Col xs={8} md={6}>
                  <Text type="secondary" style={{ fontSize: 12, display: "block" }}>
                    Selisih Rata-rata ({est.nationalAverage})
                  </Text>
                  <Text
                    strong
                    className="tabular-nums"
                    style={{
                      fontSize: 18,
                      color: est.deltaFromAverage >= 0 ? "#047857" : "#b45309",
                    }}
                  >
                    {est.deltaFromAverage >= 0 ? `+${est.deltaFromAverage}` : est.deltaFromAverage} poin
                  </Text>
                </Col>
              </Row>
            </Card>
          );
        })()}

        {/* Rincian Per Subtes */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          {activeSubtests.map((subtest) => {
            const item = evaluation.subtestScores[subtest];
            const pct = item.maxScore > 0 ? Math.round((item.score / item.maxScore) * 100) : 0;
            return (
              <Col xs={24} md={8} key={subtest}>
                <Card size="small">
                  <Space
                    style={{ width: "100%", justifyContent: "space-between", marginBottom: 8 }}
                  >
                    <Tag color={SUBTEST_COLORS[subtest]}>{subtest}</Tag>
                    <Tag
                      color={item.passed ? undefined : "error"}
                      style={
                        item.passed
                          ? {
                              backgroundColor: "#ecfdf5",
                              borderColor: "#a7f3d0",
                              color: "#047857",
                              borderRadius: 999,
                              fontWeight: 600,
                              paddingInline: 10,
                            }
                          : { borderRadius: 999, fontWeight: 600, paddingInline: 10 }
                      }
                    >
                      {item.passed ? "Lulus PG" : "Di bawah PG"}
                    </Tag>
                  </Space>
                  <Statistic
                    value={item.score}
                    suffix={`/ ${item.maxScore}`}
                    styles={{ content: { fontSize: 24 } }}
                  />
                  <Progress
                    percent={pct}
                    status={item.passed ? "success" : "exception"}
                    size="small"
                    style={{ margin: "8px 0" }}
                  />
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    Target PG: <strong>{item.passingGrade}</strong> • Poin 5:{" "}
                    {item.optimalCount}/{item.totalCount} soal
                  </Text>
                </Card>
              </Col>
            );
          })}
        </Row>

        {/* Analisis Kelemahan Per Topik */}
        <Card title="Analisis Performa per Topik (Urutan Terlemah)" style={{ marginBottom: 24 }}>
          <Table
            dataSource={evaluation.topicStats}
            rowKey={(r) => `${r.subtest}-${r.topic}`}
            pagination={false}
            size="small"
            columns={[
              {
                title: "Subtes",
                dataIndex: "subtest",
                key: "subtest",
                width: 90,
                render: (val: Subtest) => <Tag color={SUBTEST_COLORS[val]}>{val}</Tag>,
              },
              {
                title: "Topik Materi",
                dataIndex: "topic",
                key: "topic",
              },
              {
                title: "Skor",
                key: "score",
                width: 110,
                render: (_, r) => `${r.earnedScore} / ${r.maxScore}`,
              },
              {
                title: "Penguasaan",
                dataIndex: "percentage",
                key: "percentage",
                width: 180,
                render: (pct: number) => (
                  <Progress
                    percent={pct}
                    size="small"
                    status={pct < 60 ? "exception" : pct < 80 ? "normal" : "success"}
                  />
                ),
              },
            ]}
          />
        </Card>

        <Divider />

        {/* Pembahasan Soal */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 16,
          }}
        >
          <Title level={4} style={{ margin: 0 }}>
            Review & Pembahasan Soal ({filteredQuestions.length})
          </Title>
          <Segmented
            value={filter}
            onChange={(val) => setFilter(val as ReviewFilter)}
            options={[
              { label: "Semua Soal", value: "all" },
              { label: "Perlu Evaluasi (<5 Poin)", value: "suboptimal" },
              { label: "Ditandai Ragu", value: "flagged" },
            ]}
          />
        </div>

        <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
          {filteredQuestions.map((q) => {
            const globalIndex = sessionQuestions.findIndex((item) => item.id === q.id);
            const userLabel = session.answers[q.id];
            const userOpt = q.options.find((o) => o.label === userLabel);
            const bestOpt = q.options.find((o) => o.score === 5);
            const userScore = userOpt ? userOpt.score : 0;

            return (
              <Card key={q.id}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 8,
                    marginBottom: 12,
                  }}
                >
                  <Space wrap>
                    <Text strong>Soal #{globalIndex + 1}</Text>
                    <Tag color={SUBTEST_COLORS[q.subtest]}>{q.subtest}</Tag>
                    <Tag>{q.topic}</Tag>
                    {userScore === 5 ? (
                      <Tag icon={<CheckCircleFilled />} color="success">
                        Optimal (+5)
                      </Tag>
                    ) : userLabel ? (
                      <Tag
                        icon={q.subtest === "TKP" ? <WarningOutlined /> : <CloseCircleFilled />}
                        color={q.subtest === "TKP" ? "warning" : "error"}
                      >
                        Poin Anda: +{userScore}
                      </Tag>
                    ) : (
                      <Tag color="default">Tidak Dijawab (0)</Tag>
                    )}
                  </Space>

                  <Button
                    className="no-print"
                    size="small"
                    type={bookmarkedIds.includes(q.id) ? "primary" : "default"}
                    ghost={bookmarkedIds.includes(q.id)}
                    icon={bookmarkedIds.includes(q.id) ? <BookFilled /> : <BookOutlined />}
                    onClick={() => toggleBookmark(q.id)}
                  >
                    {bookmarkedIds.includes(q.id) ? "Tersimpan" : "Simpan"}
                  </Button>
                </div>

                <Paragraph style={{ fontSize: 15, marginBottom: 12 }}>{q.prompt}</Paragraph>

                <QuestionPromptMedia question={q} compact />

                {q.options.some((o) => Boolean(o.svg)) ? (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(125px, 1fr))",
                      gap: 10,
                      width: "100%",
                      marginBottom: 16,
                    }}
                  >
                    {q.options.map((opt) => {
                      const isUser = opt.label === userLabel;
                      const isBest = opt.score === 5;
                      let bg = "#fff";
                      let border = "1px solid #e5e7eb";

                      if (isBest) {
                        bg = "#f6ffed";
                        border = "1px solid #52c41a";
                      } else if (isUser && !isBest) {
                        bg = "#fff2f0";
                        border = "1px solid #ff4d4f";
                      }

                      return (
                        <div
                          key={opt.label}
                          style={{
                            padding: 10,
                            borderRadius: 8,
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
                            <Text strong>{opt.label}</Text>
                            <Space size={4} wrap style={{ justifyContent: "center" }}>
                              {isUser && <Tag color="blue" style={{ margin: 0 }}>Pilihan Anda</Tag>}
                              {isBest && <Tag color="green" style={{ margin: 0 }}>Kunci (+5)</Tag>}
                            </Space>
                          </Space>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <Space orientation="vertical" size="small" style={{ width: "100%", marginBottom: 16 }}>
                    {q.options.map((opt) => {
                      const isUser = opt.label === userLabel;
                      const isBest = opt.score === 5;
                      let bg = "#fff";
                      let border = "1px solid #e5e7eb";

                      if (isBest) {
                        bg = "#f6ffed";
                        border = "1px solid #52c41a";
                      } else if (isUser && !isBest) {
                        bg = "#fff2f0";
                        border = "1px solid #ff4d4f";
                      }

                      return (
                        <div
                          key={opt.label}
                          style={{
                            padding: "8px 12px",
                            borderRadius: 6,
                            background: bg,
                            border,
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 8,
                          }}
                        >
                          <Text>
                            <strong>{opt.label}.</strong> {opt.text}
                          </Text>
                          <Space size={4} style={{ flexShrink: 0 }}>
                            {isUser && <Tag color="blue">Pilihan Anda</Tag>}
                            {q.subtest === "TKP" ? (
                              <Tag color={isBest ? "green" : "default"}>Bobot {opt.score}</Tag>
                            ) : (
                              isBest && <Tag color="green">Kunci (+5)</Tag>
                            )}
                          </Space>
                        </div>
                      );
                    })}
                  </Space>
                )}

                <Alert
                  type="info"
                  showIcon
                  title={`Pembahasan (Terbaik: ${bestOpt?.label})`}
                  description={q.explanation}
                />
              </Card>
            );
          })}
        </Space>
      </Content>
    </Layout>
  );
}
