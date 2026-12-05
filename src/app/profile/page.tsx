"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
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
  Segmented,
  Space,
  Spin,
  Tag,
  Typography,
} from "antd";
import {
  ArrowLeftOutlined,
  DeleteOutlined,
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
  signInWithEmail,
  signOutUser,
  signUpWithEmail,
  useAuthState,
} from "@/lib/auth-store";
import { getAllManagedQuestions } from "@/lib/package-store";
import {
  DEFAULT_USER_PROFILE,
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
    <Card
      style={{ borderRadius: 14, borderColor: "#e2e8f0", overflow: "hidden" }}
      styles={{
        header: {
          padding: "14px 20px",
          background: "#f8fafc",
          borderBottom: "1px solid #e2e8f0",
        },
        body: { padding: "20px" },
      }}
      title={
        <Text strong style={{ fontSize: 15, color: "#0f172a" }}>
          Pengaturan Target &amp; Identitas Peserta
        </Text>
      }
    >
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
            paddingTop: 12,
            borderTop: "1px solid #f1f5f9",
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
    </Card>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const { message } = AntdApp.useApp();
  const auth = useAuthState();
  const profile = useUserProfile();
  const sessions = useSessions();
  const [authTab, setAuthTab] = useState<"login" | "register">("login");
  const [authSubmitting, setAuthSubmitting] = useState(false);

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

    return {
      totalCompleted: completed.length,
      fullTryoutCount: fullTryouts.length,
      avgScore,
      bestScore,
      passCount,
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
      saveUserProfile({ ...profile, name: values.fullName });
      message.success("Akun peserta berhasil dibuat dan aktif!");
      router.push("/");
    }
  };

  const handleLogout = async () => {
    const res = await signOutUser();
    if (!res.ok) {
      message.error(res.error || "Gagal keluar akun");
      return;
    }
    message.success("Anda telah keluar dari akun");
  };

  return (
    <Layout style={{ minHeight: "100dvh", background: "#f8fafc" }}>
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
            maxWidth: 920,
            marginInline: "auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <Space size={12}>
            <Button icon={<ArrowLeftOutlined />} onClick={() => router.push("/")}>
              Beranda
            </Button>
            <Title level={5} style={{ margin: 0, color: "#0f172a" }}>
              {auth.isAuthenticated
                ? auth.isAdmin
                  ? "Profil Administrator"
                  : "Profil Peserta"
                : "Masuk & Akun"}
            </Title>
          </Space>

          <Space size={8}>
            {auth.isAuthenticated && (
              <Tag color={auth.isAdmin ? "blue" : "green"} style={{ margin: 0, fontWeight: 600 }}>
                {auth.isAdmin ? "Administrator" : "Peserta"}
              </Tag>
            )}
            {auth.isAdmin && (
              <Button
                type="primary"
                className="btn-primary-gradient"
                icon={<SettingOutlined />}
                onClick={() => router.push("/admin")}
                style={{ height: 38 }}
              >
                Admin Panel
              </Button>
            )}
            {auth.isAuthenticated && (
              <Button icon={<LogoutOutlined />} onClick={handleLogout} style={{ height: 38 }}>
                Keluar
              </Button>
            )}
          </Space>
        </div>
      </Header>

      <Content
        style={{
          width: "100%",
          maxWidth: 920,
          marginInline: "auto",
          paddingBlock: 28,
          paddingInline: 20,
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        {auth.loading ? (
          <Card style={{ borderRadius: 16, textAlign: "center", paddingBlock: 56 }}>
            <Spin size="large" />
            <div style={{ marginTop: 12 }}>
              <Text type="secondary">Memuat status akun...</Text>
            </div>
          </Card>
        ) : !auth.isAuthenticated ? (
          <div className="auth-split-shell">
            {/* Left: Brand & Role Clarity */}
            <div
              style={{
                background: "#f8fafc",
                borderRight: "1px solid #e2e8f0",
                padding: "28px 24px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 24,
              }}
            >
              <div>
                <Space size={10} style={{ marginBottom: 16 }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 9,
                      background: "#1b3f68",
                      color: "#ffffff",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <TrophyOutlined style={{ fontSize: 16 }} />
                  </div>
                  <Text strong style={{ fontSize: 16, color: "#0f2942", letterSpacing: "-0.02em" }}>
                    SIAPCPNS
                  </Text>
                </Space>

                <Title level={4} style={{ margin: "0 0 8px", color: "#0f172a" }}>
                  Masuk ke Akun Anda
                </Title>
                <Text style={{ fontSize: 13.5, color: "#475569", lineHeight: 1.6 }}>
                  Simpan progres tryout SKD, analisis kelemahan topik, dan target skor Anda secara terpisah per akun.
                </Text>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div
                  style={{
                    padding: "12px 14px",
                    borderRadius: 12,
                    background: "#ffffff",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <Space size={8} style={{ marginBottom: 4 }}>
                    <UserOutlined style={{ color: "#047857" }} />
                    <Text strong style={{ fontSize: 13, color: "#0f172a" }}>
                      Akun Peserta
                    </Text>
                  </Space>
                  <Text style={{ fontSize: 12.5, color: "#64748b", display: "block", lineHeight: 1.5 }}>
                    Tryout CAT 110 soal, latihan subtes, pembahasan, bookmark, dan analitik skor.
                  </Text>
                </div>

                <div
                  style={{
                    padding: "12px 14px",
                    borderRadius: 12,
                    background: "#ffffff",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <Space size={8} style={{ marginBottom: 4 }}>
                    <SafetyCertificateOutlined style={{ color: "#1b3f68" }} />
                    <Text strong style={{ fontSize: 13, color: "#0f172a" }}>
                      Akun Administrator
                    </Text>
                  </Space>
                  <Text style={{ fontSize: 12.5, color: "#64748b", display: "block", lineHeight: 1.5 }}>
                    Akses Admin Panel untuk kelola paket, bank soal (maks. 110 soal), dan kode voucher.
                  </Text>
                </div>
              </div>
            </div>

            {/* Right: Clean Auth Form */}
            <div style={{ padding: "28px 28px" }}>
              <Segmented
                block
                value={authTab}
                onChange={(v) => setAuthTab(v as "login" | "register")}
                options={[
                  { label: "Masuk", value: "login" },
                  { label: "Daftar Peserta", value: "register" },
                ]}
                style={{ marginBottom: 22 }}
              />

              {authTab === "login" ? (
                <Form layout="vertical" onFinish={handleLogin}>
                  <Form.Item
                    name="email"
                    label="Email"
                    rules={[
                      { required: true, message: "Email wajib diisi" },
                      { type: "email", message: "Format email tidak valid" },
                    ]}
                  >
                    <Input prefix={<MailOutlined style={{ color: "#94a3b8" }} />} placeholder="nama@email.com" />
                  </Form.Item>
                  <Form.Item
                    name="password"
                    label="Kata Sandi"
                    rules={[{ required: true, message: "Kata sandi wajib diisi" }]}
                  >
                    <Input.Password
                      prefix={<LockOutlined style={{ color: "#94a3b8" }} />}
                      placeholder="Masukkan kata sandi"
                    />
                  </Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    block
                    className="btn-primary-gradient"
                    loading={authSubmitting}
                    style={{ height: 40, marginTop: 4 }}
                  >
                    Masuk ke Dashboard
                  </Button>
                </Form>
              ) : (
                <Form layout="vertical" onFinish={handleRegister}>
                  <Form.Item
                    name="fullName"
                    label="Nama Lengkap"
                    rules={[{ required: true, message: "Nama wajib diisi" }]}
                  >
                    <Input prefix={<UserOutlined style={{ color: "#94a3b8" }} />} placeholder="Nama lengkap Anda" />
                  </Form.Item>
                  <Form.Item
                    name="email"
                    label="Email"
                    rules={[
                      { required: true, message: "Email wajib diisi" },
                      { type: "email", message: "Format email tidak valid" },
                    ]}
                  >
                    <Input prefix={<MailOutlined style={{ color: "#94a3b8" }} />} placeholder="nama@email.com" />
                  </Form.Item>
                  <Form.Item
                    name="password"
                    label="Kata Sandi (min. 6 karakter)"
                    rules={[
                      { required: true, message: "Kata sandi wajib diisi" },
                      { min: 6, message: "Minimal 6 karakter" },
                    ]}
                  >
                    <Input.Password
                      prefix={<LockOutlined style={{ color: "#94a3b8" }} />}
                      placeholder="Minimal 6 karakter"
                    />
                  </Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    block
                    className="btn-primary-gradient"
                    loading={authSubmitting}
                    style={{ height: 40, marginTop: 4 }}
                  >
                    Daftar sebagai Peserta
                  </Button>
                </Form>
              )}
            </div>
          </div>
        ) : auth.isAdmin ? (
          <>
            {/* Clean Admin Identity Card */}
            <Card style={{ borderRadius: 16, borderColor: "#e2e8f0" }} styles={{ body: { padding: 24 } }}>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 16,
                }}
              >
                <Space size={16}>
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 14,
                      background: "#eff6ff",
                      border: "1px solid #bfdbfe",
                      color: "#1b3f68",
                      display: "grid",
                      placeItems: "center",
                      fontSize: 22,
                    }}
                  >
                    <SafetyCertificateOutlined />
                  </div>
                  <div>
                    <Space size={8} align="center" wrap>
                      <Title level={4} style={{ margin: 0, color: "#0f172a" }}>
                        {displayName}
                      </Title>
                      <Tag color="blue" style={{ margin: 0, fontWeight: 600 }}>
                        Administrator
                      </Tag>
                    </Space>
                    <Text type="secondary" style={{ fontSize: 13.5, display: "block", marginTop: 2 }}>
                      {auth.email}
                    </Text>
                  </div>
                </Space>

                <Button
                  type="primary"
                  className="btn-primary-gradient"
                  icon={<SettingOutlined />}
                  onClick={() => router.push("/admin")}
                  style={{ height: 38 }}
                >
                  Buka Admin Panel
                </Button>
              </div>
            </Card>

            {/* Clean List Card matching Daftar Grup style */}
            <Card
              style={{ borderRadius: 14, borderColor: "#e2e8f0", overflow: "hidden" }}
              styles={{
                header: {
                  padding: "14px 20px",
                  background: "#f8fafc",
                  borderBottom: "1px solid #e2e8f0",
                },
                body: { padding: 0 },
              }}
              title={
                <Text strong style={{ fontSize: 15, color: "#0f172a" }}>
                  Hak Akses Administrator
                </Text>
              }
            >
              {[
                {
                  title: "Manajemen Paket Soal",
                  desc: "Buat, ubah, aktif/nonaktifkan paket tryout serta atur status Gratis atau Berbayar.",
                  badge: "CRUD Paket",
                },
                {
                  title: "Standar 110 Soal per Paket",
                  desc: "Generate batch soal, import PDF/JSON, dan salin bank soal dibatasi maksimal 110 soal per paket.",
                  badge: "Maks. 110",
                },
                {
                  title: "Voucher & Keamanan RLS",
                  desc: "Penulisan ke tabel paket, soal, dan kode voucher dilindungi kebijakan RLS khusus role admin.",
                  badge: "Terproteksi",
                },
              ].map((item, idx) => (
                <div
                  key={item.title}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 12,
                    padding: "14px 20px",
                    borderTop: idx === 0 ? "none" : "1px solid #f1f5f9",
                  }}
                >
                  <div style={{ minWidth: 0, flex: "1 1 320px" }}>
                    <Text strong style={{ fontSize: 14, color: "#0f172a", display: "block" }}>
                      {item.title}
                    </Text>
                    <Text type="secondary" style={{ fontSize: 13 }}>
                      {item.desc}
                    </Text>
                  </div>
                  <Tag color="blue" style={{ margin: 0, fontWeight: 600 }}>
                    {item.badge}
                  </Tag>
                </div>
              ))}
            </Card>
          </>
        ) : (
          <>
            {/* Clean Participant Identity Card */}
            <Card style={{ borderRadius: 16, borderColor: "#e2e8f0" }} styles={{ body: { padding: 24 } }}>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 20,
                }}
              >
                <Space size={16}>
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 14,
                      background: "#eff6ff",
                      border: "1px solid #bfdbfe",
                      color: "#1b3f68",
                      display: "grid",
                      placeItems: "center",
                      fontSize: 18,
                      fontWeight: 700,
                    }}
                  >
                    {initials || <UserOutlined />}
                  </div>
                  <div>
                    <Space size={8} align="center" wrap>
                      <Title level={4} style={{ margin: 0, color: "#0f172a" }}>
                        {displayName}
                      </Title>
                      <Tag color="green" style={{ margin: 0, fontWeight: 600 }}>
                        Peserta
                      </Tag>
                    </Space>
                    <Text type="secondary" style={{ fontSize: 13, display: "block", marginTop: 2 }}>
                      {auth.email} · {profile.targetPosition} · {profile.targetAgency}
                    </Text>
                  </div>
                </Space>

                <div style={{ minWidth: 210 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 12.5,
                      color: "#475569",
                      marginBottom: 4,
                    }}
                  >
                    <span>Target Skor SKD</span>
                    <strong className="tabular-nums" style={{ color: "#1b3f68" }}>
                      {stats.bestScore} / {profile.targetScore}
                    </strong>
                  </div>
                  <Progress
                    percent={targetProgress}
                    showInfo={false}
                    size="small"
                    strokeColor="#1b3f68"
                    railColor="#e2e8f0"
                  />
                </div>
              </div>
            </Card>

            {/* Unified 4-cell Performance Strip */}
            <Card
              style={{ borderRadius: 14, borderColor: "#e2e8f0", overflow: "hidden" }}
              styles={{ body: { padding: 0 } }}
            >
              <Row>
                {[
                  {
                    label: "Total Sesi Selesai",
                    value: String(stats.totalCompleted),
                    color: "#0f172a",
                  },
                  {
                    label: "Rata-rata SKD (550)",
                    value: stats.avgScore ? String(stats.avgScore) : "-",
                    color: "#0f172a",
                  },
                  {
                    label: "Skor Tertinggi",
                    value: stats.bestScore ? String(stats.bestScore) : "-",
                    color: "#1b3f68",
                  },
                  {
                    label: "Tryout Lulus PG",
                    value: `${stats.passCount} / ${stats.fullTryoutCount}`,
                    color: "#047857",
                  },
                ].map((stat, idx) => (
                  <Col
                    xs={12}
                    md={6}
                    key={stat.label}
                    style={{
                      padding: "16px 20px",
                      borderRight: idx < 3 ? "1px solid #f1f5f9" : "none",
                      borderBottom: "1px solid #f1f5f9",
                    }}
                  >
                    <Text type="secondary" style={{ fontSize: 12, display: "block" }}>
                      {stat.label}
                    </Text>
                    <Title
                      level={3}
                      className="tabular-nums"
                      style={{ margin: "4px 0 0", color: stat.color }}
                    >
                      {stat.value}
                    </Title>
                  </Col>
                ))}
              </Row>
            </Card>

            <ParticipantProfileForm
              profile={profile}
              onResetSessions={() => {
                clearAllSessions();
                message.success("Seluruh riwayat ujian telah dihapus");
              }}
            />
          </>
        )}
      </Content>
    </Layout>
  );
}
