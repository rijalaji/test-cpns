"use client";

import React, { useMemo } from "react";
import dynamic from "next/dynamic";
import Highcharts from "highcharts";
import { Typography, Row, Col, Card, Progress, Tag, Button, Empty, Space, Spin } from "antd";
import { PlayCircleOutlined, WarningOutlined, CheckCircleOutlined } from "@ant-design/icons";
import { OFFICIAL_SKD_CONFIG, SUBTEST_COLORS, SUBTEST_HEX } from "@/lib/scoring";
import { useThemeMode } from "@/lib/theme-store";
import { ExamEvaluation, Subtest } from "@/types/exam";

const HighchartsReact = dynamic(() => import("highcharts-react-official"), {
  ssr: false,
  loading: () => (
    <div style={{ height: 280, display: "grid", placeItems: "center" }}>
      <Spin />
    </div>
  ),
});

const { Title, Text } = Typography;

interface ProgressAnalyticsProps {
  evaluations: ExamEvaluation[];
  onPracticeTopic: (topic: string) => void;
}

export function ProgressAnalytics({
  evaluations,
  onPracticeTopic,
}: ProgressAnalyticsProps) {
  const isDark = useThemeMode() === "dark";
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

  const totalPgLine =
    OFFICIAL_SKD_CONFIG.TWK.passingGrade +
    OFFICIAL_SKD_CONFIG.TIU.passingGrade +
    OFFICIAL_SKD_CONFIG.TKP.passingGrade; // 311

  const chartOptions = useMemo<Highcharts.Options>(
    () => ({
      chart: {
        type: "areaspline",
        height: 300,
        backgroundColor: "transparent",
        spacing: [16, 12, 8, 8],
        style: {
          fontFamily: "inherit",
        },
      },
      title: { text: undefined },
      credits: { enabled: false },
      xAxis: {
        categories: fullTryouts.map(
          (ev, idx) => `#${idx + 1} · ${ev.title.replace("Simulasi Tryout SKD CAT ", "")}`
        ),
        lineColor: isDark ? "#332d27" : "#dbd8cd",
        tickLength: 0,
        crosshair: {
          width: 1,
          color: isDark ? "#57534e" : "#9c9787",
          dashStyle: "ShortDot",
        },
        labels: {
          style: {
            color: isDark ? "#c4bdb2" : "#57534e",
            fontSize: "11.5px",
            fontWeight: "500",
          },
        },
      },
      yAxis: {
        title: {
          text: undefined,
        },
        min: 0,
        max: 550,
        tickPositions: [0, 150, 311, 425, 550],
        gridLineColor: isDark ? "#28231e" : "#eae4d8",
        labels: {
          style: { color: isDark ? "#938b7f" : "#78716c", fontSize: "11.5px" },
        },
        plotBands: [
          {
            from: totalPgLine,
            to: 550,
            color: isDark ? "rgba(47, 94, 65, 0.14)" : "rgba(47, 94, 65, 0.05)",
          },
        ],
        plotLines: [
          {
            value: totalPgLine,
            color: isDark ? "#6ee7b7" : "#2f5e41",
            dashStyle: "Dash",
            width: 1.5,
            zIndex: 4,
            label: {
              text: `Ambang PG Total (${totalPgLine})`,
              align: "right",
              x: -6,
              y: -6,
              style: {
                color: isDark ? "#6ee7b7" : "#2f5e41",
                fontSize: "11px",
                fontWeight: "600",
              },
            },
          },
        ],
      },
      legend: {
        align: "center",
        verticalAlign: "bottom",
        itemDistance: 20,
        itemStyle: {
          color: isDark ? "#c4bdb2" : "#57534e",
          fontSize: "12px",
          fontWeight: "600",
        },
        itemHoverStyle: {
          color: isDark ? "#f5f1e8" : "#1c1917",
        },
        itemHiddenStyle: {
          color: isDark ? "#78716c" : "#a8a29e",
        },
      },
      tooltip: {
        shared: true,
        useHTML: true,
        backgroundColor: isDark ? "#24201c" : "#ffffff",
        borderColor: isDark ? "#332d27" : "#dbd8cd",
        borderRadius: 10,
        padding: 12,
        shadow: {
          color: "rgba(28, 25, 23, 0.16)",
          offsetX: 0,
          offsetY: 4,
          width: 12,
        },
        style: { color: isDark ? "#f5f1e8" : "#1c1917", fontSize: "12.5px" },
      },
      plotOptions: {
        areaspline: {
          lineWidth: 2.8,
          fillColor: {
            linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
            stops: isDark
              ? [
                  [0, "rgba(237, 115, 46, 0.25)"],
                  [1, "rgba(237, 115, 46, 0.02)"],
                ]
              : [
                  [0, "rgba(198, 82, 5, 0.16)"],
                  [1, "rgba(198, 82, 5, 0.01)"],
                ],
          },
          marker: {
            enabled: true,
            radius: 4.5,
            lineWidth: 2,
            lineColor: isDark ? "#1b1815" : "#ffffff",
          },
        },
        line: {
          lineWidth: 2,
          dashStyle: "ShortDash",
          marker: {
            enabled: true,
            radius: 3.5,
            lineWidth: 1.5,
            lineColor: isDark ? "#1b1815" : "#ffffff",
          },
        },
      },
      series: [
        {
          type: "areaspline",
          name: "Total SKD (550)",
          color: isDark ? "#ed732e" : "#c65205",
          dataLabels: {
            enabled: true,
            format: "{y}",
            y: -8,
            style: {
              color: isDark ? "#f5f1e8" : "#1c1917",
              fontSize: "11.5px",
              fontWeight: "700",
              textOutline: isDark ? "2px #1b1815" : "2px #ffffff",
            },
          },
          data: fullTryouts.map((ev) => ev.totalScore),
        },
        {
          type: "line",
          name: "TWK",
          color: isDark ? SUBTEST_HEX.TWK.dark : SUBTEST_HEX.TWK.light,
          visible: false,
          data: fullTryouts.map((ev) => ev.subtestScores.TWK.score),
        },
        {
          type: "line",
          name: "TIU",
          color: isDark ? SUBTEST_HEX.TIU.dark : SUBTEST_HEX.TIU.light,
          visible: false,
          data: fullTryouts.map((ev) => ev.subtestScores.TIU.score),
        },
        {
          type: "line",
          name: "TKP",
          color: isDark ? SUBTEST_HEX.TKP.dark : SUBTEST_HEX.TKP.light,
          visible: false,
          data: fullTryouts.map((ev) => ev.subtestScores.TKP.score),
        },
      ],
    }),
    [fullTryouts, totalPgLine, isDark]
  );

  if (evaluations.length === 0) {
    return (
      <div className="list-row-card" style={{ justifyContent: "center", paddingBlock: 48 }}>
        <Empty description="Selesaikan minimal 1 sesi tryout atau latihan untuk melihat grafik progres dan analitik kelemahan." />
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Tren Skor Tryout SKD (Highcharts Line Chart) */}
      <Card
        style={{ borderRadius: 16, borderColor: "var(--app-border)", overflow: "hidden" }}
        styles={{
          header: {
            padding: "14px 20px",
            background: "var(--app-subtle)",
            borderBottom: "1px solid var(--app-border)",
          },
          body: { padding: "18px 20px" },
        }}
        title={
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <Text strong style={{ fontSize: 15, color: "var(--app-text)" }}>
              Grafik Tren Skor Tryout SKD (Skala 550)
            </Text>
            <Tag color="orange" style={{ margin: 0, fontWeight: 600 }}>
              {fullTryouts.length} tryout
            </Tag>
          </div>
        }
      >
        {fullTryouts.length === 0 ? (
          <Text type="secondary" style={{ display: "block", padding: "8px 0" }}>
            Belum ada riwayat Tryout SKD 110 soal. Selesaikan 1 Tryout SKD penuh untuk melihat grafik tren skor.
          </Text>
        ) : (
          <HighchartsReact highcharts={Highcharts} options={chartOptions} />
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
                <Card
                  style={{ borderRadius: 16, borderColor: "var(--app-border)" }}
                  styles={{ body: { padding: "16px 18px" } }}
                >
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
                        color: passed ? "#2f5e41" : "#b45309",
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
                    strokeColor={passed ? "#2f5e41" : "#d97706"}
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
        style={{ borderRadius: 16, borderColor: "var(--app-border)", overflow: "hidden" }}
        styles={{
          header: {
            padding: "14px 20px",
            background: "var(--app-subtle)",
            borderBottom: "1px solid var(--app-border)",
          },
          body: { padding: 0 },
        }}
        title={
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <Text strong style={{ fontSize: 15, color: "var(--app-text)" }}>
              Analitik Kelemahan Per Topik (Diurutkan dari Akurasi Terendah)
            </Text>
            <Tag style={{ margin: 0, fontWeight: 600 }}>
              {topicWeaknesses.length} topik
            </Tag>
          </div>
        }
      >
        <div>
          {topicWeaknesses.map((item, idx) => {
            const isWeak = item.accuracy < 70;
            const barColor = item.accuracy < 60 ? "#dc2626" : isWeak ? "#d97706" : "#2f5e41";
            return (
              <div
                key={`${item.subtest}-${item.topic}`}
                className="analytics-weakness-row"
                style={{
                  borderTop: idx === 0 ? "none" : "1px solid var(--app-border-subtle)",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <Space size={8} wrap>
                    <Tag color={SUBTEST_COLORS[item.subtest]} style={{ margin: 0, fontWeight: 600 }}>
                      {item.subtest}
                    </Tag>
                    <Text strong style={{ fontSize: 14, color: "var(--app-text)" }}>
                      {item.topic}
                    </Text>
                    {isWeak ? (
                      <Tag icon={<WarningOutlined />} color="warning" style={{ margin: 0 }}>
                        Perlu Latihan
                      </Tag>
                    ) : (
                      <Tag
                        icon={<CheckCircleOutlined />}
                        style={{
                          backgroundColor: "var(--app-success-bg)",
                          borderColor: "var(--app-success-border)",
                          color: "#2f5e41",
                          margin: 0,
                        }}
                      >
                        Kuat
                      </Tag>
                    )}
                  </Space>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Progress
                    percent={item.accuracy}
                    size="small"
                    showInfo={false}
                    strokeColor={barColor}
                    railColor="var(--app-border)"
                    style={{ flex: 1, margin: 0 }}
                  />
                  <Text
                    strong
                    className="tabular-nums"
                    style={{
                      fontSize: 12.5,
                      color: barColor,
                      minWidth: 36,
                      textAlign: "right",
                    }}
                  >
                    {item.accuracy}%
                  </Text>
                  <Text type="secondary" className="tabular-nums" style={{ fontSize: 12, whiteSpace: "nowrap" }}>
                    {item.earned}/{item.max}
                  </Text>
                </div>

                <div style={{ justifySelf: "end" }}>
                  <Button
                    size="small"
                    icon={<PlayCircleOutlined />}
                    onClick={() => onPracticeTopic(item.topic)}
                    style={{
                      borderRadius: 999,
                      height: 32,
                      paddingInline: 14,
                      fontWeight: 600,
                      borderColor: "var(--app-border)",
                      color: "var(--app-text)",
                      background: "var(--app-subtle)",
                    }}
                  >
                    Latih
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
