"use client";

import React, { useMemo } from "react";
import { Typography, Row, Col, Card, Progress, Tag, Button, Empty, Space } from "antd";
import { PlayCircleOutlined, WarningOutlined, CheckCircleOutlined } from "@ant-design/icons";
import { OFFICIAL_SKD_CONFIG, SUBTEST_COLORS } from "@/lib/scoring";
import { ExamEvaluation, Subtest } from "@/types/exam";

const { Title, Text } = Typography;

interface ProgressAnalyticsProps {
  evaluations: ExamEvaluation[];
  onPracticeTopic: (topic: string) => void;
}

export function ProgressAnalytics({
  evaluations,
  onPracticeTopic,
}: ProgressAnalyticsProps) {
  const fullTryouts = useMemo(
    () =>
      evaluations
        .filter((e) => e.mode === "tryout_cat" && e.maxTotalScore === 550)
        .slice()
        .reverse(), // chronological order (oldest -> newest)
    [evaluations]
  );

  const subtestAverages = useMemo(() => {
    if (fullTryouts.length === 0) return null;
    const sum = { TWK: 0, TIU: 0, TKP: 0 };
    for (const ev of fullTryouts) {
      sum.TWK += ev.subtestScores.TWK.score;
      sum.TIU += ev.subtestScores.TIU.score;
      sum.TKP += ev.subtestScores.TKP.score;
    }
    const n = fullTryouts.length;
    return {
      TWK: Math.round(sum.TWK / n),
      TIU: Math.round(sum.TIU / n),
      TKP: Math.round(sum.TKP / n),
    };
  }, [fullTryouts]);

  const topicWeaknesses = useMemo(() => {
    const map = new Map<
      string,
      { topic: string; subtest: Subtest; earned: number; max: number; questions: number }
    >();
    for (const ev of evaluations) {
      for (const ts of ev.topicStats) {
        const existing = map.get(`${ts.subtest}::${ts.topic}`);
        if (existing) {
          existing.earned += ts.earnedScore;
          existing.max += ts.maxScore;
          existing.questions += ts.totalQuestions;
        } else {
          map.set(`${ts.subtest}::${ts.topic}`, {
            topic: ts.topic,
            subtest: ts.subtest,
            earned: ts.earnedScore,
            max: ts.maxScore,
            questions: ts.totalQuestions,
          });
        }
      }
    }
    return Array.from(map.values())
      .map((item) => ({
        ...item,
        accuracy: item.max > 0 ? Math.round((item.earned / item.max) * 100) : 0,
      }))
      .sort((a, b) => a.accuracy - b.accuracy);
  }, [evaluations]);

  if (evaluations.length === 0) {
    return (
      <div className="list-row-card" style={{ justifyContent: "center", paddingBlock: 48 }}>
        <Empty description="Selesaikan minimal 1 sesi tryout atau latihan untuk melihat grafik progres dan analitik kelemahan." />
      </div>
    );
  }

  // SVG Chart geometry
  const chartW = 640;
  const chartH = 210;
  const padX = 40;
  const padY = 24;
  const plotW = chartW - padX * 2;
  const plotH = chartH - padY * 2;
  const totalPgLine =
    OFFICIAL_SKD_CONFIG.TWK.passingGrade +
    OFFICIAL_SKD_CONFIG.TIU.passingGrade +
    OFFICIAL_SKD_CONFIG.TKP.passingGrade; // 311

  const toY = (score: number) => padY + plotH - (Math.min(550, Math.max(0, score)) / 550) * plotH;
  const pgY = toY(totalPgLine);

  const chartPoints = fullTryouts.map((ev, idx) => {
    const x =
      fullTryouts.length === 1
        ? padX + plotW / 2
        : padX + (idx / (fullTryouts.length - 1)) * plotW;
    const y = toY(ev.totalScore);
    return { x, y, ev };
  });

  const polylinePoints = chartPoints.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Tren Skor Tryout SKD */}
      <Card
        title="Grafik Tren Skor Tryout SKD (Skala 550)"
        size="small"
        style={{ borderRadius: 14, borderColor: "#e2e8f0" }}
      >
        {fullTryouts.length === 0 ? (
          <Text type="secondary" style={{ display: "block", padding: "16px 0" }}>
            Belum ada riwayat Tryout SKD 110 soal. Selesaikan 1 Tryout SKD penuh untuk melihat grafik tren skor.
          </Text>
        ) : (
          <div style={{ width: "100%", overflowX: "auto" }}>
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              style={{ width: "100%", maxHeight: 240, display: "block" }}
              role="img"
              aria-label="Grafik tren skor tryout SKD"
            >
              {/* Horizontal grid lines */}
              {[0, 200, 311, 400, 550].map((val) => {
                const y = toY(val);
                const isPg = val === 311;
                return (
                  <g key={val}>
                    <line
                      x1={padX}
                      y1={y}
                      x2={chartW - padX}
                      y2={y}
                      stroke={isPg ? "#16a34a" : "#e2e8f0"}
                      strokeDasharray={isPg ? "5 4" : undefined}
                      strokeWidth={isPg ? 1.5 : 1}
                    />
                    <text
                      x={padX - 6}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="10"
                      fill={isPg ? "#047857" : "#64748b"}
                      fontWeight={isPg ? 600 : 400}
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              <text x={chartW - padX} y={pgY - 6} textAnchor="end" fontSize="10" fill="#047857">
                Ambang PG Total (311)
              </text>

              {chartPoints.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#28527a"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={polylinePoints}
                />
              )}

              {chartPoints.map((pt, i) => (
                <g key={pt.ev.sessionId}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={5}
                    fill={pt.ev.passedAllPassingGrades ? "#16a34a" : "#28527a"}
                    stroke="#ffffff"
                    strokeWidth={2}
                  />
                  <text
                    x={pt.x}
                    y={pt.y - 10}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight={600}
                    fill="#1e293b"
                  >
                    {pt.ev.totalScore}
                  </text>
                  <text
                    x={pt.x}
                    y={chartH - 4}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#64748b"
                  >
                    #{i + 1}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        )}
      </Card>

      {/* Rata-Rata Subtes vs Passing Grade */}
      {subtestAverages && (
        <Row gutter={[16, 16]}>
          {(
            [
              { key: "TWK" as const, max: 150, pg: OFFICIAL_SKD_CONFIG.TWK.passingGrade },
              { key: "TIU" as const, max: 175, pg: OFFICIAL_SKD_CONFIG.TIU.passingGrade },
              { key: "TKP" as const, max: 225, pg: OFFICIAL_SKD_CONFIG.TKP.passingGrade },
            ]
          ).map((item) => {
            const avg = subtestAverages[item.key];
            const passed = avg >= item.pg;
            return (
              <Col xs={24} md={8} key={item.key}>
                <Card size="small" style={{ borderRadius: 12, borderColor: "#e2e8f0" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 8,
                    }}
                  >
                    <Tag color={SUBTEST_COLORS[item.key]} style={{ margin: 0 }}>
                      Rata-rata {item.key}
                    </Tag>
                    <Text
                      className="tabular-nums"
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: passed ? "#047857" : "#b45309",
                      }}
                    >
                      {passed ? "Di atas PG" : `Kurang ${item.pg - avg} poin`}
                    </Text>
                  </div>
                  <Title level={4} className="tabular-nums" style={{ margin: "0 0 6px" }}>
                    {avg} <Text type="secondary" style={{ fontSize: 13 }}>/ {item.max}</Text>
                  </Title>
                  <Progress
                    percent={Math.round((avg / item.max) * 100)}
                    showInfo={false}
                    size="small"
                    strokeColor={passed ? "#16a34a" : "#d97706"}
                  />
                  <Text type="secondary" className="tabular-nums" style={{ fontSize: 12 }}>
                    Passing Grade resmi: {item.pg}
                  </Text>
                </Card>
              </Col>
            );
          })}
        </Row>
      )}

      {/* Analitik Kelemahan Per Topik */}
      <Card
        title="Analitik Kelemahan Per Topik (Diurutkan dari Akurasi Terendah)"
        size="small"
        style={{ borderRadius: 14, borderColor: "#e2e8f0" }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {topicWeaknesses.map((item) => {
            const isWeak = item.accuracy < 70;
            return (
              <div
                key={`${item.subtest}-${item.topic}`}
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  paddingBlock: 8,
                  borderBottom: "1px solid #f1f5f9",
                }}
              >
                <div style={{ flex: "1 1 260px", minWidth: 0 }}>
                  <Space size={8} style={{ marginBottom: 4 }}>
                    <Tag color={SUBTEST_COLORS[item.subtest]} style={{ margin: 0 }}>
                      {item.subtest}
                    </Tag>
                    <Text strong>{item.topic}</Text>
                    {isWeak ? (
                      <Tag icon={<WarningOutlined />} color="warning" style={{ margin: 0 }}>
                        Perlu Latihan
                      </Tag>
                    ) : (
                      <Tag
                        icon={<CheckCircleOutlined />}
                        style={{
                          backgroundColor: "#ecfdf5",
                          borderColor: "#a7f3d0",
                          color: "#047857",
                          margin: 0,
                        }}
                      >
                        Kuat
                      </Tag>
                    )}
                  </Space>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Progress
                      percent={item.accuracy}
                      size="small"
                      strokeColor={isWeak ? "#d97706" : "#16a34a"}
                      style={{ flex: 1, margin: 0 }}
                    />
                    <Text type="secondary" className="tabular-nums" style={{ fontSize: 12 }}>
                      {item.earned}/{item.max} poin
                    </Text>
                  </div>
                </div>

                <Button
                  size="small"
                  shape="round"
                  icon={<PlayCircleOutlined />}
                  onClick={() => onPracticeTopic(item.topic)}
                >
                  Latih Topik
                </Button>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
