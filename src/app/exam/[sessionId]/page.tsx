"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  App,
  Layout,
  Typography,
  Card,
  Button,
  Tag,
  Space,
  Drawer,
  Alert,
  Collapse,
  Input,
  Spin,
  Result,
  Tooltip,
  Modal,
  Progress,
  Popconfirm,
} from "antd";
import {
  IconClock,
  IconFlag,
  IconFlagFilled,
  IconChevronLeft,
  IconChevronRight,
  IconCircleCheck,
  IconCheck,
  IconLayoutGrid,
  IconHome,
  IconBulb,
  IconEye,
  IconEyeOff,
  IconMaximize,
  IconMinimize,
  IconBookmark,
  IconBookmarkFilled,
  IconPencil,
  IconFocus2,
} from "@tabler/icons-react";
import { QuestionPromptMedia } from "@/components/QuestionPromptMedia";
import { ThemeToggleButton } from "@/components/ThemeProviderShell";
import { toggleBookmark, useBookmarkedIds } from "@/lib/bookmark-store";
import { useManagedPackages } from "@/lib/package-store";
import { SUBTEST_COLORS, formatTime } from "@/lib/scoring";
import { sanitizeSvg } from "@/lib/sanitize-svg";
import { deleteSession, getSessionById, saveSession } from "@/lib/storage";
import { useSession } from "@/lib/use-sessions";
import { ExamSession, OptionLabel, Question, Subtest } from "@/types/exam";

const { Header, Content } = Layout;
const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

export default function ExamPage() {
  const params = useParams<{ sessionId: string }>();
  const router = useRouter();
  const { modal, message } = App.useApp();
  const sessionId = params.sessionId;

  const { session, loading } = useSession(sessionId);
  const managedPackages = useManagedPackages();
  const bookmarkedIds = useBookmarkedIds();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [navFilter, setNavFilter] = useState<"all" | "unanswered" | "flagged">("all");
  const [hideTimer, setHideTimer] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [scratchOpen, setScratchOpen] = useState(false);
  const [scratchNotes, setScratchNotes] = useState("");
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);

  const activeStatus = session?.status;
  useEffect(() => {
    if (activeStatus !== "in_progress") return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [activeStatus]);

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

  const questionMap = useMemo(() => {
    const map = new Map<string, Question>();
    for (const pkg of managedPackages) {
      for (const q of pkg.questions) {
        if (!map.has(q.id)) {
          map.set(q.id, q);
        }
      }
    }
    return map;
  }, [managedPackages]);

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

  // Countdown timer for timed sessions (auto-submit immediately if time <= 0)
  useEffect(() => {
    if (!isTimedActive) {
      return;
    }

    const completeOnTimeout = (current: ExamSession) => {
      const finished: ExamSession = {
        ...current,
        remainingSeconds: 0,
        status: "completed",
        finishedAt: Date.now(),
      };
      saveSession(finished);
      message.info("Waktu pengerjaan habis. Jawaban Anda otomatis dikirim.");
      router.replace(`/result/${finished.id}`);
    };

    const initial = getSessionById(sessionId);
    if (!initial || initial.status === "completed") {
      return;
    }
    if (initial.remainingSeconds <= 0) {
      completeOnTimeout(initial);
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
        completeOnTimeout(current);
        return;
      }
      saveSession({
        ...current,
        remainingSeconds: current.remainingSeconds - 1,
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isTimedActive, sessionId, router, message]);

  const updateAndSave = useCallback(
    (updater: (prev: ExamSession) => ExamSession) => {
      const current = getSessionById(sessionId);
      if (!current) return;
      saveSession(updater(current));
    },
    [sessionId]
  );

  useEffect(() => {
    if (!session || session.status === "completed" || sessionQuestions.length === 0) {
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (leaveModalOpen || scratchOpen || drawerOpen || document.querySelector(".ant-modal-wrap")) {
        return;
      }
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
      if (
        e.key === "Enter" &&
        (target?.tagName !== "BUTTON" || target?.getAttribute("role") === "radio")
      ) {
        if (session.currentIndex < sessionQuestions.length - 1) {
          e.preventDefault();
          const nextIdx = session.currentIndex + 1;
          updateAndSave((prev) => ({ ...prev, currentIndex: nextIdx }));
        }
        return;
      }
      if (e.key === "Backspace" || e.key === "Delete") {
        e.preventDefault();
        updateAndSave((prev) => {
          if (!(activeQ.id in prev.answers)) return prev;
          const nextAnswers = { ...prev.answers };
          delete nextAnswers[activeQ.id];
          return { ...prev, answers: nextAnswers };
        });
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
  }, [session, sessionQuestions, updateAndSave, leaveModalOpen, scratchOpen, drawerOpen]);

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
  const progressPercent =
    sessionQuestions.length > 0
      ? Math.round((answeredCount / sessionQuestions.length) * 100)
      : 0;

  const subtestSections = (["TWK", "TIU", "TKP"] as Subtest[])
    .map((sub) => {
      const items = sessionQuestions
        .map((q, idx) => ({ q, idx }))
        .filter(({ q }) => q.subtest === sub);
      if (items.length === 0) return null;
      const answered = items.filter(({ q }) => Boolean(session.answers[q.id])).length;
      const firstUnanswered = items.find(({ q }) => !session.answers[q.id])?.idx ?? items[0].idx;
      return {
        subtest: sub,
        total: items.length,
        answered,
        unanswered: items.length - answered,
        targetIndex: firstUnanswered,
      };
    })
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const handleSelectOption = (label: OptionLabel) => {
    updateAndSave((prev) => {
      const nextAnswers = { ...prev.answers };
      if (nextAnswers[currentQuestion.id] === label) {
        delete nextAnswers[currentQuestion.id];
      } else {
        nextAnswers[currentQuestion.id] = label;
      }
      return { ...prev, answers: nextAnswers };
    });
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
    const missingBySubtest = subtestSections
      .filter((s) => s.unanswered > 0)
      .map((s) => `${s.subtest}: ${s.unanswered} kosong`)
      .join(" · ");

    modal.confirm({
      title: "Akhiri Ujian Sekarang?",
      content: (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <span>
            Anda telah menjawab <strong>{answeredCount}</strong> dari{" "}
            <strong>{sessionQuestions.length}</strong> soal ({unansweredCount} belum dijawab,{" "}
            {flaggedCount} ragu-ragu).
          </span>
          {missingBySubtest && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              Rincian belum dijawab: {missingBySubtest}
            </Text>
          )}
        </div>
      ),
      okText: "Ya, Selesai & Lihat Nilai",
      cancelText: "Lanjut Mengerjakan",
      okType: "primary",
      onOk: () => finishExam(getSessionById(sessionId) ?? session),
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

    const filterOptions: Array<{
      key: "all" | "unanswered" | "flagged";
      label: string;
    }> = [
      { key: "all", label: `Semua (${sessionQuestions.length})` },
      { key: "unanswered", label: `Kosong (${unansweredCount})` },
      { key: "flagged", label: `Ragu (${flaggedCount})` },
    ];

    return (
      <div>
        {subtestSections.length > 1 && (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 6,
              marginBottom: 10,
              paddingBottom: 10,
              borderBottom: "1px solid var(--app-border-subtle)",
            }}
          >
            {subtestSections.map((sec) => {
              const isActiveSubtest = currentQuestion.subtest === sec.subtest;
              return (
                <button
                  key={sec.subtest}
                  type="button"
                  onClick={() => {
                    setNavFilter("all");
                    handleGoTo(sec.targetIndex);
                  }}
                  className="tabular-nums"
                  style={{
                    border: isActiveSubtest ? "1px solid var(--app-accent)" : "1px solid var(--app-border)",
                    backgroundColor: isActiveSubtest ? "var(--app-info-bg)" : "var(--app-subtle)",
                    color: isActiveSubtest ? "var(--app-accent)" : "var(--app-text-secondary)",
                    borderRadius: 8,
                    padding: "4px 8px",
                    fontSize: 11.5,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {sec.subtest} {sec.answered}/{sec.total}
                </button>
              );
            })}
          </div>
        )}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 10,
          }}
        >
          <Text type="secondary" className="tabular-nums" style={{ fontSize: 12 }}>
            Terjawab:{" "}
            <Text strong style={{ color: "#2f5e41" }}>
              {answeredCount}
            </Text>{" "}
            / {sessionQuestions.length}
          </Text>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 6,
            marginBottom: 12,
          }}
        >
          {filterOptions.map((opt) => {
            const active = navFilter === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setNavFilter(opt.key)}
                className="tabular-nums"
                style={{
                  border: active ? "1px solid var(--app-text)" : "1px solid var(--app-border)",
                  backgroundColor: active ? "var(--app-text)" : "var(--app-surface)",
                  color: active ? "var(--app-bg)" : "var(--app-text-secondary)",
                  borderRadius: 999,
                  padding: "4px 10px",
                  fontSize: 12,
                  fontWeight: active ? 600 : 500,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {filteredItems.length === 0 ? (
          <Text
            type="secondary"
            style={{ display: "block", textAlign: "center", padding: "16px 0", fontSize: 13 }}
          >
            Tidak ada soal pada filter ini.
          </Text>
        ) : (
          <div
            style={{
              maxHeight: 380,
              overflowY: "auto",
              padding: "2px 4px 4px 2px",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            {(() => {
              const subtestMetaMap = new Map<
                Subtest,
                { minIdx: number; maxIdx: number; total: number; answered: number }
              >();
              sessionQuestions.forEach((sq, sIdx) => {
                const existing = subtestMetaMap.get(sq.subtest);
                const isAns = session.answers[sq.id] ? 1 : 0;
                if (existing) {
                  existing.minIdx = Math.min(existing.minIdx, sIdx);
                  existing.maxIdx = Math.max(existing.maxIdx, sIdx);
                  existing.total += 1;
                  existing.answered += isAns;
                } else {
                  subtestMetaMap.set(sq.subtest, {
                    minIdx: sIdx,
                    maxIdx: sIdx,
                    total: 1,
                    answered: isAns,
                  });
                }
              });

              const grouped = new Map<Subtest, typeof filteredItems>();
              for (const item of filteredItems) {
                const list = grouped.get(item.q.subtest) ?? [];
                list.push(item);
                grouped.set(item.q.subtest, list);
              }

              return Array.from(grouped.entries()).map(([sub, items]) => {
                const info = subtestMetaMap.get(sub);
                const rangeText = info
                  ? info.minIdx === info.maxIdx
                    ? `${info.minIdx + 1}`
                    : `${info.minIdx + 1}–${info.maxIdx + 1}`
                  : "";
                return (
                  <div key={sub}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "4px 2px 6px",
                        borderBottom: "1px solid var(--app-border-subtle)",
                        marginBottom: 8,
                      }}
                    >
                      <Space size={6}>
                        <Text strong style={{ fontSize: 12, color: SUBTEST_COLORS[sub] }}>
                          {sub}
                        </Text>
                        <Text type="secondary" className="tabular-nums" style={{ fontSize: 11.5 }}>
                          {rangeText}
                        </Text>
                      </Space>
                      {info && (
                        <Text type="secondary" className="tabular-nums" style={{ fontSize: 11 }}>
                          {info.answered}/{info.total}
                        </Text>
                      )}
                    </div>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(5, 1fr)",
                        gap: 6,
                      }}
                    >
                      {items.map(({ q, idx }) => {
                        const isCurrent = idx === session.currentIndex;
                        const isQAnswered = Boolean(session.answers[q.id]);
                        const isQFlagged = session.flaggedIds.includes(q.id);

                        let bg = "var(--app-surface)";
                        let borderColor = "var(--app-border)";
                        let color = "var(--app-text)";

                        if (isQFlagged) {
                          bg = "#fef3c7";
                          borderColor = "#f59e0b";
                          color = "#92400e";
                        } else if (isQAnswered) {
                          bg = "var(--app-success-bg)";
                          borderColor = "var(--app-success-border)";
                          color = "#2f5e41";
                        }

                        if (isCurrent) {
                          borderColor = "var(--app-accent)";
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
                              height: 36,
                            }}
                          >
                            {idx + 1}
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        )}
      </div>
    );
  };

  const isCriticalTime = session.durationSeconds > 0 && session.remainingSeconds <= 120;
  const isWarningTime = session.durationSeconds > 0 && session.remainingSeconds <= 600;
  const timerStyle = isCriticalTime
    ? { backgroundColor: "#fee2e2", borderColor: "#ef4444", color: "#991b1b" }
    : isWarningTime
    ? { backgroundColor: "#fef3c7", borderColor: "#f59e0b", color: "#92400e" }
    : { backgroundColor: "var(--app-info-bg)", borderColor: "var(--app-info-border)", color: "var(--app-accent)" };

  return (
    <Layout style={{ minHeight: "100dvh", background: "var(--app-bg)" }}>
      <Header
        style={{
          background: "var(--app-surface)",
          borderBottom: "1px solid var(--app-border)",
          padding: "10px 16px",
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
        <div className="exam-header-inner">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              flex: "1 1 200px",
              minWidth: 0,
            }}
          >
            <Button
              icon={<IconHome size={16} stroke={1.85} />}
              size="small"
              onClick={() => {
                if (session.status === "in_progress") {
                  setLeaveModalOpen(true);
                } else {
                  router.push("/");
                }
              }}
              aria-label="Kembali ke Beranda"
              title="Kembali ke Beranda"
            />
            <Text strong ellipsis style={{ lineHeight: 1.4, color: "var(--app-text)" }}>
              {session.title}
            </Text>
          </div>

          <Space
            size={6}
            wrap
            style={{ justifyContent: "flex-end", marginLeft: "auto" }}
          >
            {session.durationSeconds > 0 ? (
              <Space size={2}>
                <Tag
                  icon={<IconClock size={14} stroke={2} style={{ marginRight: 4, verticalAlign: "-2px" }} />}
                  className="tabular-nums"
                  style={{
                    ...timerStyle,
                    fontSize: 13,
                    padding: "4px 10px",
                    margin: 0,
                    fontWeight: 700,
                    borderRadius: 12,
                    display: "inline-flex",
                    alignItems: "center",
                  }}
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
                    icon={hideTimer ? <IconEye size={16} stroke={1.85} /> : <IconEyeOff size={16} stroke={1.85} />}
                    onClick={() => setHideTimer((v) => !v)}
                  />
                </Tooltip>
              </Space>
            ) : (
              <Tag style={{ margin: 0, borderRadius: 10 }}>Mode Santai</Tag>
            )}

            <Tooltip
              title={
                focusMode
                  ? "Tampilkan Panel Navigasi Soal"
                  : "Mode Fokus (Sembunyikan sidebar nomor)"
              }
            >
              <Button
                size="small"
                type={focusMode ? "primary" : "default"}
                ghost={focusMode}
                className="exam-desktop-only"
                icon={<IconFocus2 size={15} stroke={1.85} />}
                onClick={() => setFocusMode((v) => !v)}
              >
                {focusMode ? "Keluar Fokus" : "Mode Fokus"}
              </Button>
            </Tooltip>

            <ThemeToggleButton size="small" />

            <Tooltip title={isFullscreen ? "Keluar Layar Penuh" : "Layar Penuh (Fullscreen)"}>
              <Button
                size="small"
                className="exam-desktop-only"
                icon={isFullscreen ? <IconMinimize size={15} stroke={1.85} /> : <IconMaximize size={15} stroke={1.85} />}
                aria-label={isFullscreen ? "Keluar Layar Penuh" : "Layar Penuh"}
                onClick={toggleFullscreen}
              />
            </Tooltip>

            <Button
              size="small"
              icon={<IconLayoutGrid size={15} stroke={1.85} />}
              onClick={() => setDrawerOpen(true)}
              className={focusMode ? "tabular-nums" : "mobile-nav-btn tabular-nums"}
            >
              {session.currentIndex + 1}/{sessionQuestions.length}
            </Button>

            <Button
              size="small"
              type="primary"
              danger
              icon={<IconCircleCheck size={15} stroke={1.9} />}
              onClick={handleConfirmFinish}
            >
              Selesai
            </Button>
          </Space>
        </div>

        {/* Thin spatial progress bar */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            height: 3,
            width: `${progressPercent}%`,
            backgroundColor: "var(--app-accent)",
            transition: "width 0.2s ease",
          }}
        />
      </Header>

      <Content
        style={{
          padding: "16px 16px 36px",
          width: "100%",
        }}
      >
        <div className="exam-container">
          <div className={`exam-grid${focusMode ? " is-focus" : ""}`}>
            {/* Panel Soal Utama */}
            <div>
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
                    borderBottom: "1px solid var(--app-border)",
                  }}
                >
                  <Space wrap>
                    <Title level={5} style={{ margin: 0 }}>
                      Soal No. {session.currentIndex + 1}
                    </Title>
                    <Tag color={SUBTEST_COLORS[currentQuestion.subtest]}>
                      {currentQuestion.subtest}
                    </Tag>
                    {session.mode !== "tryout_cat" && (
                      <>
                        <Tag>{currentQuestion.topic}</Tag>
                        <Tag
                          color={currentQuestion.difficulty === "HOTS" ? "volcano" : "default"}
                        >
                          {currentQuestion.difficulty}
                        </Tag>
                      </>
                    )}
                  </Space>

                  <Space size={8} wrap>
                    {isFlagged && (
                      <Tag
                        icon={<IconFlagFilled size={13} style={{ marginRight: 4, verticalAlign: "-2px" }} />}
                        style={{
                          margin: 0,
                          backgroundColor: "#fef3c7",
                          borderColor: "#f59e0b",
                          color: "#92400e",
                          fontWeight: 600,
                          display: "inline-flex",
                          alignItems: "center",
                        }}
                      >
                        Ragu-ragu
                      </Tag>
                    )}

                    <Tooltip title={largeText ? "Ukuran Teks Normal" : "Perbesar Teks Soal"}>
                      <Button
                        size="small"
                        type={largeText ? "primary" : "default"}
                        ghost={largeText}
                        aria-pressed={largeText}
                        style={{ paddingInline: 10 }}
                        onClick={() => setLargeText((v) => !v)}
                      >
                        A+
                      </Button>
                    </Tooltip>

                    <Tooltip title="Buka Coret-coretan Hitung">
                      <Button
                        size="small"
                        icon={<IconPencil size={15} stroke={1.85} />}
                        type={scratchOpen ? "primary" : "default"}
                        ghost={scratchOpen}
                        onClick={() => setScratchOpen(true)}
                      >
                        Coretan
                      </Button>
                    </Tooltip>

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
                            <IconBookmarkFilled size={15} />
                          ) : (
                            <IconBookmark size={15} stroke={1.85} />
                          )
                        }
                        style={{ minWidth: 118, justifyContent: "center" }}
                        onClick={() => toggleBookmark(currentQuestion.id)}
                      >
                        {bookmarkedIds.includes(currentQuestion.id) ? "Tersimpan" : "Simpan"}
                      </Button>
                    </Tooltip>
                  </Space>
                </div>

                <Paragraph
                  id="exam-question-prompt"
                  style={{
                    fontSize: largeText ? 18 : 16,
                    lineHeight: 1.7,
                    marginBottom: 20,
                    color: "var(--app-text)",
                  }}
                >
                  {currentQuestion.prompt}
                </Paragraph>

                <QuestionPromptMedia question={currentQuestion} />

                <div role="radiogroup" aria-labelledby="exam-question-prompt">
                  {currentQuestion.options.some((o) => Boolean(o.svg)) ? (
                    <div className="exam-options-figural-grid">
                      {currentQuestion.options.map((opt) => {
                        const isSelected = selectedAnswer === opt.label;
                        return (
                          <button
                            key={opt.label}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            aria-label={`Pilihan ${opt.label}`}
                            onClick={() => handleSelectOption(opt.label)}
                            className={`exam-option-card exam-option-card--figural${
                              isSelected ? " is-selected" : ""
                            }`}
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
                                dangerouslySetInnerHTML={{ __html: sanitizeSvg(opt.svg) }}
                              />
                            )}
                            <span
                              style={{
                                position: "relative",
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              <span className="exam-option-letter">{opt.label}</span>
                              <IconCheck
                                aria-hidden="true"
                                size={16}
                                stroke={2.4}
                                style={{
                                  position: "absolute",
                                  left: "calc(100% + 6px)",
                                  color: "var(--app-accent)",
                                  opacity: isSelected ? 1 : 0,
                                }}
                              />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="exam-options-list">
                      {currentQuestion.options.map((opt) => {
                        const isSelected = selectedAnswer === opt.label;
                        return (
                          <button
                            key={opt.label}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            onClick={() => handleSelectOption(opt.label)}
                            className={`exam-option-card${isSelected ? " is-selected" : ""}`}
                          >
                            <span
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 12,
                                minWidth: 0,
                                flex: 1,
                              }}
                            >
                              <span className="exam-option-letter">{opt.label}</span>
                              <span
                                style={{
                                  fontSize: largeText ? 16.5 : 15,
                                  lineHeight: 1.55,
                                  color: "var(--app-text)",
                                }}
                              >
                                {opt.text}
                              </span>
                            </span>
                            <IconCheck
                              aria-hidden="true"
                              size={18}
                              stroke={2.4}
                              style={{
                                color: "var(--app-accent)",
                                flexShrink: 0,
                                opacity: isSelected ? 1 : 0,
                              }}
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Tombol Navigasi Bawah */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 12,
                    marginTop: 20,
                    paddingTop: 16,
                    borderTop: "1px solid var(--app-border)",
                  }}
                >
                  <Button
                    icon={<IconChevronLeft size={16} stroke={2} />}
                    disabled={session.currentIndex === 0}
                    onClick={() => handleGoTo(session.currentIndex - 1)}
                    style={{ minWidth: 138 }}
                  >
                    Sebelumnya
                  </Button>

                  <Space size={8} wrap>
                    <Button
                      icon={isFlagged ? <IconFlagFilled size={15} /> : <IconFlag size={15} stroke={1.85} />}
                      onClick={handleToggleFlag}
                      style={
                        isFlagged
                          ? {
                              minWidth: 138,
                              borderColor: "#f59e0b",
                              color: "#92400e",
                              background: "#fef3c7",
                            }
                          : { minWidth: 138 }
                      }
                    >
                      {isFlagged ? "Hapus Ragu" : "Ragu-ragu"}
                    </Button>

                    {session.currentIndex < sessionQuestions.length - 1 ? (
                      <Button
                        type="primary"
                        icon={<IconChevronRight size={16} stroke={2} />}
                        iconPlacement="end"
                        onClick={() => handleGoTo(session.currentIndex + 1)}
                        style={{ minWidth: 176 }}
                      >
                        Simpan & Lanjutkan
                      </Button>
                    ) : (
                      <Button
                        type="primary"
                        icon={<IconCircleCheck size={16} stroke={2} />}
                        onClick={handleConfirmFinish}
                        style={{ minWidth: 176 }}
                      >
                        Selesai Ujian
                      </Button>
                    )}
                  </Space>
                </div>

                <div className="exam-shortcut-bar">
                  <span className="exam-shortcut-group">
                    <kbd className="exam-kbd">A–E</kbd>
                    <span>/</span>
                    <kbd className="exam-kbd">1–5</kbd>
                    <span>Pilih</span>
                    <span>·</span>
                    <kbd className="exam-kbd">Del</kbd>
                    <span>Hapus</span>
                  </span>
                  <span className="exam-shortcut-group">
                    <kbd className="exam-kbd">←</kbd>
                    <kbd className="exam-kbd">→</kbd>
                    <span>/</span>
                    <kbd className="exam-kbd">Enter</kbd>
                    <span>Pindah soal</span>
                  </span>
                  <span className="exam-shortcut-group">
                    <kbd className="exam-kbd">R</kbd>
                    <span>Tandai ragu-ragu</span>
                  </span>
                </div>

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
                              <IconBulb size={16} stroke={1.85} style={{ color: "#d97706" }} />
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
            </div>

            {/* Sidebar Navigasi Nomor (Desktop) */}
            <div className={`exam-sidebar${focusMode ? " is-hidden" : ""}`}>
              <Card
                title={`Navigasi Soal (${sessionQuestions.length})`}
                size="small"
                style={{ position: "sticky", top: 76 }}
              >
                {renderNumberGrid()}
              </Card>
            </div>
          </div>
        </div>
      </Content>

      {/* Drawer Navigasi Nomor (Mobile & Mode Fokus) */}
      <Drawer
        title={`Navigasi Soal (${sessionQuestions.length})`}
        placement="right"
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
        size={320}
      >
        {renderNumberGrid()}
        <Button
          type="primary"
          danger
          block
          style={{ marginTop: 20 }}
          icon={<IconCircleCheck size={16} stroke={2} />}
          onClick={() => {
            setDrawerOpen(false);
            handleConfirmFinish();
          }}
        >
          Akhiri &amp; Hitung Nilai
        </Button>
      </Drawer>

      {/* Drawer Coret-coretan Hitung */}
      <Drawer
        title="Coret-coretan Hitung (TIU / Catatan)"
        placement="right"
        onClose={() => setScratchOpen(false)}
        open={scratchOpen}
        size={340}
      >
        <Text type="secondary" style={{ display: "block", fontSize: 12.5, marginBottom: 10 }}>
          Gunakan ruang ini untuk menghitung deret angka, perbandingan, atau logika silogisme
          tanpa berpindah tab.
        </Text>
        <TextArea
          rows={12}
          value={scratchNotes}
          onChange={(e) => setScratchNotes(e.target.value)}
          placeholder="Tulis perhitungan atau catatan Anda di sini..."
          style={{ fontSize: 14 }}
        />
        <Button
          block
          style={{ marginTop: 12 }}
          disabled={!scratchNotes}
          onClick={() => setScratchNotes("")}
        >
          Bersihkan Coretan
        </Button>
      </Drawer>

      {/* Modal Konfirmasi Keluar Saat Ujian Berjalan */}
      <Modal
        open={leaveModalOpen}
        onCancel={() => setLeaveModalOpen(false)}
        width={460}
        centered
        title={
          <Space size={10} align="center">
            <span
              style={{
                width: 32,
                height: 32,
                borderRadius: 9,
                background: "var(--app-info-bg)",
                color: "var(--app-accent)",
                display: "inline-grid",
                placeItems: "center",
                fontSize: 15,
              }}
            >
              <IconHome size={16} stroke={1.85} />
            </span>
            <span style={{ fontWeight: 700, fontSize: 16, color: "var(--app-text)" }}>
              Keluar dari Sesi Ujian?
            </span>
          </Space>
        }
        footer={
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
              paddingTop: 4,
            }}
          >
            <Popconfirm
              title="Hapus progres sesi ini?"
              description="Jawaban dan sisa waktu pada sesi ini akan dihapus permanen."
              okText="Ya, Hapus"
              cancelText="Batal"
              okButtonProps={{ danger: true }}
              onConfirm={() => {
                deleteSession(session.id);
                setLeaveModalOpen(false);
                message.info("Sesi ujian dibatalkan dan tidak disimpan.");
                router.replace("/");
              }}
            >
              <Button
                type="text"
                danger
                style={{ paddingInline: 6, height: 38, fontWeight: 500 }}
              >
                Hapus Sesi
              </Button>
            </Popconfirm>

            <Space size={8}>
              <Button
                onClick={() => setLeaveModalOpen(false)}
              >
                Lanjut Ujian
              </Button>
              <Button
                type="primary"
                className="btn-primary-gradient"
                onClick={() => {
                  saveSession(session);
                  setLeaveModalOpen(false);
                  message.success("Progres ujian disimpan. Anda dapat melanjutkannya kapan saja.");
                  router.replace("/");
                }}
              >
                Simpan &amp; Keluar
              </Button>
            </Space>
          </div>
        }
      >
        {(() => {
          const answeredCount = Object.keys(session.answers).length;
          const totalCount = sessionQuestions.length;
          const pct = totalCount > 0 ? Math.round((answeredCount / totalCount) * 100) : 0;
          return (
            <div style={{ display: "flex", flexDirection: "column", gap: 14, paddingTop: 6 }}>
              <div
                style={{
                  padding: "14px 16px",
                  borderRadius: 12,
                  background: "var(--app-subtle)",
                  border: "1px solid var(--app-border)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 8,
                    gap: 8,
                  }}
                >
                  <Text strong style={{ color: "var(--app-text)", fontSize: 13.5 }} className="tabular-nums">
                    {answeredCount} dari {totalCount} soal terjawab
                  </Text>
                  {session.durationSeconds > 0 && (
                    <Tag color="orange" className="tabular-nums" style={{ margin: 0 }}>
                      Sisa {formatTime(session.remainingSeconds)}
                    </Tag>
                  )}
                </div>
                <Progress
                  percent={pct}
                  showInfo={false}
                  size="small"
                  strokeColor="var(--app-accent)"
                />
              </div>

              <Text type="secondary" style={{ fontSize: 13.5, lineHeight: 1.55 }}>
                Progres jawaban dan sisa waktu Anda akan tersimpan otomatis agar dapat dilanjutkan kapan saja.
              </Text>
            </div>
          );
        })()}
      </Modal>
    </Layout>
  );
}
