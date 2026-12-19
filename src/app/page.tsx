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
  Spin,
} from "antd";
import {
  IconLayoutDashboard as DashboardOutlined,
  IconPlayerPlay as PlayCircleOutlined,
  IconClock as ClockCircleOutlined,
  IconCircleCheck as CheckCircleOutlined,
  IconTrash as DeleteOutlined,
  IconShieldCheck as SafetyCertificateOutlined,
  IconBulb as BulbOutlined,
  IconUsers as TeamOutlined,
  IconHistory as HistoryOutlined,
  IconFileText as FileTextOutlined,
  IconLayoutGrid as AppstoreOutlined,
  IconChartBar as BarChartOutlined,
  IconUser as UserOutlined,
  IconSettings as SettingOutlined,
  IconChartLine as LineChartOutlined,
  IconLock as LockOutlined,
  IconKey as KeyOutlined,
  IconBookmark as BookOutlined,
  IconMenu2 as MenuOutlined,
  IconVideo as YoutubeOutlined,
  IconRotateClockwise as RedoOutlined,
} from "@tabler/icons-react";
import { ProgressAnalytics } from "@/components/ProgressAnalytics";
import { ThemeToggleButton } from "@/components/ThemeProviderShell";
import { LandingView } from "@/components/LandingView";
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
  { key: "dashboard", label: "Dashboard", icon: <DashboardOutlined size={17} stroke={1.85} /> },
  { key: "tryout", label: "Tryout SKD", icon: <FileTextOutlined size={17} stroke={1.85} /> },
  { key: "subtest", label: "Latihan Subtes", icon: <AppstoreOutlined size={17} stroke={1.85} /> },
  { key: "drilling", label: "Drilling Topik", icon: <BulbOutlined size={17} stroke={1.85} /> },
  { key: "videos", label: "Video Materi", icon: <YoutubeOutlined size={17} stroke={1.85} /> },
  { key: "bookmarks", label: "Soal Tersimpan", icon: <BookOutlined size={17} stroke={1.85} /> },
  { key: "analytics", label: "Progres & Analitik", icon: <LineChartOutlined size={17} stroke={1.85} /> },
  { key: "history", label: "Riwayat & Evaluasi", icon: <HistoryOutlined size={17} stroke={1.85} /> },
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
    icon: <SafetyCertificateOutlined style={{ color: "#c65205", fontSize: 18 }} />,
    bg: "#fdf6ec",
    accentColor: "#c65205",
    color: "orange",
  },
  TIU: {
    title: "Tes Intelegensia Umum",
    scope: "Analogi Verbal, Numerik, Silogisme & Figural",
    icon: <BulbOutlined style={{ color: "#2d4f6c", fontSize: 18 }} />,
    bg: "#eff4f8",
    accentColor: "#2d4f6c",
    color: "blue",
  },
  TKP: {
    title: "Tes Karakteristik Pribadi",
    scope: "Pelayanan Publik, Jejaring Kerja, Sosial Budaya & TIK",
    icon: <TeamOutlined style={{ color: "#2f5e41", fontSize: 18 }} />,
    bg: "#eef5f0",
    accentColor: "#2f5e41",
    color: "green",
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
        paddingBottom: 14,
        borderBottom: "1px solid var(--app-border)",
      }}
    >
      <div style={{ minWidth: 0, flex: "1 1 300px" }}>
        <Title
          level={2}
          className="app-serif-heading"
          style={{
            margin: 0,
            fontSize: 27,
            lineHeight: 1.2,
            letterSpacing: "-0.025em",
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
  const [redeemingVoucher, setRedeemingVoucher] = useState(false);
  const [previewDashboard, setPreviewDashboard] = useState(false);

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
    if (isPackageLockedForUser(accessState, packageId)) {
      message.warning("Paket soal ini masih terkunci. Tukar kode akses terlebih dahulu.");
      setVoucherModalOpen(true);
      return;
    }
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
    const candidatePackages = [
      ...(practicePackage ? [practicePackage] : []),
      ...activePackages.filter(
        (p) => p.id !== practicePackage?.id && !isPackageLockedForUser(accessState, p.id)
      ),
    ];
    const targetPkg = candidatePackages.find((p) =>
      p.questions.some((q) => q.topic === topic)
    );
    if (!targetPkg) {
      message.warning(`Belum ada paket terbuka yang memuat soal topik "${topic}".`);
      return;
    }
    const session = createNewSession({
      mode: "practice_topic",
      packageId: targetPkg.id,
      topicFilter: topic,
      timed: practiceTimed,
    });
    if (session.questionIds.length === 0) {
      message.warning(`Belum ada soal untuk topik "${topic}".`);
      return;
    }
    router.push(`/exam/${session.id}`);
  };

  const breadcrumbLabel =
    NAV_ITEMS.find((i) => i.key === activeNav)?.label ?? "Tryout SKD";

  if (
    auth.loading &&
    !previewDashboard &&
    sessions.length === 0 &&
    activeNav === "dashboard"
  ) {
    return (
      <div style={{ minHeight: "100dvh", display: "grid", placeItems: "center", background: "var(--app-bg)" }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!auth.loading && !auth.isAuthenticated && !previewDashboard && sessions.length === 0) {
    return <LandingView onTryDemo={() => setPreviewDashboard(true)} />;
  }

  const handleRedeemVoucher = async () => {
    setRedeemingVoucher(true);
    try {
      const res = await redeemVoucherCode(voucherInput);
      if (res.ok) {
        message.success(res.message);
        setVoucherInput("");
        setVoucherModalOpen(false);
      } else {
        message.error(res.message);
      }
    } finally {
      setRedeemingVoucher(false);
    }
  };

  return (
    <Layout className="dashboard-layout" style={{ minHeight: "100dvh" }}>
      <Header className="app-top-header">
        <div
          style={{
            width: "100%",
            maxWidth: 1280,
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
              <span className="brand-mark-badge" aria-hidden="true">
                <img src="/ujianasn-icon.svg" alt="" width={28} height={28} />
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
              borderTop: "1px solid var(--app-border-subtle)",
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
                borderTop: "1px solid var(--app-border)",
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
                border: "1px solid var(--app-info-border)",
                backgroundColor: "var(--app-info-bg)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                <ClockCircleOutlined style={{ color: "var(--app-accent)", fontSize: 15, flexShrink: 0 }} />
                <Text style={{ color: "var(--app-text)", fontSize: 13 }}>
                  <Text strong style={{ color: "var(--app-text)" }}>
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
                  borderRadius: 999,
                  borderColor: "var(--app-border)",
                  color: "var(--app-text)",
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
            <div className="dash-root">
              {auth.isAdmin && (
                <div className="dash-admin-strip">
                  <Space size={10}>
                    <SafetyCertificateOutlined style={{ color: "var(--app-accent)", fontSize: 16 }} />
                    <Text style={{ color: "var(--app-text)", fontSize: 13.5 }}>
                      Masuk sebagai <strong>Administrator</strong>. Progres akun ini terpisah dari peserta.
                    </Text>
                  </Space>
                  <Button
                    size="small"
                    type="primary"
                    icon={<SettingOutlined />}
                    onClick={() => router.push("/admin")}
                  >
                    Admin Panel
                  </Button>
                </div>
              )}

              {/* Clean Editorial Dashboard Header */}
              <div className="dash-header">
                <div className="dash-header-copy">
                  <span className="dash-eyebrow">
                    {profile.targetPosition} · {profile.targetAgency}
                  </span>
                  <h1 className="dash-title">
                    {auth.isAuthenticated && auth.fullName
                      ? `Selamat datang, ${auth.fullName.split(" ")[0]}`
                      : "Dashboard Persiapan SKD"}
                  </h1>
                  <p className="dash-subtitle tabular-nums">
                    Target SKD {profile.targetScore} / 550 · {activePackages.length} paket aktif · {bookmarkedQuestions.length} soal tersimpan
                  </p>
                </div>

                <div className="dash-header-actions">
                  <Button
                    type="primary"
                    size="large"
                    icon={<PlayCircleOutlined />}
                    onClick={() => navigateToSection("tryout")}
                    style={{ borderRadius: 12 }}
                  >
                    Mulai Tryout SKD
                  </Button>
                </div>
              </div>

              {/* Flat Architectural KPI Strip */}
              <div className="dash-kpi-strip" role="region" aria-label="Ringkasan statistik belajar">
                {[
                  {
                    label: "Target SKD",
                    value: String(profile.targetScore),
                    sub:
                      dashboardMetrics.bestScore > 0
                        ? `Tercapai ${dashboardMetrics.targetPct}% dari target`
                        : "Skala maksimal 550",
                    accent: true,
                  },
                  {
                    label: "Skor Terbaik",
                    value: dashboardMetrics.bestScore
                      ? String(dashboardMetrics.bestScore)
                      : "—",
                    sub: `Rata-rata: ${avgSkdScore ?? "—"}`,
                    accent: false,
                  },
                  {
                    label: "Sesi Selesai",
                    value: String(completedEvaluations.length),
                    sub: `${dashboardMetrics.fullTryoutCount} tryout penuh`,
                    accent: false,
                  },
                  {
                    label: "Lulus Passing Grade",
                    value: `${dashboardMetrics.passCount}/${dashboardMetrics.fullTryoutCount}`,
                    sub: "TWK 65 · TIU 80 · TKP 166",
                    accent: false,
                  },
                ].map((kpi) => (
                  <div key={kpi.label} className="dash-kpi-item">
                    <span className="dash-kpi-label">{kpi.label}</span>
                    <strong
                      className={`dash-kpi-value tabular-nums${kpi.accent ? " is-accent" : ""}`}
                    >
                      {kpi.value}
                    </strong>
                    <span className="dash-kpi-sub tabular-nums">{kpi.sub}</span>
                  </div>
                ))}
              </div>

              {/* Guided Focus Actions (only when data exists) */}
              {(guidedStudy.weakestTopic || guidedStudy.wrongQuestionIds.length > 0) && (
                <div className="dash-focus-grid">
                  {guidedStudy.weakestTopic && (
                    <div className="dash-focus-card">
                      <div className="dash-focus-body">
                        <span className="dash-focus-kicker">
                          Fokus Hari Ini · {guidedStudy.weakestTopic.subtest}
                        </span>
                        <strong className="dash-focus-title">
                          {guidedStudy.weakestTopic.topic}
                        </strong>
                        <span className="dash-focus-meta tabular-nums">
                          Akurasi saat ini {guidedStudy.weakestTopic.accuracy}%
                        </span>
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
                        style={{ borderRadius: 12 }}
                      >
                        Latih Topik
                      </Button>
                    </div>
                  )}

                  {guidedStudy.wrongQuestionIds.length > 0 && (
                    <div className="dash-focus-card">
                      <div className="dash-focus-body">
                        <span className="dash-focus-kicker">
                          Perlu Diulang · Soal Salah Terakhir
                        </span>
                        <strong className="dash-focus-title tabular-nums">
                          {guidedStudy.wrongQuestionIds.length} soal belum optimal
                        </strong>
                        <span className="dash-focus-meta">
                          Dari {guidedStudy.latestTitle}
                        </span>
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
                        style={{ borderRadius: 12 }}
                      >
                        Ulangi Soal
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {/* Passing Grade Readiness Panel */}
              <section className="dash-panel" aria-label="Kesiapan Passing Grade Subtes">
                <div className="dash-panel-head">
                  <div>
                    <h2 className="dash-panel-title">Kesiapan Passing Grade BKN</h2>
                    <p className="dash-panel-sub">
                      {dashboardMetrics.latestFullTryout
                        ? "Berdasarkan sesi Tryout SKD penuh terakhir Anda"
                        : "Mulai 1 sesi tryout penuh (110 soal) untuk memetakan skor tiap subtes"}
                    </p>
                  </div>
                  {dashboardMetrics.latestFullTryout ? (
                    <button
                      type="button"
                      className="dash-link-btn"
                      onClick={() =>
                        router.push(`/result/${dashboardMetrics.latestFullTryout!.sessionId}`)
                      }
                    >
                      Lihat Pembahasan →
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="dash-link-btn"
                      onClick={() => navigateToSection("tryout")}
                    >
                      Pilih Paket →
                    </button>
                  )}
                </div>

                <div className="dash-pg-grid">
                  {(["TWK", "TIU", "TKP"] as const).map((sub) => {
                    const hasResult = Boolean(dashboardMetrics.latestFullTryout);
                    const breakdown = dashboardMetrics.latestFullTryout?.subtestScores[sub];
                    const score = breakdown?.score ?? 0;
                    const maxScore = breakdown?.maxScore ?? OFFICIAL_SKD_CONFIG[sub].maxScore;
                    const pg = OFFICIAL_SKD_CONFIG[sub].passingGrade;
                    const passed = hasResult && score >= pg;
                    const pct = Math.min(100, Math.round((score / maxScore) * 100));
                    const pgMarkerPct = Math.round((pg / maxScore) * 100);

                    return (
                      <div key={sub} className="dash-pg-col">
                        <div className="dash-pg-col-top">
                          <span className="dash-pg-code">{sub}</span>
                          {hasResult ? (
                            <span className={`dash-status-pill${passed ? " is-pass" : " is-warn"}`}>
                              {passed ? "Lulus PG" : `Kurang ${pg - score}`}
                            </span>
                          ) : (
                            <span className="dash-status-pill is-idle tabular-nums">
                              PG {pg}
                            </span>
                          )}
                        </div>

                        <div className="dash-pg-score-row tabular-nums">
                          <strong className="dash-pg-score">{hasResult ? score : "—"}</strong>
                          <span className="dash-pg-max">/ {maxScore}</span>
                        </div>

                        <div className="dash-pg-bar" aria-hidden="true">
                          <div
                            className={`dash-pg-bar-fill${passed ? " is-pass" : ""}`}
                            style={{ width: `${pct}%` }}
                          />
                          <span
                            className="dash-pg-threshold"
                            style={{ left: `${pgMarkerPct}%` }}
                            title={`Ambang batas ${pg}`}
                          />
                        </div>

                        <div className="dash-pg-foot tabular-nums">
                          <span>Ambang batas {pg}</span>
                          <span>{hasResult ? `${pct}%` : "Belum diuji"}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Actionable 2-Column Workspace Split */}
              <div className="dash-split-grid">
                {/* Left: Recommended Packages */}
                <section className="dash-panel" aria-label="Paket Tryout Siap Dikerjakan">
                  <div className="dash-panel-head">
                    <div>
                      <h2 className="dash-panel-title">Paket Tryout Siap Dikerjakan</h2>
                      <p className="dash-panel-sub">Langsung mulai simulasi CAT 100 menit</p>
                    </div>
                    <button
                      type="button"
                      className="dash-link-btn"
                      onClick={() => navigateToSection("tryout")}
                    >
                      Semua Paket →
                    </button>
                  </div>

                  <div className="dash-list">
                    {unlockedPracticePackages.slice(0, 3).map((pkg) => (
                      <div key={pkg.id} className="dash-list-row">
                        <div className="dash-list-copy">
                          <strong className="dash-list-title">{pkg.name}</strong>
                          <span className="dash-list-meta tabular-nums">
                            {pkg.questions.length} soal tersedia · Simulasi CAT BKN
                          </span>
                        </div>
                        <Button
                          size="small"
                          type="default"
                          icon={<PlayCircleOutlined />}
                          onClick={() => handleStartTryout(pkg.id)}
                          style={{ borderRadius: 12 }}
                        >
                          Mulai
                        </Button>
                      </div>
                    ))}
                    {unlockedPracticePackages.length === 0 && (
                      <p className="dash-empty-note">
                        Belum ada paket terbuka. Buka menu Tryout SKD untuk melihat katalog paket.
                      </p>
                    )}
                  </div>
                </section>

                {/* Right: Quick Subtest Practice + Recent Activity */}
                <section className="dash-panel" aria-label="Latihan Cepat dan Riwayat Terakhir">
                  <div className="dash-panel-head">
                    <div>
                      <h2 className="dash-panel-title">Latihan Cepat &amp; Riwayat</h2>
                      <p className="dash-panel-sub">Pilih satu subtes atau tinjau sesi terakhir</p>
                    </div>
                    <button
                      type="button"
                      className="dash-link-btn"
                      onClick={() => navigateToSection("history")}
                    >
                      Riwayat →
                    </button>
                  </div>

                  <div className="dash-quick-subtests">
                    {(["TWK", "TIU", "TKP"] as const).map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        className="dash-subtest-btn"
                        onClick={() => handleStartSubtest(sub)}
                      >
                        <strong>Latih {sub}</strong>
                        <span className="tabular-nums">{practiceCounts[sub]} soal</span>
                      </button>
                    ))}
                  </div>

                  <div className="dash-recent-block">
                    <span className="dash-recent-heading">Aktivitas Terakhir</span>
                    {completedEvaluations.length > 0 ? (
                      <div className="dash-list">
                        {completedEvaluations.slice(0, 3).map((ev) => (
                          <button
                            key={ev.sessionId}
                            type="button"
                            className="dash-recent-row"
                            onClick={() => router.push(`/result/${ev.sessionId}`)}
                          >
                            <div className="dash-list-copy">
                              <strong className="dash-list-title">{ev.title}</strong>
                              <span className="dash-list-meta tabular-nums">
                                Skor {ev.totalScore} / {ev.maxTotalScore}
                              </span>
                            </div>
                            <span
                              className={`dash-status-pill${ev.passedAllPassingGrades ? " is-pass" : " is-warn"}`}
                            >
                              {ev.passedAllPassingGrades ? "Lulus" : "Review"}
                            </span>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="dash-empty-note">
                        Belum ada sesi selesai. Hasil latihan dan pembahasan akan muncul di sini.
                      </p>
                    )}
                  </div>
                </section>
              </div>
            </div>
          )}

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
                    <Tag color="orange" className="tabular-nums" style={{ margin: 0, borderRadius: 999 }}>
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
                  background: "var(--app-surface)",
                  border: "1px solid var(--app-border)",
                  borderRadius: 14,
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
                        borderRadius: 16,
                        gap: 16,
                        background: isLocked ? "var(--app-subtle)" : "var(--app-surface)",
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
                              ? "var(--app-border-subtle)"
                              : pkg.isCompleteSkd
                              ? "var(--app-info-bg)"
                              : "var(--app-subtle)",
                            color: isLocked ? "var(--app-text-secondary)" : "var(--app-accent)",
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
                                color: isLocked ? "var(--app-text-secondary)" : "var(--app-text)",
                                lineHeight: 1.35,
                              }}
                            >
                              {pkg.name} ·{" "}
                              {pkg.isCompleteSkd ? "Simulasi SKD Lengkap" : "Latihan Proporsional"}
                            </Text>
                            <Tag
                              color={isLocked ? "default" : pkg.isCompleteSkd ? "orange" : "default"}
                              style={{ margin: 0, fontWeight: 600 }}
                            >
                              {isLocked ? "Terkunci" : pkg.isCompleteSkd ? "Standar CAT BKN" : "Parsial"}
                            </Tag>
                          </div>

                          <Text
                            style={{
                              fontSize: 13,
                              color: "var(--app-text-secondary)",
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
                                background: "var(--app-subtle)",
                                border: "1px solid var(--app-border)",
                                borderRadius: 7,
                                padding: "2px 9px",
                                color: "var(--app-text-secondary)",
                              }}
                            >
                              <strong style={{ color: "var(--app-text)" }}>
                                {pkg.questions.length}
                              </strong>{" "}
                              soal ·{" "}
                              <strong style={{ color: "var(--app-text)" }}>
                                {minutes}
                              </strong>{" "}
                              menit
                            </span>
                            <span
                              style={{
                                background: isLocked ? "var(--app-subtle)" : "#fdf6ec",
                                color: isLocked ? "var(--app-text-secondary)" : "#c65205",
                                borderRadius: 7,
                                padding: "2px 8px",
                                fontWeight: 600,
                              }}
                            >
                              TWK {counts.TWK}
                            </span>
                            <span
                              style={{
                                background: isLocked ? "var(--app-subtle)" : "#eff4f8",
                                color: isLocked ? "var(--app-text-secondary)" : "#2d4f6c",
                                borderRadius: 7,
                                padding: "2px 8px",
                                fontWeight: 600,
                              }}
                            >
                              TIU {counts.TIU}
                            </span>
                            <span
                              style={{
                                background: isLocked ? "var(--app-subtle)" : "#eef5f0",
                                color: isLocked ? "var(--app-text-secondary)" : "#2f5e41",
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
                                  backgroundColor: "var(--app-border)",
                                  overflow: "hidden",
                                }}
                              >
                                <div
                                  style={{
                                    height: "100%",
                                    width: `${ongoingPct}%`,
                                    backgroundColor: "#2f5e41",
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
                              background: "var(--app-surface)",
                              borderColor: "var(--app-border)",
                              color: "var(--app-text)",
                              borderRadius: 999,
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
                  background: "var(--app-surface)",
                  border: "1px solid var(--app-border)",
                  borderRadius: 14,
                  padding: "12px 16px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <Text strong style={{ fontSize: 13, color: "var(--app-text)" }}>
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
                  <Text strong style={{ fontSize: 13, color: "var(--app-text)" }}>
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
                                color: "var(--app-text)",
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
                              color: "var(--app-text-secondary)",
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
                                background: "var(--app-subtle)",
                                border: "1px solid var(--app-border)",
                                borderRadius: 7,
                                padding: "2px 9px",
                                color: "var(--app-text-secondary)",
                              }}
                            >
                              <strong style={{ color: "var(--app-text)" }}>{qCount}</strong> soal
                            </span>
                            <span
                              style={{
                                background: "var(--app-info-bg)",
                                border: "1px solid var(--app-info-border)",
                                borderRadius: 7,
                                padding: "2px 9px",
                                color: "var(--app-accent)",
                                fontWeight: 600,
                              }}
                            >
                              PG {official.passingGrade}
                            </span>
                            <span
                              style={{
                                background: "var(--app-subtle)",
                                border: "1px solid var(--app-border)",
                                borderRadius: 7,
                                padding: "2px 9px",
                                color: "var(--app-text-secondary)",
                              }}
                            >
                              Maks <strong style={{ color: "var(--app-text)" }}>{qCount * 5}</strong>
                            </span>
                            <span style={{ color: "var(--app-text-secondary)", paddingLeft: 2 }}>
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
                  background: "var(--app-surface)",
                  border: "1px solid var(--app-border)",
                  borderRadius: 14,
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
                    <Text strong style={{ fontSize: 13, color: "var(--app-text)" }}>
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
                    <Text strong style={{ fontSize: 13, color: "var(--app-text)" }}>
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
                <Card style={{ borderRadius: 16, borderColor: "var(--app-border)" }}>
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
                          borderRadius: 16,
                          borderColor: "var(--app-border)",
                          overflow: "hidden",
                        }}
                        styles={{
                          header: {
                            padding: "14px 20px",
                            background: "var(--app-subtle)",
                            borderBottom: "1px solid var(--app-border)",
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
                                <Text strong style={{ fontSize: 15, color: "var(--app-text)", display: "block", lineHeight: 1.3 }}>
                                  {sub} · {meta.title}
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
                              borderTop: idx === 0 ? "none" : "1px solid var(--app-border-subtle)",
                            }}
                          >
                            <Text strong style={{ fontSize: 14, color: "var(--app-text)", minWidth: 0, lineHeight: 1.45 }}>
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
                    background: "var(--app-surface)",
                    border: "1px solid var(--app-border)",
                    borderRadius: 14,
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
                    <Text strong style={{ fontSize: 13, color: "var(--app-text)" }}>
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
                  <Card style={{ borderRadius: 16, borderColor: "var(--app-border)" }}>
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
                            borderRadius: 16,
                            borderColor: "var(--app-border)",
                            overflow: "hidden",
                          }}
                          styles={{
                            header: {
                              padding: "14px 20px",
                              background: "var(--app-subtle)",
                              borderBottom: "1px solid var(--app-border)",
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
                                <Text strong style={{ fontSize: 15, color: "var(--app-text)" }}>
                                  {sub} · {meta.title}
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
                                  borderTop: idx === 0 ? "none" : "1px solid var(--app-border-subtle)",
                                  background: isPlaying ? "var(--app-subtle)" : "var(--app-surface)",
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
                                        color: "var(--app-text)",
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
                                          background: "var(--app-subtle)",
                                          border: "1px solid var(--app-border)",
                                          color: "var(--app-text-secondary)",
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
                                      className={isPlaying ? undefined : "btn-primary-gradient"}
                                      icon={<PlayCircleOutlined />}
                                      onClick={() =>
                                        setPlayingVideoId(isPlaying ? null : video.id)
                                      }
                                      style={{ borderRadius: 999, height: 32, paddingInline: 14, fontWeight: 600 }}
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
                                        borderRadius: 999,
                                        height: 32,
                                        paddingInline: 14,
                                        fontWeight: 600,
                                        borderColor: "var(--app-border)",
                                        color: "var(--app-text)",
                                        background: "var(--app-subtle)",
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
                                        background: "#1c1917",
                                        border: "1px solid var(--app-border)",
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
                          <Text strong style={{ fontSize: 15, color: "var(--app-text)" }}>
                            {q.topic}
                          </Text>
                          <Tag style={{ margin: 0 }}>{q.difficulty}</Tag>
                        </Space>
                        <Text
                          ellipsis={{ tooltip: q.prompt }}
                          style={{ display: "block", fontSize: 13, color: "var(--app-text-secondary)" }}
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
                          <Text strong style={{ fontSize: 16, color: "var(--app-text)" }}>
                            {record.title}
                          </Text>
                          {record.passedAllPassingGrades ? (
                            <Tag
                              icon={<CheckCircleOutlined />}
                              style={{
                                backgroundColor: "var(--app-success-bg)",
                                borderColor: "var(--app-success-border)",
                                color: "#2f5e41",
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
                              background: record.passedAllPassingGrades ? "var(--app-success-bg)" : "var(--app-info-bg)",
                              color: record.passedAllPassingGrades ? "#2f5e41" : "var(--app-accent)",
                              borderRadius: 7,
                              padding: "2px 9px",
                              fontWeight: 600,
                            }}
                          >
                            Skor {record.totalScore} / {record.maxTotalScore}
                          </span>
                          <span
                            style={{
                              background: "var(--app-subtle)",
                              border: "1px solid var(--app-border)",
                              borderRadius: 7,
                              padding: "2px 9px",
                              color: "var(--app-text-secondary)",
                            }}
                          >
                            Durasi {formatTime(record.durationUsedSeconds)}
                          </span>
                          <span style={{ color: "var(--app-text-secondary)" }}>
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
        confirmLoading={redeemingVoucher}
        onOk={handleRedeemVoucher}
      >
        <Text type="secondary" style={{ display: "block", marginBottom: 12 }}>
          Masukkan kode voucher yang Anda terima untuk membuka paket tryout berbayar.
        </Text>
        <Input
          prefix={<KeyOutlined style={{ color: "#94a3b8" }} />}
          placeholder="Masukkan kode akses"
          value={voucherInput}
          onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
          onPressEnter={handleRedeemVoucher}
        />
      </Modal>
    </Layout>
  );
}
