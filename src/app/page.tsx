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
  Alert,
  Modal,
  Input,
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
} from "@ant-design/icons";
import { ProgressAnalytics } from "@/components/ProgressAnalytics";
import {
  isPackageLockedForUser,
  redeemVoucherCode,
  useAccessState,
} from "@/lib/access-store";
import { toggleBookmark, useBookmarkedIds } from "@/lib/bookmark-store";
import {
  getAllManagedQuestions,
  useManagedPackages,
} from "@/lib/package-store";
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
  { title: string; icon: React.ReactNode; bg: string; color: string }
> = {
  TWK: {
    title: "Tes Wawasan Kebangsaan",
    icon: <SafetyCertificateOutlined style={{ color: "#1d4ed8", fontSize: 18 }} />,
    bg: "#eff6ff",
    color: "blue",
  },
  TIU: {
    title: "Tes Intelegensia Umum",
    icon: <BulbOutlined style={{ color: "#6d28d9", fontSize: 18 }} />,
    bg: "#f5f3ff",
    color: "purple",
  },
  TKP: {
    title: "Tes Karakteristik Pribadi",
    icon: <TeamOutlined style={{ color: "#0e7490", fontSize: 18 }} />,
    bg: "#ecfeff",
    color: "cyan",
  },
};

export default function DashboardPage() {
  const router = useRouter();
  const { message } = AntdApp.useApp();
  const sessions = useSessions();
  const managedPackages = useManagedPackages();
  const profile = useUserProfile();
  const accessState = useAccessState();
  const bookmarkedIds = useBookmarkedIds();

  const bookmarkedQuestions = useMemo(() => {
    const map = new Map(getAllManagedQuestions().map((q) => [q.id, q]));
    return bookmarkedIds
      .map((id) => map.get(id))
      .filter((q): q is NonNullable<typeof q> => Boolean(q));
  }, [bookmarkedIds]);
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
    const allQuestions = getAllManagedQuestions();
    return sessions
      .filter((s) => s.status === "completed")
      .map((s) => evaluateSession(s, allQuestions));
  }, [sessions]);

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
    const session = createNewSession({
      mode: "tryout_cat",
      packageId,
      timed: true,
      completeToSkd,
    });
    router.push(`/exam/${session.id}`);
  };

  const handleStartSubtest = (subtest: Subtest) => {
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
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: "#28527a",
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
                color: "#1e4063",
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
                background: "#28527a",
                color: "#ffffff",
                display: "grid",
                placeItems: "center",
                fontSize: 13,
              }}
            >
              <UserOutlined />
            </span>
            <Text strong style={{ fontSize: 13, color: "#1e293b" }}>
              {profile.name}
            </Text>
          </button>
        </div>
      </Header>

      <Content className="app-shell">
        {/* LEFT SIDEBAR NAVIGATION */}
        <aside aria-label="Menu Utama" className="sidebar-card">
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

        {/* RIGHT MAIN CONTENT */}
        <main style={{ display: "flex", flexDirection: "column", gap: 18, minWidth: 0 }}>
          {/* Breadcrumb */}
          <Space size={6} style={{ fontSize: 13 }}>
            <Text type="secondary">Tryout-cpns</Text>
            <Text type="secondary">&gt;</Text>
            <Text style={{ color: "#2b6cb0", fontWeight: 500 }}>
              {breadcrumbLabel}
            </Text>
          </Space>

          {/* Active Session Alert */}
          {activeSession && (
            <Alert
              type="info"
              showIcon
              style={{ borderRadius: 12, border: "1px solid #bfdbfe" }}
              title={`Sesi belum selesai: ${activeSession.title}`}
              description={
                <span className="tabular-nums">
                  Terjawab {Object.keys(activeSession.answers).length} dari{" "}
                  {activeSession.questionIds.length} soal.
                </span>
              }
              action={
                <Button
                  type="primary"
                  size="small"
                  onClick={() => router.push(`/exam/${activeSession.id}`)}
                >
                  Lanjutkan
                </Button>
              }
            />
          )}

          {/* =============================================================== */}
          {/* VIEW 1: TRYOUT SKD (Matches JadiASN Tryout List structure)      */}
          {/* =============================================================== */}
          {activeNav === "tryout" && (
            <>
              <section className="category-hero">
                <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 12,
                      background: "rgba(255, 255, 255, 0.14)",
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                      fontSize: 26,
                    }}
                  >
                    <FileTextOutlined />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <Title
                      level={3}
                      style={{ color: "#ffffff", marginBlock: "0 6px" }}
                    >
                      Tryout SKD CPNS
                    </Title>
                    <Text
                      style={{
                        color: "rgba(255, 255, 255, 0.86)",
                        fontSize: 13,
                        display: "block",
                        marginBottom: 14,
                      }}
                    >
                      Simulasi CAT standar BKN mencakup TWK, TIU, dan TKP lengkap dengan
                      evaluasi passing grade dan pembahasan.
                    </Text>
                    <Space size={10} wrap>
                      <span
                        className="tabular-nums"
                        style={{
                          background: "rgba(255, 255, 255, 0.14)",
                          borderRadius: 999,
                          paddingBlock: 4,
                          paddingInline: 12,
                          fontSize: 12,
                          fontWeight: 500,
                        }}
                      >
                        <FileTextOutlined /> {activePackages.length} paket tryout
                      </span>
                      <span
                        className="tabular-nums"
                        style={{
                          background: "rgba(255, 255, 255, 0.14)",
                          borderRadius: 999,
                          paddingBlock: 4,
                          paddingInline: 12,
                          fontSize: 12,
                          fontWeight: 500,
                        }}
                      >
                        <BarChartOutlined />{" "}
                        {avgSkdScore ? `Avg score ${avgSkdScore}` : "PG: 65 / 80 / 166"}
                      </span>
                    </Space>
                  </div>
                </div>
              </section>

              {/* Filter Chips */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 10,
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
                    size="small"
                    shape="round"
                    icon={<KeyOutlined />}
                    onClick={() => setVoucherModalOpen(true)}
                  >
                    Tukar Kode Akses
                  </Button>
                )}
              </div>

              {/* Tryout Package Row Stack */}
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {filteredPackages.map((pkg) => {
                  const counts = countPackageSubtests(pkg.questions);
                  const isLocked = isPackageLockedForUser(accessState, pkg.id);
                  const minutes = pkg.isCompleteSkd
                    ? OFFICIAL_SKD_CONFIG.DURATION_MINUTES
                    : Math.ceil((pkg.questions.length * 55) / 60);

                  return (
                    <div key={pkg.id} className="list-row-card">
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 16,
                          flex: "1 1 320px",
                          minWidth: 0,
                        }}
                      >
                        <div
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 999,
                            background: isLocked
                              ? "#f1f5f9"
                              : pkg.isCompleteSkd
                              ? "#ebf3fa"
                              : "#f1f5f9",
                            color: isLocked ? "#94a3b8" : "#28527a",
                            display: "grid",
                            placeItems: "center",
                            fontSize: 18,
                            flexShrink: 0,
                          }}
                        >
                          {isLocked ? <LockOutlined /> : <FileTextOutlined />}
                        </div>

                        <div style={{ minWidth: 0 }}>
                          <Text
                            strong
                            style={{
                              fontSize: 15,
                              color: "#1e293b",
                              display: "block",
                              marginBottom: 4,
                            }}
                          >
                            {pkg.name} —{" "}
                            {pkg.isCompleteSkd
                              ? "Simulasi SKD Lengkap"
                              : "Latihan Proporsional"}
                          </Text>

                          <Space
                            size={12}
                            wrap
                            className="tabular-nums"
                            style={{ fontSize: 12, color: "#64748b", marginBottom: 8 }}
                          >
                            <span>
                              <FileTextOutlined /> {pkg.questions.length} soal
                            </span>
                            <span>
                              <ClockCircleOutlined /> {minutes} menit
                            </span>
                            <span>
                              TWK {counts.TWK} · TIU {counts.TIU} · TKP {counts.TKP}
                            </span>
                          </Space>

                          <div>
                            <span
                              style={{
                                display: "inline-block",
                                background: "#ebf3fa",
                                color: "#1e4e79",
                                borderRadius: 6,
                                paddingBlock: 2,
                                paddingInline: 8,
                                fontSize: 12,
                                fontWeight: 500,
                              }}
                            >
                              {pkg.isCompleteSkd
                                ? "Standar CAT BKN"
                                : "Parsial · Bisa dilengkapi ke 110 soal"}
                            </span>
                          </div>
                        </div>
                      </div>

                      <Space wrap size={8}>
                        {isLocked ? (
                          <Button
                            shape="round"
                            icon={<LockOutlined />}
                            onClick={() => setVoucherModalOpen(true)}
                            style={{
                              background: "#f1f5f9",
                              borderColor: "#e2e8f0",
                              color: "#475569",
                              fontWeight: 500,
                              paddingInline: 16,
                            }}
                          >
                            Buka Akses
                          </Button>
                        ) : (
                          <>
                            {!pkg.isCompleteSkd && (
                              <Button
                                shape="round"
                                icon={<ThunderboltOutlined />}
                                onClick={() => handleStartTryout(pkg.id, true)}
                              >
                                Lengkapi 110 Soal
                              </Button>
                            )}
                            <Button
                              type="primary"
                              shape="round"
                              icon={<PlayCircleOutlined />}
                              onClick={() => handleStartTryout(pkg.id, false)}
                              style={{
                                background: "#28527a",
                                borderColor: "#28527a",
                                fontWeight: 500,
                                paddingInline: 18,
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
            </>
          )}

          {/* =============================================================== */}
          {/* VIEW 2: LATIHAN SUBTES                                          */}
          {/* =============================================================== */}
          {activeNav === "subtest" && (
            <>
              <section className="category-hero">
                <Title level={3} style={{ color: "#ffffff", marginBlock: "0 6px" }}>
                  Latihan Per Subtes
                </Title>
                <Text style={{ color: "rgba(255, 255, 255, 0.86)", fontSize: 13 }}>
                  Fokus pendalaman TWK, TIU, atau TKP dari paket soal pilihan dengan
                  pembahasan cepat.
                </Text>
              </section>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                }}
              >
                <Space size={8}>
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    Sumber Paket:
                  </Text>
                  <Select
                    size="small"
                    value={practicePackage.id}
                    onChange={setPracticePkgId}
                    style={{ width: 160 }}
                    options={activePackages.map((p) => ({
                      label: `${p.name} (${p.questions.length})`,
                      value: p.id,
                    }))}
                  />
                </Space>
                <Space size={8}>
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    Timer:
                  </Text>
                  <Switch
                    size="small"
                    checked={practiceTimed}
                    onChange={setPracticeTimed}
                    checkedChildren="Aktif"
                    unCheckedChildren="Santai"
                  />
                </Space>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {(["TWK", "TIU", "TKP"] as Subtest[]).map((key) => {
                  const meta = SUBTEST_META[key];
                  return (
                    <div key={key} className="list-row-card">
                      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                        <div
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 999,
                            background: meta.bg,
                            display: "grid",
                            placeItems: "center",
                            flexShrink: 0,
                          }}
                        >
                          {meta.icon}
                        </div>
                        <div>
                          <Space size={8} style={{ marginBottom: 4 }}>
                            <Text strong style={{ fontSize: 15 }}>
                              {meta.title}
                            </Text>
                            <Tag color={meta.color} style={{ margin: 0 }}>
                              {key}
                            </Tag>
                          </Space>
                          <Text
                            type="secondary"
                            className="tabular-nums"
                            style={{ fontSize: 12, display: "block" }}
                          >
                            {practiceCounts[key]} soal · Passing Grade{" "}
                            {OFFICIAL_SKD_CONFIG[key].passingGrade}
                          </Text>
                        </div>
                      </div>

                      <Button
                        type="primary"
                        shape="round"
                        icon={<PlayCircleOutlined />}
                        onClick={() => handleStartSubtest(key)}
                        style={{
                          background: "#28527a",
                          borderColor: "#28527a",
                          paddingInline: 18,
                        }}
                      >
                        Mulai {key}
                      </Button>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* =============================================================== */}
          {/* VIEW 3: DRILLING TOPIK                                          */}
          {/* =============================================================== */}
          {activeNav === "drilling" && (
            <>
              <section className="category-hero">
                <Title level={3} style={{ color: "#ffffff", marginBlock: "0 6px" }}>
                  Drilling Per Topik
                </Title>
                <Text style={{ color: "rgba(255, 255, 255, 0.86)", fontSize: 13 }}>
                  Latih topik spesifik yang masih lemah agar target passing grade lebih
                  cepat tercapai.
                </Text>
              </section>

              <div
                style={{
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
                      onClick={() => setDrillingSubtest(s)}
                      className={`filter-pill${drillingSubtest === s ? " is-active" : ""}`}
                    >
                      {s === "ALL" ? "Semua Subtes" : s}
                    </button>
                  ))}
                </Space>

                <Space size={8}>
                  <Select
                    size="small"
                    value={practicePackage.id}
                    onChange={setPracticePkgId}
                    style={{ width: 150 }}
                    options={activePackages.map((p) => ({
                      label: p.name,
                      value: p.id,
                    }))}
                  />
                  <Switch
                    size="small"
                    checked={practiceTimed}
                    onChange={setPracticeTimed}
                    checkedChildren="Timer"
                    unCheckedChildren="Santai"
                  />
                </Space>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {topicRows.map((row) => {
                  const meta = SUBTEST_META[row.subtest];
                  return (
                    <div key={row.topic} className="list-row-card">
                      <Space size={12}>
                        <Tag color={meta.color} style={{ margin: 0 }}>
                          {row.subtest}
                        </Tag>
                        <div>
                          <Text strong style={{ fontSize: 14, display: "block" }}>
                            {row.topic}
                          </Text>
                          <Text
                            type="secondary"
                            className="tabular-nums"
                            style={{ fontSize: 12 }}
                          >
                            {row.count} soal tersedia ({practicePackage.name})
                          </Text>
                        </div>
                      </Space>

                      <Button
                        shape="round"
                        icon={<PlayCircleOutlined />}
                        onClick={() => handleStartTopic(row.topic)}
                      >
                        Latih Topik
                      </Button>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* =============================================================== */}
          {/* VIEW 4: SOAL TERSIMPAN (BOOKMARK)                               */}
          {/* =============================================================== */}
          {activeNav === "bookmarks" && (
            <>
              <section className="category-hero">
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 16,
                  }}
                >
                  <div>
                    <Title level={3} style={{ color: "#ffffff", marginBlock: "0 6px" }}>
                      Soal Tersimpan ({bookmarkedQuestions.length})
                    </Title>
                    <Text style={{ color: "rgba(255, 255, 255, 0.86)", fontSize: 13 }}>
                      Kumpulan soal sulit atau favorit yang Anda simpan saat simulasi maupun
                      pembahasan.
                    </Text>
                  </div>

                  {bookmarkedQuestions.length > 0 && (
                    <Button
                      type="default"
                      shape="round"
                      icon={<PlayCircleOutlined />}
                      onClick={() => {
                        const s = createBookmarkReviewSession(
                          bookmarkedQuestions.map((q) => q.id)
                        );
                        router.push(`/exam/${s.id}`);
                      }}
                      style={{ fontWeight: 600, color: "#1e4063" }}
                    >
                      Latih Semua ({bookmarkedQuestions.length})
                    </Button>
                  )}
                </div>
              </section>

              {bookmarkedQuestions.length === 0 ? (
                <div
                  className="list-row-card"
                  style={{ justifyContent: "center", paddingBlock: 40 }}
                >
                  <Empty description="Belum ada soal yang disimpan. Klik tombol Simpan pada soal saat ujian atau pembahasan." />
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {bookmarkedQuestions.map((q) => (
                    <div key={q.id} className="list-row-card">
                      <div style={{ flex: "1 1 320px", minWidth: 0 }}>
                        <Space size={8} style={{ marginBottom: 4 }}>
                          <Tag color={SUBTEST_COLORS[q.subtest]} style={{ margin: 0 }}>
                            {q.subtest}
                          </Tag>
                          <Text strong style={{ fontSize: 13 }}>
                            {q.topic}
                          </Text>
                          <Tag style={{ margin: 0 }}>{q.difficulty}</Tag>
                        </Space>
                        <Text
                          type="secondary"
                          ellipsis={{ tooltip: q.prompt }}
                          style={{ display: "block", fontSize: 13 }}
                        >
                          {q.prompt}
                        </Text>
                      </div>

                      <Button
                        size="small"
                        danger
                        type="text"
                        icon={<DeleteOutlined />}
                        onClick={() => toggleBookmark(q.id)}
                      >
                        Hapus
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* =============================================================== */}
          {/* VIEW 5: PROGRES & ANALITIK KELEMAHAN                            */}
          {/* =============================================================== */}
          {activeNav === "analytics" && (
            <>
              <section className="category-hero">
                <Title level={3} style={{ color: "#ffffff", marginBlock: "0 6px" }}>
                  Progres & Analitik Kelemahan
                </Title>
                <Text style={{ color: "rgba(255, 255, 255, 0.86)", fontSize: 13 }}>
                  Pantau grafik perkembangan skor tryout dan temukan topik yang paling perlu
                  dilatih.
                </Text>
              </section>

              <ProgressAnalytics
                evaluations={completedEvaluations}
                onPracticeTopic={handleStartTopic}
              />
            </>
          )}

          {/* =============================================================== */}
          {/* VIEW 5: RIWAYAT & EVALUASI                                      */}
          {/* =============================================================== */}
          {activeNav === "history" && (
            <>
              <section className="category-hero">
                <Title level={3} style={{ color: "#ffffff", marginBlock: "0 6px" }}>
                  Riwayat & Evaluasi
                </Title>
                <Text style={{ color: "rgba(255, 255, 255, 0.86)", fontSize: 13 }}>
                  Pantau perkembangan skor, status passing grade, dan tinjau kembali
                  pembahasan tiap soal.
                </Text>
              </section>

              {completedEvaluations.length === 0 ? (
                <div className="list-row-card" style={{ justifyContent: "center", paddingBlock: 40 }}>
                  <Empty description="Belum ada riwayat ujian selesai." />
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {completedEvaluations.map((record) => (
                    <div key={record.sessionId} className="list-row-card">
                      <div style={{ minWidth: 0 }}>
                        <Text strong style={{ fontSize: 15, display: "block", marginBottom: 4 }}>
                          {record.title}
                        </Text>
                        <Space
                          size={12}
                          wrap
                          className="tabular-nums"
                          style={{ fontSize: 12, color: "#64748b" }}
                        >
                          <span>
                            Skor: <strong style={{ color: "#1e293b" }}>{record.totalScore}</strong> /{" "}
                            {record.maxTotalScore}
                          </span>
                          <span>
                            Durasi {formatTime(record.durationUsedSeconds)}
                          </span>
                          <span>
                            {new Date(record.completedAt).toLocaleString("id-ID")}
                          </span>
                        </Space>
                      </div>

                      <Space size={8}>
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
                            }}
                          >
                            Lulus PG
                          </Tag>
                        ) : (
                          <Tag color="warning">Belum Lulus PG</Tag>
                        )}
                        <Button
                          type="primary"
                          shape="round"
                          size="small"
                          onClick={() => router.push(`/result/${record.sessionId}`)}
                          style={{ background: "#28527a", borderColor: "#28527a" }}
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
                            size="small"
                            aria-label="Hapus riwayat"
                            icon={<DeleteOutlined />}
                          />
                        </Popconfirm>
                      </Space>
                    </div>
                  ))}
                </div>
              )}
            </>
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
