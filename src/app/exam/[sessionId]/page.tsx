"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  App,
  Layout,
  Typography,
  Card,
  Row,
  Col,
  Button,
  Tag,
  Space,
  Radio,
  Drawer,
  Alert,
  Collapse,
  Spin,
  Result,
  Segmented,
  Tooltip,
} from "antd";
import {
  ClockCircleOutlined,
  FlagOutlined,
  FlagFilled,
  LeftOutlined,
  RightOutlined,
  CheckCircleOutlined,
  AppstoreOutlined,
  HomeOutlined,
  BulbOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
  BookOutlined,
  BookFilled,
} from "@ant-design/icons";
import { QuestionPromptMedia } from "@/components/QuestionPromptMedia";
import { toggleBookmark, useBookmarkedIds } from "@/lib/bookmark-store";
import { getAllManagedQuestions } from "@/lib/package-store";
import { SUBTEST_COLORS, formatTime } from "@/lib/scoring";
import { getSessionById, saveSession } from "@/lib/storage";
import { useSession } from "@/lib/use-sessions";
import { ExamSession, OptionLabel, Question } from "@/types/exam";

const { Header, Content } = Layout;
const { Title, Text, Paragraph } = Typography;

export default function ExamPage() {
  const params = useParams<{ sessionId: string }>();
  const router = useRouter();
  const { modal } = App.useApp();
  const sessionId = params.sessionId;

  const { session, loading } = useSession(sessionId);
  const bookmarkedIds = useBookmarkedIds();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [navFilter, setNavFilter] = useState<"all" | "unanswered" | "flagged">("all");
  const [hideTimer, setHideTimer] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if browser blocks fullscreen
    }
  };

  const questionMap = useMemo(
    () => new Map<string, Question>(getAllManagedQuestions().map((q) => [q.id, q])),
    []
  );

  const sessionQuestions = useMemo(() => {
    if (!session) return [];
    return session.questionIds
      .map((id) => questionMap.get(id))
      .filter((q): q is Question => Boolean(q));
  }, [session, questionMap]);

  const finishExam = useCallback(
    (current: ExamSession) => {
      const completed: ExamSession = {
        ...current,
        status: "completed",
        finishedAt: Date.now(),
      };
      saveSession(completed);
      router.replace(`/result/${completed.id}`);
    },
    [router]
  );

  const isTimedActive = Boolean(
    session && session.status !== "completed" && session.durationSeconds > 0
  );

  // Countdown timer for timed sessions
  useEffect(() => {
    if (!isTimedActive) {
      return;
    }

    const interval = setInterval(() => {
      const current = getSessionById(sessionId);
      if (!current || current.status === "completed") {
        clearInterval(interval);
        return;
      }
      if (current.remainingSeconds <= 1) {
        clearInterval(interval);
        const finished: ExamSession = {
          ...current,
          remainingSeconds: 0,
          status: "completed",
          finishedAt: Date.now(),
        };
        saveSession(finished);
        router.replace(`/result/${finished.id}`);
        return;
      }
      saveSession({
        ...current,
        remainingSeconds: current.remainingSeconds - 1,
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isTimedActive, sessionId, router]);

  const updateAndSave = useCallback(
    (updater: (prev: ExamSession) => ExamSession) => {
      const current = getSessionById(sessionId);
      if (!current) return;
      saveSession(updater(current));
    },
    [sessionId]
  );

  // Keyboard shortcuts for CAT-like desktop speed: A-E / 1-5, ArrowLeft/Right, R
  useEffect(() => {
    if (!session || session.status === "completed" || sessionQuestions.length === 0) {
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      const activeQ = sessionQuestions[session.currentIndex] ?? sessionQuestions[0];
      const key = e.key.toLowerCase();

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        const prevIdx = Math.max(0, session.currentIndex - 1);
        updateAndSave((prev) => ({ ...prev, currentIndex: prevIdx }));
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        const nextIdx = Math.min(sessionQuestions.length - 1, session.currentIndex + 1);
        updateAndSave((prev) => ({ ...prev, currentIndex: nextIdx }));
        return;
      }
      if (key === "r" || key === "f") {
        e.preventDefault();
        updateAndSave((prev) => {
          const exists = prev.flaggedIds.includes(activeQ.id);
          return {
            ...prev,
            flaggedIds: exists
              ? prev.flaggedIds.filter((id) => id !== activeQ.id)
              : [...prev.flaggedIds, activeQ.id],
          };
        });
        return;
      }

      const optionMap: Record<string, OptionLabel> = {
        a: "A",
        b: "B",
        c: "C",
        d: "D",
        e: "E",
        "1": "A",
        "2": "B",
        "3": "C",
        "4": "D",
        "5": "E",
      };
      const chosen = optionMap[key];
      if (chosen && activeQ.options.some((o) => o.label === chosen)) {
        e.preventDefault();
        updateAndSave((prev) => ({
          ...prev,
          answers: { ...prev.answers, [activeQ.id]: chosen },
        }));
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [session, sessionQuestions, updateAndSave]);

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!session || sessionQuestions.length === 0) {
    return (
      <div style={{ padding: 32 }}>
        <Result
          status="404"
          title="Sesi Ujian Tidak Ditemukan"
          subTitle="Sesi mungkin sudah dihapus atau tautan tidak valid."
          extra={
            <Button type="primary" onClick={() => router.push("/")}>
              Kembali ke Beranda
            </Button>
          }
        />
      </div>
    );
  }

  if (session.status === "completed") {
    return (
      <div style={{ padding: 32 }}>
        <Result
          status="success"
          title="Ujian Sudah Selesai"
          subTitle="Anda dapat melihat skor dan pembahasan lengkap untuk sesi ini."
          extra={
            <Button type="primary" onClick={() => router.replace(`/result/${session.id}`)}>
              Lihat Hasil & Pembahasan
            </Button>
          }
        />
      </div>
    );
  }

  const currentQuestion = sessionQuestions[session.currentIndex] ?? sessionQuestions[0];
  const selectedAnswer = session.answers[currentQuestion.id];
  const isFlagged = session.flaggedIds.includes(currentQuestion.id);

  const answeredCount = Object.keys(session.answers).length;
  const flaggedCount = session.flaggedIds.length;
  const unansweredCount = sessionQuestions.length - answeredCount;

  const handleSelectOption = (label: OptionLabel) => {
    updateAndSave((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [currentQuestion.id]: label,
      },
    }));
  };

  const handleToggleFlag = () => {
    updateAndSave((prev) => {
      const exists = prev.flaggedIds.includes(currentQuestion.id);
      return {
        ...prev,
        flaggedIds: exists
          ? prev.flaggedIds.filter((id) => id !== currentQuestion.id)
          : [...prev.flaggedIds, currentQuestion.id],
      };
    });
  };

  const handleGoTo = (index: number) => {
    const clamped = Math.max(0, Math.min(sessionQuestions.length - 1, index));
    updateAndSave((prev) => ({ ...prev, currentIndex: clamped }));
    setDrawerOpen(false);
  };

  const handleConfirmFinish = () => {
    modal.confirm({
      title: "Akhiri Ujian Sekarang?",
      content: `Anda telah menjawab ${answeredCount} dari ${sessionQuestions.length} soal (${unansweredCount} belum dijawab, ${flaggedCount} ditandai ragu-ragu).`,
      okText: "Ya, Selesai & Lihat Nilai",
      cancelText: "Lanjut Mengerjakan",
      okType: "primary",
      onOk: () => finishExam(session),
    });
  };

  const renderNumberGrid = () => {
    const filteredItems = sessionQuestions
      .map((q, idx) => ({ q, idx }))
      .filter(({ q }) => {
        if (navFilter === "unanswered") return !session.answers[q.id];
        if (navFilter === "flagged") return session.flaggedIds.includes(q.id);
        return true;
      });

    return (
      <div>
        <Space wrap size={[6, 6]} style={{ marginBottom: 12 }}>
          <Tag color="green" className="tabular-nums">Dijawab: {answeredCount}</Tag>
          <Tag color="gold" className="tabular-nums">Ragu: {flaggedCount}</Tag>
          <Tag className="tabular-nums">Kosong: {unansweredCount}</Tag>
        </Space>

        <Segmented
          block
          size="small"
          value={navFilter}
          onChange={(val) => setNavFilter(val as "all" | "unanswered" | "flagged")}
          style={{ marginBottom: 14 }}
          options={[
            { label: "Semua", value: "all" },
            { label: `Belum (${unansweredCount})`, value: "unanswered" },
            { label: `Ragu (${flaggedCount})`, value: "flagged" },
          ]}
        />

        {filteredItems.length === 0 ? (
          <Text type="secondary" style={{ display: "block", textAlign: "center", padding: "16px 0", fontSize: 13 }}>
            Tidak ada soal pada filter ini.
          </Text>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(5, 1fr)",
              gap: 8,
              maxHeight: 380,
              overflowY: "auto",
              paddingRight: 2,
            }}
          >
            {filteredItems.map(({ q, idx }) => {
              const isCurrent = idx === session.currentIndex;
              const isQAnswered = Boolean(session.answers[q.id]);
              const isQFlagged = session.flaggedIds.includes(q.id);

              let bg = "#ffffff";
              let borderColor = "#d9d9d9";
              let color = "#1f2937";

              if (isQFlagged) {
                bg = "#fffbe6";
                borderColor = "#faad14";
                color = "#ad6800";
              } else if (isQAnswered) {
                bg = "#f6ffed";
                borderColor = "#52c41a";
                color = "#237804";
              }

              if (isCurrent) {
                borderColor = "#1677ff";
              }

              return (
                <Button
                  key={q.id}
                  onClick={() => handleGoTo(idx)}
                  className="tabular-nums"
                  style={{
                    backgroundColor: bg,
                    borderColor,
                    borderWidth: isCurrent ? 2 : 1,
                    color,
                    fontWeight: isCurrent ? 700 : 500,
                    padding: 0,
                    height: 38,
                  }}
                >
                  {idx + 1}
                </Button>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const isCriticalTime = session.durationSeconds > 0 && session.remainingSeconds <= 120;
  const isWarningTime = session.durationSeconds > 0 && session.remainingSeconds <= 600;
  const timerColor = isCriticalTime ? "error" : isWarningTime ? "warning" : "processing";

  return (
    <Layout style={{ minHeight: "100vh", background: "#f5f7fa" }}>
      <Header
        style={{
          background: "#fff",
          borderBottom: "1px solid #e5e7eb",
          padding: "0 16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          zIndex: 20,
          gap: 8,
          lineHeight: "normal",
        }}
      >
        <Space size="small" align="center" style={{ minWidth: 0, lineHeight: "normal" }}>
          <Button
            icon={<HomeOutlined />}
            size="small"
            onClick={() => router.push("/")}
            title="Kembali ke Beranda (Progres tersimpan)"
          />
          <Text strong ellipsis style={{ maxWidth: 220, lineHeight: 1.4 }}>
            {session.title}
          </Text>
        </Space>

        <Space size="small">
          {session.durationSeconds > 0 ? (
            <Space size={4}>
              <Tag
                icon={<ClockCircleOutlined />}
                color={timerColor}
                className="tabular-nums"
                style={{ fontSize: 14, padding: "4px 10px", margin: 0, fontWeight: 600 }}
              >
                {hideTimer && !isCriticalTime
                  ? "Tersembunyi"
                  : formatTime(session.remainingSeconds)}
              </Tag>
              <Tooltip title={hideTimer ? "Tampilkan Timer" : "Sembunyikan Timer"}>
                <Button
                  size="small"
                  type="text"
                  aria-label={hideTimer ? "Tampilkan Timer" : "Sembunyikan Timer"}
                  icon={hideTimer ? <EyeOutlined /> : <EyeInvisibleOutlined />}
                  onClick={() => setHideTimer((v) => !v)}
                />
              </Tooltip>
            </Space>
          ) : (
            <Tag color="default" style={{ margin: 0 }}>
              Mode Santai
            </Tag>
          )}

          <Tooltip title={isFullscreen ? "Keluar Layar Penuh" : "Layar Penuh (Fullscreen)"}>
            <Button
              size="small"
              icon={isFullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
              aria-label={isFullscreen ? "Keluar Layar Penuh" : "Layar Penuh"}
              onClick={toggleFullscreen}
            />
          </Tooltip>

          <Button
            icon={<AppstoreOutlined />}
            onClick={() => setDrawerOpen(true)}
            className="mobile-nav-btn"
          >
            {session.currentIndex + 1}/{sessionQuestions.length}
          </Button>

          <Button
            type="primary"
            danger
            icon={<CheckCircleOutlined />}
            onClick={handleConfirmFinish}
          >
            Selesai
          </Button>
        </Space>
      </Header>

      <Content
        style={{
          padding: "20px 16px",
          maxWidth: 1160,
          width: "100%",
          margin: "0 auto",
        }}
      >
        <Row gutter={[20, 20]}>
          {/* Panel Soal Utama */}
          <Col xs={24} lg={17}>
            <Card>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 8,
                  marginBottom: 16,
                  paddingBottom: 12,
                  borderBottom: "1px solid #f0f0f0",
                }}
              >
                <Space wrap>
                  <Title level={5} style={{ margin: 0 }}>
                    Soal No. {session.currentIndex + 1}
                  </Title>
                  <Tag color={SUBTEST_COLORS[currentQuestion.subtest]}>
                    {currentQuestion.subtest}
                  </Tag>
                  <Tag>{currentQuestion.topic}</Tag>
                  <Tag color={currentQuestion.difficulty === "HOTS" ? "volcano" : "default"}>
                    {currentQuestion.difficulty}
                  </Tag>
                </Space>

                <Space size={8}>
                  {isFlagged && (
                    <Tag icon={<FlagFilled />} color="warning" style={{ margin: 0 }}>
                      Ditandai Ragu-ragu
                    </Tag>
                  )}
                  <Tooltip
                    title={
                      bookmarkedIds.includes(currentQuestion.id)
                        ? "Hapus dari Soal Tersimpan"
                        : "Simpan soal ini (Bookmark)"
                    }
                  >
                    <Button
                      size="small"
                      type={bookmarkedIds.includes(currentQuestion.id) ? "primary" : "default"}
                      ghost={bookmarkedIds.includes(currentQuestion.id)}
                      icon={
                        bookmarkedIds.includes(currentQuestion.id) ? (
                          <BookFilled />
                        ) : (
                          <BookOutlined />
                        )
                      }
                      onClick={() => toggleBookmark(currentQuestion.id)}
                    >
                      {bookmarkedIds.includes(currentQuestion.id) ? "Tersimpan" : "Simpan"}
                    </Button>
                  </Tooltip>
                </Space>
              </div>

              <Paragraph style={{ fontSize: 16, lineHeight: 1.7, marginBottom: 20 }}>
                {currentQuestion.prompt}
              </Paragraph>

              <QuestionPromptMedia question={currentQuestion} />

              <Radio.Group
                value={selectedAnswer}
                onChange={(e) => handleSelectOption(e.target.value as OptionLabel)}
                style={{ width: "100%" }}
              >
                {currentQuestion.options.some((o) => Boolean(o.svg)) ? (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(125px, 1fr))",
                      gap: 12,
                      width: "100%",
                    }}
                  >
                    {currentQuestion.options.map((opt) => {
                      const isSelected = selectedAnswer === opt.label;
                      return (
                        <div
                          key={opt.label}
                          onClick={() => handleSelectOption(opt.label)}
                          style={{
                            padding: 12,
                            borderRadius: 8,
                            border: isSelected
                              ? "2px solid #1677ff"
                              : "1px solid #d9d9d9",
                            background: isSelected ? "#e6f4ff" : "#ffffff",
                            cursor: "pointer",
                            transition: "all 0.15s ease",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 10,
                          }}
                        >
                          {opt.svg && (
                            <div
                              className="svg-container"
                              style={{
                                width: "100%",
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                              }}
                              dangerouslySetInnerHTML={{ __html: opt.svg }}
                            />
                          )}
                          <Radio value={opt.label}>
                            <Text strong>{opt.label}</Text>
                          </Radio>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
                    {currentQuestion.options.map((opt) => {
                      const isSelected = selectedAnswer === opt.label;
                      return (
                        <div
                          key={opt.label}
                          onClick={() => handleSelectOption(opt.label)}
                          style={{
                            padding: "12px 16px",
                            borderRadius: 8,
                            border: isSelected
                              ? "2px solid #1677ff"
                              : "1px solid #d9d9d9",
                            background: isSelected ? "#e6f4ff" : "#ffffff",
                            cursor: "pointer",
                            transition: "all 0.15s ease",
                          }}
                        >
                          <Radio value={opt.label} style={{ width: "100%" }}>
                            <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                              <Text strong style={{ whiteSpace: "nowrap", flexShrink: 0 }}>
                                {opt.label}.
                              </Text>
                              <Text style={{ fontSize: 15 }}>{opt.text}</Text>
                            </div>
                          </Radio>
                        </div>
                      );
                    })}
                  </Space>
                )}
              </Radio.Group>

              {/* Tombol Navigasi Bawah */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                  marginTop: 28,
                  paddingTop: 16,
                  borderTop: "1px solid #f0f0f0",
                }}
              >
                <Button
                  icon={<LeftOutlined />}
                  disabled={session.currentIndex === 0}
                  onClick={() => handleGoTo(session.currentIndex - 1)}
                >
                  Sebelumnya
                </Button>

                <Space wrap>
                  <Button
                    icon={isFlagged ? <FlagFilled /> : <FlagOutlined />}
                    onClick={handleToggleFlag}
                    style={
                      isFlagged
                        ? { borderColor: "#faad14", color: "#ad6800", background: "#fffbe6" }
                        : undefined
                    }
                  >
                    {isFlagged ? "Hapus Ragu" : "Ragu-ragu"}
                  </Button>

                  {session.currentIndex < sessionQuestions.length - 1 ? (
                    <Button
                      type="primary"
                      icon={<RightOutlined />}
                      iconPlacement="end"
                      onClick={() => handleGoTo(session.currentIndex + 1)}
                    >
                      Simpan & Lanjutkan
                    </Button>
                  ) : (
                    <Button
                      type="primary"
                      icon={<CheckCircleOutlined />}
                      onClick={handleConfirmFinish}
                    >
                      Selesai Ujian
                    </Button>
                  )}
                </Space>
              </div>

              <Text type="secondary" style={{ display: "block", fontSize: 12, marginTop: 12 }}>
                Pintasan keyboard: <Text code>A–E</Text> / <Text code>1–5</Text> pilih jawaban ·{" "}
                <Text code>←</Text> <Text code>→</Text> pindah soal · <Text code>R</Text> ragu-ragu
              </Text>

              {/* Fitur Bedah Soal Cepat khusus Mode Latihan Santai */}
              {session.mode !== "tryout_cat" && (
                <div style={{ marginTop: 20 }}>
                  <Collapse
                    size="small"
                    items={[
                      {
                        key: "hint",
                        label: (
                          <Space>
                            <BulbOutlined style={{ color: "#faad14" }} />
                            <Text strong>Lihat Pembahasan Cepat (Mode Latihan)</Text>
                          </Space>
                        ),
                        children: (
                          <Alert
                            type="info"
                            title={
                              currentQuestion.subtest === "TKP"
                                ? `Opsi Bobot Tertinggi (5): ${
                                    currentQuestion.options.find((o) => o.score === 5)?.label
                                  }`
                                : `Jawaban Benar: ${
                                    currentQuestion.options.find((o) => o.score === 5)?.label
                                  }`
                            }
                            description={currentQuestion.explanation}
                          />
                        ),
                      },
                    ]}
                  />
                </div>
              )}
            </Card>
          </Col>

          {/* Sidebar Navigasi Nomor (Desktop) */}
          <Col xs={0} lg={7}>
            <Card
              title={`Navigasi Soal (${sessionQuestions.length})`}
              size="small"
              style={{ position: "sticky", top: 76 }}
            >
              {renderNumberGrid()}
              <Button
                type="primary"
                danger
                block
                style={{ marginTop: 20 }}
                icon={<CheckCircleOutlined />}
                onClick={handleConfirmFinish}
              >
                Akhiri & Hitung Nilai
              </Button>
            </Card>
          </Col>
        </Row>
      </Content>

      {/* Drawer Navigasi Nomor (Mobile) */}
      <Drawer
        title={`Navigasi Soal (${sessionQuestions.length})`}
        placement="right"
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
        size={300}
      >
        {renderNumberGrid()}
        <Button
          type="primary"
          danger
          block
          style={{ marginTop: 20 }}
          icon={<CheckCircleOutlined />}
          onClick={() => {
            setDrawerOpen(false);
            handleConfirmFinish();
          }}
        >
          Akhiri & Hitung Nilai
        </Button>
      </Drawer>
    </Layout>
  );
}
