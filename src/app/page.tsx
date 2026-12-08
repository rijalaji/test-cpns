"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  App as AntdApp,
  Layout,
  Typography,
  Button,
  Tag,
  Space,
  Select,
  Switch,
  Empty,
  Popconfirm,
  Modal,
  Input,
  Drawer,
  Card,
  Progress,
  Row,
  Col,
} from "antd";
import {
  DashboardOutlined,
  PlayCircleOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  DeleteOutlined,
  TrophyOutlined,
  SafetyCertificateOutlined,
  BulbOutlined,
  TeamOutlined,
  HistoryOutlined,
  FileTextOutlined,
  AppstoreOutlined,
  BarChartOutlined,
  UserOutlined,
  SettingOutlined,
  LineChartOutlined,
  LockOutlined,
  KeyOutlined,
  BookOutlined,
  MenuOutlined,
  YoutubeOutlined,
  RedoOutlined,
} from "@ant-design/icons";
import { ProgressAnalytics } from "@/components/ProgressAnalytics";
import { ThemeToggleButton } from "@/components/ThemeProviderShell";
import {
  isPackageLockedForUser,
  redeemVoucherCode,
  useAccessState,
} from "@/lib/access-store";
import { useAuthState } from "@/lib/auth-store";
import { toggleBookmark, useBookmarkedIds } from "@/lib/bookmark-store";
import { useManagedPackages } from "@/lib/package-store";
import { useUserProfile } from "@/lib/profile-store";
import { countPackageSubtests } from "@/lib/packages";
import {
  OFFICIAL_SKD_CONFIG,
  SUBTEST_COLORS,
  evaluateSession,
  formatTime,
} from "@/lib/scoring";
import {
  createBookmarkReviewSession,
  createNewSession,
  createWrongReviewSession,
  deleteSession,
} from "@/lib/storage";
import { useTopicVideos } from "@/lib/topic-video-store";
import { useSessions } from "@/lib/use-sessions";
import { QuestionPackage, Subtest } from "@/types/exam";

const { Header, Content } = Layout;
const { Title, Text } = Typography;

type NavSection =
  | "dashboard"
  | "tryout"
  | "subtest"
  | "drilling"
  | "videos"
  | "bookmarks"
  | "analytics"
  | "history";
type PackageFilter = "all" | "complete" | "partial";
type SubtestFilter = "ALL" | Subtest;

const NAV_ITEMS: Array<{
  key: NavSection;
  label: string;
  icon: React.ReactNode;
}> = [
  { key: "dashboard", label: "Dashboard", icon: <DashboardOutlined /> },
  { key: "tryout", label: "Tryout SKD", icon: <FileTextOutlined /> },
  { key: "subtest", label: "Latihan Subtes", icon: <AppstoreOutlined /> },
  { key: "drilling", label: "Drilling Topik", icon: <BulbOutlined /> },
  { key: "videos", label: "Video Materi", icon: <YoutubeOutlined /> },
  { key: "bookmarks", label: "Soal Tersimpan", icon: <BookOutlined /> },
  { key: "analytics", label: "Progres & Analitik", icon: <LineChartOutlined /> },
  { key: "history", label: "Riwayat & Evaluasi", icon: <HistoryOutlined /> },
];

const SUBTEST_META: Record<
  Subtest,
  {
    title: string;
    scope: string;
    icon: React.ReactNode;
    bg: string;
    accentColor: string;
    color: string;
  }
> = {
  TWK: {
    title: "Tes Wawasan Kebangsaan",
    scope: "Pancasila, UUD 1945, Bhinneka Tunggal Ika & NKRI",
    icon: <SafetyCertificateOutlined style={{ color: "#1d4ed8", fontSize: 18 }} />,
    bg: "#eff6ff",
    accentColor: "#1d4ed8",
    color: "blue",
  },
  TIU: {
    title: "Tes Intelegensia Umum",
    scope: "Analogi Verbal, Numerik, Silogisme & Figural",
    icon: <BulbOutlined style={{ color: "#6d28d9", fontSize: 18 }} />,
    bg: "#f5f3ff",
    accentColor: "#6d28d9",
    color: "purple",
  },
  TKP: {
    title: "Tes Karakteristik Pribadi",
    scope: "Pelayanan Publik, Jejaring Kerja, Sosial Budaya & TIK",
    icon: <TeamOutlined style={{ color: "#0e7490", fontSize: 18 }} />,
    bg: "#ecfeff",
    accentColor: "#0e7490",
    color: "cyan",
  },
};

function SectionHeader({
  title,
  subtitle,
  meta,
  action,
}: {
  title: string;
  subtitle: string;
  meta?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-end",
        flexWrap: "wrap",
        gap: 12,
        paddingBottom: 12,
        borderBottom: "1px solid #dbe2ea",
      }}
    >
      <div style={{ minWidth: 0, flex: "1 1 300px" }}>
        <Title
          level={2}
          style={{
            margin: 0,
            fontSize: 23,
            lineHeight: 1.25,
            letterSpacing: "-0.02em",
          }}
        >
          {title}
        </Title>
        <Text
          style={{
            color: "var(--app-text-secondary)",
            fontSize: 14,
            display: "block",
            marginTop: 4,
          }}
        >
          {subtitle}
        </Text>
        {meta && <div style={{ marginTop: 10 }}>{meta}</div>}
      </div>
      {action && <div style={{ flexShrink: 0 }}>{action}</div>}
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const { message } = AntdApp.useApp();
  const auth = useAuthState();
  const sessions = useSessions();
  const managedPackages = useManagedPackages();
  const profile = useUserProfile();
  const accessState = useAccessState();
  const bookmarkedIds = useBookmarkedIds();
  const topicVideos = useTopicVideos();

  const { allManagedQuestions, allQuestionMap } = useMemo(() => {
    const map = new Map<string, NonNullable<typeof managedPackages>[number]["questions"][number]>();
    for (const pkg of managedPackages) {
      for (const q of pkg.questions) {
        if (!map.has(q.id)) {
          map.set(q.id, q);
        }
      }
    }
    return {
      allManagedQuestions: Array.from(map.values()),
      allQuestionMap: map,
    };
  }, [managedPackages]);

  const bookmarkedQuestions = useMemo(() => {
    return bookmarkedIds
      .map((id) => allQuestionMap.get(id))
      .filter((q): q is NonNullable<typeof q> => Boolean(q));
  }, [bookmarkedIds, allQuestionMap]);
  const [voucherModalOpen, setVoucherModalOpen] = useState(false);
  const [voucherInput, setVoucherInput] = useState("");

  const activePackages = useMemo<QuestionPackage[]>(() => {
    const enabled = managedPackages.filter((p) => p.enabled);
    const source = enabled.length > 0 ? enabled : managedPackages;
    return source.map((m) => {
      const counts = countPackageSubtests(m.questions);
      return {
        id: m.id,
        name: m.name,
        description: m.description,
        isCompleteSkd:
          counts.TWK === OFFICIAL_SKD_CONFIG.TWK.count &&
          counts.TIU === OFFICIAL_SKD_CONFIG.TIU.count &&
          counts.TKP === OFFICIAL_SKD_CONFIG.TKP.count,
        questions: m.questions,
      };
    });
  }, [managedPackages]);

  const [activeNav, setActiveNav] = useState<NavSection>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [packageFilter, setPackageFilter] = useState<PackageFilter>("all");
  const [practicePkgId, setPracticePkgId] = useState<string>("paket-a");
  const [practiceTimed, setPracticeTimed] = useState(false);
  const [drillingSubtest, setDrillingSubtest] = useState<SubtestFilter>("ALL");
  const [videoSubtest, setVideoSubtest] = useState<SubtestFilter>("ALL");
  const [videoChannel, setVideoChannel] = useState<string>("ALL");
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);

  useEffect(() => {
    const syncFromUrl = () => {
      const param = new URLSearchParams(window.location.search).get("menu") as NavSection | null;
      if (param && NAV_ITEMS.some((i) => i.key === param)) {
        setActiveNav(param);
      } else {
        setActiveNav("dashboard");
      }
    };
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  const navigateToSection = (next: NavSection) => {
    setActiveNav(next);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (next === "dashboard") {
        url.searchParams.delete("menu");
      } else {
        url.searchParams.set("menu", next);
      }
      window.history.pushState({}, "", url.toString());
    }
  };

  const activeSession = useMemo(
    () =>
      sessions.find(
        (s) => s.status === "in_progress" && Object.keys(s.answers).length > 0
      ),
    [sessions]
  );

  const activeTryoutByPackage = useMemo(() => {
    const map = new Map<string, (typeof sessions)[number]>();
    for (const s of sessions) {
      if (
        s.status === "in_progress" &&
        s.mode === "tryout_cat" &&
        s.packageId &&
        !map.has(s.packageId)
      ) {
        map.set(s.packageId, s);
      }
    }
    return map;
  }, [sessions]);

  const completedEvaluations = useMemo(() => {
    return sessions
      .filter((s) => s.status === "completed")
      .map((s) => evaluateSession(s, allManagedQuestions));
  }, [sessions, allManagedQuestions]);

  const avgSkdScore = useMemo(() => {
    const fullTryouts = completedEvaluations.filter(
      (e) => e.mode === "tryout_cat" && e.maxTotalScore === 550
    );
    if (fullTryouts.length === 0) return null;
    const sum = fullTryouts.reduce((acc, e) => acc + e.totalScore, 0);
    return (sum / fullTryouts.length).toFixed(1).replace(".", ",");
  }, [completedEvaluations]);

  const dashboardMetrics = useMemo(() => {
    const fullTryouts = completedEvaluations.filter(
      (e) => e.mode === "tryout_cat" && e.maxTotalScore === 550
    );
    const bestScore =
      fullTryouts.length > 0
        ? Math.max(...fullTryouts.map((e) => e.totalScore))
        : 0;
    const passCount = fullTryouts.filter((e) => e.passedAllPassingGrades).length;
    const latestFullTryout = fullTryouts[0] ?? null;
    const targetPct = Math.min(
      100,
      Math.round((bestScore / (profile.targetScore || 400)) * 100)
    );
    return {
      fullTryoutCount: fullTryouts.length,
      bestScore,
      passCount,
      latestFullTryout,
      targetPct,
    };
  }, [completedEvaluations, profile.targetScore]);

  const guidedStudy = useMemo(() => {
    const topicAgg = new Map<
      string,
      { subtest: Subtest; topic: string; earned: number; max: number }
    >();
    for (const ev of completedEvaluations) {
      for (const ts of ev.topicStats) {
        const key = `${ts.subtest}::${ts.topic}`;
        const prev = topicAgg.get(key);
        if (prev) {
          prev.earned += ts.earnedScore;
          prev.max += ts.maxScore;
        } else {
          topicAgg.set(key, {
            subtest: ts.subtest,
            topic: ts.topic,
            earned: ts.earnedScore,
            max: ts.maxScore,
          });
        }
      }
    }
    const weakest =
      Array.from(topicAgg.values())
        .map((t) => ({
          ...t,
          accuracy: t.max > 0 ? Math.round((t.earned / t.max) * 100) : 0,
        }))
        .sort((a, b) => a.accuracy - b.accuracy)[0] ?? null;

    const latestCompleted = sessions.find((s) => s.status === "completed") ?? null;
    const wrongIds: string[] = [];
    if (latestCompleted) {
      for (const qId of latestCompleted.questionIds) {
        const q = allQuestionMap.get(qId);
        if (!q) continue;
        const chosenLabel = latestCompleted.answers[qId];
        const chosenOpt = q.options.find((o) => o.label === chosenLabel);
        const score = chosenOpt?.score ?? 0;
        const isWrongOrSuboptimal = q.subtest === "TKP" ? score < 4 : score < 5;
        if (isWrongOrSuboptimal) {
          wrongIds.push(qId);
        }
      }
    }

    return {
      weakestTopic: weakest,
      latestTitle: latestCompleted?.title ?? "",
      wrongQuestionIds: wrongIds,
    };
  }, [completedEvaluations, sessions, allQuestionMap]);

  const filteredPackages = useMemo(() => {
    return activePackages.filter((pkg) => {
      if (packageFilter === "complete") return pkg.isCompleteSkd;
      if (packageFilter === "partial") return !pkg.isCompleteSkd;
      return true;
    });
  }, [activePackages, packageFilter]);

  const unlockedPracticePackages = useMemo(
    () =>
      activePackages.filter(
        (pkg) => !isPackageLockedForUser(accessState, pkg.id)
      ),
    [activePackages, accessState]
  );

  const practicePackage = useMemo(
    () =>
      unlockedPracticePackages.find((p) => p.id === practicePkgId) ??
      unlockedPracticePackages[0] ??
      null,
    [unlockedPracticePackages, practicePkgId]
  );

  const practiceCounts = useMemo(
    () => countPackageSubtests(practicePackage?.questions ?? []),
    [practicePackage]
  );

  const topicRows = useMemo(() => {
    if (!practicePackage) return [];
    const seen = new Map<string, { topic: string; subtest: Subtest; count: number }>();
    for (const q of practicePackage.questions) {
      if (drillingSubtest !== "ALL" && q.subtest !== drillingSubtest) continue;
      const existing = seen.get(q.topic);
      if (existing) {
        existing.count += 1;
      } else {
        seen.set(q.topic, { topic: q.topic, subtest: q.subtest, count: 1 });
      }
    }
    return Array.from(seen.values());
  }, [practicePackage, drillingSubtest]);

  const handleStartTryout = (packageId: string, completeToSkd = false) => {
    const targetPkg = activePackages.find((p) => p.id === packageId);
    if (targetPkg && targetPkg.questions.length === 0 && !completeToSkd) {
      message.warning(
        "Paket ini belum memiliki soal. Tambahkan soal di Admin Panel atau klik Simulasi 110 Soal."
      );
      return;
    }
    const session = createNewSession({
      mode: "tryout_cat",
      packageId,
      timed: true,
      completeToSkd,
    });
    if (session.questionIds.length === 0) {
      message.warning("Tidak ada soal yang tersedia untuk paket ini.");
      return;
    }
    router.push(`/exam/${session.id}`);
  };

  const handleStartSubtest = (subtest: Subtest) => {
    if (!practicePackage) {
      message.warning("Belum ada paket soal yang terbuka untuk akun ini.");
      return;
    }
    if (practiceCounts[subtest] === 0) {
      message.warning(`Belum ada soal ${subtest} pada ${practicePackage.name}.`);
      return;
    }
    const session = createNewSession({
      mode: "practice_subtest",
      packageId: practicePackage.id,
      subtestFilter: subtest,
      timed: practiceTimed,
    });
    router.push(`/exam/${session.id}`);
  };

  const handleStartTopic = (topic: string) => {
    if (!practicePackage) {
      message.warning("Belum ada paket soal yang terbuka untuk akun ini.");
      return;
    }
    const session = createNewSession({
      mode: "practice_topic",
      packageId: practicePackage.id,
      topicFilter: topic,
      timed: practiceTimed,
    });
    router.push(`/exam/${session.id}`);
  };

  const breadcrumbLabel =
    NAV_ITEMS.find((i) => i.key === activeNav)?.label ?? "Tryout SKD";

  return (
    <Layout style={{ minHeight: "100dvh", background: "var(--app-bg)" }}>
      {/* TOP BAR */}
      <Header className="app-top-header">
        <div
          style={{
            width: "100%",
            maxWidth: 1140,
            marginInline: "auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <Space size={8}>
            <Button
              type="text"
              size="small"
              icon={<MenuOutlined />}
              aria-label="Buka menu navigasi"
              className="v1-mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
            />
            <button
              type="button"
              className="top-nav-brand"
              onClick={() => navigateToSection("dashboard")}
            >
              <span className="brand-mark-badge">
                <TrophyOutlined style={{ fontSize: 14 }} />
              </span>
              <Text
                strong
                style={{
                  fontSize: 15.5,
                  letterSpacing: "-0.02em",
                }}
              >
                UjianASN
              </Text>
            </button>
          </Space>

          <Space size={8}>
            <ThemeToggleButton />
            <Button
              icon={auth.isAuthenticated ? <UserOutlined /> : undefined}
              onClick={() => router.push("/profile")}
              style={{ fontWeight: 500 }}
            >
              {auth.isAuthenticated ? auth.fullName || profile.name : "Masuk"}
            </Button>
          </Space>
        </div>
      </Header>

      <Content className="app-shell">
        {/* LEFT SIDEBAR NAVIGATION (Desktop) */}
        <aside aria-label="Menu Utama" className="sidebar-card v1-desktop-sidebar">
          {NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => navigateToSection(item.key)}
                className={`sidebar-nav-item${isActive ? " is-active" : ""}`}
              >
                <span style={{ fontSize: 16, display: "inline-flex" }}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}

          <div
            style={{
              marginTop: 8,
              paddingTop: 8,
              borderTop: "1px solid #f1f5f9",
              display: "flex",
              flexDirection: "column",
              gap: 4,
            }}
          >
            <button
              type="button"
              onClick={() => router.push("/profile")}
              className="sidebar-nav-item"
            >
              <span style={{ fontSize: 16, display: "inline-flex" }}>
                <UserOutlined />
              </span>
              <span>
                {auth.isAuthenticated
                  ? auth.isAdmin
                    ? "Profil Admin"
                    : "Profil Peserta"
                  : "Masuk / Profil"}
              </span>
            </button>
            {auth.isAdmin && (
              <button
                type="button"
                onClick={() => router.push("/admin")}
                className="sidebar-nav-item"
              >
                <span style={{ fontSize: 16, display: "inline-flex" }}>
                  <SettingOutlined />
                </span>
                <span>Admin Paket Soal</span>
              </button>
            )}
          </div>
        </aside>

        {/* MOBILE MENU DRAWER */}
        <Drawer
          title="Menu UjianASN"
          placement="left"
          size={260}
          destroyOnHidden
          open={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    navigateToSection(item.key);
                    setMobileMenuOpen(false);
                  }}
                  className={`sidebar-nav-item${isActive ? " is-active" : ""}`}
                >
                  <span style={{ fontSize: 16, display: "inline-flex" }}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
            <div
              style={{
                marginTop: 8,
                paddingTop: 8,
                borderTop: "1px solid #e2e8f0",
                display: "flex",
                flexDirection: "column",
                gap: 4,
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  router.push("/profile");
                }}
                className="sidebar-nav-item"
              >
                <span style={{ fontSize: 16, display: "inline-flex" }}>
                  <UserOutlined />
                </span>
                <span>
                  {auth.isAuthenticated
                    ? auth.isAdmin
                      ? "Profil Admin"
                      : "Profil Peserta"
                    : "Masuk / Profil"}
                </span>
              </button>
              {auth.isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    router.push("/admin");
                  }}
                  className="sidebar-nav-item"
                >
                  <span style={{ fontSize: 16, display: "inline-flex" }}>
                    <SettingOutlined />
                  </span>
                  <span>Admin Paket Soal</span>
                </button>
              )}
            </div>
          </div>
        </Drawer>

        {/* RIGHT MAIN CONTENT */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18, minWidth: 0 }}>
          {/* Breadcrumb */}
          <Space size={6} style={{ fontSize: 13 }}>
            <Text type="secondary">Beranda</Text>
            <Text type="secondary">&gt;</Text>
            <Text style={{ color: "var(--app-accent)", fontWeight: 600 }}>
              {breadcrumbLabel}
            </Text>
          </Space>

          {/* Active Session Resume Strip (secondary, unobtrusive) */}
          {activeSession && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 12,
                padding: "10px 14px",
                borderRadius: 10,
                border: "1px solid #bfdbfe",
                backgroundColor: "#eff6ff",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                <ClockCircleOutlined style={{ color: "#1d4ed8", fontSize: 15, flexShrink: 0 }} />
                <Text style={{ color: "#1e293b", fontSize: 13 }}>
                  <Text strong style={{ color: "#0f172a" }}>
                    Sesi aktif:
                  </Text>{" "}
                  {activeSession.title}{" "}
                  <Text type="secondary" className="tabular-nums" style={{ fontSize: 12 }}>
                    ({Object.keys(activeSession.answers).length}/{activeSession.questionIds.length}{" "}
                    terjawab)
                  </Text>
                </Text>
              </div>
              <Button
                size="small"
                style={{
                  borderColor: "#1b3f68",
                  color: "#1b3f68",
                  fontWeight: 600,
                }}
                onClick={() => router.push(`/exam/${activeSession.id}`)}
              >
                Lanjutkan Sesi
              </Button>
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 0: DASHBOARD                                               */}
          {/* =============================================================== */}
          {activeNav === "dashboard" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {auth.isAdmin && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 12,
                    padding: "12px 16px",
                    borderRadius: 12,
                    border: "1px solid #bfdbfe",
                    background: "#eff6ff",
                  }}
                >
                  <Space size={10}>
                    <SafetyCertificateOutlined style={{ color: "#1d4ed8", fontSize: 16 }} />
                    <Text style={{ color: "#1e3a8a", fontSize: 13 }}>
                      Anda masuk sebagai <strong>Administrator</strong>. Progres akun ini terpisah dari progres akun Peserta.
                    </Text>
                  </Space>
                  <Button
                    size="small"
                    type="primary"
                    className="btn-primary-gradient"
                    icon={<SettingOutlined />}
                    onClick={() => router.push("/admin")}
                  >
                    Buka Admin Panel
                  </Button>
                </div>
              )}
              <SectionHeader
                title="Dashboard Persiapan CPNS"
                subtitle={`${profile.targetPosition} · ${profile.targetAgency}`}
                meta={
                  <Space size={8} wrap>
                    <Tag color="blue" style={{ margin: 0, borderRadius: 6 }}>
                      Target SKD: {profile.targetScore} / 550
                    </Tag>
                    <Tag style={{ margin: 0, borderRadius: 6 }}>
                      {activePackages.length} Paket Aktif
                    </Tag>
                    <Tag style={{ margin: 0, borderRadius: 6 }}>
                      {bookmarkedQuestions.length} Soal Tersimpan
                    </Tag>
                  </Space>
                }
                action={
                  <Button
                    type="primary"
                    className="btn-primary-gradient"
                    icon={<PlayCircleOutlined />}
                    onClick={() => navigateToSection("tryout")}
                  >
                    Mulai Tryout SKD
                  </Button>
                }
              />

              <Card
                style={{ borderRadius: 14, borderColor: "#e2e8f0", overflow: "hidden" }}
                styles={{ body: { padding: 0 } }}
              >
                <Row>
                  {[
                    {
                      label: "Target Skor SKD",
                      value: String(profile.targetScore),
                      sub:
                        dashboardMetrics.bestScore > 0
                          ? `Tercapai ${dashboardMetrics.targetPct}% · Maks 550`
                          : "Belum ada tryout penuh",
                      color: "var(--app-accent)",
                    },
                    {
                      label: "Skor Terbaik (550)",
                      value: dashboardMetrics.bestScore
                        ? String(dashboardMetrics.bestScore)
                        : "-",
                      sub: `Rata-rata: ${avgSkdScore ?? "-"}`,
                      color: undefined,
                    },
                    {
                      label: "Sesi Selesai",
                      value: String(completedEvaluations.length),
                      sub: `${dashboardMetrics.fullTryoutCount} Tryout SKD penuh`,
                      color: "#6d28d9",
                    },
                    {
                      label: "Lulus Passing Grade",
                      value: `${dashboardMetrics.passCount} / ${dashboardMetrics.fullTryoutCount}`,
                      sub: "TWK 65 · TIU 80 · TKP 166",
                      color: "#047857",
                    },
                  ].map((kpi) => (
                    <Col xs={12} sm={6} key={kpi.label} className="dashboard-kpi-cell">
                      <Text type="secondary" style={{ fontSize: 12, display: "block" }}>
                        {kpi.label}
                      </Text>
                      <Title
                        level={3}
                        className="tabular-nums"
                        style={{ margin: "4px 0 4px", color: kpi.color }}
                      >
                        {kpi.value}
                      </Title>
                      <Text type="secondary" className="tabular-nums" style={{ fontSize: 12, display: "block" }}>
                        {kpi.sub}
                      </Text>
                    </Col>
                  ))}
                </Row>
              </Card>

              {(guidedStudy.weakestTopic || guidedStudy.wrongQuestionIds.length > 0) && (
                <Row gutter={[14, 14]}>
                  {guidedStudy.weakestTopic && (
                    <Col xs={24} md={guidedStudy.wrongQuestionIds.length > 0 ? 12 : 24}>
                      <Card
                        style={{ borderRadius: 14, borderColor: "#e2e8f0", height: "100%" }}
                        styles={{ body: { padding: "12px 16px" } }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 12,
                            flexWrap: "wrap",
                          }}
                        >
                          <div style={{ minWidth: 0, flex: "1 1 200px" }}>
                            <Space size={6} style={{ marginBottom: 4 }}>
                              <Tag color={SUBTEST_META[guidedStudy.weakestTopic.subtest].color} style={{ margin: 0, fontWeight: 600 }}>
                                {guidedStudy.weakestTopic.subtest}
                              </Tag>
                              <Text type="secondary" style={{ fontSize: 12, fontWeight: 600 }}>
                                Fokus Latihan Hari Ini
                              </Text>
                            </Space>
                            <Text strong style={{ fontSize: 15, color: "#0f172a", display: "block" }}>
                              {guidedStudy.weakestTopic.topic}
                            </Text>
                            <Text type="secondary" className="tabular-nums" style={{ fontSize: 12.5 }}>
                              Akurasi saat ini: {guidedStudy.weakestTopic.accuracy}%
                            </Text>
                          </div>

                          <Button
                            size="small"
                            icon={<PlayCircleOutlined />}
                            onClick={() => {
                              const hasTopicInPkg = practicePackage?.questions.some(
                                (q) => q.topic === guidedStudy.weakestTopic!.topic
                              );
                              if (hasTopicInPkg) {
                                handleStartTopic(guidedStudy.weakestTopic!.topic);
                              } else {
                                navigateToSection("drilling");
                              }
                            }}
                            style={{
                              borderRadius: 8,
                              height: 32,
                              paddingInline: 14,
                              fontWeight: 600,
                              borderColor: "#cbd5e1",
                              color: "#1b3f68",
                              background: "#f8fafc",
                            }}
                          >
                            Latih Topik
                          </Button>
                        </div>
                      </Card>
                    </Col>
                  )}

                  {guidedStudy.wrongQuestionIds.length > 0 && (
                    <Col xs={24} md={guidedStudy.weakestTopic ? 12 : 24}>
                      <Card
                        style={{ borderRadius: 14, borderColor: "#e2e8f0", height: "100%" }}
                        styles={{ body: { padding: "12px 16px" } }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 12,
                            flexWrap: "wrap",
                          }}
                        >
                          <div style={{ minWidth: 0, flex: "1 1 200px" }}>
                            <Space size={6} style={{ marginBottom: 4 }}>
                              <Tag color="warning" style={{ margin: 0, fontWeight: 600 }}>
                                Perlu Diulang
                              </Tag>
                              <Text type="secondary" style={{ fontSize: 12, fontWeight: 600 }}>
                                Soal Salah Terakhir
                              </Text>
                            </Space>
                            <Text strong style={{ fontSize: 15, color: "#0f172a", display: "block" }} className="tabular-nums">
                              {guidedStudy.wrongQuestionIds.length} soal belum optimal
                            </Text>
                            <Text type="secondary" style={{ fontSize: 12.5, display: "block", lineHeight: 1.4 }}>
                              Dari {guidedStudy.latestTitle}
                            </Text>
                          </div>

                          <Button
                            size="small"
                            icon={<RedoOutlined />}
                            onClick={() => {
                              const s = createWrongReviewSession({
                                sourceTitle: guidedStudy.latestTitle,
                                wrongQuestionIds: guidedStudy.wrongQuestionIds,
                              });
                              router.push(`/exam/${s.id}`);
                            }}
                            style={{
                              borderRadius: 8,
                              height: 32,
                              paddingInline: 14,
                              fontWeight: 600,
                              borderColor: "#cbd5e1",
                              color: "#1b3f68",
                              background: "#f8fafc",
                            }}
                          >
                            Ulangi Soal
                          </Button>
                        </div>
                      </Card>
                    </Col>
                  )}
                </Row>
              )}

              <Card
                title="Kesiapan Passing Grade Subtes"
                style={{ borderRadius: 14, borderColor: "#e2e8f0", overflow: "hidden" }}
                styles={{
                  header: { padding: "10px 18px", minHeight: 42 },
                  body: { padding: dashboardMetrics.latestFullTryout ? 0 : "14px 18px" },
                }}
                extra={
                  dashboardMetrics.latestFullTryout && (
                    <Button
                      size="small"
                      onClick={() =>
                        router.push(`/result/${dashboardMetrics.latestFullTryout!.sessionId}`)
                      }
                    >
                      Lihat Pembahasan Terakhir
                    </Button>
                  )
                }
              >
                {dashboardMetrics.latestFullTryout ? (
                  <Row>
                    {(["TWK", "TIU", "TKP"] as const).map((sub) => {
                      const breakdown =
                        dashboardMetrics.latestFullTryout!.subtestScores[sub];
                      const score = breakdown?.score ?? 0;
                      const maxScore = breakdown?.maxScore ?? OFFICIAL_SKD_CONFIG[sub].maxScore;
                      const pg = OFFICIAL_SKD_CONFIG[sub].passingGrade;
                      const passed = score >= pg;
                      const pct = Math.min(100, Math.round((score / maxScore) * 100));
                      const barColor = passed
                        ? "#22c55e"
                        : sub === "TWK"
                        ? "#3b82f6"
                        : sub === "TIU"
                        ? "#8b5cf6"
                        : "#06b6d4";
                      return (
                        <Col xs={24} md={8} key={sub} className="dashboard-subtest-cell">
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              marginBottom: 6,
                            }}
                          >
                            <Text strong style={{ color: SUBTEST_COLORS[sub] }}>
                              {sub}
                            </Text>
                            <Tag color={passed ? "success" : "warning"} style={{ margin: 0 }}>
                              {passed ? "Lulus PG" : `Perlu +${pg - score}`}
                            </Tag>
                          </div>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "baseline",
                              marginBottom: 8,
                            }}
                          >
                            <Text strong className="tabular-nums" style={{ fontSize: 22 }}>
                              {score}
                            </Text>
                            <Text type="secondary" className="tabular-nums" style={{ fontSize: 12 }}>
                              PG {pg} · Maks {maxScore}
                            </Text>
                          </div>
                          <Progress
                            percent={pct}
                            showInfo={false}
                            size="small"
                            strokeColor={barColor}
                          />
                        </Col>
                      );
                    })}
                  </Row>
                ) : (
                  <Empty
                    description="Belum ada hasil Tryout SKD penuh (110 soal). Mulai tryout pertama untuk memetakan kesiapan TWK, TIU, dan TKP Anda."
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                  >
                    <Button
                      type="primary"
                      className="btn-primary-gradient"
                      onClick={() => navigateToSection("tryout")}
                    >
                      Pilih Paket Tryout SKD
                    </Button>
                  </Empty>
                )}
              </Card>

              <Row gutter={[14, 14]}>
                <Col xs={24} sm={12} md={6}>
                  <Card
                    hoverable
                    size="small"
                    onClick={() => navigateToSection("tryout")}
                    style={{ borderRadius: 12, borderColor: "#dbeafe", background: "#eff6ff" }}
                  >
                    <Space orientation="vertical" size={4}>
                      <FileTextOutlined style={{ fontSize: 18, color: "#1d4ed8" }} />
                      <Text strong style={{ color: "#1e3a8a" }}>Tryout SKD CAT</Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        Simulasi 110 soal standar BKN (100 menit)
                      </Text>
                    </Space>
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card
                    hoverable
                    size="small"
                    onClick={() => navigateToSection("subtest")}
                    style={{ borderRadius: 12, borderColor: "#ede9fe", background: "#f5f3ff" }}
                  >
                    <Space orientation="vertical" size={4}>
                      <AppstoreOutlined style={{ fontSize: 18, color: "#6d28d9" }} />
                      <Text strong style={{ color: "#4c1d95" }}>Latihan Subtes</Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        Fokus pertajam TWK, TIU, atau TKP
                      </Text>
                    </Space>
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card
                    hoverable
                    size="small"
                    onClick={() => navigateToSection("drilling")}
                    style={{ borderRadius: 12, borderColor: "#cffafe", background: "#ecfeff" }}
                  >
                    <Space orientation="vertical" size={4}>
                      <BulbOutlined style={{ fontSize: 18, color: "#0e7490" }} />
                      <Text strong style={{ color: "#155e75" }}>Drilling Topik</Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        Latihan cepat berdasarkan topik spesifik
                      </Text>
                    </Space>
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card
                    hoverable
                    size="small"
                    onClick={() => navigateToSection("history")}
                    style={{ borderRadius: 12, borderColor: "#d1fae5", background: "#ecfdf5" }}
                  >
                    <Space orientation="vertical" size={4}>
                      <BarChartOutlined style={{ fontSize: 18, color: "#047857" }} />
                      <Text strong style={{ color: "#065f46" }}>Riwayat & Evaluasi</Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        Tinjau skor, waktu, dan pembahasan
                      </Text>
                    </Space>
                  </Card>
                </Col>
              </Row>
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 1: TRYOUT SKD                                              */}
          {/* =============================================================== */}
          {activeNav === "tryout" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <SectionHeader
                title="Tryout SKD CPNS"
                subtitle="Simulasi CAT standar BKN mencakup TWK, TIU, dan TKP lengkap dengan evaluasi passing grade."
                meta={
                  <Space size={8} wrap>
                    <Tag className="tabular-nums" style={{ margin: 0, borderRadius: 6 }}>
                      <FileTextOutlined /> {activePackages.length} paket tryout
                    </Tag>
                    <Tag color="blue" className="tabular-nums" style={{ margin: 0, borderRadius: 6 }}>
                      <BarChartOutlined />{" "}
                      {avgSkdScore ? `Rata-rata skor: ${avgSkdScore}` : "Passing Grade: 65 / 80 / 166"}
                    </Tag>
                  </Space>
                }
              />

              {/* Unified Filter Toolbar */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "12px 20px",
                  background: "#ffffff",
                  border: "1px solid #dbe2ea",
                  borderRadius: 12,
                  padding: "12px 16px",
                }}
              >
                <Space size={8} wrap>
                  {(
                    [
                      { key: "all", label: "Semua" },
                      { key: "complete", label: "Lengkap 110 Soal" },
                      { key: "partial", label: "Latihan Parsial" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setPackageFilter(f.key)}
                      className={`filter-pill${packageFilter === f.key ? " is-active" : ""}`}
                    >
                      {f.label}
                    </button>
                  ))}
                </Space>

                {activePackages.some((p) => isPackageLockedForUser(accessState, p.id)) && (
                  <Button
                    icon={<KeyOutlined />}
                    onClick={() => setVoucherModalOpen(true)}
                    style={{ borderRadius: 8, fontWeight: 500 }}
                  >
                    Tukar Kode Akses
                  </Button>
                )}
              </div>

              {/* Tryout Package Cards */}
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {filteredPackages.map((pkg) => {
                  const counts = countPackageSubtests(pkg.questions);
                  const isLocked = isPackageLockedForUser(accessState, pkg.id);
                  const minutes = pkg.isCompleteSkd
                    ? OFFICIAL_SKD_CONFIG.DURATION_MINUTES
                    : Math.ceil((pkg.questions.length * 55) / 60);

                  const ongoingSession = activeTryoutByPackage.get(pkg.id);
                  const ongoingAnswered = ongoingSession
                    ? Object.keys(ongoingSession.answers).length
                    : 0;
                  const ongoingTotal = ongoingSession?.questionIds.length ?? 0;
                  const ongoingPct =
                    ongoingTotal > 0
                      ? Math.round((ongoingAnswered / ongoingTotal) * 100)
                      : 0;

                  return (
                    <div
                      key={pkg.id}
                      className="list-row-card"
                      style={{
                        padding: "18px 20px",
                        borderRadius: 14,
                        gap: 16,
                        background: isLocked ? "#f8fafc" : "#ffffff",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 14,
                          flex: "1 1 340px",
                          minWidth: 0,
                        }}
                      >
                        <div
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 12,
                            background: isLocked
                              ? "#e2e8f0"
                              : pkg.isCompleteSkd
                              ? "#eff6ff"
                              : "#f1f5f9",
                            color: isLocked ? "#64748b" : "#1d4ed8",
                            display: "grid",
                            placeItems: "center",
                            fontSize: 18,
                            flexShrink: 0,
                          }}
                        >
                          {isLocked ? <LockOutlined /> : <FileTextOutlined />}
                        </div>

                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                              flexWrap: "wrap",
                              marginBottom: 4,
                            }}
                          >
                            <Text
                              strong
                              style={{
                                fontSize: 16,
                                color: isLocked ? "#475569" : "#0f172a",
                                lineHeight: 1.35,
                              }}
                            >
                              {pkg.name} —{" "}
                              {pkg.isCompleteSkd ? "Simulasi SKD Lengkap" : "Latihan Proporsional"}
                            </Text>
                            <Tag
                              color={isLocked ? "default" : pkg.isCompleteSkd ? "blue" : "default"}
                              style={{ margin: 0, fontWeight: 600 }}
                            >
                              {isLocked ? "Terkunci" : pkg.isCompleteSkd ? "Standar CAT BKN" : "Parsial"}
                            </Tag>
                          </div>

                          <Text
                            style={{
                              fontSize: 13,
                              color: "#64748b",
                              display: "block",
                              marginBottom: 10,
                              lineHeight: 1.5,
                            }}
                          >
                            {pkg.description}
                          </Text>

                          <div
                            className="tabular-nums"
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              alignItems: "center",
                              gap: 8,
                              fontSize: 12.5,
                            }}
                          >
                            <span
                              style={{
                                background: isLocked ? "#f1f5f9" : "#f8fafc",
                                border: "1px solid #e2e8f0",
                                borderRadius: 7,
                                padding: "2px 9px",
                                color: "#475569",
                              }}
                            >
                              <strong style={{ color: isLocked ? "#475569" : "#1e293b" }}>
                                {pkg.questions.length}
                              </strong>{" "}
                              soal ·{" "}
                              <strong style={{ color: isLocked ? "#475569" : "#1e293b" }}>
                                {minutes}
                              </strong>{" "}
                              menit
                            </span>
                            <span
                              style={{
                                background: isLocked ? "#f1f5f9" : "#eff6ff",
                                color: isLocked ? "#475569" : "#1d4ed8",
                                borderRadius: 7,
                                padding: "2px 8px",
                                fontWeight: 600,
                              }}
                            >
                              TWK {counts.TWK}
                            </span>
                            <span
                              style={{
                                background: isLocked ? "#f1f5f9" : "#f5f3ff",
                                color: isLocked ? "#475569" : "#6d28d9",
                                borderRadius: 7,
                                padding: "2px 8px",
                                fontWeight: 600,
                              }}
                            >
                              TIU {counts.TIU}
                            </span>
                            <span
                              style={{
                                background: isLocked ? "#f1f5f9" : "#ecfeff",
                                color: isLocked ? "#475569" : "#0e7490",
                                borderRadius: 7,
                                padding: "2px 8px",
                                fontWeight: 600,
                              }}
                            >
                              TKP {counts.TKP}
                            </span>
                          </div>

                          {!isLocked && ongoingSession && (
                            <div style={{ marginTop: 10, maxWidth: 320 }}>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  gap: 8,
                                  marginBottom: 5,
                                }}
                              >
                                <Text
                                  type="secondary"
                                  className="tabular-nums"
                                  style={{ fontSize: 12 }}
                                >
                                  {ongoingAnswered}/{ongoingTotal} terjawab
                                </Text>
                                {ongoingSession.durationSeconds > 0 && (
                                  <Text
                                    type="secondary"
                                    className="tabular-nums"
                                    style={{ fontSize: 12 }}
                                  >
                                    Sisa {formatTime(ongoingSession.remainingSeconds)}
                                  </Text>
                                )}
                              </div>
                              <div
                                style={{
                                  height: 4,
                                  borderRadius: 999,
                                  backgroundColor: "#e2e8f0",
                                  overflow: "hidden",
                                }}
                              >
                                <div
                                  style={{
                                    height: "100%",
                                    width: `${ongoingPct}%`,
                                    backgroundColor: "#059669",
                                    borderRadius: 999,
                                  }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      <div style={{ flexShrink: 0 }} className="mobile-cta-btn">
                        {isLocked ? (
                          <Button
                            icon={<LockOutlined />}
                            className="mobile-cta-btn"
                            onClick={() => setVoucherModalOpen(true)}
                            style={{
                              background: "#ffffff",
                              borderColor: "#cbd5e1",
                              color: "#334155",
                              borderRadius: 10,
                              height: 38,
                              minWidth: 152,
                              fontWeight: 600,
                            }}
                          >
                            Buka Akses
                          </Button>
                        ) : ongoingSession ? (
                          <Button
                            type="primary"
                            className="btn-success-gradient mobile-cta-btn"
                            icon={<ClockCircleOutlined />}
                            onClick={() => router.push(`/exam/${ongoingSession.id}`)}
                            style={{
                              height: 38,
                              minWidth: 152,
                            }}
                          >
                            Lanjut Tryout
                          </Button>
                        ) : (
                          <Button
                            type="primary"
                            className="btn-primary-gradient mobile-cta-btn"
                            icon={<PlayCircleOutlined />}
                            onClick={() => handleStartTryout(pkg.id, false)}
                            style={{
                              height: 38,
                              minWidth: 152,
                            }}
                          >
                            Mulai Tryout
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 2: LATIHAN SUBTES                                          */}
          {/* =============================================================== */}
          {activeNav === "subtest" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <SectionHeader
                title="Latihan Per Subtes"
                subtitle="Pilih satu subtes SKD untuk latihan terfokus dengan pembahasan cepat."
              />

              {/* Level 2: Unified Practice Configuration Toolbar */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "12px 24px",
                  background: "#ffffff",
                  border: "1px solid #dbe2ea",
                  borderRadius: 12,
                  padding: "12px 16px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <Text strong style={{ fontSize: 13, color: "#334155" }}>
                    Sumber Paket
                  </Text>
                  <Select
                    value={practicePackage?.id}
                    onChange={setPracticePkgId}
                    disabled={unlockedPracticePackages.length === 0}
                    placeholder="Belum ada paket terbuka"
                    style={{ width: 200 }}
                    options={unlockedPracticePackages.map((p) => ({
                      label: `${p.name} (${p.questions.length} soal)`,
                      value: p.id,
                    }))}
                  />
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Text strong style={{ fontSize: 13, color: "#334155" }}>
                    Mode Waktu
                  </Text>
                  <Switch
                    checked={practiceTimed}
                    onChange={setPracticeTimed}
                    checkedChildren="Dengan Timer"
                    unCheckedChildren="Mode Santai"
                  />
                </div>
              </div>

              {/* Level 3: Scannable Subtest Cards */}
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {(["TWK", "TIU", "TKP"] as Subtest[]).map((key) => {
                  const meta = SUBTEST_META[key];
                  const qCount = practiceCounts[key];
                  const official = OFFICIAL_SKD_CONFIG[key];
                  const estimatedMinutes = Math.ceil((qCount * 55) / 60);

                  return (
                    <div
                      key={key}
                      className="list-row-card"
                      style={{
                        padding: "18px 20px",
                        borderRadius: 14,
                        gap: 16,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 14,
                          flex: "1 1 340px",
                          minWidth: 0,
                        }}
                      >
                        <div
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 12,
                            background: meta.bg,
                            display: "grid",
                            placeItems: "center",
                            flexShrink: 0,
                          }}
                        >
                          {meta.icon}
                        </div>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                              flexWrap: "wrap",
                              marginBottom: 4,
                            }}
                          >
                            <Text
                              strong
                              style={{
                                fontSize: 16,
                                color: "#0f172a",
                                lineHeight: 1.35,
                              }}
                            >
                              {meta.title}
                            </Text>
                            <Tag color={meta.color} style={{ margin: 0, fontWeight: 600 }}>
                              {key}
                            </Tag>
                          </div>

                          <Text
                            style={{
                              fontSize: 13,
                              color: "#64748b",
                              display: "block",
                              marginBottom: 10,
                              lineHeight: 1.5,
                            }}
                          >
                            {meta.scope}
                          </Text>

                          <div
                            className="tabular-nums"
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              alignItems: "center",
                              gap: 8,
                              fontSize: 12.5,
                            }}
                          >
                            <span
                              style={{
                                background: "#f8fafc",
                                border: "1px solid #e2e8f0",
                                borderRadius: 7,
                                padding: "2px 9px",
                                color: "#475569",
                              }}
                            >
                              <strong style={{ color: "#1e293b" }}>{qCount}</strong> soal
                            </span>
                            <span
                              style={{
                                background: "#eff6ff",
                                border: "1px solid #dbeafe",
                                borderRadius: 7,
                                padding: "2px 9px",
                                color: "#1b3f68",
                                fontWeight: 600,
                              }}
                            >
                              PG {official.passingGrade}
                            </span>
                            <span
                              style={{
                                background: "#f8fafc",
                                border: "1px solid #e2e8f0",
                                borderRadius: 7,
                                padding: "2px 9px",
                                color: "#475569",
                              }}
                            >
                              Maks <strong style={{ color: "#1e293b" }}>{qCount * 5}</strong>
                            </span>
                            <span style={{ color: "#64748b", paddingLeft: 2 }}>
                              <ClockCircleOutlined style={{ marginRight: 4 }} />
                              {practiceTimed ? `${estimatedMinutes} menit` : "Tanpa batas waktu"}
                            </span>
                          </div>
                        </div>
                      </div>

                      <Button
                        type="primary"
                        className="btn-primary-gradient mobile-cta-btn"
                        icon={<PlayCircleOutlined />}
                        onClick={() => handleStartSubtest(key)}
                        style={{
                          height: 38,
                          minWidth: 140,
                        }}
                      >
                        Mulai {key}
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 3: DRILLING TOPIK                                          */}
          {/* =============================================================== */}
          {activeNav === "drilling" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <SectionHeader
                title="Drilling Per Topik"
                subtitle="Latih topik spesifik yang masih lemah agar target passing grade lebih cepat tercapai."
              />

              {/* Unified Toolbar */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "12px 24px",
                  background: "#ffffff",
                  border: "1px solid #dbe2ea",
                  borderRadius: 12,
                  padding: "12px 16px",
                }}
              >
                <Space size={8} wrap>
                  {(["ALL", "TWK", "TIU", "TKP"] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setDrillingSubtest(s)}
                      className={`filter-pill${drillingSubtest === s ? " is-active" : ""}`}
                    >
                      {s === "ALL" ? "Semua Subtes" : s}
                    </button>
                  ))}
                </Space>

                <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Text strong style={{ fontSize: 13, color: "#334155" }}>
                      Paket
                    </Text>
                    <Select
                      value={practicePackage?.id}
                      onChange={setPracticePkgId}
                      disabled={unlockedPracticePackages.length === 0}
                      placeholder="Belum ada paket terbuka"
                      style={{ width: 190 }}
                      options={unlockedPracticePackages.map((p) => ({
                        label: `${p.name} (${p.questions.length} soal)`,
                        value: p.id,
                      }))}
                    />
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Text strong style={{ fontSize: 13, color: "#334155" }}>
                      Timer
                    </Text>
                    <Switch
                      checked={practiceTimed}
                      onChange={setPracticeTimed}
                      checkedChildren="Aktif"
                      unCheckedChildren="Santai"
                    />
                  </div>
                </div>
              </div>

              {/* Grouped Topic List per Subtest */}
              {!practicePackage ? (
                <Card style={{ borderRadius: 14, borderColor: "#e2e8f0" }}>
                  <Empty
                    description="Belum ada paket soal yang terbuka untuk akun Anda. Masukkan kode akses untuk membuka paket."
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                  >
                    <Button
                      type="primary"
                      className="btn-primary-gradient"
                      icon={<KeyOutlined />}
                      onClick={() => setVoucherModalOpen(true)}
                      style={{ height: 38 }}
                    >
                      Buka Akses Paket
                    </Button>
                  </Empty>
                </Card>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                  {(["TWK", "TIU", "TKP"] as Subtest[]).map((sub) => {
                    const groupRows = topicRows.filter((r) => r.subtest === sub);
                    if (groupRows.length === 0) return null;
                    const meta = SUBTEST_META[sub];
                    return (
                      <Card
                        key={sub}
                        style={{
                          borderRadius: 14,
                          borderColor: "#e2e8f0",
                          overflow: "hidden",
                        }}
                        styles={{
                          header: {
                            padding: "14px 20px",
                            background: "#f8fafc",
                            borderBottom: "1px solid #e2e8f0",
                          },
                          body: { padding: 0 },
                        }}
                        title={
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: 12,
                            }}
                          >
                            <Space size={12}>
                              <span
                                style={{
                                  width: 32,
                                  height: 32,
                                  borderRadius: 9,
                                  background: meta.bg,
                                  display: "inline-grid",
                                  placeItems: "center",
                                  fontSize: 15,
                                }}
                              >
                                {meta.icon}
                              </span>
                              <div>
                                <Text strong style={{ fontSize: 15, color: "#0f172a", display: "block", lineHeight: 1.3 }}>
                                  {sub} — {meta.title}
                                </Text>
                              </div>
                            </Space>
                            <Tag color={meta.color} style={{ margin: 0, fontWeight: 600 }}>
                              {groupRows.length} topik
                            </Tag>
                          </div>
                        }
                      >
                        {groupRows.map((row, idx) => (
                          <div
                            key={row.topic}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: 16,
                              padding: "14px 20px",
                              borderTop: idx === 0 ? "none" : "1px solid #f1f5f9",
                            }}
                          >
                            <Text strong style={{ fontSize: 14, color: "#1e293b", minWidth: 0, lineHeight: 1.45 }}>
                              {row.topic}
                            </Text>

                            <Space size={16} style={{ flexShrink: 0 }}>
                              <Text
                                type="secondary"
                                className="tabular-nums"
                                style={{ fontSize: 13, fontWeight: 500 }}
                              >
                                {row.count} soal
                              </Text>
                              <Button
                                size="small"
                                icon={<PlayCircleOutlined />}
                                onClick={() => handleStartTopic(row.topic)}
                                style={{
                                  borderRadius: 8,
                                  height: 32,
                                  paddingInline: 14,
                                  fontWeight: 600,
                                  borderColor: "#cbd5e1",
                                  color: "#1b3f68",
                                  background: "#f8fafc",
                                }}
                              >
                                Latih
                              </Button>
                            </Space>
                          </div>
                        ))}
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 4: VIDEO MATERI                                            */}
          {/* =============================================================== */}
          {activeNav === "videos" && (() => {
            const channelOptions = Array.from(
              new Set(topicVideos.map((v) => v.channelName))
            ).sort();
            const filteredVideos = topicVideos.filter((v) => {
              if (videoSubtest !== "ALL" && v.subtest !== videoSubtest) return false;
              if (videoChannel !== "ALL" && v.channelName !== videoChannel) return false;
              return true;
            });

            return (
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <SectionHeader
                  title="Video Materi & Pembahasan"
                  subtitle="Pelajari konsep dan trik cepat dari tutor pilihan berdasarkan subtes, lalu langsung praktik soalnya."
                />

                {/* Toolbar */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "12px 24px",
                    background: "#ffffff",
                    border: "1px solid #dbe2ea",
                    borderRadius: 12,
                    padding: "12px 16px",
                  }}
                >
                  <Space size={8} wrap>
                    {(["ALL", "TWK", "TIU", "TKP"] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setVideoSubtest(s)}
                        className={`filter-pill${videoSubtest === s ? " is-active" : ""}`}
                      >
                        {s === "ALL" ? "Semua Subtes" : s}
                      </button>
                    ))}
                  </Space>

                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Text strong style={{ fontSize: 13, color: "#334155" }}>
                      Tutor
                    </Text>
                    <Select
                      value={videoChannel}
                      onChange={setVideoChannel}
                      style={{ width: 190 }}
                      options={[
                        { label: "Semua Channel", value: "ALL" },
                        ...channelOptions.map((c) => ({ label: c, value: c })),
                      ]}
                    />
                  </div>
                </div>

                {filteredVideos.length === 0 ? (
                  <Card style={{ borderRadius: 14, borderColor: "#e2e8f0" }}>
                    <Empty description="Tidak ada video yang sesuai dengan filter ini." />
                  </Card>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                    {(["TWK", "TIU", "TKP"] as Subtest[]).map((sub) => {
                      const groupVideos = filteredVideos.filter((v) => v.subtest === sub);
                      if (groupVideos.length === 0) return null;
                      const meta = SUBTEST_META[sub];
                      return (
                        <Card
                          key={sub}
                          style={{
                            borderRadius: 14,
                            borderColor: "#e2e8f0",
                            overflow: "hidden",
                          }}
                          styles={{
                            header: {
                              padding: "14px 20px",
                              background: "#f8fafc",
                              borderBottom: "1px solid #e2e8f0",
                            },
                            body: { padding: 0 },
                          }}
                          title={
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 12,
                              }}
                            >
                              <Space size={12}>
                                <span
                                  style={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: 9,
                                    background: meta.bg,
                                    display: "inline-grid",
                                    placeItems: "center",
                                    fontSize: 15,
                                  }}
                                >
                                  {meta.icon}
                                </span>
                                <Text strong style={{ fontSize: 15, color: "#0f172a" }}>
                                  {sub} — {meta.title}
                                </Text>
                              </Space>
                              <Tag color={meta.color} style={{ margin: 0, fontWeight: 600 }}>
                                {groupVideos.length} video
                              </Tag>
                            </div>
                          }
                        >
                          {groupVideos.map((video, idx) => {
                            const isPlaying = playingVideoId === video.id;
                            const embedUrl = `https://www.youtube-nocookie.com/embed/${video.youtubeId}?rel=0${
                              video.startSeconds > 0 ? `&start=${video.startSeconds}` : ""
                            }`;
                            const matchingTopicInPkg = practicePackage?.questions.find(
                              (q) =>
                                q.subtest === video.subtest &&
                                q.topic.toLowerCase() === video.topic.toLowerCase()
                            )?.topic;

                            return (
                              <div
                                key={video.id}
                                style={{
                                  borderTop: idx === 0 ? "none" : "1px solid #f1f5f9",
                                  background: isPlaying ? "#f8fafc" : "#ffffff",
                                }}
                              >
                                <div
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    flexWrap: "wrap",
                                    gap: 14,
                                    padding: "14px 20px",
                                  }}
                                >
                                  <div style={{ minWidth: 0, flex: "1 1 300px" }}>
                                    <Text
                                      strong
                                      style={{
                                        fontSize: 14.5,
                                        color: "#0f172a",
                                        display: "block",
                                        lineHeight: 1.4,
                                        marginBottom: 4,
                                      }}
                                    >
                                      {video.videoTitle}
                                    </Text>
                                    <Space size={8} wrap>
                                      <span
                                        style={{
                                          background: "#f8fafc",
                                          border: "1px solid #e2e8f0",
                                          color: "#334155",
                                          borderRadius: 6,
                                          padding: "1px 8px",
                                          fontSize: 12,
                                          fontWeight: 600,
                                        }}
                                      >
                                        {video.topic}
                                      </span>
                                      <Text type="secondary" style={{ fontSize: 12.5 }}>
                                        Tutor: {video.channelName}
                                      </Text>
                                    </Space>
                                  </div>

                                  <Space size={8} wrap>
                                    <Button
                                      size="small"
                                      type={isPlaying ? "default" : "primary"}
                                      icon={<PlayCircleOutlined />}
                                      onClick={() =>
                                        setPlayingVideoId(isPlaying ? null : video.id)
                                      }
                                      style={
                                        isPlaying
                                          ? { borderRadius: 8, height: 32, paddingInline: 12 }
                                          : {
                                              background: "#1b3f68",
                                              borderColor: "#1b3f68",
                                              borderRadius: 8,
                                              height: 32,
                                              paddingInline: 12,
                                              fontWeight: 600,
                                            }
                                      }
                                    >
                                      {isPlaying ? "Tutup" : "Putar Video"}
                                    </Button>
                                    <Button
                                      size="small"
                                      onClick={() => {
                                        if (matchingTopicInPkg) {
                                          handleStartTopic(matchingTopicInPkg);
                                        } else {
                                          setDrillingSubtest(video.subtest);
                                          navigateToSection("drilling");
                                        }
                                      }}
                                      style={{
                                        borderRadius: 8,
                                        height: 32,
                                        paddingInline: 12,
                                        fontWeight: 600,
                                        borderColor: "#cbd5e1",
                                        color: "#1b3f68",
                                        background: "#f8fafc",
                                      }}
                                    >
                                      Latih Topik
                                    </Button>
                                  </Space>
                                </div>

                                {isPlaying && (
                                  <div style={{ padding: "0 20px 18px" }}>
                                    <div
                                      style={{
                                        position: "relative",
                                        width: "100%",
                                        paddingTop: "56.25%",
                                        borderRadius: 12,
                                        overflow: "hidden",
                                        background: "#0f172a",
                                        border: "1px solid #e2e8f0",
                                      }}
                                    >
                                      <iframe
                                        src={embedUrl}
                                        title={video.videoTitle}
                                        loading="lazy"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                        style={{
                                          position: "absolute",
                                          inset: 0,
                                          width: "100%",
                                          height: "100%",
                                          border: 0,
                                        }}
                                      />
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </Card>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}

          {/* =============================================================== */}
          {/* VIEW 5: SOAL TERSIMPAN (BOOKMARK)                               */}
          {/* =============================================================== */}
          {activeNav === "bookmarks" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <SectionHeader
                title={`Soal Tersimpan (${bookmarkedQuestions.length})`}
                subtitle="Kumpulan soal sulit atau favorit yang Anda simpan saat simulasi maupun pembahasan."
                action={
                  bookmarkedQuestions.length > 0 ? (
                    <Button
                      type="primary"
                      className="btn-primary-gradient"
                      icon={<PlayCircleOutlined />}
                      onClick={() => {
                        const s = createBookmarkReviewSession(
                          bookmarkedQuestions.map((q) => q.id)
                        );
                        router.push(`/exam/${s.id}`);
                      }}
                      style={{
                        height: 38,
                      }}
                    >
                      Latih Semua ({bookmarkedQuestions.length})
                    </Button>
                  ) : undefined
                }
              />

              {bookmarkedQuestions.length === 0 ? (
                <div
                  className="list-row-card"
                  style={{ justifyContent: "center", paddingBlock: 40, borderRadius: 14 }}
                >
                  <Empty description="Belum ada soal yang disimpan. Klik tombol Simpan pada soal saat ujian atau pembahasan." />
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {bookmarkedQuestions.map((q) => (
                    <div
                      key={q.id}
                      className="list-row-card"
                      style={{ padding: "16px 20px", borderRadius: 14, gap: 16 }}
                    >
                      <div style={{ flex: "1 1 320px", minWidth: 0 }}>
                        <Space size={8} wrap style={{ marginBottom: 6 }}>
                          <Tag color={SUBTEST_COLORS[q.subtest]} style={{ margin: 0, fontWeight: 600 }}>
                            {q.subtest}
                          </Tag>
                          <Text strong style={{ fontSize: 15, color: "#0f172a" }}>
                            {q.topic}
                          </Text>
                          <Tag style={{ margin: 0 }}>{q.difficulty}</Tag>
                        </Space>
                        <Text
                          ellipsis={{ tooltip: q.prompt }}
                          style={{ display: "block", fontSize: 13, color: "#64748b" }}
                        >
                          {q.prompt}
                        </Text>
                      </div>

                      <Button
                        danger
                        type="text"
                        icon={<DeleteOutlined />}
                        onClick={() => toggleBookmark(q.id)}
                        style={{ height: 34 }}
                      >
                        Hapus
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 5: PROGRES & ANALITIK KELEMAHAN                            */}
          {/* =============================================================== */}
          {activeNav === "analytics" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <SectionHeader
                title="Progres & Analitik Kelemahan"
                subtitle="Pantau grafik perkembangan skor tryout dan temukan topik yang paling perlu dilatih."
              />

              <ProgressAnalytics
                evaluations={completedEvaluations}
                onPracticeTopic={handleStartTopic}
              />
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 6: RIWAYAT & EVALUASI                                      */}
          {/* =============================================================== */}
          {activeNav === "history" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <SectionHeader
                title="Riwayat & Evaluasi"
                subtitle="Pantau perkembangan skor, status passing grade, dan tinjau kembali pembahasan tiap soal."
              />

              {completedEvaluations.length === 0 ? (
                <div
                  className="list-row-card"
                  style={{ justifyContent: "center", paddingBlock: 40, borderRadius: 14 }}
                >
                  <Empty description="Belum ada riwayat ujian selesai." />
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {completedEvaluations.map((record) => (
                    <div
                      key={record.sessionId}
                      className="list-row-card"
                      style={{ padding: "18px 20px", borderRadius: 14, gap: 16 }}
                    >
                      <div style={{ minWidth: 0, flex: "1 1 320px" }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            flexWrap: "wrap",
                            marginBottom: 6,
                          }}
                        >
                          <Text strong style={{ fontSize: 16, color: "#0f172a" }}>
                            {record.title}
                          </Text>
                          {record.passedAllPassingGrades ? (
                            <Tag
                              icon={<CheckCircleOutlined />}
                              style={{
                                backgroundColor: "#ecfdf5",
                                borderColor: "#a7f3d0",
                                color: "#047857",
                                borderRadius: 999,
                                fontWeight: 600,
                                paddingInline: 10,
                                margin: 0,
                              }}
                            >
                              Lulus PG
                            </Tag>
                          ) : (
                            <Tag color="warning" style={{ margin: 0, fontWeight: 600 }}>
                              Belum Lulus PG
                            </Tag>
                          )}
                        </div>
                        <div
                          className="tabular-nums"
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            alignItems: "center",
                            gap: 8,
                            fontSize: 12.5,
                          }}
                        >
                          <span
                            style={{
                              background: record.passedAllPassingGrades ? "#ecfdf5" : "#eff6ff",
                              color: record.passedAllPassingGrades ? "#047857" : "#1b3f68",
                              borderRadius: 7,
                              padding: "2px 9px",
                              fontWeight: 600,
                            }}
                          >
                            Skor {record.totalScore} / {record.maxTotalScore}
                          </span>
                          <span
                            style={{
                              background: "#f8fafc",
                              border: "1px solid #e2e8f0",
                              borderRadius: 7,
                              padding: "2px 9px",
                              color: "#475569",
                            }}
                          >
                            Durasi {formatTime(record.durationUsedSeconds)}
                          </span>
                          <span style={{ color: "#64748b" }}>
                            {new Date(record.completedAt).toLocaleString("id-ID")}
                          </span>
                        </div>
                      </div>

                      <Space size={8}>
                        <Button
                          type="primary"
                          className="btn-primary-gradient"
                          onClick={() => router.push(`/result/${record.sessionId}`)}
                          style={{
                            height: 38,
                          }}
                        >
                          Pembahasan
                        </Button>
                        <Popconfirm
                          title="Hapus riwayat ini?"
                          onConfirm={() => deleteSession(record.sessionId)}
                        >
                          <Button
                            type="text"
                            danger
                            aria-label="Hapus riwayat"
                            icon={<DeleteOutlined />}
                            style={{ height: 38 }}
                          />
                        </Popconfirm>
                      </Space>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </Content>

      <Modal
        title="Masukkan Kode Akses / Voucher"
        open={voucherModalOpen}
        onCancel={() => setVoucherModalOpen(false)}
        okText="Aktifkan Akses"
        cancelText="Batal"
        onOk={() => {
          const res = redeemVoucherCode(voucherInput);
          if (res.ok) {
            message.success(res.message);
            setVoucherInput("");
            setVoucherModalOpen(false);
          } else {
            message.error(res.message);
          }
        }}
      >
        <Text type="secondary" style={{ display: "block", marginBottom: 12 }}>
          Masukkan kode voucher yang Anda terima untuk membuka paket tryout berbayar.
        </Text>
        <Input
          prefix={<KeyOutlined style={{ color: "#94a3b8" }} />}
          placeholder="Contoh: CPNS2026"
          value={voucherInput}
          onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
          onPressEnter={() => {
            const res = redeemVoucherCode(voucherInput);
            if (res.ok) {
              message.success(res.message);
              setVoucherInput("");
              setVoucherModalOpen(false);
            } else {
              message.error(res.message);
            }
          }}
        />
      </Modal>
    </Layout>
  );
}
