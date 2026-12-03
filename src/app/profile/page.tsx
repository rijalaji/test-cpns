"use client";

import React, { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  App as AntdApp,
  Layout,
  Typography,
  Button,
  Form,
  Input,
  InputNumber,
  Progress,
  Space,
  Popconfirm,
  Row,
  Col,
  Card,
} from "antd";
import {
  ArrowLeftOutlined,
  UserOutlined,
  SaveOutlined,
  SettingOutlined,
  DeleteOutlined,
  TrophyOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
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

export default function ProfilePage() {
  const router = useRouter();
  const { message } = AntdApp.useApp();
  const profile = useUserProfile();
  const sessions = useSessions();
  const [form] = Form.useForm();

  useEffect(() => {
    form.setFieldsValue(profile);
  }, [profile, form]);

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

  const initials = profile.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  const handleSave = async () => {
    const values = await form.validateFields();
    saveUserProfile(values);
    message.success("Profil berhasil disimpan");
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
            maxWidth: 960,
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
            <Title level={5} style={{ margin: 0 }}>
              Profil Peserta
            </Title>
          </Space>

          <Button
            icon={<SettingOutlined />}
            onClick={() => router.push("/admin")}
          >
            Admin Panel
          </Button>
        </div>
      </Header>

      <Content
        style={{
          width: "100%",
          maxWidth: 960,
          marginInline: "auto",
          paddingBlock: 24,
          paddingInline: 20,
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        {/* Profile Banner */}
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
            <Space size={16}>
              <div
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: 999,
                  background: "rgba(255, 255, 255, 0.16)",
                  border: "2px solid rgba(255, 255, 255, 0.3)",
                  display: "grid",
                  placeItems: "center",
                  fontSize: 20,
                  fontWeight: 700,
                }}
              >
                {initials || <UserOutlined />}
              </div>
              <div>
                <Title level={3} style={{ color: "#fff", marginBlock: "0 4px" }}>
                  {profile.name}
                </Title>
                <Text style={{ color: "rgba(255, 255, 255, 0.85)", fontSize: 13 }}>
                  {profile.targetPosition} · {profile.targetAgency}
                </Text>
              </div>
            </Space>

            <div style={{ minWidth: 200 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 12,
                  color: "#e2e8f0",
                  marginBottom: 4,
                }}
              >
                <span>Skor Terbaik vs Target</span>
                <span className="tabular-nums">
                  {stats.bestScore} / {profile.targetScore}
                </span>
              </div>
              <Progress
                percent={targetProgress}
                showInfo={false}
                size="small"
                strokeColor="#4ade80"
                railColor="rgba(255,255,255,0.2)"
              />
            </div>
          </div>
        </section>

        {/* Achievement Summary */}
        <Row gutter={[16, 16]}>
          <Col xs={12} md={6}>
            <Card size="small" style={{ borderRadius: 12 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Total Sesi Selesai
              </Text>
              <Title level={3} className="tabular-nums" style={{ margin: "4px 0 0" }}>
                {stats.totalCompleted}
              </Title>
            </Card>
          </Col>
          <Col xs={12} md={6}>
            <Card size="small" style={{ borderRadius: 12 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Rata-rata SKD (550)
              </Text>
              <Title level={3} className="tabular-nums" style={{ margin: "4px 0 0" }}>
                {stats.avgScore || "-"}
              </Title>
            </Card>
          </Col>
          <Col xs={12} md={6}>
            <Card size="small" style={{ borderRadius: 12 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Skor Tertinggi
              </Text>
              <Title
                level={3}
                className="tabular-nums"
                style={{ margin: "4px 0 0", color: "#28527a" }}
              >
                <TrophyOutlined style={{ fontSize: 18, marginRight: 6 }} />
                {stats.bestScore || "-"}
              </Title>
            </Card>
          </Col>
          <Col xs={12} md={6}>
            <Card size="small" style={{ borderRadius: 12 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Tryout Lulus PG
              </Text>
              <Title
                level={3}
                className="tabular-nums"
                style={{ margin: "4px 0 0", color: "#047857" }}
              >
                <CheckCircleOutlined style={{ fontSize: 18, marginRight: 6 }} />
                {stats.passCount} / {stats.fullTryoutCount}
              </Title>
            </Card>
          </Col>
        </Row>

        {/* Edit Profile Form */}
        <Card
          title="Pengaturan Target & Identitas"
          style={{ borderRadius: 14, borderColor: "#e2e8f0" }}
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

            <Space wrap>
              <Button
                type="primary"
                htmlType="submit"
                icon={<SaveOutlined />}
                style={{ background: "#28527a", borderColor: "#28527a" }}
              >
                Simpan Profil
              </Button>

              <Popconfirm
                title="Hapus seluruh riwayat ujian?"
                description="Semua data skor dan pembahasan tersimpan di browser akan dihapus."
                onConfirm={() => {
                  clearAllSessions();
                  message.success("Seluruh riwayat ujian telah dihapus");
                }}
              >
                <Button danger icon={<DeleteOutlined />}>
                  Reset Riwayat Ujian
                </Button>
              </Popconfirm>
            </Space>
          </Form>
        </Card>
      </Content>
    </Layout>
  );
}
