"use client";

import React, { useMemo, useState } from "react";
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
} from "antd";
import {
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
  ThunderboltOutlined,
  BarChartOutlined,
  UserOutlined,
  SettingOutlined,
  LineChartOutlined,
  LockOutlined,
  KeyOutlined,
  BookOutlined,
  MenuOutlined,
} from "@ant-design/icons";
import { ProgressAnalytics } from "@/components/ProgressAnalytics";
import {
  isPackageLockedForUser,
  redeemVoucherCode,
  useAccessState,
} from "@/lib/access-store";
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
  deleteSession,
} from "@/lib/storage";
import { useSessions } from "@/lib/use-sessions";
import { QuestionPackage, Subtest } from "@/types/exam";

const { Header, Content } = Layout;
const { Title, Text } = Typography;

type NavSection =
  | "tryout"
  | "subtest"
  | "drilling"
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
  { key: "tryout", label: "Tryout SKD", icon: <FileTextOutlined /> },
  { key: "subtest", label: "Latihan Subtes", icon: <AppstoreOutlined /> },
  { key: "drilling", label: "Drilling Topik", icon: <BulbOutlined /> },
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
        paddingBottom: 16,
        borderBottom: "1px solid #dbe2ea",
      }}
    >
      <div style={{ minWidth: 0, flex: "1 1 300px" }}>
        <Title
          level={2}
          style={{
            margin: 0,
            fontSize: 24,
            lineHeight: 1.25,
            color: "#0f172a",
            letterSpacing: "-0.02em",
          }}
        >
          {title}
        </Title>
        <Text
          style={{
            color: "#475569",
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
  const sessions = useSessions();
  const managedPackages = useManagedPackages();
  const profile = useUserProfile();
  const accessState = useAccessState();
  const bookmarkedIds = useBookmarkedIds();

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

  const [activeNav, setActiveNav] = useState<NavSection>("tryout");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [packageFilter, setPackageFilter] = useState<PackageFilter>("all");
  const [practicePkgId, setPracticePkgId] = useState<string>("paket-a");
  const [practiceTimed, setPracticeTimed] = useState(false);
  const [drillingSubtest, setDrillingSubtest] = useState<SubtestFilter>("ALL");

  const activeSession = useMemo(
    () =>
      sessions.find(
        (s) => s.status === "in_progress" && Object.keys(s.answers).length > 0
      ),
    [sessions]
  );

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

  const filteredPackages = useMemo(() => {
    return activePackages.filter((pkg) => {
      if (packageFilter === "complete") return pkg.isCompleteSkd;
      if (packageFilter === "partial") return !pkg.isCompleteSkd;
      return true;
    });
  }, [activePackages, packageFilter]);

  const practicePackage = useMemo(
    () => activePackages.find((p) => p.id === practicePkgId) ?? activePackages[0],
    [activePackages, practicePkgId]
  );

  const practiceCounts = useMemo(
    () => countPackageSubtests(practicePackage.questions),
    [practicePackage]
  );

  const topicRows = useMemo(() => {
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
        "Paket ini belum memiliki soal. Tambahkan soal di Admin Panel atau klik Lengkapi 110 Soal."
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
    <Layout style={{ minHeight: "100dvh", background: "#ffffff" }}>
      {/* TOP BAR */}
      <Header
        style={{
          background: "#ffffff",
          borderBottom: "1px solid #e2e8f0",
          paddingInline: 20,
          height: 60,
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
            gap: 16,
          }}
        >
          <Space size={10}>
            <Button
              type="text"
              size="small"
              icon={<MenuOutlined />}
              aria-label="Buka menu navigasi"
              className="v1-mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
            />
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: "#1b3f68",
                display: "grid",
                placeItems: "center",
                color: "#fff",
              }}
            >
              <TrophyOutlined style={{ fontSize: 16 }} />
            </div>
            <Text
              strong
              style={{
                fontSize: 17,
                letterSpacing: "-0.02em",
                color: "#0f2942",
              }}
            >
              SIAPCPNS
            </Text>
          </Space>

          <button
            type="button"
            onClick={() => router.push("/profile")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              border: "1px solid #e2e8f0",
              background: "#f8fafc",
              borderRadius: 999,
              paddingBlock: 4,
              paddingInline: "6px 12px",
              cursor: "pointer",
            }}
          >
            <span
              style={{
                width: 28,
                height: 28,
                borderRadius: 999,
                background: "#1b3f68",
                color: "#ffffff",
                display: "grid",
                placeItems: "center",
                fontSize: 13,
              }}
            >
              <UserOutlined />
            </span>
            <Text strong style={{ fontSize: 13, color: "#0f172a" }}>
              {profile.name}
            </Text>
          </button>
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
                onClick={() => setActiveNav(item.key)}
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
              <span>Profil Peserta</span>
            </button>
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
          </div>
        </aside>

        {/* MOBILE MENU DRAWER */}
        <Drawer
          title="Menu SiapCPNS"
          placement="left"
          size={260}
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
                    setActiveNav(item.key);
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
                <span>Profil Peserta</span>
              </button>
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
            </div>
          </div>
        </Drawer>

        {/* RIGHT MAIN CONTENT */}
        <main style={{ display: "flex", flexDirection: "column", gap: 18, minWidth: 0 }}>
          {/* Breadcrumb */}
          <Space size={6} style={{ fontSize: 13 }}>
            <Text type="secondary">Beranda</Text>
            <Text type="secondary">&gt;</Text>
            <Text style={{ color: "#1b3f68", fontWeight: 600 }}>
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

                  return (
                    <div
                      key={pkg.id}
                      className="list-row-card"
                      style={{ padding: "18px 20px", borderRadius: 14, gap: 16 }}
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
                              ? "#f1f5f9"
                              : pkg.isCompleteSkd
                              ? "#eff6ff"
                              : "#f1f5f9",
                            color: isLocked ? "#94a3b8" : "#1d4ed8",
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
                            <Text strong style={{ fontSize: 16, color: "#0f172a", lineHeight: 1.35 }}>
                              {pkg.name} —{" "}
                              {pkg.isCompleteSkd ? "Simulasi SKD Lengkap" : "Latihan Proporsional"}
                            </Text>
                            <Tag
                              color={pkg.isCompleteSkd ? "blue" : "default"}
                              style={{ margin: 0, fontWeight: 600 }}
                            >
                              {pkg.isCompleteSkd ? "Standar CAT BKN" : "Parsial"}
                            </Tag>
                          </div>

                          <Text
                            style={{
                              fontSize: 13,
                              color: "#475569",
                              display: "block",
                              marginBottom: 10,
                            }}
                          >
                            {pkg.description}
                          </Text>

                          <div
                            className="tabular-nums"
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: "6px 18px",
                              fontSize: 13,
                              color: "#334155",
                            }}
                          >
                            <span>
                              <Text strong style={{ color: "#0f172a" }}>
                                {pkg.questions.length}
                              </Text>{" "}
                              soal
                            </span>
                            <span>
                              <ClockCircleOutlined style={{ marginRight: 4, color: "#64748b" }} />
                              <Text strong style={{ color: "#0f172a" }}>
                                {minutes}
                              </Text>{" "}
                              menit
                            </span>
                            <span>
                              TWK{" "}
                              <Text strong style={{ color: "#0f172a" }}>
                                {counts.TWK}
                              </Text>{" "}
                              · TIU{" "}
                              <Text strong style={{ color: "#0f172a" }}>
                                {counts.TIU}
                              </Text>{" "}
                              · TKP{" "}
                              <Text strong style={{ color: "#0f172a" }}>
                                {counts.TKP}
                              </Text>
                            </span>
                          </div>
                        </div>
                      </div>

                      <Space wrap size={8}>
                        {isLocked ? (
                          <Button
                            icon={<LockOutlined />}
                            onClick={() => setVoucherModalOpen(true)}
                            style={{
                              background: "#f1f5f9",
                              borderColor: "#cbd5e1",
                              color: "#334155",
                              borderRadius: 10,
                              height: 38,
                              minWidth: 132,
                              fontWeight: 600,
                            }}
                          >
                            Buka Akses
                          </Button>
                        ) : (
                          <>
                            {!pkg.isCompleteSkd && (
                              <Button
                                icon={<ThunderboltOutlined />}
                                onClick={() => handleStartTryout(pkg.id, true)}
                                style={{
                                  borderRadius: 10,
                                  height: 38,
                                  fontWeight: 600,
                                  borderColor: "#1b3f68",
                                  color: "#1b3f68",
                                }}
                              >
                                Lengkapi 110 Soal
                              </Button>
                            )}
                            <Button
                              type="primary"
                              icon={<PlayCircleOutlined />}
                              onClick={() => handleStartTryout(pkg.id, false)}
                              style={{
                                background: "#1b3f68",
                                borderColor: "#1b3f68",
                                borderRadius: 10,
                                height: 38,
                                minWidth: 138,
                                fontWeight: 600,
                              }}
                            >
                              Mulai Tryout
                            </Button>
                          </>
                        )}
                      </Space>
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
                    value={practicePackage.id}
                    onChange={setPracticePkgId}
                    style={{ width: 200 }}
                    options={activePackages.map((p) => ({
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
                              color: "#475569",
                              display: "block",
                              marginBottom: 10,
                            }}
                          >
                            {meta.scope}
                          </Text>

                          <div
                            className="tabular-nums"
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: "6px 18px",
                              fontSize: 13,
                              color: "#334155",
                            }}
                          >
                            <span>
                              <Text strong style={{ color: "#0f172a" }}>
                                {qCount}
                              </Text>{" "}
                              soal
                            </span>
                            <span>
                              Passing Grade{" "}
                              <Text strong style={{ color: "#0f172a" }}>
                                {official.passingGrade}
                              </Text>
                            </span>
                            <span>
                              Skor Maks{" "}
                              <Text strong style={{ color: "#0f172a" }}>
                                {qCount * 5}
                              </Text>
                            </span>
                            <span>
                              <ClockCircleOutlined style={{ marginRight: 4, color: "#64748b" }} />
                              {practiceTimed ? `${estimatedMinutes} menit` : "Tanpa batas waktu"}
                            </span>
                          </div>
                        </div>
                      </div>

                      <Button
                        type="primary"
                        icon={<PlayCircleOutlined />}
                        onClick={() => handleStartSubtest(key)}
                        style={{
                          background: "#1b3f68",
                          borderColor: "#1b3f68",
                          borderRadius: 10,
                          height: 38,
                          minWidth: 132,
                          fontWeight: 600,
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
                      value={practicePackage.id}
                      onChange={setPracticePkgId}
                      style={{ width: 170 }}
                      options={activePackages.map((p) => ({
                        label: `${p.name} (${p.questions.length})`,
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

              {/* Topic List */}
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {topicRows.map((row) => {
                  const meta = SUBTEST_META[row.subtest];
                  return (
                    <div
                      key={row.topic}
                      className="list-row-card"
                      style={{ padding: "16px 20px", borderRadius: 14, gap: 16 }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0 }}>
                        <div
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: 10,
                            background: meta.bg,
                            display: "grid",
                            placeItems: "center",
                            flexShrink: 0,
                          }}
                        >
                          {meta.icon}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                              flexWrap: "wrap",
                              marginBottom: 4,
                            }}
                          >
                            <Text strong style={{ fontSize: 15, color: "#0f172a" }}>
                              {row.topic}
                            </Text>
                            <Tag color={meta.color} style={{ margin: 0, fontWeight: 600 }}>
                              {row.subtest}
                            </Tag>
                          </div>
                          <Text className="tabular-nums" style={{ fontSize: 13, color: "#475569" }}>
                            <Text strong style={{ color: "#0f172a" }}>
                              {row.count}
                            </Text>{" "}
                            soal tersedia · {practicePackage.name}
                          </Text>
                        </div>
                      </div>

                      <Button
                        icon={<PlayCircleOutlined />}
                        onClick={() => handleStartTopic(row.topic)}
                        style={{
                          borderRadius: 10,
                          height: 36,
                          minWidth: 126,
                          fontWeight: 600,
                          borderColor: "#1b3f68",
                          color: "#1b3f68",
                        }}
                      >
                        Latih Topik
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 4: SOAL TERSIMPAN (BOOKMARK)                               */}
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
                      icon={<PlayCircleOutlined />}
                      onClick={() => {
                        const s = createBookmarkReviewSession(
                          bookmarkedQuestions.map((q) => q.id)
                        );
                        router.push(`/exam/${s.id}`);
                      }}
                      style={{
                        background: "#1b3f68",
                        borderColor: "#1b3f68",
                        borderRadius: 10,
                        height: 38,
                        fontWeight: 600,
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
                          style={{ display: "block", fontSize: 13, color: "#475569" }}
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
                            gap: "6px 18px",
                            fontSize: 13,
                            color: "#334155",
                          }}
                        >
                          <span>
                            Skor{" "}
                            <Text strong style={{ color: "#0f172a" }}>
                              {record.totalScore}
                            </Text>{" "}
                            / {record.maxTotalScore}
                          </span>
                          <span>
                            Durasi{" "}
                            <Text strong style={{ color: "#0f172a" }}>
                              {formatTime(record.durationUsedSeconds)}
                            </Text>
                          </span>
                          <span style={{ color: "#475569" }}>
                            {new Date(record.completedAt).toLocaleString("id-ID")}
                          </span>
                        </div>
                      </div>

                      <Space size={8}>
                        <Button
                          type="primary"
                          onClick={() => router.push(`/result/${record.sessionId}`)}
                          style={{
                            background: "#1b3f68",
                            borderColor: "#1b3f68",
                            borderRadius: 10,
                            height: 36,
                            fontWeight: 600,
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
                            style={{ height: 36 }}
                          />
                        </Popconfirm>
                      </Space>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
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
