"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Alert,
  App as AntdApp,
  Button,
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  Layout,
  Popconfirm,
  Progress,
  Row,
  Space,
  Spin,
  Tag,
  Typography,
} from "antd";
import {
  DeleteOutlined,
  HomeOutlined,
  LockOutlined,
  LogoutOutlined,
  MailOutlined,
  SafetyCertificateOutlined,
  SaveOutlined,
  SettingOutlined,
  TrophyOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  sendPasswordResetEmail,
  signInWithEmail,
  signInWithGoogle,
  signOutUser,
  signUpWithEmail,
  updateUserPassword,
  useAuthState,
} from "@/lib/auth-store";
import { ThemeToggleButton } from "@/components/ThemeProviderShell";
import { getAllManagedQuestions } from "@/lib/package-store";
import {
  DEFAULT_USER_PROFILE,
  getUserProfile,
  saveUserProfile,
  useUserProfile,
} from "@/lib/profile-store";
import { evaluateSession } from "@/lib/scoring";
import { clearAllSessions } from "@/lib/storage";
import { useSessions } from "@/lib/use-sessions";

const { Header, Content } = Layout;
const { Title, Text } = Typography;

function ParticipantProfileForm({
  profile,
  onResetSessions,
}: {
  profile: ReturnType<typeof useUserProfile>;
  onResetSessions: () => void;
}) {
  const { message } = AntdApp.useApp();
  const [form] = Form.useForm();

  useEffect(() => {
    form.setFieldsValue(profile);
  }, [profile, form]);

  const handleSave = async () => {
    const values = await form.validateFields();
    saveUserProfile(values);
    message.success("Profil berhasil disimpan");
  };

  return (
    <div className="profile-panel">
      <div style={{ marginBottom: 16 }}>
        <Text strong style={{ fontSize: 15, color: "var(--app-text)", display: "block" }}>
          Pengaturan Target &amp; Identitas
        </Text>
        <Text style={{ fontSize: 13, color: "var(--app-text-secondary)" }}>
          Perbarui nama tampilan, formasi tujuan, dan target skor SKD Anda.
        </Text>
      </div>
      <Form
        form={form}
        layout="vertical"
        initialValues={DEFAULT_USER_PROFILE}
        onFinish={handleSave}
      >
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="name"
              label="Nama Lengkap"
              rules={[{ required: true, message: "Nama wajib diisi" }]}
            >
              <Input placeholder="Nama Anda" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="targetScore"
              label="Target Skor SKD (Maks 550)"
              rules={[{ required: true }]}
            >
              <InputNumber min={100} max={550} style={{ width: "100%" }} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name="targetPosition" label="Target Formasi / Jabatan">
              <Input placeholder="Contoh: Pranata Komputer Ahli Pertama" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name="targetAgency" label="Target Instansi">
              <Input placeholder="Contoh: Kementerian Keuangan" />
            </Form.Item>
          </Col>
        </Row>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
            paddingTop: 14,
            borderTop: "1px solid var(--app-border-subtle)",
          }}
        >
          <Button
            type="primary"
            htmlType="submit"
            className="btn-primary-gradient"
            icon={<SaveOutlined />}
            style={{ height: 38 }}
          >
            Simpan Perubahan
          </Button>

          <Popconfirm
            title="Hapus seluruh riwayat ujian?"
            description="Semua data skor dan pembahasan tersimpan di akun ini akan dihapus."
            okText="Ya, Hapus"
            cancelText="Batal"
            okButtonProps={{ danger: true }}
            onConfirm={onResetSessions}
          >
            <Button type="text" danger icon={<DeleteOutlined />} style={{ height: 38 }}>
              Reset Riwayat Ujian
            </Button>
          </Popconfirm>
        </div>
      </Form>
    </div>
  );
}

function ProfilePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { message } = AntdApp.useApp();
  const auth = useAuthState();
  const profile = useUserProfile();
  const sessions = useSessions();
  const urlMode = searchParams.get("mode");
  const [authTabOverride, setAuthTab] = useState<"login" | "register" | "forgot" | null>(null);
  const authTab = authTabOverride ?? (urlMode === "register" ? "register" : "login");
  const [profileTab, setProfileTab] = useState<"overview" | "settings">("overview");
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [resetDismissed, setResetDismissed] = useState(false);
  const resetMode = urlMode === "reset" && !resetDismissed;

  const stats = useMemo(() => {
    const allQuestions = getAllManagedQuestions();
    const completed = sessions
      .filter((s) => s.status === "completed")
      .map((s) => evaluateSession(s, allQuestions));
    const fullTryouts = completed.filter(
      (e) => e.mode === "tryout_cat" && e.maxTotalScore === 550
    );
    const avgScore =
      fullTryouts.length > 0
        ? Math.round(
            fullTryouts.reduce((acc, e) => acc + e.totalScore, 0) /
              fullTryouts.length
          )
        : 0;
    const bestScore =
      fullTryouts.length > 0
        ? Math.max(...fullTryouts.map((e) => e.totalScore))
        : 0;
    const passCount = fullTryouts.filter((e) => e.passedAllPassingGrades).length;

    const recentRows = completed.slice(0, 6).map((e) => ({
      id: e.sessionId,
      title: e.title,
      mode:
        e.mode === "tryout_cat"
          ? "Tryout CAT"
          : e.mode === "practice_subtest"
          ? "Latihan Subtes"
          : "Drilling Topik",
      score: `${e.totalScore} / ${e.maxTotalScore}`,
      passed: e.mode === "tryout_cat" ? e.passedAllPassingGrades : null,
    }));

    return {
      totalCompleted: completed.length,
      fullTryoutCount: fullTryouts.length,
      avgScore,
      bestScore,
      passCount,
      recentRows,
    };
  }, [sessions]);

  const targetProgress = Math.min(
    100,
    Math.round((stats.bestScore / (profile.targetScore || 400)) * 100)
  );

  const displayName =
    auth.fullName || profile.name || auth.email?.split("@")[0] || "Peserta";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  const handleLogin = async (values: { email: string; password: string }) => {
    setAuthSubmitting(true);
    const res = await signInWithEmail(values.email, values.password);
    setAuthSubmitting(false);
    if (!res.ok) {
      message.error(res.error || "Gagal masuk. Periksa email dan kata sandi.");
      return;
    }
    message.success("Berhasil masuk ke akun");
    router.push("/");
  };

  const handleRegister = async (values: {
    fullName: string;
    email: string;
    password: string;
  }) => {
    setAuthSubmitting(true);
    const res = await signUpWithEmail({
      fullName: values.fullName,
      email: values.email,
      password: values.password,
    });
    setAuthSubmitting(false);
    if (!res.ok) {
      message.error(res.error || "Gagal mendaftar akun.");
      return;
    }
    if (res.needsConfirmation) {
      message.info(
        "Pendaftaran berhasil. Silakan cek email Anda untuk konfirmasi akun sebelum masuk."
      );
      setAuthTab("login");
    } else {
      saveUserProfile({ ...getUserProfile(), name: values.fullName });
      message.success("Akun peserta berhasil dibuat dan aktif!");
      router.push("/");
    }
  };

  const handleGoogleAuth = async () => {
    setGoogleSubmitting(true);
    const res = await signInWithGoogle();
    if (!res.ok) {
      setGoogleSubmitting(false);
      message.error(res.error || "Gagal menghubungkan akun Google.");
    }
  };

  const handleForgotPassword = async (values: { email: string }) => {
    setAuthSubmitting(true);
    const res = await sendPasswordResetEmail(values.email);
    setAuthSubmitting(false);
    if (!res.ok) {
      message.error(res.error || "Gagal mengirim tautan reset kata sandi.");
      return;
    }
    message.success("Tautan reset kata sandi telah dikirim ke email Anda.");
    setAuthTab("login");
  };

  const handleUpdatePassword = async (values: { password: string }) => {
    setAuthSubmitting(true);
    const res = await updateUserPassword(values.password);
    setAuthSubmitting(false);
    if (!res.ok) {
      message.error(res.error || "Gagal memperbarui kata sandi.");
      return;
    }
    message.success("Kata sandi berhasil diperbarui.");
    setResetDismissed(true);
    router.replace("/profile");
  };

  const handleLogout = async () => {
    const res = await signOutUser();
    if (!res.ok) {
      message.error(res.error || "Gagal keluar akun");
      return;
    }
    message.success("Anda telah keluar dari akun");
  };

  if (!auth.loading && resetMode && auth.isAuthenticated) {
    return (
      <Layout
        style={{
          minHeight: "100dvh",
          background: "var(--app-bg)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            width: "100%",
            padding: "16px 20px 0",
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <ThemeToggleButton />
        </div>
        <main
          style={{
            flex: 1,
            display: "grid",
            placeItems: "center",
            padding: "12px 20px 36px",
          }}
        >
          <div className="auth-card">
            <div style={{ marginBottom: 18 }}>
              <Title
                level={4}
                style={{
                  margin: "0 0 2px",
                  fontSize: 20,
                  color: "var(--app-text)",
                  letterSpacing: "-0.02em",
                }}
              >
                Atur Kata Sandi Baru
              </Title>
              <Text style={{ fontSize: 13, color: "var(--app-text-secondary)" }}>
                Masukkan kata sandi baru minimal 6 karakter untuk akun Anda.
              </Text>
            </div>
            <Form
              className="auth-form"
              layout="vertical"
              requiredMark={false}
              onFinish={handleUpdatePassword}
            >
              <Form.Item
                name="password"
                label="Kata Sandi Baru"
                rules={[
                  { required: true, message: "Kata sandi wajib diisi" },
                  { min: 6, message: "Minimal 6 karakter" },
                ]}
                style={{ marginBottom: 16 }}
              >
                <Input.Password
                  prefix={<LockOutlined style={{ color: "var(--app-text-secondary)" }} />}
                  placeholder="Minimal 6 karakter"
                  autoComplete="new-password"
                  style={{ height: 40 }}
                />
              </Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                block
                className="btn-primary-gradient"
                loading={authSubmitting}
                style={{ height: 40 }}
              >
                Simpan Kata Sandi
              </Button>
            </Form>
          </div>
        </main>
      </Layout>
    );
  }

  if (!auth.loading && !auth.isAuthenticated) {
    const isRegister = authTab === "register";
    const isForgot = authTab === "forgot";
    return (
      <Layout
        style={{
          minHeight: "100dvh",
          background: "var(--app-bg)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            width: "100%",
            padding: "16px 20px 0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Link href="/" style={{ textDecoration: "none" }}>
            <Button icon={<HomeOutlined />}>Beranda</Button>
          </Link>
          <ThemeToggleButton />
        </div>

        <main
          style={{
            flex: 1,
            display: "grid",
            placeItems: "center",
            padding: "12px 20px 36px",
          }}
        >
          <div className="auth-card">
            <div style={{ marginBottom: 18 }}>
              <Link
                href="/"
                style={{
                  display: "inline-flex",
                  textDecoration: "none",
                  marginBottom: 10,
                }}
              >
                <Space size={8}>
                  <div className="brand-mark-badge" aria-hidden="true">
                    <img src="/ujianasn-icon.svg" alt="" width={28} height={28} />
                  </div>
                  <Text
                    strong
                    style={{
                      fontSize: 14,
                      color: "var(--app-text)",
                      letterSpacing: "-0.01em",
                    }}
                  >
                    UjianASN
                  </Text>
                </Space>
              </Link>

              {urlMode === "reset" && (
                <Alert
                  type="warning"
                  showIcon
                  style={{ marginBottom: 14 }}
                  title="Tautan reset kata sandi tidak valid atau sudah kedaluwarsa. Silakan minta tautan baru."
                />
              )}

              <Title
                level={4}
                style={{
                  margin: "0 0 2px",
                  fontSize: 20,
                  color: "var(--app-text)",
                  letterSpacing: "-0.02em",
                }}
              >
                {isForgot
                  ? "Reset Kata Sandi"
                  : isRegister
                  ? "Buat Akun Peserta"
                  : "Masuk ke UjianASN"}
              </Title>
              <Text style={{ fontSize: 13, color: "var(--app-text-secondary)" }}>
                {isForgot
                  ? "Kami akan mengirim tautan reset ke email terdaftar Anda."
                  : isRegister
                  ? "Simpan progres tryout dan target skor Anda."
                  : "Lanjutkan latihan SKD dan pantau progres skor Anda."}
              </Text>
            </div>

            {!isForgot && (
              <>
                <button
                  type="button"
                  className="btn-google-auth"
                  onClick={handleGoogleAuth}
                  disabled={googleSubmitting || authSubmitting}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                  <span>
                    {googleSubmitting
                      ? "Menghubungkan Google..."
                      : isRegister
                      ? "Daftar dengan Google"
                      : "Lanjutkan dengan Google"}
                  </span>
                </button>

                <div className="auth-divider">atau</div>
              </>
            )}

            {isForgot ? (
              <Form
                className="auth-form"
                layout="vertical"
                requiredMark={false}
                onFinish={handleForgotPassword}
              >
                <Form.Item
                  name="email"
                  label="Email"
                  rules={[
                    { required: true, message: "Email wajib diisi" },
                    { type: "email", message: "Format email tidak valid" },
                  ]}
                  style={{ marginBottom: 16 }}
                >
                  <Input
                    prefix={<MailOutlined style={{ color: "var(--app-text-secondary)" }} />}
                    placeholder="nama@email.com"
                    autoComplete="email"
                    style={{ height: 40 }}
                  />
                </Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  className="btn-primary-gradient"
                  loading={authSubmitting}
                  style={{ height: 40 }}
                >
                  Kirim Tautan Reset
                </Button>
              </Form>
            ) : !isRegister ? (
              <Form
                className="auth-form"
                layout="vertical"
                requiredMark={false}
                onFinish={handleLogin}
              >
                <Form.Item
                  name="email"
                  label="Email"
                  rules={[
                    { required: true, message: "Email wajib diisi" },
                    { type: "email", message: "Format email tidak valid" },
                  ]}
                >
                  <Input
                    prefix={<MailOutlined style={{ color: "var(--app-text-secondary)" }} />}
                    placeholder="nama@email.com"
                    autoComplete="email"
                    style={{ height: 40 }}
                  />
                </Form.Item>
                <div style={{ position: "relative" }}>
                  <button
                    type="button"
                    className="auth-switch-btn"
                    style={{
                      position: "absolute",
                      top: 0,
                      right: 0,
                      zIndex: 1,
                      fontSize: 12,
                      fontWeight: 500,
                    }}
                    onClick={() => setAuthTab("forgot")}
                  >
                    Lupa kata sandi?
                  </button>
                  <Form.Item
                    name="password"
                    label="Kata Sandi"
                    rules={[{ required: true, message: "Kata sandi wajib diisi" }]}
                    style={{ marginBottom: 16 }}
                  >
                    <Input.Password
                      prefix={<LockOutlined style={{ color: "var(--app-text-secondary)" }} />}
                      placeholder="Masukkan kata sandi"
                      autoComplete="current-password"
                      style={{ height: 40 }}
                    />
                  </Form.Item>
                </div>
                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  className="btn-primary-gradient"
                  loading={authSubmitting}
                  disabled={googleSubmitting}
                  style={{ height: 40 }}
                >
                  Masuk
                </Button>
              </Form>
            ) : (
              <Form
                className="auth-form"
                layout="vertical"
                requiredMark={false}
                onFinish={handleRegister}
              >
                <Form.Item
                  name="fullName"
                  label="Nama Lengkap"
                  rules={[{ required: true, message: "Nama wajib diisi" }]}
                >
                  <Input
                    prefix={<UserOutlined style={{ color: "var(--app-text-secondary)" }} />}
                    placeholder="Nama lengkap Anda"
                    autoComplete="name"
                    style={{ height: 40 }}
                  />
                </Form.Item>
                <Form.Item
                  name="email"
                  label="Email"
                  rules={[
                    { required: true, message: "Email wajib diisi" },
                    { type: "email", message: "Format email tidak valid" },
                  ]}
                >
                  <Input
                    prefix={<MailOutlined style={{ color: "var(--app-text-secondary)" }} />}
                    placeholder="nama@email.com"
                    autoComplete="email"
                    style={{ height: 40 }}
                  />
                </Form.Item>
                <Form.Item
                  name="password"
                  label="Kata Sandi (min. 6 karakter)"
                  rules={[
                    { required: true, message: "Kata sandi wajib diisi" },
                    { min: 6, message: "Minimal 6 karakter" },
                  ]}
                  style={{ marginBottom: 16 }}
                >
                  <Input.Password
                    prefix={<LockOutlined style={{ color: "var(--app-text-secondary)" }} />}
                    placeholder="Minimal 6 karakter"
                    autoComplete="new-password"
                    style={{ height: 40 }}
                  />
                </Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  className="btn-primary-gradient"
                  loading={authSubmitting}
                  disabled={googleSubmitting}
                  style={{ height: 40 }}
                >
                  Daftar
                </Button>
              </Form>
            )}

            <div style={{ marginTop: 16, textAlign: "center" }}>
              <Text style={{ fontSize: 13, color: "var(--app-text-secondary)" }}>
                {isForgot
                  ? "Ingat kata sandi? "
                  : isRegister
                  ? "Sudah punya akun? "
                  : "Belum punya akun? "}
              </Text>
              <button
                type="button"
                className="auth-switch-btn"
                onClick={() =>
                  setAuthTab(isForgot ? "login" : isRegister ? "login" : "register")
                }
              >
                {isForgot || isRegister ? "Masuk" : "Daftar"}
              </button>
            </div>

            <div
              style={{
                marginTop: 14,
                paddingTop: 12,
                borderTop: "1px solid var(--app-border-subtle)",
                textAlign: "center",
                fontSize: 11.5,
                color: "var(--app-text-secondary)",
              }}
            >
              <Link href="/privacy" style={{ color: "var(--app-text-secondary)" }}>
                Kebijakan Privasi
              </Link>
              {" · "}
              <Link href="/terms" style={{ color: "var(--app-text-secondary)" }}>
                Syarat &amp; Ketentuan
              </Link>
            </div>
          </div>
        </main>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: "100dvh", background: "var(--app-bg)" }}>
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
          <button
            type="button"
            className="top-nav-brand"
            onClick={() => router.push("/")}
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

          <Space size={8}>
            <ThemeToggleButton />
            {auth.isAdmin && (
              <Button
                type="primary"
                className="btn-primary-gradient"
                icon={<SettingOutlined />}
                onClick={() => router.push("/admin")}
              >
                Admin Panel
              </Button>
            )}
            <Button icon={<LogoutOutlined />} onClick={handleLogout}>
              Keluar
            </Button>
          </Space>
        </div>
      </Header>

      <Content className="profile-shell">
        {auth.loading ? (
          <Card style={{ borderRadius: 16, textAlign: "center", paddingBlock: 56 }}>
            <Spin size="large" />
            <div style={{ marginTop: 12 }}>
              <Text type="secondary">Memuat profil...</Text>
            </div>
          </Card>
        ) : (
          <>
            <div className="profile-hero-card">
              <div className="profile-cover-banner" />

              <div className="profile-hero-body">
                <div className="profile-identity-row">
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-end",
                      gap: 16,
                      flexWrap: "wrap",
                      minWidth: 0,
                    }}
                  >
                    <div className="profile-avatar-squircle">
                      {auth.isAdmin ? <SafetyCertificateOutlined /> : initials || <UserOutlined />}
                    </div>
                    <div style={{ paddingBottom: 2, minWidth: 0 }}>
                      <Space size={8} align="center" wrap>
                        <Title
                          level={3}
                          style={{
                            margin: 0,
                            fontSize: 22,
                            letterSpacing: "-0.02em",
                            color: "var(--app-text)",
                          }}
                        >
                          {displayName}
                        </Title>
                        <Tag
                          color={auth.isAdmin ? "blue" : "green"}
                          style={{ margin: 0, fontWeight: 600 }}
                        >
                          {auth.isAdmin ? "Administrator" : "Peserta"}
                        </Tag>
                      </Space>
                      <Text
                        style={{
                          fontSize: 13.5,
                          color: "var(--app-text-secondary)",
                          display: "block",
                          marginTop: 2,
                        }}
                      >
                        {auth.isAdmin
                          ? auth.email
                          : `${profile.targetPosition} · ${profile.targetAgency}`}
                      </Text>
                    </div>
                  </div>

                  {!auth.isAdmin && (
                    <div className="profile-stats-inline">
                      <div>
                        <Text
                          style={{
                            fontSize: 12,
                            color: "var(--app-text-secondary)",
                            display: "block",
                          }}
                        >
                          Skor Terbaik
                        </Text>
                        <Text
                          strong
                          className="tabular-nums"
                          style={{ fontSize: 22, color: "var(--app-text)" }}
                        >
                          {stats.bestScore || "-"}
                        </Text>
                      </div>
                      <div>
                        <Text
                          style={{
                            fontSize: 12,
                            color: "var(--app-text-secondary)",
                            display: "block",
                          }}
                        >
                          Sesi Selesai
                        </Text>
                        <Text
                          strong
                          className="tabular-nums"
                          style={{ fontSize: 22, color: "var(--app-text)" }}
                        >
                          {stats.totalCompleted}
                        </Text>
                      </div>
                      <div>
                        <Text
                          style={{
                            fontSize: 12,
                            color: "var(--app-text-secondary)",
                            display: "block",
                          }}
                        >
                          Lulus PG
                        </Text>
                        <Text
                          strong
                          className="tabular-nums"
                          style={{ fontSize: 22, color: "var(--app-success-text)" }}
                        >
                          {stats.passCount}/{stats.fullTryoutCount}
                        </Text>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {!auth.isAdmin && (
                <div className="profile-tabs-bar" role="tablist" aria-label="Navigasi Profil">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={profileTab === "overview"}
                    className={`profile-tab-btn${profileTab === "overview" ? " is-active" : ""}`}
                    onClick={() => setProfileTab("overview")}
                  >
                    Ringkasan
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={profileTab === "settings"}
                    className={`profile-tab-btn${profileTab === "settings" ? " is-active" : ""}`}
                    onClick={() => setProfileTab("settings")}
                  >
                    Pengaturan Target &amp; Data
                  </button>
                </div>
              )}
            </div>

            {auth.isAdmin ? (
              <div className="profile-two-col">
                <aside className="profile-panel">
                  <div className="profile-detail-group">
                    <Text strong style={{ fontSize: 13, color: "var(--app-text)" }}>
                      Identitas Akun
                    </Text>
                    <div className="profile-detail-row">
                      <MailOutlined style={{ color: "var(--app-text-secondary)", marginTop: 3 }} />
                      <div style={{ minWidth: 0 }}>
                        <Text style={{ fontSize: 12, color: "var(--app-text-secondary)", display: "block" }}>
                          Email
                        </Text>
                        <Text style={{ color: "var(--app-text)", wordBreak: "break-word" }}>
                          {auth.email ?? "-"}
                        </Text>
                      </div>
                    </div>
                    <div className="profile-detail-row">
                      <SafetyCertificateOutlined
                        style={{ color: "var(--app-text-secondary)", marginTop: 3 }}
                      />
                      <div>
                        <Text style={{ fontSize: 12, color: "var(--app-text-secondary)", display: "block" }}>
                          Peran Sistem
                        </Text>
                        <Text style={{ color: "var(--app-text)" }}>Administrator</Text>
                      </div>
                    </div>
                  </div>
                </aside>

                <section className="profile-panel">
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 14,
                    }}
                  >
                    <Text strong style={{ fontSize: 15, color: "var(--app-text)" }}>
                      Hak Akses Administrator
                    </Text>
                    <Button
                      size="small"
                      type="link"
                      onClick={() => router.push("/admin")}
                      style={{ padding: 0 }}
                    >
                      Buka Panel →
                    </Button>
                  </div>
                  <div className="profile-table-wrap">
                    <table className="profile-table">
                      <thead>
                        <tr>
                          <th>Modul</th>
                          <th>Deskripsi</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          {
                            title: "Paket Tryout",
                            desc: "Kelola paket gratis/berbayar dan status aktif",
                            badge: "CRUD Aktif",
                          },
                          {
                            title: "Bank Soal & PDF",
                            desc: "Import PDF/JSON hingga 110 soal per paket",
                            badge: "Terproteksi",
                          },
                          {
                            title: "Voucher & RLS",
                            desc: "Akses tulis tabel dilindungi kebijakan RLS admin",
                            badge: "Aktif",
                          },
                        ].map((row) => (
                          <tr key={row.title}>
                            <td style={{ fontWeight: 600, whiteSpace: "nowrap" }}>{row.title}</td>
                            <td style={{ color: "var(--app-text-secondary)" }}>{row.desc}</td>
                            <td>
                              <Tag color="blue" style={{ margin: 0 }}>
                                {row.badge}
                              </Tag>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>
            ) : profileTab === "overview" ? (
              <div className="profile-two-col">
                <aside className="profile-panel">
                  <div className="profile-detail-group">
                    <Text strong style={{ fontSize: 13, color: "var(--app-text)" }}>
                      Tentang Peserta
                    </Text>
                    <div className="profile-detail-row">
                      <UserOutlined style={{ color: "var(--app-text-secondary)", marginTop: 3 }} />
                      <div>
                        <Text style={{ fontSize: 12, color: "var(--app-text-secondary)", display: "block" }}>
                          Nama Lengkap
                        </Text>
                        <Text style={{ color: "var(--app-text)" }}>{displayName}</Text>
                      </div>
                    </div>
                    <div className="profile-detail-row">
                      <MailOutlined style={{ color: "var(--app-text-secondary)", marginTop: 3 }} />
                      <div style={{ minWidth: 0 }}>
                        <Text style={{ fontSize: 12, color: "var(--app-text-secondary)", display: "block" }}>
                          Email
                        </Text>
                        <Text style={{ color: "var(--app-text)", wordBreak: "break-word" }}>
                          {auth.email ?? "-"}
                        </Text>
                      </div>
                    </div>
                  </div>

                  <div className="profile-detail-group">
                    <Text strong style={{ fontSize: 13, color: "var(--app-text)" }}>
                      Target CPNS
                    </Text>
                    <div className="profile-detail-row">
                      <TrophyOutlined style={{ color: "var(--app-text-secondary)", marginTop: 3 }} />
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: 12,
                            color: "var(--app-text-secondary)",
                            marginBottom: 4,
                          }}
                        >
                          <span>Target Skor SKD</span>
                          <strong className="tabular-nums" style={{ color: "var(--app-text)" }}>
                            {stats.bestScore} / {profile.targetScore}
                          </strong>
                        </div>
                        <Progress
                          percent={targetProgress}
                          showInfo={false}
                          size="small"
                          strokeColor="#2563eb"
                        />
                      </div>
                    </div>
                    <div className="profile-detail-row">
                      <SettingOutlined style={{ color: "var(--app-text-secondary)", marginTop: 3 }} />
                      <div>
                        <Text style={{ fontSize: 12, color: "var(--app-text-secondary)", display: "block" }}>
                          Formasi Tujuan
                        </Text>
                        <Text style={{ color: "var(--app-text)" }}>{profile.targetPosition}</Text>
                      </div>
                    </div>
                    <div className="profile-detail-row">
                      <SafetyCertificateOutlined
                        style={{ color: "var(--app-text-secondary)", marginTop: 3 }}
                      />
                      <div>
                        <Text style={{ fontSize: 12, color: "var(--app-text-secondary)", display: "block" }}>
                          Instansi Tujuan
                        </Text>
                        <Text style={{ color: "var(--app-text)" }}>{profile.targetAgency}</Text>
                      </div>
                    </div>
                  </div>
                </aside>

                <section className="profile-panel">
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 14,
                    }}
                  >
                    <Text strong style={{ fontSize: 15, color: "var(--app-text)" }}>
                      Riwayat Latihan Terakhir
                    </Text>
                    <Button
                      size="small"
                      type="link"
                      onClick={() => router.push("/")}
                      style={{ padding: 0 }}
                    >
                      Lihat Dashboard →
                    </Button>
                  </div>

                  {stats.recentRows.length === 0 ? (
                    <div style={{ padding: "24px 0", textAlign: "center" }}>
                      <Text style={{ color: "var(--app-text-secondary)", display: "block", marginBottom: 12 }}>
                        Belum ada sesi ujian yang selesai.
                      </Text>
                      <Button
                        type="primary"
                        className="btn-primary-gradient"
                        onClick={() => router.push("/")}
                      >
                        Mulai Latihan Sekarang
                      </Button>
                    </div>
                  ) : (
                    <div className="profile-table-wrap">
                      <table className="profile-table">
                        <thead>
                          <tr>
                            <th>Sesi / Paket</th>
                            <th>Mode</th>
                            <th>Skor</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {stats.recentRows.map((row) => (
                            <tr key={row.id}>
                              <td style={{ fontWeight: 500 }}>
                                <Link
                                  href={`/result/${row.id}`}
                                  style={{ color: "var(--app-text)", textDecoration: "none" }}
                                >
                                  {row.title}
                                </Link>
                              </td>
                              <td style={{ color: "var(--app-text-secondary)", whiteSpace: "nowrap" }}>
                                {row.mode}
                              </td>
                              <td className="tabular-nums" style={{ fontWeight: 600, whiteSpace: "nowrap" }}>
                                {row.score}
                              </td>
                              <td>
                                {row.passed === null ? (
                                  <Tag style={{ margin: 0 }}>Selesai</Tag>
                                ) : row.passed ? (
                                  <Tag color="green" style={{ margin: 0 }}>
                                    Lulus PG
                                  </Tag>
                                ) : (
                                  <Tag color="orange" style={{ margin: 0 }}>
                                    Belum PG
                                  </Tag>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </div>
            ) : (
              <div style={{ marginTop: 20 }}>
                <ParticipantProfileForm
                  profile={profile}
                  onResetSessions={() => {
                    clearAllSessions();
                    message.success("Seluruh riwayat ujian telah dihapus");
                  }}
                />
              </div>
            )}
          </>
        )}
      </Content>
    </Layout>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div style={{ minHeight: "100dvh", display: "grid", placeItems: "center" }}>
          <Spin size="large" />
        </div>
      }
    >
      <ProfilePageContent />
    </Suspense>
  );
}
